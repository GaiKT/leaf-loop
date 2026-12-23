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

- [x] Unit tests for the builder: section order; a day with no work ("วันนี้ไม่มีงาน"); an empty farm; no account names.
- [ ] A test send arrives in the group. A wrong token shows the Telegram error in Settings without crashing.
- [x] Restarting the server after a send does not send twice.
- [x] A failed send is retried and stops after three attempts that day.
- [x] README documents the bot setup and the new variables.

## Blocked by

- 21-farm-tick-streak-weekly-quest

## Notes

- Builder: `src/lib/digest.ts` (`buildDigest`, `digestDue`), tests in `digest.test.ts`. Plain text, no parse mode, cut under 4000 characters.
- Sending: `src/lib/telegram.ts`. The token is only in the request URL, which is never logged; the log carries outcome, status and duration. `TELEGRAM_API_URL` can point at a self-hosted Bot API server.
- The tick claims each attempt with a conditional update on the attempt counter before sending, so two ticks at once send one message.
- Checked against a local mock of the Bot API: a wrong token showed "token ของบอทไม่ถูกต้อง (Unauthorized)" in Settings; failed sends stopped after 3 attempts; two concurrent ticks plus a third sent once; a server restart then sent nothing more. No token in the server log.
- Not checked yet: a real send into the farm's group. It needs the farm's bot token, so the first criterion stays open until the user runs "ส่งทดสอบ".
