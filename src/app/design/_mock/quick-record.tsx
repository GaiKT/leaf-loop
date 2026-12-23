import { Check, Droplets, Mic, SendHorizontal, Shovel, Sprout, X } from "lucide-react";
import { Shell } from "./shell";
import { TodayMock } from "./today";

const SAID = "เพาะกรีนโอ๊ค 99 ต้น เติมน้ำถังแล้ว วัด pH ได้ 6.2 แล้วก็ย้ายเรดโอ๊คแล้ว";

function Card({ icon: Icon, tone = "primary", children }: { icon: typeof Sprout; tone?: "primary" | "late"; children: React.ReactNode }) {
  return (
    <li className="rounded-box border border-base-300 bg-base-100 p-4">
      <div className="flex gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-full ${tone === "late" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}
        >
          <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-3">{children}</div>
      </div>
    </li>
  );
}

function Sheet() {
  return (
    <div
      role="dialog"
      aria-label="บันทึกด่วน"
      className="absolute inset-x-0 bottom-0 z-30 flex max-h-[88%] flex-col overflow-auto rounded-t-[2rem] bg-base-200 shadow-[0_-20px_40px_-24px_oklch(30%_0.05_150/0.5)] @5xl:inset-y-0 @5xl:left-auto @5xl:right-0 @5xl:max-h-none @5xl:w-[30rem] @5xl:rounded-none @5xl:rounded-l-[2rem]"
    >
      <div className="sticky top-0 z-10 bg-base-200/95 px-5 pb-3 pt-3 backdrop-blur-md">
        <span aria-hidden="true" className="mx-auto mb-3 block h-1.5 w-10 rounded-full bg-base-300 @5xl:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">บันทึกด่วน</h2>
          <span className="btn btn-ghost btn-circle" aria-label="ปิด">
            <X aria-hidden="true" className="size-5" />
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-5 px-5 pb-6">
        <div className="flex flex-col gap-3">
          <label className="sr-only" htmlFor="qr-text">
            พิมพ์หรือพูดว่าทำอะไรไปแล้ว
          </label>
          <textarea id="qr-text" className="textarea min-h-24 w-full rounded-box" defaultValue={SAID} />
          <div className="flex gap-2">
            <span className="btn btn-outline flex-1">
              <Mic aria-hidden="true" className="size-5" /> พูด
            </span>
            <span className="btn btn-primary btn-soft flex-1">
              <SendHorizontal aria-hidden="true" className="size-5" /> อ่านข้อความ
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium text-soft">AI เข้าใจว่า (ยังไม่บันทึก จนกว่าจะกดยืนยัน)</h3>
          <ul className="flex flex-col gap-2">
            <Card icon={Sprout}>
              <div>
                <p className="font-medium">เพาะ กรีนโอ๊ค</p>
                <p className="text-sm text-soft">รุ่นเก็บ จ. 1 ก.พ. · แผนให้เพาะ 99 ต้น</p>
              </div>
              <div className="flex items-end gap-2">
                <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
                  จำนวนที่เพาะ
                  <span className="input w-full">
                    <input defaultValue="99" inputMode="numeric" aria-label="จำนวนที่เพาะ" />
                    <span className="text-soft">ต้น</span>
                  </span>
                </label>
                <span className="btn btn-primary">ยืนยัน</span>
              </div>
            </Card>

            <Card icon={Droplets}>
              <div className="flex flex-col items-start gap-2">
                <div>
                  <p className="font-medium">เติมน้ำถังสารละลาย</p>
                  <p className="text-sm text-soft">งานประจำวันนี้</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/12 px-3 py-1 text-sm font-medium text-success">
                  <Check aria-hidden="true" className="size-4" strokeWidth={2.4} /> บันทึกแล้ว +5
                </span>
              </div>
            </Card>

            <Card icon={Droplets}>
              <div>
                <p className="font-medium">วัด EC/pH ตอนเช้า</p>
                <p className="text-sm text-soft">วันนี้บันทึกไปแล้ว pH 6.1 · จะแก้เป็นค่าใหม่ไหม</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 text-sm font-medium">
                  pH
                  <input className="input w-full" defaultValue="6.2" inputMode="decimal" />
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium">
                  EC (mS/cm)
                  <input className="input w-full" defaultValue="1.4" inputMode="decimal" />
                </label>
              </div>
              <div className="flex gap-2">
                <span className="btn btn-outline flex-1">ไม่แก้</span>
                <span className="btn btn-primary btn-soft flex-1">แก้เป็นค่าใหม่</span>
              </div>
            </Card>

            <Card icon={Shovel} tone="late">
              <div>
                <p className="font-medium">ย้ายปลูก เรดโอ๊ค รุ่น 2 ธ.ค.</p>
                <p className="text-sm text-soft">ย้ายปลูกต้องเลือกโต๊ะเอง เปิดฟอร์มที่กรอกจำนวนไว้ให้แล้ว</p>
              </div>
              <span className="btn btn-outline">เปิดฟอร์มย้ายปลูก (96 ต้น)</span>
            </Card>
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Quick Record open over Today: a bottom sheet on a phone, a side panel on a wide screen. */
export function QuickRecordMock() {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none">
        <Shell active="today">
          <TodayMock />
        </Shell>
      </div>
      <div aria-hidden="true" className="absolute inset-0 z-20 bg-neutral/35 backdrop-blur-[2px]" />
      <Sheet />
    </>
  );
}
