// "What If You Were Raised by Lions?"  —  word: PRIDE
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist: the village found lion tracks the night he vanished and blamed lions. In truth hyenas took him
// and a lioness saved him. His sister, now leading the hunters, recognises the red bead anklet she tied on him.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Acacia, Defs, FenceLights, Glow, Hyena, Lion, LionProps, Savanna, ThornBush, Torch } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const LIONS_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const SIS = "#C7A6E0"; // his sister (lavender pencil)
const CREW = "#9CC3A6";
const MAMA_S = 0.95;

// ---------------- per-scene data ----------------
type Cue = [number, string, number];
type Meta = { age: number; sfx?: Cue[] };
const steps = (from: number, to: number, n: number, name = "step", vol = 0.15): Cue[] => Array.from({ length: n }, (_, i) => [from + ((to - from) * i) / Math.max(1, n - 1), name, vol] as Cue);
const META: Record<string, Meta> = {
  "s01-hook": { age: 12, sfx: [[0, "lionroar", 0.35], [0.1, "pop", 0.4], [0.18, "pop", 0.4], [0.3, "fire", 0.2], [0.55, "fire", 0.2], [0.8, "whoosh", 0.3]] },
  "s02-village": { age: 2, sfx: [[0.05, "chirp", 0.2], [0.3, "pop", 0.3], [0.6, "whoosh", 0.25], ...steps(0.62, 0.9, 6, "rustle", 0.12), [0.9, "groan", 0.15]] },
  "s03-tracks": { age: 2, sfx: [[0.05, "chirp", 0.2], [0.2, "pop", 0.35], [0.3, "gasp", 0.25], [0.6, "heartbeat", 0.2]] },
  "s04-cubs": { age: 2, sfx: [[0.1, "snore", 0.2], [0.35, "pop", 0.4], [0.7, "snore", 0.15]] },
  "s05-creche": { age: 3, sfx: [[0.1, "pop", 0.35], [0.3, "squeak", 0.2], [0.5, "squeak", 0.2], [0.75, "pop", 0.3]] },
  "s06-sleep": { age: 4, sfx: [[0.05, "snore", 0.25], [0.2, "pop", 0.35], [0.3, "snore", 0.2], [0.45, "clocktick", 0.25], [0.6, "snore", 0.2], [0.8, "pop", 0.35]] },
  "s07-food": { age: 5, sfx: [[0.05, "chomp", 0.35], [0.15, "chomp", 0.3], [0.25, "pop", 0.35], [0.45, "pop", 0.3], [0.62, "groan", 0.3], [0.8, "pop", 0.3], [0.9, "pop", 0.3]] },
  "s08-night": { age: 6, sfx: [[0.1, "pop", 0.35], [0.4, "rustle", 0.15], [0.5, "rustle", 0.15], [0.66, "hyena", 0.3], [0.8, "cackle", 0.3]] },
  "s09-prey": { age: 7, sfx: [[0.1, "growl", 0.2], [0.25, "thud", 0.25], [0.4, "hurt", 0.25], [0.65, "whoosh", 0.55]] },
  "s10-takeover": { age: 8, sfx: [[0.03, "lionroar", 0.45], [0.2, "hit", 0.3], [0.25, "growl", 0.35], [0.45, "lionroar", 0.3], [0.6, "pop", 0.35], [0.8, "whoosh", 0.3]] },
  "s11-climb": { age: 8, sfx: [[0.1, "rustle", 0.25], [0.35, "growl", 0.3], [0.5, "heartbeat", 0.3], [0.68, "whoosh", 0.3], [0.72, "creak", 0.3], [0.8, "lionroar", 0.35]] },
  "s12-low": { age: 9, sfx: [[0.05, "wind", 0.2], [0.35, "pop", 0.35], [0.55, "groan", 0.2], [0.84, "whoosh", 0.55]] },
  "s13-hyenas": { age: 10, sfx: [[0.05, "drip", 0.25], [0.2, "pop", 0.35], [0.45, "cackle", 0.35], [0.55, "hyena", 0.3], [0.62, "whoosh", 0.3], [0.7, "thud", 0.3], [0.75, "pop", 0.4]] },
  "s14-fire": { age: 11, sfx: [[0.05, "rustle", 0.25], [0.2, "boom", 0.3], [0.25, "fire", 0.35], [0.45, "fire", 0.3], [0.55, "hyena", 0.2], [0.8, "pop", 0.35]] },
  "s15-lookout": { age: 12, sfx: [[0.1, "creak", 0.25], [0.3, "pop", 0.3], [0.45, "lionroar", 0.2], ...steps(0.5, 0.75, 5, "rustle", 0.12), [0.82, "warm", 0.18]] },
  "s16-cattle": { age: 12, sfx: [[0.05, "lionroar", 0.3], [0.1, "groan", 0.2], [0.25, "pop", 0.35], [0.5, "pop", 0.3], [0.75, "gasp", 0.25]] },
  "s17-hunter": { age: 12, sfx: [[0.05, "fire", 0.25], [0.2, "pop", 0.35], [0.6, "whoosh", 0.3], [0.65, "heartbeat", 0.2]] },
  "s18-standoff": { age: 12, sfx: [[0.02, "fire", 0.25], [0.15, "growl", 0.25], [0.3, "whoosh", 0.45], [0.33, "thud", 0.3], [0.6, "heartbeat", 0.3], [0.62, "ping", 0.3]] },
  "s19-truth": { age: 12, sfx: [[0.03, "whoosh", 0.3], [0.1, "cackle", 0.35], [0.2, "hyena", 0.3], [0.42, "lionroar", 0.4], [0.45, "whoosh", 0.35], [0.5, "cackle", 0.2], [0.72, "pop", 0.35], [0.85, "warm", 0.18]] },
  "s20-spear": { age: 12, sfx: [[0.05, "thud", 0.45], [0.3, "gasp", 0.2], [0.6, "pop", 0.3], [0.8, "warm", 0.2]] },
  "s21-lights": { age: 12, sfx: [[0.1, "click", 0.4], [0.15, "bleep", 0.2], [0.35, "bleep", 0.2], [0.55, "bleep", 0.2], [0.6, "pop", 0.35], [0.85, "chime", 0.25]] },
  "s22-end": { age: 12, sfx: [[0.1, "snore", 0.15], [0.3, "pop", 0.25], [0.55, "chirp", 0.2], ...steps(0.6, 0.8, 5, "step", 0.15), [0.82, "lionroar", 0.4], [0.9, "warm", 0.2]] },
};
const at = (id: string, x: number) => SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x);
const ORDER_IDS = Object.keys(META);
const ageAt = (abs: number) => {
  let a = 12;
  for (const id of ORDER_IDS) if (abs >= SC[id].from) a = META[id].age;
  return a;
};
const heroS = (age: number) => [0.5, 0.52, 0.56, 0.62, 0.68, 0.74, 0.8, 0.85, 0.9, 0.95, 1.0, 1.05, 1.12][Math.max(0, Math.min(12, age))];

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
  scratches?: number;
};
const Hero: React.FC<HP> = (p) => (
  <Character
    x={p.x}
    y={p.y ?? GROUND}
    t={p.t}
    pose={p.pose ?? "idle"}
    walkPhase={p.walkPhase}
    scale={p.scale ?? heroS(ageAt(p.abs))}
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
    injury={p.flush || p.scratches ? { flush: p.flush, plasters: 0 } : undefined}
    item="anklet"
  />
);
const Sister: React.FC<{ t: number; x: number; y?: number; s?: number; facing?: 1 | -1; pose?: Pose; squat?: number; hands?: [Pt | null, Pt | null]; brow?: number; mouth?: number; mouthOpen?: number; walkPhase?: number; eyesClosed?: boolean }> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} scale={p.s ?? 1.3} facing={p.facing ?? 1} tint={SIS} hair pose={p.pose ?? "idle"} squat={p.squat} hands={p.hands} brow={p.brow ?? 0} mouth={p.mouth ?? 0} mouthOpen={p.mouthOpen} walkPhase={p.walkPhase} eyesClosed={p.eyesClosed} />
);
const Villager: React.FC<{ t: number; x: number; s?: number; facing?: 1 | -1; brow?: number; mouth?: number; hands?: [Pt | null, Pt | null]; mouthOpen?: number }> = (p) => (
  <Character x={p.x} y={GROUND} t={p.t} scale={p.s ?? 1.25} facing={p.facing ?? 1} tint={CREW} brow={p.brow ?? 0.3} mouth={p.mouth ?? -0.2} hands={p.hands} mouthOpen={p.mouthOpen} />
);
// the lioness who raised him (wounded from age 9)
const Mama: React.FC<Omit<LionProps, "floor"> & { floor?: number; abs: number }> = ({ abs, ...p }) => <Lion floor={p.floor ?? GROUND} s={p.s ?? MAMA_S} wounded={abs >= SC["s12-low"].from} {...p} />;
const Shadow: React.FC<{ t: number; x: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={facing} />
  </g>
);
const Goat: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; walk?: number }> = ({ x, floor, t, s = 1, facing = 1, walk = 0 }) => {
  const sw = Math.sin(t * 0.4) * 14 * walk;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`}>
      {[-40 + sw, -24 - sw, 30 + sw, 46 - sw].map((lx, i) => (
        <line key={i} x1={lx < 0 ? -32 : 38} y1={-60} x2={lx} y2={0} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      ))}
      <ellipse cx={0} cy={-76} rx={62} ry={32} fill="#FBFAF6" stroke={INK} strokeWidth={3.5} />
      <path d="M -60 -86 q -16 -8 -14 -24" stroke={INK} strokeWidth={4} fill="none" />
      <ellipse cx={70} cy={-104} rx={24} ry={18} fill="#FBFAF6" stroke={INK} strokeWidth={3.5} />
      <path d="M 62 -120 q -6 -22 -22 -24 M 70 -120 q 2 -20 -10 -28" stroke={INK} strokeWidth={4} fill="none" />
      <circle cx={78} cy={-108} r={3} fill={INK} />
      <path d="M 84 -90 l 0 14" stroke={INK} strokeWidth={3} />
    </g>
  );
};
const Cow: React.FC<{ x: number; floor: number; s?: number; facing?: 1 | -1 }> = ({ x, floor, s = 1, facing = 1 }) => (
  <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`}>
    {[-60, -36, 50, 74].map((lx, i) => (
      <line key={i} x1={lx} y1={-70} x2={lx} y2={0} stroke={INK} strokeWidth={12} strokeLinecap="round" />
    ))}
    <ellipse cx={0} cy={-100} rx={100} ry={44} fill="#ECE5D6" stroke={INK} strokeWidth={3.5} />
    <ellipse cx={-30} cy={-110} rx={26} ry={18} fill="#5A4A3A" opacity={0.6} />
    <ellipse cx={110} cy={-110} rx={30} ry={24} fill="#ECE5D6" stroke={INK} strokeWidth={3.5} />
    <path d="M 96 -132 q -10 -26 -36 -26 M 120 -132 q 10 -26 36 -26" stroke={INK} strokeWidth={5} fill="none" />
    <circle cx={120} cy={-114} r={3.5} fill={INK} />
  </g>
);
const Hut: React.FC<{ x: number; floor: number; s?: number }> = ({ x, floor, s = 1 }) => (
  <g transform={`translate(${x} ${floor}) scale(${s})`}>
    <path d="M -110 0 L -110 -110 Q 0 -140 110 -110 L 110 0 Z" fill="#E8D9BC" stroke={INK} strokeWidth={4} />
    <path d="M -110 0 L -110 -110 Q 0 -140 110 -110 L 110 0 Z" fill="url(#hatchLight)" opacity={0.4} />
    <path d="M -140 -100 L 0 -230 L 140 -100 Z" fill="#E4CC9A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -140 -100 L 0 -230 L 140 -100 Z" fill="url(#hatch)" opacity={0.35} />
    <path d="M -24 0 L -24 -70 Q 0 -86 24 -70 L 24 0 Z" fill="#2A2A2A" />
  </g>
);
const Spear: React.FC<{ x: number; y: number; rot: number; len?: number }> = ({ x, y, rot, len = 360 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <line x1={-len / 2} y1={0} x2={len / 2} y2={0} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <line x1={-len / 2} y1={0} x2={len / 2} y2={0} stroke="#B98C52" strokeWidth={5} strokeLinecap="round" />
    <path d={`M ${len / 2} -12 L ${len / 2 + 46} 0 L ${len / 2} 12 Z`} fill="#C4CCD2" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);
const Prints: React.FC<{ x0: number; x1: number; y: number; n?: number; kind?: "lion" | "hyena"; opacity?: number; s?: number }> = ({ x0, x1, y, n = 6, kind = "lion", opacity = 1, s = 1 }) => (
  <g opacity={opacity}>
    {Array.from({ length: n }, (_, i) => {
      const px = lerp(x0, x1, i / Math.max(1, n - 1));
      const py = y + (i % 2) * 40 * s;
      const r = (kind === "lion" ? 22 : 14) * s;
      return (
        <g key={i}>
          <ellipse cx={px} cy={py} rx={r} ry={r * 0.8} fill="#5A4A3A" opacity={0.7} />
          {[-1.4, -0.5, 0.5, 1.4].map((k) => (
            <circle key={k} cx={px + k * r * 0.75} cy={py - r * 1.25 + Math.abs(k) * r * 0.2} r={r * 0.34} fill="#5A4A3A" opacity={0.7} />
          ))}
        </g>
      );
    })}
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
const At: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => (
  <Sequence from={Math.round(from)} layout="none">
    {children}
  </Sequence>
);
const Sepia: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ filter: "sepia(0.7)" }}>{children}</AbsoluteFill>;
type SP = { t: number; d: number; abs: number };

