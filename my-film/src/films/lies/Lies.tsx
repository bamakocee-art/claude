// "What If Every Lie You Told Came True?"  —  word: TRUE
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist 1: once his brother is erased, "I have a brother" is a lie, so it comes true.
// Twist 2: his last lie, "I can never lie again", ends the power. Twist 3 (real): the Pygmalion effect and placebos.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Defs, Glow, LivingRoom, RoomShell, SpeechBubble, ThoughtBubble, Whiteboard } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const LIES_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const GOLD = "#F2C14E";
const MILO = "#9ED9C0";
const MUM = "#8FB7E0";
const GRAN = "#C7A6E0";
const JAY = "#E8A0AE";
const TEACH = "#B8B2A8";

type Cue = [number, string, number];
type Meta = { day: number; lies?: [number, number][]; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { day: 7, lies: [[50, 31]], sfx: [[0, "pop", 0.3], [0.1, "shimmer", 0.35], [0.13, "crash", 0.35], [0.15, "roar", 0.4], [0.2, "thud", 0.35], [0.4, "thud", 0.3], [0.7, "roar", 0.25]] },
  "s02-bus": { day: 1, lies: [[110, 1]], sfx: [[0.05, "step", 0.25], [0.1, "pop", 0.3], [0.3, "shimmer", 0.35], [0.7, "clunk", 0.4], [0.75, "horn", 0.2], [0.8, "powerdown", 0.3], [0.9, "thud", 0.3]] },
  "s03-science": { day: 1, sfx: [[0.1, "scribble", 0.35], [0.3, "pop", 0.35], [0.55, "pop", 0.3], [0.65, "squeakvoice", 0.2], [0.8, "pop", 0.35]] },
  "s04-test": { day: 2, lies: [[20, 2], [80, 3], [170, 4]], sfx: [[0.06, "shimmer", 0.35], [0.24, "shimmer", 0.35], [0.26, "scribble", 0.3], [0.5, "shimmer", 0.35], [0.55, "ding", 0.3]] },
  "s05-scarf": { day: 3, lies: [[215, 5]], sfx: [[0.05, "step", 0.2], [0.15, "pop", 0.3], [0.56, "pop", 0.3], [0.6, "shimmer", 0.4], [0.65, "warm", 0.25], [0.7, "boing", 0.2]] },
  "s06-football": { day: 5, lies: [[40, 12]], sfx: [[0.15, "shimmer", 0.35], [0.45, "whoosh", 0.4], [0.5, "hit", 0.4], [0.53, "cheer", 0.4], [0.8, "hit", 0.35], [0.83, "cheer", 0.4]] },
  "s07-montage": { day: 7, lies: [[15, 15], [120, 22], [200, 31]], sfx: [[0.05, "shimmer", 0.3], [0.08, "coin", 0.3], [0.12, "coin", 0.3], [0.16, "coin", 0.3], [0.33, "shimmer", 0.3], [0.58, "shimmer", 0.3], [0.62, "shutter", 0.35], [0.68, "shutter", 0.35], [0.74, "shutter", 0.35], [0.85, "pop", 0.35]] },
  "s08-brain": { day: 9, sfx: [[0.08, "bell", 0.3], [0.2, "bell", 0.22], [0.32, "bell", 0.14], [0.44, "bell", 0.08], [0.55, "pop", 0.35], [0.7, "pop", 0.3], [0.78, "pop", 0.3], [0.86, "pop", 0.3]] },
  "s09-problems": { day: 10, sfx: [[0.05, "click", 0.3], [0.1, "beep", 0.25], [0.3, "pop", 0.35], [0.55, "shutter", 0.35], [0.6, "shutter", 0.3], [0.65, "shutter", 0.35], [0.88, "whoosh", 0.55]] },
  "s10-spiral": { day: 12, lies: [[90, 45], [150, 52], [260, 60]], sfx: [[0.1, "shimmer", 0.35], [0.35, "shimmer", 0.3], [0.5, "pop", 0.3], [0.6, "pop", 0.3], [0.7, "pop", 0.3], [0.8, "pop", 0.3]] },
  "s11-jay": { day: 15, lies: [[140, 61]], sfx: [[0.05, "clunk", 0.3], [0.12, "pop", 0.3], [0.27, "pop", 0.3], [0.3, "shimmer", 0.4], [0.55, "pop", 0.3], [0.75, "step", 0.2], [0.85, "step", 0.2]] },
  "s12-milo": { day: 20, lies: [[170, 62]], sfx: [[0.2, "whoosh", 0.25], [0.35, "crash", 0.4], [0.4, "gasp", 0.25], [0.58, "pop", 0.4], [0.62, "hit", 0.3]] },
  "s13-gone": { day: 20, sfx: [[0.03, "shimmer", 0.45], [0.1, "warp", 0.3], [0.3, "shimmer", 0.3], [0.6, "step", 0.2], [0.65, "pop", 0.3], [0.9, "whoosh", 0.55]] },
  "s14-truth": { day: 21, sfx: [[0.1, "pop", 0.3], [0.3, "pop", 0.3], [0.45, "pop", 0.3], [0.5, "bleep", 0.3], [0.7, "drone", 0.2], [0.87, "whoosh", 0.45]] },
  "s15-idea": { day: 25, sfx: [[0.05, "clocktick", 0.2], [0.4, "ding", 0.35], [0.5, "scribble", 0.35], [0.7, "scribble", 0.35], [0.9, "pop", 0.35]] },
  "s16-back": { day: 25, lies: [[30, 63]], sfx: [[0.05, "gasp", 0.2], [0.22, "shimmer", 0.5], [0.3, "creak", 0.3], [0.4, "warm", 0.25], [0.55, "pop", 0.3], [0.7, "chime", 0.2]] },
  "s17-undo": { day: 26, lies: [[40, 70], [180, 80], [360, 90]], sfx: [[0.07, "shimmer", 0.35], [0.12, "coin", 0.3], [0.32, "shimmer", 0.35], [0.6, "shimmer", 0.35], [0.65, "warm", 0.2], [0.85, "boing", 0.2]] },
  "s18-last": { day: 30, lies: [[40, 91]], sfx: [[0.1, "pop", 0.3], [0.18, "shimmer", 0.5], [0.2, "powerdown", 0.35], [0.45, "pop", 0.3], [0.55, "bleep", 0.3], [0.75, "pop", 0.4]] },
  "s19-pygmalion": { day: 30, sfx: [[0.05, "chime", 0.2], [0.2, "scribble", 0.3], [0.3, "pop", 0.3], [0.45, "pop", 0.3], [0.6, "ding", 0.3], [0.75, "pop", 0.35], [0.85, "warm", 0.18]] },
  "s20-placebo": { day: 30, sfx: [[0.1, "pop", 0.3], [0.3, "rattle", 0.3], [0.5, "pop", 0.35], [0.75, "warm", 0.18]] },
  "s21-end": { day: 30, sfx: [[0.05, "cheer", 0.15], [0.3, "pop", 0.25], [0.6, "warm", 0.25], [0.75, "step", 0.25], [0.8, "step", 0.25], [0.85, "cheer", 0.3], [0.92, "chime", 0.2]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y?: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; headRot?: number; hands?: [Pt | null, Pt | null]; squash?: number; squat?: number; eyesClosed?: boolean; walkPhase?: number; scarf?: boolean; opacity?: number };
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 1.1} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} squash={p.squash} squat={p.squat} eyesClosed={p.eyesClosed} opacity={p.opacity} item={p.scarf === false ? null : "scarf"} />
);
type OP = { t: number; x: number; y?: number; s?: number; facing?: 1 | -1; pose?: Pose; hands?: [Pt | null, Pt | null]; brow?: number; mouth?: number; mouthOpen?: number; eyesClosed?: boolean; walkPhase?: number; opacity?: number; squash?: number };
const Person: React.FC<OP & { tint: string; hair?: boolean; glasses?: boolean; bun?: boolean; defS: number }> = (p) => {
  const s = p.s ?? p.defS;
  const y = p.y ?? GROUND;
  return (
    <g opacity={p.opacity ?? 1}>
      {p.bun ? <circle cx={p.x - (p.facing ?? 1) * 20 * s} cy={y - 292 * s} r={26 * s} fill="#D9D4CC" stroke={INK} strokeWidth={3} /> : null}
      <Character x={p.x} y={y} t={p.t} scale={s} facing={p.facing ?? 1} tint={p.tint} hair={p.hair} item={p.glasses ? "glasses" : null} pose={p.pose ?? "idle"} hands={p.hands} brow={p.brow ?? 0} mouth={p.mouth ?? 0.3} mouthOpen={p.mouthOpen} eyesClosed={p.eyesClosed} walkPhase={p.walkPhase} squash={p.squash} />
    </g>
  );
};
const Milo: React.FC<OP> = (p) => <Person {...p} tint={MILO} defS={0.75} />;
const Mum: React.FC<OP> = (p) => <Person {...p} tint={MUM} hair defS={1.3} />;
const Gran: React.FC<OP> = (p) => <Person {...p} tint={GRAN} glasses bun defS={1.2} />;
const Jay: React.FC<OP> = (p) => <Person {...p} tint={JAY} defS={1.1} />;
const Teacher: React.FC<OP> = (p) => <Person {...p} tint={TEACH} glasses defS={1.35} />;
const Shadow: React.FC<{ t: number; x: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={facing} />
  </g>
);

