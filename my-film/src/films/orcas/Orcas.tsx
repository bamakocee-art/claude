// "I Was Raised by Orcas for 7 Years… They Had a Plan"  —  word: MEMORY
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist (real science): orca families are led by post-menopausal grandmothers who remember where the
// salmon are in bad years. The boy's six years of scratch-marks make HIM the pod's memory. And wild orcas
// really have offered food to humans (2023 study); grandmothers share food to teach.
// Growth rules: frame 1 is mid-action, the first ~30 s cut every 2-3 s, new split above/under-water camera.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Defs, Glow, KillerWhale, Sailboat, Salmon, Stars } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const ORCAS_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const TEAL = "#2F7F86";
const YEL = "#FFE14D";
const WATER = "#3F6576";
const DEEP = "#24404D";
const SKY = { storm: "#59606E", day: "#DCE3E4", dusk: "#E6C3A3", night: "#18202F", fog: "#C9CFCF" } as const;
type Sky = keyof typeof SKY;

type Cue = [number, string, number];
type Meta = { year: number; fish: number; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-charge": { year: 0, fish: 0, sfx: [[0, "underwater", 0.4], [0, "clicks", 0.35], [0.3, "whoosh", 0.4], [0.7, "orcacall", 0.3]] },
  "s02-lift": { year: 0, fish: 0, sfx: [[0.02, "splash", 0.45], [0.25, "pop", 0.3], [0.4, "waves", 0.25], [0.66, "splash", 0.35], [0.7, "thud", 0.3]] },
  "s03-fish": { year: 0, fish: 3, sfx: [[0.05, "slosh", 0.35], [0.12, "pop", 0.35], [0.3, "slosh", 0.3], [0.34, "pop", 0.35], [0.5, "pop", 0.35], [0.56, "pop", 0.35], [0.62, "pop", 0.35], [0.78, "orcacall", 0.25]] },
  "s04-storm": { year: 0, fish: 0, sfx: [[0, "wind", 0.3], [0.02, "waves", 0.35], [0.3, "tide", 0.45], [0.55, "hit", 0.3], [0.56, "splash", 0.4], [0.8, "whoosh", 0.3]] },
  "s05-notch": { year: 0, fish: 3, sfx: [[0.02, "underwater", 0.3], [0.1, "orcacall", 0.25], [0.3, "splash", 0.3], [0.6, "pop", 0.35], [0.75, "pop", 0.35]] },
  "s06-cold": { year: 0, fish: 3, sfx: [[0.02, "waves", 0.3], [0.2, "pop", 0.35], [0.4, "clocktick", 0.3], [0.6, "creak", 0.25], [0.8, "slosh", 0.3]] },
  "s07-offer": { year: 0, fish: 5, sfx: [[0.05, "splash", 0.3], [0.12, "slosh", 0.35], [0.25, "splash", 0.25], [0.32, "slosh", 0.35], [0.5, "pop", 0.35], [0.7, "pop", 0.35]] },
  "s08-whistle": { year: 1, fish: 40, sfx: [[0.1, "creak", 0.35], [0.3, "ding", 0.3], [0.5, "whistleblast", 0.4], [0.68, "orcacall", 0.35], [0.72, "splash", 0.3], [0.78, "orcacall", 0.25]] },
  "s09-dialect": { year: 1, fish: 120, sfx: [[0.05, "orcacall", 0.25], [0.3, "orcacall", 0.2], [0.55, "whistleblast", 0.3], [0.62, "orcacall", 0.3], [0.85, "warm", 0.2]] },
  "s10-life": { year: 2, fish: 400, sfx: [[0.02, "drip", 0.3], [0.18, "thud", 0.3], [0.36, "slurp", 0.3], [0.52, "splash", 0.3], [0.6, "boing", 0.3], [0.8, "pop", 0.35]] },
  "s11-marks": { year: 3, fish: 900, sfx: [[0.1, "scribble", 0.3], [0.3, "scribble", 0.3], [0.5, "pop", 0.3], [0.7, "pop", 0.3]] },
  "s12-shadow": { year: 4, fish: 1400, sfx: [[0.02, "splash", 0.3], [0.2, "bubbles", 0.35], [0.45, "gasp", 0.35], [0.66, "whoosh", 0.5]] },
  "s13-ship": { year: 5, fish: 1800, sfx: [[0.02, "horn", 0.35], [0.1, "hum", 0.35], [0.4, "clicks", 0.3], [0.6, "hum", 0.3]] },
  "s14-gone": { year: 6, fish: 2100, sfx: [[0.05, "orcacall", 0.2], [0.4, "splash", 0.25], [0.5, "bubbles", 0.3], [0.8, "wind", 0.2]] },
  "s15-hunger": { year: 6, fish: 2100, sfx: [[0.05, "underwater", 0.3], [0.3, "pop", 0.35], [0.82, "whoosh", 0.55]] },
  "s16-wall": { year: 6, fish: 2100, sfx: [[0.1, "chime", 0.25], [0.5, "ding", 0.35], [0.8, "warm", 0.25]] },
  "s17-lead": { year: 6, fish: 2100, sfx: [[0.05, "thud", 0.3], [0.15, "thud", 0.3], [0.35, "whistleblast", 0.4], [0.5, "orcacall", 0.3], [0.6, "paddle", 0.3], [0.75, "paddle", 0.3]] },
  "s18-salmon": { year: 6, fish: 2400, sfx: [[0.05, "splash", 0.3], [0.3, "pop", 0.35], [0.45, "pop", 0.35], [0.6, "pop", 0.4], [0.7, "cheer", 0.2], [0.75, "warm", 0.3]] },
  "s19-truth": { year: 7, fish: 2500, sfx: [[0.05, "slosh", 0.3], [0.4, "pop", 0.35], [0.7, "chime", 0.3]] },
  "s20-boat": { year: 7, fish: 2600, sfx: [[0.02, "horn", 0.25], [0.15, "splash", 0.25], [0.35, "beep", 0.3], [0.6, "whistleblast", 0.35], [0.7, "pop", 0.35]] },
  "s21-end": { year: 7, fish: 2600, sfx: [[0.05, "waves", 0.25], [0.3, "orcacall", 0.25], [0.6, "whistleblast", 0.3], [0.64, "orcacall", 0.3], [0.75, "warm", 0.3]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; headRot?: number; hands?: [Pt | null, Pt | null]; squash?: number; squat?: number; eyesClosed?: boolean; walkPhase?: number; whistle?: boolean; opacity?: number; rot?: number; tired?: number };
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 0.95} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} squash={p.squash} squat={p.squat} eyesClosed={p.eyesClosed} opacity={p.opacity} rot={p.rot} tired={p.tired} item={p.whistle ? "whistle" : null} />
);
const Shadow: React.FC<{ t: number; x: number; y: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, y, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={y} t={t} scale={s} facing={facing} />
  </g>
);

// ---------------- helpers ----------------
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
// camera: zoom k around (ox, oy) plus a pan (dx, dy)
const Cam: React.FC<{ k?: number; ox?: number; oy?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ k = 1, ox = 960, oy = 540, dx = 0, dy = 0, children }) => (
  <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${k})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);
const Label: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; opacity?: number; rot?: number }> = ({ x, y, text, size = 48, fill = INK, anchor = "middle", opacity = 1, rot = 0 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Caveat" fontWeight={700} fontSize={size} fill={fill} stroke={fill === PAPER || fill === YEL ? INK : PAPER} strokeWidth={9} paintOrder="stroke" opacity={opacity} transform={`rotate(${rot} ${x} ${y})`}>
    {text}
  </text>
);
const Pop: React.FC<{ t: number; from: number; x: number; y: number; text: string; size?: number; fill?: string; rot?: number; until?: number; anchor?: "start" | "middle" | "end" }> = ({ t, from, x, y, text, size = 56, fill = INK, rot = 0, until = 1e9, anchor = "middle" }) => {
  if (t < from || t > until) return null;
  const k = ip(t - from, [0, 4, 9], [1.4, 0.9, 1]);
  const o = ip(t, [until - 8, until], [1, 0]);
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} opacity={o}>
      <Label x={x} y={y} text={text} size={size} fill={fill} rot={rot} anchor={anchor} />
    </g>
  );
};
const SText: React.FC<{ text: string; from: number; dur: number; x: number; y?: number; size?: number }> = ({ text, from, dur, x, y = 170, size = 70 }) => {
  const st = useArtStyle();
  const f = useT();
  const cx = Math.min(Math.max(x, 520), 1400);
  return (
    <div style={{ position: "absolute", left: cx - 500, width: 1000, top: y, textAlign: "center", fontFamily: st.font, fontWeight: 600, fontSize: size, color: VIOLET, WebkitTextStroke: "10px #F3EEE3", paintOrder: "stroke fill", opacity: ip(f, [from, from + 10, from + dur - 10, from + dur], [0, 1, 1, 0]) }}>
      {text}
    </div>
  );
};
// picks the active shot from [startFrame, element] pairs
const Shots: React.FC<{ t: number; shots: [number, React.ReactNode][] }> = ({ t, shots }) => {
  let cur = shots[0][1];
  for (const [from, el] of shots) if (t >= from) cur = el;
  return <>{cur}</>;
};