// ============ 1. HOOK ============
const RIDGE = GROUND - 120;
const Ridge: React.FC<{ day?: boolean }> = ({ day }) => <path d={`M 700 ${H} L 700 ${RIDGE + 40} Q 900 ${RIDGE} 1300 ${RIDGE} L ${W} ${RIDGE} L ${W} ${H} Z`} fill={day ? "#E4D6B8" : "#3A3A44"} opacity={day ? 1 : 0.6} stroke={INK} strokeWidth={3} />;
const S01: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 81;
  const k = ip(t, [c2, d], [1, 1.18]);
  const torchX = (i: number) => ip(t, [0, d], [-200, 280]) + i * 70;
  const hs = heroS(12);
  return (
    <PushIn k={k} ox={1180} oy={RIDGE - 120}>
      <Svg t={t}>
        <Savanna t={t} night={0.92} moon trees={1} />
        <Ridge />
        {Array.from({ length: 8 }, (_, i) => (
          <Torch key={i} x={torchX(i)} y={GROUND - 20 - (i % 2) * 30} t={t + i * 7} s={0.6} id="h" />
        ))}
        <Lion x={1520} floor={RIDGE} t={t} s={0.85} facing={-1} lie eyesGlow />
        <Lion x={1780} floor={RIDGE} t={t} s={0.8} facing={-1} eyesGlow phase={2} />
        <Lion x={1350} floor={RIDGE} t={t} s={0.75} facing={-1} eyesGlow phase={4} headDown={0.2} />
        <Hero t={t} abs={abs} x={1130} y={RIDGE} pose="squat" squat={0.45} facing={-1} brow={-0.6} mouth={-0.2} />
        <Pop t={t} from={30} x={380} y={420} text="20 hunters" size={76} fill="#FFE14D" />
        <Pop t={t} from={58} x={1130} y={RIDGE - 300 * hs - 50} text="1 boy" size={76} fill="#FFE14D" />
      </Svg>
    </PushIn>
  );
};

