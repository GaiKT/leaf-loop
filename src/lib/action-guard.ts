import { unstable_rethrow } from "next/navigation";
import { isDatabaseUnavailable } from "@/lib/db-errors";
import { DB_DOWN, SAVE_FAILED, formValues, type FormState } from "@/lib/form-state";
import { logEvent, serializeError } from "@/lib/log";

function report(action: string, error: unknown) {
  logEvent("action.failed", { action, error: serializeError(error) }, "error");
}

/**
 * The boundary of a server action whose form shows a FormState. Expected failures are still returned by the
 * action itself; anything unexpected is logged here and turned into a short message, with the values the
 * grower typed handed back so the form keeps them. redirect() and notFound() pass through untouched.
 */
export function guarded<A extends unknown[]>(action: string, run: (...args: A) => Promise<FormState>) {
  return async (...args: A): Promise<FormState> => {
    try {
      return await run(...args);
    } catch (error) {
      unstable_rethrow(error);
      report(action, error);
      const formData = args.find((arg): arg is FormData => arg instanceof FormData);
      return {
        message: isDatabaseUnavailable(error) ? DB_DOWN : SAVE_FAILED,
        values: formData ? formValues(formData) : undefined,
      };
    }
  };
}

/**
 * The boundary of a server action posted by a plain form, which has nowhere to show a message. Unexpected
 * failures are logged and rethrown as a bare error, so the page's error screen shows instead of a stack trace.
 */
export function guardedVoid<A extends unknown[]>(action: string, run: (...args: A) => Promise<void>) {
  return async (...args: A): Promise<void> => {
    try {
      await run(...args);
    } catch (error) {
      unstable_rethrow(error);
      report(action, error);
      throw new Error(isDatabaseUnavailable(error) ? "database-unavailable" : "action-failed");
    }
  };
}
