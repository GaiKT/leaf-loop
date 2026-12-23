"use client";

import { useActionState } from "react";
import { NETWORK_FAILED, formValues, type FormState } from "@/lib/form-state";

type FormAction = (state: FormState, formData: FormData) => Promise<FormState>;

// Browsers word a failed fetch differently: Chrome "Failed to fetch", Safari "Load failed",
// Firefox "NetworkError when attempting to fetch resource."
const FETCH_FAILED = /failed to fetch|load failed|networkerror|network request failed/i;

function isNetworkFailure(error: unknown) {
  if (typeof navigator !== "undefined" && !navigator.onLine) return true;
  return error instanceof TypeError && FETCH_FAILED.test(error.message);
}

/**
 * Calls a server action from an event handler or transition. A lost connection becomes the network message,
 * carrying the form's values when there is a form; anything else is thrown as before.
 */
export async function safeCall(run: () => Promise<FormState>, formData?: FormData): Promise<FormState> {
  try {
    return await run();
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;
    return { message: NETWORK_FAILED, values: formData ? formValues(formData) : undefined };
  }
}

/**
 * useActionState for a form that posts to a server action. When the request never reaches the server (the
 * phone lost its signal) the form says so and keeps what was typed, instead of falling to the error screen.
 */
export function useFormAction(action: FormAction, initialState: FormState = undefined) {
  return useActionState<FormState, FormData>(async (state, formData) => {
    const result = await safeCall(() => action(state, formData), formData instanceof FormData ? formData : undefined);
    return result?.message === NETWORK_FAILED && !result.values ? { ...result, values: state?.values } : result;
  }, initialState);
}
