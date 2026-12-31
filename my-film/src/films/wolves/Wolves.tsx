// "What If You Were Raised by Wolves in the Arctic?"  —  word: PACK
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist: the grey she-wolf with the faded red collar is Luna, the family's husky-wolf from the crashed plane,
// and the scientist in the helicopter is his mother.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { hash, useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Caribou, CrashedPlane, Defs, Glow, Hare, Helicopter, MuskOx, RockDen, Tundra, Wolf, WolfProps } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const WOLVES_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const MOM = "#C7A6E0"; // his mother (lavender pencil)
const CREW = "#9CC3A6";
const LUNA = "#B9B6B0";
const FROST = "#BFD8F0";

// ---------------- per-scene data ----------------
type Cue = [number, string, number];
type Meta = { age: number; sfx?: Cue[] };
const steps = (from: number, to: number, n: number, name = "crunch", vol = 0.25): Cue[] => Array.from({ length: n }, (_, i) => [from + ((to - from) * i) / Math.max(1, n - 1), name, vol] as Cue);
const META: Record<string, Meta> = {
  "s01-hook": { age: 16, sfx: [[0, "wind", 0.25], [0, "howl", 0.35], ...steps(0.02, 0.4, 8), [0.18, "pop", 0.4], [0.32, "pop", 0.4], [0.5, "growl", 0.3], [0.8, "whoosh", 0.3]] },
  "s02-crash": { age: 0, sfx: [[0, "wind", 0.35], [0, "crash", 0.5], [0.3, "wind", 0.35], [0.66, "whoosh", 0.3], [0.7, "wind", 0.3]] },
  "s03-found": { age: 0, sfx: [[0, "wind", 0.2], ...steps(0.1, 0.5, 7, "crunch", 0.2), [0.6, "pop", 0.35], [0.8, "growl", 0.2]] },
  "s04-luna": { age: 0, sfx: [...steps(0.02, 0.25, 4, "crunch", 0.2), [0.35, "tick", 0.4], [0.42, "pop", 0.35], [0.7, "slurp", 0.2], ...steps(0.8, 0.98, 4, "crunch", 0.2)] },
  "s05-den": { age: 0, sfx: [[0, "wind", 0.15], [0.3, "snore", 0.25], [0.65, "snore", 0.2], [0.8, "pop", 0.3]] },
  "s06-pups": { age: 1, sfx: [[0.1, "pop", 0.35], [0.3, "pop", 0.35], [0.5, "chirp", 0.3], [0.55, "chirp", 0.25], [0.62, "whoosh", 0.25], [0.85, "thud", 0.3]] },
  "s07-food": { age: 2, sfx: [...steps(0.02, 0.15, 3, "crunch", 0.2), [0.22, "groan", 0.25], [0.27, "slosh", 0.35], [0.35, "pop", 0.4], [0.45, "slurp", 0.3], [0.66, "whoosh", 0.3], [0.75, "pop", 0.35], [0.85, "pop", 0.35]] },
  "s08-fours": { age: 3, sfx: [...steps(0.05, 0.55, 10, "crunch", 0.2), [0.62, "whoosh", 0.3], [0.7, "pop", 0.35], [0.85, "pop", 0.35]] },
  "s09-senses": { age: 4, sfx: [[0.06, "growl", 0.3], [0.12, "pop", 0.35], [0.3, "pop", 0.35], [0.47, "howl", 0.25], [0.55, "pop", 0.35], [0.8, "tick", 0.3]] },
  "s10-night": { age: 5, sfx: [[0, "wind", 0.2], [0.15, "tick", 0.3], [0.25, "tick", 0.3], [0.35, "tick", 0.3], [0.45, "tick", 0.3], [0.65, "freeze", 0.3], [0.85, "freeze", 0.25]] },
  "s11-shadow": { age: 6, sfx: [[0.05, "whoosh", 0.55], [0.5, "pop", 0.35], [0.62, "pop", 0.35], [0.74, "pop", 0.35]] },
  "s12-hunt": { age: 7, sfx: [[0.02, "whoosh", 0.35], ...steps(0.05, 0.7, 12, "crunch", 0.2), [0.25, "pop", 0.35], [0.4, "pop", 0.35], [0.76, "thud", 0.3]] },
  "s13-rank": { age: 8, sfx: [[0.05, "pop", 0.3], [0.12, "pop", 0.3], [0.19, "pop", 0.3], [0.26, "pop", 0.3], [0.33, "pop", 0.35], [0.5, "growl", 0.25], [0.6, "clunk", 0.25], [0.82, "thud", 0.25]] },
  "s14-gone": { age: 9, sfx: [...steps(0.02, 0.6, 12, "crunch", 0.2), [0.3, "tick", 0.3], [0.45, "tick", 0.3], [0.72, "wind", 0.3], [0.8, "gasp", 0.3]] },
  "s15-alone": { age: 9, sfx: [[0, "wind", 0.4], [0.3, "wind", 0.35], [0.12, "whoosh", 0.55]] },
  "s16-rock": { age: 9, sfx: [[0.08, "clunk", 0.25], [0.22, "hit", 0.3], [0.34, "hit", 0.3], [0.46, "hit", 0.35], [0.5, "chime", 0.25]] },
  "s17-tools": { age: 10, sfx: [[0.05, "rip", 0.35], [0.3, "pop", 0.4], [0.5, "scribble", 0.35], [0.6, "scribble", 0.35], [0.8, "pop", 0.4]] },
  "s18-caribou": { age: 11, sfx: [[0.08, "scribble", 0.3], [0.28, "scribble", 0.3], ...steps(0.5, 0.85, 8, "crunch", 0.2), [0.62, "clocktick", 0.3], [0.9, "thud", 0.35]] },
  "s19-return": { age: 12, sfx: [...steps(0.15, 0.5, 6, "crunch", 0.2), [0.55, "thud", 0.4], [0.72, "pop", 0.4], [0.85, "warm", 0.2]] },
  "s20-team": { age: 14, sfx: [...steps(0.05, 0.4, 8, "crunch", 0.2), [0.42, "whoosh", 0.45], [0.46, "hit", 0.35], [0.5, "thud", 0.35], [0.74, "whoosh", 0.35]] },
  "s21-heli": { age: 16, sfx: [[0, "heli", 0.35], [0.1, "heli", 0.3], [0.32, "shutter", 0.3], [0.6, "pop", 0.35], [0.75, "pop", 0.35]] },
  "s22-twist": { age: 16, sfx: [[0.05, "shutter", 0.3], [0.3, "hit", 0.3], [0.56, "whoosh", 0.4], [0.58, "hit", 0.3], [0.62, "chime", 0.25]] },
  "s23-truth": { age: 16, sfx: [[0.02, "whoosh", 0.3], [0.05, "wind", 0.3], ...steps(0.1, 0.4, 6, "crunch", 0.15), [0.55, "howl", 0.2], [0.76, "warm", 0.2]] },
  "s24-end": { age: 16, sfx: [...steps(0.15, 0.35, 5, "crunch", 0.2), [0.42, "warm", 0.2], [0.62, "howl", 0.45], [0.7, "howl", 0.3], [0.74, "howl", 0.3], [0.78, "howl", 0.3]] },
};
const at = (id: string, x: number) => SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x);
const ageAt = (abs: number) => {
  let a = 16;
  for (const [id] of ORDER) if (abs >= SC[id].from) a = META[id].age;
  return a;
};
const heroS = (age: number) => (age <= 0 ? 0.5 : ([0.5, 0.6, 0.65, 0.72, 0.78, 0.82, 0.86, 0.9, 0.95, 1.0, 1.05, 1.1, 1.15, 1.2, 1.25, 1.28, 1.3][Math.min(16, age)] ?? 1.3));
const CAPE_FROM = () => SC["s17-tools"].from + Math.round(0.3 * SC["s17-tools"].dur);

