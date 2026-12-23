/**
 * The Ready Count is how many seedlings were in hand at a Batch's first Transplant. Survival in the
 * Actual Rates is measured from it, so seedlings thrown away for lack of space are not counted as deaths.
 */

export type ReadyCountBatch = {
  sownCount: number;
  /** null = nothing transplanted yet. */
  nurseryRemaining: number | null;
  readyCount: number | null;
};

/**
 * The Ready Count after a Transplant of `available` seedlings. Only the first Transplant (nothing moved
 * before) records it; a later Transplant of kept seedlings leaves it alone.
 */
export function readyCountAfterTransplant(batch: ReadyCountBatch, available: number): number | null {
  return batch.nurseryRemaining === null ? available : batch.readyCount;
}

/**
 * The range a grower may correct the Ready Count to: at least the plants already placed plus any kept in
 * the nursery, and at most the sown count.
 */
export function readyCountBounds(batch: { sownCount: number; nurseryRemaining: number | null }, placedPlants: number) {
  const min = Math.max(placedPlants + (batch.nurseryRemaining ?? 0), 1);
  return { min, max: Math.max(batch.sownCount, min) };
}

/** A Thai message when `value` is outside the bounds, otherwise null. */
export function readyCountError(value: number, bounds: { min: number; max: number }): string | null {
  if (!Number.isInteger(value)) return "กรอกจำนวนเป็นจำนวนเต็ม";
  if (value < bounds.min) return `ต้องไม่น้อยกว่าที่ย้ายปลูกและที่เหลือในอนุบาลรวมกัน (${bounds.min} ต้น)`;
  if (value > bounds.max) return `ต้องไม่เกินจำนวนที่เพาะ (${bounds.max} ต้น)`;
  return null;
}

/**
 * Keeps a recorded Ready Count consistent after the counts around it change (a Placement edited upwards,
 * the sown count corrected downwards). It never invents one for a Batch that has none.
 */
export function reconcileReadyCount(
  readyCount: number | null,
  accounted: number,
  sownCount: number,
): number | null {
  if (readyCount === null) return null;
  return Math.min(Math.max(readyCount, accounted), sownCount);
}