// ---------------- effects ----------------
// reality rewriting itself: rings + sparkles around a point, for ~30 frames after `at`
const Shimmer: React.FC<{ t: number; at: number; x: number; y: number; r?: number }> = ({ t, at, x, y, r = 220 }) => {
  const k = (t - at) / 30;
  if (k < 0 || k > 1) return null;
  return (
    <g opacity={1 - k}>
      <Glow id={`sh-${Math.round(x)}-${Math.round(at)}`} cx={x} cy={y} r={r * (0.6 + k)} color={GOLD} intensity={0.6} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x} cy={y} r={r * Math.max(0.05, k * 1.3 - i * 0.25)} fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray="10 14" />
      ))}
      {Array.from({ length: 10 }, (_, i) => {
        const a = i * 0.63 + at;
        const rr = r * (0.3 + 0.9 * k) * (0.6 + (i % 3) * 0.2);
        const px = x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr;
        const sz = 14 * (1 - k * 0.5);
        return <path key={i} d={`M ${px} ${py - sz} L ${px + sz * 0.3} ${py - sz * 0.3} L ${px + sz} ${py} L ${px + sz * 0.3} ${py + sz * 0.3} L ${px} ${py + sz} L ${px - sz * 0.3} ${py + sz * 0.3} L ${px - sz} ${py} L ${px - sz * 0.3} ${py - sz * 0.3} Z`} fill="#FFF4D6" stroke={GOLD} strokeWidth={2} />;
      })}
    </g>
  );
};
// a spoken lie: a speech bubble that pops in (with a red "LIE" stamp) and fades
const Says: React.FC<{ t: number; from: number; to: number; x: number; y: number; text: string; tail: [number, number]; size?: number; lie?: boolean; fill?: string }> = ({ t, from, to, x, y, text, tail, size = 46, lie = false, fill }) => {
  if (t < from || t > to) return null;
  const k = ip(t - from, [0, 4, 9], [1.3, 0.92, 1]);
  const o = ip(t, [to - 8, to], [1, 0]);
  const w = text.length * size * 0.42 + 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} opacity={o}>
      <SpeechBubble x={x} y={y} text={text} size={size} tail={tail} fill={fill} />
      {lie ? (
        <g transform={`rotate(-12 ${x + w / 2 - 10} ${y - size * 0.9})`} opacity={ip(t, [from + 8, from + 12], [0, 1])}>
          <rect x={x + w / 2 - 70} y={y - size * 0.9 - 26} width={120} height={50} rx={8} fill="none" stroke={RED} strokeWidth={5} />
          <text x={x + w / 2 - 10} y={y - size * 0.9 + 12} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={40} fill={RED}>
            LIE
          </text>
        </g>
      ) : null}
    </g>
  );
};

