import { describe, expect, it } from "vitest";
import { gramsByTable, kgByWeek, lastWeeks, niceMax, readingSeries } from "./reports";

const today = "2026-12-23"; // a Wednesday

describe("lastWeeks", () => {
  it("ends with this week's Monday, oldest first", () => {
    const weeks = lastWeeks(today, 3);
    expect(weeks).toEqual(["2026-12-07", "2026-12-14", "2026-12-21"]);
  });
});

describe("niceMax", () => {
  it("rounds up to a readable axis and never returns 0", () => {
    expect(niceMax(0)).toBe(1);
    expect(niceMax(Number.NaN)).toBe(1);
    expect(niceMax(7)).toBe(10);
    expect(niceMax(23)).toBe(25);
    expect(niceMax(0.3)).toBe(0.5);
    expect(niceMax(100)).toBe(100);
  });
});

describe("kgByWeek", () => {
  const varieties = [
    { id: "g", name: "กรีนโอ๊ค" },
    { id: "r", name: "เรดโอ๊ค" },
  ];

  it("gives the farm total and each Variety, with the target in force each week", () => {
    const series = kgByWeek({
      weeks: lastWeeks(today, 3),
      varieties,
      targets: [
        { varietyId: "g", effectiveWeek: "2026-11-02", kgPerWeek: 5 },
        { varietyId: "g", effectiveWeek: "2026-12-21", kgPerWeek: 8 },
      ],
      harvests: [
        { varietyId: "g", harvestDate: "2026-12-08", kg: 2.5 },
        { varietyId: "g", harvestDate: "2026-12-10", kg: 3 },
        { varietyId: "g", harvestDate: "2026-12-22", kg: 4 },
        { varietyId: "g", harvestDate: "2026-11-01", kg: 99 }, // before the window
      ],
    });
    expect(series.map((s) => s.id)).toEqual(["all", "g"]); // เรดโอ๊ค had nothing
    expect(series[1].weeks).toEqual([
      { week: "2026-12-07", actual: 5.5, target: 5 },
      { week: "2026-12-14", actual: 0, target: 5 },
      { week: "2026-12-21", actual: 4, target: 8 },
    ]);
    expect(series[1].hitWeeks).toBe(1);
    expect(series[0].totalKg).toBe(9.5);
  });

  it("handles no data: one all-zero series and nothing else", () => {
    const series = kgByWeek({ weeks: lastWeeks(today, 1), varieties: [], targets: [], harvests: [] });
    expect(series).toEqual([{ id: "all", name: "ทุกพันธุ์", weeks: [{ week: "2026-12-21", actual: 0, target: 0 }], hitWeeks: 0, totalKg: 0 }]);
  });
});

describe("gramsByTable", () => {
  it("weighs harvested Placements, lists removed Tables by name, and leaves an idle Table without a figure", () => {
    const rows = gramsByTable({
      today,
      tables: [
        { id: "a", name: "โต๊ะ A" },
        { id: "b", name: "โต๊ะ B" },
      ],
      placements: [
        { tableId: "a", tableName: "โต๊ะ A", plantCount: 40, harvestDate: "2026-12-01", harvestKg: 5 },
        { tableId: "a", tableName: "โต๊ะ A", plantCount: 40, harvestDate: "2026-12-15", harvestKg: 4.6 },
        { tableId: null, tableName: "โต๊ะเก่า", plantCount: 20, harvestDate: "2026-11-20", harvestKg: 2 },
        { tableId: "b", tableName: "โต๊ะ B", plantCount: 30, harvestDate: null, harvestKg: null },
        { tableId: "b", tableName: "โต๊ะ B", plantCount: 30, harvestDate: "2026-08-01", harvestKg: 4 }, // older than 90 days
      ],
    });
    expect(rows).toEqual([
      { key: "a", name: "โต๊ะ A", removed: false, grams: 120, plants: 80, kg: 9.6 },
      { key: "b", name: "โต๊ะ B", removed: false, grams: null, plants: 0, kg: 0 },
      { key: "removed:โต๊ะเก่า", name: "โต๊ะเก่า", removed: true, grams: 100, plants: 20, kg: 2 },
    ]);
  });

  it("is empty with no Tables and no harvests", () => {
    expect(gramsByTable({ today, tables: [], placements: [] })).toEqual([]);
  });
});

describe("readingSeries", () => {
  it("splits the line where days were skipped", () => {
    const series = readingSeries(
      [
        { date: "2026-12-01", reading: 1.4 },
        { date: "2026-12-02", reading: 1.5 },
        { date: "2026-12-10", reading: 1.8 },
        { date: "2026-12-11", reading: null },
        { date: "2026-12-12", reading: 1.6 },
      ],
      today,
    );
    expect(series.segments).toEqual([[0, 1], [2, 3]]);
    expect(series.latest).toEqual({ date: "2026-12-12", value: 1.6 });
    expect([series.min, series.max]).toEqual([1.4, 1.8]);
  });

  it("handles a single Reading and no Readings", () => {
    expect(readingSeries([{ date: "2026-12-20", reading: 6.1 }], today).segments).toEqual([[0]]);
    const none = readingSeries([], today);
    expect(none).toEqual({ points: [], segments: [], latest: null, min: 0, max: 0 });
  });
});
