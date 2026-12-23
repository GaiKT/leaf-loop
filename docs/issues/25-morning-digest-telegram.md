---
title: Morning Digest to the farm's Telegram group
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

A pure builder writes the **Morning Digest**, in this order:

- today's Overdue Tasks, Tasks and Routines
- this week's expected kg against target
- the Streak
- a link to the app (`APP_URL`)

The farm tick sends it to `TELEGRAM_CHAT_ID` with `TELEGRAM_BOT_TOKEN` once the time has passed `digestTime` and it has not been sent today.

If the send fails, the tick records the reason and the attempt count, and retries on the next ticks, up to three times a day. Settings shows on/off, the send time (default 06:00), "ส่งทดสอบ" and the last failure. No account names are ever included.

## Acceptance criteria

- [ ] Unit tests for the builder: section order; a day with no work ("วันนี้ไม่มีงาน"); an empty farm; no account names.
- [ ] A test send arrives in the group. A wrong token shows the Telegram error in Settings without crashing.
- [ ] Restarting the server after a send does not send twice.
- [ ] A failed send is retried and stops after three attempts that day.
- [ ] README documents the bot setup and the new variables.

## Blocked by

- 21-farm-tick-streak-weekly-quest
