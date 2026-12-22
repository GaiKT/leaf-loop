import { describe, expect, it } from "vitest";
import {
  type BatchInput,
  buildSchedule,
  maxSupportableKg,
  type ScheduleInput,
  standingSlots,
  type VarietyInput,
} from "./schedule";

// Green oak: 5 days to germinate + 14 in the nursery + 30 on the Table = 49 days from Sow to Harvest.
const greenOak: VarietyInput = {
  id: "oak",
  name: "กรีนโอ๊ค",
  germinationDays: 5,
  nurseryDays: 14,
  growOutDays: 30,
  survivalPercent: 85,
  gramsPerPlant: 120,
};

// 2026-09-01 is a Tuesday; weeks run Monday to Sunday and the Harvest Day is Monday.
function input(overrides: Partial<ScheduleInput> = {}): ScheduleInput {
  return {
    harvestWeekday: 1,
    varieties: [greenOak],
    targets: [{ varietyId: "oak", effectiveWeek: "2026-08-31", kgPerWeek: 10 }],
    skippedWeeks: [],
    batches: [],
    slotCapacity: 1000,
    today: "2026-09-01",
    ...overrides,
  };
}

// Sown 2026-08-31, so it is expected on the Table from 2026-09-19 until 2026-10-19.
const sownBatch: BatchInput = {
  id: "b1",
  varietyId: "oak",
  harvestWeek: "2026-10-26",
  sowDate: "2026-08-31",
  sownCount: 99,
  status: "ACTIVE",
  nurseryRemaining: null,
  placements: [],
  germinationDays: 5,
  nurseryDays: 14,
  growOutDays: 30,
  survivalPercent: 85,
  gramsPerPlant: 120,
};

const placement = (overrides: Partial<BatchInput["placements"][number]> = {}) => ({
  id: "p1",
  tableId: "A",
  plantCount: 84,
  transplantDate: "2026-09-19",
  harvestDate: null,
  harvestKg: null,
  ...overrides,
});

const batch = (overrides: Partial<BatchInput> = {}): BatchInput => ({ ...sownBatch, ...overrides });

// ---------- Expected kilograms against the Harvest Target ----------

