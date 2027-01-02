// "The 7 Levels of Wealth… The Last Jump Is the Fastest"  —  word: COMPOUND
// First film in the NEON house style. Narrated (Kokoro am_michael 1.05x); every scene's length comes from
// voiceover.generated.json. Open-Loop Chaining script: the opening question (why is the $900M jump to
// level 7 faster than the $10k jump out of level 1?) closes in s25, the coin closes in s26.
// All on-screen words hide inside text-free Shorts (useTextless).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { HouseStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { CityScroll, Defs, Floor, Glow, Moon, Stars } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { useTextless } from "../../components/Textless";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const WEALTH_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);

// neon palette (house colours + this film's money gold and debt red)
const CY = "#22E4FF";
const MG = "#FF3DF2";
const YE = "#FFE66D";
const GOLD = "#FFC94D";
const RED = "#FF3B4E";
const LIME = "#7CFF4F";
const WH = "#E9F8FF";
const DARK = "rgba(4,2,16,0.85)";
const FONT = "Orbitron";

const fmt = (n: number) => {
  const a = Math.round(Math.abs(n));
  return `${n < 0 ? "-" : ""}$${a.toLocaleString("en-US")}`;
};

type Cue = [number, string, number];
type Meta = { level: number; worth: [number, number]; sfx?: Cue[] };
// worth = net worth at scene start and end (the counter rolls between them)
const META: Record<string, Meta> = {
  "s01-hook": { level: 7, worth: [1_000_000_000, 1_000_000_000], sfx: [[0, "whoosh", 0.4], [0.15, "coins", 0.35], [0.58, "glitch", 0.4], [0.62, "hit", 0.3]] },
  "s02-levels": { level: 1, worth: [-20000, -20000], sfx: [[0.05, "levelup", 0.3], [0.3, "levelup", 0.25], [0.55, "levelup", 0.25], [0.8, "whoosh", 0.3]] },
  "s03-debt": { level: 1, worth: [-20000, -20330], sfx: [[0.1, "alarm", 0.2], [0.5, "tick", 0.3], [0.7, "tick", 0.3]] },
  "s04-minimum": { level: 1, worth: [-20330, -20200], sfx: [[0.15, "register", 0.3], [0.5, "pour", 0.3]] },
  "s05-snowball": { level: 1, worth: [-20200, 0], sfx: [[0.2, "pop", 0.35], [0.38, "pop", 0.35], [0.56, "pop", 0.35], [0.74, "pop", 0.35], [0.88, "levelup", 0.4]] },
  "s06-level2": { level: 2, worth: [0, 1500], sfx: [[0.05, "levelup", 0.4], [0.5, "whoosh", 0.3]] },
  "s07-coin": { level: 2, worth: [1500, 1500], sfx: [[0.2, "crash", 0.3], [0.4, "hit", 0.3], [0.75, "coins", 0.4]] },
  "s08-rule": { level: 2, worth: [1500, 9000], sfx: [[0.2, "coins", 0.3], [0.45, "coins", 0.3], [0.7, "coins", 0.3]] },
  "s09-level3": { level: 3, worth: [10000, 40000], sfx: [[0.05, "levelup", 0.4], [0.3, "cart", 0.3], [0.7, "snore", 0.25]] },
  "s10-doubling": { level: 3, worth: [40000, 80000], sfx: [[0.2, "pop", 0.3], [0.4, "pop", 0.3], [0.6, "pop", 0.3], [0.8, "pop", 0.3]] },
  "s11-penny": { level: 3, worth: [80000, 95000], sfx: [[0.1, "tick", 0.3], [0.5, "tick", 0.3], [0.75, "coins", 0.4], [0.85, "hit", 0.3]] },
  "s12-level4": { level: 4, worth: [100000, 400000], sfx: [[0.05, "levelup", 0.4], [0.35, "ding", 0.3]] },
  "s13-truck": { level: 4, worth: [400000, 150000], sfx: [[0.2, "creak", 0.3], [0.6, "horn", 0.3]] },
  "s14-growth": { level: 4, worth: [150000, 800000], sfx: [[0.1, "register", 0.3], [0.4, "register", 0.3], [0.7, "register", 0.35]] },
  "s15-level5": { level: 5, worth: [1_000_000, 1_400_000], sfx: [[0.05, "levelup", 0.4], [0.35, "horn", 0.2], [0.85, "alarm", 0.35]] },
  "s16-crash": { level: 5, worth: [1_400_000, 700_000], sfx: [[0.1, "crashdown", 0.4], [0.5, "alarm", 0.25], [0.7, "hit", 0.3]] },
  "s17-shadow": { level: 5, worth: [700_000, 700_000], sfx: [[0, "whoosh", 0.5]] },
  "s18-hold": { level: 5, worth: [700_000, 700_000], sfx: [[0.1, "step", 0.3], [0.3, "step", 0.3], [0.7, "thud", 0.35]] },
  "s19-recover": { level: 5, worth: [700_000, 8_000_000], sfx: [[0.2, "levelup", 0.25], [0.5, "levelup", 0.3], [0.8, "coins", 0.35]] },
  "s20-level6": { level: 6, worth: [10_000_000, 60_000_000], sfx: [[0.05, "levelup", 0.4], [0.4, "horn", 0.2], [0.75, "coins", 0.3]] },
  "s21-answer": { level: 6, worth: [60_000_000, 70_000_000], sfx: [[0.3, "pop", 0.3], [0.7, "hit", 0.35]] },
  "s22-ownership": { level: 6, worth: [70_000_000, 80_000_000], sfx: [[0.2, "clocktick", 0.3], [0.55, "hum", 0.3], [0.8, "register", 0.35]] },
  "s23-level7": { level: 7, worth: [80_000_000, 1_000_000_000], sfx: [[0.1, "thud", 0.4], [0.2, "levelup", 0.45], [0.25, "coins", 0.4]] },
  "s24-seconds": { level: 7, worth: [1_000_000_000, 1_000_000_000], sfx: [[0.1, "clocktick", 0.35], [0.5, "clocktick", 0.35], [0.8, "whoosh", 0.3]] },
  "s25-perminute": { level: 7, worth: [1_000_000_000, 1_000_010_000], sfx: [[0.1, "snore", 0.25], [0.4, "coins", 0.3], [0.75, "register", 0.3]] },
  "s26-ending": { level: 7, worth: [1_000_010_000, 1_000_010_000], sfx: [[0.1, "chime", 0.3], [0.4, "warm", 0.4]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y?: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; hands?: [Pt | null, Pt | null]; eyesClosed?: boolean; walkPhase?: number; coin?: boolean; squash?: number; rot?: number; tired?: number };
export const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 0.6} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} hands={p.hands} eyesClosed={p.eyesClosed} squash={p.squash} rot={p.rot ?? (p.pose === "lie" ? -90 : undefined)} tired={p.tired} item={p.coin ? "coin" : null} />
);
export const Person: React.FC<{ t: number; x: number; y?: number; s?: number; facing?: 1 | -1; pose?: Pose; walkPhase?: number; brow?: number; mouth?: number; mouthOpen?: number; hands?: [Pt | null, Pt | null] }> = (p) => (
  <g opacity={0.75}>
    <Character x={p.x} y={p.y ?? GROUND} t={p.t} scale={p.s ?? 0.5} facing={p.facing ?? 1} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} hands={p.hands} />
  </g>
);
export const Shadow: React.FC<{ t: number; x: number; y: number; s: number; k?: number }> = ({ t, x, y, s, k = 1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={y} t={t} scale={s} facing={-1} />
  </g>
);

// ---------------- helpers ----------------
export const Svg: React.FC<{ t: number; floor?: boolean; stars?: boolean; children: React.ReactNode }> = ({ t, floor = true, stars = true, children }) => {
  const st = useArtStyle();
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        {stars ? <Stars t={t} /> : null}
        {floor ? <Floor scroll={t} /> : null}
        {children}
      </svg>
    </AbsoluteFill>
  );
};
export const Cam: React.FC<{ k?: number; ox?: number; oy?: number; children: React.ReactNode }> = ({ k = 1, ox = 960, oy = 540, children }) => (
  <g transform={`translate(${ox} ${oy}) scale(${k}) translate(${-ox} ${-oy})`}>{children}</g>
);
// glowing group
export const N: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <g filter="url(#neon)" opacity={o}>
    {children}
  </g>
);
export const Txt: React.FC<{ x: number; y: number; text: string; size?: number; c?: string; anchor?: "start" | "middle" | "end"; o?: number; rot?: number; weight?: number }> = ({ x, y, text, size = 48, c = WH, anchor = "middle", o = 1, rot = 0, weight = 700 }) => {
  if (useTextless()) return null;
  return (
    <g opacity={o} transform={`rotate(${rot} ${x} ${y})`}>
      <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={c} filter="url(#neon)" letterSpacing={2}>
        {text}
      </text>
    </g>
  );
};
export const Pop: React.FC<{ t: number; from: number; x: number; y: number; text: string; size?: number; c?: string; until?: number; anchor?: "start" | "middle" | "end" }> = ({ t, from, x, y, text, size = 56, c = WH, until = 1e9, anchor = "middle" }) => {
  if (t < from || t > until) return null;
  const k = ip(t - from, [0, 4, 9], [1.4, 0.9, 1]);
  const o = ip(t, [until - 8, until], [1, 0]);
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>
      <Txt x={x} y={y} text={text} size={size} c={c} o={o} anchor={anchor} />
    </g>
  );
};
export const ShadowLine: React.FC<{ text: string; x: number; y: number; t: number }> = ({ text, x, y, t }) => <Txt x={x} y={y} text={text} size={46} c={MG} o={ip(t, [0, 10], [0, 1])} />;
export const Flash: React.FC<{ k: number; c?: string }> = ({ k, c = "#FFFFFF" }) => (k > 0 ? <rect width={W} height={H} fill={c} opacity={k} /> : null);
export const Shots: React.FC<{ t: number; shots: [number, React.ReactNode][] }> = ({ t, shots }) => {
  let cur = shots[0][1];
  for (const [from, el] of shots) if (t >= from) cur = el;
  return <>{cur}</>;
};
// a glowing coin
export const Coin: React.FC<{ x: number; y: number; r?: number; c?: string; spin?: number }> = ({ x, y, r = 22, c = GOLD, spin = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.15, Math.abs(spin))} 1)`}>
    <N>
      <circle r={r} fill={DARK} stroke={c} strokeWidth={4} />
      <text y={r * 0.38} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={r * 1.1} fill={c}>$</text>
    </N>
  </g>
);
// a red glowing bill/invoice
export const Bill: React.FC<{ x: number; y: number; s?: number; rot?: number; c?: string; amount?: string }> = ({ x, y, s = 1, rot = 0, c = RED, amount = "" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <N>
      <path d="M -70 -90 L 70 -90 L 70 90 L 50 78 L 30 90 L 10 78 L -10 90 L -30 78 L -50 90 L -70 78 Z" fill={DARK} stroke={c} strokeWidth={4} />
      {[0, 1, 2].map((i) => <line key={i} x1={-46} y1={-50 + i * 26} x2={46 - i * 14} y2={-50 + i * 26} stroke={c} strokeWidth={3} opacity={0.7} />)}
    </N>
    {amount ? <Txt x={0} y={52} text={amount} size={26} c={c} /> : null}
  </g>
);
// the noodle truck
export const Truck: React.FC<{ x: number; y: number; s?: number; t: number; lit?: number }> = ({ x, y, s = 1, t, lit = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow id={`trk-${Math.round(x)}`} cx={60} cy={-120} r={260} color={YE} intensity={0.35 * lit} />
    <N>
      <path d="M -170 -20 L -170 -200 L 120 -200 L 120 -140 L 200 -140 L 240 -80 L 240 -20 Z" fill={DARK} stroke={CY} strokeWidth={5} />
      <rect x={-140} y={-175} width={220} height={80} rx={6} fill={YE} fillOpacity={0.18 * lit} stroke={YE} strokeWidth={4} />
      <path d={`M -150 -200 ${Array.from({ length: 9 }, (_, i) => `L ${-150 + i * 32 + 16} -228 L ${-150 + (i + 1) * 32} -200`).join(" ")}`} fill="none" stroke={MG} strokeWidth={4} />
      <circle cx={-100} cy={-20} r={34} fill={DARK} stroke={CY} strokeWidth={5} />
      <circle cx={170} cy={-20} r={34} fill={DARK} stroke={CY} strokeWidth={5} />
      <path d="M 140 -132 L 190 -132 L 220 -88 L 140 -88 Z" fill="none" stroke={CY} strokeWidth={3} />
      {/* steaming bowl sign */}
      <path d="M -60 -150 Q -30 -120 0 -150 Z" fill="none" stroke={YE} strokeWidth={4} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-46 + i * 14} -160 q 6 ${-10 - Math.sin(t * 0.2 + i) * 4} 0 -22`} stroke={WH} strokeWidth={3} fill="none" opacity={0.7} />)}
    </N>
  </g>
);
// a stock chart, drawn up to `prog` (0..1) of its points
export const Chart: React.FC<{ pts: number[]; x: number; y: number; w: number; h: number; prog: number; c?: string; crashFrom?: number }> = ({ pts, x, y, w, h, prog, c = LIME, crashFrom = 1e9 }) => {
  const n = pts.length - 1;
  const upto = prog * n;
  const P = (i: number) => [x + (i / n) * w, y + h - pts[i] * h] as const;
  const seg: string[] = [];
  const segR: string[] = [];
  for (let i = 0; i < n; i++) {
    if (i >= upto) break;
    const f = Math.min(1, upto - i);
    const [x0, y0] = P(i);
    const [x1, y1] = P(i + 1);
    const d = `M ${x0} ${y0} L ${x0 + (x1 - x0) * f} ${y0 + (y1 - y0) * f}`;
    (i >= crashFrom && pts[i + 1] < pts[i] ? segR : seg).push(d);
  }
  return (
    <g>
      <N>
        <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={CY} strokeWidth={3} opacity={0.6} />
        <line x1={x} y1={y} x2={x} y2={y + h} stroke={CY} strokeWidth={3} opacity={0.6} />
        <path d={seg.join(" ")} stroke={c} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d={segR.join(" ")} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" />
      </N>
    </g>
  );
};
// the 7-level staircase
export const Stairs: React.FC<{ t: number; lit: number; x0?: number; y0?: number; step?: number; rise?: number; labels?: boolean }> = ({ t, lit, x0 = 240, y0 = GROUND, step = 210, rise = 90, labels = true }) => (
  <g>
    {Array.from({ length: 7 }, (_, i) => {
      const on = i < lit;
      const c = i === 6 ? GOLD : on ? CY : "#3A3070";
      const x = x0 + i * step;
      const y = y0 - (i + 1) * rise;
      return (
        <g key={i}>
          <N o={on || i === 6 ? 1 : 0.6}>
            <rect x={x} y={y} width={step} height={(i + 1) * rise} fill={DARK} stroke={c} strokeWidth={4} />
          </N>
          {labels ? <Txt x={x + step / 2} y={y + 56} text={`${i + 1}`} size={44} c={c} o={on || i === 6 ? 1 : 0.6} /> : null}
          {i === 6 ? <Glow id={`gold-${t > -1 ? "s" : ""}`} cx={x + step / 2} cy={y - 40} r={260} color={GOLD} intensity={0.5 + 0.15 * Math.sin(t * 0.15)} /> : null}
        </g>
      );
    })}
  </g>
);
export const Window: React.FC<{ x: number; y: number; w: number; h: number; t: number }> = ({ x, y, w, h, t }) => (
  <g>
    <N>
      <rect x={x} y={y} width={w} height={h} fill="#05010F" stroke={CY} strokeWidth={5} />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={CY} strokeWidth={3} />
    </N>
    {Array.from({ length: 14 }, (_, i) => (
      <rect key={i} x={x + 20 + ((i * 97) % (w - 60))} y={y + h - 40 - ((i * 53) % (h * 0.6))} width={18} height={(i * 37) % 120 + 40} fill="none" stroke={MG} strokeWidth={2} opacity={0.5 + 0.3 * Math.sin(t * 0.1 + i)} />
    ))}
  </g>
);

