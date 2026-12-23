import type { AiMessage } from "./ai";
import { applyRates, rateImpact, type RateField } from "./actual-rates";
import type { RatesView } from "./actual-rates-db";

const round = (n: number | null) => (n === null ? null : Math.round(n * 10) / 10);

/** What the model is told about a Variety's Actual Rates. Every number is computed here, before the prompt. */
export function ratesFacts(view: RatesView) {
  const { variety, rates, kgPerWeek, capacity, otherSlots } = view;
  const usable = Object.values(rates).filter((r) => r.enough && r.suggested !== null && r.suggested !== r.current);
  const next = applyRates(variety, rates, usable.map((r) => r.field as RateField));
  const before = rateImpact(variety, kgPerWeek);
  const after = rateImpact(next, kgPerWeek);
  return {
    variety: variety.name,
    targetKgPerWeek: kgPerWeek,
    rates: {
      survivalPercent: { actual: round(rates.survival.actual), setting: variety.survivalPercent, batches: rates.survival.batches, enough: rates.survival.enough },
      gramsPerPlant: { actual: round(rates.gramsPerPlant.actual), setting: variety.gramsPerPlant, batches: rates.gramsPerPlant.batches, enough: rates.gramsPerPlant.enough },
      sowToTransplantDays: {
        actual: round(rates.sowToTransplant.actual),
        setting: variety.germinationDays + variety.nurseryDays,
        batches: rates.sowToTransplant.batches,
        enough: rates.sowToTransplant.enough,
      },
      growOutDaysApprox: { actual: round(rates.growOut.actual), setting: variety.growOutDays, batches: rates.growOut.batches, enough: rates.growOut.enough },
    },
    ifApplied: {
      plantsToSowPerWeek: { now: before.plantsToSow, after: after.plantsToSow },
      standingSlots: { now: before.standingSlots, after: after.standingSlots },
      farmSlotsUsed: { now: otherSlots + before.standingSlots, after: otherSlots + after.standingSlots },
      farmCapacity: capacity,
    },
  };
}

const SYSTEM = [
  "คุณเป็นผู้ช่วยของทีมฟาร์มผักไฮโดรโปนิกส์",
  "อธิบายเป็นภาษาไทย 2–3 ประโยค ว่าค่าจริงต่างจากค่าที่ตั้งไว้อย่างไร และถ้าเปลี่ยนตามค่าจริงจะมีผลกับฟาร์มอย่างไร (ต้องเพาะกี่ต้น ใช้หลุมเท่าไร พอไหม)",
  "ตัวเลขทุกตัวในข้อมูลคำนวณมาแล้ว ใช้ตามนั้น ห้ามคำนวณใหม่ ห้ามเดาตัวเลขที่ไม่มีในข้อมูล",
  "ค่าที่ enough เป็น false แปลว่าข้อมูลยังน้อย ให้บอกว่ายังไม่ควรเชื่อมาก",
  "ไม่ใช้ markdown ไม่ใช้อีโมจิ ไม่ทักทาย",
].join("\n");

export function ratesMessages(facts: ReturnType<typeof ratesFacts>): AiMessage[] {
  return [
    { role: "system", content: SYSTEM },
    { role: "user", content: `ข้อมูล (JSON):\n${JSON.stringify(facts)}` },
  ];
}
