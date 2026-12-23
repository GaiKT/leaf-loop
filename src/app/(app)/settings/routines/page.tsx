import { ChevronRight, Droplets, Plus } from "lucide-react";
import Link from "next/link";
import { BackLink } from "@/components/back-link";
import { getCurrentGrower } from "@/lib/dal";
import { db } from "@/lib/db";
import { describeWeekdays } from "@/lib/weekdays";

type Row = Awaited<ReturnType<typeof db.routine.findMany>>[number];

function RoutineList({ routines }: { routines: Row[] }) {
  return (
    <ul className="card divide-y divide-base-300 bg-base-100">
      {routines.map((r) => (
        <li key={r.id}>
          <Link href={`/settings/routines/${r.id}`} className="flex min-h-14 items-center gap-3 px-4 py-3">
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{r.name}</span>
              <span className="block text-sm text-soft">
                {describeWeekdays(r.weekdays)}
                {r.readingLabel && ` · กรอก ${r.readingLabel}${r.readingUnit ? ` (${r.readingUnit})` : ""}`}
                {r.paused && !r.archived && " · พักอยู่"}
              </span>
            </span>
            <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-faint" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function RoutinesSettingsPage() {
  const grower = await getCurrentGrower();
  if (!grower) return null;

  const routines = await db.routine.findMany({ where: { farmId: grower.farmId }, orderBy: { name: "asc" } });
  const current = routines.filter((r) => !r.archived);
  const archived = routines.filter((r) => r.archived);

  return (
    <section className="space-y-4 lg:max-w-3xl">
      <BackLink href="/settings">ตั้งค่า</BackLink>
      <div>
        <h1 className="text-2xl font-medium">งานประจำ</h1>
        <p className="text-sm text-soft">งานที่ทำซ้ำทุกวันหรือทุกสัปดาห์ จะขึ้นในเควสวันนี้ ทำเสร็จได้ +5</p>
      </div>

      {current.length === 0 ? (
        <div className="card bg-base-100">
          <div className="card-body items-center gap-2 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
              <Droplets aria-hidden="true" className="size-6" strokeWidth={1.8} />
            </span>
            <p className="font-medium">ยังไม่มีงานประจำ</p>
            <p className="max-w-xs text-sm text-soft">เช่น วัด EC/pH ทุกเช้า หรือ ล้างถังทุกวันจันทร์</p>
          </div>
        </div>
      ) : (
        <RoutineList routines={current} />
      )}

      <Link href="/settings/routines/new" className="btn btn-primary btn-lg w-full">
        <Plus aria-hidden="true" className="size-5" strokeWidth={2.2} />
        เพิ่มงานประจำ
      </Link>

      {archived.length > 0 && (
        <details className="space-y-2">
          <summary className="cursor-pointer py-2 text-sm font-medium text-soft">ในคลัง ({archived.length})</summary>
          <RoutineList routines={archived} />
        </details>
      )}
    </section>
  );
}
