import { ChevronRight, Coins, Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { PlantBuddy } from "@/components/buddy/art";
import { CardBoundary } from "@/components/card-boundary";
import { CardSkeleton } from "@/components/today/cards";
import { getCurrentGrower } from "@/lib/dal";
import { formatThaiDate, fromDbDate } from "@/lib/dates";
import { db } from "@/lib/db";
import type { PointReason } from "@/lib/points";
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

async function Totals({ farmId }: { farmId: string }) {
  const { xp, coins } = await loadTotals(farmId);
  return (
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
          <div className="card bg-base-100">
            <div className="card-body items-center gap-2 text-center">
              <PlantBuddy stage={2} className="size-36" animate />
              <p className="font-medium">ต้นกล้าของฟาร์ม</p>
              <p className="max-w-xs text-sm text-soft">ทำเควสประจำวันให้ครบ ต้นนี้จะโตไปพร้อมกับฟาร์ม</p>
            </div>
          </div>
          <CardBoundary title="แต้มของฟาร์ม">
            <Suspense fallback={<CardSkeleton height="h-24" />}>
              <Totals farmId={grower.farmId} />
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