// ============ 2. THE VILLAGE ============
const S02: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 230;
  const ts = heroS(2);
  if (t < c2) {
    const kx = 900;
    return (
      <Svg t={t}>
        <Savanna t={t} dry={1} heat={0.6} trees={1} />
        <Hut x={300} floor={GROUND} s={1.2} />
        <Hut x={560} floor={GROUND} s={0.9} />
        <Goat x={1450} floor={GROUND} t={t} s={1.1} facing={-1} />
        <Hero t={t} abs={abs} x={kx + 40} scale={ts} brow={-0.2} mouth={0.8} />
        <Sister t={t} x={kx - 150} s={0.95} pose="squat" squat={0.7} brow={-0.1} mouth={0.6} hands={[[kx + 20, GROUND - 14], [kx + 46, GROUND - 18]]} />
        <Pop t={t} from={0.06 * d} x={1300} y={300} text="DROUGHT" size={84} fill={RED} />
        {t > 0.35 * d ? (
          <g>
            <circle cx={kx + 54} cy={GROUND - 16} r={46} fill="none" stroke={RED} strokeWidth={4} strokeDasharray="10 6" />
            <Label x={kx + 54} y={GROUND - 80} text="red beads" size={50} fill={RED} />
          </g>
        ) : null}
      </Svg>
    );
  }
  const s2 = t - c2;
  const rest = d - c2;
  const kx = ip(s2, [0, rest], [700, 1700]);
  return (
    <Svg t={t}>
      <Savanna t={t} night={0.88} moon trees={1} />
      <Hut x={250} floor={GROUND} s={1.1} />
      <Glow id="hut2" cx={250} cy={GROUND - 60} r={180} color="#F2B33D" intensity={0.5} />
      <Goat x={kx + 260} floor={GROUND} t={t} s={1} walk={1} />
      <Hero t={t} abs={abs} x={kx} scale={ts} pose="walk" walkPhase={t * 0.4} brow={-0.2} mouth={0.6} />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M ${i * 200 + 40} ${GROUND + 6} q 6 -60 -6 -120 M ${i * 200 + 56} ${GROUND + 6} q 10 -70 20 -130`} stroke={INK} strokeWidth={4} fill="none" />
      ))}
    </Svg>
  );
};

// ============ 3. TRACKS ============
const S03: React.FC<SP> = ({ t, d }) => {
  const c2 = 125;
  if (t < c2) {
    return (
      <PushIn k={ip(t, [0, c2], [1, 1.12])} ox={960} oy={GROUND + 60}>
        <Svg t={t}>
          <Savanna t={t} dry={1} dusk={0.6} trees={0} />
          <Villager t={t} x={260} brow={0.8} />
          <Villager t={t} x={450} s={1.2} brow={0.6} />
          <Prints x0={600} x1={1700} y={GROUND + 70} n={7} opacity={ip(t, [0.1 * d, 0.2 * d], [0, 1])} />
          <Pop t={t} from={0.2 * d} x={1150} y={360} text="LION TRACKS" size={96} fill={RED} />
        </Svg>
      </PushIn>
    );
  }
  return (
    <PushIn k={ip(t, [c2, d], [1.05, 1.2])} ox={900} oy={500}>
      <Svg t={t}>
        <Savanna t={t} dry={1} dusk={0.5} trees={0} />
        <Prints x0={1000} x1={1500} y={GROUND + 60} n={3} />
        <Sister t={t} x={800} s={0.95} brow={-0.8} mouth={-0.6} eyesClosed={false} />
        <Label x={800} y={300} text="she never forgets" size={62} opacity={ip(t, [c2 + 30, c2 + 40], [0, 1])} />
      </Svg>
    </PushIn>
  );
};

// ============ 4. ASLEEP WITH THE CUBS ============
const S04: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 186;
  return (
    <PushIn k={ip(t, [0, d], [1, 1.1])} ox={960} oy={GROUND - 100}>
      <Svg t={t}>
        <Savanna t={t} trees={0} />
        <Acacia x={960} floor={GROUND} s={1.5} />
        <Mama abs={abs} x={1300} t={t} facing={-1} lie />
        <Lion x={700} floor={GROUND} t={t} s={0.32} cub sleep phase={1} />
        <Lion x={1120} floor={GROUND} t={t} s={0.32} cub sleep facing={-1} phase={2} />
        <Hero t={t} abs={abs} x={900} y={GROUND - 22} pose="lie" scale={heroS(2)} eyesClosed mouth={0.4} />
        <Lion x={1010} floor={GROUND + 6} t={t} s={0.3} cub sleep phase={3} />
        <Pop t={t} from={0.35 * d} x={960} y={330} text="?!" size={120} fill={RED} />
        {t > c2 ? <Label x={1450} y={360} text="not yet…" size={64} opacity={ip(t, [c2 + 10, c2 + 20], [0, 1])} /> : null}
      </Svg>
    </PushIn>
  );
};

// ============ 5. THE CRÈCHE ============
const S05: React.FC<SP> = ({ t, d, abs }) => {
  const c3 = 294;
  const cubX = (i: number) => 500 + ((t * 2 + i * 280) % 1000);
  return (
    <Svg t={t}>
      <Savanna t={t} />
      <Lion x={380} floor={GROUND} t={t} s={0.85} lie />
      <Lion x={1500} floor={GROUND} t={t} s={0.85} lie facing={-1} phase={2} />
      {[0, 1, 2].map((i) => (
        <Lion key={i} x={cubX(i)} floor={GROUND} t={t} s={0.3} cub walk={1} phase={i} facing={i % 2 ? 1 : -1} />
      ))}
      <Mama abs={abs} x={1000} t={t} lie facing={-1} headDown={t > c3 ? 0 : 0.1} />
      <Hero t={t} abs={abs} x={760} brow={0} mouth={0.5} />
      <Pop t={t} from={0.06 * d} x={960} y={250} text="the CRÈCHE" size={84} />
      <Pop t={t} from={0.35 * d} x={960} y={340} text="any mother, any cub" size={60} />
      {t > c3 ? (
        <g>
          <path d={`M ${1000 - 190 * MAMA_S} ${GROUND - 120} L 800 ${GROUND - 220}`} stroke={RED} strokeWidth={4} strokeDasharray="12 10" />
          <Pop t={t} from={c3 + 10} x={1150} y={GROUND - 260} text="her" size={70} fill={RED} />
        </g>
      ) : null}
    </Svg>
  );
};

// ============ 6. 20 HOURS OF SLEEP ============
const S06: React.FC<SP> = ({ t, d, abs }) => {
  const c3 = 288;
  const hs = heroS(4);
  const fillK = ip(t, [0.1 * d, 0.45 * d], [0, 20 / 24]);
  if (t < c3) {
    return (
      <Svg t={t}>
        <Savanna t={t} heat={1} />
        <Lion x={600} floor={GROUND} t={t} s={0.85} sleep />
        <Lion x={950} floor={GROUND} t={t} s={0.85} sleep facing={-1} phase={2} />
        <Mama abs={abs} x={1300} t={t} sleep />
        <Hero t={t} abs={abs} x={1640} pose="squat" squat={0.6} brow={0.4} mouth={-0.3} />
        <g transform="translate(960 300)">
          <circle cx={0} cy={0} r={90} fill="#FBFAF6" stroke={INK} strokeWidth={5} />
          <path d={`M 0 0 L 0 -90 A 90 90 0 ${fillK > 0.5 ? 1 : 0} 1 ${Math.sin(fillK * Math.PI * 2) * 90} ${-Math.cos(fillK * Math.PI * 2) * 90} Z`} fill="#9CC3E6" stroke={INK} strokeWidth={3} />
          <Label x={0} y={150} text="20 HOURS / DAY" size={64} />
        </g>
        {[0, 1, 2].map((i) => (
          <Label key={i} x={700 + i * 330 + Math.sin(t * 0.05 + i) * 10} y={GROUND - 140 - ((t * 0.8 + i * 30) % 80)} text="z" size={50} opacity={0.7} />
        ))}
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <Savanna t={t} heat={1} trees={0} />
      <Acacia x={600} floor={GROUND} s={1.4} />
      <Lion x={560} floor={GROUND} t={t} s={0.85} lie phase={1} roar={0.25} />
      <Hero t={t} abs={abs} x={1250} brow={-0.2} mouth={0.4} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${1230 + i * 22} ${GROUND - 270 * hs + ((t * 2 + i * 14) % 50)} q -6 10 0 14 q 6 -4 0 -14 Z`} fill="#BFD8F0" stroke={INK} strokeWidth={2} />
      ))}
      <Pop t={t} from={c3 + 10} x={1000} y={330} text="lions overheat" size={60} />
      <Pop t={t} from={c3 + 60} x={1250} y={GROUND - 300 * hs - 60} text="you SWEAT" size={70} fill={RED} />
      <Pop t={t} from={c3 + 120} x={960} y={220} text="remember that." size={60} />
    </Svg>
  );
};

