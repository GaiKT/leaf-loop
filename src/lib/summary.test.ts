import { describe, expect, it } from "vitest";
import type { BoardRow } from "./quest-board";
import { cleanSummary, MAX_SUMMARY_LENGTH, summaryFacts, summaryMessages } from "./summary";

const rows: BoardRow[] = [
  {
    type: "task",
    key: "harvest:p1",
    kind: "HARVEST",
    title: "เก็บเกี่ยว กรีนโอ๊ค",
    detail: "โต๊ะ A · 36 ต้น · คาด 4.2 กก.",
    lateDays: 1,
    href: "/harvest/p1",
    actionLabel: "บันทึกเก็บเกี่ยว",
    editHref: null,
  },
  {
    type: "routine",
    key: "routine:r1",
    routineId: "r1",
    title: "วัด EC",
    readingLabel: "EC",
    readingUnit: "mS/cm",
    done: false,
    reading: null,
    points: null,
  },
  { type: "done", key: "sow:v:w", kind: "SOW", title: "เพาะ คอส", detail: "", result: "+10" },
];

describe("summaryFacts", () => {
  it("lists the day's work and carries the numbers as given", () => {
    const facts = summaryFacts({
      dateLabel: "พ. 23 ธ.ค.",
      rows,
      week: { expectedKg: 12.5, targetKg: 15, shortfallKg: 2.5 },
      streak: 3,
    });
    expect(facts).toEqual({
      date: "พ. 23 ธ.ค.",
      overdue: ["เก็บเกี่ยว กรีนโอ๊ค — โต๊ะ A · 36 ต้น · คาด 4.2 กก. · ช้าไป 1 วัน"],
      today: [],
      routines: ["วัด EC (จดEC)"],
      doneCount: 1,
      week: { expectedKg: 12.5, targetKg: 15, shortfallKg: 2.5 },
      streakDays: 3,
    });
  });

  it("drops an empty week", () => {
    const facts = summaryFacts({ dateLabel: "x", rows: [], week: { expectedKg: 0, targetKg: 0, shortfallKg: 0 }, streak: 0 });
    expect(facts.week).toBeNull();
  });
});

describe("summaryMessages", () => {
  it("tells the model the numbers are given and must not be recalculated", () => {
    const [system, user] = summaryMessages(summaryFacts({ dateLabel: "x", rows, week: null, streak: 0 }));
    expect(system.content).toContain("ห้ามคำนวณใหม่");
    expect(user.content).toContain("เก็บเกี่ยว กรีนโอ๊ค");
  });

  it("holds only the facts: no account fields", () => {
    const facts = summaryFacts({ dateLabel: "x", rows, week: null, streak: 0 });
    const prompt = summaryMessages(facts).map((m) => m.content).join("\n");
    expect(Object.keys(facts).sort()).toEqual(["date", "doneCount", "overdue", "routines", "streakDays", "today", "week"]);
    expect(prompt).not.toMatch(/username|grower|password/i);
  });
});

describe("cleanSummary", () => {
  it("flattens markdown and whitespace", () => {
    expect(cleanSummary("**วันนี้** มีงานค้าง\n\n- เก็บผัก")).toBe("วันนี้ มีงานค้าง - เก็บผัก");
  });

  it("gives null for nothing usable", () => {
    expect(cleanSummary(null)).toBeNull();
    expect(cleanSummary("  ** \n")).toBeNull();
  });

  it("cuts a long reply", () => {
    expect(cleanSummary("ก".repeat(1000))!.length).toBe(MAX_SUMMARY_LENGTH);
  });
});
