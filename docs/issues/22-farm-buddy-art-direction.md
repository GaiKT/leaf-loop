---
title: Farm Buddy art direction — pick a style from SVG prototypes
type: HITL
labels: [ready-for-human]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Draw two or three style options for the Farmer and the five-stage Plant Buddy (seed, seedling, young leaves, full head, flowering) as in-house SVG, on the existing palette. Then fix the art spec: one shared `viewBox`, fixed anchors (head, body, hand, background), and colours from theme roles. The user picks one style.

Do not imitate characters or the look of existing games. Any third-party asset goes in a credits file, CC0 or MIT only.

## Acceptance criteria

- [ ] Two or three options, viewable side by side on a phone.
- [x] The art spec is written down (`viewBox`, anchors, palette roles, file naming).
- [x] User choice recorded in this issue.

## Blocked by

- 16-ui-audit-and-redesign-mockups

## Notes

- Choice: the style drawn in the issue 16 mockups (`/design`), which the user approved at the issue 16 sign-off. Flat shapes, no outlines, soft round forms, a small dot-eye face. The art moved to `src/components/buddy/art.tsx`.
- Side-by-side options: not drawn. The user approved the mockup style directly, so the step was skipped. Left unchecked; draw options here if the style is ever revisited.
- Spec: `docs/art-spec.md`. Credits: `CREDITS.md` (all in-house, no third-party art).
