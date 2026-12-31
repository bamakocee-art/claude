// "What If You Never Stopped Growing?"  —  word: ROOM
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Two real-world scales: indoors 5.39 px per inch (hero scale 1.3 at 5'9"), outdoors 2 px per inch.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, RepCounter, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { BlueWhale, Defs, Glow, HouseFront, Kitchen, LivingRoom, Moon, PowerPole, RoomShell, SmallCar, Stars, Sweat, Waves, Gull, WobblyRect, Zzz } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const GROW_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const WATER = "#BFD3DF";

// ---------------- per-scene data ----------------
type Cue = [number, string, number];
type Meta = { day: number; compare?: string; sfx?: Cue[] };
const BONKS = [24, 84, 144, 204];
const META: Record<string, Meta> = {
  "s01-door": { day: 0, sfx: [...BONKS.flatMap((f) => [[f, "bonk", 0.55], [f, "hit", 0.15]] as Cue[]), [0, "step", 0.3], [60, "step", 0.3], [120, "step", 0.3], [180, "step", 0.3]] },
  "s02-countdown": { day: 0, sfx: [[0.05, "whoosh", 0.3], [0.2, "tick", 0.4], [0.35, "tick", 0.4], [0.5, "tick", 0.4], [0.65, "tick", 0.4], [0.8, "tick", 0.4], [0.9, "pop", 0.45]] },
  "s03-science": { day: 0, sfx: [[0.3, "click", 0.5], [0.33, "clunk", 0.3], [0.6, "creak", 0.3]] },
  "s04-clothes": { day: 5, sfx: [[0.1, "rip", 0.25], [0.6, "ping", 0.5], [0.66, "tick", 0.3]] },
  "s05-bed": { day: 12, sfx: [[0.1, "creak", 0.35], [0.5, "snore", 0.3], [0.75, "creak", 0.3]] },
  "s06-car": { day: 20, sfx: [[0.15, "creak", 0.35], [0.35, "bonk", 0.45], [0.6, "step", 0.3], [0.7, "step", 0.3], [0.8, "step", 0.3], [0.9, "step", 0.3]] },
  "s07-kitchen": { day: 30, sfx: [[0.2, "bonk", 0.45], [0.24, "creak", 0.25], [0.5, "slurp", 0.35]] },
  "s08-record": { day: 38, compare: "= TALLEST HUMAN EVER", sfx: [[0, "pop", 0.4], [0.15, "whoosh", 0.25], [0.45, "chime", 0.2]] },
  "s09-dizzy": { day: 38, sfx: [[0.04, "creak", 0.3], [0.08, "whoosh", 0.35], [0.5, "heartbeat", 0.45], [0.6, "heartbeat", 0.45], [0.7, "heartbeat", 0.45], [0.8, "heartbeat", 0.45], [0.9, "heartbeat", 0.45]] },
  "s10-squarecube": { day: 38, sfx: [[0.05, "zip", 0.3], [0.25, "boing", 0.3], [0.5, "pop", 0.35], [0.62, "pop", 0.35], [0.74, "pop", 0.4]] },
  "s11-knees": { day: 90, sfx: [0.08, 0.25, 0.42, 0.59, 0.76, 0.93].flatMap((f) => [[f, "boom", 0.4], [f + 0.02, "creak", 0.35]] as Cue[]) },
  "s12-hot": { day: 90, sfx: [[0.1, "sizzle", 0.15], [0.45, "whoosh", 0.25], [0.55, "whoosh", 0.25], [0.8, "drip", 0.35]] },
  "s13-voice": { day: 120, sfx: [[0.18, "rumblevoice", 0.6], [0.22, "rattle", 0.45], [0.45, "rattle", 0.35], [0.5, "squeak", 0.3], [0.55, "step", 0.2], [0.6, "step", 0.2]] },
  "s14-outside": { day: 147, compare: "= A GIRAFFE", sfx: [[0, "pop", 0.4], [0.2, "creak", 0.4], [0.32, "bonk", 0.4], [0.55, "whoosh", 0.2], [0.62, "rip", 0.2], [0.8, "snore", 0.25]] },
  "s15-shadow": { day: 147, sfx: [[0.05, "whoosh", 0.55], [0.3, "creak", 0.2]] },
  "s16-town": { day: 250, compare: "= A HOUSE", sfx: [[0, "pop", 0.4], ...[0.06, 0.22, 0.38, 0.54, 0.7, 0.86].map((f) => [f, "boom", 0.4] as Cue), [0.62, "chirp", 0.2]] },
  "s17-food": { day: 250, sfx: [[0.15, "chomp", 0.5], [0.22, "chomp", 0.5], [0.29, "chomp", 0.5], [0.36, "chomp", 0.5], [0.7, "slurp", 0.5]] },
  "s18-trip": { day: 250, sfx: [[0.1, "boom", 0.3], [0.2, "clunk", 0.35], [0.24, "gasp", 0.3], [0.28, "whoosh", 0.4], [0.58, "boom", 0.6], [0.58, "hit", 0.25], [0.62, "bonecrack", 0.15]] },
  "s19-bones": { day: 300, sfx: [[0.15, "bonecrack", 0.2], [0.25, "bonecrack", 0.2], [0.35, "bonecrack", 0.2], [0.55, "pop", 0.3]] },
  "s20-low": { day: 365, compare: "= 3-STORY BUILDING", sfx: [[0, "pop", 0.4], [0.5, "whoosh", 0.55]] },
  "s21-ocean": { day: 365, sfx: [[0, "waves", 0.5], [0.3, "gull", 0.3], [0.5, "boom", 0.2], [0.75, "boom", 0.2]] },
  "s22-float": { day: 365, sfx: [[0.02, "splash", 0.4], [0.1, "waves", 0.4], [0.45, "waves", 0.35], [0.8, "waves", 0.35]] },
  "s23-whale": { day: 365, sfx: [[0.05, "bubbles", 0.3], [0.2, "whale", 0.6], [0.6, "whale", 0.45], [0.4, "waves", 0.3]] },
};
const at = (id: string, x: number) => SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x);
const heightOf = (day: number) => 69 + Math.max(0, day);
const fmtH = (h: number) => `${Math.floor(h / 12)}'${Math.round(h % 12)}"`;
const CAP_AT = SC["s04-clothes"].from;

// ---------------- the hero ----------------
const sIn = (h: number) => (1.3 * h) / 69; // indoor scale
const OUT = 2; // outdoor px per inch
const sOut = (h: number) => (h * OUT) / 286;
type HP = {
  t: number;
  abs: number;
  h: number;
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
  tight?: number;
  opacity?: number;
};
const Hero: React.FC<HP> = (p) => (
  <Character
    x={p.x}
    y={p.y ?? GROUND}
    t={p.t}
    pose={p.pose ?? "idle"}
    walkPhase={p.walkPhase}
    scale={p.scale ?? sIn(p.h)}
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
    opacity={p.opacity}
    tight={p.tight ?? Math.min(1, Math.max(0, (p.h - 71) / 25))}
    item={p.abs >= CAP_AT ? "cap" : null}
    capSmall={Math.min(1, Math.max(0, (p.h - 74) / 260))}
  />
);
// hip height for sitting on a seat at `seatTop`
const sitY = (seatTop: number, s: number) => seatTop - 4 + 78 * s;
// y for lying on a surface at `floorY` (use with pose "lie", rot -90)
const lieY = (floorY: number, s: number) => floorY - 44 * s + 78 * s;

