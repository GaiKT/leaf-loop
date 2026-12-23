---
title: Redesign, team quests, actual rates, morning digest and quick record
labels: [ready-for-agent]
---

# Redesign, team quests, actual rates, morning digest and quick record

Domain terms in **bold** are defined in `CONTEXT.md`. Respect `docs/adr/0001-planned-batches-are-derived.md`.
This PRD builds on `docs/prd/0001-planting-schedule-mvp.md`, which is fully shipped.

## Problem Statement

The farm now runs on Leaf Loop, but five things hold it back.

1. **Screens are dense and phone-only.** Today, Plan and Tables pack a lot into one narrow column. They are hard to scan between the nursery trays and the tables, and the owner cannot use a bigger screen to look over the whole farm.
2. **Nothing pulls people back.** Growers open the app only when they remember to. On many days there is no Sow, Transplant or Harvest at all, so the app has nothing to say. Routine work such as measuring EC and pH, or cleaning tanks, is not in the app, so nobody knows if it got done. There is nothing that feels good about finishing the day's work.
3. **The plan runs on guesses.** Every **Variety** still uses generic values (85% survival, 120 g per plant, 30 days of **Grow-out**). The farm has weeks of real results, but nothing turns them into better numbers. Survival cannot be measured at all, because the app forgets how many seedlings were in hand at **Transplant**.
4. **Growers must open the app to learn what to do.** There is no reminder, so tasks become **Overdue Tasks** quietly.
5. **Recording takes many taps with wet hands.** Every record means opening a task, then a form, then typing into fields.

The farm also has a self-hosted Qwen language model (about 35B, reachable with an API key) that could help, but nothing uses it.

## Solution

Same look, new structure, plus five additions.

- **Redesign.** Keep the visual identity in `DESIGN.md` (oat, moss, clay, honey, Mitr, pills). Rework the information architecture so each screen leads with what matters, add a wide layout for tablets and computers, and make room for the new features. The bottom bar becomes วันนี้ · โต๊ะ · ＋ · แผน · รายงาน. The ＋ opens **Quick Record**. Settings move behind the **Farm Buddy** in the header.
- **Team quests.** Today becomes a quest board. The **Daily Quest** is every **Task** due today or overdue, plus today's **Routines**. A ring shows how much is done. Finishing things earns the whole farm **XP** and **Coins**. A **Streak** counts the days in a row the Daily Quest was finished, and the **Weekly Quest** pays a bonus for a week without a missed day. The farm grows one shared **Farm Buddy**: a Farmer the team dresses with **Items** bought in the **Shop**, and a **Plant Buddy** that grows with the farm's **Level**. Nobody is ranked, because the farm works as a team.
- **Routines.** Growers define recurring chores, such as "วัด EC/pH" every morning or "ล้างถัง" every Monday. A Routine can ask for a **Reading** (a number with a unit), which becomes a log the reports can chart.
- **Actual Rates.** Each Variety shows what its recent **Closed Batches** really did (survival, grams per plant, days to Transplant, Grow-out days) next to its settings, with the effect of switching. One tap applies them. The AI can explain the change in plain Thai.
- **Morning Digest.** Every morning at the time set in Settings (06:00 by default), a Telegram bot posts the day's quest to the farm's group: tasks, routines, overdue work, this week's kg against target and the Streak. An AI-written summary sits on top when the model is available.
- **Quick Record.** The grower types or says "เก็บโต๊ะ A ได้ 8.4 โล โต๊ะ B 6 โล". The AI matches it to open Tasks and Routines and shows confirmation cards with editable values. Nothing is saved until the grower confirms.
- **Reports.** A new tab shows actual kg against target by week, grams per plant by **Table**, and the Readings over time.

The app keeps working fully when the AI is off or unreachable. The AI never does schedule arithmetic and never writes to the database by itself.

## User Stories

### Layout and navigation

