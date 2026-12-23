import { maskObject, scrubText } from "@/lib/mask";

type Level = "info" | "warn" | "error";

/**
 * The only fields a log line may carry besides `event`. Anything else a caller passes is dropped, so a form's
 * values, a request body or a whole database row can never end up in the log by accident. IDs are internal
 * cuids; a Grower is named by growerId, never by username.
 */
const ALLOWED_FIELDS = new Set([
  "action",
  "route",
  "method",
  "routeType",
  "growerId",
  "farmId",
  "batchId",
  "placementId",
  "tableId",
  "varietyId",
  "digest",
  "count",
  "durationMs",
  "status",
  "error",
  // AI calls: which model and how it went. Never the prompt or the reply.
  "model",
  "outcome",
]);

// Prisma messages quote the query and its arguments (what the grower typed), so only their code is kept.
const PRISMA_ERROR = /^Prisma|^DriverAdapterError$/;
// Enough of the stack to find the line, without a wall of framework frames.
const STACK_LINES = 8;

export type SafeError = {
  name: string;
  code?: string;
  message?: string;
  stack?: string;
  cause?: SafeError;
};

function codeOf(err: object): string | undefined {
  const code = (err as { code?: unknown }).code;
  return typeof code === "string" || typeof code === "number" ? String(code) : undefined;
}

/**
 * An error reduced to fields that are safe to log: name, code, and a scrubbed message and stack. Database
 * errors keep only their name and code. Never log the raw error object.
 */
export function serializeError(err: unknown, depth = 0): SafeError {
  if (!(err instanceof Error)) {
    return { name: typeof err, message: scrubText(String(err)).slice(0, 200) };
  }
  const out: SafeError = { name: err.name };
  const code = codeOf(err);
  if (code) out.code = code;
  if (!PRISMA_ERROR.test(err.name) && !PRISMA_ERROR.test(err.constructor?.name ?? "")) {
    out.message = scrubText(err.message);
    // The first stack line repeats the message, which is already scrubbed above.
    const frames = (err.stack ?? "").split("\n").slice(1, 1 + STACK_LINES);
    if (frames.length > 0) out.stack = scrubText(frames.join("\n"));
  }
  if (err.cause !== undefined && depth < 2) out.cause = serializeError(err.cause, depth + 1);
  return out;
}

const SAFE_ERROR_KEYS = new Set(["name", "code", "message", "stack", "cause"]);

function isSafeError(value: unknown): value is SafeError {
  return (
    typeof value === "object" &&
    value !== null &&
    !(value instanceof Error) &&
    Object.keys(value).every((key) => SAFE_ERROR_KEYS.has(key))
  );
}

/** Keeps only allowlisted fields. Pure, so it can be tested without capturing the console. */
export function logLine(event: string, data: Record<string, unknown>, level: Level, time = new Date()) {
  const kept: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (!ALLOWED_FIELDS.has(key)) continue;
    // A raw error passed by mistake is still reduced to its safe fields.
    kept[key] = key === "error" && !isSafeError(value) ? serializeError(value) : value;
  }
  return JSON.stringify({ time: time.toISOString(), level, event, ...maskObject(kept) });
}

/** Writes one structured JSON line. Pass errors through serializeError first: `{ error: serializeError(e) }`. */
export function logEvent(event: string, data: Record<string, unknown> = {}, level: Level = "info") {
  const line = logLine(event, data, level);
  if (level === "info") console.log(line);
  else console[level](line);
}
