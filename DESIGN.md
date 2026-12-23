---
version: alpha
name: Leaf Loop
description: >
  A calm, outdoor-legible planting tool for small hydroponic farms, used one-handed on a phone between
  the nursery trays and the NFT tables. The page is oat paper lit by two faint washes, sage from the top
  left and honey from the bottom right. Cards float on it as round white boards with a green-tinted
  shadow, and every control is a pill. Ink is a deep forest green, never black. Moss green means "do
  this", clay means "this is late", honey means "watch out". The one typeface, Mitr, is set light for
  reading and only gets heavier where a number or an action needs it. Copy is short, casual Thai, the
  way growers talk to each other on the farm.
colors:
  canvas: "#F3F5E9"
  surface-card: "#FDFDF8"
  hairline: "#DFE6D6"
  glow-sage: "#D5EDC9"
  glow-honey: "#FCE9C2"
  ink: "#152F1F"
  ink-soft: "#455848"
  ink-faint: "#5D6E60"
  primary: "#30693B"
  primary-pressed: "#124920"
  on-primary: "#F7FAEF"
  secondary: "#AFC798"
  on-secondary: "#1A3520"
  late: "#AA5D32"
  on-late: "#FEF7F2"
  neutral: "#243928"
  on-neutral: "#F0F3E8"
  success: "#388447"
  warning: "#EBC166"
  on-warning: "#472D00"
  error: "#B6443A"
  on-error: "#FFF6F5"
  info: "#388698"
typography:
  stat:
    fontFamily: "Mitr"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0px
  headline:
    fontFamily: "Mitr"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0px
  title:
    fontFamily: "Mitr"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0px
  body:
    fontFamily: "Mitr"
    fontSize: 16px
    fontWeight: 300
    lineHeight: 1.7
    letterSpacing: 0px
  input:
    fontFamily: "Mitr"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: 0px
  label:
    fontFamily: "Mitr"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.7
    letterSpacing: 0px
  meta:
    fontFamily: "Mitr"
    fontSize: 14px
    fontWeight: 300
    lineHeight: 1.7
    letterSpacing: 0px
  hint:
    fontFamily: "Mitr"
    fontSize: 12px
    fontWeight: 300
    lineHeight: 1.7
    letterSpacing: 0px
  button:
    fontFamily: "Mitr"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0px
  button-lg:
    fontFamily: "Mitr"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0px
  tab:
    fontFamily: "Mitr"
    fontSize: 12px
    fontWeight: 300
    lineHeight: 1.4
    letterSpacing: 0px
rounded:
  field: 16px
  box: 24px
  full: 9999px
spacing:
  base: 4px
  tight: 8px
  meta-gap: 12px
  gutter: 16px
  card: 16px
  card-roomy: 20px
  section: 20px
  tab-clearance: 128px
  column: 576px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 0 16px
  button-primary-lg:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-lg}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 0 20px
  button-primary-soft:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 0 16px
  button-outline:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 0 16px
  button-ghost:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 0 16px
  button-danger:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-error}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 0 16px
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.box}"
    padding: "{spacing.card}"
  card-link:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.box}"
    padding: "{spacing.card-roomy}"
  input:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.input}"
    rounded: "{rounded.field}"
    height: 48px
    padding: 0 16px
  field-label:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  meta:
    textColor: "{colors.ink-soft}"
    typography: "{typography.meta}"
  badge:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary}"
    typography: "{typography.meta}"
    rounded: "{rounded.full}"
    padding: 0 8px
  alert-warning:
    backgroundColor: "{colors.warning}"
    textColor: "{colors.on-warning}"
    typography: "{typography.meta}"
    rounded: "{rounded.box}"
    padding: "{spacing.card}"
  alert-success:
    backgroundColor: "{colors.success}"
    textColor: "{colors.success}"
    typography: "{typography.body}"
    rounded: "{rounded.box}"
    padding: "{spacing.card}"
  alert-error:
    backgroundColor: "{colors.error}"
    textColor: "{colors.error}"
    typography: "{typography.meta}"
    rounded: "{rounded.box}"
    padding: "{spacing.card}"
  meter:
    backgroundColor: "{colors.hairline}"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    height: 10px
  header-pill:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.full}"
    padding: "{spacing.tight}"
  tab-bar:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.tab}"
    rounded: "{rounded.full}"
    padding: 6px
  tab-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary}"
    typography: "{typography.tab}"
    rounded: "{rounded.full}"
    height: 56px
  back-link:
    textColor: "{colors.primary}"
    typography: "{typography.meta}"
    height: 44px
  skeleton:
    backgroundColor: "{colors.hairline}"
    rounded: "{rounded.box}"
