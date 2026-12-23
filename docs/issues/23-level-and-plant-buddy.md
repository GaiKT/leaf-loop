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

- [x] Unit tests: Level at and around each boundary, the Plant Buddy stage for each Level, XP 0 gives Level 1 and the seed stage.
- [x] The art follows the spec from issue 22.
- [x] The Farm Buddy card has its own error boundary. If it fails, the header falls back to a plain icon.
- [x] Reduced motion turns off the level-up animation.

## Blocked by

- 19-points-ledger-and-daily-quest
- 22-farm-buddy-art-direction

## Notes

- Level table: `xpForLevel(n) = 100·(n−1) + 50·(n−1)(n−2)/2`, so Lv 2 at 100 XP, Lv 3 at 250, Lv 4 at 450. Stages: Lv 1 seed, 2–3 seedling, 4–6 young leaves, 7–10 full head, 11+ flowering (`src/lib/level.ts`).
- XP is the sum of positive ledger entries, so purchases never lower it.
- Level-up: the layout compares the Level now with the Level before the last 20 seconds of XP and shows a toast with the leaf burst. The global reduced-motion rule removes the burst and the pop.
- The header badge loads in a try/catch; on failure the avatar is a plain Sprout icon. The Farm Buddy page wraps the Farmer/Shop and the history in their own `CardBoundary`.
