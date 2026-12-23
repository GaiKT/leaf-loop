"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CheerBuddy } from "@/components/buddy/motion";
import type { BuddyBadge } from "./app-chrome";

const KEY = "leafloop.buddy-dock";
// The art has room around the cup for leaves to grow into, so it can sit right at the edge.
const EDGE = 0;
const MOVE = 6; // px a press has to travel before it counts as a drag

type Trick = "wiggle" | "jump" | "spin" | "peek" | "lean" | "dance" | "doze";
type Bubble = "heart" | "note" | "zzz" | "sparkle";

// What it does while it waits, and what floats up with it. Picked at random, never twice in a row.
const TRICKS: { trick: Trick; bubble?: Bubble }[] = [
  { trick: "wiggle" },
  { trick: "jump", bubble: "sparkle" },
  { trick: "spin", bubble: "sparkle" },
  { trick: "peek" },
  { trick: "lean" },
  { trick: "dance", bubble: "note" },
  { trick: "doze", bubble: "zzz" },
  { trick: "wiggle", bubble: "heart" },
  { trick: "jump", bubble: "heart" },
];
const FIRST_WAIT = 4000;
const WAIT_MIN = 7000;
const WAIT_MAX = 15000;
const TRICK_TIME = 2800; // long enough for the slowest trick and its bubbles

const HEART = "oklch(70% 0.16 15)";
const NOTE = "oklch(47% 0.095 148)";
const SPARK = "oklch(84% 0.13 92)";

/** One floating heart, note, z or sparkle; `i` spreads them out. */
function BubbleArt({ kind, i }: { kind: Bubble; i: number }) {
  const style = {
    "--d": `${i * 260}ms`,
    "--dx": `${(i % 2 ? 1 : -1) * (8 + i * 7)}px`,
    "--r": `${(i % 2 ? 1 : -1) * 18}deg`,
  } as React.CSSProperties;
  if (kind === "zzz") {
    return (
      <span className="mk-bubble text-sm font-semibold text-soft" style={{ ...style, "--dx": `${10 + i * 8}px`, fontSize: `${0.7 + i * 0.2}rem` } as React.CSSProperties}>
        z
      </span>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="mk-bubble size-4" style={style} aria-hidden="true">
      {kind === "heart" && <path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill={HEART} />}
      {kind === "note" && (
        <path d="M9 18a3 3 0 1 1-2-2.8V4l11-2v12.2A3 3 0 1 1 16 11.4V6.4l-7 1.3z" fill={NOTE} />
      )}
      {kind === "sparkle" && <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill={SPARK} />}
    </svg>
  );
}

/** Where the buddy rests: which side, and how far up from the bottom. */
type Dock = { side: "left" | "right"; bottom: number };

function readDock(): Dock | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if ((raw?.side === "left" || raw?.side === "right") && Number.isFinite(raw.bottom)) return raw;
  } catch {
    // A broken value just means the default corner.
  }
  return null;
}

function saveDock(dock: Dock) {
  try {
    localStorage.setItem(KEY, JSON.stringify(dock));
  } catch {
    // Private mode or storage full: the buddy still moves, it just won't remember.
  }
}

function clampTop(top: number, height: number) {
  return Math.min(Math.max(top, EDGE), window.innerHeight - height - EDGE);
}

/** Puts the element at a Dock, kept fully on screen. */
function place(el: HTMLElement, dock: Dock) {
  const { width, height } = el.getBoundingClientRect();
  el.style.left = `${dock.side === "left" ? EDGE : window.innerWidth - width - EDGE}px`;
  el.style.top = `${clampTop(window.innerHeight - height - dock.bottom, height)}px`;
}

/**
 * The Plant Buddy floating over every page so the farm's progress is always in sight. Drag it anywhere; on
 * release it slides to the nearer side and remembers the spot on this device. A tap opens /buddy.
 * Until it has been moved it sits bottom-right, above the phone's bottom bar.
 */
