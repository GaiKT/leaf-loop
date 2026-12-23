import { addDays, isIsoDate, type IsoDate } from "./dates";
import { routineDueOn, type RoutineInput } from "./quest";
import type { Task } from "./schedule";

/**
 * Quick Record: a Grower types what they did, the model maps it onto the things that are open, and the app
 * shows a card per match to confirm. Everything here is pure: the candidates the model may pick from, the
 * prompt that lists them, and the validator that turns its reply into cards. The model only proposes; a
 * Grower confirms each card, and the same domain checks as the normal forms decide whether it is saved.
 */

/** How far ahead an open Task still counts as something the Grower may have just done. */
export const LOOKAHEAD_DAYS = 2;
/** Keeps the prompt short on a farm with a long backlog. */
export const MAX_CANDIDATES = 40;
export const MAX_TEXT = 500;

const COUNT_MAX = 100_000;
const KG_MAX = 100_000;
const READING_MIN = -1000;
const READING_MAX = 100_000;
/** A Grower telling the app about work further back than this should use the normal form. */
const OLDEST_DAYS = 14;

export type Candidate =
  | {
      ref: string;
      kind: "SOW";
      varietyId: string;
      harvestWeek: IsoDate;
      variety: string;
      harvestDate: IsoDate;
      dueDate: IsoDate;
      overdue: boolean;
      plants: number;
    }
  | {
      ref: string;
      kind: "TRANSPLANT";
      batchId: string;
      variety: string;
      dueDate: IsoDate;
      overdue: boolean;
      plants: number;
    }
  | {
      ref: string;
      kind: "HARVEST";
      placementId: string;
      variety: string;
      table: string;
      dueDate: IsoDate;
      overdue: boolean;
      plants: number;
      expectedKg: number;
    }
  | {
      ref: string;
      kind: "ROUTINE";
      routineId: string;
      name: string;
      readingLabel: string | null;
      readingUnit: string | null;
      dueDate: IsoDate;
      overdue: false;
    };

export type CandidateKind = Candidate["kind"];
type Unreffed = Candidate extends infer C ? (C extends Candidate ? Omit<C, "ref"> : never) : never;

type Names = { variety: (varietyId: string) => string; table: (placementId: string) => string };

/**
 * The open things a sentence may refer to: Tasks from the earliest overdue one through LOOKAHEAD_DAYS ahead,
 * and today's Routines not yet done. Overdue first, then by due date, Routines last. Refs are c1, c2 …
 */
export function buildCandidates(
  tasks: Task[],
  routines: RoutineInput[],
  doneRoutineIds: ReadonlySet<string>,
  today: IsoDate,
  names: Names,
): Candidate[] {
  const until = addDays(today, LOOKAHEAD_DAYS);
  const open = tasks
    .filter((task) => task.overdue || task.dueDate <= until)
    .sort((a, b) => Number(b.overdue) - Number(a.overdue) || a.dueDate.localeCompare(b.dueDate));

  const list: Unreffed[] = open.map((task): Unreffed => {
    const variety = names.variety(task.varietyId);
    switch (task.kind) {
      case "SOW":
        return {
          kind: "SOW",
          varietyId: task.varietyId,
          harvestWeek: task.harvestWeek,
          variety,
          harvestDate: task.harvestDate,
          dueDate: task.dueDate,
          overdue: task.overdue,
          plants: task.plants,
        };
      case "TRANSPLANT":
        return {
          kind: "TRANSPLANT",
          batchId: task.batchId,
          variety,
          dueDate: task.dueDate,
          overdue: task.overdue,
          plants: task.plants,
        };
      case "HARVEST":
        return {
          kind: "HARVEST",
          placementId: task.placementId,
          variety,
          table: names.table(task.placementId),
          dueDate: task.dueDate,
          overdue: task.overdue,
          plants: task.plants,
          expectedKg: task.expectedKg,
        };
    }
  });

  for (const routine of routines) {
    if (!routineDueOn(routine, today) || doneRoutineIds.has(routine.id)) continue;
    list.push({
      kind: "ROUTINE",
      routineId: routine.id,
      name: routine.name,
      readingLabel: routine.readingLabel,
      readingUnit: routine.readingUnit,
      dueDate: today,
      overdue: false,
    });
  }

  return list.slice(0, MAX_CANDIDATES).map((c, i) => ({ ...c, ref: `c${i + 1}` }) as Candidate);
}

/**
 * The candidates as the model sees them: only the ref, kind, Variety or Routine name, Table, due date and the
 * planned count or kilograms. No ids, no people.
 */
export function candidateLines(candidates: Candidate[]): string {
  return candidates
    .map((c) => {
      switch (c.kind) {
        case "SOW":
          return `${c.ref} | SOW | ${c.variety} | due ${c.dueDate} | planned ${c.plants} plants`;
        case "TRANSPLANT":
          return `${c.ref} | TRANSPLANT | ${c.variety} | due ${c.dueDate} | about ${c.plants} seedlings`;
        case "HARVEST":
          return `${c.ref} | HARVEST | ${c.variety} | ${c.table} | due ${c.dueDate} | expected ${c.expectedKg} kg`;
        case "ROUTINE":
          return `${c.ref} | ROUTINE | ${c.name}${c.readingLabel ? ` | reading: ${c.readingLabel}${c.readingUnit ? ` (${c.readingUnit})` : ""}` : ""}`;
      }
    })
    .join("\n");
}