// ---------------- characters ----------------
type HP = {
  t: number;
  abs: number;
  x: number;
  y?: number;
  scale?: number;
  facing?: 1 | -1;
  pose?: Pose;
  walkPhase?: number;
  brow?: number;
  mouth?: number;
  mouthOpen?: number;
  headRot?: number;
  hands?: [Pt | null, Pt | null];
  feet?: [Pt | null, Pt | null];
  squash?: number;
  rot?: number;
  eyesClosed?: boolean;
  squat?: number;
  cape?: boolean;
  tint?: string;
};
// the fur he wears from age 10: a jagged hide poncho over his body (between body and arms)
const Cape: React.FC<{ x: number; y: number; s: number; facing: 1 | -1 }> = ({ x, y, s, facing }) => {
  const pts: Pt[] = [[-46, -168], [-58, -120], [-60, -70], [-44, -78], [-30, -64], [-14, -78], [2, -62], [18, -78], [34, -64], [50, -78], [60, -70], [58, -120], [46, -168], [0, -178]];
  const d = pts.map(([px, py], i) => `${i ? "L" : "M"} ${x + px * s * facing} ${y + py * s}`).join(" ") + " Z";
  return (
    <g>
      <path d={d} fill="#E2D6BE" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d={d} fill="url(#hatchLight)" opacity={0.6} />
    </g>
  );
};
const Hero: React.FC<HP> = (p) => {
  const age = ageAt(p.abs);
  const s = p.scale ?? heroS(age);
  const y = p.y ?? GROUND;
  const cape = p.cape ?? p.abs >= CAPE_FROM();
  const common = {
    x: p.x,
    y,
    t: p.t,
    pose: p.pose ?? "idle",
    walkPhase: p.walkPhase,
    scale: s,
    facing: p.facing ?? 1,
    brow: p.brow ?? 0,
    mouth: p.mouth ?? 0.2,
    mouthOpen: p.mouthOpen,
    headRot: p.headRot,
    hands: p.hands,
    feet: p.feet,
    squash: p.squash,
    rot: p.rot,
    eyesClosed: p.eyesClosed,
    squat: p.squat,
    tint: p.tint,
    item: age >= 1 ? ("scarf" as const) : null,
  };
  if (!cape || p.rot) return <Character {...common} />;
  return (
    <g>
      <Character {...common} parts="back" />
      <Cape x={p.x} y={y} s={s} facing={p.facing ?? 1} />
      <Character {...common} parts="front" />
    </g>
  );
};
// on all fours: body tipped forward over the hips, hands and feet on the ground
const Crawl: React.FC<{ t: number; abs: number; x: number; facing?: 1 | -1; phase?: number; move?: number; y?: number; scale?: number }> = ({ t, abs, x, facing = 1, phase = 0, move = 1, y = GROUND, scale }) => {
  const s = scale ?? heroS(ageAt(abs));
  const g = t * 0.35 * move + phase;
  const sw = 22 * s * move;
  const hipX = x;
  return (
    <Hero
      t={t}
      abs={abs}
      x={hipX}
      y={y - 6 * s}
      scale={s}
      facing={facing}
      rot={62 * facing}
      headRot={-58}
      brow={-0.2}
      mouth={0.2}
      hands={[
        [hipX + facing * (150 * s + Math.sin(g) * sw), y],
        [hipX + facing * (172 * s - Math.sin(g) * sw), y],
      ]}
      feet={[
        [hipX - facing * (60 * s - Math.sin(g) * sw), y],
        [hipX - facing * (40 * s + Math.sin(g) * sw), y],
      ]}
    />
  );
};
const Mom: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 1.3} facing={p.facing ?? -1} brow={p.brow ?? 0.3} mouth={p.mouth ?? 0} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} feet={p.feet} eyesClosed={p.eyesClosed} squat={p.squat} tint={p.tint ?? MOM} hair />
);
const Luna: React.FC<Omit<WolfProps, "fill" | "collar">> = (p) => <Wolf {...p} fill={LUNA} collar />;
const Baby: React.FC<{ x: number; y: number; s?: number; t: number; cry?: boolean }> = ({ x, y, s = 1, t, cry = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-30} rx={62} ry={32} fill={RED} stroke={INK} strokeWidth={4} />
    <path d="M -40 -50 q 20 18 50 10 M -30 -10 q 30 -16 60 -6" stroke={INK} strokeWidth={2.5} fill="none" opacity={0.6} />
    <circle cx={50} cy={-46} r={26} fill="#F4B26A" stroke={INK} strokeWidth={4} />
    <circle cx={58} cy={-50} r={3.5} fill={INK} />
    <circle cx={44} cy={-50} r={3.5} fill={INK} />
    <path d={cry ? `M 46 -36 q 6 ${-4 - Math.abs(Math.sin(t * 0.4)) * 4} 12 0` : "M 46 -38 q 6 5 12 0"} stroke={INK} strokeWidth={3} fill="none" />
  </g>
);

// ---------------- frame helpers ----------------
const Svg: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const st = useArtStyle();
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        {children}
      </svg>
    </AbsoluteFill>
  );
};
const PushIn: React.FC<{ k: number; ox: number; oy: number; children: React.ReactNode }> = ({ k, ox, oy, children }) => (
  <AbsoluteFill style={{ scale: k, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);
// the Shadow's lines: violet, beside him
const SText: React.FC<{ text: string; from: number; dur: number; x: number; y?: number; size?: number }> = ({ text, from, dur, x, y = 170, size = 70 }) => {
  const st = useArtStyle();
  const f = useT();
  const cx = Math.min(Math.max(x, 520), 1400);
  return (
    <div
      style={{
        position: "absolute",
        left: cx - 500,
        width: 1000,
        top: y,
        textAlign: "center",
        fontFamily: st.font,
        fontWeight: 600,
        fontSize: size,
        color: VIOLET,
        WebkitTextStroke: "10px #F3EEE3",
        paintOrder: "stroke fill",
        opacity: ip(f, [from, from + 10, from + dur - 10, from + dur], [0, 1, 1, 0]),
      }}
    >
      {text}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; opacity?: number; rot?: number }> = ({ x, y, text, size = 48, fill = INK, anchor = "middle", opacity = 1, rot = 0 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Caveat" fontWeight={600} fontSize={size} fill={fill} stroke={fill === PAPER ? INK : PAPER} strokeWidth={9} paintOrder="stroke" opacity={opacity} transform={`rotate(${rot} ${x} ${y})`}>
    {text}
  </text>
);
// a label that pops in with a squash at frame `from`
const Pop: React.FC<{ t: number; from: number; x: number; y: number; text: string; size?: number; fill?: string; rot?: number; until?: number }> = ({ t, from, x, y, text, size = 56, fill = INK, rot = 0, until = 1e9 }) => {
  if (t < from || t > until) return null;
  const k = ip(t - from, [0, 4, 9], [1.4, 0.9, 1]);
  const o = ip(t, [until - 8, until], [1, 0]);
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} opacity={o}>
      <Label x={x} y={y} text={text} size={size} fill={fill} rot={rot} />
    </g>
  );
};
const Wash: React.FC<{ color: string; k: number }> = ({ color, k }) => (k > 0 ? <rect width={W} height={H} fill={color} opacity={k} /> : null);
const At: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => (
  <Sequence from={Math.round(from)} layout="none">
    {children}
  </Sequence>
);
const Thermo: React.FC<{ x: number; y: number; text: string; k: number }> = ({ x, y, text, k }) => (
  <g opacity={k}>
    <rect x={x - 14} y={y - 130} width={28} height={130} rx={14} fill="#F7F3EA" stroke={INK} strokeWidth={4} />
    <circle cx={x} cy={y + 10} r={26} fill="#7FB8E8" stroke={INK} strokeWidth={4} />
    <rect x={x - 7} y={y - 30} width={14} height={36} fill="#7FB8E8" />
    <Label x={x + 50} y={y - 40} text={text} size={72} fill="#3C7FC0" anchor="start" />
  </g>
);
const Bones: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none">
    <path d="M -120 -10 Q 0 -30 120 -10" />
    {[-90, -60, -30, 0, 30, 60, 90].map((bx) => (
      <path key={bx} d={`M ${bx} -20 q ${bx > 0 ? 18 : -18} -50 0 -90`} />
    ))}
    <ellipse cx={-10} cy={0} rx={150} ry={14} fill="#C9727F" opacity={0.25} stroke="none" />
  </g>
);
const Spear: React.FC<{ a: Pt; b: Pt }> = ({ a, b }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const tip: Pt = [b[0] + ux * 40, b[1] + uy * 40];
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#EAD9B8" strokeWidth={6} strokeLinecap="round" />
      <path d={`M ${b[0] - uy * 12} ${b[1] + ux * 12} L ${tip[0]} ${tip[1]} L ${b[0] + uy * 12} ${b[1] - ux * 12} Z`} fill="#F7F3EA" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};
const Binoculars: React.FC<{ children: React.ReactNode; k?: number }> = ({ children, k = 1 }) => (
  <g>
    <defs>
      <clipPath id="bino">
        <circle cx={760} cy={540} r={340} />
        <circle cx={1160} cy={540} r={340} />
      </clipPath>
    </defs>
    <g clipPath="url(#bino)">{children}</g>
    <mask id="binoMask">
      <rect width={W} height={H} fill="#FFFFFF" />
      <circle cx={760} cy={540} r={340} fill="#000000" />
      <circle cx={1160} cy={540} r={340} fill="#000000" />
    </mask>
    <rect width={W} height={H} fill="#141414" mask="url(#binoMask)" opacity={k} />
    <circle cx={760} cy={540} r={340} fill="none" stroke={INK} strokeWidth={8} />
    <circle cx={1160} cy={540} r={340} fill="none" stroke={INK} strokeWidth={8} />
  </g>
);
type SP = { t: number; d: number; abs: number };
// a pack of white wolves running / walking together
const PACK_X = [0, 330, 660, 990, 1320];
const Pack: React.FC<{ t: number; x0: number; floor?: number; run?: number; walk?: number; s?: number; facing?: 1 | -1; n?: number; luna?: number; lie?: boolean; howl?: number; spread?: number }> = ({ t, x0, floor = GROUND, run = 0, walk = 0, s = 1, facing = 1, n = 5, luna = -1, lie = false, howl = 0, spread = 1 }) => (
  <g>
    {PACK_X.slice(0, n).map((dx, i) => {
      const p = { x: x0 - dx * spread * s * facing, floor: floor + (i % 2) * 14, t, s: s * (0.92 + 0.08 * hash(i)), facing, run, walk, phase: i * 1.7, lie, howl: howl > 0 ? Math.min(1, howl * (1 + 0.2 * i)) : 0 };
      return i === luna ? <Luna key={i} {...p} /> : <Wolf key={i} {...p} />;
    })}
  </g>
);

// ============ 1. HOOK ============
const S01: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 162;
  if (t < c2) {
    const scroll = t * 26;
    return (
      <Svg t={t}>
        <Tundra t={t} night={0.75} aurora={1} scroll={scroll} snow={0.6} />
        <Pack t={t} x0={900} run={1} n={3} luna={1} s={0.8} />
        <Hero t={t} abs={abs} x={1180} pose="run" walkPhase={t * 0.55} brow={-0.4} mouth={-0.1} hands={[[1100, 700], [1290, 640]]} />
        <Spear a={[1080, 720]} b={[1360, 600]} />
        <Pack t={t} x0={1780} run={1} n={2} s={0.8} spread={1.2} />
        <Pop t={t} from={0.18 * d} x={1180} y={300} text="0 humans met" size={68} until={c2} />
        <Pop t={t} from={0.32 * d} x={1180} y={380} text="0 words" size={68} fill={RED} until={c2} />
      </Svg>
    );
  }
  const k = ip(t, [c2, d], [1, 1.12]);
  return (
    <PushIn k={k} ox={960} oy={600}>
      <Svg t={t}>
        <Tundra t={t} night={0.75} aurora={1} snow={0.5} />
        <Wolf x={430} floor={GROUND + 10} t={t} facing={1} earsFlat mouthOpen={0.4} />
        <Wolf x={1500} floor={GROUND + 10} t={t} facing={-1} mouthOpen={0.3} />
        <Luna x={720} floor={GROUND + 30} t={t} facing={1} />
        <Hero t={t} abs={abs} x={1080} brow={-0.2} mouth={0} />
        <Pop t={t} from={c2 + 0.3 * (d - c2)} x={960} y={330} text="WHY?" size={110} fill={RED} />
      </Svg>
    </PushIn>
  );
};

