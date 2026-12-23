import type { AiMessage } from "./ai";
import { partitionRows, type DigestWeek } from "./digest";
import type { BoardRow } from "./quest-board";

// Long enough for two or three sentences, short enough for the top of a phone screen.
export const MAX_SUMMARY_LENGTH = 400;

/** What the model is told about the day. Every number is already computed; it only puts them into words. */
export type SummaryFacts = {
  date: string;
  overdue: string[];
  today: string[];
  routines: string[];
  doneCount: number;
  week: { expectedKg: number; targetKg: number; shortfallKg: number } | null;
  streakDays: number;
};

/** The facts for the summary, from the same rows Today and the digest show. Only farm data, no account names. */
export function summaryFacts(input: {
  dateLabel: string;
  rows: BoardRow[];
  week: DigestWeek | null;
  streak: number;
}): SummaryFacts {
  const work = partitionRows(input.rows);
  const week = input.week && (input.week.targetKg > 0 || input.week.expectedKg > 0) ? input.week : null;
  return {
    date: input.dateLabel,
    overdue: work.overdue,
    today: work.today,
    routines: work.routines,
    doneCount: work.done,
    week,
    streakDays: input.streak,
  };
}

const SYSTEM = [
  "คุณเป็นผู้ช่วยของทีมฟาร์มผักไฮโดรโปนิกส์",
  "เขียนสรุปงานวันนี้เป็นภาษาไทย 2–3 ประโยค สั้น เป็นกันเอง บอกเรื่องสำคัญที่สุดก่อน เช่น งานค้าง หรือผักสัปดาห์นี้ขาดเป้า",
  "ตัวเลขทุกตัวในข้อมูลคำนวณมาแล้ว ใช้ตามนั้น ห้ามคำนวณใหม่ ห้ามเดาหรือเพิ่มงาน ตัวเลข หรือชื่อที่ไม่มีในข้อมูล",
  "ไม่ต้องมีหัวข้อ ไม่ใช้ markdown ไม่ใช้อีโมจิ ไม่ทักทาย",
  "ถ้าไม่มีงานเลย บอกสั้น ๆ ว่าวันนี้ว่าง",
].join("\n");

export function summaryMessages(facts: SummaryFacts): AiMessage[] {
  return [
    { role: "system", content: SYSTEM },
    { role: "user", content: `ข้อมูลวันนี้ (JSON):\n${JSON.stringify(facts)}` },
  ];
}

/** The model's reply as a summary: one paragraph, no markdown, cut to length. null when nothing usable is left. */
export function cleanSummary(reply: string | null): string | null {
  if (!reply) return null;
  const text = reply
    .replace(/[*_#`>]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return null;
  return text.length > MAX_SUMMARY_LENGTH ? `${text.slice(0, MAX_SUMMARY_LENGTH - 1)}…` : text;
}
