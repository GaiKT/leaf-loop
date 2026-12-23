import { describe, expect, it } from "vitest";
import { logLine, serializeError } from "./log";

const at = new Date("2026-12-23T00:00:00Z");
const parse = (line: string) => JSON.parse(line) as Record<string, unknown>;

describe("logLine", () => {
  it("keeps allowlisted fields only, so a form or request body cannot slip in", () => {
    const line = logLine(
      "action.failed",
      {
        action: "sow.completeSow",
        growerId: "g1",
        password: "hunter2",
        token: "t0k3n",
        apiKey: "sk-123",
        body: { sownCount: "99", username: "somchai" },
        values: { note: "call 0812345678" },
        username: "somchai",
      },
      "error",
      at,
    );
    expect(parse(line)).toEqual({
      time: "2026-12-23T00:00:00.000Z",
      level: "error",
      event: "action.failed",
      action: "sow.completeSow",
      growerId: "g1",
    });
    for (const leaked of ["hunter2", "t0k3n", "sk-123", "somchai", "0812345678", "99"]) {
      expect(line).not.toContain(leaked);
    }
  });

  it("reduces a raw error passed by mistake to its safe fields", () => {
    const error = Object.assign(new Error("failed for somchai@example.com"), { meta: { value: "secret-row" } });
    const line = logLine("x", { error }, "error", at);
    expect(line).not.toContain("somchai@example.com");
    expect(line).not.toContain("secret-row");
    expect(parse(line).error).toMatchObject({ name: "Error", message: "failed for so***@example.com" });
  });
});

describe("serializeError", () => {
  it("scrubs the message and the stack", () => {
    const error = new Error("no grower 0812345678");
    const safe = serializeError(error);
    expect(safe.message).toBe("no grower ******5678");
    expect(safe.stack ?? "").not.toContain("0812345678");
  });

  it("keeps only the name and code of a database error, whose message quotes the query", () => {
    class PrismaClientKnownRequestError extends Error {
      code = "P2002";
      constructor() {
        super('Unique constraint failed: data { username: "somchai", passwordHash: "$2b$12$abc" }');
        this.name = "PrismaClientKnownRequestError";
      }
    }
    expect(serializeError(new PrismaClientKnownRequestError())).toEqual({ name: "PrismaClientKnownRequestError", code: "P2002" });
  });

  it("follows the cause, and copes with values that are not errors", () => {
    const error = new Error("outer", { cause: Object.assign(new Error("inner"), { code: "ECONNREFUSED" }) });
    expect(serializeError(error).cause).toMatchObject({ name: "Error", code: "ECONNREFUSED", message: "inner" });
    expect(serializeError("boom")).toEqual({ name: "string", message: "boom" });
  });
});
