"use client";

import { Plus, Sprout } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import { CheerBuddy, cheer } from "@/components/buddy/motion";
import type { BuddyLook, Stage } from "@/components/buddy/art";
import { FloatingBuddy } from "./floating-buddy";
import { NAV, SETTINGS, sectionOf, type NavItem } from "./nav";
import { QuickSheet } from "./quick-sheet";

const EASE = "ease-[cubic-bezier(0.16,1,0.3,1)]";

type Farm = { name: string; buddyName: string | null };

/** The farm's Level, Plant Buddy stage and outfit for the header; null when it could not be loaded. */
export type BuddyBadge = { level: number; stage: Stage; look: BuddyLook; levelUp: boolean };

function BuddyAvatar({ buddy }: { buddy: BuddyBadge | null }) {
  return (
    <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-secondary/70">
      {buddy ? (
        <>
          <CheerBuddy stage={buddy.stage} look={buddy.look} className="size-9" />
          <span className="absolute -bottom-1 -right-1 rounded-full bg-primary px-1.5 text-[0.625rem] font-medium leading-4 text-primary-content">
            {buddy.level}
          </span>
        </>
      ) : (
        <Sprout aria-hidden="true" className="size-5 text-secondary-content" strokeWidth={1.8} />
      )}
    </span>
  );
}

/** A short note when the latest save took the farm up a Level. The Farm Buddy hops with it. */
function LevelUpToast({ buddy, name }: { buddy: BuddyBadge | null; name: string | null }) {
  const [open, setOpen] = useState(Boolean(buddy?.levelUp));
  useEffect(() => {
    if (!buddy?.levelUp) return;
    cheer(null, true);
    const timer = setTimeout(() => setOpen(false), 5000);
    return () => clearTimeout(timer);
  }, [buddy?.levelUp, buddy?.level]);
  if (!open || !buddy) return null;
  return (
    <div className="toast toast-top toast-center z-30 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div role="status" className="alert alert-success animate-pop shadow-lg">
        <span>
          เลเวลอัป! {name ?? "ฟาร์ม"}ถึง <strong>Lv {buddy.level}</strong>
        </span>
      </div>
    </div>
  );
}

function PhoneHeader({ farm, buddy, active }: { farm: Farm; buddy: BuddyBadge | null; active: string }) {
  return (
    <header className="sticky top-0 z-10 px-3 pt-3 lg:hidden">
      <div className="flex items-center gap-3 rounded-full border border-base-300/70 bg-base-100/95 p-2 shadow-[0_10px_26px_-16px_oklch(40%_0.06_145/0.35)]">
        <BrandMark className="size-10" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-xs text-soft">Leaf Loop</p>
          <p className="truncate font-medium">{farm.name}</p>
        </div>
        <Link
          href="/buddy"
          aria-label={`${farm.buddyName ?? "ตัวละครของฟาร์ม"}${buddy ? ` เลเวล ${buddy.level}` : ""} และตั้งค่า`}
          aria-current={active === "/buddy" ? "page" : undefined}
          className={`rounded-full transition-transform duration-300 ${EASE} hover:-translate-y-0.5 active:scale-95`}
        >
          <BuddyAvatar buddy={buddy} />
        </Link>
      </div>
    </header>
  );
}

