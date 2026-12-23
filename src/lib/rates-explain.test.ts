import { describe, expect, it } from "vitest";
import { actualRates, type RateBatch } from "./actual-rates";
import type { RatesView } from "./actual-rates-db";
import { ratesFacts, ratesMessages } from "./rates-explain";

const variety = { id: "v1", name: "กรีนโอ๊ค", germinationDays: 7, nurseryDays: 14, growOutDays: 28, survivalPercent: 90, gramsPerPlant: 150 };
const batch = (sowDate: string, ready: number): RateBatch => ({
  sowDate,
  sownCount: 100,
  readyCount: ready,
  placements: [{ transplantDate: sowDate, plantCount: 40, harvestDate: null, harvestKg: null }],
});

function view(batches: RateBatch[]): RatesView {
  return { variety, rates: actualRates(variety, batches), kgPerWeek: 6, capacity: 400, otherSlots: 100 };
}

describe("ratesFacts", () => {
  it("carries the computed rates and the impact of applying the ones with enough data", () => {
    const facts = ratesFacts(view([batch("2026-10-01", 75), batch("2026-10-08", 75), batch("2026-10-15", 75)]));
    expect(facts.rates.survivalPercent).toEqual({ actual: 75, setting: 90, batches: 3, enough: true });
    expect(facts.ifApplied.plantsToSowPerWeek).toEqual({ now: 45, after: 54 });
    expect(facts.ifApplied.farmSlotsUsed.now).toBe(260);
    expect(facts.ifApplied.farmCapacity).toBe(400);
  });

  it("leaves rates with too little data out of the impact, and marks them", () => {
    const facts = ratesFacts(view([batch("2026-10-01", 50)]));
    expect(facts.rates.survivalPercent.enough).toBe(false);
    expect(facts.ifApplied.plantsToSowPerWeek).toEqual({ now: 45, after: 45 });
  });

  it("tells the model not to recalculate", () => {
    const [system, user] = ratesMessages(ratesFacts(view([])));
    expect(system.content).toContain("ห้ามคำนวณใหม่");
    expect(user.content).toContain("กรีนโอ๊ค");
  });
});
