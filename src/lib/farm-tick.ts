import { addDays, fromDbDate, mondayOf, todayInBangkok, toDbDate, type IsoDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { loadFarmPlan } from "@/lib/farm-plan";
import { logEvent, serializeError } from "@/lib/log";
import { POINTS, weeklyKey } from "@/lib/points";
import { dayOutcome, weeklyEarned } from "@/lib/quest";
import { runMorningDigest } from "@/lib/morning-digest";
import { award, loadCompletions, loadQuestDays, loadRoutines } from "@/lib/quest-db";

// A farm whose tick was down for a long time only has its recent days closed; older ones count as empty.
const MAX_CATCH_UP_DAYS = 30;

type Farm = { id: string; harvestWeekday: number };

/** Closes every past day not closed yet as a Quest Day. Returns how many were written. */
export async function closeDays(farm: Farm, today: IsoDate = todayInBangkok()): Promise<number> {
  const yesterday = addDays(today, -1);
  const last = await db.questDay.findFirst({ where: { farmId: farm.id }, orderBy: { date: "desc" } });
  let start = last ? addDays(fromDbDate(last.date), 1) : yesterday;
  if (start < addDays(today, -MAX_CATCH_UP_DAYS)) start = addDays(today, -MAX_CATCH_UP_DAYS);
  if (start > yesterday) return 0;

  const [plan, entries, routines, completions] = await Promise.all([
    loadFarmPlan(farm),
    // Anything resolved on or after the first day to close: what was resolved that day, or later than due.
    db.pointEntry.findMany({ where: { farmId: farm.id, day: { gte: toDbDate(start) } } }),
    loadRoutines(farm.id),
    loadCompletions(farm.id, start, yesterday),
  ]);
  const ledger = entries.map((e) => ({
    key: e.key,
    amount: e.amount,
    reason: e.reason,
    day: fromDbDate(e.day),
    dueDate: e.dueDate ? fromDbDate(e.dueDate) : null,
  }));

  const rows = [];
  for (let date = start; date <= yesterday; date = addDays(date, 1)) {
    const outcome = dayOutcome({ date, tasks: plan.schedule.tasks, entries: ledger, routines, completions });
    rows.push({ farmId: farm.id, date: toDbDate(date), outcome });
  }
  const { count } = await db.questDay.createMany({ data: rows, skipDuplicates: true });
  return count;
}

/** Pays last week's Weekly Quest when none of its days was missed. Returns whether it paid just now. */
export async function closeWeek(farm: Farm, today: IsoDate = todayInBangkok()): Promise<boolean> {
  const monday = addDays(mondayOf(today), -7);
  const days = await loadQuestDays(farm.id, monday);
  if (!weeklyEarned(days, monday)) return false;
  return db.$transaction((tx) =>
    award(tx, farm.id, { key: weeklyKey(monday), amount: POINTS.WEEKLY_QUEST, reason: "WEEKLY_QUEST", dueDate: null }, today),
  );
}

export type TickReport = { farmId: string; ran: string[]; failed: string[] };

/**
 * One run of the farm tick for every farm. Each step has its own try/catch so one failure doesn't stop the
 * rest; the week is closed only after its days were. Safe to run as often as you like.
 */
export async function runFarmTick(): Promise<TickReport[]> {
  const farms = await db.farm.findMany({ select: { id: true, harvestWeekday: true } });
  const reports: TickReport[] = [];
  for (const farm of farms) {
    const report: TickReport = { farmId: farm.id, ran: [], failed: [] };
    const step = async (name: string, run: () => Promise<unknown>) => {
      try {
        await run();
        report.ran.push(name);
        return true;
      } catch (error) {
        report.failed.push(name);
        logEvent("tick.step.failed", { farmId: farm.id, action: name, error: serializeError(error) }, "error");
        return false;
      }
    };
    const daysClosed = await step("closeDays", () => closeDays(farm));
    if (daysClosed) await step("closeWeek", () => closeWeek(farm));
    // Runs whether or not closing days worked: the reminder must not depend on it.
    await step("digest", () => runMorningDigest(farm));
    reports.push(report);
  }
  return reports;
}