// ---------------- props ----------------
export const Dino: React.FC<{ x: number; y?: number; s?: number; t: number; roar?: number }> = ({ x, y = GROUND, s = 1, t, roar = 0 }) => {
  const step = Math.sin(t * 0.25) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${-s} ${s})`}>
      <path d="M -260 -200 Q -420 -180 -500 -120 Q -380 -150 -250 -150 Z" fill="#7FB069" stroke={INK} strokeWidth={5} />
      <ellipse cx={-120} cy={-230} rx={190} ry={120} fill="#7FB069" stroke={INK} strokeWidth={5} />
      <ellipse cx={-120} cy={-230} rx={190} ry={120} fill="url(#hatch)" opacity={0.25} />
      <rect x={-200} y={-140} width={56} height={140 + step} rx={20} fill="#7FB069" stroke={INK} strokeWidth={5} />
      <rect x={-80} y={-140} width={56} height={140 - step} rx={20} fill="#7FB069" stroke={INK} strokeWidth={5} />
      <path d="M -10 -290 Q 40 -420 90 -440" stroke={INK} strokeWidth={84} fill="none" strokeLinecap="round" />
      <path d="M -10 -290 Q 40 -420 90 -440" stroke="#7FB069" strokeWidth={74} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${-roar * 10} 90 -460)`}>
        <rect x={40} y={-520} width={200} height={90} rx={36} fill="#7FB069" stroke={INK} strokeWidth={5} />
        <circle cx={120} cy={-492} r={9} fill={INK} />
        <path d="M 100 -512 L 140 -505" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${roar * 16} 60 -440)`}>
        <rect x={50} y={-440} width={180} height={44} rx={20} fill="#7FB069" stroke={INK} strokeWidth={5} />
      </g>
      {roar > 0.2 ? <path d="M 80 -430 l 14 18 l 14 -18 l 14 18 l 14 -18 l 14 18 l 14 -18" stroke={INK} strokeWidth={3} fill="#FBFAF6" /> : null}
      <path d="M 10 -230 q 40 10 50 40" stroke={INK} strokeWidth={16} strokeLinecap="round" fill="none" />
      {[-260, -200, -140, -80, -20].map((sx, i) => (
        <path key={i} d={`M ${sx} -340 l 20 -40 l 20 40`} fill="#E0C25A" stroke={INK} strokeWidth={4} />
      ))}
    </g>
  );
};
const Bus: React.FC<{ x: number; y: number; s?: number; t: number; broken?: number }> = ({ x, y, s = 1, t, broken = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${broken * 4})`}>
    <rect x={-260} y={-190} width={520} height={160} rx={24} fill="#F2C14E" stroke={INK} strokeWidth={5} />
    {[-200, -110, -20, 70].map((wx) => (
      <rect key={wx} x={wx} y={-165} width={70} height={60} rx={8} fill="#DCEBF2" stroke={INK} strokeWidth={4} />
    ))}
    <rect x={170} y={-165} width={70} height={120} rx={6} fill="#C9C2B2" stroke={INK} strokeWidth={4} />
    <rect x={-260} y={-80} width={520} height={14} fill={INK} opacity={0.6} />
    {[-160, 160].map((wx) => (
      <circle key={wx} cx={wx} cy={-30} r={38} fill="#3B3B44" stroke={INK} strokeWidth={4} />
    ))}
    {broken > 0
      ? [0, 1, 2, 3].map((i) => {
          const ph = ((t * 0.02 + i / 4) % 1 + 1) % 1;
          return <circle key={i} cx={-280 - ph * 140} cy={-60 - ph * 220} r={30 + ph * 50} fill="#8A8580" stroke={INK} strokeWidth={3} opacity={broken * (1 - ph)} />;
        })
      : null}
  </g>
);
const Bike: React.FC<{ x: number; y?: number; smashed?: number }> = ({ x, y = GROUND, smashed = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={-110} cy={-70} r={66} fill="none" stroke={INK} strokeWidth={6} />
    <ellipse cx={110} cy={-70} rx={66 - smashed * 26} ry={66} fill="none" stroke={INK} strokeWidth={6} transform={`rotate(${smashed * 30} 110 -70)`} />
    <path d={`M -110 -70 L -30 -70 L 30 ${-150 + smashed * 40} L 110 -70 M -30 -70 L -60 -160 M 30 ${-150 + smashed * 40} L 50 -190`} stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -80 -165 L -40 -165 M 30 -190 L 80 -195" stroke={INK} strokeWidth={8} strokeLinecap="round" />
  </g>
);
// the family photo on the wall: 4 (or 3) little figures; milo fades with k
const Photo: React.FC<{ x: number; y: number; s?: number; milo: number }> = ({ x, y, s = 1, milo }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-130} y={-100} width={260} height={200} fill="#8B6B4A" stroke={INK} strokeWidth={5} />
    <rect x={-112} y={-82} width={224} height={164} fill="#FBF4D8" stroke={INK} strokeWidth={3} />
    {[
      [-70, MUM, 1.0, 1],
      [-15, "#F4B26A", 0.8, 1],
      [40, MILO, 0.6, milo],
      [80, "#A8B2C8", 1.0, 1],
    ].map(([px, c, sc, o], i) => (
      <g key={i} opacity={o as number}>
        <circle cx={px as number} cy={20 - 50 * (sc as number)} r={20 * (sc as number)} fill={c as string} stroke={INK} strokeWidth={2.5} />
        <ellipse cx={px as number} cy={60 - 20 * (sc as number)} rx={16 * (sc as number)} ry={30 * (sc as number)} fill={c as string} stroke={INK} strokeWidth={2.5} />
      </g>
    ))}
  </g>
);
const BunkRoom: React.FC<{ t: number; night?: number; milo?: number; photo?: boolean }> = ({ t, night = 0, milo = 1, photo = true }) => (
  <g>
    <RoomShell t={t} window={{ x: 1500, night }} />
    {/* bunk bed */}
    <g>
      <rect x={180} y={420} width={20} height={GROUND - 420} fill="#8B6B4A" stroke={INK} strokeWidth={3} />
      <rect x={640} y={420} width={20} height={GROUND - 420} fill="#8B6B4A" stroke={INK} strokeWidth={3} />
      <rect x={180} y={720} width={480} height={50} fill="#9CC3E6" stroke={INK} strokeWidth={4} />
      <g opacity={milo}>
        <rect x={180} y={500} width={480} height={50} fill={MILO} stroke={INK} strokeWidth={4} />
        <rect x={180} y={540} width={480} height={18} fill="#8B6B4A" stroke={INK} strokeWidth={3} />
      </g>
    </g>
    {photo ? <Photo x={960} y={330} milo={milo} /> : null}
    {night > 0 ? <rect x={0} y={0} width={W} height={H} fill="#0E1222" opacity={0.55 * night} /> : null}
  </g>
);
const Pitch: React.FC<{ t: number; crowd?: number }> = ({ t, crowd = 1 }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="#E3EEDD" />
    {/* crowd stand */}
    <rect x={0} y={300} width={W} height={240} fill="#C9C2B2" stroke={INK} strokeWidth={4} />
    {Array.from({ length: 34 }, (_, i) => {
      const cx = 40 + i * 56;
      const jump = crowd * Math.max(0, Math.sin(t * 0.5 + i)) * 14;
      const col = ["#D6455D", "#6E9AD6", "#F2C14E", "#9ED9C0", "#C7A6E0"][i % 5];
      return (
        <g key={i}>
          <circle cx={cx} cy={390 - jump + (i % 2) * 70} r={20} fill={col} stroke={INK} strokeWidth={3} />
          <rect x={cx - 18} y={410 - jump + (i % 2) * 70} width={36} height={40} rx={14} fill={col} stroke={INK} strokeWidth={3} />
        </g>
      );
    })}
    <rect x={0} y={540} width={W} height={H - 540} fill="#9CC98A" />
    <rect x={0} y={540} width={W} height={H - 540} fill="url(#hatchLight)" opacity={0.3} />
    <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
    {/* goal */}
    <path d={`M 1620 ${GROUND} L 1620 560 L 1880 560 L 1880 ${GROUND}`} stroke={INK} strokeWidth={8} fill="none" />
    <rect x={1620} y={560} width={260} height={GROUND - 560} fill="url(#hatchLight)" opacity={0.5} />
  </g>
);
const Classroom: React.FC<{ t: number; sepia?: number }> = ({ t, sepia = 0 }) => (
  <g>
    <RoomShell t={t} window={{ x: 1500 }} />
    <rect x={260} y={180} width={760} height={360} fill="#3E5A4A" stroke="#8B6B4A" strokeWidth={14} />
    {sepia > 0 ? <rect x={0} y={0} width={W} height={H} fill="#C9A86A" opacity={0.25 * sepia} /> : null}
  </g>
);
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
type SP = { t: number; d: number };
const MOUTH = (x: number, s = 1.1, dir = 1): [number, number] => [x + dir * 50 * s, GROUND - 230 * s];

// ============ 1. HOOK ============
const S01: React.FC<SP> = ({ t, d }) => {
  const burst = 50;
  const k = ip(t, [burst, burst + 25], [0, 1], Easing.out(Easing.back(1.2)));
  return (
    <AbsoluteFill>
      <PushIn k={ip(t, [0, d], [1, 1.08])} ox={900} oy={500}>
        <Svg t={t}>
          <LivingRoom t={t} />
          {t > burst ? (
            <g>
              <path d={`M 1420 ${GROUND} L 1460 300 L 1560 360 L 1620 200 L 1760 330 L 1900 ${GROUND} Z`} fill="#3B3546" opacity={0.25} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect key={i} x={1380 + (i % 3) * 90 - k * (60 + i * 30)} y={400 + i * 60 - k * 40 * (i % 2)} width={60} height={34} fill="#C9C2B2" stroke={INK} strokeWidth={3} transform={`rotate(${k * (i * 37)} ${1400 + i * 30} ${420 + i * 60})`} opacity={1 - ip(t, [burst + 30, burst + 60], [0, 1])} />
              ))}
            </g>
          ) : null}
          <Dino x={lerp(2300, 1500, k)} s={1.05} t={t} roar={t > burst + 10 && t < burst + 60 ? 1 : ip(t, [0.68 * d, 0.72 * d, 0.85 * d], [0, 1, 0])} />
          <Hero t={t} x={760} brow={t > burst ? 0.9 : -0.5} mouth={t > burst ? -0.2 : 0.8} mouthOpen={t > burst ? 0.5 : 0} hands={t < burst ? [[700, GROUND - 120], null] : undefined} />
          <Says t={t} from={0} to={burst + 10} x={900} y={360} text="I have a pet dinosaur." tail={MOUTH(760)} lie />
          <Shimmer t={t} at={burst - 6} x={1500} y={600} r={300} />
          <Pop t={t} from={0.35 * d} x={600} y={230} text="every lie comes TRUE" size={64} fill={RED} />
        </Svg>
      </PushIn>
      <At from={burst}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 2. THE BUS ============
