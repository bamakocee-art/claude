// "What If You Were Raised by Apes in the Jungle?"  —  word: HANDS
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist: his gorilla mother wears an ear tag (#7). She was a sanctuary gorilla taught sign language,
// and she passed those signs on to him: the "boy with no language" signs HELLO, FRIEND, MOTHER.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { CameraTrap, Defs, Glow, Gorilla, GorillaProps, Jungle, JungleFront, Leopard, Nest, ReedBasket, Snare, TermiteMound } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const APES_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const DR_LEE = "#C7A6E0"; // the oldest researcher (lavender pencil)
const CREW = "#9CC3A6";
const WATER = "#C9D8DE";
const MOM_S = 1.05;
const MOM_X = 1180;

// ---------------- per-scene data ----------------
type Cue = [number, string, number];
type Meta = { age: number; sfx?: Cue[] };
const steps = (from: number, to: number, n: number, name = "rustle", vol = 0.15): Cue[] => Array.from({ length: n }, (_, i) => [from + ((to - from) * i) / Math.max(1, n - 1), name, vol] as Cue);
const META: Record<string, Meta> = {
  "s01-hook": { age: 15, sfx: [[0, "grunt", 0.35], ...steps(0.02, 0.2, 4), [0.09, "pop", 0.4], [0.16, "pop", 0.4], [0.24, "whoosh", 0.3], [0.5, "pop", 0.35], [0.75, "pop", 0.4]] },
  "s02-flood": { age: 0, sfx: [[0, "rain", 0.35], [0.2, "rain", 0.35], [0.28, "thud", 0.4], [0.3, "splash", 0.4], [0.45, "rain", 0.3], [0.52, "whoosh", 0.3], [0.7, "rain", 0.25]] },
  "s03-found": { age: 0, sfx: [[0.05, "grunt", 0.25], ...steps(0.25, 0.5, 5), [0.55, "slosh", 0.3], [0.6, "warm", 0.15], [0.7, "whoosh", 0.3], [0.75, "ping", 0.3]] },
  "s04-silverback": { age: 0, sfx: [[0.04, "chestbeat", 0.45], [0.2, "roar", 0.4], [0.42, "pop", 0.35], ...steps(0.66, 0.8, 4, "step", 0.2), [0.82, "grunt", 0.3], [0.92, "pop", 0.4]] },
  "s05-carry": { age: 1, sfx: [[0.1, "pop", 0.35], [0.3, "pop", 0.35], [0.33, "thud", 0.2], ...steps(0.42, 0.95, 10, "step", 0.15), [0.6, "pop", 0.35], [0.8, "pop", 0.35]] },
  "s06-food": { age: 3, sfx: [[0.05, "chomp", 0.3], [0.15, "pop", 0.4], [0.35, "groan", 0.3], [0.6, "pop", 0.35], [0.7, "pop", 0.35], [0.8, "pop", 0.35], [0.9, "groan", 0.3]] },
  "s07-cloth": { age: 4, sfx: [...steps(0.05, 0.3, 5, "step", 0.15), [0.4, "rustle", 0.3], [0.5, "rip", 0.2], [0.62, "warm", 0.2], [0.7, "pop", 0.35]] },
  "s08-nests": { age: 5, sfx: [[0.05, "creak", 0.25], ...steps(0.1, 0.5, 6, "rustle", 0.2), [0.6, "pop", 0.35], [0.65, "tick", 0.3], [0.7, "tick", 0.3], [0.75, "tick", 0.3], [0.85, "snore", 0.2]] },
  "s09-signs": { age: 6, sfx: [[0.1, "pop", 0.3], [0.4, "pop", 0.35], [0.46, "chomp", 0.25], [0.65, "pop", 0.35], [0.85, "pop", 0.35]] },
  "s10-knuckles": { age: 7, sfx: [...steps(0.02, 0.4, 8, "step", 0.15), [0.22, "hurt", 0.25], [0.6, "creak", 0.35], [0.7, "bonecrack", 0.3], [0.72, "thud", 0.35], [0.85, "pop", 0.3]] },
  "s11-weak": { age: 8, sfx: [[0.08, "grunt", 0.3], [0.2, "whoosh", 0.3], [0.25, "splash", 0.35], [0.4, "pop", 0.4], [0.7, "whoosh", 0.55]] },
  "s12-leopard": { age: 10, sfx: [[0.05, "snarl", 0.35], [0.2, "chestbeat", 0.4], [0.26, "roar", 0.45], [0.35, "whoosh", 0.35], [0.55, "heartbeat", 0.3], [0.8, "whoosh", 0.4]] },
  "s13-fever": { age: 11, sfx: [[0, "rain", 0.35], [0.2, "rain", 0.3], [0.35, "grunt", 0.2], [0.4, "rain", 0.3], [0.45, "whoosh", 0.5], [0.6, "rain", 0.25], [0.65, "pop", 0.3], [0.75, "pop", 0.3], [0.85, "pop", 0.3]] },
  "s14-hands": { age: 12, sfx: [[0.05, "warm", 0.2], [0.3, "pop", 0.35], [0.55, "scribble", 0.3], [0.6, "pop", 0.35], [0.75, "rustle", 0.3], [0.9, "pour", 0.3]] },
  "s15-spring": { age: 12, sfx: [[0.1, "scribble", 0.3], [0.3, "pop", 0.35], ...steps(0.52, 0.85, 8, "step", 0.15), [0.88, "splash", 0.3], [0.9, "warm", 0.2]] },
  "s16-snares": { age: 13, sfx: [[0.1, "pop", 0.3], [0.2, "rattle", 0.25], [0.6, "twang", 0.35], [0.65, "pop", 0.35], [0.75, "twang", 0.3], [0.85, "pop", 0.35]] },
  "s17-camera": { age: 15, sfx: [[0.05, "shutter", 0.4], [0.06, "click", 0.4], ...steps(0.4, 0.7, 6), [0.75, "gasp", 0.3], [0.78, "pop", 0.35]] },
  "s18-window": { age: 15, sfx: [[0.1, "scribble", 0.3], [0.35, "tick", 0.3], [0.5, "clunk", 0.35], [0.7, "pop", 0.35]] },
  "s19-tag": { age: 15, sfx: [[0.1, "whoosh", 0.3], [0.2, "ping", 0.35], [0.34, "shutter", 0.3], [0.36, "whoosh", 0.4], [0.55, "pop", 0.35], [0.8, "rustle", 0.3], [0.9, "pop", 0.3]] },
  "s20-hello": { age: 15, sfx: [[0.1, "pop", 0.35], [0.38, "pop", 0.35], [0.55, "pop", 0.35], [0.8, "pop", 0.4], [0.82, "warm", 0.2]] },
  "s21-taught": { age: 15, sfx: [[0.05, "pop", 0.3], [0.3, "pop", 0.35], [0.45, "pop", 0.35], [0.6, "pop", 0.35], [0.8, "chime", 0.3]] },
  "s22-both": { age: 15, sfx: [[0.1, "pop", 0.3], [0.5, "pop", 0.35], [0.7, "hit", 0.25], [0.72, "pop", 0.45], [0.8, "warm", 0.25], [0.9, "grunt", 0.25]] },
};
const at = (id: string, x: number) => SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x);
const ORDER_IDS = Object.keys(META);
const ageAt = (abs: number) => {
  let a = 15;
  for (const id of ORDER_IDS) if (abs >= SC[id].from) a = META[id].age;
  return a;
};
const heroS = (age: number) => [0.5, 0.56, 0.62, 0.68, 0.74, 0.8, 0.85, 0.9, 0.95, 1.0, 1.05, 1.1, 1.15, 1.2, 1.24, 1.28][Math.max(0, Math.min(15, age))];
const SCARF_AT = SC["s07-cloth"].from + 174;
const hasScarf = (abs: number) => abs < SC["s02-flood"].from || abs >= SCARF_AT;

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
  flush?: number;
  opacity?: number;
};
const Hero: React.FC<HP> = (p) => {
  const s = p.scale ?? heroS(ageAt(p.abs));
  return (
    <Character
      x={p.x}
      y={p.y ?? GROUND}
      t={p.t}
      pose={p.pose ?? "idle"}
      walkPhase={p.walkPhase}
      scale={s}
      facing={p.facing ?? 1}
      brow={p.brow ?? 0}
      mouth={p.mouth ?? 0.2}
      mouthOpen={p.mouthOpen}
      headRot={p.headRot}
      hands={p.hands}
      feet={p.feet}
      squash={p.squash}
      rot={p.rot}
      eyesClosed={p.eyesClosed}
      squat={p.squat}
      opacity={p.opacity}
      injury={p.flush ? { flush: p.flush } : undefined}
      item={hasScarf(p.abs) ? "scarf" : null}
    />
  );
};
// knuckle-walking on all fours
const Crawl: React.FC<{ t: number; abs: number; x: number; facing?: 1 | -1; phase?: number; move?: number; y?: number; scale?: number; brow?: number }> = ({ t, abs, x, facing = 1, phase = 0, move = 1, y = GROUND, scale, brow = -0.2 }) => {
  const s = scale ?? heroS(ageAt(abs));
  const g = t * 0.3 * move + phase;
  const sw = 22 * s * move;
  return (
    <Hero
      t={t}
      abs={abs}
      x={x}
      y={y - 6 * s}
      scale={s}
      facing={facing}
      rot={62 * facing}
      headRot={-58}
      brow={brow}
      mouth={0.2}
      hands={[
        [x + facing * (150 * s + Math.sin(g) * sw), y],
        [x + facing * (172 * s - Math.sin(g) * sw), y],
      ]}
      feet={[
        [x - facing * (60 * s - Math.sin(g) * sw), y],
        [x - facing * (40 * s + Math.sin(g) * sw), y],
      ]}
    />
  );
};
// sign-language hand targets (screen space) for a standing/sitting human at (x, y) with scale s
type Sign = "lips" | "fists" | "hello" | "friend" | "point" | "both" | "chin" | "come" | "look";
const signHands = (sign: Sign, x: number, y: number, s: number, f: 1 | -1, t = 0): [Pt | null, Pt | null] => {
  const w = Math.sin(t * 0.4) * 10 * s;
  switch (sign) {
    case "lips":
      return [null, [x + f * 36 * s, y - 186 * s]];
    case "fists":
      return [[x + f * 40 * s, y - 128 * s], [x + f * 66 * s, y - 128 * s]];
    case "hello":
      return [null, [x + f * (104 * s + w), y - 300 * s]];
    case "friend":
      return [[x + f * 56 * s, y - 146 * s], [x + f * 70 * s, y - 156 * s]];
    case "point":
      return [null, [x + f * 170 * s, y - 180 * s]];
    case "both":
      return [[x - f * 150 * s, y - 190 * s - w], [x + f * 150 * s, y - 190 * s + w]];
    case "chin":
      return [null, [x + f * 34 * s, y - 160 * s]];
    case "come":
      return [[x + f * 80 * s, y - 160 * s], [x + f * (120 * s + w * 2), y - 170 * s]];
    case "look":
      return [null, [x + f * 40 * s, y - 250 * s]];
  }
};
const Mom: React.FC<Omit<GorillaProps, "x" | "floor" | "tag"> & { x?: number; floor?: number }> = (p) => <Gorilla x={p.x ?? MOM_X} floor={p.floor ?? GROUND} s={p.s ?? MOM_S} tag facing={p.facing ?? -1} pose={p.pose ?? "sit"} brow={p.brow ?? 0.5} {...p} />;
const Silverback: React.FC<Omit<GorillaProps, "silverback">> = (p) => <Gorilla s={1.35} silverback brow={-0.3} {...p} />;
const Baby: React.FC<{ x: number; y: number; s?: number; t: number; cry?: boolean; asleep?: boolean }> = ({ x, y, s = 1, t, cry = false, asleep = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-30} rx={62} ry={32} fill={RED} stroke={INK} strokeWidth={4} />
    <path d="M -40 -50 q 20 18 50 10 M -30 -10 q 30 -16 60 -6" stroke={INK} strokeWidth={2.5} fill="none" opacity={0.6} />
    <circle cx={50} cy={-46} r={26} fill="#F4B26A" stroke={INK} strokeWidth={4} />
    {asleep ? (
      <path d="M 40 -50 q 5 4 10 0 M 54 -50 q 5 4 10 0" stroke={INK} strokeWidth={2.5} fill="none" />
    ) : (
      <g>
        <circle cx={58} cy={-50} r={3.5} fill={INK} />
        <circle cx={44} cy={-50} r={3.5} fill={INK} />
      </g>
    )}
    <path d={cry ? `M 46 -36 q 6 ${-4 - Math.abs(Math.sin(t * 0.4)) * 4} 12 0` : "M 46 -38 q 6 5 12 0"} stroke={INK} strokeWidth={3} fill="none" />
  </g>
);
const Researcher: React.FC<{ t: number; x: number; y?: number; tint?: string; hair?: boolean; facing?: 1 | -1; s?: number; pose?: Pose; squat?: number; hands?: [Pt | null, Pt | null]; brow?: number; mouth?: number; mouthOpen?: number; walkPhase?: number }> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} scale={p.s ?? 1.25} facing={p.facing ?? 1} tint={p.tint ?? CREW} hair={p.hair} pose={p.pose ?? "idle"} squat={p.squat} hands={p.hands} brow={p.brow ?? 0.3} mouth={p.mouth ?? 0} mouthOpen={p.mouthOpen} walkPhase={p.walkPhase} item={null} />
);
const Shadow: React.FC<{ t: number; x: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={facing} />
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
// zoom toward a point AND bring it to the centre of the frame (p = 0..1 progress)
const ZoomTo: React.FC<{ p: number; k: number; x: number; y: number; children: React.ReactNode }> = ({ p, k, x, y, children }) => {
  const kk = 1 + (k - 1) * p;
  return <AbsoluteFill style={{ transform: `translate(${(960 - x) * p}px, ${(560 - y) * p}px) scale(${kk})`, transformOrigin: `${x}px ${y}px` }}>{children}</AbsoluteFill>;
};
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
  <text x={x} y={y} textAnchor={anchor} fontFamily="Caveat" fontWeight={600} fontSize={size} fill={fill} stroke={fill === PAPER || fill === "#FFE14D" ? INK : PAPER} strokeWidth={9} paintOrder="stroke" opacity={opacity} transform={`rotate(${rot} ${x} ${y})`}>
    {text}
  </text>
);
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
// a signed word: a dashed "sign bubble" (no tail, because no sound)
const SignWord: React.FC<{ t: number; from: number; x: number; y: number; text: string; until?: number; size?: number }> = ({ t, from, x, y, text, until = 1e9, size = 64 }) => {
  if (t < from || t > until) return null;
  const k = ip(t - from, [0, 4, 9], [1.3, 0.92, 1]);
  const o = ip(t, [until - 8, until], [1, 0]);
  const w = text.length * size * 0.42 + 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={o}>
      <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.25} rx={24} fill="#FBFAF6" stroke={INK} strokeWidth={4} strokeDasharray="14 8" />
      <text x={0} y={size * 0.18} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={size} fill={INK}>
        {text}
      </text>
    </g>
  );
};
const At: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => (
  <Sequence from={Math.round(from)} layout="none">
    {children}
  </Sequence>
);
const Hut: React.FC<{ x: number; floor: number; s?: number }> = ({ x, floor, s = 1 }) => (
  <g transform={`translate(${x} ${floor}) scale(${s})`}>
    <rect x={-90} y={-140} width={180} height={140} fill="#ECE5D6" stroke={INK} strokeWidth={4} />
    <rect x={-90} y={-140} width={180} height={140} fill="url(#hatchLight)" opacity={0.4} />
    <path d="M -120 -130 L 0 -230 L 120 -130 Z" fill="#E4CC9A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -120 -130 L 0 -230 L 120 -130 Z" fill="url(#hatch)" opacity={0.35} />
    <rect x={-24} y={-80} width={48} height={80} fill="#2A2A2A" />
  </g>
);
const Tent: React.FC<{ x: number; floor: number; s?: number; lamp?: number }> = ({ x, floor, s = 1, lamp = 0 }) => (
  <g transform={`translate(${x} ${floor}) scale(${s})`}>
    {lamp > 0 ? <Glow id={`tent-${x}`} cx={0} cy={-80} r={260} color="#F2B33D" intensity={0.7 * lamp} /> : null}
    <path d="M -180 0 L 0 -220 L 180 0 Z" fill="#E7E2C8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -180 0 L 0 -220 L 180 0 Z" fill="url(#hatchLight)" opacity={0.4} />
    <path d="M -50 0 L 0 -150 L 50 0 Z" fill={lamp > 0 ? "#F2C14E" : "#2A2A2A"} stroke={INK} strokeWidth={3} />
  </g>
);
const River: React.FC<{ t: number; y: number; h: number; dark?: number; speed?: number }> = ({ t, y, h, dark = 0, speed = 1 }) => (
  <g>
    <rect x={0} y={y} width={W} height={h} fill={WATER} />
    {dark > 0 ? <rect x={0} y={y} width={W} height={h} fill="#1B2730" opacity={0.6 * dark} /> : null}
    {Array.from({ length: 14 }, (_, i) => {
      const wx = ((i * 173 + t * 6 * speed) % (W + 200)) - 100;
      return <path key={i} d={`M ${wx} ${y + 30 + (i % 4) * (h / 5)} q 30 -12 60 0 q 30 12 60 0`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.45} />;
    })}
    <line x1={0} y1={y} x2={W} y2={y} stroke={INK} strokeWidth={3} />
  </g>
);
type SP = { t: number; d: number; abs: number };

