"use client";

import { useEffect, useRef } from "react";

/**
 * A horizontal scroller that opens on its `[data-current]` column, so a wide grid starts at this week rather
 * than at the oldest one. Keeps one column of context to the left.
 */
export function ScrollToCurrent({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    const current = box?.querySelector<HTMLElement>("[data-current]");
    if (!box || !current) return;
    const sticky = box.querySelector<HTMLElement>("th")?.offsetWidth ?? 0;
    const previous = current.previousElementSibling as HTMLElement | null;
    const start = previous && previous !== box.querySelector("th") ? previous.offsetLeft : current.offsetLeft;
    box.scrollLeft = Math.max(0, start - sticky);
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
