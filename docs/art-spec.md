# Farm Buddy art spec

All Farm Buddy art is in-house SVG, drawn as React components in `src/components/buddy/art.tsx`. There are no image files and no third-party assets (see `CREDITS.md`). The style is the one approved with the issue 16 mockups: flat shapes, no outlines, soft round forms, one small face (two dot eyes and a smile) on the Plant Buddy's cup.

Do not imitate characters or the look of existing games.

## Canvases

Each kind of art has one fixed `viewBox`. Size it with a `className` (`size-24`, `h-48`), never by changing the `viewBox`.

| Component | `viewBox` | Anchors |
|---|---|---|
| `PlantBuddy` (stage 1–5) | `0 0 120 120` | Net cup centred at x 60: sponge rim y 66–78, cup body y 76–110. Stems grow up from (60, 70). Face on the cup front at y ≈ 91. |
| `ItemArt` (shop icon) | `0 0 64 64` | Item centred, about 8px padding on every side. |
| `NetCup` (quest tray) | `0 0 40 48` | Rim at the top; `fill` 0–1 fills the cup from the bottom. |
| Scene background | CSS gradient behind `PlantBuddy` (`BuddyStage`) | Fills the card; the buddy stands at the bottom centre on a strip of ground. |

## What the Plant Buddy wears

`PlantBuddy` takes a `look` (`hat`, `neck`, `tool`: Item ids). Every Item for one slot fits the same anchor, so any hat goes with any neck piece and tool, at every stage. Layered back to front: tool and its leaf arm, leaves (with the hat), sponge, cup, face, neck piece.

| Slot | Anchor |
|---|---|
| Hat | Drawn around the brim's bottom centre at (0, 0), about 48 wide and 24 tall, then placed per stage by `HAT_AT` (x, y, tilt, scale): it climbs as the plant grows, and at stage 5 tips onto the left leaves so the flower stalk shows. It sits in the swaying leaf group, so it sways with them. |
| Neck | On the cup, clear of the face (eyes y ≈ 91, smile y ≈ 97): a band round the rim (y 74–83) or something under the smile (y 98–110). |
| Tool | On the ground right of the cup (x 86–119, bottom y 110). A leaf grows from the sponge at (73, 71) to the tool's `hand` point. |

Repeated numbers (petals round a centre) are rounded constants, not `Math.cos`, so the server and the browser draw the same thing. All pieces and stages are shown together at `/design?screen=outfits`.

## Palette roles

Colours are named constants at the top of `art.tsx`, in OKLCH, and come from the app palette in `DESIGN.md`.

| Role | Constants |
|---|---|
| Plant | `LEAF`, `LEAF_DARK`, `LEAF_LIGHT` |
| Cup and sponge | `CUP`, `CUP_MESH`, `SPONGE` |
| Face and dark detail | `INK` |
| Highlights | `CREAM` |
| Warm accents (straw, brass) | `STRAW`, `STRAW_LIGHT`, `BRASS`, `RAIN` |
| Brand moss (cap, apron) | `MOSS`, `MOSS_DARK` |
| Cool accents | `WATER`, `DENIM`, `STEEL` |
| Clay | `CLAY` |

Add a new constant only when no role fits. Items should read clearly at 40px.

## Naming

- Item ids are kebab-case English nouns: `straw-hat`, `watering-can`. The id is the key in the catalogue (`src/lib/shop.ts`), in `OwnedItem.itemId`, in the `buy:<id>` ledger key and in `ItemArt`.
- The Thai name shown to growers lives only in the catalogue.
- Plant Buddy stages are numbers 1–5 (seed, seedling, young leaves, full head, flowering). Their Thai names are `STAGE_NAME` in `src/lib/level.ts`.

## Motion

Idle loops (`mk-breathe`, `mk-blink`, `mk-wear`) run only when `animate` is set. Small repeated copies stay still. The global reduced-motion rule turns all of them off.
