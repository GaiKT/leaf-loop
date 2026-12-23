---
title: Routines with optional Readings in the Daily Quest
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Growers can manage **Routines** in Settings: add, edit, pause and archive. A Routine has a name, the weekdays it is due, and an optional **Reading** label and unit.

Today's Routines join the Daily Quest. Completing one takes a single tap, or a tap with the Reading typed in, and earns 5. A Reading recorded today can be corrected the same day. A Routine not done on its day counts as missed for that day and does not carry over. Archived Routines keep their history.

## Acceptance criteria

- [ ] Schema migration adds Routine and RoutineCompletion (unique per Routine and date).
- [ ] Unit tests: the Routines due on a given weekday; paused and archived Routines are excluded; a Routine missed yesterday is not in today's quest.
- [ ] Invalid Readings (empty when required, not a number, out of range) show Thai field errors and keep the input.
- [ ] Empty states: no Routines yet (with an add button), and no Readings yet.
- [ ] Completing the same Routine twice on one day gives one completion and one ledger entry.

## Blocked by

- 19-points-ledger-and-daily-quest
