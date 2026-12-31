// "What If Your IQ Doubled Every Minute?"  —  word: ENOUGH
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, RepCounter, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Bed, BED, Defs, Dog, Glass, Glow, Gull, Kitchen, KITCHEN, LivingRoom, RoomShell, Street, Sweat, WobblyRect } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const IQ_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const FRIEND = "#8FC1B5";
const GREY = "#D9D3C6";
const HS = 1.3;

// ---------------- per-scene data ----------------
type Cue = [number, string, number];
type Meta = { minute: number; sfx?: Cue[] };
const DINGS = [70, 130, 190, 250];
const META: Record<string, Meta> = {
  "s01-alarm": { minute: 0, sfx: [[0, "alarm", 0.45], [0, "alarm", 0], [22, "hit", 0.2], [22, "clunk", 0.35], [48, "creak", 0.3], ...DINGS.map((f) => [f, "ding", 0.35] as Cue)] },
  "s02-graph": { minute: 0, sfx: [[0.05, "scribble", 0.3], [0.45, "scribble", 0.3], [0.7, "whoosh", 0.45], [0.85, "pop", 0.4]] },
  "s03-science": { minute: 0, sfx: [[0.05, "scribble", 0.3], [0.3, "pop", 0.35], [0.45, "pop", 0.35], [0.62, "whoosh", 0.3]] },
  "s04-crossword": { minute: 1, sfx: [[0, "pop", 0.45], [0.04, "scribble", 0.4], [0.08, "scribble", 0.4], [0.35, "tick", 0.3], [0.48, "drip", 0.4], [0.58, "drip", 0.35], [0.7, "click", 0.4]] },
  "s05-books": { minute: 2, sfx: [[0.05, "flutter", 0.4], [0.3, "flutter", 0.4], [0.33, "thud", 0.25], [0.5, "flutter", 0.4], [0.53, "thud", 0.25], [0.7, "flutter", 0.4], [0.73, "thud", 0.25]] },
  "s06-languages": { minute: 3, sfx: [0.12, 0.24, 0.36, 0.48, 0.6, 0.72].map((f) => [f, "pop", 0.4] as Cue) },
  "s07-toaster": { minute: 4, sfx: [[0.08, "whoosh", 0.3], [0.12, "click", 0.35], [0.18, "click", 0.35], [0.24, "click", 0.35], [0.3, "bulbpop", 0.2], [0.45, "boing", 0.4], [0.47, "ding", 0.4], [0.6, "boing", 0.35], [0.75, "boing", 0.35]] },
  "s08-hungry": { minute: 5, sfx: [[0.1, "pop", 0.35], [0.25, "pop", 0.35], [0.55, "chomp", 0.45], [0.65, "chomp", 0.45], [0.75, "chomp", 0.45], [0.85, "chomp", 0.45]] },
  "s09-glass": { minute: 6, sfx: [[0.06, "clunk", 0.3], [0.1, "freeze", 0.3], [0.7, "whoosh", 0.3], [0.74, "click", 0.4], [0.76, "slosh", 0.35]] },
  "s10-friend": { minute: 7, sfx: [[0.02, "step", 0.3], [0.08, "step", 0.3], [0.15, "stretchvoice", 0.5], [0.45, "flutter", 0.35], [0.7, "scribble", 0.3]] },
  "s11-whiteboard": { minute: 8, sfx: [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75].map((f) => [f, "scribble", 0.35] as Cue) },
  "s12-neurons": { minute: 10, sfx: [[0.05, "zip", 0.3], [0.3, "clunk", 0.4], [0.42, "clunk", 0.4], [0.72, "hit", 0.3], [0.72, "bulbpop", 0.3], [0.75, "whoosh", 0.4]] },
  "s13-freeze": { minute: 12, sfx: [[0.02, "freeze", 0.55], [0.5, "freeze", 0.25]] },
  "s14-shadow": { minute: 13, sfx: [[0.05, "whoosh", 0.6], [0.2, "creak", 0.25]] },
  "s15-alone": { minute: 15, sfx: [[0.05, "step", 0.25], [0.15, "step", 0.25], [0.25, "step", 0.25], [0.35, "step", 0.25], [0.5, "whoosh", 0.15]] },
  "s16-talk": { minute: 16, sfx: [[0.05, "rip", 0.25], [0.3, "rip", 0.25], [0.55, "rip", 0.25], [0.8, "rip", 0.25]] },
  "s17-low": { minute: 18, sfx: [[0.05, "whoosh", 0.55], [0.4, "creak", 0.2]] },
  "s18-smile": { minute: 20, sfx: [[0.3, "chime", 0.25], [0.6, "warm", 0.2]] },
  "s19-letters": { minute: 22, sfx: [[0.05, "flutter", 0.35], [0.15, "scribble", 0.35], [0.3, "flutter", 0.35], [0.45, "scribble", 0.35], [0.6, "flutter", 0.35], [0.75, "scribble", 0.35]] },
  "s20-note": { minute: 25, sfx: [[0.2, "rip", 0.3], [0.32, "click", 0.4], [0.5, "chime", 0.2]] },
  "s21-sit": { minute: 28, sfx: [[0.1, "step", 0.25], [0.25, "creak", 0.25]] },
  "s22-forever": { minute: 30, sfx: [[0.05, "chime", 0.25]] },
  "s23-end": { minute: 30, sfx: [] },
};
const at = (id: string, x: number) => SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x);
const GLASSES_AT = SC["s04-crossword"].from;
const FROZEN_FROM = SC["s13-freeze"].from;

