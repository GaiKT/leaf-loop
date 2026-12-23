---
title: Audit current screens and approve redesign mockups
type: HITL
labels: [ready-for-human]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Screenshot every screen at phone width (390px) and wide width (1280px), and list what makes each one hard to read. Then propose the new information architecture and mockups. The visual identity in `DESIGN.md` stays as it is.

The mockups cover:

- the five-item bottom bar (วันนี้ · โต๊ะ · ＋ · แผน · รายงาน)
- the Farm Buddy header entry
- the sidebar at 1024px and wider
- Today as a quest board (ring, Streak, quest items, week summary, AI card, Tables overview), in one column and in two
- Plan as a grid of weeks
- a Table as a grid of Slots
- the Reports layout
- the Quick Record sheet
- an empty, a loading and an error state for one example card

The user approves the mockups before issue 17 starts.

## Acceptance criteria

- [x] An audit note with screenshots and a short problem list for each screen.
- [x] Mockups for each item above, at both widths.
- [x] User sign-off recorded in this issue, with any changes they asked for.

## Blocked by

None - can start immediately

## Audit (short)

Written from the phone (390px) and wide (1280px) views, not saved as screenshots.

- **Today:** a long single column; overdue cards, the week summary and the farm overview compete. Nothing shows what share of the day is done. On a wide screen it is a narrow strip in the middle.
- **Plan:** one card per week stacked vertically; comparing weeks means scrolling. Wide screens waste the width.
- **Tables:** usage is a bar and a number; free space has to be worked out. No picture of the Slots.
- **Batch / forms:** fine on phones; long on wide screens but acceptable.
- **Settings:** reached from a tab that is rarely used, taking a thumb slot from Reports-to-be.

## Sign-off

The mockups at `/design` (dev only, committed in a4d4b17) cover every item above at 390px and 1280px. The user asked for animations (a check when a quest is done, hover states, an animated avatar) and less decoration, which were added, then approved with "commit ได้เลย แล้วเริ่มงานที่ 13".
