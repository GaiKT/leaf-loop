---
title: Points ledger and the Daily Quest ring for Tasks
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Add the append-only point ledger and the Daily Quest for **Tasks**.

**Ledger and payouts**
- Completing a Sow, Transplant or Harvest writes one ledger entry in the same transaction, keyed as in the PRD.
- Payouts: 10 when recorded on or before the due date (by the day of recording in Bangkok), 3 when late.
- Skip Sow and nursery write-off write a 0-point resolving entry.
- A duplicate key is treated as already done. Undo removes nothing. Editing a completed record never earns.

**Today**
- Today opens with the Daily Quest ring ("วันนี้ 3/5"). Its items are the open Tasks due today or earlier, plus the items resolved today, shown as done.
- When the ring closes, the farm earns the Daily Quest bonus of 20, with a short celebration that respects reduced motion.

**Farm Buddy page**
- Shows the farm's XP, Coins and a recent point history.

## Acceptance criteria

- [ ] Pure points module, unit tested:
  - on time vs late by day of recording
  - backdated dates earn no on-time points
  - no points for kg
  - empty input gives zero
- [ ] Pure quest engine, unit tested:
  - overdue items are included
  - resolved items count
  - skip and write-off resolve
  - a new item reopens the ring and keeps the bonus
  - empty input gives an empty quest, not NaN
- [ ] The same Task recorded twice, by a double tap or by two phones, gives one entry.
- [ ] A ring with no items shows "วันนี้ว่าง" instead of 0/0.
- [ ] If the ledger write fails, the record itself still saves or rolls back cleanly, and never half-saves.

## Blocked by

- 18-today-redesign-layout
