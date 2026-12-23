import type { IsoDate } from "./dates";

/**
 * XP and Coins. The farm earns them together as a team; the ledger (PointEntry) is append-only and keyed so
 * each thing pays once, ever. XP is the sum of earnings and never goes down; Coins are earnings minus
 * purchases. No points are ever given for kilograms, so nobody is tempted to type a bigger number.
 */

export type PointReason =
  | "TASK_ON_TIME"
  | "TASK_LATE"
  | "TASK_RESOLVED"
  | "ROUTINE"
  | "DAILY_QUEST"
  | "WEEKLY_QUEST"
  | "PURCHASE";

export const POINTS = {
  TASK_ON_TIME: 10,
  TASK_LATE: 3,
  TASK_RESOLVED: 0,
  ROUTINE: 5,
  DAILY_QUEST: 20,
  WEEKLY_QUEST: 50,
} as const;

export type Award = { key: string; amount: number; reason: PointReason; dueDate: IsoDate | null };

/**
 * What finishing a Task pays. On time means the day it is recorded (Bangkok) is on or before its due date.
 * The date the grower types into the form does not count, so backdating earns nothing extra.
 */
export function taskAward(key: string, dueDate: IsoDate, recordedOn: IsoDate): Award {
  const onTime = recordedOn <= dueDate;
  return {
    key,
    amount: onTime ? POINTS.TASK_ON_TIME : POINTS.TASK_LATE,
    reason: onTime ? "TASK_ON_TIME" : "TASK_LATE",
    dueDate,
  };
}

/** A Task resolved without doing it (a skipped Sow, a nursery written off): it closes the item but pays 0. */
export function resolvedAward(key: string, dueDate: IsoDate): Award {
  return { key, amount: POINTS.TASK_RESOLVED, reason: "TASK_RESOLVED", dueDate };
}

export function routineAward(routineId: string, date: IsoDate): Award {
  return { key: routineKey(routineId, date), amount: POINTS.ROUTINE, reason: "ROUTINE", dueDate: date };
}

// Ledger keys: one payment per thing, ever.
export const sowKey = (varietyId: string, harvestWeek: IsoDate) => `sow:${varietyId}:${harvestWeek}`;
export const transplantKey = (batchId: string, day: IsoDate) => `transplant:${batchId}:${day}`;
export const writeOffKey = (batchId: string) => `writeoff:${batchId}`;
export const harvestKey = (placementId: string) => `harvest:${placementId}`;
export const routineKey = (routineId: string, date: IsoDate) => `routine:${routineId}:${date}`;
export const dailyKey = (date: IsoDate) => `daily:${date}`;
export const weeklyKey = (monday: IsoDate) => `weekly:${monday}`;
export const buyKey = (itemId: string) => `buy:${itemId}`;

export type LedgerKey =
  | { kind: "SOW"; varietyId: string; harvestWeek: IsoDate }
  | { kind: "TRANSPLANT"; batchId: string; day: IsoDate }
  | { kind: "WRITE_OFF"; batchId: string }
  | { kind: "HARVEST"; placementId: string }
  | { kind: "ROUTINE"; routineId: string; date: IsoDate }
  | { kind: "DAILY"; date: IsoDate }
  | { kind: "WEEKLY"; monday: IsoDate }
  | { kind: "BUY"; itemId: string };

/** Reads a ledger key back. null for anything unknown. */
export function parseKey(key: string): LedgerKey | null {
  const [head, a, b] = key.split(":");
  switch (head) {
    case "sow":
      return a && b ? { kind: "SOW", varietyId: a, harvestWeek: b } : null;
    case "transplant":
      return a && b ? { kind: "TRANSPLANT", batchId: a, day: b } : null;
    case "writeoff":
      return a ? { kind: "WRITE_OFF", batchId: a } : null;
    case "harvest":
      return a ? { kind: "HARVEST", placementId: a } : null;
    case "routine":
      return a && b ? { kind: "ROUTINE", routineId: a, date: b } : null;
    case "daily":
      return a ? { kind: "DAILY", date: a } : null;
    case "weekly":
      return a ? { kind: "WEEKLY", monday: a } : null;
    case "buy":
      return a ? { kind: "BUY", itemId: a } : null;
    default:
      return null;
  }
}

/** XP is the sum of earnings; Coins are everything, purchases included. */
export function totals(entries: { amount: number }[]): { xp: number; coins: number } {
  let xp = 0;
  let coins = 0;
  for (const entry of entries) {
    if (entry.amount > 0) xp += entry.amount;
    coins += entry.amount;
  }
  return { xp, coins };
}
