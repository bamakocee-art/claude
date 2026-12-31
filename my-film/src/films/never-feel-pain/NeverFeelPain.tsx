// "What If You Could Never Feel Pain?"  —  word: ALARM
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Injury, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, RepCounter, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import {
  Barbell,
  Bathroom,
  BellyCutaway,
  Defs,
  EyeCloseUp,
  Fence,
  Garage,
  Glow,
  Gym,
  Hospital,
  Kitchen,
  KITCHEN,
  LivingRoom,
  LowWall,
  NerveDiagram,
  RoomShell,
  Stairs,
  stairY,
  STAIRS,
  Street,
  TrashCan,
  WarnSign,
} from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const PAIN_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";

// ---------------- per-scene data: time label, injury pops, sound cues ----------------
// Cue frames < 1 are fractions of the scene's length; >= 1 are frames.
type Cue = [number, string, number];
type Meta = { label: string; injuries?: [number, number][]; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-stove": { label: "", injuries: [[6, 1]], sfx: [[0, "whoosh", 0.25], [3, "sizzle", 0.42], [6, "hit", 0.22]] },
  "s02-noouch": { label: "", injuries: [[0.2, 2], [0.55, 3], [0.88, 4]], sfx: [[0.2, "boing", 0.45], [0.2, "step", 0.4], [0.4, "drill", 0.3], [0.88, "hit", 0.3], [0.88, "boing", 0.35]] },
  "s03-real": { label: "", sfx: [[0.15, "whoosh", 0.2], [0.45, "bleep", 0.4]] },
  "s04-stunts": { label: "HOUR 1", injuries: [[0.3, 5], [0.56, 6], [0.82, 7]], sfx: [[0, "pop", 0.4], [0.22, "whoosh", 0.35], [0.3, "hit", 0.35], [0.56, "hit", 0.35], [0.56, "clunk", 0.3], [0.8, "whoosh", 0.3], [0.82, "clunk", 0.35]] },
  "s05-stairs": { label: "HOUR 1", injuries: [[0.42, 8]], sfx: [[0.25, "whoosh", 0.4], [0.42, "hit", 0.4], [0.42, "thud", 0.3], [0.55, "step", 0.3], [0.6, "step", 0.3]] },
  "s06-soup": { label: "HOUR 1", injuries: [[0.32, 9]], sfx: [[0, "boil", 0.3], [60, "boil", 0.3], [120, "boil", 0.3], [180, "boil", 0.3], [240, "boil", 0.3], [0.25, "slurp", 0.45], [0.32, "sizzle", 0.2], [0.55, "slurp", 0.45]] },
  "s07-gym": { label: "HOUR 1", injuries: [[0.68, 10]], sfx: [[0.12, "clunk", 0.35], [0.24, "clunk", 0.35], [0.36, "clunk", 0.35], [0.55, "whoosh", 0.25], [0.68, "rip", 0.6], [0.68, "bonecrack", 0.2], [0.85, "clunk", 0.4]] },
  "s08-warning": { label: "HOUR 1", injuries: [[0.2, 11], [0.45, 12]], sfx: [[0.45, "pop", 0.5]] },
  "s09-nail": { label: "DAY 3", injuries: [[0.2, 13]], sfx: [[0, "pop", 0.4], [0.2, "click", 0.6], [0.2, "chomp", 0.3]] },
  "s10-tongue": { label: "DAY 3", injuries: [[0.3, 14], [0.45, 15], [0.6, 16]], sfx: [[0.3, "chomp", 0.6], [0.45, "chomp", 0.6], [0.6, "chomp", 0.6]] },
  "s11-toast": { label: "DAY 3", sfx: [[0.62, "smokealarm", 0.4], [0.67, "smokealarm", 0.4], [0.72, "smokealarm", 0.4], [0.65, "whoosh", 0.3], [0.86, "click", 0.4]] },
  "s12-fever": { label: "DAY 3", injuries: [[0.3, 17]], sfx: [[0.1, "heartbeat", 0.5], [0.2, "heartbeat", 0.5], [0.3, "heartbeat", 0.55], [0.38, "heartbeat", 0.55], [0.46, "heartbeat", 0.6], [0.35, "pop", 0.5], [0.6, "bleep", 0.2], [0.8, "bleep", 0.2]] },
  "s13-bracelet": { label: "DAY 3", sfx: [[0.35, "whoosh", 0.3], [0.6, "pop", 0.55], [0.6, "chime", 0.25]] },
  "s14-ankle": { label: "WEEK 2", injuries: [[0.25, 18]], sfx: [[0, "pop", 0.4], [0.15, "whoosh", 0.4], [0.25, "bonecrack", 0.45], [0.25, "hit", 0.16], [0.6, "step", 0.3], [0.7, "step", 0.3], [0.8, "step", 0.3], [0.9, "step", 0.3]] },
  "s15-joints": { label: "WEEK 2", injuries: [[0.12, 19], [0.3, 20], [0.42, 21], [0.55, 22], [0.68, 23], [0.8, 24]], sfx: [[0.12, "bonecrack", 0.35], [0.42, "boing", 0.4], [0.42, "hit", 0.3], [0.68, "thud", 0.35]] },
  "s16-burn": { label: "WEEK 2", injuries: [[0.85, 25]], sfx: [[0.15, "click", 0.35], [0.25, "click", 0.35], [0.35, "click", 0.35], [0.45, "click", 0.35], [0.55, "click", 0.35], [0.65, "click", 0.35], [0.85, "heartbeat", 0.4]] },
  "s17-cuts": { label: "WEEK 2", injuries: [[0.15, 26], [0.3, 27], [0.45, 28], [0.6, 29], [0.75, 30]] },
  "s18-smiling": { label: "WEEK 2", injuries: [[0.5, 31]], sfx: [[0.5, "pop", 0.4]] },
  "s19-appendix": { label: "MONTH 3", injuries: [[0.86, 32]], sfx: [[0, "pop", 0.4], [0.1, "heartbeat", 0.45], [0.25, "heartbeat", 0.5], [0.38, "heartbeat", 0.55], [0.5, "heartbeat", 0.6], [0.6, "heartbeat", 0.6], [0.68, "heartbeat", 0.65], [0.75, "heartbeat", 0.65], [0.81, "heartbeat", 0.7], [0.86, "hit", 0.4], [0.86, "bulbpop", 0.5], [0.88, "beep", 0.5], [0.93, "beep", 0.5]] },
  "s20-inside": { label: "MONTH 3", sfx: [[0.05, "beep", 0.3], [0.25, "beep", 0.3], [0.45, "beep", 0.3], [0.65, "beep", 0.3], [0.85, "beep", 0.3]] },
  "s21-eyes": { label: "MONTH 3", injuries: [[0.45, 33], [0.6, 34], [0.75, 35]], sfx: [[0.05, "whoosh", 0.25], [0.45, "rip", 0.25], [0.6, "rip", 0.25], [0.75, "rip", 0.25]] },
  "s22-sores": { label: "MONTH 3", injuries: [[0.4, 36], [0.6, 37], [0.8, 38]], sfx: [[0, "clocktick", 0.4], [0.1, "clocktick", 0.4], [0.2, "clocktick", 0.4], [0.3, "clocktick", 0.4], [0.4, "clocktick", 0.4], [0.5, "clocktick", 0.4], [0.6, "clocktick", 0.4], [0.7, "clocktick", 0.4], [0.8, "clocktick", 0.4], [0.9, "clocktick", 0.4]] },
  "s23-signs": { label: "MONTH 3", injuries: [[0.55, 40], [0.7, 44], [0.85, 47]], sfx: [[0.1, "pop", 0.4], [0.2, "pop", 0.4], [0.3, "pop", 0.4], [0.4, "pop", 0.4], [0.5, "pop", 0.4], [0.55, "beep", 0.4], [0.62, "beep", 0.4], [0.7, "beep", 0.4], [0.78, "beep", 0.4], [0.85, "beep", 0.45]] },
  "s24-shadow": { label: "YEAR 1", sfx: [[0, "pop", 0.4], [0.05, "powerdown", 0.4], [0.2, "whoosh", 0.7]] },
  "s25-alarm": { label: "YEAR 1", sfx: [[0.08, "sizzle", 0.25], [0.15, "whoosh", 0.2], [0.5, "bleep", 0.5], [0.5, "whoosh", 0.4], [0.75, "chime", 0.25]] },
  "s26-silent": { label: "YEAR 1", sfx: [[0.1, "whoosh", 0.4], [0.3, "heartbeat", 0.4], [0.5, "heartbeat", 0.4], [0.7, "heartbeat", 0.4], [0.9, "heartbeat", 0.4]] },
  "s27-low": { label: "YEAR 1", sfx: [[0.05, "heartbeat", 0.45], [0.3, "heartbeat", 0.4], [0.55, "heartbeat", 0.35], [0.8, "heartbeat", 0.3]] },
  "s28-build": { label: "YEAR 1", sfx: [[0.2, "pop", 0.5], [0.42, "pop", 0.5], [0.64, "pop", 0.5], [0.86, "pop", 0.5], [0.2, "whoosh", 0.2], [0.42, "whoosh", 0.2], [0.64, "whoosh", 0.2], [0.86, "whoosh", 0.2]] },
  "s29-healing": { label: "YEAR 1", sfx: [[0.25, "pop", 0.45], [0.45, "pop", 0.45], [0.65, "pop", 0.45]] },
  "s30-stove": { label: "YEAR 1", sfx: [[0.05, "sizzle", 0.15], [0.5, "whoosh", 0.25]] },
};
const at = (id: string, x: number) => SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x);
const INJURY_EVENTS: [number, number][] = Object.entries(META).flatMap(([id, m]) => (m.injuries ?? []).map(([x, n]) => [at(id, x), n] as [number, number]));
const injuriesAt = (f: number) => {
  let n = 0;
  for (const [fr, c] of INJURY_EVENTS) if (f >= fr) n = c;
  return n;
};
const BRACELET_AT = at("s13-bracelet", 0.6);

