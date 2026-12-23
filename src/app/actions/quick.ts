"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { aiEnabled, aiObject } from "@/lib/ai";
import { getCurrentGrower } from "@/lib/dal";
import { isDatabaseUnavailable } from "@/lib/db-errors";
import { formatThaiDate } from "@/lib/dates";
import { DB_DOWN, SAVE_FAILED, type FormState } from "@/lib/form-state";
import { loadFarmPlan } from "@/lib/farm-plan";
import { formatCount, formatKg } from "@/lib/format";
import { logEvent, serializeError } from "@/lib/log";
import { openTaskItems, type OpenTaskItem } from "@/lib/open-tasks";
import { loadCompletions, loadRoutines } from "@/lib/quest-db";
import {
  buildCandidates,
  MAX_TEXT,
  quickRecordMessages,
  validateProposals,
  type Candidate,
  type Proposal,
} from "@/lib/quick-record";
import { recordHarvest, recordRoutine, recordSow, type Grower } from "@/lib/records";

const SIGNED_OUT = "กรุณาเข้าสู่ระบบใหม่";

function failure(action: string, error: unknown, fallback: string) {
  logEvent("action.failed", { action, error: serializeError(error) }, "error");
  return { error: isDatabaseUnavailable(error) ? DB_DOWN : fallback };
}

async function loadCandidates(grower: Grower) {
  const plan = await loadFarmPlan(grower.farm);
  const [routines, completions] = await Promise.all([
    loadRoutines(grower.farmId),
    loadCompletions(grower.farmId, plan.today, plan.today),
  ]);
  const varieties = new Map(plan.input.varieties.map((v) => [v.id, v.name]));
  const candidates = buildCandidates(
    plan.schedule.tasks,
    routines,
    new Set(completions.map((c) => c.routineId)),
    plan.today,
    { variety: (id) => varieties.get(id) ?? "", table: (id) => plan.placementTable.get(id) ?? "" },
  );
  return { plan, varieties, candidates };
}

export type QuickSheetResult =
  | { ai: boolean; candidates: Candidate[]; items: OpenTaskItem[]; today: string }
  | { error: string };

/**
 * What the ＋ sheet opens with: whether Quick Record can run (AI configured), the open items a sentence can
 * match, and today's open Tasks as links for when it can't.
 */
export async function quickSheet(): Promise<QuickSheetResult> {
  try {
    const grower = await getCurrentGrower();
    if (!grower) return { error: SIGNED_OUT };
    const { plan, varieties, candidates } = await loadCandidates(grower);
    const items = openTaskItems(plan.schedule.tasks, plan.today, {
      varietyName: (id) => varieties.get(id) ?? "",
      tableName: (id) => plan.placementTable.get(id) ?? "",
      count: formatCount,
      kg: formatKg,
      date: formatThaiDate,
    });
    return { ai: aiEnabled(), candidates, items, today: plan.today };
  } catch (error) {
    return failure("quick.sheet", error, "โหลดงานไม่สำเร็จ ลองใหม่อีกครั้ง");
  }
}

export type QuickParseResult = { cards: Proposal[]; candidates: Candidate[] } | { error: string };

// The model's reply before validation: a list of entries, bare or under "entries".
const ReplySchema = z.union([z.array(z.unknown()), z.object({ entries: z.array(z.unknown()) })]);

/**
 * Reads a Grower's sentence into cards to confirm. Nothing is saved here. The text goes to the farm's own
 * model and nowhere else: it is never stored or logged.
 */
export async function parseQuickText(text: string): Promise<QuickParseResult> {
  try {
    const grower = await getCurrentGrower();
    if (!grower) return { error: SIGNED_OUT };
    const sentence = typeof text === "string" ? text.trim() : "";
    if (!sentence) return { error: "พิมพ์ก่อนว่าทำอะไรไปแล้ว" };
    if (sentence.length > MAX_TEXT) return { error: `ยาวเกินไป ไม่เกิน ${MAX_TEXT} ตัวอักษร` };
    if (!aiEnabled()) return { error: "บันทึกด่วนต้องใช้ AI ซึ่งยังไม่ได้ตั้งค่า" };

    const { plan, candidates } = await loadCandidates(grower);
    if (candidates.length === 0) return { cards: [], candidates };

    const reply = await aiObject(quickRecordMessages(sentence, candidates, plan.today), ReplySchema, {
      purpose: "quick.parse",
      temperature: 0,
      maxTokens: 600,
      timeoutMs: 25_000,
    });
    if (reply === null) return { error: "AI ไม่ว่างตอนนี้ ลองใหม่ หรือบันทึกจากรายการงานแทน" };
    const cards = validateProposals(reply, candidates, plan.today);
    if (cards === null) return { error: "AI ตอบไม่เป็นรูปแบบที่อ่านได้ ลองพิมพ์ใหม่อีกครั้ง" };
    return { cards, candidates };
  } catch (error) {
    return failure("quick.parse", error, "อ่านข้อความไม่สำเร็จ ลองใหม่อีกครั้ง");
  }
}

const ConfirmSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("SOW"), varietyId: z.string(), harvestWeek: z.string(), count: z.string(), date: z.string() }),
  z.object({ kind: z.literal("HARVEST"), placementId: z.string(), kg: z.string(), date: z.string() }),
  z.object({ kind: z.literal("ROUTINE"), routineId: z.string(), reading: z.string() }),
]);
export type QuickConfirm = z.infer<typeof ConfirmSchema>;
export type QuickConfirmResult = { ok: true } | { ok: false; message: string };

function firstMessage(state: NonNullable<FormState>): string {
  const field = Object.values(state.errors ?? {}).find((messages) => messages?.length);
  return field?.[0] ?? state.message ?? SAVE_FAILED;
}

/**
 * Saves one confirmed card through the same rules as the normal form, so points and quests count the same.
 * A refusal comes back as the Thai reason for that card only.
 */
export async function confirmQuick(input: QuickConfirm): Promise<QuickConfirmResult> {
  try {
    const grower = await getCurrentGrower();
    if (!grower) return { ok: false, message: SIGNED_OUT };
    const parsed = ConfirmSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: SAVE_FAILED };
    const card = parsed.data;

    const result =
      card.kind === "SOW"
        ? await recordSow(grower, card.varietyId, card.harvestWeek, { sownCount: card.count, sowDate: card.date })
        : card.kind === "HARVEST"
          ? await recordHarvest(grower, card.placementId, { harvestKg: card.kg, harvestDate: card.date })
          : await recordRoutine(grower, card.routineId, { reading: card.reading });
    if (!result.ok) return { ok: false, message: firstMessage(result.state) };

    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    const { error: message } = failure("quick.confirm", error, SAVE_FAILED);
    return { ok: false, message };
  }
}
