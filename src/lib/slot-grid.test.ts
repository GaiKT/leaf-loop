import { describe, expect, it } from "vitest";
import { slotGrid } from "./slot-grid";

describe("slotGrid", () => {
  it("leaves an empty Table all free", () => {
    const grid = slotGrid(20, []);
    expect(grid.cells).toEqual(Array(20).fill(-1));
    expect(grid).toMatchObject({ used: 0, free: 20, over: 0, columns: 10 });
  });

  it("fills Slots in order by Placement, then free ones", () => {
    const grid = slotGrid(10, [{ plants: 3 }, { plants: 2 }]);
    expect(grid.cells).toEqual([0, 0, 0, 1, 1, -1, -1, -1, -1, -1]);
    expect(grid).toMatchObject({ used: 5, free: 5, over: 0 });
  });

  it("draws a full Table with no free Slots, and counts plants beyond it without extra cells", () => {
    expect(slotGrid(4, [{ plants: 4 }]).cells).toEqual([0, 0, 0, 0]);
    const over = slotGrid(4, [{ plants: 3 }, { plants: 3 }]);
    expect(over.cells).toEqual([0, 0, 0, 1]);
    expect(over).toMatchObject({ used: 6, free: 0, over: 2 });
  });

  it("handles zero Slots", () => {
    expect(slotGrid(0, [{ plants: 2 }])).toEqual({ columns: 0, cells: [], used: 2, free: 0, over: 2 });
  });

  it("uses more columns for big Tables, within limits", () => {
    expect(slotGrid(6, []).columns).toBe(6);
    expect(slotGrid(200, []).columns).toBe(23);
    expect(slotGrid(5000, []).columns).toBe(40);
  });
});
