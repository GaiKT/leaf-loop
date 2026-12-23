import { actualRates, currentKgPerWeek, rateImpact, type ActualRates, type VarietyRates } from "./actual-rates";
import { mondayOf } from "./dates";
import { loadFarmPlan } from "./farm-plan";

export type RatesView = {
  variety: VarietyRates & { id: string; name: string };
  rates: ActualRates;
  kgPerWeek: number;
  /** Total Slots on every Table. */
  capacity: number;
  /** Standing Slots of every other Variety at its current rates and target. */
  otherSlots: number;
};

/** Everything the Actual Rates card needs for one Variety; null when it isn't on this farm. */
export async function loadRatesView(farm: { id: string; harvestWeekday: number }, varietyId: string): Promise<RatesView | null> {
  const { input, today } = await loadFarmPlan(farm);
  const variety = input.varieties.find((v) => v.id === varietyId);
  if (!variety) return null;
  const monday = mondayOf(today);
  const batches = input.batches
    .filter((b) => b.varietyId === varietyId)
    .map((b) => ({ sowDate: b.sowDate, sownCount: b.sownCount, readyCount: b.readyCount ?? null, placements: b.placements }));
  const otherSlots = input.varieties
    .filter((v) => v.id !== varietyId)
    .reduce((n, v) => n + rateImpact(v, currentKgPerWeek(input.targets, v.id, monday)).standingSlots, 0);
  return {
    variety,
    rates: actualRates(variety, batches),
    kgPerWeek: currentKgPerWeek(input.targets, varietyId, monday),
    capacity: input.slotCapacity,
    otherSlots,
  };
}
