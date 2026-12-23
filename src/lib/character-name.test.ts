import { describe, expect, it } from "vitest";
import { CharacterNameSchema, NAME_MAX, characterName, visibleLength } from "./character-name";

const parse = (s: string) => CharacterNameSchema.safeParse(s);

describe("CharacterNameSchema", () => {
  it("keeps a normal name, trimmed and with spaces run together", () => {
    expect(parse("  น้อง   ผักกาด ").data).toBe("น้อง ผักกาด");
  });

  it("turns a blank name into null, meaning the default", () => {
    expect(parse("").data).toBeNull();
    expect(parse("   ").data).toBeNull();
    expect(parse("\u200b\u0007").data).toBeNull();
  });

  it("drops control and zero-width characters", () => {
    expect(parse("ผัก\u200bบุ้ง\n").data).toBe("ผักบุ้ง");
  });

  it("counts Thai letters as seen, so marks don't eat the limit", () => {
    const thai = "กุ้".repeat(NAME_MAX); // each "กุ้" is 3 code units, one letter on screen
    expect(visibleLength(thai)).toBe(NAME_MAX);
    expect(parse(thai).success).toBe(true);
    expect(parse(thai + "ก").success).toBe(false);
  });

  it("refuses a name over the limit with a Thai message", () => {
    const result = parse("a".repeat(NAME_MAX + 1));
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toContain(String(NAME_MAX));
  });
});

describe("characterName", () => {
  it("shows the team's name, or the default", () => {
    expect(characterName("buddy", "เจ้าเขียว")).toBe("เจ้าเขียว");
    expect(characterName("buddy", null)).toBe("ต้นผักของฟาร์ม");
    expect(characterName("farmer", undefined)).toBe("ชาวสวนของฟาร์ม");
  });
});
