"use client";

import { Field } from "@/components/field";
import type { FormState } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

// Monday first, the way the farm's week reads.
const DAYS = [
  { value: 1, label: "จ." },
  { value: 2, label: "อ." },
  { value: 3, label: "พ." },
  { value: 4, label: "พฤ." },
  { value: 5, label: "ศ." },
  { value: 6, label: "ส." },
  { value: 0, label: "อา." },
];

export type RoutineInitial = {
  name: string;
  weekdays: number[];
  readingLabel: string | null;
  readingUnit: string | null;
};

export function RoutineForm({
  action,
  initial,
  submitLabel,
}: {
  action: Action;
  initial?: RoutineInitial;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useFormAction(action);
  const errors = state?.errors;
  const chosen = state?.values?.weekdays !== undefined
    ? new Set(state.values.weekdays.split(",").filter(Boolean).map(Number))
    : new Set(initial?.weekdays ?? [0, 1, 2, 3, 4, 5, 6]);

  return (
    <form action={formAction} className="space-y-4">
      {state?.message && (
        <div
          role={state.success ? "status" : "alert"}
          className={`alert alert-soft ${state.success ? "alert-success" : "alert-error"}`}
        >
          <span>{state.message}</span>
        </div>
      )}
      <Field
        label="ชื่องาน"
        name="name"
        defaultValue={state?.values?.name ?? initial?.name}
        errors={errors?.name}
        hint="เช่น วัด EC/pH หรือ ล้างถัง"
        autoFocus={!initial}
      />

      <fieldset aria-describedby={errors?.weekdays ? "weekdays-error" : undefined}>
        <legend className="mb-1 block text-sm font-medium">ทำวันไหนบ้าง</legend>
        {/* Keyed by what was sent back, so the boxes reset to it after a failed save. */}
        <div key={state?.values?.weekdays ?? "initial"} className="flex flex-wrap gap-2">
          {DAYS.map((day) => (
            <label
              key={day.value}
              className="relative grid h-11 min-w-12 cursor-pointer place-items-center rounded-full border border-base-300 px-3 text-sm transition-colors has-checked:border-primary has-checked:bg-primary has-checked:text-primary-content has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="checkbox"
                name="weekdays"
                value={day.value}
                defaultChecked={chosen.has(day.value)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              {day.label}
            </label>
          ))}
        </div>
        {errors?.weekdays?.map((m) => (
          <span key={m} id="weekdays-error" className="mt-1 block text-sm text-error">
            {m}
          </span>
        ))}
      </fieldset>

      <details className="collapse collapse-arrow border border-base-300" open={Boolean(initial?.readingLabel || state?.values?.readingLabel)}>
        <summary className="collapse-title min-h-0 py-3 text-sm font-medium">ให้กรอกค่าที่วัดได้ (ไม่บังคับ)</summary>
        <div className="collapse-content space-y-4">
          <p className="text-sm text-soft">เช่น EC หน่วย mS/cm หรือ pH ไม่ต้องใส่หน่วย ค่าที่กรอกจะเก็บไว้ดูย้อนหลังในรายงาน</p>
          <OptionalField
            label="ชื่อค่าที่วัด"
            name="readingLabel"
            defaultValue={state?.values?.readingLabel ?? initial?.readingLabel ?? ""}
            errors={errors?.readingLabel}
          />
          <OptionalField
            label="หน่วย"
            name="readingUnit"
            defaultValue={state?.values?.readingUnit ?? initial?.readingUnit ?? ""}
            errors={errors?.readingUnit}
          />
        </div>
      </details>

      <button type="submit" disabled={pending} aria-busy={pending} className="btn btn-primary btn-lg w-full">
        {pending ? "กำลังบันทึก…" : submitLabel}
      </button>
    </form>
  );
}

// `Field` always requires a value; these two may stay empty.
function OptionalField({
  label,
  name,
  defaultValue,
  errors,
}: {
  label: string;
  name: string;
  defaultValue: string;
  errors?: string[];
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input
        name={name}
        defaultValue={defaultValue}
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={errors?.length ? `${name}-error` : undefined}
        className={`input input-bordered h-12 w-full ${errors?.length ? "input-error" : ""}`}
      />
      {errors?.map((m) => (
        <span key={m} id={`${name}-error`} className="mt-1 block text-sm text-error">
          {m}
        </span>
      ))}
    </label>
  );
}