const S02: React.FC<SP> = ({ t, d }) => {
  const c2 = 244;
  const lie = 100;
  const br = ip(t, [c2, c2 + 20], [0, 1]);
  return (
    <Svg t={t}>
      <Classroom t={t} />
      <text x={640} y={300} textAnchor="middle" fontFamily="Caveat" fontSize={60} fill="#F3EEE3">
        Monday 9:00
      </text>
      {/* the bus through the window */}
      <g>
        <rect x={1360} y={250} width={420} height={300} fill="#DCEBF2" stroke={INK} strokeWidth={5} />
        <g transform={`translate(${1570 + (t < c2 ? 0 : 0)} 520) scale(0.55)`}>
          <Bus x={0} y={0} t={t} broken={br} />
        </g>
        <rect x={1360} y={250} width={420} height={300} fill="none" stroke={INK} strokeWidth={5} />
      </g>
      <Teacher t={t} x={420} facing={1} brow={-0.6} mouth={-0.3} />
      <Hero t={t} x={ip(t, [0, 40], [1200, 1000], ease)} pose={t < 40 ? "walk" : "idle"} walkPhase={t * 0.3} facing={-1} brow={0.6} mouth={0.4} scarf={false} squash={1} />
      <Says t={t} from={20} to={95} x={600} y={500} text="You're LATE." tail={[470, GROUND - 330]} size={44} />
      <Says t={t} from={lie} to={c2 + 10} x={1020} y={420} text="The bus broke down!" tail={MOUTH(1000, 1.1, -1)} lie />
      <Shimmer t={t} at={lie + 10} x={1570} y={420} r={200} />
      {t > c2 ? <Pop t={t} from={c2 + 20} x={1570} y={620} text="…it really did" size={50} /> : null}
      {void d}
    </Svg>
  );
};

// ============ 3. LIES SCIENCE ============
const S03: React.FC<SP> = ({ t }) => {
  const c2 = 249;
  if (t < c2) {
    const rows = ["Mon: 2 lies", "Tue: 1 lie", "Wed: 2 lies", "Thu: 1 lie", "Fri: 3 lies"];
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        <g transform="rotate(-3 700 560)">
          <rect x={420} y={220} width={560} height={640} fill="#FBFAF6" stroke={INK} strokeWidth={5} />
          <rect x={420} y={220} width={60} height={640} fill={RED} opacity={0.35} />
          <text x={720} y={300} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={64} fill={INK}>
            LIE DIARY
          </text>
          {rows.map((r, i) => (
            <text key={i} x={520} y={400 + i * 90} fontFamily="Caveat" fontSize={52} fill={INK} opacity={ip(t, [20 + i * 22, 30 + i * 22], [0, 1])}>
              {r}
            </text>
          ))}
        </g>
        <Pop t={t} from={130} x={1420} y={460} text="1–2 lies a DAY" size={80} fill={RED} />
        <Pop t={t} from={170} x={1420} y={560} text="(REAL diary study)" size={48} />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill={PAPER} />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#E4DCCB" />
      <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
      <circle cx={760} cy={GROUND - 20} r={60} fill="#C98A4A" stroke={INK} strokeWidth={4} />
      <path d="M 740 820 l 10 -10 m 20 10 l 6 -8" stroke={INK} strokeWidth={3} />
      <Character x={960} y={GROUND} t={t} scale={0.6} tint="#F4C38A" brow={-0.3} mouth={0.6} hands={[[860, GROUND - 120], null]} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={995 + i * 8} cy={GROUND - 112 + i * 6} r={4} fill="#8B6B4A" />
      ))}
      <Says t={t} from={c2 + 10} to={c2 + 200} x={1160} y={560} text="Not me!" tail={[995, GROUND - 130]} lie />
      <Pop t={t} from={c2 + 50} x={500} y={300} text="kids start lying at ~2–3" size={60} />
      <Pop t={t} from={c2 + 140} x={500} y={390} text="= the brain growing up" size={56} fill="#3F8F5A" />
    </Svg>
  );
};

