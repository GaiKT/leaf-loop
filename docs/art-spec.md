# Farm Buddy art spec

All Farm Buddy art is in-house SVG, drawn as React components in `src/components/buddy/art.tsx`. There are no image files and no third-party assets (see `CREDITS.md`). The style is the one approved with the issue 16 mockups: flat shapes, no outlines, soft round forms, one small face (two dot eyes and a smile) on the Plant Buddy and the Farmer.

Do not imitate characters or the look of existing games.

## Canvases

Each kind of art has one fixed `viewBox`. Size it with a `className` (`size-24`, `h-48`), never by changing the `viewBox`.

| Component | `viewBox` | Anchors |
|---|---|---|
| `PlantBuddy` (stage 1–5) | `0 0 120 120` | Net cup centred at x 60: sponge rim y 66–78, cup body y 76–110. Stems grow up from (60, 70). Face on the cup front at y ≈ 91. |
| `Farmer` | `0 0 160 200` | Head centre (80, 78), radius 30; hats sit on the crown at y ≈ 48; body / shirt from y 104 to 176; hands at (44, 140) and (116, 140), the right one is the tool slot; legs from y 160. |
| `ItemArt` (shop icon) | `0 0 64 64` | Item centred, about 8px padding on every side. |
| `NetCup` (quest tray) | `0 0 40 48` | Rim at the top; `fill` 0–1 fills the cup from the bottom. |
| Scene background | CSS gradient behind `Farmer` | Fills the card; the Farmer stands at the bottom centre. |

The Farmer is layered in this order, back to front: body, shirt, tool (in the hand), head, face, hat. Every Item for one slot must fit the same anchor, so any hat goes with any shirt.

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
