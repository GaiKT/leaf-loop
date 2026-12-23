---
title: Level and the growing Plant Buddy
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Add a fixed Level table in code, with a rising XP cost per Level. Level comes from XP and never goes down. The Plant Buddy shows the stage for the current Level, in the header and on the Farm Buddy page, along with the XP needed for the next Level. Reaching a new Level gets a short celebration.

## Acceptance criteria

- [ ] Unit tests: Level at and around each boundary, the Plant Buddy stage for each Level, XP 0 gives Level 1 and the seed stage.
- [ ] The art follows the spec from issue 22.
- [ ] The Farm Buddy card has its own error boundary. If it fails, the header falls back to a plain icon.
- [ ] Reduced motion turns off the level-up animation.

## Blocked by

- 19-points-ledger-and-daily-quest
- 22-farm-buddy-art-direction