// ============ 7. FEAST OR FAMINE ============
const S07: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 193;
  const hs = heroS(5);
  if (t < c2) {
    return (
      <Svg t={t}>
        <Savanna t={t} />
        <ellipse cx={980} cy={GROUND - 30} rx={170} ry={46} fill="#C98A7A" stroke={INK} strokeWidth={4} />
        <Lion x={760} floor={GROUND} t={t} s={0.85} headDown={0.9} />
        <Lion x={1220} floor={GROUND} t={t} s={0.85} facing={-1} headDown={0.9} phase={2} />
        <Pop t={t} from={0.1 * d} x={980} y={300} text="40 KG" size={100} fill={RED} />
        <Hero t={t} abs={abs} x={1620} brow={0.6} mouth={-0.3} facing={-1} />
        <Pop t={t} from={0.4 * d} x={1620} y={GROUND - 300 * hs - 50} text="eats LAST" size={60} />
      </Svg>
    );
  }
  const part = Math.min(2, Math.floor(ip(t, [c2, d], [0, 2.999])));
  return (
    <Svg t={t}>
      <Savanna t={t} />
      <Hero t={t} abs={abs} x={900} brow={part === 0 ? 0.9 : -0.1} mouth={part === 0 ? -0.6 : 0.5} flush={part === 0 ? 0.6 : 0} hands={[null, [900 + 40 * hs, GROUND - 190 * hs]]} />
      <circle cx={900 + 40 * hs} cy={GROUND - 190 * hs} r={16} fill={part === 1 ? "#F2C14E" : part === 2 ? "#5A4A3A" : "#C98A7A"} stroke={INK} strokeWidth={3} />
      <Pop t={t} from={c2} x={1350} y={300} text="raw meat: sick" size={60} fill={RED} until={c2 + (d - c2) / 3} />
      <Pop t={t} from={c2 + (d - c2) / 3} x={1350} y={300} text="wild fruit" size={64} />
      <Pop t={t} from={c2 + (2 * (d - c2)) / 3} x={1350} y={380} text="termites" size={64} />
    </Svg>
  );
};

// ============ 8. NIGHT ============
const S08: React.FC<SP> = ({ t, abs }) => {
  const c2 = 139;
  const c3 = 252;
  const hs = heroS(6);
  if (t < c2) {
    return (
      <Svg t={t}>
        <Savanna t={t} night={0.6} moon />
        <Lion x={560} floor={GROUND} t={t} s={0.9} eyesGlow walk={0.6} />
        <rect x={960} y={0} width={960} height={H} fill="#05060A" opacity={0.88} />
        <line x1={960} y1={0} x2={960} y2={H} stroke={PAPER} strokeWidth={4} />
        <Hero t={t} abs={abs} x={1440} brow={0.8} mouth={-0.2} opacity={0.35} />
        <Label x={480} y={260} text="lion eyes" size={64} fill="#FFE14D" />
        <Label x={1440} y={260} text="your eyes" size={64} fill="#FFE14D" />
        <Pop t={t} from={0.25 * c2} x={480} y={350} text="x6 better" size={70} fill="#FFE14D" />
      </Svg>
    );
  }
  const scroll = (t - c2) * 3;
  return (
    <Svg t={t}>
      <Savanna t={t} night={0.9} moon scroll={scroll} />
      <Mama abs={abs} x={1100} t={t} walk={0.7} />
      <path d={`M ${1100 - 230 * MAMA_S} ${GROUND - 60} L ${1100 - 270 * MAMA_S} ${GROUND - 140 * hs}`} stroke={INK} strokeWidth={6} />
      <Hero t={t} abs={abs} x={760} pose="walk" walkPhase={t * 0.3} brow={0.6} mouth={-0.1} hands={[null, [1100 - 260 * MAMA_S, GROUND - 120 * hs]]} />
      {t > c3 ? (
        <g opacity={ip(t, [c3, c3 + 15], [0, 1])}>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <circle cx={1500 + i * 120} cy={GROUND - 120 - (i % 2) * 30} r={7} fill="#F2C14E" />
              <circle cx={1522 + i * 120} cy={GROUND - 120 - (i % 2) * 30} r={7} fill="#F2C14E" />
            </g>
          ))}
          <Label x={1600} y={GROUND - 220} text="hyenas…" size={60} fill="#FFE14D" />
        </g>
      ) : null}
      <Label x={760} y={260} text="hold the tail" size={60} fill="#FFE14D" opacity={ip(t, [c2 + 20, c2 + 30], [0, 1])} />
    </Svg>
  );
};

