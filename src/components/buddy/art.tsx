// In-house SVG art for the Farm Buddy (Plant Buddy and what it wears, Items, scenes). Art spec: docs/art-spec.md.

export const CUP = "oklch(36% 0.035 150)";
const CUP_MESH = "oklch(46% 0.035 150)";
export const SPONGE = "oklch(89% 0.05 95)";
const LEAF = "oklch(62% 0.13 140)";
const LEAF_DARK = "oklch(50% 0.12 145)";
const LEAF_LIGHT = "oklch(76% 0.12 128)";
const INK = "oklch(28% 0.045 155)";
const CREAM = "oklch(96% 0.01 120)";
const STRAW = "oklch(83% 0.1 85)";
const STRAW_LIGHT = "oklch(86% 0.1 88)";
const MOSS = "oklch(47% 0.095 148)";
const MOSS_DARK = "oklch(40% 0.09 148)";
const WATER = "oklch(58% 0.06 215)";
const BRASS = "oklch(70% 0.09 75)";
const CLAY = "oklch(62% 0.11 45)";
const STEEL = "oklch(72% 0.015 240)";

export type Stage = 1 | 2 | 3 | 4 | 5;

function Leaf({ x, y, rx, ry, rotate, fill = LEAF }: { x: number; y: number; rx: number; ry: number; rotate: number; fill?: string }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} transform={`rotate(${rotate} ${x} ${y})`} />;
}

const CLAY_DARK = "oklch(52% 0.11 42)";
const BERRY = "oklch(58% 0.15 18)";
const BERRY_DARK = "oklch(48% 0.14 18)";
const SCARF = "oklch(66% 0.13 40)";
const SCARF_STRIPE = "oklch(88% 0.06 75)";
const BLOSSOM = "oklch(84% 0.08 5)";
const BLOSSOM_SUN = "oklch(87% 0.13 92)";

// Five petals round a centre, as unit offsets rounded so the server and the browser draw the same numbers.
const PETALS = [
  [1, 0],
  [0.31, 0.95],
  [-0.81, 0.59],
  [-0.81, -0.59],
  [0.31, -0.95],
];

/** A five-petal blossom of radius `r` (petal distance) round (cx, cy). */
function Blossom({ cx, cy, r, petal, fill }: { cx: number; cy: number; r: number; petal: number; fill: string }) {
  return (
    <g>
      {PETALS.map(([dx, dy]) => (
        <circle key={`${dx}-${dy}`} cx={cx + r * dx} cy={cy + r * dy} r={petal} fill={fill} />
      ))}
      <circle cx={cx} cy={cy} r={petal * 0.66} fill="oklch(74% 0.14 70)" />
    </g>
  );
}

/** What the Plant Buddy wears: item ids from the catalogue in lib/shop.ts, one per slot. */
export type BuddyLook = {
  hat?: "straw-hat" | "cap" | "bandana" | null;
  neck?: "scarf" | "bowtie" | "garland" | null;
  tool?: "watering-can" | "scale" | "shears" | null;
};

/**
 * Where a hat sits at each stage: the brim's bottom centre, a tilt and a size. The plant grows taller, so
 * the hat climbs with it; at stage 5 it tips onto the left leaves so the flower stalk stays in view.
 */
const HAT_AT: Record<Stage, { x: number; y: number; r: number; s: number }> = {
  1: { x: 56, y: 64, r: -12, s: 0.5 },
  2: { x: 60, y: 49, r: -4, s: 0.5 },
  3: { x: 60, y: 37, r: -4, s: 0.6 },
  4: { x: 60, y: 27, r: -5, s: 0.78 },
  5: { x: 45, y: 37, r: -24, s: 0.66 },
};