export type SP = { t: number; d: number };

// ================= SCENES =================
// S01 — the penthouse at night, money ticking; glitch → a tiny room, -$20,000
const S01: React.FC<SP> = ({ t, d }) => {
  const cut = SC["s01-hook"].from + 150 - SC["s01-hook"].from;
  const perMin = Math.floor(t * 3.2);
  return (
    <Shots
      t={t}
      shots={[
        [
          0,
          <Svg t={t} key="a">
            <Cam k={ip(t, [0, cut], [1.0, 1.15])} ox={900} oy={560}>
              <Window x={180} y={150} w={1560} h={600} t={t} />
              <Moon x={1500} y={260} />
              <Hero t={t} x={760} scale={0.9} coin brow={-0.3} mouth={0.5} />
              {Array.from({ length: 8 }, (_, i) => <Coin key={i} x={1150 + ((i * 131 + t * 4) % 500)} y={250 + ((i * 77 + t * 6) % 500)} r={18} spin={Math.cos(t * 0.2 + i)} />)}
            </Cam>
            <Txt x={960} y={230} text={`+${fmt(95 * perMin / 60)}`} size={80} c={GOLD} />
            <Pop t={t} from={20} x={960} y={300} text="EARNING WHILE HE STANDS THERE" size={34} c={WH} until={cut} />
          </Svg>,
        ],
        [
          cut,
          <Svg t={t} key="b" floor>
            <Cam k={ip(t, [cut, d], [1.3, 1.45])} ox={860} oy={680}>
              <N>
                <rect x={560} y={430} width={600} height={410} fill="#05010F" stroke={RED} strokeWidth={4} />
              </N>
              <Hero t={t} x={860} scale={0.55} brow={0.9} mouth={-0.5} tired={0.6} />
              <Bill x={680} y={560} s={0.7} rot={-8} />
              <Bill x={1050} y={580} s={0.7} rot={10} />
            </Cam>
            <Txt x={960} y={230} text="-$20,000" size={110} c={RED} />
            <Pop t={t} from={cut + 10} x={960} y={320} text="10 YEARS EARLIER" size={40} c={WH} />
            <Flash k={ip(t, [cut, cut + 2, cut + 6], [0, 0.8, 0])} c={MG} />
          </Svg>,
        ],
      ]}
    />
  );
};

