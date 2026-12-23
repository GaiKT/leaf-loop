"use client";

import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { testDigest, updateDigestSettings } from "@/app/actions/digest";
import type { FormState } from "@/lib/form-state";
import { safeCall } from "@/lib/use-form-action";

function Message({ state }: { state: FormState }) {
  if (!state?.message) return null;
  return (
    <div role={state.success ? "status" : "alert"} className={`alert alert-soft ${state.success ? "alert-success" : "alert-error"}`}>
      <span>{state.message}</span>
    </div>
  );
}

/** Settings card for the Morning Digest: on/off, the time, a test send and the last failure. */
export function DigestCard({
  configured,
  enabled,
  time,
  lastSent,
  failure,
}: {
  configured: boolean;
  enabled: boolean;
  time: string;
  /** "พ. 23 ธ.ค." or null */
  lastSent: string | null;
  /** The last failure, already worded: "พ. 23 ธ.ค. 06:05 · token ของบอทไม่ถูกต้อง" */
  failure: string | null;
}) {
  const [saveState, setSaveState] = useState<FormState>();
  const [testState, setTestState] = useState<FormState>();
  const [saving, startSave] = useTransition();
  const [testing, startTest] = useTransition();
  const router = useRouter();

  // Not `<form action>`: React 19 resets the form after an action and the checkbox would snap back.
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startSave(async () => setSaveState(await safeCall(() => updateDigestSettings(undefined, formData), formData)));
  }

  return (
    <div className="card bg-base-100">
      <div className="card-body gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <Send aria-hidden="true" className="size-5" strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-medium">สรุปตอนเช้าทาง Telegram</span>
            <span className="block text-sm text-soft">
              {!configured
                ? "ปิดอยู่ ยังไม่ได้ตั้งบอทในไฟล์ .env"
                : lastSent
                  ? `ส่งล่าสุด ${lastSent}`
                  : "ยังไม่เคยส่ง"}
            </span>
          </span>
        </div>

        {!configured ? (
          <p className="text-sm text-soft">
            ใส่ TELEGRAM_BOT_TOKEN และ TELEGRAM_CHAT_ID ใน .env แล้วเริ่มแอปใหม่ วิธีสร้างบอทอยู่ใน README
          </p>
        ) : (
          <>
            {failure && (
              <div role="note" className="alert alert-warning alert-soft text-sm">
                <span>ส่งไม่สำเร็จล่าสุด {failure}</span>
              </div>
            )}
            <form onSubmit={onSubmit} className="space-y-3">
              <label className="flex min-h-12 items-center justify-between gap-3">
                <span>ส่งทุกเช้า</span>
                <input
                  type="checkbox"
                  name="digestEnabled"
                  defaultChecked={enabled}
                  onChange={() => setSaveState(undefined)}
                  className="toggle toggle-primary"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">เวลาส่ง</span>
                <input
                  type="time"
                  name="digestTime"
                  defaultValue={time}
                  required
                  onChange={() => setSaveState(undefined)}
                  aria-describedby="digest-time-hint"
                  className="input input-bordered h-12 w-full"
                />
                {saveState?.errors?.digestTime ? (
                  <span id="digest-time-hint" className="mt-1 block text-sm text-error">
                    {saveState.errors.digestTime[0]}
                  </span>
                ) : (
                  <span id="digest-time-hint" className="mt-1 block text-xs text-soft">
                    เวลาไทย ส่งวันละครั้ง
                  </span>
                )}
              </label>
              <Message state={saveState?.errors ? undefined : saveState} />
              <button type="submit" disabled={saving} aria-busy={saving} className="btn btn-soft btn-primary h-12 w-full">
                {saving ? "กำลังบันทึก…" : "บันทึก"}
              </button>
            </form>
            <Message state={testState} />
            <button
              type="button"
              disabled={testing}
              aria-busy={testing}
              className="btn btn-outline h-12 w-full"
              onClick={() =>
                startTest(async () => {
                  const result = await safeCall(testDigest);
                  setTestState(result);
                  // The last-failure note and "ส่งล่าสุด" come from the server.
                  router.refresh();
                })
              }
            >
              {testing ? "กำลังส่ง…" : "ส่งทดสอบ"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