// Hats are drawn around the brim's bottom centre at (0, 0), about 48 wide and 24 tall.
const HAT_ART: Record<NonNullable<BuddyLook["hat"]>, React.ReactNode> = {
  "straw-hat": (
    <g>
      <ellipse cx="0" cy="-3" rx="24" ry="5.5" fill={STRAW} />
      <path d="M-20-3.5h40M-16-1h32" stroke="oklch(76% 0.1 82)" strokeWidth="0.9" strokeDasharray="2.4 2" />
      <path d="M-13-3c0-14 5-19 13-19s13 5 13 19z" fill={STRAW_LIGHT} />
      <path d="M-9-14h18M-11-18h12" stroke="oklch(79% 0.1 84)" strokeWidth="0.9" strokeDasharray="2.4 2" />
      <rect x="-13" y="-8" width="26" height="4.5" fill={MOSS} />
      <Leaf x={10} y={-10} rx={5} ry={2.4} rotate={-35} fill={LEAF_LIGHT} />
      <Leaf x={12} y={-7} rx={4} ry={2} rotate={-5} />
    </g>
  ),
  cap: (
    <g>
      <path d="M9-3h16a3.2 3.2 0 0 1 0 6.4H7z" fill={MOSS_DARK} />
      <path d="M-15 0c0-15 7-22 15-22s15 7 15 22z" fill={MOSS} />
      <path d="M0-22V0M-9-19q4 8 3 19M9-19q-4 8-3 19" stroke={MOSS_DARK} strokeWidth="1" fill="none" />
      <path d="M-15 0h30" stroke={MOSS_DARK} strokeWidth="2.4" />
      <circle cx="0" cy="-22" r="2.2" fill={MOSS_DARK} />
      <Leaf x={-5} y={-10} rx={3.6} ry={2} rotate={-35} fill={LEAF_LIGHT} />
    </g>
  ),
  bandana: (
    <g>
      <path d="M14-6l9 1-3 7zM14-6l6-7 3 7z" fill={CLAY_DARK} />
      <path d="M-16 0c0-16 7-22 16-22s16 6 16 22c-5-3-10-4.5-16-4.5S-11-3-16 0z" fill={CLAY} />
      {[
        [-8, -12],
        [1, -17],
        [8, -9],
        [-2, -8],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" fill="oklch(93% 0.03 60)" />
      ))}
      <circle cx="15" cy="-5.5" r="2.6" fill={CLAY_DARK} />
    </g>
  ),
};

/** Neck pieces sit on the cup: a scarf round the rim, a bow tie under the smile, a garland round the rim. */
const NECK_ART: Record<NonNullable<BuddyLook["neck"]>, React.ReactNode> = {
  scarf: (
    <g>
      <path d="M79 79l9 15-5 2-8-14zM82 79l12 11-4 3-10-11z" fill={SCARF} />
      <path d="M86 95l-1.5 2.6M89 94l-.6 3M92 92l1 2.6M94 90l2 1.8" stroke={SCARF} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M34.5 74h51l-1.4 8.5H35.9z" fill={SCARF} />
      <path d="M43 74v8.5M53 74v8.5M63 74v8.5M73 74v8.5" stroke={SCARF_STRIPE} strokeWidth="2" />
      <circle cx="81" cy="79" r="4" fill="oklch(58% 0.13 38)" />
    </g>
  ),
  bowtie: (
    <g>
      <path d="M60 104l-9-5.5v11zM60 104l9-5.5v11z" fill={BERRY} />
      <circle cx="54" cy="102" r="1" fill={CREAM} opacity="0.85" />
      <circle cx="54.5" cy="106.4" r="1" fill={CREAM} opacity="0.85" />
      <circle cx="66" cy="102" r="1" fill={CREAM} opacity="0.85" />
      <circle cx="65.5" cy="106.4" r="1" fill={CREAM} opacity="0.85" />
      <rect x="57.4" y="101.4" width="5.2" height="5.2" rx="1.6" fill={BERRY_DARK} />
    </g>
  ),
  garland: (
    <g>
      <path d="M36 78q24 6 48 0" stroke={LEAF_DARK} strokeWidth="1.4" fill="none" />
      {[
        [39, 79, -30],
        [53, 81.6, 20],
        [67, 81.6, -20],
        [81, 79, 30],
      ].map(([x, y, r]) => (
        <Leaf key={x} x={x + 3.5} y={y + 1} rx={3.2} ry={1.6} rotate={r} />
      ))}
      {[
        [36, 77.6, BLOSSOM],
        [46, 80.3, BLOSSOM_SUN],
        [60, 81.6, CREAM],
        [74, 80.3, BLOSSOM_SUN],
        [84, 77.6, BLOSSOM],
      ].map(([cx, cy, fill]) => (
        <Blossom key={cx as number} cx={cx as number} cy={cy as number} r={2.5} petal={2} fill={fill as string} />
      ))}
    </g>
  ),
};

