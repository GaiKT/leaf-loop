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

- [x] Schema migration adds QuestDay (unique per farm and date).
- [x] Unit tests:
  - Streak passes over empty days, stops at a missed day, and includes today once it is complete
  - a missing Quest Day counts as empty
  - the Weekly Quest pays only when no day was missed
  - empty history gives a Streak of 0
- [x] Calling the tick twice changes nothing the second time.
- [x] A wrong or missing secret gets 401 and does nothing.
- [x] One failing step does not stop the others.
- [x] README documents `CRON_SECRET` and the cron service.

## Blocked by

- 20-routines-and-readings

## Notes

- `POST /api/tick` with `Authorization: Bearer $CRON_SECRET`; the secret is compared as SHA-256 digests with `timingSafeEqual`. The route is public to the auth proxy and checks the secret itself.
- A past day's outcome is worked out after the fact (`dayOutcome`): Tasks still open that were due by then, ledger entries due by then but resolved later, and Routines due that day without a completion make it MISSED.
- The first run closes only yesterday; after a long outage it catches up at most 30 days.
- The week is closed only when closing the days succeeded in the same run. A week with nothing to do pays nothing.
- Checked: no secret and a wrong secret got 401; two runs in a row returned the same report and wrote one Quest Day.
