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

- [ ] Schema migration adds OwnedItem and the equipped slots on Farm.
- [ ] Unit tests: the purchase check (Level, Coins, already owned); Coins never go below 0; Coins with no entries are 0.
- [ ] Two quick purchases that together exceed the Coins: exactly one succeeds, and the other shows a Thai message.
- [ ] Empty states: nothing affordable yet (shows the cheapest Item and how many Coins are still needed), nothing unlocked, nothing owned.
- [ ] Credits file lists any third-party art.

## Blocked by

- 23-level-and-plant-buddy