// ============ 1. HOOK ============
const S01: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 105;
  if (t < c2) {
    const scroll = t * 5;
    return (
      <Svg t={t}>
        <Jungle t={t} scroll={scroll} mist={0.9} />
        <Gorilla x={1260} floor={GROUND} t={t} s={MOM_S} tag walk={1} />
        <Crawl t={t} abs={abs} x={700} />
        <JungleFront t={t} />
        <Pop t={t} from={30} x={560} y={330} text="0 humans met" size={72} fill={RED} />
        <Pop t={t} from={62} x={1320} y={330} text="0 words" size={72} fill={RED} />
      </Svg>
    );
  }
  const k = ip(t, [c2, d], [1, 1.12]);
  const hx = 760;
  const sign = Math.floor((t - c2) / 30) % 3;
  const hs = heroS(15);
  return (
    <PushIn k={k} ox={900} oy={600}>
      <Svg t={t}>
        <Jungle t={t} mist={0.7} />
        <Mom t={t} x={1220} hands={sign === 0 ? [null, [70, -270]] : sign === 1 ? [[78, -200], [92, -205]] : undefined} />
        <Hero t={t} abs={abs} x={hx} brow={-0.2} mouth={0.3} hands={signHands(sign === 0 ? "lips" : sign === 1 ? "fists" : "hello", hx, GROUND, hs, 1, t)} />
        <JungleFront t={t} />
        <Pop t={t} from={c2 + 0.2 * (d - c2)} x={960} y={250} text="a full conversation…" size={70} />
        <Pop t={t} from={c2 + 0.45 * (d - c2)} x={960} y={330} text="…without a sound" size={70} fill={RED} />
        <Pop t={t} from={c2 + 0.75 * (d - c2)} x={1500} y={480} text="HOW?!" size={110} fill={RED} rot={-6} />
      </Svg>
    </PushIn>
  );
};

