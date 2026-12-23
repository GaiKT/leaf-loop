import type { IsoDate } from "./dates";
import type { Task } from "./schedule";

export type OpenTaskItem = {
  key: string;
  kind: Task["kind"];
  title: string;
  detail: string;
  href: string;
  late: boolean;
};

type Names = {
  varietyName: (varietyId: string) => string;
  tableName: (placementId: string) => string;
  count: (n: number) => string;
  kg: (kg: number) => string;
  date: (date: IsoDate) => string;
};

const VERB = { SOW: "เพาะ", TRANSPLANT: "ย้ายปลูก", HARVEST: "เก็บเกี่ยว" } as const;

/** The Tasks due today or earlier, overdue first, as rows that link to the form that records each one. */
export function openTaskItems(tasks: Task[], today: IsoDate, names: Names): OpenTaskItem[] {
  return tasks
    .filter((task) => task.overdue || task.dueDate <= today)
    .sort((a, b) => Number(b.overdue) - Number(a.overdue) || a.dueDate.localeCompare(b.dueDate))
    .map((task) => {
      const variety = names.varietyName(task.varietyId);
      const late = task.overdue;
      switch (task.kind) {
        case "SOW":
          return {
            key: `sow:${task.varietyId}:${task.harvestWeek}`,
            kind: task.kind,
            title: `${VERB.SOW} ${variety}`,
            detail: `${names.count(task.plants)} ต้น · รุ่นเก็บ ${names.date(task.harvestDate)}`,
            href: `/sow/${task.varietyId}/${task.harvestWeek}`,
            late,
          };
        case "TRANSPLANT":
          return {
            key: `transplant:${task.batchId}`,
            kind: task.kind,
            title: `${VERB.TRANSPLANT} ${variety}`,
            detail: `ประมาณ ${names.count(task.plants)} ต้น`,
            href: `/transplant/${task.batchId}`,
            late,
          };
        case "HARVEST":
          return {
            key: `harvest:${task.placementId}`,
            kind: task.kind,
            title: `${VERB.HARVEST} ${variety}`,
            detail: `${names.tableName(task.placementId)} · ${names.count(task.plants)} ต้น · คาด ${names.kg(task.expectedKg)}`,
            href: `/harvest/${task.placementId}`,
            late,
          };
      }
    });
}
