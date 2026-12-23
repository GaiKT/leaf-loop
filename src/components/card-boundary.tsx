"use client";

import { RotateCw } from "lucide-react";
import { catchError, type ErrorInfo } from "next/error";

function Fallback({ title }: { title: string }, { retry }: ErrorInfo) {
  return (
    <section role="alert" className="card bg-base-100">
      <div className="card-body gap-2">
        <h2 className="font-medium">{title}</h2>
        <p className="text-sm text-soft">ส่วนนี้โหลดไม่ขึ้น ส่วนอื่นของหน้ายังใช้ได้ตามปกติ</p>
        <button type="button" onClick={() => retry()} className="group btn btn-soft btn-primary h-11 w-fit">
          <RotateCw aria-hidden="true" className="size-4 transition-transform duration-500 group-hover:rotate-180" />
          ลองใหม่
        </button>
      </div>
    </section>
  );
}

/** Keeps a failure inside one card: the rest of the page goes on working. */
export const CardBoundary = catchError(Fallback);
