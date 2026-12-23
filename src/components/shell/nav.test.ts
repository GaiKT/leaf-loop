import { describe, expect, it } from "vitest";
import { sectionOf } from "./nav";

describe("sectionOf", () => {
  it.each([
    ["/", "/"],
    ["/sow/v1/2026-12-28", "/"],
    ["/harvest/p1", "/"],
    ["/tables/t1", "/tables"],
    ["/plan", "/plan"],
    ["/batches/b1", "/plan"],
    ["/reports", "/reports"],
    ["/settings/varieties/v1", "/settings"],
    ["/change-password", "/settings"],
    ["/buddy", "/buddy"],
  ])("marks %s under %s", (path, section) => {
    expect(sectionOf(path)).toBe(section);
  });
});