// ---------------- numbers ----------------
const iqOf = (m: number) => 100 * 2 ** m;
const fmtIQ = (m: number) => {
  const v = iqOf(m);
  if (v >= 1e9) return `${(v / 1e9).toFixed(v >= 1e10 ? 0 : 1)} BILLION`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(v >= 1e7 ? 0 : 1)} MILLION`;
  return v.toLocaleString("en-US");
};
const feelsLike = (m: number) => {
  const minutes = 2 ** m; // subjective minutes per real minute
  if (m < 6) return "";
  const hours = minutes / 60;
  const days = hours / 24;
  const years = days / 365;
  if (hours < 24) return `${Math.round(hours)} hour${Math.round(hours) === 1 ? "" : "s"}`;
  if (days < 14) return `${Math.round(days)} days`;
  if (days < 60) return `${Math.round(days / 7)} weeks`;
  if (years < 1) return `${Math.round(days / 30)} months`;
  if (years < 100) return `${Math.round(years)} years`;
  return `${Math.round(years / 100) * 100} years`;
};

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
};
const Hero: React.FC<HP> = (p) => (
  <Character
    x={p.x}
    y={p.y ?? GROUND}
    t={p.t}
    pose={p.pose ?? "idle"}
    walkPhase={p.walkPhase}
    scale={p.scale ?? HS}
    facing={p.facing ?? 1}
    brow={p.brow ?? 0}
    mouth={p.mouth ?? 0.3}
    mouthOpen={p.mouthOpen}
    headRot={p.headRot}
    hands={p.hands}
    feet={p.feet}
    squash={p.squash}
    rot={p.rot}
    eyesClosed={p.eyesClosed}
    squat={p.squat}
    item={p.abs >= GLASSES_AT ? "glasses" : null}
  />
);
// his friend: teal pencil, ponytail. `frozen` stops her breathing/boiling.
const Friend: React.FC<HP & { frozen?: boolean }> = (p) => (
  <Character
    x={p.x}
    y={p.y ?? GROUND}
    t={p.frozen ? 0 : p.t}
    pose={p.pose ?? "idle"}
    walkPhase={p.walkPhase}
    scale={p.scale ?? HS * 0.95}
    facing={p.facing ?? -1}
    brow={p.brow ?? -0.2}
    mouth={p.mouth ?? 0.8}
    mouthOpen={p.mouthOpen}
    headRot={p.headRot}
    hands={p.hands}
    feet={p.feet}
    eyesClosed={p.eyesClosed}
    tint={FRIEND}
    hair
  />
);
const LAUGH = { brow: 0.25, mouth: 1, mouthOpen: 0, eyesClosed: true, headRot: -12 };
const sitY = (seatTop: number, s = HS) => seatTop - 4 + 78 * s;
const lieY = (floorY: number, s = HS) => floorY - 44 * s + 78 * s;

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
const SText: React.FC<{ text: string; from: number; dur: number; x: number; y?: number; color?: string }> = ({ text, from, dur, x, y = 160, color }) => {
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
        fontSize: 66,
        color: color ?? st.accent,
        WebkitTextStroke: "10px #F3EEE3",
        paintOrder: "stroke fill",
        opacity: ip(f, [from, from + 10, from + dur - 10, from + dur], [0, 1, 1, 0]),
      }}
    >
      {text}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; opacity?: number; rot?: number }> = ({ x, y, text, size = 44, fill = INK, anchor = "middle", opacity = 1, rot = 0 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Caveat" fontWeight={600} fontSize={size} fill={fill} stroke={PAPER} strokeWidth={8} paintOrder="stroke" opacity={opacity} transform={`rotate(${rot} ${x} ${y})`}>
    {text}
  </text>
);
type SP = { t: number; d: number; abs: number };

// the idea bulb above his head: brighter with every doubling
const Bulb: React.FC<{ x: number; y: number; k: number; t: number; id: string; flick?: number }> = ({ x, y, k, t, id, flick = 1 }) => {
  const on = Math.max(0, Math.min(1, k)) * flick;
  return (
    <g>
      <Glow id={`bulb-${id}`} cx={x} cy={y} r={160 + 240 * on} color="#F2C14E" intensity={on} />
      <circle cx={x} cy={y} r={30} fill={on > 0.05 ? "#FBE7A1" : "#F7F3EA"} stroke={INK} strokeWidth={4} />
      <rect x={x - 14} y={y + 26} width={28} height={20} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
      <path d={`M ${x - 10} ${y + 6} q 5 -14 10 0 q 5 14 10 0`} stroke={INK} strokeWidth={2.5} fill="none" />
      {on > 0.3
        ? [0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            const r0 = 44 + Math.sin(t * 0.3 + i) * 3;
            return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * (r0 + 18 * on)} y2={y + Math.sin(a) * (r0 + 18 * on)} stroke={INK} strokeWidth={3} strokeLinecap="round" />;
          })
        : null}
    </g>
  );
};
const bulbK = (m: number) => 0.35 + Math.min(0.65, m / 14);
const headTop = (x: number, y = GROUND, s = HS): Pt => [x, y - 300 * s];

// cool "time has stopped" wash (frozen world), warm gold wash (ending)
const Wash: React.FC<{ color: string; k: number }> = ({ color, k }) => (k > 0 ? <rect width={W} height={H} fill={color} opacity={k} /> : null);

// ============ HOOK ============
const S01: React.FC<SP> = ({ t, abs }) => {
  const s = HS;
  const sitUp = t >= 48;
  const ring = t < 22;
  const shake = ring ? Math.sin(t * 2.5) * 4 : 0;
  const lx = BED.x0 + 70 + 208 * s;
  const level = DINGS.filter((f) => t >= f).length;
  const bulbPop = DINGS.reduce((acc, f) => (t >= f ? f : acc), -100);
  const bx = 1150;
  return (
    <Svg t={t}>
      <RoomShell t={t} window={{ x: 1450, night: 0.2 }} />
      <Bed t={t} />
      {/* nightstand + alarm clock */}
      <WobblyRect x={250} y={700} w={170} h={GROUND - 700} t={t} seed={11} fill="url(#hatchLight)" />
      <g transform={`translate(${shake} 0) rotate(${shake * 1.5} 335 690)`}>
        <circle cx={335} cy={650} r={42} fill="#F7F3EA" stroke={INK} strokeWidth={4} />
        <circle cx={305} cy={610} r={14} fill={RED} stroke={INK} strokeWidth={3} />
        <circle cx={365} cy={610} r={14} fill={RED} stroke={INK} strokeWidth={3} />
        <line x1={335} y1={650} x2={335} y2={620} stroke={INK} strokeWidth={4} />
        <line x1={335} y1={650} x2={357} y2={650} stroke={INK} strokeWidth={4} />
        <line x1={315} y1={688} x2={305} y2={700} stroke={INK} strokeWidth={4} />
        <line x1={355} y1={688} x2={365} y2={700} stroke={INK} strokeWidth={4} />
      </g>
      {ring ? (
        <g stroke={INK} strokeWidth={4} strokeLinecap="round">
          <path d="M 270 600 l -20 -16 M 262 640 l -26 -2 M 400 600 l 20 -16 M 408 640 l 26 -2" />
        </g>
      ) : null}
      {!sitUp ? (
        <Hero t={t} abs={abs} x={lx} y={lieY(BED.top, s)} pose="lie" rot={-90} eyesClosed={t < 30} brow={0.6} mouth={-0.3} hands={t >= 8 && t < 30 ? [null, [340, 600]] : undefined} />
      ) : (
        <Hero t={t} abs={abs} x={bx} y={sitY(BED.top)} pose="sit" feet={[[bx + 110, GROUND], [bx + 135, GROUND]]} brow={ip(t, [60, 250], [0.2, -0.4])} mouth={ip(t, [60, 250], [0, 0.9])} headRot={-10} squash={ip(t, [48, 52, 60], [0.9, 1.05, 1])} />
      )}
      {level > 0 ? (
        <g transform={`translate(${bx + 20} 250) scale(${ip(t - bulbPop, [0, 4, 10], [1.3, 0.9, 1])}) translate(${-bx - 20} -250)`}>
          <Bulb x={bx + 20} y={250} k={level * 0.25} t={t} id="s01" />
        </g>
      ) : null}
    </Svg>
  );
};

const S02: React.FC<SP> = ({ t, d }) => {
  const m = ip(t, [0.05 * d, 0.8 * d], [0, 30]);
  const X0 = 360;
  const X1 = 1560;
  const Y0 = 860;
  const Y1 = 260;
  const yOf = (mm: number) => Y0 - (2 ** mm / 2 ** 9) * (Y0 - Y1);
  const pts = Array.from({ length: 121 }, (_, i) => (i / 120) * m).map((mm) => [X0 + (mm / 30) * (X1 - X0), yOf(mm)] as Pt).filter(([, y]) => y > -200);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <rect x={300} y={200} width={1320} height={720} fill="#F7F3EA" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 7 }, (_, i) => (
        <line key={i} x1={X0} y1={Y0 - i * 100} x2={X1} y2={Y0 - i * 100} stroke={INK} strokeWidth={1.5} opacity={0.25} />
      ))}
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke={INK} strokeWidth={5} />
      <line x1={X0} y1={Y0} x2={X0} y2={210} stroke={INK} strokeWidth={5} />
      <Label x={X1} y={Y0 + 46} text="MINUTES →" anchor="end" size={40} />
      <Label x={X0 - 14} y={240} text="IQ" anchor="end" size={44} />
      {[0, 10, 20, 30].map((mm) => (
        <Label key={mm} x={X0 + (mm / 30) * (X1 - X0)} y={Y0 + 46} text={`${mm}`} size={36} />
      ))}
      <path d={path} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" />
      <Label x={X0 + 10} y={Y0 - 20} text="100" anchor="start" size={44} fill={RED} />
      {t > 0.82 * d ? <Label x={1250} y={330} text="100,000,000,000?!" size={78} fill={RED} rot={-4} /> : null}
    </Svg>
  );
};

const S03: React.FC<SP> = ({ t, d }) => {
  const cx = 800;
  const base = 820;
  const sd = 130; // px per 15 IQ points
  const curve = Array.from({ length: 141 }, (_, i) => {
    const z = (i - 70) / 20;
    return `${i ? "L" : "M"} ${cx + z * sd} ${base - 480 * Math.exp(-(z * z) / 2)}`;
  }).join(" ");
  const draw = ip(t, [0.02 * d, 0.2 * d], [0, 1]);
  const xOfIQ = (iq: number) => cx + ((iq - 100) / 15) * sd;
  const dot = ip(t, [0.55 * d, 0.75 * d], [0, 1], ease);
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <line x1={120} y1={base} x2={1800} y2={base} stroke={INK} strokeWidth={4} />
      <path d={curve} stroke={INK} strokeWidth={6} fill="url(#hatchLight)" pathLength={1} strokeDasharray={`${draw} 1`} />
      {[55, 70, 85, 100, 115, 130, 145].map((iq) => (
        <Label key={iq} x={xOfIQ(iq)} y={base + 48} text={`${iq}`} size={36} />
      ))}
      <g opacity={ip(t, [0.2 * d, 0.26 * d], [0, 1])}>
        <line x1={cx} y1={base} x2={cx} y2={base - 480} stroke={RED} strokeWidth={4} strokeDasharray="12 8" />
        <Label x={cx} y={base - 500} text="most people" size={46} fill={RED} />
      </g>
      <g opacity={ip(t, [0.4 * d, 0.46 * d], [0, 1])}>
        <line x1={xOfIQ(145)} y1={base} x2={xOfIQ(145)} y2={base - 120} stroke={INK} strokeWidth={3} />
        <Label x={xOfIQ(145)} y={base - 136} text="1 in 1,000" size={40} />
      </g>
      {dot > 0 ? (
        <g>
          <circle cx={lerp(xOfIQ(145), 1880, dot)} cy={base - 40} r={18} fill={RED} stroke={INK} strokeWidth={3} />
          <Label x={1620} y={base - 90} text="200 → off the chart" size={48} fill={RED} opacity={dot} />
        </g>
      ) : null}
    </Svg>
  );
};

// ============ MINUTES 1–4 ============
const S04: React.FC<SP> = ({ t, d, abs }) => {
  const x = 820;
  const fill = ip(t, [0.04 * d, 0.14 * d], [0, 25]);
  const notice = (f: number) => ip(t, [f * d, f * d + 8], [0, 1]);
  const tiles = Math.floor(ip(t, [0.3 * d, 0.42 * d], [0, 37]));
  const paper: [number, number] = [x + 130, 660];
  return (
    <Svg t={t}>
      <Kitchen t={t} table={false} />
      {/* crooked picture */}
      <g transform={`rotate(${2} 1560 320)`}>
        <rect x={1480} y={250} width={160} height={130} fill="#F7F3EA" stroke={INK} strokeWidth={5} />
        <path d="M 1500 360 l 40 -50 l 30 30 l 20 -20 l 30 40" stroke={INK} strokeWidth={3} fill="none" />
      </g>
      <g opacity={notice(0.66)}>
        <line x1={1470} y1={248} x2={1660} y2={248} stroke={RED} strokeWidth={3} strokeDasharray="8 6" />
        <Label x={1690} y={270} text="2°" fill={RED} size={50} anchor="start" />
      </g>
      {/* floor tiles */}
      {Array.from({ length: 37 }, (_, i) => (
        <line key={i} x1={i * 52} y1={GROUND + 4} x2={i * 52 - 30} y2={GROUND + 80} stroke={INK} strokeWidth={2} opacity={i < tiles ? 0.9 : 0.25} />
      ))}
      {tiles > 0 ? <Label x={1100} y={GROUND + 130} text={`${tiles} tiles`} size={50} fill={RED} /> : null}
      {/* dripping tap on the counter */}
      <path d={`M ${KITCHEN.pot[0] - 140} ${KITCHEN.counterTop} l 0 -70 l 40 0 l 0 22`} stroke={INK} strokeWidth={7} fill="none" />
      <circle cx={KITCHEN.pot[0] - 100} cy={KITCHEN.counterTop - 40 + ((t * 2) % 40)} r={6} fill="#9FC3D8" stroke={INK} strokeWidth={1.5} opacity={t > 0.45 * d ? 1 : 0} />
      <g opacity={notice(0.47)}>
        <Label x={KITCHEN.pot[0] - 100} y={KITCHEN.counterTop - 110} text="drip" size={44} fill={RED} />
      </g>
      <Hero t={t} abs={abs} x={x} brow={t < 0.2 * d ? -0.4 : 0.1} mouth={0.8} hands={[[paper[0] - 30, paper[1] + 40], [paper[0] + 40, paper[1] + 40]]} headRot={t > 0.3 * d ? ip(t, [0.3 * d, 0.36 * d, 0.45 * d, 0.5 * d, 0.62 * d, 0.68 * d], [0, 20, 20, -14, -14, -24]) : 10} />
      {/* newspaper crossword */}
      <g transform={`rotate(-8 ${paper[0]} ${paper[1]})`}>
        <rect x={paper[0] - 70} y={paper[1] - 60} width={160} height={120} fill="#F7F3EA" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 25 }, (_, i) => (
          <rect key={i} x={paper[0] - 50 + (i % 5) * 22} y={paper[1] - 48 + Math.floor(i / 5) * 20} width={20} height={18} fill={i < fill ? INK : "none"} opacity={i < fill ? 0.55 : 1} stroke={INK} strokeWidth={1.5} />
        ))}
      </g>
      <Bulb x={x + 20} y={headTop(x)[1] - 30} k={bulbK(1)} t={t} id="s04" />
    </Svg>
  );
};

const Bookshelf: React.FC<{ t: number; x: number; left: number }> = ({ t, x, left }) => (
  <g>
    <WobblyRect x={x} y={300} w={360} h={GROUND - 300} t={t} seed={21} fill="url(#hatchLight)" />
    {[0, 1, 2, 3].map((r) => (
      <g key={r}>
        <line x1={x} y1={420 + r * 130} x2={x + 360} y2={420 + r * 130} stroke={INK} strokeWidth={5} />
        {Array.from({ length: 10 }, (_, i) => {
          const idx = r * 10 + i;
          return idx < left ? <rect key={i} x={x + 14 + i * 33} y={420 + r * 130 - 90 - (i % 3) * 8} width={26} height={90 + (i % 3) * 8} fill={i % 4 === 0 ? "#ECE5D6" : "#F7F3EA"} stroke={INK} strokeWidth={2.5} /> : null;
        })}
      </g>
    ))}
  </g>
);
const S05: React.FC<SP> = ({ t, d, abs }) => {
  const x = 760;
  const read = ip(t, [0.05 * d, 0.95 * d], [0, 40]);
  const left = Math.max(0, 40 - Math.floor(read));
  const flip = Math.sin(t * 1.6);
  return (
    <>
      <Svg t={t}>
        <RoomShell t={t} />
        <Bookshelf t={t} x={1300} left={left} />
        {/* read pile */}
        {Array.from({ length: Math.floor(read) }, (_, i) => (
          <rect key={i} x={460 + (i % 2) * 6 - Math.floor(i / 20) * 120} y={GROUND - 14 - (i % 20) * 14} width={90} height={14} fill={i % 3 === 0 ? "#ECE5D6" : "#F7F3EA"} stroke={INK} strokeWidth={2} />
        ))}
        <Hero t={t} abs={abs} x={x} brow={-0.3} mouth={0.6} headRot={14} hands={[[x + 90, 680], [x + 180, 680]]} />
        <rect x={x + 90} y={640} width={90} height={60} fill="#F7F3EA" stroke={INK} strokeWidth={3} />
        <path d={`M ${x + 135} 640 Q ${x + 135 + flip * 40} 600 ${x + 135 + flip * 70} 645`} stroke={INK} strokeWidth={3} fill="#F7F3EA" />
        <Bulb x={x + 20} y={headTop(x)[1] - 30} k={bulbK(2)} t={t} id="s05" />
      </Svg>
      {[0.3, 0.5, 0.7].map((f, i) => (
        <Sequence key={f} from={Math.round(f * d)} durationInFrames={18} layout="none">
          <RepCounter text={`x${(i + 1) * 10}`} x={560} y={560} />
        </Sequence>
      ))}
    </>
  );
};

const S06: React.FC<SP> = ({ t, d, abs }) => {
  const x = 960;
  const words: [string, number, number][] = [
    ["hola!", 560, 330],
    ["bonjour!", 1360, 300],
    ["ciao!", 470, 560],
    ["hallo!", 1460, 560],
    ["olá!", 700, 200],
    ["hej!", 1200, 180],
  ];
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <Hero t={t} abs={abs} x={x} brow={-0.4} mouth={1} mouthOpen={Math.abs(Math.sin(t * 0.4)) * 0.5} />
      {words.map(([w, wx, wy], i) => {
        const k = spring({ frame: t - (0.12 + i * 0.12) * d, fps: 30, config: { damping: 9, stiffness: 200 } });
        return k > 0.01 ? (
          <g key={w} transform={`translate(${wx} ${wy}) scale(${k})`}>
            <ellipse cx={0} cy={0} rx={130} ry={64} fill="#F7F3EA" stroke={INK} strokeWidth={4} />
            <path d={`M ${wx < x ? 60 : -60} 50 l ${wx < x ? 40 : -40} 40 l ${wx < x ? -10 : 10} -46`} fill="#F7F3EA" stroke={INK} strokeWidth={4} />
            <text x={0} y={16} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={52} fill={INK}>
              {w}
            </text>
          </g>
        ) : null;
      })}
    </Svg>
  );
};

const S07: React.FC<SP> = ({ t, d, abs }) => {
  const [tx, ty] = KITCHEN.toaster;
  const x = tx + 230;
  const blur = t > 0.08 * d && t < 0.32 * d;
  const pops = [0.45, 0.6, 0.75];
  const toast = (f: number, i: number) => {
    const k = ip(t, [f * d, f * d + 20], [0, 1]);
    if (k <= 0) return null;
    const px = lerp(tx, x + 120 + i * 30, k);
    const py = ty - 40 - Math.sin(k * Math.PI) * 180 + k * 40;
    return <rect key={f} x={px - 30} y={py - 30} width={60} height={56} rx={10} fill="#E3B77A" stroke={INK} strokeWidth={3} />;
  };
  return (
    <>
      <Svg t={t}>
        <Kitchen t={t} table={false} />
        <Hero t={t} abs={abs} x={x} facing={-1} brow={blur ? -0.6 : -0.3} mouth={0.9} hands={blur ? [[tx + 20 + Math.sin(t * 3) * 30, ty - 30], [tx - 10 + Math.cos(t * 3) * 30, ty - 20]] : [null, [x + 110, 620]]} />
        {blur ? <SpeedLines cx={tx} cy={ty - 30} /> : null}
        {pops.map((f, i) => toast(f, i))}
        <Bulb x={x - 20} y={headTop(x)[1] - 30} k={bulbK(4)} t={t} id="s07" />
      </Svg>
      {pops.map((f, i) => (
        <Sequence key={f} from={Math.round(f * d) + 18} durationInFrames={18} layout="none">
          <RepCounter text={`perfect x${i + 1}`} x={x + 200} y={460} />
        </Sequence>
      ))}
    </>
  );
};

// ============ MINUTES 5–8 ============
const S08: React.FC<SP> = ({ t, d, abs }) => {
  const x = 700;
  const bars = ip(t, [0.08 * d, 0.3 * d], [0, 1]);
  const eating = t > 0.5 * d;
  const peels = [0.55, 0.65, 0.75, 0.85].filter((f) => t >= f * d).length;
  const bite = (t % 18) / 18;
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      {/* bars: brain weight vs brain energy */}
      <g opacity={ip(t, [0.05 * d, 0.1 * d, 0.48 * d, 0.52 * d], [0, 1, 1, 0.35])}>
        <Label x={1100} y={330} text="brain weight" anchor="start" size={48} />
        <rect x={1100} y={350} width={600} height={40} fill="none" stroke={INK} strokeWidth={4} />
        <rect x={1100} y={350} width={600 * 0.02 * bars + 2} height={40} fill="#F2C14E" stroke={INK} strokeWidth={3} />
        <Label x={1720} y={385} text="2%" anchor="start" size={48} />
        <Label x={1100} y={470} text="brain energy" anchor="start" size={48} />
        <rect x={1100} y={490} width={600} height={40} fill="none" stroke={INK} strokeWidth={4} />
        <rect x={1100} y={490} width={600 * 0.2 * bars} height={40} fill={RED} stroke={INK} strokeWidth={3} />
        <Label x={1720} y={525} text="20%" anchor="start" size={48} fill={RED} />
      </g>
      <Hero t={t} abs={abs} x={x} y={sitY(GROUND)} pose="sit" feet={[[x + 120, GROUND], [x + 145, GROUND]]} brow={0.7} mouth={eating ? 0.5 : -0.3} mouthOpen={eating && bite > 0.6 ? 0.5 : 0.1} hands={eating ? [null, [x + 90 - bite * 20, 720 - bite * 30]] : [null, [x + 30, 560]]} />
      {/* ice pack */}
      <rect x={x - 45} y={548} width={110} height={40} rx={14} fill="#9FC3D8" stroke={INK} strokeWidth={3} transform={`rotate(-8 ${x} 565)`} />
      <Sweat x={x - 60} y={640} t={t} amount={1} />
      {eating ? <path d={`M ${x + 90 - bite * 20} ${720 - bite * 30} q 30 -10 50 -50`} stroke="#E8C547" strokeWidth={16} fill="none" strokeLinecap="round" /> : null}
      {Array.from({ length: peels }, (_, i) => (
        <path key={i} d={`M ${x + 220 + i * 50} ${GROUND} q 10 -30 20 0 q 10 -26 24 0`} stroke={INK} strokeWidth={3} fill="#E8C547" />
      ))}
      <Bulb x={x + 20} y={470} k={bulbK(5)} t={t} id="s08" flick={0.7 + 0.3 * Math.abs(Math.sin(t * 0.7))} />
    </Svg>
  );
};

const Clock: React.FC<{ x: number; y: number; sec: number }> = ({ x, y, sec }) => {
  const a = (sec / 60) * Math.PI * 2 - Math.PI / 2;
  return (
    <g>
      <circle cx={x} cy={y} r={70} fill="#F7F3EA" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => {
        const b = (i / 12) * Math.PI * 2;
        return <line key={i} x1={x + Math.cos(b) * 56} y1={y + Math.sin(b) * 56} x2={x + Math.cos(b) * 64} y2={y + Math.sin(b) * 64} stroke={INK} strokeWidth={3} />;
      })}
      <line x1={x} y1={y} x2={x} y2={y - 42} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.cos(a) * 58} y2={y + Math.sin(a) * 58} stroke={RED} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};
const S09: React.FC<SP> = ({ t, d, abs }) => {
  const x = 760;
  const tableTop = 700;
  const fall = ip(t, [0.06 * d, 0.74 * d], [0, 1]);
  const caught = t >= 0.74 * d;
  const gx = caught ? x + 110 : lerp(1140, 1180, fall);
  const gy = caught ? 560 : lerp(tableTop - 40, 640, fall);
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <Clock x={1500} y={280} sec={12 + t * 0.012} />
      <WobblyRect x={900} y={tableTop} w={260} h={24} t={t} seed={31} fill="url(#hatch)" />
      <line x1={920} y1={tableTop + 24} x2={920} y2={GROUND} stroke={INK} strokeWidth={8} />
      <line x1={1140} y1={tableTop + 24} x2={1140} y2={GROUND} stroke={INK} strokeWidth={8} />
      {!caught
        ? [0, 1, 2, 3].map((i) => <circle key={i} cx={gx + 20 + i * 14} cy={gy - 40 - i * 10} r={6} fill="#9FC3D8" stroke={INK} strokeWidth={1.5} opacity={fall > 0.1 ? 1 : 0} />)
        : null}
      <Glass x={gx} y={gy} tilt={caught ? 0 : fall * 70} slosh={0} t={t} />
      <Hero
        t={t}
        abs={abs}
        x={lerp(x, 1000, ip(t, [0.6 * d, 0.74 * d], [0, 1]))}
        brow={caught ? -0.4 : 0.2}
        mouth={caught ? 0.9 : 0.2}
        hands={t > 0.6 * d ? [null, caught ? [gx, gy] : [lerp(x + 80, gx, ip(t, [0.6 * d, 0.74 * d], [0, 1])), lerp(560, gy, ip(t, [0.6 * d, 0.74 * d], [0, 1]))]] : undefined}
      />
    </Svg>
  );
};

const S10: React.FC<SP> = ({ t, d, abs }) => {
  const fx = lerp(2050, 1350, ip(t, [0, 0.14 * d], [0, 1]));
  const letters = Math.floor(ip(t, [0.15 * d, 0.95 * d], [1, 14]));
  const word = `H${"e".repeat(Math.min(3, letters))}${"y".repeat(Math.max(0, letters - 3))}`;
  const bored = ip(t, [0.3 * d, 0.4 * d], [0, 1]);
  const x = 700;
  return (
    <Svg t={t}>
      <LivingRoom t={t} />
      <Friend t={t} abs={abs} x={fx} pose={fx > 1360 ? "walk" : "idle"} walkPhase={t * 0.3} mouthOpen={t > 0.15 * d ? 0.5 : 0} mouth={0.6} brow={-0.1} />
      {t > 0.15 * d ? (
        <g>
          <path d={`M ${1300 - 20 * letters - 60} 200 h ${40 * letters + 180} v 110 h ${-40 * letters - 130} l -30 40 l 0 -40 h -20 Z`} fill="#F7F3EA" stroke={INK} strokeWidth={4} />
          <text x={1300 + 30} y={275} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={72} fill={INK}>
            {word}...
          </text>
        </g>
      ) : null}
      <Hero t={t} abs={abs} x={x} brow={lerp(0, 0.6, bored)} mouth={lerp(0.4, -0.3, bored)} headRot={bored * 10} hands={t > 0.45 * d && t < 0.7 * d ? [[x + 60, 560], [x + 150, 560]] : t >= 0.7 * d ? [null, [x + 120, 520]] : undefined} />
      {t > 0.45 * d && t < 0.7 * d ? <rect x={x + 60} y={520} width={90} height={60} fill="#F7F3EA" stroke={INK} strokeWidth={3} /> : null}
      {t >= 0.7 * d ? (
        <g>
          <rect x={x + 110} y={440} width={110} height={140} fill="#F7F3EA" stroke={INK} strokeWidth={3} />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={x + 122} y1={466 + i * 22} x2={x + 122 + Math.min(80, ip(t, [0.7 * d + i * 10, 0.7 * d + i * 10 + 10], [0, 80]))} y2={466 + i * 22} stroke={INK} strokeWidth={3} />
          ))}
        </g>
      ) : null}
      <Bulb x={x + 20} y={headTop(x)[1] - 30} k={bulbK(7)} t={t} id="s10" />
    </Svg>
  );
};

const S11: React.FC<SP> = ({ t, d, abs }) => {
  const ideas: [number, number, (k: number) => React.ReactNode][] = [
    [380, 300, () => <path d="M -40 -10 c -10 -40 40 -50 40 -10 c 0 -40 50 -30 40 10 c -10 30 -40 50 -40 50 c 0 0 -30 -20 -40 -50 Z" fill={RED} stroke={INK} strokeWidth={4} />],
    [700, 260, () => <g><circle r={40} fill="#F2C14E" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={Math.cos(i * 0.785) * 52} y1={Math.sin(i * 0.785) * 52} x2={Math.cos(i * 0.785) * 70} y2={Math.sin(i * 0.785) * 70} stroke={INK} strokeWidth={4} />)}</g>],
    [1020, 300, () => <g><rect x={-60} y={-30} width={110} height={60} fill="#F7F3EA" stroke={INK} strokeWidth={4} /><rect x={50} y={-12} width={14} height={24} fill={INK} /><rect x={-54} y={-24} width={70} height={48} fill="#9FD18B" /></g>],
    [1340, 260, () => <g><rect x={-50} y={-20} width={100} height={40} rx={20} fill="#F7F3EA" stroke={INK} strokeWidth={4} /><rect x={-50} y={-20} width={50} height={40} rx={20} fill={RED} stroke={INK} strokeWidth={4} /></g>],
    [1620, 300, () => <text textAnchor="middle" y={14} fontFamily="Caveat" fontWeight={600} fontSize={54} fill={INK}>∑ x²/dt</text>],
    [500, 470, () => <text textAnchor="middle" y={14} fontFamily="Caveat" fontWeight={600} fontSize={54} fill={INK}>∫ f(x) dx</text>],
    [880, 480, () => <g><circle r={40} fill="none" stroke={INK} strokeWidth={4} /><circle r={14} fill={INK} /><path d="M 0 -40 v -18 M 0 40 v 18 M -40 0 h -18 M 40 0 h 18" stroke={INK} strokeWidth={10} /></g>],
    [1500, 480, () => <text textAnchor="middle" y={14} fontFamily="Caveat" fontWeight={600} fontSize={54} fill={RED}>!!!</text>],
  ];
  const n = ip(t, [0.05 * d, 0.85 * d], [0, ideas.length]);
  const x = lerp(400, 1500, ip(t, [0.05 * d, 0.85 * d], [0, 1]));
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <rect x={260} y={170} width={1500} height={420} fill="#FBF8F1" stroke={INK} strokeWidth={8} />
      {ideas.map(([ix, iy, draw], i) => {
        const k = ip(n, [i, i + 0.6], [0, 1]);
        return k > 0 ? (
          <g key={i} transform={`translate(${ix} ${iy}) scale(${k})`}>
            {draw(k)}
          </g>
        ) : null;
      })}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${380 + i * 320} ${360} q 60 -40 140 ${-20 + i * 10}`} stroke={INK} strokeWidth={3} fill="none" opacity={ip(n, [i * 2 + 1, i * 2 + 2], [0, 0.6])} markerEnd="" />
      ))}
      <Hero t={t} abs={abs} x={x} facing={-1} brow={-0.4} mouth={0.7} hands={[null, [x - 120 + Math.sin(t * 1.2) * 30, 430 + Math.cos(t * 1.4) * 30]]} />
    </Svg>
  );
};

