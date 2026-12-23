"use client";

import { Droplets, Flame, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { STEP_ICON } from "@/components/meta";
import { NetCup } from "./buddy-art";
import { QUEST, STREAK_DAYS, WEEK_DOTS, type QuestItem } from "./data";
import { DrawnCheck, LeafBurst, cheer } from "./motion";

const DAILY_BONUS = 20;

/** Points as the ledger will give them: late work still counts, but for less. */
function pointsFor(item: QuestItem) {
  if (item.state === "late") return 3;
  return item.kind === "ROUTINE" ? 5 : 10;
}

type Row = QuestItem & { justDone?: boolean };

function ItemIcon({ item }: { item: Row }) {
  const done = item.state === "done";
  const Icon = item.kind === "ROUTINE" ? Droplets : STEP_ICON[item.kind];
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,color] duration-300 ${
        done
          ? `bg-primary text-primary-content ${item.justDone ? "animate-pop" : ""}`
          : item.state === "late"
            ? "bg-accent/10 text-accent group-hover:bg-accent/15"
            : "bg-primary/10 text-primary group-hover:bg-primary/15"
      }`}
    >
      {done ? <DrawnCheck draw={Boolean(item.justDone)} /> : <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />}
    </span>
  );
}

/** The net-cup tray: one cup per quest, a seedling in each one that is done. */
function Tray({ total, done, sproutAt, wave }: { total: number; done: number; sproutAt: number | null; wave: number }) {
  return (
    <div className="relative">
      <ol aria-hidden="true" className="relative z-1 flex items-end gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <li key={wave ? `${i}-${wave}` : i}>
            <NetCup filled={i < done} sprout={i === sproutAt} wave={wave > 0} delay={i * 70} />
          </li>
        ))}
      </ol>
      <span aria-hidden="true" className="absolute inset-x-[-0.5rem] bottom-1 h-2.5 rounded-full bg-base-300/80" />
    </div>
  );
}

function WeekDots({ todayDone }: { todayDone: boolean }) {
  return (
    <ol aria-label="เควสสัปดาห์นี้" className="flex gap-1.5">
      {WEEK_DOTS.map((d) => {
        const state = d.state === "today" && todayDone ? "complete" : d.state;
        const fresh = d.state === "today" && todayDone;
        return (
          <li key={d.day} className="flex flex-col items-center gap-1 text-xs text-soft">
            <span
              key={state}
              className={`grid size-7 place-items-center rounded-full ${fresh ? "animate-pop" : ""} ${
                state === "complete"
                  ? "bg-primary text-primary-content"
                  : state === "today"
                    ? "ring-2 ring-primary ring-inset text-primary"
                    : state === "missed"
                      ? "ring-2 ring-accent ring-inset"
                      : "ring-1 ring-base-300 ring-inset"
              }`}
            >
              {state === "complete" && <DrawnCheck className="size-4" draw={fresh} />}
            </span>
            <span className={d.state === "today" ? "font-medium text-primary" : ""}>{d.day}</span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Today's Daily Quest as one surface: the tray of cups, the quest rows, then the week. In the mock the
 * action buttons tick the quest off on the spot; in the app they open the matching form first.
 */
export function QuestBoard() {
  const ref = useRef<HTMLElement>(null);
  const [items, setItems] = useState<Row[]>(QUEST);
  const [sproutAt, setSproutAt] = useState<number | null>(null);
  const [wave, setWave] = useState(0);

  const done = items.filter((i) => i.state === "done").length;
  const total = items.length;
  const allDone = done === total;
  const firstOpen = items.findIndex((i) => i.state !== "done");

  function complete(id: string) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, state: "done", points: pointsFor(i), lateBy: undefined, justDone: true } : i)));
    setSproutAt(done);
    const finishing = done + 1 === total;
    if (finishing) setWave((w) => w + 1);
    cheer(ref.current, finishing);
  }

  function reset() {
    setItems(QUEST);
    setSproutAt(null);
    setWave(0);
  }

  return (
    <section ref={ref} className="card bg-base-100">
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-medium">เควสวันนี้</h2>
            <p className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-warning/25 px-3 py-1 text-sm font-medium text-warning-content">
              <Flame key={wave} aria-hidden="true" className={`size-4 ${wave ? "mk-flicker" : ""}`} strokeWidth={2} />
              ไฟ
              <span key={allDone ? "lit" : "base"} className={`tabular-nums ${allDone ? "mk-tick" : ""}`}>
                {allDone ? STREAK_DAYS + 1 : STREAK_DAYS}
              </span>
              วันติด
            </p>
          </div>
          <p className="text-sm text-soft" aria-live="polite">
            {allDone ? (
              <span className="inline-block animate-pop font-medium text-primary">ครบแล้ว ทีมได้โบนัส +{DAILY_BONUS}</span>
            ) : (
              <>
                เหลืออีก {total - done} อย่าง · ทำครบได้ <strong className="text-primary">+{DAILY_BONUS}</strong>
              </>
            )}
          </p>
        </div>

        <div className="relative flex items-end justify-between gap-4">
          <Tray total={total} done={done} sproutAt={sproutAt} wave={wave} />
          <p className="pb-1 text-right leading-none" aria-label={`เสร็จ ${done} จาก ${total}`}>
            <span key={done} className="mk-tick text-3xl font-semibold tabular-nums">
              {done}
            </span>
            <span className="text-lg text-soft tabular-nums">/{total}</span>
          </p>
          {wave > 0 && <LeafBurst key={wave} />}
        </div>
      </div>

      <ul className="border-t border-base-300/70">
        {items.map((item, index) => {
          const isDone = item.state === "done";
          return (
            <li
              key={item.id}
              className="group flex items-center gap-3 border-t border-base-300/50 px-5 py-3.5 transition-colors duration-200 first:border-t-0 hover:bg-base-200/45"
            >
              <ItemIcon item={item} />
              <div className="min-w-0 flex-1">
                <p className={`font-medium transition-colors duration-300 ${isDone ? "text-soft" : ""}`}>{item.title}</p>
                <p className="text-sm text-soft">{item.reading ?? item.detail}</p>
                {item.lateBy && <p className="text-sm font-medium text-accent">{item.lateBy}</p>}
              </div>
              {isDone ? (
                <span className="relative shrink-0 text-sm font-medium text-primary tabular-nums">
                  +{item.points}
                  {item.justDone && (
                    <span aria-hidden="true" className="mk-float absolute inset-0 font-semibold">
                      +{item.points}
                    </span>
                  )}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => complete(item.id)}
                  className={`btn shrink-0 ${index === firstOpen ? "btn-primary" : "btn-primary btn-soft"}`}
                >
                  {item.action}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-base-300/70 px-5 py-4">
        <WeekDots todayDone={allDone} />
        <p className="text-sm text-soft">ครบทั้งสัปดาห์ +50</p>
      </div>

      {done > 2 && (
        <button
          type="button"
          onClick={reset}
          className="mx-5 mb-4 inline-flex w-fit items-center gap-1.5 self-end rounded-full px-3 py-1 text-xs text-soft transition-colors hover:bg-base-200 hover:text-base-content"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" /> เริ่มเควสใหม่ (เฉพาะตัวอย่าง)
        </button>
      )}
    </section>
  );
}