// ============ 2. THE CRASH ============
const S02: React.FC<SP> = ({ t, d }) => {
  const impact = 33;
  const c2 = 255;
  if (t < impact) {
    const k = t / impact;
    return (
      <Svg t={t}>
        <Tundra t={t} snow={1} blizzard={0.8} />
        <g transform={`translate(${lerp(200, 900, k)} ${lerp(150, 760, k)}) rotate(${20 + 10 * k})`}>
          <path d="M -150 -20 L 120 -30 Q 160 -20 160 0 Q 150 20 120 20 L -150 10 Z" fill="#ECE5D6" stroke={INK} strokeWidth={5} />
          <path d="M -20 -10 L 40 -150 L 80 -150 L 40 -10 Z M -20 10 L 40 140 L 80 140 L 40 10 Z" fill="#ECE5D6" stroke={INK} strokeWidth={5} />
          <path d="M -150 -15 L -180 -80 L -140 -80 L -120 -15 Z" fill="#ECE5D6" stroke={INK} strokeWidth={5} />
        </g>
      </Svg>
    );
  }
  if (t < c2) {
    const s2 = t - impact;
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <Tundra t={t} snow={1} blizzard={0.55} />
          <CrashedPlane x={760} floor={GROUND} t={t} s={0.9} fire={1} />
          <Glow id="torch1" cx={1350} cy={700} r={220} color="#F2C14E" intensity={0.7} />
          <Mom t={t} abs={0} x={1380} facing={-1} brow={0.9} mouth={-0.6} mouthOpen={ip(s2, [60, 80], [0, 1])} hands={[[1300, 620], [1290, 520]]} />
          <Character x={1640} y={GROUND} t={t} scale={1.3} facing={-1} tint={CREW} brow={0.6} mouth={-0.4} hands={[[1560, 640], null]} />
          <Label x={1380} y={240} text="survivors: all but one" size={60} opacity={ip(s2, [90, 100], [0, 1])} />
        </Svg>
        <At from={impact}>
          <Flash />
        </At>
      </AbsoluteFill>
    );
  }
  // where the baby was: an empty dent in the snow, paw prints leading away
  const k = ip(t, [c2, d], [1, 1.15]);
  return (
    <PushIn k={k} ox={900} oy={760}>
      <Svg t={t}>
        <Tundra t={t} snow={1} blizzard={0.4} />
        <ellipse cx={760} cy={GROUND + 60} rx={110} ry={26} fill="#E3E0D8" stroke={INK} strokeWidth={3} />
        <path d="M 800 900 q 30 -6 46 6" stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`translate(${900 + i * 120} ${GROUND + 70 - i * 18 + (i % 2) * 30})`} opacity={ip(t, [c2 + i * 8, c2 + i * 8 + 6], [0, 0.85])}>
            <ellipse cx={0} cy={0} rx={12} ry={9} fill={INK} />
            {[-12, -4, 4, 12].map((tx) => (
              <circle key={tx} cx={tx} cy={-14} r={4} fill={INK} />
            ))}
          </g>
        ))}
        <Label x={760} y={GROUND + 150} text="vanished" size={70} fill={RED} opacity={ip(t, [c2 + 20, c2 + 30], [0, 1])} />
      </Svg>
    </PushIn>
  );
};

// ============ 3. FOUND ============
const S03: React.FC<SP> = ({ t, d }) => {
  const wx = ip(t, [0.05 * d, 0.5 * d], [2000, 1020], ease);
  return (
    <Svg t={t}>
      <Tundra t={t} snow={0.4} />
      <Baby x={760} y={GROUND + 20} t={t} cry s={1.2} />
      <Pack t={t} x0={wx} walk={t < 0.5 * d ? 1 : 0} facing={-1} n={4} luna={-1} s={0.9} spread={0.9} />
      <Thermo x={300} y={380} text="-40°" k={ip(t, [0.6 * d, 0.64 * d], [0, 1])} />
      <Wash color={FROST} k={0.12} />
    </Svg>
  );
};

// ============ 4. LUNA ============
const S04: React.FC<SP> = ({ t, d }) => {
  const c2 = 214;
  const lx = ip(t, [0, 0.25 * d], [1350, 1000], ease);
  const pick = t > c2 + 60;
  const leave = ip(t, [c2 + 80, d], [0, 1]);
  const lunaX = pick ? lerp(1000, 2200, leave) : lx;
  const push = t > 0.3 * d && t < c2 ? ip(t, [0.3 * d, 0.38 * d], [1, 1.6], ease) : 1;
  return (
    <PushIn k={push} ox={905} oy={700}>
      <Svg t={t}>
        <Tundra t={t} snow={0.4} />
        <Pack t={t} x0={1500} n={3} facing={-1} s={0.85} />
        {!pick ? <Baby x={760} y={GROUND + 20} t={t} s={1.2} /> : null}
        <Luna
          x={lunaX}
          floor={GROUND + 30}
          t={t}
          facing={pick ? 1 : -1}
          walk={t < 0.25 * d || pick ? 1 : 0}
          headDown={t > c2 && !pick ? ip(t, [c2, c2 + 20], [0, 1]) : 0}
          carry={pick ? <g transform="scale(0.55) translate(-40 30)"><Baby x={0} y={0} t={t} /></g> : undefined}
        />
        {t > 0.34 * d && t < c2 ? (
          <g>
            <circle cx={905} cy={712} r={64} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
            <Label x={905} y={620} text="?" size={90} fill={RED} />
          </g>
        ) : null}
      </Svg>
    </PushIn>
  );
};

// ============ 5. DEN ============
const S05: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <rect width={W} height={H} fill="#3A3A40" />
    <rect width={W} height={H} fill="url(#hatch)" opacity={0.5} />
    <path d={`M 0 ${GROUND} Q 960 ${GROUND - 40} ${W} ${GROUND} L ${W} ${H} L 0 ${H} Z`} fill="#6A6660" stroke={INK} strokeWidth={4} />
    <path d="M 120 0 Q 960 260 1800 0" fill="none" stroke="#5A5650" strokeWidth={60} />
    <Glow id="den-warm" cx={960} cy={760} r={560} color="#F2C14E" intensity={0.45} />
    <Wolf x={620} floor={GROUND + 20} t={t} lie />
    <Wolf x={1320} floor={GROUND + 20} t={t} lie facing={-1} />
    <Luna x={900} floor={GROUND + 40} t={t} lie />
    <Baby x={1010} y={GROUND - 10} t={t} s={0.9} />
    <Wolf x={1060} floor={GROUND + 70} t={t} lie s={0.9} facing={-1} />
    <Label x={1150} y={560} text="a strange, bald pup" size={64} fill={PAPER} opacity={ip(t, [0.78 * d, 0.84 * d], [0, 1])} />
  </Svg>
);

