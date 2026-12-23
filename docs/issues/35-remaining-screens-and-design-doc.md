---
title: Move remaining screens to the new layout and update DESIGN.md
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Move every remaining screen to the new layout:

- Settings and its sub-pages
- the Sow, Transplant and Harvest forms
- the Batch detail
- login, setup and change-password

Give each one its empty, loading and error states. Update `DESIGN.md` with every component added in this PRD, and the 1024px layout. Remove the "Tablet and desktop layouts" and "Data visualisation" entries from its Known Gaps.

## Acceptance criteria

- [ ] Every screen checked at 390px and 1280px.
- [ ] Every screen has a skeleton, an error state and, where it lists things, an empty state.
- [ ] `DESIGN.md` matches the shipped components. `npm run lint` and `npm test` pass.

## Blocked by

- 17-app-shell-navigation
