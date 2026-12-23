import { describe, expect, it } from "vitest";
import { POINTS, parseKey, resolvedAward, sowKey, taskAward, totals } from "./points";
import {
  dailyQuest,
  dayOutcome,
  routineDueOn,
  streak,
  weekDots,
  weeklyEarned,
  type LedgerEntry,
  type Outcome,
  type RoutineInput,
} from "./quest";
import type { Task } from "./schedule";

const TODAY = "2026-12-23"; // a Wednesday

const sow = (dueDate: string, harvestWeek = "2027-01-25"): Task => ({
  kind: "SOW",
  varietyId: "v1",
  harvestWeek,
  harvestDate: harvestWeek,
  dueDate,
  overdue: dueDate < TODAY,
  plants: 40,
});

const routine = (over: Partial<RoutineInput> = {}): RoutineInput => ({
  id: "r1",
  name: "วัด EC/pH",
  weekdays: [0, 1, 2, 3, 4, 5, 6],
  readingLabel: "EC",
  readingUnit: "mS/cm",
  paused: false,
  archived: false,
  createdOn: "2026-12-01",
  ...over,
});

const entry = (over: Partial<LedgerEntry>): LedgerEntry => ({
  key: sowKey("v1", "2027-01-18"),
  amount: 10,
  reason: "TASK_ON_TIME",
  day: TODAY,
  dueDate: TODAY,
  ...over,
});

describe("points", () => {
  it("pays 10 for a Task recorded on or before its day", () => {
    expect(taskAward("k", TODAY, TODAY)).toMatchObject({ amount: 10, reason: "TASK_ON_TIME" });
    expect(taskAward("k", TODAY, "2026-12-20")).toMatchObject({ amount: 10 });
  });

  it("pays 3 for a late Task, by the day it is recorded, so backdating earns nothing extra", () => {
    // Recorded today for work due on the 20th: late, whatever date the grower types into the form.
    expect(taskAward("k", "2026-12-20", TODAY)).toMatchObject({ amount: POINTS.TASK_LATE, reason: "TASK_LATE" });
  });

  it("pays 0 to resolve a skipped Sow or a written-off nursery", () => {
    expect(resolvedAward("k", TODAY)).toMatchObject({ amount: 0, reason: "TASK_RESOLVED" });
  });

  it("has no award for kilograms", () => {
    expect(Object.keys(POINTS).some((k) => /KG/i.test(k))).toBe(false);
  });

  it("totals XP from earnings only and Coins from everything", () => {
    expect(totals([{ amount: 10 }, { amount: 20 }, { amount: -15 }])).toEqual({ xp: 30, coins: 15 });
    expect(totals([])).toEqual({ xp: 0, coins: 0 });
  });

  it("reads keys back", () => {
    expect(parseKey("harvest:p1")).toEqual({ kind: "HARVEST", placementId: "p1" });
    expect(parseKey("nonsense")).toBeNull();
  });
});

describe("dailyQuest", () => {
  const base = { today: TODAY, tasks: [] as Task[], entries: [] as LedgerEntry[], routines: [] as RoutineInput[], completions: [] };

  it("is empty, not 0/0, when nothing is due", () => {
    const quest = dailyQuest(base);
    expect(quest).toMatchObject({ empty: true, complete: false, done: 0, total: 0 });
  });

  it("puts overdue Tasks first and leaves out later ones", () => {
    const quest = dailyQuest({ ...base, tasks: [sow(TODAY, "2027-02-01"), sow("2026-12-20"), sow("2026-12-30", "2027-02-08")] });
    expect(quest.items.map((i) => i.state)).toEqual(["late", "open"]);
    expect(quest.total).toBe(2);
  });

  it("counts what was resolved today, including a skip", () => {
    const quest = dailyQuest({
      ...base,
      tasks: [sow(TODAY, "2027-02-01")],
      entries: [entry({}), entry({ key: sowKey("v1", "2027-01-11"), amount: 0, reason: "TASK_RESOLVED" })],
    });
    expect(quest).toMatchObject({ done: 2, total: 3, complete: false });
  });

  it("counts a nursery write-off as resolving", () => {
    const quest = dailyQuest({ ...base, entries: [entry({ key: "writeoff:b1", amount: 0, reason: "TASK_RESOLVED" })] });
    expect(quest).toMatchObject({ done: 1, total: 1, complete: true });
  });

  it("ignores what was resolved on other days", () => {
    expect(dailyQuest({ ...base, entries: [entry({ day: "2026-12-22" })] }).empty).toBe(true);
  });

  it("includes today's Routines, and marks them done with their Reading", () => {
    const quest = dailyQuest({
      ...base,
      routines: [routine(), routine({ id: "r2", name: "ล้างถัง", weekdays: [1] })],
      completions: [{ routineId: "r1", date: TODAY, reading: 1.4 }],
    });
    expect(quest.total).toBe(1);
    expect(quest.items[0]).toMatchObject({ kind: "ROUTINE", state: "done", reading: 1.4 });
  });

  it("does not carry a Routine missed yesterday into today", () => {
    const quest = dailyQuest({ ...base, routines: [routine({ weekdays: [2] })] }); // Tuesday only
    expect(quest.empty).toBe(true);
  });

  it("reopens the ring when a new item appears, and keeps the bonus", () => {
    const quest = dailyQuest({
      ...base,
      tasks: [sow(TODAY, "2027-02-01")],
      entries: [entry({}), entry({ key: `daily:${TODAY}`, amount: 20, reason: "DAILY_QUEST", dueDate: null })],
    });
    expect(quest).toMatchObject({ complete: false, bonusPaid: true, done: 1, total: 2 });
  });
});

