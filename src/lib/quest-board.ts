import { daysBetween, type IsoDate } from "./dates";
import type { LedgerKey } from "./points";
import type { DailyQuest } from "./quest";
import type { Task } from "./schedule";

/** One row of the quest board, ready to draw: names resolved, links built, nothing left to look up. */
export type BoardRow =
  | {
      type: "task";
      key: string;
      kind: Task["kind"];
      title: string;
      detail: string;
      lateDays: number | null;
      href: string;
      actionLabel: string;
      editHref: string | null;
    }
  | {
      type: "missed";
      key: string;
      varietyId: string;
      title: string;
      weeks: { week: IsoDate; label: string; lateDays: number; href: string }[];
    }
  | {
      type: "routine";
      key: string;
      routineId: string;
      title: string;
      readingLabel: string | null;
      readingUnit: string | null;
      done: boolean;
      reading: number | null;
      points: number | null;
    }
  | {
      type: "done";
      key: string;
      kind: Task["kind"];
      title: string;
      detail: string;
      /** "+10", or what resolved it without pay ("ข้าม", "ไม่รอด"). */
      result: string;
    };

export type BoardNames = {
  variety: (varietyId: string) => string;
  /** Variety of a Batch, for ledger entries that name only the Batch. */
  batchVariety: (batchId: string) => string;
  placement: (placementId: string) => { variety: string; table: string } | null;
  date: (date: IsoDate) => string;
  count: (n: number) => string;
  kg: (kg: number) => string;
};

const VERB = { SOW: "เพาะ", TRANSPLANT: "ย้ายปลูก", HARVEST: "เก็บเกี่ยว" } as const;
const ACTION = { SOW: "บันทึกเพาะ", TRANSPLANT: "บันทึกย้ายปลูก", HARVEST: "บันทึกเก็บเกี่ยว" } as const;

function taskRow(task: Task, today: IsoDate, names: BoardNames): BoardRow {
  const variety = names.variety(task.varietyId);
  const lateDays = task.dueDate < today ? daysBetween(task.dueDate, today) : null;
  const base = { type: "task" as const, key: "", kind: task.kind, lateDays, actionLabel: ACTION[task.kind] };
  switch (task.kind) {
    case "SOW":
      return {
        ...base,
        key: `sow:${task.varietyId}:${task.harvestWeek}`,
        title: `${VERB.SOW} ${variety}`,
        detail: `${names.count(task.plants)} ต้น · เก็บ ${names.date(task.harvestDate)}`,
        href: `/sow/${task.varietyId}/${task.harvestWeek}`,
        editHref: null,
      };
    case "TRANSPLANT":
      return {
        ...base,
        key: `transplant:${task.batchId}`,
        title: `${VERB.TRANSPLANT} ${variety}`,
        detail: `ประมาณ ${names.count(task.plants)} ต้น · จะได้เก็บ ${names.date(task.harvestDate)}`,
        href: `/transplant/${task.batchId}`,
        editHref: `/batches/${task.batchId}?from=today`,
      };
    case "HARVEST": {
      const where = names.placement(task.placementId);
      return {
        ...base,
        key: `harvest:${task.placementId}`,
        title: `${VERB.HARVEST} ${variety}`,
        detail: `${where?.table ?? ""} · ${names.count(task.plants)} ต้น · คาด ${names.kg(task.expectedKg)}`,
        href: `/harvest/${task.placementId}`,
        editHref: `/batches/${task.batchId}?from=today`,
      };
    }
  }
}

function doneRow(key: string, ledger: LedgerKey, amount: number, names: BoardNames): BoardRow | null {
  const result = amount > 0 ? `+${amount}` : "";
  switch (ledger.kind) {
    case "SOW":
      return {
        type: "done",
        key,
        kind: "SOW",
        title: `${VERB.SOW} ${names.variety(ledger.varietyId)}`,
        detail: `รุ่นเก็บ ${names.date(ledger.harvestWeek)}`,
        result: result || "ข้าม",
      };
    case "TRANSPLANT":
      return {
        type: "done",
        key,
        kind: "TRANSPLANT",
        title: `${VERB.TRANSPLANT} ${names.batchVariety(ledger.batchId)}`,
        detail: "ย้ายลงโต๊ะแล้ว",
        result: result || "เสร็จ",
      };
    case "WRITE_OFF":
      return {
        type: "done",
        key,
        kind: "TRANSPLANT",
        title: `${VERB.TRANSPLANT} ${names.batchVariety(ledger.batchId)}`,
        detail: "บันทึกว่าต้นในอนุบาลไม่รอด",
        result: "ไม่รอด",
      };
    case "HARVEST": {
      const where = names.placement(ledger.placementId);
      return {
        type: "done",
        key,
        kind: "HARVEST",
        title: `${VERB.HARVEST} ${where?.variety ?? ""}`,
        detail: where?.table ?? "",
        result: result || "เสร็จ",
      };
    }
    default:
      return null;
  }
}

/**
 * The Daily Quest as rows. Late Sows of one Variety are folded into one row (they can only be sown late one by
 * one or skipped together); everything else is one row per item, open first and done last.
 */
export function boardRows(quest: DailyQuest, today: IsoDate, names: BoardNames): BoardRow[] {
  const rows: BoardRow[] = [];
  const missed = new Map<string, Extract<BoardRow, { type: "missed" }>>();

  for (const item of quest.items) {
    if (item.kind === "TASK") {
      const task = item.task;
      if (task.kind === "SOW" && task.dueDate < today) {
        let row = missed.get(task.varietyId);
        if (!row) {
          row = { type: "missed", key: `missed:${task.varietyId}`, varietyId: task.varietyId, title: "", weeks: [] };
          missed.set(task.varietyId, row);
          rows.push(row);
        }
        row.weeks.push({
          week: task.harvestWeek,
          label: `รุ่นเก็บ ${names.date(task.harvestDate)}`,
          lateDays: daysBetween(task.dueDate, today),
          href: `/sow/${task.varietyId}/${task.harvestWeek}`,
        });
        row.title = `เพาะไม่ทัน ${row.weeks.length} รุ่น · ${names.variety(task.varietyId)}`;
      } else {
        rows.push(taskRow(task, today, names));
      }
    } else if (item.kind === "ROUTINE") {
      rows.push({
        type: "routine",
        key: item.key,
        routineId: item.routine.id,
        title: item.routine.name,
        readingLabel: item.routine.readingLabel,
        readingUnit: item.routine.readingUnit,
        done: item.state === "done",
        reading: item.reading,
        points: item.amount,
      });
    } else {
      const row = doneRow(item.key, item.ledger, item.amount, names);
      if (row) rows.push(row);
    }
  }
  return rows;
}