// ============ 9. YOU'RE PREY ============
const S09: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 184;
  const hs = heroS(7);
  const pounce = 0.22 * d;
  const knocked = t > pounce + 10;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Savanna t={t} night={t > c2 ? 0.3 : 0} />
        <Lion x={knocked ? 900 : ip(t, [0, pounce], [1400, 1000])} floor={GROUND} t={t} s={0.62} facing={-1} run={knocked ? 0 : 1} phase={1} />
        {knocked ? (
          <Hero t={t} abs={abs} x={640} y={GROUND - 16} pose="lie" brow={0.9} mouth={-0.4} />
        ) : (
          <Hero t={t} abs={abs} x={700} brow={0.3} mouth={0.3} />
        )}
        {knocked ? <path d={`M 600 ${GROUND - 70} l 30 -16 M 610 ${GROUND - 54} l 30 -16`} stroke={RED} strokeWidth={4} /> : null}
        <Pop t={t} from={0.05 * d} x={1300} y={300} text="by 2, they outweigh you" size={58} />
        {knocked ? <Pop t={t} from={pounce + 10} x={640} y={GROUND - 160} text="claws are claws" size={56} fill={RED} /> : null}
        {t > c2 ? <Shadow t={t} x={1500} s={ip(t, [c2, c2 + 20], [0.6, 1.3]) * hs} k={ip(t, [c2, c2 + 15], [0, 1])} /> : null}
      </Svg>
      <SText text="You're prey." from={c2 + 45} dur={d - c2 - 45} x={1500} y={150} />
    </AbsoluteFill>
  );
};

// ============ 10. TAKEOVER ============
const S10: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 177;
  const c3 = 313;
  if (t < c2) {
    const fight = ip(t, [0.15 * d, 0.3 * d], [0, 1]);
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <Savanna t={t} dusk={0.8} />
          <Lion x={ip(t, [0.3 * d, c2], [900, -400])} floor={GROUND} t={t} s={1.05} mane facing={t > 0.3 * d ? -1 : 1} run={t > 0.3 * d ? 1 : 0} fill="#D8CDB4" />
          <Lion x={lerp(1700, 1250, fight)} floor={GROUND} t={t} s={1.15} mane fierce roar={t < 0.15 * d ? 1 : 0.5} facing={-1} run={fight > 0 && fight < 1 ? 1 : 0} />
          <Lion x={lerp(2000, 1600, fight)} floor={GROUND} t={t} s={1.1} mane fierce facing={-1} run={fight > 0 && fight < 1 ? 1 : 0} phase={2} />
          <Pop t={t} from={0.05 * d} x={1450} y={240} text="2 NEW MALES" size={84} fill={RED} />
          <Pop t={t} from={0.35 * d} x={520} y={330} text="the old king: OUT" size={60} />
        </Svg>
        <At from={0.15 * d}>
          <Flash />
        </At>
      </AbsoluteFill>
    );
  }
  return (
    <Svg t={t}>
      <Savanna t={t} dusk={0.8} />
      <Lion x={1450} floor={GROUND} t={t} s={1.15} mane fierce facing={-1} walk={0.6} />
      {[0, 1, 2].map((i) => (
        <Lion key={i} x={ip(t, [c2, d], [800 - i * 150, 100 - i * 150])} floor={GROUND} t={t} s={0.3} cub run={1} facing={-1} phase={i} />
      ))}
      <Lion x={ip(t, [c3, d], [900, 300])} floor={GROUND} t={t} s={0.85} run={t > c3 ? 1 : 0} facing={-1} />
      <Pop t={t} from={c2 + 10} x={800} y={260} text="every cub that isn't theirs" size={60} fill={RED} />
      <Pop t={t} from={c3} x={800} y={350} text="nobody is safe" size={60} />
      {void abs}
    </Svg>
  );
};

// ============ 11. CLIMB ============
const S11: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 201;
  const hs = heroS(8);
  if (t < c2) {
    const near = ip(t, [0.2 * d, c2], [1700, 1250]);
    return (
      <Svg t={t}>
        <Savanna t={t} dusk={0.6} />
        <Hero t={t} abs={abs} x={700} pose="squat" squat={0.7} brow={1} mouth={-0.4} mouthOpen={0.3} />
        <ThornBush x={720} floor={GROUND} s={1.2} />
        <g transform={`translate(0 0)`}>
          <circle cx={690} cy={GROUND - 120} r={6} fill={INK} />
          <circle cx={720} cy={GROUND - 120} r={6} fill={INK} />
        </g>
        <Mama abs={abs} x={330} t={t} lie headDown={0.2} />
        <Lion x={near} floor={GROUND} t={t} s={1.1} mane facing={-1} walk={0.6} headDown={0.7} />
        <Label x={1100} y={GROUND - 340} text="sniff… sniff…" size={56} opacity={ip(t, [0.35 * d, 0.4 * d], [0, 1])} />
      </Svg>
    );
  }
  const up = ip(t, [c2, c2 + 40], [0, 1], ease);
  const branchY = GROUND - 420;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Savanna t={t} dusk={0.6} trees={0} />
        <Acacia x={900} floor={GROUND} s={1.6} />
        <Lion x={1150} floor={GROUND} t={t} s={1.1} mane fierce facing={-1} roar={t > c2 + 50 ? 1 : 0.3} />
        <Hero t={t} abs={abs} x={760} y={lerp(GROUND, branchY, up)} brow={0.8} mouth={-0.3} hands={up < 1 ? [[870, lerp(GROUND - 250 * hs, branchY - 260 * hs, up) - 30], [890, lerp(GROUND - 250 * hs, branchY - 260 * hs, up)]] : [[700, branchY - 280 * hs], [820, branchY - 290 * hs]]} />
        <Pop t={t} from={c2 + 50} x={500} y={300} text="no cub can climb" size={60} fill={RED} />
      </Svg>
    </AbsoluteFill>
  );
};

// ============ 12. LOW POINT ============
const S12: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 278;
  const hs = heroS(9);
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Savanna t={t} dry={1} heat={0.8} dusk={0.4} />
        <Mama abs={abs} x={1000} t={t} lie eyesClosed headDown={0.1} />
        <Hero t={t} abs={abs} x={700} pose="squat" squat={0.6} brow={1} mouth={-0.5} />
        <Pop t={t} from={0.35 * d} x={960} y={280} text="9 days, no food" size={70} fill={RED} />
        <Shadow t={t} x={1500} s={ip(t, [0, d], [1.6, 2.1]) * hs} />
      </Svg>
      <SText text="You'll die out here." from={c2 - 6} dur={d - c2 + 6} x={1450} y={120} />
    </AbsoluteFill>
  );
};

