---
title: Actual Rates on each Variety, with impact and apply
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

A pure `actualRates` module computes the **Actual Rates** for a Variety, as defined in the PRD:

- survival from Ready Count
- grams per plant from harvested Placements
- Sow-to-Transplant days as a median
- Grow-out days as an approximate median

Each metric uses the 6 most recent Batches that have that metric's data. Each one reports its sample size, and fewer than 3 Batches shows "ข้อมูลยังน้อย".

The Variety page shows each rate beside its current setting, with the impact of switching: plants to sow per week, and Standing Slots against Farm Capacity, using the existing engine functions. Growers can apply all or selected rates through the existing Variety update. Sown Batches keep their copied values.

## Acceptance criteria

- [ ] Unit tests:
  - discarded seedlings don't lower survival
  - Batches without a Ready Count are skipped
  - the window of 6
  - fewer than 3 is flagged
  - medians
  - LOST Batches are left out except for survival
  - the nursery-days suggestion is at least 1
  - zero sown or zero plants gives no data, never NaN
- [ ] An empty state for a Variety with no Closed Batches.
- [ ] Applying shows a confirmation of what changes. Active Batches are unchanged afterwards.

## Blocked by

- 14-ready-count-at-transplant