// ---------------- the hero ----------------
const S = 1.3;
type HP = {
  t: number;
  abs: number;
  x: number;
  y?: number;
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
  injury?: Injury;
  scale?: number;
};
const Hero: React.FC<HP> = (p) => (
  <Character
    x={p.x}
    y={p.y ?? GROUND}
    t={p.t}
    pose={p.pose ?? "idle"}
    walkPhase={p.walkPhase}
    scale={p.scale ?? S}
    facing={p.facing ?? 1}
    brow={p.brow ?? 0}
    mouth={p.mouth ?? 0.7}
    mouthOpen={p.mouthOpen}
    headRot={p.headRot}
    hands={p.hands}
    feet={p.feet}
    squash={p.squash}
    rot={p.rot}
    eyesClosed={p.eyesClosed}
    injury={p.injury}
    item={p.abs >= BRACELET_AT ? "bracelet" : null}
  />
);
const sitY = (seatTop: number, sc = S) => seatTop - 4 + 78 * sc;
const SHOULDER = (x: number, facing: 1 | -1, sc = S): Pt => [x + facing * 26 * sc, GROUND - 132 * sc];
const MOUTH = (x: number, facing: 1 | -1, y = GROUND, sc = S): Pt => [x + facing * 30 * sc, y - 182 * sc];

