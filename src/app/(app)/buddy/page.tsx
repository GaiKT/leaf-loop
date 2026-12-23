import { ChevronRight, Settings } from "lucide-react";
import Link from "next/link";
import { PlantBuddy } from "@/components/buddy/art";
import { getCurrentGrower } from "@/lib/dal";

export default async function BuddyPage() {
  const grower = await getCurrentGrower();
  if (!grower) return null;

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-medium">ตัวละครของฟาร์ม</h1>
        <p className="text-soft">{grower.farm.name}</p>
      </div>

      <div className="card bg-base-100">
        <div className="card-body items-center gap-2 text-center">
          <PlantBuddy stage={2} className="size-36" animate />
          <p className="font-medium">ต้นกล้าของฟาร์ม</p>
          <p className="max-w-xs text-sm text-soft">ทำงานประจำวันให้ครบ ต้นนี้จะโตไปพร้อมกับฟาร์ม</p>
        </div>
      </div>

      <Link href="/settings" className="card flex-row items-center gap-3 bg-base-100 p-4 transition-colors hover:bg-base-200">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
          <Settings aria-hidden="true" className="size-5" strokeWidth={1.8} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-medium">ตั้งค่า</span>
          <span className="block text-sm text-soft">โต๊ะ พันธุ์ผัก เป้า คนในฟาร์ม</span>
        </span>
        <ChevronRight aria-hidden="true" className="size-5 text-faint" />
      </Link>
    </section>
  );
}