function BottomBar({ active, onPlus }: { active: string; onPlus: () => void }) {
  const item = (n: NavItem) => {
    const on = n.href === active;
    return (
      <Link
        key={n.href}
        href={n.href}
        aria-current={on ? "page" : undefined}
        className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-xs transition-colors duration-200 ${
          on ? "bg-primary/12 font-medium text-primary" : "text-soft hover:bg-base-200 hover:text-base-content"
        }`}
      >
        <n.Icon aria-hidden="true" className={`size-6 ${on ? "animate-pop" : ""}`} strokeWidth={on ? 2.2 : 1.8} />
        {n.label}
      </Link>
    );
  };
  return (
    <nav
      aria-label="เมนูหลัก"
      className="fixed inset-x-0 bottom-0 z-20 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-center gap-1 rounded-full border border-base-300/70 bg-base-100/90 p-1.5 shadow-[0_14px_32px_-14px_oklch(40%_0.06_145/0.4)] backdrop-blur-md">
        {NAV.slice(0, 2).map(item)}
        <span className="flex flex-1 justify-center">
          <button
            type="button"
            onClick={onPlus}
            aria-label="บันทึกงาน"
            aria-haspopup="dialog"
            className={`grid size-14 -translate-y-3 place-items-center rounded-full bg-primary text-primary-content shadow-[0_12px_22px_-10px_oklch(47%_0.095_148/0.8)] ring-4 ring-base-200 transition-[translate,scale,box-shadow] duration-300 ${EASE} hover:-translate-y-4 active:scale-95`}
          >
            <Plus aria-hidden="true" className="size-7" strokeWidth={2.2} />
          </button>
        </span>
        {NAV.slice(2).map(item)}
      </div>
    </nav>
  );
}

function Sidebar({
  farm,
  buddy,
  active,
  onPlus,
}: {
  farm: Farm;
  buddy: BuddyBadge | null;
  active: string;
  onPlus: () => void;
}) {
  return (
    <aside className="hidden border-r border-base-300/70 bg-base-100/60 lg:block">
      <div className="sticky top-0 flex h-dvh flex-col gap-6 px-4 py-6">
        <div className="flex items-center gap-3 px-2">
          <BrandMark className="size-10" />
          <div className="min-w-0 leading-tight">
            <p className="text-xs text-soft">Leaf Loop</p>
            <p className="truncate font-medium">{farm.name}</p>
          </div>
        </div>
        <button type="button" onClick={onPlus} aria-haspopup="dialog" className="btn btn-primary h-12 w-full">
          <Plus aria-hidden="true" className="size-5" /> บันทึกงาน
        </button>
        <nav aria-label="เมนูหลัก" className="flex flex-col gap-1">
          {[...NAV, SETTINGS].map((n) => {
            const on = n.href === active;
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={on ? "page" : undefined}
                className={`group flex min-h-11 items-center gap-3 rounded-full px-4 transition-colors duration-200 ${
                  on ? "bg-primary/12 font-medium text-primary" : "text-soft hover:bg-base-200 hover:text-base-content"
                }`}
              >
                <n.Icon
                  aria-hidden="true"
                  className={`size-5 transition-transform duration-300 ${EASE} group-hover:-rotate-6 group-hover:scale-110`}
                  strokeWidth={on ? 2.2 : 1.8}
                />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/buddy"
          aria-current={active === "/buddy" ? "page" : undefined}
          className={`card mt-auto flex-row items-center gap-3 p-4 transition-colors ${
            active === "/buddy" ? "bg-primary/12" : "bg-base-100 hover:bg-base-200"
          }`}
        >
          {buddy ? (
            <CheerBuddy stage={buddy.stage} look={buddy.look} className="size-14" />
          ) : (
            <Sprout aria-hidden="true" className="size-8 text-primary" strokeWidth={1.8} />
          )}
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-medium">
              {buddy ? `Lv ${buddy.level} · ` : ""}
              {farm.buddyName ?? "ตัวละครของฟาร์ม"}
            </span>
            <span className="block text-sm text-soft">ดูเลเวล แต่งตัว ร้านค้า</span>
          </span>
        </Link>
      </div>
    </aside>
  );
}

/** The signed-in app's frame: phone header and five-item bar, or a sidebar from 1024px. */
export function AppChrome({
  farm,
  buddy,
  children,
}: {
  farm: Farm;
  buddy: BuddyBadge | null;
  children: React.ReactNode;
}) {
  const active = sectionOf(usePathname());
  const [sheet, setSheet] = useState(false);
  const openSheet = () => setSheet(true);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <Sidebar farm={farm} buddy={buddy} active={active} onPlus={openSheet} />
      <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col lg:max-w-6xl">
        <PhoneHeader farm={farm} buddy={buddy} active={active} />
        <main className="flex-1 px-4 pb-32 pt-5 lg:px-10 lg:pb-10 lg:pt-8">{children}</main>
      </div>
      <BottomBar active={active} onPlus={openSheet} />
      {buddy && active !== "/buddy" && <FloatingBuddy buddy={buddy} name={farm.buddyName} />}
      <QuickSheet open={sheet} onClose={() => setSheet(false)} />
      <LevelUpToast key={buddy?.levelUp ? buddy.level : 0} buddy={buddy} name={farm.buddyName} />
    </div>
  );
}
