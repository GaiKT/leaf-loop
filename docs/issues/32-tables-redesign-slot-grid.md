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

- [ ] Pure function tested: the Slot grid model for empty, full and mixed Tables, and for zero Slots.
- [ ] The grid has a text summary for screen readers ("ใช้ 120/200 หลุม").
- [ ] Empty state for a farm with no Tables. Skeleton and error boundary in place.

## Blocked by

- 17-app-shell-navigation
