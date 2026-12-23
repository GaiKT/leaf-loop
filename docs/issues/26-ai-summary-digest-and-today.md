---
title: AI summary in the Morning Digest and on Today
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Build a compact JSON of the day's facts from the schedule, the quest and the week's kg. Ask the model for two or three plain Thai sentences, with a short timeout. Put the summary on top of the Morning Digest and in an AI card on Today.

Cache one summary per farm per day, so pages and the digest don't call the model every time. When the call fails, the digest goes out without the summary, and the card shows "AI ไม่ว่างตอนนี้". The prompt states that all numbers are given and must not be recalculated.

## Acceptance criteria

- [ ] The prompt contains no account names. The facts JSON is built by a pure, tested function.
- [ ] With AI off or failing, the digest and Today both still work.
- [ ] One model call per day under normal use. A "สรุปใหม่" action can refresh it.
- [ ] The AI card has its own error boundary and skeleton.

## Blocked by

- 15-ai-client-and-connection-check
- 25-morning-digest-telegram
