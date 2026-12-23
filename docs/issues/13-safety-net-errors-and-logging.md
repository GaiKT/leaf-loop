---
title: Safety net — error boundaries, safe action errors and a masked logger
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

The app currently has no error boundary and no logger, so an unexpected failure shows a raw Next.js page. Add a safety net for the existing app before anything new is built on top of it:

- A root `global-error` and an error boundary for the signed-in app. Each shows a short Thai message and a "ลองใหม่" button inside the app frame.
- not-found pages for a missing Batch, Placement, Table or Variety.
- A central mask module with `serializeError` and an allowlist logger, following the global data-masking practice.
- Every server action catches unexpected errors at its boundary. It logs them through the logger and returns "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง" with the values the grower typed. Expected failures keep their current specific messages.
- Client forms that submit actions catch network failures and show "เน็ตหลุด ลองอีกครั้ง".
- A database outage shows a clear message instead of a stack trace.

## Acceptance criteria

- [x] Unit tests: `serializeError` and the logger drop passwords, tokens, keys and any field not on the allowlist. They never output a request body.
- [x] A thrown error in any page renders the Thai error screen with a working "ลองใหม่". Checked by forcing an error.
- [x] A forced failure inside a server action keeps the form values and shows the generic message. No stack trace reaches the browser.
- [x] A lost connection during submit shows the network message. Checked with the browser offline.
- [x] Stopping the database shows the outage message, not a crash.
- [x] Opening an unknown Batch, Placement, Table or Variety id shows not-found.

## Blocked by

None - can start immediately

## Notes

- Checked on 2026-12-23 in the dev server: a forced render error, a forced action failure, a failed fetch, the real database being down, and unknown ids on all seven detail routes.
- Unknown ids render the not-found screen with status 200, not 404: the app segment's loading screen starts the response streaming before the page can call notFound().
- Next.js still prints its own unmasked error to the console when a page fails to render. Our structured line is written next to it; removing Next's print would need a custom server.