/** Tools stand on the ground to the right of the cup; `hand` is where the leaf arm reaches for them. */
const TOOL_ART: Record<NonNullable<BuddyLook["tool"]>, { hand: [number, number]; art: React.ReactNode }> = {
  "watering-can": {
    hand: [99, 84],
    art: (
      <g>
        <path d="M106 99l9-9" stroke={WATER} strokeWidth="3.6" strokeLinecap="round" />
        <ellipse cx="116" cy="88.6" rx="2.2" ry="3.4" fill="oklch(48% 0.06 215)" transform="rotate(45 116 88.6)" />
        <path d="M91 92q8-13 16 0" stroke="oklch(48% 0.06 215)" strokeWidth="2.6" fill="none" />
        <rect x="87" y="91" width="22" height="19" rx="5" fill={WATER} />
        <path d="M87 97h22" stroke="oklch(66% 0.06 215)" strokeWidth="2" />
        <circle cx="117" cy="95" r="1" fill="oklch(70% 0.06 215)" />
        <circle cx="119" cy="99" r="1" fill="oklch(70% 0.06 215)" />
      </g>
    ),
  },
  scale: {
    hand: [87, 88],
    art: (
      <g>
        <path d="M100 91v6" stroke={INK} strokeWidth="2.4" />
        <ellipse cx="100" cy="90" rx="14" ry="2.8" fill={STEEL} />
        <Leaf x={95} y={86} rx={5.5} ry={3.2} rotate={-25} fill={LEAF_LIGHT} />
        <Leaf x={103} y={85.6} rx={5.5} ry={3.2} rotate={20} />
        <rect x="88" y="96" width="24" height="14" rx="4" fill={BRASS} />
        <circle cx="100" cy="103" r="5.2" fill={CREAM} />
        <path d="M100 103l3-3" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
        <path d="M95.6 99.6l.8.8M104.4 99.6l-.8.8" stroke={INK} strokeWidth="0.9" />
      </g>
    ),
  },
  shears: {
    hand: [93, 97],
    art: (
      <g>
        <path d="M100 100l10-22M103.5 101.5l13-18" stroke={STEEL} strokeWidth="3" strokeLinecap="round" />
        <path d="M110 78l1.4-2.6M116.5 83.5l2-2" stroke="oklch(86% 0.01 240)" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="96" cy="104" r="4.4" fill="none" stroke={CLAY} strokeWidth="3" />
        <circle cx="106" cy="106" r="4.4" fill="none" stroke={CLAY} strokeWidth="3" />
        <circle cx="101.6" cy="100.6" r="1.6" fill={INK} />
      </g>
    ),
  },
};

