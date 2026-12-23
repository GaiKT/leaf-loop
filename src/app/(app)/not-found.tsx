import Link from "next/link";
import { SearchX } from "lucide-react";

/** An unknown Batch, Placement, Table or Variety: said inside the app frame, with the way back to Today. */
export default function AppNotFound() {
  return (
    <section className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-base-300/60 text-soft">
        <SearchX aria-hidden="true" className="size-7" strokeWidth={1.6} />
      </span>
      <h1 className="text-xl font-medium">หารายการนี้ไม่เจอ</h1>
      <p className="max-w-xs text-soft">อาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง</p>
      <Link href="/" className="btn btn-primary mt-2">
        กลับหน้าวันนี้
      </Link>
    </section>
  );
}
