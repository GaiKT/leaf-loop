"use client";

import { AlarmClock, Droplets, Flame, Pencil } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { skipSows } from "@/app/actions/sow";
import { completeRoutine } from "@/app/actions/routines";
import { NetCup } from "@/components/buddy/art";
import { DrawnCheck, LeafBurst, cheer } from "@/components/buddy/motion";
import { STEP_ICON } from "@/components/meta";
import { SubmitButton } from "@/components/submit-button";
import { POINTS } from "@/lib/points";
import type { BoardRow } from "@/lib/quest-board";
import type { DotState } from "@/lib/quest";
import { useFormAction } from "@/lib/use-form-action";

const MAX_CUPS = 8;

function Icon({ kind, done, late, fresh }: { kind: string; done: boolean; late?: boolean; fresh?: boolean }) {
  const StepIcon = kind === "ROUTINE" ? Droplets : STEP_ICON[kind as keyof typeof STEP_ICON];
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,color] duration-300 ${
        done
          ? `bg-primary text-primary-content ${fresh ? "animate-pop" : ""}`
          : late
            ? "bg-accent/10 text-accent"
            : "bg-primary/10 text-primary"
      }`}
    >
      {done ? (
        <DrawnCheck draw={Boolean(fresh)} />
      ) : (
        <StepIcon aria-hidden="true" className="size-5" strokeWidth={1.8} />
      )}
    </span>
  );
}

function Points({ text, fresh }: { text: string; fresh: boolean }) {
  return (
    <span className="relative shrink-0 text-sm font-medium text-primary tabular-nums">
      {text}
      {fresh && text.startsWith("+") && (
        <span aria-hidden="true" className="mk-float absolute inset-0 font-semibold">
          {text}
        </span>
      )}
    </span>
  );
}

const ROW = "flex items-center gap-3 border-t border-base-300/50 px-5 py-3.5 first:border-t-0";

function RoutineRow({ row, fresh, primary }: { row: Extract<BoardRow, { type: "routine" }>; fresh: boolean; primary: boolean }) {
  const [state, formAction, pending] = useFormAction(completeRoutine.bind(null, row.routineId));
  // Editing a Reading lasts until the next successful save: remember which result the edit started from.
  const [editFrom, setEditFrom] = useState<{ from: typeof state } | null>(null);
  const editing = editFrom !== null && (state === editFrom.from || !state?.success);
  const asksReading = row.readingLabel !== null;
  const showInput = asksReading && (!row.done || editing);
  const error = state?.errors?.reading?.[0] ?? (state?.success ? undefined : state?.message);

  return (
    <li className={`${ROW} flex-wrap`}>
      <Icon kind="ROUTINE" done={row.done} fresh={fresh} />
      <div className="min-w-0 flex-1">
        <p className={`font-medium ${row.done ? "text-soft" : ""}`}>{row.title}</p>
        <p className="text-sm text-soft">
          {row.done && row.reading !== null
            ? `${row.readingLabel} ${row.reading.toLocaleString("th-TH")} ${row.readingUnit ?? ""}`
            : asksReading
              ? `กรอก ${row.readingLabel}${row.readingUnit ? ` (${row.readingUnit})` : ""}`
              : "งานประจำ"}
        </p>
      </div>
      {row.done && !editing ? (
        <span className="flex items-center gap-1">
          {asksReading && (
            <button
              type="button"
              onClick={() => setEditFrom({ from: state })}
              aria-label={`แก้ค่า ${row.title}`}
              className="btn btn-ghost btn-circle size-11 text-soft"
            >
              <Pencil aria-hidden="true" className="size-4" strokeWidth={1.8} />
            </button>
          )}
          <Points text={row.points ? `+${row.points}` : "เสร็จ"} fresh={fresh} />
        </span>
      ) : !asksReading ? (
        <form action={formAction}>
          <button
            type="submit"
            disabled={pending}
            aria-busy={pending}
            className={`btn h-11 shrink-0 whitespace-nowrap ${primary ? "btn-primary" : "btn-primary btn-soft"}`}
          >
            {pending ? "…" : "เสร็จ"}
          </button>
        </form>
      ) : null}
      {showInput && (
        <form action={formAction} className="flex w-full items-start gap-2 pl-13">
          <label className="min-w-0 flex-1">
            <span className="sr-only">
              {row.readingLabel} {row.readingUnit}
            </span>
            <input
              name="reading"
              inputMode="decimal"
              autoComplete="off"
              defaultValue={state?.values?.reading ?? (row.reading === null ? "" : String(row.reading))}
              placeholder={row.readingUnit ? `${row.readingLabel} (${row.readingUnit})` : (row.readingLabel ?? "")}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${row.key}-error` : undefined}
              className={`input input-bordered h-11 w-full ${error ? "input-error" : ""}`}
            />
            {error && (
              <span id={`${row.key}-error`} className="mt-1 block text-sm text-error">
                {error}
              </span>
            )}
          </label>
          <button
            type="submit"
            disabled={pending}
            aria-busy={pending}
            className={`btn h-11 shrink-0 whitespace-nowrap ${primary || editing ? "btn-primary" : "btn-primary btn-soft"}`}
          >
            {pending ? "…" : "บันทึก"}
          </button>
        </form>
      )}
    </li>
  );
}