// S02 — the 7 levels light up one by one; camera climbs to the gold top
const LEVELS = ["BELOW $0", "$0–10K", "$10K–100K", "$100K–1M", "$1M–10M", "$10M–100M", "$1B+"];
const S02: React.FC<SP> = ({ t, d }) => {
  const lit = Math.floor(ip(t, [10, d * 0.6], [1, 7.99]));
  const k = ip(t, [0, d], [1.0, 1.25], ease);
  const oy = ip(t, [0, d], [700, 300], ease);
  return (
    <Svg t={t}>
      <Cam k={k} ox={ip(t, [0, d], [500, 1500], ease)} oy={oy}>
        <Stairs t={t} lit={lit} />
        {LEVELS.map((l, i) => (i < lit ? <Txt key={i} x={240 + i * 210 + 105} y={GROUND - (i + 1) * 90 - 24} text={l} size={22} c={i === 6 ? GOLD : CY} /> : null))}
        <Hero t={t} x={345} y={GROUND - 90} scale={0.45} brow={0.4} mouth={0} />
        <Txt x={240 + 6 * 210 + 105} y={GROUND - 7 * 90 - 180} text="?" size={140} c={GOLD} o={ip(t, [d * 0.6, d * 0.7], [0, 1])} />
      </Cam>
      <Pop t={t} from={d * 0.3} x={960} y={200} text="EACH LEVEL = 10× MORE MONEY" size={44} c={WH} />
    </Svg>
  );
};

// S03 — level 1: a wall of glowing red bills, the debt grows $11 a day
const S03: React.FC<SP> = ({ t, d }) => {
  const days = Math.floor(ip(t, [40, d], [0, 30]));
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.05, 1.15])} ox={960} oy={600}>
        {Array.from({ length: 9 }, (_, i) => (
          <Bill key={i} x={330 + (i % 5) * 320 + (Math.floor(i / 5) * 160)} y={500 + Math.floor(i / 5) * 200 + Math.sin(t * 0.1 + i) * 6} s={0.9} rot={((i * 37) % 24) - 12} />
        ))}
        <Hero t={t} x={960} scale={0.55} brow={1} mouth={-0.5} />
      </Cam>
      <Txt x={960} y={200} text={fmt(-20000 - days * 11)} size={96} c={RED} />
      <Pop t={t} from={d * 0.35} x={960} y={280} text="20% INTEREST" size={40} c={RED} />
      <Pop t={t} from={d * 0.55} x={960} y={340} text={`+$11 EVERY DAY · DAY ${days}`} size={36} c={WH} />
    </Svg>
  );
};

