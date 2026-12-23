"use client";

import { AlarmClock, Scissors } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { slotGrid } from "@/lib/slot-grid";

export type SlotPlacement = {
  id: string;
  batchId: string;
  variety: string;
  color: string;
  plants: number;
  /** "เก็บ ศ. 26 ธ.ค. · อีก 3 วัน", "เก็บวันนี้" or "เก็บช้าไป 2 วัน"; null when not planned. */
  harvest: string | null;
  late: boolean;
};

const fmt = (n: number) => n.toLocaleString("th-TH");

/**
 * A Table drawn as its Slots, coloured by the Placement in each, with the Placements listed below. Pointing at
 * or focusing a Placement (or one of its Slots) lights up where it sits on the Table.
 */
export function TableSlots({
  name,
  slotCount,
  placements,
  list = true,
}: {
  name: string;
  slotCount: number;
  placements: SlotPlacement[];
  /** false where the page lists the Placements in more detail itself. */
  list?: boolean;
}) {
  const [focus, setFocus] = useState<number | null>(null);
  const grid = slotGrid(slotCount, placements);

  return (
    <div className="flex flex-col gap-4" onMouseLeave={() => setFocus(null)}>
      <p className="text-sm text-soft tabular-nums">
        ใช้ {fmt(grid.used)}/{fmt(slotCount)} หลุม · ว่าง{" "}
        <strong className="text-base-content">{fmt(grid.free)}</strong>
        {grid.over > 0 && (
          <strong className="text-error"> · เกิน {fmt(grid.over)}</strong>
        )}
      </p>
      {grid.columns > 0 && (
        <div
          aria-hidden="true"
          className="grid gap-0.75"
          style={{
            gridTemplateColumns: `repeat(${grid.columns}, minmax(0, 1fr))`,
            // Small Tables keep small dots instead of filling the card.
            maxWidth: `${grid.columns * 1.5}rem`,
          }}
        >
          {grid.cells.map((owner, i) => {
            const p = owner >= 0 ? placements[owner] : null;
            const lit = focus === null || focus === owner;
            return (
              <span
                key={i}
                onMouseEnter={() => setFocus(owner >= 0 ? owner : null)}
                className={`aspect-square rounded-full transition-[opacity,scale] duration-200 motion-reduce:transition-none ${
                  p ? "" : "ring-1 ring-base-300 ring-inset"
                } ${lit ? "opacity-100" : "opacity-25"} ${focus !== null && focus === owner ? "scale-110" : ""}`}
                style={p ? { background: p.color } : undefined}
              />
            );
          })}
        </div>
      )}
      <p className="sr-only">
        {name} ใช้ {fmt(grid.used)}/{fmt(slotCount)} หลุม ว่าง {fmt(grid.free)} หลุม
      </p>
      {list && (
        <ul className="-mx-2 flex flex-col text-sm">
          {placements.map((p, i) => (
            <li
              key={p.id}
              onMouseEnter={() => setFocus(i)}
              className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-2xl px-2 py-1.5 transition-colors duration-200 ${focus === i ? "bg-base-200" : ""}`}
            >
              <span
                aria-hidden="true"
                className="size-3 shrink-0 rounded-full"
                style={{ background: p.color }}
              />
              <Link
                href={`/batches/${p.batchId}?from=tables`}
                onFocus={() => setFocus(i)}
                onBlur={() => setFocus(null)}
                className="min-w-0 flex-1 rounded-sm"
              >
                {p.variety}{" "}
                <span className="text-soft">· {fmt(p.plants)} ต้น</span>
              </Link>
              {p.harvest && (
                <span
                  className={`inline-flex items-center gap-1 ${p.late ? "font-medium text-accent" : "text-soft"}`}
                >
                  {p.late ? (
                    <AlarmClock aria-hidden="true" className="size-4" />
                  ) : (
                    <Scissors
                      aria-hidden="true"
                      className="size-4"
                      strokeWidth={1.8}
                    />
                  )}
                  {p.harvest}
                </span>
              )}
            </li>
          ))}
          {slotCount > 0 && (
            <li className="flex items-center gap-2 px-2 py-1.5 text-soft">
              <span
                aria-hidden="true"
                className="size-3 shrink-0 rounded-full ring-1 ring-base-300 ring-inset"
              />
              ว่าง {fmt(grid.free)} หลุม
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