export function FloatingBuddy({ buddy, name }: { buddy: BuddyBadge; name: string | null }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const drag = useRef<{ dx: number; dy: number; x: number; y: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);
  const [play, setPlay] = useState<{ n: number; trick: Trick; bubble?: Bubble } | null>(null);

  // Every so often it does a little something. Not while held, not in a hidden tab, and never for
  // someone who asked for less motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = -1;
    let timer: ReturnType<typeof setTimeout>;
    let clear: ReturnType<typeof setTimeout>;
    const next = (wait: number) => {
      timer = setTimeout(() => {
        if (!document.hidden && ref.current && !("dragging" in ref.current.dataset)) {
          let pick = Math.floor(Math.random() * TRICKS.length);
          if (pick === last) pick = (pick + 1) % TRICKS.length;
          last = pick;
          setPlay((p) => ({ n: (p?.n ?? 0) + 1, ...TRICKS[pick] }));
          clear = setTimeout(() => setPlay(null), TRICK_TIME);
        }
        next(WAIT_MIN + Math.random() * (WAIT_MAX - WAIT_MIN));
      }, wait);
    };
    next(FIRST_WAIT);
    return () => {
      clearTimeout(timer);
      clearTimeout(clear);
    };
  }, []);

  // Hidden until placed, so a moved buddy doesn't flash in the default corner on load.
  // Styles are set on the element directly: no state, so a drag never re-renders the page.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const dock = readDock();
      if (dock) place(el, dock);
      el.dataset.ready = "";
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  function onPointerDown(e: React.PointerEvent<HTMLAnchorElement>) {
    if (e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    drag.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top, x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLAnchorElement>) {
    const d = drag.current;
    const el = ref.current;
    if (!d || !el) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < MOVE) return;
    if (!d.moved) {
      d.moved = true;
      el.dataset.dragging = "";
    }
    const { width, height } = el.getBoundingClientRect();
    const left = Math.min(Math.max(e.clientX - d.dx, 0), window.innerWidth - width);
    el.style.left = `${left}px`;
    el.style.top = `${clampTop(e.clientY - d.dy, height)}px`;
  }

  function onPointerUp() {
    const d = drag.current;
    const el = ref.current;
    drag.current = null;
    if (!d?.moved || !el) return;
    delete el.dataset.dragging;
    // A touch drag may never send a click, so the flag must not outlive this gesture.
    justDragged.current = true;
    setTimeout(() => (justDragged.current = false), 0);
    const rect = el.getBoundingClientRect();
    const dock: Dock = {
      side: rect.left + rect.width / 2 < window.innerWidth / 2 ? "left" : "right",
      bottom: window.innerHeight - rect.bottom,
    };
    place(el, dock);
    saveDock(dock);
  }

  return (
    <Link
      ref={ref}
      href="/buddy"
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={(e) => {
        // The click that ends a drag is not a tap.
        if (justDragged.current) e.preventDefault();
      }}
      aria-label={`${name ?? "ตัวละครของฟาร์ม"} เลเวล ${buddy.level}`}
      title="แตะเพื่อดูตัวละคร ลากเพื่อย้าย"
      className="mk-floater invisible fixed bottom-24 right-2 z-20 grid size-28 touch-none select-none place-items-center rounded-full drop-shadow-[0_8px_10px_oklch(30%_0.05_150/0.28)] transition-[left,top,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 active:scale-95 data-dragging:scale-110 data-dragging:cursor-grabbing data-dragging:transition-[scale] data-ready:visible lg:bottom-4 lg:right-4"
    >
      <span className="mk-dangle">
        <span key={play?.n ?? 0} className={`mk-trick ${play ? `mk-trick-${play.trick}` : ""}`}>
          <CheerBuddy stage={buddy.stage} look={buddy.look} className="size-28" />
        </span>
      </span>
      {play?.bubble &&
        [0, 1, 2].map((i) => <BubbleArt key={`${play.n}-${i}`} kind={play.bubble!} i={i} />)}
      <span className="absolute bottom-[7%] right-[22%] rounded-full bg-primary px-1.5 text-[0.625rem] font-medium leading-4 text-primary-content">
        {buddy.level}
      </span>
    </Link>
  );
}
