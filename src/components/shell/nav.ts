import { CalendarRange, ChartColumn, Rows3, Settings, Sun, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; Icon: LucideIcon };

/** The four destinations around the ＋ in the bottom bar, in order. */
export const NAV: NavItem[] = [
  { href: "/", label: "วันนี้", Icon: Sun },
  { href: "/tables", label: "โต๊ะ", Icon: Rows3 },
  { href: "/plan", label: "แผน", Icon: CalendarRange },
  { href: "/reports", label: "รายงาน", Icon: ChartColumn },
];

/** On a wide screen Settings sits in the sidebar too; on a phone it is behind the Farm Buddy. */
export const SETTINGS: NavItem = { href: "/settings", label: "ตั้งค่า", Icon: Settings };

// Pages that are opened from a destination but live at their own path, so the right tab stays marked.
const OWNER: [RegExp, string][] = [
  [/^\/(sow|transplant|harvest)\//, "/"],
  [/^\/batches\//, "/plan"],
  [/^\/change-password/, "/settings"],
  [/^\/buddy/, "/buddy"],
];

/** Which destination a path belongs to. */
export function sectionOf(pathname: string): string {
  for (const [pattern, href] of OWNER) if (pattern.test(pathname)) return href;
  if (pathname === "/") return "/";
  const match = [...NAV, SETTINGS].find((item) => item.href !== "/" && pathname.startsWith(item.href));
  return match?.href ?? "/";
}
