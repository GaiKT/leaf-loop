"use server";

import { createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { guarded } from "@/lib/action-guard";
import { aiText } from "@/lib/ai";
import { loadRatesView } from "@/lib/actual-rates-db";
import { getCurrentGrower } from "@/lib/dal";
import type { FormState } from "@/lib/form-state";
import { ratesFacts, ratesMessages } from "@/lib/rates-explain";
import { cleanSummary } from "@/lib/summary";

// Answers keyed by the facts they were written from: the same data never asks twice, new data asks again.
const MAX_CACHED = 200;
const cache = new Map<string, string>();

/** "อธิบาย" on the Actual Rates card: two or three Thai sentences on what the rates mean for the farm. */
export const explainRates = guarded("rates.explain", async function explainRates(varietyId: string): Promise<FormState> {
  const grower = await getCurrentGrower();
  if (!grower) redirect("/login");
  const view = await loadRatesView({ id: grower.farmId, harvestWeekday: grower.farm.harvestWeekday }, varietyId);
  if (!view) return { message: "ไม่พบพันธุ์นี้" };
  if (!Object.values(view.rates).some((r) => r.enough)) return { message: "ข้อมูลยังน้อย ต้องมีอย่างน้อย 3 รุ่น" };

  const facts = ratesFacts(view);
  const key = `${grower.farmId}:${createHash("sha256").update(JSON.stringify(facts)).digest("hex")}`;
  const cached = cache.get(key);
  if (cached) return { success: true, message: cached };

  const text = cleanSummary(await aiText(ratesMessages(facts), { purpose: "rates.explain", timeoutMs: 20_000, maxTokens: 400, temperature: 0.3 }));
  if (!text) return { message: "AI ไม่ว่างตอนนี้ ลองใหม่อีกสักครู่" };
  if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value!);
  cache.set(key, text);
  return { success: true, message: text };
});
