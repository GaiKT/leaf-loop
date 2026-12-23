// Calendar dates without a time of day are plain "YYYY-MM-DD" strings. They sort correctly as text
// and cannot shift with the server's time zone.
export type IsoDate = string;

const MS_PER_DAY = 86_400_000;

function toEpochDay(date: IsoDate) {
  const [year, month, day] = date.split("-").map(Number);
  return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

function fromEpochDay(epochDay: number): IsoDate {
  return new Date(epochDay * MS_PER_DAY).toISOString().slice(0, 10);
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return fromEpochDay(toEpochDay(date) + days);
}

export function daysBetween(from: IsoDate, to: IsoDate) {
  return toEpochDay(to) - toEpochDay(from);
}

/** 0 = Sunday ... 6 = Saturday. */
export function weekdayOf(date: IsoDate) {
  return new Date(toEpochDay(date) * MS_PER_DAY).getUTCDay();
}

/** The Monday that starts the week containing `date`. Weeks run Monday to Sunday. */
export function mondayOf(date: IsoDate): IsoDate {
  return addDays(date, -((weekdayOf(date) + 6) % 7));
}

/** The date of the farm's Harvest Day within the week that starts on `weekMonday`. */
export function harvestDateForWeek(weekMonday: IsoDate, harvestWeekday: number): IsoDate {
  return addDays(weekMonday, (harvestWeekday + 6) % 7);
}

export function todayInBangkok(now: Date = new Date()): IsoDate {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(now);
}

/** The Bangkok wall-clock time as "HH:MM" (24-hour). */
export function timeInBangkok(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bangkok",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
}

/** A Prisma `@db.Date` value (UTC midnight) as an IsoDate. */
export function fromDbDate(value: Date): IsoDate {
  return value.toISOString().slice(0, 10);
}

/** An IsoDate as a value Prisma stores in a `@db.Date` column. */
export function toDbDate(date: IsoDate): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

// Thai names are spelled out here rather than taken from Intl: Node and the browser ship different ICU data
// (e.g. "อ." on the server, "อังคาร" in Chrome once a year is added), and a date rendered on both sides
// must read the same or React reports a hydration mismatch.
const WEEKDAY_SHORT = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

/** "จ.", "อ." … for a date. */
export function formatWeekdayShort(date: IsoDate) {
  return WEEKDAY_SHORT[weekdayOf(date)];
}
const MONTH_SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const MONTH_LONG = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

function parts(date: IsoDate) {
  const [year, month, day] = date.split("-").map(Number);
  return { buddhistYear: year + 543, month: month - 1, day };
}

/** e.g. "จ. 20 ต.ค." */
export function formatThaiDate(date: IsoDate) {
  const { month, day } = parts(date);
  return `${WEEKDAY_SHORT[weekdayOf(date)]} ${day} ${MONTH_SHORT[month]}`;
}

/** e.g. "20 ต.ค.", for chart axes. */
export function formatDayMonth(date: IsoDate) {
  const { month, day } = parts(date);
  return `${day} ${MONTH_SHORT[month]}`;
}

/** e.g. "อ. 1 ธ.ค. 2569", in the Buddhist era. */
export function formatThaiDateWithYear(date: IsoDate) {
  return `${formatThaiDate(date)} ${parts(date).buddhistYear}`;
}

/** e.g. "ธันวาคม 2569", in the Buddhist era. */
export function formatThaiMonth(date: IsoDate) {
  const { buddhistYear, month } = parts(date);
  return `${MONTH_LONG[month]} ${buddhistYear}`;
}

/** True only for a real calendar date written as YYYY-MM-DD (so not 2026-02-30). Never throws. */
export function isIsoDate(value: string): value is IsoDate {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && addDays(value, 0) === value;
}