// ============ 6. PUPS ============
const S06: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 174;
  const topple = ip(t, [0.84 * d, 0.9 * d], [0, 1], ease);
  return (
    <Svg t={t}>
      <Tundra t={t} />
      <line x1={300} y1={250} x2={1620} y2={250} stroke={INK} strokeWidth={5} />
      {[
        [400, "2 WEEKS", "eyes open", 0.1],
        [900, "8 WEEKS", "exploring", 0.3],
        [1450, "12 MONTHS", "hunting hares", 0.5],
      ].map(([x, a, b, f]) => (
        <g key={a as string} opacity={ip(t, [(f as number) * d, (f as number) * d + 6], [0, 1])}>
          <circle cx={x as number} cy={250} r={12} fill={INK} />
          <Label x={x as number} y={215} text={a as string} size={48} />
          <Label x={x as number} y={310} text={b as string} size={40} fill={RED} />
        </g>
      ))}
      {t > c2 - 20 ? (
        <g>
          <Hare x={ip(t, [c2, d], [900, 2100])} floor={GROUND} t={t} hop={1} s={1.4} />
          <Wolf x={ip(t, [c2, d], [400, 1700])} floor={GROUND} t={t} s={0.5} run={1} />
          <Wolf x={ip(t, [c2, d], [250, 1550])} floor={GROUND + 20} t={t} s={0.45} run={1} phase={2} />
        </g>
      ) : (
        <g>
          <Wolf x={1250} floor={GROUND} t={t} s={0.5} walk={0.6} />
          <Wolf x={1450} floor={GROUND + 20} t={t} s={0.45} facing={-1} />
        </g>
      )}
      <g transform={`rotate(${-70 * topple} 560 ${GROUND})`}>
        <Hero t={t} abs={abs} x={560} y={GROUND - 10} pose="sit" feet={[[620, GROUND], [640, GROUND]]} brow={ip(t, [c2, c2 + 30], [0, 0.7])} mouth={t > 0.84 * d ? -0.6 : 0.3} mouthOpen={t > 0.84 * d ? 0.6 : 0} />
      </g>
    </Svg>
  );
};

// ============ 7. FOOD ============
const S07: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 286;
  const meat = t > 0.27 * d;
  if (t < c2) {
    return (
      <Svg t={t}>
        <Tundra t={t} />
        <RockDen x={300} floor={GROUND} t={t} s={0.7} />
        <Wolf x={ip(t, [0, 0.18 * d], [1700, 1150], ease)} floor={GROUND} t={t} facing={-1} walk={t < 0.18 * d ? 1 : 0} headDown={ip(t, [0.2 * d, 0.27 * d], [0, 1])} mouthOpen={ip(t, [0.24 * d, 0.28 * d], [0, 1])} />
        {meat ? <ellipse cx={980} cy={GROUND - 14} rx={46 * ip(t, [0.27 * d, 0.3 * d], [0.3, 1])} ry={18} fill="#C9727F" stroke={INK} strokeWidth={4} /> : null}
        <Wolf x={760} floor={GROUND + 10} t={t} s={0.5} headDown={meat ? 1 : 0} />
        <Hero t={t} abs={abs} x={880} y={GROUND - 4} pose="sit" feet={[[940, GROUND], [960, GROUND]]} brow={meat ? 0.2 : 0} mouth={meat ? 0.6 : 0.2} hands={meat && t > 0.45 * d ? [[960, GROUND - 20], [975, GROUND - 22]] : undefined} />
        <Pop t={t} from={0.35 * d} x={980} y={560} text="Disgusting?" size={70} />
        <Pop t={t} from={0.45 * d} x={1000} y={640} text="YES." size={80} fill={RED} rot={-4} />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <Tundra t={t} />
      <rect x={420} y={230} width={1080} height={560} rx={20} fill="#F7F3EA" stroke={INK} strokeWidth={6} />
      <path d="M 620 560 Q 560 420 700 380 Q 860 340 940 420 Q 980 520 860 590 Q 720 640 620 560 Z" fill="#B5475D" stroke={INK} strokeWidth={5} />
      <path d="M 620 560 Q 560 420 700 380 Q 860 340 940 420 Q 980 520 860 590 Q 720 640 620 560 Z" fill="url(#hatchLight)" opacity={0.6} />
      <Label x={780} y={700} text="raw organ" size={52} />
      <Pop t={t} from={c2 + 20} x={1220} y={420} text="VITAMIN C" size={84} fill="#E89B2A" />
      <Pop t={t} from={c2 + 70} x={1220} y={520} text="(your body" size={46} />
      <Pop t={t} from={c2 + 75} x={1220} y={570} text="can't make it)" size={46} />
    </Svg>
  );
};

// ============ 8. ALL FOURS ============
const S08: React.FC<SP> = ({ t, d, abs }) => {
  const scroll = t * 8;
  const zoom = t > 0.6 * d;
  return (
    <Svg t={t}>
      <Tundra t={t} scroll={scroll} />
      <Wolf x={1180} floor={GROUND + 10} t={t} walk={1} />
      <Crawl t={t} abs={abs} x={760} />
      <Pop t={t} from={0.2 * d} x={760} y={430} text="on all fours" size={66} until={0.6 * d} />
      {zoom ? (
        <g>
          <circle cx={560} cy={420} r={200} fill={PAPER} stroke={INK} strokeWidth={6} />
          <circle cx={560} cy={440} r={110} fill="#F4B26A" stroke={INK} strokeWidth={6} />
          {[-40, 0, 40].map((px) => (
            <ellipse key={px} cx={560 + px} cy={460 + Math.abs(px) * 0.3} rx={26} ry={18} fill="#C98A4A" stroke={INK} strokeWidth={3} />
          ))}
          <line x1={700} y1={560} x2={790} y2={760} stroke={INK} strokeWidth={4} />
          <Pop t={t} from={0.7 * d} x={560} y={200} text="thick pads" size={56} />
          <Pop t={t} from={0.85 * d} x={1250} y={360} text="knees like leather" size={56} />
        </g>
      ) : null}
    </Svg>
  );
};

// ============ 9. SPEAK WOLF ============
const S09: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 192;
  if (t < c2) {
    return (
      <Svg t={t}>
        <Tundra t={t} />
        <Wolf x={560} floor={GROUND} t={t} earsFlat mouthOpen={0.5} headDown={0.2} />
        <Wolf x={1340} floor={GROUND} t={t} tailUp={1} facing={-1} />
        <Pop t={t} from={0.12 * d} x={560} y={460} text="ears flat = BACK OFF" size={56} fill={RED} />
        <Pop t={t} from={0.3 * d} x={1340} y={460} text="tail high = THE BOSS" size={56} fill={VIOLET} />
        <Hero t={t} abs={abs} x={960} brow={0.3} mouth={0} />
      </Svg>
    );
  }
  const s2 = t - c2;
  const ring = (s2 * 9) % 900;
  return (
    <Svg t={t}>
      <Tundra t={t} />
      <Wolf x={1700} floor={GROUND - 120} t={t} s={0.35} howl={1} facing={-1} />
      {[0, 300, 600].map((o) => {
        const r = (ring + o) % 900;
        return <ellipse key={o} cx={1700} cy={GROUND - 170} rx={r * 1.6} ry={r * 0.5} fill="none" stroke={INK} strokeWidth={4} opacity={(1 - r / 900) * 0.7} strokeDasharray="20 14" />;
      })}
      <Label x={1100} y={360} text="← up to 10 miles →" size={64} opacity={ip(s2, [20, 30], [0, 1])} />
      <Wolf x={500} floor={GROUND} t={t} facing={1} />
      <Wolf x={240} floor={GROUND + 16} t={t} facing={1} s={0.9} />
      <Hero t={t} abs={abs} x={780} facing={-1} brow={0.2} mouth={0} headRot={-6} />
      <Pop t={t} from={c2 + 0.5 * (d - c2)} x={640} y={480} text="watch them listen" size={52} />
    </Svg>
  );
};

