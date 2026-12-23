"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { Prisma } from "@/generated/prisma/client";
import { guarded } from "@/lib/action-guard";
import { getCurrentGrower } from "@/lib/dal";
import { todayInBangkok, toDbDate } from "@/lib/dates";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { routineAward } from "@/lib/points";
import { award, settleDailyQuest } from "@/lib/quest-db";
import { routineDueOn } from "@/lib/quest";
import { ReadingSchema, RoutineSchema } from "@/lib/schemas";

async function requireGrower() {
  const grower = await getCurrentGrower();
  if (!grower) redirect("/login");
  return grower;
}

/** The form's fields for echoing back; the weekday boxes come back as "1,3,5". */
function routineValues(formData: FormData) {
  const weekdays = formData.getAll("weekdays").map(String);
  return {
    parse: {
      name: String(formData.get("name") ?? ""),
      weekdays,
      readingLabel: String(formData.get("readingLabel") ?? ""),
      readingUnit: String(formData.get("readingUnit") ?? ""),
    },
    values: {
      name: String(formData.get("name") ?? ""),
      weekdays: weekdays.join(","),
      readingLabel: String(formData.get("readingLabel") ?? ""),
      readingUnit: String(formData.get("readingUnit") ?? ""),
    },
  };
}

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

export const createRoutine = guarded("routines.createRoutine", async function createRoutine(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const grower = await requireGrower();
  const { parse, values } = routineValues(formData);
  const parsed = RoutineSchema.safeParse(parse);
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values };

  try {
    await db.routine.create({ data: { farmId: grower.farmId, ...parsed.data } });
  } catch (error) {
    if (isUniqueViolation(error)) return { errors: { name: ["มีงานชื่อนี้อยู่แล้ว"] }, values };
    throw error;
  }
  revalidatePath("/", "layout");
  redirect("/settings/routines");
});

export const updateRoutine = guarded("routines.updateRoutine", async function updateRoutine(
  routineId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const grower = await requireGrower();
  const { parse, values } = routineValues(formData);
  const parsed = RoutineSchema.safeParse(parse);
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values };

  try {
    const { count } = await db.routine.updateMany({
      where: { id: routineId, farmId: grower.farmId },
      data: parsed.data,
    });
    if (count === 0) return { message: "ไม่พบงานนี้", values };
  } catch (error) {
    if (isUniqueViolation(error)) return { errors: { name: ["มีงานชื่อนี้อยู่แล้ว"] }, values };
    throw error;
  }
  revalidatePath("/", "layout");
  return { success: true, message: "บันทึกแล้ว", values };
});

/** Pause, resume, archive or bring back. History (completions, Readings) is always kept. */
export const setRoutineState = guarded("routines.setRoutineState", async function setRoutineState(
  routineId: string,
  change: "pause" | "resume" | "archive" | "restore",
): Promise<FormState> {
  const grower = await requireGrower();
  const data =
    change === "pause"
      ? { paused: true }
      : change === "resume"
        ? { paused: false }
        : change === "archive"
          ? { archived: true }
          : { archived: false, paused: false };
  const { count } = await db.routine.updateMany({ where: { id: routineId, farmId: grower.farmId }, data });
  if (count === 0) return { message: "ไม่พบงานนี้" };
  revalidatePath("/", "layout");
  const message = {
    pause: "พักงานนี้แล้ว จะไม่ขึ้นในเควสจนกว่าจะเปิดใหม่",
    resume: "เปิดงานนี้แล้ว",
    archive: "เก็บเข้าคลังแล้ว ประวัติยังอยู่ครบ",
    restore: "นำกลับมาแล้ว",
  }[change];
  return { success: true, message };
});

/**
 * Ticks off a Routine for today, with its Reading when it asks for one. Doing it twice (a double tap, two
 * phones) saves one completion and pays once. A Reading already saved today is corrected instead.
 */
export const completeRoutine = guarded("routines.completeRoutine", async function completeRoutine(
  routineId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const grower = await requireGrower();
  const values = { reading: String(formData.get("reading") ?? "") };
  const today = todayInBangkok();

  const routine = await db.routine.findFirst({ where: { id: routineId, farmId: grower.farmId } });
  if (!routine) return { message: "ไม่พบงานนี้", values };

  let reading: number | null = null;
  if (routine.readingLabel) {
    const parsed = ReadingSchema.safeParse(values);
    if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values };
    reading = parsed.data.reading;
  }

  const due = routineDueOn(
    { ...routine, createdOn: todayInBangkok(routine.createdAt) },
    today,
  );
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
  revalidatePath("/", "layout");
  return { success: true, message: routine.readingLabel ? "บันทึกค่าแล้ว" : "เสร็จแล้ว", values };
});