// ============ 4. TESTING IT ============
const S04: React.FC<SP> = ({ t, d }) => {
  const c2 = 156;
  const l1 = 20;
  const l2 = 80;
  const l3 = c2 + 10;
  const mess = 1 - ip(t, [l1 + 10, l1 + 20], [0, 1]);
  const hw = ip(t, [l2 + 10, l2 + 30], [0, 1]);
  return (
    <Svg t={t}>
      <BunkRoom t={t} photo={false} />
      {mess > 0
        ? [
            [760, 30, -20, "#D6455D"],
            [900, 0, 15, "#6E9AD6"],
            [1250, 40, -40, "#F2C14E"],
            [1400, 10, 25, "#9ED9C0"],
          ].map(([mx, my, r, c], i) => <rect key={i} x={mx as number} y={GROUND - 50 - (my as number)} width={90} height={50} fill={c as string} stroke={INK} strokeWidth={3} transform={`rotate(${r} ${mx} ${GROUND})`} opacity={mess} />)
        : null}
      {/* homework page */}
      <g transform="translate(1250 560) rotate(-4)">
        <rect x={-110} y={-140} width={220} height={280} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M -80 ${-100 + i * 50} l ${160 * hw} 0`} stroke="#6E9AD6" strokeWidth={5} strokeLinecap="round" />
        ))}
        {hw >= 1 ? <path d="M 40 90 l 20 20 l 40 -50" stroke="#3F8F5A" strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
      </g>
      <Hero t={t} x={960} scarf={false} brow={-0.4} mouth={t > l3 + 20 ? 1 : 0.6} mouthOpen={t > l3 + 20 && t < l3 + 80 ? 0.4 : 0} />
      <Says t={t} from={l1 - 15} to={l2 - 5} x={760} y={400} text="My room is clean!" tail={MOUTH(960, 1.1, -1)} lie />
      <Says t={t} from={l2 - 5} to={l3 - 10} x={760} y={400} text="I did my homework!" tail={MOUTH(960, 1.1, -1)} lie />
      <Says t={t} from={l3 - 10} to={d} x={760} y={400} text="I brushed my teeth!" tail={MOUTH(960, 1.1, -1)} lie />
      <Shimmer t={t} at={l1} x={1060} y={GROUND - 40} r={360} />
      <Shimmer t={t} at={l2} x={1250} y={560} />
      <Shimmer t={t} at={l3} x={960} y={GROUND - 230} r={160} />
    </Svg>
  );
};

// ============ 5. THE SCARF ============
const S05: React.FC<SP> = ({ t, d }) => {
  const c2 = 202;
  const lie = c2 + 10;
  const on = t > lie + 6;
  const hearts = t > lie + 14;
  return (
    <Svg t={t}>
      <LivingRoom t={t} />
      <Gran t={t} x={ip(t, [0, 50], [520, 640], ease)} pose={t < 50 ? "walk" : "idle"} walkPhase={t * 0.3} mouth={0.7} hands={on ? undefined : [null, [810, GROUND - 230]]} />
      {!on ? (
        <g transform={`translate(830 ${GROUND - 230})`}>
          <path d="M -40 -20 q 20 -14 40 0 q 20 14 40 0 l 10 40 q -20 14 -40 0 q -20 -14 -40 0 Z" fill={RED} stroke={INK} strokeWidth={4} />
          <path d="M -30 -6 l 60 0 M -26 10 l 56 0" stroke="#8A2A3A" strokeWidth={3} />
        </g>
      ) : null}
      <Hero t={t} x={1060} facing={-1} scarf={on} brow={hearts ? -0.6 : t > 80 ? 0.6 : 0} mouth={hearts ? 1 : -0.2} mouthOpen={hearts ? 0.3 : 0} />
      {!hearts ? (
        <g opacity={ip(t, [80, 90], [0, 1])}>
          <Label x={1300} y={480} text="itchy" size={44} fill={RED} />
          <Label x={1340} y={540} text="lumpy" size={44} fill={RED} />
          <Label x={1300} y={600} text="wrong red" size={44} fill={RED} />
        </g>
      ) : null}
      <Says t={t} from={lie - 14} to={lie + 70} x={1220} y={420} text="I… LOVE it!" tail={MOUTH(1060, 1.1, -1)} lie />
      <Shimmer t={t} at={lie} x={1060} y={GROUND - 160} r={220} />
      {hearts
        ? [0, 1, 2].map((i) => {
            const ph = (((t - lie) * 0.015 + i / 3) % 1 + 1) % 1;
            return <path key={i} transform={`translate(${1010 + i * 50} ${GROUND - 330 - ph * 140}) scale(${0.5 + ph * 0.3})`} d="M 0 20 C -40 -5 -30 -40 0 -18 C 30 -40 40 -5 0 20 Z" fill={RED} stroke={INK} strokeWidth={3} opacity={1 - ph} />;
          })
        : null}
      {hearts ? <Pop t={t} from={lie + 40} x={1060} y={250} text="…he actually does" size={54} /> : null}
      {void d}
    </Svg>
  );
};

// ============ 6. FOOTBALL ============
const S06: React.FC<SP> = ({ t, d }) => {
  const c2 = 118;
  const kick = c2 + 10;
  const kick2 = Math.round(0.78 * d);
  const ballK = (k0: number) => ip(t, [k0, k0 + 12], [0, 1], Easing.out(Easing.quad));
  const b = t < kick2 ? ballK(kick) : ballK(kick2);
  const k0 = t < kick2 ? kick : kick2;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Pitch t={t} crowd={ip(t, [kick + 12, kick + 20], [0, 1])} />
        <Hero t={t} x={420} pose={t > k0 && t < k0 + 12 ? "run" : "idle"} walkPhase={t * 0.4} mouth={0.8} brow={-0.6} />
        {t >= k0 ? <circle cx={lerp(520, 1760, b)} cy={GROUND - 30 - Math.sin(b * Math.PI) * 300} r={26} fill="#FBFAF6" stroke={INK} strokeWidth={4} /> : <circle cx={500} cy={GROUND - 26} r={26} fill="#FBFAF6" stroke={INK} strokeWidth={4} />}
        <Says t={t} from={5} to={c2} x={720} y={420} text="I'm the best footballer in school!" tail={MOUTH(420)} lie size={42} />
        <Shimmer t={t} at={40} x={420} y={GROUND - 160} r={200} />
        {t > kick + 12 ? <Pop t={t} from={kick + 12} x={1700} y={480} text="GOAL!" size={90} fill={RED} rot={-6} /> : null}
        {t > kick2 + 12 ? <Pop t={t} from={kick2 + 12} x={1400} y={480} text="x2" size={110} fill={RED} /> : null}
      </Svg>
      <At from={kick}>
        <SpeedLines cx={520} cy={GROUND - 30} />
      </At>
      <At from={kick + 12}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 7. MONTAGE ============
const S07: React.FC<SP> = ({ t, d }) => {
  const c2 = 136;
  const seg = t < 100 ? 0 : t < c2 + 50 ? 1 : t < 0.8 * d ? 2 : 3;
  if (seg === 0) {
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill="#E3EEDD" />
        {Array.from({ length: 40 }, (_, i) => {
          const fx = (i * 173) % W;
          const fy = ((t * (6 + (i % 4)) + i * 97) % 1100) - 100;
          return <rect key={i} x={fx} y={fy} width={80} height={40} rx={4} fill="#8FC98A" stroke={INK} strokeWidth={3} transform={`rotate(${(i * 31) % 60 - 30} ${fx} ${fy})`} />;
        })}
        <Hero t={t} x={960} mouth={1} mouthOpen={0.4} brow={-0.6} hands={[[820, GROUND - 330], [1100, GROUND - 330]]} />
        <Says t={t} from={2} to={70} x={960} y={300} text="I'm RICH!" tail={MOUTH(960)} lie size={56} />
      </Svg>
    );
  }
  if (seg === 1) {
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill="#DCE6F2" />
        <path d={`M 1300 ${GROUND} L 1400 300 L 1500 ${GROUND} M 1340 650 L 1460 650 M 1370 480 L 1430 480`} stroke={INK} strokeWidth={8} fill="none" />
        <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#C9C2B2" />
        <Hero t={t} x={800} mouth={0.9} brow={-0.4} />
        <Says t={t} from={100} to={c2} x={800} y={340} text="I speak French!" tail={MOUTH(800)} lie />
        <Says t={t} from={c2} to={c2 + 50} x={800} y={340} text="Bonjour! Ça va?" tail={MOUTH(800)} />
      </Svg>
    );
  }
  if (seg === 2) {
    const flashes = Array.from({ length: 8 }, (_, i) => Math.floor(t / 5 + i) % 3 === 0);
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill="#2B2738" />
        <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#8A2A3A" />
        {flashes.map((f, i) => (f ? <Glow key={i} id={`fl${i}`} cx={180 + i * 220} cy={300 + (i % 2) * 120} r={140} color="#FFFFFF" intensity={0.8} /> : null))}
        <Hero t={t} x={960} mouth={1} brow={-0.6} hands={[null, [1080, GROUND - 330]]} />
        <Says t={t} from={c2 + 50} to={c2 + 110} x={960} y={300} text="I'm FAMOUS!" tail={MOUTH(960)} lie size={56} />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill={PAPER} />
      <Hero t={t} x={960} mouth={1} brow={-0.6} squash={1.04} />
      <Pop t={t} from={Math.round(0.8 * d)} x={960} y={300} text="1 week · 31 lies" size={80} fill={RED} />
    </Svg>
  );
};

// ============ 8. THE BRAIN GETS USED TO IT ============
const S08: React.FC<SP> = ({ t }) => {
  const c2 = 353;
  if (t < c2) {
    const n = Math.min(5, Math.floor(t / 55) + 1);
    const bell = 1 - (n - 1) * 0.2;
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        <g transform="translate(760 560)">
          <path d="M -260 60 q -80 -200 120 -260 q 140 -100 280 20 q 160 40 80 240 q -80 100 -240 50 q -140 70 -240 -50 Z" fill="#F2A7B0" stroke={INK} strokeWidth={6} />
          <path d="M -120 -80 q 40 40 0 80 M 20 -140 q -40 60 20 110 M 140 -60 q -40 40 0 80" stroke={INK} strokeWidth={4} fill="none" />
          <g transform={`translate(30 40) scale(${bell}) rotate(${Math.sin(t * 0.8) * 14 * bell})`}>
            <path d="M -50 30 q 0 -90 50 -90 q 50 0 50 90 Z" fill={GOLD} stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={40} r={12} fill={GOLD} stroke={INK} strokeWidth={4} />
            {bell > 0.4 ? <path d="M -80 -40 l -30 -20 M 80 -40 l 30 -20 M -90 0 l -40 0 M 90 0 l 40 0" stroke={RED} strokeWidth={5} strokeLinecap="round" opacity={bell} /> : null}
          </g>
        </g>
        <Label x={1420} y={400} text={`lie #${n}`} size={90} fill={RED} />
        <Label x={1420} y={500} text={`guilt alarm: ${Math.round(bell * 100)}%`} size={56} />
        <Pop t={t} from={30} x={760} y={220} text="REAL: 2016 brain scans" size={56} fill={VIOLET} />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill={PAPER} />
      {["it wasn't me", "I'm sick today", "I'm a millionaire", "I'M THE KING OF FRANCE"].map((s, i) => (
        <g key={i} opacity={ip(t, [c2 + 15 + i * 30, c2 + 25 + i * 30], [0, 1])}>
          <SpeechBubble x={300 + i * 370} y={820 - i * 170} text={s} size={34 + i * 12} />
        </g>
      ))}
      <Pop t={t} from={c2 + 10} x={600} y={230} text="easier → BIGGER" size={70} fill={RED} />
    </Svg>
  );
};

