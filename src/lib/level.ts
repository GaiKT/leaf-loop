import type { Stage } from "@/components/buddy/art";

/**
 * The farm's Level comes from XP through a fixed table: each Level costs 50 XP more than the one before
 * (100 to reach Level 2, then 150, 200 …). XP never goes down, so neither does the Level.
 */
const FIRST_STEP = 100;
const STEP_RISE = 50;

/** XP needed to reach `level` from zero. Level 1 needs none. */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  const steps = level - 1;
  return steps * FIRST_STEP + (STEP_RISE * steps * (steps - 1)) / 2;
}

export type LevelInfo = {
  level: number;
  /** XP earned inside the current Level. */
  intoLevel: number;
  /** XP the current Level takes to finish. */
  levelSize: number;
  /** XP still needed for the next Level. */
  toNext: number;
};

export function levelFromXp(xp: number): LevelInfo {
  const safe = Number.isFinite(xp) && xp > 0 ? Math.floor(xp) : 0;
  let level = 1;
  while (xpForLevel(level + 1) <= safe) level += 1;
  const start = xpForLevel(level);
  const levelSize = xpForLevel(level + 1) - start;
  return { level, intoLevel: safe - start, levelSize, toNext: start + levelSize - safe };
}

/** The Plant Buddy's stage for a Level: seed, seedling, young leaves, full head, flowering. */
export function stageForLevel(level: number): Stage {
  if (level >= 11) return 5;
  if (level >= 7) return 4;
  if (level >= 4) return 3;
  if (level >= 2) return 2;
  return 1;
}

export const STAGE_NAME: Record<Stage, string> = {
  1: "เมล็ด",
  2: "ต้นกล้า",
  3: "ใบอ่อน",
  4: "ผักโต",
  5: "ออกดอก",
};
