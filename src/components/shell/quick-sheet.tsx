"use client";

import { ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { openTasksToday, type OpenTasksResult } from "@/app/actions/quick";
import { STEP_ICON } from "@/components/meta";
import { NETWORK_FAILED } from "@/lib/form-state";

/**
 * The ＋ sheet. Until Quick Record arrives it lists today's open Tasks, each linking to its form. A native
 * modal <dialog> gives focus trapping, Escape to close and an inert page behind it.
 */
export function QuickSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [result, setResult] = useState<OpenTasksResult | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      let live = true;
      openTasksToday()
        .then((r) => live && setResult(r))
        .catch(() => live && setResult({ error: NETWORK_FAILED }));
      return () => {
        live = false;
      };
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="quick-sheet-title"
      onClose={() => {
        setResult(null);
        onClose();
      }}
      // A tap on the backdrop (the dialog element itself, outside the panel) closes it.
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="modal modal-bottom sm:modal-middle"
    >
      <div className="modal-box max-h-[80dvh] rounded-t-[2rem] p-0 pb-[env(safe-area-inset-bottom)] sm:rounded-[2rem]">
        <div className="sticky top-0 flex items-center gap-3 bg-base-100 px-5 pb-2 pt-4">
          <h2 id="quick-sheet-title" className="flex-1 text-lg font-medium">
            บันทึกงานวันนี้
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="ปิด"
            className="btn btn-circle btn-ghost size-11"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <div className="px-3 pb-5">
          {result === null ? (
            <ul aria-busy="true" aria-label="กำลังโหลด" className="space-y-2 px-2 py-1">
              {[0, 1, 2].map((i) => (
                <li key={i} className="skeleton h-14 rounded-box" />
              ))}
            </ul>
          ) : "error" in result ? (
            <div role="alert" className="alert alert-soft alert-error mx-2">
              <span>{result.error}</span>
            </div>
          ) : result.items.length === 0 ? (
            <p className="px-2 py-6 text-center text-soft">วันนี้ไม่มีงาน</p>
          ) : (
            <ul className="divide-y divide-base-300">
              {result.items.map((item) => {
                const Icon = STEP_ICON[item.kind];
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      onClick={() => ref.current?.close()}
                      className="flex min-h-14 items-center gap-3 rounded-box px-2 py-2 transition-colors hover:bg-base-200"
                    >
                      <span
                        className={`grid size-10 shrink-0 place-items-center rounded-full ${
                          item.late ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
                        }`}
                      >
                        <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{item.title}</span>
                        <span className="block truncate text-sm text-soft">
                          {item.late && <span className="text-accent">ค้างอยู่ · </span>}
                          {item.detail}
                        </span>
                      </span>
                      <ChevronRight aria-hidden="true" className="size-5 text-faint" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}
