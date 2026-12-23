"use client";

import { Check, Droplets, ExternalLink, HelpCircle, X } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { confirmQuick, type QuickConfirm } from "@/app/actions/quick";
import { DatePicker } from "@/components/date-picker";
import { STEP_ICON } from "@/components/meta";
import { formatThaiDate } from "@/lib/dates";
import { NETWORK_FAILED } from "@/lib/form-state";
import { formatCount, formatKg } from "@/lib/format";
import type { Candidate, Proposal } from "@/lib/quick-record";

type Status = { state: "idle" } | { state: "saving" } | { state: "saved" } | { state: "failed"; message: string };

const ICON = { ...STEP_ICON, ROUTINE: Droplets };
const VERB = { SOW: "เพาะ", TRANSPLANT: "ย้ายปลูก", HARVEST: "เก็บเกี่ยว" } as const;

function title(c: Candidate) {
  return c.kind === "ROUTINE" ? c.name : `${VERB[c.kind]} ${c.variety}`;
}

function detail(c: Candidate) {
  switch (c.kind) {
    case "SOW":
      return `รุ่นเก็บ ${formatThaiDate(c.harvestDate)} · แผนให้เพาะ ${formatCount(c.plants)} ต้น`;
    case "TRANSPLANT":
      return `ประมาณ ${formatCount(c.plants)} ต้น · ย้ายปลูกต้องเลือกโต๊ะเอง`;
    case "HARVEST":
      return `${c.table} · ${formatCount(c.plants)} ต้น · คาด ${formatKg(c.expectedKg)}`;
    case "ROUTINE":
      return "งานประจำวันนี้";
  }
}