const S12: React.FC<SP> = ({ t, d }) => {
  const burst = t >= 0.72 * d;
  const wallX = 1380;
  const dots = Array.from({ length: 9 }, (_, i) => {
    const p = ((t * 9 + i * 80) % 1100) + 360;
    const x = burst ? p + 200 : Math.min(p, wallX - 30 - (i % 4) * 20);
    return x;
  });
  return (
    <>
      <Svg t={t}>
        <RoomShell t={t} />
        {/* neuron */}
        <circle cx={300} cy={520} r={80} fill="#F4D3A8" stroke={INK} strokeWidth={5} />
        <circle cx={300} cy={520} r={26} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
        {[0, 1, 2, 3, 4].map((i) => {
          const a = 1.8 + i * 0.6;
          return <path key={i} d={`M ${300 + Math.cos(a) * 78} ${520 + Math.sin(a) * 78} q ${Math.cos(a) * 60} ${Math.sin(a) * 40} ${Math.cos(a) * 120} ${Math.sin(a) * 110}`} stroke={INK} strokeWidth={5} fill="none" />;
        })}
        <rect x={380} y={504} width={1400} height={32} fill="#F7F3EA" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={440 + i * 150} y={498} width={90} height={44} rx={22} fill="url(#hatchLight)" stroke={INK} strokeWidth={3} />
        ))}
        {dots.map((x, i) => (
          <circle key={i} cx={x} cy={520} r={12} fill="#F2C14E" stroke={INK} strokeWidth={2} />
        ))}
        {!burst ? (
          <g opacity={ip(t, [0.25 * d, 0.3 * d], [0, 1])}>
            <rect x={wallX} y={380} width={40} height={280} fill="url(#hatch)" stroke={INK} strokeWidth={5} />
            <rect x={wallX - 120} y={180} width={300} height={170} rx={16} fill="#F7F3EA" stroke={INK} strokeWidth={6} />
            <Label x={wallX + 30} y={240} text="SPEED LIMIT" size={46} />
            <Label x={wallX + 30} y={312} text="~430 km/h" size={60} fill={RED} />
          </g>
        ) : (
          <Glow id="neuron-burst" cx={1500} cy={520} r={600} color="#F2C14E" intensity={ip(t, [0.72 * d, 0.8 * d], [1, 0.5])} />
        )}
      </Svg>
      <Sequence from={Math.round(0.72 * d)} durationInFrames={10} layout="none">
        <SpeedLines cx={wallX} cy={520} />
        <Flash />
      </Sequence>
    </>
  );
};