// ---------------- the sea: split above / under water ----------------
const surfacePath = (t: number, wl: number, amp = 1) => `M -40 ${wl} ${Array.from({ length: 26 }, (_, i) => `q 40 ${(-10 + Math.sin(t * 0.12 + i * 1.3) * 5) * amp} 80 0`).join(" ")} L 2000 ${H + 40} L -40 ${H + 40} Z`;
const Sea: React.FC<{ t: number; wl: number; sky?: Sky; above?: React.ReactNode; below?: React.ReactNode; mid?: React.ReactNode; front?: React.ReactNode; amp?: number; rays?: boolean; sun?: [number, number] }> = ({ t, wl, sky = "day", above, below, mid, front, amp = 1, rays = true, sun }) => {
  const dark = sky === "night" || sky === "storm";
  return (
    <g>
      <rect x={-40} y={-40} width={W + 80} height={H + 80} fill={SKY[sky]} />
      {sky === "night" ? <Stars t={t} /> : null}
      {sun ? (
        <g>
          <Glow id="sun" cx={sun[0]} cy={sun[1]} r={260} color="#F2B33D" intensity={0.6} />
          <circle cx={sun[0]} cy={sun[1]} r={70} fill="#F2C14E" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {sky === "storm" ? <path d={`M 0 120 Q 300 40 600 110 T 1200 100 T 1920 120 L 1920 -40 L 0 -40 Z`} fill="#3E4450" /> : null}
      {above}
      <path d={surfacePath(t, wl, amp)} fill={dark ? "#2A4250" : WATER} />
      <rect x={-40} y={wl + 260} width={W + 80} height={H} fill={DEEP} opacity={0.55} />
      <rect x={-40} y={wl + 520} width={W + 80} height={H} fill={DEEP} opacity={0.6} />
      {rays
        ? [300, 760, 1240, 1640].map((rx, i) => (
            <path key={rx} d={`M ${rx - 40 + Math.sin(t * 0.03 + i) * 20} ${wl} L ${rx + 40 + Math.sin(t * 0.03 + i) * 20} ${wl} L ${rx + 180} ${H} L ${rx + 60} ${H} Z`} fill={PAPER} opacity={0.07} />
          ))
        : null}
      {below}
      <rect x={-40} y={wl + 10} width={W + 80} height={H} fill={WATER} opacity={0.16} />
      {mid}
      {/* the near water surface over anything that crosses it */}
      <path d={surfacePath(t + 7, wl + 6, amp)} fill={dark ? "#2A4250" : WATER} opacity={0.5} />
      <path d={surfacePath(t, wl, amp).split(" L 2000")[0]} stroke={PAPER} strokeWidth={4} fill="none" opacity={0.8} />
      {front}
    </g>
  );
};
// a little lifting burst of spray
const Spray: React.FC<{ t: number; at: number; x: number; y: number; s?: number }> = ({ t, at, x, y, s = 1 }) => {
  const u = (t - at) / 24;
  if (u < 0 || u > 1) return null;
  return (
    <g opacity={1 - u}>
      {Array.from({ length: 9 }, (_, i) => {
        const a = -Math.PI * (0.15 + 0.7 * (i / 8));
        const r = 140 * s * u;
        return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r + 160 * s * u * u} r={(10 - 5 * u) * s} fill={PAPER} stroke={INK} strokeWidth={2} />;
      })}
    </g>
  );
};
const Bubbles: React.FC<{ t: number; x: number; y: number; n?: number; spread?: number }> = ({ t, x, y, n = 6, spread = 30 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const ph = ((t * 1.6 + i * 37) % 120) / 120;
      return <circle key={i} cx={x + Math.sin(i * 2.1 + t * 0.1) * spread} cy={y - ph * 260} r={4 + (i % 3) * 3} fill="none" stroke={PAPER} strokeWidth={2.5} opacity={1 - ph} />;
    })}
  </g>
);
const Rings: React.FC<{ t: number; x: number; y: number; color?: string; n?: number; speed?: number; max?: number; dir?: number }> = ({ t, x, y, color = PAPER, n = 4, speed = 2.2, max = 280, dir = 0 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const r = ((t * speed + (i * max) / n) % max) + 10;
      return <path key={i} d={`M ${x + Math.cos(dir - 0.7) * r} ${y + Math.sin(dir - 0.7) * r} A ${r} ${r} 0 0 1 ${x + Math.cos(dir + 0.7) * r} ${y + Math.sin(dir + 0.7) * r}`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" opacity={1 - r / max} />;
    })}
  </g>
);

