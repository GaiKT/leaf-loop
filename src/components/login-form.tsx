"use client";

import { login } from "@/app/actions/auth";
import { Field } from "@/components/field";
import { useFormAction } from "@/lib/use-form-action";

export function LoginForm() {
  const [state, action, pending] = useFormAction(login);

  return (
    <form action={action} className="space-y-4">
      {state?.message && (
        <div role="alert" className="alert alert-error alert-soft">
          <span>{state.message}</span>
        </div>
      )}
      <Field
        label="ชื่อผู้ใช้"
        name="username"
        defaultValue={state?.values?.username}
        autoComplete="username"
        autoFocus
      />
      <Field label="รหัสผ่าน" name="password" type="password" autoComplete="current-password" />
      <button type="submit" disabled={pending} aria-busy={pending} className="btn btn-primary btn-lg w-full">
        {pending ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ"}
      </button>
    </form>
  );
}
