import { NetCup } from "@/components/buddy/art";

export default function ReportsPage() {
  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-medium">รายงาน</h1>
      <div className="card bg-base-100">
        <div className="card-body items-center gap-3 py-10 text-center">
          <div aria-hidden="true" className="flex gap-2">
            <NetCup filled={false} />
            <NetCup filled={false} />
            <NetCup filled={false} />
          </div>
          <p className="font-medium">รายงานกำลังมา</p>
          <p className="max-w-xs text-sm text-soft">
            เร็ว ๆ นี้จะเห็นผลผลิตเทียบเป้า น้ำหนักต่อต้นของแต่ละโต๊ะ และค่าที่วัดได้ ระหว่างนี้ดูภาพรวมได้ที่หน้าแผน
          </p>
        </div>
      </div>
    </section>
  );
}
