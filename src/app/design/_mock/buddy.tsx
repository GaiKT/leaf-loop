"use client";

import { ChevronRight, Coins, Lock, Settings } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Farmer, ItemArt, PlantBuddy, SCENES, type FarmerLook, type SceneKey, type Stage } from "./buddy-art";
import { BUDDY, HISTORY, SHOP, type ShopItem } from "./data";
import { LeafBurst } from "./motion";

const STAGES = ["เมล็ด", "ต้นกล้า", "ใบอ่อน", "ผักโต", "ออกดอก"] as const;
const FILTERS = ["ทั้งหมด", "หมวก", "เสื้อ", "ของถือ", "ฉาก"] as const;
const FILTER_SLOT = { หมวก: "hat", เสื้อ: "shirt", ของถือ: "tool", ฉาก: "background" } as const;

type Look = FarmerLook & { scene: SceneKey };

/** What each Item changes on the Farmer or the scene. */
const ITEM_LOOK: Record<string, Partial<Look>> = {
  "straw-hat": { hat: "straw" },
  cap: { hat: "cap" },
  apron: { shirt: "apron" },
  raincoat: { shirt: "raincoat" },
  "watering-can": { tool: "can" },
  scale: { tool: "scale" },
  greenhouse: { scene: "greenhouse" },
  sunset: { scene: "sunset" },
};

function lookOf(items: ShopItem[], preview: ShopItem | null): Look {
  const look: Look = { hat: null, shirt: "plain", tool: null, scene: "garden" };
  for (const item of items) if (item.state === "equipped") Object.assign(look, ITEM_LOOK[item.id]);
  if (preview) Object.assign(look, ITEM_LOOK[preview.id]);
  return look;
}

function StateLabel({ item, coins }: { item: ShopItem; coins: number }) {
  const base = "inline-flex w-full items-center justify-center gap-1 rounded-full px-3 py-1 text-sm";
  switch (item.state) {
    case "equipped":
      return <span className={`${base} bg-primary/12 font-medium text-primary`}>ใส่อยู่</span>;
    case "owned":
      return <span className={`${base} ring-1 ring-inset ring-base-300 text-soft`}>มีแล้ว</span>;
    case "buy":
    case "short":
      return coins >= item.price ? (
        <span className={`${base} bg-warning/25 font-medium text-warning-content`}>
          <Coins aria-hidden="true" className="size-4" /> {item.price}
        </span>
      ) : (
        <span className={`${base} bg-base-200 text-soft`}>ขาดอีก {item.price - coins}</span>
      );
    case "locked":
      return (
        <span className={`${base} bg-base-200 text-soft`}>
          <Lock aria-hidden="true" className="size-3.5" /> Lv {item.unlock}
        </span>
      );
  }
}

function Scene({ look, stage, hop, onTap, grew }: { look: Look; stage: Stage; hop: number; onTap: () => void; grew: number }) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="แตะทักทายตัวละคร"
      className="relative flex h-64 w-full cursor-pointer items-end justify-center gap-1 overflow-hidden px-6 transition-[background] duration-500"
      style={{ background: SCENES[look.scene] }}
    >
      {look.scene === "greenhouse" && (
        <svg key="gh" aria-hidden="true" viewBox="0 0 300 160" className="animate-settle absolute inset-x-0 top-4 mx-auto w-[85%] opacity-50">
          <path d="M10 160V70Q150-20 290 70v90" fill="none" stroke="oklch(98% 0.01 120)" strokeWidth="6" />
          <path d="M80 160V40M150 160V15M220 160V40" stroke="oklch(98% 0.01 120)" strokeWidth="3" />
        </svg>
      )}
      {look.scene === "sunset" && (
        <span key="sun" aria-hidden="true" className="animate-settle absolute left-1/2 top-16 size-28 -translate-x-1/2 rounded-full bg-[oklch(80%_0.13_55)]" />
      )}
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-6 bg-[oklch(74%_0.08_135/0.55)]" />
      <span key={`f${hop}`} className={`relative ${hop ? "mk-hop" : ""}`}>
        <Farmer look={look} className="h-52" animate />
      </span>
      <span key={`p${hop}-${grew}`} className={`relative mb-1 ${grew ? "mk-grow-up" : hop ? "mk-hop-big" : ""}`}>
        <PlantBuddy stage={stage} className="size-28" animate />
        {grew > 0 && <LeafBurst />}
      </span>
    </button>
  );
}

