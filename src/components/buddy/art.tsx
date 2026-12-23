// In-house SVG art for the Farm Buddy (Plant Buddy, Farmer, Items, scenes). Art spec: docs/art-spec.md.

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
const RAIN = "oklch(84% 0.13 92)";
const BRASS = "oklch(70% 0.09 75)";

export type Stage = 1 | 2 | 3 | 4 | 5;

function Leaf({ x, y, rx, ry, rotate, fill = LEAF }: { x: number; y: number; rx: number; ry: number; rotate: number; fill?: string }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} transform={`rotate(${rotate} ${x} ${y})`} />;
}

/**
 * The Plant Buddy in its net cup. `stage` 1 seed … 5 flowering. `animate` turns on the idle loop: the
 * leaves sway from the sponge and the face blinks. Small repeated copies (stage rows) stay still.
 */
export function PlantBuddy({ stage, className = "size-24", animate = false }: { stage: Stage; className?: string; animate?: boolean }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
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
      </g>
      <rect x="44" y="66" width="32" height="12" rx="3" fill={SPONGE} />
      <path d="M36 76h48l-6 34H42z" fill={CUP} />
      <path d="M44 84v18M52 84v20M60 84v20M68 84v20M76 84v18" stroke={CUP_MESH} strokeWidth="1.4" />
      <g className={animate ? "mk-blink" : undefined}>
        <circle cx="52" cy="91" r="2.6" fill={CREAM} />
        <circle cx="68" cy="91" r="2.6" fill={CREAM} />
      </g>
      <path d="M55 97q5 4 10 0" stroke={CREAM} strokeWidth="1.8" fill="none" strokeLinecap="round" />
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

export type FarmerLook = {
  hat?: "straw" | "cap" | "bandana" | null;
  shirt?: "apron" | "raincoat" | "overalls" | "plain";
  tool?: "can" | "scale" | "shears" | null;
};

const CLAY = "oklch(62% 0.11 45)";
const DENIM = "oklch(52% 0.07 240)";
const STEEL = "oklch(72% 0.015 240)";

/**
 * The Farmer, dressed in the equipped Items. `animate` adds breathing and blinking; each worn Item is keyed
 * so putting on a different one drops it into place.
 */
export function Farmer({ look, className = "h-48", animate = false }: { look: FarmerLook; className?: string; animate?: boolean }) {
  const skin = "oklch(80% 0.06 60)";
  return (
    <svg viewBox="0 0 160 200" className={className} aria-hidden="true">
      <rect x="62" y="160" width="14" height="30" rx="7" fill={CUP} />
      <rect x="84" y="160" width="14" height="30" rx="7" fill={CUP} />
      <g className={animate ? "mk-breathe" : undefined}>
        <rect x="48" y="104" width="64" height="66" rx="26" fill={look.shirt === "raincoat" ? RAIN : "oklch(78% 0.07 130)"} />
        {look.shirt === "apron" && (
          <g key="apron" className={animate ? "mk-wear" : undefined}>
            <path d="M60 120h40v42a14 14 0 0 1-14 14h-12a14 14 0 0 1-14-14z" fill={MOSS} />
            {[
              [70, 136],
              [88, 146],
              [74, 158],
            ].map(([cx, cy]) => (
              <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx="5" ry="2.6" fill="oklch(80% 0.07 130)" transform={`rotate(-30 ${cx} ${cy})`} />
            ))}
            <path d="M60 120l-6-12M100 120l6-12" stroke={MOSS} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}
        {look.shirt === "raincoat" && (
          <g key="raincoat" className={animate ? "mk-wear" : undefined}>
            <path d="M80 108v62" stroke="oklch(70% 0.12 88)" strokeWidth="2" />
            {[124, 140, 156].map((cy) => (
              <circle key={cy} cx="86" cy={cy} r="2.4" fill="oklch(62% 0.1 80)" />
            ))}
          </g>
        )}
        {look.shirt === "overalls" && (
          <g key="overalls" className={animate ? "mk-wear" : undefined}>
            <path d="M58 126h44v38a10 10 0 0 1-10 10H68a10 10 0 0 1-10-10z" fill={DENIM} />
            <path d="M62 126l-4-18M98 126l4-18" stroke={DENIM} strokeWidth="5" strokeLinecap="round" />
            <rect x="70" y="136" width="20" height="14" rx="3" fill="oklch(46% 0.07 240)" />
            <circle cx="62" cy="128" r="2.4" fill={BRASS} />
            <circle cx="98" cy="128" r="2.4" fill={BRASS} />
          </g>
        )}
        <circle cx="44" cy="140" r="9" fill={skin} />
        <circle cx="116" cy="140" r="9" fill={skin} />
        {look.tool === "can" && (
          <g key="can" className={animate ? "mk-wear" : undefined}>
            <rect x="112" y="138" width="26" height="22" rx="6" fill={WATER} />
            <path d="M138 144l14-10" stroke={WATER} strokeWidth="5" strokeLinecap="round" />
            <path d="M116 138q9-14 18 0" stroke="oklch(48% 0.06 215)" strokeWidth="3" fill="none" />
          </g>
        )}
        {look.tool === "scale" && (
          <g key="scale" className={animate ? "mk-wear" : undefined}>
            <path d="M118 132v10" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="118" cy="152" r="10" fill={BRASS} />
            <circle cx="118" cy="152" r="6.5" fill={CREAM} />
            <path d="M118 152l3-4" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M108 170h20l-3 6h-14z" fill={BRASS} />
            <path d="M118 162v8" stroke={INK} strokeWidth="1.4" />
          </g>
        )}
        {look.tool === "shears" && (
          <g key="shears" className={animate ? "mk-wear" : undefined}>
            <circle cx="114" cy="150" r="5" fill="none" stroke={CLAY} strokeWidth="3.2" />
            <circle cx="124" cy="152" r="5" fill="none" stroke={CLAY} strokeWidth="3.2" />
            <path d="M118 146l16-20M121 148l18-16" stroke={STEEL} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}
        <circle cx="80" cy="78" r="30" fill={skin} />
        <g className={animate ? "mk-blink mk-blink-late" : undefined}>
          <circle cx="69" cy="80" r="3" fill={INK} />
          <circle cx="91" cy="80" r="3" fill={INK} />
        </g>
        <circle cx="63" cy="89" r="4.5" fill="oklch(74% 0.09 30 / 0.55)" />
        <circle cx="97" cy="89" r="4.5" fill="oklch(74% 0.09 30 / 0.55)" />
        <path d="M73 92q7 6 14 0" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        {look.hat === "straw" && (
          <g key="straw" className={animate ? "mk-wear" : undefined}>
            <ellipse cx="80" cy="56" rx="48" ry="10" fill={STRAW} />
            <path d="M56 56c0-20 10-28 24-28s24 8 24 28z" fill={STRAW_LIGHT} />
            <rect x="56" y="48" width="48" height="6" fill={MOSS} />
          </g>
        )}
        {look.hat === "bandana" && (
          <g key="bandana" className={animate ? "mk-wear" : undefined}>
            <path d="M51 70c0-24 13-34 29-34s29 10 29 34c-8-6-18-9-29-9s-21 3-29 9z" fill={CLAY} />
            {[
              [66, 52],
              [82, 46],
              [96, 56],
            ].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.2" fill="oklch(92% 0.03 60)" />
            ))}
            <path d="M107 64l10 6-6 6" fill={CLAY} />
          </g>
        )}
        {look.hat === "cap" && (
          <g key="cap" className={animate ? "mk-wear" : undefined}>
            <path d="M52 62c0-22 12-32 28-32s28 10 28 32z" fill={MOSS} />
            <path d="M98 60h26a4 4 0 0 1 0 8h-30z" fill={MOSS_DARK} />
          </g>
        )}
      </g>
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
      {id === "apron" && (
        <g>
          <path d="M22 22l-4-10M42 22l4-10" stroke={MOSS} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M20 22h24v26a8 8 0 0 1-8 8h-8a8 8 0 0 1-8-8z" fill={MOSS} />
          {[
            [27, 32],
            [37, 40],
            [29, 48],
          ].map(([cx, cy]) => (
            <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx="3.6" ry="1.9" fill="oklch(80% 0.07 130)" transform={`rotate(-30 ${cx} ${cy})`} />
          ))}
        </g>
      )}
      {id === "raincoat" && (
        <g>
          <path d="M20 14q12-8 24 0l6 12-4 2v26H18V28l-4-2z" fill={RAIN} />
          <path d="M32 18v36" stroke="oklch(70% 0.12 88)" strokeWidth="1.6" />
          {[28, 38, 48].map((cy) => (
            <circle key={cy} cx="36" cy={cy} r="1.8" fill="oklch(62% 0.1 80)" />
          ))}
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
      {id === "overalls" && (
        <g>
          <path d="M20 26l-3-14M44 26l3-14" stroke={DENIM} strokeWidth="4" strokeLinecap="round" />
          <path d="M16 26h32v24a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill={DENIM} />
          <rect x="25" y="32" width="14" height="10" rx="2" fill="oklch(46% 0.07 240)" />
          <circle cx="20" cy="28" r="2" fill={BRASS} />
          <circle cx="44" cy="28" r="2" fill={BRASS} />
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