1. As a Grower, I want the visual style I already know (colours, font, pill shapes), so that the redesign does not feel like a different app.
2. As a Grower on a phone, I want the bottom bar to show วันนี้, โต๊ะ, ＋, แผน and รายงาน, so that the screens I use most are one tap away.
3. As a Grower, I want the ＋ in the middle of the bar to open Quick Record from any screen, so that I can record work without hunting for the task.
4. As a Grower, I want to tap the Farm Buddy in the header to see the farm's character, Level, Coins and Shop, with a link to Settings, so that settings are still reachable while the bar stays short.
5. As a Grower on a tablet or computer, I want a sidebar and wider layouts, so that I can see more of the farm at once.
6. As a Grower on a wide screen, I want Today in two columns (the quest on one side, this week's summary, the AI summary and the Tables overview on the other), so that I can take it in at a glance.
7. As a Grower on a wide screen, I want the Plan as a grid of weeks across the page, so that I can compare weeks side by side.
8. As a Grower, I want a Table drawn as a grid of Slots coloured by what fills them, so that I can see free space without doing sums.
9. As a Grower, I want each screen to lead with the one thing I need to act on, with details below, so that dense screens are easy to scan.
10. As a Grower, I want the redesign to keep every touch target at least 44px and inputs at 16px, so that it still works with wet hands outdoors.

### Daily and weekly quests

11. As a Grower, I want Today to open with the Daily Quest and a progress ring ("วันนี้ 3/5"), so that I see at once how much is left.
12. As a Grower, I want the Daily Quest to include Overdue Tasks first, then today's Tasks, then today's Routines, so that late work is not forgotten.
13. As a Grower, I want each quest item to open the same form I use today, so that recording works the same way.
14. As a Grower, I want items I finished today to stay in the list as done, so that I can see what the team already did.
15. As a Grower, I want skipping a Sow or writing off a nursery to count as resolving that item, so that a reasonable decision doesn't leave the ring open forever.
16. As a Grower, I want a small celebration when the ring closes, so that finishing the day feels good.
17. As a Grower, I want a Streak counter ("ไฟ 5 วัน"), so that the team keeps the run going.
18. As a Grower, I want days with nothing to do to neither extend nor break the Streak, so that quiet days are not punished.
19. As a Grower, I want a Weekly Quest that pays a bonus when no day in the week was missed, so that the whole week matters, not just one day.
20. As a Grower, I want missed days shown calmly (clay, not red), so that the app nudges without blaming anyone.

### Points, Level and the Farm Buddy

21. As a Grower, I want the farm to earn 10 XP and 10 Coins for a Task done on or before its day, so that on-time work is rewarded most.
22. As a Grower, I want 3 for a late Task, so that it is still worth clearing old work.
23. As a Grower, I want 5 for a Routine, 20 for finishing the Daily Quest and 50 for the Weekly Quest, so that steady habits add up.
24. As a Grower, I want no points for kilograms harvested, so that nobody is tempted to type a bigger number.
25. As a Grower, I want each Task, Routine and quest to pay only once even if a record is undone and done again, so that the points stay honest.
26. As a Grower, I want XP to raise the farm's Level and never go down, so that progress feels permanent.
27. As a Grower, I want the Plant Buddy to grow through five stages (seed, seedling, young leaves, full head, flowering) as the Level rises, so that the farm's progress is visible.
28. As a Grower, I want to spend Coins in the Shop on Items for the Farmer (hats, shirts, tools, backgrounds), so that Coins are worth collecting.
29. As a Grower, I want some Items locked until a Level, so that there is always something to work towards.
30. As a Grower, I want to equip and swap owned Items freely, so that the team can change the Farmer's look any time.
31. As a Grower, I want the Shop to refuse a purchase the farm cannot afford or already owns, so that Coins never go negative.
32. As a Grower, I want to see the farm's recent point history (what earned what), so that I understand where the Coins came from.

### Routines and Readings

33. As a Grower, I want to add a Routine with a name and the weekdays it is due, so that recurring chores appear in the Daily Quest.
34. As a Grower, I want a Routine to optionally ask for a Reading with a label and unit (EC in mS/cm, pH), so that measurements are recorded as part of the chore.
35. As a Grower, I want to complete a Routine with one tap, or with the Reading typed in, so that it takes seconds.
36. As a Grower, I want to fix a Reading I mistyped today, so that the log stays right.
37. As a Grower, I want to pause or archive a Routine without losing its history, so that old Readings stay in the reports.
38. As a Grower, I want a Routine that was not done on its day to simply count as missed for that day, not carry over, so that the quest doesn't pile up with stale chores.

### Actual Rates

39. As a Grower, I want the Transplant form to remember how many seedlings I had in hand at the first Transplant, so that survival can be measured.
40. As a Grower, I want to correct that number on the Batch afterwards, so that a typo doesn't skew survival.
41. As a Grower, I want each Variety to show its Actual Rates from the last 6 Batches that have the data, next to the current settings, so that I can see where the plan is off.
42. As a Grower, I want each rate to show how many Batches it is based on, and to say "ข้อมูลยังน้อย" below 3, so that I don't trust thin data.
43. As a Grower, I want survival measured as seedlings in hand at the first Transplant ÷ sown, so that seedlings thrown away for lack of space don't count as deaths.
44. As a Grower, I want grams per plant measured from harvested Placements, so that the weight estimate matches my scale.
45. As a Grower, I want days from Sow to Transplant measured from my real dates, so that the nursery time matches reality.
46. As a Grower, I want Grow-out days shown as approximate, because harvests wait for the Harvest Day, so that I don't over-correct.
47. As a Grower, I want to see what switching would change (plants to sow per week, Standing Slots against Farm Capacity), so that I know the consequence before I apply it.
48. As a Grower, I want to apply all or some of the Actual Rates with one tap, so that updating the Variety is easy.
49. As a Grower, I want Batches already sown to keep their copied values when I apply new rates, so that crops in progress don't move.
50. As a Grower, I want an optional AI explanation of the Actual Rates in two or three Thai sentences, so that I understand what the numbers mean for the farm.

### Reports

51. As a Grower, I want a chart of actual kg against target for each of the last 12 weeks, per Variety, so that I can judge how we are doing.
52. As a Grower, I want grams per plant for each Table over the last 90 days, so that I can spot a Table that underperforms.
53. As a Grower, I want each Reading charted over time, so that I can link a bad week to EC or pH.
54. As a Grower, I want the reports readable on a phone and roomier on a wide screen, so that I can check them anywhere.

### Morning Digest

55. As a Grower, I want a Telegram message in the farm group every morning with today's Tasks, Routines and Overdue Tasks, so that I know the day's work before I open the app.
56. As a Grower, I want the digest to show this week's expected kg against target and the Streak, so that the team sees where it stands.
57. As a Grower, I want a short AI summary at the top of the digest when the model is available, so that the important point is the first thing I read.
58. As a Grower, I want the digest sent even when the AI is down, without the summary, so that the reminder never depends on the AI.
59. As a Grower, I want a link in the digest that opens the app, so that I can go straight to work.
60. As a Grower, I want to turn the digest on or off and choose its time in Settings, so that it fits the farm's day.
61. As a Grower, I want a "ส่งทดสอบ" button, so that I can check the bot is set up correctly.
62. As a Grower, I want at most one digest per day even if the server restarts, so that the group isn't spammed.
63. As a Grower, I want the digest to contain no account names, so that nothing personal leaves the farm.

### Quick Record

64. As a Grower, I want to type a sentence such as "เพาะกรีนโอ๊ค 100 ต้น" into Quick Record, so that I can record without finding the task.
65. As a Grower, I want a microphone button when my browser supports Thai speech input, so that I can record hands-free.
66. As a Grower, I want one sentence to produce several records ("โต๊ะ A 8.4 โล โต๊ะ B 6 โล"), so that I can report a whole round at once.
67. As a Grower, I want each understood record shown as a card with editable values, so that I can fix a misheard number.
68. As a Grower, I want nothing saved until I tap confirm on a card, so that the AI never changes the farm's records on its own.
69. As a Grower, I want confirmed cards to use the same checks as the normal forms, so that Quick Record cannot create impossible records.
70. As a Grower, I want Quick Record to complete Sows, Harvests and Routines (with Readings), so that the most common records are fast.
71. As a Grower, I want a Transplant mention to open the Transplant form already filled with the seedling count, so that choosing Tables stays a deliberate step.
72. As a Grower, I want to be asked to pick from the open items when my sentence is unclear, so that a guess never lands on the wrong Batch.
73. As a Grower, I want Quick Record to say plainly when the AI is unavailable, so that I know to use the normal forms.
74. As a Grower, I want quests and points to count the same whether I recorded through Quick Record or a form, so that the method doesn't matter.

### AI connection

75. As the farm owner, I want to point the app at our model with a base URL, API key and model name in the environment file, so that no secret is stored in the database or the code.
76. As the farm owner, I want every AI feature hidden when those settings are missing, so that the app works without a model.
77. As the farm owner, I want a connection check in Settings, so that I can see whether the model answers.
78. As the farm owner, I want prompts and replies kept out of the logs, so that farm data and growers' words are not written to disk.

### Empty states and failures

79. As a Grower, I want every list, chart and card to say something useful when it has nothing to show, with the next step to take, so that an empty screen never looks broken.
80. As a new farm with no Tables, Varieties or Harvest Targets, I want Today, Plan, Tables and Reports to point me to the setting I'm missing, so that I know how to start.
81. As a Grower, I want a day with nothing due to say "วันนี้ว่าง" and show what's coming next, so that an empty quest feels calm, not broken.
82. As a Grower, I want Reports and Actual Rates with too little data to say so, instead of drawing empty or misleading charts, so that I don't misread them.
83. As a Grower, I want an unexpected error to show a short Thai message with a "ลองใหม่" button inside the app's frame, not a blank or technical page, so that I can carry on.
84. As a Grower, I want a failing part of a screen (the AI summary, the Farm Buddy, a chart) to fail on its own while the rest of the screen still works, so that one problem doesn't take down Today.
85. As a Grower, I want a form that fails to save to keep what I typed and tell me why, so that I don't have to enter it again.
86. As a Grower, I want a lost connection while saving to say "เน็ตหลุด ลองอีกครั้ง" instead of freezing, so that I know the save didn't go through.
87. As a Grower, I want tapping a button twice, or two people recording the same Task at once, to save it once, so that records and points never double.
88. As a Grower, I want a clear message when the database can't be reached, so that I know it's the server and not me.
89. As a Grower, I want the mic to explain when permission is denied or speech isn't understood, and let me type instead, so that Quick Record still works.
90. As the farm owner, I want a failed Morning Digest retried on the next tick, up to three times a day, with the last failure and its reason shown in Settings, so that I can fix the bot.
91. As the farm owner, I want each part of the farm tick to run on its own, so that a Telegram failure doesn't stop days from being closed.
92. As the farm owner, I want errors logged with enough context to debug but with no secrets, passwords, prompts or Quick Record text, so that the logs are safe to read.

## Implementation Decisions

### Visual direction and layout
- The visual identity in `DESIGN.md` stays. The redesign changes structure, not tokens. New components (quest ring, sidebar, Slot grid, charts, Farm Buddy, Shop card, bottom sheet) are added to `DESIGN.md` as they land.
- Work starts with an audit of every current screen at phone (390px) and wide (1280px) widths, followed by mockups that the user approves before any page is rebuilt.
- One breakpoint is added at 1024px. Below it: the current single column with the five-item bottom bar. From it: a left sidebar (the same destinations plus Settings) and wider, multi-column pages.
- Charts are drawn as in-house SVG components on the existing colour roles. No chart library is added.

### Domain additions (see `CONTEXT.md`)
- **Routine**, **Reading**, **Daily Quest**, **Weekly Quest**, **Quest Day**, **Streak**, **XP**, **Coins**, **Level**, **Farm Buddy** (Farmer + Plant Buddy), **Item**, **Shop**, **Actual Rates**, **Morning Digest**, **Quick Record**.
- Quests are team-level. Which Grower completed a Task is still not recorded.

### Schema changes
- `Batch.readyCount` (nullable integer): the seedlings in hand at the first Transplant, written by Complete Transplant when nothing had been transplanted before, and editable afterwards. Older Batches stay null and are left out of survival.
- `Routine`: farm, name, the weekdays it is due (0 = Sunday … 6 = Saturday), an optional Reading label and unit, and an archived flag. Unique on (farm, name).
- `RoutineCompletion`: Routine, date, optional Reading (decimal). Unique on (Routine, date).
- `PointEntry`: an append-only ledger. Farm, a unique key per farm, an amount (positive for earnings, negative for purchases, 0 for a resolved item that pays nothing), a reason (`TASK_ON_TIME`, `TASK_LATE`, `TASK_RESOLVED`, `ROUTINE`, `DAILY_QUEST`, `WEEKLY_QUEST`, `PURCHASE`), the day it was recorded, and its timestamp. The ledger is also the record of what was resolved on a day.
- `QuestDay`: farm, date, outcome (`COMPLETE`, `MISSED`, `EMPTY`). Written once, when the day is closed. Unique on (farm, date).
- `OwnedItem`: farm, item id. Unique on (farm, item).
- `Farm` gains the equipped Item per slot, `digestEnabled`, `digestTime` (HH:MM, default 06:00), `digestLastSent` (date), and the last digest failure (when, a short reason, and today's attempt count).

### Ledger keys (one payment per thing, ever)
- Sow: `sow:<varietyId>:<harvestWeek>`. Skip Sow: the same key with amount 0 and reason `TASK_RESOLVED`.
- Transplant: `transplant:<batchId>:<recorded day>`. Nursery write-off: `writeoff:<batchId>` with amount 0.
- Harvest: `harvest:<placementId>`.
- Routine: `routine:<routineId>:<date>`.
- Daily Quest: `daily:<date>`. Weekly Quest: `weekly:<monday>`. Purchase: `buy:<itemId>`.
- An entry is written inside the same transaction as the record it pays for, and a duplicate key is ignored rather than raising an error. Undoing a record does not remove its entry. Editing a completed record never writes one.

### Points, Level and Shop rules
- A Task is on time when the day it is recorded (Bangkok) is on or before its due date. The actual date the grower enters does not count, so backdating earns nothing.
- Amounts: on-time Task 10, late Task 3, Routine 5, Daily Quest 20, Weekly Quest 50. XP and Coins rise by the same amount. XP is the sum of positive entries. Coins are the sum of all entries.
- Level comes from XP through a fixed table in code with a rising cost per Level. The Plant Buddy's stage comes from Level, five stages in all.
- The Item catalogue lives in code: id, slot (hat, shirt, tool, background), price and unlock Level. Only ownership and equipped Items are stored. A purchase is refused when the Level is too low, the Coins are short, or the Item is already owned. Any Grower may buy or equip.

### Quests
- Daily Quest items for a day = the Tasks still open whose due date is that day or earlier (from `buildSchedule`), plus the active Routines due that weekday, plus the items resolved that day (from the ledger and Routine completions). Progress is resolved ÷ total.
- The Daily Quest bonus is written the moment the last item resolves. If a new item appears later that day (for example, kept seedlings), the ring reopens and the bonus is kept.
- A scheduled **farm tick** closes days and weeks. It writes yesterday's `QuestDay`: `EMPTY` if it had no items, `COMPLETE` if all resolved, `MISSED` otherwise. On Monday it also checks last week: if no `QuestDay` in it is `MISSED`, it writes the Weekly Quest bonus. A day with no `QuestDay` row (the tick was down) counts as `EMPTY`.
- Streak = the number of `COMPLETE` days running back from yesterday (plus today if today is already complete), passing over `EMPTY` days and stopping at the first `MISSED`.
- Quests are derived, in the spirit of ADR-0001. Only the ledger, Routine completions and closed Quest Days are stored.

### Farm tick and Morning Digest
- An internal route, protected by a shared secret (`CRON_SECRET`), runs the farm tick. A small `cron` service in Compose calls it every 5 minutes. The tick is idempotent: it closes days and weeks that are not yet closed, and sends the digest once the current time has passed `digestTime` and `digestLastSent` is not today.
- The digest is built by a pure function from the schedule, the Daily Quest, the week's kg against target and the Streak. It contains Variety names, Table names, counts, kg and dates, and never account names. Telegram receives it through `sendMessage` to the chat configured by `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`, with a link built from `APP_URL`. Calls go out only; the bot reads no messages.
- The AI summary is requested with a short timeout. If it fails, the digest goes out without it.
- Settings shows on/off, the send time and "ส่งทดสอบ". The token and chat id stay in `.env`.

### AI client
- One server-only module talks to an OpenAI-compatible chat-completions endpoint configured by `AI_BASE_URL`, `AI_API_KEY` and `AI_MODEL`, plus an optional flag that turns off the model's thinking mode for speed.
- Interface: one call that returns text and one that returns an object validated against a zod schema. Both return null on a missing config, timeout, HTTP error or invalid output, after at most one retry. They never throw to the caller.
- It logs only the outcome, latency and model name, never prompts or replies.
- It sends farm data only: Variety and Table names, counts, kg, dates, and the grower's Quick Record text. It never sends account names.
- Uses: the digest summary, the Actual Rates explanation, and Quick Record parsing. The model never computes schedule numbers. Every number it describes is computed before the prompt is built.

### Actual Rates (pure)
- `actualRates(variety, batches) -> { survivalPercent, gramsPerPlant, sowToTransplantDays, growOutDays }`. Each metric returns its value, the number of Batches behind it, the current setting, and whether there is enough data (3 or more Batches).
- Each metric uses the 6 most recently sown Batches that have that metric's data. Batches with no plants that reached a Table (`LOST`) are left out of everything except survival.
  - Survival = sum of `readyCount` ÷ sum of `sownCount`, over Batches with `readyCount`.
  - Grams per plant = sum of harvested kg × 1000 ÷ sum of `plantCount`, over harvested Placements.
  - Sow-to-Transplant = median days from the sow date to the first Transplant. A suggestion keeps the germination days and puts the difference into nursery days, at least 1.
  - Grow-out = median days from Transplant to harvest per Placement, flagged as approximate.
- The impact preview reuses the schedule engine's existing plant-count and Standing Slots functions.
- Applying goes through the existing Variety update, so the snapshot rule for Active Batches holds.

### Quick Record
- Candidates: open Tasks due from the earliest overdue date through 2 days ahead, plus today's open Routines. Each gets a short reference (`c1`, `c2` …), and only these references, the kind, Variety, Table, due date and planned count or kg go into the prompt.
- The model returns a list of `{ ref, kind, count?, kg?, reading?, date? }`. Each entry is validated: the ref must exist and match its kind, numbers must be positive and within limits, and dates may not be in the future. A failure becomes "ไม่แน่ใจ" with a picker of the candidates.
- Confirming a card runs the same domain logic as the normal form. The Sow, Harvest and Routine actions are refactored so that their validation and write can be called from both entry points.
- A Transplant match opens the Transplant form prefilled with the seedling count.
- Speech uses the browser's speech recognition in `th-TH` when the page is a secure context and the API exists. Otherwise the mic is hidden, and the phone keyboard's own dictation still works. The raw text is not stored or logged.

### Empty states and failure handling
Every feature in this PRD ships with its empty, loading and error states. A screen is not done until all three exist.

- **Error boundaries.**
  - A root `global-error` and a segment error boundary for the signed-in app render a Thai message and a "ลองใหม่" button inside the app shell.
  - Every independent card on Today, Reports and the Farm Buddy page is wrapped in its own boundary and Suspense, so one failure or slow load stays inside that card.
  - Detail pages for a missing Batch, Placement, Table, Variety or Routine use not-found.
- **Server actions.** Expected failures (validation, a Table that is full, too few Coins, an Item already owned, a record already completed) return a form state with a Thai message and the typed values, following the existing pattern. Unexpected errors are caught at the action boundary, logged, and turned into a generic "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง". They never reach the client as a stack trace.
- **Client submits.** Client components that call actions catch network failures and show "เน็ตหลุด ลองอีกครั้ง". Buttons are disabled while submitting, as `SubmitButton` already does.
- **Concurrency.** Ledger keys, `RoutineCompletion` and `OwnedItem` are unique in the database, and a duplicate is treated as "already done" rather than an error. A purchase locks the farm's ledger inside its transaction, so two purchases cannot overspend.
- **Pure modules never produce NaN or Infinity.**
  - Every ratio guards a zero denominator and returns "no data" instead.
  - Empty inputs give an empty, well-formed result.
  - Charts handle no points, one point and all-zero series.
- **AI.** Every AI call degrades to null (see above). The UI shows the AI part as unavailable ("AI ไม่ว่างตอนนี้") and keeps everything else working.
- **Speech.** Permission denied, no speech and recognition errors each have a Thai message. The text box stays usable.
- **Farm tick.** Closing days, closing the week and sending the digest each run in their own try/catch. The route returns which steps ran and which failed.
- **Telegram failures.** A failed send records the reason and the attempt count and does not set `digestLastSent`, so the next tick retries, up to three attempts a day. Settings shows the last failure.
- **Logging.** One central mask module (per the global data-masking practice) provides `serializeError` and an allowlist logger. Logs never contain request bodies, passwords, tokens, the AI key, prompts, replies or Quick Record text.
- **Empty states**, each with a next step:
  - no Tables, Varieties or Harvest Targets (first-run guidance on Today, Plan, Tables and Reports)
  - nothing due today ("วันนี้ว่าง" plus upcoming work)
  - no Routines (add one)
  - no Readings yet
  - Actual Rates below 3 Batches
  - Reports with no harvests
  - Shop with nothing affordable or nothing unlocked
  - no Items owned
  - Quick Record with no open items, or nothing understood
  - digest on a day with no work
- **Loading.** New pages get skeletons shaped like the real page, following the existing `loading.tsx`.

### Testable modules (pure, no I/O)
- Quest engine: Daily Quest, Quest Day outcome, Streak, Weekly Quest.
- Points: amount for a completion, Level from XP, Plant Buddy stage, Shop purchase check.
- Actual Rates.
- Digest message builder.
- Quick Record candidate builder and reply validator.
- AI client response handling (with a stubbed fetch).
- Mask module (`serializeError`, allowlist logger).

## Testing Decisions

- A good test drives a module only through its public function, with plain input data, and asserts on the output. Tests are named after the grower-visible rule they protect (e.g. "a day with nothing to do does not break the Streak"). This follows the existing `schedule.test.ts`, `seedlings.test.ts` and `done.test.ts`.
- **Quest engine:** overdue Tasks are included; resolved items count; skip and write-off resolve; a new item reopens the ring; `EMPTY` days are passed over and `MISSED` days end the Streak; a missing Quest Day counts as `EMPTY`; the Weekly Quest pays only when no day was missed.
- **Points:** on time vs late by recorded day, backdating earns no on-time points, no points for kg, Level boundaries, Plant Buddy stages, purchase refused for Level, Coins or an Item already owned.
- **Actual Rates:** survival ignores discarded seedlings and Batches without `readyCount`, the window of 6, fewer than 3 Batches flagged, grams per plant over Placements, medians, `LOST` Batches left out, the nursery-days suggestion is at least 1.
- **Digest builder:** the order of sections, a day with no work, no summary when the AI returns null, no account names.
- **Quick Record:** unknown ref rejected, kind mismatch rejected, out-of-range and future values rejected, several records from one reply, empty reply.
- **AI client:** null on timeout, HTTP error, invalid JSON and schema mismatch; no prompt in the logs.
- **Empty and degenerate input, for every pure module:**
  - no Batches, Tasks, Routines or Readings
  - zero sown or zero plants
  - a single data point
  
  Each must give a well-formed result with no NaN or Infinity.
- **Mask module:** `serializeError` and the logger drop secrets and non-allowlisted fields, following the global data-masking reference tests.
- **Ledger idempotency:** one integration-style test against the database, if the dev setup allows it, that the same key twice leaves one entry. Otherwise covered by a manual check. The dev database is shared, so a test removes only the rows it created.
- Server actions, pages and the Telegram call are checked by hand, as in PRD 0001.

## Out of Scope

- Recording which Grower did what, per-Grower points, and leaderboards.
- Real-world rewards (money, days off, snacks) and any approval role.
- Reading Telegram messages: bot commands, and voice notes sent to the bot.
- LINE, Discord or other notification channels.
- The AI writing anything without a Grower confirming, re-planning, or computing schedule numbers.
- Plant disease diagnosis from photos.
- Commissioned illustration. The first Item set is drawn in-house as SVG; an illustrator may replace the files later against the same spec.
- Dark mode, offline use, multiple farms, languages other than Thai.
- Changing the visual identity (colours, font, shapes).

## Further Notes

- **Art spec.** Every Farmer layer and Item is an SVG on one shared `viewBox` with fixed anchors (head, body, hand, background), coloured from theme roles so one drawing can ship in several colours. The first set is about 10–12 Items plus 5 Plant Buddy stages. Do not imitate characters or the look of existing games. Any third-party asset is listed with its source and licence in a credits file; CC0 and MIT only, no NC or SA licences.
- **Model details to confirm on first connection.** That the endpoint is OpenAI-compatible, whether it supports JSON-schema output (validation runs either way), how thinking mode is turned off, and whether the model machine is on the farm LAN. If it is reached over the internet, it must be HTTPS.
- **Order of work:** 0 audit and mockups, the AI client, the mask module and logger, and error boundaries for the existing app → 1 new app shell and the Today quest board → 2 Routines, quests, points and Streak → 3 Farm Buddy and Shop → 4 farm tick and Morning Digest → 5 Actual Rates and Reports → 6 Quick Record → 7 remaining screens, `DESIGN.md`, `CONTEXT.md` and a new ADR ("the AI proposes, a Grower confirms").
- Survival data starts only once `readyCount` ships, so Actual Rates for survival will need about three weeks of new Batches before they show.
