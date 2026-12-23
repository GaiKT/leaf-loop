---
title: Plan on the new layout — a grid of weeks on wide screens
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Rebuild Plan to match the mockups. On a phone, it is a scannable list that leads with each week's Shortfall and Slot warnings. From 1024px, it becomes a grid of weeks across the page, so weeks can be compared side by side. Planned, Active, Missed and Lost Batches stay distinguishable.

## Acceptance criteria

- [x] Same information as today, reorganised as approved, at both widths.
- [x] Empty state for a farm with no Harvest Targets, linking to Settings.
- [x] Skeleton and error boundary in place.

## Blocked by

- 17-app-shell-navigation

## Notes

- `planGrid` in `src/lib/plan-grid.ts` (tested) turns the schedule's weeks into columns with totals, Slot forecast and the kinds of Batch per cell.
- Phone: one card per week from this week on, totals and "ขาด" / "หลุมไม่พอ" chips first, each Variety with its kind chips, and the Batches (dates, "ดูรุ่น", "เพาะช้า") behind "ดูรายรุ่น". Past weeks sit behind "สัปดาห์ที่ผ่านมา".
- From 1024px: the weeks × Varieties table from the mockup, with a sticky Variety column, opened scrolled to this week; the week cards follow in two or three columns.
- Variety colours come from `src/lib/variety-tone.ts`, shared with the Tables.
- Checked with test data across past, current and future weeks. Test rows were deleted.
