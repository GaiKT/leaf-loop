import { AlarmClock, CalendarDays, Check, Pencil, Rows3, Weight } from "lucide-react";
import Link from "next/link";
import { skipSows } from "@/app/actions/sow";
import { Meta, STEP_ICON } from "@/components/meta";
import { DoneBanner } from "@/components/done-banner";
import { SubmitButton } from "@/components/submit-button";
import { parseDone, type Done } from "@/lib/done";
import { getCurrentGrower } from "@/lib/dal";
import { addDays, daysBetween, formatThaiDate, mondayOf } from "@/lib/dates";
import { loadFarmPlan } from "@/lib/farm-plan";
import { FarmOverview } from "@/components/farm-overview";
import { WeekSummary } from "@/components/week-summary";
import { formatCount, formatKg } from "@/lib/format";
import { seedlingsOn } from "@/lib/seedlings";
import type { SowTask, Task } from "@/lib/schedule";

const UPCOMING_DAYS = 7;

const LABELS = { SOW: "เพาะ", TRANSPLANT: "ย้ายปลูก", HARVEST: "เก็บเกี่ยว" } as const;

function actionFor(task: Task) {
  switch (task.kind) {
    case "SOW":
      return { href: `/sow/${task.varietyId}/${task.harvestWeek}`, label: "บันทึกเพาะ" };
    case "TRANSPLANT":
      return { href: `/transplant/${task.batchId}`, label: "บันทึกย้ายปลูก" };
    case "HARVEST":
      return { href: `/harvest/${task.placementId}`, label: "บันทึกเก็บเกี่ยว" };
  }
}

/** When the task is: late (clay, says how late), today (nothing to add) or coming up (its day). */
type When = "late" | "today" | "upcoming";