// ---------------- frame helpers ----------------
const Svg: React.FC<{ t: number; children: React.ReactNode; bg?: string }> = ({ t, children, bg }) => {
  const st = useArtStyle();
  return (
    <AbsoluteFill style={{ background: bg ?? st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        {children}
      </svg>
    </AbsoluteFill>
  );
};
const PushIn: React.FC<{ k: number; ox: number; oy: number; rot?: number; children: React.ReactNode }> = ({ k, ox, oy, rot = 0, children }) => (
  <AbsoluteFill style={{ scale: k, rotate: `${rot}deg`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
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
const Label: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; opacity?: number; outline?: string }> = ({ x, y, text, size = 44, fill = INK, anchor = "middle", opacity = 1, outline = PAPER }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Caveat" fontWeight={600} fontSize={size} fill={fill} stroke={outline} strokeWidth={8} paintOrder="stroke" opacity={opacity}>
    {text}
  </text>
);
const Hit: React.FC<{ at: number; cx: number; cy: number }> = ({ at: a, cx, cy }) => (
  <Sequence from={a} durationInFrames={10} layout="none">
    <SpeedLines cx={cx} cy={cy} />
    <Flash />
  </Sequence>
);
const Stars2: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k > 0 && k < 1 ? (
    <g opacity={1 - k}>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + k * 4;
        const px = x + Math.cos(a) * 60;
        const py = y + Math.sin(a) * 18 - k * 20;
        return <path key={i} d={`M ${px} ${py - 12} L ${px + 4} ${py - 3} L ${px + 13} ${py} L ${px + 4} ${py + 3} L ${px} ${py + 12} L ${px - 4} ${py + 3} L ${px - 13} ${py} L ${px - 4} ${py - 3} Z`} fill="#F2C14E" stroke={INK} strokeWidth={2} />;
      })}
    </g>
  ) : null;
type SP = { t: number; d: number; abs: number };

// outdoor ground + sky
const Outdoors: React.FC<{ t: number; night?: number; floor?: number }> = ({ t, night = 0, floor = GROUND }) => (
  <g>
    <rect width={W} height={H} fill={PAPER} />
    {night > 0 ? <rect width={W} height={H} fill="#1B1726" opacity={night * 0.92} /> : null}
    {night > 0.5 ? <Stars t={t} /> : null}
    <rect x={0} y={floor} width={W} height={H - floor} fill={night > 0.5 ? "#2E2A38" : "#E6DCC6"} />
    <rect x={0} y={floor} width={W} height={H - floor} fill="url(#hatchLight)" opacity={0.6} />
    <line x1={0} y1={floor} x2={W} y2={floor} stroke={INK} strokeWidth={4} />
  </g>
);
const TinyPerson: React.FC<{ x: number; floor: number; s: number; t: number; wave?: boolean }> = ({ x, floor, s, t, wave = false }) => {
  const hh = 58 * s; // a 4'10" kid at s px/in
  const arm = wave ? Math.sin(t * 0.5) * 0.5 : 0;
  return (
    <g stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none">
      <circle cx={x} cy={floor - hh + 8 * s} r={8 * s} fill="#ECE5D6" />
      <line x1={x} y1={floor - hh + 16 * s} x2={x} y2={floor - hh * 0.45} />
      <line x1={x} y1={floor - hh * 0.45} x2={x - 6 * s} y2={floor} />
      <line x1={x} y1={floor - hh * 0.45} x2={x + 6 * s} y2={floor} />
      <line x1={x} y1={floor - hh * 0.72} x2={x - 10 * s} y2={floor - hh * 0.5} />
      <line x1={x} y1={floor - hh * 0.72} x2={x + 12 * s * Math.cos(-1.1 + arm)} y2={floor - hh * 0.72 + 14 * s * Math.sin(-1.1 + arm)} />
    </g>
  );
};

// ============ HOOK ============
const DOOR_X = 1080;
const DOOR_TOP = GROUND - 78 * 5.39;
const S01: React.FC<SP> = ({ t, abs }) => {
  const cyc = Math.min(3, Math.floor(t / 60));
  const ct = t - cyc * 60;
  const hs = [80, 88, 97, 108];
  const h = hs[cyc];
  const s = sIn(h);
  // walk up to the door, bonk at ct=24, bounce back
  const x = ct < 24 ? lerp(DOOR_X - 330, DOOR_X - 60 - 20 * s, ct / 24) : lerp(DOOR_X - 60 - 20 * s, DOOR_X - 120 - 20 * s, ip(ct, [24, 40], [0, 1], Easing.out(Easing.quad)));
  const sq = ip(ct, [24, 27, 34], [0.86, 1.05, 1]);
  const headTop = GROUND - 286 * s;
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <WobblyRect x={DOOR_X} y={DOOR_TOP - 30} w={34} h={GROUND - DOOR_TOP + 30} t={t} seed={51} fill="url(#hatchLight)" />
      <WobblyRect x={DOOR_X - 20} y={DOOR_TOP - 40} w={300} h={40} t={t} seed={52} fill="url(#hatch)" />
      <WobblyRect x={DOOR_X + 250} y={DOOR_TOP - 30} w={34} h={GROUND - DOOR_TOP + 30} t={t} seed={53} fill="url(#hatchLight)" />
      <Hero t={t} abs={abs} h={h} x={x} y={GROUND} pose={ct < 24 ? "walk" : "idle"} walkPhase={ct * 0.35} squash={sq} rot={ct >= 24 && ct < 36 ? -8 : 0} brow={0.3 + cyc * 0.25} mouth={-0.2 * cyc} eyesClosed={ct >= 24 && ct < 30} />
      <Stars2 x={x + 30 * s} y={Math.max(headTop, DOOR_TOP - 60)} k={ip(ct, [24, 50], [0, 1])} />
    </Svg>
  );
};

const S02: React.FC<SP> = ({ t, d, abs }) => {
  const K = 5.39;
  const v = ip(t, [0.12 * d, 0.85 * d], [69, 434], Easing.in(Easing.cubic));
  const markY = GROUND - K * v;
  const cam = Math.max(0, 380 - markY);
  const RX = 1150;
  return (
    <Svg t={t}>
      <g transform={`translate(0 ${cam})`}>
        <rect x={0} y={-2400} width={W} height={2400 + GROUND} fill={PAPER} />
        <rect x={0} y={GROUND} width={W} height={400} fill="#E6DCC6" />
        <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={4} />
        {/* three-storey building outline far right */}
        <g opacity={ip(t, [0.5 * d, 0.7 * d], [0, 1])}>
          <rect x={1400} y={GROUND - 33 * 12 * K} width={420} height={33 * 12 * K} fill="url(#hatchLight)" stroke={INK} strokeWidth={4} />
          {[1, 2].map((i) => (
            <line key={i} x1={1400} y1={GROUND - i * 11 * 12 * K} x2={1820} y2={GROUND - i * 11 * 12 * K} stroke={INK} strokeWidth={3} />
          ))}
          {[0, 1, 2].map((i) => [0, 1].map((j) => <rect key={`${i}${j}`} x={1450 + j * 200} y={GROUND - (i + 1) * 11 * 12 * K + 150} width={120} height={160} fill="#ECE5D6" stroke={INK} strokeWidth={3} />))}
        </g>
        {/* the giant ruler */}
        <rect x={RX} y={GROUND - 440 * K} width={90} height={440 * K} fill="#F2C14E" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 37 }, (_, i) => (
          <g key={i}>
            <line x1={RX} y1={GROUND - i * 12 * K} x2={RX + (i % 5 === 0 ? 60 : 36)} y2={GROUND - i * 12 * K} stroke={INK} strokeWidth={i % 5 === 0 ? 5 : 3} />
            {i % 5 === 0 && i > 0 ? <Label x={RX + 110} y={GROUND - i * 12 * K + 14} text={`${i} ft`} anchor="start" /> : null}
          </g>
        ))}
        <Hero t={t} abs={abs} h={69} x={880} brow={ip(t, [0.2 * d, 0.6 * d], [0.2, 1])} mouth={-0.3} headRot={-18} mouthOpen={ip(t, [0.3 * d, 0.4 * d], [0, 0.4])} />
        <path d={`M ${RX - 10} ${markY} l -40 -22 l 0 44 Z`} fill={RED} stroke={INK} strokeWidth={3} />
        <Label x={RX - 60} y={markY + 14} text={fmtH(v)} anchor="end" size={56} fill={RED} />
      </g>
      {t > 0.88 * d ? <Label x={1000} y={300} text="?" size={200} /> : null}
    </Svg>
  );
};

