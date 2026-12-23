import { notFound } from "next/navigation";
import { setRoutineState, updateRoutine } from "@/app/actions/routines";
import { BackLink } from "@/components/back-link";
import { RoutineForm } from "@/components/routine-form";
import { RoutineState } from "@/components/routine-state";
import { getCurrentGrower } from "@/lib/dal";
import { formatThaiDate, fromDbDate } from "@/lib/dates";
import { db } from "@/lib/db";

export default async function RoutinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const grower = await getCurrentGrower();
  if (!grower) return null;

  const routine = await db.routine.findFirst({
    where: { id, farmId: grower.farmId },
    include: { completions: { orderBy: { date: "desc" }, take: 14 } },
  });
  if (!routine) notFound();
  const readings = routine.completions.filter((c) => c.reading !== null);

  return (
    <section className="space-y-4 lg:max-w-2xl">
      <BackLink href="/settings/routines">งานประจำ</BackLink>
      <h1 className="text-2xl font-medium">{routine.name}</h1>

      <div className="card bg-base-100">
        <div className="card-body">
          <RoutineForm
            action={updateRoutine.bind(null, routine.id)}
            initial={routine}
            submitLabel="บันทึก"
          />
        </div>
      </div>

      <div className="card bg-base-100">
        <div className="card-body gap-3">
          <h2 className="font-medium">ทำล่าสุด</h2>
          {routine.completions.length === 0 ? (
            <p className="text-sm text-soft">ยังไม่เคยทำ เมื่อทำจากเควสวันนี้ จะขึ้นที่นี่</p>
          ) : (
            <ul className="divide-y divide-base-300 text-sm">
              {routine.completions.map((c) => (
                <li key={c.id} className="flex justify-between py-2">
                  <span>{formatThaiDate(fromDbDate(c.date))}</span>
                  <span className="tabular-nums text-soft">
                    {c.reading === null ? "เสร็จ" : `${Number(c.reading).toLocaleString("th-TH")} ${routine.readingUnit ?? ""}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {routine.readingLabel && routine.completions.length > 0 && readings.length === 0 && (
            <p className="text-sm text-soft">ยังไม่มีค่าที่วัดได้</p>
          )}
        </div>
      </div>

      <RoutineState action={setRoutineState.bind(null, routine.id)} paused={routine.paused} archived={routine.archived} />
    </section>
  );
}