// ============ MINUTES 12–20: frozen ============
const FROST = "#9FB4C7";
const S13: React.FC<SP> = ({ t, d, abs }) => {
  const x = 700;
  const winX = 1150;
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      {/* big window with the frozen outside */}
      <rect x={winX} y={200} width={560} height={420} fill="#E9EEF0" stroke={INK} strokeWidth={8} />
      <g>
        {Array.from({ length: 40 }, (_, i) => (
          <line key={i} x1={winX + 20 + ((i * 97) % 520)} y1={220 + ((i * 53) % 370)} x2={winX + 16 + ((i * 97) % 520)} y2={236 + ((i * 53) % 370)} stroke="#6E8FA8" strokeWidth={3} strokeLinecap="round" />
        ))}
        <Gull x={winX + 300} y={330} t={4} s={2.2} />
      </g>
      <line x1={winX + 280} y1={200} x2={winX + 280} y2={620} stroke={INK} strokeWidth={5} />
      <line x1={winX} y1={410} x2={winX + 560} y2={410} stroke={INK} strokeWidth={5} />
      {/* table with a coffee mug and frozen steam */}
      <WobblyRect x={860} y={700} w={220} h={22} t={t} seed={41} fill="url(#hatch)" />
      <line x1={880} y1={722} x2={880} y2={GROUND} stroke={INK} strokeWidth={8} />
      <line x1={1060} y1={722} x2={1060} y2={GROUND} stroke={INK} strokeWidth={8} />
      <rect x={950} y={650} width={46} height={50} fill={PAPER} stroke={INK} strokeWidth={3} />
      <path d="M 960 640 q 15 -20 0 -40 q -15 -20 0 -40 M 984 640 q 15 -20 0 -40" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />
      <Hero t={t} abs={abs} x={x + ip(t, [0.3 * d, 0.6 * d], [0, 260], ease)} pose={t > 0.3 * d && t < 0.6 * d ? "walk" : "idle"} walkPhase={t * 0.3} brow={0.7} mouth={-0.2} headRot={-8} hands={t > 0.65 * d ? [null, [winX + 30, 480]] : undefined} />
      <Wash color={FROST} k={ip(t, [0, 0.1 * d], [0, 0.14])} />
    </Svg>
  );
};