const Bone: React.FC<{ x: number; y: number; len: number; plate: number; t: number; label: string; grow?: number }> = ({ x, y, len, plate, label }) => {
  const knob = (cy: number) => (
    <g>
      <circle cx={x - 26} cy={cy} r={38} fill="#F7F3EA" stroke={INK} strokeWidth={5} />
      <circle cx={x + 26} cy={cy} r={38} fill="#F7F3EA" stroke={INK} strokeWidth={5} />
    </g>
  );
  const band = (cy: number) => (
    <g>
      <rect x={x - 50} y={cy - 6 - 10 * plate} width={100} height={12 + 20 * plate} fill={plate > 0.05 ? "#F2C14E" : INK} stroke={INK} strokeWidth={3} />
    </g>
  );
  return (
    <g>
      {knob(y)}
      {knob(y + len)}
      <rect x={x - 32} y={y + 10} width={64} height={len - 20} fill="#F7F3EA" stroke={INK} strokeWidth={5} />
      <rect x={x - 28} y={y + 30} width={56} height={len - 60} fill="url(#hatchLight)" />
      {band(y + 52)}
      {band(y + len - 52)}
      <Label x={x} y={y + len + 110} text={label} size={56} />
    </g>
  );
};
const S03: React.FC<SP> = ({ t, d }) => {
  const close = ip(t, [0.28 * d, 0.32 * d], [1, 0]);
  const grow = ip(t, [0.45 * d, d], [0, 160]);
  const pulse = 0.85 + 0.15 * Math.sin(t * 0.3);
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <Bone x={620} y={260} len={440} plate={close} t={t} label="NORMAL" />
      <Bone x={1300} y={260 - grow} len={440 + grow} plate={pulse} t={t} label="YOU" />
      <Label x={960} y={220} text="growth plates" size={52} opacity={ip(t, [0.05 * d, 0.12 * d], [0, 1])} />
      <path d={`M 860 210 Q 760 230 690 300`} stroke={INK} strokeWidth={3} fill="none" opacity={ip(t, [0.05 * d, 0.12 * d], [0, 1])} />
      <path d={`M 1060 210 Q 1160 230 1240 ${300 - grow}`} stroke={INK} strokeWidth={3} fill="none" opacity={ip(t, [0.05 * d, 0.12 * d], [0, 1])} />
      {t > 0.3 * d ? <Label x={620} y={170} text="CLOSED" size={48} fill={RED} opacity={ip(t, [0.3 * d, 0.34 * d], [0, 1])} /> : null}
      {t > 0.5 * d ? <Label x={1300} y={170 - grow} text="STILL OPEN" size={48} fill={RED} opacity={ip(t, [0.5 * d, 0.55 * d], [0, 1])} /> : null}
    </Svg>
  );
};

// ============ DAYS 1–30 ============
const S04: React.FC<SP> = ({ t, d, abs }) => {
  const h = 74;
  const tight = ip(t, [0, 0.6 * d], [0.3, 0.9]);
  const btn = ip(t, [0.6 * d, 0.85 * d], [0, 1]);
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <Hero t={t} abs={abs} h={h} x={900} tight={tight} headRot={ip(t, [0.05 * d, 0.2 * d], [0, 16])} brow={0.6} mouth={-0.3} />
      {btn > 0 && btn < 1 ? <circle cx={900 + btn * 380} cy={620 - Math.sin(btn * Math.PI) * 260 + btn * 220} r={10} fill="#ECE5D6" stroke={INK} strokeWidth={3} /> : null}
      {btn >= 1 ? <circle cx={1280} cy={GROUND - 8} r={10} fill="#ECE5D6" stroke={INK} strokeWidth={3} /> : null}
    </Svg>
  );
};

const S05: React.FC<SP> = ({ t, d, abs }) => {
  const h = 81;
  const s = sIn(h);
  const top = 720;
  const x0 = 700;
  const x1 = x0 + 75 * 5.39;
  const hx = 740 + 208 * s;
  const curl = ip(t, [0.65 * d, 0.8 * d], [0, 1], ease);
  return (
    <Svg t={t}>
      <RoomShell t={t} window={{ x: 1450, night: 0.8 }} />
      {/* bed */}
      <WobblyRect x={x0 - 30} y={top - 160} w={30} h={GROUND - top + 160} t={t} seed={61} fill="url(#hatch)" />
      <WobblyRect x={x0} y={top} w={x1 - x0} h={50} t={t} seed={62} fill="#F7F3EA" />
      <WobblyRect x={x0} y={top + 50} w={x1 - x0} h={40} t={t} seed={63} fill="url(#hatchLight)" />
      <line x1={x0 + 10} y1={top + 90} x2={x0 + 10} y2={GROUND} stroke={INK} strokeWidth={8} />
      <line x1={x1 - 10} y1={top + 90} x2={x1 - 10} y2={GROUND} stroke={INK} strokeWidth={8} />
      <WobblyRect x={x0 + 10} y={top - 34} w={110} h={34} t={t} seed={64} fill="#ECE5D6" />
      <Hero t={t} abs={abs} h={h} x={hx} y={lieY(top, s)} pose="lie" rot={-90} eyesClosed brow={0.4} mouth={0} feet={curl > 0 ? [[lerp(hx + 78 * s, hx + 20, curl), top - 20 * curl], [lerp(hx + 78 * s, hx + 30, curl), top - 10 * curl]] : undefined} />
      {/* the too-short blanket */}
      <path d={`M ${hx - 60} ${top - 70} Q ${hx + 10} ${top - 95} ${hx + 50 * s} ${top - 60} L ${hx + 50 * s} ${top + 30} L ${hx - 60} ${top + 30} Z`} fill="url(#hatchLight)" stroke={INK} strokeWidth={3} />
      <Zzz x={hx - 140} y={top - 160} t={t} />
    </Svg>
  );
};

const S06: React.FC<SP> = ({ t, d, abs }) => {
  const h = 89;
  const lean = ip(t, [0.1 * d, 0.3 * d, 0.42 * d, 0.55 * d], [0, 1, 1, 0], ease);
  const walk = ip(t, [0.6 * d, d], [0, 1]);
  const x = lerp(1180, 1800, walk);
  return (
    <Svg t={t}>
      <Outdoors t={t} />
      <SmallCar t={t} x={760} floor={GROUND} s={4.2} facing={-1} />
      <Hero t={t} abs={abs} h={h} x={x} rot={-lean * 38} squat={lean * 0.6} pose={walk > 0 ? "walk" : lean > 0 ? "squat" : "idle"} walkPhase={t * 0.3} brow={lean > 0.5 ? 0.9 : 0.4} mouth={lean > 0.5 ? -0.4 : walk > 0 ? 0.2 : -0.2} hands={lean > 0.3 ? [[1020, 610], [990, 600]] : undefined} eyesClosed={t > 0.35 * d && t < 0.4 * d} />
      <Stars2 x={1060} y={560} k={ip(t, [0.35 * d, 0.5 * d], [0, 1])} />
    </Svg>
  );
};

