import { formatThaiDate, mondayOf } from "./dates";
import type { loadFarmPlan } from "./farm-plan";
import { formatCount, formatKg } from "./format";
import type { BoardNames } from "./quest-board";
import type { WeekPlan } from "./schedule";

type LoadedPlan = Awaited<ReturnType<typeof loadFarmPlan>>;

/** The names the quest board needs (Varieties, Tables), looked up from a loaded plan. */
export function boardNamesFor(loaded: LoadedPlan): BoardNames {
  const { input, placementTable } = loaded;
  const varieties = new Map(input.varieties.map((v) => [v.id, v.name]));
  const batchVariety = new Map(input.batches.map((b) => [b.id, varieties.get(b.varietyId) ?? ""]));
  const placements = new Map(
    input.batches.flatMap((b) =>
      b.placements.map((p) => [p.id, { variety: varieties.get(b.varietyId) ?? "", table: placementTable.get(p.id) ?? "" }]),
    ),
  );
  return {
    variety: (id) => varieties.get(id) ?? "",
    batchVariety: (id) => batchVariety.get(id) ?? "",
    placement: (id) => placements.get(id) ?? null,
    date: formatThaiDate,
    count: formatCount,
    kg: formatKg,
  };
}

/** This week's harvest summed over every Variety. */
export function weekTotals(loaded: LoadedPlan): { expectedKg: number; targetKg: number; shortfallKg: number } {
  const rows: WeekPlan[] = loaded.schedule.weeks.filter((w) => w.week === mondayOf(loaded.today));
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return {
    expectedKg: round(rows.reduce((sum, w) => sum + w.expectedKg, 0)),
    targetKg: round(rows.reduce((sum, w) => sum + w.targetKg, 0)),
    shortfallKg: round(rows.reduce((sum, w) => sum + w.shortfallKg, 0)),
  };
}
