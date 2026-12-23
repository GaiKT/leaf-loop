"use client";

import { Coins, Lock, X } from "lucide-react";
import { useState, useTransition } from "react";
import { buyItem, equipItem, unequipSlot } from "@/app/actions/shop";
import { ItemArt, type Stage } from "@/components/buddy/art";
import { BuddyStage, sceneOf } from "@/components/buddy/stage";
import type { FormState } from "@/lib/form-state";
import { ITEMS, SLOT_NAME, buddyLook, itemById, nextAffordable, type Equipped, type Item, type Slot } from "@/lib/shop";
import { safeCall } from "@/lib/use-form-action";

const SLOTS: Slot[] = ["hat", "neck", "tool", "background"];

/**
 * The Shop: the Plant Buddy on the left (on top on a phone) and every Item by slot. Tapping an Item tries it
 * on the buddy before anything is spent. Owned Items can be put on or taken off; the rest show their price,
 * or the Level that unlocks them. Any Grower may buy, for the whole farm.
 */
export function Shop({
  stage,
  level,
  coins,
  owned,
  equipped,
}: {
  stage: Stage;
  level: number;
  coins: number;
  owned: string[];
  equipped: Equipped;
}) {
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();
  const [slot, setSlot] = useState<Slot | "all">("all");
  const [trying, setTrying] = useState<string | null>(null);
  const ownedSet = new Set(owned);
  const next = nextAffordable({ level, coins, owned: ownedSet });
  const lockedLeft = ITEMS.filter((i) => !ownedSet.has(i.id) && i.unlockLevel > level);
  const run = (action: () => Promise<FormState>) =>
    start(async () => {
      const result = await safeCall(action);
      setState(result);
      if (result?.success) setTrying(null);
    });

  const tried = trying ? itemById(trying) : null;
  const wearing: Equipped = tried ? { ...equipped, [tried.slot]: tried.id } : equipped;
  const shown = ITEMS.filter((i) => slot === "all" || i.slot === slot);

  function action(item: Item, compact = false) {
    const size = compact ? "btn-sm h-10" : "h-11 w-full";
    if (ownedSet.has(item.id)) {
      const worn = equipped[item.slot] === item.id;
      return (
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => (worn ? unequipSlot(item.slot) : equipItem(item.id)))}
          aria-label={`${worn ? "ถอด" : "ใส่"}${item.name}`}
          className={`btn ${size} ${worn ? "btn-outline" : "btn-soft btn-primary"}`}
        >
          {worn ? "ถอด" : "ใส่"}
        </button>
      );
    }
    if (item.unlockLevel > level) {
      return (
        <span className={`inline-flex items-center justify-center gap-1 rounded-full bg-base-200 px-3 text-sm text-soft ${compact ? "h-10" : "h-11 w-full"}`}>
          <Lock aria-hidden="true" className="size-4" /> Lv {item.unlockLevel}
        </span>
      );
    }
    const short = coins < item.price;
    if (short && compact) {
      return <span className="text-sm text-soft">ขาดอีก {(item.price - coins).toLocaleString("th-TH")} เหรียญ</span>;
    }
    return (
      <button
        type="button"
        disabled={pending || short}
        onClick={() => run(() => buyItem(item.id))}
        aria-label={`ซื้อ${item.name} ${item.price} เหรียญ`}
        className={`btn btn-primary ${size} gap-1`}
      >
        <Coins aria-hidden="true" className="size-4" strokeWidth={1.8} />
        {item.price}
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-8">
      <div className="sticky top-[4.75rem] z-[5] lg:top-8">
        <BuddyStage
          stage={stage}
          look={buddyLook(wearing)}
          scene={sceneOf(wearing.background)}
          className="h-44 lg:h-80"
          buddyClassName="size-40 lg:size-72"
        />
        {/* Under the stage, not over it: on a phone the buddy fills the short stage. */}
        {state?.message && !tried && (
          <p
            key={state.message}
            role={state.success ? "status" : "alert"}
            className={`mt-2 animate-settle rounded-full px-4 py-2 text-center text-sm font-medium shadow-sm ${
              state.success ? "bg-base-100 text-primary" : "bg-error text-error-content"
            }`}
          >
            {state.message}
          </p>
        )}
        {tried && (
          <div key={tried.id} className="mt-2 flex animate-settle items-center gap-2 rounded-full bg-base-100 py-1.5 pl-4 pr-1.5 shadow-sm">
            <p className="min-w-0 flex-1 truncate text-sm">
              ลองใส่ <strong className="font-medium">{tried.name}</strong>
            </p>
            {equipped[tried.slot] !== tried.id && action(tried, true)}
            <button type="button" onClick={() => setTrying(null)} aria-label="เลิกลอง" className="btn btn-ghost btn-circle btn-sm size-10">
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        )}
      </div>

      <section aria-label="ของในร้าน" className="flex flex-col gap-4">
        <p className="inline-flex items-center gap-1.5 self-start rounded-full bg-warning/25 px-3 py-1 font-medium text-warning-content">
          <Coins aria-hidden="true" className="size-4" strokeWidth={2} />
          <span className="tabular-nums">{coins.toLocaleString("th-TH")}</span> เหรียญของฟาร์ม
        </p>
        {owned.length === 0 && (
          <p className="text-sm text-soft">
            ฟาร์มยังไม่มีของสักชิ้น
            {next && next.missing > 0
              ? ` อีก ${next.missing.toLocaleString("th-TH")} เหรียญจะซื้อ${next.item.name}ได้ ทำเควสวันนี้ให้ครบเพื่อเก็บเหรียญ`
              : next
                ? ` ลองซื้อ${next.item.name}ดู`
                : ""}
          </p>
        )}
        {owned.length > 0 && next && next.missing > 0 && (
          <p className="text-sm text-soft">อีก {next.missing.toLocaleString("th-TH")} เหรียญจะซื้อ{next.item.name}ได้</p>
        )}
        {!next && lockedLeft.length > 0 && <p className="text-sm text-soft">ของที่เหลือยังล็อกอยู่ เลเวลขึ้นแล้วจะปลดล็อกเพิ่ม</p>}

        <div role="group" aria-label="เลือกประเภท" className="flex flex-wrap gap-2">
          {(["all", ...SLOTS] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={slot === s}
              onClick={() => setSlot(s)}
              className={`btn btn-sm h-11 rounded-full px-4 ${slot === s ? "btn-primary" : "btn-ghost"}`}
            >
              {s === "all" ? "ทั้งหมด" : SLOT_NAME[s]}
            </button>
          ))}
        </div>
        <p className="text-sm text-soft">แตะรูปของเพื่อลองใส่ก่อนซื้อ</p>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {shown.map((item) => {
            const worn = equipped[item.slot] === item.id;
            const locked = !ownedSet.has(item.id) && item.unlockLevel > level;
            const on = trying === item.id;
            return (
              <li
                key={item.id}
                className={`flex flex-col items-center gap-2 rounded-box border bg-base-100 p-3 text-center transition-colors ${
                  on ? "border-primary ring-2 ring-primary/30" : worn ? "border-primary bg-primary/5" : "border-base-300"
                }`}
              >
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`ลองใส่${item.name}`}
                  onClick={() => setTrying(on ? null : item.id)}
                  className="group flex w-full flex-col items-center gap-2 rounded-box"
                >
                  <span
                    className={`grid size-20 place-items-center rounded-full transition-colors ${locked ? "bg-base-200" : "bg-secondary/30 group-hover:bg-secondary/50"}`}
                  >
                    <ItemArt
                      id={item.id}
                      className={`size-14 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:-rotate-6 ${locked ? "opacity-45 grayscale" : ""}`}
                    />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-sm font-medium">{item.name}</span>
                    <span className="block text-xs text-soft">
                      {SLOT_NAME[item.slot]}
                      {worn ? " · ใส่อยู่" : ownedSet.has(item.id) ? " · มีแล้ว" : ""}
                    </span>
                  </span>
                </button>
                {action(item)}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
