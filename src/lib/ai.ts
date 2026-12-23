import type * as z from "zod";
import { logEvent } from "@/lib/log";

/**
 * The one client for the farm's self-hosted language model, spoken to over an OpenAI-compatible
 * chat-completions API. Server-only: it reads the API key from the environment.
 *
 * Every entry point returns null (or a failure reason) instead of throwing, so an AI feature can always fall
 * back to the app working without it. Prompts and replies are never logged: only the purpose, outcome,
 * latency and model name.
 */

export type AiConfig = {
  /** Up to and including the API version, e.g. https://ai.example.lan/v1 */
  baseUrl: string;
  apiKey: string;
  model: string;
  /** Asks a Qwen-style model to answer without its thinking phase, which is much faster. */
  noThinking: boolean;
};

export type AiMessage = { role: "system" | "user" | "assistant"; content: string };

export type AiFailure = "off" | "timeout" | "network" | "auth" | "not_found" | "http" | "invalid";

type AiOptions = {
  /** Short name of the feature asking, for the log (e.g. "digest.summary"). */
  purpose: string;
  timeoutMs?: number;
  maxTokens?: number;
  temperature?: number;
  /** For tests. */
  config?: AiConfig | null;
  fetch?: typeof fetch;
};

const DEFAULT_TIMEOUT_MS = 20_000;

/** The model settings from the environment, or null when any of them is missing (AI is off). */
export function aiConfig(env: Record<string, string | undefined> = process.env): AiConfig | null {
  const baseUrl = env.AI_BASE_URL?.trim();
  const apiKey = env.AI_API_KEY?.trim();
  const model = env.AI_MODEL?.trim();
  if (!baseUrl || !apiKey || !model) return null;
  return {
    baseUrl: baseUrl.replace(/\/+$/, ""),
    apiKey,
    model,
    noThinking: /^(1|true|yes|on)$/i.test(env.AI_DISABLE_THINKING?.trim() ?? ""),
  };
}

export function aiEnabled(): boolean {
  return aiConfig() !== null;
}

type Attempt = { ok: true; text: string } | { ok: false; reason: AiFailure; status?: number };

// Reasoning models may still wrap a thinking phase in the content.
function stripThinking(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}

async function attempt(
  config: AiConfig,
  messages: AiMessage[],
  options: AiOptions,
): Promise<Attempt> {
  const doFetch = options.fetch ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  try {
    const response = await doFetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: options.temperature ?? 0.3,
        ...(options.maxTokens ? { max_tokens: options.maxTokens } : {}),
        ...(config.noThinking ? { chat_template_kwargs: { enable_thinking: false } } : {}),
      }),
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      const reason: AiFailure =
        response.status === 401 || response.status === 403
          ? "auth"
          : response.status === 404
            ? "not_found"
            : "http";
      return { ok: false, reason, status: response.status };
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      return { ok: false, reason: "invalid", status: response.status };
    }
    const content = (body as { choices?: { message?: { content?: unknown } }[] })?.choices?.[0]?.message
      ?.content;
    if (typeof content !== "string") return { ok: false, reason: "invalid", status: response.status };
    const text = stripThinking(content);
    if (!text) return { ok: false, reason: "invalid", status: response.status };
    return { ok: true, text };
  } catch {
    return { ok: false, reason: controller.signal.aborted ? "timeout" : "network" };
  } finally {
    clearTimeout(timer);
  }
}

// A wrong key or address will not fix itself on a second try.
const RETRYABLE = new Set<AiFailure>(["timeout", "network", "http", "invalid"]);

type Outcome<T> = { ok: true; value: T } | { ok: false; reason: AiFailure };

