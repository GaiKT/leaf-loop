"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

/**
 * Confirms what was just saved. The query string that carried it is cleared at once, so a reload or a
 * later visit to Today does not confirm it a second time.
 */
export function DoneBanner({ message, link }: { message: string; link?: { href: string; label: string } }) {
  useEffect(() => {
    const url = new URL(window.location.href);
    for (const key of ["done", "n", "b"]) url.searchParams.delete(key);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  return (
    <div role="status" className="alert alert-success alert-soft">
      <CircleCheck aria-hidden="true" className="size-5 shrink-0" strokeWidth={2} />
      <span className="flex-1">{message}</span>
      {link && (
        <Link href={link.href} className="btn btn-ghost btn-sm h-11 text-primary">
          {link.label}
        </Link>
      )}
    </div>
  );
}
