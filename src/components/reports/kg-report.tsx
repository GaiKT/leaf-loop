"use client";

import { useState } from "react";
import { formatDayMonth } from "@/lib/dates";
import { formatKg } from "@/lib/format";
import { niceMax, type KgSeries } from "@/lib/reports";

const W = 640;
const H = 220;
const PAD = { l: 40, r: 8, t: 14, b: 28 };

function KgChart({ series }: { series: KgSeries }) {
  const weeks = series.weeks;
  const max = niceMax(Math.max(...weeks.map((w) => Math.max(w.actual, w.target)), 0));
  const slot = (W - PAD.l - PAD.r) / Math.max(1, weeks.length);
  const y = (v: number) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b);
  const ticks = [0, max / 2, max];
  // Label every week when there are few, otherwise every third, always including the last.
  const step = weeks.length <= 6 ? 1 : 3;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="max-h-72 w-full" aria-hidden="true">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="var(--color-base-300)" strokeWidth="1" />
          <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" className="fill-[var(--color-soft)] text-[11px] tabular-nums">
            {v.toLocaleString("th-TH", { maximumFractionDigits: 1 })}
          </text>
        </g>
      ))}
      {weeks.map((w, i) => {
        const x = PAD.l + i * slot;
        const under = w.target > 0 && w.actual < w.target;
        const height = y(0) - y(w.actual);
        return (
          <g key={w.week}>
            {w.actual > 0 && (
              <rect
                x={x + slot * 0.18}
                y={y(w.actual)}
                width={slot * 0.64}
                height={Math.max(2, height)}
                rx="5"
                fill={under ? "var(--color-warning)" : "var(--color-primary)"}
              />
            )}
            {w.target > 0 && (
              <line
                x1={x + slot * 0.08}
                x2={x + slot * 0.92}
                y1={y(w.target)}
                y2={y(w.target)}
                stroke="var(--color-base-content)"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            )}
            {(i % step === (weeks.length - 1) % step) && (
              <text x={x + slot / 2} y={H - 8} textAnchor="middle" className="fill-[var(--color-soft)] text-[11px]">
                {formatDayMonth(w.week)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Actual kg against target for the last 12 weeks, for the farm or one Variety, with the numbers as a table. */
export function KgReport({ series }: { series: KgSeries[] }) {
  const [id, setId] = useState("all");
  const current = series.find((s) => s.id === id) ?? series[0];
  const withTarget = current.weeks.filter((w) => w.target > 0).length;

  return (
    <div className="flex flex-col gap-3">
      {series.length > 2 && (
        <div role="group" aria-label="เลือกพันธุ์" className="flex flex-wrap gap-2">
          {series.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === current.id}
              onClick={() => setId(s.id)}
              className={`btn btn-sm h-9 rounded-full ${s.id === current.id ? "btn-primary" : "btn-ghost bg-base-200/60"}`}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
      <p className="text-sm text-soft">
        12 สัปดาห์ล่าสุด · เก็บได้รวม {formatKg(current.totalKg)}
        {withTarget > 0 ? ` · ถึงเป้า ${current.hitWeeks} จาก ${withTarget} สัปดาห์` : " · ยังไม่มีเป้า"}
      </p>
      <KgChart series={current} />
      <ul className="flex flex-wrap gap-4 text-sm text-soft" aria-hidden="true">
        <li className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded bg-primary" /> ถึงเป้า
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded bg-warning" /> ต่ำกว่าเป้า
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="w-4 border-t-2 border-dashed border-base-content" /> เป้า
        </li>
      </ul>
      <details className="text-sm">
        <summary className="cursor-pointer text-primary">ดูเป็นตัวเลข</summary>
        <table className="table-sm mt-2 table">
          <caption className="sr-only">กก. ที่เก็บได้จริงเทียบเป้า รายสัปดาห์ · {current.name}</caption>
          <thead>
            <tr>
              <th scope="col">สัปดาห์</th>
              <th scope="col" className="text-right">
                เก็บได้
              </th>
              <th scope="col" className="text-right">
                เป้า
              </th>
            </tr>
          </thead>
          <tbody>
            {current.weeks.map((w) => (
              <tr key={w.week}>
                <th scope="row" className="font-normal">
                  {formatDayMonth(w.week)}
                </th>
                <td className="text-right tabular-nums">{formatKg(w.actual)}</td>
                <td className="text-right tabular-nums">{w.target > 0 ? formatKg(w.target) : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
