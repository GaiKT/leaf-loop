import { describe, expect, it } from "vitest";
import { planGrid } from "./plan-grid";
import type { WeekBatchLine, WeekPlan } from "./schedule";

const line = (kind: WeekBatchLine["kind"], kg = 2): WeekBatchLine => ({
  kind,
  batchId: kind === "PLANNED" || kind === "MISSED" ? null : "b",
  varietyId: "g",
  harvestWeek: "2026-12-21",
  sowDate: "2026-11-23",
  transplantDate: "2026-12-07",
  harvestDate: "2026-12-21",
  kg,
  actual: kind === "CLOSED",
});

const week = (w: string, varietyId: string, lines: WeekBatchLine[], targetKg = 5): WeekPlan => {
  const expectedKg = lines.reduce((n, l) => n + l.kg, 0);
  return { varietyId, week: w, harvestDate: w, targetKg, expectedKg, actualKg: 0, shortfallKg: Math.max(0, targetKg - expectedKg), lines };
};

describe("planGrid", () => {
  it("lays weeks across and Varieties down, with totals and a gap where a Variety has nothing", () => {
    const grid = planGrid({
      weeks: [
        week("2026-12-28", "g", [line("PLANNED", 5)]),
        week("2026-12-21", "g", [line("ACTIVE", 3), line("MISSED", 0)]),
        week("2026-12-21", "r", [line("CLOSED", 4)], 4),
      ],
      varietyIds: ["g", "r"],
      slotForecast: [{ week: "2026-12-21", peak: 90, capacity: 80, over: true }],
      thisWeek: "2026-12-21",
    });
    expect(grid.map((c) => c.week)).toEqual(["2026-12-21", "2026-12-28"]);
    expect(grid[0]).toMatchObject({ current: true, past: false, targetKg: 9, expectedKg: 7, shortfallKg: 2, slots: { over: true } });
    expect(grid[0].cells[0]!.kinds).toEqual(["MISSED", "ACTIVE"]);
    expect(grid[0].cells[1]!.kinds).toEqual(["CLOSED"]);
    expect(grid[1].cells[1]).toBeNull();
    expect(grid[1].slots).toBeNull();
  });

  it("gives past weeks no Slot forecast", () => {
    const grid = planGrid({
      weeks: [week("2026-12-14", "g", [line("CLOSED")])],
      varietyIds: ["g"],
      slotForecast: [{ week: "2026-12-14", peak: 1, capacity: 1, over: false }],
      thisWeek: "2026-12-21",
    });
    expect(grid[0]).toMatchObject({ past: true, slots: null });
  });

  it("is empty with no weeks", () => {
    expect(planGrid({ weeks: [], varietyIds: ["g"], slotForecast: [], thisWeek: "2026-12-21" })).toEqual([]);
  });
});