// ============ 2. FLOOD ============
const S02: React.FC<SP> = ({ t, d }) => {
  const c2 = 162;
  const riverY = GROUND + 20 - ip(t, [0, 0.3 * d], [0, 90]);
  if (t < c2) {
    const slip = ip(t, [0.27 * d, 0.36 * d], [0, 1], Easing.in(Easing.quad));
    const bx = ip(t, [0.36 * d, c2], [560, 1500]);
    const by = slip < 1 ? lerp(GROUND - 4, riverY + 40, slip) : riverY + 40 + Math.sin(t * 0.2) * 8;
    return (
      <Svg t={t}>
        <rect width={W} height={H} fill="#1A2230" opacity={0.75} />
        <Hut x={250} floor={GROUND} s={1.3} />
        <Hut x={-40} floor={GROUND} s={0.8} />
        <Glow id="hutlamp" cx={250} cy={GROUND - 60} r={160} color="#F2B33D" intensity={0.6} />
        <path d={`M 0 ${GROUND} L ${560 - 200 * slip} ${GROUND} L ${520 - 200 * slip} ${H} L 0 ${H} Z`} fill="#ECE5D6" stroke={INK} strokeWidth={3} />
        <River t={t} y={riverY} h={H - riverY} dark={0.6} speed={2} />
        <ReedBasket x={bx} y={by} s={1} rot={Math.sin(t * 0.15) * 6 + slip * 20 * (1 - ip(t, [0.36 * d, 0.45 * d], [0, 1]))} />
        {Array.from({ length: 80 }, (_, i) => {
          const rx = ((i * 97.3 + t * 5) % (W + 200)) - 100;
          const ry = (i * 61.7 + t * 40) % H;
          return <line key={i} x1={rx} y1={ry} x2={rx - 10} y2={ry + 46} stroke={PAPER} strokeWidth={2} opacity={0.45} />;
        })}
        <Label x={960} y={240} text="FLASH FLOOD" size={90} fill={PAPER} opacity={ip(t, [0.1 * d, 0.15 * d], [0, 1])} />
      </Svg>
    );
  }
  const bx = ip(t, [c2, d], [300, 1300]);
  return (
    <PushIn k={ip(t, [c2, d], [1, 1.15])} ox={bx} oy={GROUND}>
      <Svg t={t}>
        <rect width={W} height={H} fill="#141B26" />
        <River t={t} y={GROUND - 120} h={H - GROUND + 120} dark={0.75} speed={2} />
        {Array.from({ length: 30 }, (_, i) => (
          <circle key={i} cx={(i * 211) % W} cy={(i * 97) % 420 + 80} r={2} fill={PAPER} opacity={0.5} />
        ))}
        <g>
          <ReedBasket x={bx} y={GROUND - 70 + Math.sin(t * 0.2) * 8} s={0.8} rot={Math.sin(t * 0.13) * 5} />
          <Baby x={bx - 6} y={GROUND - 112 + Math.sin(t * 0.2) * 8} s={0.55} t={t} cry />
        </g>
        <Label x={bx} y={GROUND - 260} text="wrapped in red" size={56} fill={PAPER} opacity={ip(t, [c2 + 60, c2 + 70], [0, 1])} />
      </Svg>
    </PushIn>
  );
};

// ============ 3. FOUND ============
const S03: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 267;
  if (t < c2) {
    const walkK = ip(t, [0.3 * d, 0.5 * d], [0, 1], ease);
    const holding = t > 0.55 * d;
    const mx = lerp(500, 1060, walkK);
    return (
      <Svg t={t}>
        <Jungle t={t} mist={0.8} trees={1} />
        <River t={t} y={GROUND + 40} h={H - GROUND} speed={0.5} />
        <path d={`M 1000 ${GROUND + 10} L 1700 ${GROUND - 60}`} stroke={INK} strokeWidth={36} strokeLinecap="round" />
        <path d={`M 1000 ${GROUND + 10} L 1700 ${GROUND - 60}`} stroke="#ECE5D6" strokeWidth={28} strokeLinecap="round" />
        {!holding ? (
          <g>
            <ReedBasket x={1280} y={GROUND + 10} s={0.7} rot={-6} />
            <Baby x={1274} y={GROUND - 30} s={0.45} t={t} cry />
          </g>
        ) : null}
        {t < 0.3 * d ? (
          <Mom x={mx} t={t} facing={1} brow={1} headDown={0.5} />
        ) : !holding ? (
          <Mom x={mx} t={t} facing={1} pose="walk" walk={1} brow={0.6} />
        ) : (
          <Mom x={1060} t={t} facing={1} brow={0.3} carry={<Baby x={-10} y={30} s={0.85} t={t} asleep={t > 0.75 * d} />} carryAt={[70, -170]} hands={[[80, -150], [110, -150]]} />
        )}
        <Pop t={t} from={0.15 * d} x={500} y={300} text="lost her baby a week ago" size={56} until={0.32 * d} />
        <JungleFront t={t} side="left" />
        {void abs}
      </Svg>
    );
  }
  const z = ip(t, [c2, c2 + 30], [0, 1], ease);
  const ex = 1060 + 8 * MOM_S;
  const ey = GROUND - 288 * MOM_S;
  return (
    <ZoomTo p={z} k={3} x={ex} y={ey}>
      <Svg t={t}>
        <Jungle t={t} mist={0.8} />
        <Mom x={1060} t={t} facing={1} brow={0.3} carry={<Baby x={-10} y={30} s={0.85} t={t} asleep />} carryAt={[70, -170]} hands={[[80, -150], [110, -150]]} />
        <circle cx={ex} cy={ey} r={26} fill="none" stroke={RED} strokeWidth={4} strokeDasharray="10 6" opacity={ip(t, [c2 + 30, c2 + 40], [0, 1])} />
        <Label x={ex} y={ey - 40} text="a metal ring?" size={22} fill={RED} opacity={ip(t, [c2 + 40, c2 + 50], [0, 1])} />
      </Svg>
    </ZoomTo>
  );
};

