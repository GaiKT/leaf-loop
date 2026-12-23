import { describe, expect, it } from "vitest";
import type { RoutineInput } from "./quest";
import { buildCandidates, candidateLines, validateProposals, type Candidate } from "./quick-record";
import type { Task } from "./schedule";

const TODAY = "2026-12-23"; // a Wednesday
const names = { variety: (id: string) => ({ v1: "กรีนโอ๊ค", v2: "เรดโอ๊ค" })[id] ?? "?", table: () => "โต๊ะ 1" };

const sow = (dueDate: string, overdue = false, harvestWeek = "2027-01-25"): Task => ({
  kind: "SOW",
  varietyId: "v1",
  harvestWeek,
  harvestDate: harvestWeek,
  dueDate,
  overdue,
  plants: 99,
});
const transplant: Task = {
  kind: "TRANSPLANT",
  varietyId: "v2",
  batchId: "b1",
  harvestWeek: "2027-01-11",
  harvestDate: "2027-01-11",
  dueDate: TODAY,
  overdue: false,
  plants: 96,
};
const harvest: Task = {
  kind: "HARVEST",
  varietyId: "v2",
  batchId: "b2",
  placementId: "p1",
  tableId: "t1",
  harvestWeek: "2026-12-21",
  harvestDate: "2026-12-21",
  dueDate: "2026-12-21",
  overdue: true,
  plants: 40,
  expectedKg: 4.8,
};
const routine = (id: string, extra: Partial<RoutineInput> = {}): RoutineInput => ({
  id,
  name: "วัด pH",
  weekdays: [0, 1, 2, 3, 4, 5, 6],
  readingLabel: "pH",
  readingUnit: null,
  paused: false,
  archived: false,
  createdOn: "2026-12-01",
  ...extra,
});

describe("buildCandidates", () => {
  it("takes overdue Tasks first, then up to two days ahead, then today's open Routines, with refs in order", () => {
    const list = buildCandidates(
      [sow("2026-12-26"), sow("2026-12-25", false, "2027-02-01"), transplant, harvest],
      [routine("r1"), routine("r2", { paused: true }), routine("r3", { name: "เติมน้ำ", readingLabel: null }), routine("r4")],
      new Set(["r4"]),
      TODAY,
      names,
    );
    expect(list.map((c) => [c.ref, c.kind])).toEqual([
      ["c1", "HARVEST"],
      ["c2", "TRANSPLANT"],
      ["c3", "SOW"],
      ["c4", "ROUTINE"],
      ["c5", "ROUTINE"],
    ]);
    expect(list[2]).toMatchObject({ harvestWeek: "2027-02-01", variety: "กรีนโอ๊ค" });
    expect(list[4]).toMatchObject({ routineId: "r3", readingLabel: null });
  });

  it("is empty when nothing is open", () => {
    expect(buildCandidates([], [], new Set(), TODAY, names)).toEqual([]);
    expect(buildCandidates([sow("2026-12-30")], [routine("r1", { archived: true })], new Set(), TODAY, names)).toEqual([]);
  });

  it("lists only names, dates and planned amounts for the model", () => {
    const list = buildCandidates([harvest], [routine("r1")], new Set(), TODAY, names);
    const lines = candidateLines(list);
    expect(lines).toBe("c1 | HARVEST | เรดโอ๊ค | โต๊ะ 1 | due 2026-12-21 | expected 4.8 kg\nc2 | ROUTINE | วัด pH | reading: pH");
    expect(lines).not.toContain("p1");
    expect(lines).not.toContain("r1");
  });
});

