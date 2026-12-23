import { describe, expect, it } from "vitest";
import { canListen, mergeTranscript, speechErrorMessage } from "./speech";

describe("speechErrorMessage", () => {
  it("says nothing for a deliberate stop", () => {
    expect(speechErrorMessage("aborted")).toBeNull();
  });

  it("explains a denied mic, silence and other failures in Thai", () => {
    expect(speechErrorMessage("not-allowed")).toContain("สิทธิ์ใช้ไมค์");
    expect(speechErrorMessage("service-not-allowed")).toContain("สิทธิ์ใช้ไมค์");
    expect(speechErrorMessage("no-speech")).toContain("ไม่ได้ยินเสียง");
    expect(speechErrorMessage("audio-capture")).toContain("ไม่เจอไมค์");
    expect(speechErrorMessage("network")).toContain("ต่อบริการ");
    expect(speechErrorMessage("something-new")).toBe("ฟังไม่สำเร็จ ลองใหม่ หรือพิมพ์แทน");
  });
});

describe("mergeTranscript", () => {
  it("appends what was heard after what was typed", () => {
    expect(mergeTranscript("เพาะกรีนโอ๊ค 99 ต้น", " เติมน้ำแล้ว ")).toBe("เพาะกรีนโอ๊ค 99 ต้น เติมน้ำแล้ว");
    expect(mergeTranscript("", "เติมน้ำแล้ว")).toBe("เติมน้ำแล้ว");
    expect(mergeTranscript("เพาะ  ", "")).toBe("เพาะ  ");
  });
});

describe("canListen", () => {
  it("needs a secure context and the API", () => {
    expect(canListen({ isSecureContext: true, webkitSpeechRecognition: class {} })).toBe(true);
    expect(canListen({ isSecureContext: false, SpeechRecognition: class {} })).toBe(false);
    expect(canListen({ isSecureContext: true })).toBe(false);
  });
});
