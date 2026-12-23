"use server";

import { redirect } from "next/navigation";
import { guarded } from "@/lib/action-guard";
import { applyRates, type RateField } from "@/lib/actual-rates";
import { loadRatesView } from "@/lib/actual-rates-db";
import { getCurrentGrower } from "@/lib/dal";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";

const FIELDS: RateField[] = ["survivalPercent", "gramsPerPlant", "nurseryDays", "growOutDays"];

/**
 * Applies the chosen Actual Rates to a Variety. The rates are computed again here, never taken from the
 * browser, and only rates with enough data are applied. Sown Batches keep their copied values.
 */
export const applyActualRates = guarded("rates.apply", async function applyActualRates(
  varietyId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const grower = await getCurrentGrower();
  if (!grower) redirect("/login");
  const chosen = formData.getAll("field").filter((f): f is RateField => FIELDS.includes(f as RateField));
  if (chosen.length === 0) return { message: "เลือกค่าที่จะใช้ก่อน" };

  const view = await loadRatesView({ id: grower.farmId, harvestWeekday: grower.farm.harvestWeekday }, varietyId);
  if (!view) return { message: "ไม่พบพันธุ์นี้" };
  const usable = Object.values(view.rates)
    .filter((r) => r.enough && chosen.includes(r.field))
    .map((r) => r.field);
  if (usable.length === 0) return { message: "ข้อมูลยังน้อย ยังใช้ค่าจริงไม่ได้" };

  const next = applyRates(view.variety, view.rates, usable);
  const { count } = await db.variety.updateMany({
    where: { id: varietyId, farmId: grower.farmId },
    data: {
      survivalPercent: next.survivalPercent,
      gramsPerPlant: next.gramsPerPlant,
      nurseryDays: next.nurseryDays,
      growOutDays: next.growOutDays,
    },
  });
  if (count === 0) return { message: "ไม่พบพันธุ์นี้" };
  return { success: true, message: "ใช้ค่าจริงแล้ว รุ่นที่เพาะไปแล้วยังใช้ค่าเดิม" };
});