// ============ 4. SILVERBACK ============
const S04: React.FC<SP> = ({ t, d }) => {
  const c2 = 226;
  const momBaby = <Baby x={-10} y={30} s={0.85} t={t} />;
  if (t < c2) {
    return (
      <Svg t={t}>
        <Jungle t={t} mist={0.6} />
        <Mom x={420} t={t} facing={1} brow={0.8} carry={momBaby} carryAt={[70, -170]} hands={[[80, -150], [110, -150]]} />
        <Silverback x={1350} floor={GROUND} t={t} facing={-1} pose="stand" chestBeat={t < 0.4 * d ? 1 : 0} roar={ip(t, [0.2 * d, 0.24 * d, 0.34 * d, 0.38 * d], [0, 1, 1, 0])} />
        <Pop t={t} from={0.42 * d} x={1350} y={230} text="≈ 200 KG" size={90} fill={RED} />
        <JungleFront t={t} side="right" />
      </Svg>
    );
  }
  const s2 = t - c2;
  const rest = d - c2;
  const approach = ip(s2, [0, 0.3 * rest], [1350, 900], ease);
  const leave = s2 > 0.7 * rest;
  return (
    <Svg t={t}>
      <Jungle t={t} mist={0.6} />
      <Mom x={420} t={t} facing={1} brow={0.8} carry={momBaby} carryAt={[70, -170]} hands={[[80, -150], [110, -150]]} />
      {!leave ? (
        <Silverback x={approach} floor={GROUND} t={t} facing={-1} walk={s2 < 0.3 * rest ? 1 : 0} headDown={ip(s2, [0.3 * rest, 0.4 * rest], [0, 0.6])} />
      ) : (
        <Silverback x={ip(s2, [0.7 * rest, rest], [900, 1600])} floor={GROUND} t={t} facing={1} walk={1} />
      )}
      {s2 > 0.35 * rest && s2 < 0.65 * rest ? <Label x={700} y={380} text="sniff… sniff…" size={56} /> : null}
      <Pop t={t} from={c2 + 0.85 * rest} x={1300} y={330} text="= YES" size={100} fill="#2FA04A" />
    </Svg>
  );
};

// ============ 5. CARRY ============
const S05: React.FC<SP> = ({ t, d }) => {
  const c2 = 138;
  if (t < c2) {
    return (
      <Svg t={t}>
        <Jungle t={t} mist={0.5} trees={0} />
        <Gorilla x={520} floor={GROUND} t={t} s={0.75} walk={0.6} carry={<Gorilla x={0} floor={0} t={t} s={0.28} pose="sit" />} carryAt={[-40, -230]} />
        <Pop t={t} from={0.08 * c2} x={520} y={300} text="baby gorilla: hangs on ✓" size={54} fill="#2FA04A" />
        <g transform={`translate(1350 ${GROUND - ip(t, [0.55 * c2, 0.75 * c2], [260, 0], Easing.in(Easing.quad))})`}>
          <Baby x={0} y={0} s={1.4} t={t} cry={t > 0.75 * c2} />
        </g>
        <Pop t={t} from={0.5 * c2} x={1350} y={300} text="human baby: can't ✗" size={54} fill={RED} />
      </Svg>
    );
  }
  const scroll = (t - c2) * 4;
  return (
    <Svg t={t}>
      <Jungle t={t} scroll={scroll} mist={0.6} />
      <Mom x={900} t={t} facing={1} pose="walk" walk={0.8} brow={0.2} carry={<Baby x={-30} y={20} s={0.95} t={t} asleep />} carryAt={[60, -120]} />
      <Pop t={t} from={c2 + 30} x={900} y={280} text="three limbs" size={70} />
      <Pop t={t} from={c2 + 0.6 * (d - c2)} x={1400} y={360} text="for months" size={70} fill={RED} />
      <JungleFront t={t} />
    </Svg>
  );
};

// ============ 6. FOOD ============
const S06: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 210;
  const hx = 820;
  const hs = heroS(3);
  if (t < c2) {
    return (
      <Svg t={t}>
        <Jungle t={t} mist={0.5} />
        <Silverback x={1450} floor={GROUND} t={t} facing={-1} pose="sit" hands={[null, [70, -290]]} />
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d={`M ${1150 + (i % 6) * 34 - (Math.floor(i / 6) * 10)} ${GROUND - Math.floor(i / 6) * 34} q 30 -30 60 0 q -30 20 -60 0 Z`} fill="#D3E0C2" stroke={INK} strokeWidth={2.5} />
        ))}
        <Pop t={t} from={0.12 * d} x={1250} y={300} text="30 KG / DAY" size={84} fill={RED} />
        <Hero t={t} abs={abs} x={hx} brow={0.8} mouth={-0.4} hands={[[hx - 30 * hs, GROUND - 110 * hs], [hx + 30 * hs, GROUND - 110 * hs]]} />
        <Label x={hx} y={GROUND - 300 * hs - 20} text="ugh…" size={52} opacity={ip(t, [0.35 * d, 0.4 * d], [0, 1])} />
      </Svg>
    );
  }
  const part = Math.min(2, Math.floor(ip(t, [c2, c2 + 0.8 * (d - c2)], [0, 2.999])));
  const items = ["fruit", "termites", "honey"];
  return (
    <Svg t={t}>
      <Jungle t={t} mist={0.5} />
      <Mom t={t} x={1300} hands={[null, [100, -120]]} />
      <Hero t={t} abs={abs} x={hx} brow={0.5} mouth={0.3} hands={[null, [hx + 40 * hs, GROUND - 190 * hs]]} />
      <circle cx={hx + 40 * hs} cy={GROUND - 190 * hs} r={16} fill={part === 2 ? "#F2C14E" : part === 1 ? "#5A4A3A" : RED} stroke={INK} strokeWidth={3} />
      {items.slice(0, part + 1).map((w, i) => (
        <Pop key={w} t={t} from={c2 + i * 0.27 * (d - c2)} x={400 + i * 260} y={300} text={w} size={64} />
      ))}
      <Pop t={t} from={c2 + 0.85 * (d - c2)} x={1300} y={300} text="always hungry" size={72} fill={RED} />
    </Svg>
  );
};

// ============ 7. THE RED CLOTH ============
const S07: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 174;
  const hs = heroS(4);
  const walkK = ip(t, [0.05 * d, 0.32 * d], [0, 1]);
  const hx = lerp(500, 1060, walkK);
  const lift = t > 0.42 * d && t < c2;
  return (
    <Svg t={t}>
      <Jungle t={t} mist={0.5} />
      <River t={t} y={GROUND + 60} h={H - GROUND} speed={0.5} />
      <ReedBasket x={1210} y={GROUND} s={0.6} rotten={1} cloth={t < 0.42 * d} />
      <Hero t={t} abs={abs} x={hx} pose={walkK > 0 && walkK < 1 ? "walk" : "idle"} walkPhase={t * 0.35} brow={0.4} mouth={t > c2 ? 0.8 : 0.2} hands={lift ? [[hx + 70 * hs, GROUND - 230 * hs], [hx + 110 * hs, GROUND - 230 * hs]] : undefined} />
      {lift ? <path d={`M ${hx + 60 * hs} ${GROUND - 240 * hs} Q ${hx + 90 * hs} ${GROUND - 260 * hs} ${hx + 120 * hs} ${GROUND - 240 * hs} L ${hx + 112 * hs} ${GROUND - 150 * hs} L ${hx + 70 * hs} ${GROUND - 160 * hs} Z`} fill={RED} stroke={INK} strokeWidth={3} /> : null}
      {lift ? <Glow id="cloth" cx={hx + 90 * hs} cy={GROUND - 210 * hs} r={140} color="#F2B33D" intensity={0.25} /> : null}
      <Pop t={t} from={c2 + 20} x={hx} y={GROUND - 300 * hs - 60} text="never takes it off" size={60} fill={RED} />
      <JungleFront t={t} side="left" />
    </Svg>
  );
};

// ============ 8. NESTS ============
const S08: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 184;
  const dusk = ip(t, [0, d], [0.15, 0.6]);
  const hs = heroS(5);
  const n = Math.round(ip(t, [c2 + 10, c2 + 0.6 * (d - c2)], [1, 1000], Easing.in(Easing.quad)));
  return (
    <Svg t={t}>
      <Jungle t={t} mist={0.4} night={dusk} />
      <Nest x={1250} floor={GROUND} s={1.1} built={ip(t, [0.05 * d, 0.4 * d], [0.1, 1])} />
      <Mom t={t} x={1250} brow={0.1} eyesClosed={t > c2 + 60} />
      <Nest x={700} floor={GROUND} s={0.7} built={ip(t, [0.15 * d, c2], [0.1, 1])} />
      {t < c2 ? (
        <Hero t={t} abs={abs} x={760} pose="squat" squat={0.5} brow={-0.4} mouth={0.4} hands={[[700 + Math.sin(t * 0.4) * 20, GROUND - 40], [760 + Math.cos(t * 0.4) * 20, GROUND - 60]]} />
      ) : (
        <Hero t={t} abs={abs} x={700} y={GROUND - 30} pose="lie" scale={hs} eyesClosed mouth={0.4} />
      )}
      {t > c2 ? <Label x={700} y={330} text={`x${n.toLocaleString("en-US")} beds`} size={80} fill="#FFE14D" /> : null}
      <Pop t={t} from={0.08 * d} x={960} y={250} text="a new bed every night" size={60} until={c2} />
    </Svg>
  );
};

