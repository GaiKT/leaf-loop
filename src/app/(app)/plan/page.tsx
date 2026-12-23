import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CardBoundary } from "@/components/card-boundary";
import { Meta, STEP_ICON } from "@/components/meta";
import { ScrollToCurrent } from "@/components/scroll-to-current";
import { getCurrentGrower } from "@/lib/dal";
import { formatDayMonth, formatThaiDate, mondayOf } from "@/lib/dates";
import { farmPlanFor } from "@/lib/farm-plan";
import { formatCount, formatKg } from "@/lib/format";
import { planGrid, type LineKind, type PlanWeekColumn } from "@/lib/plan-grid";
import type { WeekBatchLine } from "@/lib/schedule";
import { varietyTones, type Tone } from "@/lib/variety-tone";

// "เพาะไม่ทัน" is the same words Today uses for a missed sow.
const KIND: Record<LineKind, { label: string; cls: string }> = {
  CLOSED: { label: "เก็บแล้ว", cls: "bg-neutral/10 text-base-content" },
  ACTIVE: { label: "กำลังปลูก", cls: "bg-primary/12 text-primary" },
  PLANNED: { label: "แผน", cls: "border border-dashed border-base-300 text-soft" },
  MISSED: { label: "เพาะไม่ทัน", cls: "bg-accent/10 text-accent" },
  LOST: { label: "ไม่รอด", cls: "bg-error/10 text-error" },
};

const kg = (n: number) => n.toLocaleString("th-TH", { maximumFractionDigits: 1 });

function Chip({ kind }: { kind: LineKind }) {
  return <span className={`inline-block rounded-full px-2 text-xs whitespace-nowrap ${KIND[kind].cls}`}>{KIND[kind].label}</span>;
}

function Dot({ tone }: { tone: Tone | undefined }) {
  return <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: tone?.fill }} />;
}

function Warnings({ col }: { col: PlanWeekColumn }) {
  const over = col.slots?.over;
  if (col.shortfallKg <= 0 && !over) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {col.shortfallKg > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-warning px-3 py-0.5 text-sm text-warning-content">
          <TriangleAlert aria-hidden="true" className="size-4" /> ขาด {formatKg(col.shortfallKg)}
        </span>
      )}
      {over && (
        <span className="inline-flex items-center gap-1 rounded-full bg-warning px-3 py-0.5 text-sm text-warning-content">
          <TriangleAlert aria-hidden="true" className="size-4" /> หลุมไม่พอ {formatCount(col.slots!.peak - col.slots!.capacity)}
        </span>
      )}
    </div>
  );
}

/** One Batch in a week, with its dates and where to go. */
function Line({ line }: { line: WeekBatchLine }) {
  const link = line.batchId
    ? { href: `/batches/${line.batchId}?from=plan`, label: "ดูรุ่น" }
    : line.kind === "MISSED"
      ? { href: `/sow/${line.varietyId}/${line.harvestWeek}`, label: "เพาะช้า" }
      : null;
  return (
    <li className="flex items-start justify-between gap-3 py-2">
      <div className="min-w-0 space-y-1">
        <Chip kind={line.kind} />
        <p className="flex flex-wrap items-center gap-x-3 text-sm text-soft">
          <Meta icon={STEP_ICON.SOW}>
            {line.kind === "MISSED" ? "ควรเพาะ" : "เพาะ"} {formatThaiDate(line.sowDate)}
          </Meta>
          {/* A lost Batch never reached a Table, so it has no transplant or harvest to show. */}
          {line.kind !== "LOST" && (
            <>
              <Meta icon={STEP_ICON.TRANSPLANT}>ย้ายปลูก {formatThaiDate(line.transplantDate)}</Meta>
              <Meta icon={STEP_ICON.HARVEST}>
                {line.actual ? "เก็บเมื่อ" : "เก็บ"} {formatThaiDate(line.harvestDate)}
              </Meta>
            </>
          )}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-semibold tabular-nums">{formatKg(line.kg)}</p>
        {link && (
          <Link href={link.href} className="btn btn-ghost btn-sm -mr-3 h-11 text-primary">
            {link.label}
          </Link>
        )}
      </div>
    </li>
  );
}

