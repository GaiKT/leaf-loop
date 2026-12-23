const SHORT = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

/** "ทุกวัน", "จ.–ศ." or the days Monday first ("จ. พ. ศ."). */
export function describeWeekdays(weekdays: number[]): string {
  const set = new Set(weekdays);
  if (set.size === 7) return "ทุกวัน";
  if (set.size === 5 && [1, 2, 3, 4, 5].every((d) => set.has(d))) return "จ.–ศ.";
  return [1, 2, 3, 4, 5, 6, 0].filter((d) => set.has(d)).map((d) => SHORT[d]).join(" ");
}
