import { describe, expect, it } from "vitest";
import { openTaskItems } from "./open-tasks";
import type { Task } from "./schedule";

const names = {
  varietyName: (id: string) => ({ v1: "กรีนโอ๊ค" })[id] ?? "?",
  tableName: () => "แปลง1",
  count: (n: number) => String(n),
  kg: (kg: number) => `${kg} กก.`,
  date: (d: string) => d,
};

const sow = (dueDate: string, overdue = false): Task => ({
  kind: "SOW",
  varietyId: "v1",
  harvestWeek: "2027-01-04",
  harvestDate: "2027-01-04",
  dueDate,
  overdue,
  plants: 40,
});

describe("openTaskItems", () => {
  it("lists overdue Tasks before today's and leaves out later ones", () => {
    const items = openTaskItems(
      [sow("2026-12-23"), sow("2026-12-30"), { ...sow("2026-12-20", true), harvestWeek: "2026-12-28" }],
      "2026-12-23",
      names,
    );
    expect(items.map((i) => [i.late, i.href])).toEqual([
      [true, "/sow/v1/2026-12-28"],
      [false, "/sow/v1/2027-01-04"],
    ]);
    expect(items[1].title).toBe("เพาะ กรีนโอ๊ค");
  });

  it("gives an empty list when nothing is due", () => {
    expect(openTaskItems([], "2026-12-23", names)).toEqual([]);
  });

  it("links a harvest to its Placement and names the Table", () => {
    const [item] = openTaskItems(
      [
        {
          kind: "HARVEST",
          varietyId: "v1",
          batchId: "b1",
          placementId: "p1",
          tableId: "t1",
          harvestWeek: "2026-12-21",
          harvestDate: "2026-12-21",
          dueDate: "2026-12-23",
          overdue: false,
          plants: 20,
          expectedKg: 0.6,
        },
      ],
      "2026-12-23",
      names,
    );
    expect(item.href).toBe("/harvest/p1");
    expect(item.detail).toContain("แปลง1");
  });
});