const S07: React.FC<SP> = ({ t, d, abs }) => {
  const h = 99;
  const s = sIn(h);
  const walk = ip(t, [0, 0.25 * d], [0, 1]);
  const x = lerp(1500, 1050, walk);
  const swing = Math.sin(t * 0.15) * ip(t, [0.2 * d, 0.6 * d], [22, 0]);
  const duck = ip(t, [0.14 * d, 0.2 * d, 0.35 * d], [0, 1, 0.6]);
  const mug: Pt = [x - 70 * s, GROUND - 200 * s];
  return (
    <Svg t={t}>
      <Kitchen t={t} table={false} />
      {/* hanging lamp */}
      <g transform={`rotate(${swing} 1040 ${BAR})`}>
        <line x1={1040} y1={BAR} x2={1040} y2={250} stroke={INK} strokeWidth={3} />
        <path d="M 990 290 L 1010 250 L 1070 250 L 1090 290 Z" fill="url(#hatchLight)" stroke={INK} strokeWidth={3} />
      </g>
      <Hero t={t} abs={abs} h={h} x={x} facing={-1} pose={walk < 1 ? "walk" : "squat"} squat={duck * 0.5} walkPhase={t * 0.3} headRot={duck * 18} brow={0.5} mouth={t > 0.45 * d ? 0.4 : -0.1} hands={t > 0.42 * d ? [null, mug] : undefined} />
      {t > 0.42 * d ? (
        <g>
          <rect x={mug[0] - 9} y={mug[1] - 20} width={18} height={20} fill={PAPER} stroke={INK} strokeWidth={2.5} />
          <path d={`M ${mug[0] + 9} ${mug[1] - 16} q 8 4 0 10`} stroke={INK} strokeWidth={2} fill="none" />
        </g>
      ) : null}
    </Svg>
  );
};

// ============ DAY 38 ============
const S08: React.FC<SP> = ({ t, d, abs }) => {
  const h = 107;
  const K = 5.39;
  const ghost = ip(t, [0.4 * d, 0.5 * d], [0, 1]);
  const lineY = GROUND - 107 * K;
  const gx = 1300;
  const gh = 107 * K;
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <line x1={560} y1={lineY} x2={1740} y2={lineY} stroke={RED} strokeWidth={4} strokeDasharray="18 12" />
      <Label x={1720} y={lineY - 16} text={`8'11" — tallest human ever`} anchor="end" fill={RED} size={46} />
      <Hero t={t} abs={abs} h={h} x={760} brow={-0.2} mouth={0.3} headRot={-6} />
      {/* respectful pencil outline of the record holder */}
      <g opacity={ghost} stroke={INK} strokeWidth={4} fill="none" strokeDasharray="10 7" strokeLinecap="round">
        <circle cx={gx} cy={GROUND - gh + 52} r={50} />
        <path d={`M ${gx - 60} ${GROUND - gh + 120} L ${gx + 60} ${GROUND - gh + 120} L ${gx + 50} ${GROUND - gh * 0.48} L ${gx - 50} ${GROUND - gh * 0.48} Z`} />
        <line x1={gx - 25} y1={GROUND - gh * 0.48} x2={gx - 30} y2={GROUND} />
        <line x1={gx + 25} y1={GROUND - gh * 0.48} x2={gx + 30} y2={GROUND} />
        <line x1={gx - 62} y1={GROUND - gh + 130} x2={gx - 80} y2={GROUND - gh * 0.45} />
        <line x1={gx + 62} y1={GROUND - gh + 130} x2={gx + 80} y2={GROUND - gh * 0.45} />
      </g>
      {/* leg braces */}
      <g opacity={ip(t, [0.6 * d, 0.68 * d], [0, 1])}>
        {[-1, 1].map((sg) => (
          <g key={sg}>
            <rect x={gx + sg * 28 - 12} y={GROUND - 170} width={24} height={150} fill="none" stroke={RED} strokeWidth={4} />
            <line x1={gx + sg * 28 - 12} y1={GROUND - 120} x2={gx + sg * 28 + 12} y2={GROUND - 120} stroke={RED} strokeWidth={3} />
            <line x1={gx + sg * 28 - 12} y1={GROUND - 70} x2={gx + sg * 28 + 12} y2={GROUND - 70} stroke={RED} strokeWidth={3} />
          </g>
        ))}
      </g>
      <Label x={gx} y={GROUND + 70} text="Robert Wadlow, 1918–1940" size={44} opacity={ghost} />
    </Svg>
  );
};

const S09: React.FC<SP> = ({ t, d, abs }) => {
  const h = 107;
  const s = sIn(h);
  const stand = ip(t, [0.02 * d, 0.1 * d], [0, 1], ease);
  const tilt = ip(t, [0.08 * d, 0.15 * d, 0.4 * d, 0.48 * d], [0, 1, 1, 0]) * Math.sin(t * 0.12) * 5;
  const x = 900;
  const diag = ip(t, [0.45 * d, 0.52 * d], [0, 1]);
  const heart: Pt = [x + 10 * s, GROUND - 130 * s];
  const brain: Pt = [x + 10 * s, GROUND - 230 * s];
  const beat = 1 + Math.max(0, Math.sin(t * 0.35)) * 0.25;
  return (
    <PushIn k={1} ox={960} oy={540} rot={tilt}>
      <Svg t={t}>
        <RoomShell t={t} />
        <WobblyRect x={700} y={GROUND - 260} w={200} h={30} t={t} seed={71} fill="url(#hatch)" />
        <line x1={720} y1={GROUND - 230} x2={720} y2={GROUND} stroke={INK} strokeWidth={8} />
        <line x1={880} y1={GROUND - 230} x2={880} y2={GROUND} stroke={INK} strokeWidth={8} />
        {stand < 1 ? (
          <Hero t={t} abs={abs} h={h} x={800} y={lerp(sitY(GROUND - 260, s), GROUND, stand)} pose={stand < 0.5 ? "sit" : "idle"} feet={stand < 0.5 ? [[900, GROUND], [920, GROUND]] : undefined} brow={0.2} />
        ) : (
          <Hero t={t} abs={abs} h={h} x={x} brow={diag > 0 ? 0.6 : 1} mouth={-0.3} eyesClosed={t < 0.3 * d && t > 0.15 * d && Math.floor(t / 8) % 2 === 0} hands={diag < 1 ? [null, [1180, 420]] : undefined} rot={diag < 1 ? 4 : 0} />
        )}
        <WobblyRect x={1200} y={BAR} w={40} h={GROUND - BAR} t={t} seed={72} fill="url(#hatchLight)" />
        {diag > 0 ? (
          <g opacity={diag}>
            <line x1={heart[0]} y1={heart[1]} x2={brain[0]} y2={brain[1]} stroke={RED} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" strokeDashoffset={-t * 0.6} />
            <path d={`M ${heart[0]} ${heart[1] + 14} c -40 -30 -40 -60 -12 -60 c 8 0 12 8 12 12 c 0 -4 4 -12 12 -12 c 28 0 28 30 -12 60 Z`} fill={RED} stroke={INK} strokeWidth={3} transform={`translate(${heart[0]} ${heart[1]}) scale(${beat}) translate(${-heart[0]} ${-heart[1]})`} />
            <Label x={brain[0] + 120} y={(heart[1] + brain[1]) / 2} text="uphill!" fill={RED} anchor="start" size={52} />
          </g>
        ) : null}
      </Svg>
    </PushIn>
  );
};

