import { notFound } from "next/navigation";
import { Suspense } from "react";
import { updateVariety } from "@/app/actions/farm";
import { applyActualRates } from "@/app/actions/rates";
import { explainRates } from "@/app/actions/rates-explain";
import { ActualRatesCard } from "@/components/actual-rates-card";
import { BackLink } from "@/components/back-link";
import { CardBoundary } from "@/components/card-boundary";
import { RatesExplain } from "@/components/rates-explain";
import { CardSkeleton } from "@/components/today/cards";
import { loadRatesView } from "@/lib/actual-rates-db";
import { aiEnabled } from "@/lib/ai";
import { VarietyForm } from "@/components/variety-form";
import { getCurrentGrower } from "@/lib/dal";
import { db } from "@/lib/db";

async function Rates({ farm, varietyId }: { farm: { id: string; harvestWeekday: number }; varietyId: string }) {
  const view = await loadRatesView(farm, varietyId);
  if (!view) return null;
  const enough = Object.values(view.rates).some((r) => r.enough);
  return (
    <ActualRatesCard
      view={view}
      apply={applyActualRates.bind(null, varietyId)}
      explain={
        aiEnabled() ? (
          <RatesExplain
            explain={explainRates.bind(null, varietyId)}
            disabledReason={enough ? null : "ข้อมูลยังน้อย ต้องมีอย่างน้อย 3 รุ่นถึงจะอธิบายได้"}
          />
        ) : null
      }
    />
  );
}

export default async function EditVarietyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const grower = await getCurrentGrower();
  if (!grower) return null;

  const variety = await db.variety.findFirst({ where: { id, farmId: grower.farmId } });
  if (!variety) notFound();

  return (
    <section className="space-y-4 lg:max-w-2xl">
      <BackLink href="/settings/varieties">พันธุ์ผัก</BackLink>
      <h1 className="text-2xl font-medium">แก้ไขพันธุ์ผัก</h1>
      <CardBoundary title="ค่าจริงจากรุ่นที่ผ่านมา">
        <Suspense fallback={<CardSkeleton height="h-64" />}>
          <Rates farm={{ id: grower.farmId, harvestWeekday: grower.farm.harvestWeekday }} varietyId={variety.id} />
        </Suspense>
      </CardBoundary>
      <div className="card bg-base-100">
        <div className="card-body">
          <VarietyForm
            // Remounted when the values change (e.g. Actual Rates applied above), so the fields show them.
            key={[variety.germinationDays, variety.nurseryDays, variety.growOutDays, variety.survivalPercent, variety.gramsPerPlant].join(":")}
            action={updateVariety.bind(null, variety.id)}
            initial={{
              name: variety.name,
              germinationDays: variety.germinationDays,
              nurseryDays: variety.nurseryDays,
              growOutDays: variety.growOutDays,
              survivalPercent: variety.survivalPercent,
              gramsPerPlant: variety.gramsPerPlant,
            }}
            submitLabel="บันทึก"
          />
        </div>
      </div>
    </section>
  );
}
