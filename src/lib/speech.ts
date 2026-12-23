/**
 * Pure helpers for Quick Record by voice. The browser's SpeechRecognition does the listening; these decide
 * what a Grower reads when it fails and how what was heard joins what is already typed.
 */

/** The Thai message for a SpeechRecognition error code, or null when nothing needs saying (a deliberate stop). */
export function speechErrorMessage(code: string): string | null {
  switch (code) {
    case "aborted":
      return null;
    case "not-allowed":
    case "service-not-allowed":
      return "ไม่ได้รับสิทธิ์ใช้ไมค์ เปิดสิทธิ์ไมค์ให้เว็บนี้ในเบราว์เซอร์ หรือพิมพ์แทนได้เลย";
    case "no-speech":
      return "ไม่ได้ยินเสียง ลองกดแล้วพูดอีกครั้ง";
    case "audio-capture":
      return "ไม่เจอไมค์ในเครื่องนี้ พิมพ์แทนได้เลย";
    case "network":
      return "ต่อบริการฟังเสียงไม่ได้ ลองใหม่ หรือพิมพ์แทน";
    case "language-not-supported":
      return "เครื่องนี้ยังฟังภาษาไทยไม่ได้ พิมพ์แทนได้เลย";
    default:
      return "ฟังไม่สำเร็จ ลองใหม่ หรือพิมพ์แทน";
  }
}

/** What was typed before listening, followed by what was heard, joined by one space. */
export function mergeTranscript(before: string, heard: string): string {
  const said = heard.replace(/\s+/g, " ").trim();
  if (!said) return before;
  const typed = before.replace(/\s+$/, "");
  return typed ? `${typed} ${said}` : said;
}

/** The mic is offered only where the browser can listen: a secure context (HTTPS or localhost) with the API. */
export function canListen(win: { isSecureContext?: boolean; SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }) {
  return Boolean(win.isSecureContext && (win.SpeechRecognition || win.webkitSpeechRecognition));
}
