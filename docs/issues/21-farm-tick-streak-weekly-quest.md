---
title: Farm tick — close Quest Days, Streak and the Weekly Quest
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Add a route that runs the farm tick, protected by `CRON_SECRET`, and a small `cron` service in Compose that calls it every 5 minutes.

The tick runs these steps, each in its own try/catch:

- Close every past day that has not been closed yet, as a **Quest Day**: empty, complete or missed.
- On Monday, check last week. If no day in it was missed, write the Weekly Quest bonus of 50.

Rules:

- The tick is idempotent.
- Its response lists which steps ran and which failed.
- A day the tick never closed counts as empty.

Today shows the **Streak** ("ไฟ 5 วัน"). Missed days are shown calmly, in clay.

## Acceptance criteria

- [ ] Schema migration adds QuestDay (unique per farm and date).
- [ ] Unit tests:
  - Streak passes over empty days, stops at a missed day, and includes today once it is complete
  - a missing Quest Day counts as empty
  - the Weekly Quest pays only when no day was missed
  - empty history gives a Streak of 0
- [ ] Calling the tick twice changes nothing the second time.
- [ ] A wrong or missing secret gets 401 and does nothing.
- [ ] One failing step does not stop the others.
- [ ] README documents `CRON_SECRET` and the cron service.

## Blocked by

- 20-routines-and-readings