// ============ 9. PROBLEMS ============
const S09: React.FC<SP> = ({ t, d }) => {
  const c2 = 216;
  const c3 = 352;
  if (t < c2) {
    return (
      <Svg t={t}>
        <LivingRoom t={t} tv={1} />
        <g transform="translate(1180 470)">
          <rect x={-300} y={-190} width={600} height={360} rx={14} fill="#1D2038" stroke={INK} strokeWidth={8} />
          <rect x={-270} y={-160} width={540} height={300} fill="#DCEBF2" />
          <rect x={-270} y={70} width={540} height={70} fill={RED} />
          <text x={0} y={120} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={46} fill={PAPER}>
            BANK: $1,000,000 MISSING
          </text>
          <rect x={-60} y={-120} width={120} height={160} fill="#C9C2B2" stroke={INK} strokeWidth={3} />
          <text x={0} y={-30} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={50} fill={INK}>
            BANK
          </text>
        </g>
        <Hero t={t} x={560} brow={0.8} mouth={-0.3} mouthOpen={0.3} />
      </Svg>
    );
  }
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <BunkRoom t={t} night={1} photo={false} />
        {Array.from({ length: 4 }, (_, i) =>
          Math.floor(t / 6 + i * 2) % 4 === 0 ? <Glow key={i} id={`cam${i}`} cx={1440 + i * 50} cy={330 + (i % 2) * 60} r={110} color="#FFFFFF" intensity={0.9} /> : null,
        )}
        <Hero t={t} x={900} brow={0.9} mouth={-0.4} eyesClosed={false} />
        <Pop t={t} from={c2 + 10} x={1560} y={600} text="reporters. all night." size={50} fill={PAPER} />
        {t > c3 ? <Shadow t={t} x={500} s={ip(t, [c3, d], [1.0, 1.3])} facing={1} /> : null}
      </Svg>
      <SText text="Just lie again." from={c3 + 2} dur={d - c3 - 2} x={560} y={150} />
    </AbsoluteFill>
  );
};

// ============ 10. THE SPIRAL ============
const S10: React.FC<SP> = ({ t, d }) => {
  const c2 = 176;
  const empty = ip(t, [90, 110], [0, 1]);
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#E9E1D2" />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#C9C2B2" />
      <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} opacity={1 - empty}>
          <Character x={1100 + i * 130} y={GROUND} t={t + i * 7} scale={0.8} tint={["#B8B2A8", "#A8B2C8", "#C9B8A0"][i % 3]} facing={-1} hands={[null, [1060 + i * 130, GROUND - 200]]} />
          <rect x={1030 + i * 130} y={GROUND - 220} width={50} height={36} fill={INK} />
        </g>
      ))}
      <Hero t={t} x={520} brow={0.4} mouth={0.2} />
      <Shimmer t={t} at={90} x={1400} y={GROUND - 150} r={360} />
      <Says t={t} from={5} to={c2} x={620} y={380} text="There are NO reporters!" tail={MOUTH(520)} lie />
      {t > c2
        ? ["Nobody saw!", "It wasn't me!", "I was home!", "I'm not tired!", "Bank? What bank?"].map((s, i) => (
            <g key={i} opacity={ip(t, [c2 + i * 30, c2 + 8 + i * 30], [0, 1])}>
              <SpeechBubble x={720 + (i % 2) * 520} y={260 + i * 110} text={s} size={40} />
            </g>
          ))
        : null}
      {void d}
    </Svg>
  );
};

// ============ 11. JAY ============
const S11: React.FC<SP> = ({ t, d }) => {
  const c2 = 171;
  const lie = 140;
  const away = ip(t, [0.72 * d, d], [0, 1], ease);
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#E9E1D2" />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#C9C2B2" />
      <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
      <Bike x={1000} smashed={1} />
      <Jay t={t} x={lerp(1300, 2100, away)} facing={away > 0 ? 1 : -1} pose={away > 0 ? "walk" : "idle"} walkPhase={t * 0.3} brow={t > lie + 10 ? 1 : -0.6} mouth={t > lie + 10 ? -0.6 : -0.3} />
      <Hero t={t} x={640} brow={t > lie ? 0.5 : 0.2} mouth={0} />
      <Says t={t} from={10} to={90} x={1250} y={420} text="Did you do this?!" tail={[1270, GROUND - 250]} />
      <Says t={t} from={95} to={lie + 40} x={760} y={420} text="No… YOU did." tail={MOUTH(640)} lie />
      <Shimmer t={t} at={lie} x={1300} y={GROUND - 260} r={160} />
      {t > c2 && away < 0.3 ? (
        <g opacity={ip(t, [c2, c2 + 10], [0, 1])}>
          <ThoughtBubble x={1460} y={330} t={t} />
          <path d="M 1410 330 l 20 -30 l 20 30 l 20 -30" stroke={RED} strokeWidth={5} fill="none" />
        </g>
      ) : null}
      {t > c2 + 40 ? <Pop t={t} from={c2 + 40} x={560} y={240} text="memories CAN be changed (REAL)" size={50} fill={VIOLET} /> : null}
    </Svg>
  );
};

// ============ 12. MILO ============
const S12: React.FC<SP> = ({ t, d }) => {
  const c2 = 166;
  const drop = ip(t, [0.3 * d, 0.37 * d], [0, 1], Easing.in(Easing.quad));
  return (
    <AbsoluteFill>
      <PushIn k={ip(t, [c2, d], [1, 1.15])} ox={1050} oy={GROUND - 260}>
        <Svg t={t}>
          <BunkRoom t={t} />
          <Milo t={t} x={1280} facing={-1} brow={drop > 0 ? 1 : -0.3} mouth={drop > 0 ? -0.5 : 0.6} mouthOpen={drop > 0 ? 0.4 : 0} hands={drop < 1 ? [null, [1230, GROUND - 120]] : undefined} />
          <g transform={`translate(1220 ${lerp(GROUND - 120, GROUND - 14, drop)}) rotate(${drop * 30})`}>
            <rect x={-50} y={-22} width={100} height={44} rx={16} fill="#3B3B44" stroke={INK} strokeWidth={4} />
            {drop >= 1 ? <path d="M -20 -20 l 10 20 l -12 20" stroke={PAPER} strokeWidth={4} fill="none" /> : null}
          </g>
          <Hero t={t} x={940} facing={1} brow={t > c2 ? -1 : 0.6} mouth={t > c2 ? -0.6 : -0.2} mouthOpen={t > c2 ? 0.5 : 0} squash={t > c2 ? 1.04 : 1} />
          <Says t={t} from={c2 - 4} to={d} x={760} y={300} text="I don't even HAVE a brother!" tail={MOUTH(940)} lie size={50} fill="#FBE3E6" />
        </Svg>
      </PushIn>
      {t > c2 ? (
        <At from={c2}>
          <SpeedLines cx={940} cy={GROUND - 260} />
        </At>
      ) : null}
    </AbsoluteFill>
  );
};

// ============ 13. GONE ============
const S13: React.FC<SP> = ({ t, d }) => {
  const c2 = 218;
  const c3 = 329;
  const fade = 1 - ip(t, [10, 70], [0, 1]);
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <BunkRoom t={t} milo={ip(t, [60, 120], [1, 0])} />
        <Milo t={t} x={1280} facing={-1} brow={1} mouth={-0.4} opacity={fade} />
        <Shimmer t={t} at={10} x={1280} y={GROUND - 120} r={200} />
        <Shimmer t={t} at={70} x={960} y={330} r={180} />
        <Hero t={t} x={940} brow={1} mouth={-0.5} mouthOpen={0.5} />
        {t > c2 ? <Mum t={t} x={ip(t, [c2, c2 + 30], [1900, 1500])} facing={-1} pose={t < c2 + 30 ? "walk" : "idle"} walkPhase={t * 0.3} brow={0.6} mouth={0} /> : null}
        <Says t={t} from={c2 + 34} to={d} x={1450} y={330} text="Who's Milo?" tail={[1460, GROUND - 330]} />
        {t > c3 ? <Shadow t={t} x={500} s={ip(t, [c3, d], [1.6, 2.0])} facing={1} /> : null}
      </Svg>
      <SText text="You did this." from={c3 + 2} dur={d - c3 - 2} x={560} y={130} />
    </AbsoluteFill>
  );
};

