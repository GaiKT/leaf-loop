---
title: Tables on the new layout with a Slot grid
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Rebuild Tables and the Table detail to match the mockups. Draw each Table as a grid of its Slots, coloured by the Placement in it (by Variety, with days to harvest available), with free Slots clearly empty. Very large Tables scale the grid down rather than scrolling sideways.

## Acceptance criteria

- [x] Pure function tested: the Slot grid model for empty, full and mixed Tables, and for zero Slots.
- [x] The grid has a text summary for screen readers ("ใช้ 120/200 หลุม").
- [x] Empty state for a farm with no Tables. Skeleton and error boundary in place.

## Blocked by

- 17-app-shell-navigation

## Notes

- `slotGrid` in `src/lib/slot-grid.ts` (tested): Slots filled in order by Placement, free ones empty, plants beyond the Slots counted as "เกิน" without extra cells, zero Slots drawn as nothing. Columns grow with the Table (10–40), so a big Table shrinks its dots; small Tables cap the dot size.
- Tables page: one card per Table with the grid and its Placements (colour, Variety, plants, when to harvest). Pointing at or focusing a Placement, or one of its Slots, lights up where it sits. The grid is `aria-hidden` with a screen-reader line "ใช้ X/Y หลุม ว่าง Z หลุม".
- Table detail: the same grid on top; the detailed Placement and upcoming-Transplant sections stay.
- Checked with a test Placement that overfilled a 40-Slot Table ("เกิน 2"). Test rows were deleted.
