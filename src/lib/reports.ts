import { addDays, daysBetween, mondayOf, type IsoDate } from "./dates";

export const REPORT_WEEKS = 12;
export const TABLE_DAYS = 90;
export const READING_DAYS = 30;
/** Readings further apart than this are drawn as separate pieces, not joined across the gap. */
export const READING_GAP_DAYS = 3;

const round = (n: number, places = 1) => Math.round(n * 10 ** places) / 10 ** places;

/** The `count` Mondays ending with this week's, oldest first. */
export function lastWeeks(today: IsoDate, count = REPORT_WEEKS): IsoDate[] {
  const monday = mondayOf(today);
  return Array.from({ length: count }, (_, i) => addDays(monday, -7 * (count - 1 - i)));
}

/** A rounded-up axis maximum: 1, 2, 2.5 or 5 times a power of ten. Never 0, so an empty chart still has an axis. */
export function niceMax(value: number): number {
  if (!(value > 0) || !Number.isFinite(value)) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 2.5, 5, 10]) if (step * power >= value) return step * power;
  return 10 * power;
}

export type KgWeek = { week: IsoDate; actual: number; target: number };
export type KgSeries = { id: string; name: string; weeks: KgWeek[]; hitWeeks: number; totalKg: number };

/**
 * Actual kg harvested per week (the week of the harvest date) against the target in force that week, for the
 * whole farm ("all") and for each Variety that had a target or a harvest in the window.
 */
export function kgByWeek(input: {
  weeks: IsoDate[];
  varieties: { id: string; name: string }[];
  targets: { varietyId: string; effectiveWeek: IsoDate; kgPerWeek: number }[];
  harvests: { varietyId: string; harvestDate: IsoDate; kg: number }[];
}): KgSeries[] {
  const { weeks } = input;
  const inWindow = new Set(weeks);
  const targetOn = (varietyId: string, week: IsoDate) =>
    input.targets
      .filter((t) => t.varietyId === varietyId && t.effectiveWeek <= week)
      .sort((a, b) => a.effectiveWeek.localeCompare(b.effectiveWeek))
      .at(-1)?.kgPerWeek ?? 0;

  const perVariety = input.varieties.map((v) => {
    const actual = new Map<IsoDate, number>();
    for (const h of input.harvests) {
      const week = mondayOf(h.harvestDate);
      if (h.varietyId === v.id && inWindow.has(week)) actual.set(week, (actual.get(week) ?? 0) + h.kg);
    }
    return {
      id: v.id,
      name: v.name,
      weeks: weeks.map((week) => ({ week, actual: round(actual.get(week) ?? 0, 3), target: targetOn(v.id, week) })),
    };
  });

  const all = {
    id: "all",
    name: "ทุกพันธุ์",
    weeks: weeks.map((week, i) => ({
      week,
      actual: round(perVariety.reduce((n, v) => n + v.weeks[i].actual, 0), 3),
      target: round(perVariety.reduce((n, v) => n + v.weeks[i].target, 0), 3),
    })),
  };

  return [all, ...perVariety.filter((v) => v.weeks.some((w) => w.actual > 0 || w.target > 0))].map((s) => ({
    ...s,
    hitWeeks: s.weeks.filter((w) => w.target > 0 && w.actual >= w.target).length,
    totalKg: round(s.weeks.reduce((n, w) => n + w.actual, 0), 3),
  }));
}

export type TableYield = { key: string; name: string; removed: boolean; grams: number | null; plants: number; kg: number };

/**
 * Grams per plant for each Table over the window, from harvested Placements. A Table that has since been
 * removed is listed by the name saved on its Placements. A Table with no harvests has no figure, never NaN.
 */
export function gramsByTable(input: {
  today: IsoDate;
  days?: number;
  tables: { id: string; name: string }[];
  placements: { tableId: string | null; tableName: string; plantCount: number; harvestDate: IsoDate | null; harvestKg: number | null }[];
}): TableYield[] {
  const since = addDays(input.today, -(input.days ?? TABLE_DAYS));
  const rows = new Map<string, TableYield>();
  for (const t of input.tables) rows.set(t.id, { key: t.id, name: t.name, removed: false, grams: null, plants: 0, kg: 0 });

  for (const p of input.placements) {
    if (p.harvestDate === null || p.harvestKg === null || p.harvestDate < since || p.harvestDate > input.today) continue;
    if (p.plantCount <= 0) continue;
    const key = p.tableId ?? `removed:${p.tableName}`;
    const row = rows.get(key) ?? { key, name: p.tableName, removed: p.tableId === null, grams: null, plants: 0, kg: 0 };
    row.plants += p.plantCount;
    row.kg += p.harvestKg;
    rows.set(key, row);
  }
  return [...rows.values()]
    .map((r) => ({ ...r, kg: round(r.kg, 3), grams: r.plants > 0 ? Math.round((r.kg * 1000) / r.plants) : null }))
    .sort((a, b) => Number(a.removed) - Number(b.removed) || a.name.localeCompare(b.name, "th"));
}

export type ReadingSeries = {
  points: { date: IsoDate; value: number }[];
  /** Runs of point indexes to join with a line; a gap longer than READING_GAP_DAYS starts a new run. */
  segments: number[][];
  latest: { date: IsoDate; value: number } | null;
  min: number;
  max: number;
};

/** A Routine's Readings in the window, oldest first, split where days were skipped. */
export function readingSeries(readings: { date: IsoDate; reading: number | null }[], today: IsoDate, days = READING_DAYS): ReadingSeries {
  const since = addDays(today, -days);
  const points = readings
    .filter((r): r is { date: IsoDate; reading: number } => r.reading !== null && Number.isFinite(r.reading) && r.date >= since && r.date <= today)
    .map((r) => ({ date: r.date, value: r.reading }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const segments: number[][] = [];
  points.forEach((p, i) => {
    if (i > 0 && daysBetween(points[i - 1].date, p.date) <= READING_GAP_DAYS) segments.at(-1)!.push(i);
    else segments.push([i]);
  });
  const values = points.map((p) => p.value);
  return {
    points,
    segments,
    latest: points.at(-1) ?? null,
    min: values.length ? Math.min(...values) : 0,
    max: values.length ? Math.max(...values) : 0,
  };
}
