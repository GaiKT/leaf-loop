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

- [x] The prompt contains no account names. The facts JSON is built by a pure, tested function.
- [x] With AI off or failing, the digest and Today both still work.
- [x] One model call per day under normal use. A "สรุปใหม่" action can refresh it.
- [x] The AI card has its own error boundary and skeleton.

## Blocked by

- 15-ai-client-and-connection-check
- 25-morning-digest-telegram

## Notes

- Facts: `summaryFacts` in `src/lib/summary.ts` (tested), built from the same quest rows as Today and the digest. Variety and Table names, counts, kg, dates and the Streak only.
- Cache: `AiSummary` (one row per farm per day). Concurrent callers share one request; after a failure, pages show "AI ไม่ว่าง" for 10 minutes instead of asking on every load. "สรุปใหม่" is ignored within 60 seconds of the last summary.
- A failed refresh keeps the earlier summary and says "AI ไม่ว่างตอนนี้ ยังใช้สรุปเดิมไปก่อน".
- Checked with a mock model: two page loads made one call; the digest reused the cached summary; with the model down, Today showed "AI ไม่ว่างตอนนี้" with "ลองอีกครั้ง" and the digest went out without the summary. The prompt contained no account names.
- Not checked yet: the real Qwen model (needs the farm's AI credentials).
