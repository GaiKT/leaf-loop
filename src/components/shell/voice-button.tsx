"use client";

import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { canListen, mergeTranscript, speechErrorMessage } from "@/lib/speech";

// The parts of the Web Speech API this uses; TypeScript's DOM types don't include it.
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecognitionCtor = new () => Recognition;
type SpeechWindow = Window & { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };

const noop = () => () => {};

/**
 * A mic that fills the Quick Record text box from Thai speech. Shown only in a secure context with
 * SpeechRecognition; elsewhere it renders nothing and the phone keyboard's own dictation still works.
 * A second tap stops it, and leaving the sheet (unmounting) aborts it.
 */
export function VoiceButton({
  text,
  onText,
  disabled,
}: {
  text: string;
  onText: (text: string) => void;
  disabled?: boolean;
}) {
  // false on the server and before hydration, so the first render matches.
  const supported = useSyncExternalStore(
    noop,
    () => canListen(window as SpeechWindow),
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognition = useRef<Recognition | null>(null);

  useEffect(() => () => recognition.current?.abort(), []);

  if (!supported) return null;

  const start = () => {
    const win = window as SpeechWindow;
    const Ctor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "th-TH";
    rec.interimResults = true;
    rec.continuous = false;
    const before = text;
    rec.onresult = (event) => {
      let heard = "";
      for (let i = 0; i < event.results.length; i++) heard += event.results[i][0].transcript;
      onText(mergeTranscript(before, heard));
    };
    rec.onerror = (event) => setError(speechErrorMessage(event.error));
    rec.onend = () => {
      setListening(false);
      recognition.current = null;
    };
    setError(null);
    try {
      rec.start();
      recognition.current = rec;
      setListening(true);
    } catch {
      setError(speechErrorMessage("start-failed"));
    }
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled && !listening}
        aria-pressed={listening}
        onClick={() => (listening ? recognition.current?.stop() : start())}
        className={`btn flex-1 ${listening ? "btn-accent" : "btn-outline"}`}
      >
        {listening ? (
          <>
            <span aria-hidden="true" className="relative grid size-5 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent-content/40" />
              <Square className="relative size-3.5 fill-current" />
            </span>
            กำลังฟัง… แตะเพื่อหยุด
          </>
        ) : (
          <>
            <Mic aria-hidden="true" className="size-5" /> พูด
          </>
        )}
      </button>
      {error && (
        <p role="alert" className="basis-full text-sm text-error">
          {error}
        </p>
      )}
    </>
  );
}
