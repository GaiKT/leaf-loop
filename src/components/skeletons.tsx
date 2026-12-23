/**
 * Loading shapes for the pages that are not Today. Each matches the page it stands in for (title, then the
 * cards it will show) so nothing jumps when the data arrives. They announce themselves once to screen readers.
 */

function Frame({ wide, children }: { wide?: "form" | "list"; children: React.ReactNode }) {
  const width = wide === "form" ? "lg:max-w-2xl" : wide === "list" ? "lg:max-w-3xl" : "";
  return (
    <section role="status" aria-busy="true" aria-live="polite" className={`space-y-5 ${width}`}>
      <span className="sr-only">กำลังโหลด…</span>
      {children}
    </section>
  );
}

function Title({ back = false }: { back?: boolean }) {
  return (
    <div className="space-y-2">
      {back && <div className="skeleton h-5 w-20 rounded-full" />}
      <div className="skeleton h-8 w-44 rounded-full" />
      <div className="skeleton h-4 w-32 rounded-full" />
    </div>
  );
}

/** A record or edit form: back link, title, a card of labelled fields and the submit button. */
export function FormSkeleton({ fields = 3 }: { fields?: number }) {
  return (
    <Frame wide="form">
      <Title back />
      <div className="card bg-base-100">
        <div className="card-body gap-5">
          {Array.from({ length: fields }, (_, i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton h-4 w-28 rounded-full" />
              <div className="skeleton h-12 w-full rounded-field" />
            </div>
          ))}
          <div className="skeleton h-12 w-full rounded-full" />
        </div>
      </div>
    </Frame>
  );
}

/** A settings list: title and a card of rows. */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <Frame wide="list">
      <Title />
      <div className="card divide-y divide-base-300 bg-base-100">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <div className="skeleton size-10 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-1/3 rounded-full" />
              <div className="skeleton h-3 w-1/2 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/** A page of cards in a grid from 1024px: Tables, Reports, Farm Buddy. */
export function CardsSkeleton({ cards = 4, tall = false }: { cards?: number; tall?: boolean }) {
  return (
    <Frame>
      <Title />
      <div className="grid gap-5 lg:grid-cols-2">
        {Array.from({ length: cards }, (_, i) => (
          <div key={i} className={`skeleton w-full rounded-box ${tall ? "h-72" : "h-44"}`} />
        ))}
      </div>
    </Frame>
  );
}

/** Plan: week cards on a phone, one wide grid from 1024px. */
export function PlanSkeleton() {
  return (
    <Frame>
      <Title />
      <PlanCalendarSkeleton />
    </Frame>
  );
}

/** The Plan calendar: legend, the month grid, and the day panel beside it from 1024px. */
export function PlanCalendarSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="skeleton h-6 w-72 max-w-full rounded-full" />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="skeleton h-96 w-full rounded-box lg:h-[38rem]" />
        <div className="skeleton h-48 w-full rounded-box" />
      </div>
    </div>
  );
}

/** The Shop: back link and title, then the buddy on its stage and the Item grid beside it from 1024px. */
export function ShopPageSkeleton() {
  return (
    <Frame>
      <Title back />
      <ShopSkeleton />
    </Frame>
  );
}

/** The Shop's own shape: the stage, the slot filters and a grid of Item cards. */
export function ShopSkeleton() {
  return (
    <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-8">
      <div className="skeleton h-44 w-full rounded-box lg:h-80" />
      <div className="flex flex-col gap-4">
        <div className="skeleton h-11 w-80 max-w-full rounded-full" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton h-48 w-full rounded-box" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Login, first-run setup and change-password: the brand mark, a title and a card with the fields. */
export function AuthSkeleton({ fields = 2 }: { fields?: number }) {
  return (
    <main
      role="status"
      aria-busy="true"
      aria-live="polite"
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8"
    >
      <span className="sr-only">กำลังโหลด…</span>
      <div className="skeleton mb-4 size-14 rounded-full" />
      <div className="skeleton mb-2 h-9 w-40 rounded-full" />
      <div className="skeleton mb-6 h-4 w-48 rounded-full" />
      <div className="card bg-base-100">
        <div className="card-body gap-5">
          {Array.from({ length: fields }, (_, i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton h-4 w-24 rounded-full" />
              <div className="skeleton h-12 w-full rounded-field" />
            </div>
          ))}
          <div className="skeleton h-12 w-full rounded-full" />
        </div>
      </div>
    </main>
  );
}
