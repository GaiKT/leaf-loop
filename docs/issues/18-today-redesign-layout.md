---
title: Rebuild Today on the new layout with first-run and empty states
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Rebuild Today to match the mockups, before quests exist.

- **Order:** the day's work first (Overdue Tasks, then today, then upcoming), then this week's kg against target, then the Tables overview. From 1024px, these sit in two columns.
- **Cards:** each one is wrapped in its own error boundary and Suspense with a matching skeleton.
- **First-run guidance:** a farm with no Tables, Varieties or Harvest Targets sees which setting is missing, with a link to it.
- **Empty day:** a day with nothing due says "วันนี้ว่าง" and shows the next upcoming work.

## Acceptance criteria

- [x] Same information as the current Today, reorganised as approved, at both widths.
- [x] A forced error in one card leaves the other cards working.
- [ ] First-run and empty-day states checked on a fresh farm. (Empty day checked on the dev farm; first-run guidance reviewed in code only, since the shared dev database has one farm that is already set up.)
- [x] Skeletons match the final layout, with no visible jump when data arrives.

## Blocked by

- 17-app-shell-navigation

## Notes

- Each card is wrapped in `CardBoundary` (Next 16 `catchError`) and its own Suspense. A real failure during development (a stale Prisma client) showed the quest card's "ส่วนนี้โหลดไม่ขึ้น" with ลองใหม่ while the week and Tables cards kept working.
- The plan is loaded once per request (`farmPlanFor`, React `cache`) however many cards ask for it.
- Built together with issues 19–21, because the quest board replaces the old task list.
