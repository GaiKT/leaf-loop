---
title: Reports — grams per plant by Table and Readings over time
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Add two sections to Reports:

- grams per plant for each Table over the last 90 days, from harvested Placements, with Tables that have since been removed shown by their saved name
- each Routine's Readings over time, one chart per Reading

## Acceptance criteria

- [x] Pure functions tested: a Table with no harvests is shown as no data, never NaN; gaps between Readings; a single Reading.
- [x] Empty states for no harvests in 90 days, and for no Readings, linking to Routines.
- [x] Each chart has its own error boundary and a text alternative.

## Blocked by

- 29-reports-kg-vs-target
- 20-routines-and-readings

## Notes

- `gramsByTable` groups by Table, or by the saved name for a removed Table ("เลิกใช้แล้ว"); a Table with no harvests shows "ยังไม่มีเก็บ". `readingSeries` breaks the line where Readings are more than 3 days apart; a single Reading is a dot. Both tested.
- Readings cover 30 days, one chart per Routine with a Reading, archived Routines included so history stays. Each chart has a "ดูเป็นตัวเลข" list.
- Checked with test data: a removed Table, an idle Table, and a Routine with a 5-day gap. Empty states link to Tables and to Routines. Test rows were deleted.
