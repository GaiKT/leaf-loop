import { describe, expect, it } from "vitest";
import { levelFromXp, stageForLevel, xpForLevel } from "./level";
import { totals } from "./points";
import { ITEMS, buddyLook, itemById, nextAffordable, purchaseRefusal } from "./shop";

describe("Level", () => {
  it("starts at Level 1, the seed, with no XP", () => {
    expect(levelFromXp(0)).toEqual({ level: 1, intoLevel: 0, levelSize: 100, toNext: 100 });
    expect(stageForLevel(levelFromXp(0).level)).toBe(1);
  });

  it("rises 50 XP per Level", () => {
    expect([2, 3, 4, 5].map(xpForLevel)).toEqual([100, 250, 450, 700]);
  });

  it("changes exactly at each boundary", () => {
    expect(levelFromXp(99).level).toBe(1);
    expect(levelFromXp(100).level).toBe(2);
    expect(levelFromXp(249).level).toBe(2);
    expect(levelFromXp(250)).toMatchObject({ level: 3, intoLevel: 0, toNext: 200 });
  });

  it("treats bad input as no XP", () => {
    expect(levelFromXp(-5).level).toBe(1);
    expect(levelFromXp(Number.NaN).level).toBe(1);
  });

  it("grows the Plant Buddy through five stages", () => {
    expect([1, 2, 3, 4, 6, 7, 10, 11, 30].map(stageForLevel)).toEqual([1, 2, 2, 3, 3, 4, 4, 5, 5]);
  });
});

describe("Shop", () => {
  const farm = { level: 3, coins: 100, owned: new Set<string>() };

  it("refuses an Item still locked", () => {
    expect(purchaseRefusal(itemById("garland"), farm)).toBe("level");
  });
  it("refuses when Coins are short, so Coins never go below 0", () => {
    expect(purchaseRefusal(itemById("bowtie"), farm)).toBe("coins");
  });
  it("refuses an Item already owned", () => {
    expect(purchaseRefusal(itemById("scarf"), { ...farm, owned: new Set(["scarf"]) })).toBe("owned");
  });
  it("refuses an unknown Item", () => {
    expect(purchaseRefusal(itemById("dragon"), farm)).toBe("unknown");
  });
  it("allows an unlocked, affordable Item", () => {
    expect(purchaseRefusal(itemById("scarf"), farm)).toBeNull();
  });
  it("has Coins of 0 with no entries", () => {
    expect(totals([]).coins).toBe(0);
  });
  it("points at the cheapest unlocked Item and what is missing", () => {
    expect(nextAffordable({ level: 1, coins: 20, owned: new Set() })).toMatchObject({
      item: { id: "straw-hat" },
      missing: 40,
    });
    expect(nextAffordable({ level: 1, coins: 0, owned: new Set(["straw-hat", "scarf"]) })).toBeNull();
  });
  it("has a catalogue of unique ids in every slot", () => {
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length);
    expect(new Set(ITEMS.map((i) => i.slot))).toEqual(new Set(["hat", "neck", "tool", "background"]));
  });
  it("dresses the Plant Buddy in the equipped Items and leaves off anything unknown", () => {
    expect(buddyLook({ hat: "cap", neck: "scarf", tool: null, background: "sunset" })).toEqual({
      hat: "cap",
      neck: "scarf",
      tool: null,
    });
    expect(buddyLook({ hat: "scarf", neck: "apron", tool: "shears" })).toEqual({ hat: null, neck: null, tool: "shears" });
    expect(buddyLook({})).toEqual({ hat: null, neck: null, tool: null });
  });
});