function MissedRow({ row }: { row: Extract<BoardRow, { type: "missed" }> }) {
  return (
    <li className={`${ROW} flex-col items-stretch`}>
      <div className="flex items-center gap-3">
        <Icon kind="SOW" done={false} late />
        <div className="min-w-0 flex-1">
          <p className="font-medium">{row.title}</p>
          <p className="text-sm text-soft">เลยวันเพาะแล้ว เก็บไม่ทันสัปดาห์เดิม จะเพาะช้าหรือข้ามก็ได้</p>
        </div>
      </div>
      <ul className="divide-y divide-base-300/60 pl-13">
        {row.weeks.map((w) => (
          <li key={w.week} className="flex items-center justify-between gap-2">
            <span className="text-sm">
              {w.label} <span className="whitespace-nowrap text-accent">· ช้า {w.lateDays} วัน</span>
            </span>
            <Link href={w.href} className="btn btn-ghost h-11 shrink-0 text-primary">
              เพาะช้า
            </Link>
          </li>
        ))}
      </ul>
      <form action={skipSows.bind(null, row.varietyId, row.weeks.map((w) => w.week))} className="pl-13">
        <SubmitButton className="btn btn-outline h-11 w-full">
          {row.weeks.length > 1 ? `ข้ามทั้ง ${row.weeks.length} รุ่น` : "ข้ามรุ่นนี้"}
        </SubmitButton>
      </form>
    </li>
  );
}