/** A leaf growing from the sponge that reaches out to hold a tool. */
function LeafArm({ to: [x, y] }: { to: [number, number] }) {
  return (
    <g>
      <path d={`M73 71Q${(73 + x) / 2} ${Math.min(y, 71) - 8} ${x} ${y}`} stroke={LEAF_DARK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Leaf x={x} y={y} rx={4.6} ry={2.8} rotate={35} />
    </g>
  );
}

/**
 * The Plant Buddy in its net cup. `stage` 1 seed … 5 flowering. `animate` turns on the idle loop: the
 * leaves sway from the sponge and the face blinks. Small repeated copies (stage rows) stay still.
 */
export function PlantBuddy({
  stage,
  look,
  className = "size-24",
  animate = false,
}: {
  stage: Stage;
  look?: BuddyLook;
  className?: string;
  animate?: boolean;
}) {
  const wear = animate ? "mk-wear" : undefined;
  const hat = look?.hat ? HAT_ART[look.hat] : null;
  const tool = look?.tool ? TOOL_ART[look.tool] : null;
  const neck = look?.neck ? NECK_ART[look.neck] : null;
  const at = HAT_AT[stage];
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {tool && (
        <g key={look!.tool} className={wear}>
          <LeafArm to={tool.hand} />
          {tool.art}
        </g>
      )}
      <g className={animate ? "mk-sway" : undefined}>
        {stage === 1 && (
          <g>
            <ellipse cx="60" cy="66" rx="6" ry="4.5" fill="oklch(58% 0.06 75)" />
            <path d="M60 62c0-5 3-7 6-7" stroke={LEAF} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </g>
        )}
        {stage === 2 && (
          <g>
            <path d="M60 70V52" stroke={LEAF_DARK} strokeWidth="3" strokeLinecap="round" />
            <Leaf x={50} y={50} rx={10} ry={6} rotate={-20} />
            <Leaf x={70} y={50} rx={10} ry={6} rotate={20} fill={LEAF_LIGHT} />
          </g>
        )}
        {stage === 3 && (
          <g>
            <path d="M60 70V46" stroke={LEAF_DARK} strokeWidth="3" strokeLinecap="round" />
            <Leaf x={46} y={56} rx={13} ry={7} rotate={-28} />
            <Leaf x={74} y={56} rx={13} ry={7} rotate={28} fill={LEAF_LIGHT} />
            <Leaf x={52} y={40} rx={11} ry={6} rotate={-55} fill={LEAF_LIGHT} />
            <Leaf x={68} y={38} rx={11} ry={6} rotate={55} />
          </g>
        )}
        {stage >= 4 && (
          <g>
            {stage === 5 && (
              <g>
                <path d="M60 60V14" stroke={LEAF_DARK} strokeWidth="2.6" strokeLinecap="round" />
                <path d="M60 30l-10-8M60 24l9-8" stroke={LEAF_DARK} strokeWidth="2" strokeLinecap="round" />
                {[
                  [60, 12],
                  [49, 20],
                  [70, 14],
                  [56, 6],
                ].map(([cx, cy]) => (
                  <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="oklch(86% 0.14 95)" />
                ))}
              </g>
            )}
            <Leaf x={38} y={58} rx={18} ry={10} rotate={-18} fill={LEAF_DARK} />
            <Leaf x={82} y={58} rx={18} ry={10} rotate={18} fill={LEAF_DARK} />
            <Leaf x={44} y={46} rx={17} ry={11} rotate={-40} />
            <Leaf x={76} y={46} rx={17} ry={11} rotate={40} />
            <Leaf x={60} y={40} rx={14} ry={18} rotate={0} fill={LEAF_LIGHT} />
            <Leaf x={52} y={54} rx={12} ry={9} rotate={-10} fill={LEAF_LIGHT} />
            <Leaf x={68} y={54} rx={12} ry={9} rotate={10} />
          </g>
        )}
        {hat && (
          <g transform={`translate(${at.x} ${at.y}) rotate(${at.r}) scale(${at.s})`}>
            <g key={look!.hat} className={wear}>
              {hat}
            </g>
          </g>
        )}
      </g>
      <rect x="44" y="66" width="32" height="12" rx="3" fill={SPONGE} />
      <path d="M36 76h48l-6 34H42z" fill={CUP} />
      <path d="M44 84v18M52 84v20M60 84v20M68 84v20M76 84v18" stroke={CUP_MESH} strokeWidth="1.4" />
      <g className={animate ? "mk-blink" : undefined}>
        <circle cx="52" cy="91" r="2.6" fill={CREAM} />
        <circle cx="68" cy="91" r="2.6" fill={CREAM} />
      </g>
      <path d="M55 97q5 4 10 0" stroke={CREAM} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {neck && (
        <g key={look!.neck} className={wear}>
          {neck}
        </g>
      )}
    </svg>
  );
}

