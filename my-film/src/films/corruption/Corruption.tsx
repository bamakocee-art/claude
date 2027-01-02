// "The 7 Levels of Corruption (Level 7 Is Terrifying)"  —  word: SUNLIGHT
// Second NEON film. Levels run from least to most corrupt, one real country each, scores from
// Transparency International's Corruption Perceptions Index 2025 (published Feb 2026).
// A reporter tries to open the same tiny shop in every country. Open-Loop Chaining script; the
// opening question (what separates level 1 from level 7?) closes with the twist in s23–s26.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { HouseStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Glow, Moon } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { useTextless } from "../../components/Textless";
import { BAR, GROUND, H, W } from "../../components/theme";
import { Cam, Coin, Earth, Flash, N, Person, Pop, Shadow, ShadowLine, Shots, SP, Svg, Txt } from "../wealth/Wealth";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const CORRUPTION_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);

const CY = "#22E4FF";
const MG = "#FF3DF2";
const YE = "#FFE66D";
const GREEN = "#7CFF4F"; // dirty money
const RED = "#FF3B4E";
const WH = "#E9F8FF";
const GOLD = "#FFC94D";
const DARK = "rgba(4,2,16,0.85)";

// ---------------- countries ----------------
type Country = { name: string; score: number; flag: React.FC<{ w: number }> };
const FlagFrame: React.FC<{ w: number; children: React.ReactNode }> = ({ w, children }) => {
  const h = w * 0.66;
  return (
    <g>
      <defs>
        <clipPath id={`flagclip-${w}`}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} />
        </clipPath>
      </defs>
      <g clipPath={`url(#flagclip-${w})`}>{children}</g>
      <N>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="none" stroke={WH} strokeWidth={4} />
      </N>
    </g>
  );
};
const DK: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.66;
  return (
    <FlagFrame w={w}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#C8102E" />
      <rect x={-w / 2 + w * 0.3} y={-h / 2} width={w * 0.12} height={h} fill="#FFF" />
      <rect x={-w / 2} y={-h * 0.06} width={w} height={h * 0.12} fill="#FFF" />
    </FlagFrame>
  );
};
const CA: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.66;
  const s = w / 240;
  return (
    <FlagFrame w={w}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#FFF" />
      <rect x={-w / 2} y={-h / 2} width={w * 0.25} height={h} fill="#D52B1E" />
      <rect x={w / 4} y={-h / 2} width={w * 0.25} height={h} fill="#D52B1E" />
      <path transform={`scale(${s})`} d="M 0 -44 L 8 -26 L 20 -32 L 16 -8 L 30 -16 L 26 -4 L 38 0 L 22 12 L 26 22 L 4 18 L 4 40 L -4 40 L -4 18 L -26 22 L -22 12 L -38 0 L -26 -4 L -30 -16 L -16 -8 L -20 -32 L -8 -26 Z" fill="#D52B1E" />
    </FlagFrame>
  );
};
const US: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.66;
  return (
    <FlagFrame w={w}>
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x={-w / 2} y={-h / 2 + (i * h) / 13} width={w} height={h / 13 + 0.5} fill={i % 2 ? "#FFF" : "#B22234"} />)}
      <rect x={-w / 2} y={-h / 2} width={w * 0.42} height={(h * 7) / 13} fill="#3C3B6E" />
      {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={-w / 2 + w * 0.04 + (i % 5) * w * 0.085} cy={-h / 2 + h * 0.06 + Math.floor(i / 5) * h * 0.12} r={w * 0.012} fill="#FFF" />)}
    </FlagFrame>
  );
};
const BR: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.66;
  return (
    <FlagFrame w={w}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#009C3B" />
      <path d={`M 0 ${-h * 0.4} L ${w * 0.42} 0 L 0 ${h * 0.4} L ${-w * 0.42} 0 Z`} fill="#FFDF00" />
      <circle r={h * 0.22} fill="#002776" />
      <path d={`M ${-h * 0.21} ${-h * 0.04} Q 0 ${-h * 0.1} ${h * 0.21} ${h * 0.05}`} stroke="#FFF" strokeWidth={w * 0.015} fill="none" />
    </FlagFrame>
  );
};
const MX: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.66;
  return (
    <FlagFrame w={w}>
      <rect x={-w / 2} y={-h / 2} width={w / 3} height={h} fill="#006847" />
      <rect x={-w / 6} y={-h / 2} width={w / 3} height={h} fill="#FFF" />
      <rect x={w / 6} y={-h / 2} width={w / 3} height={h} fill="#CE1126" />
      <circle r={h * 0.13} fill="none" stroke="#8C5A2B" strokeWidth={w * 0.018} />
      <circle r={h * 0.05} fill="#8C5A2B" />
    </FlagFrame>
  );
};
const RU: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.66;
  return (
    <FlagFrame w={w}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h / 3} fill="#FFF" />
      <rect x={-w / 2} y={-h / 6} width={w} height={h / 3} fill="#0039A6" />
      <rect x={-w / 2} y={h / 6} width={w} height={h / 3} fill="#D52B1E" />
    </FlagFrame>
  );
};
const SS: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.66;
  const star = (cx: number, cy: number, r: number) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rr = i % 2 ? r * 0.42 : r;
      return `${i ? "L" : "M"} ${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr}`;
    }).join(" ") + " Z";
  return (
    <FlagFrame w={w}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#FFF" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.28} fill="#000" />
      <rect x={-w / 2} y={-h * 0.18} width={w} height={h * 0.36} fill="#DA121A" />
      <rect x={-w / 2} y={h * 0.22} width={w} height={h * 0.28} fill="#078930" />
      <path d={`M ${-w / 2} ${-h / 2} L ${-w / 2 + w * 0.36} 0 L ${-w / 2} ${h / 2} Z`} fill="#0F47AF" />
      <path d={star(-w / 2 + w * 0.12, 0, h * 0.11)} fill="#FCDD09" />
    </FlagFrame>
  );
};
const COUNTRIES: Country[] = [
  { name: "DENMARK", score: 89, flag: DK },
  { name: "CANADA", score: 75, flag: CA },
  { name: "UNITED STATES", score: 64, flag: US },
  { name: "BRAZIL", score: 35, flag: BR },
  { name: "MEXICO", score: 27, flag: MX },
  { name: "RUSSIA", score: 22, flag: RU },
  { name: "SOUTH SUDAN", score: 9, flag: SS },
];
export const FLAGS = { DK, CA, US, BR, MX, RU, SS };
// colour of a level: clean cyan → toxic green → red
const LV_COL = [CY, CY, WH, YE, GREEN, GREEN, RED];