/** A week as a card: totals and warnings first, then each Variety, with the Batches behind a disclosure. */
function WeekCard({ col, names, tones }: { col: PlanWeekColumn; names: Map<string, string>; tones: Map<string, Tone> }) {
  const cells = col.cells.filter((c) => c !== null);
  return (
    <li className={`card bg-base-100 ${col.current ? "ring-2 ring-primary/40" : ""}`}>
      <div className="card-body gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-medium">
              สัปดาห์ {formatDayMonth(col.week)}
              {col.current && <span className="ml-2 rounded-full bg-primary px-2 text-xs text-primary-content">สัปดาห์นี้</span>}
            </p>
            <p className="text-sm text-soft">เก็บ {formatThaiDate(col.harvestDate)}</p>
          </div>
          <p className="text-right leading-tight">
            <span className="text-lg font-semibold tabular-nums">{kg(col.expectedKg)}</span>
            <span className="text-sm text-soft"> / {kg(col.targetKg)} กก.</span>
            <span className="block text-xs text-soft">{col.past ? "ได้จริง / เป้า" : "คาดว่าได้ / เป้า"}</span>
          </p>
        </div>
        <Warnings col={col} />
        <ul className="flex flex-col gap-1.5 text-sm">
          {cells.map((c) => (
            <li key={c.varietyId} className="flex items-center gap-2">
              <Dot tone={tones.get(c.varietyId)} />
              <span className="min-w-0 flex-1 truncate">{names.get(c.varietyId)}</span>
              {c.kinds.slice(0, 2).map((k) => (
                <Chip key={k} kind={k} />
              ))}
              <span className={`w-20 text-right tabular-nums ${c.shortfallKg > 0 ? "font-medium text-warning-content" : ""}`}>
                {kg(c.expectedKg)} / {kg(c.targetKg)}
              </span>
            </li>
          ))}
        </ul>
        {col.slots && (
          <p className={`text-xs ${col.slots.over ? "font-medium text-warning-content" : "text-soft"}`}>
            ใช้หลุมมากสุด {formatCount(col.slots.peak)} จาก {formatCount(col.slots.capacity)} หลุม
          </p>
        )}
        <details className="group">
          <summary className="cursor-pointer text-sm text-primary">ดูรายรุ่น</summary>
          <div className="mt-2 space-y-3">
            {cells.map((c) => (
              <div key={c.varietyId}>
                <p className="text-sm font-medium">{names.get(c.varietyId)}</p>
                {c.lines.length === 0 ? (
                  <p className="py-2 text-sm text-soft">ไม่มีรุ่นที่ครบเก็บสัปดาห์นี้</p>
                ) : (
                  <ul className="divide-y divide-base-300">
                    {c.lines.map((line, i) => (
                      <Line key={`${line.batchId ?? "plan"}-${line.harvestDate}-${i}`} line={line} />
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </details>
      </div>
    </li>
  );
}

/** From 1024px: weeks across, Varieties down, so weeks can be compared side by side. */
function WideGrid({ grid, varietyIds, names, tones }: { grid: PlanWeekColumn[]; varietyIds: string[]; names: Map<string, string>; tones: Map<string, Tone> }) {
  const hi = (col: PlanWeekColumn) => (col.current ? "bg-primary/6" : "");
  return (
    <ScrollToCurrent className="card hidden overflow-x-auto bg-base-100 lg:block">
      <table className="w-max min-w-full border-separate border-spacing-0 text-sm">
        <caption className="sr-only">กก. ที่คาดว่าได้เทียบเป้า แยกตามสัปดาห์และพันธุ์</caption>
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-1 w-40 bg-base-100 p-4 text-left font-medium text-soft">
              สัปดาห์
            </th>
            {grid.map((col) => (
              <th
                key={col.week}
                scope="col"
                data-current={col.current || undefined}
                className={`min-w-28 p-4 text-left font-medium ${hi(col)} ${col.past ? "text-soft" : ""}`}
              >
                {formatDayMonth(col.week)}
                <span className="block text-xs font-light text-soft">เก็บ {formatThaiDate(col.harvestDate)}</span>
                {col.current && <span className="mt-1 inline-block rounded-full bg-primary px-2 text-xs text-primary-content">สัปดาห์นี้</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {varietyIds.map((id, row) => (
            <tr key={id} className="*:transition-colors *:duration-200 hover:*:bg-base-200/60">
              <th scope="row" className="sticky left-0 z-1 border-t border-base-300/70 bg-base-100 p-4 text-left font-normal">
                <span className="inline-flex items-center gap-2">
                  <Dot tone={tones.get(id)} />
                  {names.get(id)}
                </span>
              </th>
              {grid.map((col) => {
                const c = col.cells[row];
                return (
                  <td key={col.week} className={`border-t border-base-300/70 p-3 align-top ${hi(col)}`}>
                    {c ? (
                      <>
                        <p className="tabular-nums">
                          <span className={c.shortfallKg > 0 ? "font-medium text-warning-content" : ""}>{kg(c.expectedKg)}</span>
                          <span className="text-soft"> / {kg(c.targetKg)}</span>
                        </p>
                        <span className="mt-1 flex flex-wrap gap-1">
                          {c.kinds.map((k) => (
                            <Chip key={k} kind={k} />
                          ))}
                        </span>
                      </>
                    ) : (
                      <span className="text-faint">–</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
          <tr>
            <th scope="row" className="sticky left-0 z-1 border-t border-base-300 bg-base-100 p-4 text-left font-medium">
              รวม
            </th>
            {grid.map((col) => (
              <td key={col.week} className={`border-t border-base-300 p-3 ${hi(col)}`}>
                <p className="font-medium tabular-nums">
                  {kg(col.expectedKg)}
                  <span className="font-light text-soft"> / {kg(col.targetKg)}</span>
                </p>
                {col.shortfallKg > 0 && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-warning px-2 text-xs text-warning-content">
                    ขาด {kg(col.shortfallKg)}
                  </span>
                )}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="sticky left-0 z-1 border-t border-base-300/70 bg-base-100 p-4 text-left font-normal text-soft">
              หลุมที่ใช้สูงสุด
            </th>
            {grid.map((col) => (
              <td key={col.week} className={`border-t border-base-300/70 p-3 ${hi(col)}`}>
                {col.slots ? (
                  <>
                    <p className={`tabular-nums ${col.slots.over ? "font-medium text-warning-content" : "text-soft"}`}>
                      {formatCount(col.slots.peak)} / {formatCount(col.slots.capacity)}
                    </p>
                    {col.slots.over && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-warning px-2 text-xs text-warning-content">
                        <TriangleAlert aria-hidden="true" className="size-3" /> ไม่พอ
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-faint">–</span>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </ScrollToCurrent>
  );
}

async function Plan({ farm }: { farm: { id: string; harvestWeekday: number } }) {
  const { today, input, schedule } = await farmPlanFor(farm.id, farm.harvestWeekday);
  const names = new Map(input.varieties.map((v) => [v.id, v.name]));
  const tones = varietyTones(input.varieties);
  const varietyIds = input.varieties.map((v) => v.id).filter((id) => schedule.weeks.some((w) => w.varietyId === id));
  const grid = planGrid({ weeks: schedule.weeks, varietyIds, slotForecast: schedule.slotForecast, thisWeek: mondayOf(today) });

  if (grid.length === 0) {
    return (
      <div className="card bg-base-100">
        <div className="card-body items-start gap-3">
          <p className="font-medium">ยังไม่มีแผน</p>
          <p className="text-sm text-soft">ตั้งเป้าผลผลิตของแต่ละพันธุ์ก่อน แล้วระบบจะวางแผนเพาะ ย้าย และเก็บให้</p>
          <Link href="/settings/targets" className="btn btn-primary h-12">
            ตั้งเป้าผลผลิต
          </Link>
        </div>
      </div>
    );
  }

  const overWeeks = grid.filter((c) => c.slots?.over);
  // On a phone the list starts at this week; the weeks before it sit behind a disclosure at the end.
  const upcoming = grid.filter((c) => !c.past);
  const past = grid.filter((c) => c.past);

  return (
    <div className="flex flex-col gap-4">
      {overWeeks.length > 0 && (
        <div role="alert" className="alert alert-warning alert-soft items-start">
          <TriangleAlert aria-hidden="true" className="size-5" />
          <div>
            <p className="font-medium">หลุมไม่พอ {overWeeks.length} สัปดาห์</p>
            <p className="text-sm">
              สัปดาห์ {overWeeks.map((c) => formatDayMonth(c.week)).join(", ")} ต้องใช้หลุมเกินที่มี ลดเป้าหรือเพิ่มโต๊ะ
            </p>
          </div>
        </div>
      )}
      <ul aria-label="ชนิดของรุ่น" className="flex flex-wrap gap-2 text-sm">
        {(["CLOSED", "ACTIVE", "PLANNED", "MISSED", "LOST"] as LineKind[]).map((k) => (
          <li key={k}>
            <Chip kind={k} />
          </li>
        ))}
      </ul>
      <WideGrid grid={grid} varietyIds={varietyIds} names={names} tones={tones} />
      <h2 className="hidden pt-2 font-medium lg:block">รายรุ่นแต่ละสัปดาห์</h2>
      <ul className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
        {upcoming.map((col) => (
          <WeekCard key={col.week} col={col} names={names} tones={tones} />
        ))}
      </ul>
      {past.length > 0 && (
        <details>
          <summary className="cursor-pointer py-2 text-sm text-primary">สัปดาห์ที่ผ่านมา ({past.length})</summary>
          <ul className="mt-2 grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
            {[...past].reverse().map((col) => (
              <WeekCard key={col.week} col={col} names={names} tones={tones} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function PlanSkeleton() {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-3">
      <span className="sr-only">กำลังโหลด…</span>
      <div className="skeleton h-6 w-64 rounded-full" />
      <div className="skeleton hidden h-64 w-full rounded-box lg:block" />
      <div className="skeleton h-44 w-full rounded-box" />
      <div className="skeleton h-44 w-full rounded-box" />
    </div>
  );
}

export default async function PlanPage() {
  const grower = await getCurrentGrower();
  if (!grower) return null;
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-medium">แผน</h1>
        <p className="text-soft">คาดว่าได้ เทียบเป้า (กก.)</p>
      </div>
      <CardBoundary title="แผน">
        <Suspense fallback={<PlanSkeleton />}>
          <Plan farm={{ id: grower.farmId, harvestWeekday: grower.farm.harvestWeekday }} />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
