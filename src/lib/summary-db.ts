import { aiEnabled, aiText } from "./ai";
import { boardNamesFor, weekTotals } from "./board-names";
import { formatThaiDate, toDbDate, todayInBangkok } from "./dates";
import { db } from "./db";
import { loadFarmPlan } from "./farm-plan";
import { logEvent, serializeError } from "./log";
import { boardRows } from "./quest-board";
import { loadQuest } from "./quest-db";
import { cleanSummary, summaryFacts, summaryMessages } from "./summary";

type Farm = { id: string; harvestWeekday: number };
type LoadedPlan = Awaited<ReturnType<typeof loadFarmPlan>>;

export type DailySummary =
  /** `stale`: a refresh failed, this is the earlier summary. */
  | { status: "ok"; text: string; at: Date; stale?: boolean }
  | { status: "off" }
  | { status: "failed" };

const TIMEOUT_MS = 15_000;
// After a failure, pages show "AI ไม่ว่าง" for a while instead of asking the model on every load.
const FAILURE_BACKOFF_MS = 10 * 60_000;
// "สรุปใหม่" is ignored when the summary is younger than this, so a double tap asks once.
export const MIN_REFRESH_MS = 60_000;

const inflight = new Map<string, Promise<DailySummary>>();
const failedUntil = new Map<string, number>();

async function ask(farm: Farm, loaded: LoadedPlan | undefined): Promise<DailySummary> {
  const plan = loaded ?? (await loadFarmPlan(farm));
  const { quest, streak } = await loadQuest(farm, plan);
  const facts = summaryFacts({
    dateLabel: formatThaiDate(plan.today),
    rows: boardRows(quest, plan.today, boardNamesFor(plan)),
    week: weekTotals(plan),
    streak,
  });
  const text = cleanSummary(
    await aiText(summaryMessages(facts), { purpose: "summary.daily", timeoutMs: TIMEOUT_MS, maxTokens: 400, temperature: 0.3 }),
  );
  const key = `${farm.id}:${plan.today}`;
  if (!text) {
    failedUntil.set(key, Date.now() + FAILURE_BACKOFF_MS);
    return { status: "failed" };
  }
  failedUntil.delete(key);
  const date = toDbDate(plan.today);
  const row = await db.aiSummary.upsert({
    where: { farmId_date: { farmId: farm.id, date } },
    create: { farmId: farm.id, date, text },
    update: { text },
  });
  return { status: "ok", text: row.text, at: row.updatedAt };
}

/**
 * Today's AI summary for a farm: from the cache when there is one, otherwise asked once (concurrent callers
 * share the same request). Never throws; with AI off it is "off", and when the model fails it is "failed".
 */
export async function dailySummary(
  farm: Farm,
  options: { refresh?: boolean; plan?: LoadedPlan } = {},
): Promise<DailySummary> {
  if (!aiEnabled()) return { status: "off" };
  try {
    const today = options.plan?.today ?? todayInBangkok();
    const key = `${farm.id}:${today}`;
    const cached = await db.aiSummary.findUnique({ where: { farmId_date: { farmId: farm.id, date: toDbDate(today) } } });
    const fresh = cached && Date.now() - cached.updatedAt.getTime() < MIN_REFRESH_MS;
    if (cached && (!options.refresh || fresh)) return { status: "ok", text: cached.text, at: cached.updatedAt };
    if (!options.refresh && (failedUntil.get(key) ?? 0) > Date.now()) return { status: "failed" };

    let pending = inflight.get(key);
    if (!pending) {
      pending = ask(farm, options.plan).finally(() => inflight.delete(key));
      inflight.set(key, pending);
    }
    const result = await pending;
    // A refresh that failed keeps showing this morning's summary rather than nothing.
    if (result.status === "failed" && cached) return { status: "ok", text: cached.text, at: cached.updatedAt, stale: true };
    return result;
  } catch (error) {
    logEvent("summary.failed", { farmId: farm.id, error: serializeError(error) }, "error");
    return { status: "failed" };
  }
}
