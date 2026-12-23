import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuddyMock } from "./_mock/buddy";
import { OutfitsPreview } from "./_mock/outfits";
import { PlanMock } from "./_mock/plan";
import { QuickRecordMock } from "./_mock/quick-record";
import { ReportsMock } from "./_mock/reports";
import { Frame, Shell, type NavKey } from "./_mock/shell";
import { StatesMock } from "./_mock/states";
import { TablesMock } from "./_mock/tables";
import { TodayMock } from "./_mock/today";

export const metadata: Metadata = {
  title: "หน้าตาใหม่ (ตัวอย่าง) · Leaf Loop",
  robots: { index: false, follow: false },
};

const SCREENS = {
  today: { label: "วันนี้ (เควส)", nav: "today", Body: TodayMock },
  plan: { label: "แผน", nav: "plan", Body: PlanMock },
  tables: { label: "โต๊ะ", nav: "tables", Body: TablesMock },
  reports: { label: "รายงาน", nav: "reports", Body: ReportsMock },
  quick: { label: "บันทึกด่วน", nav: "today", Body: null },
  buddy: { label: "ตัวละคร + ร้าน", nav: "buddy", Body: BuddyMock },
  states: { label: "ว่าง / โหลด / ผิดพลาด", nav: "today", Body: StatesMock },
  outfits: { label: "ชุดต้นผัก", nav: "buddy", Body: null },
} as const satisfies Record<string, { label: string; nav: NavKey; Body: (() => React.ReactNode) | null }>;

type ScreenKey = keyof typeof SCREENS;
type View = "both" | "phone" | "wide";

const VIEWS: Record<View, string> = { both: "มือถือ + จอใหญ่", phone: "มือถือ", wide: "จอใหญ่" };

function Screen({ screen, size }: { screen: ScreenKey; size: "phone" | "wide" }) {
  const s = SCREENS[screen];
  const label = `${s.label} · ${size === "phone" ? "มือถือ 390px" : "จอใหญ่ 1280px"}`;
  if (screen === "quick") {
    return (
      <Frame size={size} label={label} height={size === "phone" ? 844 : 800}>
        <QuickRecordMock />
      </Frame>
    );
  }
  if (screen === "outfits") return size === "phone" ? <OutfitsPreview /> : null;
  const Body = s.Body;
  if (!Body) return null;
  return (
    <Frame size={size} label={label}>
      <Shell active={s.nav}>
        <Body />
      </Shell>
    </Frame>
  );
}

function Chip({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={`rounded-full px-4 py-2 text-sm transition-colors ${
        on ? "bg-primary font-medium text-primary-content" : "bg-base-100 text-soft hover:bg-base-300/60"
      }`}
    >
      {children}
    </Link>
  );
}

/** Development-only gallery of the redesign mockups (PRD 0002, issue 16). Synthetic data, no database. */
export default async function DesignPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.NODE_ENV === "production") notFound();

  const params = await searchParams;
  const rawScreen = typeof params.screen === "string" ? params.screen : "today";
  const rawView = typeof params.view === "string" ? params.view : "both";
  const all = rawScreen === "all";
  const screen: ScreenKey = rawScreen in SCREENS ? (rawScreen as ScreenKey) : "today";
  const view: View = rawView in VIEWS ? (rawView as View) : "both";
  const href = (next: { screen?: string; view?: string }) =>
    `/design?screen=${next.screen ?? (all ? "all" : screen)}&view=${next.view ?? view}`;

  return (
    <div className="flex min-h-dvh flex-col gap-8 px-4 py-8 sm:px-8">
      <header className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-medium">Leaf Loop · หน้าตาใหม่</h1>
          <p className="text-sm text-soft">ตัวอย่างสำหรับดูทิศทาง ข้อมูลสมมติ ไม่ได้ต่อฐานข้อมูล · ลองกดเควส แตะตัวละคร ลองของในร้าน แตะรุ่นในโต๊ะได้ ไม่มีอะไรถูกบันทึก</p>
        </div>
        <nav aria-label="เลือกหน้าจอ" className="flex flex-wrap gap-2">
          <Chip href={href({ screen: "all", view: "phone" })} on={all}>
            ดูทุกหน้า (มือถือ)
          </Chip>
          {(Object.keys(SCREENS) as ScreenKey[]).map((key) => (
            <Chip key={key} href={href({ screen: key })} on={!all && key === screen}>
              {SCREENS[key].label}
            </Chip>
          ))}
        </nav>
        {!all && (
          <nav aria-label="ขนาดจอ" className="flex flex-wrap gap-2">
            {(Object.keys(VIEWS) as View[]).map((v) => (
              <Chip key={v} href={href({ view: v })} on={v === view}>
                {VIEWS[v]}
              </Chip>
            ))}
          </nav>
        )}
      </header>

      {all ? (
        <div className="flex flex-wrap items-start gap-8">
          {(Object.keys(SCREENS) as ScreenKey[]).map((key) => (
            <Screen key={key} screen={key} size="phone" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {view !== "wide" && <Screen screen={screen} size="phone" />}
          {view !== "phone" && (
            <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8">
              <Screen screen={screen} size="wide" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