// ============ 10. POLAR NIGHT ============
const S10: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 253;
  const months = ["OCT", "NOV", "DEC", "JAN", "FEB"];
  const mi = Math.min(4, Math.floor(ip(t, [0.1 * d, 0.55 * d], [0, 4.99])));
  if (t < c2) {
    const sunY = ip(t, [0, 0.25 * d], [560, 920], ease);
    const night = ip(t, [0.1 * d, 0.3 * d], [0, 1]);
    return (
      <Svg t={t}>
        <Tundra t={t} night={night} aurora={ip(t, [0.35 * d, 0.5 * d], [0, 1])} />
        {sunY < 900 ? (
          <g>
            <Glow id="sun" cx={960} cy={sunY} r={360} color="#F2B33D" intensity={1 - night} />
            <circle cx={960} cy={sunY} r={70} fill="#F2C14E" stroke={INK} strokeWidth={4} />
          </g>
        ) : null}
        <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#FBFAF6" opacity={0} />
        <g transform="translate(1500 220)">
          <rect x={-120} y={-80} width={240} height={180} rx={10} fill="#F7F3EA" stroke={INK} strokeWidth={5} />
          <rect x={-120} y={-80} width={240} height={46} fill={RED} stroke={INK} strokeWidth={5} />
          <Label x={0} y={60} text={months[mi]} size={88} />
        </g>
        <Pop t={t} from={0.6 * d} x={700} y={330} text="4 MONTHS OF NIGHT" size={80} fill={PAPER} />
        <Crawl t={t} abs={abs} x={760} move={0.4} />
      </Svg>
    );
  }
  // close-up: hand going white with frost
  const frost = ip(t, [c2, d], [0, 1]);
  return (
    <Svg t={t}>
      <rect width={W} height={H} fill="#141A2E" />
      <Tundra t={t} night={1} aurora={0.6} />
      <circle cx={960} cy={540} r={220} fill={frost > 0.5 ? "#E9F1F7" : "#F4B26A"} stroke={INK} strokeWidth={8} />
      <circle cx={960} cy={540} r={220} fill="#FFFFFF" opacity={frost * 0.7} />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r = 230 + (i % 2) * 20;
        return <path key={i} d={`M ${960 + Math.cos(a) * r} ${540 + Math.sin(a) * r} l 18 0 m -9 -9 l 0 18 m -6 -6 l 12 -12 m -12 0 l 12 12`} stroke="#7FB8E8" strokeWidth={4} opacity={frost} />;
      })}
      <Pop t={t} from={c2 + 30} x={960} y={250} text="white → numb" size={70} fill={PAPER} />
      <Pop t={t} from={c2 + 90} x={960} y={900} text="FROSTBITE" size={90} fill="#7FB8E8" />
    </Svg>
  );
};

// ============ 11. THE SHADOW ============
const S11: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 102;
  const den = (
    <g>
      <rect width={W} height={H} fill="#2E2E34" />
      <rect width={W} height={H} fill="url(#hatch)" opacity={0.4} />
      <path d={`M 0 ${GROUND} Q 960 ${GROUND - 40} ${W} ${GROUND} L ${W} ${H} L 0 ${H} Z`} fill="#5A5650" stroke={INK} strokeWidth={4} />
    </g>
  );
  if (t < c2) {
    return (
      <AbsoluteFill>
        <Svg t={t}>
          {den}
          <Wolf x={400} floor={GROUND + 30} t={t} lie />
          <Hero t={t} abs={abs} x={860} y={GROUND - 6} pose="sit" feet={[[920, GROUND], [940, GROUND]]} brow={0.6} mouth={-0.3} />
          <Character shadow x={1220} y={GROUND} t={t} scale={1.35} facing={-1} opacity={ip(t, [0.02 * d, 0.12 * d], [0, 1])} />
        </Svg>
        <SText text="You're not one of them." from={10} dur={c2 - 10} x={1220} y={180} />
      </AbsoluteFill>
    );
  }
  const items = [
    ["claws", 0.5],
    ["fur", 0.62],
    ["fangs", 0.74],
  ] as const;
  return (
    <Svg t={t}>
      {den}
      <circle cx={600} cy={500} r={180} fill="#F4B26A" stroke={INK} strokeWidth={8} />
      <Label x={600} y={760} text="his hand" size={56} fill={PAPER} />
      <g transform="translate(1320 520)">
        <ellipse cx={0} cy={20} rx={150} ry={120} fill={LUNA} stroke={INK} strokeWidth={8} />
        {[-90, -30, 30, 90].map((px) => (
          <g key={px}>
            <ellipse cx={px} cy={-90} rx={36} ry={44} fill={LUNA} stroke={INK} strokeWidth={6} />
            <path d={`M ${px - 8} -130 l 8 -40 l 8 40`} fill="#F7F3EA" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <Label x={0} y={240} text="wolf paw" size={56} fill={PAPER} />
      </g>
      {items.map(([w, f], i) => (
        <Pop key={w} t={t} from={f * d} x={960} y={300 + i * 110} text={`✗ no ${w}`} size={70} fill={RED} />
      ))}
    </Svg>
  );
};

// ============ 12. THE HUNT ============
const S12: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 308;
  if (t < c2) {
    const scroll = t * 40;
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <Tundra t={t} scroll={scroll} snow={0.3} />
          <MuskOx x={1650} floor={GROUND} t={t} run={1} s={0.9} />
          <MuskOx x={1350} floor={GROUND + 20} t={t + 7} run={1} s={0.8} />
          <Pack t={t} x0={1150} run={1} n={3} s={0.85} luna={2} spread={0.95} />
          <Hero t={t} abs={abs} x={ip(t, [0, c2], [320, 180])} y={GROUND + 30} pose="run" walkPhase={t * 0.35} brow={0.6} mouth={-0.5} mouthOpen={0.4} />
          <rect x={0} y={GROUND + 10} width={520} height={60} fill="#FBFAF6" />
          <Pop t={t} from={0.25 * d} x={1150} y={420} text="40 MPH" size={86} fill={RED} />
          <Pop t={t} from={0.4 * d} x={300} y={440} text="10 MPH" size={70} />
        </Svg>
        <At from={0.25 * d}>
          <SpeedLines cx={1150} cy={700} />
        </At>
      </AbsoluteFill>
    );
  }
  return (
    <Svg t={t}>
      <Tundra t={t} />
      <Bones x={960} y={GROUND} />
      <Wolf x={1450} floor={GROUND + 20} t={t} lie />
      <Wolf x={500} floor={GROUND + 30} t={t} lie facing={-1} />
      <Hero t={t} abs={abs} x={ip(t, [c2, c2 + 40], [200, 700], ease)} pose={t < c2 + 40 ? "walk" : "idle"} walkPhase={t * 0.3} brow={0.8} mouth={-0.6} />
      <Pop t={t} from={c2 + 50} x={960} y={500} text="all gone" size={74} fill={RED} />
    </Svg>
  );
};

// ============ 13. PECKING ORDER ============
const S13: React.FC<SP> = ({ t, d, abs }) => {
  const phase2 = t > 0.45 * d;
  if (!phase2) {
    const rungs = ["THE BOSSES", "HUNTERS", "YOUNG WOLVES", "PUPS", "HIM"];
    return (
      <Svg t={t}>
        <Tundra t={t} />
        <line x1={700} y1={180} x2={700} y2={820} stroke={INK} strokeWidth={8} />
        <line x1={1220} y1={180} x2={1220} y2={820} stroke={INK} strokeWidth={8} />
        {rungs.map((r, i) => (
          <g key={r} opacity={ip(t, [(0.05 + i * 0.07) * d, (0.05 + i * 0.07) * d + 5], [0, 1])}>
            <line x1={700} y1={220 + i * 140} x2={1220} y2={220 + i * 140} stroke={INK} strokeWidth={6} />
            <Label x={960} y={200 + i * 140} text={r} size={i === 4 ? 66 : 50} fill={i === 4 ? RED : INK} />
          </g>
        ))}
        {t > 0.33 * d ? <Hero t={t} abs={abs} x={1400} y={GROUND} scale={0.7} brow={0.7} mouth={-0.4} /> : null}
      </Svg>
    );
  }
  const scrap = t > 0.78 * d;
  return (
    <Svg t={t}>
      <Tundra t={t} />
      <ellipse cx={1150} cy={GROUND - 10} rx={120} ry={30} fill="#C9727F" stroke={INK} strokeWidth={4} />
      <Wolf x={980} floor={GROUND} t={t} headDown={1} />
      <Wolf x={1380} floor={GROUND + 10} t={t} headDown={1} facing={-1} />
      <Bones x={420} y={GROUND} s={0.4} />
      <Hero t={t} abs={abs} x={560} pose="squat" squat={0.5} brow={0.6} mouth={-0.4} hands={[[480, GROUND - 30], [500, GROUND - 40]]} />
      <Luna x={ip(t, [0.62 * d, 0.78 * d], [1600, 820], ease)} floor={GROUND + 30} t={t} facing={-1} walk={t < 0.78 * d ? 1 : 0} headDown={scrap ? 1 : 0} carry={!scrap ? <ellipse cx={0} cy={0} rx={22} ry={12} fill="#C9727F" stroke={INK} strokeWidth={3} /> : undefined} />
      {scrap ? <ellipse cx={700} cy={GROUND - 8} rx={26} ry={12} fill="#C9727F" stroke={INK} strokeWidth={3} /> : null}
      <Pop t={t} from={0.84 * d} x={820} y={520} text="♥" size={90} fill={RED} />
    </Svg>
  );
};