// ============ 9. THE SIGNS ============
const S09: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 161;
  const hx = 720;
  const hs = heroS(6);
  const s2 = t - c2;
  const rest = d - c2;
  const momSign = t < c2 ? (Math.floor(t / 25) % 2 ? "lips" : "fists") : s2 < 0.45 * rest ? "lips" : "fists";
  const heroCopies = t > c2 + 25;
  const heroSign = s2 < 0.45 * rest ? "lips" : "fists";
  return (
    <Svg t={t}>
      <Jungle t={t} mist={0.5} />
      <Mom t={t} x={1200} brow={0.2} hands={momSign === "lips" ? [null, [70, -270]] : [[78, -200], [92, -205]]} />
      <Hero t={t} abs={abs} x={hx} brow={heroCopies ? -0.2 : 0.6} mouth={0.3} hands={heroCopies ? signHands(heroSign, hx, GROUND, hs, 1, t) : undefined} />
      {t < c2 ? <Pop t={t} from={0.25 * c2} x={1200} y={300} text="?" size={110} fill={RED} /> : null}
      <SignWord t={t} from={c2 + 5} until={c2 + 0.45 * rest} x={1200} y={320} text="eat" />
      <SignWord t={t} from={c2 + 0.45 * rest} x={1200} y={320} text="sleep" />
      <Pop t={t} from={c2 + 0.7 * rest} x={960} y={200} text="wild gorillas don't do this" size={58} fill={RED} />
      {heroCopies ? <Label x={hx} y={GROUND - 300 * hs - 40} text="(copies)" size={44} /> : null}
      <JungleFront t={t} />
    </Svg>
  );
};