// ---------------- the rock and its dead beacon ----------------
const RX = 900; // rock centre
const WL = 720; // usual water line
const TOP = 610; // where he stands
const Rock: React.FC<{ t: number; x?: number; top?: number; box?: number; shelter?: boolean; marks?: number; barrel?: boolean }> = ({ t, x = RX, top = TOP, box = 0, shelter = false, marks = 0, barrel = false }) => (
  <g>
    <path d={`M ${x - 330} ${WL + 160} L ${x - 280} ${top + 40} Q ${x - 230} ${top - 6} ${x - 150} ${top} L ${x + 170} ${top} Q ${x + 260} ${top + 10} ${x + 300} ${top + 60} L ${x + 360} ${WL + 160} Z`} fill="#8A877F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${x - 330} ${WL + 160} L ${x - 280} ${top + 40} Q ${x - 230} ${top - 6} ${x - 150} ${top} L ${x + 170} ${top} Q ${x + 260} ${top + 10} ${x + 300} ${top + 60} L ${x + 360} ${WL + 160} Z`} fill="url(#hatch)" opacity={0.35} />
    <path d={`M ${x - 200} ${top + 40} l 50 30 M ${x + 60} ${top + 30} l 70 40 M ${x + 220} ${top + 60} l 30 50`} stroke={INK} strokeWidth={3} />
    {/* concrete beacon base, lamp pole and dead lamp */}
    <rect x={x + 40} y={top - 120} width={170} height={120} fill="#C9C3B6" stroke={INK} strokeWidth={4} />
    <rect x={x + 40} y={top - 120} width={170} height={120} fill="url(#hatchLight)" opacity={0.5} />
    {Array.from({ length: Math.round(marks) }, (_, i) => (
      <path key={i} d={i % 5 === 4 ? `M ${x + 52 + (Math.floor(i / 5) % 5) * 30} ${top - 96 + (Math.floor(i / 25) % 4) * 24} l 26 -14` : `M ${x + 56 + (Math.floor(i / 5) % 5) * 30 + (i % 5) * 5} ${top - 108 + (Math.floor(i / 25) % 4) * 24} l 0 20`} stroke={INK} strokeWidth={2.5} />
    ))}
    <rect x={x + 112} y={top - 430} width={26} height={310} fill="#A9A396" stroke={INK} strokeWidth={4} />
    <rect x={x + 84} y={top - 500} width={82} height={74} rx={8} fill="#8E8A80" stroke={INK} strokeWidth={4} />
    <rect x={x + 98} y={top - 488} width={54} height={46} rx={4} fill="#5C6066" stroke={INK} strokeWidth={3} />
    <path d={`M ${x + 76} ${top - 500} L ${x + 125} ${top - 530} L ${x + 174} ${top - 500} Z`} fill="#6E6A62" stroke={INK} strokeWidth={4} />
    {/* emergency box */}
    <rect x={x + 150} y={top - 190} width={70} height={56} fill="#B8B2A4" stroke={INK} strokeWidth={4} />
    <path d={`M ${x + 176} ${top - 170} h 18 M ${x + 185} ${top - 179} v 18`} stroke={RED} strokeWidth={5} />
    <g transform={`rotate(${-100 * box} ${x + 150} ${top - 190})`}>
      <rect x={x + 150} y={top - 200} width={70} height={12} fill="#A39D90" stroke={INK} strokeWidth={3} />
    </g>
    {shelter ? (
      <g>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M ${x - 240 + i * 34} ${top} L ${x + 40} ${top - 190 + i * 6}`} stroke="#8C7356" strokeWidth={14} strokeLinecap="round" />
        ))}
        <path d={`M ${x - 250} ${top} L ${x + 40} ${top - 196}`} stroke={INK} strokeWidth={3} />
      </g>
    ) : null}
    {barrel ? (
      <g>
        <rect x={x - 300} y={top - 4} width={0} height={0} />
        <path d={`M ${x - 140} ${top} l -10 -70 l 80 0 l -10 70 Z`} fill="#9C8C70" stroke={INK} strokeWidth={4} />
        <path d={`M ${x - 148} ${top - 50} h 76`} stroke={INK} strokeWidth={3} />
      </g>
    ) : null}
    {/* little wash of surf at the base */}
    <path d={`M ${x - 340} ${WL + 4} q 30 ${-14 + Math.sin(t * 0.2) * 6} 60 0 M ${x + 300} ${WL + 4} q 30 ${-14 + Math.sin(t * 0.2 + 1) * 6} 60 0`} stroke={PAPER} strokeWidth={5} fill="none" />
  </g>
);
// the wall close-up: six years of scratch marks and salmon notes
const Wall: React.FC<{ t: number; k: number; glow?: number }> = ({ t, k, glow = 0 }) => {
  const notes: [number, number, string][] = [
    [380, 300, "spring: north cove"],
    [1000, 300, "summer: kelp edge"],
    [380, 640, "autumn: river mouth"],
    [1000, 640, "bad year? → RIVER"],
  ];
  const marks = Math.round(260 * k);
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#C9C3B6" />
      <rect x={0} y={0} width={W} height={H} fill="url(#hatchLight)" opacity={0.6} />
      {glow > 0 ? <Glow id="wallglow" cx={1080} cy={700} r={500} color="#F2C14E" intensity={0.5 * glow} /> : null}
      {Array.from({ length: marks }, (_, i) => {
        const col = i % 52;
        const row = Math.floor(i / 52);
        const gx = 140 + col * 32;
        const gy = 150 + row * 170;
        return i % 5 === 4 ? <path key={i} d={`M ${gx - 34} ${gy + 30} l 40 -22`} stroke={INK} strokeWidth={3} /> : <path key={i} d={`M ${gx} ${gy} l ${Math.sin(i) * 3} 50`} stroke={INK} strokeWidth={3} />;
      })}
      {notes.map(([nx, ny, txt], i) =>
        k > 0.25 + i * 0.15 ? (
          <g key={i}>
            <Salmon x={nx} y={ny + 70} t={t} s={1.1} phase={i} />
            <Label x={nx + 90} y={ny + 84} text={txt} size={54} anchor="start" fill={i === 3 ? RED : INK} />
          </g>
        ) : null,
      )}
    </g>
  );
};
const Raft: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 0.12) * 5}) rotate(${Math.sin(t * 0.1) * 2})`}>
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={-150} y={-12 + i * 0} width={300} height={22} rx={11} fill="#8C7356" stroke={INK} strokeWidth={3.5} transform={`translate(0 ${i * 6 - 12})`} />
    ))}
    <path d="M -100 -18 v 30 M 0 -18 v 30 M 100 -18 v 30" stroke={INK} strokeWidth={5} />
  </g>
);
const CargoShip: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -900 -40 L 700 -40 L 820 -150 L 860 -150 L 780 120 L -840 120 Z" fill="#3B3F46" stroke={INK} strokeWidth={6} />
    <rect x={-860} y={-40} width={1600} height={14} fill={RED} opacity={0.7} />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={-760 + i * 110} y={-150 - (i % 3) * 40} width={104} height={110 + (i % 3) * 40} fill={["#8E8A80", "#6F7C84", "#A39D90"][i % 3]} stroke={INK} strokeWidth={4} />
    ))}
    <rect x={540} y={-330} width={140} height={290} fill="#D7D1C4" stroke={INK} strokeWidth={5} />
    <rect x={560} y={-300} width={100} height={30} fill="#5C6066" />
    <rect x={590} y={-400} width={40} height={70} fill="#6E6A62" stroke={INK} strokeWidth={4} />
  </g>
);
const ResearchBoat: React.FC<{ x: number; y: number; t: number; cable?: number; s?: number }> = ({ x, y, t, cable = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 0.1) * 6}) scale(${s}) rotate(${Math.sin(t * 0.08) * 1.5})`}>
    <path d="M -300 -30 L 300 -30 L 250 60 L -260 60 Z" fill="#E8E1D2" stroke={INK} strokeWidth={5} />
    <rect x={-300} y={-30} width={600} height={14} fill={TEAL} />
    <rect x={-120} y={-150} width={200} height={120} fill="#D7D1C4" stroke={INK} strokeWidth={5} />
    <rect x={-100} y={-130} width={70} height={50} fill="#9DB5BE" stroke={INK} strokeWidth={3} />
    <rect x={-10} y={-130} width={70} height={50} fill="#9DB5BE" stroke={INK} strokeWidth={3} />
    <path d="M 160 -30 L 200 -200 L 260 -200" stroke={INK} strokeWidth={6} fill="none" />
    {cable > 0 ? (
      <g>
        <path d={`M 260 -200 L 270 ${-200 + 520 * cable}`} stroke={INK} strokeWidth={3} />
        <rect x={252} y={-200 + 520 * cable} width={36} height={40} rx={8} fill={YEL} stroke={INK} strokeWidth={3} />
      </g>
    ) : null}
  </g>
);

// ---------------- scenes ----------------
type SP = { t: number; d: number };

// S01: frame 1 = an orca charging at him under water
const S01: React.FC<SP> = ({ t }) => (
  <Shots
    t={t}
    shots={[
      [
        0,
        <Cam k={ip(t, [0, 70], [1, 1.18])} ox={700} oy={640}>
          <Svg t={t}>
            <Sea
              t={t}
              wl={300}
              sky="storm"
              amp={1.6}
              below={
                <g>
                  <KillerWhale x={ip(t, [0, 70], [1500, 1000], ease)} y={ip(t, [0, 70], [760, 620])} t={t * 2} s={2.3} facing={-1} rot={-8} mouth={0.2} fin={130} />
                  <Bubbles t={t} x={ip(t, [0, 70], [1700, 900])} y={700} n={10} spread={80} />
                </g>
              }
              mid={<Hero t={t} x={560} y={470} scale={1.05} pose="jump" brow={0.9} mouth={-0.5} mouthOpen={0.8} />}
            />
            <Pop t={t} from={6} x={1100} y={260} text="7 TONS" size={110} fill={YEL} />
          </Svg>
        </Cam>,
      ],
      [
        70,
        <Cam k={ip(t, [70, 140], [1.05, 1.25])} ox={900} oy={560}>
          <Svg t={t}>
            <Sea t={t} wl={160} sky="storm" amp={1.6} below={<KillerWhale x={ip(t, [70, 140], [1500, 1150])} y={620} t={t * 2} s={3.6} facing={-1} rot={-12} mouth={0.5} fin={140} eyeGlow />} mid={<Hero t={t} x={300} y={300} scale={0.55} pose="jump" brow={0.9} mouthOpen={0.9} />} />
            <Pop t={t} from={78} x={520} y={900} text="charging" size={90} fill={PAPER} rot={-6} />
          </Svg>
        </Cam>,
      ],
      [
        140,
        <Cam k={ip(t, [140, 203], [1.3, 1.5])} ox={760} oy={430}>
          <Svg t={t}>
            <Sea t={t} wl={520} sky="storm" amp={2} below={<Bubbles t={t} x={760} y={900} n={12} spread={120} />} mid={<Hero t={t} x={760} y={700} scale={1.1} pose="jump" brow={1} mouth={-0.6} mouthOpen={1} />} />
            <Pop t={t} from={150} x={1280} y={300} text="3 seconds…" size={100} fill={YEL} />
          </Svg>
        </Cam>,
      ],
    ]}
  />
);

// S02: it lifts him and carries him to the rock
const S02: React.FC<SP> = ({ t }) => {
  const lift = ip(t, [10, 60], [0, 1], Easing.out(Easing.back(1.4)));
  return (
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, 100], [1.2, 1.05])} ox={900} oy={560}>
            <Svg t={t}>
              <Sea
                t={t}
                wl={600}
                sky="storm"
                amp={1.4}
                below={<KillerWhale x={900} y={ip(t, [0, 60], [980, 700])} t={t} s={1.8} rot={-6 * lift} fin={130} />}
                mid={<Hero t={t} x={940} y={ip(lift, [0, 1], [700, 520])} scale={0.85} pose={lift > 0.6 ? "squat" : "jump"} squat={0.5} brow={0.9} mouthOpen={0.7} />}
              />
              <Spray t={t} at={12} x={940} y={600} s={1.3} />
              <Pop t={t} from={30} x={1380} y={330} text="wild orcas: 0 human deaths (REAL)" size={48} fill={PAPER} />
            </Svg>
          </Cam>,
        ],
        [
          100,
          <Cam k={ip(t, [100, 210], [1, 1.08])} ox={1200} oy={600}>
            <Svg t={t}>
              <Sea
                t={t}
                wl={640}
                sky="storm"
                above={<Rock t={t} x={2000} />}
                mid={
                  <g>
                    <KillerWhale x={ip(t, [100, 210], [500, 1200])} y={668} t={t * 1.5} s={1.6} fin={130} />
                    <Hero t={t} x={ip(t, [100, 210], [560, 1260])} y={600} scale={0.8} pose="squat" squat={0.6} brow={0.7} mouthOpen={0.4} hands={[[ip(t, [100, 210], [500, 1200]), 600], [ip(t, [100, 210], [620, 1320]), 600]]} />
                  </g>
                }
              />
              <Pop t={t} from={140} x={1500} y={260} text="…carried" size={84} fill={YEL} />
            </Svg>
          </Cam>,
        ],
        [
          210,
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="storm" mid={<g><Rock t={t} /><KillerWhale x={ip(t, [210, 334], [560, 380])} y={760} t={t} s={1.5} rot={ip(t, [210, 240], [-14, 4])} fin={130} notch /></g>} />
            <Hero t={t} x={ip(t, [210, 236], [600, 800])} y={ip(t, [210, 224, 236], [600, 470, TOP])} scale={0.95} pose={t < 236 ? "jump" : "idle"} squash={ip(t, [236, 240, 248], [1, 0.75, 1])} brow={0.8} mouth={-0.3} mouthOpen={t > 236 ? 0.4 : 0.8} />
            <Spray t={t} at={232} x={820} y={TOP} s={0.8} />
          </Svg>,
        ],
      ]}
    />
  );
};

// S03: fish after fish, a counter, and the question
const FishDrop: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  if (t < at) return null;
  const u = ip(t, [at, at + 14], [0, 1], Easing.in(Easing.quad));
  return <Salmon x={x} y={ip(u, [0, 1], [y - 300, y])} t={t} rot={ip(u, [0, 1], [-60, 0])} s={1.1} />;
};
const S03: React.FC<SP> = ({ t }) => (
  <Shots
    t={t}
    shots={[
      [
        0,
        <Cam k={ip(t, [0, 80], [1.25, 1.35])} ox={800} oy={560}>
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="fog" mid={<g><Rock t={t} /><KillerWhale x={420} y={ip(t, [0, 20, 60], [820, 660, 820])} t={t} s={1.3} rot={-50} fin={120} notch /></g>} />
            <Hero t={t} x={780} y={TOP} brow={0.6} mouth={-0.2} mouthOpen={0.5} />
            <FishDrop t={t} at={10} x={680} y={TOP - 14} />
            <Pop t={t} from={26} x={1250} y={330} text="FISH x1" size={90} fill={YEL} />
          </Svg>
        </Cam>,
      ],
      [
        80,
        <Cam k={1.1} ox={1100} oy={600}>
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="fog" mid={<g><Rock t={t} /><KillerWhale x={1500} y={ip(t, [80, 100, 140], [820, 660, 820])} t={t} s={1.2} rot={-50} facing={-1} fin={60} /></g>} />
            <Hero t={t} x={780} y={TOP} facing={1} brow={0.3} mouth={0} mouthOpen={0.3} />
            <Salmon x={680} y={TOP - 14} t={t} s={1.1} />
            <FishDrop t={t} at={92} x={980} y={TOP - 14} />
            <Pop t={t} from={106} x={1250} y={330} text="x2" size={110} fill={YEL} />
          </Svg>
        </Cam>,
      ],
      [
        150,
        <Svg t={t}>
          <Sea t={t} wl={WL} sky="day" mid={<Rock t={t} />} />
          <Hero t={t} x={780} y={TOP} brow={0.2} mouth={0.3} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <FishDrop key={i} t={t} at={152 + i * 10} x={560 + i * 70} y={TOP - 14 - (i % 2) * 20} />
          ))}
          <Pop t={t} from={160} x={1400} y={300} text="x3" size={100} fill={YEL} until={180} />
          <Pop t={t} from={180} x={1400} y={300} text="x100" size={110} fill={YEL} until={200} />
          <Pop t={t} from={200} x={1400} y={300} text="x2,000" size={120} fill={YEL} until={230} />
          <Pop t={t} from={170} x={1400} y={420} text="every day · 7 years" size={64} />
        </Svg>,
      ],
      [
        230,
        <Cam k={ip(t, [230, 318], [1.15, 1.35])} ox={560} oy={480}>
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="fog" mid={<g><Rock t={t} /><KillerWhale x={330} y={ip(t, [230, 250], [800, 640])} t={t} s={1.4} rot={-72} fin={120} notch /></g>} />
            <Hero t={t} x={640} y={TOP} facing={-1} brow={0.7} mouth={-0.2} headRot={-6} />
            <Pop t={t} from={262} x={560} y={300} text="…why?" size={110} fill={RED} />
          </Svg>
        </Cam>,
      ],
    ]}
  />
);

// S04: the storm (flashback, cut fast)
const Family: React.FC<{ t: number; x: number; y: number; scared?: boolean }> = ({ t, x, y, scared }) => (
  <g>
    <Character x={x - 90} y={y} t={t} scale={0.8} tint="#B9C4CC" brow={scared ? 0.9 : 0} mouthOpen={scared ? 0.6 : 0} item="glasses" />
    <Character x={x + 70} y={y} t={t} scale={0.75} tint="#E2B6C4" hair brow={scared ? 0.9 : 0} mouthOpen={scared ? 0.6 : 0} />
  </g>
);
const S04: React.FC<SP> = ({ t }) => (
  <Shots
    t={t}
    shots={[
      [
        0,
        <Svg t={t}>
          <Sea t={t} wl={700} sky="storm" amp={2} rays={false} mid={<g transform={`rotate(${Math.sin(t * 0.15) * 8} 960 700)`}><Sailboat x={960} y={690} t={t} s={1.1} /><Family t={t} x={940} y={640} /><Hero t={t} x={1100} y={640} scale={0.6} brow={0.4} /></g>} />
          <Pop t={t} from={4} x={420} y={240} text="that morning" size={80} fill={PAPER} />
        </Svg>,
      ],
      [
        80,
        <Cam k={ip(t, [80, 160], [1, 1.2])} ox={960} oy={600}>
          <Svg t={t}>
            <Sea t={t} wl={700} sky="storm" amp={2} rays={false} mid={<g><Sailboat x={760} y={690} t={t} s={0.9} tilt={-12} /></g>} />
            <path d={`M 1000 ${H} Q 1200 ${ip(t, [80, 160], [700, 200])} 1500 ${ip(t, [80, 160], [600, 150])} Q 1720 ${ip(t, [80, 160], [580, 120])} 1640 ${ip(t, [80, 160], [700, 330])} Q 1800 600 1960 ${H} Z`} fill="#2C4258" stroke={INK} strokeWidth={6} />
            <path d={`M 1440 ${ip(t, [80, 160], [620, 170])} Q 1640 ${ip(t, [80, 160], [560, 110])} 1640 ${ip(t, [80, 160], [700, 330])}`} stroke={PAPER} strokeWidth={12} fill="none" />
            <Pop t={t} from={110} x={600} y={260} text="one wave" size={100} fill={YEL} />
          </Svg>
        </Cam>,
      ],
      [
        160,
        <Svg t={t}>
          <Sea t={t} wl={700} sky="storm" amp={2} rays={false} mid={<g><g transform="rotate(180 900 720)"><Sailboat x={900} y={720} t={t} s={1} /></g><Family t={t} x={900} y={720} scared /></g>} />
          <rect x={0} y={0} width={W} height={H} fill="#FFFFFF" opacity={ip(t, [160, 163, 166], [0.9, 0.9, 0])} />
        </Svg>,
      ],
      [
        240,
        <Cam k={ip(t, [240, 311], [1, 1.1])} ox={1300} oy={700}>
          <Svg t={t}>
            <Sea t={t} wl={620} sky="storm" amp={2} rays={false} mid={<g><g transform="rotate(180 500 640)"><Sailboat x={500} y={640} t={t} s={0.5} /></g><Hero t={t} x={ip(t, [240, 311], [1000, 1500])} y={720} scale={0.85} pose="jump" brow={1} mouthOpen={0.9} /></g>} />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${700 + i * 140 + ((t * 6) % 140)} ${760 + i * 30} l 90 0 l -20 -16 M ${790 + i * 140 + ((t * 6) % 140)} ${760 + i * 30} l -20 16`} stroke={PAPER} strokeWidth={6} fill="none" />
            ))}
            <Pop t={t} from={250} x={1300} y={260} text="only him" size={100} fill={RED} />
          </Svg>
        </Cam>,
      ],
    ]}
  />
);

