"use client";

import { ChevronLeft, ChevronRight, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { STEP_ICON } from "@/components/meta";
import { formatThaiDate, formatThaiMonth, type IsoDate } from "@/lib/dates";
import { formatCount, formatKg } from "@/lib/format";
import type { CalEvent, MonthKey, Step, WeekSummary } from "@/lib/plan-calendar";
import type { LineKind } from "@/lib/plan-grid";

// "เพาะไม่ทัน" is the same words Today uses for a missed sow.
export const KIND: Record<LineKind, { label: string; cls: string }> = {
  CLOSED: { label: "เก็บแล้ว", cls: "bg-neutral/10 text-base-content" },
  ACTIVE: { label: "กำลังปลูก", cls: "bg-primary/12 text-primary" },
  PLANNED: { label: "แผน", cls: "border border-dashed border-base-300 text-soft" },
  MISSED: { label: "เพาะไม่ทัน", cls: "bg-accent/10 text-accent" },
  LOST: { label: "ไม่รอด", cls: "bg-error/10 text-error" },
};

export function Chip({ kind }: { kind: LineKind }) {
  return <span className={`inline-block rounded-full px-2 text-xs whitespace-nowrap ${KIND[kind].cls}`}>{KIND[kind].label}</span>;
}

const STEP_LABEL: Record<Step, string> = { SOW: "เพาะ", TRANSPLANT: "ย้ายปลูก", HARVEST: "เก็บ" };
const WEEKDAYS = ["จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส.", "อา."];
const MAX_IN_CELL = 3;

export type CalVariety = { name: string; fill: string; soft: string };

function stepLabel(e: CalEvent) {
  if (e.step === "SOW" && e.kind === "MISSED") return "ควรเพาะ";
  if (e.step === "HARVEST" && e.actual) return "เก็บแล้ว";
  return STEP_LABEL[e.step];
}

/** A planned step is drawn as an outline; a real Batch is filled with its Variety's tint. */
function pillStyle(e: CalEvent, v: CalVariety | undefined): React.CSSProperties {
  if (e.kind === "PLANNED") return { border: `1px dashed ${v?.fill}`, color: "inherit" };
  if (e.kind === "MISSED") return {};
  if (e.kind === "LOST") return {};
  return { background: v?.soft };
}

function pillClass(e: CalEvent) {
  if (e.kind === "MISSED") return "bg-accent/12 text-accent";
  if (e.kind === "LOST") return "bg-error/10 text-error";
  if (e.kind === "CLOSED") return "opacity-70";
  return "";
}

function Pill({ e, v }: { e: CalEvent; v: CalVariety | undefined }) {
  const Icon = STEP_ICON[e.step];
  return (
    <span
      className={`flex min-w-0 items-center gap-1 rounded-full px-1.5 text-[0.7rem] leading-5 ${pillClass(e)}`}
      style={pillStyle(e, v)}
    >
      <Icon aria-hidden="true" className="size-3 shrink-0" style={{ color: v?.fill }} strokeWidth={2} />
      <span className="truncate">{v?.name}</span>
    </span>
  );
}

/** On a phone a day only has room for coloured step icons. */
function Mark({ e, v }: { e: CalEvent; v: CalVariety | undefined }) {
  const Icon = STEP_ICON[e.step];
  const tone = e.kind === "MISSED" ? "var(--color-accent)" : e.kind === "LOST" ? "var(--color-error)" : v?.fill;
  return (
    <span
      className={`grid size-4 place-items-center rounded-full ${e.kind === "PLANNED" ? "border border-dashed" : ""}`}
      style={{ borderColor: tone, background: e.kind === "PLANNED" ? undefined : `color-mix(in oklch, ${tone} 18%, transparent)` }}
    >
      <Icon aria-hidden="true" className="size-2.5" style={{ color: tone }} strokeWidth={2.4} />
    </span>
  );
}

function dayLabel(day: IsoDate, events: CalEvent[], summary: WeekSummary | undefined) {
  const parts = [formatThaiDate(day)];
  if (events.length) parts.push(`${events.length} งาน`);
  if (summary && summary.shortfallKg > 0) parts.push(`ขาด ${formatKg(summary.shortfallKg)}`);
  return parts.join(" · ");
}

function WeekNote({ s }: { s: WeekSummary }) {
  return (
    <div className="space-y-2 rounded-box bg-base-200/70 p-3 text-sm">
      <p className="flex items-baseline justify-between gap-2">
        <span className="text-soft">{s.past ? "ได้จริง / เป้า ทั้งสัปดาห์" : "คาดว่าได้ / เป้า ทั้งสัปดาห์"}</span>
        <span className="tabular-nums">
          <span className="text-lg font-semibold">{formatKg(s.expectedKg)}</span>
          <span className="text-soft"> / {formatKg(s.targetKg)}</span>
        </span>
      </p>
      {(s.shortfallKg > 0 || s.slotsOver > 0) && (
        <div className="flex flex-wrap gap-2">
          {s.shortfallKg > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-warning px-3 py-0.5 text-warning-content">
              <TriangleAlert aria-hidden="true" className="size-4" /> ขาด {formatKg(s.shortfallKg)}
            </span>
          )}
          {s.slotsOver > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-warning px-3 py-0.5 text-warning-content">
              <TriangleAlert aria-hidden="true" className="size-4" /> หลุมไม่พอ {formatCount(s.slotsOver)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function DayPanel({
  day,
  events,
  summary,
  varieties,
}: {
  day: IsoDate;
  events: CalEvent[];
  summary: WeekSummary | undefined;
  varieties: Record<string, CalVariety>;
}) {
  return (
    <section aria-live="polite" aria-labelledby="day-title" className="card bg-base-100 lg:sticky lg:top-6">
      <div className="card-body gap-3 p-4">
        <h2 id="day-title" className="font-medium">
          {formatThaiDate(day)}
        </h2>
        {summary && <WeekNote s={summary} />}
        {events.length === 0 ? (
          <p className="text-sm text-soft">ไม่มีงานเพาะ ย้าย หรือเก็บในวันนี้</p>
        ) : (
          <ul className="divide-y divide-base-300">
            {events.map((e, i) => {
              const v = varieties[e.varietyId];
              const Icon = STEP_ICON[e.step];
              const link = e.batchId
                ? { href: `/batches/${e.batchId}?from=plan`, label: "ดูรุ่น" }
                : e.kind === "MISSED" && e.step === "SOW"
                  ? { href: `/sow/${e.varietyId}/${e.harvestWeek}`, label: "เพาะช้า" }
                  : null;
              return (
                <li key={`${e.step}-${e.batchId ?? "plan"}-${e.varietyId}-${i}`} className="flex items-center gap-3 py-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full" style={{ background: v?.soft }}>
                    <Icon aria-hidden="true" className="size-4.5" style={{ color: v?.fill }} strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {stepLabel(e)} {v?.name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-soft">
                      <Chip kind={e.kind} />
                      {e.step === "HARVEST" && <span className="tabular-nums">{formatKg(e.kg)}</span>}
                    </p>
                  </div>
                  {link && (
                    <Link href={link.href} className="btn btn-ghost btn-sm -mr-2 h-11 shrink-0 text-primary">
                      {link.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

/**
 * The plan as a month calendar: each day shows what gets sown, transplanted and harvested, coloured by
 * Variety. Tap a day for its list, with links to the Batch; a harvest day also carries its week's kg
 * against the target. Months change through the URL so the back button works.
 */
export function PlanCalendar({
  month,
  today,
  weeks,
  events,
  summaries,
  varieties,
  prev,
  next,
}: {
  month: MonthKey;
  today: IsoDate;
  weeks: IsoDate[][];
  events: Record<IsoDate, CalEvent[]>;
  summaries: Record<IsoDate, WeekSummary>;
  varieties: Record<string, CalVariety>;
  prev: MonthKey | null;
  next: MonthKey | null;
}) {
  const inMonth = (d: IsoDate) => d.startsWith(month);
  const firstBusy = weeks.flat().find((d) => inMonth(d) && events[d]?.length);
  const [selected, setSelected] = useState<IsoDate>(inMonth(today) ? today : (firstBusy ?? `${month}-01`));
  const thisMonth = today.slice(0, 7);

  const nav = (to: MonthKey | null, label: string, Icon: typeof ChevronLeft) =>
    to ? (
      <Link href={`/plan?month=${to}`} scroll={false} aria-label={label} className="btn btn-ghost btn-circle h-11 w-11">
        <Icon aria-hidden="true" className="size-5" />
      </Link>
    ) : (
      <span aria-hidden="true" className="btn btn-ghost btn-circle btn-disabled h-11 w-11">
        <Icon className="size-5" />
      </span>
    );

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div className="card bg-base-100">
        <div className="card-body gap-3 p-3 sm:p-4">
          <div className="flex items-center gap-1">
            <h2 className="flex-1 pl-1 text-lg font-medium">{formatThaiMonth(`${month}-01`)}</h2>
            {month !== thisMonth && (
              <Link href="/plan" scroll={false} className="btn btn-ghost btn-sm h-11 text-primary">
                เดือนนี้
              </Link>
            )}
            {nav(prev, "เดือนก่อน", ChevronLeft)}
            {nav(next, "เดือนถัดไป", ChevronRight)}
          </div>

          <div role="grid" aria-label={`ปฏิทินแผน ${formatThaiMonth(`${month}-01`)}`} className="text-sm">
            <div role="row" className="grid grid-cols-7 pb-1">
              {WEEKDAYS.map((d) => (
                <span role="columnheader" key={d} className="text-center text-xs text-soft">
                  {d}
                </span>
              ))}
            </div>
            {weeks.map((week) => (
              <div role="row" key={week[0]} className="grid grid-cols-7 gap-0.5 sm:gap-1">
                {week.map((day) => {
                  const list = events[day] ?? [];
                  const summary = summaries[day];
                  const on = day === selected;
                  const isToday = day === today;
                  const out = !inMonth(day);
                  const extra = list.length - MAX_IN_CELL;
                  return (
                    <div role="gridcell" key={day} aria-selected={on}>
                      <button
                        type="button"
                        onClick={() => setSelected(day)}
                        aria-label={dayLabel(day, list, summary)}
                        aria-pressed={on}
                        className={`flex h-16 w-full flex-col items-stretch gap-0.5 rounded-xl p-1 text-left transition-colors duration-150 sm:h-20 lg:h-28 ${
                          on ? "bg-primary/12 ring-2 ring-primary/50" : "hover:bg-base-200"
                        } ${out ? "opacity-40" : ""}`}
                      >
                        <span className="flex items-center justify-between gap-1">
                          <span
                            className={`grid size-6 place-items-center rounded-full text-xs tabular-nums ${
                              isToday ? "bg-primary font-semibold text-primary-content" : ""
                            }`}
                          >
                            {Number(day.slice(8))}
                          </span>
                          {summary && summary.shortfallKg + summary.slotsOver > 0 && (
                            <TriangleAlert aria-hidden="true" className="size-3.5 text-warning-content" />
                          )}
                        </span>
                        {/* Phones: step icons only. */}
                        <span className="flex flex-wrap gap-0.5 lg:hidden">
                          {list.slice(0, MAX_IN_CELL).map((e, i) => (
                            <Mark key={i} e={e} v={varieties[e.varietyId]} />
                          ))}
                          {extra > 0 && <span className="text-[0.625rem] leading-4 text-soft">+{extra}</span>}
                        </span>
                        {/* From 1024px: pills with the Variety name. */}
                        <span className="hidden min-w-0 flex-col gap-0.5 lg:flex">
                          {list.slice(0, MAX_IN_CELL).map((e, i) => (
                            <Pill key={i} e={e} v={varieties[e.varietyId]} />
                          ))}
                          {extra > 0 && <span className="px-1.5 text-[0.7rem] text-soft">+{extra} อื่น ๆ</span>}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <DayPanel day={selected} events={events[selected] ?? []} summary={summaries[selected]} varieties={varieties} />
    </div>
  );
}