---

## Overview

Leaf Loop tells a grower what to do on the farm today and keeps every week's harvest on target. It is
an Operate surface: people open it many times a day, often in sunlight, with wet hands, holding a
seedling tray in the other hand. So the design is about being read at a glance and tapped without
looking twice. Brand shows up in material and colour, never in decoration that slows the task.

The visual world is a potting bench: oat paper, moss, sage leaves, terracotta clay and honey. Every
colour is mixed in OKLCH and leans green, so the page never turns grey or clinical. Shapes are soft and
round: cards are big rounded boards, and buttons, badges, tabs and the header are all pills. The only
decoration is the light itself: two blurred washes on the page, and one sage blob in the header corner.

Copy is part of the design. Thai, short, casual and direct: "ช้าไป 3 วัน", "เพาะช้า", "ข้ามรุ่นนี้".
Each screen says what happened and where to go next. Domain words come from `CONTEXT.md` and are used
the same way on every screen: โต๊ะ, หลุม, รุ่น, เป้าผลผลิต, คนในฟาร์ม.

**Key Characteristics:**
- One column, phone first, centred at most {spacing.column} wide on bigger screens.
- Floating pill header at the top and a floating pill tab bar at the bottom. Content scrolls between them.
- Green means act, clay means late, honey means a warning, red is kept for errors and destructive actions.
- Mitr everywhere, light (300) for reading, 500 for labels and actions, 600 only for the big number.
- Every date and number carries a word ("เก็บ จ. 14 ธ.ค.", "5.1 กก."). Icons are accents, never the label.
- One primary button per screen. Everything else is soft, outline or ghost.
- Motion is quick and settles without bouncing. Reduced motion is honoured everywhere.

## Colors

The theme is daisyUI's `farm` theme in `src/app/globals.css`. Token names below are roles; the daisyUI
name each maps to is given where it differs. Source values are OKLCH; hex here is the sRGB conversion.