// ============ 14. LEFT BEHIND ============
const S14: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 226;
  if (t < c2) {
    const gap = ip(t, [0, c2], [0, 900]);
    const miles = Math.round(ip(t, [0.1 * d, 0.6 * d], [0, 30]));
    return (
      <Svg t={t}>
        <Tundra t={t} scroll={t * 22} snow={0.4} />
        <Pack t={t} x0={1350 + gap * 0.5} run={0.7} n={4} luna={1} s={0.8} spread={0.9} />
        <Hero t={t} abs={abs} x={760 - gap * 0.45} pose="walk" walkPhase={t * 0.3} brow={0.8} mouth={-0.5} mouthOpen={0.3} />
        <Label x={1500} y={300} text={`${miles} MILES`} size={86} fill={RED} />
        <Label x={1500} y={370} text="in one day" size={48} />
      </Svg>
    );
  }
  const wake = ip(t, [c2, c2 + 25], [0, 1]);
  return (
    <Svg t={t}>
      <Tundra t={t} night={0.85} />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} transform={`translate(${1000 + i * 110} ${GROUND + 50 - (i % 2) * 24})`}>
          <ellipse cx={0} cy={0} rx={10} ry={7} fill="#9AA0B0" />
          {[-9, -3, 3, 9].map((tx) => (
            <circle key={tx} cx={tx} cy={-11} r={3} fill="#9AA0B0" />
          ))}
        </g>
      ))}
      {wake < 1 ? (
        <Hero t={t} abs={abs} x={700} y={GROUND + 30} pose="lie" rot={-90} eyesClosed={wake < 0.5} brow={0.4} />
      ) : (
        <Hero t={t} abs={abs} x={760} y={GROUND - 6} pose="sit" feet={[[820, GROUND], [840, GROUND]]} brow={0.9} mouth={-0.6} mouthOpen={0.5} headRot={-8} />
      )}
      <Pop t={t} from={c2 + 40} x={1300} y={420} text="gone." size={100} fill={PAPER} />
    </Svg>
  );
};

// ============ 15. ALONE ============
const S15: React.FC<SP> = ({ t, d, abs }) => (
  <AbsoluteFill>
    <Svg t={t}>
      <Tundra t={t} night={0.7} snow={1} blizzard={0.7} />
      <Character shadow x={1300} y={GROUND} t={t} scale={ip(t, [0, 0.6 * d], [1.6, 2.3], ease)} facing={-1} opacity={ip(t, [0.1 * d, 0.2 * d], [0, 1])} />
      <Hero t={t} abs={abs} x={760} y={GROUND + 30} pose="lie" rot={-90} eyesClosed brow={0.8} mouth={-0.4} />
      <ellipse cx={720} cy={GROUND - 20} rx={90} ry={40} fill={RED} stroke={INK} strokeWidth={4} opacity={0.85} />
      <Thermo x={300} y={400} text="-50°" k={1} />
    </Svg>
    <SText text="They left you." from={0.35 * d} dur={0.55 * d} x={1300} y={150} />
  </AbsoluteFill>
);

// ============ 16. THE ROCK ============
const S16: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 234;
  const hits = [0.22, 0.34, 0.46].map((f) => f * d);
  const lastHit = hits.filter((h) => t >= h).pop() ?? -100;
  const up = Math.max(...hits.map((h) => ip(t, [h - 18, h - 8, h], [0, 1, 0])));
  const rockY = 560 - 160 * up;
  const edge = t > 0.48 * d;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Tundra t={t} night={0.5} />
        <ellipse cx={960} cy={GROUND - 30} rx={150} ry={60} fill="#B5B0A6" stroke={INK} strokeWidth={6} />
        <Hero t={t} abs={abs} x={1240} pose="squat" squat={0.7} facing={-1} brow={-0.6} mouth={-0.2} hands={[[1000, rockY + 30], [960, rockY + 20]]} />
        <path d={`M 900 ${rockY} l 80 -30 l 50 50 l -40 50 l -80 -10 Z`} fill="#9A958C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {t - lastHit < 8 && lastHit > 0
          ? [0, 1, 2, 3, 4].map((i) => {
              const a = -Math.PI / 2 + (i - 2) * 0.5;
              const r = 40 + (t - lastHit) * 18;
              return <line key={i} x1={960 + Math.cos(a) * 30} y1={GROUND - 80 + Math.sin(a) * 30} x2={960 + Math.cos(a) * r} y2={GROUND - 80 + Math.sin(a) * r} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
            })
          : null}
        {edge ? (
          <g>
            <path d="M 760 420 L 900 380 L 860 470 Z" fill="#E6E2D8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M 790 420 L 885 390" stroke="#FFFFFF" strokeWidth={4} />
            <Pop t={t} from={0.5 * d} x={830} y={340} text="AN EDGE" size={80} fill={RED} />
          </g>
        ) : null}
        {t > c2 ? <Label x={960} y={220} text="We make our fangs." size={78} fill={PAPER} opacity={ip(t, [c2, c2 + 10], [0, 1])} /> : null}
      </Svg>
      {hits.map((h) => (
        <At key={h} from={h}>
          <Flash />
        </At>
      ))}
    </AbsoluteFill>
  );
};

// ============ 17. FUR + CLAWS ============
const S17: React.FC<SP> = ({ t, d, abs }) => {
  const half = 0.42 * d;
  if (t < half) {
    return (
      <Svg t={t}>
        <Tundra t={t} />
        <Bones x={600} y={GROUND} s={0.7} />
        <path d="M 520 760 Q 600 700 700 740 L 690 800 Q 600 780 530 810 Z" fill="#E2D6BE" stroke={INK} strokeWidth={4} opacity={ip(t, [0, 0.25 * d], [1, 0])} />
        <Hero t={t} abs={abs} x={1000} cape={t > 0.3 * d} brow={-0.3} mouth={0.4} hands={t < 0.3 * d ? [[700, 760], [720, 770]] : undefined} pose={t < 0.3 * d ? "squat" : "idle"} squat={0.4} facing={t < 0.3 * d ? -1 : 1} />
        <Pop t={t} from={0.3 * d} x={1000} y={360} text="FUR ✓" size={90} fill="#2FA04A" />
      </Svg>
    );
  }
  const sharp = ip(t, [half, 0.75 * d], [0, 1]);
  const done = t > 0.78 * d;
  return (
    <Svg t={t}>
      <Tundra t={t} />
      {done ? (
        <g>
          <Hero t={t} abs={abs} x={900} brow={-0.5} mouth={0.6} hands={[[1010, 720], [1050, 560]]} />
          <Spear a={[990, 830]} b={[1080, 360]} />
          <Pop t={t} from={0.8 * d} x={960} y={320} text="CLAWS ✓" size={90} fill="#2FA04A" />
          <Pop t={t} from={0.86 * d} x={1400} y={440} text="6 FEET" size={60} fill={RED} />
        </g>
      ) : (
        <g>
          <Hero t={t} abs={abs} x={900} y={GROUND - 4} pose="sit" feet={[[960, GROUND], [980, GROUND]]} brow={-0.6} mouth={-0.2} hands={[[1000, 700 + Math.sin(t * 0.9) * 12], [1080, 690]]} />
          <line x1={1000} y1={720} x2={1300} y2={640} stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <line x1={1000} y1={720} x2={1300 + 40 * sharp} y2={640 - 12 * sharp} stroke="#EAD9B8" strokeWidth={8} strokeLinecap="round" />
          <ellipse cx={1150} cy={GROUND - 20} rx={110} ry={34} fill="#B5B0A6" stroke={INK} strokeWidth={5} />
        </g>
      )}
    </Svg>
  );
};

