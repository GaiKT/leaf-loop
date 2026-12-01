"use client";

import { useFormStatus } from "react-dom";

/** A submit button for a plain server-action form that shows the busy spinner while the form is sent. */
export function SubmitButton({ className, children }: { className: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={className}>
      {children}
    </button>
  );
}
