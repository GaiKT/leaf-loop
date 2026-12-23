"use client";

import { ChevronRight, RotateCw, SendHorizontal, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { parseQuickText, quickSheet, type QuickParseResult, type QuickSheetResult } from "@/app/actions/quick";
import { STEP_ICON } from "@/components/meta";
import { NETWORK_FAILED } from "@/lib/form-state";
import type { OpenTaskItem } from "@/lib/open-tasks";
import { MAX_TEXT } from "@/lib/quick-record";
import { QuickCards } from "./quick-cards";
import { VoiceButton } from "./voice-button";

function TaskLinks({ items, onNavigate }: { items: OpenTaskItem[]; onNavigate: () => void }) {
  if (items.length === 0) return <p className="px-2 py-4 text-center text-sm text-soft">วันนี้ไม่มีงานจากแผน</p>;
  return (
    <ul className="divide-y divide-base-300">
      {items.map((item) => {
        const Icon = STEP_ICON[item.kind];
        return (
          <li key={item.key}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className="flex min-h-14 items-center gap-3 rounded-box px-2 py-2 transition-colors hover:bg-base-200"
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full ${
                  item.late ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
                }`}
              >
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{item.title}</span>
                <span className="block truncate text-sm text-soft">
                  {item.late && <span className="text-accent">ค้างอยู่ · </span>}
                  {item.detail}
                </span>
              </span>
              <ChevronRight aria-hidden="true" className="size-5 text-faint" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

type Reading = { state: "idle" } | { state: "reading" } | { state: "done"; result: QuickParseResult; key: number };

/** Type what was done, read it with the farm's AI, then confirm each card. */
function QuickRecord({ data, onNavigate }: { data: Extract<QuickSheetResult, { ai: boolean }>; onNavigate: () => void }) {
  const [text, setText] = useState("");
  const [reading, setReading] = useState<Reading>({ state: "idle" });
  const busy = reading.state === "reading";

  const read = async () => {
    if (!text.trim() || busy) return;
    setReading({ state: "reading" });
    let result: QuickParseResult;
    try {
      result = await parseQuickText(text);
    } catch {
      result = { error: NETWORK_FAILED };
    }
    setReading({ state: "done", result, key: Date.now() });
  };

  return (
    <div className="flex flex-col gap-5">
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void read();
        }}
      >
        <label htmlFor="quick-text" className="text-sm font-medium">
          ทำอะไรไปแล้วบ้าง
        </label>
        <textarea
          id="quick-text"
          value={text}
          maxLength={MAX_TEXT}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) void read();
          }}
          placeholder="เช่น เพาะกรีนโอ๊ค 99 ต้น เติมน้ำแล้ว วัด pH ได้ 6.2"
          className="textarea min-h-24 w-full rounded-box text-base"
        />
        <div className="flex flex-wrap gap-2">
          <VoiceButton text={text} onText={(heard) => setText(heard.slice(0, MAX_TEXT))} disabled={busy} />
          <button type="submit" disabled={busy || !text.trim()} className="btn btn-primary btn-soft flex-1">
            {busy ? (
              <span className="loading loading-spinner loading-sm" aria-hidden="true" />
            ) : (
              <SendHorizontal aria-hidden="true" className="size-5" />
            )}
            {busy ? "กำลังอ่าน…" : "อ่านข้อความ"}
          </button>
        </div>
      </form>

      <div aria-live="polite" className="flex flex-col gap-2">
        {busy && (
          <ul aria-busy="true" aria-label="กำลังอ่าน" className="flex flex-col gap-2">
            {[0, 1].map((i) => (
              <li key={i} className="skeleton h-28 rounded-box" />
            ))}
          </ul>
        )}
        {reading.state === "done" &&
          ("error" in reading.result ? (
            <div role="alert" className="alert alert-soft alert-error">
              <span>{reading.result.error}</span>
            </div>
          ) : (
            <>
              <h3 className="flex items-center gap-1.5 text-sm font-medium text-soft">
                <Sparkles aria-hidden="true" className="size-4" />
                AI เข้าใจว่า (ยังไม่บันทึก จนกว่าจะกดยืนยัน)
              </h3>
              <QuickCards
                key={reading.key}
                cards={reading.result.cards}
                candidates={reading.result.candidates}
                today={data.today}
              />
            </>
          ))}
      </div>

      {data.items.length > 0 && (
        <details className="group rounded-box bg-base-100">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-sm font-medium">
            หรือเลือกจากรายการงานวันนี้
            <ChevronRight aria-hidden="true" className="size-4 transition-transform group-open:rotate-90" />
          </summary>
          <div className="px-2 pb-2">
            <TaskLinks items={data.items} onNavigate={onNavigate} />
          </div>
        </details>
      )}
    </div>
  );
}

/**
 * The ＋ sheet: Quick Record when the farm's AI is set up, else today's open Tasks as links. A native modal
 * <dialog> gives focus trapping, Escape to close and an inert page behind it.
 */
export function QuickSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<QuickSheetResult | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let live = true;
    quickSheet()
      .then((r) => live && setData(r))
      .catch(() => live && setData({ error: NETWORK_FAILED }));
    return () => {
      live = false;
    };
  }, [open, attempt]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby="quick-sheet-title"
      onClose={() => {
        setData(null);
        onClose();
      }}
      // A tap on the backdrop (the dialog element itself, outside the panel) closes it.
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="modal modal-bottom sm:modal-middle"
    >
      <div className="modal-box max-h-[88dvh] rounded-t-[2rem] bg-base-200 p-0 pb-[env(safe-area-inset-bottom)] sm:max-w-lg sm:rounded-[2rem]">
        <div className="sticky top-0 z-10 flex items-center gap-3 bg-base-200/95 px-5 pb-2 pt-4 backdrop-blur-md">
          <h2 id="quick-sheet-title" className="flex-1 text-lg font-medium">
            บันทึกด่วน
          </h2>
          <button type="button" onClick={close} aria-label="ปิด" className="btn btn-circle btn-ghost size-11">
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <div className="px-5 pb-6">
          {data === null ? (
            <div aria-busy="true" aria-label="กำลังโหลด" className="flex flex-col gap-3 py-1">
              <div className="skeleton h-24 rounded-box" />
              <div className="skeleton h-11 rounded-full" />
            </div>
          ) : "error" in data ? (
            <div role="alert" className="alert alert-soft alert-error">
              <span>{data.error}</span>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => {
                  setData(null);
                  setAttempt((n) => n + 1);
                }}
              >
                <RotateCw aria-hidden="true" className="size-4" /> ลองใหม่
              </button>
            </div>
          ) : data.candidates.length === 0 && data.items.length === 0 ? (
            <p className="py-8 text-center text-soft">ไม่มีงานเปิดอยู่</p>
          ) : !data.ai ? (
            <div className="flex flex-col gap-3">
              <p className="rounded-box bg-base-100 px-4 py-3 text-sm text-soft">
                บันทึกด่วนด้วยข้อความต้องใช้ AI ซึ่งฟาร์มยังไม่ได้ตั้งค่า เลือกบันทึกจากรายการงานด้านล่างแทน
              </p>
              <TaskLinks items={data.items} onNavigate={close} />
            </div>
          ) : (
            <QuickRecord data={data} onNavigate={close} />
          )}
        </div>
      </div>
    </dialog>
  );
}
