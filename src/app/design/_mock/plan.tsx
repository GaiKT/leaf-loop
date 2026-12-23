import { TriangleAlert } from "lucide-react";
import { CAPACITY, PLAN, VARIETY_TONE, type PlanWeek, type VarietyKey } from "./data";
import { PageTitle } from "./today";

const KIND = {
  actual: { label: "เก็บจริง", cls: "bg-neutral/10 text-base-content" },
  active: { label: "ปลูกอยู่", cls: "bg-primary/12 text-primary" },
  planned: { label: "แผน", cls: "border border-dashed border-base-300 text-soft" },
  missed: { label: "ไม่ได้เพาะ", cls: "bg-accent/10 text-accent" },
} as const;

const KEYS = Object.keys(VARIETY_TONE) as VarietyKey[];

function totals(w: PlanWeek) {
  const target = KEYS.reduce((s, k) => s + w.cells[k].target, 0);
  const expected = KEYS.reduce((s, k) => s + w.cells[k].expected, 0);
  return { target, expected, short: Math.max(0, target - expected) };
}

function Legend() {
  return (
    <ul className="flex flex-wrap gap-2 text-sm">
      {Object.values(KIND).map((k) => (
        <li key={k.label} className={`rounded-full px-3 py-0.5 ${k.cls}`}>
          {k.label}
        </li>
      ))}
    </ul>
  );
}

function PhoneWeeks() {
  return (
    <ul className="flex flex-col gap-2 @5xl:hidden">
      {PLAN.map((w) => {
        const t = totals(w);
        const over = w.slotsPeak > CAPACITY;
        return (
          <li key={w.week} className="card bg-base-100">
            <div className="card-body gap-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">สัปดาห์ {w.week}</p>
                  <p className="text-sm text-soft">เก็บ {w.harvest}</p>
                </div>
                <p className="text-right leading-tight">
                  <span className="text-lg font-semibold tabular-nums">{t.expected.toFixed(1)}</span>
                  <span className="text-sm text-soft"> / {t.target} กก.</span>
                </p>
              </div>
              {(t.short > 0.05 || over) && (
                <div className="flex flex-wrap gap-2">
                  {t.short > 0.05 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-warning px-3 py-0.5 text-sm text-warning-content">
                      <TriangleAlert aria-hidden="true" className="size-4" /> ขาด {t.short.toFixed(1)} กก.
                    </span>
                  )}
                  {over && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-warning px-3 py-0.5 text-sm text-warning-content">
                      <TriangleAlert aria-hidden="true" className="size-4" /> หลุมไม่พอ {w.slotsPeak - CAPACITY}
                    </span>
                  )}
                </div>
              )}
              <ul className="flex flex-col gap-1.5 text-sm">
                {KEYS.map((k) => {
                  const c = w.cells[k];
                  return (
                    <li key={k} className="flex items-center gap-2">
                      <span className="size-2.5 rounded-full" style={{ background: VARIETY_TONE[k].fill }} />
                      <span className="flex-1">{VARIETY_TONE[k].name}</span>
                      <span className={`rounded-full px-2 text-xs ${KIND[c.kind].cls}`}>{KIND[c.kind].label}</span>
                      <span className="w-20 text-right tabular-nums">
                        {c.expected} / {c.target}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function WideGrid() {
  return (
    <div className="card hidden bg-base-100 @5xl:block">
      <div className="card-body p-0">
        <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
          <caption className="sr-only">กก. ที่คาดว่าได้เทียบเป้า แยกตามสัปดาห์และผัก</caption>
          <thead>
            <tr>
              <th scope="col" className="w-36 p-4 text-left font-medium text-soft">
                สัปดาห์
              </th>
              {PLAN.map((w, i) => (
                <th key={w.week} scope="col" className={`p-4 text-left font-medium ${i === 1 ? "bg-primary/6" : ""}`}>
                  {w.week}
                  <span className="block text-xs font-light text-soft">เก็บ {w.harvest}</span>
                  {i === 1 && <span className="mt-1 inline-block rounded-full bg-primary px-2 text-xs text-primary-content">สัปดาห์นี้</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {KEYS.map((k) => (
              <tr key={k} className="*:transition-colors *:duration-200 hover:*:bg-base-200/60">
                <th scope="row" className="border-t border-base-300/70 p-4 text-left font-normal">
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ background: VARIETY_TONE[k].fill }} />
                    {VARIETY_TONE[k].name}
                  </span>
                </th>
                {PLAN.map((w, i) => {
                  const c = w.cells[k];
                  const short = c.target - c.expected;
                  return (
                    <td key={w.week} className={`border-t border-base-300/70 p-3 align-top ${i === 1 ? "bg-primary/6" : ""}`}>
                      <p className="tabular-nums">
                        <span className={short > 0.05 ? "font-medium text-warning-content" : ""}>{c.expected}</span>
                        <span className="text-soft"> / {c.target}</span>
                      </p>
                      <span className={`mt-1 inline-block rounded-full px-2 text-xs ${KIND[c.kind].cls}`}>{KIND[c.kind].label}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <th scope="row" className="border-t border-base-300 p-4 text-left font-medium">
                รวม
              </th>
              {PLAN.map((w, i) => {
                const t = totals(w);
                return (
                  <td key={w.week} className={`border-t border-base-300 p-3 ${i === 1 ? "bg-primary/6" : ""}`}>
                    <p className="font-medium tabular-nums">
                      {t.expected.toFixed(1)}
                      <span className="font-light text-soft"> / {t.target}</span>
                    </p>
                    {t.short > 0.05 && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-warning px-2 text-xs text-warning-content">
                        ขาด {t.short.toFixed(1)}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
            <tr>
              <th scope="row" className="border-t border-base-300/70 p-4 text-left font-normal text-soft">
                หลุมที่ใช้สูงสุด
              </th>
              {PLAN.map((w, i) => {
                const over = w.slotsPeak > CAPACITY;
                return (
                  <td key={w.week} className={`border-t border-base-300/70 p-3 ${i === 1 ? "bg-primary/6" : ""}`}>
                    <p className={`tabular-nums ${over ? "font-medium text-warning-content" : "text-soft"}`}>
                      {w.slotsPeak} / {CAPACITY}
                    </p>
                    {over && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-warning px-2 text-xs text-warning-content">
                        <TriangleAlert aria-hidden="true" className="size-3" /> ไม่พอ
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PlanMock() {
  return (
    <>
      <PageTitle title="แผน" sub="12 สัปดาห์ข้างหน้า · คาดว่าได้ เทียบเป้า (กก.)" />
      <div className="flex flex-col gap-4">
        <Legend />
        <PhoneWeeks />
        <WideGrid />
      </div>
    </>
  );
}