// S04 — the minimum payment: most of it pours into INTEREST
const S04: React.FC<SP> = ({ t, d }) => {
  const pour = ip(t, [30, d * 0.8], [0, 1]);
  return (
    <Svg t={t}>
      <Coin x={960} y={300 + pour * 120} r={60} spin={Math.cos(t * 0.15)} />
      <N>
        <path d="M 560 520 L 760 520 L 730 820 L 590 820 Z" fill={DARK} stroke={RED} strokeWidth={5} />
        <path d="M 1160 520 L 1360 520 L 1330 820 L 1190 820 Z" fill={DARK} stroke={LIME} strokeWidth={5} />
        <rect x={596} y={820 - 290 * pour * 0.85} width={128} height={290 * pour * 0.85} fill={RED} opacity={0.35} />
        <rect x={1196} y={820 - 290 * pour * 0.15} width={128} height={290 * pour * 0.15} fill={LIME} opacity={0.35} />
        <path d={`M 960 ${430 + pour * 100} Q 760 460 660 520`} stroke={RED} strokeWidth={14 * Math.min(1, pour * 4)} fill="none" opacity={0.7} />
        <path d={`M 960 ${430 + pour * 100} Q 1160 460 1260 520`} stroke={LIME} strokeWidth={3 * Math.min(1, pour * 4)} fill="none" opacity={0.7} />
      </N>
      <Txt x={660} y={500} text="INTEREST" size={36} c={RED} />
      <Txt x={1260} y={500} text="DEBT" size={36} c={LIME} />
      <Pop t={t} from={d * 0.5} x={660} y={900} text="85%" size={60} c={RED} />
      <Pop t={t} from={d * 0.5} x={1260} y={900} text="15%" size={60} c={LIME} />
      <Hero t={t} x={300} scale={0.5} brow={0.9} mouth={-0.4} />
    </Svg>
  );
};

// S05 — the debt snowball: smallest bar dies first, the ball grows, ZERO
const DEBTS = [0.25, 0.45, 0.7, 1.0];
const S05: React.FC<SP> = ({ t, d }) => {
  const kills = DEBTS.map((_, i) => d * (0.2 + i * 0.18));
  const ballR = 30 + DEBTS.reduce((s, v, i) => s + (t > kills[i] ? v * 40 : 0), 0);
  const zero = t > d * 0.88;
  return (
    <Svg t={t}>
      {DEBTS.map((v, i) => {
        const gone = ip(t, [kills[i], kills[i] + 10], [1, 0]);
        return (
          <g key={i} opacity={gone}>
            <N>
              <rect x={520} y={300 + i * 110} width={900 * v * gone + 1} height={70} rx={8} fill={DARK} stroke={RED} strokeWidth={4} />
            </N>
            <Txt x={500} y={350 + i * 110} text={fmt(-[1800, 3500, 5400, 9300][i])} size={30} c={RED} anchor="end" />
          </g>
        );
      })}
      <g transform={`translate(${ip(t, [0, d * 0.9], [300, 1500])} ${GROUND - ballR}) rotate(${t * 6})`}>
        <N>
          <circle r={ballR} fill={DARK} stroke={CY} strokeWidth={5} />
          <path d={`M ${-ballR * 0.6} 0 L ${ballR * 0.6} 0 M 0 ${-ballR * 0.6} L 0 ${ballR * 0.6}`} stroke={CY} strokeWidth={3} opacity={0.6} />
        </N>
      </g>
      <Hero t={t} x={ip(t, [0, d * 0.9], [180, 1380])} scale={0.45} pose="walk" walkPhase={t * 0.2} brow={-0.5} mouth={0.2} hands={[[ip(t, [0, d * 0.9], [240, 1440]), GROUND - 60], null]} />
      {zero ? <Txt x={960} y={260} text="$0" size={150} c={LIME} /> : <Txt x={960} y={220} text="SMALLEST FIRST" size={44} c={WH} o={ip(t, [10, 20], [0, 1])} />}
      <Flash k={ip(t, [d * 0.88, d * 0.88 + 2, d * 0.88 + 6], [0, 0.6, 0])} c={LIME} />
    </Svg>
  );
};

// S06 — level 2: a glowing Earth, half of it lit: "about half of adults have < $10k"
export const Earth: React.FC<{ x: number; y: number; r: number; t: number; half?: number; dots?: number }> = ({ x, y, r, t, half = 0, dots = 0 }) => (
  <g>
    <defs>
      <clipPath id={`earth-${Math.round(x)}`}>
        <circle cx={x} cy={y} r={r} />
      </clipPath>
    </defs>
    <N>
      <circle cx={x} cy={y} r={r} fill={DARK} stroke={CY} strokeWidth={5} />
    </N>
    <g clipPath={`url(#earth-${Math.round(x)})`}>
      {[-0.6, -0.3, 0, 0.3, 0.6].map((k, i) => <ellipse key={i} cx={x} cy={y + k * r} rx={r} ry={r * 0.12} fill="none" stroke={CY} strokeWidth={2} opacity={0.35} />)}
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={x} cy={y} rx={r * Math.abs(Math.cos(t * 0.02 + i * 0.8))} ry={r} fill="none" stroke={CY} strokeWidth={2} opacity={0.35} />)}
      {half > 0 ? <rect x={x - r} y={y - r} width={2 * r * half * 0.5} height={2 * r} fill={MG} opacity={0.28} /> : null}
      {Array.from({ length: dots }, (_, i) => <circle key={i} cx={x - r + ((i * 173) % (2 * r))} cy={y - r + ((i * 97) % (2 * r))} r={4} fill={GOLD} opacity={0.9} />)}
    </g>
  </g>
);
const S06: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Earth x={1250} y={480} r={300} t={t} half={ip(t, [d * 0.35, d * 0.6], [0, 1])} />
    <Hero t={t} x={480} scale={0.6} brow={-0.2} mouth={0.5} />
    <Txt x={480} y={300} text="LEVEL 2" size={64} c={CY} />
    <Pop t={t} from={d * 0.45} x={1250} y={880} text="~HALF OF ADULTS: UNDER $10K" size={36} c={MG} />
  </Svg>
);

// S07 — surprise bills fly at him; he saves his first dollar (the coin appears)
const S07: React.FC<SP> = ({ t, d }) => {
  const save = d * 0.62;
  const hit = (k0: number) => ip(t, [k0, k0 + 25], [0, 1], Easing.in(Easing.quad));
  return (
    <Svg t={t}>
      <Cam k={ip(t, [save, d], [1, 1.35])} ox={900} oy={620}>
        <Hero t={t} x={900} scale={0.6} coin={t > save + 10} brow={t > save ? -0.3 : 0.9} mouth={t > save ? 0.6 : -0.4} hands={t > save && t < save + 30 ? [null, [960, GROUND - 230]] : undefined} />
        {t < save ? (
          <>
            <g transform={`translate(${1700 - hit(d * 0.1) * 700} ${380 + hit(d * 0.1) * 120})`}>
              <N>
                <rect x={-50} y={-90} width={100} height={180} rx={14} fill={DARK} stroke={RED} strokeWidth={5} />
                <path d="M -30 -50 L 10 0 L -20 30 L 30 70" stroke={RED} strokeWidth={4} fill="none" />
              </N>
            </g>
            <g transform={`translate(${200 + hit(d * 0.3) * 560} ${560})`}>
              <N>
                <path d="M -110 0 L -110 -50 L -60 -60 L -30 -100 L 60 -100 L 90 -60 L 120 -50 L 120 0 Z" fill={DARK} stroke={RED} strokeWidth={5} />
                <circle cx={-60} cy={0} r={24} fill={DARK} stroke={RED} strokeWidth={5} />
                <circle cx={70} cy={0} r={24} fill={DARK} stroke={RED} strokeWidth={5} />
              </N>
            </g>
          </>
        ) : (
          <Coin x={960} y={ip(t, [save, save + 20], [GROUND - 300, GROUND - 200])} r={30} spin={Math.cos(t * 0.3)} />
        )}
      </Cam>
      <Pop t={t} from={d * 0.12} x={1500} y={240} text="BROKEN PHONE" size={40} c={RED} until={save} />
      <Pop t={t} from={d * 0.32} x={420} y={300} text="CAR REPAIR" size={40} c={RED} until={save} />
      <Pop t={t} from={save + 15} x={960} y={220} text="DOLLAR #1 — NEVER SPENT" size={44} c={GOLD} />
    </Svg>
  );
};

