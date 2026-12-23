import { createRoutine } from "@/app/actions/routines";
import { BackLink } from "@/components/back-link";
import { RoutineForm } from "@/components/routine-form";

export default function NewRoutinePage() {
  return (
    <section className="space-y-4 lg:max-w-2xl">
      <BackLink href="/settings/routines">งานประจำ</BackLink>
      <h1 className="text-2xl font-medium">เพิ่มงานประจำ</h1>
      <div className="card bg-base-100">
        <div className="card-body">
          <RoutineForm action={createRoutine} submitLabel="เพิ่มงาน" />
        </div>
      </div>
    </section>
  );
}
