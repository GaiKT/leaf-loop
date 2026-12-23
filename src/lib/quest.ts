import { addDays, mondayOf, weekdayOf, type IsoDate } from "./dates";
import { dailyKey, parseKey, type LedgerKey, type PointReason } from "./points";
import type { Task } from "./schedule";

/**
 * The team's quests, derived in the spirit of ADR-0001: only the ledger, Routine completions and closed
 * Quest Days are stored; everything here is computed from them and the schedule. Pure, no I/O.
 */

export type LedgerEntry = {
  key: string;
  amount: number;
  reason: PointReason;
  /** The day it was recorded (Bangkok). */
  day: IsoDate;
  dueDate: IsoDate | null;
};

export type RoutineInput = {
  id: string;
  name: string;
  /** 0 = Sunday ... 6 = Saturday. */
  weekdays: number[];
  readingLabel: string | null;
  readingUnit: string | null;
  paused: boolean;
  archived: boolean;
  /** The first day it existed; it is not due before that. */
  createdOn: IsoDate;
};

export type CompletionInput = { routineId: string; date: IsoDate; reading: number | null };

export type QuestItem =
  | { key: string; kind: "TASK"; state: "open" | "late"; task: Task }
  | { key: string; kind: "RESOLVED"; state: "done"; ledger: LedgerKey; amount: number; reason: PointReason }
  | {
      key: string;
      kind: "ROUTINE";
      state: "open" | "done";
      routine: RoutineInput;
      reading: number | null;
      amount: number | null;
    };

export type DailyQuest = {
  items: QuestItem[];
  done: number;
  total: number;
  /** Every item resolved, and there was at least one. */
  complete: boolean;
  /** Nothing to do today: "วันนี้ว่าง", not 0/0. */
  empty: boolean;
  /** The Daily Quest bonus was already paid today (it stays paid if a new item reopens the ring). */
  bonusPaid: boolean;
};

const TASK_REASONS = new Set<PointReason>(["TASK_ON_TIME", "TASK_LATE", "TASK_RESOLVED"]);

/** The key a quest item is listed under; a Transplant Task has no day yet, so its Batch stands in. */
export function taskItemKey(task: Task): string {
  switch (task.kind) {
    case "SOW":
      return `sow:${task.varietyId}:${task.harvestWeek}`;
    case "TRANSPLANT":
      return `transplant:${task.batchId}`;
    case "HARVEST":
      return `harvest:${task.placementId}`;
  }
}

/** A Routine is due on a day when it is active, existed by then and that weekday is one of its days. */
export function routineDueOn(routine: RoutineInput, date: IsoDate): boolean {
  return (
    !routine.paused &&
    !routine.archived &&
    routine.createdOn <= date &&
    routine.weekdays.includes(weekdayOf(date))
  );
}

/** Open Tasks that belong in the quest for `date`: due that day or earlier. */
function openTasksFor(tasks: Task[], date: IsoDate) {
  return tasks.filter((task) => task.overdue || task.dueDate <= date);
}

/**
 * Today's Daily Quest: overdue Tasks first, then today's Tasks and Routines, then everything resolved today
 * (shown as done). Progress is resolved ÷ total.
 */
export function dailyQuest(input: {
  today: IsoDate;
  tasks: Task[];
  entries: LedgerEntry[];
  routines: RoutineInput[];
  completions: CompletionInput[];
}): DailyQuest {
  const { today } = input;
  const items: QuestItem[] = [];

  const open = openTasksFor(input.tasks, today).sort(
    (a, b) => Number(b.dueDate < today) - Number(a.dueDate < today) || a.dueDate.localeCompare(b.dueDate),
  );
  for (const task of open) {
    items.push({ key: taskItemKey(task), kind: "TASK", state: task.dueDate < today ? "late" : "open", task });
  }

  const doneToday = new Map(
    input.completions.filter((c) => c.date === today).map((c) => [c.routineId, c] as const),
  );
  const routineAmount = new Map(
    input.entries
      .filter((e) => e.reason === "ROUTINE" && e.day === today)
      .map((e) => [e.key, e.amount] as const),
  );
  const routines = input.routines.filter((r) => routineDueOn(r, today) || doneToday.has(r.id));
  for (const routine of routines.filter((r) => !doneToday.has(r.id))) {
    items.push({ key: `routine:${routine.id}`, kind: "ROUTINE", state: "open", routine, reading: null, amount: null });
  }

  for (const entry of input.entries) {
    if (entry.day !== today || !TASK_REASONS.has(entry.reason)) continue;
    const ledger = parseKey(entry.key);
    if (!ledger) continue;
    items.push({ key: entry.key, kind: "RESOLVED", state: "done", ledger, amount: entry.amount, reason: entry.reason });
  }
  for (const routine of routines.filter((r) => doneToday.has(r.id))) {
    items.push({
      key: `routine:${routine.id}`,
      kind: "ROUTINE",
      state: "done",
      routine,
      reading: doneToday.get(routine.id)!.reading,
      amount: routineAmount.get(`routine:${routine.id}:${today}`) ?? null,
    });
  }

  const done = items.filter((item) => item.state === "done").length;
  const total = items.length;
  return {
    items,
    done,
    total,
    complete: total > 0 && done === total,
    empty: total === 0,
    bonusPaid: input.entries.some((e) => e.key === dailyKey(today)),
  };
}

