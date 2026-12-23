"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentGrower } from "@/lib/dal";
import { toDbDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { doneUrl } from "@/lib/done";
import { loadFarmPlan } from "@/lib/farm-plan";
import type { FormState } from "@/lib/form-state";
import { resolvedAward, sowKey } from "@/lib/points";
import { award, settleDailyQuest } from "@/lib/quest-db";
import { plannedWeek, recordSow } from "@/lib/records";
import { guarded, guardedVoid } from "@/lib/action-guard";

async function requireGrower() {
  const grower = await getCurrentGrower();
  if (!grower) redirect("/login");
  return grower;
}

export const completeSow = guarded("sow.completeSow", async function completeSow(
  varietyId: string,
  harvestWeek: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const grower = await requireGrower();
  const result = await recordSow(grower, varietyId, harvestWeek, {
    sownCount: String(formData.get("sownCount") ?? ""),
    sowDate: String(formData.get("sowDate") ?? ""),
  });
  if (!result.ok) return result.state;
  revalidatePath("/", "layout");
  redirect(doneUrl({ kind: "sow", plants: result.plants, batchId: result.batchId }));
});

/**
 * Skips several weeks of one Variety at once, e.g. every missed sow listed together on Today. Only weeks the
 * schedule still plans are skipped; anything else in the list is ignored.
 */
export const skipSows = guardedVoid("sow.skipSows", async function skipSows(varietyId: string, weeks: string[]) {
  const grower = await requireGrower();

  const variety = await db.variety.findFirst({ where: { id: varietyId, farmId: grower.farmId } });
  let skipped = 0;
  if (variety) {
    const { schedule } = await loadFarmPlan(grower.farm);
    const planned = new Map(
      schedule.plannedBatches.filter((b) => b.varietyId === varietyId).map((b) => [b.harvestWeek, b.sowDate]),
    );
    const toSkip = [...new Set(weeks)].filter((week) => planned.has(week));
    await db.$transaction(async (tx) => {
      for (const week of toSkip) {
        await tx.skippedWeek.upsert({
          where: { varietyId_week: { varietyId, week: toDbDate(week) } },
          create: { varietyId, week: toDbDate(week) },
          update: {},
        });
        // Skipping resolves the Sow Task in today's quest, for no points.
        await award(tx, grower.farmId, resolvedAward(sowKey(varietyId, week), planned.get(week)!));
      }
    });
    skipped = toSkip.length;
    if (skipped > 0) await settleDailyQuest(grower.farm);
  }
  revalidatePath("/", "layout");
  redirect(skipped > 0 ? doneUrl({ kind: "skip", weeks: skipped }) : "/");
});

/** Skipping a Sow Task is skipping its week; it can be undone from the Variety's target settings. */
export const skipSow = guardedVoid("sow.skipSow", async function skipSow(varietyId: string, harvestWeek: string) {
  const grower = await requireGrower();
  const target = await plannedWeek(grower, varietyId, harvestWeek);
  if (target) {
    const week = toDbDate(target.harvestWeek);
    await db.$transaction(async (tx) => {
      await tx.skippedWeek.upsert({
        where: { varietyId_week: { varietyId, week } },
        create: { varietyId, week },
        update: {},
      });
      await award(tx, grower.farmId, resolvedAward(sowKey(varietyId, target.harvestWeek), target.dueDate));
    });
    await settleDailyQuest(grower.farm);
  }
  revalidatePath("/", "layout");
  redirect(target ? doneUrl({ kind: "skip", weeks: 1 }) : "/");
});
