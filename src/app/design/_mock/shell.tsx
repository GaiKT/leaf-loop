import { CalendarRange, ChartColumn, Coins, Plus, Rows3, Settings, Sun } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Meter } from "@/components/meter";
import { BUDDY } from "./data";
import { CheerBuddy } from "./motion";

export type NavKey = "today" | "tables" | "plan" | "reports" | "buddy";

const NAV = [
  { key: "today", label: "วันนี้", Icon: Sun },
  { key: "tables", label: "โต๊ะ", Icon: Rows3 },
  { key: "plan", label: "แผน", Icon: CalendarRange },
  { key: "reports", label: "รายงาน", Icon: ChartColumn },
] as const;

const CANVAS =
  "radial-gradient(40rem 22rem at 0% -6%, oklch(92% 0.055 135 / 0.6), transparent 65%), radial-gradient(32rem 24rem at 100% 100%, oklch(94% 0.055 85 / 0.55), transparent 65%), var(--color-base-200)";

/**
 * A device-width frame. It is a size container, so the mock shell switches to the wide layout by the
 * frame's width (container queries), the way the real app will by the viewport.
 */
export function Frame({
  size,
  label,
  height,
  children,
}: {
  size: "phone" | "wide";
  label: string;
  height?: number;
  children: React.ReactNode;
}) {
  return (
    <figure className="flex shrink-0 flex-col gap-2">
      <figcaption className="px-2 text-sm text-soft">{label}</figcaption>
      <div
        data-frame
        className={`@container relative overflow-clip rounded-[2rem] shadow-[0_0_0_1px_oklch(88%_0.025_125),0_30px_60px_-30px_oklch(40%_0.06_145/0.45)] ${
          size === "phone" ? "w-[390px] max-w-[calc(100vw-2rem)]" : "w-[1280px]"
        }`}
        style={{ background: CANVAS, height }}
      >
        {children}
      </div>
    </figure>
  );
}

function BuddyAvatar() {
  return (
    <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-secondary/70">
      <CheerBuddy stage={3} className="size-9" />
      <span className="absolute -bottom-1 -right-1 rounded-full bg-primary px-1.5 text-[0.625rem] font-medium leading-4 text-primary-content">
        {BUDDY.level}
      </span>
    </span>
  );
}

function PhoneHeader() {
  return (
    <header className="sticky top-0 z-10 px-3 pt-3 @5xl:hidden">
      <div className="flex items-center gap-3 rounded-full border border-base-300/70 bg-base-100/95 p-2 shadow-[0_10px_26px_-16px_oklch(40%_0.06_145/0.35)]">
        <BrandMark className="size-10" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-xs text-soft">Leaf Loop</p>
          <p className="truncate font-medium">สวนผักบ้านนา</p>
        </div>
        <span aria-label={`ตัวละครของฟาร์ม เลเวล ${BUDDY.level}`}>
          <BuddyAvatar />
        </span>
      </div>
    </header>
  );
}

function BottomBar({ active }: { active: NavKey }) {
  const left = NAV.slice(0, 2);
  const right = NAV.slice(2);
  const item = (n: (typeof NAV)[number]) => {
    const on = n.key === active;
    return (
      <span
        key={n.key}
        aria-current={on ? "page" : undefined}
        className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-xs transition-colors duration-200 ${
          on ? "bg-primary/12 font-medium text-primary" : "text-soft hover:bg-base-200 hover:text-base-content"
        }`}
      >
        <n.Icon aria-hidden="true" className="size-6" strokeWidth={on ? 2.2 : 1.8} />
        {n.label}
      </span>
    );
  };
  return (
    <nav aria-label="เมนูหลัก" className="sticky bottom-0 z-20 px-4 pb-3 @5xl:hidden">
      <div className="mx-auto flex max-w-md items-center gap-1 rounded-full border border-base-300/70 bg-base-100/90 p-1.5 shadow-[0_14px_32px_-14px_oklch(40%_0.06_145/0.4)] backdrop-blur-md">
        {left.map(item)}
        <span className="flex flex-1 justify-center">
          <span
            aria-label="บันทึกด่วน"
            className="grid size-14 -translate-y-3 cursor-pointer place-items-center rounded-full bg-primary text-primary-content shadow-[0_12px_22px_-10px_oklch(47%_0.095_148/0.8)] ring-4 ring-base-200 transition-[translate,rotate,scale,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-4 hover:shadow-[0_16px_26px_-10px_oklch(47%_0.095_148/0.85)] active:scale-95"
          >
            <Plus aria-hidden="true" className="size-7" strokeWidth={2.2} />
          </span>
        </span>
        {right.map(item)}
      </div>
    </nav>
  );
}

function Sidebar({ active }: { active: NavKey }) {
  return (
    <aside className="hidden border-r border-base-300/70 bg-base-100/60 @5xl:block">
    <div className="sticky top-0 flex h-dvh max-h-[56rem] flex-col gap-6 px-4 py-6">
      <div className="flex items-center gap-3 px-2">
        <BrandMark className="size-10" />
        <div className="min-w-0 leading-tight">
          <p className="text-xs text-soft">Leaf Loop</p>
          <p className="truncate font-medium">สวนผักบ้านนา</p>
        </div>
      </div>
      <span className="btn btn-primary w-full">
        <Plus aria-hidden="true" className="size-5" /> บันทึกด่วน
      </span>
      <nav aria-label="เมนูหลัก" className="flex flex-col gap-1">
        {[...NAV, { key: "settings", label: "ตั้งค่า", Icon: Settings } as const].map((n) => {
          const on = n.key === active;
          return (
            <span
              key={n.key}
              aria-current={on ? "page" : undefined}
              className={`group flex min-h-11 items-center gap-3 rounded-full px-4 transition-colors duration-200 ${
                on ? "bg-primary/12 font-medium text-primary" : "cursor-pointer text-soft hover:bg-base-200 hover:text-base-content"
              }`}
            >
              <n.Icon
                aria-hidden="true"
                className="size-5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-6 group-hover:scale-110"
                strokeWidth={on ? 2.2 : 1.8}
              />
              {n.label}
            </span>
          );
        })}
      </nav>
      <div
        className={`mt-auto flex flex-col gap-2 rounded-box p-4 ${active === "buddy" ? "bg-primary/12" : "bg-base-100"} card`}
      >
        <div className="flex items-center gap-3">
          <CheerBuddy stage={3} className="size-12" />
          <div className="leading-tight">
            <p className="font-medium">Lv {BUDDY.level} · {BUDDY.stageName}</p>
            <p className="inline-flex items-center gap-1 text-sm text-soft">
              <Coins aria-hidden="true" className="size-4" strokeWidth={1.8} /> {BUDDY.coins} เหรียญ
            </p>
          </div>
        </div>
        <Meter value={BUDDY.xp} max={BUDDY.xpNext} label="XP ถึงเลเวลถัดไป" />
      </div>
    </div>
    </aside>
  );
}

/** The new app shell: phone header and five-item bar, or a sidebar from 1024px. */
export function Shell({ active, children }: { active: NavKey; children: React.ReactNode }) {
  return (
    <div className="min-h-full @5xl:grid @5xl:grid-cols-[16rem_1fr]">
      <Sidebar active={active} />
      <div className="flex min-h-full flex-col">
        <PhoneHeader />
        <main className="flex-1 px-4 pb-6 pt-5 @5xl:px-10 @5xl:py-8">{children}</main>
        <BottomBar active={active} />
      </div>
    </div>
  );
}
