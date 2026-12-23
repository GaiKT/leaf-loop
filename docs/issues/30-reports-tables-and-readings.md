---
title: Reports — grams per plant by Table and Readings over time
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Add two sections to Reports:

- grams per plant for each Table over the last 90 days, from harvested Placements, with Tables that have since been removed shown by their saved name
- each Routine's Readings over time, one chart per Reading

## Acceptance criteria

- [ ] Pure functions tested: a Table with no harvests is shown as no data, never NaN; gaps between Readings; a single Reading.
- [ ] Empty states for no harvests in 90 days, and for no Readings, linking to Routines.
- [ ] Each chart has its own error boundary and a text alternative.

## Blocked by

- 29-reports-kg-vs-target
- 20-routines-and-readings
