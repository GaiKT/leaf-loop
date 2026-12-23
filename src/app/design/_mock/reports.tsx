import { EC_READINGS, PH_READINGS, REPORT_WEEKS, TABLE_YIELD } from "./data";
import { PageTitle } from "./today";

function KgChart() {
  const w = 640;
  const h = 220;
  const pad = { l: 34, r: 8, t: 12, b: 28 };
  const max = 35;
  const bw = (w - pad.l - pad.r) / REPORT_WEEKS.length;
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
  const target = REPORT_WEEKS[0].target;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="max-h-72 w-full" role="img" aria-label="กก. ที่เก็บได้จริงเทียบเป้า 12 สัปดาห์">
      {[0, 10, 20, 30].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="var(--color-base-300)" strokeWidth="1" />
          <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" className="fill-[var(--color-soft)] text-[11px]">
            {v}
          </text>
        </g>
      ))}
      {REPORT_WEEKS.map((r, i) => {
        const x = pad.l + i * bw + bw * 0.18;
        const under = r.actual < r.target;
        return (
          <g key={r.week}>
            <rect
              x={x}
              y={y(r.actual)}
              width={bw * 0.64}
              height={y(0) - y(r.actual)}
              rx="5"
              fill={under ? "var(--color-warning)" : "var(--color-primary)"}
            />
            {i % 2 === 1 && (
              <text x={x + bw * 0.32} y={h - 8} textAnchor="middle" className="fill-[var(--color-soft)] text-[11px]">
                {r.week}
              </text>
            )}
          </g>
        );
      })}
      <line x1={pad.l} x2={w - pad.r} y1={y(target)} y2={y(target)} stroke="var(--color-base-content)" strokeWidth="1.5" strokeDasharray="5 4" />
      <text x={w - pad.r} y={y(target) - 6} textAnchor="end" className="fill-[var(--color-base-content)] text-[11px]">
        เป้า {target} กก.
      </text>
    </svg>
  );
}

function Line({ values, min, max, okLow, okHigh, unit }: { values: number[]; min: number; max: number; okLow: number; okHigh: number; unit: string }) {
  const w = 300;
  const h = 110;
  const pad = 10;
  const x = (i: number) => pad + (i / (values.length - 1)) * (w - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / (max - min)) * (h - pad * 2);
  const d = values.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={`ค่า ${unit} 14 วันล่าสุด`}>
      <rect x={pad} y={y(okHigh)} width={w - pad * 2} height={y(okLow) - y(okHigh)} rx="6" fill="oklch(47% 0.095 148 / 0.08)" />
      <path d={d} fill="none" stroke="var(--color-primary)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
      {values.map((v, i) =>
        v > okHigh || v < okLow ? <circle key={i} cx={x(i)} cy={y(v)} r="4" fill="var(--color-warning)" stroke="var(--color-warning-content)" strokeWidth="1" /> : null,
      )}
    </svg>
  );
}

export function ReportsMock() {
  const hit = REPORT_WEEKS.filter((r) => r.actual >= r.target).length;
  return (
    <>
      <PageTitle title="รายงาน" sub="ผลจริงย้อนหลัง · ข้อมูลจากที่บันทึกไว้" />
      <div className="grid gap-5 @5xl:grid-cols-2">
        <section className="card bg-base-100 @5xl:col-span-2">
          <div className="card-body gap-3 p-5">
            <div>
              <h2 className="font-medium">เก็บได้จริง เทียบเป้า</h2>
              <p className="text-sm text-soft">
                12 สัปดาห์ล่าสุด · ถึงเป้า {hit} สัปดาห์ · เฉลี่ย {(REPORT_WEEKS.reduce((s, r) => s + r.actual, 0) / REPORT_WEEKS.length).toFixed(1)} กก.
              </p>
            </div>
            <KgChart />
            <ul className="flex gap-4 text-sm text-soft">
              <li className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded bg-primary" /> ถึงเป้า
              </li>
              <li className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded bg-warning" /> ต่ำกว่าเป้า
              </li>
            </ul>
          </div>
        </section>
        <section className="card bg-base-100">
          <div className="card-body gap-3 p-5">
            <div>
              <h2 className="font-medium">น้ำหนักต่อต้น แยกโต๊ะ</h2>
              <p className="text-sm text-soft">90 วันล่าสุด · ค่าที่ตั้งไว้ 120 ก.</p>
            </div>
            <ul className="flex flex-col gap-2.5">
              {TABLE_YIELD.map((t) => (
                <li key={t.table} className="grid grid-cols-[4rem_1fr_3.5rem] items-center gap-3 text-sm">
                  <span>{t.table}</span>
                  <span className="relative h-2.5 rounded-full bg-base-300/70">
                    <span
                      className={`absolute inset-y-0 left-0 rounded-full ${t.grams < 105 ? "bg-warning" : "bg-primary"}`}
                      style={{ width: `${(t.grams / 140) * 100}%` }}
                    />
                    <span className="absolute -top-1 bottom-[-4px] w-px bg-base-content/60" style={{ left: `${(120 / 140) * 100}%` }} />
                  </span>
                  <span className={`text-right tabular-nums ${t.grams < 105 ? "font-medium text-warning-content" : ""}`}>{t.grams} ก.</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-soft">โต๊ะ C ได้น้อยกว่าโต๊ะอื่นราว 20%</p>
          </div>
        </section>
        <section className="card bg-base-100">
          <div className="card-body gap-3 p-5">
            <h2 className="font-medium">ค่าน้ำ 14 วัน</h2>
            <div className="grid gap-3 @md:grid-cols-2">
              <div>
                <p className="text-sm">
                  pH <span className="text-soft">· ล่าสุด {PH_READINGS.at(-1)} · ช่วงดี 5.8–6.4</span>
                </p>
                <Line values={PH_READINGS} min={5.6} max={6.8} okLow={5.8} okHigh={6.4} unit="pH" />
              </div>
              <div>
                <p className="text-sm">
                  EC <span className="text-soft">· ล่าสุด {EC_READINGS.at(-1)} mS/cm · ช่วงดี 1.2–1.6</span>
                </p>
                <Line values={EC_READINGS} min={1} max={1.9} okLow={1.2} okHigh={1.6} unit="EC" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
