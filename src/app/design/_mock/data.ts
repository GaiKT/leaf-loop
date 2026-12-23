// Synthetic data for the /design mockups. Nothing here comes from the farm's database.

export const TODAY_LABEL = "พ. 23 ธ.ค.";

export const VARIETY_TONE = {
  greenOak: { name: "กรีนโอ๊ค", fill: "oklch(55% 0.11 142)", soft: "oklch(55% 0.11 142 / 0.16)" },
  redOak: { name: "เรดโอ๊ค", fill: "oklch(47% 0.09 12)", soft: "oklch(47% 0.09 12 / 0.14)" },
  cos: { name: "คอส", fill: "oklch(74% 0.1 118)", soft: "oklch(74% 0.1 118 / 0.22)" },
} as const;

export type VarietyKey = keyof typeof VARIETY_TONE;

export type QuestItem = {
  id: string;
  kind: "SOW" | "TRANSPLANT" | "HARVEST" | "ROUTINE";
  title: string;
  detail: string;
  state: "late" | "open" | "done";
  lateBy?: string;
  reading?: string;
  points?: number;
  action?: string;
};

export const QUEST: QuestItem[] = [
  {
    id: "q1",
    kind: "TRANSPLANT",
    title: "ย้ายปลูก เรดโอ๊ค",
    detail: "รุ่น 2 ธ.ค. · 96 ต้น · ลงโต๊ะ C",
    state: "late",
    lateBy: "ช้าไป 1 วัน",
    action: "บันทึกย้ายปลูก",
  },
  {
    id: "q2",
    kind: "SOW",
    title: "เพาะ กรีนโอ๊ค",
    detail: "99 ต้น · เก็บ จ. 1 ก.พ.",
    state: "open",
    action: "บันทึกเพาะ",
  },
  {
    id: "q3",
    kind: "ROUTINE",
    title: "เติมน้ำถังสารละลาย",
    detail: "งานประจำ · ทุกวัน",
    state: "open",
    action: "ทำแล้ว",
  },
  {
    id: "q4",
    kind: "SOW",
    title: "เพาะ คอส",
    detail: "110 ต้น · เก็บ จ. 8 ก.พ.",
    state: "done",
    points: 10,
  },
  {
    id: "q5",
    kind: "ROUTINE",
    title: "วัด EC/pH ตอนเช้า",
    detail: "งานประจำ · ทุกวัน",
    reading: "EC 1.4 · pH 6.1",
    state: "done",
    points: 5,
  },
];

export const WEEK_DOTS: { day: string; state: "complete" | "missed" | "empty" | "today" | "future" }[] = [
  { day: "จ", state: "complete" },
  { day: "อ", state: "complete" },
  { day: "พ", state: "today" },
  { day: "พฤ", state: "future" },
  { day: "ศ", state: "future" },
  { day: "ส", state: "future" },
  { day: "อา", state: "future" },
];

export const STREAK_DAYS = 6;

export const WEEK = {
  targetKg: 30,
  expectedKg: 27.4,
  lines: [
    { variety: "greenOak" as VarietyKey, target: 12, expected: 12.3 },
    { variety: "redOak" as VarietyKey, target: 10, expected: 7.4 },
    { variety: "cos" as VarietyKey, target: 8, expected: 7.7 },
  ],
};

export const AI_SUMMARY =
  "สัปดาห์นี้คาดว่าได้ 27.4 จาก 30 กก. ที่ขาดส่วนใหญ่เป็นเรดโอ๊ค เพราะรุ่น 25 พ.ย. รอดน้อยกว่าที่ตั้งไว้ วันนี้ย้ายรุ่น 2 ธ.ค. ให้เสร็จ จะได้ไม่เลื่อนไปสัปดาห์หน้า";

export type Placement = { variety: VarietyKey; batch: string; slots: number; harvest: string; daysLeft: number };

