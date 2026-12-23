"use client";

import { CircleAlert, DatabaseZap, WifiOff } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

type Cause = "offline" | "database" | "unknown";

const COPY: Record<Cause, { title: string; body: string; Icon: typeof CircleAlert }> = {
  unknown: { title: "หน้านี้มีปัญหา", body: "ข้อมูลในฟาร์มไม่ได้หาย ลองใหม่อีกครั้ง", Icon: CircleAlert },
  offline: { title: "เน็ตหลุด", body: "ต่อเน็ตได้แล้วกดลองใหม่ ข้อมูลในฟาร์มไม่ได้หาย", Icon: WifiOff },
  database: {
    title: "ต่อฐานข้อมูลไม่ได้",
    body: "ข้อมูลไม่ได้หาย ลองใหม่อีกสักครู่ ถ้ายังไม่ได้ ให้คนดูแลเครื่องดูว่าฐานข้อมูลยังเปิดอยู่",
    Icon: DatabaseZap,
  },
};

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/**
 * What a grower sees when a page fails: what probably happened in plain words, and a way back. It asks the
 * server whether the database answers, so an outage reads as an outage rather than as a broken page.
 */
export function ErrorScreen({ error, retry, standalone = false }: { error: unknown; retry: () => void; standalone?: boolean }) {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const [databaseDown, setDatabaseDown] = useState(false);

  useEffect(() => {
    if (!online) return;
    const controller = new AbortController();
    fetch("/api/health", { cache: "no-store", signal: controller.signal })
      .then((response) => setDatabaseDown(response.status === 503))
      .catch(() => {});
    return () => controller.abort();
  }, [online]);

  const cause: Cause = !online ? "offline" : databaseDown ? "database" : "unknown";
  const { title, body, Icon } = COPY[cause];
  // The digest matches the server's log line; the message itself is never shown.
  const digest = typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : null;

  return (
    <section
      role="alert"
      className={`flex flex-col items-center gap-3 text-center ${
        standalone ? "auth-page mx-auto min-h-dvh w-full max-w-md justify-center px-4" : "py-10"
      }`}
    >
      <span className={`grid size-14 place-items-center rounded-full ${cause === "unknown" ? "bg-error/10 text-error" : "bg-warning/30 text-warning-content"}`}>
        <Icon aria-hidden="true" className="size-7" strokeWidth={1.6} />
      </span>
      <h1 className="text-xl font-medium">{title}</h1>
      <p className="max-w-xs text-soft">{body}</p>
      <div className="mt-2 flex w-full max-w-xs gap-2">
        {/* A full load, not a client navigation, so a broken client state cannot follow the grower home. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn btn-outline flex-1">
          ไปหน้าวันนี้
        </a>
        <button type="button" onClick={() => retry()} className="btn btn-primary flex-1">
          ลองใหม่
        </button>
      </div>
      {digest && <p className="text-xs text-faint">รหัสอ้างอิง {digest}</p>}
    </section>
  );
}
