/**
 * Shown at once while a page is being read from the database. Shaped like Today (the page opened most), with
 * a title, the main card and a side column from 1024px, so nothing jumps when data arrives.
 */
export default function Loading() {
  return (
    <section role="status" aria-busy="true" aria-live="polite" className="space-y-5">
      <span className="sr-only">กำลังโหลด…</span>
      <div className="space-y-2">
        <div className="skeleton h-8 w-32 rounded-full" />
        <div className="skeleton h-4 w-24 rounded-full" />
      </div>
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
        <div className="skeleton h-72 w-full rounded-box" />
        <div className="flex flex-col gap-6">
          <div className="skeleton h-36 w-full rounded-box" />
          <div className="skeleton h-44 w-full rounded-box" />
        </div>
      </div>
    </section>
  );
}
