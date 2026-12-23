import { addDays, daysBetween, formatDayMonth, type IsoDate } from "@/lib/dates";
import type { ReadingSeries } from "@/lib/reports";

const W = 300;
const H = 120;
const PAD = { l: 34, r: 10, t: 10, b: 22 };

const fmt = (n: number) => n.toLocaleString("th-TH", { maximumFractionDigits: 2 });

/** One Reading over the window, by date. Skipped days break the line; a single Reading is a dot. */
export function ReadingChart({ series, today, days, label }: { series: ReadingSeries; today: IsoDate; days: number; label: string }) {
  const start = addDays(today, -days);
  const span = series.max - series.min;
  // Pad a flat line so it sits in the middle instead of on an edge.
  const lo = span > 0 ? series.min - span * 0.15 : series.min - 1;
  const hi = span > 0 ? series.max + span * 0.15 : series.max + 1;
  const x = (date: IsoDate) => PAD.l + (daysBetween(start, date) / days) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${label} ${days} วันล่าสุด`}>
      {[series.min, series.max].filter((v, i, all) => all.indexOf(v) === i).map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="var(--color-base-300)" strokeWidth="1" />
          <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" className="fill-[var(--color-soft)] text-[10px] tabular-nums">
            {fmt(v)}
          </text>
        </g>
      ))}
      {series.segments.map((run) =>
        run.length > 1 ? (
          <path
            key={run[0]}
            d={run.map((i, k) => `${k ? "L" : "M"}${x(series.points[i].date)} ${y(series.points[i].value)}`).join(" ")}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null,
      )}
      {series.points.map((p) => (
        <circle key={p.date} cx={x(p.date)} cy={y(p.value)} r="3" fill="var(--color-base-100)" stroke="var(--color-primary)" strokeWidth="2" />
      ))}
      <text x={PAD.l} y={H - 6} className="fill-[var(--color-soft)] text-[10px]">
        {formatDayMonth(start)}
      </text>
      <text x={W - PAD.r} y={H - 6} textAnchor="end" className="fill-[var(--color-soft)] text-[10px]">
        {formatDayMonth(today)}
      </text>
    </svg>
  );
}