export const TABLES: { name: string; slots: number; placements: Placement[] }[] = [
  {
    name: "โต๊ะ A",
    slots: 200,
    placements: [
      { variety: "greenOak", batch: "23 พ.ย.", slots: 84, harvest: "จ. 28 ธ.ค.", daysLeft: 5 },
      { variety: "greenOak", batch: "30 พ.ย.", slots: 84, harvest: "จ. 4 ม.ค.", daysLeft: 12 },
    ],
  },
  {
    name: "โต๊ะ B",
    slots: 200,
    placements: [
      { variety: "cos", batch: "25 พ.ย.", slots: 70, harvest: "จ. 28 ธ.ค.", daysLeft: 5 },
      { variety: "redOak", batch: "25 พ.ย.", slots: 62, harvest: "จ. 28 ธ.ค.", daysLeft: 5 },
      { variety: "cos", batch: "2 ธ.ค.", slots: 66, harvest: "จ. 4 ม.ค.", daysLeft: 12 },
    ],
  },
  {
    name: "โต๊ะ C",
    slots: 144,
    placements: [{ variety: "redOak", batch: "18 พ.ย.", slots: 40, harvest: "จ. 28 ธ.ค.", daysLeft: 5 }],
  },
  {
    name: "โต๊ะ D",
    slots: 144,
    placements: [
      { variety: "greenOak", batch: "16 พ.ย.", slots: 84, harvest: "จ. 28 ธ.ค.", daysLeft: 5 },
      { variety: "cos", batch: "18 พ.ย.", slots: 52, harvest: "จ. 28 ธ.ค.", daysLeft: 5 },
    ],
  },
];

export const UPCOMING = [
  { when: "พฤ. 24 ธ.ค.", items: ["เพาะ เรดโอ๊ค 118 ต้น", "วัด EC/pH ตอนเช้า"] },
  { when: "จ. 28 ธ.ค.", items: ["เก็บ 6 รุ่น ราว 27 กก.", "ล้างถัง"] },
];

export type PlanWeek = {
  week: string;
  harvest: string;
  cells: Record<VarietyKey, { target: number; expected: number; kind: "actual" | "active" | "planned" | "missed" }>;
  slotsPeak: number;
};

export const CAPACITY = 688;

export const PLAN: PlanWeek[] = [
  {
    week: "21 ธ.ค.",
    harvest: "จ. 21",
    slotsPeak: 618,
    cells: {
      greenOak: { target: 12, expected: 12.6, kind: "actual" },
      redOak: { target: 10, expected: 9.1, kind: "actual" },
      cos: { target: 8, expected: 8.2, kind: "actual" },
    },
  },
  {
    week: "28 ธ.ค.",
    harvest: "จ. 28",
    slotsPeak: 634,
    cells: {
      greenOak: { target: 12, expected: 12.3, kind: "active" },
      redOak: { target: 10, expected: 7.4, kind: "active" },
      cos: { target: 8, expected: 7.7, kind: "active" },
    },
  },
  {
    week: "4 ม.ค.",
    harvest: "จ. 4",
    slotsPeak: 652,
    cells: {
      greenOak: { target: 12, expected: 12.1, kind: "active" },
      redOak: { target: 10, expected: 10.2, kind: "active" },
      cos: { target: 8, expected: 8.1, kind: "active" },
    },
  },
  {
    week: "11 ม.ค.",
    harvest: "จ. 11",
    slotsPeak: 660,
    cells: {
      greenOak: { target: 12, expected: 12, kind: "active" },
      redOak: { target: 10, expected: 0, kind: "missed" },
      cos: { target: 8, expected: 8, kind: "active" },
    },
  },
  {
    week: "18 ม.ค.",
    harvest: "จ. 18",
    slotsPeak: 702,
    cells: {
      greenOak: { target: 15, expected: 15, kind: "planned" },
      redOak: { target: 10, expected: 10, kind: "planned" },
      cos: { target: 8, expected: 8, kind: "planned" },
    },
  },
  {
    week: "25 ม.ค.",
    harvest: "จ. 25",
    slotsPeak: 712,
    cells: {
      greenOak: { target: 15, expected: 15, kind: "planned" },
      redOak: { target: 10, expected: 10, kind: "planned" },
      cos: { target: 8, expected: 8, kind: "planned" },
    },
  },
];

