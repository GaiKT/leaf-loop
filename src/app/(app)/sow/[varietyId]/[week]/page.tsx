import { AlarmClock } from "lucide-react";
import { notFound } from "next/navigation";
import { completeSow, skipSow } from "@/app/actions/sow";
import { BackLink } from "@/components/back-link";
import { Meta, STEP_ICON } from "@/components/meta";
import { SowForm } from "@/components/sow-form";
import { SubmitButton } from "@/components/submit-button";
import { getCurrentGrower } from "@/lib/dal";
import { addDays, daysBetween, formatThaiDate } from "@/lib/dates";
import { loadFarmPlan } from "@/lib/farm-plan";
import { formatCount } from "@/lib/format";
import { harvestDayFor } from "@/lib/schedule";

export default async function SowPage({
  params,
}: {
  params: Promise<{ varietyId: string; week: string }>;
}) {
  const { varietyId, week } = await params;
  const grower = await getCurrentGrower();
  if (!grower) return null;

  const { today, input, schedule } = await loadFarmPlan(grower.farm);
  const variety = input.varieties.find((v) => v.id === varietyId);
  const planned = schedule.plannedBatches.find(
    (b) => b.varietyId === varietyId && b.harvestWeek === week,
  );
  // Gone once it has been sown or skipped (for instance after pressing back), so there is nothing to record.
  if (!variety || !planned) notFound();

  // Sown today, a late Batch is ready after its own Harvest Day and comes off on a later one.
  const lateDays = planned.sowDate < today ? daysBetween(planned.sowDate, today) : 0;
  const harvestIfSownToday = harvestDayFor(
    addDays(today, variety.germinationDays + variety.nurseryDays + variety.growOutDays),
    planned.harvestWeek,
    input.harvestWeekday,
  );

  return (
    <section className="space-y-4 lg:max-w-2xl">
      <BackLink href="/">วันนี้</BackLink>
      <div>
        <h1 className="text-2xl font-medium">เพาะ {variety.name}</h1>
        <p className="flex flex-wrap gap-x-3 text-sm text-soft">
          <Meta icon={STEP_ICON.HARVEST}>รุ่นเก็บ {formatThaiDate(planned.harvestDate)}</Meta>
          <Meta icon={STEP_ICON.SOW}>ควรเพาะ {formatThaiDate(planned.sowDate)}</Meta>
        </p>
      </div>

      {lateDays > 0 && (
        <div role="note" className="alert alert-warning alert-soft items-start">
          <AlarmClock aria-hidden="true" className="mt-0.5 size-5 shrink-0" strokeWidth={1.8} />
          <p>
            ช้าไป {lateDays} วัน ถ้าเพาะวันนี้ จะได้เก็บ <strong>{formatThaiDate(harvestIfSownToday)}</strong> แทน{" "}
            {formatThaiDate(planned.harvestDate)}
          </p>
        </div>
      )}

      <div className="card bg-base-100">
        <div className="card-body">
          <SowForm
            action={completeSow.bind(null, varietyId, week)}
            plannedCount={planned.plantsToSow}
            today={today}
          />
          <p className="text-xs text-soft">
            แผน: เพาะ {formatCount(planned.plantsToSow)} ต้น ได้ย้ายปลูก {formatCount(planned.plantsToTransplant)} ต้น
          </p>
        </div>
      </div>

      <form action={skipSow.bind(null, varietyId, week)} className="space-y-1">
        <SubmitButton className="btn btn-outline h-12 w-full">ข้ามรุ่นนี้</SubmitButton>
        <p className="text-center text-xs text-soft">
          ไม่เพาะ สัปดาห์ {formatThaiDate(planned.harvestDate)} จะไม่มีผัก · เลิกข้ามได้ที่ ตั้งค่า › เป้าผลผลิต
        </p>
      </form>
    </section>
  );
}
