import { Suspense } from "react";
import { CardBoundary } from "@/components/card-boundary";
import { KgCard, ReadingsCard, TableYieldCard } from "@/components/reports/cards";
import { CardSkeleton } from "@/components/today/cards";
import { getCurrentGrower } from "@/lib/dal";

/** Reports: what really happened. Each chart loads and fails on its own. */
export default async function ReportsPage() {
  const grower = await getCurrentGrower();
  if (!grower) return null;
  const farm = { id: grower.farmId, harvestWeekday: grower.farm.harvestWeekday };

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-medium">รายงาน</h1>
        <p className="text-soft">ผลจริงย้อนหลัง จากที่บันทึกไว้</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="lg:col-span-2">
          <CardBoundary title="เก็บได้จริง เทียบเป้า">
            <Suspense fallback={<CardSkeleton height="h-80" />}>
              <KgCard farm={farm} />
            </Suspense>
          </CardBoundary>
        </div>
        <CardBoundary title="น้ำหนักต่อต้น แยกโต๊ะ">
          <Suspense fallback={<CardSkeleton height="h-56" />}>
            <TableYieldCard farm={farm} />
          </Suspense>
        </CardBoundary>
        <CardBoundary title="ค่าที่จด">
          <Suspense fallback={<CardSkeleton height="h-56" />}>
            <ReadingsCard farm={farm} />
          </Suspense>
        </CardBoundary>
      </div>
    </section>
  );
}
