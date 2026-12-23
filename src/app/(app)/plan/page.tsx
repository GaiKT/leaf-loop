import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CardBoundary } from "@/components/card-boundary";
import { Meta, STEP_ICON } from "@/components/meta";
import { Chip, PlanCalendar, type CalVariety } from "@/components/plan-calendar";
import { PlanCalendarSkeleton } from "@/components/skeletons";
import { getCurrentGrower } from "@/lib/dal";
import { formatDayMonth, mondayOf } from "@/lib/dates";
import { farmPlanFor } from "@/lib/farm-plan";
import {
  calendarEvents,
  harvestSummaries,
  monthRange,
  monthWeeks,
  pickMonth,
  shiftMonth,
  type CalEvent,
  type WeekSummary,
} from "@/lib/plan-calendar";
import { planGrid, type LineKind } from "@/lib/plan-grid";
import { varietyTones } from "@/lib/variety-tone";

async function Plan({ farm, askedMonth }: { farm: { id: string; harvestWeekday: number }; askedMonth: string | undefined }) {
  const { today, input, schedule } = await farmPlanFor(farm.id, farm.harvestWeekday);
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

  const allEvents = calendarEvents(schedule.weeks);
  const allSummaries = harvestSummaries(grid);
  const range = monthRange(allEvents.keys(), today);
  const month = pickMonth(askedMonth, today, range);
  const weeks = monthWeeks(month);

  // Only the days on screen go to the browser.
  const events: Record<string, CalEvent[]> = {};
  const summaries: Record<string, WeekSummary> = {};
  for (const day of weeks.flat()) {
    const list = allEvents.get(day);
    if (list) events[day] = list;
    const summary = allSummaries.get(day);
    if (summary) summaries[day] = summary;
  }
  const varieties: Record<string, CalVariety> = Object.fromEntries(
    input.varieties.map((v) => [v.id, { name: v.name, fill: tones.get(v.id)!.fill, soft: tones.get(v.id)!.soft }]),
  );

  const overWeeks = grid.filter((c) => c.slots?.over);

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
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-soft">
        <Meta icon={STEP_ICON.SOW}>เพาะ</Meta>
        <Meta icon={STEP_ICON.TRANSPLANT}>ย้ายปลูก</Meta>
        <Meta icon={STEP_ICON.HARVEST}>เก็บ</Meta>
        <ul aria-label="ชนิดของรุ่น" className="flex flex-wrap gap-2">
          {(["CLOSED", "ACTIVE", "PLANNED", "MISSED", "LOST"] as LineKind[]).map((k) => (
            <li key={k}>
              <Chip kind={k} />
            </li>
          ))}
        </ul>
      </div>
      <PlanCalendar
        key={month}
        month={month}
        today={today}
        weeks={weeks}
        events={events}
        summaries={summaries}
        varieties={varieties}
        prev={month > range.from ? shiftMonth(month, -1) : null}
        next={month < range.to ? shiftMonth(month, 1) : null}
      />
    </div>
  );
}

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ month?: string | string[] }> }) {
  const grower = await getCurrentGrower();
  if (!grower) return null;
  const { month } = await searchParams;
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-medium">แผน</h1>
        <p className="text-soft">วันไหนเพาะ ย้าย เก็บอะไร แตะวันเพื่อดูรายละเอียด</p>
      </div>
      <CardBoundary title="แผน">
        <Suspense fallback={<PlanCalendarSkeleton />}>
          <Plan
            farm={{ id: grower.farmId, harvestWeekday: grower.farm.harvestWeekday }}
            askedMonth={typeof month === "string" ? month : undefined}
          />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