/**
 * One net cup of the quest tray. Empty it shows only its sponge; filled it carries a seedling. `sprout`
 * plays the seedling growing in, `wave` the celebration when every quest of the day is done.
 */
export function NetCup({
  filled,
  sprout = false,
  wave = false,
  delay = 0,
  className = "h-12 w-10",
}: {
  filled: boolean;
  sprout?: boolean;
  wave?: boolean;
  delay?: number;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 40 48" className={className} aria-hidden="true">
      {filled && (
        <g className={wave ? "mk-wave" : undefined} style={{ transformOrigin: "20px 22px", animationDelay: `${delay}ms` }}>
          <path
            d="M20 22V10"
            stroke={LEAF_DARK}
            strokeWidth="2.4"
            strokeLinecap="round"
            className={sprout ? "mk-stem" : undefined}
            style={{ transformOrigin: "20px 22px" }}
          />
          <g className={sprout ? "mk-leaves" : undefined} style={{ transformOrigin: "20px 11px" }}>
            <Leaf x={14} y={10} rx={6.5} ry={3.6} rotate={-28} />
            <Leaf x={26} y={9} rx={6.5} ry={3.6} rotate={28} fill={LEAF_LIGHT} />
          </g>
        </g>
      )}
      <rect x="12" y="19" width="16" height="7" rx="2" fill={filled ? SPONGE : "oklch(91.5% 0.022 125)"} />
      <path d="M7 25h26l-4 21H11z" fill={filled ? CUP : "oklch(80% 0.025 140)"} />
      <path d="M13 30v12M20 30v13M27 30v12" stroke={filled ? CUP_MESH : "oklch(86% 0.02 140)"} strokeWidth="1.2" />
    </svg>
  );
}