### Brand & Accent
- **Moss** ({colors.primary} — #30693B): daisyUI `primary`. The colour of doing: primary buttons, links, the active tab, meters on track. Dark enough to carry {colors.on-primary} text at well over 4.5:1.
- **Moss pressed** ({colors.primary-pressed} — #124920): hover state for text links.
- **On moss** ({colors.on-primary} — #F7FAEF): text and icons on moss.
- **Sage** ({colors.secondary} — #AFC798): daisyUI `secondary`. Friendly fill for the account avatar, the header blob and the top of the loading bar. Never used for text.
- **On sage** ({colors.on-secondary} — #1A3520): text on sage.
- **Clay** ({colors.late} — #AA5D32): daisyUI `accent`. Means "late" and nothing else: "ช้าไป N วัน", the missed-sow badge, a late step badge. It is warm and noticeable without reading as blame, which red did.
- **On clay** ({colors.on-late} — #FEF7F2): text on solid clay.

### Surface
- **Canvas** ({colors.canvas} — #F3F5E9): daisyUI `base-200`. The page. Also the browser `theme-color`.
- **Card** ({colors.surface-card} — #FDFDF8): daisyUI `base-100`. Cards, inputs, header and tab bar (at 85–90% opacity with backdrop blur).
- **Hairline** ({colors.hairline} — #DFE6D6): daisyUI `base-300`. Input borders, the card ring, meter tracks, skeletons.
- **Sage glow** ({colors.glow-sage} — #D5EDC9) and **Honey glow** ({colors.glow-honey} — #FCE9C2): the two radial washes painted on the canvas (top left, bottom right) and fixed to the viewport. They are background only, never a fill.
- **Forest** ({colors.neutral} — #243928) with **On forest** ({colors.on-neutral} — #F0F3E8): daisyUI `neutral`. Used only as a soft tint for the "เก็บแล้ว" (closed) badge.

### Text
- **Ink** ({colors.ink} — #152F1F): daisyUI `base-content`. Body text and headings. A deep forest green, never black.
- **Soft** ({colors.ink-soft} — #455848): secondary text, dates, section headings, hints, idle tabs.
- **Faint** ({colors.ink-faint} — #5D6E60): the quietest text that is still readable.
- All three keep at least 4.5:1 on both {colors.surface-card} and {colors.canvas}. Do not add a lighter text colour: the body is already weight 300, and growers read it outdoors.

### Semantic
- **Success** ({colors.success} — #388447): the confirmation banner after a save ("บันทึกเก็บเกี่ยว 5.1 กก. แล้ว").
- **Honey** ({colors.warning} — #EBC166): warnings that need a decision, such as being short of target, sowing late, or changing the Harvest Day. Honey is light, so text on it or on its soft tint always uses **On honey** ({colors.on-warning} — #472D00). Never set honey as a text colour.
- **Error** ({colors.error} — #B6443A) with **On error** ({colors.on-error} — #FFF6F5): form errors, failed saves, delete and reset actions, and the count badge on the "ค้างอยู่" heading. Red stays rare so it still means "stop".
- **Info** ({colors.info} — #388698): defined for completeness, currently unused.

## Typography

One family: **Mitr** from Google Fonts, loaded through `next/font` with Thai and Latin subsets at
weights 300, 400, 500 and 600, and exposed as `--font-thai`. Fallback is `system-ui, sans-serif`.

| Role | Token | Size | Weight | Line height | Used for |
|---|---|---|---|---|---|
| Stat | {typography.stat} | 30px | 600 | 1.2 | The week's kg on Today |
| Headline | {typography.headline} | 24px | 500 | 1.4 | Page `h1` |
| Title | {typography.title} | 16px | 500 | 1.4 | Card titles, item names, farm name |
| Body | {typography.body} | 16px | 300 | 1.7 | Running text |
| Input | {typography.input} | 16px | 400 | 1.7 | Text in inputs and selects |
| Label | {typography.label} | 14px | 500 | 1.7 | Field labels, section headings (in {colors.ink-soft}) |
| Meta | {typography.meta} | 14px | 300 | 1.7 | Dates, counts, alerts, badges |
| Hint | {typography.hint} | 12px | 300 | 1.7 | Field hints, "Leaf Loop" over the farm name |
| Button | {typography.button} | 14px | 500 | 1 | Default buttons |
| Button large | {typography.button-lg} | 18px | 500 | 1 | The form's single submit button |
| Tab | {typography.tab} | 12px | 300 (500 when active) | 1.4 | Tab bar labels |

### Principles
- Mitr is a heavy face, so the body is set at 300 and weight is spent only where it is needed: 500 for labels, titles, buttons and `<strong>`, 600 for one number per screen.
- Thai needs air above and below its marks: body line height is 1.7, headings 1.4. Do not tighten either.
- Inputs are never smaller than 16px, or iOS Safari zooms the page when one gets focus.
- No letter spacing and no all-caps. Thai has no case, and tracking breaks the vowel and tone marks.
- Dates are always Thai short form with a weekday ("อ. 1 ธ.ค."), with the Buddhist-era year only where the year is ambiguous ("อ. 1 ธ.ค. 2569"). They are formatted by our own tables in `src/lib/dates.ts`, not `Intl`, so server and browser render the same string.
- Numbers always carry their unit: "45 หลุม", "120 ต้น", "5.1 กก.".

### Note on Font Substitutes
If Mitr cannot be used, choose a loopless, geometric Thai face with a matching Latin, such as **Prompt**
or **Kanit**, and keep the same weight mapping. They run a little lighter than Mitr, so check that
body text still reads at 300 before going lighter. Avoid looped traditional faces (Sarabun, Noto Sans
Thai Looped): they make the UI feel like a form, not a farm tool.

## Layout

The spacing scale is Tailwind's 4px unit ({spacing.base}). Below 1024px the app is a single column at
most {spacing.column} wide, centred, with a {spacing.gutter} side gutter. From 1024px a 16rem sidebar
sits on the left and the content area widens to at most 72rem with 40px side padding.

- **Page:** a stack of blocks {spacing.section} apart. The page `h1` sits under an optional back link, with a {typography.meta} line in {colors.ink-soft} below it.
- **Section:** a {typography.label} heading in {colors.ink-soft}, then a list of cards {spacing.tight} apart.
- **Card:** {spacing.card} padding, or {spacing.card-roomy} for the summary card on Today. Rows inside a card are 4–8px apart. Meta items sit in a wrapping row {spacing.meta-gap} apart.
- **Chrome (phone):** the header sticks to the top with a 12px inset. The bottom bar is fixed at the bottom, at most 448px wide, and clears the iOS home indicator with `env(safe-area-inset-bottom)`. `main` has {spacing.tab-clearance} of bottom padding so the last card can scroll clear of the bar.
- **Chrome (1024px and wider):** no header and no bottom bar. The sidebar holds the brand, the "บันทึกงาน" button, the five destinations and the Farm Buddy card, and sticks to the viewport height.
- **Forms:** one field per row, the label above the input, a hint or the error below it. The submit button is full width at the end.
- **Width from 1024px:** each page picks one of three measures, left-aligned in the content area. Record and edit forms (Sow, Transplant, Harvest, Variety, Table, Routine, Harvest Target) stop at 42rem (`lg:max-w-2xl`) so fields stay a readable length; settings lists and the Batch detail stop at 48rem (`lg:max-w-3xl`); Today, Plan, Tables, Reports and Farm Buddy use the full width in two columns or a grid. Settings splits into two columns: the farm setup and people on the left, the Morning Digest and AI on the right. Login, setup and change-password stay a centred 28rem card at every width.
- **Whitespace:** the cards and the space between them do all the grouping. There are no dividers, and cards are not nested.

## Elevation

There are three tiers, and every shadow is tinted green (hue 145), never grey.

1. **Flat:** the canvas, and soft or outline buttons sitting on a card.
2. **Card:** a 1px {colors.hairline} ring at 70%, a 1px contact shadow, and a soft 28px drop shadow pulled 16px in (`0 0 0 1px`, `0 1px 2px`, `0 12px 28px -16px`). The ring is a box-shadow, not a border, so a card can still take a border of its own. Tappable cards scale to 98.5% while pressed.
3. **Floating:** the header and tab bar. These use a larger, softer shadow (`0 10–14px 26–32px -14–16px` at 35–40%), a translucent {colors.surface-card} fill and `backdrop-blur-md`, so content blurs as it scrolls underneath.

The solid primary button has its own glow (`0 10px 20px -12px` in moss at 70%). That glow marks the one
main action on the screen; the soft variant drops it. Dropdown panels use daisyUI's default shadow.

## Components

**`button-primary`**: the single main action on a screen or card, such as "บันทึกย้ายปลูก" or "เพาะ". Solid {colors.primary}, {colors.on-primary} text, {typography.button}, {rounded.full}, 48px high, with the moss glow. The label names the step, not a generic "บันทึก". It scales to 97% while pressed. While its form submits, it is disabled with `aria-busy` and shows a spinner before the label (`SubmitButton`).

**`button-primary-lg`**: the submit button that ends a form (sow, harvest, transplant, settings, login). Same as `button-primary`, with {typography.button-lg} text, full width.

**`button-primary-soft`**: the quiet call to action. Used for tasks not due yet on Today and for save buttons in the batch edit forms, so they do not compete with the page's real primary. It is a moss tint with {colors.primary} text, {rounded.full}, 48px, and no shadow.

**`button-outline`**: a safe alternative next to the main path, such as "ข้ามรุ่นนี้" or "เลิกข้าม". {colors.surface-card} with a hairline border and {colors.ink} text, {rounded.full}, 44–48px.

**`button-ghost`**: a low-emphasis path, such as "ดู / แก้" beside a task's main button, or logout. Transparent on {colors.surface-card} with {colors.ink} text, a tint on hover, {rounded.full}, 48px.

**`button-danger`**: delete or reset, always behind a confirmation. The trigger is an outline button in {colors.error}. It opens a dropdown that says what will be lost ("รหัสเดิมของ … จะใช้ไม่ได้ทันที") and holds the solid {colors.error} confirm button, which is 44px with {colors.on-error} text. The dropdown is at most `min(16rem, 100vw - 3rem)` wide, so it never runs off a phone screen.

**`card`**: the basic container: a {colors.surface-card} board with {rounded.box} corners, {spacing.card} padding and the card-tier shadow. Late task cards are not painted red. They stay neutral and carry a {colors.late} "ช้าไป N วัน" line.

**`card-link`**: a whole card that is one link, such as the week summary or a table in the farm overview. Like `card`, but with {spacing.card-roomy} padding and the press scale. A visible text cue in {colors.primary} ("ดูแผน ›", "ดูโต๊ะ") names where it goes, for screen readers as well.

**`input`**: text, number and select fields. {colors.surface-card} fill, {colors.hairline} border, {rounded.field}, 48px high, {typography.input}. On focus the border turns {colors.primary} with a 4px moss ring at 14%. Numbers open the numeric or decimal keypad. Dates open our own calendar sheet (`DatePicker`), because the browser's date popup cannot be styled.

**`field-label`**: the {typography.label} label above every input. A {typography.hint} hint in {colors.ink-soft} sits below the input, and is replaced by the error in {colors.error} (14px) when there is one. Errors are linked to the input with `aria-describedby`.

**`meta`**: an icon followed by a short value written in words ("เก็บ จ. 14 ธ.ค."), in {typography.meta} and {colors.ink-soft}. The icons are lucide at 16px with stroke 1.8. Each step has a fixed icon: Sprout for sow, Shovel for transplant, Scissors for harvest. When a value is late it switches to {colors.late} at weight 500.

**`badge`**: a small status pill in the soft (tinted) style, {rounded.full}. Primary means on the table now, clay means not on a table yet or missed sow, neutral means harvested, and honey (solid, with an icon) means short of target. A solid {colors.error} count badge appears only next to the "ค้างอยู่" heading.

**`alert-warning`**: a soft honey box with {colors.on-warning} text, {rounded.box}, {spacing.card} padding. It warns about the consequence before the grower acts: "ช้าไป N วัน ถ้าเพาะวันนี้ จะได้เก็บ X แทน Y", or that changing the Harvest Day re-plans the farm.

**`alert-success`**: the confirmation banner on Today after a save. A soft {colors.success} box with `role="status"` and a check icon. It names what was saved ("บันทึกเก็บเกี่ยว 5.1 กก. แล้ว") and has a ghost link to view or edit what was saved. The page clears the URL parameters that triggered it as soon as it shows, so it does not reappear on refresh.

**`alert-error`**: a soft {colors.error} box for a failed save, with the reason in plain Thai.

**`meter`**: a 10px {rounded.full} bar with a {colors.hairline} track and a fill that grows in from the left. Use {colors.primary} when on track and {colors.warning} when short of target. It always has a `progressbar` role and a Thai label.

**`header-pill`**: the floating top bar on phones: the brand mark, "Leaf Loop" in {typography.hint} over the farm name in {typography.title}, and the Farm Buddy avatar. The avatar is the Plant Buddy (idling) in a 40px {colors.secondary} circle and links to the Farm Buddy page, which holds the link to Settings.

**`tab-bar`**: five slots: วันนี้, โต๊ะ, ＋, แผน, รายงาน. The bar is a floating pill with a 6px inner padding. Each tab is at least 56px tall, with a 24px icon above a {typography.tab} label.

**`plus-button`**: the 56px solid moss circle in the middle of the bar, lifted 12px out of it with a 4px canvas ring and the moss glow. It lifts a further 4px on hover and scales to 95% while pressed. It opens the record sheet.

**`sheet`**: a native modal `<dialog>` with daisyUI's `modal-bottom` on phones (rounded 2rem top corners, at most 88dvh, on {colors.canvas}) and `modal-middle` from 640px (at most 32rem wide). It traps focus, closes with Escape, the ✕ button or a tap on the backdrop, and returns focus to what opened it. Loading shows a textarea-shaped skeleton; a failed load shows `alert-error` with "ลองใหม่"; nothing open says "ไม่มีงานเปิดอยู่".

**`quick-record`**: the ＋ sheet when AI is set up ("บันทึกด่วน"). A textarea "ทำอะไรไปแล้วบ้าง" with a placeholder example, then an outline "พูด" mic button (only in a secure context with speech recognition; while listening it turns solid clay with a pulsing stop mark and "กำลังฟัง… แตะเพื่อหยุด", and mic errors show in {colors.error} under it) beside a soft "อ่านข้อความ" button (spinner and "กำลังอ่าน…" while the model reads, two card skeletons below). Then "AI เข้าใจว่า (ยังไม่บันทึก จนกว่าจะกดยืนยัน)" and one card per match, settling in: the step icon (clay tint when late), the title and detail, editable values (count, kg, Reading, and the date through `DatePicker` for Sow and Harvest), a ✕ to drop it, and a solid "ยืนยัน". A saved card swaps its form for a popping {colors.success} "บันทึกแล้ว" pill; a refused one shows the Thai reason in {colors.error} on that card only. Transplant cards hold an outline "เปิดฟอร์มย้ายปลูก (N ต้น)" link. A "ไม่แน่ใจ" card (help icon, clay) says why and offers a select of the open items. Below, a disclosure "หรือเลือกจากรายการงานวันนี้" keeps the Task links. Without AI the sheet says so in a tinted note and shows the Task links: 56px rows with the step icon, overdue first in {colors.late}.

**`sidebar`**: from 1024px. A 16rem column on a 60% {colors.surface-card} wash with a hairline right edge. Nav rows are 44px {rounded.full} pills; the active one takes the `tab-active` tint and the icon tilts slightly on hover. The Farm Buddy card sits at the bottom.

**`tab-active`**: the current tab. It has a moss tint at 12%, {colors.primary} text, weight 500, icon stroke 2.2, and `aria-current="page"`. The icon pops in from 80% scale once, without overshoot.

**`quest-board`**: Today's main card. A header with "เควสวันนี้", the Streak chip (honey tint, flame icon, "ไฟ N วันติด", hidden at 0) and one line of status: "เหลืออีก N อย่าง · ทำครบได้ +20", "ครบแล้ว ทีมได้โบนัส +20" in {colors.primary}, or "วันนี้ว่าง" instead of 0/0. Below it a tray of up to 8 net cups that fill with the share done, and the count (30px, tabular). Then the rows, separated by 50% hairlines: a 40px step icon (moss tint, clay tint when late, solid moss with a drawn check when done), title and detail, and on the right the row's action (the first open row solid, the rest soft) or its points. Late Sows of one Variety fold into one row with "เพาะช้า" per week and "ข้ามทั้ง N รุ่น". Routines with a Reading take a decimal input inline. The footer shows this week's days as dots (moss with a check when complete, clay ring when missed, moss ring for today) and "ไม่พลาดเลยทั้งสัปดาห์ +50".

**`ai-summary`**: the "สรุปเช้านี้" card at the top of Today's second column. Two or three sentences in 15px, a ghost "สรุปใหม่" button whose icon turns on hover, and a {typography.hint} footer "AI เขียนตอน HH:MM น. · ตัวเลขมาจากแผน ไม่ได้ให้ AI คิดเอง". When the model is down it says "AI ไม่ว่างตอนนี้ ตัวเลขในหน้านี้ยังถูกต้องและใช้ได้ปกติ" with "ลองอีกครั้ง". Hidden entirely when AI is not set up.

**`actual-rates`**: a card on the Variety edit page. One row per rate: a checkbox when it can be applied, the rate name, "จริง X · ตั้งไว้ Y" and on the right the sample size, a honey "ข้อมูลยังน้อย · N รุ่น" badge, or "ตรงแล้ว". Below, a tinted panel previews the change (plants to sow per week, Standing Slots, the whole farm against capacity, with a honey warning when it no longer fits) and a soft "ใช้ค่าจริงที่เลือก (N)" button that turns into a list of changes with "ยกเลิก" / "ยืนยัน". With AI on, a ghost "อธิบาย" button adds two or three sentences under a hairline.

**`chart`**: in-house SVG, no chart library. Hairline grid in {colors.hairline} with 11px {colors.ink-soft} tick labels, bars with 5px corners in {colors.primary} (met target) or {colors.warning} (short), targets as a dashed {colors.ink} mark, Reading lines 2.4px {colors.primary} with hollow dots, broken where days were skipped. A legend sits below, and every chart has a "ดูเป็นตัวเลข" disclosure with the same numbers as text. An empty axis runs 0–1, never collapses.

**`plan-calendar`**: the Plan as a month calendar in a card, Monday first, with ‹ › to change month (through `?month=`, so back works) and "เดือนนี้" when away from it. Each day shows its sow, transplant and harvest steps with the step icon in the Variety's colour: icons only on a phone, named pills from 1024px, three at most then "+n". A real Batch is filled with the Variety tint, a planned one is a dashed outline, เพาะไม่ทัน clay, ไม่รอด error. Today's number sits in a moss circle; the selected day is moss at 12% with a ring; days outside the month fade to 40%. A harvest day whose week is short or over its Slots carries a small honey warning. Tapping a day fills the day panel (below on a phone, a sticky 20rem column from 1024px): the week's kg against target on a harvest day, then each step with a link to its Batch or to sow a missed one.

**`slot-grid`**: a Table as round dots on a 3px gap, one per Slot, filled with the Variety colour of the Placement in it; free Slots are a hairline ring. 10–40 columns by size, dots at most 1.5rem. Pointing at a Placement row or its dots fades the others to 25% and scales its own to 110%. A "ใช้ X/Y หลุม · ว่าง Z" line sits above, with "เกิน N" in {colors.error} when a Table holds more plants than Slots.

**`settings-card`**: a card on Settings for one outside service, used by the Morning Digest and the AI helper. A 40px moss-tint icon, the name ("สรุปตอนเช้าทาง Telegram", "ผู้ช่วย AI") and one status line ("ส่งล่าสุด …", "เปิดอยู่ · <model>", or "ปิดอยู่ ยังไม่ได้ตั้ง…ในไฟล์ .env" when the server has no settings, which disables the controls). The Digest card adds a toggle "ส่งทุกเช้า", a time input, a soft "บันทึก" and an outline "ส่งทดสอบ"; the last failure shows as `alert-error` above them until a send succeeds. The AI card has one soft "ทดสอบการเชื่อมต่อ" that reports the result inline.

**`card-error`**: what a single card shows when it fails: its title, "ส่วนนี้โหลดไม่ขึ้น ส่วนอื่นของหน้ายังใช้ได้ตามปกติ" and a soft "ลองใหม่" button whose icon turns on hover. The rest of the page keeps working.

**`first-run`**: a numbered three-step card (Tables, Varieties, Harvest Target) for a farm that is not set up. Done steps turn solid moss and are struck through; the next step is the card's primary button.

**`timeline`**: the "ถัดไป" list under the quest: a 1px hairline down the left with a sage ring per day, the date in weight 500 and the work in {typography.meta}. Not a card.

**`level-badge`**: a small {colors.primary} pill with "N" in {typography.tab}, pinned to the lower right of the header avatar, so the Level is visible on every page. If the Level cannot be loaded, the avatar falls back to a plain Sprout icon with no badge. Reaching a new Level shows a short toast ("เลเวลอัป! ฟาร์มถึง Lv N") with the leaf burst; reduced motion keeps the toast and drops the burst.

**`buddy-card`**: the top of the Farm Buddy page. The `buddy-stage` across the card's top edge, the buddy's name with its pencil, "Lv N · <stage>", an XP `meter` toward the next Level with "อีก N XP ถึง Lv N+1", and two stat tiles below it: XP (never goes down) and Coins (what the shop spends).

**`buddy-stage`**: the idling Plant Buddy for the current stage on its scene background (a soft gradient, or the equipped background Item) with a strip of ground along the bottom, wearing the equipped hat, neck piece and tool. Art follows `docs/art-spec.md`. The same outfit is worn by the header avatar, the sidebar card and the floating buddy.

**`shop-link`**: the Farm Buddy page's way into the Shop: a bag icon on a warm round, "ร้านค้า · แต่งตัวต้นผัก", how many Coins until the cheapest unlocked Item (or that it can be bought now), and small rounds with the Items being worn.

**`shop`**: its own page (`/buddy/shop`, back link to the Farm Buddy page). A `buddy-stage` that stays in view while the Items scroll (sticky under the phone header; a 22rem column on the left from 1024px), then the Coin balance pill, slot filter chips (ทั้งหมด, หมวก, ผ้าพันคอ, เครื่องมือ, ฉากหลัง) and a two-column (three from 640px) grid of Item tiles: the Item art, its Thai name and slot, then one action. Tapping a tile's art tries the Item on the stage without spending anything; a strip under the stage says "ลองใส่ <item>" with the same action (or "ขาดอีก N เหรียญ") and a close button. Messages after buying or wearing appear in the same place. The action is the price as a soft button (greyed and disabled when Coins are short), a lock with "Lv N" when not unlocked, "ใส่" when owned, or an outline "ถอด" when worn (the tile also takes a moss border and "· ใส่อยู่"). A refused purchase shows the reason in an error-coloured strip under the stage. Empty states: "ฟาร์มยังไม่มีของสักชิ้น" when nothing is owned, "อีก N เหรียญจะซื้อ<item>ได้" naming the cheapest unlocked Item when nothing is affordable, and "ของที่เหลือยังล็อกอยู่" when every unlocked Item is owned.

**`back-link`**: a 44px-tall {colors.primary} link with a chevron, above the page title. It returns to the page the grower actually came from (Today, Tables or Plan), not a fixed parent.

**`skeleton`**: the loading state, one shape per kind of page so nothing jumps when data arrives: Today (title, the quest board and a side column from 1024px), forms (back link, title, a card of labelled 48px fields and the button), settings lists (a card of rows with a round icon), card pages (Tables, Reports, Farm Buddy in a two-column grid from 1024px), the Shop (the stage, then the filter chips and Item tiles), Plan (the month block, with the day panel beside it from 1024px) and the auth card. All in {colors.hairline} with the real corners, `role="status"` and one "กำลังโหลด…" for screen readers. A thin moss-to-clay bar at the top of the viewport shows navigation progress.

## Responsive Behavior

The app has one breakpoint, at 1024px (Tailwind `lg`). It is designed at 360px; below 1024px it centres
the same column on anything wider.

| Name | Width | Key Changes |
|---|---|---|
| Small phone | 360px | Baseline. Meta rows wrap; the farm name truncates with an ellipsis. |
| Phone | 390–430px | Same layout, more room per row. |
| Small tablet | 576–1023px | The column stops at {spacing.column} and centres; the bar stops at 448px. The canvas washes fill the rest. |
| Tablet / desktop | ≥ 1024px | Sidebar instead of header and bar; content up to 72rem, pages may use two columns. |

### Touch Targets
- Minimum 44px for any tap target (back link, outline and danger buttons, the avatar at 40px plus its surrounding padding).
- 48px for primary, soft and ghost buttons and for every input.
- 56px for tabs, which are hit by thumbs while walking.
- Buttons sit side by side only when both stay at least 44px wide at 360px. Otherwise they stack full width.

### Collapsing Strategy
- Nothing is hidden on small screens. Rows wrap (`flex-wrap`) instead of truncating, except the farm name in the header.
- Dropdowns and popovers are capped at `min(16rem, 100vw - 3rem)` and anchored to the side with room.
- Long lists stay as stacked cards. The Plan calendar keeps seven columns at every width and drops the Variety names on a phone rather than scrolling sideways.

## Known Gaps
- **Dark mode:** none. The theme is light only (`color-scheme: light`); farm use is daytime and outdoors.
- **Motion tokens:** described in prose only. The keyframes `settle` (page enter, 0.3s), `rise` (auth pages, staggered 60ms), `grow` (meters, 0.9s) and `pop` (active tab icon, 0.35s), all on an exponential ease-out, live in `globals.css` `@theme` and are not tokenized here.
- **Iconography:** lucide only, stroke 1.8 (2.2 when active), sizes 16, 20 and 24px. The only illustrations are the Plant Buddy and its Items (`docs/art-spec.md`); empty states use text and a single icon, with no art of their own.
- **Info colour:** defined in the theme but has no use yet.
- **Print and export:** not covered.
