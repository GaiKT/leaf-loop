---
title: Quick Record by typing, with confirmation cards
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

＋ opens Quick Record. The grower types a sentence, and the app builds the candidates:

- open Tasks from the earliest overdue date through 2 days ahead
- today's open Routines

Each candidate gets a short reference (`c1`, `c2` …). The model returns a list of `{ ref, kind, count?, kg?, reading?, date? }`, which a pure validator checks. Every valid entry becomes a card with editable values:

- **Sow, Harvest and Routine:** confirming runs the same logic as the normal form. Refactor those actions so that both entry points share it.
- **Transplant:** opens the Transplant form, prefilled with the count.
- **Unclear or invalid:** becomes "ไม่แน่ใจ", with a picker of the candidates.

Nothing is saved without a confirm. The raw text is never stored or logged. Points and quests count the same as with the forms.

Write the ADR "the AI proposes, a Grower confirms".

## Acceptance criteria

- [x] Unit tests: the candidate builder (including no candidates); the validator rejects unknown refs, kind mismatches, out-of-range values and future dates; several entries in one reply; an empty reply.
- [x] A confirmed card that fails a domain check, such as a Table that is full or a record already done, shows the Thai reason on that card. Other cards are unaffected.
- [x] With AI off, the sheet says Quick Record needs AI and links to the open Tasks.
- [x] With no open items, the sheet says "ไม่มีงานเปิดอยู่".
- [x] ADR added in `docs/adr`.

## Blocked by

- 15-ai-client-and-connection-check
- 17-app-shell-navigation
- 19-points-ledger-and-daily-quest
- 20-routines-and-readings