function Shell({
  icon: Icon,
  late = false,
  onDismiss,
  children,
}: {
  icon: (typeof ICON)[keyof typeof ICON] | typeof HelpCircle;
  late?: boolean;
  onDismiss?: () => void;
  children: React.ReactNode;
}) {
  return (
    <li className="animate-settle rounded-box border border-base-300 bg-base-100 p-4">
      <div className="flex gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-full ${
            late ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
          }`}
        >
          <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-3">{children}</div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="ไม่ใช่รายการนี้"
            className="btn btn-circle btn-ghost btn-sm -mr-1 -mt-1 text-faint"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
    </li>
  );
}

function Heading({ candidate }: { candidate: Candidate }) {
  return (
    <div>
      <p className="font-medium">{title(candidate)}</p>
      <p className="text-sm text-soft">
        {candidate.overdue && <span className="text-accent">ค้างอยู่ · </span>}
        {detail(candidate)}
      </p>
    </div>
  );
}

function Field({
  label,
  unit,
  value,
  onChange,
  inputMode,
}: {
  label: string;
  unit?: string;
  value: string;
  onChange: (value: string) => void;
  inputMode?: "numeric" | "decimal";
}) {
  const id = useId();
  return (
    <div className="flex min-w-0 grow basis-36 flex-col gap-1 text-sm font-medium">
      <label htmlFor={id}>{label}</label>
      <span className="input w-full">
        <input
          id={id}
          value={value}
          inputMode={inputMode}
          onChange={(event) => onChange(event.target.value)}
        />
        {unit && <span className="text-soft">{unit}</span>}
      </span>
    </div>
  );
}

function DateField({ value, onChange, max }: { value: string; onChange: (value: string) => void; max: string }) {
  const labelId = useId();
  return (
    <div className="flex min-w-0 grow basis-44 flex-col gap-1 text-sm font-medium">
      <span id={labelId}>วันที่</span>
      <DatePicker name="date" labelId={labelId} defaultValue={value} max={max} onValueChange={onChange} />
    </div>
  );
}

const asText = (n: number | null) => (n === null ? "" : String(n));

/** A card the model proposed, with its values editable. Nothing is saved until ยืนยัน. */
function ProposalCard({
  proposal,
  today,
  onDismiss,
}: {
  proposal: Extract<Proposal, { status: "ok" }>;
  today: string;
  onDismiss: () => void;
}) {
  const c = proposal.candidate;
  const [count, setCount] = useState(asText(proposal.count));
  const [kg, setKg] = useState(asText(proposal.kg));
  const [reading, setReading] = useState(asText(proposal.reading));
  const [date, setDate] = useState(proposal.date);
  const [status, setStatus] = useState<Status>({ state: "idle" });

  if (c.kind === "TRANSPLANT") {
    const said = proposal.count;
    return (
      <Shell icon={ICON.TRANSPLANT} late={c.overdue} onDismiss={onDismiss}>
        <Heading candidate={c} />
        <Link
          href={`/transplant/${c.batchId}${said ? `?count=${said}` : ""}`}
          className="btn btn-outline self-start"
        >
          <ExternalLink aria-hidden="true" className="size-4" />
          เปิดฟอร์มย้ายปลูก{said ? ` (${formatCount(said)} ต้น)` : ""}
        </Link>
      </Shell>
    );
  }

  const confirm = async () => {
    const input: QuickConfirm =
      c.kind === "SOW"
        ? { kind: "SOW", varietyId: c.varietyId, harvestWeek: c.harvestWeek, count, date }
        : c.kind === "HARVEST"
          ? { kind: "HARVEST", placementId: c.placementId, kg, date }
          : { kind: "ROUTINE", routineId: c.routineId, reading };
    setStatus({ state: "saving" });
    try {
      const result = await confirmQuick(input);
      setStatus(result.ok ? { state: "saved" } : { state: "failed", message: result.message });
    } catch {
      setStatus({ state: "failed", message: NETWORK_FAILED });
    }
  };

  const saved = status.state === "saved";
  const saving = status.state === "saving";

  return (
    <Shell icon={ICON[c.kind]} late={c.overdue} onDismiss={saved || saving ? undefined : onDismiss}>
      <Heading candidate={c} />
      {saved ? (
        <span
          role="status"
          className="animate-pop inline-flex items-center gap-1 self-start rounded-full bg-success/12 px-3 py-1 text-sm font-medium text-success"
        >
          <Check aria-hidden="true" className="size-4" strokeWidth={2.4} /> บันทึกแล้ว
        </span>
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void confirm();
          }}
        >
          <fieldset disabled={saving} className="flex flex-wrap items-end gap-2">
            {c.kind === "SOW" && (
              <Field label="จำนวนที่เพาะ" unit="ต้น" value={count} onChange={setCount} inputMode="numeric" />
            )}
            {c.kind === "HARVEST" && (
              <Field label="น้ำหนักที่ชั่งได้" unit="กก." value={kg} onChange={setKg} inputMode="decimal" />
            )}
            {c.kind === "ROUTINE" && c.readingLabel && (
              <Field
                label={c.readingLabel}
                unit={c.readingUnit ?? undefined}
                value={reading}
                onChange={setReading}
                inputMode="decimal"
              />
            )}
            {(c.kind === "SOW" || c.kind === "HARVEST") && (
              <DateField value={date} onChange={setDate} max={today} />
            )}
          </fieldset>
          {status.state === "failed" && (
            <p role="alert" className="text-sm text-error">
              {status.message}
            </p>
          )}
          <button type="submit" disabled={saving} className="btn btn-primary self-end">
            {saving && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
            ยืนยัน
          </button>
        </form>
      )}
    </Shell>
  );
}

/** A part of the sentence the model could not pin down. The Grower picks the item it meant, or drops it. */
function UnclearCard({
  reason,
  candidates,
  onPick,
  onDismiss,
}: {
  reason: string;
  candidates: Candidate[];
  onPick: (candidate: Candidate) => void;
  onDismiss: () => void;
}) {
  const id = useId();
  return (
    <Shell icon={HelpCircle} late onDismiss={onDismiss}>
      <div>
        <p className="font-medium">ไม่แน่ใจ</p>
        <p className="text-sm text-soft">{reason} · เลือกงานที่หมายถึง</p>
      </div>
      <label htmlFor={id} className="sr-only">
        เลือกงานที่หมายถึง
      </label>
      <select
        id={id}
        className="select w-full"
        defaultValue=""
        onChange={(event) => {
          const picked = candidates.find((c) => c.ref === event.target.value);
          if (picked) onPick(picked);
        }}
      >
        <option value="" disabled>
          เลือกงาน…
        </option>
        {candidates.map((c) => (
          <option key={c.ref} value={c.ref}>
            {title(c)}
            {c.kind === "HARVEST" ? ` · ${c.table}` : ""}
            {c.kind === "SOW" ? ` · รุ่นเก็บ ${formatThaiDate(c.harvestDate)}` : ""}
          </option>
        ))}
      </select>
    </Shell>
  );
}

type Slot = { id: number; proposal: Proposal };

/** The cards for one reading of the sentence. Each saves or fails on its own. */
export function QuickCards({ cards, candidates, today }: { cards: Proposal[]; candidates: Candidate[]; today: string }) {
  const [slots, setSlots] = useState<Slot[]>(() => cards.map((proposal, id) => ({ id, proposal })));

  const drop = (id: number) => setSlots((all) => all.filter((s) => s.id !== id));
  const pick = (id: number, candidate: Candidate) =>
    setSlots((all) =>
      all.map((s) =>
        s.id === id
          ? {
              id: s.id + 1000,
              proposal: {
                status: "ok",
                candidate,
                count: candidate.kind === "SOW" ? candidate.plants : null,
                kg: null,
                reading: null,
                date: today,
              },
            }
          : s,
      ),
    );

  if (slots.length === 0) {
    return (
      <p className="rounded-box bg-base-100 px-4 py-5 text-center text-soft">
        {cards.length === 0 ? "AI ไม่เจองานที่ตรงกับข้อความ ลองพิมพ์ให้ชัดขึ้น เช่น ชื่อผักกับจำนวน" : "ไม่มีรายการเหลือแล้ว"}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {slots.map((slot) =>
        slot.proposal.status === "ok" ? (
          <ProposalCard key={slot.id} proposal={slot.proposal} today={today} onDismiss={() => drop(slot.id)} />
        ) : (
          <UnclearCard
            key={slot.id}
            reason={slot.proposal.reason}
            candidates={candidates}
            onPick={(candidate) => pick(slot.id, candidate)}
            onDismiss={() => drop(slot.id)}
          />
        ),
      )}
    </ul>
  );
}
