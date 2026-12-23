import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildDigest, digestDue, isDigestTime, MAX_DIGEST_LENGTH, type DigestInput, type DigestState } from "./digest";
import { formatKg } from "./format";
import type { BoardRow } from "./quest-board";
import { sendTelegram, telegramConfig } from "./telegram";

const task = (title: string, lateDays: number | null = null): BoardRow => ({
  type: "task",
  key: title,
  kind: "SOW",
  title,
  detail: "40 ต้น · เก็บ จ. 4 ม.ค.",
  lateDays,
  href: "/sow/x/y",
  actionLabel: "บันทึกเพาะ",
  editHref: null,
});

const routine = (title: string, done = false, readingLabel: string | null = null): BoardRow => ({
  type: "routine",
  key: title,
  routineId: title,
  title,
  readingLabel,
  readingUnit: null,
  done,
  reading: null,
  points: null,
});

const base: DigestInput = {
  farmName: "ฟาร์มตัวอย่าง",
  dateLabel: "พ. 23 ธ.ค.",
  rows: [],
  week: null,
  streak: 0,
  appUrl: null,
  kg: formatKg,
};

describe("buildDigest", () => {
  it("puts the sections in order: summary, overdue, today, routines, week, streak, link", () => {
    const text = buildDigest({
      ...base,
      summary: "วันนี้งานเบา",
      rows: [
        routine("วัด EC", false, "EC"),
        task("เพาะ กรีนโอ๊ค"),
        { type: "missed", key: "m", varietyId: "v", title: "เพาะไม่ทัน 2 รุ่น · คอส", weeks: [] },
        task("เก็บเกี่ยว เรดโอ๊ค", 2),
      ],
      week: { expectedKg: 12, targetKg: 15, shortfallKg: 3 },
      streak: 4,
      appUrl: "https://farm.example",
    });
    const order = ["วันนี้งานเบา", "ค้างอยู่ (2)", "งานวันนี้ (1)", "งานประจำ (1)", "จากเป้า 15 กก.", "ไฟ 4 วันติด", "เปิดแอป: https://farm.example"];
    const positions = order.map((part) => text.indexOf(part));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    expect(text).toContain("เก็บเกี่ยว เรดโอ๊ค — 40 ต้น · เก็บ จ. 4 ม.ค. · ช้าไป 2 วัน");
    expect(text).toContain("วัด EC (จดEC)");
    expect(text).toContain("ขาด 3 กก.");
  });

  it('says "วันนี้ไม่มีงาน" on a day with no work', () => {
    const text = buildDigest({ ...base, week: { expectedKg: 5, targetKg: 5, shortfallKg: 0 } });
    expect(text).toContain("วันนี้ไม่มีงาน");
    expect(text).toContain("ถึงเป้า");
  });

  it("counts finished work instead of listing it", () => {
    const text = buildDigest({ ...base, rows: [routine("ล้างถัง", true)] });
    expect(text).toContain("วันนี้ทำครบแล้ว 1 อย่าง");
    expect(text).not.toContain("ล้างถัง");
  });

  it("works for an empty farm: no work, no harvest, no streak, no link", () => {
    const text = buildDigest(base);
    expect(text).toContain("วันนี้ไม่มีงาน");
    expect(text).toContain("สัปดาห์นี้ยังไม่มีผักที่จะได้เก็บ");
    expect(text).toContain("ทำเควสวันนี้ให้ครบเพื่อเริ่มนับไฟ");
    expect(text).not.toContain("เปิดแอป");
  });

  it("leaves the summary out when there is none", () => {
    expect(buildDigest({ ...base, summary: null }).split("\n")[1]).toBe("");
    expect(buildDigest({ ...base, summary: "   " })).not.toMatch(/\n\n\n/);
  });

  it("contains no account names: only what it was given", () => {
    const text = buildDigest({ ...base, rows: [task("เพาะ คอส")] });
    expect(text).not.toMatch(/grower|username|admin/i);
  });

  it("cuts long lists and stays under Telegram's limit", () => {
    const rows = Array.from({ length: 400 }, (_, i) => task(`เพาะ ผักพันธุ์ยาวมากชื่อที่ ${i}`));
    const text = buildDigest({ ...base, rows });
    expect(text).toContain("และอีก 388 อย่าง");
    expect(text.length).toBeLessThanOrEqual(MAX_DIGEST_LENGTH);
  });
});

