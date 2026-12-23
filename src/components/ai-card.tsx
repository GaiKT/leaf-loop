"use client";

import { Bot } from "lucide-react";
import { useState, useTransition } from "react";
import type { FormState } from "@/lib/form-state";
import { safeCall } from "@/lib/use-form-action";

/** Settings card: whether the farm's AI model is set up, and a button to check it answers. */
export function AiCard({
  configured,
  model,
  check,
}: {
  configured: boolean;
  model: string | null;
  check: () => Promise<FormState>;
}) {
  const [state, setState] = useState<FormState>();
  const [pending, startTransition] = useTransition();

  return (
    <div className="card bg-base-100">
      <div className="card-body gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <Bot aria-hidden="true" className="size-5" strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-medium">ผู้ช่วย AI</span>
            <span className="block text-sm text-soft">
              {configured ? `เปิดอยู่ · ${model}` : "ปิดอยู่ ยังไม่ได้ตั้งค่าในไฟล์ .env"}
            </span>
          </span>
        </div>
        {configured ? (
          <>
            {state?.message && (
              <div
                role={state.success ? "status" : "alert"}
                className={`alert alert-soft ${state.success ? "alert-success" : "alert-error"}`}
              >
                <span>{state.message}</span>
              </div>
            )}
            <button
              type="button"
              disabled={pending}
              aria-busy={pending}
              className="btn btn-soft btn-primary h-12 w-full"
              onClick={() => startTransition(async () => setState(await safeCall(check)))}
            >
              {pending ? "กำลังทดสอบ…" : "ทดสอบการเชื่อมต่อ"}
            </button>
          </>
        ) : (
          <p className="text-sm text-soft">
            แอปใช้งานได้ครบโดยไม่ต้องมี AI ถ้าจะเปิด ให้ใส่ AI_BASE_URL, AI_API_KEY และ AI_MODEL ใน .env แล้วเริ่มแอปใหม่
          </p>
        )}
      </div>
    </div>
  );
}