describe("validateProposals", () => {
  const candidates: Candidate[] = buildCandidates(
    [harvest, transplant, sow(TODAY)],
    [routine("r1"), routine("r2", { name: "เติมน้ำ", readingLabel: null })],
    new Set(),
    TODAY,
    names,
  );
  // c1 HARVEST, c2 TRANSPLANT, c3 SOW, c4 ROUTINE (pH), c5 ROUTINE (no reading)

  it("turns several entries into cards, with the plan as the default Sow count", () => {
    const cards = validateProposals(
      {
        entries: [
          { ref: "c3", kind: "SOW" },
          { ref: "c5", kind: "ROUTINE" },
          { ref: "c4", kind: "routine", reading: "6.2" },
          { ref: "c1", kind: "HARVEST", kg: 5.25, date: "2026-12-22" },
          { ref: "c2", kind: "TRANSPLANT", count: 90 },
        ],
      },
      candidates,
      TODAY,
    );
    expect(cards).toEqual([
      { status: "ok", candidate: candidates[2], count: 99, kg: null, reading: null, date: TODAY },
      { status: "ok", candidate: candidates[4], count: null, kg: null, reading: null, date: TODAY },
      { status: "ok", candidate: candidates[3], count: null, kg: null, reading: 6.2, date: TODAY },
      { status: "ok", candidate: candidates[0], count: null, kg: 5.25, reading: null, date: "2026-12-22" },
      { status: "ok", candidate: candidates[1], count: 90, kg: null, reading: null, date: TODAY },
    ]);
  });

  it("accepts a bare array and gives no cards for an empty reply", () => {
    expect(validateProposals([], candidates, TODAY)).toEqual([]);
    expect(validateProposals({ entries: [] }, candidates, TODAY)).toEqual([]);
    expect(validateProposals([{ ref: "c3", kind: "SOW", count: 50 }], candidates, TODAY)?.[0]).toMatchObject({ count: 50 });
  });

  it("returns null when the reply is not a list of entries", () => {
    expect(validateProposals(undefined, candidates, TODAY)).toBeNull();
    expect(validateProposals({ text: "เพาะแล้ว" }, candidates, TODAY)).toBeNull();
  });

  it("marks unknown refs and kind mismatches unclear", () => {
    const cards = validateProposals(
      [
        { ref: "c99", kind: "SOW" },
        { ref: null, kind: "UNCLEAR" },
        { ref: "c3", kind: "HARVEST" },
        "เพาะ",
      ],
      candidates,
      TODAY,
    );
    expect(cards?.map((c) => c.status === "unclear" && c.reason)).toEqual([
      "ไม่ตรงกับงานที่เปิดอยู่",
      "ไม่ตรงกับงานที่เปิดอยู่",
      "ประเภทงานไม่ตรงกับรายการ",
      "อ่านส่วนนี้ไม่ออก",
    ]);
  });

  it("marks out-of-range values unclear", () => {
    const reasons = (entry: object) => {
      const [card] = validateProposals([entry], candidates, TODAY) ?? [];
      return card.status === "unclear" ? card.reason : "ok";
    };
    expect(reasons({ ref: "c3", kind: "SOW", count: 0 })).toBe("จำนวนต้นดูไม่ถูกต้อง");
    expect(reasons({ ref: "c3", kind: "SOW", count: 2.5 })).toBe("จำนวนต้นดูไม่ถูกต้อง");
    expect(reasons({ ref: "c2", kind: "TRANSPLANT", count: 100001 })).toBe("จำนวนต้นดูไม่ถูกต้อง");
    expect(reasons({ ref: "c3", kind: "SOW", count: "ร้อย" })).toBe("จำนวนต้นดูไม่ถูกต้อง");
    expect(reasons({ ref: "c1", kind: "HARVEST", kg: -1 })).toBe("น้ำหนักดูไม่ถูกต้อง");
    expect(reasons({ ref: "c1", kind: "HARVEST", kg: 1.2345 })).toBe("น้ำหนักดูไม่ถูกต้อง");
    expect(reasons({ ref: "c4", kind: "ROUTINE", reading: 200000 })).toBe("ค่าที่วัดดูไม่ถูกต้อง");
    expect(reasons({ ref: "c1", kind: "HARVEST", kg: 3, date: "2026-12-40" })).toBe("วันที่ดูไม่ถูกต้อง");
    expect(reasons({ ref: "c1", kind: "HARVEST", kg: 3, date: "2026-11-01" })).toBe("วันที่ดูไม่ถูกต้อง");
  });

  it("marks future dates unclear", () => {
    const [card] = validateProposals([{ ref: "c3", kind: "SOW", date: "2026-12-24" }], candidates, TODAY) ?? [];
    expect(card).toEqual({ status: "unclear", reason: "วันที่ยังมาไม่ถึง" });
  });

  it("keeps the first of a repeated ref and ignores values a kind does not take", () => {
    const cards = validateProposals(
      [
        { ref: "c5", kind: "ROUTINE", reading: 7, count: 5 },
        { ref: "c5", kind: "ROUTINE" },
      ],
      candidates,
      TODAY,
    );
    expect(cards).toEqual([
      { status: "ok", candidate: candidates[4], count: null, kg: null, reading: null, date: TODAY },
      { status: "unclear", reason: "ซ้ำกับรายการก่อนหน้า" },
    ]);
  });
});