export function quickRecordMessages(text: string, candidates: Candidate[], today: IsoDate) {
  return [
    {
      role: "system" as const,
      content: [
        "You map a hydroponic farm worker's Thai note onto the open items listed below.",
        "Reply with JSON only: {\"entries\": [{\"ref\": \"c1\", \"kind\": \"SOW\", \"count\": 99, \"kg\": 2.5, \"reading\": 6.2, \"date\": \"YYYY-MM-DD\"}]}.",
        "One entry per thing the note says was done. Use only refs from the list and copy each item's kind.",
        "count = plants sown or transplanted, kg = kilograms harvested, reading = the measured value of a ROUTINE.",
        "Leave out any field the note does not state. date only when the note names a day other than today.",
        "If something in the note matches no item or more than one, add {\"ref\": null, \"kind\": \"UNCLEAR\"}.",
        `Today is ${today}.`,
        "",
        "Open items:",
        candidateLines(candidates),
      ].join("\n"),
    },
    { role: "user" as const, content: text },
  ];
}

/** A card to confirm, with the values the model read filled in; blanks are for the Grower to fill. */
export type Proposal =
  | { status: "ok"; candidate: Candidate; count: number | null; kg: number | null; reading: number | null; date: IsoDate }
  | { status: "unclear"; reason: string };

const REASON = {
  shape: "อ่านส่วนนี้ไม่ออก",
  ref: "ไม่ตรงกับงานที่เปิดอยู่",
  kind: "ประเภทงานไม่ตรงกับรายการ",
  count: "จำนวนต้นดูไม่ถูกต้อง",
  kg: "น้ำหนักดูไม่ถูกต้อง",
  reading: "ค่าที่วัดดูไม่ถูกต้อง",
  date: "วันที่ดูไม่ถูกต้อง",
  future: "วันที่ยังมาไม่ถึง",
  repeat: "ซ้ำกับรายการก่อนหน้า",
} as const;

function entriesOf(raw: unknown): unknown[] | null {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object" && Array.isArray((raw as { entries?: unknown }).entries)) {
    return (raw as { entries: unknown[] }).entries;
  }
  return null;
}

/** A number given as a number or a numeric string; undefined when absent, NaN when present but not a number. */
function numberField(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "number") return value;
  if (typeof value === "string" && /^\s*-?\d+(\.\d+)?\s*$/.test(value)) return Number(value);
  return Number.NaN;
}

function threeDecimals(n: number) {
  return Math.abs(n * 1000 - Math.round(n * 1000)) < 1e-6;
}

/**
 * Checks the model's reply against the candidates. Every entry becomes a card: "ok" when it names a listed
 * item of the same kind with values in range, else "unclear" with a short Thai reason. A ref named twice keeps
 * the first. null when the reply isn't a list of entries at all.
 */
export function validateProposals(raw: unknown, candidates: Candidate[], today: IsoDate): Proposal[] | null {
  const entries = entriesOf(raw);
  if (!entries) return null;
  const byRef = new Map(candidates.map((c) => [c.ref, c]));
  const seen = new Set<string>();
  const out: Proposal[] = [];

  for (const entry of entries) {
    const unclear = (reason: string) => out.push({ status: "unclear", reason });
    if (!entry || typeof entry !== "object") {
      unclear(REASON.shape);
      continue;
    }
    const e = entry as Record<string, unknown>;
    const candidate = typeof e.ref === "string" ? byRef.get(e.ref.trim()) : undefined;
    if (!candidate) {
      unclear(REASON.ref);
      continue;
    }
    if (typeof e.kind !== "string" || e.kind.trim().toUpperCase() !== candidate.kind) {
      unclear(REASON.kind);
      continue;
    }
    if (seen.has(candidate.ref)) {
      unclear(REASON.repeat);
      continue;
    }

    const count = numberField(e.count);
    const kg = numberField(e.kg);
    const reading = numberField(e.reading);
    let date: IsoDate = today;
    if (e.date !== undefined && e.date !== null && e.date !== "") {
      if (typeof e.date !== "string" || !isIsoDate(e.date.trim())) {
        unclear(REASON.date);
        continue;
      }
      date = e.date.trim();
      if (date > today) {
        unclear(REASON.future);
        continue;
      }
      if (date < addDays(today, -OLDEST_DAYS)) {
        unclear(REASON.date);
        continue;
      }
    }

    const wantsCount = candidate.kind === "SOW" || candidate.kind === "TRANSPLANT";
    if (wantsCount && count !== undefined && !(Number.isInteger(count) && count >= 1 && count <= COUNT_MAX)) {
      unclear(REASON.count);
      continue;
    }
    if (candidate.kind === "HARVEST" && kg !== undefined && !(kg > 0 && kg <= KG_MAX && threeDecimals(kg))) {
      unclear(REASON.kg);
      continue;
    }
    const takesReading = candidate.kind === "ROUTINE" && candidate.readingLabel !== null;
    if (
      takesReading &&
      reading !== undefined &&
      !(Number.isFinite(reading) && reading >= READING_MIN && reading <= READING_MAX && threeDecimals(reading))
    ) {
      unclear(REASON.reading);
      continue;
    }

    seen.add(candidate.ref);
    out.push({
      status: "ok",
      candidate,
      // A Sow with no count said falls back to the plan; the Grower can still change it on the card.
      count: wantsCount ? (count ?? (candidate.kind === "SOW" ? candidate.plants : null)) : null,
      kg: candidate.kind === "HARVEST" ? (kg ?? null) : null,
      reading: takesReading ? (reading ?? null) : null,
      // A Routine is always recorded for today.
      date: candidate.kind === "ROUTINE" ? today : date,
    });
  }
  return out;
}