describe("digestDue", () => {
  const state: DigestState = { enabled: true, time: "06:00", lastSent: null, attemptDate: null, attempts: 0 };
  const today = "2026-12-23";

  it("is due once the time has passed and it was not sent today", () => {
    expect(digestDue(state, today, "05:59").due).toBe(false);
    expect(digestDue(state, today, "06:00").due).toBe(true);
    expect(digestDue(state, today, "21:30").due).toBe(true);
  });

  it("is not due again after a send today (a restart does not send twice)", () => {
    expect(digestDue({ ...state, lastSent: today }, today, "07:00").due).toBe(false);
    expect(digestDue({ ...state, lastSent: "2026-12-22" }, today, "07:00").due).toBe(true);
  });

  it("stops after three attempts in a day, and counts afresh the next day", () => {
    expect(digestDue({ ...state, attemptDate: today, attempts: 2 }, today, "07:00")).toEqual({ due: true, attemptsToday: 2 });
    expect(digestDue({ ...state, attemptDate: today, attempts: 3 }, today, "07:00").due).toBe(false);
    expect(digestDue({ ...state, attemptDate: "2026-12-22", attempts: 3 }, today, "07:00")).toEqual({ due: true, attemptsToday: 0 });
  });

  it("is never due when turned off", () => {
    expect(digestDue({ ...state, enabled: false }, today, "07:00").due).toBe(false);
  });

  it("accepts HH:MM times only", () => {
    expect(isDigestTime("06:00")).toBe(true);
    expect(isDigestTime("23:59")).toBe(true);
    expect(isDigestTime("24:00")).toBe(false);
    expect(isDigestTime("6:00")).toBe(false);
  });
});

describe("sendTelegram", () => {
  const config = { token: "123456:SECRET-bot-token-abcdef", chatId: "-100200300" };
  let logged: string[] = [];
  beforeEach(() => {
    logged = [];
    for (const level of ["log", "warn", "error"] as const) {
      vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
        logged.push(args.map(String).join(" "));
      });
    }
  });
  afterEach(() => vi.restoreAllMocks());

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

  it("needs both variables", () => {
    expect(telegramConfig({ TELEGRAM_BOT_TOKEN: "x" })).toBeNull();
    expect(telegramConfig({ TELEGRAM_BOT_TOKEN: "x", TELEGRAM_CHAT_ID: "1" })).toEqual({ token: "x", chatId: "1" });
  });

  it("posts the text to the chat", async () => {
    const fetchMock = vi.fn(async (...args: [unknown, RequestInit?]) => (void args, json({ ok: true, result: {} })));
    expect(await sendTelegram("สวัสดี", config, fetchMock as unknown as typeof fetch)).toEqual({ ok: true });
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body).toMatchObject({ chat_id: config.chatId, text: "สวัสดี" });
  });

  it("turns a wrong token into a Thai reason and never logs the token", async () => {
    const fetchMock = vi.fn(async () => json({ ok: false, error_code: 401, description: "Unauthorized" }, 401));
    const result = await sendTelegram("x", config, fetchMock as unknown as typeof fetch);
    expect(result).toEqual({ ok: false, reason: "token ของบอทไม่ถูกต้อง (Unauthorized)" });
    expect(logged.join("\n")).not.toContain(config.token);
  });

  it("names a missing chat", async () => {
    const fetchMock = vi.fn(async () => json({ ok: false, description: "Bad Request: chat not found" }, 400));
    const result = await sendTelegram("x", config, fetchMock as unknown as typeof fetch);
    expect(result.ok).toBe(false);
    expect(!result.ok && result.reason).toContain("TELEGRAM_CHAT_ID");
  });

  it("does not throw when the network is down", async () => {
    const fetchMock = vi.fn(async () => {
      throw new TypeError(`fetch failed https://api.telegram.org/bot${config.token}/sendMessage`);
    });
    const result = await sendTelegram("x", config, fetchMock as unknown as typeof fetch);
    expect(result).toEqual({ ok: false, reason: "ต่อ Telegram ไม่ได้ เช็กเน็ตของเซิร์ฟเวอร์" });
    expect(logged.join("\n")).not.toContain(config.token);
  });
});