// the country card that slams in at the start of each level
const CountryCard: React.FC<{ t: number; lv: number; x?: number; y?: number; until?: number }> = ({ t, lv, x = 1500, y = 330, until = 1e9 }) => {
  const c = COUNTRIES[lv];
  const F = c.flag;
  const k = ip(t, [0, 8, 14], [0, 1.12, 1], Easing.out(Easing.quad));
  const o = ip(t, [until - 10, until], [1, 0]);
  const score = Math.round(ip(t, [6, 30], [100, c.score], Easing.out(Easing.quad)));
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${k})`}>
      <F w={260} />
      <Txt x={0} y={150} text={c.name} size={40} c={WH} />
      <Txt x={0} y={230} text={`${score}/100`} size={70} c={LV_COL[lv]} />
    </g>
  );
};

// ---------------- props ----------------
const Hero: React.FC<{ t: number; x: number; y?: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; hands?: [Pt | null, Pt | null]; walkPhase?: number; tired?: number }> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 0.62} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} hands={p.hands} tired={p.tired} item="badge" />
);
// a small shop front
const Shop: React.FC<{ x: number; t: number; open?: number; closed?: boolean; c?: string }> = ({ x, t, open = 1, closed = false, c = CY }) => (
  <g transform={`translate(${x} ${GROUND})`}>
    <Glow id={`shop-${Math.round(x)}`} cx={0} cy={-150} r={260} color={YE} intensity={0.35 * open} />
    <N>
      <rect x={-170} y={-300} width={340} height={300} fill={DARK} stroke={c} strokeWidth={5} />
      <path d={`M -190 -300 ${Array.from({ length: 8 }, (_, i) => `L ${-190 + i * 47.5 + 24} -340 L ${-190 + (i + 1) * 47.5} -300`).join(" ")}`} fill="none" stroke={MG} strokeWidth={4} />
      <rect x={-140} y={-240} width={150} height={120} fill={YE} fillOpacity={0.18 * open} stroke={YE} strokeWidth={3} />
      <rect x={40} y={-220} width={100} height={220} fill={DARK} stroke={c} strokeWidth={4} />
    </N>
    {closed ? (
      <g transform="translate(-65 -180) rotate(-8)">
        <N>
          <rect x={-70} y={-26} width={140} height={52} rx={6} fill={DARK} stroke={RED} strokeWidth={4} />
        </N>
        <Txt x={0} y={12} text="CLOSED" size={30} c={RED} />
      </g>
    ) : null}
    <N o={0.8}>
      <path d={`M -40 -270 q 6 ${-8 - Math.sin(t * 0.2) * 3} 0 -18`} stroke={WH} strokeWidth={3} fill="none" />
    </N>
  </g>
);
// an official at a desk
const Desk: React.FC<{ x: number; t: number; c?: string; shady?: boolean }> = ({ x, t, c = CY, shady = false }) => (
  <g>
    <Person t={t} x={x + 60} s={0.55} facing={-1} brow={shady ? -0.6 : 0} mouth={shady ? 0.5 : 0.3} />
    <N>
      <rect x={x - 160} y={GROUND - 170} width={320} height={170} fill={DARK} stroke={c} strokeWidth={5} />
    </N>
  </g>
);
// a permit sheet, optionally stamped
const Permit: React.FC<{ x: number; y: number; s?: number; stamp?: number; c?: string; label?: string }> = ({ x, y, s = 1, stamp = 0, c = GREEN, label = "APPROVED" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <N>
      <rect x={-80} y={-105} width={160} height={210} rx={6} fill={DARK} stroke={WH} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={-55} y1={-70 + i * 28} x2={55 - (i % 2) * 30} y2={-70 + i * 28} stroke={WH} strokeWidth={3} opacity={0.6} />)}
    </N>
    {stamp > 0 ? (
      <g transform={`translate(0 55) rotate(-12) scale(${ip(stamp, [0, 0.3, 1], [2, 0.9, 1])})`} opacity={Math.min(1, stamp * 3)}>
        <N>
          <rect x={-72} y={-24} width={144} height={48} rx={6} fill="none" stroke={c} strokeWidth={5} />
        </N>
        <Txt x={0} y={11} text={label} size={24} c={c} />
      </g>
    ) : null}
  </g>
);
// a banknote
const Cash: React.FC<{ x: number; y: number; s?: number; rot?: number; c?: string }> = ({ x, y, s = 1, rot = 0, c = GREEN }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <N>
      <rect x={-60} y={-28} width={120} height={56} rx={6} fill="#0E2A12" stroke={c} strokeWidth={4} />
      <circle r={14} fill="none" stroke={c} strokeWidth={3} />
    </N>
  </g>
);
// an envelope
const Envelope: React.FC<{ x: number; y: number; s?: number; rot?: number; cash?: boolean }> = ({ x, y, s = 1, rot = 0, cash = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {cash ? <Cash x={0} y={-24} s={0.7} rot={-6} /> : null}
    <N>
      <rect x={-70} y={-40} width={140} height={80} rx={6} fill={DARK} stroke={WH} strokeWidth={4} />
      <path d="M -70 -40 L 0 8 L 70 -40" stroke={WH} strokeWidth={3} fill="none" />
    </N>
  </g>
);
// a briefcase of cash
const Briefcase: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <N>
      <rect x={-110} y={-70} width={220} height={140} rx={12} fill={DARK} stroke={GOLD} strokeWidth={5} />
      <path d="M -36 -70 L -36 -96 L 36 -96 L 36 -70" fill="none" stroke={GOLD} strokeWidth={5} />
    </N>
    {open > 0 ? [0, 1, 2].map((i) => <Cash key={i} x={-50 + i * 50} y={-70 - open * (30 + i * 12)} s={0.7} rot={-10 + i * 10} />) : null}
  </g>
);
// a classical government building
const GovBuilding: React.FC<{ x: number; s?: number; c?: string; glass?: boolean }> = ({ x, s = 1, c = CY, glass = false }) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
    <N>
      <path d="M -260 -330 L 0 -440 L 260 -330 Z" fill={DARK} stroke={c} strokeWidth={5} />
      <rect x={-250} y={-330} width={500} height={30} fill={DARK} stroke={c} strokeWidth={4} />
      {[-200, -100, 0, 100, 200].map((px) => <rect key={px} x={px - 18} y={-300} width={36} height={270} fill={glass ? "none" : DARK} stroke={c} strokeWidth={4} />)}
      <rect x={-270} y={-30} width={540} height={30} fill={DARK} stroke={c} strokeWidth={4} />
    </N>
  </g>
);
// a newspaper front page
const Newspaper: React.FC<{ x: number; y: number; s?: number; rot?: number; head: string }> = ({ x, y, s = 1, rot = 0, head }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <N>
      <rect x={-170} y={-220} width={340} height={440} fill={DARK} stroke={WH} strokeWidth={5} />
      <rect x={-140} y={-60} width={130} height={110} fill="none" stroke={CY} strokeWidth={3} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={10} y1={-50 + i * 16} x2={140} y2={-50 + i * 16} stroke={WH} strokeWidth={2} opacity={0.6} />)}
      {Array.from({ length: 5 }, (_, i) => <line key={i} x1={-140} y1={80 + i * 22} x2={140} y2={80 + i * 22} stroke={WH} strokeWidth={2} opacity={0.6} />)}
    </N>
    <Txt x={0} y={-150} text="THE DAILY" size={26} c={WH} />
    <Txt x={0} y={-100} text={head} size={40} c={RED} />
  </g>
);
// an oil rig / pump
const OilRig: React.FC<{ x: number; t: number; s?: number }> = ({ x, t, s = 1 }) => {
  const a = Math.sin(t * 0.12) * 14;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <N>
        <path d="M -70 0 L 0 -200 L 70 0" fill="none" stroke={CY} strokeWidth={5} />
        <path d="M -40 -80 L 40 -80 M -55 -40 L 55 -40" stroke={CY} strokeWidth={4} />
        <g transform={`translate(0 -200) rotate(${a})`}>
          <path d="M -160 0 L 160 0" stroke={YE} strokeWidth={10} strokeLinecap="round" />
          <path d="M 160 -20 Q 200 0 160 50 L 150 0 Z" fill={YE} />
          <line x1={-160} y1={0} x2={-160} y2={200 - a * 4} stroke={YE} strokeWidth={4} />
        </g>
      </N>
    </g>
  );
};
// the gavel in a court
const Gavel: React.FC<{ x: number; y: number; hit: number; c?: string }> = ({ x, y, hit, c = GOLD }) => (
  <g transform={`translate(${x} ${y}) rotate(${-40 + hit * 40})`}>
    <N>
      <rect x={-12} y={-10} width={200} height={20} rx={6} fill={DARK} stroke={c} strokeWidth={4} />
      <rect x={-70} y={-45} width={70} height={90} rx={12} fill={DARK} stroke={c} strokeWidth={5} />
    </N>
  </g>
);
// a wallet
const Wallet: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = YE }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <N>
      <rect x={-50} y={-34} width={100} height={68} rx={10} fill={DARK} stroke={c} strokeWidth={4} />
      <path d="M 10 -14 L 50 -14 L 50 14 L 10 14 Z" fill="none" stroke={c} strokeWidth={3} />
      <circle cx={30} cy={0} r={5} fill={c} />
    </N>
  </g>
);
// a puppet hand holding strings over three boxes
const Strings: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g>
    <g transform={`translate(960 ${150 + Math.sin(t * 0.05) * 6})`}>
      <N>
        <path d="M -160 0 L 160 0 L 140 50 L -140 50 Z" fill={DARK} stroke={MG} strokeWidth={5} />
      </N>
    </g>
    {[
      ["RULES", 480],
      ["COMPANIES", 960],
      ["COURTS", 1440],
    ].map(([label, x], i) => (
      <g key={i} opacity={ip(k, [i * 0.2, i * 0.2 + 0.2], [0, 1])}>
        <N>
          <line x1={860 + i * 100} y1={200} x2={x as number} y2={560 + Math.sin(t * 0.1 + i) * 8} stroke={MG} strokeWidth={3} strokeDasharray="8 8" />
          <rect x={(x as number) - 160} y={560 + Math.sin(t * 0.1 + i) * 8} width={320} height={110} rx={10} fill={DARK} stroke={CY} strokeWidth={4} />
        </N>
        <Txt x={x as number} y={630 + Math.sin(t * 0.1 + i) * 8} text={label as string} size={36} c={WH} />
      </g>
    ))}
  </g>
);
// a big sunrise (the ending)
const Sunrise: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g>
    <Glow id="sunrise" cx={960} cy={GROUND} r={900 * k + 200} color={YE} intensity={0.9 * k} />
    {Array.from({ length: 14 }, (_, i) => {
      const a = -Math.PI + (i / 13) * Math.PI;
      return <line key={i} x1={960} y1={GROUND} x2={960 + Math.cos(a) * 1500 * k} y2={GROUND + Math.sin(a) * 1500 * k} stroke={YE} strokeWidth={6} opacity={0.35 + 0.15 * Math.sin(t * 0.1 + i)} />;
    })}
    <N>
      <circle cx={960} cy={GROUND} r={180 * k} fill={YE} fillOpacity={0.35} stroke={YE} strokeWidth={6} />
    </N>
  </g>
);

type Cue = [number, string, number];
type Meta = { level: number; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { level: 0, sfx: [[0, "whoosh", 0.4], [0.1, "stamp", 0.4], [0.5, "coins", 0.35], [0.55, "glitch", 0.3]] },
  "s02-levels": { level: 0, sfx: [[0.1, "levelup", 0.25], [0.4, "levelup", 0.25], [0.8, "whoosh", 0.3]] },
  "s03-denmark": { level: 1, sfx: [[0.05, "levelup", 0.35], [0.5, "click", 0.4], [0.8, "stamp", 0.45]] },
  "s04-wallets": { level: 1, sfx: [[0.3, "pop", 0.3], [0.55, "pop", 0.3], [0.75, "chime", 0.3]] },
  "s05-open": { level: 1, sfx: [[0.3, "hum", 0.25], [0.7, "chime", 0.25]] },
  "s06-canada": { level: 2, sfx: [[0.05, "levelup", 0.35], [0.4, "stamp", 0.4], [0.75, "shutter", 0.35]] },
  "s07-usa": { level: 3, sfx: [[0.05, "levelup", 0.35], [0.6, "whoosh", 0.25]] },
  "s08-influence": { level: 3, sfx: [[0.2, "step", 0.3], [0.35, "step", 0.3], [0.6, "register", 0.3]] },
  "s09-brazil": { level: 4, sfx: [[0.05, "levelup", 0.35], [0.5, "splash", 0.25], [0.7, "siren", 0.2]] },
  "s10-carwash": { level: 4, sfx: [[0.2, "coins", 0.35], [0.5, "coins", 0.35], [0.8, "shutter", 0.35]] },
  "s11-stuck": { level: 4, sfx: [[0.15, "gavel", 0.45], [0.6, "clunk", 0.35]] },
  "s12-mexico": { level: 5, sfx: [[0.05, "levelup", 0.35], [0.6, "siren", 0.25]] },
  "s13-street": { level: 5, sfx: [[0.3, "siren", 0.2], [0.65, "coins", 0.35]] },
  "s14-inspector": { level: 5, sfx: [[0.1, "knock", 0.4], [0.6, "tick", 0.3]] },
  "s15-shadow": { level: 5, sfx: [[0, "whoosh", 0.5]] },
  "s16-refuse": { level: 5, sfx: [[0.1, "thud", 0.35], [0.4, "clocktick", 0.3], [0.7, "clocktick", 0.3]] },
  "s17-russia": { level: 6, sfx: [[0.05, "levelup", 0.3], [0.4, "creak", 0.3], [0.7, "drone", 0.15]] },
  "s18-silence": { level: 6, sfx: [[0.2, "shutter", 0.35], [0.55, "clunk", 0.4], [0.8, "hit", 0.3]] },
  "s19-ssudan": { level: 7, sfx: [[0.05, "alarm", 0.25], [0.3, "hit", 0.35]] },
  "s20-oil": { level: 7, sfx: [[0.2, "pour", 0.3], [0.6, "coins", 0.3], [0.8, "crashdown", 0.3]] },
  "s21-vanished": { level: 7, sfx: [[0.2, "whoosh", 0.3], [0.6, "groan", 0.2]] },
  "s22-lowpoint": { level: 7, sfx: [[0, "whoosh", 0.5]] },
  "s23-twist": { level: 7, sfx: [[0.15, "glitch", 0.35], [0.5, "clocktick", 0.35], [0.8, "hit", 0.35]] },
  "s24-reform": { level: 1, sfx: [[0.2, "coins", 0.3], [0.45, "gavel", 0.4], [0.75, "chime", 0.35]] },
  "s25-world": { level: 1, sfx: [[0.2, "pop", 0.3], [0.45, "pop", 0.3], [0.7, "pop", 0.3]] },
  "s26-ending": { level: 1, sfx: [[0.1, "warm", 0.4], [0.6, "chime", 0.3]] },
};

// ================= SCENES =================
// S01 — split: Denmark shop opens in an afternoon vs a shop buried in forms/bribes
const S01: React.FC<SP> = ({ t, d }) => {
  const cut = Math.round(d * 0.45);
  return (
    <Shots
      t={t}
      shots={[
        [
          0,
          <Svg t={t} key="a">
            <Cam k={ip(t, [0, cut], [1.15, 1.0], ease)} ox={900} oy={620}>
              <Shop x={1150} t={t} open={ip(t, [10, 30], [0, 1])} />
              <Hero t={t} x={760} scale={0.7} brow={-0.4} mouth={0.8} />
              <Permit x={520} y={560} s={0.9} stamp={ip(t, [8, 20], [0, 1])} />
            </Cam>
            <Pop t={t} from={12} x={960} y={200} text="1 AFTERNOON" size={70} c={CY} />
            <Flash k={ip(t, [8, 10, 14], [0, 0.5, 0])} c={GREEN} />
          </Svg>,
        ],
        [
          cut,
          <Svg t={t} key="b">
            <Cam k={ip(t, [cut, d], [1.0, 1.2], ease)} ox={900} oy={640}>
              <Shop x={1150} t={t} open={0} closed c={RED} />
              <Hero t={t} x={700} scale={0.7} brow={1} mouth={-0.5} tired={0.5} />
              {Array.from({ length: 6 }, (_, i) => <Permit key={i} x={380 + (i % 3) * 60} y={700 - i * 40} s={0.6} />)}
              <Envelope x={900} y={ip(t, [cut, cut + 20], [300, 470])} s={0.9} rot={-10} />
            </Cam>
            <Pop t={t} from={cut + 6} x={960} y={200} text="1 BRIBE · 1 FAVOUR · 1 YEAR" size={52} c={RED} />
            <Flash k={ip(t, [cut, cut + 2, cut + 6], [0, 0.6, 0])} c={RED} />
          </Svg>,
        ],
      ]}
    />
  );
};

// S02 — 7 flags light up in a row, scores from 89 down to 9; a lock on level 1
const S02: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Cam k={ip(t, [0, d], [1.0, 1.08])} ox={960} oy={500}>
      {COUNTRIES.map((c, i) => {
        const F = c.flag;
        const on = ip(t, [8 + i * 14, 18 + i * 14], [0, 1]);
        const x = 190 + i * 257;
        return (
          <g key={i} opacity={on} transform={`translate(${x} ${470 + (1 - on) * 60})`}>
            <F w={190} />
            <Txt x={0} y={-100} text={`${i + 1}`} size={48} c={LV_COL[i]} />
            <Txt x={0} y={120} text={`${c.score}`} size={46} c={LV_COL[i]} />
          </g>
        );
      })}
    </Cam>
    <Pop t={t} from={d * 0.15} x={960} y={200} text="0 = SUPER CORRUPT · 100 = CLEAN" size={40} c={WH} />
    <Pop t={t} from={d * 0.75} x={190} y={720} text="A SECRET?" size={34} c={YE} />
  </Svg>
);

// S03 — Denmark: one online form, the permit arrives the same day
const S03: React.FC<SP> = ({ t, d }) => {
  const sent = d * 0.55;
  return (
    <Svg t={t}>
      <CountryCard t={t} lv={0} x={1520} until={d * 0.5} />
      <N>
        <rect x={420} y={GROUND - 250} width={420} height={250} rx={10} fill={DARK} stroke={CY} strokeWidth={5} />
        <rect x={450} y={GROUND - 220} width={360} height={160} fill="none" stroke={CY} strokeWidth={3} />
        {[0, 1, 2].map((i) => <rect key={i} x={480} y={GROUND - 200 + i * 40} width={ip(t, [20 + i * 10, 40 + i * 10], [0, 280])} height={16} fill={CY} opacity={0.5} />)}
      </N>
      <Hero t={t} x={330} scale={0.62} brow={-0.2} mouth={0.5} hands={[[470, GROUND - 120], [520, GROUND - 120]]} />
      {t > sent ? <Permit x={ip(t, [sent, sent + 20], [640, 1400], ease)} y={ip(t, [sent, sent + 20], [GROUND - 330, 520], ease)} s={1} stamp={ip(t, [sent + 24, sent + 34], [0, 1])} /> : null}
      <Pop t={t} from={sent + 24} x={1400} y={250} text="SAME DAY" size={60} c={GREEN} />
    </Svg>
  );
};

// S04 — the wallet experiment: wallets handed in, most come back
const S04: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Earth x={520} y={480} r={260} t={t} />
    {Array.from({ length: 10 }, (_, i) => {
      const back = i < 8;
      const k = ip(t, [20 + i * 8, 60 + i * 8], [0, 1], ease);
      const x0 = 520 + Math.cos(i * 0.7) * 260;
      const y0 = 480 + Math.sin(i * 0.7) * 260;
      const x = x0 + (1260 + (i % 5) * 110 - x0) * k;
      const y = y0 + (420 + Math.floor(i / 5) * 140 - y0) * k;
      return back || t < d * 0.6 ? <Wallet key={i} x={x} y={y} s={0.8} c={back ? GREEN : RED} /> : null;
    })}
    <Txt x={1480} y={280} text="RETURNED" size={48} c={GREEN} o={ip(t, [d * 0.5, d * 0.6], [0, 1])} />
    <Pop t={t} from={d * 0.7} x={1480} y={720} text="MOST CAME BACK" size={44} c={WH} />
    <Hero t={t} x={1080} scale={0.55} brow={0.3} mouth={0.6} mouthOpen={ip(t, [d * 0.6, d * 0.7], [0, 0.6])} />
  </Svg>
);

// S05 — a glass government: money visible inside, people watching
const S05: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <GovBuilding x={960} glass />
    {Array.from({ length: 8 }, (_, i) => <Coin key={i} x={760 + (i % 4) * 130} y={GROUND - 240 + Math.floor(i / 4) * 110 + Math.sin(t * 0.1 + i) * 6} r={20} c={GOLD} spin={Math.cos(t * 0.2 + i)} />)}
    {Array.from({ length: 7 }, (_, i) => <Person key={i} t={t} x={180 + i * 90 + (i > 3 ? 900 : 0)} s={0.4} facing={i > 3 ? -1 : 1} mouth={0.4} />)}
    <Pop t={t} from={d * 0.35} x={960} y={200} text="EVERYTHING IN THE OPEN" size={50} c={CY} />
    <Glow id="glassgov" cx={960} cy={GROUND - 200} r={500} color={CY} intensity={0.25} />
  </Svg>
);

// S06 — Canada: a few weeks, nothing extra; a SCANDAL front page
const S06: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.58;
  return (
    <Svg t={t}>
      <CountryCard t={t} lv={1} x={1520} until={c2} />
      {t < c2 ? (
        <g>
          <Desk x={700} t={t} />
          <Hero t={t} x={430} scale={0.62} brow={-0.2} mouth={0.4} />
          <Permit x={700} y={GROUND - 260} s={0.8} stamp={ip(t, [d * 0.35, d * 0.45], [0, 1])} />
          <Pop t={t} from={d * 0.2} x={700} y={300} text="3 WEEKS" size={50} c={CY} />
        </g>
      ) : (
        <g>
          <Newspaper x={800} y={500} s={ip(t, [c2, c2 + 10], [0.3, 1.05], Easing.out(Easing.back(1.4)))} rot={ip(t, [c2, c2 + 10], [180, -4])} head="SCANDAL!" />
          <Hero t={t} x={1300} scale={0.6} brow={0.4} mouth={0} mouthOpen={0.5} />
        </g>
      )}
    </Svg>
  );
};

// S07 — United States: the score slides; nobody hands him an envelope
const S07: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <CountryCard t={t} lv={2} x={1500} until={d * 0.9} />
    <N>
      <polyline points={[0, 1, 2, 3, 4, 5].map((i) => `${300 + i * 140},${420 + [0, -10, 8, 20, 34, 50][i] * Math.min(1, ip(t, [20, 70], [0, 1]))}`).join(" ")} fill="none" stroke={RED} strokeWidth={6} />
    </N>
    <Txt x={650} y={360} text="SLIPPING" size={40} c={RED} o={ip(t, [40, 55], [0, 1])} />
    <Desk x={650} t={t} />
    <Hero t={t} x={400} scale={0.6} brow={0.2} mouth={0.1} />
    <Envelope x={650} y={GROUND - 240} s={0.7} cash={false} />
    <Txt x={650} y={GROUND - 330} text="✕" size={80} c={RED} o={ip(t, [d * 0.55, d * 0.62], [0, 1])} />
  </Svg>
);

// S08 — influence: briefcases and big shadowy friends walk up to the building
const S08: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <GovBuilding x={1300} s={0.95} c={WH} />
    {[0, 1, 2].map((i) => {
      const x = ip(t, [i * 20, d * 0.8], [-200 - i * 220, 900 - i * 180]);
      return (
        <g key={i}>
          <Person t={t} x={x} s={0.75} pose="walk" walkPhase={t * 0.2 + i} brow={-0.5} mouth={0.4} />
          <Briefcase x={x + 60} y={GROUND - 90} s={0.45} />
        </g>
      );
    })}
    <Hero t={t} x={1750} scale={0.55} brow={0.5} mouth={-0.2} facing={-1} />
    <Pop t={t} from={d * 0.15} x={960} y={200} text="INFLUENCE" size={70} c={GOLD} />
    <Pop t={t} from={d * 0.6} x={960} y={280} text="PERFECTLY LEGAL?" size={44} c={WH} />
  </Svg>
);

// S09 — Brazil: a small petrol station / car wash, the investigation begins
const S09: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <CountryCard t={t} lv={3} x={1560} until={d * 0.55} />
    <g transform="translate(0 0)">
      <N>
        <path d={`M 360 ${GROUND} L 360 ${GROUND - 280} L 900 ${GROUND - 280} L 900 ${GROUND}`} fill="none" stroke={CY} strokeWidth={5} />
        <rect x={340} y={GROUND - 320} width={580} height={50} fill={DARK} stroke={YE} strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={420 + i * 110} y1={GROUND - 270} x2={420 + i * 110 + Math.sin(t * 0.4 + i) * 14} y2={GROUND - 120} stroke={MG} strokeWidth={8} strokeLinecap="round" />)}
      </N>
      <Txt x={630} y={GROUND - 285} text="CAR WASH" size={32} c={YE} />
    </g>
    <Hero t={t} x={1100} scale={0.6} brow={0.2} mouth={0} />
    {t > d * 0.6 ? <rect width={W} height={H} fill={RED} opacity={0.08 + 0.06 * Math.sin(t * 0.7)} /> : null}
    <Pop t={t} from={d * 0.6} x={1400} y={250} text="OPERATION CAR WASH · 2014" size={40} c={WH} />
  </Svg>
);

// S10 — the case grows: money flows from a giant oil company to politicians
const S10: React.FC<SP> = ({ t, d }) => {
  const grow = ip(t, [0, d * 0.7], [0.3, 1], ease);
  return (
    <Svg t={t}>
      <g transform={`translate(1450 0)`}>
        <N>
          <rect x={-160} y={GROUND - 520 * grow} width={320} height={520 * grow} fill={DARK} stroke={CY} strokeWidth={5} />
          {Array.from({ length: Math.floor(10 * grow) }, (_, i) => <rect key={i} x={-130 + (i % 3) * 90} y={GROUND - 480 * grow + Math.floor(i / 3) * 80} width={60} height={40} fill="none" stroke={CY} strokeWidth={3} opacity={0.6} />)}
        </N>
        <Txt x={0} y={GROUND - 540 * grow} text="STATE OIL CO." size={30} c={CY} />
      </g>
      {Array.from({ length: 10 }, (_, i) => {
        const k = ((t * 1.2 + i * 30) % 300) / 300;
        return <Cash key={i} x={1300 - k * 900} y={500 - Math.sin(k * Math.PI) * 140 + (i % 3) * 40} s={0.6} rot={k * 60} />;
      })}
      {[0, 1, 2, 3].map((i) => <Person key={i} t={t} x={260 + i * 110} s={0.55} brow={-0.5} mouth={0.5} />)}
      <Txt x={960} y={200} text="BILLIONS IN BRIBES" size={70} c={GREEN} o={ip(t, [15, 30], [0, 1])} />
      {t > d * 0.78 ? <Flash k={ip(t, [d * 0.78, d * 0.78 + 2, d * 0.78 + 6], [0, 0.6, 0])} /> : null}
    </Svg>
  );
};

// S11 — much of the case falls apart in court; his permit is stuck
const S11: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.5;
  return (
    <Svg t={t}>
      {t < c2 ? (
        <g>
          <N>
            <rect x={600} y={GROUND - 200} width={720} height={200} fill={DARK} stroke={GOLD} strokeWidth={5} />
          </N>
          <Gavel x={1100} y={GROUND - 260} hit={ip(t, [10, 18, 24], [0, 1, 0.3])} />
          {Array.from({ length: 5 }, (_, i) => (
            <g key={i} transform={`translate(${700 + i * 80} ${ip(t, [24 + i * 4, 60 + i * 4], [GROUND - 250, GROUND + 120], Easing.in(Easing.quad))}) rotate(${i * 30 + t})`}>
              <N>
                <rect x={-40} y={-50} width={80} height={100} fill={DARK} stroke={WH} strokeWidth={3} />
              </N>
            </g>
          ))}
          <Txt x={960} y={200} text="CASE FALLS APART" size={60} c={RED} o={ip(t, [20, 30], [0, 1])} />
        </g>
      ) : (
        <g>
          <Desk x={1000} t={t} shady />
          {Array.from({ length: 6 }, (_, i) => <Permit key={i} x={1000 + ((i % 2) * 30)} y={GROUND - 260 - i * 30} s={0.6} />)}
          <Hero t={t} x={600} scale={0.62} brow={0.9} mouth={-0.4} tired={0.4} />
          <Pop t={t} from={c2 + 10} x={960} y={200} text="STUCK" size={80} c={RED} />
        </g>
      )}
    </Svg>
  );
};

// S12 — Mexico: the card, then down to street level
const S12: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <CountryCard t={t} lv={4} x={960} y={360} until={d * 0.6} />
    {t > d * 0.55 ? (
      <g>
        <Hero t={t} x={ip(t, [d * 0.55, d], [300, 700])} scale={0.6} pose="walk" walkPhase={t * 0.2} brow={0.3} mouth={0} />
        <Pop t={t} from={d * 0.6} x={960} y={300} text="ON THE STREET" size={60} c={GREEN} />
      </g>
    ) : null}
  </Svg>
);

// S13 — a traffic stop: flashing lights, a "fine" that goes into a pocket
const S13: React.FC<SP> = ({ t, d }) => {
  const flash = Math.sin(t * 0.6) > 0;
  return (
    <Svg t={t}>
      <Glow id="cop-r" cx={1330} cy={GROUND - 190} r={300} color={flash ? RED : CY} intensity={0.5} />
      <g transform={`translate(1300 ${GROUND})`}>
        <N>
          <path d="M -200 -30 L -200 -100 L -120 -110 L -80 -160 L 80 -160 L 120 -110 L 200 -100 L 200 -30 Z" fill={DARK} stroke={CY} strokeWidth={5} />
          <circle cx={-120} cy={-30} r={34} fill={DARK} stroke={CY} strokeWidth={5} />
          <circle cx={120} cy={-30} r={34} fill={DARK} stroke={CY} strokeWidth={5} />
          <rect x={-40} y={-182} width={36} height={20} rx={4} fill={flash ? RED : "none"} stroke={RED} strokeWidth={3} />
          <rect x={4} y={-182} width={36} height={20} rx={4} fill={flash ? "none" : CY} stroke={CY} strokeWidth={3} />
        </N>
      </g>
      <Hero t={t} x={620} scale={0.62} brow={0.8} mouth={-0.3} />
      <Person t={t} x={900} s={0.6} facing={-1} brow={-0.5} mouth={0.5} hands={[null, [ip(t, [d * 0.5, d * 0.7], [800, 720]), GROUND - 220]]} />
      {t > d * 0.55 ? <Cash x={ip(t, [d * 0.55, d * 0.8], [700, 960])} y={ip(t, [d * 0.55, d * 0.8], [GROUND - 220, GROUND - 150])} s={0.7} /> : null}
      <Pop t={t} from={d * 0.2} x={960} y={200} text="EXTORTION · IMPUNITY" size={50} c={GREEN} />
      <Pop t={t} from={d * 0.7} x={960} y={280} text="A 'FINE' WITH NO RECEIPT" size={38} c={WH} />
    </Svg>
  );
};

// S14 — the inspector finds a "problem" with his shop door
const S14: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Cam k={ip(t, [0, d], [1.0, 1.15])} ox={900} oy={600}>
      <Shop x={1200} t={t} open={0.6} />
      <Person t={t} x={850} s={0.62} facing={1} brow={-0.6} mouth={0.5} />
      <N>
        <rect x={880} y={GROUND - 250} width={70} height={90} fill={DARK} stroke={WH} strokeWidth={3} />
      </N>
      <Hero t={t} x={560} scale={0.62} brow={0.8} mouth={-0.3} />
      <Txt x={1240} y={GROUND - 320} text="!" size={90} c={RED} o={ip(t, [15, 25], [0, 1])} />
    </Cam>
    <Pop t={t} from={d * 0.5} x={960} y={200} text="...FOR A PRICE" size={60} c={GREEN} />
  </Svg>
);

// S15 — the Shadow
const S15: React.FC<SP> = ({ t }) => {
  const k = ip(t, [0, 10], [0, 1]);
  return (
    <Svg t={t}>
      <Hero t={t} x={760} scale={0.6} brow={1} mouth={-0.4} />
      <Shadow t={t} x={1200} y={GROUND} s={1.5 * k} k={k} />
      <Envelope x={1000} y={GROUND - 260} s={0.7} />
      <ShadowLine text="JUST PAY. EVERYONE DOES." x={1200} y={220} t={t} />
    </Svg>
  );
};

// S16 — he refuses; the shop stays closed; calendar pages fly
const S16: React.FC<SP> = ({ t, d }) => {
  const month = Math.min(3, Math.floor(ip(t, [20, d * 0.8], [0, 3.99])));
  return (
    <Svg t={t}>
      <Shop x={1200} t={t} open={0} closed c={RED} />
      <Hero t={t} x={600} scale={0.62} brow={-0.8} mouth={-0.1} hands={[[520, GROUND - 200], [680, GROUND - 200]]} />
      <g transform="translate(700 320)">
        <N>
          <rect x={-100} y={-100} width={200} height={200} rx={10} fill={DARK} stroke={WH} strokeWidth={4} />
          <rect x={-100} y={-100} width={200} height={50} rx={10} fill={RED} fillOpacity={0.4} stroke={WH} strokeWidth={4} />
        </N>
        <Txt x={0} y={50} text={`${month}`} size={90} c={WH} />
        <Txt x={0} y={-62} text="MONTHS" size={22} c={WH} />
      </g>
      <Pop t={t} from={8} x={430} y={560} text="NO." size={70} c={CY} />
    </Svg>
  );
};

// S17 — Russia: the same hand holds the strings of rules, companies and courts
const S17: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <CountryCard t={t} lv={5} x={1600} y={330} until={d * 0.35} />
    {t > d * 0.3 ? <Strings t={t} k={ip(t, [d * 0.3, d * 0.9], [0, 1])} /> : null}
    <Hero t={t} x={200} scale={0.5} brow={0.5} mouth={-0.2} />
  </Svg>
);

// S18 — silence: a reporter's camera goes dark, people zip their mouths
const S18: React.FC<SP> = ({ t, d }) => {
  const bars = ip(t, [d * 0.45, d * 0.6], [0, 1]);
  return (
    <Svg t={t}>
      <Hero t={t} x={600} scale={0.62} brow={0.9} mouth={-0.4} hands={[[680, GROUND - 230], [720, GROUND - 230]]} />
      <N>
        <rect x={670} y={GROUND - 270} width={100} height={70} rx={8} fill={DARK} stroke={WH} strokeWidth={4} />
        <circle cx={720} cy={GROUND - 235} r={20} fill="none" stroke={WH} strokeWidth={3} />
      </N>
      {bars > 0
        ? Array.from({ length: 7 }, (_, i) => (
            <N key={i}>
              <line x1={420 + i * 60} y1={ip(bars, [0, 1], [-100, 300])} x2={420 + i * 60} y2={ip(bars, [0, 1], [-100, GROUND])} stroke={RED} strokeWidth={8} />
            </N>
          ))
        : null}
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i}>
          <Person t={t} x={1100 + i * 140} s={0.5} facing={-1} brow={0.6} mouth={0} />
          {t > d * 0.75 ? <line x1={1100 + i * 140 - 30} y1={GROUND - 165} x2={1100 + i * 140 + 10} y2={GROUND - 165} stroke={RED} strokeWidth={6} /> : null}
        </g>
      ))}
      <Pop t={t} from={d * 0.78} x={1380} y={300} text="NO MORE QUESTIONS" size={44} c={RED} />
    </Svg>
  );
};

// S19 — South Sudan: the card, red alarm
const S19: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <rect width={W} height={H} fill={RED} opacity={0.06 + 0.05 * Math.sin(t * 0.5)} />
    <CountryCard t={t} lv={6} x={960} y={380} />
    <Pop t={t} from={d * 0.4} x={960} y={780} text="LAST PLACE ON EARTH" size={50} c={RED} />
  </Svg>
);

// S20 — a young country with oil; money leaks out of the pipeline into the dark
const S20: React.FC<SP> = ({ t, d }) => {
  const leak = ip(t, [d * 0.55, d], [0, 1]);
  return (
    <Svg t={t}>
      <Glow id="hope" cx={400} cy={300} r={400} color={YE} intensity={0.5 * (1 - leak)} />
      <Txt x={420} y={340} text="2011 · NEW COUNTRY" size={40} c={YE} o={ip(t, [10, 25], [0, 1])} />
      <OilRig x={340} t={t} s={1} />
      <N>
        <path d={`M 500 ${GROUND - 60} L 1700 ${GROUND - 60}`} stroke={CY} strokeWidth={22} />
      </N>
      {Array.from({ length: 8 }, (_, i) => {
        const k = ((t * 1.5 + i * 38) % 300) / 300;
        const x = 520 + k * 1150;
        const drop = leak > 0 && i % 2 === 0 ? ip(k, [0.4, 1], [0, 400]) * leak : 0;
        return <Coin key={i} x={x} y={GROUND - 60 - 60 + drop} r={18} c={GOLD} spin={Math.cos(t * 0.3 + i)} />;
      })}
      {leak > 0 ? <Txt x={1300} y={GROUND + 110} text="MISSING" size={46} c={RED} o={leak} /> : null}
      <Pop t={t} from={d * 0.6} x={1200} y={250} text="UN: OIL MONEY WENT MISSING" size={40} c={WH} />
    </Svg>
  );
};

// S21 — the road, school and hospital stay dark outlines; a food-aid queue
const S21: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    {[
      ["ROAD", 360],
      ["SCHOOL", 760],
      ["HOSPITAL", 1160],
    ].map(([label, x], i) => (
      <g key={i} opacity={ip(t, [5 + i * 10, 20 + i * 10], [0, 1])}>
        <N o={0.35}>
          <rect x={(x as number) - 140} y={GROUND - 260} width={280} height={260} fill="none" stroke={WH} strokeWidth={4} strokeDasharray="12 10" />
        </N>
        <Txt x={x as number} y={GROUND - 290} text={label as string} size={32} c={WH} o={0.6} />
        <Txt x={x as number} y={GROUND - 110} text="✕" size={90} c={RED} o={ip(t, [25 + i * 10, 35 + i * 10], [0, 1])} />
      </g>
    ))}
    {Array.from({ length: 5 }, (_, i) => <Person key={i} t={t} x={1450 + i * 80} s={0.45} facing={1} brow={0.8} mouth={-0.3} />)}
    <N>
      <rect x={1760} y={GROUND - 110} width={110} height={110} fill={DARK} stroke={YE} strokeWidth={4} />
    </N>
    <Txt x={1815} y={GROUND - 45} text="AID" size={30} c={YE} />
    <Pop t={t} from={d * 0.5} x={1480} y={330} text="MILLIONS NEED FOOD AID" size={36} c={WH} />
  </Svg>
);

// S22 — the Shadow at its biggest
const S22: React.FC<SP> = ({ t, d }) => {
  const k = ip(t, [0, 12], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.05, 1.15])} ox={900} oy={640}>
        <Hero t={t} x={640} scale={0.5} brow={1} mouth={-0.6} tired={0.7} />
        <Shadow t={t} x={1350} y={GROUND} s={2.1 * k} k={k} />
      </Cam>
      <ShadowLine text="SOME PLACES ARE BORN CORRUPT." x={720} y={300} t={t} />
    </Svg>
  );
};

// S23 — the twist: rewind 200 years; Denmark's flag cracked and dim
const S23: React.FC<SP> = ({ t, d }) => {
  const year = Math.round(ip(t, [d * 0.25, d * 0.7], [2025, 1825], Easing.inOut(Easing.cubic)));
  const dim = ip(t, [d * 0.6, d * 0.8], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1, 1.1])} ox={960} oy={480}>
        <g transform="translate(960 440)">
          <DK w={ip(t, [0, d * 0.3], [300, 420], ease)} />
          {dim > 0 ? <rect x={-230} y={-150} width={460} height={300} fill="#000" opacity={0.5 * dim} /> : null}
          {dim > 0 ? (
            <N>
              <path d="M -120 -100 L -20 -10 L -70 40 L 40 130" stroke={RED} strokeWidth={6} fill="none" opacity={dim} />
            </N>
          ) : null}
        </g>
      </Cam>
      <Txt x={960} y={200} text={`${year}`} size={90} c={year < 1900 ? YE : WH} />
      {Array.from({ length: 6 }, (_, i) => <Envelope key={i} x={640 + i * 130} y={800 + Math.sin(i) * 30} s={0.5 * dim} rot={i * 15 - 30} />)}
      <Pop t={t} from={d * 0.78} x={960} y={960} text="DENMARK · LEVEL 7?" size={44} c={RED} />
    </Svg>
  );
};

// S24 — three reforms light up: fair pay, punish bribes, money in the open
const S24: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    {[
      ["FAIR PAY", 420, 0.15],
      ["PUNISH BRIBES", 960, 0.4],
      ["OPEN MONEY", 1500, 0.65],
    ].map(([label, x, at], i) => {
      const k = ip(t, [d * (at as number), d * (at as number) + 14], [0, 1], Easing.out(Easing.back(1.6)));
      return (
        <g key={i} opacity={Math.min(1, k)} transform={`translate(${x} 520) scale(${k})`}>
          <N>
            <circle r={150} fill={DARK} stroke={i === 2 ? YE : CY} strokeWidth={6} />
          </N>
          {i === 0 ? <Coin x={0} y={0} r={60} c={GOLD} /> : null}
          {i === 1 ? <Gavel x={-40} y={20} hit={ip(t, [d * 0.45, d * 0.5], [0, 1])} /> : null}
          {i === 2 ? (
            <g>
              <N>
                <rect x={-80} y={-60} width={160} height={120} fill="none" stroke={YE} strokeWidth={4} />
              </N>
              {[0, 1, 2].map((j) => <Coin key={j} x={-40 + j * 40} y={20} r={16} c={GOLD} />)}
            </g>
          ) : null}
          <Txt x={0} y={220} text={label as string} size={38} c={i === 2 ? YE : CY} />
        </g>
      );
    })}
  </Svg>
);

// S25 — world map: dots climbing up as countries open their budgets
const S25: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Earth x={960} y={520} r={300} t={t} dots={Math.floor(ip(t, [10, d], [0, 40]))} />
    {[
      ["OPEN BUDGETS", 360, 0.2],
      ["FREE PRESS", 360, 0.45],
      ["FAIR COURTS", 360, 0.7],
    ].map(([label, , at], i) => <Pop key={i} t={t} from={d * (at as number)} x={i === 1 ? 1560 : 360} y={i === 2 ? 760 : 380 + (i === 1 ? 0 : 0)} text={label as string} size={40} c={YE} />)}
  </Svg>
);

// S26 — the sun rises over the level-7 city; his badge glows
const S26: React.FC<SP> = ({ t, d }) => {
  const k = ip(t, [0, d * 0.8], [0, 1], ease);
  return (
    <Svg t={t}>
      <Sunrise t={t} k={k} />
      <Moon x={1700} y={200} />
      <Hero t={t} x={960} scale={0.75} brow={-0.3} mouth={0.6} />
      <Glow id="badge" cx={960} cy={GROUND - 175} r={160} color={YE} intensity={0.6 * k} />
      <Txt x={960} y={220} text="SUNLIGHT" size={80} c={YE} o={ip(t, [d * 0.75, d * 0.85], [0, 1])} />
    </Svg>
  );
};

const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01], ["s02-levels", S02], ["s03-denmark", S03], ["s04-wallets", S04], ["s05-open", S05], ["s06-canada", S06], ["s07-usa", S07],
  ["s08-influence", S08], ["s09-brazil", S09], ["s10-carwash", S10], ["s11-stuck", S11], ["s12-mexico", S12], ["s13-street", S13], ["s14-inspector", S14],
  ["s15-shadow", S15], ["s16-refuse", S16], ["s17-russia", S17], ["s18-silence", S18], ["s19-ssudan", S19], ["s20-oil", S20], ["s21-vanished", S21],
  ["s22-lowpoint", S22], ["s23-twist", S23], ["s24-reform", S24], ["s25-world", S25], ["s26-ending", S26],
];

// LEVEL counter + SCORE (top left), 7-bar meter (top right) that fills green→red
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const off = useTextless();
  if (f >= SC["s23-twist"].from || off || f < SC["s03-denmark"].from) return null;
  let id = ORDER[0][0];
  for (const [k] of ORDER) if (f >= SC[k].from) id = k;
  const lv = META[id].level;
  const first = ORDER.find(([k]) => META[k].level === lv)?.[0] ?? id;
  const k = spring({ frame: f - SC[first].from, fps, config: { damping: 9, stiffness: 200 } });
  const c = LV_COL[lv - 1];
  const glow = (col: string) => `0 0 8px ${col}, 0 0 22px ${col}`;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 48, top: BAR + 18, fontFamily: "Orbitron", fontWeight: 700, fontSize: 52, color: WH, textShadow: glow(CY), letterSpacing: 4, transformOrigin: "0 50%", scale: `${1.25 - 0.25 * k}` }}>{`LEVEL ${lv}`}</div>
      <div style={{ position: "absolute", left: 48, top: BAR + 90, fontFamily: "Orbitron", fontWeight: 700, fontSize: 32, color: c, textShadow: glow(c), letterSpacing: 2 }}>{`SCORE ${COUNTRIES[lv - 1].score}/100`}</div>
      <div style={{ position: "absolute", right: 56, top: BAR + 24, display: "flex", gap: 8, alignItems: "flex-end" }}>
        {Array.from({ length: 7 }, (_, i) => {
          const on = i < lv;
          const col = LV_COL[i];
          return <div key={i} style={{ width: 18, height: 20 + i * 12, border: `3px solid ${col}`, background: on ? col : "transparent", opacity: on ? 1 : 0.35, boxShadow: on ? glow(col) : "none", borderRadius: 3 }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "SUNLIGHT";
const DARK_FROM = SC["s17-russia"].from;
const DARK_TO = SC["s23-twist"].from + 60;
const droneVolume = (abs: number) => interpolate(abs, [DARK_FROM - 30, DARK_FROM, DARK_TO - 30, DARK_TO + 30], [0, 0.14, 0.2, 0], clamp);
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) => (META[id].sfx ?? []).filter(([, , v]) => v > 0).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x)} src={sfx(name)} volume={vol} />));
  const drones = Array.from({ length: Math.ceil((DARK_TO + 60 - DARK_FROM) / 300) + 1 }, (_, i) => DARK_FROM - 30 + i * 300);
  return (
    <>
      <VoiceTrack manifest={VO} />
      {drones.map((s) => (
        <Audio key={`drone-${s}`} name="Drone" from={s} src={sfx("drone")} durationInFrames={360} volume={(f) => droneVolume(s + f)} />
      ))}
      {cues}
      {titleCardLetterFrames(WORD).map((f) => (
        <Audio key={`tick-${f}`} name="Type tick" from={TITLE.from + f} src={sfx("tick")} volume={0.55} />
      ))}
      <Audio name="Title chime" from={TITLE.from + titleCardUnderlineFrame(WORD)} src={sfx("chime")} volume={0.5} durationInFrames={2 * fps} />
      <Audio name="Title warm" from={TITLE.from + 120} src={sfx("warm")} volume={0.18} durationInFrames={240} />
    </>
  );
};

// ---------------- the film ----------------
const SceneWrap: React.FC<{ id: string; C: React.FC<SP> }> = ({ id, C }) => {
  const t = useT();
  return <C t={t} d={SC[id].dur} />;
};
const FilmBody: React.FC = () => {
  const st = useArtStyle();
  const Overlay = st.Overlay;
  const t = useT();
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      {ORDER.map(([id, C]) => (
        <Sequence key={id} name={id} from={SC[id].from} durationInFrames={SC[id].dur}>
          <SceneWrap id={id} C={C} />
        </Sequence>
      ))}
      <Sequence name="Title card" from={TITLE.from} durationInFrames={TITLE.dur}>
        <TitleCard word={WORD} line1="Level one used to be level seven." line2="The difference was who could see." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const CorruptionFilm: React.FC = () => (
  <HouseStyle>
    <FilmBody />
  </HouseStyle>
);