describe("weekly expected kilograms and Shortfall", () => {
  const weekRow = (schedule: ReturnType<typeof buildSchedule>, week: string, varietyId = "oak") =>
    schedule.weeks.find((w) => w.week === week && w.varietyId === varietyId);

  it("expects a Planned Batch to deliver its plants to transplant times the weight per plant", () => {
    const row = weekRow(buildSchedule(input()), "2026-10-26");
    expect(row).toMatchObject({ targetKg: 10, expectedKg: 10.08, actualKg: 0, shortfallKg: 0 });
    expect(row?.lines).toEqual([
      expect.objectContaining({ kind: "PLANNED", kg: 10.08, harvestDate: "2026-10-26" }),
    ]);
  });

  it("expects a sown Batch that is not transplanted yet to deliver floor(sown * survival) plants", () => {
    // Sown 2026-09-07 for the 10-26 harvest week: 50 sown -> 42 plants -> 5.04 kg from a 10 kg target.
    const schedule = buildSchedule(input({ batches: [batch({ sownCount: 50, sowDate: "2026-09-07" })] }));
    expect(weekRow(schedule, "2026-10-26")).toMatchObject({ expectedKg: 5.04, shortfallKg: 4.96 });
  });

  it("keeps a Batch sown early in the week it was planned for, harvested on that week's Harvest Day", () => {
    // Sown a week early (2026-08-31): ready 2026-10-19, but it waits for the Harvest Day of week 10-26.
    const schedule = buildSchedule(input({ batches: [batch()] }));
    expect(weekRow(schedule, "2026-10-26")).toMatchObject({ expectedKg: 10.08, shortfallKg: 0 });
    expect(weekRow(schedule, "2026-10-26")?.lines).toEqual([
      expect.objectContaining({ kind: "ACTIVE", batchId: "b1", kg: 10.08, harvestDate: "2026-10-26" }),
    ]);
    expect(weekRow(schedule, "2026-10-19")?.lines.some((l) => l.batchId === "b1")).toBe(false);
  });

  it("moves a Batch that is ready after its Harvest Day to the next Harvest Day", () => {
    // Sown 2026-09-08 for week 10-26: ready Tuesday 2026-10-27, so harvested Monday 2026-11-02.
    const schedule = buildSchedule(input({ batches: [batch({ sowDate: "2026-09-08" })] }));
    expect(weekRow(schedule, "2026-10-26")).toMatchObject({ expectedKg: 0, shortfallKg: 10 });
    const late = weekRow(schedule, "2026-11-02")?.lines.find((l) => l.batchId === "b1");
    expect(late).toMatchObject({ kind: "ACTIVE", kg: 10.08, harvestDate: "2026-11-02" });
  });

  it("counts a Planned Batch whose sow day has passed as 0 kg in its week, so the Shortfall shows", () => {
    // Week 10-19 should have been sown on 2026-08-31, the day before today.
    const row = weekRow(buildSchedule(input()), "2026-10-19");
    expect(row).toMatchObject({ targetKg: 10, expectedKg: 0, shortfallKg: 10 });
    expect(row?.lines).toEqual([
      expect.objectContaining({ kind: "MISSED", batchId: null, kg: 0, harvestDate: "2026-10-19" }),
    ]);
  });

  it("still expects a Planned Batch whose sow day is today", () => {
    const row = weekRow(buildSchedule(input({ today: "2026-08-31" })), "2026-10-19");
    expect(row).toMatchObject({ expectedKg: 10.08, shortfallKg: 0 });
    expect(row?.lines[0]).toMatchObject({ kind: "PLANNED" });
  });

  it("expects each Placement on the first Harvest Day it can make", () => {
    const schedule = buildSchedule(
      input({
        targets: [{ varietyId: "oak", effectiveWeek: "2026-10-26", kgPerWeek: 10 }],
        batches: [
          batch({
            nurseryRemaining: 0,
            placements: [
              placement({ plantCount: 60, transplantDate: "2026-09-19" }),
              placement({ id: "p2", plantCount: 24, transplantDate: "2026-09-28" }),
            ],
          }),
        ],
      }),
    );
    // p1 is ready 10-19 and waits for its planned Harvest Day, 10-26.
    expect(weekRow(schedule, "2026-10-26")?.expectedKg).toBe(7.2);
    // p2 is ready Wednesday 10-28, after that Harvest Day, so it comes off on the next one.
    const p2 = weekRow(schedule, "2026-11-02")?.lines.find((l) => l.batchId === "b1");
    expect(p2).toMatchObject({ kg: 2.88, harvestDate: "2026-11-02" });
  });

  it("uses the kilograms weighed, not the expectation, once a Placement is harvested", () => {
    const schedule = buildSchedule(
      input({
        targets: [{ varietyId: "oak", effectiveWeek: "2026-10-26", kgPerWeek: 10 }],
        batches: [
          batch({
            nurseryRemaining: 0,
            placements: [
              placement({ harvestDate: "2026-10-19", harvestKg: 9.4 }),
              placement({ id: "p2", plantCount: 15, transplantDate: "2026-09-26" }),
            ],
          }),
        ],
      }),
    );
    expect(weekRow(schedule, "2026-10-19")).toMatchObject({ actualKg: 9.4, expectedKg: 9.4 });
    // The Placement of the same Batch that is still growing lands in its own week.
    expect(weekRow(schedule, "2026-10-26")).toMatchObject({ actualKg: 0, expectedKg: 1.8 });
  });

  it("counts seedlings kept in the nursery from the day they can be transplanted", () => {
    // Moved today (2026-09-01) -> ready 2026-10-01 -> waits for the Batch's Harvest Day, 2026-10-26.
    const schedule = buildSchedule(
      input({
        targets: [],
        batches: [
          batch({
            nurseryRemaining: 15,
            placements: [placement({ harvestDate: "2026-09-01", harvestKg: 5 })],
          }),
        ],
      }),
    );
    expect(weekRow(schedule, "2026-10-26")?.expectedKg).toBe(1.8);
  });

  it("shows past weeks with the kilograms actually harvested against the target", () => {
    const schedule = buildSchedule(
      input({
        today: "2026-09-14",
        batches: [
          batch({
            status: "CLOSED",
            nurseryRemaining: 0,
            placements: [placement({ harvestDate: "2026-09-07", harvestKg: 9 })],
          }),
        ],
      }),
    );
    expect(weekRow(schedule, "2026-09-07")).toMatchObject({
      targetKg: 10,
      actualKg: 9,
      expectedKg: 9,
      shortfallKg: 1,
    });
    expect(weekRow(schedule, "2026-09-07")?.lines[0]).toMatchObject({ kind: "CLOSED", actual: true });
  });

  it("keeps a Batch whose seedlings all died in its week at 0 kg, with no Tasks", () => {
    const lost = batch({ status: "CLOSED", nurseryRemaining: 0, placements: [] });
    const schedule = buildSchedule(input({ batches: [lost] }));
    expect(weekRow(schedule, "2026-10-26")).toMatchObject({ targetKg: 10, expectedKg: 0, shortfallKg: 10 });
    expect(weekRow(schedule, "2026-10-26")?.lines).toEqual([
      expect.objectContaining({ kind: "LOST", batchId: "b1", kg: 0, harvestDate: "2026-10-26" }),
    ]);
    // It still takes its week, so no Planned Batch reappears for it.
    expect(schedule.plannedBatches.some((b) => b.harvestWeek === "2026-10-26")).toBe(false);
    expect(schedule.tasks.some((t) => "batchId" in t && t.batchId === "b1")).toBe(false);
  });

  it("shows a past week with a target and nothing harvested as a full Shortfall", () => {
    const schedule = buildSchedule(input({ today: "2026-09-14" }));
    expect(weekRow(schedule, "2026-09-07")).toMatchObject({ targetKg: 10, expectedKg: 0, shortfallKg: 10 });
  });

  it("treats a skipped week as having no target", () => {
    const schedule = buildSchedule(input({ skippedWeeks: [{ varietyId: "oak", week: "2026-10-26" }] }));
    expect(weekRow(schedule, "2026-10-26")).toBeUndefined();
  });

  it("covers four weeks back and the horizon forward, and no more", () => {
    const started = [{ varietyId: "oak", effectiveWeek: "2026-06-01", kgPerWeek: 10 }];
    const weeks = buildSchedule(input({ targets: started })).weeks.map((w) => w.week);
    expect(weeks[0]).toBe("2026-08-03");
    expect(weeks[weeks.length - 1]).toBe("2026-11-16"); // the Monday 11 weeks after this week
  });

  it("rounds kilograms to the gram so sums do not carry floating point noise", () => {
    const schedule = buildSchedule(input({ batches: [batch({ sownCount: 50, sowDate: "2026-09-07" })] }));
    expect(weekRow(schedule, "2026-10-26")?.shortfallKg).toBe(4.96);
  });
});

