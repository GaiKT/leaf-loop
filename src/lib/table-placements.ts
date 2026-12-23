import { daysBetween, formatThaiDate } from "./dates";
import type { loadFarmPlan } from "./farm-plan";
import { varietyTones } from "./variety-tone";

type LoadedPlan = Awaited<ReturnType<typeof loadFarmPlan>>;

/** The Placements standing on one Table, ready for the Slot grid: name, colour, plants and when to harvest. */
export function tablePlacements(loaded: LoadedPlan, tableId: string) {
  const { input, schedule, today } = loaded;
  const names = new Map(input.varieties.map((v) => [v.id, v.name]));
  const tones = varietyTones(input.varieties);
  const due = new Map(schedule.tasks.flatMap((t) => (t.kind === "HARVEST" ? [[t.placementId, t.dueDate] as const] : [])));

  return input.batches
    .flatMap((batch) =>
      batch.placements
        .filter((p) => p.tableId === tableId && p.harvestDate === null)
        .map((p) => {
          const date = due.get(p.id);
          const left = date ? daysBetween(today, date) : null;
          return {
            id: p.id,
            batchId: batch.id,
            variety: names.get(batch.varietyId) ?? "",
            color: tones.get(batch.varietyId)?.fill ?? "var(--color-primary)",
            plants: p.plantCount,
            harvest:
              left === null
                ? null
                : left < 0
                  ? `เก็บช้าไป ${-left} วัน`
                  : left === 0
                    ? "เก็บวันนี้"
                    : `เก็บ ${formatThaiDate(date!)} · อีก ${left} วัน`,
            late: left !== null && left < 0,
            transplantDate: p.transplantDate,
          };
        }),
    )
    .sort((a, b) => a.transplantDate.localeCompare(b.transplantDate));
}
