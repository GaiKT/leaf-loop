import { ChevronRight, Coins, Settings, ShoppingBag, Sparkles } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CardBoundary } from "@/components/card-boundary";
import { ItemArt } from "@/components/buddy/art";
import { CharacterName } from "@/components/buddy/character-name";
import { BuddyStage, sceneOf } from "@/components/buddy/stage";
import { Meter } from "@/components/meter";
import { CardSkeleton } from "@/components/today/cards";
import { getCurrentGrower } from "@/lib/dal";
import { formatThaiDate, fromDbDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { STAGE_NAME, levelFromXp, stageForLevel } from "@/lib/level";
import type { PointReason } from "@/lib/points";
import { buddyLook, equippedOf, itemById, nextAffordable } from "@/lib/shop";
import { loadTotals } from "@/lib/quest-db";

const REASON: Record<PointReason, string> = {
  TASK_ON_TIME: "งานตรงเวลา",
  TASK_LATE: "เคลียร์งานที่ค้าง",
  TASK_RESOLVED: "ปิดงาน",
  ROUTINE: "งานประจำ",
  DAILY_QUEST: "ครบเควสวันนี้",
  WEEKLY_QUEST: "ไม่พลาดทั้งสัปดาห์",
  PURCHASE: "ซื้อของในร้าน",
};

type FarmRow = Parameters<typeof equippedOf>[0] & { buddyName: string | null };

async function BuddyCard({ farmId, farm }: { farmId: string; farm: FarmRow }) {
  const { xp, coins } = await loadTotals(farmId);
  const info = levelFromXp(xp);
  const stage = stageForLevel(info.level);
  const equipped = equippedOf(farm);
  return (
    <div className="flex flex-col gap-3">
      <div className="card overflow-hidden bg-base-100">
        <BuddyStage stage={stage} look={buddyLook(equipped)} scene={sceneOf(equipped.background)} className="h-64 rounded-none" buddyClassName="size-56" />
        <div className="card-body items-center gap-2 pt-4 text-center">
          <CharacterName name={farm.buddyName} className="justify-center text-lg" />
          <p className="text-sm text-soft">
            Lv {info.level} · {STAGE_NAME[stage]}
          </p>
          <div className="w-full max-w-xs space-y-1">
            <Meter value={info.intoLevel} max={info.levelSize} label="XP ถึงเลเวลถัดไป" />
            <p className="text-xs text-soft">อีก {info.toNext.toLocaleString("th-TH")} XP ถึง Lv {info.level + 1}</p>
          </div>
        </div>
      </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="card bg-base-100 p-4">
        <p className="inline-flex items-center gap-1.5 text-sm text-soft">
          <Sparkles aria-hidden="true" className="size-4" strokeWidth={1.8} /> XP
        </p>
        <p className="text-3xl font-semibold tabular-nums">{xp.toLocaleString("th-TH")}</p>
      </div>
      <div className="card bg-base-100 p-4">
        <p className="inline-flex items-center gap-1.5 text-sm text-soft">
          <Coins aria-hidden="true" className="size-4" strokeWidth={1.8} /> เหรียญ
        </p>
        <p className="text-3xl font-semibold tabular-nums">{coins.toLocaleString("th-TH")}</p>
      </div>
    </div>
    </div>
  );
}

/** The way into the Shop: what the buddy has on now, and how close the next Item is. */
async function ShopLink({ farmId, farm }: { farmId: string; farm: FarmRow }) {
  const [{ xp, coins }, owned] = await Promise.all([
    loadTotals(farmId),
    db.ownedItem.findMany({ where: { farmId }, select: { itemId: true } }),
  ]);
  const equipped = equippedOf(farm);
  const wearing = [equipped.hat, equipped.neck, equipped.tool, equipped.background].filter((id) => id && itemById(id)) as string[];
  const next = nextAffordable({ level: levelFromXp(xp).level, coins, owned: new Set(owned.map((o) => o.itemId)) });
  const hint =
    next && next.missing === 0
      ? `ซื้อ${next.item.name}ได้แล้ว`
      : next
        ? `อีก ${next.missing.toLocaleString("th-TH")} เหรียญจะซื้อ${next.item.name}ได้`
        : "ลองของที่มีอยู่ หรือดูของที่ยังล็อก";
  return (
    <Link href="/buddy/shop" className="card group flex-row items-center gap-3 bg-base-100 p-4 transition-colors hover:bg-base-200">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-warning/25 text-warning-content">
        <ShoppingBag aria-hidden="true" className="size-6" strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">ร้านค้า · แต่งตัวต้นผัก</span>
        <span className="block text-sm text-soft">{hint}</span>
        {wearing.length > 0 && (
          <span className="mt-2 flex gap-1.5" aria-label={`ใส่อยู่ ${wearing.map((id) => itemById(id)!.name).join(" ")}`}>
            {wearing.map((id) => (
              <span key={id} className="grid size-9 place-items-center rounded-full bg-secondary/30">
                <ItemArt id={id} className="size-7" />
              </span>
            ))}
          </span>
        )}
      </span>
      <ChevronRight aria-hidden="true" className="size-5 text-faint transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

async function History({ farmId }: { farmId: string }) {
  // Resolving without pay (a skip, a write-off) is not worth a line here.
  const entries = await db.pointEntry.findMany({
    where: { farmId, amount: { not: 0 } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return (
    <section aria-labelledby="history-title" className="card bg-base-100">
      <div className="card-body gap-2">
        <h2 id="history-title" className="font-medium">
          ได้แต้มจากอะไรบ้าง
        </h2>
        {entries.length === 0 ? (
          <p className="text-sm text-soft">ยังไม่มีแต้ม ทำเควสวันนี้ให้เสร็จ ทีมจะได้ XP และเหรียญ</p>
        ) : (
          <ul className="divide-y divide-base-300 text-sm">
            {entries.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 py-2">
                <span>
                  {REASON[e.reason]}
                  <span className="text-soft"> · {formatThaiDate(fromDbDate(e.day))}</span>
                </span>
                <span className={`font-medium tabular-nums ${e.amount > 0 ? "text-primary" : "text-soft"}`}>
                  {e.amount > 0 ? `+${e.amount}` : e.amount}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default async function BuddyPage() {
  const grower = await getCurrentGrower();
  if (!grower) return null;

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-medium">ตัวละครของฟาร์ม</h1>
        <p className="text-soft">{grower.farm.name}</p>
      </div>

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-5">
          <CardBoundary title="ต้นผักของฟาร์ม">
            <Suspense fallback={<CardSkeleton height="h-72" />}>
              <BuddyCard farmId={grower.farmId} farm={grower.farm} />
            </Suspense>
          </CardBoundary>
          <CardBoundary title="ร้านค้า">
            <Suspense fallback={<CardSkeleton height="h-24" />}>
              <ShopLink farmId={grower.farmId} farm={grower.farm} />
            </Suspense>
          </CardBoundary>
        </div>
        <div className="flex flex-col gap-5">
          <CardBoundary title="ได้แต้มจากอะไรบ้าง">
            <Suspense fallback={<CardSkeleton height="h-48" />}>
              <History farmId={grower.farmId} />
            </Suspense>
          </CardBoundary>
          <Link href="/settings" className="card flex-row items-center gap-3 bg-base-100 p-4 transition-colors hover:bg-base-200">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
              <Settings aria-hidden="true" className="size-5" strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">ตั้งค่า</span>
              <span className="block text-sm text-soft">โต๊ะ พันธุ์ผัก เป้า งานประจำ คนในฟาร์ม</span>
            </span>
            <ChevronRight aria-hidden="true" className="size-5 text-faint" />
          </Link>
        </div>
      </div>
    </section>
  );
}