// ============ 13. HYENAS ============
const S13: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 196;
  const hs = heroS(10);
  if (t < c2) {
    return (
      <Svg t={t}>
        <Savanna t={t} heat={1} trees={0} />
        <Acacia x={500} floor={GROUND} s={1.4} />
        <Lion x={480} floor={GROUND} t={t} s={0.85} sleep />
        <Hero t={t} abs={abs} x={1250} brow={-0.4} mouth={0.3} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${1230 + i * 22} ${GROUND - 270 * hs + ((t * 2 + i * 14) % 50)} q -6 10 0 14 q 6 -4 0 -14 Z`} fill="#BFD8F0" stroke={INK} strokeWidth={2} />
        ))}
        <Pop t={t} from={0.15 * d} x={500} y={300} text="lions: knocked out" size={56} />
        <Pop t={t} from={0.25 * d} x={1250} y={GROUND - 300 * hs - 50} text="you: still moving" size={60} fill={RED} />
      </Svg>
    );
  }
  const big = t > c2 + 0.35 * (d - c2);
  const flee = ip(t, [c2 + 0.5 * (d - c2), d], [0, 1]);
  const hx = 760;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Savanna t={t} heat={1} />
        <ellipse cx={1200} cy={GROUND - 26} rx={150} ry={40} fill="#C98A7A" stroke={INK} strokeWidth={4} />
        <Hyena x={lerp(1050, 1500, flee)} floor={GROUND} t={t} s={0.9} facing={flee > 0 ? 1 : -1} run={flee > 0 ? 1 : 0} cower={big ? 0.7 : 0} laugh={big ? 0 : 1} />
        <Hyena x={lerp(1400, 1850, flee)} floor={GROUND} t={t} s={0.85} facing={flee > 0 ? 1 : -1} run={flee > 0 ? 1 : 0} cower={big ? 0.6 : 0} laugh={big ? 0 : 0.6} phase={2} />
        <Hero t={t} abs={abs} x={hx} squash={big ? 1.08 : 1} brow={-0.8} mouth={-0.2} mouthOpen={big ? 0.9 : 0} hands={big ? [[hx - 170 * hs, GROUND - 330 * hs], [hx + 170 * hs, GROUND - 340 * hs]] : undefined} />
        {big ? <Pop t={t} from={c2 + 0.35 * (d - c2)} x={hx} y={GROUND - 380 * hs - 40} text="LOOK HUGE" size={80} fill={RED} rot={-5} /> : null}
      </Svg>
      {big ? (
        <At from={c2 + 0.35 * (d - c2)}>
          <SpeedLines cx={hx} cy={GROUND - 200} />
        </At>
      ) : null}
    </AbsoluteFill>
  );
};

// ============ 14. FIRE ============
const S14: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 60;
  const c3 = 245;
  const hs = heroS(11);
  if (t < c2) {
    return (
      <Svg t={t}>
        <Savanna t={t} dusk={0.5} />
        <Mama abs={abs} x={1250} t={t} lie headDown={0.4} facing={-1} />
        <Hero t={t} abs={abs} x={ip(t, [0, c2], [600, 880])} pose="walk" walkPhase={t * 0.3} brow={-0.6} mouth={0} hands={[null, [ip(t, [0, c2], [600, 880]) + 90 * hs, GROUND - 60]]} />
        <ellipse cx={ip(t, [0, c2], [600, 880]) + 130 * hs} cy={GROUND - 24} rx={60} ry={24} fill="#C98A7A" stroke={INK} strokeWidth={3} />
      </Svg>
    );
  }
  const hx = 900;
  const n = Math.round(ip(t, [c3, d], [1, 23]));
  return (
    <Svg t={t}>
      <Savanna t={t} night={0.85} />
      <Glow id="grassfire" cx={300} cy={GROUND - 40} r={420} color="#F2B33D" intensity={0.6} />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M ${80 + i * 60} ${GROUND} q ${-10 + Math.sin(t * 0.5 + i) * 8} -60 ${6} ${-100 - (i % 3) * 30} q 16 50 10 100 Z`} fill="#F2B33D" stroke={INK} strokeWidth={2} />
      ))}
      <Mama abs={abs} x={1250} t={t} lie facing={-1} />
      <Hero t={t} abs={abs} x={hx} brow={-0.6} mouth={0.2} hands={[null, [hx + 90 * hs, GROUND - 220 * hs]]} />
      <Torch x={hx + 96 * hs} y={GROUND - 260 * hs} t={t} s={0.7} rot={12} id="branch" />
      {[0, 1].map((i) => (
        <g key={i} opacity={ip(t, [c2 + 40, c2 + 120], [1, 0])}>
          <circle cx={1600 + i * 120 + ip(t, [c2 + 40, c2 + 120], [0, 200])} cy={GROUND - 110} r={7} fill="#F2C14E" />
          <circle cx={1622 + i * 120 + ip(t, [c2 + 40, c2 + 120], [0, 200])} cy={GROUND - 110} r={7} fill="#F2C14E" />
        </g>
      ))}
      {t > c3 ? <Label x={500} y={300} text={`x${n} meals`} size={84} fill="#FFE14D" /> : null}
    </Svg>
  );
};

// ============ 15. LOOKOUT ============
const S15: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 223;
  const hs = heroS(12);
  const branchY = GROUND - 420;
  const move = ip(t, [0.4 * d, d], [0, 1]);
  return (
    <Svg t={t}>
      <Savanna t={t} />
      <Acacia x={500} floor={GROUND} s={1.6} />
      <Hero t={t} abs={abs} x={560} y={branchY} brow={-0.5} mouth={0.4} hands={[null, [560 + 180 * hs, branchY - 240 * hs]]} />
      <Pop t={t} from={0.3 * d} x={560} y={branchY - 300 * hs - 50} text="HERE!" size={70} fill={RED} />
      {[0, 1, 2].map((i) => (
        <Lion key={i} x={lerp(900 + i * 300, 1500 + i * 300, move)} floor={GROUND} t={t} s={0.8} walk={move > 0 && move < 1 ? 1 : 0} phase={i * 2} />
      ))}
      <Shadow t={t} x={180} s={ip(t, [c2, d], [0.7, 0.4]) * hs} k={ip(t, [c2, d], [0.6, 0.2])} />
    </Svg>
  );
};

// ============ 16. CATTLE ============
const S16: React.FC<SP> = ({ t, d }) => {
  const c2 = 91;
  const c3 = 309;
  if (t < c2) {
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <Savanna t={t} night={0.85} moon />
          <path d={`M 200 ${GROUND} L 200 ${GROUND - 150} M 200 ${GROUND - 70} L 1100 ${GROUND - 70} M 200 ${GROUND - 140} L 1100 ${GROUND - 140}`} stroke={INK} strokeWidth={5} />
          <Cow x={600} floor={GROUND} s={1.1} />
          <Cow x={900} floor={GROUND} s={1} facing={-1} />
          <Lion x={ip(t, [0, c2], [1800, 1300])} floor={GROUND} t={t} s={1.1} mane fierce facing={-1} run={1} eyesGlow />
          <Lion x={ip(t, [0, c2], [2100, 1600])} floor={GROUND} t={t} s={1.05} mane fierce facing={-1} run={1} phase={2} eyesGlow />
        </Svg>
      </AbsoluteFill>
    );
  }
  const n = Math.round(ip(t, [c3, d], [1, 30]));
  return (
    <Svg t={t}>
      <Savanna t={t} dusk={0.6} dry={1} />
      <Hut x={260} floor={GROUND} s={1.1} />
      {[0, 1, 2, 3].map((i) => (
        <Villager key={i} t={t} x={620 + i * 220} s={1.2 + (i % 2) * 0.08} brow={-0.7} mouth={-0.6} mouthOpen={i % 2 ? 0.5 : 0} hands={i === 1 ? [null, [620 + i * 220 + 200, GROUND - 330]] : undefined} />
      ))}
      <Pop t={t} from={c2 + 20} x={1450} y={300} text="“the strange cub”" size={66} fill={RED} />
      <Pop t={t} from={c2 + 70} x={1450} y={390} text="walks on two legs" size={56} />
      {t > c3 ? <Label x={500} y={300} text={`x${n} cows`} size={84} fill={RED} /> : null}
    </Svg>
  );
};