// S05: the grandmother, Notch
const S05: React.FC<SP> = ({ t, d }) => {
  const c2 = SC["s05-notch"] ? 321 : 321;
  return (
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, 320], [1, 1.12])} ox={700} oy={700}>
            <Svg t={t}>
              <Sea
                t={t}
                wl={WL}
                sky="fog"
                below={
                  <g>
                    {[0, 1, 2].map((i) => {
                      const a = t * 0.012 + i * 2.1;
                      return <KillerWhale key={i} x={900 + Math.cos(a) * 640} y={930 + Math.sin(a) * 60} t={t} s={0.9} facing={Math.sin(a) > 0 ? -1 : 1} fin={i === 2 ? 50 : 110} phase={i} />;
                    })}
                  </g>
                }
                mid={<g><Rock t={t} /><KillerWhale x={360} y={ip(t, [40, 80], [900, 640], ease)} t={t} s={1.4} rot={-78} fin={120} notch /></g>}
              />
              <Hero t={t} x={760} y={TOP} facing={-1} brow={0.6} mouth={-0.1} />
              <Pop t={t} from={100} x={420} y={300} text="NOTCH" size={110} fill={YEL} />
              <Pop t={t} from={150} x={420} y={380} text="the grandmother" size={60} fill={PAPER} />
              <Glow id="notchnick" cx={300} cy={420} r={0} color="#fff" intensity={0} />
            </Svg>
          </Cam>,
        ],
        [
          c2,
          <Svg t={t}>
            <Sea
              t={t}
              wl={240}
              sky="day"
              below={
                <g>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <KillerWhale key={i} x={ip(t, [c2, d], [1500 - i * 300, 1700 - i * 300])} y={560 + (i % 2) * 120 + Math.sin(t * 0.05 + i) * 10} t={t} s={i === 0 ? 1.1 : i === 4 ? 0.5 : 0.85} fin={i === 0 ? 120 : i === 4 ? 50 : 110} notch={i === 0} phase={i} />
                  ))}
                </g>
              }
            />
            <Pop t={t} from={c2 + 10} x={960} y={150} text="MENOPAUSE: humans, orcas + a few whales (REAL)" size={58} fill={INK} />
            <Pop t={t} from={c2 + 100} x={1500} y={470} text="leads for decades" size={64} fill={YEL} />
          </Svg>,
        ],
      ]}
    />
  );
};

