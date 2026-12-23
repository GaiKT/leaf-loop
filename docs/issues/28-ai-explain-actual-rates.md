---
title: AI explanation of Actual Rates
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

An "อธิบาย" button on the Actual Rates card sends the computed rates, the current settings and the impact numbers to the model. It shows two or three Thai sentences on what the change means for the farm. The answer is cached until the underlying data changes. The button is hidden when AI is off.

## Acceptance criteria

- [x] The prompt only carries numbers that were already computed, and it asks the model not to recalculate.
- [x] A failure shows "AI ไม่ว่างตอนนี้" inside the card. The rest of the page still works.
- [x] With too little data, the button is disabled with a reason.

## Blocked by

- 15-ai-client-and-connection-check
- 27-actual-rates

## Notes

- Facts: `ratesFacts` in `src/lib/rates-explain.ts` (tested): the computed rates, settings, sample sizes, and the impact of applying the rates with enough data. The prompt says not to recalculate.
- Answers are cached in memory, keyed by a hash of the facts, so the same data never asks twice and changed data asks again.
- Checked with a mock model: an answer appears under the card; with the model down the card says "AI ไม่ว่างตอนนี้ ลองใหม่อีกสักครู่" and the rest of the page works; a Variety with one Batch shows the button disabled with "ข้อมูลยังน้อย ต้องมีอย่างน้อย 3 รุ่นถึงจะอธิบายได้".
