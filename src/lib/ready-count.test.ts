import { describe, expect, it } from "vitest";
import {
  readyCountAfterTransplant,
  readyCountBounds,
  readyCountError,
  reconcileReadyCount,
} from "./ready-count";

describe("readyCountAfterTransplant", () => {
  it("records the seedlings in hand at the first Transplant", () => {
    expect(readyCountAfterTransplant({ sownCount: 100, nurseryRemaining: null, readyCount: null }, 80)).toBe(80);
  });

  it("does not overwrite it when kept seedlings are transplanted later", () => {
    expect(readyCountAfterTransplant({ sownCount: 100, nurseryRemaining: 20, readyCount: 80 }, 15)).toBe(80);
  });

  it("leaves an older Batch without one when its kept seedlings move", () => {
    expect(readyCountAfterTransplant({ sownCount: 100, nurseryRemaining: 20, readyCount: null }, 15)).toBeNull();
  });
});

describe("readyCountBounds", () => {
  it("is at least placed plus kept and at most sown", () => {
    expect(readyCountBounds({ sownCount: 100, nurseryRemaining: 10 }, 60)).toEqual({ min: 70, max: 100 });
  });

  it("treats nothing kept as zero", () => {
    expect(readyCountBounds({ sownCount: 100, nurseryRemaining: null }, 0)).toEqual({ min: 1, max: 100 });
  });
});

describe("readyCountError", () => {
  const bounds = { min: 70, max: 100 };
  it("accepts a value inside the bounds", () => {
    expect(readyCountError(70, bounds)).toBeNull();
    expect(readyCountError(100, bounds)).toBeNull();
  });
  it("refuses below the plants accounted for", () => {
    expect(readyCountError(69, bounds)).toContain("70");
  });
  it("refuses above the sown count", () => {
    expect(readyCountError(101, bounds)).toContain("100");
  });
  it("refuses a fraction", () => {
    expect(readyCountError(80.5, bounds)).not.toBeNull();
  });
});

describe("reconcileReadyCount", () => {
  it("rises to cover plants added by an edit", () => {
    expect(reconcileReadyCount(80, 85, 100)).toBe(85);
  });
  it("falls to a corrected sown count", () => {
    expect(reconcileReadyCount(80, 60, 75)).toBe(75);
  });
  it("stays when it is already consistent", () => {
    expect(reconcileReadyCount(80, 60, 100)).toBe(80);
  });
  it("never invents one", () => {
    expect(reconcileReadyCount(null, 60, 100)).toBeNull();
  });
});
