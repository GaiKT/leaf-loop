import type { BuddyLook } from "@/components/buddy/art";

/**
 * The Item catalogue: what the Plant Buddy can wear or hold, and backgrounds. It lives in code; only what
 * the farm owns and wears is stored. Prices are in Coins and some Items unlock at a Level, so there is
 * always something to work towards.
 */

export type Slot = "hat" | "neck" | "tool" | "background";

export type Item = { id: string; slot: Slot; name: string; price: number; unlockLevel: number };

export const ITEMS: Item[] = [
  { id: "straw-hat", slot: "hat", name: "หมวกสาน", price: 60, unlockLevel: 1 },
  { id: "cap", slot: "hat", name: "หมวกแก๊ป", price: 80, unlockLevel: 2 },
  { id: "bandana", slot: "hat", name: "ผ้าโพกหัว", price: 120, unlockLevel: 4 },
  { id: "scarf", slot: "neck", name: "ผ้าพันคอ", price: 100, unlockLevel: 1 },
  { id: "bowtie", slot: "neck", name: "โบว์", price: 150, unlockLevel: 3 },
  { id: "garland", slot: "neck", name: "พวงมาลัย", price: 200, unlockLevel: 5 },
  { id: "watering-can", slot: "tool", name: "บัวรดน้ำ", price: 80, unlockLevel: 2 },
  { id: "scale", slot: "tool", name: "ตาชั่ง", price: 120, unlockLevel: 3 },
  { id: "shears", slot: "tool", name: "กรรไกรตัดผัก", price: 160, unlockLevel: 6 },
  { id: "greenhouse", slot: "background", name: "โรงเรือน", price: 200, unlockLevel: 4 },
  { id: "sunset", slot: "background", name: "แสงเย็น", price: 250, unlockLevel: 7 },
];

export const SLOT_NAME: Record<Slot, string> = {
  hat: "หมวก",
  neck: "ผ้าพันคอ",
  tool: "เครื่องมือ",
  background: "ฉากหลัง",
};

export const itemById = (id: string) => ITEMS.find((item) => item.id === id) ?? null;

export type PurchaseRefusal = "unknown" | "owned" | "level" | "coins";

/** Why a purchase can't go ahead, or null when it can. Coins can never go below 0. */
export function purchaseRefusal(
  item: Item | null,
  farm: { level: number; coins: number; owned: ReadonlySet<string> },
): PurchaseRefusal | null {
  if (!item) return "unknown";
  if (farm.owned.has(item.id)) return "owned";
  if (farm.level < item.unlockLevel) return "level";
  if (farm.coins < item.price) return "coins";
  return null;
}

export const REFUSAL_MESSAGE: Record<PurchaseRefusal, string> = {
  unknown: "ไม่พบของชิ้นนี้",
  owned: "ฟาร์มมีของชิ้นนี้แล้ว",
  level: "ยังไม่ปลดล็อก ต้องเลเวลสูงกว่านี้",
  coins: "เหรียญไม่พอ",
};

/** The cheapest unlocked Item not owned yet, and how many Coins are still missing for it. */
export function nextAffordable(farm: { level: number; coins: number; owned: ReadonlySet<string> }) {
  const candidates = ITEMS.filter((i) => !farm.owned.has(i.id) && i.unlockLevel <= farm.level).sort(
    (a, b) => a.price - b.price,
  );
  const cheapest = candidates[0];
  if (!cheapest) return null;
  return { item: cheapest, missing: Math.max(0, cheapest.price - farm.coins) };
}

export type Equipped = Partial<Record<Slot, string | null>>;

/** What the Plant Buddy drawing should wear for the equipped Items; anything unknown is left off. */
export function buddyLook(equipped: Equipped): BuddyLook {
  const pick = (slot: Slot) => {
    const id = equipped[slot];
    return id && itemById(id)?.slot === slot ? id : null;
  };
  return {
    hat: pick("hat") as BuddyLook["hat"],
    neck: pick("neck") as BuddyLook["neck"],
    tool: pick("tool") as BuddyLook["tool"],
  };
}

/** The farm row's equip columns as an Equipped. */
export function equippedOf(farm: {
  equipHat: string | null;
  equipNeck: string | null;
  equipTool: string | null;
  equipBackground: string | null;
}): Equipped {
  return { hat: farm.equipHat, neck: farm.equipNeck, tool: farm.equipTool, background: farm.equipBackground };
}
