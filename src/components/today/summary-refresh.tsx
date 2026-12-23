"use client";

import { RotateCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { refreshSummary } from "@/app/actions/summary";
import type { FormState } from "@/lib/form-state";
import { safeCall } from "@/lib/use-form-action";

/** The "สรุปใหม่" button on the AI card; the new summary arrives with the page refresh. */
export function SummaryRefresh({ label = "สรุปใหม่" }: { label?: string }) {
  const [state, setState] = useState<FormState>();
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {state?.message && !state.success && (
        <p role="alert" className="text-sm text-error">
          {state.message}
        </p>
      )}
      <button
        type="button"
        disabled={pending}
        aria-busy={pending}
        className="group btn btn-ghost btn-sm h-10 min-h-10 gap-1.5 rounded-full text-soft hover:text-base-content"
        onClick={() =>
          startTransition(async () => {
            const result = await safeCall(refreshSummary);
            setState(result);
            if (result?.success) router.refresh();
          })
        }
      >
        <RotateCw
          aria-hidden="true"
          className={`size-4 transition-transform duration-500 group-hover:rotate-180 ${pending ? "animate-spin" : ""}`}
        />
        {pending ? "กำลังสรุป…" : label}
      </button>
    </div>
  );
}