// ---------------- frame helpers ----------------
const Svg: React.FC<{ t: number; children: React.ReactNode; dark?: number }> = ({ t, children, dark = 0 }) => {
  const st = useArtStyle();
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        {children}
        {dark > 0 ? <rect width={W} height={H} fill="#151515" opacity={dark} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
const PushIn: React.FC<{ k: number; ox: number; oy: number; children: React.ReactNode }> = ({ k, ox, oy, children }) => (
  <AbsoluteFill style={{ scale: k, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);
const Hit: React.FC<{ at: number; cx: number; cy: number }> = ({ at: a, cx, cy }) => (
  <Sequence from={a} durationInFrames={10} layout="none">
    <SpeedLines cx={cx} cy={cy} />
    <Flash />
  </Sequence>
);
const Stars: React.FC<{ x: number; y: number; t: number; k?: number }> = ({ x, y, t, k = 1 }) => (
  <g opacity={k}>
    {[0, 1, 2].map((i) => {
      const a = t * 0.2 + (i / 3) * Math.PI * 2;
      const sx = x + Math.cos(a) * 80;
      const sy = y + Math.sin(a) * 22;
      return <path key={i} d={`M ${sx} ${sy - 13} L ${sx + 4} ${sy - 3} L ${sx + 14} ${sy} L ${sx + 4} ${sy + 3} L ${sx} ${sy + 13} L ${sx - 4} ${sy + 3} L ${sx - 14} ${sy} L ${sx - 4} ${sy - 3} Z`} fill="#F2C14E" stroke={INK} strokeWidth={2} />;
    })}
  </g>
);
const Caption: React.FC<{ text: string; from: number; dur: number }> = ({ text, from, dur }) => {
  const st = useArtStyle();
  const f = useT();
  return (
    <div
      style={{
        position: "absolute",
        top: H - BAR - 120,
        width: W,
        textAlign: "center",
        fontFamily: st.font,
        fontWeight: 600,
        fontSize: 56,
        color: INK,
        WebkitTextStroke: "9px #F3EEE3",
        paintOrder: "stroke fill",
        opacity: ip(f, [from, from + 12, from + dur - 12, from + dur], [0, 1, 1, 0]),
      }}
    >
      {text}
    </div>
  );
};
const SText: React.FC<{ text: string; from: number; dur: number; x: number; y?: number }> = ({ text, from, dur, x, y = 150 }) => {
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
        color: st.accent,
        WebkitTextStroke: "10px #F3EEE3",
        paintOrder: "stroke fill",
        opacity: ip(f, [from, from + 10, from + dur - 10, from + dur], [0, 1, 1, 0]),
      }}
    >
      {text}
    </div>
  );
};
const Pops: React.FC<{ id: string; x?: number; y?: number }> = ({ id, x = 1320, y = 300 }) => (
  <>
    {(META[id].injuries ?? []).map(([fx, n]) => {
      const a = fx < 1 ? Math.round(fx * SC[id].dur) : fx;
      return (
        <Sequence key={a} from={a} durationInFrames={18} layout="none">
          <RepCounter text={`x${n}`} x={x} y={y} />
        </Sequence>
      );
    })}
  </>
);

type SP = { t: number; d: number; abs: number };

// ============ HOOK ============
const S01: React.FC<SP> = ({ t, abs }) => {
  const slam = ip(t, [0, 6], [0, 1], Easing.in(Easing.quad));
  const hand = lerpPt([900, 460], [KITCHEN.burner[0] + 6, KITCHEN.burner[1] - 4], slam);
  return (
    <>
      <PushIn k={ip(t, [0, 6, 118], [1.25, 1.5, 1.6])} ox={880} oy={600}>
        <Svg t={t}>
          <Kitchen t={t} heat={1} />
          <Hero t={t} abs={abs} x={980} facing={-1} brow={t < 14 ? 0.3 : 0} mouth={t < 14 ? 0 : 0.8} hands={[null, hand]} squash={ip(t, [6, 9, 16], [0.9, 1.04, 1])} />
        </Svg>
      </PushIn>
      <Hit at={6} cx={820} cy={600} />
      <Pops id="s01-stove" />
    </>
  );
};

const S02: React.FC<SP> = ({ t, d, abs }) => {
  const third = d / 3;
  const part = Math.min(2, Math.floor(t / third));
  const lt = t - part * third;
  const k = lt / third;
  let body: React.ReactNode;
  if (part === 0) {
    const walk = ip(k, [0, 0.55], [0, 1]);
    const x = lerp(560, 800, walk);
    const bonked = k >= 0.6;
    body = (
      <Svg t={t}>
        <LivingRoom t={t} />
        <Hero t={t} abs={abs} x={x} pose={walk < 1 ? "walk" : "idle"} walkPhase={walk * Math.PI * 4} brow={bonked ? -0.3 : 0} mouth={bonked ? 1 : 0.5} squash={bonked ? ip(k, [0.6, 0.65, 0.75], [0.9, 1.05, 1]) : 1} />
        {bonked ? <Stars x={x + 40} y={GROUND - 20} t={t} /> : null}
      </Svg>
    );
  } else if (part === 1) {
    const drill = ip(k, [0, 0.4], [0, 1], ease);
    body = (
      <Svg t={t}>
        <RoomShell t={t} wall="#EEF0EA" />
        <path d="M 780 820 L 820 640 L 1180 640 L 1260 520" stroke={INK} strokeWidth={12} fill="none" strokeLinejoin="round" />
        <Hero t={t} abs={abs} x={960} y={sitY(640)} pose="sit" facing={-1} feet={[[860, GROUND], [835, GROUND]]} brow={-0.4} mouth={1} hands={[null, [1060, 520 - Math.abs(Math.sin(t * 0.3)) * 10]]} />
        <g>
          <line x1={200} y1={260} x2={lerp(300, 870, drill)} y2={lerp(300, 600, drill)} stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <line x1={lerp(300, 870, drill)} y1={lerp(300, 600, drill)} x2={lerp(320, 895, drill) + Math.sin(t * 3) * 2} y2={lerp(312, 612, drill)} stroke={INK} strokeWidth={5} />
        </g>
      </Svg>
    );
  } else {
    const walk = ip(k, [0, 0.5], [0, 1]);
    const x = lerp(700, 1060, walk);
    const hit = k >= 0.55;
    body = (
      <Svg t={t}>
        <RoomShell t={t} />
        <g>
          <rect x={1100} y={420} width={30} height={GROUND - 420} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
          <rect x={1330} y={420} width={30} height={GROUND - 420} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
          <rect x={1100} y={400} width={260} height={30} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
        </g>
        <Hero t={t} abs={abs} x={hit ? 1060 - ip(k, [0.55, 0.7], [0, 30]) : x} pose={walk < 1 ? "walk" : "idle"} walkPhase={walk * Math.PI * 4} brow={-0.3} mouth={1} squash={hit ? ip(k, [0.55, 0.6, 0.7], [0.85, 1.05, 1]) : 1} rot={hit ? ip(k, [0.55, 0.7], [-8, 0]) : 0} />
        {hit ? <Stars x={1080} y={420} t={t} /> : null}
      </Svg>
    );
  }
  return (
    <>
      {body}
      <Pops id="s02-noouch" />
    </>
  );
};

const S03: React.FC<SP> = ({ t, d }) => {
  const sig = ip(t, [0.15 * d, 0.5 * d], [0, 1]);
  const stopped = t > 0.45 * d;
  return (
    <>
      <Svg t={t}>
        <NerveDiagram t={t} signal={sig} stopAt={0.45} labels={false} />
        {stopped ? (
          <g transform="translate(1080 600)">
            <path d="M -40 -40 L 40 40 M 40 -40 L -40 40" stroke={RED} strokeWidth={16} strokeLinecap="round" />
          </g>
        ) : null}
      </Svg>
      <Caption text="CONGENITAL INSENSITIVITY TO PAIN" from={Math.round(0.55 * d)} dur={Math.round(0.45 * d)} />
    </>
  );
};

// ============ HOUR 1 ============
const S04: React.FC<SP> = ({ t, d, abs }) => {
  const speed = 12;
  const hx = 700;
  const E = [0.25 * d, 0.56 * d, 0.82 * d];
  const sx = (e: number) => hx + 60 + (e - t) * speed;
  const jump = ip(t, [E[0] - 14, E[0] + 12], [0, 1]);
  const jy = jump > 0 && jump < 1 ? -Math.sin(jump * Math.PI) * 260 : 0;
  const fenceHit = ip(t, [E[1], E[1] + 8, E[1] + 30], [0, 1, 0]);
  const tumble = ip(t, [E[2] - 4, E[2] + 26], [0, 1]);
  return (
    <>
      <Svg t={t}>
        <Street t={t} offset={t * speed} />
        <LowWall x={sx(E[0]) - 80} t={t} />
        <Fence x={sx(E[1]) - 40} t={t} shake={fenceHit} />
        {[0, 1, 2].map((i) => (
          <TrashCan key={i} x={sx(E[2]) + i * 110 + (tumble > 0 ? tumble * (120 + i * 80) : 0)} y={GROUND - (tumble > 0 ? Math.sin(tumble * Math.PI) * (80 + i * 40) : 0)} rot={tumble * (60 + i * 50)} t={t} />
        ))}
        <Hero
          t={t}
          abs={abs}
          x={hx - fenceHit * 60}
          y={GROUND + jy}
          pose={jump > 0 && jump < 1 ? "jump" : "run"}
          brow={-0.4}
          mouth={1}
          mouthOpen={fenceHit > 0.2 || (tumble > 0 && tumble < 1) ? 0.5 : 0}
          rot={tumble > 0 && tumble < 1 ? tumble * 360 : 0}
          squash={fenceHit > 0 ? 1 - fenceHit * 0.2 : 1}
          injury={{ plasters: Math.min(3, injuriesAt(abs) - 4) }}
        />
      </Svg>
      <Hit at={Math.round(E[0] + 12)} cx={hx} cy={700} />
      <Hit at={Math.round(E[1])} cx={hx + 60} cy={650} />
      <Pops id="s04-stunts" />
    </>
  );
};

const S05: React.FC<SP> = ({ t, d, abs }) => {
  const leap = ip(t, [0.25 * d, 0.42 * d], [0, 1]);
  const x = lerp(STAIRS.topX + 120, 1350, leap);
  const y = leap > 0 && leap < 1 ? lerp(STAIRS.topY, GROUND, leap) - Math.sin(leap * Math.PI) * 180 : leap >= 1 ? GROUND : STAIRS.topY;
  const landed = leap >= 1;
  const pat = landed && t < 0.7 * d ? Math.sin(t * 0.6) : 0;
  return (
    <>
      <Svg t={t}>
        <Stairs t={t} />
        <Hero
          t={t}
          abs={abs}
          x={x}
          y={y}
          pose={leap > 0 && leap < 1 ? "jump" : "idle"}
          brow={-0.4}
          mouth={1}
          headRot={t > 0.75 * d ? -25 : 0}
          squash={landed ? ip(t, [0.42 * d, 0.42 * d + 4, 0.42 * d + 14], [0.7, 1.08, 1]) : 1}
          hands={landed && t < 0.7 * d ? [[x - 40, 760 + pat * 10], [x + 40, 760 - pat * 10]] : undefined}
          injury={{ plasters: 3 }}
        />
      </Svg>
      <Hit at={Math.round(0.42 * d)} cx={1350} cy={760} />
      <Pops id="s05-stairs" />
    </>
  );
};

const Ladle: React.FC<{ p: Pt }> = ({ p }) => (
  <g>
    <line x1={p[0]} y1={p[1]} x2={p[0] - 60} y2={p[1] + 40} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d={`M ${p[0] - 80} ${p[1] + 34} q 20 30 40 0 Z`} fill="#ECE5D6" stroke={INK} strokeWidth={3} />
  </g>
);
const S06: React.FC<SP> = ({ t, d, abs }) => {
  const x = 880;
  const sip = Math.max(ip(t, [0.17 * d, 0.25 * d, 0.3 * d, 0.38 * d], [0, 1, 1, 0]), ip(t, [0.47 * d, 0.55 * d, 0.6 * d, 0.68 * d], [0, 1, 1, 0]));
  const hand = lerpPt([760, 600], [MOUTH(x, -1)[0] + 30, MOUTH(x, -1)[1] + 30], sip);
  const tongue = ip(t, [0.32 * d, 0.36 * d, 0.44 * d, 0.48 * d], [0, 1, 1, 0]);
  return (
    <>
      <Svg t={t}>
        <Kitchen t={t} pot boil={1} heat={0.6} />
        <Hero t={t} abs={abs} x={x} facing={-1} brow={-0.2} mouth={0.9} hands={[null, hand]} injury={{ plasters: 3, tongue }} />
        <Ladle p={hand} />
      </Svg>
      <Pops id="s06-soup" />
    </>
  );
};

const S07: React.FC<SP> = ({ t, d, abs }) => {
  const x = 960;
  const press = ip(t, [0.5 * d, 0.65 * d], [0, 1], ease);
  const lower = ip(t, [0.75 * d, 0.85 * d], [0, 1], ease);
  const barY = lerp(lerp(660, 400, press), 820, lower);
  const plates = t < 0.12 * d ? 2 : t < 0.24 * d ? 4 : t < 0.36 * d ? 6 : 8;
  const torn = t >= 0.68 * d;
  const sh = SHOULDER(x, 1);
  return (
    <>
      <Svg t={t}>
        <Gym t={t} />
        <Hero t={t} abs={abs} x={x} brow={press > 0 && press < 1 ? -0.8 : -0.3} mouth={press > 0 && press < 1 ? -0.3 : 0.9} hands={[[x - 120, barY], [x + 120, barY]]} injury={{ plasters: 3 }} squash={1 - press * 0.03} />
        <Barbell a={[x - 120, barY]} b={[x + 120, barY]} plates={plates} sag={press * 0.6 + (lower > 0 ? 0 : 0)} />
        {torn ? <path d={`M ${sh[0] - 14} ${sh[1] + 6} l 10 -10 l 6 12 l 10 -12 l 6 10`} stroke={RED} strokeWidth={5} fill="none" /> : null}
      </Svg>
      {[0.12, 0.24, 0.36].map((f, i) => (
        <Sequence key={f} from={Math.round(f * d)} durationInFrames={16} layout="none">
          <RepCounter text={`x${4 + i * 2}`} x={1240} y={420} />
        </Sequence>
      ))}
      <Hit at={Math.round(0.68 * d)} cx={sh[0]} cy={sh[1]} />
      <Pops id="s07-gym" x={1320} y={240} />
    </>
  );
};

const S08: React.FC<SP> = ({ t, abs }) => (
  <>
    <PushIn k={ip(t, [0, 300], [1, 1.08])} ox={960} oy={600}>
      <Svg t={t}>
        <Gym t={t} />
        <Hero t={t} abs={abs} x={960} brow={-0.3} mouth={1} hands={[null, [1060, 480]]} injury={{ plasters: 5, ankleSwell: 0.2 }} />
      </Svg>
    </PushIn>
    <Pops id="s08-warning" x={1180} y={280} />
  </>
);

// ============ DAY 3 ============
const S09: React.FC<SP> = ({ t, d, abs }) => {
  const walk = ip(t, [0, d], [0, 1]);
  const x = lerp(300, 1500, walk);
  const nailAt = 0.2 * d;
  const stepped = t >= nailAt;
  const prints = stepped ? Math.floor((x - 560) / 90) : 0;
  return (
    <>
      <Svg t={t}>
        <Garage t={t} />
        {Array.from({ length: Math.max(0, prints) }, (_, i) => (
          <ellipse key={i} cx={600 + i * 90} cy={GROUND + 10} rx={22} ry={7} fill={INK} opacity={0.35} />
        ))}
        <Hero t={t} abs={abs} x={x} pose="walk" walkPhase={t * 0.35} brow={-0.1} mouth={0.8} injury={{ plasters: 4, ankleSwell: stepped ? ip(t, [nailAt, d], [0, 0.3]) : 0 }} />
        {stepped ? <path d={`M ${x + 14} ${GROUND + 2} l 4 -16 m -9 0 l 18 0`} stroke={INK} strokeWidth={3} /> : null}
      </Svg>
      <Pops id="s09-nail" />
    </>
  );
};

const Stool: React.FC<{ x: number; t: number }> = ({ x }) => (
  <g>
    <rect x={x - 50} y={700} width={100} height={16} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
    <line x1={x - 36} y1={716} x2={x - 40} y2={GROUND} stroke={INK} strokeWidth={6} />
    <line x1={x + 36} y1={716} x2={x + 40} y2={GROUND} stroke={INK} strokeWidth={6} />
  </g>
);
const S10: React.FC<SP> = ({ t, d, abs }) => {
  const x = 1170;
  const chomps = [0.3, 0.45, 0.6].map((f) => f * d);
  const bite = Math.max(...chomps.map((c) => ip(t, [c - 6, c, c + 10], [0, 1, 0])));
  const tongue = Math.max(...chomps.map((c) => ip(t, [c, c + 4, c + 20, c + 26], [0, 1, 1, 0])));
  const toast = lerpPt([1270, 680], [MOUTH(x, 1, sitY(700))[0] + 10, MOUTH(x, 1, sitY(700))[1] + 20], bite);
  return (
    <>
      <Svg t={t}>
        <Kitchen t={t} />
        <Stool x={x} t={t} />
        <Hero t={t} abs={abs} x={x} y={sitY(700)} pose="sit" facing={1} feet={[[1240, GROUND], [1265, GROUND]]} brow={-0.1} mouth={0.8} hands={[null, toast]} injury={{ plasters: 4, tongue }} />
        <rect x={toast[0] - 4} y={toast[1] - 30} width={44} height={40} rx={8} fill="#E8D7B8" stroke={INK} strokeWidth={2.5} />
      </Svg>
      <Pops id="s10-tongue" />
    </>
  );
};

const S11: React.FC<SP> = ({ t, d, abs }) => {
  const smoke = ip(t, [0.1 * d, 0.6 * d], [0, 1]);
  const alarm = t >= 0.62 * d ? 1 : 0;
  const run = ip(t, [0.68 * d, 0.84 * d], [0, 1], ease);
  const seated = t < 0.66 * d;
  const x = seated ? 1170 : lerp(1170, 560, run);
  return (
    <>
      <Svg t={t}>
        <Kitchen t={t} smoke={smoke * (t > 0.88 * d ? ip(t, [0.88 * d, d], [1, 0.3]) : 1)} alarm={alarm} />
        <Stool x={1170} t={t} />
        {seated ? (
          <>
            <Hero t={t} abs={abs} x={1170} y={sitY(700)} pose="sit" facing={1} feet={[[1240, GROUND], [1265, GROUND]]} brow={-0.2} mouth={0.6} hands={[[1240, 600], [1290, 600]]} injury={{ plasters: 4 }} />
            <rect x={1220} y={540} width={110} height={90} fill={PAPER} stroke={INK} strokeWidth={3} />
            {[0, 1, 2].map((i) => (
              <line key={i} x1={1232} y1={560 + i * 22} x2={1318} y2={560 + i * 22} stroke={INK} strokeWidth={2} opacity={0.5} />
            ))}
          </>
        ) : (
          <Hero t={t} abs={abs} x={x} facing={-1} pose={run > 0 && run < 1 ? "run" : "idle"} brow={0.9} mouthOpen={0.6} squash={ip(t, [0.66 * d, 0.68 * d, 0.72 * d], [1.12, 0.9, 1])} hands={run >= 1 ? [null, [470, 600]] : undefined} injury={{ plasters: 4 }} />
        )}
      </Svg>
    </>
  );
};

const S12: React.FC<SP> = ({ t, d, abs }) => (
  <>
    <Svg t={t} dark={0.25}>
      <LivingRoom t={t} night={1} tv={1} />
      <Hero t={t} abs={abs} x={520} y={sitY(600)} pose="sit" facing={1} feet={[[600, GROUND], [625, GROUND]]} brow={-0.2} mouth={0.7} hands={[[600, 640], [640, 640]]} injury={{ plasters: 4, flush: ip(t, [0, 0.3 * d], [0.3, 1]), ankleSwell: 0.5 }} />
      <rect x={596} y={626} width={56} height={26} rx={10} fill={INK} />
      <g opacity={ip(t, [0.3 * d, 0.36 * d], [0, 1])}>
        <rect x={720} y={300} width={36} height={220} rx={18} fill={PAPER} stroke={INK} strokeWidth={4} />
        <rect x={730} y={330 + (1 - ip(t, [0.3 * d, 0.5 * d], [0, 1])) * 140} width={16} height={180 - (1 - ip(t, [0.3 * d, 0.5 * d], [0, 1])) * 140} fill={RED} />
        <circle cx={738} cy={530} r={30} fill={RED} stroke={INK} strokeWidth={4} />
      </g>
    </Svg>
    <Sequence from={Math.round(0.36 * d)} durationInFrames={Math.round(0.6 * d)} layout="none">
      <div style={{ position: "absolute", left: 790, top: 360, fontFamily: "Caveat", fontWeight: 600, fontSize: 120, color: RED, WebkitTextStroke: "10px #F3EEE3", paintOrder: "stroke fill" }}>104°F</div>
    </Sequence>
    <Pops id="s12-fever" x={1320} y={260} />
  </>
);

const S13: React.FC<SP> = ({ t, d, abs }) => {
  const note = ip(t, [0.35 * d, 0.45 * d], [0, 1], Easing.out(Easing.back(1.4)));
  return (
    <>
      <Svg t={t}>
        <Hospital t={t} xray="foot" monitor={0} />
        <Hero t={t} abs={abs} x={900} y={sitY(660)} pose="sit" facing={1} feet={[[970, GROUND], [995, GROUND]]} brow={0.2} mouth={0.5} hands={t >= BRACELET_AT - SC["s13-bracelet"].from ? [[860, 560], null] : undefined} injury={{ plasters: 4, ankleSwell: 0.3 }} />
        <g transform={`translate(${lerp(2100, 1500, note)} 620) rotate(-6)`}>
          <rect x={-170} y={-90} width={340} height={180} fill={PAPER} stroke={INK} strokeWidth={4} />
          <text x={0} y={-30} textAnchor="middle" fontFamily="Caveat" fontSize={40} fill={INK}>
            DIAGNOSIS
          </text>
          <text x={0} y={30} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={44} fill={RED}>
            CANNOT FEEL PAIN
          </text>
        </g>
      </Svg>
      <Sequence from={Math.round(0.6 * d)} durationInFrames={18} layout="none">
        <RepCounter text="MEDICAL ALERT" x={720} y={330} />
      </Sequence>
    </>
  );
};

// ============ WEEK 2 ============
const S14: React.FC<SP> = ({ t, d, abs }) => {
  const down = ip(t, [0, 0.15 * d], [0, 1]);
  const fall = ip(t, [0.15 * d, 0.25 * d], [0, 1], Easing.in(Easing.quad));
  let x: number;
  let y = GROUND;
  if (t < 0.15 * d) {
    x = lerp(STAIRS.topX + 200, STAIRS.topX + 420, down);
    y = stairY(x);
  } else if (t < 0.25 * d) {
    x = lerp(STAIRS.topX + 420, 1250, fall);
    y = lerp(stairY(STAIRS.topX + 420), GROUND, fall);
  } else {
    x = 1250 + Math.sin(ip(t, [0.55 * d, d], [0, Math.PI * 2])) * 200;
  }
  const walking = t >= 0.55 * d;
  const inset = ip(t, [0.28 * d, 0.32 * d, 0.5 * d, 0.55 * d], [0, 1, 1, 0]);
  return (
    <>
      <Svg t={t}>
        <Stairs t={t} />
        <Hero
          t={t}
          abs={abs}
          x={x}
          y={y}
          facing={walking && Math.cos(ip(t, [0.55 * d, d], [0, Math.PI * 2])) < 0 ? -1 : 1}
          pose={t < 0.15 * d || walking ? "walk" : "idle"}
          walkPhase={t * 0.3}
          rot={t >= 0.15 * d && t < 0.25 * d ? fall * 200 : 0}
          brow={-0.2}
          mouth={0.8}
          squash={ip(t, [0.25 * d, 0.25 * d + 4, 0.25 * d + 12], [0.75, 1.05, 1])}
          injury={{ plasters: 4, ankleSwell: ip(t, [0.25 * d, d], [0.2, 1]) }}
        />
        {inset > 0 ? (
          <g opacity={inset}>
            <circle cx={1560} cy={330} r={190} fill="#3A3A3A" stroke={INK} strokeWidth={8} />
            <path d="M 1500 200 L 1500 380 Q 1500 430 1560 430 L 1680 430" stroke="#E8E8E0" strokeWidth={30} fill="none" strokeLinecap="round" />
            <path d="M 1486 330 l 16 10 l -10 8 l 18 10" stroke={RED} strokeWidth={6} fill="none" />
          </g>
        ) : null}
      </Svg>
      <Hit at={Math.round(0.25 * d)} cx={1250} cy={780} />
      <Pops id="s14-ankle" />
    </>
  );
};

const S15: React.FC<SP> = ({ t, d, abs }) => {
  const evts = (META["s15-joints"].injuries ?? []).map(([f]) => f * d).filter((v) => t >= v).length;
  const kneel = ip(t, [0.62 * d, 0.7 * d], [0, 1]);
  const slam = ip(t, [0.36 * d, 0.42 * d, 0.5 * d], [0, 1, 0]);
  return (
    <>
      <Svg t={t}>
        <LivingRoom t={t} />
        <Hero
          t={t}
          abs={abs}
          x={t < 0.36 * d ? 700 : 790}
          y={GROUND + kneel * 60}
          pose={t < 0.3 * d ? "wobble" : "idle"}
          rot={t < 0.3 * d ? Math.sin(t * 0.3) * 10 : 0}
          brow={-0.2}
          mouth={0.8}
          squash={1 - kneel * 0.15 - slam * 0.1}
          injury={{ plasters: 4, ankleSwell: 1 }}
        />
        {Array.from({ length: evts }, (_, i) => (
          <Stars key={i} x={700 + (i % 3) * 50} y={GROUND - 60 - Math.floor(i / 3) * 30} t={t + i * 10} k={0.7} />
        ))}
      </Svg>
      <Pops id="s15-joints" />
    </>
  );
};

const S16: React.FC<SP> = ({ t, d, abs }) => {
  const x = 1000;
  const hammer = Math.abs(Math.sin(t * 0.26));
  const hand: Pt = [x + 130, lerp(660, 560, hammer)];
  const burnHand: Pt = [x + 70, 760];
  const infect = ip(t, [0.2 * d, 0.85 * d], [0.1, 1]);
  return (
    <>
      <Svg t={t}>
        <Garage t={t} nails={false} />
        <rect x={x + 30} y={760} width={220} height={24} fill="url(#hatchLight)" stroke={INK} strokeWidth={3} />
        <Hero t={t} abs={abs} x={x} brow={-0.2} mouth={0.8} hands={[burnHand, hand]} squash={0.94} injury={{ plasters: 4, ankleSwell: 1 }} />
        <line x1={hand[0]} y1={hand[1]} x2={hand[0] + 20} y2={hand[1] - 70} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <rect x={hand[0] + 2} y={hand[1] - 92} width={44} height={24} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
        <circle cx={burnHand[0]} cy={burnHand[1]} r={26 + infect * 30} fill={RED} opacity={0.25 + infect * 0.4} />
        {Array.from({ length: 5 }, (_, i) => (
          <circle key={i} cx={burnHand[0] - 20 + i * 10} cy={burnHand[1] - 10 + (i % 2) * 14} r={4} fill={INK} opacity={0.6} />
        ))}
      </Svg>
      <Pops id="s16-burn" />
    </>
  );
};

const S17: React.FC<SP> = ({ t, d }) => {
  const st = useArtStyle();
  const cuts = (META["s17-cuts"].injuries ?? []).filter(([f]) => t >= f * d).length;
  return (
    <>
      <Svg t={t}>
        <rect width={W} height={H} fill={st.bg} />
        {[620, 1300].map((hx, h) => (
          <g key={hx}>
            <path d={`M ${hx} 1200 L ${hx} 560`} stroke={INK} strokeWidth={300} strokeLinecap="round" />
            <path d={`M ${hx} 1200 L ${hx} 560`} stroke={st.hero.fill} strokeWidth={288} strokeLinecap="round" />
            {Array.from({ length: cuts * 2 + 2 }, (_, i) => (
              <path key={i} d={`M ${hx - 90 + ((i * 53 + h * 30) % 180)} ${480 + ((i * 71) % 320)} l ${24} ${-10}`} stroke={RED} strokeWidth={4} strokeLinecap="round" />
            ))}
          </g>
        ))}
        {Array.from({ length: 8 }, (_, i) => {
          const gx = -100 + ((t * (3 + (i % 3)) + i * 180) % 2100);
          const gy = 300 + ((i * 97) % 500);
          return (
            <g key={`g${i}`}>
              <circle cx={gx} cy={gy} r={26} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
              <circle cx={gx - 8} cy={gy - 4} r={4} fill={PAPER} />
              <circle cx={gx + 8} cy={gy - 4} r={4} fill={PAPER} />
            </g>
          );
        })}
      </Svg>
      <Pops id="s17-cuts" x={900} y={200} />
    </>
  );
};

const S18: React.FC<SP> = ({ t, d, abs }) => {
  const inj: Injury = { plasters: 4, ankleSwell: 1, handBandage: true };
  return (
    <>
      <PushIn k={ip(t, [0, d], [1, 1.12])} ox={1000} oy={480}>
        <Svg t={t}>
          <Bathroom t={t} />
          <defs>
            <clipPath id="mirror">
              <rect x={726} y={226} width={408} height={408} />
            </clipPath>
          </defs>
          <g clipPath="url(#mirror)" opacity={0.85}>
            <Hero t={t} abs={abs} x={930} y={GROUND} facing={1} brow={-0.2} mouth={1} injury={inj} />
          </g>
          <Hero t={t} abs={abs} x={1320} facing={-1} brow={-0.2} mouth={1} injury={inj} />
        </Svg>
      </PushIn>
      <Pops id="s18-smiling" x={1360} y={220} />
    </>
  );
};

// ============ MONTH 3 ============
const S19: React.FC<SP> = ({ t, d }) => (
  <>
    <Svg t={t}>
      <BellyCutaway t={t} swell={ip(t, [0.1 * d, 0.82 * d], [0, 1])} burst={ip(t, [0.86 * d, d], [0, 1])} />
    </Svg>
    <Hit at={Math.round(0.86 * d)} cx={850} cy={860} />
    <Pops id="s19-appendix" />
  </>
);

const S20: React.FC<SP> = ({ t, abs }) => {
  const hipX = 930;
  const hipY = 600;
  return (
    <Svg t={t}>
      <Hospital t={t} monitor={1} />
      <Hero t={t} abs={abs} x={hipX} y={hipY + 78 * S} rot={-90} pose="idle" brow={-0.1} mouth={0.8} injury={{ plasters: 4, ankleSwell: 0.6, handBandage: true }} />
      <path d="M 860 540 l 70 0 M 870 532 l 0 16 M 890 532 l 0 16 M 910 532 l 0 16" stroke={INK} strokeWidth={3} />
      <WobblyCover />
    </Svg>
  );
};
// blanket over the patient
const WobblyCover: React.FC = () => <path d="M 820 560 Q 1000 520 1200 600 L 1200 700 L 820 700 Z" fill="url(#hatchLight)" stroke={INK} strokeWidth={3} />;

const S21: React.FC<SP> = ({ t, d }) => {
  const dust: Pt | null = t < 0.4 * d ? lerpPt([300, 200], [880, 520], ip(t, [0, 0.3 * d], [0, 1])) : [880, 520];
  return (
    <>
      <Svg t={t}>
        <EyeCloseUp t={t} dust={dust} scratch={ip(t, [0.35 * d, 0.9 * d], [0, 1])} lid={ip(t, [0.58 * d, 0.64 * d, 0.7 * d], [0, 0.35, 0])} cloud={ip(t, [0.4 * d, d], [0, 1])} />
      </Svg>
      <Pops id="s21-eyes" />
    </>
  );
};

const S22: React.FC<SP> = ({ t, d, abs }) => {
  const spin = t * 18;
  return (
    <>
      <Svg t={t}>
        <LivingRoom t={t} night={Math.sin(t * 0.08) > 0 ? 1 : 0} />
        <circle cx={980} cy={300} r={60} fill={PAPER} stroke={INK} strokeWidth={5} />
        <line x1={980} y1={300} x2={980 + Math.cos((spin * Math.PI) / 180) * 46} y2={300 + Math.sin((spin * Math.PI) / 180) * 46} stroke={INK} strokeWidth={4} />
        <line x1={980} y1={300} x2={980 + Math.cos((spin * Math.PI) / 2160) * 30} y2={300 + Math.sin((spin * Math.PI) / 2160) * 30} stroke={INK} strokeWidth={6} />
        <Hero t={0} abs={abs} x={520} y={sitY(600)} pose="sit" facing={1} feet={[[600, GROUND], [625, GROUND]]} brow={0} mouth={0.6} injury={{ plasters: 4, ankleSwell: 0.6, handBandage: true, eyePatch: true }} />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={470 + i * 50} cy={690 + (i % 2) * 20} rx={24} ry={12} fill={RED} opacity={ip(t, [(0.3 + i * 0.2) * d, (0.4 + i * 0.2) * d], [0, 0.5])} />
        ))}
      </Svg>
      <Pops id="s22-sores" />
    </>
  );
};

