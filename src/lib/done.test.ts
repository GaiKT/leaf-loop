import { describe, expect, it } from "vitest";
import { type Done, doneUrl, parseDone } from "./done";

const roundTrip = (done: Done) => parseDone(Object.fromEntries(new URL(doneUrl(done), "http://x").searchParams));

describe("doneUrl and parseDone", () => {
  it("carries each kind of saved work to Today and back", () => {
    const cases: Done[] = [
      { kind: "sow", plants: 20, batchId: "cmwsy9kh4000a01mp7i214m1u" },
      { kind: "transplant", plants: 17, batchId: "cmwsy9kh4000a01mp7i214m1u" },
      { kind: "harvest", kg: 5.1, batchId: "cmwsy9kh4000a01mp7i214m1u" },
      { kind: "skip", weeks: 3 },
    ];
    for (const done of cases) expect(roundTrip(done)).toEqual(done);
  });

  it("points at Today", () => {
    expect(doneUrl({ kind: "skip", weeks: 1 })).toBe("/?done=skip&n=1");
  });

  it("ignores anything malformed", () => {
    expect(parseDone({})).toBeNull();
    expect(parseDone({ done: "delete", n: "1" })).toBeNull();
    expect(parseDone({ done: "sow", n: "-3", b: "abc" })).toBeNull();
    expect(parseDone({ done: "sow", n: "2.5", b: "abc" })).toBeNull();
    expect(parseDone({ done: "sow", n: "20" })).toBeNull(); // no batch
    expect(parseDone({ done: "harvest", n: "5", b: "<script>" })).toBeNull();
    expect(parseDone({ done: ["sow", "sow"], n: "20", b: "abc" })).toBeNull();
  });
});