// S08 — the rule: money flows in, a piece stays in the jar; the jar fills
const S08: React.FC<SP> = ({ t, d }) => {
  const fill = ip(t, [20, d], [0.05, 0.9]);
  return (
    <Svg t={t}>
      {Array.from({ length: 10 }, (_, i) => {
        const k = ((t * 1.6 + i * 26) % 260) / 260;
        const stays = i % 3 === 0;
        const x = 300 + k * 1300;
        const y = stays && k > 0.45 ? 450 + (k - 0.45) * 600 : 450 - Math.sin(k * Math.PI) * 40;
        return stays && k > 0.62 ? null : <Coin key={i} x={stays && k > 0.45 ? 960 : x} y={Math.min(y, 760)} r={20} c={stays ? GOLD : CY} spin={Math.cos(t * 0.3 + i)} />;
      })}
      <N>
        <path d="M 860 600 L 860 860 Q 860 880 880 880 L 1040 880 Q 1060 880 1060 860 L 1060 600" fill={DARK} stroke={GOLD} strokeWidth={5} />
        <rect x={866} y={880 - 270 * fill} width={188} height={270 * fill} fill={GOLD} opacity={0.3} />
      </N>
      <Hero t={t} x={1350} scale={0.55} coin brow={-0.4} mouth={0.4} />
      <Txt x={960} y={230} text="MONEY IN → A PIECE STAYS" size={48} c={WH} o={ip(t, [10, 20], [0, 1])} />
    </Svg>
  );
};

// S09 — level 3: a neon supermarket; then night, coins sprout while he sleeps
const S09: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.55;
  return (
    <Shots
      t={t}
      shots={[
        [
          0,
          <Svg t={t} key="a">
            <Cam k={1.1} ox={900} oy={620}>
              {[0, 1, 2].map((r) => (
                <g key={r}>
                  <N>
                    <rect x={200} y={440 + r * 130} width={1500} height={12} fill={DARK} stroke={CY} strokeWidth={3} />
                  </N>
                  {Array.from({ length: 16 }, (_, i) => (
                    <N key={i} o={0.8}>
                      <rect x={220 + i * 92} y={380 + r * 130} width={60} height={60} rx={6} fill={DARK} stroke={[MG, YE, LIME, CY][(i + r) % 4]} strokeWidth={3} />
                    </N>
                  ))}
                </g>
              ))}
              <Hero t={t} x={ip(t, [0, c2], [300, 1100])} scale={0.6} coin pose="walk" walkPhase={t * 0.2} brow={-0.3} mouth={0.6} />
            </Cam>
            <Txt x={960} y={220} text="LEVEL 3 · GROCERY FREEDOM" size={52} c={CY} />
            <Pop t={t} from={40} x={960} y={290} text="NO PRICE CHECKING" size={36} c={WH} />
          </Svg>,
        ],
        [
          c2,
          <Svg t={t} key="b">
            <Moon x={1500} y={240} />
            <N>
              <rect x={600} y={720} width={520} height={60} rx={10} fill={DARK} stroke={CY} strokeWidth={4} />
            </N>
            <Hero t={t} x={870} y={730} scale={0.5} pose="lie" coin eyesClosed />
            {Array.from({ length: 6 }, (_, i) => <Coin key={i} x={1300 + i * 70} y={ip(t, [c2 + i * 12, c2 + i * 12 + 30], [860, 700 - (i % 2) * 60])} r={18} spin={Math.cos(t * 0.3 + i)} />)}
            <Pop t={t} from={c2 + 15} x={900} y={560} text="Z z z" size={44} c={CY} />
          </Svg>,
        ],
      ]}
    />
  );
};

// S10 — the rule of 72: bars double every 10 years
const S10: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    {[1, 2, 4, 8, 16].map((v, i) => {
      const k = ip(t, [d * (0.12 + i * 0.13), d * (0.12 + i * 0.13) + 15], [0, 1], Easing.out(Easing.back(1.6)));
      const h = v * 34 * k;
      return (
        <g key={i}>
          <N>
            <rect x={420 + i * 230} y={GROUND - h} width={140} height={h} fill={DARK} stroke={i === 4 ? GOLD : LIME} strokeWidth={5} />
          </N>
          <Txt x={490 + i * 230} y={GROUND + 60} text={`YR ${i * 10}`} size={30} c={WH} o={k} />
          <Txt x={490 + i * 230} y={GROUND - h - 20} text={`${v}×`} size={40} c={i === 4 ? GOLD : LIME} o={k} />
        </g>
      );
    })}
    <Txt x={960} y={200} text="RULE OF 72" size={80} c={CY} />
    <Pop t={t} from={d * 0.25} x={960} y={270} text="72 ÷ 7% ≈ 10 YEARS TO DOUBLE" size={36} c={WH} />
  </Svg>
);

// S11 — the penny: 30 days, the last few explode
const S11: React.FC<SP> = ({ t, d }) => {
  const day = Math.floor(ip(t, [10, d * 0.8], [1, 30]));
  const val = 0.01 * 2 ** (day - 1);
  return (
    <Svg t={t} floor={false}>
      {Array.from({ length: 30 }, (_, i) => {
        const on = i < day;
        const big = i >= 25;
        return (
          <g key={i}>
            <N o={on ? 1 : 0.35}>
              <rect x={260 + (i % 10) * 142} y={330 + Math.floor(i / 10) * 150} width={124} height={124} rx={10} fill={DARK} stroke={big && on ? GOLD : CY} strokeWidth={big && on ? 6 : 3} />
            </N>
            <Txt x={322 + (i % 10) * 142} y={380 + Math.floor(i / 10) * 150} text={`${i + 1}`} size={26} c={WH} o={on ? 1 : 0.4} />
          </g>
        );
      })}
      <Txt x={960} y={230} text={val < 1 ? `${Math.round(val * 100)}¢` : fmt(val)} size={100} c={day >= 26 ? GOLD : WH} />
      <Pop t={t} from={d * 0.82} x={960} y={900} text="HALF OF IT ARRIVES ON THE LAST DAY" size={36} c={GOLD} />
      <Flash k={ip(t, [d * 0.8, d * 0.8 + 2, d * 0.8 + 6], [0, 0.5, 0])} c={GOLD} />
    </Svg>
  );
};

