"use server";

import { getCurrentGrower } from "@/lib/dal";
import { isDatabaseUnavailable } from "@/lib/db-errors";
import { formatThaiDate } from "@/lib/dates";
import { DB_DOWN } from "@/lib/form-state";
import { loadFarmPlan } from "@/lib/farm-plan";
import { formatCount, formatKg } from "@/lib/format";
import { logEvent, serializeError } from "@/lib/log";
import { openTaskItems, type OpenTaskItem } from "@/lib/open-tasks";

export type OpenTasksResult = { items: OpenTaskItem[] } | { error: string };

/** Today's open Tasks (overdue first) for the ＋ sheet, each with the link to its form. */
export async function openTasksToday(): Promise<OpenTasksResult> {
  try {
    const grower = await getCurrentGrower();
    if (!grower) return { error: "กรุณาเข้าสู่ระบบใหม่" };
    const { today, input, schedule, placementTable } = await loadFarmPlan(grower.farm);
    const names = new Map(input.varieties.map((v) => [v.id, v.name]));
    return {
      items: openTaskItems(schedule.tasks, today, {
        varietyName: (id) => names.get(id) ?? "",
        tableName: (id) => placementTable.get(id) ?? "",
        count: formatCount,
        kg: formatKg,
        date: formatThaiDate,
      }),
    };
  } catch (error) {
    logEvent("action.failed", { action: "quick.openTasksToday", error: serializeError(error) }, "error");
    return { error: isDatabaseUnavailable(error) ? DB_DOWN : "โหลดงานไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }
}
