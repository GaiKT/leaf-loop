import * as z from "zod";
import { Prisma } from "@/generated/prisma/client";
import type { getCurrentGrower } from "./dal";
import { fromDbDate, todayInBangkok, toDbDate } from "./dates";
import { db } from "./db";
import { loadFarmPlan } from "./farm-plan";
import type { FormState } from "./form-state";
import { lockBatch } from "./placements-db";
import { harvestKey, routineAward, sowKey, taskAward } from "./points";
import { routineDueOn } from "./quest";
import { award, dueDateOf, settleDailyQuest } from "./quest-db";
import { HarvestSchema, ReadingSchema, SowSchema, WeekSchema } from "./schemas";

/**
 * The checks and writes behind recording a Sow, a Harvest or a Routine, shared by the normal forms and by
 * Quick Record so both follow the same rules and pay the same points. Each returns either what was saved or
 * the form state to show (field errors or a Thai message). They never redirect.
 */

export type Grower = NonNullable<Awaited<ReturnType<typeof getCurrentGrower>>>;
type Refused = { ok: false; state: NonNullable<FormState> };

export const NOT_PLANNED = "สัปดาห์นี้ไม่มีรายการเพาะที่ต้องทำ อาจเพาะหรือข้ามไปแล้ว";

class Rejected extends Error {
  constructor(public state: NonNullable<FormState>) {
    super("rejected");
  }
}

/** Only a week the schedule currently plans can be sown or skipped, so the client cannot invent one. */
export async function plannedWeek(grower: Grower, varietyId: string, harvestWeek: string) {
  const week = WeekSchema.safeParse({ week: harvestWeek });
  if (!week.success) return null;
  const variety = await db.variety.findFirst({ where: { id: varietyId, farmId: grower.farmId } });
  if (!variety) return null;
  const { schedule } = await loadFarmPlan(grower.farm);
  const planned = schedule.plannedBatches.find((b) => b.varietyId === varietyId && b.harvestWeek === week.data.week);
  // The planned sow date is when the Sow Task is due.
  return planned ? { variety, harvestWeek: week.data.week, dueDate: planned.sowDate } : null;
}

export async function recordSow(
  grower: Grower,
  varietyId: string,
  harvestWeek: string,
  values: { sownCount: string; sowDate: string },
): Promise<{ ok: true; batchId: string; plants: number } | Refused> {
  const parsed = SowSchema.safeParse(values);
  if (!parsed.success) return { ok: false, state: { errors: z.flattenError(parsed.error).fieldErrors, values } };
  if (parsed.data.sowDate > todayInBangkok()) {
    return { ok: false, state: { errors: { sowDate: ["วันที่เพาะต้องไม่เกินวันนี้"] }, values } };
  }

  const target = await plannedWeek(grower, varietyId, harvestWeek);
  if (!target) return { ok: false, state: { message: NOT_PLANNED, values } };
  const { variety } = target;

  try {
    const batch = await db.$transaction(async (tx) => {
      const created = await tx.batch.create({
        data: {
          varietyId,
          harvestWeek: toDbDate(target.harvestWeek),
          sowDate: toDbDate(parsed.data.sowDate),
          sownCount: parsed.data.sownCount,
          // Copied now so editing the Variety later cannot move a crop that is already growing.
          germinationDays: variety.germinationDays,
          nurseryDays: variety.nurseryDays,
          growOutDays: variety.growOutDays,
          survivalPercent: variety.survivalPercent,
          gramsPerPlant: variety.gramsPerPlant,
        },
        select: { id: true },
      });
      await award(tx, grower.farmId, taskAward(sowKey(varietyId, target.harvestWeek), target.dueDate, todayInBangkok()));
      return created;
    });
    await settleDailyQuest(grower.farm);
    return { ok: true, batchId: batch.id, plants: parsed.data.sownCount };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, state: { message: "สัปดาห์เก็บเกี่ยวนี้มีรุ่นที่เพาะแล้ว", values } };
    }
    throw error;
  }
}