async function run<T>(
  messages: AiMessage[],
  options: AiOptions,
  accept: (text: string) => T | null,
): Promise<Outcome<T>> {
  const config = options.config === undefined ? aiConfig() : options.config;
  if (!config) return { ok: false, reason: "off" };

  const started = Date.now();
  let last: Outcome<T> = { ok: false, reason: "invalid" };
  let status: number | undefined;
  for (let tries = 1; tries <= 2; tries++) {
    const result = await attempt(config, messages, options);
    if (result.ok) {
      const value = accept(result.text);
      if (value !== null) {
        last = { ok: true, value };
      } else {
        last = { ok: false, reason: "invalid" };
      }
    } else {
      last = { ok: false, reason: result.reason };
      status = result.status;
    }
    if (last.ok || !RETRYABLE.has(last.reason) || tries === 2) {
      logEvent(
        "ai.call",
        {
          action: options.purpose,
          model: config.model,
          outcome: last.ok ? "ok" : last.reason,
          status,
          count: tries,
          durationMs: Date.now() - started,
        },
        last.ok ? "info" : "warn",
      );
      return last;
    }
  }
  return last;
}

/** Asks for plain text. null when AI is off or the call fails. */
export async function aiText(messages: AiMessage[], options: AiOptions): Promise<string | null> {
  const result = await run(messages, options, (text) => text);
  return result.ok ? result.value : null;
}

/** The first JSON value in a reply, allowing for a ```json fence or prose around it. */
export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : text).trim();
  try {
    return JSON.parse(candidate);
  } catch {
    // Fall back to the outermost object or array in the text.
    const start = candidate.search(/[[{]/);
    if (start < 0) return undefined;
    const close = candidate[start] === "{" ? "}" : "]";
    const end = candidate.lastIndexOf(close);
    if (end <= start) return undefined;
    try {
      return JSON.parse(candidate.slice(start, end + 1));
    } catch {
      return undefined;
    }
  }
}

/** Asks for JSON and validates it against `schema`. null when AI is off, the call fails or the reply doesn't fit. */
export async function aiObject<T>(
  messages: AiMessage[],
  schema: z.ZodType<T>,
  options: AiOptions,
): Promise<T | null> {
  const result = await run(messages, options, (text) => {
    const parsed = schema.safeParse(extractJson(text));
    return parsed.success ? parsed.data : null;
  });
  return result.ok ? result.value : null;
}

export type AiCheck =
  | { ok: true; model: string; latencyMs: number }
  | { ok: false; reason: AiFailure };

/** Sends a tiny prompt to see whether the model answers. Used by the Settings card. */
export async function aiCheck(options: Partial<AiOptions> = {}): Promise<AiCheck> {
  const config = options.config === undefined ? aiConfig() : options.config;
  if (!config) return { ok: false, reason: "off" };
  const started = Date.now();
  const result = await run(
    [{ role: "user", content: "ตอบคำว่า OK คำเดียว" }],
    { purpose: "settings.check", timeoutMs: 30_000, maxTokens: 20, ...options, config },
    (text) => text,
  );
  return result.ok
    ? { ok: true, model: config.model, latencyMs: Date.now() - started }
    : { ok: false, reason: result.reason };
}

/** What each failure means for the person checking the connection. */
export const AI_FAILURE_MESSAGE: Record<AiFailure, string> = {
  off: "ยังไม่ได้ตั้งค่า AI",
  timeout: "โมเดลตอบช้าเกินไป ลองใหม่อีกครั้ง",
  network: "ต่อเซิร์ฟเวอร์ AI ไม่ได้ ตรวจ AI_BASE_URL และว่าเครื่องเปิดอยู่",
  auth: "API key ไม่ถูกต้อง ตรวจ AI_API_KEY",
  not_found: "ไม่พบ endpoint หรือชื่อโมเดล ตรวจ AI_BASE_URL (ต้องลงท้ายด้วย /v1) และ AI_MODEL",
  http: "เซิร์ฟเวอร์ AI ตอบผิดพลาด ลองใหม่อีกครั้ง",
  invalid: "โมเดลตอบกลับมาในรูปแบบที่อ่านไม่ได้",
};
