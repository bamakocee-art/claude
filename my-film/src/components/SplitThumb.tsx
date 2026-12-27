// "DAY 1 vs YEAR N" split-screen thumbnail template (1280x720, drawn in 1920x1080 units like Thumb).
// Left = warm, safe daylight; right = dark, feral night. A clean, slightly tilted black line divides them
// (no lightning bolt: the user removed it).
// Labels sit at the top only, so the bottom-right corner stays clean for YouTube's timestamp.
// Palette and layout rules live in CLAUDE.md ("Split-screen thumbnail style").
import React from "react";
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { Thumb } from "./Thumb";

loadFont({ family: "Luckiest Guy", url: staticFile("fonts/LuckiestGuy.woff2"), weight: "400" });

export const SPLIT = {
  ink: "#111111",
  // left, DAY 1
  wall: "#E8D5B7",
  floor: "#C89D66",
  sun: "#FFF3C4",
  kid: "#FF8C1A",
  sweat: "#7FD3FF",
  // right, YEAR N
  sky: "#101B33",
  brick: "#3A2E3B",
  slate: "#1F2937",
  neon: "#B84DFF",
  moon: "#60A5FA",
  feralEye: "#FFF7A8",
  beastEye: "#FF2A2A",
  // labels
  label: "#FFE01A",
  labelDeep: "#FF6600",
};
const K = SPLIT.ink;

// the divider, top to bottom (slightly tilted)
const SPINE: [number, number][] = [
  [1010, -40], [890, 1120],
];
const sidePath = (side: "left" | "right") => {
  const line = SPINE.map(([x, y]) => `${x} ${y}`).join(" L ");
  return side === "left" ? `M -10 -40 L ${line} L -10 1120 Z` : `M 1930 -40 L ${line} L 1930 1120 Z`;
};

// ---------- backgrounds ----------
export const SplitRoom: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1100} height={1080} fill={SPLIT.wall} />
    <rect x={0} y={0} width={1100} height={60} fill="#F3E6CF" stroke={K} strokeWidth={8} />
    {/* window with golden light */}
    <rect x={560} y={150} width={300} height={360} fill={SPLIT.sun} stroke={K} strokeWidth={10} />
    <rect x={590} y={180} width={240} height={300} fill="#BFE6A8" stroke={K} strokeWidth={6} />
    <path d="M 590 400 Q 650 330 710 390 Q 770 320 830 380 L 830 480 L 590 480 Z" fill="#7CC46A" stroke={K} strokeWidth={5} />
    <line x1={710} y1={180} x2={710} y2={480} stroke={K} strokeWidth={8} />
    <line x1={590} y1={330} x2={830} y2={330} stroke={K} strokeWidth={8} />
    <path d="M 530 130 L 560 130 L 560 560 Q 520 560 510 520 Z" fill="#E0A55A" stroke={K} strokeWidth={7} />
    <path d="M 890 130 L 860 130 L 860 560 Q 900 560 910 520 Z" fill="#E0A55A" stroke={K} strokeWidth={7} />
    {/* framed picture */}
    <rect x={60} y={200} width={220} height={160} fill="#9CC9E8" stroke={K} strokeWidth={9} />
    <path d="M 70 340 Q 140 270 200 320 Q 240 290 270 330 L 270 350 L 70 350 Z" fill="#E9A84C" stroke={K} strokeWidth={4} />
    {/* floor */}
    <rect x={0} y={760} width={1100} height={320} fill={SPLIT.floor} stroke={K} strokeWidth={8} />
    {[820, 900, 1000].map((y) => (
      <line key={y} x1={0} y1={y} x2={1100} y2={y} stroke="#A77B48" strokeWidth={5} />
    ))}
    {/* sofa */}
    <g>
      <rect x={-40} y={560} width={360} height={220} rx={40} fill="#EFE3CF" stroke={K} strokeWidth={9} />
      <rect x={-40} y={480} width={330} height={150} rx={40} fill="#F6EDDD" stroke={K} strokeWidth={9} />
      <rect x={270} y={590} width={80} height={180} rx={34} fill="#EFE3CF" stroke={K} strokeWidth={9} />
    </g>
    {/* sun shafts */}
    <path d="M 590 180 L 830 180 L 1100 900 L 520 900 Z" fill={SPLIT.sun} opacity={0.35} />
  </g>
);