const SIGNS: [number, number, string, number][] = [
  [430, 330, "TOO HOT?", -6],
  [720, 290, "CHECK FEET", 4],
  [1190, 330, "BLINK!", -3],
  [1620, 560, "SIT UP!", 6],
  [260, 520, "DRINK WATER", -4],
];
const S23: React.FC<SP> = ({ t, d, abs }) => (
  <>
    <Svg t={t}>
      <LivingRoom t={t} />
      {SIGNS.map(([x, y, txt, r], i) => (t >= (0.1 + i * 0.1) * d ? <WarnSign key={txt} x={x} y={y} text={txt} rot={r} t={t} /> : null))}
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={1460 + i * 160} y={250} width={70} height={50} rx={8} fill={PAPER} stroke={INK} strokeWidth={3} />
          <circle cx={1495 + i * 160} cy={275} r={9} fill={t > 0.55 * d && Math.floor(t / 6) % 2 === i ? RED : INK} />
        </g>
      ))}
      <line x1={1000} y1={690} x2={1050} y2={GROUND} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <Hero t={t} abs={abs} x={960} brow={0} mouth={0.7} hands={[null, [1000, 700]]} injury={{ plasters: 6, legCast: true, armCast: true, eyePatch: true, handBandage: true }} />
    </Svg>
    <Pops id="s23-signs" />
  </>
);

