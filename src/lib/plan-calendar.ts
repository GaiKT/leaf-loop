import { addDays, mondayOf, type IsoDate } from "./dates";
import type { PlanWeekColumn } from "./plan-grid";
import type { WeekBatchLine, WeekPlan } from "./schedule";

export type Step = "SOW" | "TRANSPLANT" | "HARVEST";

/** Something to do (or that was done) on one day for one Batch. */
export type CalEvent = {
  step: Step;
  varietyId: string;
  kind: WeekBatchLine["kind"];
  kg: number;
  batchId: string | null;
  /** The week the Batch was planned for; with `varietyId` it finds the Sow page of a missed Batch. */
  harvestWeek: IsoDate;
  actual: boolean;
};

/** A harvest day's week, against its target. */
export type WeekSummary = {
  week: IsoDate;
  expectedKg: number;
  targetKg: number;
  shortfallKg: number;
  past: boolean;
  slotsOver: number;
};

export type MonthKey = string; // "YYYY-MM"

const STEP_ORDER: Step[] = ["SOW", "TRANSPLANT", "HARVEST"];

/** "YYYY-MM" for a date. */
export const monthOf = (date: IsoDate): MonthKey => date.slice(0, 7);

/** The first day of the month before or after. */
export function shiftMonth(month: MonthKey, by: number): MonthKey {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}

/**
 * The month to show: the one asked for if it is a real month within `range`, otherwise the month of `today`.
 * Anything odd in the URL just lands on this month.
 */
export function pickMonth(asked: string | undefined, today: IsoDate, range: { from: MonthKey; to: MonthKey }): MonthKey {
  if (asked && /^\d{4}-(0[1-9]|1[0-2])$/.test(asked) && asked >= range.from && asked <= range.to) return asked;
  return monthOf(today);
}

/** Whole weeks, Monday first, that cover the month. Days of the next or previous month fill the edges. */
export function monthWeeks(month: MonthKey): IsoDate[][] {
  const first = `${month}-01`;
  const next = `${shiftMonth(month, 1)}-01`;
  const weeks: IsoDate[][] = [];
  for (let start = mondayOf(first); start < next; start = addDays(start, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(start, i)));
  }
  return weeks;
}

/**
 * Every Batch line becomes up to three dated events: sow, transplant and harvest. A lost Batch never
 * reached a Table, so it shows only its sow. Within a day, events run sow → transplant → harvest.
 */
export function calendarEvents(weeks: WeekPlan[]): Map<IsoDate, CalEvent[]> {
  const byDay = new Map<IsoDate, CalEvent[]>();
  const put = (date: IsoDate, step: Step, line: WeekBatchLine) => {
    const event: CalEvent = {
      step,
      varietyId: line.varietyId,
      kind: line.kind,
      kg: line.kg,
      batchId: line.batchId,
      harvestWeek: line.harvestWeek,
      actual: line.actual,
    };
    byDay.set(date, [...(byDay.get(date) ?? []), event]);
  };
  // A Batch can appear in more than one week's lines; one set of events per Batch is enough.
  const seen = new Set<string>();
  for (const week of weeks) {
    for (const line of week.lines) {
      const key = `${line.batchId ?? "plan"}|${line.varietyId}|${line.harvestWeek}|${line.sowDate}|${line.harvestDate}`;
      if (seen.has(key)) continue;
      seen.add(key);
      put(line.sowDate, "SOW", line);
      if (line.kind === "LOST") continue;
      put(line.transplantDate, "TRANSPLANT", line);
      put(line.harvestDate, "HARVEST", line);
    }
  }
  for (const events of byDay.values()) events.sort((a, b) => STEP_ORDER.indexOf(a.step) - STEP_ORDER.indexOf(b.step));
  return byDay;
}

/** The week totals, keyed by the week's harvest day. */
export function harvestSummaries(grid: PlanWeekColumn[]): Map<IsoDate, WeekSummary> {
  return new Map(
    grid.map((col) => [
      col.harvestDate,
      {
        week: col.week,
        expectedKg: col.expectedKg,
        targetKg: col.targetKg,
        shortfallKg: col.shortfallKg,
        past: col.past,
        slotsOver: col.slots?.over ? col.slots.peak - col.slots.capacity : 0,
      },
    ]),
  );
}

/** The months that have anything in them, widened to include this month. */
export function monthRange(days: Iterable<IsoDate>, today: IsoDate): { from: MonthKey; to: MonthKey } {
  let from = monthOf(today);
  let to = from;
  for (const day of days) {
    const m = monthOf(day);
    if (m < from) from = m;
    if (m > to) to = m;
  }
  return { from, to };
}