// S12 — level 4: a restaurant menu, the prices side covered; his money out-earns a salary
const S12: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Cam k={ip(t, [0, d], [1.0, 1.1])} ox={900} oy={560}>
      <N>
        <rect x={980} y={240} width={560} height={600} rx={14} fill={DARK} stroke={MG} strokeWidth={5} />
      </N>
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <N o={0.85}>
            <line x1={1020} y1={330 + i * 80} x2={1300} y2={330 + i * 80} stroke={CY} strokeWidth={4} />
          </N>
          <N o={0.6}>
            <rect x={1360} y={310 + i * 80} width={140} height={36} rx={6} fill={MG} fillOpacity={0.25} stroke={MG} strokeWidth={2} />
          </N>
        </g>
      ))}
      <Hero t={t} x={760} scale={0.75} coin brow={-0.3} mouth={0.6} />
    </Cam>
    <Txt x={960} y={180} text="LEVEL 4 · RESTAURANT FREEDOM" size={50} c={CY} />
    <Pop t={t} from={d * 0.45} x={700} y={300} text="HIS MONEY EARNS A SALARY" size={38} c={GOLD} />
  </Svg>
);

// S13 — he leaves the office; a tiny noodle truck lights up
const S13: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.45;
  return (
    <Svg t={t}>
      {t < c2 ? (
        <g>
          <N>
            <rect x={500} y={300} width={600} height={540} fill={DARK} stroke={CY} strokeWidth={4} />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={540 + (i % 4) * 140} y={340 + Math.floor(i / 4) * 150} width={100} height={100} fill="none" stroke={CY} strokeWidth={2} opacity={0.5} />)}
          </N>
          <Hero t={t} x={ip(t, [0, c2], [820, 1400])} scale={0.6} coin pose="walk" walkPhase={t * 0.2} brow={-0.6} mouth={0} />
          <Txt x={800} y={260} text="SALARY: CAPPED" size={44} c={RED} o={ip(t, [10, 20], [0, 1])} />
        </g>
      ) : (
        <g>
          <Truck x={960} y={GROUND} t={t} lit={ip(t, [c2, c2 + 20], [0, 1])} />
          <Hero t={t} x={600} scale={0.6} coin brow={-0.4} mouth={0.7} />
          <Pop t={t} from={c2 + 15} x={960} y={300} text="ONE NOODLE TRUCK" size={56} c={YE} />
        </g>
      )}
    </Svg>
  );
};

// S14 — month 1 empty, month 6 a line, month 18 five trucks
const S14: React.FC<SP> = ({ t, d }) => {
  const m = t < d * 0.3 ? 1 : t < d * 0.62 ? 6 : 18;
  return (
    <Svg t={t}>
      <CityScroll offset={t * 1.5} t={t} />
      {m < 18 ? (
        <g>
          <Truck x={1100} y={GROUND} t={t} />
          <Hero t={t} x={1080} y={GROUND - 30} scale={0.4} coin brow={m === 1 ? 0.6 : -0.3} mouth={m === 1 ? -0.2 : 0.7} />
          {m === 6 ? Array.from({ length: 9 }, (_, i) => <Person key={i} t={t} x={180 + i * 90} s={0.4} facing={1} />) : null}
        </g>
      ) : (
        [0, 1, 2, 3, 4].map((i) => <Truck key={i} x={220 + i * 360} y={GROUND} s={0.62} t={t} />)
      )}
      <Txt x={960} y={200} text={`MONTH ${m}`} size={80} c={YE} />
      <Pop t={t} from={d * 0.62} x={960} y={280} text="5 TRUCKS" size={50} c={LIME} />
    </Svg>
  );
};

// S15 — level 5: a plane crosses the night; "1 in 100"; red alarm
const S15: React.FC<SP> = ({ t, d }) => {
  const alarm = t > d * 0.82;
  return (
    <Svg t={t}>
      <Moon x={1600} y={220} />
      <g transform={`translate(${ip(t, [0, d * 0.8], [-200, 2100])} ${ip(t, [0, d * 0.8], [480, 300])}) rotate(-8)`}>
        <N>
          <path d="M -160 0 Q -160 -24 -120 -24 L 140 -24 Q 180 -24 190 0 Q 180 24 140 24 L -120 24 Q -160 24 -160 0 Z" fill={DARK} stroke={CY} strokeWidth={4} />
          <path d="M -20 -20 L 40 -110 L 70 -110 L 50 -20 Z M -20 20 L 40 110 L 70 110 L 50 20 Z M -140 -20 L -170 -70 L -140 -70 L -110 -20 Z" fill={DARK} stroke={CY} strokeWidth={4} />
        </N>
      </g>
      <Hero t={t} x={500} scale={0.6} coin brow={-0.4} mouth={0.8} />
      <Txt x={960} y={720} text="$1,000,000" size={110} c={GOLD} />
      <Pop t={t} from={d * 0.4} x={960} y={200} text="~1 ADULT IN 100" size={50} c={WH} />
      {alarm ? <rect width={W} height={H} fill={RED} opacity={0.15 + 0.12 * Math.sin(t * 0.8)} /> : null}
    </Svg>
  );
};

// S16 — the crash: chart drops more than half, trucks dim
export const CRASH = [0.3, 0.42, 0.55, 0.68, 0.8, 0.86, 0.6, 0.45, 0.34, 0.36];
const S16: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Chart pts={CRASH} x={300} y={260} w={1320} h={480} prog={ip(t, [10, d * 0.7], [0, 1])} crashFrom={5} />
    <Pop t={t} from={d * 0.5} x={1400} y={500} text="-57%" size={90} c={RED} />
    <Pop t={t} from={d * 0.15} x={960} y={200} text="2008" size={70} c={WH} />
    {[0, 1, 2].map((i) => <g key={i} opacity={t > d * 0.75 ? 0.35 : 1}><Truck x={360 + i * 560} y={1000} s={0.4} t={t} lit={t > d * 0.75 ? 0.2 : 1} /></g>)}
    <Flash k={ip(t, [d * 0.55, d * 0.55 + 2, d * 0.55 + 6], [0, 0.4, 0])} c={RED} />
  </Svg>
);

// S17 — the Shadow, huge
const S17: React.FC<SP> = ({ t, d }) => {
  const sh = ip(t, [0, 10], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.1, 1.2])} ox={900} oy={620}>
        <Chart pts={CRASH} x={300} y={260} w={1320} h={480} prog={1} crashFrom={5} />
        <Hero t={t} x={760} scale={0.55} coin brow={1} mouth={-0.5} />
        <Shadow t={t} x={1180} y={GROUND} s={1.6 * sh} k={sh} />
      </Cam>
      <ShadowLine text="SELL EVERYTHING." x={1180} y={220} t={t} />
    </Svg>
  );
};

