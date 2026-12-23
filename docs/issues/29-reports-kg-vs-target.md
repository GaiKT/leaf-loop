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

- [ ] The chart handles no data, one week and all-zero weeks without errors or broken axes.
- [ ] An empty state when nothing has been harvested yet, linking to Today.
- [ ] The chart has an accessible text alternative and its own error boundary.
- [ ] Pure data-shaping function unit tested, including empty input.

## Blocked by

- 17-app-shell-navigation