// ============ 10. KNUCKLES ============
const S10: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 196;
  const hs = heroS(7);
  if (t < c2) {
    return (
      <Svg t={t}>
        <Jungle t={t} scroll={t * 2} mist={0.5} />
        <Gorilla x={1350} floor={GROUND} t={t} s={0.8} walk={1} />
        <Crawl t={t} abs={abs} x={700} move={0.6} brow={0.9} />
        <Pop t={t} from={0.25 * d} x={1350} y={300} text="locked, padded wrists ✓" size={50} fill="#2FA04A" />
        <Pop t={t} from={0.35 * d} x={720} y={420} text="ouch ✗" size={64} fill={RED} />
      </Svg>
    );
  }
  const snap = 0.7 * d;
  const fallY = t > snap ? ip(t, [snap, snap + 12], [0, 250], Easing.in(Easing.quad)) : 0;
  const hangY = GROUND - 250;
  const hx = 900;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Jungle t={t} mist={0.4} trees={0} />
        <rect x={1180} y={0} width={70} height={GROUND} fill="#ECE5D6" stroke={INK} strokeWidth={3} />
        <rect x={1180} y={0} width={70} height={GROUND} fill="url(#hatch)" opacity={0.35} />
        <path d={`M 1180 ${hangY - 270 * hs} Q 1000 ${hangY - 270 * hs + (t > snap ? 0 : ip(t, [c2, snap], [0, 40]))} 820 ${hangY - 270 * hs + (t > snap ? 90 : ip(t, [c2, snap], [0, 70]))}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={`M 1250 ${hangY - 560} L 1560 ${hangY - 600}`} stroke={INK} strokeWidth={46} strokeLinecap="round" />
        <path d={`M 1250 ${hangY - 560} L 1560 ${hangY - 600}`} stroke="#ECE5D6" strokeWidth={36} strokeLinecap="round" />
        <Hero t={t} abs={abs} x={hx} y={hangY + fallY + (t > snap + 12 ? GROUND - hangY - 250 : 0)} brow={1} mouth={-0.5} mouthOpen={t > snap ? 0.8 : 0.3} hands={t < snap ? [[hx - 20, hangY - 270 * hs + 40], [hx + 20, hangY - 270 * hs + 45]] : undefined} squash={t > snap + 12 ? ip(t, [snap + 12, snap + 16, snap + 24], [0.7, 1.1, 1]) : 1} />
        <Label x={900} y={250} text="thin branch: too heavy" size={56} opacity={ip(t, [c2 + 10, c2 + 20], [0, 1])} />
        <Label x={1420} y={140} text="thick: too weak to grip" size={50} opacity={ip(t, [0.82 * d, 0.86 * d], [0, 1])} />
      </Svg>
      <At from={snap}>
        <SpeedLines cx={hx} cy={hangY} />
      </At>
    </AbsoluteFill>
  );
};

// ============ 11. TOO WEAK ============
const S11: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 231;
  const hs = heroS(8);
  const throwT = 0.2 * d;
  const flying = t > throwT && t < throwT + 18;
  const landed = t >= throwT + 18;
  const hx = landed ? 600 : flying ? ip(t, [throwT, throwT + 18], [900, 600]) : 900;
  const hy = flying ? GROUND - Math.sin(ip(t, [throwT, throwT + 18], [0, Math.PI])) * 200 : GROUND;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Jungle t={t} mist={0.5} night={t > c2 ? 0.25 : 0} />
        <ellipse cx={600} cy={GROUND + 20} rx={220} ry={30} fill="#9A8A70" stroke={INK} strokeWidth={3} opacity={0.8} />
        <Gorilla x={1150} floor={GROUND} t={t} s={0.6} facing={-1} pose={t < throwT ? "stand" : "sit"} roar={t > throwT && t < throwT + 30 ? 0.6 : 0} />
        {landed ? (
          <Hero t={t} abs={abs} x={600} y={GROUND - 10} pose="lie" rot={0} brow={0.9} mouth={-0.4} />
        ) : (
          <Hero t={t} abs={abs} x={hx} y={hy} rot={flying ? ip(t, [throwT, throwT + 18], [0, -80]) : 0} pose={flying ? "jump" : "idle"} brow={-0.6} mouth={-0.2} />
        )}
        <Pop t={t} from={0.4 * d} x={1150} y={300} text="several times stronger" size={60} fill={RED} />
        {t > c2 ? <Shadow t={t} x={1500} s={ip(t, [c2, c2 + 20], [0.6, 1.2]) * hs} k={ip(t, [c2, c2 + 15], [0, 1])} /> : null}
      </Svg>
      <SText text="You're too weak." from={c2 + 50} dur={d - c2 - 50} x={1500} y={150} />
    </AbsoluteFill>
  );
};

// ============ 12. LEOPARD ============
const S12: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 134;
  const hs = heroS(10);
  if (t < c2) {
    const charge = ip(t, [0.2 * c2 / d * d, c2], [0, 1]);
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <Jungle t={t} night={0.85} mist={0.3} />
          <Leopard x={ip(t, [0.6 * c2, c2], [1450, 2200])} floor={GROUND} t={t} s={1.1} facing={t > 0.6 * c2 ? 1 : -1} crouch={t < 0.6 * c2 ? 0.8 : 0} run={t > 0.6 * c2 ? 1 : 0} eyesGlow snarl />
          <Silverback x={lerp(300, 1000, charge)} floor={GROUND} t={t} walk={charge > 0 && charge < 1 ? 1.4 : 0} roar={charge > 0.1 ? 1 : 0} brow={-1} />
        </Svg>
        <At from={0.3 * c2}>
          <SpeedLines cx={900} cy={GROUND - 200} />
        </At>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Jungle t={t} night={0.85} mist={0.3} />
        <rect x={960} y={0} width={70} height={GROUND} fill="#ECE5D6" stroke={INK} strokeWidth={3} />
        <Hero t={t} abs={abs} x={900} brow={1} mouth={-0.6} mouthOpen={0.9} hands={[[950, GROUND - 260 * hs], [955, GROUND - 230 * hs]]} squash={1 + Math.sin(t * 2) * 0.01} />
        <Label x={900} y={GROUND - 300 * hs - 40} text="froze" size={56} fill={PAPER} opacity={ip(t, [c2 + 10, c2 + 20], [0, 1])} />
        <Shadow t={t} x={1450} s={1.5 * hs} />
      </Svg>
      <SText text="You'll get them killed." from={c2 + 60} dur={d - c2 - 60} x={1450} y={130} />
    </AbsoluteFill>
  );
};

// ============ 13. FEVER ============
const S13: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 124;
  const hs = heroS(11);
  const leave = ip(t, [c2, c2 + 0.4 * (d - c2)], [0, 1]);
  const day = Math.min(6, 1 + Math.floor(ip(t, [c2 + 0.45 * (d - c2), d], [0, 5.99])));
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Jungle t={t} rain={1} mist={0.6} />
        <Hero t={t} abs={abs} x={760} y={GROUND - 20} pose="lie" scale={hs} eyesClosed brow={0.9} mouth={-0.3} flush={0.9} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={720 + i * 30} cy={GROUND - 90 - ((t * 2 + i * 20) % 60)} r={5} fill={PAPER} stroke={INK} strokeWidth={2} opacity={0.7} />
        ))}
        <Mom t={t} x={1080} brow={1} headDown={0.4} />
        {t > c2 ? (
          <g opacity={1 - ip(leave, [0.8, 1], [0, 1])}>
            <Silverback x={lerp(1500, 2200, leave)} floor={GROUND} t={t} walk={1} />
            <Gorilla x={lerp(1350, 2050, leave)} floor={GROUND} t={t} s={0.7} walk={1} phase={1} />
          </g>
        ) : null}
        {t > c2 + 0.45 * (d - c2) ? <Label x={1080} y={280} text={`DAY ${day}`} size={80} fill={RED} /> : null}
        <Label x={1080} y={360} text="she stays" size={56} opacity={ip(t, [c2 + 0.5 * (d - c2), c2 + 0.55 * (d - c2)], [0, 1])} />
        <Shadow t={t} x={400} s={ip(t, [0, c2], [1.5, 1.9]) * hs * ip(t, [c2 + 0.5 * (d - c2), d], [1, 0.8])} />
      </Svg>
      <SText text="Everyone leaves." from={c2 + 10} dur={0.4 * (d - c2)} x={400} y={130} />
    </AbsoluteFill>
  );
};

// ============ 14. HANDS ============
const S14: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 200;
  const hs = heroS(12);
  if (t < c2) {
    const hx = 800;
    return (
      <Svg t={t}>
        <Jungle t={t} mist={0.3} />
        <Glow id="sun14" cx={1500} cy={150} r={500} color="#F2C14E" intensity={0.4} />
        <Hero t={t} abs={abs} x={hx} brow={-0.1} mouth={0.4} headRot={18} hands={[[hx + 60 * hs, GROUND - 170 * hs], [hx + 100 * hs, GROUND - 180 * hs]]} />
        <Pop t={t} from={0.3 * d} x={hx + 60} y={GROUND - 300 * hs - 50} text="your hands" size={66} fill={RED} />
        <Pop t={t} from={0.4 * d} x={1350} y={360} text="stop being a gorilla" size={56} />
      </Svg>
    );
  }
  const rest = d - c2;
  const part = Math.min(2, Math.floor(ip(t, [c2, c2 + rest], [0, 2.999])));
  const hx = 820;
  const termites = Math.round(ip(t, [c2, c2 + rest / 3], [0, 312]));
  return (
    <Svg t={t}>
      <Jungle t={t} mist={0.3} />
      {part === 0 ? (
        <g>
          <TermiteMound x={1120} floor={GROUND} s={1.1} />
          <Hero t={t} abs={abs} x={hx} brow={-0.5} mouth={0.5} hands={[null, [1020, GROUND - 150 + Math.sin(t * 0.5) * 10]]} />
          <line x1={1000} y1={GROUND - 150 + Math.sin(t * 0.5) * 10} x2={1095} y2={GROUND - 130} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <Label x={1400} y={300} text={`x${termites}`} size={90} fill={RED} />
        </g>
      ) : part === 1 ? (
        <g>
          <path d={`M 600 ${GROUND} L 980 ${GROUND - 330} L 1100 ${GROUND - 330} L 1100 ${GROUND}`} fill="none" stroke={INK} strokeWidth={8} />
          {Array.from({ length: Math.round(ip(t, [c2 + rest / 3, c2 + rest * 0.6], [0, 10])) }, (_, i) => (
            <path key={i} d={`M ${640 + i * 38} ${GROUND - 34 - i * 30} q 60 -40 120 0 q -60 26 -120 0 Z`} fill="#D3E0C2" stroke={INK} strokeWidth={3} />
          ))}
          <Hero t={t} abs={abs} x={1250} brow={-0.4} mouth={0.6} hands={[[1150, GROUND - 260], [1180, GROUND - 240]]} />
          <Label x={1300} y={260} text="a roof" size={70} />
        </g>
      ) : (
        <g>
          <Hero t={t} abs={abs} x={hx} pose="walk" walkPhase={t * 0.3} brow={-0.4} mouth={0.6} hands={[null, [hx + 90 * hs, GROUND - 150 * hs]]} />
          <circle cx={hx + 90 * hs} cy={GROUND - 130 * hs} r={34} fill="#E4CC9A" stroke={INK} strokeWidth={4} />
          <rect x={hx + 90 * hs - 10} y={GROUND - 130 * hs - 52} width={20} height={22} fill="#E4CC9A" stroke={INK} strokeWidth={3} />
          <Label x={1300} y={300} text="water, carried" size={70} />
        </g>
      )}
    </Svg>
  );
};

// ============ 15. THE SPRING ============
const S15: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 145;
  const hs = heroS(12);
  if (t < c2) {
    const draw = ip(t, [0.05 * d, 0.45 * d], [0, 1]);
    return (
      <Svg t={t}>
        <Jungle t={t} dry={1} mist={0.2} />
        <Silverback x={1500} floor={GROUND} t={t} facing={-1} pose="sit" headDown={0.4} brow={0.6} />
        <Hero t={t} abs={abs} x={700} brow={-0.2} mouth={0} headRot={-15} />
        <g transform="translate(560 120)">
          <rect x={0} y={0} width={560} height={280} rx={20} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${40 + i * 160} 230 L ${110 + i * 160} 90 L ${180 + i * 160} 230`} fill="none" stroke={INK} strokeWidth={3} />
          ))}
          <path d="M 30 240 Q 200 260 280 200 T 520 140" stroke={RED} strokeWidth={5} fill="none" strokeDasharray="14 10" pathLength={1} strokeDashoffset={0} opacity={draw} />
          <ellipse cx={520} cy={140} rx={30} ry={12} fill={WATER} stroke={INK} strokeWidth={3} opacity={draw} />
          <Label x={280} y={50} text="3 valleys away" size={46} />
        </g>
      </Svg>
    );
  }
  const scroll = (t - c2) * 6;
  const arrive = t > c2 + 0.8 * (d - c2);
  return (
    <Svg t={t}>
      <Jungle t={t} scroll={arrive ? (0.8 * (d - c2)) * 6 : scroll} dry={1} mist={0.2} />
      {arrive ? <ellipse cx={1500} cy={GROUND + 30} rx={260} ry={34} fill={WATER} stroke={INK} strokeWidth={3} /> : null}
      <Hero t={t} abs={abs} x={1000} pose={arrive ? "idle" : "walk"} walkPhase={t * 0.35} brow={-0.4} mouth={0.6} />
      <Silverback x={520} floor={GROUND} t={t} walk={arrive ? 0 : 1} />
      <Shadow t={t} x={200} s={0.6 * hs} k={0.4} />
      <Pop t={t} from={c2 + 20} x={960} y={260} text="the silverback follows" size={60} />
    </Svg>
  );
};

// ============ 16. SNARES ============
const S16: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 234;
  const hs = heroS(13);
  if (t < c2) {
    return (
      <Svg t={t}>
        <Jungle t={t} mist={0.5} />
        <Snare x={420} floor={GROUND} />
        <Snare x={1350} floor={GROUND} s={0.9} />
        <Hero t={t} abs={abs} x={880} pose="squat" squat={0.5} brow={-0.4} mouth={-0.1} headRot={20} />
        <Pop t={t} from={0.1 * d} x={960} y={250} text="poachers' wire snares" size={70} fill={RED} />
        <Pop t={t} from={0.35 * d} x={960} y={340} text="he builds traps too…" size={56} />
      </Svg>
    );
  }
  const rest = d - c2;
  const cyc = (t - c2) % 60;
  const n = Math.min(47, 1 + Math.floor((t - c2) / 3));
  const hx = 900;
  return (
    <Svg t={t}>
      <Jungle t={t} mist={0.5} />
      <Snare x={hx + 80} floor={GROUND} broken={ip(cyc, [15, 35], [0, 1])} />
      <Hero t={t} abs={abs} x={hx} brow={-0.6} mouth={0.2} hands={[[hx + 110 * hs, GROUND - ip(cyc, [15, 35], [180, 250]) * hs], [hx + 150 * hs, GROUND - 120 * hs]]} />
      <Gorilla x={1450} floor={GROUND} t={t} s={0.75} facing={-1} pose="sit" />
      <Label x={500} y={300} text={`x${n}`} size={100} fill={RED} />
      <Pop t={t} from={c2 + 0.6 * rest} x={1300} y={240} text="real: gorillas do this too!" size={54} fill="#2FA04A" />
    </Svg>
  );
};