// ============ 18. ENDURANCE ============
const S18: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 186;
  if (t < c2) {
    const k = ip(t, [0.04 * d, 0.45 * d], [0, 1]);
    const X0 = 400;
    const X1 = 1560;
    const wolfY = (x: number) => (x < 0.25 ? 300 : 300 + (x - 0.25) * 900);
    const pts = (fn: (x: number) => number) =>
      Array.from({ length: 41 }, (_, i) => i / 40)
        .filter((x) => x <= k)
        .map((x, i) => `${i ? "L" : "M"} ${X0 + x * (X1 - X0)} ${Math.min(820, fn(x))}`)
        .join(" ");
    return (
      <Svg t={t}>
        <Tundra t={t} />
        <rect x={340} y={200} width={1280} height={680} fill="#F7F3EA" stroke={INK} strokeWidth={6} />
        <line x1={X0} y1={820} x2={X1} y2={820} stroke={INK} strokeWidth={5} />
        <line x1={X0} y1={820} x2={X0} y2={240} stroke={INK} strokeWidth={5} />
        <Label x={X1} y={866} text="HOURS →" anchor="end" size={40} />
        <path d={pts(wolfY)} stroke={INK} strokeWidth={8} fill="none" />
        <path d={pts(() => 460)} stroke={RED} strokeWidth={8} fill="none" />
        <Pop t={t} from={0.15 * d} x={720} y={280} text="wolf: sprinter" size={52} />
        <Pop t={t} from={0.35 * d} x={1300} y={430} text="human: endurance" size={52} fill={RED} />
      </Svg>
    );
  }
  const s2 = t - c2;
  const tired = ip(t, [c2 + 40, d - 40], [0, 1]);
  const down = t > d - 40;
  return (
    <Svg t={t}>
      <Tundra t={t} scroll={down ? 0 : t * (20 - 12 * tired)} />
      {down ? (
        <g>
          <Caribou x={1300} floor={GROUND + 120} t={t} tired={1} />
          <rect x={1100} y={GROUND + 2} width={520} height={H - GROUND} fill="#FBFAF6" />
          <path d={`M 1120 ${GROUND + 2} q 180 -24 360 0`} stroke={INK} strokeWidth={3} fill="none" />
        </g>
      ) : (
        <Caribou x={1300} floor={GROUND} t={t} run={1 - 0.7 * tired} tired={tired} />
      )}
      <Hero t={t} abs={abs} x={ip(t, [c2, d], [520, 900])} pose="run" walkPhase={t * 0.35} brow={-0.4} mouth={0} hands={[[ip(t, [c2, d], [480, 860]), 730], [ip(t, [c2, d], [620, 1000]), 715]]} />
      <Spear a={[ip(t, [c2, d], [420, 800]), 745]} b={[ip(t, [c2, d], [700, 1080]), 700]} />
      <g transform="translate(300 260)">
        <circle cx={0} cy={0} r={70} fill="#F7F3EA" stroke={INK} strokeWidth={5} />
        <line x1={0} y1={0} x2={Math.sin(s2 * 0.25) * 50} y2={-Math.cos(s2 * 0.25) * 50} stroke={INK} strokeWidth={5} />
        <line x1={0} y1={0} x2={Math.sin(s2 * 0.02) * 34} y2={-Math.cos(s2 * 0.02) * 34} stroke={RED} strokeWidth={6} />
      </g>
      <Label x={300} y={380} text={`${Math.min(5, 1 + Math.floor(s2 / 40))} hours`} size={52} />
    </Svg>
  );
};

// ============ 19. RETURN ============
const S19: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 212;
  const drop = t > 0.55 * d;
  const hx = ip(t, [0.1 * d, 0.5 * d], [200, 780], ease);
  return (
    <Svg t={t}>
      <Tundra t={t} snow={0.3} />
      <Wolf x={1250} floor={GROUND + 30} t={t} lie facing={-1} />
      <Wolf x={1680} floor={GROUND + 30} t={t} lie facing={-1} />
      <Luna x={1470} floor={GROUND} t={t} facing={-1} tailUp={drop ? 0.6 : 0} />
      {!drop ? (
        <g>
          <ellipse cx={hx - 120} cy={GROUND - 20} rx={80} ry={30} fill="#C9727F" stroke={INK} strokeWidth={4} />
          <Hero t={t} abs={abs} x={hx} pose={t < 0.5 * d ? "walk" : "idle"} walkPhase={t * 0.3} brow={-0.2} mouth={0.2} hands={[[hx - 100, GROUND - 40], null]} />
        </g>
      ) : (
        <g>
          <ellipse cx={900} cy={GROUND - 20} rx={80} ry={30} fill="#C9727F" stroke={INK} strokeWidth={4} />
          <Hero t={t} abs={abs} x={760} pose={t > c2 ? "squat" : "idle"} squat={0.4} brow={-0.3} mouth={0.6} hands={t > c2 ? [[880, GROUND - 40], [900, GROUND - 46]] : undefined} />
        </g>
      )}
      <Pop t={t} from={c2 + 20} x={860} y={440} text="FIRST" size={110} fill="#2FA04A" />
    </Svg>
  );
};

// ============ 20. TEAM ============
const S20: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 273;
  const throwAt = 0.42 * d;
  const thrown = t > throwAt;
  const spearK = ip(t, [throwAt, throwAt + 10], [0, 1]);
  const oxX = ip(t, [0, throwAt + 10], [1800, 1250]);
  const oxDown = t > throwAt + 10;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Tundra t={t} snow={0.3} />
        {oxDown ? <MuskOx x={1250} floor={GROUND} t={t} down /> : <MuskOx x={oxX} floor={GROUND} t={t} run={1} facing={-1} />}
        {!oxDown ? <Pack t={t} x0={oxX + 360} run={1} n={3} facing={-1} s={0.8} luna={1} /> : <Pack t={t} x0={1560} n={2} facing={-1} s={0.8} luna={1} spread={1.2} />}
        <Hero t={t} abs={abs} x={560} brow={-0.6} mouth={thrown ? 0.6 : -0.2} hands={thrown ? [[480, 600], [720, 560]] : [[480, 640], [500, 420]]} />
        {!thrown ? <Spear a={[420, 480]} b={[640, 380]} /> : <Spear a={[lerp(640, 1060, spearK), lerp(400, 640, spearK)]} b={[lerp(900, 1240, spearK), lerp(320, 700, spearK)]} />}
        {t > c2 ? <Character shadow x={300} y={GROUND} t={t} scale={0.75} facing={1} opacity={ip(t, [c2, c2 + 10], [0, 0.85])} /> : null}
      </Svg>
      <At from={throwAt + 10}>
        <Flash />
      </At>
      {t > c2 ? <SText text="Still not one of them." from={c2 + 5} dur={d - c2 - 5} x={520} y={260} size={48} /> : null}
    </AbsoluteFill>
  );
};

// ============ 21. HELICOPTER ============
const S21: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 269;
  if (t < 0.3 * d) {
    return (
      <Svg t={t}>
        <Tundra t={t} />
        <Helicopter x={ip(t, [0, 0.3 * d], [-300, 900])} y={260} t={t} s={1} />
        <Pack t={t} x0={820} run={1} n={3} s={0.6} luna={0} />
        <Hero t={t} abs={abs} x={1300} scale={0.78} pose="run" walkPhase={t * 0.5} headRot={-10} brow={0.5} mouth={-0.2} />
      </Svg>
    );
  }
  if (t < c2) {
    const scroll = t * 18;
    return (
      <Svg t={t}>
        <Binoculars>
          <Tundra t={t} scroll={scroll} />
          <Pack t={t} x0={760} run={1} n={2} s={0.9} />
          <Hero t={t} abs={abs} x={1100} pose="run" walkPhase={t * 0.5} brow={-0.4} hands={[[1030, 680], [1200, 640]]} />
          <Wolf x={1400} floor={GROUND} t={t} run={1} s={0.9} />
        </Binoculars>
        <Pop t={t} from={0.6 * d} x={960} y={180} text="TWO LEGS?!" size={90} fill={RED} />
      </Svg>
    );
  }
  const k = ip(t, [c2, c2 + 60], [0, 1]);
  return (
    <Svg t={t}>
      <Tundra t={t} />
      <rect x={300} y={200} width={1320} height={620} fill="#F7F3EA" stroke={INK} strokeWidth={6} />
      <line x1={400} y1={600} x2={1520} y2={600} stroke={INK} strokeWidth={5} />
      <rect x={400} y={560} width={(12 / 16) * 1120 * k} height={40} fill="#2FA04A" opacity={0.8} />
      {[0, 4, 8, 12, 16].map((a) => (
        <Label key={a} x={400 + (a / 16) * 1120} y={650} text={`${a}`} size={44} />
      ))}
      <Label x={960} y={300} text="LANGUAGE WINDOW" size={80} />
      <line x1={400 + 1120 * (12 / 16)} y1={480} x2={400 + 1120 * (12 / 16)} y2={620} stroke={RED} strokeWidth={6} strokeDasharray="12 8" />
      <Pop t={t} from={c2 + 80} x={1440} y={470} text="him: 16" size={56} fill={RED} />
      <Pop t={t} from={c2 + 110} x={960} y={740} text="words, maybe. sentences, rarely." size={52} />
    </Svg>
  );
};

// ============ 22. THE TWIST ============
const S22: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 245;
  if (t < 0.28 * d) {
    return (
      <Svg t={t}>
        <Tundra t={t} />
        <Helicopter x={1550} y={GROUND - 90} t={0} s={0.9} />
        <Mom t={t} abs={abs} x={1000} facing={-1} brow={0.5} mouth={-0.2} hands={[[920, 470], [940, 480]]} />
        <rect x={880} y={450} width={70} height={40} rx={10} fill={INK} />
        <Character x={1220} y={GROUND} t={t} scale={1.3} facing={-1} tint={CREW} brow={0.3} />
      </Svg>
    );
  }
  if (t < c2) {
    const z = ip(t, [0.28 * d, 0.5 * d], [1, 1.8], ease);
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <Binoculars>
            <g transform={`translate(760 540) scale(${z}) translate(-972 -688)`}>
              <Tundra t={t} />
              <Luna x={880} floor={GROUND} t={t} />
            </g>
          </Binoculars>
          {t > 0.48 * d ? <circle cx={760} cy={545} r={95} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="16 10" /> : null}
          <Pop t={t} from={0.52 * d} x={960} y={170} text="a faded red collar" size={72} fill={RED} />
        </Svg>
        <At from={0.3 * d}>
          <Flash />
        </At>
      </AbsoluteFill>
    );
  }
  // reveal: the old photo
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Tundra t={t} />
        <g transform={`rotate(-4 960 540) scale(${ip(t, [c2, c2 + 8], [1.3, 1])})`} style={{ transformOrigin: "960px 540px" }}>
          <rect x={560} y={170} width={800} height={720} fill="#FBFAF6" stroke={INK} strokeWidth={8} />
          <rect x={610} y={220} width={700} height={540} fill="#E9E1CE" stroke={INK} strokeWidth={5} />
          <Mom t={0} abs={0} x={820} y={700} scale={0.95} facing={1} brow={-0.3} mouth={0.9} hands={[[900, 560], [930, 570]]} />
          <Baby x={905} y={590} t={0} s={0.55} />
          <Luna x={1130} floor={720} t={0} s={0.55} facing={-1} tailUp={0.6} />
          <Label x={960} y={840} text="Luna & us ♥" size={60} />
        </g>
        <Pop t={t} from={c2 + 20} x={1600} y={300} text="LUNA" size={120} fill={RED} rot={6} />
        <Pop t={t} from={c2 + 80} x={1600} y={420} text="husky-wolf" size={56} />
      </Svg>
      <At from={c2}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 23. THE TRUTH ============