// cubes: double the height
const Cubes: React.FC<{ k: number; bars: number }> = ({ k, bars }) => {
  const cube = (cx: number, cy: number, sz: number) => {
    const o = sz * 0.35;
    return (
      <g>
        <rect x={cx} y={cy - sz} width={sz} height={sz} fill="#F4B26A" stroke={INK} strokeWidth={5} />
        <path d={`M ${cx} ${cy - sz} l ${o} ${-o} l ${sz} 0 l ${-o} ${o} Z`} fill="#F8CC93" stroke={INK} strokeWidth={5} />
        <path d={`M ${cx + sz} ${cy} l ${o} ${-o} l 0 ${-sz} l ${-o} ${o} Z`} fill="#D99550" stroke={INK} strokeWidth={5} />
      </g>
    );
  };
  const rows: [string, string, number][] = [
    ["HEIGHT", "x2", 2],
    ["STRENGTH", "x4", 4],
    ["WEIGHT", "x8", 8],
  ];
  return (
    <g>
      {cube(200, 760, 150)}
      {cube(500, 760, lerp(150, 300, k))}
      {rows.map(([name, mult, v], i) => {
        const show = ip(bars, [i, i + 1], [0, 1]);
        return (
          <g key={name} opacity={show}>
            <Label x={1000} y={360 + i * 140} text={name} anchor="start" size={52} />
            <rect x={1240} y={325 + i * 140} width={lerp(60, 60 * v, show)} height={44} fill={i === 2 ? RED : "#F2C14E"} stroke={INK} strokeWidth={4} />
            <Label x={1260 + lerp(60, 60 * v, show)} y={362 + i * 140} text={mult} anchor="start" size={52} />
          </g>
        );
      })}
    </g>
  );
};
const S10: React.FC<SP> = ({ t, d, abs }) => {
  const tinyOut = ip(t, [0.2 * d, 0.26 * d], [1, 0]);
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      {tinyOut > 0 ? (
        <g opacity={tinyOut}>
          <Hero t={t} abs={0} h={4} scale={0.35} x={960} brow={-0.2} mouth={0.8} />
          <Label x={960} y={700} text="last time..." size={52} />
        </g>
      ) : null}
      <g opacity={ip(t, [0.25 * d, 0.3 * d], [0, 1])}>
        <Cubes k={ip(t, [0.3 * d, 0.45 * d], [0, 1], ease)} bars={ip(t, [0.48 * d, 0.8 * d], [0, 3])} />
      </g>
      <rect x={0} y={0} width={1} height={1} opacity={abs * 0} />
    </Svg>
  );
};

// ============ DAY 90 ============
const S11: React.FC<SP> = ({ t, d, abs }) => {
  const h = 159;
  const s = sIn(h);
  const x = lerp(520, 1350, ip(t, [0, d], [0, 1]));
  const ph = (t / d) * Math.PI * 12;
  const stepFoot = x + Math.sin(ph) * 26 * s;
  const dip = Math.max(0, -Math.cos(ph)) * 18;
  const steps = [0.08, 0.25, 0.42, 0.59, 0.76, 0.93];
  return (
    <Svg t={t}>
      <LivingRoom t={t} />
      <rect x={0} y={GROUND - 4} width={W} height={10} fill={PAPER} />
      <path d={`M 0 ${GROUND} L ${stepFoot - 200} ${GROUND} Q ${stepFoot} ${GROUND + dip * 2} ${stepFoot + 200} ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={4} fill="none" />
      <Hero t={t} abs={abs} h={h} x={x} y={GROUND + dip * 0.6} pose="walk" walkPhase={ph} brow={0.8} mouth={-0.4} />
      {steps.map((f) => (
        <Sequence key={f} from={Math.round(f * d) + 4} durationInFrames={18} layout="none">
          <RepCounter text="creak!" x={Math.min(1700, lerp(520, 1350, f) + 130)} y={GROUND - 170 * s} />
        </Sequence>
      ))}
    </Svg>
  );
};

const Elephant: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const flap = Math.sin(t * 0.3) * 18;
  return (
    <g>
      <circle cx={x} cy={y} r={150} fill={PAPER} stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${flap} ${x - 20} ${y - 30})`}>
        <ellipse cx={x - 60} cy={y} rx={60} ry={80} fill="url(#hatchLight)" stroke={INK} strokeWidth={4} />
      </g>
      <circle cx={x + 10} cy={y - 20} r={50} fill="#DADDE2" stroke={INK} strokeWidth={4} />
      <path d={`M ${x + 50} ${y - 5} Q ${x + 80} ${y + 60} ${x + 60} ${y + 100}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={`M ${x + 50} ${y - 5} Q ${x + 80} ${y + 60} ${x + 60} ${y + 100}`} stroke="#DADDE2" strokeWidth={15} fill="none" strokeLinecap="round" />
      <circle cx={x + 28} cy={y - 32} r={5} fill={INK} />
    </g>
  );
};
const S12: React.FC<SP> = ({ t, d, abs }) => {
  const h = 159;
  const s = sIn(h);
  const x = 700;
  const fan = Math.sin(t * 0.5);
  return (
    <Svg t={t}>
      <LivingRoom t={t} />
      <Hero t={t} abs={abs} h={h} x={x} y={sitY(GROUND, s)} pose="sit" feet={[[x + 260, GROUND], [x + 290, GROUND]]} brow={0.7} mouth={-0.3} mouthOpen={0.2} hands={[[x + 160, 380 + fan * 40], null]} />
      <path d={`M ${x + 160} ${380 + fan * 40} l 100 ${-30 + fan * 30} l 10 120 l -100 20 Z`} fill="#F7F3EA" stroke={INK} strokeWidth={3} />
      <Sweat x={x + 40} y={GROUND - 250 * s + 70} t={t} amount={1} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${x - 60 + i * 60} ${GROUND - 300 * s - 10 - ((t * 2 + i * 30) % 80)} q 15 -20 0 -40 q -15 -20 0 -40`} stroke={INK} strokeWidth={3} fill="none" opacity={0.5} />
      ))}
      {t > 0.25 * d && t < 0.7 * d ? (
        <g opacity={ip(t, [0.25 * d, 0.3 * d, 0.65 * d, 0.7 * d], [0, 1, 1, 0])}>
          <Elephant x={1450} y={360} t={t} />
        </g>
      ) : null}
    </Svg>
  );
};

