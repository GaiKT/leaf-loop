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

- [x] Unit tests:
  - discarded seedlings don't lower survival
  - Batches without a Ready Count are skipped
  - the window of 6
  - fewer than 3 is flagged
  - medians
  - LOST Batches are left out except for survival
  - the nursery-days suggestion is at least 1
  - zero sown or zero plants gives no data, never NaN
- [x] An empty state for a Variety with no Closed Batches.
- [x] Applying shows a confirmation of what changes. Active Batches are unchanged afterwards.

## Blocked by

- 14-ready-count-at-transplant

## Notes

- Pure module `src/lib/actual-rates.ts` (tests in `actual-rates.test.ts`); `loadRatesView` adds the current target, Farm Capacity and the other Varieties' Standing Slots.
- Counts every sown Batch with the metric's data, Active or Closed: survival needs a Ready Count, grams and Grow-out need harvested Placements, Sow-to-Transplant needs a first Transplant.
- The card sits on the Variety edit page. Rates with enough data that differ from the setting are pre-ticked; the impact preview follows the ticks. "ใช้ค่าจริงที่เลือก" shows the list of changes before "ยืนยัน". The server recomputes the rates and applies only those with enough data.
- Checked on a test Variety with 3 Closed Batches: 75%, 130 g, 22 days and ~30 days matched hand calculation; applying three of the four rates changed the Variety and left the Batches' copied values unchanged. The edit form below refreshes to the new values. Test rows were deleted.
