import { ChevronRight, Leaf, Rows3, Target } from "lucide-react";
import Link from "next/link";
import { FarmOverview } from "@/components/farm-overview";
import { boardNamesFor } from "@/lib/board-names";
import { WeekSummary } from "@/components/week-summary";
import { addDays, formatThaiDate, formatWeekdayShort, mondayOf, timeInBangkok } from "@/lib/dates";
import { db } from "@/lib/db";
import { farmPlanFor } from "@/lib/farm-plan";
import { formatCount, formatKg } from "@/lib/format";
import { dailyKey } from "@/lib/points";
import { boardRows } from "@/lib/quest-board";
import { loadQuest, recentKeys } from "@/lib/quest-db";
import type { Task } from "@/lib/schedule";
import { seedlingsOn } from "@/lib/seedlings";
import { dailySummary } from "@/lib/summary-db";
import { QuestBoard } from "./quest-board";
import { SummaryRefresh } from "./summary-refresh";

type Farm = { id: string; harvestWeekday: number };

const plan = (farm: Farm) => farmPlanFor(farm.id, farm.harvestWeekday);

export async function QuestCard({ farm }: { farm: Farm }) {
  const loaded = await plan(farm);
  const [{ quest, streak, dots }, recent] = await Promise.all([loadQuest(farm, loaded), recentKeys(farm.id)]);
  const rows = boardRows(quest, loaded.today, boardNamesFor(loaded));
  // A Routine's ledger key carries the date; its row is keyed by the Routine alone.
  const fresh = recent.map((key) => (key.startsWith("routine:") ? key.split(":").slice(0, 2).join(":") : key));

  return (
    <QuestBoard
      rows={rows}
      done={quest.done}
      total={quest.total}
      complete={quest.complete}
      bonusPaid={quest.bonusPaid}
      streak={streak}
      dots={dots.map((d) => ({ ...d, label: formatWeekdayShort(d.date) }))}
      fresh={fresh}
      bonusFresh={recent.includes(dailyKey(loaded.today))}
    />
  );
}

const VERB = { SOW: "เพาะ", TRANSPLANT: "ย้ายปลูก", HARVEST: "เก็บ" } as const;

/** What comes after today, as a short timeline. On an empty day it reaches further, to the next work at all. */
export async function UpcomingCard({ farm }: { farm: Farm }) {
  const { schedule, input, today } = await plan(farm);
  const names = new Map(input.varieties.map((v) => [v.id, v.name]));
  const later = schedule.tasks.filter((t) => !t.overdue && t.dueDate > today).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const week = later.filter((t) => t.dueDate <= addDays(today, 7));
  const shown = week.length > 0 ? week : later.slice(0, 1);

  const byDay = new Map<string, Task[]>();
  for (const task of shown) byDay.set(task.dueDate, [...(byDay.get(task.dueDate) ?? []), task]);

  return (
    <section aria-labelledby="upcoming-title" className="flex flex-col gap-3 px-1">
      <h2 id="upcoming-title" className="font-medium">
        ถัดไป
      </h2>
      {byDay.size === 0 ? (
        <p className="text-sm text-soft">ยังไม่มีงานข้างหน้า ตั้งเป้าเพิ่มได้ที่ ตั้งค่า › เป้าผลผลิต</p>
      ) : (
        <ol className="relative flex flex-col gap-4 pl-6 before:absolute before:inset-y-2 before:left-[0.3125rem] before:w-px before:bg-base-300">
          {[...byDay].map(([date, tasks]) => (
            <li key={date} className="relative">
              <span aria-hidden="true" className="absolute -left-6 top-2 size-2.75 rounded-full bg-base-100 ring-2 ring-secondary" />
              <p className="font-medium">{formatThaiDate(date)}</p>
              <p className="text-sm text-soft">
                {tasks.map((t) => `${VERB[t.kind]} ${names.get(t.varietyId) ?? ""} ${formatCount(t.plants)} ต้น`).join(" · ")}
              </p>
            </li>
          ))}
        </ol>
      )}
      {week.length === 0 && byDay.size > 0 && <p className="text-xs text-soft">7 วันข้างหน้าไม่มีงาน นี่คืองานถัดไป</p>}
    </section>
  );
}

/** The AI's short take on the day. Hidden when AI is off; says so plainly when the model is down. */
export async function SummaryCard({ farm }: { farm: Farm }) {
  const loaded = await plan(farm);
  const summary = await dailySummary(farm, { plan: loaded });
  if (summary.status === "off") return null;
  return (
    <section aria-labelledby="summary-title" className="card bg-base-100">
      <div className="card-body gap-2 p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="summary-title" className="text-sm font-medium">
            สรุปเช้านี้
          </h2>
          <SummaryRefresh label={summary.status === "failed" ? "ลองอีกครั้ง" : "สรุปใหม่"} />
        </div>
        {summary.status === "ok" ? (
          <>
            <p className="text-[0.9375rem]">{summary.text}</p>
            <p className="text-xs text-soft">AI เขียนตอน {timeInBangkok(summary.at)} น. · ตัวเลขมาจากแผน ไม่ได้ให้ AI คิดเอง</p>
          </>
        ) : (
          <p className="text-sm">AI ไม่ว่างตอนนี้ ตัวเลขในหน้านี้ยังถูกต้องและใช้ได้ปกติ</p>
        )}
      </div>
    </section>
  );
}

