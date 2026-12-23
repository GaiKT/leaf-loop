import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as z from "zod";
import { aiCheck, aiConfig, aiObject, aiText, extractJson, type AiConfig } from "./ai";

const config: AiConfig = {
  baseUrl: "https://ai.test/v1",
  apiKey: "sk-test-secret-key-123456",
  model: "qwen-test",
  noThinking: true,
};

const PROMPT = "เก็บโต๊ะ A ได้ 8.4 โล ลับมาก";
const REPLY = "คำตอบลับของโมเดล";

function reply(content: string, status = 200) {
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
    status,
    headers: { "content-type": "application/json" },
  });
}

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

function expectNothingSecretLogged() {
  const all = logged.join("\n");
  expect(all).not.toContain(PROMPT);
  expect(all).not.toContain(REPLY);
  expect(all).not.toContain(config.apiKey);
}

const messages = [{ role: "user" as const, content: PROMPT }];

describe("aiConfig", () => {
  it("is off when any variable is missing", () => {
    expect(aiConfig({ AI_BASE_URL: "x", AI_API_KEY: "k" })).toBeNull();
    expect(aiConfig({})).toBeNull();
  });
  it("trims a trailing slash and reads the thinking flag", () => {
    expect(
      aiConfig({ AI_BASE_URL: "https://a/v1/", AI_API_KEY: "k", AI_MODEL: "m", AI_DISABLE_THINKING: "true" }),
    ).toEqual({ baseUrl: "https://a/v1", apiKey: "k", model: "m", noThinking: true });
  });
});

describe("aiText", () => {
  it("returns the reply text, without a thinking block", async () => {
    const fetch = vi.fn(async () => reply(`<think>hmm</think>${REPLY}`));
    expect(await aiText(messages, { purpose: "test", config, fetch })).toBe(REPLY);
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://ai.test/v1/chat/completions");
    expect(JSON.parse(String(init.body))).toMatchObject({
      model: "qwen-test",
      chat_template_kwargs: { enable_thinking: false },
    });
    expectNothingSecretLogged();
  });

  it("returns null without calling out when AI is off", async () => {
    const fetch = vi.fn();
    expect(await aiText(messages, { purpose: "test", config: null, fetch })).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns null on a timeout, after one retry", async () => {
    const fetch = vi.fn(
      (_url: unknown, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
        }),
    );
    expect(await aiText(messages, { purpose: "test", config, fetch, timeoutMs: 10 })).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(logged.join("\n")).toContain('"outcome":"timeout"');
    expectNothingSecretLogged();
  });

  it("returns null on HTTP 500, after one retry", async () => {
    const fetch = vi.fn(async () => new Response(REPLY, { status: 500 }));
    expect(await aiText(messages, { purpose: "test", config, fetch })).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(2);
    expectNothingSecretLogged();
  });

  it("does not retry a wrong key", async () => {
    const fetch = vi.fn(async () => new Response("no", { status: 401 }));
    expect(await aiText(messages, { purpose: "test", config, fetch })).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("returns null when the body is not JSON", async () => {
    const fetch = vi.fn(async () => new Response(`<html>${REPLY}</html>`, { status: 200 }));
    expect(await aiText(messages, { purpose: "test", config, fetch })).toBeNull();
    expectNothingSecretLogged();
  });

  it("returns null when the network fails", async () => {
    const fetch = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await aiText(messages, { purpose: "test", config, fetch })).toBeNull();
  });
});

describe("aiObject", () => {
  const schema = z.object({ kg: z.number().positive() });

  it("returns the validated object, even inside a code fence", async () => {
    const fetch = vi.fn(async () => reply('นี่คือผล:\n```json\n{"kg": 8.4}\n```'));
    expect(await aiObject(messages, schema, { purpose: "test", config, fetch })).toEqual({ kg: 8.4 });
    expectNothingSecretLogged();
  });

  it("returns null when the reply is not JSON", async () => {
    const fetch = vi.fn(async () => reply(REPLY));
    expect(await aiObject(messages, schema, { purpose: "test", config, fetch })).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(2);
    expectNothingSecretLogged();
  });

  it("returns null when the JSON does not match the schema", async () => {
    const fetch = vi.fn(async () => reply('{"kg": -1}'));
    expect(await aiObject(messages, schema, { purpose: "test", config, fetch })).toBeNull();
    expectNothingSecretLogged();
  });

  it("succeeds on the retry when the first reply was bad", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(reply("oops")).mockResolvedValueOnce(reply('{"kg": 2}'));
    expect(await aiObject(messages, schema, { purpose: "test", config, fetch })).toEqual({ kg: 2 });
  });
});

describe("extractJson", () => {
  it("finds an object surrounded by prose", () => {
    expect(extractJson('ok {"a": [1]} done')).toEqual({ a: [1] });
  });
  it("gives undefined for no JSON", () => {
    expect(extractJson("ไม่มี")).toBeUndefined();
  });
});

describe("aiCheck", () => {
  it("reports success with the model name", async () => {
    const result = await aiCheck({ config, fetch: vi.fn(async () => reply("OK")) });
    expect(result).toMatchObject({ ok: true, model: "qwen-test" });
  });
  it("reports a wrong key", async () => {
    const result = await aiCheck({ config, fetch: vi.fn(async () => new Response("", { status: 401 })) });
    expect(result).toEqual({ ok: false, reason: "auth" });
  });
  it("reports AI off", async () => {
    expect(await aiCheck({ config: null })).toEqual({ ok: false, reason: "off" });
  });
});
