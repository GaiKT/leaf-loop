"use server";

import { redirect } from "next/navigation";
import { guarded } from "@/lib/action-guard";
import { getCurrentGrower } from "@/lib/dal";
import type { FormState } from "@/lib/form-state";
import { dailySummary } from "@/lib/summary-db";

/** "สรุปใหม่" on Today: asks the model again for today's summary. */
export const refreshSummary = guarded("summary.refresh", async function refreshSummary(): Promise<FormState> {
  const grower = await getCurrentGrower();
  if (!grower) redirect("/login");
  const result = await dailySummary({ id: grower.farmId, harvestWeekday: grower.farm.harvestWeekday }, { refresh: true });
  if (result.status === "off") return { message: "ยังไม่ได้ตั้งค่า AI" };
  if (result.status === "failed") return { message: "AI ไม่ว่างตอนนี้ ลองใหม่อีกสักครู่" };
  if (result.stale) return { message: "AI ไม่ว่างตอนนี้ ยังใช้สรุปเดิมไปก่อน" };
  return { success: true };
});