const S23: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 346;
  if (t < c2) {
    const part = t / c2;
    return (
      <Svg t={t}>
        <Tundra t={t} night={0.6} snow={1} blizzard={part < 0.5 ? 0.6 : 0.3} scroll={part > 0.25 ? t * 16 : 0} />
        {part < 0.3 ? <CrashedPlane x={600} floor={GROUND} t={t} s={0.8} fire={1} /> : null}
        {part < 0.6 ? (
          <Luna x={part < 0.3 ? ip(part, [0, 0.3], [700, 1200]) : 1000} floor={GROUND + 20} t={t} run={1} carry={<g transform="scale(0.55) translate(-40 30)"><Baby x={0} y={0} t={t} cry /></g>} />
        ) : (
          <g>
            <Pack t={t} x0={1250} n={3} facing={-1} />
            <Luna x={760} floor={GROUND + 20} t={t} walk={ip(part, [0.6, 0.85], [1, 0])} headDown={0.4} tailUp={0} carry={<g transform="scale(0.55) translate(-40 30)"><Baby x={0} y={0} t={t} /></g>} />
          </g>
        )}
        <Wash color="#C9A86A" k={0.18} />
        <Label x={960} y={200} text="16 YEARS AGO" size={72} fill={PAPER} />
      </Svg>
    );
  }
  return (
    <PushIn k={ip(t, [c2, d], [1, 1.15])} ox={1000} oy={520}>
      <Svg t={t}>
        <Tundra t={t} />
        <Mom t={t} abs={abs} x={1000} facing={-1} brow={0.8} mouth={0.3} eyesClosed={t > c2 + 60} hands={[[930, 620], [1060, 640]]} />
        {[0, 1].map((i) => (
          <path key={i} d={`M ${975 + i * 20} ${470 + ((t * 2 + i * 30) % 60)} q -5 10 0 14 q 5 -4 0 -14 Z`} fill="#7FC8F8" stroke={INK} strokeWidth={2} />
        ))}
        <Pop t={t} from={c2 + 15} x={1000} y={260} text="his mother" size={100} fill={RED} />
      </Svg>
    </PushIn>
  );
};

// ============ 24. THE HOWL ============
const S24: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 241;
  const ridge = (
    <path d={`M 1200 ${GROUND} Q 1500 520 1920 480 L 1920 ${GROUND} Z`} fill="#F7F7F4" stroke={INK} strokeWidth={4} />
  );
  const lunaK = ip(t, [0.15 * d, 0.35 * d], [0, 1], ease);
  const lx = lerp(1550, 910, lunaK);
  const ly = lerp(560, GROUND, lunaK);
  const howl = t > c2 + 0.4 * (d - c2);
  const packHowl = t > c2 + 0.55 * (d - c2);
  const push = ip(t, [c2, d], [1, 1.12]);
  return (
    <PushIn k={push} ox={1000} oy={560}>
      <Svg t={t}>
        <Tundra t={t} aurora={ip(t, [c2, d], [0, 0.8])} night={ip(t, [c2, d], [0, 0.4])} />
        {ridge}
        <Pack t={t} x0={1450} floor={560} n={3} facing={-1} s={0.6} howl={packHowl ? 1 : 0} spread={1.1} />
        <Mom t={t} abs={abs} x={540} y={GROUND} pose="squat" squat={0.5} facing={1} brow={0.6} mouth={0.4} hands={[[700, 700 + Math.sin(t * 1.3) * 3], null]} />
        <Luna x={lx} floor={ly} t={t} facing={-1} walk={lunaK < 1 ? 1 : 0} headDown={lunaK >= 1 ? 0.5 : 0} />
        <Hero t={t} abs={abs} x={1280} facing={howl ? 1 : t > 0.6 * d ? 1 : -1} brow={howl ? -0.2 : 0.5} mouth={howl ? 0 : 0.1} mouthOpen={howl ? 1 : 0} headRot={howl ? -35 : 0} />
      </Svg>
    </PushIn>
  );
};

// ---------------- counters ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01],
  ["s02-crash", S02],
  ["s03-found", S03],
  ["s04-luna", S04],
  ["s05-den", S05],
  ["s06-pups", S06],
  ["s07-food", S07],
  ["s08-fours", S08],
  ["s09-senses", S09],
  ["s10-night", S10],
  ["s11-shadow", S11],
  ["s12-hunt", S12],
  ["s13-rank", S13],
  ["s14-gone", S14],
  ["s15-alone", S15],
  ["s16-rock", S16],
  ["s17-tools", S17],
  ["s18-caribou", S18],
  ["s19-return", S19],
  ["s20-team", S20],
  ["s21-heli", S21],
  ["s22-twist", S22],
  ["s23-truth", S23],
  ["s24-end", S24],
];
const stateAt = (f: number) => {
  let a = -1;
  let from = 0;
  for (const [id] of ORDER) {
    if (f >= SC[id].from && META[id].age !== a) {
      a = META[id].age;
      from = SC[id].from;
    }
  }
  return { a, from };
};
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f >= TITLE.from) return null;
  const { a, from } = stateAt(f);
  const k = spring({ frame: f - from, fps, config: { damping: 8, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        top: BAR + 16,
        fontFamily: "Caveat",
        fontWeight: 600,
        fontSize: 64,
        color: INK,
        WebkitTextStroke: "9px #F3EEE3",
        paintOrder: "stroke fill",
        transformOrigin: "0 50%",
        letterSpacing: 3,
        scale: `${1.5 - 0.5 * k}`,
      }}
    >
      AGE {a}
    </div>
  );
};

// ---------------- sound ----------------
const WORD = "PACK";
const LOW_FROM = SC["s11-shadow"].from;
const droneVolume = (abs: number) =>
  interpolate(abs, [0, LOW_FROM - 300, LOW_FROM, SC["s15-alone"].from, SC["s16-rock"].from + 60, SC["s17-tools"].from], [0.03, 0.05, 0.12, 0.22, 0.2, 0], clamp);
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) => (META[id].sfx ?? []).filter(([, , v]) => v > 0).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={at(id, x)} src={sfx(name)} volume={vol} />));
  const drones = Array.from({ length: Math.ceil(SC["s17-tools"].from / 300) + 1 }, (_, i) => i * 300);
  const twistDrones = [SC["s22-twist"].from, SC["s22-twist"].from + 300];
  const warm = [SC["s19-return"].from + 200, SC["s23-truth"].from + 340, SC["s24-end"].from, SC["s24-end"].from + 220, TITLE.from + 120];
  return (
    <>
      <VoiceTrack manifest={VO} />
      {drones.map((s) => (
        <Audio key={`drone-${s}`} name="Drone" from={s} src={sfx("drone")} durationInFrames={360} volume={(f) => droneVolume(s + f)} />
      ))}
      {twistDrones.map((s) => (
        <Audio key={`tdrone-${s}`} name="Twist drone" from={s} src={sfx("drone")} durationInFrames={330} volume={0.12} />
      ))}
      {warm.map((s) => (
        <Audio key={`warm-${s}`} name="Warm hope" from={s} src={sfx("warm")} durationInFrames={240} volume={0.18} />
      ))}
      {cues}
      {titleCardLetterFrames(WORD).map((f) => (
        <Audio key={`tick-${f}`} name="Type tick" from={TITLE.from + f} src={sfx("tick")} volume={0.55} />
      ))}
      <Audio name="Title chime" from={TITLE.from + titleCardUnderlineFrame(WORD)} src={sfx("chime")} volume={0.5} durationInFrames={2 * fps} />
    </>
  );
};

// ---------------- the film ----------------
const SceneWrap: React.FC<{ id: string; C: React.FC<SP> }> = ({ id, C }) => {
  const t = useT();
  return <C t={t} d={SC[id].dur} abs={SC[id].from + t} />;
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
        <TitleCard word={WORD} line1="Family isn't who you look like." line2="It's who never stops searching." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const RaisedByWolves: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