// S06: cold water, one hour, he hauls himself up
const S06: React.FC<SP> = ({ t }) => {
  const up = ip(t, [120, 220], [0, 1], ease);
  return (
    <Cam k={ip(t, [0, 366], [1.25, 1.05])} ox={760} oy={640}>
      <Svg t={t}>
        <Sea
          t={t}
          wl={WL}
          sky="fog"
          mid={
            <g>
              <Rock t={t} />
              <Hero t={t} x={ip(up, [0, 1], [560, 700])} y={ip(up, [0, 1], [820, TOP])} scale={0.95} pose={up < 1 ? "jump" : "squat"} squat={0.6} brow={0.9} mouth={-0.5} mouthOpen={0.3} tired={0.5} rot={Math.sin(t * 1.3) * 2} hands={[[ip(up, [0, 1], [640, 760]), TOP + 4], [ip(up, [0, 1], [680, 800]), TOP + 4]]} />
            </g>
          }
        />
        <g transform="translate(1380 480)">
          <rect x={-40} y={-180} width={80} height={320} rx={40} fill={PAPER} stroke={INK} strokeWidth={5} />
          <rect x={-14} y={ip(t, [10, 60], [100, 40])} width={28} height={ip(t, [10, 60], [40, 100])} fill={TEAL} />
          <circle cx={0} cy={150} r={52} fill={TEAL} stroke={INK} strokeWidth={5} />
        </g>
        <Pop t={t} from={20} x={1380} y={270} text="9°C" size={100} fill={TEAL} />
        <Pop t={t} from={70} x={1380} y={720} text="≈ 1 hour" size={90} fill={RED} />
        <Pop t={t} from={240} x={600} y={300} text="the rock = everything" size={70} fill={INK} />
      </Svg>
    </Cam>
  );
};

// S07: the offer — dropped, taken back, dropped again
const S07: React.FC<SP> = ({ t }) => {
  const c2 = 221;
  const phase = t < 60 ? 0 : t < 110 ? 1 : 2;
  const fishX = phase === 1 ? ip(t, [60, 90], [640, 420], ease) : 640;
  const fishY = phase === 1 ? ip(t, [60, 75, 90], [TOP - 14, TOP - 120, 700]) : phase === 2 ? ip(t, [110, 130], [TOP - 260, TOP - 14], Easing.in(Easing.quad)) : ip(t, [10, 24], [TOP - 260, TOP - 14], Easing.in(Easing.quad));
  return (
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, c2], [1.2, 1.35])} ox={560} oy={560}>
            <Svg t={t}>
              <Sea t={t} wl={WL} sky="fog" mid={<g><Rock t={t} /><KillerWhale x={ip(t, [0, 60, 110, 200], [380, 420, 380, 380])} y={ip(t, [0, 10, 60, 80, 110, 125], [760, 640, 640, 700, 640, 640])} t={t} s={1.4} rot={-70} fin={120} notch mouth={t > 55 && t < 80 ? 0.6 : 0} /></g>} />
              <Hero t={t} x={800} y={TOP} facing={-1} brow={phase === 1 ? 0.9 : 0.4} mouth={phase === 1 ? -0.4 : 0} mouthOpen={phase === 1 ? 0.5 : 0} />
              {t < 90 || phase === 2 ? <Salmon x={fishX} y={fishY} t={t} s={1.1} rot={phase === 1 ? -40 : 0} /> : null}
              <Pop t={t} from={30} x={560} y={300} text="drop" size={80} fill={YEL} until={60} />
              <Pop t={t} from={64} x={560} y={300} text="take back" size={80} fill={RED} until={110} />
              <Pop t={t} from={116} x={560} y={300} text="drop again" size={80} fill={YEL} />
              <Pop t={t} from={150} x={560} y={390} text="…watching him" size={56} fill={PAPER} />
            </Svg>
          </Cam>,
        ],
        [
          c2,
          <Svg t={t}>
            <rect x={0} y={0} width={W} height={H} fill={PAPER} />
            <Label x={960} y={220} text="REAL (2023 study)" size={70} fill={RED} />
            <Label x={960} y={320} text="wild orcas offered food to humans" size={74} />
            {Array.from({ length: Math.min(34, Math.floor(ip(t, [c2 + 20, c2 + 140], [0, 34]))) }, (_, i) => (
              <Salmon key={i} x={300 + (i % 12) * 115} y={500 + Math.floor(i / 12) * 110} t={t} s={0.8} phase={i} />
            ))}
            <Pop t={t} from={c2 + 140} x={960} y={900} text="34 times — then they WAITED" size={80} fill={TEAL} />
          </Svg>,
        ],
      ]}
    />
  );
};

// S08: the whistle — and the whole pod answers
const S08: React.FC<SP> = ({ t, d }) => {
  const blow = d * 0.5;
  const box = ip(t, [20, 50], [0, 1], ease);
  const hasW = t > 100;
  return (
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, 120], [1.6, 1.8])} ox={1080} oy={420}>
            <Svg t={t}>
              <Sea t={t} wl={WL} sky="day" mid={<Rock t={t} box={box} />} />
              <Hero t={t} x={980} y={TOP} facing={1} brow={0.2} mouth={0.3} hands={[null, [1080, TOP - 170 - ip(t, [60, 100], [0, 60])]]} />
              {t > 50 ? (
                <g transform={`translate(${1085} ${TOP - 170 - ip(t, [60, 100], [0, 60])}) rotate(-10)`}>
                  <rect x={-18} y={-10} width={52} height={28} rx={10} fill={RED} stroke={INK} strokeWidth={3} />
                  <rect x={28} y={-6} width={20} height={14} rx={3} fill={RED} stroke={INK} strokeWidth={3} />
                </g>
              ) : null}
              <Pop t={t} from={70} x={1180} y={300} text="a whistle" size={60} fill={RED} />
            </Svg>
          </Cam>,
        ],
        [
          120,
          <Cam k={ip(t, [120, d], [1.05, 1.15])} ox={900} oy={500}>
            <Svg t={t}>
              <Sea
                t={t}
                wl={WL}
                sky="day"
                mid={
                  <g>
                    <Rock t={t} box={1} />
                    {[[300, 1.4, 120, true], [1500, 1.2, 110, false], [1750, 0.6, 50, false], [120, 1.1, 110, false]].map(([ox, s, fin, nt], i) => (
                      <KillerWhale key={i} x={ox as number} y={ip(t, [blow + 20 + i * 6, blow + 40 + i * 6], [900, 660], Easing.out(Easing.back(1.3)))} t={t} s={s as number} rot={-80} facing={(ox as number) > 900 ? -1 : 1} fin={fin as number} notch={nt as boolean} mouth={t > blow + 40 ? 0.3 : 0} />
                    ))}
                  </g>
                }
              />
              <Hero t={t} x={820} y={TOP} facing={1} whistle={hasW} brow={-0.2} mouth={0} hands={t > blow - 10 && t < blow + 30 ? [null, [900, TOP - 210]] : undefined} squash={t > blow && t < blow + 20 ? 1.06 : 1} />
              {t > blow ? <Rings t={t - blow} x={900} y={TOP - 210} color={RED} n={4} speed={8} max={500} dir={0} /> : null}
              {t > blow + 40 ? <Rings t={t - blow - 40} x={300} y={500} color={PAPER} n={3} speed={6} max={400} dir={-0.6} /> : null}
              <Pop t={t} from={blow + 40} x={1200} y={250} text="THE WHOLE POD ANSWERS" size={66} fill={YEL} />
            </Svg>
          </Cam>,
        ],
      ]}
    />
  );
};