const S14: React.FC<SP> = ({ t, d, abs }) => (
  <>
    <PushIn k={ip(t, [0, d], [1, 1.06])} ox={800} oy={600}>
      <Svg t={t}>
        <LivingRoom t={t} night={0.3} />
        <Character shadow x={1180} y={GROUND} t={t} scale={1.5} facing={-1} opacity={ip(t, [0.03 * d, 0.15 * d], [0, 1])} />
        <Friend t={t} abs={abs} x={1600} frozen {...LAUGH} />
        <Hero t={t} abs={abs} x={760} brow={0.8} mouth={-0.4} headRot={-10} />
        <Wash color={FROST} k={0.14} />
      </Svg>
    </PushIn>
    <SText text="No one will ever understand you." from={Math.round(0.1 * d)} dur={Math.round(0.88 * d)} x={1000} y={150} color={VIOLET} />
  </>
);

const Passerby: React.FC<{ x: number; facing: 1 | -1; ph: number; s?: number }> = ({ x, facing, ph, s = 1.15 }) => (
  <Character x={x} y={GROUND} t={0} scale={s} facing={facing} pose="walk" walkPhase={ph} tint={GREY} brow={0} mouth={0.2} />
);
const S15: React.FC<SP> = ({ t, d, abs }) => {
  const walk = ip(t, [0, 0.45 * d], [0, 1]);
  const x = lerp(250, 1060, walk);
  const wave = t > 0.48 * d && t < 0.75 * d;
  return (
    <Svg t={t}>
      <Street t={t} offset={0} />
      <Passerby x={600} facing={1} ph={1.2} />
      <Passerby x={1200} facing={-1} ph={2.4} />
      <Passerby x={1650} facing={-1} ph={0.4} s={1.05} />
      <Dog x={1400} floor={GROUND} t={0} bark={1} />
      <Label x={1480} y={GROUND - 90} text="WOOF" size={40} rot={-8} />
      <circle cx={900} cy={420} r={26} fill={RED} stroke={INK} strokeWidth={3} />
      <path d="M 860 470 q -20 20 -50 30" stroke={INK} strokeWidth={2} fill="none" opacity={0.4} />
      <Hero t={t} abs={abs} x={x} pose={walk < 1 ? "walk" : "idle"} walkPhase={walk * Math.PI * 8} brow={0.6} mouth={-0.1} hands={wave ? [null, [1180 + Math.sin(t * 0.6) * 40, 470]] : undefined} />
      <Wash color={FROST} k={0.16} />
    </Svg>
  );
};

