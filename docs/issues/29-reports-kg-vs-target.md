---
title: Reports — actual kg against target by week
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

The รายงาน tab shows actual kg against target for each of the last 12 weeks, per Variety, as an in-house SVG chart on the existing colour roles, with the numbers also available as text. It fits one column on a phone and is roomier on a wide screen.

## Acceptance criteria

- [x] The chart handles no data, one week and all-zero weeks without errors or broken axes.
- [x] An empty state when nothing has been harvested yet, linking to Today.
- [x] The chart has an accessible text alternative and its own error boundary.
- [x] Pure data-shaping function unit tested, including empty input.

## Blocked by

- 17-app-shell-navigation

## Notes

- Shaping: `kgByWeek`, `lastWeeks` and `niceMax` in `src/lib/reports.ts` (tested, including no data). Harvests count in the week of their harvest date; the target is the one in force that week, drawn as a dashed mark per week so a changed target shows.
- Chips switch between the whole farm and each Variety with a target or harvest in the window. "ดูเป็นตัวเลข" opens the same numbers as a table.
- The axis never collapses: with nothing to draw it runs 0–1.
- Checked with 10 weeks of test harvests (one week missing) and with none (empty state links to Today). Test rows were deleted.