// S18 — everyone runs off with SELL signs; he stays, holding
const S18: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    {Array.from({ length: 8 }, (_, i) => (
      <g key={i}>
        <Person t={t} x={ip(t, [0, d], [700 + i * 90, -200 + i * 90])} s={0.45} facing={-1} pose="run" walkPhase={t * 0.3 + i} brow={1} mouth={-0.5} />
        <Txt x={ip(t, [0, d], [700 + i * 90, -200 + i * 90])} y={GROUND - 200} text="SELL" size={30} c={RED} />
      </g>
    ))}
    <Hero t={t} x={1350} scale={0.65} coin brow={-0.8} mouth={0} />
    <Pop t={t} from={d * 0.6} x={1350} y={300} text="HOLD" size={90} c={LIME} />
  </Svg>
);

// S19 — the recovery: the line climbs far past the old peak; the snowball rolls downhill
const RECOVER = [0.3, 0.42, 0.55, 0.68, 0.8, 0.86, 0.6, 0.45, 0.34, 0.36, 0.48, 0.62, 0.75, 0.88, 1.0];
const S19: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Chart pts={RECOVER.map((v) => v * 0.8)} x={240} y={240} w={1440} h={560} prog={ip(t, [0, d * 0.7], [0.64, 1])} crashFrom={5} />
    <Pop t={t} from={d * 0.6} x={1500} y={260} text="HIGHER THAN BEFORE" size={40} c={LIME} />
    <Hero t={t} x={240} scale={0.45} coin brow={-0.4} mouth={0.7} />
    <g transform={`translate(${ip(t, [d * 0.6, d], [300, 1700])} ${GROUND - 50}) rotate(${t * 9})`}>
      <N o={ip(t, [d * 0.6, d * 0.65], [0, 1])}>
        <circle r={50 + ip(t, [d * 0.6, d], [0, 30])} fill={DARK} stroke={GOLD} strokeWidth={5} />
      </N>
    </g>
  </Svg>
);

// S20 — level 6: a map of 12 glowing cities with trucks; a mansion; money vs spending
const S20: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.5;
  return (
    <Svg t={t} floor={t >= c2}>
      {t < c2 ? (
        <g>
          {Array.from({ length: 12 }, (_, i) => {
            const x = 260 + ((i * 337) % 1400);
            const y = 300 + ((i * 211) % 480);
            const on = ip(t, [10 + i * 8, 18 + i * 8], [0, 1]);
            return (
              <g key={i} opacity={on}>
                <Glow id={`city-${i}`} cx={x} cy={y} r={90} color={YE} intensity={0.6} />
                <N>
                  <circle cx={x} cy={y} r={14} fill={YE} />
                </N>
              </g>
            );
          })}
          <Txt x={960} y={200} text="200 TRUCKS · 12 CITIES" size={56} c={YE} />
        </g>
      ) : (
        <g>
          <N>
            <path d="M 700 840 L 700 520 L 960 380 L 1220 520 L 1220 840 Z" fill={DARK} stroke={CY} strokeWidth={5} />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={760 + (i % 2) * 300} y={560 + Math.floor(i / 2) * 140} width={100} height={90} fill={YE} fillOpacity={0.25} stroke={YE} strokeWidth={3} />)}
          </N>
          <Hero t={t} x={500} scale={0.6} coin brow={0.2} mouth={0.4} />
          <Txt x={960} y={200} text="LEVEL 6 · HOUSE FREEDOM" size={52} c={CY} />
          <N>
            <rect x={1400} y={GROUND - ip(t, [c2, d], [40, 360])} width={80} height={ip(t, [c2, d], [40, 360])} fill={DARK} stroke={LIME} strokeWidth={4} />
            <rect x={1520} y={GROUND - 120} width={80} height={120} fill={DARK} stroke={RED} strokeWidth={4} />
          </N>
          <Txt x={1440} y={GROUND + 50} text="GROWS" size={24} c={LIME} />
          <Txt x={1560} y={GROUND + 50} text="SPENDS" size={24} c={RED} />
        </g>
      )}
    </Svg>
  );
};

// S21 — one good year vs his first ten years of work
const S21: React.FC<SP> = ({ t, d }) => {
  const k = ip(t, [15, d * 0.6], [0, 1], ease);
  return (
    <Svg t={t}>
      <N>
        <rect x={560} y={GROUND - 520 * k} width={260} height={520 * k} fill={DARK} stroke={GOLD} strokeWidth={6} />
        <rect x={1100} y={GROUND - 300 * k} width={260} height={300 * k} fill={DARK} stroke={CY} strokeWidth={6} />
      </N>
      <Txt x={690} y={GROUND + 60} text="1 GOOD YEAR" size={34} c={GOLD} />
      <Txt x={1230} y={GROUND + 60} text="HIS FIRST 10 YEARS" size={34} c={CY} />
      <Pop t={t} from={d * 0.65} x={960} y={220} text="THE ANSWER →" size={60} c={WH} />
    </Svg>
  );
};

// S22 — level 1: he works; level 7: the money machine works; a company sells for 20–30× its profit
const S22: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.42;
  return (
    <Svg t={t}>
      {t < c2 ? (
        <g>
          <N>
            <rect x={300} y={GROUND - 200} width={500} height={20} fill={DARK} stroke={CY} strokeWidth={4} />
            <rect x={1100} y={GROUND - 420} width={360} height={420} rx={12} fill={DARK} stroke={GOLD} strokeWidth={5} />
            <circle cx={1280} cy={GROUND - 300} r={70 + Math.sin(t * 0.3) * 6} fill="none" stroke={GOLD} strokeWidth={4} />
          </N>
          <Hero t={t} x={550} y={GROUND} scale={0.55} pose="squat" brow={0.8} mouth={-0.3} hands={[[480 + Math.sin(t) * 10, GROUND - 210], [620 - Math.sin(t) * 10, GROUND - 210]]} tired={0.7} />
          {Array.from({ length: 4 }, (_, i) => <Coin key={i} x={1280 + ((i * 60 + t * 5) % 240) - 120} y={GROUND - 460 - ((t * 4 + i * 40) % 200)} r={16} spin={Math.cos(t * 0.3 + i)} />)}
          <Txt x={550} y={330} text="LEVEL 1: HE WORKS" size={40} c={CY} />
          <Txt x={1280} y={330} text="LEVEL 7: MONEY WORKS" size={40} c={GOLD} />
        </g>
      ) : (
        <g>
          <Truck x={700} y={GROUND} s={0.8} t={t} />
          <Txt x={1380} y={480} text="PROFIT × 25" size={80} c={GOLD} o={ip(t, [c2 + 10, c2 + 20], [0, 1])} />
          <Txt x={1380} y={580} text="= SALE PRICE" size={50} c={WH} o={ip(t, [c2 + 30, c2 + 40], [0, 1])} />
        </g>
      )}
    </Svg>
  );
};