/** Shop art for each Item: the thing itself, drawn in the buddy's palette. */
export function ItemArt({ id, className = "size-16" }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {id === "straw-hat" && (
        <g>
          <ellipse cx="32" cy="40" rx="27" ry="7" fill={STRAW} />
          <path d="M18 40c0-14 6-20 14-20s14 6 14 20z" fill={STRAW_LIGHT} />
          <rect x="18" y="34" width="28" height="4" fill={MOSS} />
        </g>
      )}
      {id === "cap" && (
        <g>
          <path d="M14 42c0-16 8-24 18-24s18 8 18 24z" fill={MOSS} />
          <path d="M44 40h12a3 3 0 0 1 0 6H42z" fill={MOSS_DARK} />
          <circle cx="32" cy="19" r="2.4" fill={MOSS_DARK} />
        </g>
      )}
      {id === "bandana" && (
        <g>
          <path d="M8 44c0-20 10-30 24-30s24 10 24 30c-7-5-15-7-24-7s-17 2-24 7z" fill={CLAY} />
          {[
            [22, 28],
            [34, 22],
            [44, 30],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill="oklch(92% 0.03 60)" />
          ))}
          <path d="M54 40l7 5-5 5" fill={CLAY} />
        </g>
      )}
      {id === "scarf" && (
        <g>
          <path d="M40 30l8 22-6 2-7-21zM44 30l13 17-5 4-11-18z" fill={SCARF} />
          <path d="M10 22h44l-2 12H12z" fill={SCARF} />
          <path d="M20 22v12M30 22v12M40 22v12" stroke={SCARF_STRIPE} strokeWidth="3" />
          <circle cx="44" cy="30" r="5.5" fill="oklch(58% 0.13 38)" />
        </g>
      )}
      {id === "bowtie" && (
        <g>
          <path d="M32 32L14 21v22zM32 32l18-11v22z" fill={BERRY} />
          {[
            [21, 27],
            [22, 37],
            [43, 27],
            [42, 37],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill={CREAM} opacity="0.85" />
          ))}
          <rect x="27" y="27" width="10" height="10" rx="3" fill={BERRY_DARK} />
        </g>
      )}
      {id === "garland" && (
        <g>
          <path d="M8 22q24 30 48 0" stroke={LEAF_DARK} strokeWidth="2" fill="none" />
          {[
            [8, 22, BLOSSOM],
            [17, 34, BLOSSOM_SUN],
            [32, 40, CREAM],
            [47, 34, BLOSSOM_SUN],
            [56, 22, BLOSSOM],
          ].map(([cx, cy, fill]) => (
            <Blossom key={cx as number} cx={cx as number} cy={cy as number} r={4} petal={3.2} fill={fill as string} />
          ))}
        </g>
      )}
      {id === "shears" && (
        <g>
          <circle cx="20" cy="46" r="7" fill="none" stroke={CLAY} strokeWidth="4" />
          <circle cx="34" cy="50" r="7" fill="none" stroke={CLAY} strokeWidth="4" />
          <path d="M25 40l22-26M30 44l24-20" stroke={STEEL} strokeWidth="4" strokeLinecap="round" />
          <circle cx="29" cy="40" r="2.4" fill={INK} />
        </g>
      )}
      {id === "watering-can" && (
        <g>
          <rect x="12" y="28" width="28" height="22" rx="6" fill={WATER} />
          <path d="M40 34l14-12" stroke={WATER} strokeWidth="5" strokeLinecap="round" />
          <path d="M51 18l6 6" stroke="oklch(48% 0.06 215)" strokeWidth="4" strokeLinecap="round" />
          <path d="M16 28q10-16 20 0" stroke="oklch(48% 0.06 215)" strokeWidth="3" fill="none" />
        </g>
      )}
      {id === "scale" && (
        <g>
          <path d="M32 6v8" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="26" r="12" fill={BRASS} />
          <circle cx="32" cy="26" r="8" fill={CREAM} />
          <path d="M32 26l4-5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32 38v8" stroke={INK} strokeWidth="1.6" />
          <path d="M18 46h28l-4 9H22z" fill={BRASS} />
        </g>
      )}
      {id === "greenhouse" && (
        <g>
          <rect x="4" y="50" width="56" height="8" rx="4" fill="oklch(78% 0.07 130)" />
          <path d="M10 50V30Q32 8 54 30v20z" fill="oklch(94% 0.03 160)" stroke="oklch(62% 0.04 160)" strokeWidth="2" />
          <path d="M22 50V22M32 50V16M42 50V22" stroke="oklch(62% 0.04 160)" strokeWidth="1.6" />
          <circle cx="16" cy="46" r="3" fill={LEAF} />
          <circle cx="48" cy="46" r="3" fill={LEAF_LIGHT} />
        </g>
      )}
      {id === "sunset" && (
        <g>
          <rect x="4" y="8" width="56" height="48" rx="10" fill="oklch(86% 0.08 60)" />
          <circle cx="32" cy="40" r="12" fill="oklch(78% 0.14 50)" />
          <path d="M4 42h56v4a10 10 0 0 1-10 10H14A10 10 0 0 1 4 46z" fill="oklch(58% 0.1 140)" />
          <path d="M14 42v-8M50 42v-10" stroke="oklch(42% 0.08 145)" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/** Scene backdrops the Farm Buddy can stand in front of. */
export const SCENES = {
  garden:
    "radial-gradient(120% 90% at 50% 110%, oklch(86% 0.07 130), transparent 60%), linear-gradient(oklch(95% 0.035 110), oklch(90% 0.05 125))",
  greenhouse:
    "radial-gradient(120% 90% at 50% 110%, oklch(84% 0.07 140), transparent 60%), linear-gradient(oklch(96% 0.025 170), oklch(90% 0.04 150))",
  sunset:
    "radial-gradient(60% 60% at 50% 78%, oklch(86% 0.12 60), transparent 70%), linear-gradient(oklch(90% 0.06 40), oklch(85% 0.08 75))",
} as const;

export type SceneKey = keyof typeof SCENES;
