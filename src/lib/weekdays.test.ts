import { describe, expect, it } from "vitest";
import { describeWeekdays } from "./weekdays";

describe("describeWeekdays", () => {
  it("names every day and weekdays", () => {
    expect(describeWeekdays([0, 1, 2, 3, 4, 5, 6])).toBe("ทุกวัน");
    expect(describeWeekdays([5, 4, 3, 2, 1])).toBe("จ.–ศ.");
  });
  it("lists other days Monday first", () => {
    expect(describeWeekdays([0, 1, 3])).toBe("จ. พ. อา.");
  });
});
