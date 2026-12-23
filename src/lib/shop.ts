/**
 * The Item catalogue. It lives in code; only what the farm owns and wears is stored. Prices are in Coins and
 * some Items unlock at a Level, so there is always something to work towards.
 */

export type Slot = "hat" | "shirt" | "tool" | "background";

export type Item = { id: string; slot: Slot; name: string; price: number; unlockLevel: number };

export const ITEMS: Item[] = [
  { id: "straw-hat", slot: "hat", name: "หมวกสาน", price: 60, unlockLevel: 1 },
  { id: "cap", slot: "hat", name: "หมวกแก๊ป", price: 80, unlockLevel: 2 },
  { id: "bandana", slot: "hat", name: "ผ้าโพกหัว", price: 120, unlockLevel: 4 },
  { id: "apron", slot: "shirt", name: "ผ้ากันเปื้อน", price: 100, unlockLevel: 1 },
  { id: "raincoat", slot: "shirt", name: "เสื้อกันฝน", price: 150, unlockLevel: 3 },
  { id: "overalls", slot: "shirt", name: "ชุดเอี๊ยม", price: 200, unlockLevel: 5 },
  { id: "watering-can", slot: "tool", name: "บัวรดน้ำ", price: 80, unlockLevel: 2 },
  { id: "scale", slot: "tool", name: "ตาชั่ง", price: 120, unlockLevel: 3 },
  { id: "shears", slot: "tool", name: "กรรไกรตัดผัก", price: 160, unlockLevel: 6 },
  { id: "greenhouse", slot: "background", name: "โรงเรือน", price: 200, unlockLevel: 4 },
  { id: "sunset", slot: "background", name: "แสงเย็น", price: 250, unlockLevel: 7 },
];

export const SLOT_NAME: Record<Slot, string> = {
  hat: "หมวก",
  shirt: "เสื้อ",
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

// The Farmer drawing names a few Items by a shorter word.
const LOOK_NAME: Record<string, string> = { "straw-hat": "straw", "watering-can": "can" };

/** What the Farmer drawing should wear for the equipped Items. */
export function farmerLook(equipped: Equipped) {
  const look = (id: string | null | undefined) => (id ? (LOOK_NAME[id] ?? id) : null);
  return {
    hat: look(equipped.hat) as "straw" | "cap" | "bandana" | null,
    shirt: (look(equipped.shirt) ?? "plain") as "apron" | "raincoat" | "overalls" | "plain",
    tool: look(equipped.tool) as "can" | "scale" | "shears" | null,
  };
}