/** The Farm Buddy page: the pair in their scene, the level, the point history and the Item shop. */
export function BuddyMock() {
  const [items, setItems] = useState<ShopItem[]>(SHOP);
  const [coins, setCoins] = useState(BUDDY.coins);
  const [history, setHistory] = useState<{ what: string; when: string; amount: number; fresh?: boolean }[]>(HISTORY);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ทั้งหมด");
  const [hop, setHop] = useState(0);
  const [spent, setSpent] = useState<{ n: number; amount: number } | null>(null);
  const [level, setLevel] = useState<"now" | "filling" | "up">("now");
  const [grew, setGrew] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const preview = items.find((i) => i.id === previewId) ?? null;
  const look = lookOf(items, preview);
  const up = level === "up";
  const stage: Stage = up ? 4 : 3;
  const xpPercent = level === "now" ? (BUDDY.xp / BUDDY.xpNext) * 100 : level === "filling" ? 100 : 2;

  function levelUp() {
    if (level !== "now") {
      setLevel("now");
      return;
    }
    setLevel("filling");
    timer.current = setTimeout(() => {
      setLevel("up");
      setGrew((g) => g + 1);
    }, 750);
  }

  function wear(item: ShopItem) {
    const slot = item.slot;
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, state: "equipped" } : i.slot === slot && i.state === "equipped" ? { ...i, state: "owned" } : i)),
    );
    setPreviewId(null);
    setHop((h) => h + 1);
  }

  function buy(item: ShopItem) {
    setCoins((c) => c - item.price);
    setSpent((s) => ({ n: (s?.n ?? 0) + 1, amount: item.price }));
    setHistory((h) => [{ what: `ซื้อ${item.name}`, when: "เมื่อกี้", amount: -item.price, fresh: true }, ...h.map((x) => ({ ...x, fresh: false }))]);
    wear(item);
  }

  const shown = filter === "ทั้งหมด" ? items : items.filter((i) => i.slot === FILTER_SLOT[filter]);

  return (
    <>
      <div className="mb-5">
        <h1 className="text-2xl font-medium">ตัวละครของฟาร์ม</h1>
        <p className="text-sm text-soft">ทุกคนในฟาร์มช่วยกันเลี้ยง · แต้มมาจากงานที่ทำตรงเวลา</p>
      </div>
      <div className="grid gap-6 @5xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] @5xl:items-start">
        <div className="flex flex-col gap-6">
          <section className="card overflow-hidden bg-base-100">
            <Scene look={look} stage={stage} hop={hop} grew={grew} onTap={() => setHop((h) => h + 1)} />

            {preview && (
              <div key={preview.id} className="flex animate-settle flex-wrap items-center gap-3 border-t border-base-300/70 bg-base-200/40 px-5 py-3">
                <p className="min-w-0 flex-1 text-sm">
                  ลองใส่ <strong>{preview.name}</strong>
                </p>
                {preview.state === "owned" && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => wear(preview)}>
                    ใส่เลย
                  </button>
                )}
                {(preview.state === "buy" || preview.state === "short") &&
                  (coins >= preview.price ? (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => buy(preview)}>
                      <Coins aria-hidden="true" className="size-4" /> ซื้อ {preview.price}
                    </button>
                  ) : (
                    <span className="text-sm text-soft">เหรียญขาดอีก {preview.price - coins}</span>
                  ))}
                {preview.state === "locked" && <span className="text-sm text-soft">ปลดล็อกที่ Lv {preview.unlock}</span>}
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPreviewId(null)}>
                  เลิกลอง
                </button>
              </div>
            )}

            <div className="flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-medium">
                    <span key={level === "up" ? "5" : "4"} className={up ? "inline-block animate-pop" : ""}>
                      Lv {up ? BUDDY.level + 1 : BUDDY.level} · {up ? "ผักโต" : BUDDY.stageName}
                    </span>
                  </h2>
                  <p className="text-sm text-soft">
                    {up ? "โตแล้ว อีก 1,960 XP จะออกดอก" : `อีก ${BUDDY.xpNext - BUDDY.xp} XP ต้นจะโตเป็นผักโต`}
                  </p>
                </div>
                <p className="relative inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-warning/25 px-3 py-1 font-medium text-warning-content">
                  <Coins aria-hidden="true" className="size-4" strokeWidth={2} />
                  <span key={coins} className={spent ? "mk-tick tabular-nums" : "tabular-nums"}>
                    {coins}
                  </span>
                  {spent && (
                    <span key={spent.n} aria-hidden="true" className="mk-float absolute -top-1 right-2 text-sm">
                      -{spent.amount}
                    </span>
                  )}
                </p>
              </div>
              <div
                role="progressbar"
                aria-label="XP ถึงเลเวลถัดไป"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(xpPercent)}
                className="h-2.5 overflow-hidden rounded-full bg-base-300/70"
              >
                <div
                  className={`h-full rounded-full bg-primary ${level === "up" ? "" : "transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"}`}
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
              <ol className="mt-1 grid grid-cols-5 gap-1 text-center text-xs text-soft">
                {STAGES.map((s, i) => {
                  const n = i + 1;
                  return (
                    <li
                      key={s}
                      className={`flex flex-col items-center gap-0.5 transition-opacity duration-500 ${n > stage ? "opacity-40" : ""} ${n === stage ? "font-medium text-primary" : ""}`}
                    >
                      <PlantBuddy stage={n as Stage} className="size-11" />
                      {s}
                    </li>
                  );
                })}
              </ol>
              <button
                type="button"
                onClick={levelUp}
                disabled={level === "filling"}
                className="btn btn-ghost btn-sm w-fit self-center text-soft hover:text-base-content"
              >
                {level === "now" ? "ดูตอนเลเวลอัป (ตัวอย่าง)" : "ย้อนกลับ"}
              </button>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="font-medium">แต้มล่าสุด</h2>
            <ul className="card overflow-hidden bg-base-100">
              {history.map((h, i) => (
                <li
                  key={`${h.what}-${h.when}`}
                  className={`flex items-center gap-3 px-4 py-3 ${i ? "border-t border-base-300/60" : ""} ${h.fresh ? "animate-settle bg-warning/10" : ""}`}
                >
                  <div className="min-w-0 flex-1">
                    <p>{h.what}</p>
                    <p className="text-sm text-soft">{h.when}</p>
                  </div>
                  <span className={`font-medium tabular-nums ${h.amount > 0 ? "text-primary" : "text-soft"}`}>
                    {h.amount > 0 ? `+${h.amount}` : h.amount}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <span className="card group cursor-pointer flex-row items-center gap-3 bg-base-100 p-4 transition-colors hover:bg-base-200/60 @5xl:hidden">
            <Settings aria-hidden="true" className="size-5 text-soft transition-transform duration-500 group-hover:rotate-90" strokeWidth={1.8} />
            <span className="flex-1">ตั้งค่าฟาร์ม คนในฟาร์ม งานประจำ</span>
            <ChevronRight aria-hidden="true" className="size-5 text-soft transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium">ร้านของแต่ง</h2>
            <div role="group" aria-label="กรองของ" className="flex flex-wrap gap-1.5 text-sm">
              {FILTERS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={filter === c}
                  onClick={() => setFilter(c)}
                  className={`rounded-full px-3 py-1 transition-colors duration-200 ${
                    filter === c ? "bg-primary/12 font-medium text-primary" : "bg-base-100 text-soft hover:bg-base-300/60 hover:text-base-content"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <p className="text-sm text-soft">แตะของเพื่อลองใส่ก่อนซื้อ</p>
          <ul className="grid grid-cols-2 gap-3 @2xl:grid-cols-3">
            {shown.map((item) => {
              const dim = item.state === "locked";
              const on = previewId === item.id;
              return (
                <li key={item.id} className="animate-settle">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPreviewId(on ? null : item.id)}
                    className={`card group h-full w-full cursor-pointer items-center gap-2 bg-base-100 p-3 text-center outline-2 -outline-offset-2 transition-[translate,outline-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 ${
                      on ? "outline-primary" : "outline-transparent"
                    }`}
                  >
                    <span className={`grid size-20 place-items-center rounded-full transition-colors duration-300 ${dim ? "bg-base-200" : "bg-secondary/30 group-hover:bg-secondary/50"}`}>
                      <ItemArt
                        id={item.id}
                        className={`size-14 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:-rotate-6 ${dim ? "opacity-45 grayscale" : ""}`}
                      />
                    </span>
                    <span className={`text-sm font-medium leading-snug ${dim ? "text-soft" : ""}`}>{item.name}</span>
                    <StateLabel item={item} coins={coins} />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-soft">ภาพของแต่งเป็นภาพร่าง ของจริงวาดตาม spec ในงานที่ 22</p>
        </section>
      </div>
    </>
  );
}
