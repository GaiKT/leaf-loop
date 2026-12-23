import { describe, expect, it } from "vitest";
import { actualRates, applyRates, median, rateImpact, type RateBatch, type VarietyRates } from "./actual-rates";
import { addDays } from "./dates";

const variety: VarietyRates = { germinationDays: 7, nurseryDays: 14, growOutDays: 28, survivalPercent: 90, gramsPerPlant: 150 };

/** A Batch sown `weeksAgo` weeks before 2026-12-21, transplanted after `toTable` days and harvested after `onTable`. */
function batch(
  weeksAgo: number,
  opts: Partial<{ sown: number; ready: number | null; toTable: number; onTable: number | null; plants: number; kg: number; placements: number }> = {},
): RateBatch {
  const sowDate = addDays("2026-12-21", -7 * weeksAgo);
  const { sown = 100, ready = 80, toTable = 21, onTable = 28, plants = 40, kg = 6, placements = 1 } = opts;
  const transplantDate = addDays(sowDate, toTable);
  return {
    sowDate,
    sownCount: sown,
    readyCount: ready,
    placements: Array.from({ length: placements }, () => ({
      transplantDate,
      plantCount: plants,
      harvestDate: onTable === null ? null : addDays(transplantDate, onTable),
      harvestKg: onTable === null ? null : kg,
    })),
  };
}

describe("median", () => {
  it("takes the middle, or the mean of the two middles", () => {
    expect(median([5, 1, 3])).toBe(3);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(median([])).toBeNull();
  });
});

describe("actualRates", () => {
  it("measures survival from the Ready Count, so discarded seedlings don't lower it", () => {
    // 80 of 100 seedlings were in hand; only 40 went to a Table for lack of space.
    const rates = actualRates(variety, [batch(1), batch(2), batch(3)]);
    expect(rates.survival.actual).toBe(80);
    expect(rates.survival.suggested).toBe(80);
  });

  it("skips Batches without a Ready Count", () => {
    const rates = actualRates(variety, [batch(1, { ready: null }), batch(2, { ready: 50 }), batch(3, { ready: 70 })]);
    expect(rates.survival.batches).toBe(2);
    expect(rates.survival.actual).toBe(60);
  });

  it("uses only the 6 most recently sown Batches", () => {
    const old = Array.from({ length: 4 }, (_, i) => batch(10 + i, { ready: 10 }));
    const fresh = Array.from({ length: 6 }, (_, i) => batch(1 + i, { ready: 90 }));
    const rates = actualRates(variety, [...old, ...fresh]);
    expect(rates.survival.batches).toBe(6);
    expect(rates.survival.actual).toBe(90);
  });

  it("flags fewer than 3 Batches", () => {
    const rates = actualRates(variety, [batch(1), batch(2)]);
    expect(rates.survival.enough).toBe(false);
    expect(actualRates(variety, [batch(1), batch(2), batch(3)]).survival.enough).toBe(true);
  });

  it("weighs grams per plant over harvested Placements", () => {
    const rates = actualRates(variety, [batch(1, { kg: 6, plants: 40 }), batch(2, { kg: 3, plants: 20, placements: 2 }), batch(3, { onTable: null })]);
    // (6 + 3 + 3) kg over (40 + 20 + 20) plants; the unharvested Batch is not counted.
    expect(rates.gramsPerPlant.actual).toBe(150);
    expect(rates.gramsPerPlant.batches).toBe(2);
  });

  it("takes medians for Sow-to-Transplant and Grow-out, Grow-out approximate", () => {
    const rates = actualRates(variety, [
      batch(1, { toTable: 20, onTable: 30 }),
      batch(2, { toTable: 24, onTable: 26 }),
      batch(3, { toTable: 22, onTable: 35 }),
    ]);
    expect(rates.sowToTransplant.actual).toBe(22);
    expect(rates.sowToTransplant.suggested).toBe(15); // 22 days less 7 germination days
    expect(rates.growOut.actual).toBe(30);
    expect(rates.growOut.approximate).toBe(true);
  });

  it("keeps the nursery-days suggestion at least 1", () => {
    const rates = actualRates(variety, [batch(1, { toTable: 5 }), batch(2, { toTable: 6 }), batch(3, { toTable: 7 })]);
    expect(rates.sowToTransplant.suggested).toBe(1);
  });

  it("leaves Batches lost in the nursery out of everything but survival", () => {
    const lost = { ...batch(1, { ready: 0 }), placements: [] };
    const rates = actualRates(variety, [lost, batch(2), batch(3)]);
    expect(rates.survival.batches).toBe(3);
    expect(rates.sowToTransplant.batches).toBe(2);
    expect(rates.gramsPerPlant.batches).toBe(2);
  });

  it("gives no data, never NaN, for zero sown or zero plants", () => {
    const rates = actualRates(variety, [batch(1, { sown: 0, plants: 0 }), batch(2, { sown: 0, plants: 0 })]);
    for (const rate of Object.values(rates).filter((r) => r.field !== "nurseryDays" && r.field !== "growOutDays")) {
      expect(rate.actual).toBeNull();
      expect(rate.suggested).toBeNull();
      expect(rate.enough).toBe(false);
    }
    expect(JSON.stringify(rates)).not.toContain("NaN");
  });

  it("has nothing for a Variety with no Batches", () => {
    const rates = actualRates(variety, []);
    expect(Object.values(rates).every((r) => r.actual === null && r.batches === 0)).toBe(true);
  });
});

describe("applyRates and rateImpact", () => {
  it("changes only the chosen fields", () => {
    const rates = actualRates(variety, [batch(1), batch(2), batch(3)]);
    expect(applyRates(variety, rates, ["survivalPercent"])).toEqual({ ...variety, survivalPercent: 80 });
  });

  it("shows more plants to sow when survival drops", () => {
    const before = rateImpact(variety, 6);
    const after = rateImpact({ ...variety, survivalPercent: 80 }, 6);
    expect(before).toEqual({ plantsToSow: 45, standingSlots: 160 });
    expect(after.plantsToSow).toBe(50);
    expect(rateImpact(variety, 0)).toEqual({ plantsToSow: 0, standingSlots: 0 });
  });
});
