import { redirect } from "next/navigation";
import { NavProgress } from "@/components/nav-progress";
import { AppChrome } from "@/components/shell/app-chrome";
import { getCurrentGrower, hasAnyGrower } from "@/lib/dal";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const grower = await getCurrentGrower();
  if (!grower) redirect((await hasAnyGrower()) ? "/login" : "/setup");
  // A temporary password has to be replaced before anything else can be used.
  if (grower.mustChangePassword) redirect("/change-password");

  return (
    <>
      <NavProgress />
      {/* The Plant Buddy grows with the farm's Level (issue 23); until then it is a seedling. */}
      <AppChrome farm={{ name: grower.farm.name, stage: 2 }}>{children}</AppChrome>
    </>
  );
}
