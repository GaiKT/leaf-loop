import { boardNamesFor, weekTotals } from "./board-names";
import { fromDbDate, formatThaiDate, timeInBangkok, todayInBangkok, toDbDate, type IsoDate } from "./dates";
import { db } from "./db";
import { buildDigest, digestDue } from "./digest";
import { loadFarmPlan } from "./farm-plan";
import { formatKg } from "./format";
import { logEvent, serializeError } from "./log";
import { boardRows } from "./quest-board";
import { loadQuest } from "./quest-db";
import { dailySummary } from "./summary-db";
import { sendTelegram, telegramConfig, type SendResult } from "./telegram";

type Farm = { id: string; harvestWeekday: number };

/** The link at the bottom of the digest: APP_URL, else AUTH_URL; null when neither is set. */
export function appUrl(env: Record<string, string | undefined> = process.env): string | null {
  const url = env.APP_URL?.trim() || env.AUTH_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

/** Today's digest text for a farm, from the same plan and quest Today shows. */
export async function composeDigest(farm: Farm, options: { summary?: string | null } = {}): Promise<string> {
  const [loaded, row] = await Promise.all([
    loadFarmPlan(farm),
    db.farm.findUniqueOrThrow({ where: { id: farm.id }, select: { name: true } }),
  ]);
  const { quest, streak } = await loadQuest(farm, loaded);
  return buildDigest({
    farmName: row.name,
    dateLabel: formatThaiDate(loaded.today),
    rows: boardRows(quest, loaded.today, boardNamesFor(loaded)),
    week: weekTotals(loaded),
    streak,
    appUrl: appUrl(),
    summary: options.summary ?? null,
    kg: formatKg,
  });
}

const dateOrNull = (value: Date | null): IsoDate | null => (value ? fromDbDate(value) : null);

/**
 * The digest step of the farm tick. Sends at most once a day, once the set time has passed, with up to three
 * attempts a day. An attempt is claimed with a conditional update first, so two ticks running at once (or a
 * restart mid-tick) cannot both send. Returns what happened.
 */
export async function runMorningDigest(
  farm: Farm,
  now: Date = new Date(),
): Promise<"off" | "not-due" | "claimed-elsewhere" | "sent" | "failed"> {
  if (!telegramConfig()) return "off";
  const today = todayInBangkok(now);
  const state = await db.farm.findUniqueOrThrow({
    where: { id: farm.id },
    select: {
      digestEnabled: true,
      digestTime: true,
      digestLastSent: true,
      digestAttemptDate: true,
      digestAttempts: true,
    },
  });
  const { due, attemptsToday } = digestDue(
    {
      enabled: state.digestEnabled,
      time: state.digestTime,
      lastSent: dateOrNull(state.digestLastSent),
      attemptDate: dateOrNull(state.digestAttemptDate),
      attempts: state.digestAttempts,
    },
    today,
    timeInBangkok(now),
  );
  if (!due) return "not-due";

  // Claim this attempt: only succeeds if nobody changed the counters since they were read.
  const claimed = await db.farm.updateMany({
    where: {
      id: farm.id,
      digestAttempts: state.digestAttempts,
      digestAttemptDate: state.digestAttemptDate,
      OR: [{ digestLastSent: null }, { digestLastSent: { not: toDbDate(today) } }],
    },
    data: { digestAttemptDate: toDbDate(today), digestAttempts: attemptsToday + 1 },
  });
  if (claimed.count === 0) return "claimed-elsewhere";

  const result = await send(farm);
  await record(farm.id, today, result, now);
  return result.ok ? "sent" : "failed";
}

async function send(farm: Farm): Promise<SendResult> {
  let text: string;
  try {
    // The digest never waits on or depends on the AI: a failed summary just leaves it out.
    const summary = await dailySummary(farm);
    text = await composeDigest(farm, { summary: summary.status === "ok" ? summary.text : null });
  } catch (error) {
    logEvent("digest.compose.failed", { farmId: farm.id, error: serializeError(error) }, "error");
    return { ok: false, reason: "สร้างข้อความไม่สำเร็จ ดู log ของเซิร์ฟเวอร์" };
  }
  return sendTelegram(text);
}

async function record(farmId: string, today: IsoDate, result: SendResult, now: Date) {
  await db.farm.update({
    where: { id: farmId },
    data: result.ok
      ? { digestLastSent: toDbDate(today), digestFailReason: null, digestFailedAt: null }
      : { digestFailReason: result.reason, digestFailedAt: now },
  });
}

/** "ส่งทดสอบ" in Settings: sends today's digest now, outside the daily count. */
export async function sendTestDigest(farm: Farm): Promise<SendResult> {
  const result = await send(farm);
  if (!result.ok) {
    await db.farm.update({ where: { id: farm.id }, data: { digestFailReason: result.reason, digestFailedAt: new Date() } });
  } else {
    await db.farm.update({ where: { id: farm.id }, data: { digestFailReason: null, digestFailedAt: null } });
  }
  return result;
}
