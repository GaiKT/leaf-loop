"use client";

import { ErrorScreen } from "@/components/error-screen";

/** A page outside the app frame failed, or the app frame itself (e.g. the database is down at sign-in). */
export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} standalone />;
}
