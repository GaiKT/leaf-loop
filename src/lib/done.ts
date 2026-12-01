// What a form just saved, carried to Today in the query string so Today can confirm it.
// Only counts and record ids travel in the URL, never anything about a person.

export type Done =
  | { kind: "sow"; plants: number; batchId: string }
  | { kind: "transplant"; plants: number; batchId: string }
  | { kind: "harvest"; kg: number; batchId: string }
  | { kind: "skip"; weeks: number };

/** The Today URL that confirms `done`. */
export function doneUrl(done: Done): string {
  const params = new URLSearchParams({ done: done.kind });
  if (done.kind === "skip") params.set("n", String(done.weeks));
  else {
    params.set("n", String(done.kind === "harvest" ? done.kg : done.plants));
    params.set("b", done.batchId);
  }
  return `/?${params}`;
}

type SearchParams = { [key: string]: string | string[] | undefined };

const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);

/** Reads what `doneUrl` wrote. Anything malformed is ignored, so a hand-edited URL shows nothing. */
export function parseDone(params: SearchParams): Done | null {
  const kind = one(params.done);
  const n = Number(one(params.n));
  const batchId = one(params.b) ?? "";
  if (!Number.isFinite(n) || n <= 0) return null;
  const validBatch = /^[a-z0-9]{1,40}$/i.test(batchId);

  switch (kind) {
    case "sow":
    case "transplant":
      return Number.isInteger(n) && validBatch ? { kind, plants: n, batchId } : null;
    case "harvest":
      return validBatch ? { kind, kg: n, batchId } : null;
    case "skip":
      return Number.isInteger(n) ? { kind, weeks: n } : null;
    default:
      return null;
  }
}
