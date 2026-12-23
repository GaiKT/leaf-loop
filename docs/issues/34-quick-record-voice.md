---
title: Quick Record by voice
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

When the page is a secure context and the browser supports speech recognition, Quick Record shows a mic button. Speech in `th-TH` fills the text box, and the grower can edit it before sending. Otherwise the mic is hidden, and the phone keyboard's own dictation still works.

## Acceptance criteria

- [x] Permission denied, no speech and recognition errors each show a Thai message, and typing keeps working.
- [ ] Checked on Android Chrome and iOS Safari through the tunnel (HTTPS). Over plain HTTP on the LAN, the mic is hidden.
  - Not yet checked on real phones. Desktop Chrome was checked on localhost with a stubbed recognizer (result, denied, no speech, stop, abort on close); the secure-context rule is unit-tested.
- [x] The mic shows clearly when it is listening, and stops on a second tap or on leaving the sheet.

## Blocked by

- 33-quick-record-text