// ============ 17. THE HUNTER ============
const S17: React.FC<SP> = ({ t, d }) => {
  const c2 = 132;
  const sx = 820;
  const ss = 1.3;
  if (t < c2) {
    return (
      <PushIn k={ip(t, [0, c2], [1, 1.12])} ox={sx} oy={GROUND - 300}>
        <Svg t={t}>
          <Savanna t={t} night={0.85} />
          <Villager t={t} x={420} brow={-0.4} />
          <Torch x={480} y={GROUND - 330} t={t} s={0.6} id="vt" />
          <Sister t={t} x={sx} s={ss} brow={-0.9} mouth={-0.4} hands={[[sx - 40, GROUND - 200], [sx + 80, GROUND - 230]]} />
          <Spear x={sx + 30} y={GROUND - 250} rot={-70} len={420} />
          <Torch x={1300} y={GROUND - 330} t={t} s={0.6} id="vt2" />
          <Villager t={t} x={1260} facing={-1} brow={-0.4} />
          <Pop t={t} from={0.2 * d} x={sx + 420} y={300} text="10 YEARS of tracking lions" size={56} fill="#FFE14D" />
        </Svg>
      </PushIn>
    );
  }
  return (
    <Sepia>
      <Svg t={t}>
        <Savanna t={t} dry={1} dusk={0.5} trees={0} />
        <Prints x0={1000} x1={1500} y={GROUND + 60} n={3} />
        <Sister t={t} x={800} s={0.95} brow={0.9} mouth={-0.6} mouthOpen={0.3} />
        <Label x={960} y={280} text="10 years ago" size={66} />
      </Svg>
    </Sepia>
  );
};

// ============ 18. STANDOFF ============
const S18: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 190;
  const hs = heroS(12);
  const jump = 0.3 * d;
  const hx = t < jump ? ip(t, [0.2 * d, jump], [1700, 1100], ease) : 1100;
  const scene = (
    <Svg t={t}>
      <Savanna t={t} night={0.9} moon />
      <Torch x={250} y={GROUND - 330} t={t} s={0.6} id="st1" />
      <Villager t={t} x={200} brow={-0.4} />
      <Sister t={t} x={650} brow={-0.9} mouth={-0.4} hands={[[600, GROUND - 230], [740, GROUND - 240]]} />
      <Spear x={760} y={GROUND - 240} rot={-4} len={380} />
      <Mama abs={abs} x={1450} t={t} facing={-1} />
      <Hero t={t} abs={abs} x={hx} facing={-1} brow={-0.7} mouth={-0.2} hands={t > jump ? [[hx - 170 * hs, GROUND - 300 * hs], [hx + 170 * hs, GROUND - 310 * hs]] : undefined} />
      {t > jump ? <Pop t={t} from={jump} x={hx} y={GROUND - 380 * hs - 30} text="not running" size={56} fill="#FFE14D" /> : null}
    </Svg>
  );
  if (t < c2) return scene;
  const z = ip(t, [c2, c2 + 30], [0, 1], ease);
  const ax = hx - 30 * hs;
  const ay = GROUND - 14;
  return (
    <AbsoluteFill>
      <ZoomTo p={z} k={3.6} x={ax} y={ay}>
        {scene}
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          <circle cx={ax} cy={ay} r={40} fill="none" stroke="#FFE14D" strokeWidth={4} strokeDasharray="10 6" opacity={ip(t, [c2 + 30, c2 + 40], [0, 1])} />
          <Glow id="beadglint" cx={ax} cy={ay} r={60} color="#F2B33D" intensity={ip(t, [c2 + 30, c2 + 45], [0, 0.7])} />
        </svg>
      </ZoomTo>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <Label x={960} y={300} text="her beads" size={90} fill="#FFE14D" opacity={ip(t, [c2 + 60, c2 + 70], [0, 1])} />
      </svg>
    </AbsoluteFill>
  );
};

// ============ 19. THE TRUTH ============
const S19: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 177;
  const c3 = 285;
  const ts = heroS(2);
  if (t < c3) {
    const charge = ip(t, [c2, c2 + 35], [0, 1]);
    const scatter = ip(t, [c2 + 25, c2 + 70], [0, 1]);
    const carried = t > c2 + 70;
    return (
      <Sepia>
        <AbsoluteFill>
          <Svg t={t}>
            <Savanna t={t} night={0.75} moon />
            <Label x={960} y={220} text="THAT NIGHT" size={70} fill={PAPER} />
            {!carried ? <Hero t={t} abs={abs} x={ip(t, [0.1 * d, c2], [900, 760])} y={GROUND - 20} pose="lie" scale={ts} brow={1} mouth={-0.5} mouthOpen={0.8} /> : null}
            {[0, 1, 2].map((i) => (
              <Hyena key={i} x={lerp(980 + i * 160, 1500 + i * 260, scatter) - (t < c2 ? ip(t, [0, c2], [200, 0]) : 0)} floor={GROUND} t={t} s={0.75} facing={scatter > 0 ? 1 : -1} run={scatter > 0 ? 1 : 0.3} laugh={scatter > 0 ? 0 : 1} phase={i * 2} eyesGlow />
            ))}
            <Lion x={carried ? ip(t, [c2 + 70, c3], [700, 200]) : lerp(-300, 600, charge)} floor={GROUND} t={t} s={0.95} run={charge > 0 ? 1 : 0} facing={carried ? -1 : 1} roar={charge > 0 && !carried ? 1 : 0} carry={carried ? <g transform="scale(-0.5 0.5)"><Hero t={t} abs={abs} x={0} y={90} pose="lie" scale={1} eyesClosed /></g> : undefined} />
            {charge > 0 && !carried ? <Pop t={t} from={c2} x={600} y={330} text="CHARGE" size={90} fill="#FFE14D" /> : null}
          </Svg>
          <At from={c2 + 20}>
            <SpeedLines cx={700} cy={GROUND - 150} />
          </At>
        </AbsoluteFill>
      </Sepia>
    );
  }
  return (
    <Svg t={t}>
      <Savanna t={t} dry={1} dusk={0.5} trees={0} />
      <Prints x0={300} x1={900} y={GROUND + 50} n={5} kind="hyena" />
      <Prints x0={700} x1={1600} y={GROUND + 90} n={6} />
      <Label x={600} y={GROUND - 40} text="hyenas took him…" size={52} opacity={ip(t, [c3 + 10, c3 + 20], [0, 1])} />
      <Pop t={t} from={c3 + 0.4 * (d - c3)} x={1200} y={330} text="LIONS SAVED HIM" size={96} fill={RED} />
    </Svg>
  );
};

