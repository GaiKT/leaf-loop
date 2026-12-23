"use server";

import { redirect } from "next/navigation";
import * as z from "zod";
import { guarded } from "@/lib/action-guard";
import { getCurrentGrower } from "@/lib/dal";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { sendTestDigest } from "@/lib/morning-digest";
import { DigestSettingsSchema } from "@/lib/schemas";
import { telegramConfig } from "@/lib/telegram";

async function requireGrower() {
  const grower = await getCurrentGrower();
  if (!grower) redirect("/login");
  return grower;
}

export const updateDigestSettings = guarded(
  "digest.updateSettings",
  async function updateDigestSettings(_state: FormState, formData: FormData): Promise<FormState> {
    const grower = await requireGrower();
    const values = {
      digestEnabled: String(formData.get("digestEnabled") ?? ""),
      digestTime: String(formData.get("digestTime") ?? ""),
    };
    const parsed = DigestSettingsSchema.safeParse(values);
    if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values };
    await db.farm.update({ where: { id: grower.farmId }, data: parsed.data });
    return {
      success: true,
      message: parsed.data.digestEnabled ? `บันทึกแล้ว ส่งทุกเช้า ${parsed.data.digestTime} น.` : "ปิดสรุปตอนเช้าแล้ว",
    };
  },
);

/** "ส่งทดสอบ": today's digest goes out now, and Settings shows Telegram's answer. */
export const testDigest = guarded("digest.test", async function testDigest(): Promise<FormState> {
  const grower = await requireGrower();
  if (!telegramConfig()) return { message: "ยังไม่ได้ตั้ง TELEGRAM_BOT_TOKEN และ TELEGRAM_CHAT_ID ใน .env" };
  const result = await sendTestDigest({ id: grower.farmId, harvestWeekday: grower.farm.harvestWeekday });
  return result.ok ? { success: true, message: "ส่งแล้ว ดูในกลุ่ม Telegram ได้เลย" } : { message: `ส่งไม่สำเร็จ: ${result.reason}` };
});
