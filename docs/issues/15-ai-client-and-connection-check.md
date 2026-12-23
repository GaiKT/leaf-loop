---
title: AI client and a connection check in Settings
type: AFK
labels: [ready-for-agent]
---

## Parent

docs/prd/0002-redesign-quests-ai-assist.md

## What to build

Add one server-only client for the farm's self-hosted Qwen model, called over an OpenAI-compatible chat-completions API. It is configured by `AI_BASE_URL`, `AI_API_KEY` and `AI_MODEL`, plus an optional flag that turns off thinking mode. Both entry points return null on failure and never throw:

- a text call
- an object call validated with a zod schema

A failure is a missing config, a timeout, an HTTP error, invalid JSON or a schema mismatch. Each call is retried at most once. Log only the outcome, latency and model name, through the logger from issue 13.

Settings gets an "AI" card. It shows whether AI is configured and has a "ทดสอบการเชื่อมต่อ" button that sends a tiny prompt and reports success, or the failure in Thai. When AI is not configured, the card says so, and every AI feature added later stays hidden.

Document the new variables in `.env.example` and the README.

## Acceptance criteria

- [ ] Unit tests with a stubbed fetch: valid text, valid object, timeout, HTTP 500, invalid JSON and schema mismatch. Each failure returns null, and nothing logged contains the prompt or reply.
- [ ] The connection check works against the real model, and shows a clear Thai error when the URL or key is wrong.
- [ ] With the variables removed, the app runs normally and the card says AI is off.
- [ ] The API key appears in no log, page or client bundle.

## Blocked by

- 13-safety-net-errors-and-logging
