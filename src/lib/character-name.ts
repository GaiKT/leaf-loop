import * as z from "zod";

/** The two characters a farm can name. */
export type Character = "buddy" | "farmer";

export const NAME_MAX = 20;

/** What each character is called until the team names it. */
export const DEFAULT_NAME: Record<Character, string> = {
  buddy: "ต้นผักของฟาร์ม",
  farmer: "ชาวสวนของฟาร์ม",
};

// Control and zero-width characters, which would make a name look empty or jump lines.
const INVISIBLE = /[\p{Cc}\p{Cf}]/gu;

/**
 * A new name for a character. Spaces run together into one; a blank name (or one made only of invisible
 * characters) turns into null, which means "go back to the default". Thai combining marks count as part of
 * the character before them, so the limit counts what a person sees, not code units.
 */
export const CharacterNameSchema = z
  .string()
  .transform((s) => s.replace(INVISIBLE, "").replace(/\s+/g, " ").trim())
  .refine((s) => visibleLength(s) <= NAME_MAX, { error: `ชื่อยาวได้ไม่เกิน ${NAME_MAX} ตัวอักษร` })
  .transform((s) => (s === "" ? null : s));

/** Letters a person sees: Thai vowel and tone marks above or below a letter don't count on their own. */
export function visibleLength(s: string) {
  return [...new Intl.Segmenter("th", { granularity: "grapheme" }).segment(s)].length;
}

/** The name to show: the team's choice, or the default. */
export function characterName(who: Character, name: string | null | undefined) {
  return name ?? DEFAULT_NAME[who];
}