// ---------- Slots ----------

describe("standing Slots", () => {
  it("is plants to transplant per week times the weeks spent on the Table", () => {
    expect(standingSlots(greenOak, 10)).toBe(420); // 84 plants * ceil(30 / 7) = 5 weeks
  });

  it("rounds the weeks on the Table up", () => {
    expect(standingSlots({ ...greenOak, growOutDays: 28 }, 10)).toBe(336); // exactly 4 weeks
    expect(standingSlots({ ...greenOak, growOutDays: 29 }, 10)).toBe(420); // 4.14 -> 5 weeks
  });

  it("is 0 for a 0 kg target", () => {
    expect(standingSlots(greenOak, 0)).toBe(0);
  });
});

describe("maxSupportableKg", () => {
  it("is the most kilograms per week whose standing Slots fit in the room that is left", () => {
    expect(maxSupportableKg(greenOak, 420)).toBe(10);
    expect(maxSupportableKg(greenOak, 100)).toBe(2.4); // 20 plants a week
  });

  it("never promises more than fits", () => {
    for (const room of [1, 4, 5, 99, 421, 1000]) {
      expect(standingSlots(greenOak, maxSupportableKg(greenOak, room))).toBeLessThanOrEqual(room);
    }
  });

  it("is 0 when there is no room", () => {
    expect(maxSupportableKg(greenOak, 0)).toBe(0);
    expect(maxSupportableKg(greenOak, -10)).toBe(0);
  });
});

