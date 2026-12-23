import { describe, expect, it } from "vitest";
import { calendarEvents, monthRange, monthWeeks, pickMonth, shiftMonth } from "./plan-calendar";
import type { WeekBatchLine, WeekPlan } from "./schedule";

const line = (over: Partial<WeekBatchLine> = {}): WeekBatchLine => ({
  kind: "PLANNED",
  batchId: null,
  varietyId: "v1",
  harvestWeek: "2026-12-28",
  sowDate: "2026-11-20",
  transplantDate: "2026-12-04",
  harvestDate: "2026-12-28",
  kg: 5,
  actual: false,
  ...over,
});

const week = (lines: WeekBatchLine[], at = "2026-12-28"): WeekPlan => ({
  varietyId: "v1",
  week: at,
  harvestDate: at,
  targetKg: 5,
  expectedKg: 5,
  actualKg: 0,
  shortfallKg: 0,
  lines,
});

describe("monthWeeks", () => {
  it("covers the month in whole Monday-first weeks", () => {
    const weeks = monthWeeks("2026-12");
    expect(weeks[0][0]).toBe("2026-11-30"); // 1 Dec 2026 is a Tuesday
    expect(weeks.at(-1)!.at(-1)).toBe("2027-01-03");
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks).toHaveLength(5);
  });

  it("starts on the 1st when the month starts on a Monday", () => {
    expect(monthWeeks("2027-02")[0][0]).toBe("2027-02-01");
    expect(monthWeeks("2027-02")).toHaveLength(4);
  });
});

describe("shiftMonth", () => {
  it("crosses years both ways", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  });
});

describe("pickMonth", () => {
  const range = { from: "2026-10", to: "2027-03" };
  it("takes a real month inside the range", () => {
    expect(pickMonth("2027-02", "2026-12-23", range)).toBe("2027-02");
  });
  it("falls back to this month for anything else", () => {
    for (const bad of [undefined, "", "2027-13", "2027-2", "2025-01", "2028-01", "x"]) {
      expect(pickMonth(bad, "2026-12-23", range)).toBe("2026-12");
    }
  });
});

describe("calendarEvents", () => {
  it("puts sow, transplant and harvest on their days", () => {
    const events = calendarEvents([week([line()])]);
    expect(events.get("2026-11-20")?.map((e) => e.step)).toEqual(["SOW"]);
    expect(events.get("2026-12-04")?.map((e) => e.step)).toEqual(["TRANSPLANT"]);
    expect(events.get("2026-12-28")?.[0]).toMatchObject({ step: "HARVEST", kg: 5, kind: "PLANNED" });
  });

  it("shows only the sow of a lost Batch", () => {
    const events = calendarEvents([week([line({ kind: "LOST", batchId: "b1" })])]);
    expect([...events.keys()]).toEqual(["2026-11-20"]);
  });

  it("orders a day's events sow, transplant, harvest", () => {
    const a = line({ harvestDate: "2026-12-04", varietyId: "v1" });
    const b = line({ sowDate: "2026-12-04", transplantDate: "2026-12-18", harvestDate: "2027-01-04", varietyId: "v2" });
    const events = calendarEvents([week([a]), week([b], "2027-01-04")]);
    expect(events.get("2026-12-04")?.map((e) => e.step)).toEqual(["SOW", "TRANSPLANT", "HARVEST"]);
  });

  it("does not repeat a Batch listed in two weeks", () => {
    const l = line({ batchId: "b1", kind: "ACTIVE" });
    const events = calendarEvents([week([l]), week([l], "2027-01-04")]);
    expect(events.get("2026-11-20")).toHaveLength(1);
  });
});

describe("monthRange", () => {
  it("spans every event month and this month", () => {
    expect(monthRange(["2026-11-20", "2027-02-01"], "2026-12-23")).toEqual({ from: "2026-11", to: "2027-02" });
    expect(monthRange([], "2026-12-23")).toEqual({ from: "2026-12", to: "2026-12" });
  });
});
