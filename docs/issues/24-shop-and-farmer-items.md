---
title: Shop — buy and equip Items for the Farmer
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

The Item catalogue lives in code: id, slot (hat, shirt, tool, background), price and unlock Level. The first set is about 10–12 in-house SVG Items, following the art spec.

The Farm Buddy page gains the Farmer, wearing its equipped Items, and a Shop. A purchase:

- writes a negative ledger entry
- adds an OwnedItem
- is refused when the Level is too low, the Coins are short, or the Item is already owned

Purchases lock the farm's ledger, so two at once cannot overspend. Owned Items can be equipped and unequipped per slot.

## Acceptance criteria

- [x] Schema migration adds OwnedItem and the equipped slots on Farm.
- [x] Unit tests: the purchase check (Level, Coins, already owned); Coins never go below 0; Coins with no entries are 0.
- [x] Two quick purchases that together exceed the Coins: exactly one succeeds, and the other shows a Thai message.
- [x] Empty states: nothing affordable yet (shows the cheapest Item and how many Coins are still needed), nothing unlocked, nothing owned.
- [x] Credits file lists any third-party art.

## Blocked by

- 23-level-and-plant-buddy

## Notes

- 11 Items: 3 hats, 3 shirts, 3 tools, 2 backgrounds (`src/lib/shop.ts`). A purchase auto-equips the Item.
- `buyItem` locks the Farm row (`SELECT … FOR UPDATE`) inside the transaction, then checks Level, Coins and ownership, writes `buy:<itemId>` (negative, reason PURCHASE) and the OwnedItem.
- Checked on the dev server with 100 test Coins: clicking the 60 and 100 Coin Items in the same tick bought one; the other showed "เหรียญไม่พอ". The Farmer wore the hat; "ถอด" removed it. Test rows were deleted afterwards.
- "Nothing unlocked" cannot happen with this catalogue (two Items unlock at Lv 1); the copy for "every unlocked Item owned" covers the locked rest.
