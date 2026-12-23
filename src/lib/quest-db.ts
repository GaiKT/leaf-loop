import type { Prisma } from "@/generated/prisma/client";
import { addDays, fromDbDate, mondayOf, todayInBangkok, toDbDate, type IsoDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { loadFarmPlan } from "@/lib/farm-plan";
import { logEvent, serializeError } from "@/lib/log";
import { POINTS, dailyKey, totals, weeklyKey, type Award } from "@/lib/points";
import {
  dailyQuest,
  streak,
  weekDots,
  type CompletionInput,
  type LedgerEntry,
  type Outcome,
  type RoutineInput,
} from "@/lib/quest";
import type { Schedule } from "@/lib/schedule";

type Tx = Prisma.TransactionClient;
type Farm = { id: string; harvestWeekday: number };

/**
 * Writes a ledger entry inside the caller's transaction. A key that is already there is skipped, not an
 * error, so a double tap or two phones recording the same Task pay once. Returns whether it was new.
 */
export async function award(tx: Tx, farmId: string, entry: Award, day: IsoDate = todayInBangkok()) {
  const { count } = await tx.pointEntry.createMany({
    data: [
      {
        farmId,
        key: entry.key,
        amount: entry.amount,
        reason: entry.reason,
        day: toDbDate(day),
        dueDate: entry.dueDate ? toDbDate(entry.dueDate) : null,
      },
    ],
    skipDuplicates: true,
  });
  return count === 1;
}

/** When a Task the schedule lists was due; `today` when it can't be found (recorded before it was due). */
export function dueDateOf(schedule: Schedule, match: (task: Schedule["tasks"][number]) => boolean, today: IsoDate) {
  return schedule.tasks.find(match)?.dueDate ?? today;
}

const toEntry = (e: {
  key: string;
  amount: number;
  reason: LedgerEntry["reason"];
  day: Date;
  dueDate: Date | null;
}): LedgerEntry => ({
  key: e.key,
  amount: e.amount,
  reason: e.reason,
  day: fromDbDate(e.day),
  dueDate: e.dueDate ? fromDbDate(e.dueDate) : null,
});

export async function loadRoutines(farmId: string): Promise<RoutineInput[]> {
  const rows = await db.routine.findMany({ where: { farmId }, orderBy: { createdAt: "asc" } });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    weekdays: r.weekdays,
    readingLabel: r.readingLabel,
    readingUnit: r.readingUnit,
    paused: r.paused,
    archived: r.archived,
    createdOn: todayInBangkok(r.createdAt),
  }));
}

export async function loadCompletions(farmId: string, from: IsoDate, to: IsoDate): Promise<CompletionInput[]> {
  const rows = await db.routineCompletion.findMany({
    where: { routine: { farmId }, date: { gte: toDbDate(from), lte: toDbDate(to) } },
  });
  return rows.map((c) => ({
    routineId: c.routineId,
    date: fromDbDate(c.date),
    reading: c.reading === null ? null : Number(c.reading),
  }));
}

export async function loadQuestDays(farmId: string, from: IsoDate): Promise<Map<IsoDate, Outcome>> {
  const rows = await db.questDay.findMany({ where: { farmId, date: { gte: toDbDate(from) } } });
  return new Map(rows.map((r) => [fromDbDate(r.date), r.outcome] as const));
}

// How far back the Streak looks. A run longer than this still shows this many days.
const STREAK_LOOKBACK_DAYS = 120;

/** Everything Today needs for the quest board, built from the plan, the ledger, Routines and Quest Days. */
export async function loadQuest(farm: Farm, plan?: Awaited<ReturnType<typeof loadFarmPlan>>) {
  const loaded = plan ?? (await loadFarmPlan(farm));
  const { today } = loaded;
  const [entries, routines, completions, days, weekPaid] = await Promise.all([
    db.pointEntry.findMany({ where: { farmId: farm.id, day: toDbDate(today) } }),
    loadRoutines(farm.id),
    loadCompletions(farm.id, today, today),
    loadQuestDays(farm.id, addDays(today, -STREAK_LOOKBACK_DAYS)),
    db.pointEntry.count({ where: { farmId: farm.id, key: weeklyKey(mondayOf(today)) } }),
  ]);
  const quest = dailyQuest({
    today,
    tasks: loaded.schedule.tasks,
    entries: entries.map(toEntry),
    routines,
    completions,
  });
  return {
    plan: loaded,
    quest,
    streak: streak(days, today, quest.complete),
    dots: weekDots(days, today, quest.complete),
    weekPaid: weekPaid > 0,
  };
}

/** XP and Coins for the farm, from the whole ledger. */
export async function loadTotals(farmId: string) {
  const [earned, all] = await Promise.all([
    db.pointEntry.aggregate({ where: { farmId, amount: { gt: 0 } }, _sum: { amount: true } }),
    db.pointEntry.aggregate({ where: { farmId }, _sum: { amount: true } }),
  ]);
  return { xp: earned._sum.amount ?? 0, coins: all._sum.amount ?? 0 } satisfies ReturnType<typeof totals>;
}

/**
 * Pays the Daily Quest bonus the moment the last item resolves. Called after every record; it never fails the
 * record itself, which is already saved. Returns true when the bonus was paid just now.
 */
export async function settleDailyQuest(farm: Farm): Promise<boolean> {
  try {
    const { quest, plan } = await loadQuest(farm);
    if (!quest.complete || quest.bonusPaid) return false;
    return await db.$transaction((tx) =>
      award(tx, farm.id, { key: dailyKey(plan.today), amount: POINTS.DAILY_QUEST, reason: "DAILY_QUEST", dueDate: null }, plan.today),
    );
  } catch (error) {
    logEvent("quest.settle.failed", { farmId: farm.id, error: serializeError(error) }, "error");
    return false;
  }
}

/** Ledger keys written in the last few seconds: what was just saved, for the quest board to celebrate once. */
export async function recentKeys(farmId: string, seconds = 20): Promise<string[]> {
  const rows = await db.pointEntry.findMany({
    where: { farmId, createdAt: { gte: new Date(Date.now() - seconds * 1000) } },
    select: { key: true },
  });
  return rows.map((r) => r.key);
}

/** XP earned in the last few seconds, to tell whether the latest save took the farm up a Level. */
export async function recentXp(farmId: string, seconds = 20): Promise<number> {
  const sum = await db.pointEntry.aggregate({
    where: { farmId, amount: { gt: 0 }, createdAt: { gte: new Date(Date.now() - seconds * 1000) } },
    _sum: { amount: true },
  });
  return sum._sum.amount ?? 0;
}