// ============ 20. THE SPEAR DROPS ============
const S20: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 153;
  const hs = heroS(12);
  const drop = ip(t, [0, 10], [0, 1], Easing.in(Easing.quad));
  const kneel = ip(t, [10, 30], [0, 0.7]);
  return (
    <PushIn k={ip(t, [0, d], [1, 1.1])} ox={960} oy={GROUND - 200}>
      <Svg t={t}>
        <Savanna t={t} night={0.85} moon />
        <Torch x={300} y={GROUND - 330} t={t} s={0.6} id="sp" />
        <Spear x={760} y={lerp(GROUND - 240, GROUND - 6, drop)} rot={lerp(-4, 2, drop)} len={380} />
        <Sister t={t} x={650} pose="squat" squat={kneel} brow={0.9} mouth={-0.2} mouthOpen={0.3} />
        <Hero t={t} abs={abs} x={1060} facing={-1} brow={0.3} mouth={0.3} hands={t > 0.4 * d ? [null, [1060 - 30 * hs, GROUND - 40]] : undefined} squat={t > 0.4 * d ? 0.5 : 0} pose={t > 0.4 * d ? "squat" : "idle"} />
        <Mama abs={abs} x={1450} t={t} facing={-1} lie />
        {t > c2 ? <Label x={960} y={260} text="the reason he's alive" size={66} fill="#FFE14D" opacity={ip(t, [c2 + 10, c2 + 20], [0, 1])} /> : null}
      </Svg>
    </PushIn>
  );
};

// ============ 21. LION LIGHTS ============
const S21: React.FC<SP> = ({ t, d }) => {
  const c2 = 124;
  const turn = 0.45 * d;
  return (
    <Svg t={t}>
      <Savanna t={t} night={0.85} moon />
      <Cow x={420} floor={GROUND} s={1} />
      <Cow x={720} floor={GROUND} s={0.95} facing={-1} />
      <FenceLights x0={150} x1={1000} floor={GROUND} t={t} on={ip(t, [0.08 * d, 0.1 * d], [0, 1])} />
      <Lion x={t < turn ? ip(t, [0.1 * d, turn], [1800, 1350]) : ip(t, [turn, d], [1350, 2200])} floor={GROUND} t={t} s={1.05} mane facing={t < turn ? -1 : 1} walk={1} eyesGlow />
      {t > turn - 15 && t < turn + 30 ? <Label x={1350} y={GROUND - 330} text="?!" size={80} fill="#FFE14D" /> : null}
      <Pop t={t} from={c2 + 10} x={1300} y={240} text="REAL: invented by an 11-year-old in Kenya" size={50} fill="#FFE14D" />
      <Pop t={t} from={0.82 * d} x={1300} y={330} text="nobody has to die" size={66} fill="#FFE14D" />
    </Svg>
  );
};

// ============ 22. ENDING ============
const S22: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 337;
  const hs = heroS(12);
  if (t < c2) {
    return (
      <PushIn k={ip(t, [0, c2], [1, 1.12])} ox={960} oy={GROUND - 80}>
        <Svg t={t}>
          <Savanna t={t} night={0.85} moon />
          <Mama abs={abs} x={1120} t={t} lie facing={-1} headDown={t > 0.35 * c2 ? 0.6 : 0} eyesClosed={t < 0.3 * c2} />
          <Hero t={t} abs={abs} x={760} y={GROUND - 30} pose="lie" scale={hs} eyesClosed mouth={0.4} />
          <Pop t={t} from={0.1 * c2} x={960} y={300} text="~15 years in the wild" size={60} fill="#FFE14D" />
          {t > 0.4 * c2 ? <Label x={960} y={400} text="one last night" size={60} fill="#FFE14D" opacity={ip(t, [0.4 * c2, 0.45 * c2], [0, 1])} /> : null}
        </Svg>
      </PushIn>
    );
  }
  const walk = ip(t, [c2, d], [0, 1]);
  return (
    <PushIn k={ip(t, [c2, d], [1, 1.1])} ox={800} oy={GROUND - 200}>
      <Svg t={t}>
        <Savanna t={t} dusk={1} />
        <Glow id="sunrise" cx={300} cy={GROUND - 120} r={600} color="#F2B33D" intensity={0.7} />
        <Ridge day />
        <Mama abs={abs} x={1600} floor={RIDGE} t={t} facing={-1} roar={t > c2 + 0.4 * (d - c2) ? ip(t, [c2 + 0.4 * (d - c2), c2 + 0.5 * (d - c2)], [0, 1]) : 0} />
        <Sister t={t} x={lerp(760, 420, walk)} pose="walk" walkPhase={t * 0.3} facing={-1} mouth={0.6} />
        <Hero t={t} abs={abs} x={lerp(900, 560, walk)} pose="walk" walkPhase={t * 0.3 + 1} facing={-1} mouth={0.5} headRot={t > c2 + 0.5 * (d - c2) ? -10 : 0} />
      </Svg>
    </PushIn>
  );
};

// ---------------- counters ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01],
  ["s02-village", S02],
  ["s03-tracks", S03],
  ["s04-cubs", S04],
  ["s05-creche", S05],
  ["s06-sleep", S06],
  ["s07-food", S07],
  ["s08-night", S08],
  ["s09-prey", S09],
  ["s10-takeover", S10],
  ["s11-climb", S11],
  ["s12-low", S12],
  ["s13-hyenas", S13],
  ["s14-fire", S14],
  ["s15-lookout", S15],
  ["s16-cattle", S16],
  ["s17-hunter", S17],
  ["s18-standoff", S18],
  ["s19-truth", S19],
  ["s20-spear", S20],
  ["s21-lights", S21],
  ["s22-end", S22],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f >= TITLE.from) return null;
  let age = 12;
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
const WORD = "PRIDE";
const DARK_FROM = SC["s09-prey"].from;
const DARK_TO = SC["s13-hyenas"].from;
const droneVolume = (abs: number) =>
  interpolate(abs, [DARK_FROM - 60, DARK_FROM, DARK_TO - 30, DARK_TO + 30, SC["s18-standoff"].from - 30, SC["s18-standoff"].from, SC["s19-truth"].from, SC["s19-truth"].from + 30], [0, 0.14, 0.2, 0, 0, 0.14, 0.14, 0], clamp);
const bedVolume = (abs: number) => interpolate(abs, [0, TITLE.from - 20, TITLE.from], [0.12, 0.12, 0], clamp);
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) => (META[id].sfx ?? []).filter(([, , v]) => v > 0).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={at(id, x)} src={sfx(name)} volume={vol} />));
  const drones = Array.from({ length: Math.ceil((SC["s19-truth"].from + 60 - DARK_FROM) / 300) + 1 }, (_, i) => DARK_FROM - 60 + i * 300);
  const beds = Array.from({ length: Math.ceil(TITLE.from / 240) }, (_, i) => i * 240);
  return (
    <>
      <VoiceTrack manifest={VO} />
      {beds.map((s) => (
        <Audio key={`bed-${s}`} name="Savanna" from={s} src={sfx("savanna")} durationInFrames={240} volume={(f) => bedVolume(s + f)} />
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
        <TitleCard word={WORD} line1="The tracks said lions took him." line2="The truth? Lions saved him." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const RaisedByLions: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