// ============ YEAR 1 ============
const DarkRoom: React.FC<{ t: number; k: number; children: React.ReactNode }> = ({ t, k, children }) => (
  <Svg t={t}>
    <LivingRoom t={t} night={1} />
    <rect width={W} height={H} fill="#141018" opacity={k} />
    {children}
  </Svg>
);
const LATE_INJ: Injury = { plasters: 6, legCast: true, armCast: true, eyePatch: true, handBandage: true };
const S24: React.FC<SP> = ({ t, d, abs }) => {
  const rise = ip(t, [0.2 * d, 0.55 * d], [0, 1], Easing.out(Easing.cubic));
  return (
    <>
      <DarkRoom t={t} k={ip(t, [0, 0.2 * d], [0, 0.78])}>
        <Character shadow x={1280} y={GROUND} t={t} scale={lerp(0.6, 1.95, rise)} facing={-1} opacity={ip(t, [0.2 * d, 0.3 * d], [0, 1])} />
        <Hero t={t} abs={abs} x={860} brow={0.6} mouth={0} headRot={-10} injury={LATE_INJ} />
      </DarkRoom>
      <SText text="You can't feel anything." from={Math.round(0.5 * d)} dur={Math.round(0.48 * d)} x={620} y={190} />
    </>
  );
};