function StepBadge({ kind, late }: { kind: Task["kind"]; late: boolean }) {
  const StepIcon = STEP_ICON[kind];
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-full ${
        late ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
      }`}
    >
      <StepIcon aria-hidden="true" className="size-5" strokeWidth={1.8} />
    </span>
  );
}

function TaskCard({
  task,
  when,
  varietyName,
  today,
  tableName,
}: {
  task: Task;
  when: When;
  varietyName: string;
  today: string;
  tableName?: string;
}) {
  const action = actionFor(task);

  return (
    <li className="card bg-base-100">
      <div className="card-body gap-3 p-4">
        <div className="flex items-start gap-3">
          <StepBadge kind={task.kind} late={when === "late"} />
          <div className="min-w-0 flex-1">
            <p className="font-medium">
              {LABELS[task.kind]} {varietyName}
            </p>
            <div className="mt-0.5 space-y-0.5 text-sm text-soft">
              {task.kind === "HARVEST" ? (
                <p>
                  <Meta icon={Rows3} label="โต๊ะ">
                    {tableName}
                  </Meta>
                </p>
              ) : (
                <p>
                  <Meta icon={STEP_ICON.HARVEST}>
                    {task.kind === "SOW" ? "เก็บ" : "จะได้เก็บ"} {formatThaiDate(task.harvestDate)}
                  </Meta>
                </p>
              )}
              {when === "late" && (
                <p className="font-medium text-accent">
                  <Meta icon={AlarmClock}>ช้าไป {daysBetween(task.dueDate, today)} วัน</Meta>
                </p>
              )}
              {when === "upcoming" && (
                <p>
                  <Meta icon={CalendarDays}>ทำ {formatThaiDate(task.dueDate)}</Meta>
                </p>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-semibold leading-tight">{formatCount(task.plants)}</p>
            <p className="text-xs text-soft">{task.kind === "TRANSPLANT" ? "ต้น (คาด)" : "ต้น"}</p>
            {task.kind === "HARVEST" && (
              <p className="inline-flex items-center gap-1 text-xs text-soft">
                <Weight aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                <span className="sr-only">คาดว่าได้</span>
                {formatKg(task.expectedKg)}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href={action.href}
            aria-label={`${action.label} ${varietyName}`}
            className={`btn h-12 flex-1 ${when === "upcoming" ? "btn-soft btn-primary" : "btn-primary"}`}
          >
            <Check aria-hidden="true" className="size-5" strokeWidth={2.2} />
            {action.label}
          </Link>
          {task.kind !== "SOW" && (
            <Link
              href={`/batches/${task.batchId}?from=today`}
              aria-label={`ดู / แก้ รุ่น ${varietyName}`}
              className="btn btn-ghost h-12 text-primary"
            >
              <Pencil aria-hidden="true" className="size-4" strokeWidth={1.8} />
              ดู / แก้
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}

/**
 * Every missed sow of one Variety as one card. Each of these weeks can no longer be harvested on time,
 * so the only choice left is to sow late (one by one) or skip them (all at once).
 */
function MissedSows({ tasks, varietyName, today }: { tasks: SowTask[]; varietyName: string; today: string }) {
  const { varietyId } = tasks[0];
  const weeks = tasks.map((t) => t.harvestWeek);
  return (
    <li className="card bg-base-100">
      <div className="card-body gap-3 p-4">
        <div className="flex items-start gap-3">
          <StepBadge kind="SOW" late />
          <div className="min-w-0 flex-1">
            <p className="font-medium">
              เพาะไม่ทัน {tasks.length} รุ่น · {varietyName}
            </p>
            <p className="text-sm text-soft">เลยวันเพาะแล้ว เก็บไม่ทันสัปดาห์เดิม จะเพาะช้าหรือข้ามก็ได้</p>
          </div>
        </div>
        <ul className="divide-y divide-base-300 border-y border-base-300">
          {tasks.map((task) => (
            <li key={task.harvestWeek} className="flex items-center justify-between gap-3">
              <p className="min-w-0 text-sm">
                <Meta icon={STEP_ICON.HARVEST}>รุ่นเก็บ {formatThaiDate(task.harvestDate)}</Meta>{" "}
                <span className="whitespace-nowrap text-accent">· ช้า {daysBetween(task.dueDate, today)} วัน</span>
              </p>
              <Link
                href={`/sow/${varietyId}/${task.harvestWeek}`}
                aria-label={`เพาะช้า รุ่นเก็บ ${formatThaiDate(task.harvestDate)}`}
                className="btn btn-ghost h-12 shrink-0 text-primary"
              >
                เพาะช้า
              </Link>
            </li>
          ))}
        </ul>
        <form action={skipSows.bind(null, varietyId, weeks)} className="space-y-1">
          <SubmitButton className="btn btn-outline h-12 w-full">
            {tasks.length > 1 ? `ข้ามทั้ง ${tasks.length} รุ่น` : "ข้ามรุ่นนี้"}
          </SubmitButton>
          <p className="text-center text-xs text-soft">เลิกข้ามได้ที่ ตั้งค่า › เป้าผลผลิต</p>
        </form>
      </div>
    </li>
  );
}

type Common = { names: Map<string, string>; tableNames: Map<string, string>; today: string };

function TaskList({ tasks, when, names, tableNames, today }: { tasks: Task[]; when: When } & Common) {
  return tasks.map((task) => (
    <TaskCard
      key={`${task.kind}-${task.varietyId}-${task.harvestWeek}-${task.kind === "HARVEST" ? task.placementId : ""}`}
      task={task}
      when={when}
      varietyName={names.get(task.varietyId) ?? ""}
      tableName={task.kind === "HARVEST" ? tableNames.get(task.placementId) : undefined}
      today={today}
    />
  ));
}

function Section({ title, count, children }: { title: string; count?: number; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="flex items-center gap-2 text-sm font-medium text-soft">
        {title}
        {count !== undefined && <span className="badge badge-error badge-sm font-medium">{count}</span>}
      </h2>
      <ul className="space-y-2">{children}</ul>
    </section>
  );
}

/**
 * Late work: plants that are waiting (transplant, harvest) first, then the missed sows grouped per Variety.
 * Red is kept for the count in the heading; the cards say what can still be done.
 */
function LateSection({ tasks, names, tableNames, today }: { tasks: Task[] } & Common) {
  if (tasks.length === 0) return null;
  const waiting = tasks.filter((t) => t.kind !== "SOW");
  const missed = new Map<string, SowTask[]>();
  for (const task of tasks) {
    if (task.kind === "SOW") missed.set(task.varietyId, [...(missed.get(task.varietyId) ?? []), task]);
  }
  return (
    <Section title="ค้างอยู่" count={tasks.length}>
      <TaskList tasks={waiting} when="late" names={names} tableNames={tableNames} today={today} />
      {[...missed].map(([varietyId, sows]) => (
        <MissedSows key={varietyId} tasks={sows} varietyName={names.get(varietyId) ?? ""} today={today} />
      ))}
    </Section>
  );
}

function doneMessage(done: Done) {
  switch (done.kind) {
    case "sow":
      return { message: `บันทึกเพาะ ${formatCount(done.plants)} ต้นแล้ว`, link: batchLink(done.batchId) };
    case "transplant":
      return { message: `ย้ายปลูก ${formatCount(done.plants)} ต้นแล้ว`, link: batchLink(done.batchId) };
    case "harvest":
      return { message: `บันทึกเก็บเกี่ยว ${formatKg(done.kg)} แล้ว`, link: batchLink(done.batchId) };
    case "skip":
      return {
        message: `ข้าม ${done.weeks} รุ่นแล้ว`,
        link: { href: "/settings/targets", label: "เลิกข้าม" },
      };
  }
}

const batchLink = (batchId: string) => ({ href: `/batches/${batchId}?from=today`, label: "ดู / แก้" });

export default async function TodayPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const grower = await getCurrentGrower();
  if (!grower) return null;
  const done = parseDone(await searchParams);

  const { today, input, schedule, placementTable, usage } = await loadFarmPlan(grower.farm);
  const thisWeek = mondayOf(today);
  const weekRows = schedule.weeks.filter((w) => w.week === thisWeek);
  const names = new Map(input.varieties.map((v) => [v.id, v.name]));
  const hasPlan =
    input.targets.some((t) => t.kgPerWeek > 0) || input.batches.length > 0;

  const { tasks } = schedule;
  const overdue = tasks.filter((t) => t.overdue);
  const dueToday = tasks.filter((t) => t.dueDate === today && !t.overdue);
  const upcoming = tasks.filter((t) => t.dueDate > today && t.dueDate <= addDays(today, UPCOMING_DAYS));
  const nothing = overdue.length + dueToday.length + upcoming.length === 0;
  const common = { names, tableNames: placementTable, today };
  const seedlings = seedlingsOn(input.batches, today);
  const inTray = seedlings.filter((s) => s.stage === "GERMINATION").reduce((sum, s) => sum + s.plants, 0);
  const onTables = usage.reduce((sum, table) => sum + table.used, 0);
  const inNursery = seedlings.filter((s) => s.stage === "NURSERY").reduce((sum, s) => sum + s.plants, 0);

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-medium">วันนี้</h1>
        <p className="text-soft">{formatThaiDate(today)}</p>
      </div>

      {done && <DoneBanner {...doneMessage(done)} />}

      {!hasPlan ? (
        <div className="card bg-base-100">
          <div className="card-body gap-3">
            <p>ยังไม่มีเป้า ตั้งเป้าแล้วระบบจะบอกว่าต้องเพาะเมื่อไหร่</p>
            <Link href="/settings/targets" className="btn btn-primary">
              ตั้งเป้า
            </Link>
          </div>
        </div>
      ) : (
        <>
          <WeekSummary weeks={weekRows} />
          {(seedlings.length > 0 || input.slotCapacity > 0) && (
            <FarmOverview inTray={inTray} inNursery={inNursery} onTables={onTables} slotCapacity={input.slotCapacity} />
          )}
          <LateSection tasks={overdue} {...common} />
          {dueToday.length > 0 && (
            <Section title="ต้องทำวันนี้">
              <TaskList tasks={dueToday} when="today" {...common} />
            </Section>
          )}
          {upcoming.length > 0 && (
            <Section title={`${UPCOMING_DAYS} วันข้างหน้า`}>
              <TaskList tasks={upcoming} when="upcoming" {...common} />
            </Section>
          )}
          {nothing && (
            <p className="flex items-center gap-2 text-soft">
              <Check aria-hidden="true" className="size-5 text-primary" strokeWidth={2.2} />
              ไม่มีงานวันนี้ และ {UPCOMING_DAYS} วันข้างหน้า
            </p>
          )}
        </>
      )}
    </section>
  );
}
