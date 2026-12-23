import { describe, expect, it } from "vitest";
import { REDACTED, maskEmail, maskName, maskObject, maskPhone, maskTail, maskThaiId, scrubText } from "./mask";

describe("mask helpers", () => {
  it("reveal only the last four characters, the same way everywhere", () => {
    expect(maskThaiId("1-2345-67890-12-1")).toBe("*********0121");
    expect(maskPhone("081-234-5678")).toBe("******5678");
    expect(maskPhone("+66 81 234 5678")).toBe("*******5678");
    expect(maskEmail("somchai@example.com")).toBe("so***@example.com");
    expect(maskEmail("ab@x.co")).toBe("***@x.co");
    expect(maskTail("abc")).toBe("***");
    expect(maskName("สมชาย ใจดี")).toBe("ส*** ใ***");
  });

  it("masks by key, redacts secrets and the grower's login name, and leaves the input alone", () => {
    const input = { password: "x", accessToken: "abc", shipping: "EMS", username: "somchai", user: { phone: "0812345678" } };
    expect(maskObject(input)).toEqual({
      password: REDACTED,
      accessToken: REDACTED,
      shipping: "EMS",
      username: REDACTED,
      user: { phone: "******5678" },
    });
    expect(input.password).toBe("x");
  });

  it("does not hang on a cycle", () => {
    const node: Record<string, unknown> = { id: "a" };
    node.self = node;
    expect(maskObject(node)).toEqual({ id: "a", self: "[Truncated]" });
  });

  it("scrubs personal data out of free text", () => {
    expect(scrubText('Invalid value "0812345678" for somchai@example.com')).toBe(
      'Invalid value "******5678" for so***@example.com',
    );
    expect(scrubText("Authorization: Bearer abc.def")).toBe("Authorization: Bearer [REDACTED]");
  });
});