describe("Slot forecast", () => {
  const standing = (overrides: Partial<BatchInput["placements"][number]>) =>
    placement({ transplantDate: "2026-08-20", ...overrides });
  // Planned for week 08-31, so each Placement comes off on the first Monday on or after it is ready.
  const withPlacements = (placements: BatchInput["placements"], overrides: Partial<ScheduleInput> = {}) =>
    buildSchedule(
      input({
        targets: [],
        batches: [batch({ harvestWeek: "2026-08-31", nurseryRemaining: 0, placements })],
        ...overrides,
      }),
    );
  const peakOf = (schedule: ReturnType<typeof buildSchedule>, week: string) =>
    schedule.slotForecast.find((w) => w.week === week)?.peak;

  it("holds a Placement until its expected harvest day", () => {
    const schedule = withPlacements([standing({})]); // ready Saturday 09-19, harvested Monday 09-21
    expect(peakOf(schedule, "2026-08-31")).toBe(84);
    expect(peakOf(schedule, "2026-09-14")).toBe(84); // still there until the 21st
    expect(peakOf(schedule, "2026-09-21")).toBe(0);
  });

  it("frees the Slots on the harvest day itself", () => {
    // A Batch planned for 2026-10-26: on the Table 09-26 to 10-26. Week 10-19 is full, week 10-26 is empty.
    const schedule = buildSchedule(
      input({
        targets: [
          { varietyId: "oak", effectiveWeek: "2026-10-26", kgPerWeek: 10 },
          { varietyId: "oak", effectiveWeek: "2026-11-02", kgPerWeek: 0 },
        ],
      }),
    );
    expect(peakOf(schedule, "2026-10-19")).toBe(84);
    expect(peakOf(schedule, "2026-10-26")).toBe(0);
  });

  it("does not add two Placements that only touch on the changeover day", () => {
    const schedule = withPlacements([
      standing({}), // harvested 2026-09-21
      standing({ id: "p2", transplantDate: "2026-09-21" }), // starts the day p1 is harvested
    ]);
    expect(peakOf(schedule, "2026-09-14")).toBe(84);
    expect(peakOf(schedule, "2026-09-21")).toBe(84);
  });

  it("adds Placements that overlap", () => {
    const schedule = withPlacements([standing({}), standing({ id: "p2", transplantDate: "2026-09-01" })]);
    expect(peakOf(schedule, "2026-08-31")).toBe(168);
  });

  it("keeps an overdue Placement on the Table until it is harvested", () => {
    // Should have been harvested on 2026-08-14 but still stands there today.
    const schedule = withPlacements([standing({ transplantDate: "2026-07-15" })]);
    expect(peakOf(schedule, "2026-08-31")).toBe(84);
  });

  it("counts seedlings that have not been transplanted yet from their transplant day", () => {
    // Sown 2026-08-31: transplant 2026-09-19, ready 10-19, on the Table until its Harvest Day 2026-10-26.
    const schedule = buildSchedule(input({ targets: [], batches: [sownBatch] }));
    expect(peakOf(schedule, "2026-09-07")).toBe(0);
    expect(peakOf(schedule, "2026-09-14")).toBe(84); // from Saturday the 19th
    expect(peakOf(schedule, "2026-10-19")).toBe(84); // ready, but waiting for the Harvest Day
    expect(peakOf(schedule, "2026-10-26")).toBe(0); // freed on the 26th itself
  });

  it("leaves out a Planned Batch whose sow day has passed, the same as the weekly kilograms do", () => {
    // Week 2026-09-07 should have been sown in July and was not.
    const missedOnly = input({
      targets: [
        { varietyId: "oak", effectiveWeek: "2026-09-07", kgPerWeek: 10 },
        { varietyId: "oak", effectiveWeek: "2026-09-14", kgPerWeek: 0 },
      ],
    });
    expect(buildSchedule(missedOnly).slotForecast.every((w) => w.peak === 0)).toBe(true);

    // Once it is sown late (today, 2026-09-01) it counts: on the Table from 09-20 until the next Harvest Day.
    const sownLate = buildSchedule({
      ...missedOnly,
      batches: [batch({ harvestWeek: "2026-09-07", sowDate: "2026-09-01" })],
    });
    expect(peakOf(sownLate, "2026-09-07")).toBe(0); // still in the nursery
    expect(peakOf(sownLate, "2026-09-14")).toBe(84); // on the Table from Sunday the 20th
    expect(peakOf(sownLate, "2026-10-19")).toBe(84); // ready Tuesday 10-20, harvested Monday 10-26
    expect(peakOf(sownLate, "2026-10-26")).toBe(0);
  });

  it("counts a Planned Batch whose sow day is today", () => {
    // Week 10-19 is due to be sown today (2026-08-31): on the Table 09-19 until 10-19.
    const schedule = buildSchedule(
      input({
        today: "2026-08-31",
        targets: [
          { varietyId: "oak", effectiveWeek: "2026-10-19", kgPerWeek: 10 },
          { varietyId: "oak", effectiveWeek: "2026-10-26", kgPerWeek: 0 },
        ],
      }),
    );
    expect(peakOf(schedule, "2026-09-14")).toBe(84);
    expect(peakOf(schedule, "2026-10-19")).toBe(0);
  });

  it("flags the weeks that need more Slots than the Farm has", () => {
    const schedule = withPlacements(
      [standing({}), standing({ id: "p2", transplantDate: "2026-09-01" })],
      { slotCapacity: 150 },
    );
    expect(schedule.slotForecast.find((w) => w.week === "2026-08-31")).toMatchObject({
      peak: 168,
      capacity: 150,
      over: true,
    });
    expect(schedule.slotForecast.find((w) => w.week === "2026-09-21")?.over).toBe(false);
  });

  it("starts at the current week and runs to the horizon", () => {
    const weeks = buildSchedule(input()).slotForecast.map((w) => w.week);
    expect(weeks[0]).toBe("2026-08-31");
    expect(weeks[weeks.length - 1]).toBe("2026-11-16");
  });
});