// ============ 17. CAMERA ============
const S17: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 104;
  if (t < c2) {
    return (
      <PushIn k={1.6} ox={960} oy={540}>
        <Svg t={t}>
          <Jungle t={t} trees={0} mist={0.4} />
          <rect x={860} y={0} width={200} height={GROUND} fill="#ECE5D6" stroke={INK} strokeWidth={4} />
          <rect x={860} y={0} width={200} height={GROUND} fill="url(#hatch)" opacity={0.3} />
          <CameraTrap x={960} y={520} s={1.4} flash={ip(t, [4, 6, 14], [0, 1, 0])} />
          <Pop t={t} from={6} x={1260} y={430} text="click" size={64} fill={RED} />
        </Svg>
      </PushIn>
    );
  }
  const creep = ip(t, [c2, c2 + 0.55 * (d - c2)], [-200, 360]);
  const froze = t > c2 + 0.6 * (d - c2);
  return (
    <Svg t={t}>
      <Jungle t={t} mist={0.6} />
      <Mom t={t} x={1420} />
      <Hero t={t} abs={abs} x={1100} brow={0} mouth={0.2} />
      <Silverback x={1720} floor={GROUND} t={t} facing={-1} pose="sit" />
      <Researcher t={t} x={creep} pose="squat" squat={0.6} tint={DR_LEE} hair brow={froze ? 1 : 0} mouthOpen={froze ? 0.7 : 0} />
      <Researcher t={t} x={creep - 220} pose="squat" squat={0.6} brow={froze ? 1 : 0} mouthOpen={froze ? 0.7 : 0} />
      <JungleFront t={t} side="left" />
      {froze ? <Pop t={t} from={c2 + 0.6 * (d - c2)} x={creep} y={480} text="!!" size={100} fill={RED} /> : null}
      <Pop t={t} from={c2 + 0.75 * (d - c2)} x={1250} y={260} text="a boy… with gorillas" size={64} />
    </Svg>
  );
};

// ============ 18. LANGUAGE WINDOW ============
const S18: React.FC<SP> = ({ t, d }) => {
  const c2 = 228;
  const x0 = 360;
  const x1 = 1560;
  const ax = (age: number) => lerp(x0, x1, age / 15);
  const draw = ip(t, [0.05 * d, 0.4 * d], [0, 1]);
  return (
    <Svg t={t}>
      <rect width={W} height={H} fill="#FBFAF6" />
      <Label x={960} y={220} text="THE LANGUAGE WINDOW" size={80} />
      <rect x={x0} y={460} width={(ax(12) - x0) * draw} height={80} fill="#9CD3A6" stroke={INK} strokeWidth={4} />
      <rect x={ax(12)} y={460} width={(x1 - ax(12)) * ip(t, [0.4 * d, 0.5 * d], [0, 1])} height={80} fill="#ECE5D6" stroke={INK} strokeWidth={4} />
      <rect x={ax(12)} y={460} width={(x1 - ax(12)) * ip(t, [0.4 * d, 0.5 * d], [0, 1])} height={80} fill="url(#hatch)" opacity={0.5} />
      {[0, 3, 6, 9, 12, 15].map((a) => (
        <Label key={a} x={ax(a)} y={600} text={`${a}`} size={48} />
      ))}
      <Label x={ax(6)} y={440} text="open" size={56} fill="#2FA04A" opacity={draw} />
      <Label x={ax(13.5)} y={440} text="closing…" size={56} fill={RED} opacity={ip(t, [0.45 * d, 0.5 * d], [0, 1])} />
      {t > 0.6 * d ? (
        <g>
          <path d={`M ${ax(15)} 700 L ${ax(15)} 560`} stroke={RED} strokeWidth={6} />
          <Pop t={t} from={0.6 * d} x={ax(15) - 40} y={760} text="him: 15" size={64} fill={RED} />
        </g>
      ) : null}
      <Pop t={t} from={c2 + 20} x={760} y={800} text="0 words?" size={90} fill={RED} />
    </Svg>
  );
};

// ============ 19. TAG #7 ============
const S19: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 206;
  const c3 = 465;
  if (t < c2) {
    const z = ip(t, [0.08 * d, 0.25 * d], [0, 1], ease);
    const ex = MOM_X - 8 * MOM_S;
    const ey = GROUND - 288 * MOM_S;
    return (
      <ZoomTo p={z} k={3.2} x={ex} y={ey}>
        <Svg t={t}>
          <Jungle t={t} mist={0.6} />
          <Mom t={t} />
          <Hero t={t} abs={abs} x={860} brow={0.3} />
          <Researcher t={t} x={300} tint={DR_LEE} hair brow={0.6} />
          {t > 0.25 * d ? (
            <g>
              <circle cx={ex} cy={ey} r={20} fill="none" stroke={RED} strokeWidth={3} strokeDasharray="8 5" />
              <Pop t={t} from={0.28 * d} x={ex + 36} y={ey - 20} text="#7" size={30} fill={RED} />
            </g>
          ) : null}
        </Svg>
      </ZoomTo>
    );
  }
  if (t < c3) {
    const k = ip(t, [c2, c2 + 12], [1.3, 1]);
    const yr = 1.25;
    const lx = 760;
    return (
      <AbsoluteFill style={{ filter: "sepia(0.7)" }}>
        <Svg t={t}>
          <rect width={W} height={H} fill="#EFE3C8" />
          <g transform={`translate(960 540) scale(${k}) translate(-960 -540)`}>
            <rect x={260} y={150} width={1400} height={760} fill="#FBF6EA" stroke={INK} strokeWidth={6} />
            {Array.from({ length: 9 }, (_, i) => (
              <line key={i} x1={320 + i * 160} y1={300} x2={320 + i * 160} y2={GROUND - 40} stroke={INK} strokeWidth={3} opacity={0.4} />
            ))}
            <line x1={300} y1={GROUND - 40} x2={1620} y2={GROUND - 40} stroke={INK} strokeWidth={3} />
            <Character x={lx} y={GROUND - 40} t={t} scale={yr} facing={1} tint={DR_LEE} hair brow={-0.2} mouth={0.7} hands={signHands(Math.floor(t / 30) % 2 ? "lips" : "hello", lx, GROUND - 40, yr, 1, t)} />
            <Gorilla x={1160} floor={GROUND - 40} t={t} s={0.55} facing={-1} pose="sit" tag hands={Math.floor(t / 30) % 2 ? [null, [70, -270]] : [null, [110, -380]]} />
            <Label x={960} y={240} text="20 YEARS AGO: the sanctuary" size={64} />
          </g>
          <Pop t={t} from={c2 + 0.55 * (c3 - c2)} x={1450} y={330} text="hundreds of signs" size={64} fill={RED} />
        </Svg>
      </AbsoluteFill>
    );
  }
  const walk = ip(t, [c3, d], [0, 1]);
  return (
    <AbsoluteFill style={{ filter: "sepia(0.7)" }}>
      <Svg t={t}>
        <Jungle t={t} mist={0.9} />
        <Gorilla x={lerp(900, 1700, walk)} floor={GROUND} t={t} s={0.6} walk={1} tag />
        <Label x={760} y={300} text="#7: RELEASED" size={80} />
        <Pop t={t} from={c3 + 0.5 * (d - c3)} x={760} y={390} text="never seen again" size={60} fill={RED} />
      </Svg>
    </AbsoluteFill>
  );
};