// ============ DAY 120–147: outdoors ============
const Dog: React.FC<{ x: number; floor: number; t: number; run: number }> = ({ x, floor, t, run }) => {
  const leg = Math.sin(t * 1.2) * 10 * run;
  return (
    <g stroke={INK} strokeWidth={3} strokeLinecap="round">
      <ellipse cx={x} cy={floor - 30} rx={34} ry={16} fill="#ECE5D6" />
      <circle cx={x + 34} cy={floor - 46} r={14} fill="#ECE5D6" />
      <path d={`M ${x + 30} ${floor - 58} l -6 -12 l 12 6`} fill="#ECE5D6" />
      <line x1={x - 20} y1={floor - 18} x2={x - 20 + leg} y2={floor} />
      <line x1={x + 20} y1={floor - 18} x2={x + 20 - leg} y2={floor} />
      <path d={`M ${x - 34} ${floor - 34} q -16 -14 -10 -24`} fill="none" />
    </g>
  );
};
const S13: React.FC<SP> = ({ t, d, abs }) => {
  const h = 189;
  const s = sOut(h);
  const talk = ip(t, [0.17 * d, 0.2 * d, 0.32 * d, 0.36 * d], [0, 1, 1, 0]);
  const shake = ip(t, [0.2 * d, 0.24 * d, 0.5 * d, 0.6 * d], [0, 1, 1, 0]);
  const dogRun = ip(t, [0.5 * d, 0.75 * d], [0, 1], Easing.in(Easing.quad));
  const mouth: Pt = [430 + 34 * s, GROUND - 190 * s];
  return (
    <Svg t={t}>
      <Outdoors t={t} />
      <HouseFront t={t} x={980} floor={GROUND} s={OUT} seed={2} shake={shake} />
      <line x1={760} y1={GROUND - 90} x2={960} y2={GROUND - 90} stroke={INK} strokeWidth={3} />
      {[780, 820, 860, 900, 940].map((fx) => (
        <line key={fx} x1={fx} y1={GROUND - 100} x2={fx} y2={GROUND} stroke={INK} strokeWidth={4} />
      ))}
      <Hero t={t} abs={abs} h={h} x={430} scale={s} brow={-0.1} mouth={0.5} mouthOpen={talk > 0.2 ? 0.6 : 0} />
      {[0, 1, 2].map((i) => {
        const r = ((t * 6 + i * 50) % 150) + 30;
        return <path key={i} d={`M ${mouth[0] + r} ${mouth[1] - r * 0.6} Q ${mouth[0] + r * 1.25} ${mouth[1]} ${mouth[0] + r} ${mouth[1] + r * 0.6}`} stroke={INK} strokeWidth={5} fill="none" opacity={talk * (1 - r / 180)} />;
      })}
      <Dog x={lerp(1700, 2200, dogRun)} floor={GROUND} t={t} run={dogRun > 0 ? 1 : 0} />
    </Svg>
  );
};

const S14: React.FC<SP> = ({ t, d, abs }) => {
  const h = 216;
  const s = sOut(h);
  const night = t >= 0.52 * d;
  const bend = ip(t, [0.15 * d, 0.3 * d, 0.4 * d, 0.48 * d], [0, 1, 1, 0], ease);
  const fadeIn = ip(t, [0.52 * d, 0.58 * d], [0, 1]);
  const lx = 900;
  return (
    <Svg t={t}>
      <Outdoors t={t} night={night ? 1 : 0} />
      {night ? <Moon x={1600} y={200} /> : null}
      <HouseFront t={t} x={night ? 1150 : 700} floor={GROUND} s={OUT} seed={3} lit={night ? 1 : 0} doorOpen={night ? 0 : bend} />
      {!night ? (
        <Hero t={t} abs={abs} h={h} scale={s} x={600} pose={bend > 0 ? "squat" : "idle"} squat={bend * 0.8} rot={-bend * 30} hands={bend > 0.3 ? [[860, GROUND - 120], [870, GROUND - 100]] : undefined} brow={bend > 0.5 ? 1 : 0.5} mouth={-0.4} />
      ) : (
        <g opacity={fadeIn}>
          <Hero t={t} abs={abs} h={h} scale={s} x={lx} y={lieY(GROUND, s)} pose="lie" rot={-90} eyesClosed={t > 0.7 * d} brow={0.5} mouth={-0.1} />
          <path d={`M ${lx - 90} ${GROUND - 70} Q ${lx} ${GROUND - 110} ${lx + 90 * s + 40} ${GROUND - 70} L ${lx + 100 * s + 60} ${GROUND} L ${lx - 120} ${GROUND} Z`} fill="#8FA3B8" stroke={INK} strokeWidth={3} opacity={0.95} />
          {t > 0.7 * d ? <Zzz x={lx - 200} y={GROUND - 200} t={t} /> : null}
        </g>
      )}
      {!night ? <Stars2 x={830} y={GROUND - 200} k={ip(t, [0.32 * d, 0.45 * d], [0, 1])} /> : null}
    </Svg>
  );
};

const S15: React.FC<SP> = ({ t, d, abs }) => {
  const h = 216;
  const s = sOut(h);
  const lx = 900;
  const sIn2 = ip(t, [0.03 * d, 0.15 * d], [0, 1]);
  return (
    <>
      <PushIn k={ip(t, [0, d], [1.3, 1.45])} ox={800} oy={GROUND - 40}>
        <Svg t={t}>
          <Outdoors t={t} night={1} />
          <HouseFront t={t} x={1150} floor={GROUND} s={OUT} seed={3} lit={1} />
          <Character shadow x={lx - 330} y={GROUND} t={t} scale={0.85} facing={1} opacity={sIn2} />
          <Hero t={t} abs={abs} h={h} scale={s} x={lx} y={lieY(GROUND, s)} pose="lie" rot={-90} brow={0.9} mouth={-0.3} />
          <path d={`M ${lx - 90} ${GROUND - 70} Q ${lx} ${GROUND - 110} ${lx + 90 * s + 40} ${GROUND - 70} L ${lx + 100 * s + 60} ${GROUND} L ${lx - 120} ${GROUND} Z`} fill="#8FA3B8" stroke={INK} strokeWidth={3} opacity={0.95} />
        </Svg>
      </PushIn>
      <SText text="You don't fit anywhere." from={Math.round(0.12 * d)} dur={Math.round(0.85 * d)} x={700} y={300} color={VIOLET} />
    </>
  );
};