export const SplitAlley: React.FC = () => (
  <g>
    <rect x={850} y={0} width={1070} height={1080} fill={SPLIT.sky} />
    <circle cx={1500} cy={110} r={60} fill="#DCE8FF" stroke={K} strokeWidth={6} />
    <circle cx={1500} cy={110} r={130} fill={SPLIT.moon} opacity={0.18} />
    {/* far buildings */}
    <rect x={1250} y={180} width={180} height={600} fill={SPLIT.slate} stroke={K} strokeWidth={6} />
    <rect x={1560} y={220} width={170} height={560} fill={SPLIT.slate} stroke={K} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={1290 + (i % 2) * 70} y={240 + Math.floor(i / 2) * 120} width={36} height={50} fill={i === 1 ? "#FFD27A" : "#2D3B55"} stroke={K} strokeWidth={4} />
    ))}
    {/* near brick walls, in perspective */}
    <path d="M 850 0 L 1180 140 L 1180 820 L 850 1080 Z" fill={SPLIT.brick} stroke={K} strokeWidth={8} />
    <path d="M 1920 0 L 1780 140 L 1780 820 L 1920 1000 Z" fill={SPLIT.brick} stroke={K} strokeWidth={8} />
    {Array.from({ length: 9 }, (_, i) => (
      <g key={i}>
        <line x1={850} y1={110 + i * 105} x2={1180} y2={200 + i * 72} stroke="#2A2130" strokeWidth={4} />
        <line x1={1920} y1={90 + i * 105} x2={1780} y2={200 + i * 72} stroke="#2A2130" strokeWidth={4} />
      </g>
    ))}
    {/* neon strip + its glow */}
    <rect x={1795} y={240} width={26} height={170} rx={12} fill="#F0C8FF" stroke={K} strokeWidth={5} />
    <ellipse cx={1808} cy={325} rx={90} ry={160} fill={SPLIT.neon} opacity={0.22} />
    <rect x={1060} y={210} width={90} height={22} rx={10} fill="#F0C8FF" stroke={K} strokeWidth={5} />
    <ellipse cx={1105} cy={225} rx={100} ry={60} fill={SPLIT.neon} opacity={0.2} />
    {/* ground */}
    <path d="M 850 1080 L 1180 820 L 1780 820 L 1920 1000 L 1920 1080 Z" fill="#2B3240" stroke={K} strokeWidth={8} />
    <path d="M 1300 900 l 60 30 l -20 40 M 1600 960 l 50 -20" stroke="#161B26" strokeWidth={5} fill="none" />
    {/* bin */}
    <rect x={1640} y={700} width={150} height={180} fill="#2E4A3A" stroke={K} strokeWidth={7} />
  </g>
);