const S25: React.FC<SP> = ({ t, d }) => {
  const reflex = ip(t, [0.5 * d, 0.56 * d], [0, 1], Easing.out(Easing.cubic));
  return (
    <Svg t={t}>
      <NerveDiagram t={t} signal={ip(t, [0.15 * d, 0.5 * d], [0, 0.72])} reflex={reflex} brainK={t > 0.75 * d ? 1 : 0} />
      <ellipse cx={340} cy={820} rx={110} ry={16} fill={RED} opacity={0.8} stroke={INK} strokeWidth={3} />
      <Glow id="diagram-burner" cx={340} cy={800} r={200} color="#F2B33D" intensity={0.8} />
    </Svg>
  );
};

const ICONS = ["cast", "flame", "crack", "germ", "band", "drop"] as const;
const S26: React.FC<SP> = ({ t, d, abs }) => (
  <>
    <DarkRoom t={t} k={0.85}>
      <Character shadow x={960} y={GROUND + 120} t={t} scale={2.2} facing={-1} />
      <Hero t={t} abs={abs} x={960} brow={0.8} mouth={-0.2} injury={LATE_INJ} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = t * 0.01 + (i / 16) * Math.PI * 2;
        const ix = 960 + Math.cos(a) * 520;
        const iy = 560 + Math.sin(a) * 300;
        const kind = ICONS[i % ICONS.length];
        return (
          <g key={i} transform={`translate(${ix} ${iy})`} opacity={ip(t, [i * 6, i * 6 + 10], [0, 0.9])}>
            {kind === "cast" ? <rect x={-14} y={-30} width={28} height={60} rx={12} fill={PAPER} stroke={INK} strokeWidth={3} /> : null}
            {kind === "flame" ? <path d="M 0 -30 Q 22 0 10 26 Q 0 34 -10 26 Q -22 0 0 -30 Z" fill="#F2B33D" stroke={INK} strokeWidth={3} /> : null}
            {kind === "crack" ? <path d="M -20 -20 l 12 14 l -8 6 l 16 22" stroke={RED} strokeWidth={6} fill="none" /> : null}
            {kind === "germ" ? <circle r={20} fill="url(#hatch)" stroke={INK} strokeWidth={3} /> : null}
            {kind === "band" ? <rect x={-28} y={-10} width={56} height={20} rx={6} fill={PAPER} stroke={INK} strokeWidth={3} /> : null}
            {kind === "drop" ? <path d="M 0 -24 Q 16 4 0 18 Q -16 4 0 -24 Z" fill={RED} stroke={INK} strokeWidth={2} /> : null}
          </g>
        );
      })}
    </DarkRoom>
    <SText text="Nothing can stop you." from={Math.round(0.35 * d)} dur={Math.round(0.6 * d)} x={1420} y={170} />
  </>
);