export type Outcome = "COMPLETE" | "MISSED" | "EMPTY";

/**
 * How a past day ended, worked out after the fact. An item belonged to that day if it was due on or before it
 * and still open then: Tasks still open now, and ledger entries due by then but resolved on or after it. The
 * day is complete when everything was resolved on the day itself.
 */
export function dayOutcome(input: {
  date: IsoDate;
  tasks: Task[];
  entries: LedgerEntry[];
  routines: RoutineInput[];
  completions: CompletionInput[];
}): Outcome {
  const { date } = input;
  let total = 0;
  let unresolved = 0;

  const stillOpen = openTasksFor(input.tasks, date).filter((task) => task.dueDate <= date);
  total += stillOpen.length;
  unresolved += stillOpen.length;

  for (const entry of input.entries) {
    if (!TASK_REASONS.has(entry.reason) || entry.dueDate === null) continue;
    if (entry.day === date) {
      total += 1;
    } else if (entry.dueDate <= date && entry.day > date) {
      total += 1;
      unresolved += 1;
    }
  }

  const completed = new Set(input.completions.filter((c) => c.date === date).map((c) => c.routineId));
  for (const routine of input.routines) {
    if (completed.has(routine.id)) {
      total += 1;
    } else if (routineDueOn(routine, date)) {
      total += 1;
      unresolved += 1;
    }
  }

  if (total === 0) return "EMPTY";
  return unresolved === 0 ? "COMPLETE" : "MISSED";
}

/**
 * Days in a row the Daily Quest was finished: back from yesterday (plus today once it is complete), passing
 * over empty days and stopping at the first missed one. A day with no Quest Day counts as empty.
 */
export function streak(days: Map<IsoDate, Outcome>, today: IsoDate, todayComplete: boolean): number {
  let count = todayComplete ? 1 : 0;
  if (days.size === 0) return count;
  const earliest = [...days.keys()].sort()[0];
  for (let date = addDays(today, -1); date >= earliest; date = addDays(date, -1)) {
    const outcome = days.get(date) ?? "EMPTY";
    if (outcome === "MISSED") break;
    if (outcome === "COMPLETE") count += 1;
  }
  return count;
}

/** The Weekly Quest pays when no day of the week (Monday `monday`) was missed and at least one was finished. */
export function weeklyEarned(days: Map<IsoDate, Outcome>, monday: IsoDate): boolean {
  let complete = 0;
  for (let i = 0; i < 7; i++) {
    const outcome = days.get(addDays(monday, i)) ?? "EMPTY";
    if (outcome === "MISSED") return false;
    if (outcome === "COMPLETE") complete += 1;
  }
  return complete > 0;
}

export type DotState = "complete" | "missed" | "empty" | "today" | "future";

/** This week's days, Monday first, for the dots under the quest. */
export function weekDots(
  days: Map<IsoDate, Outcome>,
  today: IsoDate,
  todayComplete: boolean,
): { date: IsoDate; state: DotState }[] {
  const monday = mondayOf(today);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    if (date > today) return { date, state: "future" as const };
    if (date === today) return { date, state: todayComplete ? ("complete" as const) : ("today" as const) };
    const outcome = days.get(date) ?? "EMPTY";
    return { date, state: outcome === "COMPLETE" ? "complete" : outcome === "MISSED" ? "missed" : "empty" };
  });
}