// ============ 14. THE TRUTH DOESN'T WORK ============
const S14: React.FC<SP> = ({ t, d }) => {
  const c2 = 214;
  const c3 = 308;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <BunkRoom t={t} milo={0} night={0.3} />
        <Hero t={t} x={960} brow={1} mouth={-0.6} squat={t > c2 ? 0.4 : 0} />
        <Says t={t} from={10} to={80} x={760} y={430} text="I'm sorry!" tail={MOUTH(960, 1.1, -1)} fill="#E3F2E6" />
        <Says t={t} from={80} to={150} x={1160} y={430} text="Milo is REAL!" tail={MOUTH(960)} fill="#E3F2E6" />
        <Says t={t} from={150} to={c2} x={760} y={430} text="Milo is my brother!" tail={MOUTH(960, 1.1, -1)} fill="#E3F2E6" />
        <Pop t={t} from={160} x={520} y={300} text="TRUTH x0" size={90} fill="#3F8F5A" />
        <Shadow t={t} x={1560} s={ip(t, [0, d], [1.7, 1.95])} />
      </Svg>
      <SText text="He's gone for good." from={c3 + 2} dur={d - c3 - 2} x={1100} y={200} />
    </AbsoluteFill>
  );
};

// ============ 15. THE IDEA ============
const S15: React.FC<SP> = ({ t, d }) => {
  const c2 = 241;
  if (t < c2) {
    const z = ip(t, [20, 120], [1, 2.2], ease);
    return (
      <AbsoluteFill style={{ scale: z, transformOrigin: "960px 330px" }}>
        <Svg t={t}>
          <BunkRoom t={t} milo={0} night={0.6} />
          <Hero t={t} x={760} brow={ip(t, [0, c2], [0.8, -0.6])} mouth={ip(t, [0, c2], [-0.4, 0.3])} mouthOpen={t > 0.8 * c2 ? 0.4 : 0} headRot={-8} />
          <circle cx={1035} cy={360} r={22} fill="none" stroke={RED} strokeWidth={4} strokeDasharray="6 5" opacity={ip(t, [120, 140], [0, 1])} />
        </Svg>
      </AbsoluteFill>
    );
  }
  return (
    <Svg t={t}>
      <BunkRoom t={t} milo={0} night={0.6} photo={false} />
      <Whiteboard x={960} y={470} w={1000} h={440} lines={["Right now: NO brother", "→ 'I have a brother' = a LIE", "→ LIES COME TRUE!"]} reveal={ip(t, [c2 + 10, d - 40], [0, 1])} color={INK} />
      <Hero t={t} x={300} brow={-0.8} mouth={0.8} mouthOpen={0.3} hands={[null, [440, 470]]} />
    </Svg>
  );
};

// ============ 16. MILO COMES BACK ============
const S16: React.FC<SP> = ({ t, d }) => {
  const c2 = 88;
  const back = ip(t, [c2, c2 + 40], [0, 1]);
  const hug = t > c2 + 120;
  return (
    <Svg t={t}>
      <BunkRoom t={t} milo={back} night={0.4} />
      <Shimmer t={t} at={c2} x={1220} y={GROUND - 150} r={300} />
      <Shimmer t={t} at={c2 + 6} x={960} y={330} r={180} />
      {hug ? (
        <g>
          <Hero t={t} x={1110} facing={1} brow={-0.5} mouth={1} eyesClosed hands={[[1180, GROUND - 160], [1220, GROUND - 170]]} />
          <Milo t={t} x={1240} facing={-1} brow={-0.3} mouth={0.8} hands={[[1150, GROUND - 120], [1130, GROUND - 130]]} />
        </g>
      ) : (
        <g>
          <Milo t={t} x={1300} facing={-1} brow={0.3} mouth={0.2} opacity={back} hands={[null, [1250, GROUND - 120]]} />
          {back > 0 ? <rect x={1200} y={GROUND - 142} width={100} height={44} rx={16} fill="#3B3B44" stroke={INK} strokeWidth={4} opacity={back} /> : null}
          <Hero t={t} x={860} brow={0.3} mouth={0.2} eyesClosed={t < c2} />
        </g>
      )}
      <Says t={t} from={5} to={c2 + 30} x={700} y={340} text="I have a little brother." tail={MOUTH(860)} lie />
      {hug ? <Pop t={t} from={c2 + 140} x={1180} y={300} text="MILO!" size={90} fill={RED} /> : null}
      {t > 0.7 * d ? <Shadow t={t} x={1750} s={ip(t, [0.7 * d, d], [1.0, 0.4])} k={ip(t, [0.7 * d, d], [0.7, 0])} /> : null}
    </Svg>
  );
};

// ============ 17. UNDO ============
const S17: React.FC<SP> = ({ t, d }) => {
  const c2 = 337;
  if (t < 170) {
    return (
      <Svg t={t}>
        <LivingRoom t={t} tv={1} />
        <g transform="translate(1180 470)">
          <rect x={-300} y={-190} width={600} height={360} rx={14} fill="#1D2038" stroke={INK} strokeWidth={8} />
          <rect x={-270} y={-160} width={540} height={300} fill="#DCEBF2" />
          <rect x={-270} y={70} width={540} height={70} fill={t > 50 ? "#3F8F5A" : RED} />
          <text x={0} y={120} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={46} fill={PAPER}>
            {t > 50 ? "BANK: ALL MONEY BACK!" : "BANK: $1,000,000 MISSING"}
          </text>
        </g>
        <Hero t={t} x={560} brow={-0.3} mouth={0.5} />
        <Says t={t} from={5} to={130} x={560} y={330} text="I never took any money." tail={MOUTH(560)} lie />
        <Shimmer t={t} at={40} x={1180} y={470} r={300} />
      </Svg>
    );
  }
  if (t < c2) {
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill="#E9E1D2" />
        <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#C9C2B2" />
        <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i} opacity={1 - ip(t, [210, 230], [0, 1])}>
            <Character x={1100 + i * 140} y={GROUND} t={t + i * 9} scale={0.8} tint={["#B8B2A8", "#A8B2C8", "#C9B8A0"][i % 3]} facing={-1} />
          </g>
        ))}
        <Shimmer t={t} at={210} x={1380} y={GROUND - 150} r={360} />
        <Hero t={t} x={560} brow={-0.3} mouth={0.5} />
        <Says t={t} from={175} to={c2 - 20} x={600} y={330} text="I'm not famous." tail={MOUTH(560)} lie />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#E9E1D2" />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#C9C2B2" />
      <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
      <Bike x={1000} smashed={1 - ip(t, [c2 + 40, c2 + 60], [0, 1])} />
      <Shimmer t={t} at={c2 + 40} x={1000} y={GROUND - 100} r={220} />
      <Jay t={t} x={1300} facing={-1} brow={t > c2 + 60 ? -0.4 : 0.5} mouth={t > c2 + 60 ? 0.9 : -0.2} />
      <Hero t={t} x={600} brow={-0.4} mouth={0.7} hands={t > c2 + 120 ? [null, [640, GROUND - 230]] : undefined} />
      <Says t={t} from={c2 + 5} to={c2 + 100} x={640} y={330} text="Jay never broke his bike." tail={MOUTH(600)} lie />
      {t > c2 + 130 ? <Pop t={t} from={c2 + 130} x={600} y={250} text="(still loves the scarf)" size={50} fill={RED} /> : null}
      {void d}
    </Svg>
  );
};

// ============ 18. THE LAST LIE ============
const S18: React.FC<SP> = ({ t, d }) => {
  const c2 = 130;
  const lie = 60;
  return (
    <AbsoluteFill>
      <PushIn k={ip(t, [0, lie], [1, 1.1])} ox={960} oy={GROUND - 250}>
        <Svg t={t}>
          <BunkRoom t={t} />
          <Hero t={t} x={960} brow={t < lie ? -0.6 : 0.3} mouth={t > c2 + 60 ? -0.2 : 0.2} />
          <Says t={t} from={10} to={c2 - 5} x={960} y={320} text="I can never lie again." tail={MOUTH(960)} lie size={52} />
          <Shimmer t={t} at={lie} x={960} y={GROUND - 250} r={500} />
          {t > c2 ? (
            <g>
              <Says t={t} from={c2 + 10} to={c2 + 120} x={960} y={320} text="The sky is gr—" tail={MOUTH(960)} />
              {t > c2 + 50 ? <path d={`M ${960 - 30} ${GROUND - 215} l 60 0 M ${960 - 20} ${GROUND - 222} l 0 14 M ${960} ${GROUND - 222} l 0 14 M ${960 + 20} ${GROUND - 222} l 0 14`} stroke={INK} strokeWidth={4} /> : null}
              <Pop t={t} from={c2 + 140} x={1450} y={620} text="POWER: OFF" size={90} fill={RED} />
            </g>
          ) : null}
        </Svg>
      </PushIn>
      <At from={lie}>
        <Flash />
      </At>
      {void d}
    </AbsoluteFill>
  );
};

