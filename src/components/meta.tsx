import { Scissors, Shovel, Sprout, type LucideIcon } from "lucide-react";

/** One icon per step of a crop, used wherever the app would otherwise write the step's name. */
export const STEP_ICON = {
  SOW: Sprout,
  TRANSPLANT: Shovel,
  HARVEST: Scissors,
} as const satisfies Record<string, LucideIcon>;

/**
 * An icon followed by a short value. Write the meaning in the value itself ("เก็บ จ. 14 ธ.ค."), not only
 * the date: the icon is an accent, not the label. `label` is only for screen readers, where the visible
 * text alone would not say what the value is (e.g. a bare table name).
 */
export function Meta({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
      {label && <span className="sr-only">{label}</span>}
      {children}
    </span>
  );
}
