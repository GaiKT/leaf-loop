"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { guarded } from "@/lib/action-guard";
import { getCurrentGrower } from "@/lib/dal";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { levelFromXp } from "@/lib/level";
import { buyKey } from "@/lib/points";
import { award } from "@/lib/quest-db";
import { REFUSAL_MESSAGE, itemById, purchaseRefusal, type Slot } from "@/lib/shop";

class Rejected extends Error {
  constructor(public state: NonNullable<FormState>) {
    super("rejected");
  }
}

async function requireGrower() {
  const grower = await getCurrentGrower();
  if (!grower) redirect("/login");
  return grower;
}

const EQUIP_FIELD: Record<Slot, "equipHat" | "equipShirt" | "equipTool" | "equipBackground"> = {
  hat: "equipHat",
  shirt: "equipShirt",
  tool: "equipTool",
  background: "equipBackground",
};

/**
 * Buys an Item with the farm's Coins. The farm row is locked for the transaction, so two purchases at the
 * same moment are handled one after the other and can never overspend. A new Item is put on straight away.
 */
export const buyItem = guarded("shop.buyItem", async function buyItem(itemId: string): Promise<FormState> {
  const grower = await requireGrower();
  const item = itemById(itemId);

  try {
    await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Farm" WHERE id = ${grower.farmId} FOR UPDATE`;
      const [earned, all, owned] = await Promise.all([
        tx.pointEntry.aggregate({ where: { farmId: grower.farmId, amount: { gt: 0 } }, _sum: { amount: true } }),
        tx.pointEntry.aggregate({ where: { farmId: grower.farmId }, _sum: { amount: true } }),
        tx.ownedItem.findMany({ where: { farmId: grower.farmId }, select: { itemId: true } }),
      ]);
      const refusal = purchaseRefusal(item, {
        level: levelFromXp(earned._sum.amount ?? 0).level,
        coins: all._sum.amount ?? 0,
        owned: new Set(owned.map((o) => o.itemId)),
      });
      if (refusal || !item) throw new Rejected({ message: REFUSAL_MESSAGE[refusal ?? "unknown"] });

      await tx.ownedItem.create({ data: { farmId: grower.farmId, itemId: item.id } });
      const paid = await award(tx, grower.farmId, {
        key: buyKey(item.id),
        amount: -item.price,
        reason: "PURCHASE",
        dueDate: null,
      });
      if (!paid) throw new Rejected({ message: REFUSAL_MESSAGE.owned });
      await tx.farm.update({ where: { id: grower.farmId }, data: { [EQUIP_FIELD[item.slot]]: item.id } });
    });
  } catch (error) {
    if (error instanceof Rejected) return error.state;
    throw error;
  }

  revalidatePath("/", "layout");
  return { success: true, message: `ซื้อ${item!.name}แล้ว ใส่ให้เลย` };
});

/** Puts on an owned Item, replacing whatever was in its slot. */
export const equipItem = guarded("shop.equipItem", async function equipItem(itemId: string): Promise<FormState> {
  const grower = await requireGrower();
  const item = itemById(itemId);
  if (!item) return { message: REFUSAL_MESSAGE.unknown };
  const owned = await db.ownedItem.findUnique({ where: { farmId_itemId: { farmId: grower.farmId, itemId } } });
  if (!owned) return { message: "ฟาร์มยังไม่มีของชิ้นนี้" };
  await db.farm.update({ where: { id: grower.farmId }, data: { [EQUIP_FIELD[item.slot]]: item.id } });
  revalidatePath("/", "layout");
  return { success: true, message: `ใส่${item.name}แล้ว` };
});

/** Takes off whatever is in a slot. */
export const unequipSlot = guarded("shop.unequipSlot", async function unequipSlot(slot: Slot): Promise<FormState> {
  const grower = await requireGrower();
  if (!(slot in EQUIP_FIELD)) return { message: "ไม่พบช่องนี้" };
  await db.farm.update({ where: { id: grower.farmId }, data: { [EQUIP_FIELD[slot]]: null } });
  revalidatePath("/", "layout");
  return { success: true, message: "ถอดแล้ว" };
});
