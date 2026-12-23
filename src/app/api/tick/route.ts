import { createHash, timingSafeEqual } from "node:crypto";
import { runFarmTick } from "@/lib/farm-tick";
import { logEvent, serializeError } from "@/lib/log";

const NO_STORE = { "Cache-Control": "no-store" };

// Compared as hashes so the check takes the same time whatever was sent.
function secretMatches(sent: string | null) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !sent) return false;
  const a = createHash("sha256").update(sent).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}

/**
 * The farm tick: closes past days and weeks (and later sends the Morning Digest). Called every 5 minutes by
 * the `cron` service with `Authorization: Bearer $CRON_SECRET`. Idempotent.
 */
export async function POST(request: Request) {
  const header = request.headers.get("authorization");
  const sent = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!secretMatches(sent)) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }
  try {
    const farms = await runFarmTick();
    const failed = farms.some((f) => f.failed.length > 0);
    return Response.json({ farms }, { status: failed ? 500 : 200, headers: NO_STORE });
  } catch (error) {
    logEvent("tick.failed", { error: serializeError(error) }, "error");
    return Response.json({ error: "tick failed" }, { status: 500, headers: NO_STORE });
  }
}
