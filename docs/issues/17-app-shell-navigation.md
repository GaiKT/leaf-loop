---
title: New app shell — five-item bar, sidebar and Farm Buddy page
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Build the approved shell.

- **Phone:** the bottom bar becomes วันนี้ · โต๊ะ · ＋ · แผน · รายงาน. Until Quick Record exists (issue 33), ＋ opens a bottom sheet listing today's open Tasks, each linking to its form.
- **Header:** the avatar becomes the Farm Buddy entry. It opens a Farm Buddy page that, for now, shows the farm name and a link to Settings.
- **รายงาน:** a placeholder page with a friendly empty state.
- **1024px and wider:** a left sidebar with the same destinations plus Settings, and a wider content area.

Add the new components to `DESIGN.md`.

## Acceptance criteria

- [x] Every existing screen is reachable from both layouts. The active item is marked with `aria-current`.
- [x] The sheet opens and closes by keyboard and by touch, traps focus, and shows "วันนี้ไม่มีงาน" when the list is empty.
- [x] Touch targets are at least 44px and tabs at least 56px. Reduced motion is respected.
- [x] Matches the approved mockups at 390px and 1280px.

## Blocked by

- 16-ui-audit-and-redesign-mockups

## Notes

- `/batches/*` marks แผน, task forms mark วันนี้, `/change-password` marks ตั้งค่า (`sectionOf` in `components/shell/nav.ts`).
- The Plant Buddy shows stage 2 until the farm Level exists (issue 23).
- The sheet's content comes from a server action when it opens, so pages don't pay for it on every load.