const S27: React.FC<SP> = ({ t, d, abs }) => (
  <PushIn k={ip(t, [0, d], [1, 1.12])} ox={900} oy={640}>
    <DarkRoom t={t} k={0.82}>
      <Character shadow x={1380} y={GROUND} t={t} scale={2.05} facing={-1} rot={-10} />
      <Hero t={t} abs={abs} x={900} y={GROUND - 16 * S + 78 * S} pose="sit" facing={1} feet={[[990, GROUND], [1015, GROUND]]} brow={1} mouth={-0.5} headRot={14} hands={[[960, 760], [980, 770]]} injury={LATE_INJ} />
    </DarkRoom>
  </PushIn>
);

// ============ PUSHING BACK ============
const CHECKS = ["FEET", "SKIN", "EYES", "FOOD TEMP"];
const S28: React.FC<SP> = ({ t, d, abs }) => {
  const done = [0.2, 0.42, 0.64, 0.86].filter((f) => t >= f * d).length;
  const q = Math.min(3, Math.floor(t / (d / 4)));
  const x = 1000;
  const pose: Partial<HP> = [
    { squash: 0.86, headRot: 30, hands: [[x - 20, 820], [x + 20, 820]] as [Pt, Pt] },
    { hands: [[x - 80, 560], [x + 60, 600]] as [Pt, Pt], headRot: 10 },
    { hands: [null, [x + 40, 520]] as [Pt | null, Pt | null] },
    { hands: [null, [x + 150, 690]] as [Pt | null, Pt | null], headRot: 15 },
  ][q];
  return (
    <>
      <Svg t={t}>
        <LivingRoom t={t} table={false} />
        <g transform="translate(260 260)">
          <rect x={0} y={0} width={300} height={300} fill={PAPER} stroke={INK} strokeWidth={4} />
          <text x={150} y={52} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={44} fill={INK}>
            DAILY CHECK
          </text>
          {CHECKS.map((c, i) => (
            <g key={c}>
              <rect x={24} y={86 + i * 52} width={30} height={30} fill="none" stroke={INK} strokeWidth={3} />
              {i < done ? <path d={`M 28 ${100 + i * 52} l 10 12 l 20 -26`} stroke={RED} strokeWidth={5} fill="none" /> : null}
              <text x={68} y={112 + i * 52} fontFamily="Caveat" fontSize={36} fill={INK}>
                {c}
              </text>
            </g>
          ))}
        </g>
        {q === 3 ? (
          <g>
            <rect x={x + 120} y={720} width={120} height={GROUND - 720} fill="url(#hatchLight)" stroke={INK} strokeWidth={3} />
            <path d={`M ${x + 130} 700 q 50 40 100 0 Z`} fill={PAPER} stroke={INK} strokeWidth={3} />
            <line x1={x + 150} y1={690} x2={x + 190} y2={610} stroke={INK} strokeWidth={6} />
          </g>
        ) : null}
        <Character shadow x={1560} y={GROUND} t={t} scale={2.4 - done * 0.25} facing={-1} />
        <Hero t={t} abs={abs} x={x} brow={-0.4} mouth={0.4} {...pose} injury={LATE_INJ} />
      </Svg>
      {[0.2, 0.42, 0.64, 0.86].map((f, i) => (
        <Sequence key={f} from={Math.round(f * d)} durationInFrames={18} layout="none">
          <RepCounter text={`CHECK x${i + 1}`} x={1140} y={300} />
        </Sequence>
      ))}
    </>
  );
};

