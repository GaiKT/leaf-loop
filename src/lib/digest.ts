import type { IsoDate } from "./dates";
import type { BoardRow } from "./quest-board";

// Telegram refuses messages over 4096 characters; long lists are cut well before that.
export const MAX_DIGEST_LENGTH = 4000;
const MAX_ROWS_PER_SECTION = 12;
export const MAX_ATTEMPTS_PER_DAY = 3;
export const DEFAULT_DIGEST_TIME = "06:00";

export type DigestWeek = { expectedKg: number; targetKg: number; shortfallKg: number };

export type DigestInput = {
  farmName: string;
  /** "พ. 23 ธ.ค." */
  dateLabel: string;
  /** The Daily Quest rows, as Today draws them. Done rows are counted, not listed. */
  rows: BoardRow[];
  /** This week's harvest summed over every Variety; null or all zero when nothing is expected. */
  week: DigestWeek | null;
  streak: number;
  appUrl: string | null;
  /** The AI summary for the top; null when there is none. */
  summary?: string | null;
  kg: (kg: number) => string;
};

function lines(title: string, items: string[]): string[] {
  if (items.length === 0) return [];
  const shown = items.slice(0, MAX_ROWS_PER_SECTION).map((item) => `• ${item}`);
  const more = items.length - shown.length;
  return [`${title} (${items.length})`, ...shown, ...(more > 0 ? [`  และอีก ${more} อย่าง`] : [])];
}

function taskLine(row: Extract<BoardRow, { type: "task" }>) {
  const late = row.lateDays ? ` · ช้าไป ${row.lateDays} วัน` : "";
  return `${row.title} — ${row.detail}${late}`;
}

export type DayWork = { overdue: string[]; today: string[]; routines: string[]; done: number };

/** The day's open work as lines (overdue, today, Routines), and how many items are already done. */
export function partitionRows(rows: BoardRow[]): DayWork {
  const work: DayWork = { overdue: [], today: [], routines: [], done: 0 };
  for (const row of rows) {
    switch (row.type) {
      case "missed":
        work.overdue.push(row.title);
        break;
      case "task":
        (row.lateDays ? work.overdue : work.today).push(taskLine(row));
        break;
      case "routine":
        if (row.done) work.done++;
        else work.routines.push(row.readingLabel ? `${row.title} (จด${row.readingLabel})` : row.title);
        break;
      case "done":
        work.done++;
        break;
    }
  }
  return work;
}

/**
 * The Morning Digest as plain text, in a fixed order: summary, overdue work, today's Tasks, Routines, the
 * week's kg against target, the Streak and a link. It only uses farm data (Variety and Table names, counts,
 * kg, dates), never account names.
 */
export function buildDigest(input: DigestInput): string {
  const { overdue, today, routines, done } = partitionRows(input.rows);

  const out: string[] = [`☀️ ${input.farmName} · ${input.dateLabel}`];
  if (input.summary?.trim()) out.push("", input.summary.trim());

  const work = [
    ...lines("⚠️ ค้างอยู่", overdue),
    ...lines("📋 งานวันนี้", today),
    ...lines("💧 งานประจำ", routines),
  ];
  out.push("");
  if (work.length === 0) out.push(done > 0 ? `วันนี้ทำครบแล้ว ${done} อย่าง` : "วันนี้ไม่มีงาน");
  else {
    out.push(...work);
    if (done > 0) out.push(`เสร็จแล้ว ${done} อย่าง`);
  }

  out.push("");
  const week = input.week;
  if (!week || (week.targetKg === 0 && week.expectedKg === 0)) {
    out.push("🥬 สัปดาห์นี้ยังไม่มีผักที่จะได้เก็บ");
  } else if (week.targetKg === 0) {
    out.push(`🥬 สัปดาห์นี้คาดได้ ${input.kg(week.expectedKg)} (ไม่มีเป้า)`);
  } else {
    const short = week.shortfallKg > 0 ? ` · ขาด ${input.kg(week.shortfallKg)}` : " · ถึงเป้า";
    out.push(`🥬 สัปดาห์นี้คาดได้ ${input.kg(week.expectedKg)} จากเป้า ${input.kg(week.targetKg)}${short}`);
  }
  out.push(input.streak > 0 ? `🔥 ไฟ ${input.streak} วันติด` : "🔥 ทำเควสวันนี้ให้ครบเพื่อเริ่มนับไฟ");

  if (input.appUrl) out.push("", `เปิดแอป: ${input.appUrl}`);

  const text = out.join("\n");
  return text.length > MAX_DIGEST_LENGTH ? `${text.slice(0, MAX_DIGEST_LENGTH - 1)}…` : text;
}

export type DigestState = {
  enabled: boolean;
  /** "HH:MM" */
  time: string;
  lastSent: IsoDate | null;
  attemptDate: IsoDate | null;
  attempts: number;
};

/**
 * Whether the farm tick should try to send now, and how many attempts today already used. It is due once the
 * Bangkok time has reached the set time, it was not sent today, and today has attempts left.
 */
export function digestDue(state: DigestState, today: IsoDate, nowTime: string): { due: boolean; attemptsToday: number } {
  const attemptsToday = state.attemptDate === today ? state.attempts : 0;
  const due =
    state.enabled && nowTime >= state.time && state.lastSent !== today && attemptsToday < MAX_ATTEMPTS_PER_DAY;
  return { due, attemptsToday };
}

/** "HH:MM" from 00:00 to 23:59. */
export function isDigestTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