export async function WeekCard({ farm }: { farm: Farm }) {
  const { schedule, today } = await plan(farm);
  const rows = schedule.weeks.filter((w) => w.week === mondayOf(today));
  if (rows.every((w) => w.targetKg === 0 && w.expectedKg === 0)) {
    return (
      <section className="card bg-base-100">
        <div className="card-body gap-1">
          <h2 className="text-sm text-soft">ผักสัปดาห์นี้</h2>
          <p className="text-sm">สัปดาห์นี้ยังไม่มีผักที่จะได้เก็บ</p>
        </div>
      </section>
    );
  }
  return <WeekSummary weeks={rows} />;
}

export async function TablesCard({ farm }: { farm: Farm }) {
  const { input, usage, today } = await plan(farm);
  const seedlings = seedlingsOn(input.batches, today);
  const sum = (stage: string) => seedlings.filter((s) => s.stage === stage).reduce((n, s) => n + s.plants, 0);
  return (
    <FarmOverview
      inTray={sum("GERMINATION")}
      inNursery={sum("NURSERY")}
      onTables={usage.reduce((n, t) => n + t.used, 0)}
      slotCapacity={input.slotCapacity}
    />
  );
}

/** A new farm: which setting is missing, in the order they are needed. null once everything is set. */
export async function FirstRun({ farmId }: { farmId: string }) {
  const [tables, varieties, targets] = await Promise.all([
    db.table.count({ where: { farmId } }),
    db.variety.count({ where: { farmId } }),
    db.harvestTarget.count({ where: { variety: { farmId }, kgPerWeek: { gt: 0 } } }),
  ]);
  const steps = [
    { done: tables > 0, href: "/settings/tables/new", label: "เพิ่มโต๊ะปลูก", detail: "บอกว่าฟาร์มมีกี่หลุม", Icon: Rows3 },
    { done: varieties > 0, href: "/settings/varieties/new", label: "เพิ่มพันธุ์ผัก", detail: "วันเพาะ อนุบาล และวันบนโต๊ะ", Icon: Leaf },
    { done: targets > 0, href: "/settings/targets", label: "ตั้งเป้าผลผลิต", detail: "อยากเก็บกี่ กก. ต่อสัปดาห์", Icon: Target },
  ];
  if (steps.every((s) => s.done)) return null;
  const next = steps.find((s) => !s.done)!;

  return (
    <section aria-labelledby="first-run-title" className="card bg-base-100">
      <div className="card-body gap-3">
        <div>
          <h2 id="first-run-title" className="font-medium">
            เริ่มต้นใช้งาน
          </h2>
          <p className="text-sm text-soft">ตั้งค่าให้ครบ 3 อย่าง แล้วแอปจะบอกว่าต้องเพาะ ย้าย และเก็บเมื่อไหร่</p>
        </div>
        <ol className="divide-y divide-base-300">
          {steps.map((step, i) => (
            <li key={step.href}>
              <Link href={step.href} className="flex min-h-14 items-center gap-3 py-2">
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-medium ${
                    step.done ? "bg-primary text-primary-content" : "bg-primary/10 text-primary"
                  }`}
                >
                  {step.done ? "✓" : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block font-medium ${step.done ? "text-soft line-through" : ""}`}>{step.label}</span>
                  <span className="block text-sm text-soft">{step.detail}</span>
                </span>
                <ChevronRight aria-hidden="true" className="size-5 text-faint" />
              </Link>
            </li>
          ))}
        </ol>
        <Link href={next.href} className="btn btn-primary h-12">
          <next.Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
          {next.label}
        </Link>
      </div>
    </section>
  );
}

export function QuestSkeleton() {
  return (
    <div aria-hidden="true" className="card bg-base-100">
      <div className="flex flex-col gap-4 p-5">
        <div className="skeleton h-6 w-28 rounded-full" />
        <div className="skeleton h-4 w-48 rounded-full" />
        <div className="flex items-end justify-between">
          <div className="skeleton h-12 w-48 rounded-box" />
          <div className="skeleton h-8 w-12 rounded-box" />
        </div>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 border-t border-base-300/50 px-5 py-3.5">
          <div className="skeleton size-10 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <div className="skeleton h-4 w-32 rounded-full" />
            <div className="skeleton h-3 w-44 rounded-full" />
          </div>
          <div className="skeleton h-11 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ height = "h-36" }: { height?: string }) {
  return <div aria-hidden="true" className={`skeleton ${height} w-full rounded-box`} />;
}
