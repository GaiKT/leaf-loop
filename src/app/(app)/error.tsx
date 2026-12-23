"use client";

import { ErrorScreen } from "@/components/error-screen";

/** A page inside the app failed. The header and tab bar stay, so the grower can go elsewhere. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} />;
}