// S09: dialects — every family's own calls
const Squiggle: React.FC<{ x: number; y: number; w: number; seed: number; t: number; color: string; k?: number }> = ({ x, y, w, seed, t, color, k = 1 }) => {
  const pts = Array.from({ length: 30 }, (_, i) => {
    const u = i / 29;
    const v = Math.sin(u * (6 + seed * 3) + seed) * 40 * Math.sin(Math.PI * u) + Math.sin(u * 23 + seed * 2) * 12;
    return `${x + u * w * k} ${y + v + Math.sin(t * 0.2 + i) * 2}`;
  });
  return <path d={`M ${pts.join(" L ")}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};
const S09: React.FC<SP> = ({ t, d }) => (
  <Shots
    t={t}
    shots={[
      [
        0,
        <Svg t={t}>
          <rect x={0} y={0} width={W} height={H} fill={PAPER} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <KillerWhale x={300} y={300 + i * 240} t={t} s={0.6} fin={i === 2 ? 60 : 110} phase={i} />
              <Squiggle x={560} y={300 + i * 240} w={900} seed={i} t={t} color={[TEAL, INK, "#8C7356"][i]} k={ip(t, [10 + i * 20, 60 + i * 20], [0, 1])} />
              <Label x={1600} y={316 + i * 240} text={["family A", "family B", "family C"][i]} size={52} anchor="start" />
            </g>
          ))}
          <Pop t={t} from={60} x={960} y={150} text="every family = its own DIALECT (REAL)" size={68} fill={RED} />
        </Svg>,
      ],
      [
        d * 0.5,
        <Cam k={ip(t, [d * 0.5, d], [1.0, 1.05])} ox={820} oy={1000}>
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="day" mid={<g><Rock t={t} box={1} /><KillerWhale x={1450} y={700} t={t} s={1.2} rot={-75} facing={-1} fin={120} notch /></g>} />
            <Hero t={t} x={820} y={TOP} facing={1} whistle brow={-0.3} hands={[null, [870, TOP - 210]]} />
            <rect x={40} y={230} width={680} height={250} rx={30} fill={PAPER} stroke={INK} strokeWidth={4} opacity={0.95} />
            <Squiggle x={90} y={300} w={580} seed={0} t={t} color={TEAL} />
            <Squiggle x={90} y={410} w={580} seed={0} t={t + 3} color={RED} k={ip(t, [d * 0.55, d * 0.85], [0, 1])} />
            <Label x={60} y={275} text="theirs" size={40} anchor="start" fill={TEAL} />
            <Label x={60} y={465} text="his" size={40} anchor="start" fill={RED} />
            <Pop t={t} from={d * 0.86} x={390} y={560} text="MATCH ✓" size={80} fill={YEL} />
          </Svg>
        </Cam>,
      ],
    ]}
  />
);

// S10: life on the rock — a quick montage
const S10: React.FC<SP> = ({ t, d }) => {
  const seg = d / 4;
  return (
    <Shots
      t={t}
      shots={[
        [
          0,
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="fog" mid={<Rock t={t} box={1} barrel />} />
            {Array.from({ length: 30 }, (_, i) => (
              <path key={i} d={`M ${(i * 71) % W} ${((t * 18 + i * 97) % 700) + 60} l -10 30`} stroke="#7A8C96" strokeWidth={3} />
            ))}
            <Hero t={t} x={620} y={TOP} whistle brow={0.1} mouth={0.4} headRot={-12} />
            <Pop t={t} from={8} x={1400} y={260} text="rainwater" size={80} fill={TEAL} />
          </Svg>,
        ],
        [
          seg,
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="day" mid={<Rock t={t} box={1} shelter barrel />} />
            <Hero t={t} x={980} y={TOP} whistle pose="squat" squat={0.4} brow={-0.2} mouth={0.3} />
            <Pop t={t} from={seg + 8} x={1400} y={260} text="driftwood shelter" size={80} fill={INK} />
          </Svg>,
        ],
        [
          seg * 2,
          <Cam k={1.3} ox={800} oy={560}>
            <Svg t={t}>
              <Sea t={t} wl={WL} sky="day" mid={<Rock t={t} box={1} shelter barrel />} />
              <Hero t={t} x={820} y={TOP} whistle pose="sit" brow={0.4} mouth={-0.3} hands={[null, [880, TOP - 150]]} />
              <Salmon x={890} y={TOP - 150} t={t} s={0.9} rot={-30} />
              <Pop t={t} from={seg * 2 + 8} x={1200} y={330} text="raw fish… again" size={70} fill={RED} />
            </Svg>
          </Cam>,
        ],
        [
          seg * 3,
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="day" mid={<g><Rock t={t} box={1} shelter barrel /><KillerWhale x={ip(t, [seg * 3, d], [1400, 1200])} y={ip(t, [seg * 3, seg * 3 + 20, seg * 3 + 50], [820, 690, 700])} t={t} s={0.75} rot={-40} facing={-1} fin={50} mouth={0.3} /></g>} />
            <path d={`M 860 ${TOP - 120} Q 1000 ${TOP - 40} ${ip(t, [seg * 3, d], [1160, 1100])} ${ip(t, [seg * 3 + 20, d], [700, 650])}`} stroke="#8C7356" strokeWidth={8} fill="none" />
            <Hero t={t} x={800} y={TOP} whistle brow={0.5} mouth={0.8} mouthOpen={0.3} hands={[null, [860, TOP - 120]]} rot={Math.sin(t * 0.3) * 6} />
            <Pop t={t} from={seg * 3 + 10} x={1250} y={300} text="KIKO" size={110} fill={YEL} />
            <Pop t={t} from={seg * 3 + 40} x={1250} y={390} text="(the calf)" size={56} fill={PAPER} />
          </Svg>,
        ],
      ]}
    />
  );
};

// S11: the record — scratch marks, year after year
const S11: React.FC<SP> = ({ t, d }) => (
  <Shots
    t={t}
    shots={[
      [
        0,
        <Cam k={ip(t, [0, 100], [1.0, 1.6])} ox={1020} oy={520}>
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="day" mid={<Rock t={t} box={1} shelter barrel marks={ip(t, [10, 100], [0, 40])} />} />
            <Hero t={t} x={880} y={TOP} whistle facing={1} brow={-0.2} hands={[null, [960, TOP - 90]]} />
          </Svg>
        </Cam>,
      ],
      [
        100,
        <Cam k={ip(t, [100, d], [1.05, 1.0])} dx={ip(t, [100, d], [0, -60])}>
          <Svg t={t}>
            <Wall t={t} k={ip(t, [100, d - 20], [0.15, 1])} />
          </Svg>
        </Cam>,
      ],
    ]}
  />
);

// S12: Kiko dives 200 m. He can't hold his breath for a minute. The Shadow.
const S12: React.FC<SP> = ({ t, d }) => {
  const c2 = 153;
  return (
    <Shots
      t={t}
      shots={[
        [
          0,
          <Svg t={t}>
            <Sea
              t={t}
              wl={440}
              sky="day"
              below={
                <g>
                  <KillerWhale x={ip(t, [0, 140], [700, 1300])} y={ip(t, [0, 140], [540, 1000])} t={t * 1.5} s={0.8} rot={40} fin={60} />
                  <path d="M 1700 460 L 1700 1000" stroke={PAPER} strokeWidth={4} strokeDasharray="12 10" />
                  <Label x={1720} y={980} text="200 m" size={60} anchor="start" fill={PAPER} />
                </g>
              }
              mid={<g><Hero t={t} x={500} y={ip(t, [20, 70, 120, 150], [520, 640, 640, 520])} scale={0.8} pose="jump" brow={0.8} mouth={-0.4} mouthOpen={t > 120 ? 0.9 : 0.2} whistle /><Bubbles t={t} x={500} y={700} n={6} /></g>}
            />
            <Pop t={t} from={40} x={500} y={200} text="him: < 1 min" size={70} fill={RED} />
          </Svg>,
        ],
        [
          c2,
          <Cam k={ip(t, [c2, d], [1, 1.12])} ox={900} oy={540}>
            <Svg t={t}>
              <Sea t={t} wl={WL} sky="dusk" mid={<Rock t={t} box={1} shelter barrel marks={60} />} />
              <Hero t={t} x={760} y={TOP} whistle facing={1} brow={0.9} mouth={-0.6} tired={0.4} headRot={8} />
              <Shadow t={t} x={1500} y={TOP} s={ip(t, [c2, c2 + 30], [0.8, 1.25], Easing.out(Easing.back(1.2)))} k={ip(t, [c2, c2 + 10], [0, 1])} />
            </Svg>
            <SText text="You're not one of them." from={c2 + 6} dur={d - c2 - 6} x={1150} y={110} size={64} />
          </Cam>,
        ],
      ]}
    />
  );
};

// S13: ships get louder
const S13: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Sea
      t={t}
      wl={380}
      sky="fog"
      above={<CargoShip x={ip(t, [0, d], [2400, 600])} y={360} />}
      below={
        <g>
          <Rings t={t} x={ip(t, [0, d], [3000, 1200])} y={480} color="#C9B27A" n={6} speed={4} max={900} dir={Math.PI} />
          <Rings t={t} x={ip(t, [0, d], [3000, 1200])} y={480} color="#C9B27A" n={6} speed={4} max={900} dir={Math.PI * 0.75} />
          <KillerWhale x={420} y={800} t={t} s={1.0} fin={110} />
          <Rings t={t} x={660} y={790} color={PAPER} n={3} speed={3} max={ip(t, [0, d], [420, 120])} dir={0} />
          <g opacity={ip(t, [0, d], [1, 0.3])}>
            {[0, 1, 2, 3].map((i) => (
              <Salmon key={i} x={1000 + i * 60} y={820 + (i % 2) * 40} t={t} s={0.7} phase={i} />
            ))}
          </g>
        </g>
      }
    />
    <Pop t={t} from={30} x={960} y={560} text="louder every year" size={70} fill={PAPER} />
    <Pop t={t} from={140} x={480} y={1000} text="noise drowns out their clicks (REAL)" size={56} fill={PAPER} anchor="start" />
  </Svg>
);

// S14: the grandmother doesn't come back up
const S14: React.FC<SP> = ({ t, d }) => {
  const dive = ip(t, [80, 170], [0, 1], ease);
  return (
    <Cam k={ip(t, [0, d], [1.0, 1.18])} ox={700} oy={760}>
      <Svg t={t}>
        <Sea
          t={t}
          wl={WL}
          sky="dusk"
          sun={[1760, 300]}
          below={<g>{dive > 0 ? <KillerWhale x={ip(dive, [0, 1], [640, 900])} y={ip(dive, [0, 1], [760, 1200])} t={t * 0.5} s={1.3} rot={ip(dive, [0, 1], [10, 60])} fin={120} notch /> : null}{dive > 0.2 ? <Bubbles t={t} x={700} y={900} n={5} /> : null}</g>}
          mid={<g><Rock t={t} x={1300} box={1} shelter /> {dive === 0 ? <KillerWhale x={640} y={ip(t, [0, 60], [760, 740])} t={t * 0.4} s={1.3} fin={120} notch tail={0.2} /> : null}</g>}
        />
        <Hero t={t} x={1150} y={TOP} whistle facing={-1} brow={0.9} mouth={-0.5} />
        <Pop t={t} from={190} x={640} y={330} text="…" size={140} fill={INK} />
      </Svg>
    </Cam>
  );
};

// S15: the worst salmon year — lost, and the Shadow at its biggest
const S15: React.FC<SP> = ({ t, d }) => {
  const c2 = 424;
  return (
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, c2], [1, 1.1])}>
            <Svg t={t}>
              <Sea
                t={t}
                wl={200}
                sky="night"
                rays={false}
                below={
                  <g>
                    {[0, 1, 2, 3].map((i) => {
                      const a = t * 0.01 + i * 1.6;
                      return <KillerWhale key={i} x={960 + Math.cos(a) * 560} y={600 + Math.sin(a) * 220} t={t * 0.5} s={0.8} facing={Math.sin(a) > 0 ? -1 : 1} fin={i === 3 ? 50 : 110} tail={0.3} phase={i} />;
                    })}
                  </g>
                }
              />
              <Pop t={t} from={20} x={960} y={150} text="TODAY: FISH x0" size={80} fill={RED} />
              <Pop t={t} from={160} x={960} y={1000} text="families struggle after the grandmother dies (REAL)" size={52} fill={PAPER} />
            </Svg>
          </Cam>,
        ],
        [
          c2 - 2,
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="night" rays={false} mid={<Rock t={t} box={1} shelter barrel marks={70} />} />
            <Hero t={t} x={700} y={TOP} whistle pose="sit" facing={1} brow={1} mouth={-0.7} tired={0.8} headRot={14} />
            <Shadow t={t} x={1450} y={TOP} s={ip(t, [c2, c2 + 30], [1.2, 1.6], Easing.out(Easing.back(1.2)))} />
          </Svg>,
        ],
      ]}
    />
  );
};
const S15Text: React.FC<{ t: number; d: number }> = ({ t, d }) => (t >= 422 ? <SText text="They'll leave you." from={426} dur={d - 426} x={1000} y={170} size={64} /> : null);

// S16: he looks at the wall — he's their memory
const S16: React.FC<SP> = ({ t, d }) => (
  <Shots
    t={t}
    shots={[
      [
        0,
        <Cam k={ip(t, [0, 90], [1.0, 1.3])} ox={1000} oy={520}>
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="night" rays={false} mid={<Rock t={t} box={1} shelter barrel marks={80} />} />
            <Glow id="moonwash" cx={1060} cy={520} r={260} color="#F2E7B8" intensity={0.5} />
            <Hero t={t} x={820} y={TOP} whistle facing={1} brow={ip(t, [20, 70], [0.9, -0.2])} mouth={0} mouthOpen={t > 50 ? 0.4 : 0} />
          </Svg>
        </Cam>,
      ],
      [
        90,
        <Cam k={ip(t, [90, d], [1.0, 1.25])} ox={1100} oy={720}>
          <Svg t={t}>
            <Wall t={t} k={1} glow={ip(t, [100, 150], [0, 1])} />
            <rect x={0} y={0} width={W} height={H} fill="#18202F" opacity={ip(t, [90, 160], [0.45, 0.15])} />
            <Pop t={t} from={d - 90} x={960} y={540} text="MEMORY" size={200} fill={YEL} />
          </Svg>
        </Cam>,
      ],
    ]}
  />
);

// S17: raft, whistle, and the orcas follow him
const S17: React.FC<SP> = ({ t, d }) => (
  <Shots
    t={t}
    shots={[
      [
        0,
        <Svg t={t}>
          <Sea t={t} wl={WL} sky="day" sun={[1650, 220]} mid={<Rock t={t} box={1} shelter barrel marks={80} />} />
          <Hero t={t} x={620} y={TOP} whistle pose="squat" squat={0.5} brow={-0.6} mouth={0} hands={[[560, TOP - 30], [700, TOP - 30]]} />
          <g transform={`translate(640 ${TOP - 20}) scale(0.6)`}>
            <Raft x={0} y={0} t={0} />
          </g>
          <Pop t={t} from={6} x={1300} y={300} text="driftwood raft" size={70} fill={INK} />
        </Svg>,
      ],
      [
        70,
        <Cam k={1}>
          <Svg t={t}>
            <Sea
              t={t}
              wl={WL}
              sky="day"
              sun={[1650, 220]}
              mid={
                <g>
                  <Raft x={ip(t, [70, d], [700, 1100])} y={WL - 6} t={t} />
                  {[0, 1, 2, 3].map((i) => (
                    <KillerWhale key={i} x={ip(t, [70, d], [700, 1100]) - 360 - i * 300} y={WL + 30 + (i % 2) * 30} t={t * 1.4} s={i === 3 ? 0.55 : 0.95} fin={i === 3 ? 50 : 110} phase={i} />
                  ))}
                </g>
              }
            />
            <Hero t={t} x={ip(t, [70, d], [700, 1100])} y={WL - 20} whistle brow={-0.8} mouth={0.2} hands={t > 90 && t < 150 ? [null, [ip(t, [70, d], [700, 1100]) + 60, WL - 230]] : [[ip(t, [70, d], [700, 1100]) + 80, WL - 120], null]} />
            {t > 90 && t < 160 ? <Rings t={t - 90} x={ip(t, [70, d], [760, 1160])} y={WL - 230} color={RED} n={3} speed={7} max={400} dir={Math.PI} /> : null}
            <Shadow t={t} x={1700} y={WL - 20} s={ip(t, [70, 200], [1.2, 0.2])} k={ip(t, [70, 200], [0.8, 0])} />
            <Pop t={t} from={150} x={1000} y={300} text="THEY FOLLOW HIM" size={80} fill={YEL} />
          </Svg>
        </Cam>,
      ],
    ]}
  />
);

// S18: the river mouth turns silver
const S18: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Sea
      t={t}
      wl={430}
      sky="day"
      above={<path d="M 1400 430 Q 1600 350 1980 370 L 1980 430 Z" fill="#8A877F" stroke={INK} strokeWidth={4} />}
      below={
        <g>
          {Array.from({ length: 60 }, (_, i) => (
            <Salmon key={i} x={((i * 157 + t * (2 + (i % 3))) % 2200) - 140} y={560 + ((i * 89) % 420)} t={t} s={0.55 + (i % 3) * 0.1} phase={i} facing={-1} />
          ))}
          {[0, 1, 2].map((i) => (
            <KillerWhale key={i} x={ip(t, [0, d], [300 + i * 450, 600 + i * 450])} y={640 + i * 120} t={t * 1.6} s={0.9} fin={i === 2 ? 50 : 110} mouth={0.4 + 0.3 * Math.sin(t * 0.2 + i)} phase={i} />
          ))}
        </g>
      }
      mid={<g><Raft x={500} y={424} t={t} /><Hero t={t} x={500} y={410} whistle brow={-0.2} mouth={0.9} mouthOpen={0.3} /></g>}
    />
    <Pop t={t} from={40} x={1150} y={260} text="FISH x1" size={70} fill={YEL} until={80} />
    <Pop t={t} from={80} x={1150} y={260} text="x10" size={90} fill={YEL} until={120} />
    <Pop t={t} from={120} x={1150} y={260} text="x100!" size={110} fill={YEL} />
    <Pop t={t} from={160} x={960} y={1010} text="exactly where his marks said" size={60} fill={PAPER} />
  </Svg>
);

// S19: the truth about the fish (sepia flashback)
const S19: React.FC<SP> = ({ t, d }) => (
  <Shots
    t={t}
    shots={[
      [
        0,
        <Svg t={t}>
          <Sea t={t} wl={500} sky="day" below={<g><KillerWhale x={760} y={700} t={t} s={1.3} fin={120} notch /><KillerWhale x={1220} y={760} t={t} s={0.6} fin={50} facing={-1} /><Salmon x={ip(t, [10, 60], [980, 1120])} y={720} t={t} s={1.0} /></g>} />
          <rect x={0} y={0} width={W} height={H} fill="#B48A50" opacity={0.25} />
          <Pop t={t} from={30} x={960} y={300} text="grandmothers SHARE food to teach (REAL)" size={64} fill={INK} />
        </Svg>,
      ],
      [
        d * 0.5,
        <Cam k={ip(t, [d * 0.5, d], [1.1, 1.3])} ox={600} oy={560}>
          <Svg t={t}>
            <Sea t={t} wl={WL} sky="fog" mid={<g><Rock t={t} /><KillerWhale x={380} y={660} t={t} s={1.4} rot={-70} fin={120} notch /></g>} />
            <rect x={0} y={0} width={W} height={H} fill="#B48A50" opacity={0.25} />
            <Hero t={t} x={760} y={TOP} facing={-1} brow={0.4} />
            <Salmon x={660} y={TOP - 14} t={t} s={1.1} />
            <Pop t={t} from={d * 0.62} x={1250} y={300} text="training her" size={80} fill={INK} />
            <Pop t={t} from={d * 0.72} x={1250} y={400} text="REPLACEMENT" size={110} fill={RED} />
          </Svg>
        </Cam>,
      ],
    ]}
  />
);

// S20: the research boat hears a whistle
const S20: React.FC<SP> = ({ t, d }) => (
  <Shots
    t={t}
    shots={[
      [
        0,
        <Svg t={t}>
          <Sea t={t} wl={560} sky="day" mid={<ResearchBoat x={760} y={540} t={t} cable={ip(t, [20, 90], [0, 1])} />} below={<g><KillerWhale x={1400} y={880} t={t} s={0.9} fin={110} /><KillerWhale x={1650} y={960} t={t} s={0.5} fin={50} phase={2} /></g>} />
          <Pop t={t} from={40} x={1400} y={250} text="underwater microphone" size={60} fill={INK} />
        </Svg>,
      ],
      [
        120,
        <Cam k={ip(t, [120, d], [1.0, 1.1])}>
          <Svg t={t}>
            <rect x={0} y={0} width={W} height={H} fill="#D7D1C4" />
            <rect x={260} y={180} width={1400} height={700} rx={30} fill="#16202A" stroke={INK} strokeWidth={8} />
            <Squiggle x={320} y={360} w={1280} seed={0} t={t} color="#6FE3A8" />
            {t > 190 ? <path d={`M ${320} 640 ${Array.from({ length: 40 }, (_, i) => `L ${320 + i * 32} ${640 + (i % 2 ? -50 : 50) * ip(t, [190, 200], [0, 1])}`).join(" ")}`} stroke={RED} strokeWidth={6} fill="none" /> : null}
            <Label x={300} y={260} text="orca calls" size={50} anchor="start" fill="#6FE3A8" />
            <Pop t={t} from={196} x={1160} y={560} text="NEW CALL?!" size={80} fill={RED} />
            <Pop t={t} from={240} x={1200} y={820} text="a WHISTLE" size={100} fill={RED} />
          </Svg>
        </Cam>,
      ],
    ]}
  />
);

// S21: home — the pod alongside, Kiko copies his whistle
const S21: React.FC<SP> = ({ t, d }) => {
  const blow = d * 0.6;
  return (
    <Cam k={ip(t, [0, d], [1.0, 1.15])} ox={800} oy={500}>
      <Svg t={t}>
        <Sea
          t={t}
          wl={620}
          sky="dusk"
          sun={[1600, 330]}
          mid={
            <g>
              <ResearchBoat x={760} y={600} t={t} />
              {[0, 1, 2, 3].map((i) => (
                <KillerWhale key={i} x={1180 + i * 260} y={660 + (i % 2) * 40 + Math.sin(t * 0.08 + i) * 12} t={t * 1.2} s={i === 3 ? 0.5 : 0.85} fin={i === 3 ? 50 : 110} facing={-1} phase={i} />
              ))}
              <KillerWhale x={1300} y={ip(t, [blow - 40, blow - 10], [840, 600], Easing.out(Easing.back(1.4)))} t={t} s={0.7} rot={-80} facing={-1} fin={50} mouth={t > blow + 10 ? 0.5 : 0} />
            </g>
          }
        />
        <Hero t={t} x={540} y={575} scale={0.8} whistle facing={1} brow={-0.1} mouth={0.6} hands={t > blow - 30 && t < blow ? [null, [620, 410]] : undefined} />
        {t > blow - 30 && t < blow + 20 ? <Rings t={t - blow + 30} x={620} y={410} color={RED} n={3} speed={7} max={360} dir={0} /> : null}
        {t > blow + 10 ? <Rings t={t - blow - 10} x={1240} y={480} color={RED} n={3} speed={7} max={360} dir={Math.PI} /> : null}
        <Pop t={t} from={blow + 14} x={1300} y={240} text="his whistle — copied" size={70} fill={YEL} />
        <Pop t={t} from={blow + 60} x={1300} y={330} text="(maybe… his name)" size={56} fill={PAPER} />
      </Svg>
    </Cam>
  );
};

// ---------------- HUD ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-charge", S01], ["s02-lift", S02], ["s03-fish", S03], ["s04-storm", S04], ["s05-notch", S05], ["s06-cold", S06], ["s07-offer", S07],
  ["s08-whistle", S08], ["s09-dialect", S09], ["s10-life", S10], ["s11-marks", S11], ["s12-shadow", S12], ["s13-ship", S13], ["s14-gone", S14],
  ["s15-hunger", S15], ["s16-wall", S16], ["s17-lead", S17], ["s18-salmon", S18], ["s19-truth", S19], ["s20-boat", S20], ["s21-end", S21],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let year = 0;
  let yFrom = 0;
  let fish = 0;
  let fFrom = 0;
  let prevFish = 0;
  for (const [id] of ORDER) {
    if (f < SC[id].from) break;
    const m = META[id];
    if (m.year !== year) {
      year = m.year;
      yFrom = SC[id].from;
    }
    const p = ip(f, [SC[id].from, SC[id].from + SC[id].dur * 0.7], [0, 1]);
    const target = Math.round(prevFish + (m.fish - prevFish) * p);
    if (target !== fish) fFrom = f;
    fish = target;
    prevFish = m.fish;
  }
  const k = spring({ frame: f - yFrom, fps, config: { damping: 8, stiffness: 220 } });
  const kf = spring({ frame: f - fFrom, fps, config: { damping: 7, stiffness: 260 } });
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  const flashback = f >= SC["s04-storm"].from && f < SC["s05-notch"].from;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: INK, transformOrigin: "0 50%", letterSpacing: 3, scale: `${1.5 - 0.5 * k}` }}>{flashback ? "YEAR 0 · storm" : `YEAR ${year}`}</div>
      <div style={{ ...txt, position: "absolute", right: 56, top: BAR + 16, fontSize: 56, color: TEAL, transformOrigin: "100% 50%", scale: `${1.25 - 0.25 * kf}` }}>{`FISH x${fish.toLocaleString("en-US")}`}</div>
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "MEMORY";
const DARK_FROM = SC["s14-gone"].from;
const DARK_TO = SC["s15-hunger"].from + SC["s15-hunger"].dur;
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
  return (
    <>
      <C t={t} d={SC[id].dur} />
      {id === "s15-hunger" ? <S15Text t={t} d={SC[id].dur} /> : null}
    </>
  );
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
        <TitleCard word={WORD} line1="They didn't raise him to be one of them." line2="They raised him to remember." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const RaisedByOrcas: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