export async function recordHarvest(
  grower: Grower,
  placementId: string,
  values: { harvestKg: string; harvestDate: string },
): Promise<{ ok: true; batchId: string; kg: number } | Refused> {
  const parsed = HarvestSchema.safeParse(values);
  if (!parsed.success) return { ok: false, state: { errors: z.flattenError(parsed.error).fieldErrors, values } };
  if (parsed.data.harvestDate > todayInBangkok()) {
    return { ok: false, state: { errors: { harvestDate: ["วันที่เก็บเกี่ยวต้องไม่เกินวันนี้"] }, values } };
  }

  const owned = await db.placement.findFirst({
    where: { id: placementId, batch: { variety: { farmId: grower.farmId } } },
    select: { batchId: true },
  });
  if (!owned) return { ok: false, state: { message: "ไม่พบรายการเก็บเกี่ยวนี้", values } };

  const plan = await loadFarmPlan(grower.farm);
  const dueDate = dueDateOf(plan.schedule, (t) => t.kind === "HARVEST" && t.placementId === placementId, plan.today);

  try {
    await db.$transaction(async (tx) => {
      await lockBatch(tx, owned.batchId);

      const placement = await tx.placement.findUnique({ where: { id: placementId } });
      if (!placement || placement.harvestDate !== null) {
        throw new Rejected({ message: "เก็บเกี่ยวรายการนี้ไปแล้ว", values });
      }
      if (parsed.data.harvestDate < fromDbDate(placement.transplantDate)) {
        throw new Rejected({ errors: { harvestDate: ["วันที่เก็บเกี่ยวต้องไม่ก่อนวันที่ย้ายปลูก"] }, values });
      }

      await tx.placement.update({
        where: { id: placementId },
        data: { harvestDate: toDbDate(parsed.data.harvestDate), harvestKg: parsed.data.harvestKg },
      });

      // A Batch is closed once every Placement is harvested and no seedlings are left to transplant.
      const batch = await tx.batch.findUniqueOrThrow({ where: { id: placement.batchId } });
      const stillGrowing = await tx.placement.count({ where: { batchId: batch.id, harvestDate: null } });
      if (stillGrowing === 0 && batch.nurseryRemaining === 0) {
        await tx.batch.update({ where: { id: batch.id }, data: { status: "CLOSED" } });
      }
      // Points for finishing the Task, never for the kilograms.
      await award(tx, grower.farmId, taskAward(harvestKey(placementId), dueDate, plan.today), plan.today);
    });
  } catch (error) {
    if (error instanceof Rejected) return { ok: false, state: error.state };
    throw error;
  }

  await settleDailyQuest(grower.farm);
  return { ok: true, batchId: owned.batchId, kg: parsed.data.harvestKg };
}

export async function recordRoutine(
  grower: Grower,
  routineId: string,
  values: { reading: string },
): Promise<{ ok: true; withReading: boolean } | Refused> {
  const today = todayInBangkok();
  const routine = await db.routine.findFirst({ where: { id: routineId, farmId: grower.farmId } });
  if (!routine) return { ok: false, state: { message: "ไม่พบงานนี้", values } };

  let reading: number | null = null;
  if (routine.readingLabel) {
    const parsed = ReadingSchema.safeParse(values);
    if (!parsed.success) return { ok: false, state: { errors: z.flattenError(parsed.error).fieldErrors, values } };
    reading = parsed.data.reading;
  }

  const due = routineDueOn({ ...routine, createdOn: todayInBangkok(routine.createdAt) }, today);
  await db.$transaction(async (tx) => {
    await tx.routineCompletion.upsert({
      where: { routineId_date: { routineId, date: toDbDate(today) } },
      create: { routineId, date: toDbDate(today), reading },
      update: reading === null ? {} : { reading },
    });
    // A Routine done on a day it isn't due still counts as done, but only a due one pays.
    if (due) await award(tx, grower.farmId, routineAward(routineId, today), today);
  });

  await settleDailyQuest(grower.farm);
  return { ok: true, withReading: routine.readingLabel !== null };
}
