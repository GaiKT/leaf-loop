import { isDatabaseUnavailable } from "@/lib/db-errors";
import { db } from "@/lib/db";
import { logEvent, serializeError } from "@/lib/log";

const TIMEOUT_MS = 3000;
const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Whether the database answers. The error screen asks this to tell an outage ("try again in a while") apart
 * from any other failure. Says nothing else, so it is safe to leave public.
 */
export async function GET() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error("timeout"), { code: "ETIMEDOUT" })), TIMEOUT_MS);
  });
  try {
    await Promise.race([db.$queryRaw`SELECT 1`, timeout]);
    return Response.json({ database: "up" }, { headers: NO_STORE });
  } catch (error) {
    if (!isDatabaseUnavailable(error)) logEvent("health.failed", { error: serializeError(error) }, "error");
    return Response.json({ database: "down" }, { status: 503, headers: NO_STORE });
  } finally {
    clearTimeout(timer);
  }
}