describe("routineDueOn", () => {
  it("leaves out paused and archived Routines", () => {
    expect(routineDueOn(routine({ paused: true }), TODAY)).toBe(false);
    expect(routineDueOn(routine({ archived: true }), TODAY)).toBe(false);
    expect(routineDueOn(routine(), TODAY)).toBe(true);
  });
  it("is not due before it existed", () => {
    expect(routineDueOn(routine({ createdOn: "2026-12-24" }), TODAY)).toBe(false);
  });
});

describe("dayOutcome", () => {
  const D = "2026-12-22";
  const base = { date: D, tasks: [] as Task[], entries: [] as LedgerEntry[], routines: [] as RoutineInput[], completions: [] };

  it("is empty with nothing to do", () => {
    expect(dayOutcome(base)).toBe("EMPTY");
  });
  it("is complete when everything was resolved that day", () => {
    expect(dayOutcome({ ...base, entries: [entry({ day: D, dueDate: D })] })).toBe("COMPLETE");
  });
  it("is missed when a Task due by then is still open", () => {
    expect(dayOutcome({ ...base, tasks: [sow("2026-12-21")] })).toBe("MISSED");
  });
  it("is missed when a Task due by then was only done later", () => {
    expect(dayOutcome({ ...base, entries: [entry({ day: TODAY, dueDate: D })] })).toBe("MISSED");
  });
  it("is missed when a Routine due that day was not done", () => {
    expect(dayOutcome({ ...base, routines: [routine()] })).toBe("MISSED");
    expect(dayOutcome({ ...base, routines: [routine()], completions: [{ routineId: "r1", date: D, reading: null }] })).toBe(
      "COMPLETE",
    );
  });
});

describe("streak", () => {
  const days = (o: Record<string, Outcome>) => new Map(Object.entries(o));

  it("is 0 with no history", () => {
    expect(streak(new Map(), TODAY, false)).toBe(0);
  });
  it("includes today once it is complete", () => {
    expect(streak(new Map(), TODAY, true)).toBe(1);
  });
  it("passes over empty and missing days and stops at a missed one", () => {
    const history = days({
      "2026-12-22": "COMPLETE",
      "2026-12-21": "EMPTY",
      // 2026-12-20 has no Quest Day: counts as empty
      "2026-12-19": "COMPLETE",
      "2026-12-18": "MISSED",
      "2026-12-17": "COMPLETE",
    });
    expect(streak(history, TODAY, false)).toBe(2);
    expect(streak(history, TODAY, true)).toBe(3);
  });
});

describe("weeklyEarned", () => {
  const monday = "2026-12-14";
  it("pays when no day was missed", () => {
    expect(weeklyEarned(new Map([["2026-12-15", "COMPLETE" as Outcome]]), monday)).toBe(true);
  });
  it("does not pay when a day was missed", () => {
    expect(
      weeklyEarned(new Map<string, Outcome>([["2026-12-15", "COMPLETE"], ["2026-12-16", "MISSED"]]), monday),
    ).toBe(false);
  });
  it("does not pay for a week with nothing to do", () => {
    expect(weeklyEarned(new Map(), monday)).toBe(false);
  });
});

describe("weekDots", () => {
  it("shows the week from Monday, today and the days still to come", () => {
    const dots = weekDots(new Map<string, Outcome>([["2026-12-21", "COMPLETE"], ["2026-12-22", "MISSED"]]), TODAY, false);
    expect(dots.map((d) => d.state)).toEqual(["complete", "missed", "today", "future", "future", "future", "future"]);
  });
});
