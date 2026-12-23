"use client";

import { Pencil } from "lucide-react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { renameCharacter } from "@/app/actions/farm";
import { DEFAULT_NAME, NAME_MAX, visibleLength, type Character } from "@/lib/character-name";
import type { FormState } from "@/lib/form-state";
import { safeCall } from "@/lib/use-form-action";

const WHO: Record<Character, string> = { buddy: "ต้นผัก", farmer: "ชาวสวน" };

/**
 * A character's name with a pencil to change it in place. Saving a blank name goes back to the default.
 * Escape or "ยกเลิก" leaves the name as it was.
 */
export function CharacterName({ who, name, className = "" }: { who: Character; name: string | null; className?: string }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name ?? "");
  const [state, setState] = useState<FormState>();
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const pencilRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const errorId = `${id}-error`;
  const shown = name ?? DEFAULT_NAME[who];
  const length = visibleLength(draft.trim());
  const error = state?.errors?.name?.[0] ?? (state?.success ? undefined : state?.message);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(timer);
  }, [saved]);

  function open() {
    setDraft(name ?? "");
    setState(undefined);
    setSaved(false);
    setEditing(true);
  }

  function close() {
    setEditing(false);
    // Hand focus back to the pencil once it is on screen again.
    requestAnimationFrame(() => pencilRef.current?.focus());
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    start(async () => {
      const result = await safeCall(() => renameCharacter(who, draft));
      setState(result);
      if (result?.success) {
        setSaved(true);
        close();
      }
    });
  }

  if (!editing) {
    return (
      <span className={`relative inline-flex max-w-full items-center gap-1.5 ${className}`}>
        <span className="min-w-0 truncate font-medium">{shown}</span>
        <button
          ref={pencilRef}
          type="button"
          onClick={open}
          aria-label={name ? `เปลี่ยนชื่อ${WHO[who]} ${name}` : `ตั้งชื่อ${WHO[who]}`}
          className="btn btn-ghost btn-circle btn-sm shrink-0 text-soft hover:text-primary"
        >
          <Pencil aria-hidden="true" className="size-4" strokeWidth={1.8} />
        </button>
        {saved && (
          <span role="status" className="animate-pop absolute left-full whitespace-nowrap text-xs text-primary">
            {state?.message}
          </span>
        )}
      </span>
    );
  }

  return (
    <form onSubmit={save} className={`w-full max-w-xs space-y-2 text-left ${className}`}>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">ชื่อ{WHO[who]}</span>
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setState(undefined);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              close();
            }
          }}
          placeholder={DEFAULT_NAME[who]}
          autoComplete="off"
          enterKeyHint="done"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : `${id}-hint`}
          className={`input input-bordered h-12 w-full ${error ? "input-error" : ""}`}
        />
      </label>
      {error ? (
        <p id={errorId} className="text-sm text-error">
          {error}
        </p>
      ) : (
        <p id={`${id}-hint`} className={`text-xs ${length > NAME_MAX ? "text-error" : "text-soft"}`}>
          {length}/{NAME_MAX} · เว้นว่างไว้ ใช้ชื่อตั้งต้น
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="btn btn-primary h-11 flex-1">
          {pending ? <span className="loading loading-spinner loading-sm" /> : "บันทึก"}
        </button>
        <button type="button" onClick={close} disabled={pending} className="btn btn-ghost h-11">
          ยกเลิก
        </button>
      </div>
    </form>
  );
}
