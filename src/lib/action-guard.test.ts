import { redirect } from "next/navigation";
import { afterEach, describe, expect, it, vi } from "vitest";
import { guarded, guardedVoid } from "./action-guard";
import { DB_DOWN, SAVE_FAILED } from "./form-state";

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

function captureConsole() {
  const lines: string[] = [];
  for (const level of ["log", "warn", "error"] as const) {
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => void lines.push(args.map(String).join(" ")));
  }
  return lines;
}

afterEach(() => vi.restoreAllMocks());

describe("guarded", () => {
  it("passes an action's own result through", async () => {
    const action = guarded("t.ok", async () => ({ success: true, message: "บันทึกแล้ว" }));
    expect(await action()).toEqual({ success: true, message: "บันทึกแล้ว" });
  });

  it("turns an unexpected failure into the generic message, keeping what was typed but never the password", async () => {
    const lines = captureConsole();
    const action = guarded("t.boom", async (...args: [unknown, FormData]) => {
      throw new Error(`db exploded near somchai@example.com (${args.length} args)`);
    });
    const result = await action(undefined, form({ sownCount: "99", username: "somchai", password: "hunter2", confirm: "hunter2" }));

    expect(result).toEqual({ message: SAVE_FAILED, values: { sownCount: "99", username: "somchai" } });
    const logged = lines.join("\n");
    expect(logged).toContain('"action":"t.boom"');
    for (const leaked of ["hunter2", "somchai", "99"]) expect(logged).not.toContain(leaked);
  });

  it("says the database is down when it is", async () => {
    captureConsole();
    const action = guarded("t.down", async () => {
      throw Object.assign(new Error("can't reach"), { code: "P1001" });
    });
    expect(await action()).toEqual({ message: DB_DOWN, values: undefined });
  });

  it("lets redirect() through", async () => {
    const action = guarded("t.redirect", async () => redirect("/"));
    await expect(action()).rejects.toMatchObject({ digest: expect.stringContaining("NEXT_REDIRECT") });
  });
});

describe("guardedVoid", () => {
  it("logs and rethrows a bare error with nothing of the original in it", async () => {
    const lines = captureConsole();
    const action = guardedVoid("t.void", async () => {
      throw new Error("secret detail 0812345678");
    });
    const thrown = await action().catch((error: unknown) => error);
    expect(thrown).toBeInstanceOf(Error);
    expect((thrown as Error).message).toBe("action-failed");
    expect(lines.join("\n")).not.toContain("0812345678");
  });
});
