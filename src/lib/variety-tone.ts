// Colours that tell Varieties apart on the Plan grid and the Table Slot grids. In-house, on the app's earthy
// palette; with more Varieties than colours they repeat. Each has a soft tint for backgrounds.
const TONES = [
  { fill: "oklch(55% 0.11 142)", soft: "oklch(55% 0.11 142 / 0.16)" }, // leaf green
  { fill: "oklch(47% 0.09 12)", soft: "oklch(47% 0.09 12 / 0.14)" }, // red oak
  { fill: "oklch(74% 0.1 118)", soft: "oklch(74% 0.1 118 / 0.22)" }, // lime
  { fill: "oklch(62% 0.11 45)", soft: "oklch(62% 0.11 45 / 0.16)" }, // clay
  { fill: "oklch(52% 0.07 240)", soft: "oklch(52% 0.07 240 / 0.14)" }, // denim
  { fill: "oklch(70% 0.09 75)", soft: "oklch(70% 0.09 75 / 0.2)" }, // brass
  { fill: "oklch(45% 0.06 300)", soft: "oklch(45% 0.06 300 / 0.14)" }, // plum
  { fill: "oklch(60% 0.08 190)", soft: "oklch(60% 0.08 190 / 0.16)" }, // teal
] as const;

export type Tone = (typeof TONES)[number];

/** A stable colour per Variety: by its place in the farm's Varieties sorted by name. */
export function varietyTones(varieties: { id: string; name: string }[]): Map<string, Tone> {
  const sorted = [...varieties].sort((a, b) => a.name.localeCompare(b.name, "th") || a.id.localeCompare(b.id));
  return new Map(sorted.map((v, i) => [v.id, TONES[i % TONES.length]]));
}
