export type FormState =
  | {
      errors?: Partial<Record<string, string[]>>;
      message?: string;
      success?: boolean;
      values?: Record<string, string>;
    }
  | undefined;

// Shown when saving fails for a reason the grower cannot fix. What they typed stays in the form.
export const SAVE_FAILED = "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง";
// The request never reached the server, e.g. the phone lost its signal.
export const NETWORK_FAILED = "เน็ตหลุด ลองอีกครั้ง";
// The database did not answer. Nothing was lost; it is worth trying again in a little while.
export const DB_DOWN = "ตอนนี้ต่อฐานข้อมูลไม่ได้ ข้อมูลไม่ได้หาย ลองใหม่อีกสักครู่";

// Fields that are never handed back to the browser, even to the person who typed them.
const SECRET_FIELD = /password|confirm|secret|token/i;

/** The text fields of a form as the grower typed them, minus secrets and framework fields. */
export function formValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value !== "string" || key.startsWith("$") || SECRET_FIELD.test(key)) continue;
    values[key] = value;
  }
  return values;
}
