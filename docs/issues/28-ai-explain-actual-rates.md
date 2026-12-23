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

- [ ] The prompt only carries numbers that were already computed, and it asks the model not to recalculate.
- [ ] A failure shows "AI ไม่ว่างตอนนี้" inside the card. The rest of the page still works.
- [ ] With too little data, the button is disabled with a reason.

## Blocked by

- 15-ai-client-and-connection-check
- 27-actual-rates
