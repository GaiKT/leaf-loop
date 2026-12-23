import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CardBoundary } from "@/components/card-boundary";
import { SeedlingCards } from "@/components/seedling-cards";
import { TableSlots } from "@/components/table-slots";
import { getCurrentGrower } from "@/lib/dal";
import { farmPlanFor } from "@/lib/farm-plan";
import { formatCount } from "@/lib/format";
import { seedlingsOn } from "@/lib/seedlings";
import { tablePlacements } from "@/lib/table-placements";

type Farm = { id: string; harvestWeekday: number };

async function Seedlings({ farm }: { farm: Farm }) {
  const { input, today } = await farmPlanFor(farm.id, farm.harvestWeekday);
  const names = new Map(input.varieties.map((v) => [v.id, v.name]));
  return <SeedlingCards seedlings={seedlingsOn(input.batches, today)} names={names} today={today} />;
}

async function Tables({ farm }: { farm: Farm }) {
  const loaded = await farmPlanFor(farm.id, farm.harvestWeekday);
  const { usage } = loaded;

  if (usage.length === 0) {
    return (
      <div className="card bg-base-100">
        <div className="card-body items-start gap-3">
          <p className="font-medium">ยังไม่มีโต๊ะ</p>
          <p className="text-sm text-soft">เพิ่มโต๊ะปลูกและจำนวนหลุม ระบบจะรู้ว่าฟาร์มปลูกได้เท่าไร</p>
          <Link href="/settings/tables/new" className="btn btn-primary h-12">
            <Plus aria-hidden="true" className="size-5" strokeWidth={2.2} />
            เพิ่มโต๊ะ
          </Link>
        </div>
      </div>
    );
  }

  const slots = usage.reduce((n, t) => n + t.slotCount, 0);
  const free = usage.reduce((n, t) => n + Math.max(0, t.free), 0);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">
        {usage.length} โต๊ะ · {formatCount(slots)} หลุม · ว่าง {formatCount(free)} หลุม · ชี้หรือแตะรุ่นเพื่อดูว่าอยู่หลุมไหน
      </p>
      <ul className="grid gap-4 lg:grid-cols-2">
        {usage.map((table) => (
          <li key={table.tableId} className="card bg-base-100">
            <div className="flex flex-col gap-3 p-5">
              <h2 className="text-lg font-medium">
                <Link href={`/tables/${table.tableId}`} className="group inline-flex items-center gap-1">
                  {table.name}
                  <ChevronRight aria-hidden="true" className="size-5 text-primary transition-transform group-hover:translate-x-0.5" />
                </Link>
              </h2>
              <TableSlots name={table.name} slotCount={table.slotCount} placements={tablePlacements(loaded, table.tableId)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TablesSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-4 lg:grid-cols-2">
      <span className="sr-only">กำลังโหลด…</span>
      <div className="skeleton h-64 w-full rounded-box" />
      <div className="skeleton h-64 w-full rounded-box" />
    </div>
  );
}

export default async function TablesPage() {
  const grower = await getCurrentGrower();
  if (!grower) return null;
  const farm = { id: grower.farmId, harvestWeekday: grower.farm.harvestWeekday };

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-medium">โต๊ะและต้นกล้า</h1>
      <CardBoundary title="ต้นกล้า">
        <Suspense fallback={null}>
          <Seedlings farm={farm} />
        </Suspense>
      </CardBoundary>
      <CardBoundary title="โต๊ะ">
        <Suspense fallback={<TablesSkeleton />}>
          <Tables farm={farm} />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
