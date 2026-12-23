import type { Instrumentation } from "next";

/**
 * Every server error (page render, route handler, server action, proxy) is logged once, as a masked
 * structured line. The route is the file pattern, not the requested path, so no query string is logged.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  const digest =
    typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : undefined;
  const base = { route: context.routePath, method: request.method, routeType: context.routeType, digest };
  // The mask module needs Node; the proxy runs on the edge, where only the safe basics are written.
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    console.error(JSON.stringify({ time: new Date().toISOString(), level: "error", event: "request.failed", ...base }));
    return;
  }
  const { logEvent, serializeError } = await import("@/lib/log");
  logEvent("request.failed", { ...base, error: serializeError(error) }, "error");
};
