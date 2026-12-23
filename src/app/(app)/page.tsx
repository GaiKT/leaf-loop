import { Suspense } from "react";
import { CardBoundary } from "@/components/card-boundary";
import { DoneBanner } from "@/components/done-banner";
import {
  CardSkeleton,
  FirstRun,
  QuestCard,
  QuestSkeleton,
  SummaryCard,
  TablesCard,
  UpcomingCard,
  WeekCard,
} from "@/components/today/cards";
import { getCurrentGrower } from "@/lib/dal";
import { formatThaiDate, todayInBangkok } from "@/lib/dates";
import { parseDone, type Done } from "@/lib/done";
import { formatCount, formatKg } from "@/lib/format";

function doneMessage(done: Done) {
  switch (done.kind) {
    case "sow":
      return { message: `บันทึกเพาะ ${formatCount(done.plants)} ต้นแล้ว`, link: batchLink(done.batchId) };
    case "transplant":
      return { message: `ย้ายปลูก ${formatCount(done.plants)} ต้นแล้ว`, link: batchLink(done.batchId) };
    case "harvest":
      return { message: `บันทึกเก็บเกี่ยว ${formatKg(done.kg)} แล้ว`, link: batchLink(done.batchId) };
    case "skip":
      return {
        message: `ข้าม ${done.weeks} รุ่นแล้ว`,
        link: { href: "/settings/targets", label: "เลิกข้าม" },
      };
  }
}

const batchLink = (batchId: string) => ({ href: `/batches/${batchId}?from=today`, label: "ดู / แก้" });

/**
 * Today as the team's quest board: the day's work first, then this week's harvest and the Tables. Each card
 * loads and fails on its own, so one slow or broken part never takes the page down.
 */
export default async function TodayPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const grower = await getCurrentGrower();
  if (!grower) return null;
  const done = parseDone(await searchParams);
  const farm = { id: grower.farmId, harvestWeekday: grower.farm.harvestWeekday };

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-medium">วันนี้</h1>
        <p className="text-soft">{formatThaiDate(todayInBangkok())}</p>
      </div>

      {done && <DoneBanner {...doneMessage(done)} />}

      <CardBoundary title="เริ่มต้นใช้งาน">
        <Suspense fallback={null}>
          <FirstRun farmId={grower.farmId} />
        </Suspense>
      </CardBoundary>

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
        <div className="flex flex-col gap-6">
          <CardBoundary title="เควสวันนี้">
            <Suspense fallback={<QuestSkeleton />}>
              <QuestCard farm={farm} />
            </Suspense>
          </CardBoundary>
          <CardBoundary title="ถัดไป">
            <Suspense fallback={<CardSkeleton height="h-24" />}>
              <UpcomingCard farm={farm} />
            </Suspense>
          </CardBoundary>
        </div>
        <div className="flex flex-col gap-6">
          <CardBoundary title="สรุปเช้านี้">
            <Suspense fallback={<CardSkeleton height="h-28" />}>
              <SummaryCard farm={farm} />
            </Suspense>
          </CardBoundary>
          <CardBoundary title="ผักสัปดาห์นี้">
            <Suspense fallback={<CardSkeleton height="h-36" />}>
              <WeekCard farm={farm} />
            </Suspense>
          </CardBoundary>
          <CardBoundary title="ภาพรวมฟาร์ม">
            <Suspense fallback={<CardSkeleton height="h-44" />}>
              <TablesCard farm={farm} />
            </Suspense>
          </CardBoundary>
        </div>
      </div>
    </section>
  );
}
