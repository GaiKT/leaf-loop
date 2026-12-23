// Error codes that mean the database could not be reached, as opposed to a query that failed.
const UNREACHABLE = new Set([
  "P1001", // can't reach database server
  "P1002", // database server timed out
  "P1008", // operation timed out
  "P1017", // server closed the connection
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EAI_AGAIN",
  "57P01", // admin shutdown
  "57P03", // cannot connect now (starting up)
]);

// What the Postgres driver adapter calls the same failures. A raw query wraps them in P2010, so the code alone
// does not say the database is down; the adapter error under `meta` does.
const ADAPTER_UNREACHABLE = new Set(["DatabaseNotReachable", "SocketTimeout", "ConnectionClosed", "TooManyConnections"]);

/** True when an error, or anything in its cause chain, says the database is down or unreachable. */
export function isDatabaseUnavailable(err: unknown): boolean {
  const queue: unknown[] = [err];
  for (let seen = 0; seen < 8 && queue.length > 0; seen++) {
    const current = queue.shift();
    if (typeof current !== "object" || current === null) continue;
    const { name, code, kind, message, cause, meta } = current as Record<string, unknown>;
    if (name === "PrismaClientInitializationError") return true;
    if ((typeof code === "string" || typeof code === "number") && UNREACHABLE.has(String(code))) return true;
    if (typeof kind === "string" && ADAPTER_UNREACHABLE.has(kind)) return true;
    if (name === "DriverAdapterError" && typeof message === "string" && ADAPTER_UNREACHABLE.has(message)) return true;
    queue.push(cause, (meta as { driverAdapterError?: unknown } | undefined)?.driverAdapterError);
  }
  return false;
}
