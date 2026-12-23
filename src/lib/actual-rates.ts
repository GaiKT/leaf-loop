import { daysBetween, type IsoDate } from "./dates";
import { plantCounts, standingSlots } from "./schedule";

/** Each rate looks at this many of the most recently sown Batches that have its data. */
export const RATE_WINDOW = 6;
/** Below this many Batches a rate says "ข้อมูลยังน้อย". */
export const MIN_BATCHES = 3;

export type RateBatch = {
  sowDate: IsoDate;
  sownCount: number;
  /** Seedlings in hand at the first Transplant; null when not recorded. */
  readyCount: number | null;
  placements: { transplantDate: IsoDate; plantCount: number; harvestDate: IsoDate | null; harvestKg: number | null }[];
};

export type VarietyRates = {
  germinationDays: number;
  nurseryDays: number;
  growOutDays: number;
  survivalPercent: number;
  gramsPerPlant: number;
};

/** The Variety field a rate would change when applied. */
export type RateField = "survivalPercent" | "gramsPerPlant" | "nurseryDays" | "growOutDays";

export type Rate = {
  field: RateField;
  /** What the Batches really did, in the rate's own unit; null with no data. */
  actual: number | null;
  /** The value the Variety field would be set to; null with no data. */
  suggested: number | null;
  /** The Variety's current value of the same field. */
  current: number;
  batches: number;
  enough: boolean;
  approximate: boolean;
};

export type ActualRates = {
  survival: Rate;
  gramsPerPlant: Rate;
  /** `actual` is the median days from Sow to the first Transplant; `suggested` is nursery days. */
  sowToTransplant: Rate;
  growOut: Rate;
};

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const recent = (batches: RateBatch[]) => batches.slice(0, RATE_WINDOW);

function rate(field: RateField, current: number, batches: number, actual: number | null, suggested: number | null, approximate = false): Rate {
  const usable = actual !== null && Number.isFinite(actual) && suggested !== null && Number.isFinite(suggested);
  return {
    field,
    actual: usable ? actual : null,
    suggested: usable ? suggested : null,
    current,
    batches: usable ? batches : 0,
    enough: usable && batches >= MIN_BATCHES,
    approximate,
  };
}

const harvested = (b: RateBatch) =>
  b.placements.filter((p) => p.harvestDate !== null && p.harvestKg !== null && p.plantCount > 0);

/**
 * What a Variety's recent Batches really did. Survival counts seedlings in hand at the first Transplant, so
 * seedlings thrown away for lack of space are not deaths. Batches that never reached a Table (lost in the
 * nursery) count only for survival.
 */
export function actualRates(variety: VarietyRates, batches: RateBatch[]): ActualRates {
  const newestFirst = [...batches].sort((a, b) => b.sowDate.localeCompare(a.sowDate));
  const reachedTable = newestFirst.filter((b) => b.placements.length > 0);

  // Survival: sum ready ÷ sum sown over Batches that recorded a Ready Count.
  const withReady = recent(newestFirst.filter((b) => b.readyCount !== null && b.sownCount > 0));
  const sown = withReady.reduce((n, b) => n + b.sownCount, 0);
  const ready = withReady.reduce((n, b) => n + (b.readyCount ?? 0), 0);
  const survival = sown > 0 ? Math.min(100, (ready / sown) * 100) : null;

  // Grams per plant: harvested kg over the plants in harvested Placements.
  const withHarvest = recent(reachedTable.filter((b) => harvested(b).length > 0));
  const placements = withHarvest.flatMap(harvested);
  const plants = placements.reduce((n, p) => n + p.plantCount, 0);
  const grams = plants > 0 ? (placements.reduce((n, p) => n + (p.harvestKg ?? 0), 0) * 1000) / plants : null;

  // Sow to Transplant: median days to the first Transplant. Germination stays; the rest is nursery.
  const transplanted = recent(reachedTable);
  const toTransplant = median(
    transplanted.map((b) => daysBetween(b.sowDate, b.placements.map((p) => p.transplantDate).sort()[0])),
  );

  // Grow-out: median days on the Table per harvested Placement. Approximate: harvests wait for the Harvest Day.
  const growOut = median(
    placements.map((p) => daysBetween(p.transplantDate, p.harvestDate as IsoDate)).filter((d) => d >= 0),
  );

  return {
    survival: rate("survivalPercent", variety.survivalPercent, withReady.length, survival, survival === null ? null : clamp(Math.round(survival), 1, 100)),
    gramsPerPlant: rate("gramsPerPlant", variety.gramsPerPlant, withHarvest.length, grams, grams === null ? null : clamp(Math.round(grams), 1, 5000)),
    sowToTransplant: rate(
      "nurseryDays",
      variety.nurseryDays,
      transplanted.length,
      toTransplant,
      toTransplant === null ? null : Math.max(1, Math.round(toTransplant) - variety.germinationDays),
    ),
    growOut: rate("growOutDays", variety.growOutDays, withHarvest.length, growOut, growOut === null ? null : Math.max(1, Math.round(growOut)), true),
  };
}

export type RateImpact = { plantsToSow: number; standingSlots: number };

/** Plants to sow per week and Standing Slots for a target at the given rates. */
export function rateImpact(rates: Pick<VarietyRates, "survivalPercent" | "gramsPerPlant" | "growOutDays">, kgPerWeek: number): RateImpact {
  if (kgPerWeek <= 0) return { plantsToSow: 0, standingSlots: 0 };
  return { plantsToSow: plantCounts(kgPerWeek, rates).plantsToSow, standingSlots: standingSlots(rates, kgPerWeek) };
}

/** The Variety's rates with the chosen Actual Rates applied. Rates without data are left as they are. */
export function applyRates(variety: VarietyRates, rates: ActualRates, fields: RateField[]): VarietyRates {
  const next = { ...variety };
  for (const rate of Object.values(rates)) {
    if (fields.includes(rate.field) && rate.suggested !== null) next[rate.field] = rate.suggested;
  }
  return next;
}

/** The target in force this week, or the next one that starts later; 0 when there is none. */
export function currentKgPerWeek(targets: { varietyId: string; effectiveWeek: IsoDate; kgPerWeek: number }[], varietyId: string, monday: IsoDate): number {
  const own = targets.filter((t) => t.varietyId === varietyId).sort((a, b) => a.effectiveWeek.localeCompare(b.effectiveWeek));
  const now = own.filter((t) => t.effectiveWeek <= monday).at(-1);
  return (now ?? own[0])?.kgPerWeek ?? 0;
}
