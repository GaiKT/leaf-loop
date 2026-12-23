import type { IsoDate } from "./dates";
import type { SlotForecastWeek, WeekBatchLine, WeekPlan } from "./schedule";

export type LineKind = WeekBatchLine["kind"];
// Problems first, so a cell's first chip is the one that needs attention.
const KIND_ORDER: LineKind[] = ["MISSED", "LOST", "ACTIVE", "CLOSED", "PLANNED"];

const round = (n: number) => Math.round(n * 1000) / 1000;

export type PlanCell = { varietyId: string; targetKg: number; expectedKg: number; shortfallKg: number; kinds: LineKind[]; lines: WeekBatchLine[] };

export type PlanWeekColumn = {
  week: IsoDate;
  harvestDate: IsoDate;
  past: boolean;
  current: boolean;
  /** One per Variety, in the order given; null where the Variety has nothing that week. */
  cells: (PlanCell | null)[];
  targetKg: number;
  expectedKg: number;
  shortfallKg: number;
  /** Peak Slots against capacity; null for past weeks, which have no forecast. */
  slots: SlotForecastWeek | null;
};

/**
 * The plan as a grid: weeks across, Varieties down. Each week has its totals and Slot forecast; each cell lists
 * the kinds of Batch in it (planned, active, harvested, missed, lost) so they stay distinguishable.
 */
export function planGrid(input: {
  weeks: WeekPlan[];
  varietyIds: string[];
  slotForecast: SlotForecastWeek[];
  thisWeek: IsoDate;
}): PlanWeekColumn[] {
  const byWeek = new Map<IsoDate, WeekPlan[]>();
  for (const row of input.weeks) byWeek.set(row.week, [...(byWeek.get(row.week) ?? []), row]);
  const slots = new Map(input.slotForecast.map((s) => [s.week, s]));

  return [...byWeek.keys()].sort().map((week) => {
    const rows = byWeek.get(week)!;
    const past = week < input.thisWeek;
    const cells = input.varietyIds.map((id) => {
      const row = rows.find((r) => r.varietyId === id);
      if (!row) return null;
      const kinds = KIND_ORDER.filter((k) => row.lines.some((l) => l.kind === k));
      return { varietyId: id, targetKg: row.targetKg, expectedKg: row.expectedKg, shortfallKg: row.shortfallKg, kinds, lines: row.lines };
    });
    return {
      week,
      harvestDate: rows[0].harvestDate,
      past,
      current: week === input.thisWeek,
      cells,
      targetKg: round(rows.reduce((n, r) => n + r.targetKg, 0)),
      expectedKg: round(rows.reduce((n, r) => n + r.expectedKg, 0)),
      shortfallKg: round(rows.reduce((n, r) => n + r.shortfallKg, 0)),
      slots: past ? null : (slots.get(week) ?? null),
    };
  });
}