const S16: React.FC<SP> = ({ t, d, abs }) => {
  const notes = ["HELLO?", "CAN YOU HEAR ME?", "PLEASE BLINK", "...HI"];
  const i = Math.min(3, Math.floor((t / d) * 4));
  const x = 760;
  const note: Pt = [x + 260, 600];
  return (
    <Svg t={t}>
      <LivingRoom t={t} />
      <Friend t={t} abs={abs} x={1350} frozen {...LAUGH} />
      <Hero t={t} abs={abs} x={x} brow={0.6 + i * 0.1} mouth={0} hands={[[note[0] - 70, note[1] + 60], [note[0] + 70, note[1] + 60]]} />
      <rect x={note[0] - 130} y={note[1] - 70} width={260} height={140} fill="#FBF8F1" stroke={INK} strokeWidth={4} transform={`rotate(${(i % 2 ? 3 : -3)} ${note[0]} ${note[1]})`} />
      <text x={note[0]} y={note[1] + 14} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={i === 0 || i === 3 ? 50 : 36} fill={INK}>
        {notes[i]}
      </text>
      {/* pile of used notes */}
      {Array.from({ length: i }, (_, k) => (
        <rect key={k} x={480 + k * 30} y={GROUND - 14 - k * 4} width={120} height={14} fill="#FBF8F1" stroke={INK} strokeWidth={2} />
      ))}
      <Wash color={FROST} k={0.14} />
    </Svg>
  );
};

