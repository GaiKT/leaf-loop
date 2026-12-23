import { redirect } from "next/navigation";
import { NavProgress } from "@/components/nav-progress";
import { AppChrome, type BuddyBadge } from "@/components/shell/app-chrome";
import { getCurrentGrower, hasAnyGrower } from "@/lib/dal";
import { levelFromXp, stageForLevel } from "@/lib/level";
import { logEvent, serializeError } from "@/lib/log";
import { loadTotals, recentXp } from "@/lib/quest-db";
import { buddyLook, equippedOf } from "@/lib/shop";

/** The Farm Buddy in the header. If it can't be loaded the header shows a plain icon; the app carries on. */
async function loadBadge(farmId: string, look: BuddyBadge["look"]): Promise<BuddyBadge | null> {
  try {
    const [{ xp }, recent] = await Promise.all([loadTotals(farmId), recentXp(farmId)]);
    const { level } = levelFromXp(xp);
    const before = levelFromXp(xp - recent).level;
    return { level, stage: stageForLevel(level), look, levelUp: level > before };
  } catch (error) {
    logEvent("buddy.badge.failed", { farmId, error: serializeError(error) }, "error");
    return null;
  }
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const grower = await getCurrentGrower();
  if (!grower) redirect((await hasAnyGrower()) ? "/login" : "/setup");
  // A temporary password has to be replaced before anything else can be used.
  if (grower.mustChangePassword) redirect("/change-password");

  return (
    <>
      <NavProgress />
      <AppChrome farm={{ name: grower.farm.name, buddyName: grower.farm.buddyName }} buddy={await loadBadge(grower.farmId, buddyLook(equippedOf(grower.farm)))}>
        {children}
      </AppChrome>
    </>
  );
}
