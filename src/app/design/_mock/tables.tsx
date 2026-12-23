"use client";

import { Scissors } from "lucide-react";
import { useState } from "react";
import { TABLES, VARIETY_TONE, type Placement } from "./data";

/**
 * One table: its slot grid and the plantings on it. Pointing at a planting (or at one of its slots) lights
 * up the slots it holds, so the grower can see where on the table that batch sits.
 */
function TableCard({ name, slots, placements }: { name: string; slots: number; placements: Placement[] }) {
  const [focus, setFocus] = useState<number | null>(null);
  const used = placements.reduce((s, p) => s + p.slots, 0);
  const cells: number[] = [];
  placements.forEach((p, i) => {
    for (let n = 0; n < p.slots; n++) cells.push(i);
  });
  while (cells.length < slots) cells.push(-1);

  return (
    <li className="card bg-base-100" onMouseLeave={() => setFocus(null)}>
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-medium">{name}</h2>
          <p className="text-sm text-soft tabular-nums">
            ใช้ {used}/{slots} หลุม · ว่าง <strong className="text-base-content">{slots - used}</strong>
          </p>
        </div>
        <div className="grid grid-cols-20 gap-0.75" aria-hidden="true">
          {cells.map((owner, i) => {
            const p = owner >= 0 ? placements[owner] : null;
            const lit = focus === null || focus === owner;
            return (
              <span
                key={i}
                onMouseEnter={() => setFocus(owner >= 0 ? owner : null)}
                className={`aspect-square rounded-full transition-[opacity,scale] duration-200 ${
                  p ? "" : "ring-1 ring-inset ring-base-300"
                } ${lit ? "opacity-100" : "opacity-25"} ${focus !== null && focus === owner ? "scale-110" : ""}`}
                style={p ? { background: VARIETY_TONE[p.variety].fill, transitionDelay: lit && focus !== null ? `${(i % 20) * 6}ms` : "0ms" } : undefined}
              />
            );
          })}
        </div>
        <p className="sr-only">
          {name} ใช้ {used} จาก {slots} หลุม
        </p>
        <ul className="-mx-2 flex flex-col text-sm">
          {placements.map((p, i) => (
            <li
              key={`${p.variety}-${p.batch}`}
              onMouseEnter={() => setFocus(i)}
              onClick={() => setFocus(i)}
              className={`flex items-center gap-2 rounded-full px-2 py-1.5 transition-colors duration-200 ${focus === i ? "bg-base-200" : ""}`}
            >
              <span className="size-3 shrink-0 rounded-full" style={{ background: VARIETY_TONE[p.variety].fill }} />
              <span className="flex-1">
                {VARIETY_TONE[p.variety].name} <span className="text-soft">รุ่น {p.batch} · {p.slots} หลุม</span>
              </span>
              <span className="inline-flex items-center gap-1 text-soft">
                <Scissors aria-hidden="true" className="size-4" strokeWidth={1.8} /> {p.harvest} · อีก {p.daysLeft} วัน
              </span>
            </li>
          ))}
          <li className="flex items-center gap-2 px-2 py-1.5 text-soft" onMouseEnter={() => setFocus(-1)}>
            <span className="size-3 shrink-0 rounded-full ring-1 ring-inset ring-base-300" />
            ว่าง {slots - used} หลุม
          </li>
        </ul>
      </div>
    </li>
  );
}

export function TablesMock() {
  return (
    <>
      <div className="mb-5">
        <h1 className="text-2xl font-medium">โต๊ะ</h1>
        <p className="text-sm text-soft">4 โต๊ะ · 688 หลุม · ว่าง 46 หลุม · แตะรุ่นเพื่อดูว่าอยู่หลุมไหน</p>
      </div>
      <ul className="grid gap-4 @5xl:grid-cols-2">
        {TABLES.map((t) => (
          <TableCard key={t.name} {...t} />
        ))}
      </ul>
    </>
  );
}