// ============ 19. PYGMALION ============
const S19: React.FC<SP> = ({ t, d }) => {
  const c2 = 386;
  const kids = [0, 1, 2, 3, 4];
  const gifted = [1, 3];
  if (t < c2) {
    return (
      <Svg t={t}>
        <Classroom t={t} sepia={1} />
        <text x={640} y={300} textAnchor="middle" fontFamily="Caveat" fontSize={64} fill="#F3EEE3">
          1968
        </text>
        <Teacher t={t} x={260} facing={1} mouth={0.6} brow={-0.3} />
        {kids.map((i) => (
          <g key={i}>
            <Character x={620 + i * 230} y={GROUND} t={t + i * 11} scale={0.7} tint={["#F4C38A", "#C7A6E0", "#9ED9C0", "#E8A0AE", "#A8C8E8"][i]} facing={-1} mouth={0.3} />
            {gifted.includes(i) ? <Pop t={t} from={120 + i * 20} x={620 + i * 230} y={GROUND - 260} text="★" size={70} fill={GOLD} /> : null}
          </g>
        ))}
        <Pop t={t} from={60} x={640} y={400} text="'these kids will BLOOM'" size={54} fill={PAPER} />
        <Pop t={t} from={200} x={640} y={480} text="(picked at random!)" size={50} fill="#FFE14D" />
      </Svg>
    );
  }
  const g = ip(t, [c2 + 20, c2 + 160], [0, 1], ease);
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill={PAPER} />
      <path d={`M 400 ${GROUND} L 1560 ${GROUND} M 400 ${GROUND} L 400 260`} stroke={INK} strokeWidth={5} />
      {kids.map((i) => {
        const hgt = gifted.includes(i) ? 200 + 300 * g : 200 + 120 * g;
        return (
          <g key={i}>
            <rect x={470 + i * 210} y={GROUND - hgt} width={130} height={hgt} fill={gifted.includes(i) ? GOLD : "#C9C2B2"} stroke={INK} strokeWidth={4} />
            {gifted.includes(i) ? <Label x={535 + i * 210} y={GROUND - hgt - 20} text="★" size={60} fill={GOLD} /> : null}
          </g>
        );
      })}
      <Label x={980} y={GROUND + 70} text="improvement by end of year" size={44} />
      <Pop t={t} from={c2 + 60} x={980} y={200} text="REAL: the Pygmalion effect" size={64} fill={VIOLET} />
      {void d}
    </Svg>
  );
};

// ============ 20. PLACEBO ============
const S20: React.FC<SP> = ({ t }) => {
  const c2 = 208;
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill={PAPER} />
      <g transform="translate(700 560) rotate(-6)">
        <rect x={-140} y={-200} width={280} height={360} rx={30} fill="#F2A36A" stroke={INK} strokeWidth={6} opacity={0.9} />
        <rect x={-160} y={-260} width={320} height={80} rx={14} fill="#FBFAF6" stroke={INK} strokeWidth={6} />
        <rect x={-120} y={-110} width={240} height={160} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
        <text x={0} y={-50} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={54} fill={INK}>
          PLACEBO
        </text>
        <text x={0} y={10} textAnchor="middle" fontFamily="Caveat" fontSize={40} fill={INK}>
          (sugar pill)
        </text>
      </g>
      <Pop t={t} from={40} x={1350} y={420} text="still helps" size={70} fill="#3F8F5A" />
      <Pop t={t} from={100} x={1350} y={510} text="even when you KNOW (REAL)" size={50} />
      {t > c2 ? <Pop t={t} from={c2 + 6} x={960} y={900} text="belief changes what happens" size={64} fill={VIOLET} /> : null}
    </Svg>
  );
};

// ============ 21. ENDING ============
const S21: React.FC<SP> = ({ t, d }) => {
  const c2 = 310;
  const run = ip(t, [c2 + 90, d], [0, 1], Easing.in(Easing.quad));
  return (
    <PushIn k={ip(t, [0, c2], [1, 1.12])} ox={900} oy={GROUND - 200}>
      <Svg t={t}>
        <Pitch t={t} crowd={0.3} />
        <Milo t={t} x={lerp(1000, 2000, run)} facing={1} s={lerp(0.75, 0.82, ip(t, [c2, c2 + 60], [0, 1]))} pose={run > 0 ? "run" : "idle"} walkPhase={t * 0.45} brow={t > c2 ? -0.6 : 1} mouth={t > c2 ? 0.9 : -0.4} />
        <Hero t={t} x={820} facing={1} squat={0.6} brow={-0.4} mouth={0.8} hands={[null, [930, GROUND - 200]]} />
        <Says t={t} from={60} to={c2 + 40} x={760} y={330} text="You're the bravest kid I know." tail={MOUTH(820)} size={48} />
        {t > c2 ? <Pop t={t} from={c2 + 10} x={1300} y={300} text="no sparkle this time" size={52} /> : null}
      </Svg>
    </PushIn>
  );
};
// ---------------- HUD ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01],
  ["s02-bus", S02],
  ["s03-science", S03],
  ["s04-test", S04],
  ["s05-scarf", S05],
  ["s06-football", S06],
  ["s07-montage", S07],
  ["s08-brain", S08],
  ["s09-problems", S09],
  ["s10-spiral", S10],
  ["s11-jay", S11],
  ["s12-milo", S12],
  ["s13-gone", S13],
  ["s14-truth", S14],
  ["s15-idea", S15],
  ["s16-back", S16],
  ["s17-undo", S17],
  ["s18-last", S18],
  ["s19-pygmalion", S19],
  ["s20-placebo", S20],
  ["s21-end", S21],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let day = 7;
  let dFrom = 0;
  let lies = 0;
  let lFrom = -100;
  for (const [id] of ORDER) {
    if (f < SC[id].from) break;
    const m = META[id];
    if (m.day !== day) {
      day = m.day;
      dFrom = SC[id].from;
    }
    if (id === "s02-bus") lies = 0;
    for (const [at, n] of m.lies ?? []) {
      if (f >= SC[id].from + at) {
        lies = n;
        lFrom = SC[id].from + at;
      }
    }
  }
  const k = spring({ frame: f - dFrom, fps, config: { damping: 8, stiffness: 220 } });
  const kl = spring({ frame: f - lFrom, fps, config: { damping: 7, stiffness: 260 } });
  const off = f >= SC["s18-last"].from + 70;
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: INK, transformOrigin: "0 50%", letterSpacing: 3, scale: `${1.5 - 0.5 * k}` }}>DAY {day}</div>
      {lies > 0 ? (
        <div style={{ ...txt, position: "absolute", right: 56, top: BAR + 16, fontSize: 64, color: off ? "#8A8580" : RED, transformOrigin: "100% 50%", scale: `${1.6 - 0.6 * kl} ${0.6 + 0.4 * kl}`, textDecoration: off ? "line-through" : "none" }}>LIES x{lies}</div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "TRUE";
const DARK_FROM = SC["s13-gone"].from;
const DARK_TO = SC["s15-idea"].from + SC["s15-idea"].dur;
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
        <TitleCard word={WORD} line1="Every lie he told came true." line2="So he made his last one a good one." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const EveryLieTrue: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
