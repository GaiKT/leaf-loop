import type { Metadata } from "next";
import { Suspense } from "react";
import { BackLink } from "@/components/back-link";
import { CardBoundary } from "@/components/card-boundary";
import { Shop } from "@/components/shop";
import { ShopSkeleton } from "@/components/skeletons";
import { getCurrentGrower } from "@/lib/dal";
import { db } from "@/lib/db";
import { levelFromXp, stageForLevel } from "@/lib/level";
import { loadTotals } from "@/lib/quest-db";
import { equippedOf } from "@/lib/shop";

export const metadata: Metadata = { title: "ร้านค้า · Leaf Loop" };

async function ShopFloor({ farmId }: { farmId: string }) {
  const [{ xp, coins }, farm, owned] = await Promise.all([
    loadTotals(farmId),
    db.farm.findUniqueOrThrow({ where: { id: farmId } }),
    db.ownedItem.findMany({ where: { farmId }, select: { itemId: true } }),
  ]);
  const { level } = levelFromXp(xp);
  return (
    <Shop
      stage={stageForLevel(level)}
      level={level}
      coins={coins}
      owned={owned.map((o) => o.itemId)}
      equipped={equippedOf(farm)}
    />
  );
}

export default async function ShopPage() {
  const grower = await getCurrentGrower();
  if (!grower) return null;

  return (
    <section className="space-y-5">
      <div>
        <BackLink href="/buddy">ตัวละครของฟาร์ม</BackLink>
        <h1 className="text-2xl font-medium">ร้านค้า</h1>
        <p className="text-soft">แต่งตัวต้นผักด้วยเหรียญจากเควส ทั้งฟาร์มใช้เหรียญกองเดียวกัน</p>
      </div>
      <CardBoundary title="ร้านค้า">
        <Suspense fallback={<ShopSkeleton />}>
          <ShopFloor farmId={grower.farmId} />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
