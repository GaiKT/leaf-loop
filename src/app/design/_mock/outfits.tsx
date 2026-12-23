"use client";

import { useState } from "react";
import { ItemArt, PlantBuddy, SCENES, type BuddyLook, type SceneKey, type Stage } from "./buddy-art";

const STAGES: Stage[] = [1, 2, 3, 4, 5];

const PIECES: { label: string; look: BuddyLook; id: string }[] = [
  { label: "หมวกสาน", look: { hat: "straw-hat" }, id: "straw-hat" },
  { label: "หมวกแก๊ป", look: { hat: "cap" }, id: "cap" },
  { label: "ผ้าโพกหัว", look: { hat: "bandana" }, id: "bandana" },
  { label: "ผ้าพันคอ", look: { neck: "scarf" }, id: "scarf" },
  { label: "โบว์", look: { neck: "bowtie" }, id: "bowtie" },
  { label: "พวงมาลัย", look: { neck: "garland" }, id: "garland" },
  { label: "บัวรดน้ำ", look: { tool: "watering-can" }, id: "watering-can" },
  { label: "ตาชั่ง", look: { tool: "scale" }, id: "scale" },
  { label: "กรรไกร", look: { tool: "shears" }, id: "shears" },
];

const OUTFITS: { stage: Stage; scene: SceneKey; look: BuddyLook }[] = [
  { stage: 1, scene: "garden", look: { hat: "straw-hat", neck: "bowtie" } },
  { stage: 2, scene: "greenhouse", look: { hat: "cap", neck: "scarf", tool: "watering-can" } },
  { stage: 3, scene: "sunset", look: { hat: "bandana", neck: "garland", tool: "shears" } },
  { stage: 4, scene: "garden", look: { hat: "straw-hat", neck: "scarf", tool: "scale" } },
  { stage: 5, scene: "greenhouse", look: { hat: "cap", neck: "bowtie", tool: "watering-can" } },
];

/** Every stage of the Plant Buddy wearing every piece, to check the art before it goes into the Shop. */
export function OutfitsPreview() {
  const [look, setLook] = useState<BuddyLook>({ hat: "straw-hat", neck: "scarf", tool: "watering-can" });
  const [stage, setStage] = useState<Stage>(4);
  const toggle = (piece: BuddyLook) => {
    const [slot, id] = Object.entries(piece)[0] as [keyof BuddyLook, string];
    setLook((l) => ({ ...l, [slot]: l[slot] === id ? null : id }));
  };

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">ครบชุด ทั้ง 5 ขั้น</h2>
        <div className="flex flex-wrap gap-4">
          {OUTFITS.map((o) => (
            <div key={o.stage} className="grid w-48 place-items-center rounded-box pt-3" style={{ background: SCENES[o.scene] }}>
              <PlantBuddy stage={o.stage} look={o.look} className="size-44" animate />
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">ลองใส่เอง (มี animation ตอนใส่)</h2>
        <div className="flex flex-wrap items-start gap-6">
          <div className="grid w-64 place-items-center rounded-box pt-4" style={{ background: SCENES.garden }}>
            <PlantBuddy stage={stage} look={look} className="size-60" animate />
          </div>
          <div className="flex max-w-md flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              {STAGES.map((s) => (
                <button key={s} type="button" onClick={() => setStage(s)} className={`btn btn-sm rounded-full ${s === stage ? "btn-primary" : "btn-ghost"}`}>
                  ขั้น {s}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {PIECES.map((p) => {
                const [slot, id] = Object.entries(p.look)[0] as [keyof BuddyLook, string];
                const on = look[slot] === id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(p.look)}
                    className={`flex w-20 flex-col items-center gap-1 rounded-box border p-2 text-xs ${on ? "border-primary bg-primary/5" : "border-base-300 bg-base-100"}`}
                  >
                    <ItemArt id={p.id} className="size-12" />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">ทุกชิ้น × ทุกขั้น</h2>
        <div className="overflow-x-auto">
          <table className="border-separate border-spacing-1">
            <thead>
              <tr>
                <th />
                <th className="text-xs font-normal text-soft">ไม่ใส่</th>
                {PIECES.map((p) => (
                  <th key={p.id} className="text-xs font-normal text-soft">
                    {p.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STAGES.map((s) => (
                <tr key={s}>
                  <th className="pr-2 text-xs font-normal text-soft">ขั้น {s}</th>
                  <td className="rounded-box bg-base-100">
                    <PlantBuddy stage={s} className="size-24" />
                  </td>
                  {PIECES.map((p) => (
                    <td key={p.id} className="rounded-box bg-base-100">
                      <PlantBuddy stage={s} look={p.look} className="size-24" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">ขนาดจริงในแอป</h2>
        <div className="flex flex-wrap items-end gap-6 text-xs text-soft">
          <span className="flex flex-col items-center gap-1">
            <PlantBuddy stage={4} look={{ hat: "straw-hat", neck: "scarf", tool: "watering-can" }} className="size-28" />
            ตัวลอยมุมจอ
          </span>
          <span className="flex flex-col items-center gap-1">
            <span className="grid size-10 place-items-center rounded-full bg-secondary/70">
              <PlantBuddy stage={4} look={{ hat: "straw-hat", neck: "scarf", tool: "watering-can" }} className="size-9" />
            </span>
            sidebar
          </span>
          <span className="flex flex-col items-center gap-1">
            <PlantBuddy stage={2} look={{ hat: "cap", neck: "bowtie" }} className="size-28" />
            ตัวลอย ขั้น 2
          </span>
        </div>
      </section>
    </div>
  );
}
