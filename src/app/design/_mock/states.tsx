import { CircleAlert, RotateCw, Rows3, Sprout, Target, WifiOff } from "lucide-react";
import { NetCup, PlantBuddy } from "./buddy-art";
import { PageTitle } from "./today";

function Example({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="px-1 text-sm text-soft">{name}</p>
      {children}
    </div>
  );
}

export function StatesMock() {
  return (
    <>
      <PageTitle title="สถานะ ว่าง · โหลด · ผิดพลาด" sub="ตัวอย่างที่ทุกหน้าต้องมี" />
      <div className="grid gap-6 @5xl:grid-cols-3">
        <Example name="ว่าง: วันนี้ไม่มีงาน">
          <section className="card bg-base-100">
            <div className="card-body items-center gap-2 p-6 text-center">
              <PlantBuddy stage={3} className="size-24" animate />
              <h2 className="text-lg font-medium">วันนี้ว่าง</h2>
              <p className="text-sm text-soft">ไม่มีงานถึงกำหนด ไฟยังไม่ดับ</p>
              <p className="text-sm">
                ถัดไป <strong>พฤ. 24 ธ.ค.</strong> เพาะ เรดโอ๊ค 118 ต้น
              </p>
            </div>
          </section>
        </Example>

        <Example name="ว่าง: ฟาร์มใหม่ ยังตั้งค่าไม่ครบ">
          <section className="card bg-base-100">
            <div className="card-body gap-3 p-5">
              <h2 className="font-medium">เริ่มวางแผนอีก 2 ขั้น</h2>
              <ol className="flex flex-col gap-2 text-sm">
                <li className="flex items-center gap-3 text-soft">
                  <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-content">
                    <Sprout aria-hidden="true" className="size-4" />
                  </span>
                  <span className="line-through decoration-base-300">เพิ่มผัก</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-primary">
                    <Rows3 aria-hidden="true" className="size-4" />
                  </span>
                  <span className="flex-1">เพิ่มโต๊ะ และจำนวนหลุม</span>
                  <span className="btn btn-primary btn-sm">เพิ่มโต๊ะ</span>
                </li>
                <li className="flex items-center gap-3 text-soft">
                  <span className="grid size-8 place-items-center rounded-full bg-base-200">
                    <Target aria-hidden="true" className="size-4" />
                  </span>
                  ตั้งเป้าผลผลิตต่อสัปดาห์
                </li>
              </ol>
            </div>
          </section>
        </Example>

        <Example name="กำลังโหลด">
          <div className="flex flex-col gap-3" aria-busy="true" aria-label="กำลังโหลด">
            <div className="skeleton h-36 rounded-box" />
            <div className="skeleton h-20 rounded-box" />
            <div className="skeleton h-20 rounded-box" />
          </div>
        </Example>

        <Example name="การ์ดเดียวพัง ส่วนอื่นยังใช้ได้">
          <section className="card bg-base-100">
            <div className="card-body gap-3 p-5">
              <p className="inline-flex items-center gap-2 font-medium">
                <CircleAlert aria-hidden="true" className="size-5 text-error" strokeWidth={1.8} /> โหลดส่วนนี้ไม่ได้
              </p>
              <p className="text-sm text-soft">ส่วนอื่นในหน้ายังใช้ได้ปกติ</p>
              <span className="btn btn-outline btn-sm group w-fit">
                <RotateCw aria-hidden="true" className="size-4 transition-transform duration-500 group-hover:rotate-180" /> ลองใหม่
              </span>
            </div>
          </section>
        </Example>

        <Example name="AI ไม่ว่าง">
          <section className="card bg-base-100">
            <div className="card-body gap-2 p-5">
              <h2 className="font-medium text-soft">สรุปเช้านี้</h2>
              <p className="text-sm">AI ไม่ว่างตอนนี้ ตัวเลขในหน้านี้ยังถูกต้องและใช้ได้ปกติ</p>
              <span className="btn btn-ghost btn-sm w-fit">
                <RotateCw aria-hidden="true" className="size-4" /> ลองอีกครั้ง
              </span>
            </div>
          </section>
        </Example>

        <Example name="เน็ตหลุดตอนกดบันทึก">
          <div role="alert" className="alert alert-error alert-soft rounded-box">
            <WifiOff aria-hidden="true" className="size-5" />
            <div>
              <p className="font-medium">เน็ตหลุด ลองอีกครั้ง</p>
              <p className="text-sm">ข้อมูลที่กรอกยังอยู่ ยังไม่ได้บันทึก</p>
            </div>
          </div>
        </Example>

        <Example name="ฟอร์มบันทึกไม่ผ่าน ค่าที่กรอกยังอยู่">
          <section className="card bg-base-100">
            <div className="card-body gap-3 p-5">
              <label className="flex flex-col gap-1 text-sm font-medium" htmlFor="st-kg">
                น้ำหนักที่เก็บได้
              </label>
              <span className="input input-error w-full">
                <input id="st-kg" defaultValue="84" inputMode="decimal" aria-describedby="st-kg-err" aria-invalid="true" />
                <span className="text-soft">กก.</span>
              </span>
              <p id="st-kg-err" className="text-sm text-error">
                84 กก. จาก 84 ต้น มากเกินไป หมายถึง 8.4 กก. หรือเปล่า
              </p>
            </div>
          </section>
        </Example>

        <Example name="รายงาน: ยังไม่มีข้อมูล">
          <section className="card bg-base-100">
            <div className="card-body items-center gap-2 p-6 text-center">
              <span aria-hidden="true" className="flex items-end gap-1 border-b-4 border-base-300/80 px-2">
                {[0, 1, 2, 3].map((i) => (
                  <NetCup key={i} filled={false} className="h-10 w-8" />
                ))}
              </span>
              <h2 className="mt-2 font-medium">ยังไม่มีผลเก็บเกี่ยว</h2>
              <p className="text-sm text-soft">กราฟจะขึ้นหลังบันทึกเก็บเกี่ยวครั้งแรก</p>
              <span className="link text-sm">ไปหน้าวันนี้</span>
            </div>
          </section>
        </Example>

        <Example name="ทั้งหน้าพัง (error boundary)">
          <section className="card bg-base-100">
            <div className="card-body items-center gap-3 p-6 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-error/10 text-error">
                <CircleAlert aria-hidden="true" className="size-7" strokeWidth={1.6} />
              </span>
              <h2 className="text-lg font-medium">หน้านี้มีปัญหา</h2>
              <p className="text-sm text-soft">ข้อมูลในฟาร์มไม่ได้หาย ลองโหลดใหม่อีกครั้ง</p>
              <div className="flex w-full gap-2">
                <span className="btn btn-outline flex-1">ไปหน้าวันนี้</span>
                <span className="btn btn-primary flex-1">ลองใหม่</span>
              </div>
            </div>
          </section>
        </Example>
      </div>
    </>
  );
}
