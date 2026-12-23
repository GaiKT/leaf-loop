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

- [ ] Schema migration adds a nullable Ready Count to Batch.
- [ ] The first Transplant stores the seedlings in hand. A later Transplant of kept seedlings does not overwrite it.
- [ ] The Batch page shows the Ready Count, or "ไม่ได้บันทึก" for older Batches.
- [ ] Editing it applies the bounds above and shows a Thai error when it falls outside them.
- [ ] Undoing a write-off or a Transplant leaves the Ready Count consistent. Rules are covered by unit tests where the logic is pure.

## Blocked by

- 13-safety-net-errors-and-logging
