import { BarChart3, ChevronRight, Droplets, Rows3 } from "lucide-react";
import Link from "next/link";
import { addDays, formatThaiDate, fromDbDate, todayInBangkok, toDbDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { farmPlanFor } from "@/lib/farm-plan";
import { gramsByTable, kgByWeek, lastWeeks, READING_DAYS, readingSeries, TABLE_DAYS } from "@/lib/reports";
import { KgReport } from "./kg-report";
import { ReadingChart } from "./reading-chart";

type Farm = { id: string; harvestWeekday: number };

function Empty({ text, href, label }: { text: string; href: string; label: string }) {
  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-sm text-soft">{text}</p>
      <Link href={href} className="inline-flex min-h-11 items-center gap-0.5 text-sm text-primary">
        {label}
        <ChevronRight aria-hidden="true" className="size-4" />
      </Link>
    </div>
  );
}

function Card({ title, Icon, children }: { title: string; Icon: typeof BarChart3; children: React.ReactNode }) {
  return (
    <section className="card bg-base-100">
      <div className="card-body gap-3 p-5">
        <h2 className="flex items-center gap-2 font-medium">
          <Icon aria-hidden="true" className="size-4.5 text-primary" strokeWidth={1.8} />
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

/** Actual kg against target, last 12 weeks. */
export async function KgCard({ farm }: { farm: Farm }) {
  const { input, today } = await farmPlanFor(farm.id, farm.harvestWeekday);
  const varietyOf = new Map(input.batches.map((b) => [b.id, b.varietyId]));
  const harvests = input.batches.flatMap((b) =>
    b.placements
      .filter((p) => p.harvestDate !== null && p.harvestKg !== null)
      .map((p) => ({ varietyId: varietyOf.get(b.id)!, harvestDate: p.harvestDate!, kg: p.harvestKg! })),
  );
  const series = kgByWeek({ weeks: lastWeeks(today), varieties: input.varieties, targets: input.targets, harvests });

  return (
    <Card title="เก็บได้จริง เทียบเป้า" Icon={BarChart3}>
      {harvests.length === 0 ? (
        <Empty text="ยังไม่มีการเก็บเกี่ยว พอบันทึกเก็บเกี่ยวครั้งแรก กราฟจะขึ้นที่นี่" href="/" label="ไปหน้าวันนี้" />
      ) : (
        <KgReport series={series} />
      )}
    </Card>
  );
}

/** Grams per plant per Table, last 90 days. */
export async function TableYieldCard({ farm }: { farm: Farm }) {
  const today = todayInBangkok();
  const [tables, placements] = await Promise.all([
    db.table.findMany({ where: { farmId: farm.id }, select: { id: true, name: true } }),
    db.placement.findMany({
      where: { batch: { variety: { farmId: farm.id } }, harvestDate: { gte: toDbDate(addDays(today, -TABLE_DAYS)) } },
      select: { tableId: true, tableName: true, plantCount: true, harvestDate: true, harvestKg: true },
    }),
  ]);
  const rows = gramsByTable({
    today,
    tables,
    placements: placements.map((p) => ({
      ...p,
      harvestDate: p.harvestDate ? fromDbDate(p.harvestDate) : null,
      harvestKg: p.harvestKg === null ? null : Number(p.harvestKg),
    })),
  });
  const measured = rows.filter((r) => r.grams !== null);
  const top = Math.max(...measured.map((r) => r.grams!), 1);
  const plants = measured.reduce((n, r) => n + r.plants, 0);
  const average = plants > 0 ? Math.round((measured.reduce((n, r) => n + r.kg, 0) * 1000) / plants) : null;

  return (
    <Card title="น้ำหนักต่อต้น แยกโต๊ะ" Icon={Rows3}>
      {measured.length === 0 ? (
        <Empty text={`${TABLE_DAYS} วันที่ผ่านมายังไม่มีการเก็บเกี่ยว`} href="/tables" label="ดูโต๊ะ" />
      ) : (
        <>
          <p className="text-sm text-soft">
            {TABLE_DAYS} วันล่าสุด · เฉลี่ยทั้งฟาร์ม {average} ก. ต่อต้น
          </p>
          <ul className="flex flex-col gap-2.5">
            {rows.map((r) => {
              const low = r.grams !== null && average !== null && r.grams < average * 0.85;
              return (
                <li key={r.key} className="grid grid-cols-[minmax(4rem,7rem)_1fr_4rem] items-center gap-3 text-sm">
                  <span className="truncate">
                    {r.name}
                    {r.removed && <span className="block text-xs text-soft">เลิกใช้แล้ว</span>}
                  </span>
                  {r.grams === null ? (
                    <span className="text-xs text-soft">ยังไม่มีเก็บ</span>
                  ) : (
                    <span aria-hidden="true" className="relative h-2.5 rounded-full bg-base-300/70">
                      <span
                        className={`absolute inset-y-0 left-0 rounded-full ${low ? "bg-warning" : "bg-primary"}`}
                        style={{ width: `${(r.grams / top) * 100}%` }}
                      />
                      {average !== null && (
                        <span className="absolute -top-1 bottom-[-4px] w-px bg-base-content/60" style={{ left: `${(average / top) * 100}%` }} />
                      )}
                    </span>
                  )}
                  <span className={`text-right tabular-nums ${low ? "font-medium text-warning-content" : ""}`}>
                    {r.grams === null ? "–" : `${r.grams} ก.`}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-soft">เส้นตั้งคือค่าเฉลี่ยทั้งฟาร์ม สีเหลืองคือน้อยกว่าเฉลี่ยเกิน 15%</p>
        </>
      )}
    </Card>
  );
}

/** Each Routine's Reading over the last 30 days, one chart per Reading. */
export async function ReadingsCard({ farm }: { farm: Farm }) {
  const today = todayInBangkok();
  const routines = await db.routine.findMany({
    where: { farmId: farm.id, readingLabel: { not: null } },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      readingLabel: true,
      readingUnit: true,
      completions: {
        where: { date: { gte: toDbDate(addDays(today, -READING_DAYS)) }, reading: { not: null } },
        select: { date: true, reading: true },
      },
    },
  });
  const charts = routines
    .map((r) => ({
      ...r,
      series: readingSeries(
        r.completions.map((c) => ({ date: fromDbDate(c.date), reading: c.reading === null ? null : Number(c.reading) })),
        today,
      ),
    }))
    .filter((r) => r.series.points.length > 0);

  return (
    <Card title={`ค่าที่จด ${READING_DAYS} วัน`} Icon={Droplets}>
      {charts.length === 0 ? (
        <Empty
          text={routines.length === 0 ? "ยังไม่มีงานประจำที่ให้จดค่า เช่น วัด EC/pH" : `${READING_DAYS} วันที่ผ่านมายังไม่มีค่าที่จด`}
          href="/settings/routines"
          label="ไปที่งานประจำ"
        />
      ) : (
        <div className="flex flex-col gap-5">
          {charts.map((r) => {
            const unit = r.readingUnit ? ` ${r.readingUnit}` : "";
            const label = `${r.readingLabel} (${r.name})`;
            return (
              <div key={r.id} className="flex flex-col gap-1">
                <p className="text-sm">
                  {r.readingLabel} <span className="text-soft">· {r.name}</span>
                </p>
                <p className="text-xs text-soft">
                  ล่าสุด {r.series.latest!.value.toLocaleString("th-TH", { maximumFractionDigits: 3 })}
                  {unit} · {formatThaiDate(r.series.latest!.date)} · {r.series.points.length} ครั้ง
                </p>
                <ReadingChart series={r.series} today={today} days={READING_DAYS} label={label} />
                <details className="text-sm">
                  <summary className="cursor-pointer text-primary">ดูเป็นตัวเลข</summary>
                  <ul className="mt-1 flex flex-col gap-0.5">
                    {[...r.series.points].reverse().map((p) => (
                      <li key={p.date} className="flex justify-between tabular-nums">
                        <span className="text-soft">{formatThaiDate(p.date)}</span>
                        <span>
                          {p.value.toLocaleString("th-TH", { maximumFractionDigits: 3 })}
                          {unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
