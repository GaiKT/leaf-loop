# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Growers on one small NFT hydroponic farm in Thailand that sells salad greens (green oak first) by the kilogram every week. Several people work the farm and share the same app with equal permissions. They use it on their phones in the greenhouse, often in daylight, with wet hands and a seedling tray in the other hand. The farm owner also looks over the whole farm from a tablet or computer.

Their job: know what to do today (Sow, Transplant, Harvest, and routine chores), record what really happened, and keep every week's harvest on target.

## Product Purpose

Leaf Loop plans succession planting backwards from a weekly kg target and the farm's Harvest Day, tells each Grower what to do today, and records real counts and weights. Success means no empty harvest weeks, no seedlings with nowhere to go, and a plan that gets closer to reality as real results come in.

## Positioning

The plan is derived, never hand-edited: every future Batch is recalculated from the targets, and only real work is stored. Daily work is framed as a shared team quest (the whole farm earns, nobody is ranked), and an on-premise AI helps record and explain but never writes or plans by itself.

## Operating Context

- Phones on the farm network or through a Cloudflare tunnel (HTTPS); added to the home screen.
- Self-hosted on the farm's home server with Docker Compose; daily database backups.
- A self-hosted Qwen model (about 35B) for summaries, explanations and Quick Record.
- A Telegram group receives the Morning Digest.
- Domain language lives in `CONTEXT.md`; plans in `docs/prd/`.

## Capabilities and Constraints

- Shipped (PRD 0001): setup and login, Today's Tasks, Sow, Transplant and Harvest recording, a 12-week Plan with Shortfall, Tables and capacity, record edits, backups.
- Planned (PRD 0002): new app shell and wide layout, team quests with Routines, XP, Coins, Streak and a Farm Buddy, Actual Rates, Reports, Morning Digest, Quick Record by text and voice.
- Thai UI only. Mobile-first. No offline mode. Single farm.
- The AI never computes schedule numbers and never saves anything without a Grower confirming.
- Every feature ships with empty, loading and error states, and nothing may crash the app.

## Brand Commitments

- Name: Leaf Loop.
- The visual identity in `DESIGN.md` is binding: oat canvas, moss/sage/clay/honey palette, Mitr, pill shapes, green-tinted shadows. The redesign changes structure, not identity.
- Copy is short, casual Thai, the way growers talk ("ช้าไป 3 วัน", "ข้ามรุ่นนี้"); no "กรุณา".
- Missed work is shown in clay, never as blame.

## Evidence on Hand

- Real farm data lives only in the farm's own database. Mockups use synthetic data and must not be presented as real results.
- No real photography or illustration exists yet. Farm Buddy art will be drawn in-house as SVG.

## Product Principles

1. Today first: every screen says what to do next.
2. Readable at a glance, outdoors, one-handed.
3. Real numbers beat estimates; the app learns from what was recorded.
4. The team wins together; no one is ranked or blamed.
5. Nothing breaks: AI, network or server trouble degrades one part, never the whole app.

## Accessibility & Inclusion

Outdoor sunlight legibility (text at 4.5:1 or better on every surface), 44px minimum touch targets, 16px minimum inputs, and reduced motion respected throughout.
