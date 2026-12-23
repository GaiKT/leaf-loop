"use server";

import { redirect } from "next/navigation";
import { guarded } from "@/lib/action-guard";
import { AI_FAILURE_MESSAGE, aiCheck } from "@/lib/ai";
import { getCurrentGrower } from "@/lib/dal";
import type { FormState } from "@/lib/form-state";

/** Sends a tiny prompt to the model and says, in Thai, whether it answered. */
export const checkAiConnection = guarded("ai.checkAiConnection", async function checkAiConnection(): Promise<FormState> {
  const grower = await getCurrentGrower();
  if (!grower) redirect("/login");

  const result = await aiCheck();
  if (!result.ok) return { message: AI_FAILURE_MESSAGE[result.reason] };
  const took =
    result.latencyMs < 1000
      ? "ไม่ถึง 1 วินาที"
      : `${(result.latencyMs / 1000).toLocaleString("th-TH", { maximumFractionDigits: 1 })} วินาที`;
  return { success: true, message: `ต่อได้ โมเดลตอบใน${took}` };
});
