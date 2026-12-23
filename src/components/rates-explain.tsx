"use client";

import { Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import type { FormState } from "@/lib/form-state";
import { safeCall } from "@/lib/use-form-action";

/** The "อธิบาย" button under the Actual Rates, and the AI's answer. Not rendered when AI is off. */
export function RatesExplain({ explain, disabledReason }: { explain: () => Promise<FormState>; disabledReason: string | null }) {
  const [state, setState] = useState<FormState>();
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-col gap-2 border-t border-base-300/70 pt-3">
      {state?.message &&
        (state.success ? (
          <div className="flex flex-col gap-1">
            <p className="text-[0.9375rem]">{state.message}</p>
            <p className="text-xs text-soft">AI อธิบายจากตัวเลขข้างบน ไม่ได้คิดตัวเลขเอง</p>
          </div>
        ) : (
          <p role="alert" className="text-sm text-error">
            {state.message}
          </p>
        ))}
      {!state?.success && (
        <>
          <button
            type="button"
            disabled={pending || disabledReason !== null}
            aria-busy={pending}
            aria-describedby={disabledReason ? "explain-reason" : undefined}
            onClick={() => startTransition(async () => setState(await safeCall(explain)))}
            className="btn btn-ghost h-11 w-fit gap-1.5 rounded-full text-primary"
          >
            <Sparkles aria-hidden="true" className={`size-4 ${pending ? "animate-pulse" : ""}`} />
            {pending ? "กำลังอธิบาย…" : "อธิบาย"}
          </button>
          {disabledReason && (
            <p id="explain-reason" className="text-xs text-soft">
              {disabledReason}
            </p>
          )}
        </>
      )}
    </div>
  );
}
