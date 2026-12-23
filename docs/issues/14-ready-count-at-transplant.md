---
title: Remember the Ready Count at the first Transplant
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

The Transplant form already asks how many seedlings are in hand, but the number is thrown away. Store it on the Batch as its **Ready Count** at the first Transplant (when nothing had been transplanted before). Show it on the Batch page and let growers correct it with the same checks: at least the plants already placed plus any kept in the nursery, and at most the sown count. Older Batches keep no Ready Count.

Ship this early: survival in Actual Rates (issue 27) can only be measured from Batches that have it.

## Acceptance criteria

- [x] Schema migration adds a nullable Ready Count to Batch.
- [x] The first Transplant stores the seedlings in hand. A later Transplant of kept seedlings does not overwrite it.
- [x] The Batch page shows the Ready Count, or "ไม่ได้บันทึก" for older Batches.
- [x] Editing it applies the bounds above and shows a Thai error when it falls outside them.
- [x] Undoing a write-off or a Transplant leaves the Ready Count consistent. Rules are covered by unit tests where the logic is pure.

## Blocked by

- 13-safety-net-errors-and-logging

## Notes

- Editing a Placement upwards or correcting the sown count downwards pulls a recorded Ready Count back inside its bounds (`reconcileReadyCount`). A missing Ready Count is never invented.
- Undoing a write-off only applies to Batches that never reached a Table, so they have no Ready Count. Undoing a harvest does not touch it. There is no undo for a Transplant.
- Growers can also fill in a Ready Count for an older Batch from the Batch page.