export const REPORT_WEEKS = [
  { week: "5 ต.ค.", target: 30, actual: 24.1 },
  { week: "12 ต.ค.", target: 30, actual: 27.8 },
  { week: "19 ต.ค.", target: 30, actual: 29.2 },
  { week: "26 ต.ค.", target: 30, actual: 31.0 },
  { week: "2 พ.ย.", target: 30, actual: 26.4 },
  { week: "9 พ.ย.", target: 30, actual: 30.6 },
  { week: "16 พ.ย.", target: 30, actual: 28.9 },
  { week: "23 พ.ย.", target: 30, actual: 29.7 },
  { week: "30 พ.ย.", target: 30, actual: 31.4 },
  { week: "7 ธ.ค.", target: 30, actual: 27.2 },
  { week: "14 ธ.ค.", target: 30, actual: 30.3 },
  { week: "21 ธ.ค.", target: 30, actual: 29.9 },
];

export const TABLE_YIELD = [
  { table: "โต๊ะ A", grams: 128 },
  { table: "โต๊ะ B", grams: 121 },
  { table: "โต๊ะ C", grams: 96 },
  { table: "โต๊ะ D", grams: 117 },
];

export const PH_READINGS = [6.0, 6.1, 6.0, 6.3, 6.5, 6.6, 6.2, 6.1, 6.0, 6.1, 6.2, 6.1, 6.0, 6.1];
export const EC_READINGS = [1.3, 1.4, 1.4, 1.5, 1.6, 1.7, 1.5, 1.4, 1.4, 1.3, 1.4, 1.4, 1.5, 1.4];

export const BUDDY = {
  level: 4,
  stageName: "ใบอ่อน",
  xp: 1240,
  xpNext: 1500,
  coins: 380,
};

export type ShopItem = {
  id: string;
  name: string;
  slot: "hat" | "shirt" | "tool" | "background";
  price: number;
  unlock: number;
  state: "equipped" | "owned" | "buy" | "short" | "locked";
};

export const SHOP: ShopItem[] = [
  { id: "straw-hat", name: "หมวกสาน", slot: "hat", price: 120, unlock: 1, state: "equipped" },
  { id: "apron", name: "ผ้ากันเปื้อนลายใบไม้", slot: "shirt", price: 160, unlock: 2, state: "equipped" },
  { id: "watering-can", name: "บัวรดน้ำ", slot: "tool", price: 90, unlock: 1, state: "owned" },
  { id: "cap", name: "หมวกแก๊ปเขียว", slot: "hat", price: 150, unlock: 3, state: "buy" },
  { id: "greenhouse", name: "ฉากโรงเรือน", slot: "background", price: 300, unlock: 4, state: "buy" },
  { id: "scale", name: "ตาชั่งผัก", slot: "tool", price: 420, unlock: 4, state: "short" },
  { id: "raincoat", name: "เสื้อกันฝน", slot: "shirt", price: 260, unlock: 6, state: "locked" },
  { id: "sunset", name: "ฉากเย็นริมสวน", slot: "background", price: 500, unlock: 8, state: "locked" },
];

export const HISTORY = [
  { what: "เพาะ คอส ตรงเวลา", when: "วันนี้ 07:40", amount: 10 },
  { what: "วัด EC/pH ตอนเช้า", when: "วันนี้ 06:55", amount: 5 },
  { what: "ครบเควสเมื่อวาน", when: "เมื่อวาน 16:20", amount: 20 },
  { what: "ซื้อผ้ากันเปื้อนลายใบไม้", when: "20 ธ.ค.", amount: -160 },
];