function WeekDots({ dots }: { dots: { date: string; label: string; state: DotState }[] }) {
  return (
    <ol aria-label="เควสสัปดาห์นี้" className="flex gap-1.5">
      {dots.map((d) => {
        const name = { complete: "ครบ", missed: "ไม่ครบ", empty: "ว่าง", today: "วันนี้", future: "" }[d.state];
        return (
          <li key={d.date} className="flex flex-col items-center gap-1 text-xs text-soft">
            <span
              aria-label={name ? `${d.label} ${name}` : d.label}
              className={`grid size-7 place-items-center rounded-full ${
                d.state === "complete"
                  ? "bg-primary text-primary-content"
                  : d.state === "today"
                    ? "text-primary ring-2 ring-primary ring-inset"
                    : d.state === "missed"
                      ? "ring-2 ring-accent ring-inset"
                      : "ring-1 ring-base-300 ring-inset"
              }`}
            >
              {d.state === "complete" && <DrawnCheck className="size-4" draw={false} />}
            </span>
            <span aria-hidden="true" className={d.state === "today" ? "font-medium text-primary" : ""}>
              {d.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Today's Daily Quest: the tray of net cups, the quest rows, then the week. Rows open the same forms as
 * before; Routines are ticked off right here. Rows saved in the last moments arrive marked `fresh`, so the
 * check draws and the points float once, and the Farm Buddy hops.
 */
export function QuestBoard({
  rows,
  done,
  total,
  complete,
  bonusPaid,
  streak,
  dots,
  fresh,
  bonusFresh,
}: {
  rows: BoardRow[];
  done: number;
  total: number;
  complete: boolean;
  bonusPaid: boolean;
  streak: number;
  dots: { date: string; label: string; state: DotState }[];
  fresh: string[];
  bonusFresh: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const freshSet = new Set(fresh);
  const firstOpen = rows.find((r) => r.type === "task" || r.type === "missed" || (r.type === "routine" && !r.done));
  const cups = Math.min(total, MAX_CUPS);
  const filled = total === 0 ? 0 : Math.round((done / total) * cups);

  // Once per new batch of fresh rows: on arrival, and again when a save refreshes the page in place.
  const freshId = fresh.join("|");
  useEffect(() => {
    if (bonusFresh || freshId) cheer(ref.current, bonusFresh);
  }, [freshId, bonusFresh]);

  return (
    <section ref={ref} aria-labelledby="quest-title" className="card bg-base-100">
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <h2 id="quest-title" className="text-lg font-medium">
              เควสวันนี้
            </h2>
            {streak > 0 && (
              <p className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-warning/25 px-3 py-1 text-sm font-medium text-warning-content">
                <Flame aria-hidden="true" className={`size-4 ${bonusFresh ? "mk-flicker" : ""}`} strokeWidth={2} />
                ไฟ <span className={`tabular-nums ${bonusFresh ? "mk-tick" : ""}`}>{streak}</span> วันติด
              </p>
            )}
          </div>
          <p className="text-sm text-soft" aria-live="polite">
            {total === 0 ? (
              "วันนี้ว่าง ไม่มีงานที่ต้องทำ"
            ) : complete ? (
              <span className={`inline-block font-medium text-primary ${bonusFresh ? "animate-pop" : ""}`}>
                ครบแล้ว ทีมได้โบนัส +{POINTS.DAILY_QUEST}
              </span>
            ) : (
              <>
                เหลืออีก {total - done} อย่าง ·{" "}
                {bonusPaid ? (
                  "ได้โบนัสวันนี้แล้ว"
                ) : (
                  <>
                    ทำครบได้ <strong className="text-primary">+{POINTS.DAILY_QUEST}</strong>
                  </>
                )}
              </>
            )}
          </p>
        </div>

        {total > 0 && (
          <div className="relative flex items-end justify-between gap-4">
            <div className="relative">
              <ol aria-hidden="true" className="relative z-1 flex items-end gap-1.5">
                {Array.from({ length: cups }, (_, i) => (
                  <li key={i}>
                    <NetCup
                      filled={i < filled}
                      sprout={Boolean(fresh.length) && i === filled - 1}
                      wave={bonusFresh}
                      delay={i * 70}
                    />
                  </li>
                ))}
              </ol>
              <span aria-hidden="true" className="absolute inset-x-[-0.5rem] bottom-1 h-2.5 rounded-full bg-base-300/80" />
            </div>
            <p className="pb-1 text-right leading-none">
              <span className="sr-only">เสร็จ {done} จาก {total}</span>
              <span aria-hidden="true" className={`text-3xl font-semibold tabular-nums ${fresh.length ? "mk-tick" : ""}`}>
                {done}
              </span>
              <span aria-hidden="true" className="text-lg text-soft tabular-nums">
                /{total}
              </span>
            </p>
            {bonusFresh && <LeafBurst />}
          </div>
        )}
      </div>

      {rows.length > 0 && (
        <ul className="border-t border-base-300/70">
          {rows.map((row) => {
            const isFresh = freshSet.has(row.key);
            if (row.type === "routine") return <RoutineRow key={row.key} row={row} fresh={isFresh} primary={row === firstOpen} />;
            if (row.type === "missed") return <MissedRow key={row.key} row={row} />;
            if (row.type === "done") {
              return (
                <li key={row.key} className={ROW}>
                  <Icon kind={row.kind} done fresh={isFresh} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-soft">{row.title}</p>
                    <p className="text-sm text-soft">{row.detail}</p>
                  </div>
                  <Points text={row.result} fresh={isFresh} />
                </li>
              );
            }
            return (
              <li key={row.key} className={`${ROW} flex-wrap`}>
                <Icon kind={row.kind} done={false} late={row.lateDays !== null} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{row.title}</p>
                  <p className="text-sm text-soft">{row.detail}</p>
                  {row.lateDays !== null && (
                    <p className="inline-flex items-center gap-1 text-sm font-medium text-accent">
                      <AlarmClock aria-hidden="true" className="size-4" strokeWidth={1.8} />
                      ช้าไป {row.lateDays} วัน
                    </p>
                  )}
                </div>
                <div className="flex w-full gap-2 pl-13 sm:w-auto sm:pl-0">
                  {row.editHref && (
                    <Link href={row.editHref} aria-label={`ดู / แก้ ${row.title}`} className="btn btn-ghost h-11 text-primary">
                      ดู / แก้
                    </Link>
                  )}
                  <Link
                    href={row.href}
                    aria-label={`${row.actionLabel} ${row.title}`}
                    className={`btn h-11 flex-1 sm:flex-none ${row === firstOpen ? "btn-primary" : "btn-primary btn-soft"}`}
                  >
                    {row.actionLabel}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-base-300/70 px-5 py-4">
        <WeekDots dots={dots} />
        <p className="text-sm text-soft">ไม่พลาดเลยทั้งสัปดาห์ +{POINTS.WEEKLY_QUEST}</p>
      </div>
    </section>
  );
}
