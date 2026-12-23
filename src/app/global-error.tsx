"use client";

import { ErrorScreen } from "@/components/error-screen";
import { mitr } from "./fonts";
import "./globals.css";

/** The root layout itself failed. This replaces the whole document, so it brings its own html, font and styles. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="th" data-theme="farm" className={mitr.variable}>
      <body className="min-h-dvh antialiased">
        <title>Leaf Loop</title>
        <ErrorScreen error={error} retry={retry} standalone />
      </body>
    </html>
  );
}