const S29: React.FC<SP> = ({ t, d, abs }) => (
  <Svg t={t}>
    <LivingRoom t={t} table={false} />
    <Character shadow x={1560} y={GROUND} t={t} scale={ip(t, [0, d], [1.4, 0.6])} facing={-1} opacity={ip(t, [0, d], [1, 0.2])} />
    <Hero
      t={t}
      abs={abs}
      x={1000}
      brow={-0.3}
      mouth={0.9}
      injury={{ plasters: t < 0.5 * d ? 4 : 1, legCast: t < 0.25 * d, armCast: t < 0.45 * d, eyePatch: t < 0.65 * d, handBandage: t < 0.8 * d }}
    />
  </Svg>
);

const S30: React.FC<SP> = ({ t, d, abs }) => {
  const hover = ip(t, [0, 0.35 * d], [0, 1], ease);
  const back = ip(t, [0.5 * d, 0.7 * d], [0, 1], ease);
  const hand = lerpPt(lerpPt([920, 720], [KITCHEN.burner[0] + 10, 560], hover), [930, 700], back);
  return (
    <Svg t={t}>
      <Kitchen t={t} heat={1} />
      <Hero t={t} abs={abs} x={980} facing={-1} brow={t > 0.45 * d ? -0.2 : 0.2} mouth={0.8} hands={[null, hand]} />
    </Svg>
  );
};

// ---------------- counters ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-stove", S01],
  ["s02-noouch", S02],
  ["s03-real", S03],
  ["s04-stunts", S04],
  ["s05-stairs", S05],
  ["s06-soup", S06],
  ["s07-gym", S07],
  ["s08-warning", S08],
  ["s09-nail", S09],
  ["s10-tongue", S10],
  ["s11-toast", S11],
  ["s12-fever", S12],
  ["s13-bracelet", S13],
  ["s14-ankle", S14],
  ["s15-joints", S15],
  ["s16-burn", S16],
  ["s17-cuts", S17],
  ["s18-smiling", S18],
  ["s19-appendix", S19],
  ["s20-inside", S20],
  ["s21-eyes", S21],
  ["s22-sores", S22],
  ["s23-signs", S23],
  ["s24-shadow", S24],
  ["s25-alarm", S25],
  ["s26-silent", S26],
  ["s27-low", S27],
  ["s28-build", S28],
  ["s29-healing", S29],
  ["s30-stove", S30],
];
const labelAt = (f: number) => {
  let lab = "";
  let from = 0;
  for (const [id] of ORDER) {
    if (f >= SC[id].from && META[id].label) {
      if (META[id].label !== lab) from = SC[id].from;
      lab = META[id].label;
    }
  }
  return { lab, from };
};
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f >= TITLE.from) return null;
  const { lab, from } = labelAt(f);
  const kl = spring({ frame: f - from, fps, config: { damping: 8, stiffness: 220 } });
  const inj = injuriesAt(f);
  let lastInj = -1000;
  for (const [fr] of INJURY_EVENTS) if (f >= fr) lastInj = fr;
  const ki = spring({ frame: f - lastInj, fps, config: { damping: 9, stiffness: 260 } });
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
      {lab ? <div style={{ ...base, top: BAR + 16, fontSize: 64, scale: `${1.5 - 0.5 * kl}` }}>{lab}</div> : null}
      <div style={{ ...base, top: BAR + (lab ? 92 : 16), fontSize: 42, color: RED, scale: `${1.35 - 0.35 * ki}` }}>INJURIES x{inj}</div>
      <div style={{ ...base, top: BAR + (lab ? 144 : 68), fontSize: 36 }}>PAIN FELT: 0</div>
    </>
  );
};

// ---------------- sound ----------------
const WORD = "ALARM";
const y1 = SC["s24-shadow"].from;
const droneVolume = (abs: number) => interpolate(abs, [0, SC["s09-nail"].from, SC["s19-appendix"].from, y1, y1 + 200, SC["s28-build"].from, SC["s28-build"].from + 200], [0.04, 0.06, 0.1, 0.14, 0.22, 0.18, 0], clamp);
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) =>
    (META[id].sfx ?? []).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={at(id, x)} src={sfx(name)} volume={vol} />),
  );
  const injuryPops = INJURY_EVENTS.map(([f]) => <Audio key={`inj-${f}`} name="Injury pop" from={f} src={sfx("pop")} volume={0.3} />);
  const drones = Array.from({ length: Math.ceil(TITLE.from / 300) }, (_, i) => i * 300);
  const warm = [SC["s28-build"].from, SC["s28-build"].from + 180, SC["s29-healing"].from + 60, SC["s30-stove"].from, TITLE.from + 120];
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
      {injuryPops}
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
        <TitleCard word={WORD} line1="Pain is the alarm that keeps you alive." line2="...you didn't feel that, did you?" />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const NeverFeelPain: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
