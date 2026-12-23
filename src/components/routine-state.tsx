"use client";

import { useState, useTransition } from "react";
import type { FormState } from "@/lib/form-state";
import { safeCall } from "@/lib/use-form-action";

type Change = "pause" | "resume" | "archive" | "restore";

/** Pause / resume and archive / restore buttons for one Routine. */
export function RoutineState({
  action,
  paused,
  archived,
}: {
  action: (change: Change) => Promise<FormState>;
  paused: boolean;
  archived: boolean;
}) {
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();
  const run = (change: Change) => start(async () => setState(await safeCall(() => action(change))));

  return (
    <div className="space-y-3">
      {state?.message && (
        <div
          role={state.success ? "status" : "alert"}
          className={`alert alert-soft ${state.success ? "alert-success" : "alert-error"}`}
        >
          <span>{state.message}</span>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {!archived && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(paused ? "resume" : "pause")}
            className="btn btn-outline h-12 flex-1"
          >
            {paused ? "เปิดใช้อีกครั้ง" : "พักไว้ก่อน"}
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => run(archived ? "restore" : "archive")}
          className="btn btn-ghost h-12 flex-1 text-soft"
        >
          {archived ? "นำกลับมาใช้" : "เก็บเข้าคลัง"}
        </button>
      </div>
      <p className="text-xs text-soft">พักหรือเก็บเข้าคลังแล้ว ประวัติและค่าที่วัดไว้ยังอยู่ครบ</p>
    </div>
  );
}
