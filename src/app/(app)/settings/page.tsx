import { ChevronRight, Droplets, KeyRound, Leaf, LogOut, Rows3, Target, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { checkAiConnection } from "@/app/actions/ai";
import { logout } from "@/app/actions/auth";
import { AiCard } from "@/components/ai-card";
import { DigestCard } from "@/components/digest-card";
import { HarvestDayForm } from "@/components/harvest-day-form";
import { aiConfig } from "@/lib/ai";
import { getCurrentGrower } from "@/lib/dal";
import { formatThaiDate, fromDbDate, timeInBangkok, todayInBangkok } from "@/lib/dates";
import { db } from "@/lib/db";
import { telegramConfig } from "@/lib/telegram";

function Row({ href, title, detail, Icon }: { href: string; title: string; detail: string; Icon: LucideIcon }) {
  return (
    <Link href={href} className="flex min-h-14 items-center gap-3 px-4 py-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
        <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-soft">{detail}</span>
      </span>
      <ChevronRight aria-hidden="true" className="size-5 text-faint" />
    </Link>
  );
}

export default async function SettingsPage() {
  const grower = await getCurrentGrower();
  if (!grower) return null; // the layout has already redirected

  const [tables, varietyCount, routineCount] = await Promise.all([
    db.table.aggregate({
      where: { farmId: grower.farmId },
      _count: true,
      _sum: { slotCount: true },
    }),
    db.variety.count({ where: { farmId: grower.farmId } }),
    db.routine.count({ where: { farmId: grower.farmId, archived: false } }),
  ]);

  // Only the model name reaches the page; the address and key stay on the server.
  const ai = aiConfig();
  const farm = grower.farm;
  const failedAt = farm.digestFailedAt;
  const failure =
    failedAt && farm.digestFailReason
      ? `${formatThaiDate(todayInBangkok(failedAt))} ${timeInBangkok(failedAt)} น. · ${farm.digestFailReason}`
      : null;

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-medium">ตั้งค่า</h1>

      {/* One column on a phone; from 1024px the farm setup and people on the left, notifications and AI on the right. */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-6">
          <div className="card bg-base-100">
            <div className="card-body">
              <HarvestDayForm current={grower.farm.harvestWeekday} />
            </div>
          </div>

          <div className="card divide-y divide-base-300 bg-base-100">
            <Row
              Icon={Rows3}
              href="/settings/tables"
              title="โต๊ะ"
              detail={`${tables._count} โต๊ะ · ${(tables._sum.slotCount ?? 0).toLocaleString("th-TH")} หลุม`}
            />
            <Row Icon={Target} href="/settings/targets" title="เป้าผลผลิต" detail="อยากเก็บกี่ กก. ต่อสัปดาห์" />
            <Row Icon={Leaf} href="/settings/varieties" title="พันธุ์ผัก" detail={`${varietyCount} พันธุ์`} />
            <Row
              Icon={Droplets}
              href="/settings/routines"
              title="งานประจำ"
              detail={routineCount > 0 ? `${routineCount} งาน` : "เช่น วัด EC/pH ล้างถัง"}
            />
          </div>

          <div className="card divide-y divide-base-300 bg-base-100">
            <Row Icon={Users} href="/settings/growers" title="คนในฟาร์ม" detail={`คุณคือ ${grower.username}`} />
            <Row Icon={KeyRound} href="/change-password" title="เปลี่ยนรหัสผ่าน" detail="ตั้งรหัสใหม่" />
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <DigestCard
            configured={telegramConfig() !== null}
            enabled={farm.digestEnabled}
            time={farm.digestTime}
            lastSent={farm.digestLastSent ? formatThaiDate(fromDbDate(farm.digestLastSent)) : null}
            failure={failure}
          />

          <AiCard configured={ai !== null} model={ai?.model ?? null} check={checkAiConnection} />

          <form action={logout}>
            <button type="submit" className="btn btn-ghost h-12 w-full text-soft">
              <LogOut aria-hidden="true" className="size-5" />
              ออกจากระบบ
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