// ============ DAY 250 ============
const TownRow: React.FC<{ t: number; scroll: number; s: number; kids?: boolean }> = ({ t, scroll, s, kids = false }) => {
  const span = 3280;
  const items = [0, 1, 2, 3];
  return (
    <g>
      {items.map((i) => {
        const x = ((i * 820 - scroll) % span + span) % span - 500;
        return (
          <g key={i}>
            <HouseFront t={t} x={x} floor={GROUND} s={s} seed={i + 4} />
            <SmallCar t={t} x={x + 760} floor={GROUND + 30} s={s} facing={i % 2 ? 1 : -1} seed={i} />
            <PowerPole t={t} x={x + 770} floor={GROUND} s={s} gap={820} height={260} />
            {kids && i === 1 ? (
              <g>
                <TinyPerson x={x + 440} floor={GROUND + 30} s={s} t={t} wave />
                <TinyPerson x={x + 400} floor={GROUND + 30} s={s * 1.2} t={t} />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};
const Street2: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={W} height={H} fill={PAPER} />
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D9D3C6" />
    <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={4} />
    <line x1={0} y1={GROUND + 30} x2={W} y2={GROUND + 30} stroke={INK} strokeWidth={2} opacity={0.5} />
    <rect x={0} y={0} width={1} height={1} opacity={t * 0} />
  </g>
);
const S16: React.FC<SP> = ({ t, d, abs }) => {
  const h = 319;
  const s = sOut(h);
  return (
    <Svg t={t}>
      <Street2 t={t} />
      <TownRow t={t} scroll={t * 3.2} s={OUT} kids />
      <Hero t={t} abs={abs} h={h} scale={s} x={760} y={GROUND + 30} pose="walk" walkPhase={(t / d) * Math.PI * 12} brow={0.5} mouth={0} headRot={8} />
    </Svg>
  );
};

const S17: React.FC<SP> = ({ t, d, abs }) => {
  const h = 319;
  const s = sOut(h);
  const x = 620;
  const bites = [0.15, 0.22, 0.29, 0.36].filter((f) => t >= f * d).length;
  const eatK = (t % (0.07 * d)) / (0.07 * d);
  const soup = t >= 0.55 * d;
  const handApple: Pt = soup ? [x + 230, GROUND - 230] : t > 0.12 * d && t < 0.42 * d ? [x + 120 - eatK * 40, GROUND - 330 - eatK * 120] : [x + 260, GROUND - 120];
  return (
    <>
      <Svg t={t}>
        <Outdoors t={t} />
        <HouseFront t={t} x={1250} floor={GROUND} s={OUT} seed={5} />
        <Hero t={t} abs={abs} h={h} scale={s} x={x} y={sitY(GROUND, s)} pose="sit" feet={[[x + 230, GROUND], [x + 260, GROUND]]} brow={soup ? -0.3 : 0.1} mouth={0.6} mouthOpen={!soup && t > 0.12 * d && t < 0.42 * d && eatK > 0.6 ? 0.5 : 0} hands={[soup ? [x + 330, GROUND - 230] : null, handApple]} />
        {/* apple crate */}
        <g opacity={soup ? 0 : 1}>
          <WobblyRect x={x + 330} y={GROUND - 90} w={180} h={90} t={t} seed={81} fill="url(#hatchLight)" />
          {Array.from({ length: Math.max(0, 10 - bites * 2) }, (_, i) => (
            <circle key={i} cx={x + 350 + (i % 5) * 34} cy={GROUND - 96 - Math.floor(i / 5) * 24} r={15} fill={RED} stroke={INK} strokeWidth={2} />
          ))}
        </g>
        {!soup && t > 0.12 * d && t < 0.42 * d ? <circle cx={handApple[0]} cy={handApple[1] - 10} r={14} fill={RED} stroke={INK} strokeWidth={2} /> : null}
        {soup ? (
          <g>
            <path d={`M ${x + 200} ${GROUND - 280} L ${x + 380} ${GROUND - 280} Q ${x + 380} ${GROUND - 200} ${x + 290} ${GROUND - 200} Q ${x + 200} ${GROUND - 200} ${x + 200} ${GROUND - 280} Z`} fill="#F7F3EA" stroke={INK} strokeWidth={3} />
            <ellipse cx={x + 290} cy={GROUND - 280} rx={90} ry={10} fill="#E6A75C" stroke={INK} strokeWidth={2} />
            <Label x={x + 290} y={GROUND - 160} text="(a bathtub)" size={36} />
          </g>
        ) : null}
      </Svg>
      {[0.15, 0.22, 0.29, 0.36].map((f, i) => (
        <Sequence key={f} from={Math.round(f * d)} durationInFrames={14} layout="none">
          <RepCounter text={`x${(i + 1) * 10}`} x={x + 420} y={GROUND - 240} />
        </Sequence>
      ))}
    </>
  );
};

const S18: React.FC<SP> = ({ t, d, abs }) => {
  const h = 319;
  const s = sOut(h);
  const walk = ip(t, [0, 0.2 * d], [0, 1]);
  const fall = ip(t, [0.22 * d, 0.58 * d], [0, 1], Easing.in(Easing.cubic));
  const landed = t >= 0.58 * d;
  const x = lerp(400, 620, walk) + fall * 80;
  const crack = ip(t, [0.58 * d, 0.7 * d], [0, 1]);
  const bounce = landed ? Math.max(0, Math.sin((t - 0.58 * d) * 0.6)) * 20 * Math.exp(-(t - 0.58 * d) * 0.08) : 0;
  return (
    <>
      <Svg t={t}>
        <Street2 t={t} />
        <rect x={780} y={GROUND + 10} width={300} height={20} fill="#ECE5D6" stroke={INK} strokeWidth={3} />
        <SmallCar t={t} x={1700} floor={GROUND + 30 - bounce} s={OUT} facing={-1} />
        <Hero t={t} abs={abs} h={h} scale={s} x={x} y={lerp(GROUND + 30, GROUND + 30 + 44 * s, fall)} pose={walk < 1 ? "walk" : "idle"} walkPhase={walk * Math.PI * 4} rot={fall * 84} brow={fall > 0 ? 1 : 0.2} mouth={fall > 0 ? -0.5 : 0} mouthOpen={fall > 0 && !landed ? 0.6 : 0} eyesClosed={landed} hands={fall > 0.3 ? [[x + 300, GROUND], [x + 340, GROUND]] : undefined} />
        {crack > 0 ? (
          <g stroke={INK} strokeWidth={4} fill="none" opacity={crack}>
            <path d={`M ${x + 250} ${GROUND + 30} l -60 ${40 * crack} l -40 ${30 * crack}`} />
            <path d={`M ${x + 300} ${GROUND + 30} l 70 ${50 * crack} l 50 ${20 * crack}`} />
            <path d={`M ${x + 200} ${GROUND + 30} l -100 ${20 * crack}`} />
          </g>
        ) : null}
      </Svg>
      <Hit at={Math.round(0.58 * d)} cx={x + 250} cy={GROUND} />
    </>
  );
};

const S19: React.FC<SP> = ({ t, d }) => {
  const cracks = ip(t, [0.12 * d, 0.4 * d], [0, 3]);
  const elephant = ip(t, [0.5 * d, 0.58 * d], [0, 1]);
  const legBone = (x: number, w: number, label: string) => (
    <g>
      <rect x={x - w / 2} y={260} width={w} height={520} rx={w / 2} fill="#E8EEF2" stroke="#E8EEF2" strokeWidth={2} opacity={0.9} />
      <Label x={x} y={860} text={label} size={60} fill={PAPER} outline="#1F2422" />
    </g>
  );
  return (
    <Svg t={t}>
      <rect width={W} height={H} fill="#1F2422" />
      <rect x={260} y={180} width={1400} height={720} rx={20} fill="#27302E" stroke={INK} strokeWidth={8} />
      {legBone(650, 60, "YOU")}
      <g filter="url(#glowRed)">
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${620} ${360 + i * 150} l 24 14 l -10 12 l 30 16`} stroke="#FF5A5A" strokeWidth={6} fill="none" opacity={ip(cracks, [i, i + 1], [0, 1])} />
        ))}
      </g>
      <g opacity={elephant}>{legBone(1250, 200, "ELEPHANT")}</g>
    </Svg>
  );
};

// ============ DAY 365 ============
const S20: React.FC<SP> = ({ t, d, abs }) => {
  const s = 1.7;
  const x = 760;
  const hillY = 760;
  const sh = ip(t, [0.45 * d, 0.9 * d], [1.2, 2.3], ease);
  return (
    <>
      <PushIn k={ip(t, [0, d], [1, 1.08])} ox={760} oy={600}>
        <Svg t={t}>
          <rect width={W} height={H} fill="#1B1726" />
          <Stars t={t} />
          <Moon x={1650} y={190} />
          {/* town lights far below */}
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={1150 + i * 52} y={900 + (i % 3) * 14} width={14} height={10} fill="#F2C14E" opacity={0.5 + 0.4 * Math.sin(t * 0.05 + i)} />
          ))}
          <path d={`M -20 ${hillY} Q 500 ${hillY - 60} 1000 ${hillY + 40} Q 1300 ${hillY + 120} 1300 ${H} L -20 ${H} Z`} fill="#2E2A38" stroke={INK} strokeWidth={4} />
          <Character shadow x={x - 260} y={hillY - 20} t={t} scale={sh} facing={1} opacity={ip(t, [0.45 * d, 0.55 * d], [0, 1])} />
          <Hero t={t} abs={abs} h={434} scale={s} x={x} y={sitY(hillY - 20, s)} pose="sit" feet={[[x + 230, hillY + 20], [x + 260, hillY + 24]]} brow={0.9} mouth={-0.4} headRot={10} hands={[[x + 160, hillY - 60], [x + 180, hillY - 50]]} />
        </Svg>
      </PushIn>
      <SText text="Nowhere is big enough." from={Math.round(0.55 * d)} dur={Math.round(0.42 * d)} x={1000} y={300} color={VIOLET} />
    </>
  );
};

const S21: React.FC<SP> = ({ t, d, abs }) => {
  const walk = ip(t, [0, d], [0, 1]);
  return (
    <Svg t={t}>
      <rect width={W} height={H} fill="#FFF1D8" />
      <Glow id="dawn" cx={1450} cy={560} r={900} color="#F2C14E" intensity={ip(t, [0, d], [0.4, 1])} />
      <circle cx={1450} cy={590} r={110} fill="#F2C14E" opacity={0.85} />
      <rect x={0} y={580} width={W} height={300} fill={WATER} opacity={0.85} />
      <Waves t={t} y={590} />
      <path d={`M 0 ${GROUND} L 900 ${GROUND} Q 1100 760 1300 740 L 1920 700 L 1920 ${H} L 0 ${H} Z`} fill="#EBDDBE" stroke={INK} strokeWidth={4} />
      <Gull x={1200} y={300} t={t} s={1.4} />
      <Gull x={1340} y={260} t={t + 9} s={1.1} />
      <Hero t={t} abs={abs} h={434} scale={1.5} x={lerp(300, 820, walk)} pose="walk" walkPhase={walk * Math.PI * 6} brow={-0.1} mouth={0.3} headRot={-6} />
    </Svg>
  );
};

const Sea: React.FC<{ t: number; surf: number }> = ({ t, surf }) => (
  <g>
    <rect width={W} height={H} fill="#FFF4DE" />
    <Glow id="sea-sun2" cx={1500} cy={200} r={900} color="#F2C14E" intensity={0.8} />
    <circle cx={1500} cy={200} r={90} fill="#F2C14E" opacity={0.8} />
    <rect x={0} y={surf} width={W} height={H - surf} fill={WATER} />
    <rect x={0} y={surf} width={W} height={H - surf} fill="url(#hatchLight)" opacity={0.35} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M ${200 + i * 420} ${surf} L ${120 + i * 420 + Math.sin(t * 0.02 + i) * 30} ${H}`} stroke="#FFFFFF" strokeWidth={40} opacity={0.18} />
    ))}
  </g>
);
const SURF = 520;
const Floater: React.FC<{ t: number; abs: number; x: number; relax: number; look?: number; heal: number }> = ({ t, abs, x, relax, look = 0, heal }) => {
  const s = 1.4;
  const bob = Math.sin(t * 0.06) * 6;
  return (
    <g>
      <Hero t={t} abs={abs} h={434} scale={s} x={x} y={lieY(SURF + 20 + bob, s)} pose="lie" rot={-90} eyesClosed={relax > 0.5 && look < 0.5} brow={lerp(0.6, -0.3, relax)} mouth={lerp(0, 0.8, relax)} headRot={look * -25} />
      <g filter="url(#glowRed)" opacity={1 - heal}>
        {[0, 1].map((i) => (
          <path key={i} d={`M ${x + 30 + i * 50} ${SURF - 20 + bob} l 12 10 l -8 8 l 14 10`} stroke="#FF5A5A" strokeWidth={5} fill="none" />
        ))}
      </g>
    </g>
  );
};
const S22: React.FC<SP> = ({ t, d, abs }) => {
  const x = 960;
  return (
    <Svg t={t}>
      <Sea t={t} surf={SURF} />
      <Floater t={t} abs={abs} x={x} relax={ip(t, [0.1 * d, 0.5 * d], [0, 1])} heal={ip(t, [0.2 * d, 0.6 * d], [0, 1])} />
      <rect x={0} y={SURF + 10} width={W} height={60} fill={WATER} opacity={0.55} />
      <Waves t={t} y={SURF} />
    </Svg>
  );
};

const S23: React.FC<SP> = ({ t, d, abs }) => {
  const wx = ip(t, [0, 0.55 * d], [2600, 1000], Easing.out(Easing.quad));
  const look = ip(t, [0.25 * d, 0.4 * d], [0, 1]);
  return (
    <Svg t={t}>
      <Sea t={t} surf={SURF} />
      <BlueWhale t={t} x={wx} y={820} s={1.05} facing={-1} />
      <Character shadow x={1550} y={SURF + 30 + ip(t, [0.5 * d, 0.95 * d], [0, 260])} t={t} scale={1.6} facing={-1} opacity={ip(t, [0.45 * d, 0.95 * d], [0.9, 0])} />
      <Floater t={t} abs={abs} x={800} relax={1} look={look} heal={1} />
      <rect x={0} y={SURF + 10} width={W} height={60} fill={WATER} opacity={0.55} />
      <Waves t={t} y={SURF} />
    </Svg>
  );
};

// ---------------- counters ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-door", S01],
  ["s02-countdown", S02],
  ["s03-science", S03],
  ["s04-clothes", S04],
  ["s05-bed", S05],
  ["s06-car", S06],
  ["s07-kitchen", S07],
  ["s08-record", S08],
  ["s09-dizzy", S09],
  ["s10-squarecube", S10],
  ["s11-knees", S11],
  ["s12-hot", S12],
  ["s13-voice", S13],
  ["s14-outside", S14],
  ["s15-shadow", S15],
  ["s16-town", S16],
  ["s17-food", S17],
  ["s18-trip", S18],
  ["s19-bones", S19],
  ["s20-low", S20],
  ["s21-ocean", S21],
  ["s22-float", S22],
  ["s23-whale", S23],
];
const stateAt = (f: number) => {
  let day = 0;
  let dayFrom = 0;
  let comp = "";
  let compFrom = -1000;
  for (const [id] of ORDER) {
    if (f >= SC[id].from) {
      if (META[id].day !== day) {
        day = META[id].day;
        dayFrom = SC[id].from;
        comp = "";
      }
      if (META[id].compare) {
        comp = META[id].compare ?? "";
        compFrom = SC[id].from;
      }
    }
  }
  return { day, dayFrom, comp, compFrom };
};
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f >= TITLE.from) return null;
  const { day, dayFrom, comp, compFrom } = stateAt(f);
  if (day <= 0) return null;
  const k = spring({ frame: f - dayFrom, fps, config: { damping: 8, stiffness: 220 } });
  const kc = spring({ frame: f - compFrom, fps, config: { damping: 9, stiffness: 240 } });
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
  return (
    <>
      <div style={{ ...base, top: BAR + 16, fontSize: 64, scale: `${1.5 - 0.5 * k}` }}>DAY {day}</div>
      <div style={{ ...base, top: BAR + 92, fontSize: 48, color: RED, scale: `${1.4 - 0.4 * k}` }}>HEIGHT {fmtH(heightOf(day))}</div>
      {comp ? <div style={{ ...base, top: BAR + 152, fontSize: 40, scale: `${1.4 - 0.4 * kc}` }}>{comp}</div> : null}
    </>
  );
};

// ---------------- sound ----------------
const WORD = "ROOM";
const droneVolume = (abs: number) =>
  interpolate(abs, [0, SC["s11-knees"].from, SC["s15-shadow"].from, SC["s20-low"].from, SC["s20-low"].from + 400, SC["s21-ocean"].from + 60], [0.03, 0.06, 0.12, 0.2, 0.2, 0], clamp);
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) => (META[id].sfx ?? []).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={at(id, x)} src={sfx(name)} volume={vol} />));
  const drones = Array.from({ length: Math.ceil(SC["s21-ocean"].from / 300) + 1 }, (_, i) => i * 300);
  const warm = [SC["s21-ocean"].from, SC["s22-float"].from + 60, SC["s22-float"].from + 260, SC["s23-whale"].from + 100, TITLE.from + 120];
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
        <TitleCard word={WORD} line1="The world didn't get smaller. You just needed more room." line2="...still trying to fit in?" />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const Growing: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