// ============ LOW POINT + PUSH BACK ============
const S17: React.FC<SP> = ({ t, d, abs }) => {
  const x = 800;
  return (
    <>
      <PushIn k={ip(t, [0, d], [1, 1.1])} ox={x} oy={700}>
        <Svg t={t}>
          <LivingRoom t={t} night={0.85} />
          <Character shadow x={1250} y={GROUND} t={t} scale={ip(t, [0, 0.5 * d], [1.6, 2.3], ease)} facing={-1} opacity={ip(t, [0, 0.08 * d], [0, 1])} />
          <Hero t={t} abs={abs} x={x} y={sitY(GROUND)} pose="sit" feet={[[x + 70, GROUND], [x + 90, GROUND]]} brow={1} mouth={-0.5} headRot={14} hands={[[x + 70, GROUND - 120], [x + 90, GROUND - 110]]} />
          {/* notebooks of answers, unread */}
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={420 + (i % 3) * 20} y={GROUND - 16 - i * 16} width={110} height={16} fill="#ECE5D6" stroke={INK} strokeWidth={2} />
          ))}
        </Svg>
      </PushIn>
      <SText text="You're alone. Forever." from={Math.round(0.12 * d)} dur={Math.round(0.85 * d)} x={640} y={330} color={VIOLET} />
    </>
  );
};

const S18: React.FC<SP> = ({ t, d, abs }) => {
  const look = ip(t, [0.1 * d, 0.25 * d], [0, 1]);
  const flick = ip(t, [0.4 * d, d], [1, 0.25]) * (0.75 + 0.25 * Math.sin(t * 0.9));
  return (
    <PushIn k={ip(t, [0.2 * d, d], [1, 1.25], ease)} ox={1300} oy={560}>
      <Svg t={t}>
        <LivingRoom t={t} night={ip(t, [0, d], [0.85, 0.35])} />
        <Glow id="laugh-sun" cx={1350} cy={500} r={520} color="#F2C14E" intensity={ip(t, [0.15 * d, 0.5 * d], [0.2, 1])} />
        <Character shadow x={1720} y={GROUND} t={t} scale={2.1} facing={-1} opacity={flick} />
        <Friend t={t} abs={abs} x={1350} frozen {...LAUGH} />
        <Hero t={t} abs={abs} x={800} y={sitY(GROUND)} pose="sit" feet={[[870, GROUND], [890, GROUND]]} brow={lerp(1, -0.2, look)} mouth={lerp(-0.5, 0.6, ip(t, [0.5 * d, 0.8 * d], [0, 1]))} headRot={lerp(14, -16, look)} />
      </Svg>
    </PushIn>
  );
};

const S19: React.FC<SP> = ({ t, d, abs }) => {
  const x = 700;
  const books = Math.floor(ip(t, [0.05 * d, 0.95 * d], [0, 60]));
  const shadowK = ip(t, [0, 0.7 * d], [1, 0]);
  return (
    <>
      <Svg t={t}>
        <RoomShell t={t} window={{ x: 1450 }} />
        <WobblyRect x={560} y={680} w={320} h={24} t={t} seed={51} fill="url(#hatch)" />
        <line x1={580} y1={704} x2={580} y2={GROUND} stroke={INK} strokeWidth={8} />
        <line x1={860} y1={704} x2={860} y2={GROUND} stroke={INK} strokeWidth={8} />
        {Array.from({ length: books }, (_, i) => {
          const col = Math.floor(i / 12);
          return <rect key={i} x={960 + col * 130} y={GROUND - 18 - (i % 12) * 18} width={110} height={18} fill={i % 3 ? "#F7F3EA" : "#ECE5D6"} stroke={INK} strokeWidth={2} />;
        })}
        <Hero t={t} abs={abs} x={x - 230} y={sitY(GROUND - 230)} pose="sit" feet={[[x - 120, GROUND], [x - 100, GROUND]]} brow={-0.4} mouth={0.6} hands={[[x + 20, 660], [x + 60 + Math.sin(t * 1.6) * 30, 668]]} />
        <rect x={x - 280} y={GROUND - 230} width={120} height={14} fill="url(#hatch)" stroke={INK} strokeWidth={2} />
        <line x1={x - 270} y1={GROUND - 216} x2={x - 270} y2={GROUND} stroke={INK} strokeWidth={6} />
        <line x1={x - 170} y1={GROUND - 216} x2={x - 170} y2={GROUND} stroke={INK} strokeWidth={6} />
        <rect x={x + 10} y={668} width={110} height={12} fill="#F7F3EA" stroke={INK} strokeWidth={2} />
        <Character shadow x={1750} y={GROUND} t={t} scale={lerp(0.6, 1.6, shadowK)} facing={-1} opacity={shadowK} />
        <Wash color={FROST} k={ip(t, [0, d], [0.12, 0.04])} />
      </Svg>
      {[0.3, 0.55, 0.8].map((f, i) => (
        <Sequence key={f} from={Math.round(f * d)} durationInFrames={20} layout="none">
          <RepCounter text={["x100", "x1,000", "x5,000"][i]} x={1100} y={420} />
        </Sequence>
      ))}
    </>
  );
};