// ============ 20. HELLO ============
const S20: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 118;
  const hx = 1000;
  const hs = heroS(15);
  const s2 = t - c2;
  const rest = d - c2;
  const heroSign: Sign | null = t < c2 + 5 ? null : s2 < 0.25 * rest ? "hello" : s2 < 0.5 * rest ? "friend" : s2 < 0.72 * rest ? "point" : "chin";
  const k = ip(t, [0, d], [1, 1.15]);
  return (
    <PushIn k={k} ox={900} oy={620}>
      <Svg t={t}>
        <Jungle t={t} mist={0.5} />
        <Mom t={t} x={1450} brow={0.2} />
        <Researcher t={t} x={520} tint={DR_LEE} hair pose="squat" squat={0.35} brow={0.4} mouth={0.3} hands={signHands("hello", 520, GROUND, 1.25, 1, t)} />
        <Hero t={t} abs={abs} x={hx} facing={-1} brow={heroSign ? -0.1 : 0.7} mouth={heroSign ? 0.4 : 0} hands={heroSign ? (heroSign === "point" ? signHands("point", hx, GROUND, hs, 1, t) : signHands(heroSign, hx, GROUND, hs, -1, t)) : undefined} headRot={heroSign === "point" ? 0 : 0} />
        <SignWord t={t} from={0.1 * d} until={c2 + 10} x={520} y={250} text="hello" />
        <SignWord t={t} from={c2 + 5} until={c2 + 0.25 * rest} x={hx} y={250} text="hello" />
        <SignWord t={t} from={c2 + 0.25 * rest} until={c2 + 0.5 * rest} x={hx} y={250} text="friend?" />
        <SignWord t={t} from={c2 + 0.72 * rest} x={hx} y={250} text="MOTHER" size={84} />
      </Svg>
    </PushIn>
  );
};

// ============ 21. SHE TAUGHT HIM ============
const S21: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 235;
  const chain = ["humans", "#7", "him"];
  return (
    <Svg t={t}>
      <Jungle t={t} mist={0.3} />
      <Glow id="sun21" cx={960} cy={150} r={700} color="#F2C14E" intensity={ip(t, [c2, d], [0.3, 0.7])} />
      <Mom t={t} x={1300} brow={0} hands={Math.floor(t / 28) % 2 ? [null, [70, -270]] : [[78, -200], [92, -205]]} />
      <Hero t={t} abs={abs} x={820} brow={-0.2} mouth={0.7} hands={signHands(Math.floor(t / 28) % 2 ? "lips" : "fists", 820, GROUND, heroS(15), 1, t)} />
      {chain.map((w, i) => (
        <g key={w}>
          <Pop t={t} from={0.12 * d + i * 0.15 * d} x={560 + i * 400} y={260} text={w} size={72} fill={i === 2 ? RED : INK} />
          {i < 2 && t > 0.12 * d + i * 0.15 * d + 15 ? <Label x={760 + i * 400} y={260} text="→" size={72} /> : null}
        </g>
      ))}
      <Pop t={t} from={0.62 * d} x={960} y={380} text="SHE TAUGHT HIM." size={90} />
    </Svg>
  );
};

// ============ 22. BOTH ============
const S22: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 171;
  const hs = heroS(15);
  const hx = 960;
  const s2 = t - c2;
  const rest = d - c2;
  const bothT = c2 + 0.5 * rest;
  if (t < c2) {
    const look = t < 0.45 * c2 ? 0 : t < 0.7 * c2 ? -1 : 1;
    return (
      <Svg t={t}>
        <Jungle t={t} mist={0.4} night={0.2} />
        <Tent x={260} floor={GROUND} lamp={1} />
        <Researcher t={t} x={560} tint={DR_LEE} hair brow={0.2} mouth={0.4} hands={signHands("come", 560, GROUND, 1.25, 1, t)} />
        <Hero t={t} abs={abs} x={hx} facing={look >= 0 ? (look === 1 ? 1 : -1) : -1} brow={0.5} mouth={0} />
        <Mom t={t} x={1400} />
        <SignWord t={t} from={0.1 * c2} until={0.45 * c2} x={560} y={260} text="come with us?" size={56} />
      </Svg>
    );
  }
  if (t < bothT + 0.25 * rest) {
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <Jungle t={t} mist={0.4} night={0.25} />
          <Tent x={260} floor={GROUND} lamp={1} />
          <Researcher t={t} x={560} tint={DR_LEE} hair brow={0.3} mouth={0.2} />
          <Mom t={t} x={1150} hands={s2 < 0.25 * rest ? [null, [-20, -330]] : [null, [160, -230]]} />
          <Hero t={t} abs={abs} x={hx} facing={1} brow={t > bothT ? -0.3 : 0.6} mouth={t > bothT ? 0.8 : 0} hands={t > bothT ? signHands("both", hx, GROUND, hs, 1, t) : undefined} />
          <SignWord t={t} from={c2 + 0.25 * rest} until={bothT} x={1150} y={250} text="go" />
          <SignWord t={t} from={bothT} x={hx} y={230} text="BOTH" size={110} />
        </Svg>
        <At from={bothT}>
          <Flash />
        </At>
      </AbsoluteFill>
    );
  }
  const walk = ip(t, [bothT + 0.25 * rest, d], [0, 1]);
  return (
    <PushIn k={ip(t, [bothT + 0.25 * rest, d], [1, 1.1])} ox={960} oy={700}>
      <Svg t={t}>
        <rect width={W} height={H} fill="#F7E3C0" opacity={0.6} />
        <Jungle t={t} mist={0.3} night={0.15} />
        <Glow id="sunset" cx={960} cy={GROUND - 300} r={700} color="#F2B33D" intensity={0.6} />
        <Tent x={200} floor={GROUND} lamp={1} />
        <Gorilla x={1700} floor={GROUND} t={t} s={MOM_S} tag facing={-1} pose="sit" />
        <path d={`M 360 ${GROUND + 30} Q 960 ${GROUND + 60} 1560 ${GROUND + 30}`} stroke={INK} strokeWidth={3} strokeDasharray="16 12" fill="none" />
        <Hero t={t} abs={abs} x={lerp(700, 1120, walk)} pose="walk" walkPhase={t * 0.3} brow={-0.2} mouth={0.8} />
      </Svg>
    </PushIn>
  );
};

// ---------------- counters ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01],
  ["s02-flood", S02],
  ["s03-found", S03],
  ["s04-silverback", S04],
  ["s05-carry", S05],
  ["s06-food", S06],
  ["s07-cloth", S07],
  ["s08-nests", S08],
  ["s09-signs", S09],
  ["s10-knuckles", S10],
  ["s11-weak", S11],
  ["s12-leopard", S12],
  ["s13-fever", S13],
  ["s14-hands", S14],
  ["s15-spring", S15],
  ["s16-snares", S16],
  ["s17-camera", S17],
  ["s18-window", S18],
  ["s19-tag", S19],
  ["s20-hello", S20],
  ["s21-taught", S21],
  ["s22-both", S22],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f >= TITLE.from) return null;
  let age = 15;
  let from = 0;
  for (const [id] of ORDER) {
    if (f >= SC[id].from && META[id].age !== age) {
      age = META[id].age;
      from = SC[id].from;
    }
  }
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
      AGE {age}
    </div>
  );
};

// ---------------- sound ----------------
const WORD = "HANDS";
const DARK_FROM = SC["s11-weak"].from;
const DARK_TO = SC["s14-hands"].from;
const droneVolume = (abs: number) => interpolate(abs, [DARK_FROM - 60, DARK_FROM, DARK_TO - 30, DARK_TO + 30], [0, 0.14, 0.2, 0], clamp);
const jungleVolume = (abs: number) =>
  interpolate(
    abs,
    [0, SC["s02-flood"].from - 10, SC["s02-flood"].from, SC["s03-found"].from, SC["s03-found"].from + 20, SC["s12-leopard"].from, SC["s12-leopard"].from + 10, SC["s14-hands"].from, SC["s14-hands"].from + 20, SC["s18-window"].from, SC["s18-window"].from + 10, SC["s20-hello"].from, SC["s20-hello"].from + 20, TITLE.from - 20, TITLE.from],
    [0.12, 0.12, 0, 0, 0.12, 0.12, 0.04, 0.04, 0.12, 0.12, 0, 0, 0.12, 0.12, 0],
    clamp,
  );
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) => (META[id].sfx ?? []).filter(([, , v]) => v > 0).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={at(id, x)} src={sfx(name)} volume={vol} />));
  const drones = Array.from({ length: Math.ceil((DARK_TO + 60 - DARK_FROM) / 300) + 1 }, (_, i) => DARK_FROM - 60 + i * 300);
  const beds = Array.from({ length: Math.ceil(TITLE.from / 240) }, (_, i) => i * 240);
  return (
    <>
      <VoiceTrack manifest={VO} />
      {beds.map((s) => (
        <Audio key={`bed-${s}`} name="Jungle" from={s} src={sfx("jungle")} durationInFrames={240} volume={(f) => jungleVolume(s + f)} />
      ))}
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
        <TitleCard word={WORD} line1="She gave him the words humans gave her." line2="Some languages don't need a voice." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const RaisedByApes: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
