import { logEvent } from "./log";
import { scrubText } from "./mask";

// Outgoing only: the bot posts to one group and reads nothing.
const TIMEOUT_MS = 10_000;
const MAX_REASON_LENGTH = 160;

export type TelegramConfig = { token: string; chatId: string; apiUrl?: string };

export function telegramConfig(env: Record<string, string | undefined> = process.env): TelegramConfig | null {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return null;
  // Only for a self-hosted Bot API server; normally unset.
  const apiUrl = env.TELEGRAM_API_URL?.trim().replace(/\/+$/, "");
  return apiUrl ? { token, chatId, apiUrl } : { token, chatId };
}

export type SendResult = { ok: true } | { ok: false; reason: string };

/** A short Thai reason for Settings. Telegram's own description is kept (scrubbed), it says what to fix. */
function reasonFor(status: number, description: string | undefined): string {
  const said = description ? scrubText(description).slice(0, 80) : `HTTP ${status}`;
  if (status === 401 || status === 404) return `token ของบอทไม่ถูกต้อง (${said})`;
  if (status === 400 && /chat not found/i.test(said)) return `ไม่พบกลุ่ม เช็ก TELEGRAM_CHAT_ID (${said})`;
  if (status === 403) return `บอทไม่ได้อยู่ในกลุ่ม หรือโดนเตะออก (${said})`;
  if (status === 429) return `ส่งถี่เกินไป Telegram ให้รอก่อน (${said})`;
  return `Telegram ตอบว่า ${said}`.slice(0, MAX_REASON_LENGTH);
}

/**
 * Posts a plain-text message to the farm's group. Never throws. The token is part of the URL, so neither the
 * URL nor the raw error is ever logged; the log carries the outcome and status only.
 */
export async function sendTelegram(
  text: string,
  config: TelegramConfig | null = telegramConfig(),
  fetchImpl: typeof fetch = fetch,
): Promise<SendResult> {
  if (!config) return { ok: false, reason: "ยังไม่ได้ตั้ง TELEGRAM_BOT_TOKEN และ TELEGRAM_CHAT_ID" };
  const started = Date.now();
  let status = 0;
  try {
    const response = await fetchImpl(`${config.apiUrl ?? "https://api.telegram.org"}/bot${config.token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: config.chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    status = response.status;
    const body = (await response.json().catch(() => null)) as { ok?: boolean; description?: string } | null;
    if (response.ok && body?.ok) {
      logEvent("telegram.send", { outcome: "ok", status, durationMs: Date.now() - started });
      return { ok: true };
    }
    logEvent("telegram.send", { outcome: "refused", status, durationMs: Date.now() - started }, "warn");
    return { ok: false, reason: reasonFor(status, body?.description) };
  } catch (error) {
    const timeout = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    logEvent("telegram.send", { outcome: timeout ? "timeout" : "network", status, durationMs: Date.now() - started }, "warn");
    return { ok: false, reason: timeout ? "Telegram ไม่ตอบภายใน 10 วินาที" : "ต่อ Telegram ไม่ได้ เช็กเน็ตของเซิร์ฟเวอร์" };
  }
}