const Fridge: React.FC<{ t: number; x: number }> = ({ t, x }) => (
  <g>
    <WobblyRect x={x} y={260} w={300} h={GROUND - 260} t={t} seed={61} fill="#F7F3EA" />
    <line x1={x} y1={470} x2={x + 300} y2={470} stroke={INK} strokeWidth={4} />
    <rect x={x + 250} y={320} width={14} height={100} rx={7} fill={INK} />
    <rect x={x + 250} y={520} width={14} height={140} rx={7} fill={INK} />
  </g>
);
const S20: React.FC<SP> = ({ t, d, abs }) => {
  const fx = 1100;
  const stick = ip(t, [0.2 * d, 0.32 * d], [0, 1], ease);
  const note: Pt = [lerp(900, fx + 120, stick), lerp(560, 540, stick)];
  const zoom = ip(t, [0.42 * d, 0.6 * d], [1, 2.2], ease);
  return (
    <PushIn k={zoom} ox={fx + 120} oy={540}>
      <Svg t={t}>
        <Kitchen t={t} table={false} />
        <Fridge t={t} x={fx} />
        <Hero t={t} abs={abs} x={760} brow={-0.1} mouth={0.6} hands={t < 0.4 * d ? [null, [note[0] - 60, note[1] + 10]] : undefined} />
        <g transform={`rotate(${lerp(-10, -3, stick)} ${note[0]} ${note[1]})`}>
          <rect x={note[0] - 85} y={note[1] - 85} width={170} height={170} fill="#FBE9A0" stroke={INK} strokeWidth={3} />
          <text x={note[0]} y={note[1] - 30} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={36} fill={INK}>
            Slow down.
          </text>
          <text x={note[0]} y={note[1] + 12} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={36} fill={INK}>
            Listen.
          </text>
          <text x={note[0]} y={note[1] + 54} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={36} fill={RED}>
            Be kind.
          </text>
        </g>
        {stick >= 1 ? <circle cx={note[0]} cy={note[1] - 80} r={9} fill={RED} stroke={INK} strokeWidth={2} /> : null}
        <Wash color={FROST} k={0.06} />
      </Svg>
    </PushIn>
  );
};

// ============ ENDING ============
const SunRoom: React.FC<{ t: number; gold: number }> = ({ t, gold }) => (
  <g>
    <RoomShell t={t} window={{ x: 1450 }} />
    <polygon points={`1450,230 1690,230 1500,${GROUND + 60} 900,${GROUND + 60}`} fill="#F2C14E" opacity={0.22 + 0.18 * gold} />
    <Glow id="sunroom" cx={1250} cy={700} r={700} color="#F2C14E" intensity={0.6 + 0.4 * gold} />
    {Array.from({ length: 16 }, (_, i) => (
      <circle key={i} cx={1000 + ((i * 131) % 600)} cy={300 + ((i * 89) % 500) - (t * 0.05 * (1 - gold)) } r={3} fill={INK} opacity={0.35} />
    ))}
  </g>
);
const Pair: React.FC<{ t: number; abs: number; settle: number; smile: number; closed?: boolean }> = ({ t, abs, settle, smile, closed }) => {
  const hx = lerp(700, 1000, settle);
  return (
    <g>
      <Friend t={t} abs={abs} x={1220} y={sitY(GROUND)} pose="sit" feet={[[1110, GROUND], [1090, GROUND]]} frozen {...LAUGH} />
      {settle < 1 ? (
        <Hero t={t} abs={abs} x={hx} pose="walk" walkPhase={t * 0.3} brow={0} mouth={0.5} />
      ) : (
        <Hero t={t} abs={abs} x={1000} y={sitY(GROUND)} pose="sit" feet={[[1100, GROUND], [1120, GROUND]]} brow={-0.3} mouth={smile} headRot={-12} eyesClosed={closed} />
      )}
    </g>
  );
};
const S21: React.FC<SP> = ({ t, d, abs }) => (
  <Svg t={t}>
    <SunRoom t={t} gold={0} />
    <Pair t={t} abs={abs} settle={ip(t, [0, 0.25 * d], [0, 1])} smile={ip(t, [0.3 * d, 0.6 * d], [0.2, 0.9])} />
  </Svg>
);
const S22: React.FC<SP> = ({ t, d, abs }) => (
  <PushIn k={ip(t, [0, d], [1, 1.12])} ox={1100} oy={620}>
    <Svg t={t}>
      <SunRoom t={t} gold={ip(t, [0, d], [0.2, 1])} />
      <Pair t={t} abs={abs} settle={1} smile={1} closed={t > 0.5 * d} />
      <Wash color="#F2C14E" k={ip(t, [0, d], [0, 0.18])} />
    </Svg>
  </PushIn>
);
const S23: React.FC<SP> = ({ t, d, abs }) => (
  <PushIn k={ip(t, [0, d], [1.12, 1.22])} ox={1100} oy={620}>
    <Svg t={t}>
      <SunRoom t={t} gold={1} />
      <Pair t={t} abs={abs} settle={1} smile={1} closed />
      <Wash color="#F2C14E" k={ip(t, [0, d], [0.18, 0.3])} />
    </Svg>
  </PushIn>
);

// ---------------- counters ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-alarm", S01],
  ["s02-graph", S02],
  ["s03-science", S03],
  ["s04-crossword", S04],
  ["s05-books", S05],
  ["s06-languages", S06],
  ["s07-toaster", S07],
  ["s08-hungry", S08],
  ["s09-glass", S09],
  ["s10-friend", S10],
  ["s11-whiteboard", S11],
  ["s12-neurons", S12],
  ["s13-freeze", S13],
  ["s14-shadow", S14],
  ["s15-alone", S15],
  ["s16-talk", S16],
  ["s17-low", S17],
  ["s18-smile", S18],
  ["s19-letters", S19],
  ["s20-note", S20],
  ["s21-sit", S21],
  ["s22-forever", S22],
  ["s23-end", S23],
];
const stateAt = (f: number) => {
  let m = 0;
  let from = 0;
  for (const [id] of ORDER) {
    if (f >= SC[id].from && META[id].minute !== m) {
      m = META[id].minute;
      from = SC[id].from;
    }
  }
  return { m, from };
};
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f >= TITLE.from) return null;
  const { m, from } = stateAt(f);
  if (m <= 0) return null;
  const k = spring({ frame: f - from, fps, config: { damping: 8, stiffness: 220 } });
  const base: React.CSSProperties = {
    position: "absolute",
    left: 48,
    fontFamily: "Caveat",
    fontWeight: 600,
    color: INK,
    WebkitTextStroke: "9px #F3EEE3",
    paintOrder: "stroke fill",
    transformOrigin: "0 50%",
    letterSpacing: 3,
  };
  const feel = feelsLike(m);
  return (
    <>
      <div style={{ ...base, top: BAR + 16, fontSize: 64, scale: `${1.5 - 0.5 * k}` }}>MINUTE {m}</div>
      <div style={{ ...base, top: BAR + 92, fontSize: 52, color: RED, scale: `${1.4 - 0.4 * k}` }}>IQ {fmtIQ(m)}</div>
      {feel ? <div style={{ ...base, top: BAR + 156, fontSize: 38, scale: `${1.3 - 0.3 * k}` }}>1 min feels like: {feel}</div> : null}
    </>
  );
};

// ---------------- sound ----------------
const WORD = "ENOUGH";
const droneVolume = (abs: number) =>
  interpolate(abs, [0, FROZEN_FROM - 200, FROZEN_FROM, SC["s17-low"].from, SC["s18-smile"].from + 120, SC["s19-letters"].from], [0.02, 0.05, 0.12, 0.2, 0.2, 0], clamp);
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) => (META[id].sfx ?? []).filter(([, , v]) => v > 0).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={at(id, x)} src={sfx(name)} volume={vol} />));
  const drones = Array.from({ length: Math.ceil(SC["s19-letters"].from / 300) + 1 }, (_, i) => i * 300);
  const warm = [SC["s18-smile"].from + 150, SC["s21-sit"].from, SC["s21-sit"].from + 200, SC["s22-forever"].from + 60, SC["s22-forever"].from + 260, SC["s23-end"].from, TITLE.from + 120];
  return (
    <>
      <VoiceTrack manifest={VO} />
      {drones.map((s) => (
        <Audio key={`drone-${s}`} name="Drone" from={s} src={sfx("drone")} durationInFrames={360} volume={(f) => droneVolume(s + f)} />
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
        <TitleCard word={WORD} line1="You don't need to know everything to be enough." line2="...still trying to figure it all out?" />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const IQDoubling: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