// ---------- characters (clean comic outlines) ----------
const limb = (d: string, w = 22, fill = SPLIT.kid) => (
  <g>
    <path d={d} stroke={K} strokeWidth={w + 14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d={d} stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>
);
const Drop: React.FC<{ x: number; y: number; r?: number; rot?: number; c?: string }> = ({ x, y, r = 14, rot = 0, c = SPLIT.sweat }) => (
  <path d={`M 0 ${-r * 1.9} Q ${r} ${-r * 0.4} ${r} ${r * 0.2} A ${r} ${r} 0 1 1 ${-r} ${r * 0.2} Q ${-r} ${-r * 0.4} 0 ${-r * 1.9} Z`} transform={`translate(${x} ${y}) rotate(${rot})`} fill={c} stroke={K} strokeWidth={4} />
);

// DAY 1: the nervous, sweating stickman sitting hugging his knees (head centre cx, cy; s = scale)
export const NervousKid: React.FC<{ cx: number; cy: number; s?: number }> = ({ cx, cy, s = 1 }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    {/* body + legs (stick style) */}
    <path d="M 0 100 L -10 330" stroke={K} strokeWidth={14} strokeLinecap="round" />
    <path d="M -10 330 L 90 230 L 120 400 M -10 330 L 50 250 L 60 410" stroke={K} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M 0 160 L 80 230 M 0 170 L 60 245" stroke={K} strokeWidth={14} strokeLinecap="round" />
    <circle cx={78} cy={232} r={18} fill={SPLIT.kid} stroke={K} strokeWidth={6} />
    <circle cx={60} cy={247} r={18} fill={SPLIT.kid} stroke={K} strokeWidth={6} />
    {/* head */}
    <circle cx={0} cy={0} r={120} fill={SPLIT.kid} stroke={K} strokeWidth={10} />
    <path d="M -80 -70 Q -40 -110 20 -105" stroke="#FFB566" strokeWidth={14} strokeLinecap="round" fill="none" />
    {/* worried eyes looking at the pet */}
    {[-42, 42].map((ex) => (
      <g key={ex}>
        <ellipse cx={ex} cy={-10} rx={34} ry={42} fill="#FFFFFF" stroke={K} strokeWidth={7} />
        <circle cx={ex + 14} cy={0} r={12} fill={K} />
        <circle cx={ex + 18} cy={-5} r={4} fill="#FFFFFF" />
      </g>
    ))}
    <path d="M -78 -56 Q -50 -64 -20 -84 M 78 -56 Q 50 -64 20 -84" stroke={K} strokeWidth={9} strokeLinecap="round" fill="none" />
    {/* wobbly open mouth */}
    <path d="M -46 62 Q -20 44 0 56 Q 22 44 48 60 Q 30 96 0 92 Q -30 96 -46 62 Z" fill="#7A1F2B" stroke={K} strokeWidth={7} />
    <path d="M -22 82 Q 0 72 22 82" fill="#F07A8A" stroke="none" />
    <Drop x={-130} y={-60} rot={-20} />
    <Drop x={140} y={-80} rot={20} />
    <Drop x={95} y={-10} r={11} />
    <Drop x={-150} y={20} r={10} rot={-30} />
  </g>
);

// YEAR N: the feral version, crouched, messy hair, ragged clothes, scratches, glowing eyes
export const FeralKid: React.FC<{ cx: number; cy: number; s?: number; hair?: string }> = ({ cx, cy, s = 1, hair = "#9A5B2C" }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    {/* limbs: crouched, one hand on the ground, one clawed hand raised */}
    {limb("M -30 210 Q -150 260 -170 380")}
    {limb("M 50 170 Q 160 150 200 40")}
    {limb("M -10 300 Q -120 330 -150 420 L -200 430")}
    {limb("M 20 300 Q 120 340 90 430 L 150 440")}
    {/* torso */}
    <path d="M -70 120 Q -90 230 -50 320 L 70 320 Q 100 230 70 120 Z" fill={SPLIT.kid} stroke={K} strokeWidth={9} />
    {/* ragged shirt */}
    <path d="M -76 130 L 76 130 Q 96 220 80 280 L 60 262 L 44 296 L 22 268 L 4 304 L -16 270 L -36 300 L -52 266 L -80 290 Q -96 220 -76 130 Z" fill="#6E5638" stroke={K} strokeWidth={7} />
    <path d="M -40 170 l 20 30 M 30 160 l -12 40" stroke={K} strokeWidth={5} />
    {/* claws */}
    <path d="M -220 430 l -14 14 M -200 434 l -6 18 M -180 430 l 4 18" stroke={K} strokeWidth={5} strokeLinecap="round" />
    <path d="M 190 30 l -6 -26 M 206 32 l 6 -24 M 216 46 l 22 -12" stroke={K} strokeWidth={7} strokeLinecap="round" />
    {/* head */}
    <circle cx={0} cy={0} r={120} fill={SPLIT.kid} stroke={K} strokeWidth={10} />
    {/* messy hair */}
    <path d="M -128 -10 L -150 -60 L -110 -70 L -140 -120 L -80 -110 L -90 -170 L -30 -130 L -10 -190 L 30 -130 L 80 -175 L 80 -110 L 140 -130 L 115 -70 L 155 -50 L 122 -18 Q 60 -80 0 -78 Q -70 -80 -128 -10 Z" fill={hair} stroke={K} strokeWidth={8} strokeLinejoin="round" />
    {/* glowing eyes + angry brows */}
    {[-44, 44].map((ex, i) => (
      <g key={ex}>
        <circle cx={ex} cy={-2} r={42} fill={SPLIT.feralEye} opacity={0.35} />
        <path d={`M ${ex - 30} ${-4 + (i ? 4 : -4)} Q ${ex} ${-30} ${ex + 30} ${-4 + (i ? -4 : 4)} Q ${ex} ${20} ${ex - 30} ${-4 + (i ? 4 : -4)} Z`} fill={SPLIT.feralEye} stroke={K} strokeWidth={6} />
      </g>
    ))}
    <path d="M -86 -48 L -16 -22 M 86 -48 L 16 -22" stroke={K} strokeWidth={12} strokeLinecap="round" />
    {/* toothy grin */}
    <path d="M -62 44 Q 0 96 62 44 Q 30 66 0 66 Q -30 66 -62 44 Z" fill="#FFFFFF" stroke={K} strokeWidth={7} />
    <path d="M -40 56 l 6 12 l 6 -10 l 8 12 l 6 -12 l 8 12 l 6 -12 l 8 12 l 6 -12 l 8 10" stroke={K} strokeWidth={4} fill="none" />
    {/* scratches */}
    <path d="M 70 20 l 26 -30 M 82 34 l 26 -30 M 94 48 l 22 -26" stroke="#9E2A2A" strokeWidth={6} strokeLinecap="round" />
    <path d="M -70 220 l 30 30 M -60 205 l 30 30" stroke="#9E2A2A" strokeWidth={5} strokeLinecap="round" />
  </g>
);

// cool rim light on the right side: purple from the left edge, blue from the right
export const RimDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="rim" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx={-10} dy={0} stdDeviation={6} floodColor={SPLIT.neon} floodOpacity={0.9} result="a" />
        <feDropShadow in="a" dx={10} dy={-4} stdDeviation={6} floodColor={SPLIT.moon} floodOpacity={0.9} />
      </filter>
      <filter id="warm" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx={0} dy={10} stdDeviation={8} floodColor="#7A4A1A" floodOpacity={0.35} />
      </filter>
      <linearGradient id="yearGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={SPLIT.label} />
        <stop offset="100%" stopColor={SPLIT.labelDeep} />
      </linearGradient>
    </defs>
  </svg>
);

