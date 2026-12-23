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

- [x] Unit tests with a stubbed fetch: valid text, valid object, timeout, HTTP 500, invalid JSON and schema mismatch. Each failure returns null, and nothing logged contains the prompt or reply.
- [ ] The connection check works against the real model (checked against a local OpenAI-compatible stub only; needs the farm's real URL and key in `.env`), and shows a clear Thai error when the URL or key is wrong.
- [x] With the variables removed, the app runs normally and the card says AI is off.
- [x] The API key appears in no log, page or client bundle.

## Blocked by

- 13-safety-net-errors-and-logging

## Notes

- Checked by hand against a local stub: success, a wrong key ("API key ไม่ถูกต้อง"), and an unreachable address ("ต่อเซิร์ฟเวอร์ AI ไม่ได้"). The log lines carried only purpose, model, outcome, status, attempts and latency. Neither the page HTML nor any loaded script contained the key or the address.
- A wrong key or a 404 is not retried; a timeout, network error, 5xx or unreadable reply is retried once.
- `AI_DISABLE_THINKING=true` sends `chat_template_kwargs.enable_thinking=false` (vLLM / Qwen). A `<think>` block left in a reply is stripped either way.
