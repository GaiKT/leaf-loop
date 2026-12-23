import { ChevronRight, RotateCw } from "lucide-react";
import { Meter } from "@/components/meter";
import { AI_SUMMARY, TABLES, TODAY_LABEL, UPCOMING, VARIETY_TONE, WEEK } from "./data";
import { QuestBoard } from "./quest-board";

function MoreLink({ children }: { children: React.ReactNode }) {
  return (
    <span className="group/more link inline-flex items-center text-sm">
      {children}
      <ChevronRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover/more:translate-x-0.5" />
    </span>
  );
}

/** The harvest week in numbers, then the morning summary that explains them. */
export function WeekCard() {
  const short = WEEK.targetKg - WEEK.expectedKg;
  return (
    <section className="card overflow-hidden bg-base-100">
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-medium">สัปดาห์นี้</h2>
            <p className="text-sm text-soft">เก็บ จ. 28 ธ.ค.</p>
          </div>
          <MoreLink>ดูแผน</MoreLink>
        </div>
        <div className="flex flex-col gap-2">
          <p className="flex items-baseline justify-between gap-3 leading-tight">
            <span>
              <span className="text-3xl font-semibold tabular-nums">{WEEK.expectedKg}</span>
              <span className="text-soft"> / {WEEK.targetKg} กก.</span>
            </span>
            <span className="text-sm font-medium text-warning-content">ขาด {short.toFixed(1)} กก.</span>
          </p>
          <Meter value={WEEK.expectedKg} max={WEEK.targetKg} tone="warning" label="กก. ที่คาดว่าได้เทียบเป้า" />
        </div>
        <ul className="flex flex-col gap-1.5 text-sm">
          {WEEK.lines.map((l) => (
            <li key={l.variety} className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: VARIETY_TONE[l.variety].fill }} />
              <span className="flex-1">{VARIETY_TONE[l.variety].name}</span>
              <span className={`tabular-nums ${l.expected < l.target ? "font-medium text-warning-content" : "text-soft"}`}>
                {l.expected} / {l.target} กก.
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2 border-t border-base-300/70 bg-base-200/35 p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium">สรุปเช้านี้</h3>
          <button type="button" className="group btn btn-ghost btn-xs gap-1 text-soft hover:text-base-content">
            <RotateCw aria-hidden="true" className="size-3.5 transition-transform duration-500 group-hover:rotate-180" /> สรุปใหม่
          </button>
        </div>
        <p className="text-[0.9375rem]">{AI_SUMMARY}</p>
        <p className="text-xs text-soft">AI เขียนตอน 06:00 · ตัวเลขมาจากแผน ไม่ได้ให้ AI คิดเอง</p>
      </div>
    </section>
  );
}

export function TablesCard() {
  return (
    <section className="card bg-base-100">
      <div className="flex flex-col gap-3 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">โต๊ะตอนนี้</h2>
          <MoreLink>ดูโต๊ะ</MoreLink>
        </div>
        <ul className="flex flex-col gap-3">
          {TABLES.map((t) => {
            const used = t.placements.reduce((s, p) => s + p.slots, 0);
            return (
              <li key={t.name} className="flex flex-col gap-1">
                <div className="flex justify-between text-sm">
                  <span>{t.name}</span>
                  <span className="tabular-nums text-soft">
                    ว่าง {t.slots - used} จาก {t.slots} หลุม
                  </span>
                </div>
                <Meter value={used} max={t.slots} label={`${t.name} ใช้ ${used} จาก ${t.slots} หลุม`} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** What comes after today, as a short timeline rather than a stack of cards. */
function Upcoming() {
  return (
    <section className="flex flex-col gap-3 px-1">
      <h2 className="font-medium">ถัดไป</h2>
      <ol className="relative flex flex-col gap-4 pl-6 before:absolute before:inset-y-2 before:left-[0.3125rem] before:w-px before:bg-base-300">
        {UPCOMING.map((u) => (
          <li key={u.when} className="relative">
            <span aria-hidden="true" className="absolute -left-6 top-2 size-2.75 rounded-full bg-base-100 ring-2 ring-secondary" />
            <p className="font-medium">{u.when}</p>
            <p className="text-sm text-soft">{u.items.join(" · ")}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PageTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-medium">{title}</h1>
      <p className="text-sm text-soft">{sub}</p>
    </div>
  );
}

/** Today as the team quest board. One column on a phone, two from 1024px. */
export function TodayMock() {
  return (
    <>
      <PageTitle title="วันนี้" sub={`${TODAY_LABEL} · สัปดาห์เก็บ จ. 28 ธ.ค.`} />
      <div className="flex flex-col gap-6 @5xl:grid @5xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] @5xl:items-start">
        <div className="flex flex-col gap-6">
          <QuestBoard />
          <Upcoming />
        </div>
        <div className="flex flex-col gap-6">
          <WeekCard />
          <TablesCard />
        </div>
      </div>
    </>
  );
}
