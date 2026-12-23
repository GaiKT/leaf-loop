"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { guarded } from "@/lib/action-guard";
import { getCurrentGrower } from "@/lib/dal";
import { doneUrl } from "@/lib/done";
import type { FormState } from "@/lib/form-state";
import { recordHarvest } from "@/lib/records";

export const completeHarvest = guarded("harvest.completeHarvest", async function completeHarvest(
  placementId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const grower = await getCurrentGrower();
  if (!grower) redirect("/login");
  const result = await recordHarvest(grower, placementId, {
    harvestKg: String(formData.get("harvestKg") ?? ""),
    harvestDate: String(formData.get("harvestDate") ?? ""),
  });
  if (!result.ok) return result.state;
  revalidatePath("/", "layout");
  redirect(doneUrl({ kind: "harvest", kg: result.kg, batchId: result.batchId }));
});
