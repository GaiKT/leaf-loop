"use client";

import { Field } from "@/components/field";
import type { FormState } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

export function TableForm({
  action,
  initial,
  submitLabel,
}: {
  action: Action;
  initial?: { name: string; slotCount: number };
  submitLabel: string;
}) {
  const [state, formAction, pending] = useFormAction(action);
  const errors = state?.errors;

  return (
    <form action={formAction} className="space-y-4">
      {state?.message && (
        <div role="alert" className="alert alert-error alert-soft">
          <span>{state.message}</span>
        </div>
      )}
      <Field
        label="ชื่อโต๊ะ"
        name="name"
        defaultValue={state?.values?.name ?? initial?.name}
        errors={errors?.name}
        hint="เช่น โต๊ะ A"
        // Only a new table: on the edit page the keyboard would pop up when someone came just to look.
        autoFocus={!initial}
      />
      <Field
        label="จำนวนหลุม"
        name="slotCount"
        type="number"
        numeric
        suffix="หลุม"
        defaultValue={state?.values?.slotCount ?? initial?.slotCount}
        errors={errors?.slotCount}
      />
      <button type="submit" disabled={pending} aria-busy={pending} className="btn btn-primary btn-lg w-full">
        {pending ? "กำลังบันทึก…" : submitLabel}
      </button>
    </form>
  );
}
