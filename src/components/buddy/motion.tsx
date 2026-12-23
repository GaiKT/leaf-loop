"use client";

import { useEffect, useRef, useState } from "react";
import { PlantBuddy, type BuddyLook, type Stage } from "./art";

const CHEER = "mk:cheer";

/**
 * Tells the Farm Buddy that work got done. In the /design gallery each mock frame is its own "app", so the
 * event goes to the nearest frame; in the app there is no frame and it goes to the document.
 */
export function cheer(from: Element | null, big: boolean) {
  const target: EventTarget = from?.closest("[data-frame]") ?? document;
  target.dispatchEvent(new CustomEvent(CHEER, { detail: { big } }));
}

/** The Plant Buddy, in what the farm dressed it in, that idles and hops when a quest in its frame is done. */
export function CheerBuddy({ stage, look, className }: { stage: Stage; look?: BuddyLook; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [hop, setHop] = useState<{ n: number; big: boolean }>({ n: 0, big: false });

  useEffect(() => {
    const frame: EventTarget | null | undefined = ref.current?.closest("[data-frame]") ?? document;
    if (!frame) return;
    const onCheer = (e: Event) => {
      const big = Boolean((e as CustomEvent<{ big: boolean }>).detail?.big);
      setHop((h) => ({ n: h.n + 1, big }));
    };
    frame.addEventListener(CHEER, onCheer);
    return () => frame.removeEventListener(CHEER, onCheer);
  }, []);

  return (
    <span ref={ref} className="inline-flex">
      <span key={hop.n} className={hop.n ? (hop.big ? "mk-hop-big" : "mk-hop") : "inline-flex"}>
        <PlantBuddy stage={stage} look={look} className={className} animate />
      </span>
    </span>
  );
}

const BURST = [
  { dx: "-46px", dy: "-38px", r: "-140deg", c: "oklch(62% 0.13 140)" },
  { dx: "-18px", dy: "-58px", r: "90deg", c: "oklch(76% 0.12 128)" },
  { dx: "16px", dy: "-60px", r: "-80deg", c: "oklch(50% 0.12 145)" },
  { dx: "48px", dy: "-34px", r: "160deg", c: "oklch(62% 0.13 140)" },
  { dx: "-56px", dy: "6px", r: "200deg", c: "oklch(76% 0.12 128)" },
  { dx: "58px", dy: "4px", r: "-200deg", c: "oklch(83% 0.12 85)" },
  { dx: "-30px", dy: "30px", r: "120deg", c: "oklch(50% 0.12 145)" },
  { dx: "32px", dy: "28px", r: "-120deg", c: "oklch(76% 0.12 128)" },
];

/** A handful of leaves thrown out from the centre of the parent. Remount (change `key`) to play again. */
export function LeafBurst() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {BURST.map((b, i) => (
        <span
          key={i}
          className="mk-burst-leaf"
          style={{ ["--dx" as string]: b.dx, ["--dy" as string]: b.dy, ["--r" as string]: b.r, background: b.c, animationDelay: `${i * 18}ms` }}
        />
      ))}
    </span>
  );
}

/** A check mark that draws its stroke when it appears. */
export function DrawnCheck({ className = "size-5", draw = true }: { className?: string; draw?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} ${draw ? "mk-draw" : ""}`} aria-hidden="true">
      <path d="M20 6 9 17l-5-5" pathLength={1} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
