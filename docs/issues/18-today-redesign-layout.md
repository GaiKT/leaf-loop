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

- [ ] Same information as the current Today, reorganised as approved, at both widths.
- [ ] A forced error in one card leaves the other cards working.
- [ ] First-run and empty-day states checked on a fresh farm.
- [ ] Skeletons match the final layout, with no visible jump when data arrives.

## Blocked by

- 17-app-shell-navigation
