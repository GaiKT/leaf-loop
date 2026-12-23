"use client";

import { useState, useTransition } from "react";
import type { FormState } from "@/lib/form-state";
import { safeCall } from "@/lib/use-form-action";

function Result({ state }: { state: FormState }) {
  if (!state?.message) return null;
  return (
    <div
      role={state.success ? "status" : "alert"}
      className={`alert alert-soft ${state.success ? "alert-success" : "alert-error"}`}
    >
      <span>{state.message}</span>
    </div>
  );
}

/** A confirm-then-act panel, folded away so a stray tap does nothing. */
function ConfirmPanel({
  title,
  body,
  button,
  pendingLabel,
  action,
}: {
  title: string;
  body: string;
  button: string;
  pendingLabel: string;
  action: () => Promise<FormState>;
}) {
  const [state, setState] = useState<FormState>();
  const [pending, startTransition] = useTransition();
  return (
    <details className="collapse collapse-arrow border border-base-300 bg-base-100">
      <summary className="collapse-title min-h-0 py-3 text-sm font-medium text-error">{title}</summary>
      <div className="collapse-content space-y-3">
        <p className="text-sm">{body}</p>
        <Result state={state} />
        <button
          type="button"
          disabled={pending}
          aria-busy={pending}
          className="btn btn-error w-full"
          onClick={() => startTransition(async () => setState(await safeCall(action)))}
        >
          {pending ? pendingLabel : button}
        </button>
      </div>
    </details>
  );
}

/** For when every seedling still in the nursery has died, so there is nothing to transplant. */
export function NurseryLoss({ action, plants }: { action: () => Promise<FormState>; plants: number | null }) {
  return (
    <ConfirmPanel
      title="ต้นในอนุบาลไม่รอด"
      body={
        plants === null
          ? "ต้นที่เพาะไว้ตายหมด ไม่มีให้ย้ายปลูก รุ่นนี้จะปิดไปและได้ 0 กก."
          : `ต้นที่เหลืออนุบาล ${plants} ต้นตายหมด จะตัดออกจากรุ่นนี้ ไม่ต้องย้ายปลูกอีก`
      }
      button="บันทึกว่าไม่รอด"
      pendingLabel="กำลังบันทึก…"
      action={action}
    />
  );
}

export function UndoNurseryLoss({ action }: { action: () => Promise<FormState> }) {
  return (
    <ConfirmPanel
      title="ยกเลิก ไม่รอด"
      body="ให้ต้นกลับไปอยู่อนุบาล แล้วมีงานย้ายปลูกให้ทำอีกครั้ง"
      button="ยกเลิกเลย"
      pendingLabel="กำลังยกเลิก…"
      action={action}
    />
  );
}
