"use client";

import { ArrowRight, Gauge, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { applyRates, rateImpact, type Rate, type RateField } from "@/lib/actual-rates";
import type { RatesView } from "@/lib/actual-rates-db";
import type { FormState } from "@/lib/form-state";
import { formatCount } from "@/lib/format";
import { safeCall } from "@/lib/use-form-action";

type Apply = (state: FormState, formData: FormData) => Promise<FormState>;

const n = (value: number) => value.toLocaleString("th-TH", { maximumFractionDigits: 1 });

type Row = { key: keyof RatesView["rates"]; label: string; actual: (r: Rate) => string; current: string; change: (to: number) => string };

/** The four Actual Rates beside the Variety's settings, the impact of switching, and applying them. */
export function ActualRatesCard({ view, apply, explain }: { view: RatesView; apply: Apply; explain?: React.ReactNode }) {
  const { variety, rates, kgPerWeek, capacity, otherSlots } = view;
  const applicable = Object.values(rates).filter((r) => r.enough && r.suggested !== null && r.suggested !== r.current);
  const [picked, setChosen] = useState<RateField[]>(applicable.map((r) => r.field));
  // After applying, the page refreshes and those rates match; only what can still change counts.
  const chosen = picked.filter((field) => applicable.some((r) => r.field === field));
  const [confirming, setConfirming] = useState(false);
  const [state, setState] = useState<FormState>();
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const rows: Row[] = [
    {
      key: "survival",
      label: "อัตรารอดถึงย้ายปลูก",
      actual: (r) => `${n(r.actual!)}%`,
      current: `${variety.survivalPercent}%`,
      change: (to) => `อัตรารอด ${variety.survivalPercent}% → ${to}%`,
    },
    {
      key: "gramsPerPlant",
      label: "น้ำหนักต่อต้น",
      actual: (r) => `${n(r.actual!)} ก.`,
      current: `${variety.gramsPerPlant} ก.`,
      change: (to) => `น้ำหนักต่อต้น ${variety.gramsPerPlant} → ${to} ก.`,
    },
    {
      key: "sowToTransplant",
      label: "เพาะถึงย้ายปลูก",
      actual: (r) => `${n(r.actual!)} วัน`,
      current: `${variety.germinationDays + variety.nurseryDays} วัน`,
      change: (to) => `อนุบาล ${variety.nurseryDays} → ${to} วัน (เพาะงอก ${variety.germinationDays} วันเท่าเดิม)`,
    },
    {
      key: "growOut",
      label: "วันบนโต๊ะ",
      actual: (r) => `ประมาณ ${n(r.actual!)} วัน`,
      current: `${variety.growOutDays} วัน`,
      change: (to) => `วันบนโต๊ะ ${variety.growOutDays} → ${to} วัน`,
    },
  ];

  const nothingYet = Object.values(rates).every((r) => r.batches === 0);
  const next = applyRates(variety, rates, chosen);
  const before = rateImpact(variety, kgPerWeek);
  const after = rateImpact(next, kgPerWeek);
  const overCapacity = capacity > 0 && otherSlots + after.standingSlots > capacity;

  function toggle(field: RateField) {
    setState(undefined);
    setConfirming(false);
    setChosen((list) => (list.includes(field) ? list.filter((f) => f !== field) : [...list, field]));
  }

  function confirm() {
    const formData = new FormData();
    for (const field of chosen) formData.append("field", field);
    startTransition(async () => {
      const result = await safeCall(() => apply(undefined, formData));
      setState(result);
      if (result?.success) {
        setConfirming(false);
        router.refresh();
      }
    });
  }

  return (
    <section aria-labelledby="rates-title" className="card bg-base-100">
      <div className="card-body gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <Gauge aria-hidden="true" className="size-5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="rates-title" className="font-medium">
              ค่าจริงจากรุ่นที่ผ่านมา
            </h2>
            <p className="text-sm text-soft">ดูจาก 6 รุ่นล่าสุดที่มีข้อมูล</p>
          </div>
        </div>

        {state?.message && (
          <div role={state.success ? "status" : "alert"} className={`alert alert-soft ${state.success ? "alert-success" : "alert-error"}`}>
            <span>{state.message}</span>
          </div>
        )}

        {nothingYet ? (
          <p className="text-sm text-soft">
            ยังไม่มีรุ่นที่ย้ายปลูกหรือเก็บเกี่ยว ค่าจริงจะขึ้นเมื่อมีอย่างน้อย 3 รุ่น
          </p>
        ) : (
          <>
            <ul className="divide-y divide-base-300/70">
              {rows.map((row) => {
                const rate = rates[row.key];
                const can = rate.enough && rate.suggested !== null && rate.suggested !== rate.current;
                return (
                  <li key={row.key} className="flex items-start gap-3 py-3">
                    {can ? (
                      <input
                        type="checkbox"
                        aria-label={`ใช้ค่าจริงของ${row.label}`}
                        checked={chosen.includes(rate.field)}
                        onChange={() => toggle(rate.field)}
                        className="checkbox checkbox-primary mt-0.5"
                      />
                    ) : (
                      <span aria-hidden="true" className="size-6 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{row.label}</p>
                      <p className="text-sm text-soft">
                        {rate.actual === null ? (
                          "ยังไม่มีข้อมูล"
                        ) : (
                          <>
                            จริง <span className="font-medium text-base-content tabular-nums">{row.actual(rate)}</span> · ตั้งไว้{" "}
                            <span className="tabular-nums">{row.current}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <span className="shrink-0 pt-0.5 text-xs">
                      {rate.actual === null ? null : !rate.enough ? (
                        <span className="badge badge-soft badge-warning">ข้อมูลยังน้อย · {rate.batches} รุ่น</span>
                      ) : rate.suggested === rate.current ? (
                        <span className="text-soft">ตรงแล้ว · {rate.batches} รุ่น</span>
                      ) : (
                        <span className="text-soft">{rate.batches} รุ่น</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>

            {applicable.length > 0 && (
              <div className="flex flex-col gap-3 rounded-box bg-base-200/50 p-4">
                <h3 className="text-sm font-medium">ถ้าเปลี่ยนตามที่เลือก</h3>
                {kgPerWeek > 0 ? (
                  <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
                    <dt className="text-soft">ต้องเพาะต่อสัปดาห์</dt>
                    <dd className="inline-flex items-center gap-1 tabular-nums">
                      {formatCount(before.plantsToSow)} <ArrowRight aria-label="เป็น" className="size-3.5" />{" "}
                      <span className="font-medium">{formatCount(after.plantsToSow)} ต้น</span>
                    </dd>
                    <dt className="text-soft">หลุมที่ใช้ประจำ</dt>
                    <dd className="inline-flex items-center gap-1 tabular-nums">
                      {formatCount(before.standingSlots)} <ArrowRight aria-label="เป็น" className="size-3.5" />{" "}
                      <span className="font-medium">{formatCount(after.standingSlots)} หลุม</span>
                    </dd>
                    <dt className="text-soft">ทั้งฟาร์ม</dt>
                    <dd className={`tabular-nums ${overCapacity ? "font-medium text-warning-content" : ""}`}>
                      {formatCount(otherSlots + after.standingSlots)} จาก {formatCount(capacity)} หลุม
                    </dd>
                  </dl>
                ) : (
                  <p className="text-sm text-soft">พันธุ์นี้ยังไม่มีเป้าผลผลิต เลยยังไม่มีผลกับแผน</p>
                )}
                {overCapacity && (
                  <p role="status" className="flex items-start gap-2 text-sm text-warning-content">
                    <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    หลุมไม่พอสำหรับเป้าทั้งหมด ลองลดเป้าหรือเพิ่มโต๊ะ
                  </p>
                )}

                {confirming ? (
                  <div className="flex flex-col gap-3">
                    <ul className="list-disc pl-5 text-sm">
                      {rows
                        .filter((row) => chosen.includes(rates[row.key].field))
                        .map((row) => (
                          <li key={row.key}>{row.change(rates[row.key].suggested!)}</li>
                        ))}
                    </ul>
                    <p className="text-xs text-soft">รุ่นที่เพาะไปแล้วใช้ค่าเดิมต่อ ไม่ขยับ</p>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setConfirming(false)} className="btn btn-ghost h-12 flex-1">
                        ยกเลิก
                      </button>
                      <button
                        type="button"
                        onClick={confirm}
                        disabled={pending}
                        aria-busy={pending}
                        className="btn btn-primary h-12 flex-1"
                      >
                        {pending ? "กำลังบันทึก…" : "ยืนยัน"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={chosen.length === 0}
                    onClick={() => setConfirming(true)}
                    className="btn btn-soft btn-primary h-12"
                  >
                    ใช้ค่าจริงที่เลือก ({chosen.length})
                  </button>
                )}
              </div>
            )}
            {explain}
          </>
        )}
      </div>
    </section>
  );
}