// S23 — SOLD; the counter rolls to a billion; Earth with ~3,000 gold dots
const S23: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.5;
  return (
    <Svg t={t}>
      {t < c2 ? (
        <g>
          <Truck x={960} y={GROUND} s={0.9} t={t} />
          <g transform={`translate(960 480) rotate(-12) scale(${ip(t, [12, 20], [2.5, 1], Easing.out(Easing.quad))})`} opacity={ip(t, [12, 16], [0, 1])}>
            <N>
              <rect x={-260} y={-80} width={520} height={160} rx={14} fill="none" stroke={RED} strokeWidth={10} />
            </N>
            <Txt x={0} y={30} text="SOLD" size={110} c={RED} />
          </g>
        </g>
      ) : (
        <g>
          <Earth x={960} y={520} r={280} t={t} dots={Math.floor(ip(t, [c2, d], [0, 120]))} />
          <Pop t={t} from={c2 + 15} x={960} y={900} text="~3,000 BILLIONAIRES ON EARTH" size={40} c={GOLD} />
        </g>
      )}
      <Flash k={ip(t, [12, 14, 20], [0, 0.6, 0])} c={GOLD} />
    </Svg>
  );
};

// S24 — $1 = 1 second: a million = 11 days, a billion = 31 years
const S24: React.FC<SP> = ({ t, d }) => {
  const k1 = ip(t, [d * 0.25, d * 0.45], [0, 1], ease);
  const k2 = ip(t, [d * 0.55, d * 0.9], [0, 1], ease);
  return (
    <Svg t={t} floor={false}>
      <N>
        <circle cx={360} cy={540} r={170} fill={DARK} stroke={CY} strokeWidth={6} />
        <line x1={360} y1={540} x2={360 + 130 * Math.sin(t * 0.3)} y2={540 - 130 * Math.cos(t * 0.3)} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
        <rect x={640} y={420} width={1100 * k1 * 0.012 + 4} height={40} fill={CY} />
        <rect x={640} y={620} width={1100 * k2} height={40} fill={GOLD} opacity={0.8} />
      </N>
      <Txt x={360} y={300} text="$1 = 1 SECOND" size={44} c={WH} />
      <Txt x={640} y={400} text="$1 MILLION = 11 DAYS" size={40} c={CY} anchor="start" o={ip(t, [d * 0.25, d * 0.3], [0, 1])} />
      <Txt x={640} y={600} text="$1 BILLION = 31 YEARS" size={40} c={GOLD} anchor="start" o={ip(t, [d * 0.55, d * 0.6], [0, 1])} />
    </Svg>
  );
};

// S25 — he sleeps; the per-minute ticker runs: $95 a minute; first salary every 5 hours
const S25: React.FC<SP> = ({ t, d }) => {
  const mins = Math.floor(t / 6);
  return (
    <Svg t={t}>
      <Moon x={1600} y={220} />
      <N>
        <rect x={560} y={720} width={620} height={60} rx={10} fill={DARK} stroke={CY} strokeWidth={4} />
      </N>
      <Hero t={t} x={860} y={730} scale={0.55} pose="lie" coin eyesClosed />
      <Txt x={960} y={330} text={`+${fmt(mins * 95)}`} size={110} c={GOLD} />
      <Txt x={960} y={420} text={`${mins} MIN ASLEEP`} size={36} c={WH} />
      <Pop t={t} from={d * 0.4} x={960} y={200} text="$95 EVERY MINUTE" size={50} c={GOLD} />
      <Pop t={t} from={d * 0.75} x={960} y={560} text="= HIS FIRST YEAR'S SALARY EVERY 5 HOURS" size={34} c={LIME} />
    </Svg>
  );
};

// S26 — close-up: the coin, the first dollar
const S26: React.FC<SP> = ({ t, d }) => (
  <Svg t={t} floor={false}>
    <Cam k={ip(t, [0, d], [1.0, 1.35])} ox={960} oy={520}>
      <Glow id="coin-end" cx={960} cy={500} r={420} color={GOLD} intensity={ip(t, [0, 40], [0.3, 0.8])} />
      <Coin x={960} y={500} r={150} spin={Math.cos(t * 0.05)} />
    </Cam>
    <Txt x={960} y={860} text="DOLLAR #1" size={56} c={GOLD} o={ip(t, [20, 35], [0, 1])} />
  </Svg>
);

const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01], ["s02-levels", S02], ["s03-debt", S03], ["s04-minimum", S04], ["s05-snowball", S05], ["s06-level2", S06], ["s07-coin", S07],
  ["s08-rule", S08], ["s09-level3", S09], ["s10-doubling", S10], ["s11-penny", S11], ["s12-level4", S12], ["s13-truck", S13], ["s14-growth", S14],
  ["s15-level5", S15], ["s16-crash", S16], ["s17-shadow", S17], ["s18-hold", S18], ["s19-recover", S19], ["s20-level6", S20], ["s21-answer", S21],
  ["s22-ownership", S22], ["s23-level7", S23], ["s24-seconds", S24], ["s25-perminute", S25], ["s26-ending", S26],
];

// LEVEL counter (top left), NET WORTH (top left, under it), 7-bar level meter (top right)
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const off = useTextless();
  if (f >= TITLE.from || off || f < SC["s02-levels"].from) return null;
  let id = ORDER[0][0];
  for (const [k] of ORDER) if (f >= SC[k].from) id = k;
  const m = META[id];
  const lf = SC[id].from;
  const worth = interpolate(f, [lf, lf + SC[id].dur * 0.85], m.worth, { ...clamp, easing: ease });
  let levelFrom = 0;
  for (const [k] of ORDER) {
    if (f < SC[k].from) break;
    if (META[k].level !== m.level || levelFrom === 0) levelFrom = META[k].level !== m.level ? 0 : levelFrom || SC[k].from;
  }
  const lvStart = ORDER.find(([k]) => META[k].level === m.level && SC[k].from <= f)?.[0] ?? id;
  const k = spring({ frame: f - SC[lvStart].from, fps, config: { damping: 9, stiffness: 200 } });
  const col = worth < 0 ? RED : m.level === 7 ? GOLD : CY;
  const glow = (c: string) => `0 0 8px ${c}, 0 0 22px ${c}`;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 48, top: BAR + 18, fontFamily: FONT, fontWeight: 700, fontSize: 52, color: WH, textShadow: glow(CY), letterSpacing: 4, transformOrigin: "0 50%", scale: `${1.25 - 0.25 * k}` }}>{`LEVEL ${m.level}`}</div>
      <div style={{ position: "absolute", left: 48, top: BAR + 90, fontFamily: FONT, fontWeight: 700, fontSize: 34, color: col, textShadow: glow(col), letterSpacing: 2 }}>{fmt(worth)}</div>
      <div style={{ position: "absolute", right: 56, top: BAR + 24, display: "flex", gap: 8, alignItems: "flex-end" }}>
        {Array.from({ length: 7 }, (_, i) => {
          const on = i < m.level;
          const c = i === 6 ? GOLD : CY;
          return <div key={i} style={{ width: 18, height: 20 + i * 12, border: `3px solid ${c}`, background: on ? c : "transparent", opacity: on ? 1 : 0.35, boxShadow: on ? glow(c) : "none", borderRadius: 3 }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "COMPOUND";
const DARK_FROM = SC["s15-level5"].from + Math.round(SC["s15-level5"].dur * 0.8);
const DARK_TO = SC["s19-recover"].from + 60;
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
        <TitleCard word={WORD} line1="Every level needed ten times more money." line2="But by the end, the money climbed for him." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const WealthFilm: React.FC = () => (
  <HouseStyle>
    <FilmBody />
  </HouseStyle>
);