const Label: React.FC<{ x: number; y: number; text: string; fill: string; rot: number; size: number }> = ({ x, y, text, fill, rot, size }) => (
  <g transform={`rotate(${rot} ${x} ${y})`} fontFamily="Luckiest Guy" fontSize={size} textAnchor="middle">
    <text x={x + 12} y={y + 12} fill={K} stroke={K} strokeWidth={26} strokeLinejoin="round">
      {text}
    </text>
    <text x={x} y={y} fill={fill} stroke={K} strokeWidth={22} strokeLinejoin="round" paintOrder="stroke">
      {text}
    </text>
  </g>
);

export const SplitThumb: React.FC<{ left: React.ReactNode; right: React.ReactNode; leftLabel?: string; rightLabel?: string }> = ({
  left,
  right,
  leftLabel = "DAY 1",
  rightLabel = "YEAR 10",
}) => (
  <Thumb>
    <RimDefs />
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <clipPath id="split-l">
          <path d={sidePath("left")} />
        </clipPath>
        <clipPath id="split-r">
          <path d={sidePath("right")} />
        </clipPath>
      </defs>
      <g clipPath="url(#split-l)">{left}</g>
      <g clipPath="url(#split-r)">{right}</g>
      <line x1={SPINE[0][0]} y1={SPINE[0][1]} x2={SPINE[1][0]} y2={SPINE[1][1]} stroke={K} strokeWidth={16} />
      <Label x={470} y={200} text={leftLabel} fill={SPLIT.label} rot={-6} size={190} />
      <Label x={1460} y={210} text={rightLabel} fill="url(#yearGrad)" rot={4} size={190} />
    </svg>
  </Thumb>
);
