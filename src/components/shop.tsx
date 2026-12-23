"use client";

import { Coins, Lock } from "lucide-react";
import { useState, useTransition } from "react";
import { buyItem, equipItem, unequipSlot } from "@/app/actions/shop";
import { Farmer, ItemArt, SCENES, type SceneKey } from "@/components/buddy/art";
import type { FormState } from "@/lib/form-state";
import { ITEMS, SLOT_NAME, farmerLook, nextAffordable, type Equipped, type Item, type Slot } from "@/lib/shop";
import { safeCall } from "@/lib/use-form-action";

const SLOTS: Slot[] = ["hat", "shirt", "tool", "background"];

/** The Farmer in the equipped Items, in front of the equipped background. */
export function FarmerStage({ equipped }: { equipped: Equipped }) {
  const scene = (equipped.background ?? "garden") as SceneKey;
  return (
    <div
      className="grid place-items-center rounded-box pt-4"
      style={{ background: SCENES[scene in SCENES ? scene : "garden"] }}
    >
      <Farmer look={farmerLook(equipped)} className="h-52" animate />
    </div>
  );
}

/**
 * The Shop: every Item by slot. Owned Items can be put on or taken off; the rest show their price, or the
 * Level that unlocks them. Any Grower may buy, for the whole farm.
 */
export function Shop({
  level,
  coins,
  owned,
  equipped,
}: {
  level: number;
  coins: number;
  owned: string[];
  equipped: Equipped;
}) {
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();
  const [slot, setSlot] = useState<Slot | "all">("all");
  const ownedSet = new Set(owned);
  const next = nextAffordable({ level, coins, owned: ownedSet });
  const lockedLeft = ITEMS.filter((i) => !ownedSet.has(i.id) && i.unlockLevel > level);
  const run = (action: () => Promise<FormState>) => start(async () => setState(await safeCall(action)));

  const shown = ITEMS.filter((i) => slot === "all" || i.slot === slot);

  function button(item: Item) {
    const isOwned = ownedSet.has(item.id);
    if (isOwned) {
      const worn = equipped[item.slot] === item.id;
      return (
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => (worn ? unequipSlot(item.slot) : equipItem(item.id)))}
          className={`btn h-11 w-full ${worn ? "btn-outline" : "btn-soft btn-primary"}`}
        >
          {worn ? "ถอด" : "ใส่"}
        </button>
      );
    }
    if (item.unlockLevel > level) {
      return (
        <span className="inline-flex h-11 w-full items-center justify-center gap-1 rounded-full bg-base-200 text-sm text-soft">
          <Lock aria-hidden="true" className="size-4" /> Lv {item.unlockLevel}
        </span>
      );
    }
    const short = coins < item.price;
    return (
      <button
        type="button"
        disabled={pending || short}
        onClick={() => run(() => buyItem(item.id))}
        aria-label={`ซื้อ${item.name} ${item.price} เหรียญ`}
        className="btn btn-primary h-11 w-full gap-1"
      >
        <Coins aria-hidden="true" className="size-4" strokeWidth={1.8} />
        {item.price}
      </button>
    );
  }

  return (
    <section aria-labelledby="shop-title" className="card bg-base-100">
      <div className="card-body gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="shop-title" className="font-medium">
            ร้านค้า
          </h2>
          <p className="inline-flex items-center gap-1 text-sm font-medium">
            <Coins aria-hidden="true" className="size-4 text-warning-content" strokeWidth={1.8} />
            <span className="tabular-nums">{coins.toLocaleString("th-TH")}</span> เหรียญ
          </p>
        </div>

        {state?.message && (
          <div role={state.success ? "status" : "alert"} className={`alert alert-soft ${state.success ? "alert-success" : "alert-error"}`}>
            <span>{state.message}</span>
          </div>
        )}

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
          <p className="text-sm text-soft">
            อีก {next.missing.toLocaleString("th-TH")} เหรียญจะซื้อ{next.item.name}ได้
          </p>
        )}
        {!next && lockedLeft.length > 0 && (
          <p className="text-sm text-soft">ของที่เหลือยังล็อกอยู่ เลเวลขึ้นแล้วจะปลดล็อกเพิ่ม</p>
        )}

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

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {shown.map((item) => {
            const worn = equipped[item.slot] === item.id;
            const locked = !ownedSet.has(item.id) && item.unlockLevel > level;
            return (
              <li
                key={item.id}
                className={`flex flex-col items-center gap-2 rounded-box border p-3 text-center transition-colors ${
                  worn ? "border-primary bg-primary/5" : "border-base-300"
                }`}
              >
                <span className={locked ? "opacity-40 grayscale" : ""}>
                  <ItemArt id={item.id} className="size-16" />
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-medium">{item.name}</span>
                  <span className="block text-xs text-soft">
                    {SLOT_NAME[item.slot]}
                    {worn ? " · ใส่อยู่" : ownedSet.has(item.id) ? " · มีแล้ว" : ""}
                  </span>
                </span>
                {button(item)}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
