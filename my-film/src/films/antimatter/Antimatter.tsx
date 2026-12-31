// "What If Your Body Turned Into Antimatter?"  —  word: MIRROR
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Real science framing: he survives only because a magnetic vacuum bubble (like CERN's antimatter traps) holds him.
// Twist: bananas and human bodies make antimatter all the time; the "hug" is light, the one thing that touches both.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Banana, Defs, Glow, VacuumBubble, Whiteboard } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const ANTIMATTER_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const ANTI = "#5FA8E8"; // mirror-blue for antimatter
const MUM = "#C7A6E0";
const BX = 1150; // bubble centre
const BY = 450;
const BR = 300;

type Cue = [number, string, number];
type Meta = { day: number; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { day: 30, sfx: [[0, "hum", 0.25], [0.1, "alarm", 0.15], [0.3, "pop", 0.4], [0.75, "warm", 0.2]] },
  "s02-lab": { day: 0, sfx: [[0.05, "step", 0.2], [0.15, "step", 0.2], [0.3, "pop", 0.35], [0.5, "hum", 0.2], [0.6, "pop", 0.35]] },
  "s03-flash": { day: 0, sfx: [[0.1, "flicker", 0.3], [0.22, "boom", 0.35], [0.24, "annihilate", 0.4], [0.3, "alarm", 0.3], [0.35, "clunk", 0.4], [0.45, "pop", 0.4], [0.65, "hum", 0.25]] },
  "s04-mirror": { day: 1, sfx: [[0.1, "pop", 0.35], [0.3, "whoosh", 0.3], [0.45, "pop", 0.35], [0.7, "pop", 0.35]] },
  "s05-touch": { day: 1, sfx: [[0.2, "whoosh", 0.3], [0.32, "annihilate", 0.5], [0.4, "pop", 0.4], [0.65, "boom", 0.3]] },
  "s06-stakes": { day: 1, sfx: [[0.1, "pop", 0.35], [0.25, "boom", 0.35], [0.4, "pop", 0.4], [0.7, "hum", 0.25]] },
  "s07-breathe": { day: 2, sfx: [[0.05, "gasp", 0.3], [0.3, "heartbeat", 0.25], [0.4, "pop", 0.35], [0.55, "hum", 0.2], [0.65, "drip", 0.3], [0.75, "drip", 0.3], [0.85, "drip", 0.3]] },
  "s08-cost": { day: 2, sfx: [[0.1, "pop", 0.35], [0.5, "ding", 0.35], [0.55, "pop", 0.4], [0.8, "coin", 0.3]] },
  "s09-light": { day: 3, sfx: [[0.05, "click", 0.4], [0.1, "warm", 0.2], [0.2, "pop", 0.35], [0.6, "beep", 0.25], [0.7, "pop", 0.35]] },
  "s10-signs": { day: 3, sfx: [[0.1, "scribble", 0.35], [0.25, "squeak", 0.25], [0.5, "pop", 0.3], [0.6, "whoosh", 0.25], [0.68, "thud", 0.25], [0.72, "pop", 0.35]] },
  "s11-dust": { day: 5, sfx: [[0.1, "whoosh", 0.15], [0.42, "annihilate", 0.5], [0.45, "alarm", 0.25], [0.5, "gasp", 0.3], [0.6, "pop", 0.4]] },
  "s12-hunger": { day: 10, sfx: [[0.1, "groan", 0.25], [0.6, "whoosh", 0.55]] },
  "s13-low": { day: 14, sfx: [[0.05, "hum", 0.15], [0.3, "heartbeat", 0.25], [0.75, "snore", 0.15]] },
  "s14-why": { day: 15, sfx: [[0.05, "scribble", 0.4], [0.3, "boom", 0.3], [0.4, "annihilate", 0.25], [0.5, "annihilate", 0.2], [0.7, "pop", 0.4], [0.85, "ding", 0.3]] },
  "s15-test": { day: 18, sfx: [[0.1, "ding", 0.3], [0.35, "scribble", 0.35], [0.6, "pop", 0.35], [0.75, "warm", 0.18]] },
  "s16-experiment": { day: 20, sfx: [[0.05, "beep", 0.3], [0.2, "pop", 0.35], [0.4, "ding", 0.3], [0.55, "beep", 0.25], [0.7, "pop", 0.35]] },
  "s17-banana": { day: 25, sfx: [[0.1, "chomp", 0.35], [0.3, "gasp", 0.2], [0.45, "ping", 0.3], [0.6, "pop", 0.4], [0.75, "ping", 0.3], [0.9, "ping", 0.3]] },
  "s18-body": { day: 25, sfx: [[0.1, "ping", 0.25], [0.2, "ping", 0.25], [0.3, "pop", 0.4], [0.45, "ping", 0.25], [0.7, "pop", 0.35], [0.85, "warm", 0.18]] },
  "s19-mirror": { day: 28, sfx: [[0.1, "boing", 0.2], [0.4, "scribble", 0.35], [0.8, "warm", 0.2]] },
  "s20-lamp": { day: 30, sfx: [[0.05, "powerdown", 0.25], [0.3, "click", 0.4], [0.35, "warm", 0.25], [0.7, "chime", 0.2]] },
  "s21-end": { day: 30, sfx: [[0.05, "warm", 0.25], [0.5, "ping", 0.25], [0.7, "chime", 0.2]] },
};

type HP = {
  t: number;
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
  squash?: number;
  squat?: number;
  eyesClosed?: boolean;
  flush?: number;
};
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 1.1} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} squash={p.squash} squat={p.squat} eyesClosed={p.eyesClosed} injury={p.flush ? { flush: p.flush, plasters: 0 } : undefined} item="bracelet" />
);
const AS = 0.82; // hero scale inside the bubble
// the floating antimatter boy inside the bubble, with mirror-blue sparkles
const Floater: React.FC<HP & { sparkle?: number }> = ({ sparkle = 1, ...p }) => {
  const bob = Math.sin(p.t * 0.06) * 10;
  const feet = BY + 140 + bob;
  return (
    <g>
      <Glow id="anti" cx={p.x} cy={feet - 130 * AS} r={220} color={ANTI} intensity={0.35 * sparkle} />
      <g transform={`rotate(${Math.sin(p.t * 0.03) * 4} ${p.x} ${feet - 130})`}>
        <Hero {...p} y={feet} scale={AS} />
      </g>
      {Array.from({ length: 10 }, (_, i) => {
        const a = i * 2.39 + p.t * 0.02;
        const rr = 90 + ((i * 37) % 70);
        const tw = Math.max(0, Math.sin(p.t * 0.2 + i * 1.7));
        return <path key={i} d={`M ${p.x + Math.cos(a) * rr} ${feet - 130 + Math.sin(a) * rr * 1.2 - 8} l 3 6 l 6 2 l -6 3 l -3 6 l -3 -6 l -6 -3 l 6 -2 Z`} fill={ANTI} opacity={tw * sparkle} />;
      })}
    </g>
  );
};
const Mum: React.FC<{ t: number; x: number; y?: number; s?: number; facing?: 1 | -1; pose?: Pose; hands?: [Pt | null, Pt | null]; brow?: number; mouth?: number; mouthOpen?: number; eyesClosed?: boolean; squat?: number; walkPhase?: number }> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} scale={p.s ?? 1.3} facing={p.facing ?? 1} tint={MUM} hair item="glasses" pose={p.pose ?? "idle"} hands={p.hands} brow={p.brow ?? 0} mouth={p.mouth ?? 0.3} mouthOpen={p.mouthOpen} eyesClosed={p.eyesClosed} squat={p.squat} walkPhase={p.walkPhase} />
);
const Shadow: React.FC<{ t: number; x: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={facing} />
  </g>
);
const Lab: React.FC<{ night?: number }> = ({ night = 0 }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="#E9E6DE" />
    <rect x={0} y={0} width={W} height={GROUND} fill="url(#hatchLight)" opacity={0.2} />
    {[200, 760, 1500].map((lx) => (
      <rect key={lx} x={lx} y={BAR + 30} width={160} height={20} rx={8} fill="#FBF4D8" stroke={INK} strokeWidth={3} />
    ))}
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D3CDBF" />
    <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
    {night > 0 ? <rect x={0} y={0} width={W} height={H} fill="#0E1222" opacity={0.7 * night} /> : null}
  </g>
);
const Plus: React.FC<{ x: number; y: number; k: number; color?: string }> = ({ x, y, k, color = ANTI }) =>
  k <= 0 ? null : (
    <g opacity={k} transform={`translate(${x} ${y}) scale(${0.6 + 0.6 * k})`}>
      <circle cx={0} cy={0} r={18} fill={color} stroke={INK} strokeWidth={2} />
      <path d="M -9 0 L 9 0 M 0 -9 L 0 9" stroke="#FBFAF6" strokeWidth={4} strokeLinecap="round" />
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
const MUMX = 560;
const glassL = BX - BR; // left edge of the bubble
const Bubble: React.FC<{ t: number; alarm?: number }> = ({ t, alarm = 0 }) => <VacuumBubble cx={BX} cy={BY} r={BR} t={t} alarm={alarm} />;
const Space: React.FC = () => <rect x={0} y={0} width={W} height={H} fill="#0B0D1A" />;

// ============ 1. HOOK ============
const S01: React.FC<SP> = ({ t, d }) => {
  const c2 = 279;
  return (
    <PushIn k={ip(t, [0, d], [1, 1.12])} ox={glassL} oy={BY}>
      <Svg t={t}>
        <Lab />
        <Bubble t={t} alarm={1} />
        <Floater t={t} x={BX} brow={0.4} mouth={-0.1} hands={[null, [glassL + 60, BY]]} />
        <Mum t={t} x={MUMX + 90} brow={0.6} mouth={-0.2} hands={[null, [glassL + 18, BY + 20]]} />
        <Pop t={t} from={0.1 * d} x={430} y={260} text="touch anything = BOOM" size={60} fill={RED} />
        <Pop t={t} from={0.35 * d} x={430} y={350} text="60 × the biggest bomb ever" size={56} />
        {t > c2 ? <Pop t={t} from={c2} x={430} y={450} text="…and he'll HUG his mum?" size={58} fill={VIOLET} /> : null}
      </Svg>
    </PushIn>
  );
};

// ============ 2. THE LAB ============
const Trap: React.FC<{ x: number; y: number; t: number; s?: number; flicker?: number }> = ({ x, y, t, s = 1, flicker = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-160} y={0} width={320} height={120} fill="#C9C2B2" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-70} r={70} fill="#DCEBF2" opacity={0.5} stroke={INK} strokeWidth={4} />
    <rect x={-100} y={-90} width={30} height={40} rx={6} fill="#6E9AD6" stroke={INK} strokeWidth={3} />
    <rect x={70} y={-90} width={30} height={40} rx={6} fill="#6E9AD6" stroke={INK} strokeWidth={3} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={Math.cos(t * 0.1 + i * 2) * 26} cy={-70 + Math.sin(t * 0.13 + i * 2) * 20} r={6} fill={ANTI} opacity={flicker > 0 && Math.floor(t / 2) % 2 ? 0.2 : 1} />
    ))}
  </g>
);
const S02: React.FC<SP> = ({ t, d }) => {
  const c2 = 205;
  const k = ip(t, [c2, c2 + 40], [0, 1], ease);
  return (
    <PushIn k={1 + 0.8 * k} ox={1200} oy={GROUND - 260}>
      <Svg t={t}>
        <Lab />
        <rect x={300} y={160} width={520} height={110} rx={10} fill="#F2C14E" stroke={INK} strokeWidth={4} />
        <Label x={560} y={235} text="ANTIMATTER FACTORY" size={56} />
        <Trap x={1200} y={GROUND - 120} t={t} />
        <Mum t={t} x={ip(t, [0, 0.4 * d], [200, 760])} pose={t < 0.4 * d ? "walk" : "idle"} walkPhase={t * 0.3} mouth={0.6} hands={t > 0.4 * d ? [null, [1060, GROUND - 260]] : undefined} />
        <Hero t={t} x={ip(t, [0, 0.4 * d], [40, 960])} pose={t < 0.4 * d ? "walk" : "idle"} walkPhase={t * 0.3 + 1} mouth={0.7} brow={-0.3} />
        <Pop t={t} from={0.15 * d} x={1450} y={300} text="REAL place (CERN)" size={54} fill={RED} until={c2} />
      </Svg>
    </PushIn>
  );
};

// ============ 3. THE FLASH ============
const S03: React.FC<SP> = ({ t }) => {
  const c2 = 114;
  const c3 = 307;
  if (t < c2) {
    return (
      <PushIn k={1.3} ox={1100} oy={GROUND - 260}>
        <Svg t={t}>
          <Lab />
          <Trap x={1200} y={GROUND - 120} t={t} flicker={t > 0.3 * c2 ? 1 : 0} />
          <Hero t={t} x={ip(t, [0, c2], [960, 1040])} brow={-0.4} mouth={0.5} headRot={10} />
          <Label x={1200} y={GROUND - 330} text="flicker…" size={50} opacity={ip(t, [0.3 * c2, 0.4 * c2], [0, 1])} />
        </Svg>
      </PushIn>
    );
  }
  const grow = ip(t, [c2, c2 + 30], [0.1, 1], Easing.out(Easing.back(1.4)));
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Lab />
        <g transform={`translate(${BX} ${BY}) scale(${grow}) translate(${-BX} ${-BY})`}>
          <Bubble t={t} alarm={1} />
        </g>
        <Floater t={t} x={BX} brow={1} mouth={-0.4} mouthOpen={0.6} />
        <Pop t={t} from={c2 + 40} x={480} y={300} text="100% ANTIMATTER" size={76} fill={ANTI} />
        {t > c3 ? <Label x={480} y={400} text="a bubble of perfect nothing" size={52} opacity={ip(t, [c3, c3 + 10], [0, 1])} /> : null}
      </Svg>
      <At from={c2}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 4. MIRROR ATOMS ============
const Atom: React.FC<{ x: number; y: number; t: number; anti?: boolean }> = ({ x, y, t, anti = false }) => {
  const a = t * 0.08 * (anti ? -1 : 1);
  const ex = x + Math.cos(a) * 200;
  const ey = y + Math.sin(a) * 90;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={200} ry={90} fill="none" stroke={anti ? ANTI : PAPER} strokeWidth={3} strokeDasharray="10 8" />
      <circle cx={x} cy={y} r={44} fill={anti ? "#6E9AD6" : RED} stroke={INK} strokeWidth={3} />
      <Label x={x} y={y + 16} text={anti ? "−" : "+"} size={60} fill={PAPER} />
      <circle cx={ex} cy={ey} r={20} fill={anti ? RED : "#6E9AD6"} stroke={INK} strokeWidth={3} />
      <Label x={ex} y={ey + 10} text={anti ? "+" : "−"} size={34} fill={PAPER} />
    </g>
  );
};
const S04: React.FC<SP> = ({ t }) => {
  const c2 = 264;
  return (
    <Svg t={t}>
      <Space />
      <Atom x={520} y={560} t={t} />
      <line x1={960} y1={200} x2={960} y2={900} stroke={PAPER} strokeWidth={4} strokeDasharray="14 10" />
      <Atom x={1400} y={560} t={t} anti />
      <Label x={520} y={330} text="matter" size={66} fill={PAPER} />
      <Label x={1400} y={330} text="ANTImatter" size={66} fill={ANTI} />
      <Pop t={t} from={40} x={960} y={230} text="same mass · opposite charge" size={56} fill="#FFE14D" />
      {t > c2 ? <Pop t={t} from={c2} x={960} y={850} text="predicted 1928 · found 1932" size={60} fill="#FFE14D" /> : null}
    </Svg>
  );
};

// ============ 5. ANNIHILATION ============
const S05: React.FC<SP> = ({ t, d }) => {
  const c2 = 189;
  const hit = 0.32 * d;
  const k = ip(t, [0.1 * d, hit], [0, 1], Easing.in(Easing.quad));
  if (t < c2) {
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <Space />
          {t < hit ? (
            <g>
              <circle cx={lerp(300, 930, k)} cy={540} r={50} fill="#B8BCC6" stroke={PAPER} strokeWidth={4} />
              <circle cx={lerp(1620, 990, k)} cy={540} r={50} fill={ANTI} stroke={PAPER} strokeWidth={4} />
            </g>
          ) : (
            <g>
              <Glow id="ann" cx={960} cy={540} r={ip(t, [hit, hit + 30], [60, 400])} color="#FFF4D6" intensity={ip(t, [hit, hit + 60], [1, 0.4])} />
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2;
                const rr = (t - hit) * 10;
                return <path key={i} d={`M ${960 + Math.cos(a) * rr * 0.4} ${540 + Math.sin(a) * rr * 0.4} L ${960 + Math.cos(a) * rr} ${540 + Math.sin(a) * rr}`} stroke="#F2C14E" strokeWidth={5} />;
              })}
            </g>
          )}
          <Pop t={t} from={hit + 10} x={960} y={250} text="E = mc²" size={110} fill="#FFE14D" />
          <Pop t={t} from={hit + 40} x={960} y={850} text="both vanish into pure energy" size={56} fill={PAPER} />
        </Svg>
        <At from={hit}>
          <Flash />
        </At>
      </AbsoluteFill>
    );
  }
  return (
    <Svg t={t}>
      <Space />
      <rect x={560} y={480} width={70} height={70} fill={ANTI} stroke={PAPER} strokeWidth={4} />
      <Label x={595} y={620} text="1 gram" size={56} fill={PAPER} />
      <Label x={800} y={540} text="=" size={90} fill={PAPER} />
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={ip(t, [c2 + 20 + i * 15, c2 + 30 + i * 15], [0, 1])}>
          <ellipse cx={1050 + i * 220} cy={500} rx={90} ry={50} fill="#E6876A" stroke={INK} strokeWidth={3} />
          <rect x={1030 + i * 220} y={540} width={40} height={110} fill="#E6876A" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <Pop t={t} from={c2 + 70} x={1270} y={760} text="3 × Hiroshima" size={70} fill={RED} />
    </Svg>
  );
};

// ============ 6. STAKES ============
const S06: React.FC<SP> = ({ t, d }) => {
  const c2 = 52;
  const g = ip(t, [c2 + 20, c2 + 0.5 * (d - c2)], [0, 1], ease);
  return (
    <Svg t={t}>
      <Space />
      <Hero t={t} x={360} y={GROUND} brow={0.6} mouth={-0.2} />
      <Glow id="st" cx={360} cy={GROUND - 160} r={220} color={ANTI} intensity={0.5} />
      <Pop t={t} from={10} x={360} y={GROUND - 380} text="70 kg" size={66} fill={ANTI} />
      <rect x={820} y={GROUND - 12} width={160} height={12} fill="#B8BCC6" stroke={PAPER} strokeWidth={2} />
      <Label x={900} y={GROUND + 60} text="biggest bomb ever" size={40} fill={PAPER} />
      <rect x={1300} y={GROUND - 720 * g} width={160} height={720 * g} fill={RED} stroke={PAPER} strokeWidth={3} />
      <Label x={1380} y={GROUND + 60} text="YOU" size={56} fill={RED} />
      {g > 0.95 ? <Pop t={t} from={c2 + 0.5 * (d - c2)} x={1600} y={300} text="× 60" size={110} fill="#FFE14D" /> : null}
    </Svg>
  );
};

// ============ 7. CAN'T BREATHE ============
const S07: React.FC<SP> = ({ t, d }) => {
  const c2 = 196;
  const c3 = 336;
  const drops = Math.max(0, Math.floor((t - c3) / 20));
  return (
    <Svg t={t}>
      <Lab />
      <Bubble t={t} />
      <Floater t={t} x={BX} brow={0.9} mouth={-0.3} squash={1.05} flush={t < c3 ? 0.7 : 0.2} eyesClosed={t > 30 && t < c2} />
      {t < c2 ? <Pop t={t} from={20} x={BX} y={BY - BR - 40} text="can't breathe!" size={60} fill={RED} /> : null}
      {t > c2 ? (
        <g>
          <rect x={160} y={GROUND - 380} width={300} height={380} fill="#C9C2B2" stroke={INK} strokeWidth={4} />
          <circle cx={310} cy={GROUND - 260} r={60} fill="#3A3A44" stroke={INK} strokeWidth={3} />
          <path d={`M 460 ${GROUND - 300} Q 640 ${GROUND - 300} ${glassL + 20} ${BY + 60}`} stroke={INK} strokeWidth={14} fill="none" />
          <path d={`M 460 ${GROUND - 300} Q 640 ${GROUND - 300} ${glassL + 20} ${BY + 60}`} stroke="#9CC3E6" strokeWidth={8} fill="none" />
          <Label x={310} y={GROUND - 420} text="ANTI-AIR" size={60} fill={ANTI} />
        </g>
      ) : null}
      {t > c3 ? <Label x={560} y={250} text={`x${drops + 1} anti-atoms`} size={64} fill={ANTI} /> : null}
      {void d}
    </Svg>
  );
};

// ============ 8. THE COST ============
const S08: React.FC<SP> = ({ t }) => {
  const c2 = 176;
  return (
    <Svg t={t}>
      <Lab />
      <path d="M 380 420 L 380 760 Q 380 800 420 800 L 620 800 Q 660 800 660 760 L 660 420" fill="#DCEBF2" opacity={0.6} stroke={INK} strokeWidth={5} />
      <rect x={360} y={390} width={320} height={40} rx={8} fill="#B8BCC6" stroke={INK} strokeWidth={4} />
      <circle cx={520} cy={760} r={3} fill={ANTI} />
      <circle cx={520} cy={760} r={26} fill="none" stroke={RED} strokeWidth={3} strokeDasharray="6 5" />
      <Label x={520} y={320} text="all antimatter EVER made" size={50} />
      <Pop t={t} from={50} x={520} y={890} text="a few billionths of a gram" size={50} fill={RED} />
      {t > c2 ? (
        <g transform={`rotate(-4 1350 520)`}>
          <path d="M 900 440 L 1800 440 L 1800 600 L 900 600 L 850 520 Z" fill="#F2C14E" stroke={INK} strokeWidth={5} opacity={ip(t, [c2, c2 + 8], [0, 1])} />
          <circle cx={900} cy={520} r={14} fill={PAPER} stroke={INK} strokeWidth={3} opacity={ip(t, [c2, c2 + 8], [0, 1])} />
          <Pop t={t} from={c2 + 4} x={1340} y={545} text="$62,500,000,000,000" size={70} fill={INK} />
          <Pop t={t} from={c2 + 30} x={1340} y={680} text="per GRAM (NASA estimate)" size={50} fill={RED} />
        </g>
      ) : null}
    </Svg>
  );
};

// ============ 9. LIGHT ============
const Lamp: React.FC<{ x: number; y: number; rot?: number; on?: number }> = ({ x, y, rot = 0, on = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M -50 -40 L 50 -40 L 80 40 L -80 40 Z" fill="#F2C14E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-12} y={-120} width={24} height={80} fill="#B8BCC6" stroke={INK} strokeWidth={3} />
    {on > 0 ? <ellipse cx={0} cy={40} rx={60} ry={12} fill="#FFF4D6" opacity={on} /> : null}
  </g>
);
const Beam: React.FC<{ x1: number; y1: number; x2: number; y2: number; w: number; k: number }> = ({ x1, y1, x2, y2, w, k }) => {
  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
  const dx = Math.cos(a) * w;
  const dy = Math.sin(a) * w;
  return <path d={`M ${x1} ${y1} L ${x2 + dx} ${y2 + dy} L ${x2 - dx} ${y2 - dy} Z`} fill="#F2C14E" opacity={0.3 * k} />;
};
const S09: React.FC<SP> = ({ t, d }) => {
  const c3 = 346;
  if (t < c3) {
    const on = ip(t, [5, 15], [0, 1]);
    return (
      <Svg t={t}>
        <Lab />
        <Bubble t={t} />
        <Beam x1={500} y1={300} x2={BX} y2={BY} w={180} k={on} />
        <Lamp x={500} y={300} rot={-110} on={on} />
        <Floater t={t} x={BX} brow={-0.3} mouth={0.7} eyesClosed={t > 0.4 * c3} />
        <Glow id="warm" cx={BX} cy={BY} r={260} color="#F2B33D" intensity={0.4 * on} />
        <Pop t={t} from={30} x={560} y={560} text="light = its OWN antiparticle" size={54} fill="#B07A10" />
        <Pop t={t} from={0.5 * c3} x={560} y={650} text="touches both worlds" size={54} />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <Lab />
      <circle cx={960} cy={520} r={250} fill="#ECE5D6" stroke={INK} strokeWidth={6} />
      <circle cx={960} cy={520} r={150} fill="#E9E6DE" stroke={INK} strokeWidth={4} />
      <rect x={560} y={600} width={800} height={50} rx={10} fill="#B8BCC6" stroke={INK} strokeWidth={4} />
      <Character x={960} y={640} t={t} scale={0.55} tint="#9CC3A6" pose="lie" eyesClosed />
      <Pop t={t} from={c3 + 10} x={960} y={220} text="hospital PET scan = antimatter (REAL)" size={56} fill={RED} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={940 + Math.cos(i + t * 0.1) * 40} cy={580 + Math.sin(i * 2 + t * 0.1) * 20} r={6} fill={ANTI} opacity={Math.max(0, Math.sin(t * 0.3 + i))} />
      ))}
      {void d}
    </Svg>
  );
};

// ============ 10. WHITEBOARDS & GRAVITY ============
const S10: React.FC<SP> = ({ t, d }) => {
  const c2 = 139;
  if (t < c2) {
    return (
      <Svg t={t}>
        <Lab />
        <Bubble t={t} />
        <Floater t={t} x={BX + 40} brow={-0.2} mouth={0.6} hands={[null, [glassL + 120, BY - 40]]} />
        <path d={`M ${glassL + 70} ${BY - 60} q 10 -14 20 0 q 10 14 20 0 M ${glassL + 70} ${BY - 10} l 0 -30 m 0 15 l 20 0 m 0 -15 l 0 30`} stroke={ANTI} strokeWidth={5} fill="none" opacity={ip(t, [0.4 * c2, 0.6 * c2], [0, 1])} />
        <Mum t={t} x={MUMX - 120} mouth={0.5} mouthOpen={0.3 + 0.3 * Math.sin(t * 0.6)} hands={[null, [MUMX + 40, GROUND - 330]]} />
        <Whiteboard x={MUMX + 80} y={GROUND - 340} w={260} h={170} lines={["HI!", "CAN YOU", "HEAR ME?"]} reveal={ip(t, [10, 60], [0, 1])} />
        <Label x={MUMX - 120} y={250} text="(no sound in a vacuum)" size={46} opacity={ip(t, [0.3 * c2, 0.4 * c2], [0, 1])} />
      </Svg>
    );
  }
  const fall = ip(t, [c2 + 40, c2 + 70], [0, 1], Easing.in(Easing.quad));
  return (
    <Svg t={t}>
      <Lab />
      <Bubble t={t} />
      <Floater t={t} x={BX} brow={-0.3} mouth={0.3} hands={[null, [BX + 90, BY - 60]]} />
      <g transform={`translate(${BX + 90} ${lerp(BY - 50, BY + BR - 40, fall)})`}>
        <ellipse cx={0} cy={0} rx={22} ry={10} fill="none" stroke={RED} strokeWidth={8} />
      </g>
      <Pop t={t} from={c2 + 75} x={480} y={300} text="antimatter falls DOWN" size={64} fill={RED} />
      <Pop t={t} from={c2 + 110} x={480} y={390} text="(proved at CERN, 2023)" size={50} />
      {void d}
    </Svg>
  );
};

// ============ 11. DUST ============
const S11: React.FC<SP> = ({ t, d }) => {
  const c2 = 111;
  const hit = 0.42 * d;
  const k = ip(t, [0, hit], [0, 1]);
  const armX = BX - 70;
  const armY = BY;
  return (
    <AbsoluteFill>
      <PushIn k={ip(t, [0, d], [1, 1.25])} ox={armX} oy={armY}>
        <Svg t={t}>
          <Lab />
          <Bubble t={t} alarm={t > hit ? 1 : 0} />
          <Floater t={t} x={BX} brow={t > hit ? 1 : 0} mouth={t > hit ? -0.4 : 0.2} mouthOpen={t > hit ? 0.6 : 0} />
          {t < hit ? <circle cx={lerp(glassL - 120, armX, k) + Math.sin(t * 0.3) * 12} cy={lerp(BY - 200, armY, k)} r={5} fill="#8E8A86" /> : null}
          {t >= hit ? (
            <g>
              <Glow id="dust" cx={armX} cy={armY} r={ip(t, [hit, hit + 20], [120, 30])} color="#FFF4D6" intensity={ip(t, [hit, hit + 30], [1, 0])} />
              <path d={`M ${armX} ${armY - 50} L ${armX + 12} ${armY - 12} L ${armX + 50} ${armY} L ${armX + 12} ${armY + 12} L ${armX} ${armY + 50} L ${armX - 12} ${armY + 12} L ${armX - 50} ${armY} L ${armX - 12} ${armY - 12} Z`} fill="#FFF4D6" stroke="#F2C14E" strokeWidth={3} opacity={ip(t, [hit, hit + 25], [1, 0])} />
            </g>
          ) : null}
          {t < hit ? <Label x={glassL - 120} y={BY - 240} text="1 speck of dust" size={48} opacity={ip(t, [10, 20], [0, 1])} /> : null}
          <Pop t={t} from={hit + 6} x={armX - 260} y={armY - 120} text="POP!" size={90} fill={RED} rot={-8} />
          <Pop t={t} from={hit + 40} x={480} y={720} text="= a firecracker" size={60} fill={RED} />
        </Svg>
      </PushIn>
      <At from={hit}>
        <Flash />
      </At>
      {void c2}
    </AbsoluteFill>
  );
};

// ============ 12. HUNGER ============
const S12: React.FC<SP> = ({ t, d }) => {
  const c2 = 186;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Lab />
        <Bubble t={t} />
        <Floater t={t} x={BX} brow={0.9} mouth={-0.5} sparkle={0.5} />
        <Pop t={t} from={20} x={640} y={250} text="anti-food: impossible" size={56} fill={RED} />
        <Shadow t={t} x={330} s={ip(t, [0, d], [1.2, 1.9])} facing={1} />
      </Svg>
      <SText text="You'll never touch anyone again." from={c2 - 4} dur={d - c2 + 4} x={560} y={120} />
    </AbsoluteFill>
  );
};

// ============ 13. LOW POINT ============
const S13: React.FC<SP> = ({ t, d }) => {
  const c3 = 368;
  if (t < c3) {
    return (
      <PushIn k={ip(t, [0, c3], [1, 1.5])} ox={glassL + 20} oy={BY}>
        <Svg t={t}>
          <Lab night={0.6} />
          <Bubble t={t} />
          <Floater t={t} x={BX - 60} brow={0.9} mouth={-0.4} hands={[null, [glassL + 34, BY + 10]]} sparkle={0.6} />
          <Mum t={t} x={MUMX + 100} brow={0.9} mouth={-0.4} hands={[null, [glassL + 6, BY + 10]]} />
          <Shadow t={t} x={1720} s={ip(t, [0, c3], [1.9, 2.4])} />
          <Pop t={t} from={0.45 * c3} x={700} y={330} text="1 cm of glass + nothing" size={52} fill={PAPER} />
        </Svg>
      </PushIn>
    );
  }
  return (
    <Svg t={t}>
      <Lab night={0.75} />
      <Bubble t={t} />
      <Floater t={t} x={BX} brow={0.6} mouth={-0.2} eyesClosed sparkle={0.5} />
      <Mum t={t} x={MUMX} pose="lie" eyesClosed y={GROUND - 10} />
      <Label x={MUMX} y={GROUND - 200} text="z" size={50} fill={PAPER} opacity={0.5 + 0.5 * Math.sin(t * 0.1)} />
      <Pop t={t} from={c3 + 20} x={MUMX} y={300} text="she never went home" size={54} fill={PAPER} />
      {void d}
    </Svg>
  );
};

// ============ 14. WHY DOES ANYTHING EXIST? ============
const S14: React.FC<SP> = ({ t, d }) => {
  const c2 = 124;
  if (t < c2) {
    return (
      <Svg t={t}>
        <Lab />
        <Mum t={t} x={200} hands={[null, [360, GROUND - 360]]} mouth={0} />
        <Whiteboard x={570} y={GROUND - 380} w={400} h={250} lines={["WHY DOES", "ANYTHING", "EXIST?"]} reveal={ip(t, [5, 0.8 * c2], [0, 1])} />
        <Bubble t={t} />
        <Floater t={t} x={BX + 20} brow={0.4} mouth={0} />
      </Svg>
    );
  }
  const k = ip(t, [c2 + 20, c2 + 0.6 * (d - c2)], [0, 1]);
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Space />
        <Glow id="bb" cx={960} cy={560} r={ip(t, [c2, c2 + 30], [40, 500])} color="#FFF4D6" intensity={ip(t, [c2, c2 + 60], [1, 0.25])} />
        {Array.from({ length: 30 }, (_, i) => {
          const a = i * 2.4;
          const rr = 120 + ((i * 53) % 280);
          const alive = i === 7 ? 1 : 1 - ip(k, [i / 30 - 0.05, i / 30 + 0.05], [0, 1]);
          if (alive <= 0) return null;
          return (
            <g key={i} opacity={alive}>
              <circle cx={960 + Math.cos(a) * rr - 14} cy={560 + Math.sin(a) * rr * 0.7} r={10} fill="#B8BCC6" />
              {i !== 7 ? <circle cx={960 + Math.cos(a) * rr + 14} cy={560 + Math.sin(a) * rr * 0.7} r={10} fill={ANTI} /> : null}
            </g>
          );
        })}
        <Pop t={t} from={c2 + 10} x={960} y={200} text="BIG BANG: equal matter + antimatter" size={56} fill={PAPER} />
        {k >= 1 ? <Pop t={t} from={c2 + 0.6 * (d - c2)} x={960} y={900} text="1 in a billion survived = US" size={64} fill="#FFE14D" /> : null}
      </Svg>
    </AbsoluteFill>
  );
};

// ============ 15. TEST ME ============
const S15: React.FC<SP> = ({ t, d }) => {
  const c2 = 136;
  return (
    <Svg t={t}>
      <Lab />
      <Bubble t={t} />
      <Floater t={t} x={BX} brow={-0.6} mouth={0.8} hands={[null, [glassL + 140, BY - 60]]} />
      <path d={`M ${glassL + 60} ${BY - 110} l 40 0 m -20 0 l 0 50 M ${glassL + 120} ${BY - 110} l 0 50 m 0 -50 l 28 0 m -28 25 l 22 0 m -22 25 l 28 0`} stroke={ANTI} strokeWidth={5} fill="none" opacity={ip(t, [0.25 * d, 0.45 * d], [0, 1])} />
      <Label x={480} y={400} text="TEST ME" size={70} fill={ANTI} opacity={ip(t, [0.45 * d, 0.5 * d], [0, 1])} />
      <Pop t={t} from={20} x={480} y={300} text="biggest antimatter EVER" size={56} fill={RED} />
      <Mum t={t} x={MUMX - 40} brow={-0.3} mouth={0.7} />
      <Shadow t={t} x={1720} s={ip(t, [c2, d], [1.4, 0.8])} k={ip(t, [c2, d], [0.7, 0.3])} />
    </Svg>
  );
};

// ============ 16. EXPERIMENTS ============
const Spectrum: React.FC<{ x: number; y: number; label: string; color: string }> = ({ x, y, label, color }) => (
  <g>
    <rect x={x - 300} y={y} width={600} height={90} fill="#0B0D1A" stroke={INK} strokeWidth={4} />
    {[
      [0.18, "#D6455D"],
      [0.62, "#5FC8E8"],
      [0.72, "#6A6AE8"],
      [0.78, "#8A4AE0"],
    ].map(([k, c], i) => (
      <rect key={i} x={x - 300 + 600 * (k as number)} y={y + 6} width={10} height={78} fill={c as string} />
    ))}
    <Label x={x - 320} y={y + 60} text={label} size={48} anchor="end" fill={color} />
  </g>
);
const S16: React.FC<SP> = ({ t, d }) => {
  const c2 = 233;
  const c3 = 364;
  if (t < c2) {
    return (
      <Svg t={t}>
        <Lab />
        <Spectrum x={1150} y={320} label="hydrogen" color={INK} />
        <g opacity={ip(t, [40, 60], [0, 1])}>
          <Spectrum x={1150} y={470} label="ANTI-hydrogen" color={ANTI} />
        </g>
        <Pop t={t} from={90} x={1150} y={680} text="IDENTICAL ✓ (real measurement)" size={60} fill="#3F8F5A" />
      </Svg>
    );
  }
  const n = Math.round(ip(t, [c2, d], [1, 214]));
  return (
    <Svg t={t}>
      <Lab />
      <Bubble t={t} />
      <Floater t={t} x={BX} brow={-0.4} mouth={0.5} />
      <rect x={160} y={300} width={500} height={360} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
      <path d={`M 190 620 ${Array.from({ length: 10 }, (_, i) => `L ${190 + i * 48} ${620 - 30 * i * ip(t, [c2, d], [0, 1]) - Math.sin(i) * 20}`).join(" ")}`} stroke={ANTI} strokeWidth={5} fill="none" />
      <Label x={410} y={280} text={`test #${n}`} size={56} />
      {t > c3 ? <Pop t={t} from={c3} x={410} y={740} text="closer to the answer…" size={52} fill={VIOLET} /> : null}
    </Svg>
  );
};

// ============ 17. THE BANANA ============
const S17: React.FC<SP> = ({ t, d }) => {
  const c2 = 116;
  const bx = MUMX + 170;
  const by = GROUND - 190;
  return (
    <PushIn k={ip(t, [c2, c2 + 40], [1, 1.7], ease)} ox={bx} oy={by}>
      <Svg t={t}>
        <Lab />
        <Bubble t={t} />
        <Floater t={t} x={BX} brow={0} mouth={0.3} />
        <Mum t={t} x={MUMX} brow={t > c2 ? 0.8 : -0.2} mouth={t > c2 ? 0 : 0.5} mouthOpen={t > c2 ? 0.4 : 0} hands={[null, [bx - 30, by + 30]]} />
        <Banana x={bx} y={by} s={1.4} rot={-20} />
        {t > c2
          ? [0, 1, 2].map((i) => {
              const st = c2 + 50 + i * 70;
              const k = ip(t, [st, st + 10, st + 40], [0, 1, 0]);
              return <Plus key={i} x={bx + 40 + i * 20} y={by - 40 - ip(t, [st, st + 40], [0, 120])} k={k} />;
            })
          : null}
        <Pop t={t} from={c2 + 30} x={bx} y={by - 230} text="BANANAS make antimatter" size={50} fill={RED} />
        <Pop t={t} from={c2 + 0.55 * (d - c2)} x={bx} y={by + 150} text="(REAL: radioactive potassium)" size={36} />
      </Svg>
    </PushIn>
  );
};

// ============ 18. YOUR BODY TOO ============
const S18: React.FC<SP> = ({ t, d }) => {
  const c2 = 134;
  return (
    <Svg t={t}>
      <Lab />
      <Mum t={t} x={760} s={1.6} brow={0.6} mouth={0.2} mouthOpen={0.3} />
      {Array.from({ length: 8 }, (_, i) => {
        const st = 20 + i * 45;
        const k = ip((t - st) % 360, [0, 8, 30], [0, 1, 0]);
        return <Plus key={i} x={700 + ((i * 67) % 160)} y={GROUND - 120 - ((i * 113) % 300)} k={t > st ? k : 0} />;
      })}
      <Pop t={t} from={30} x={1400} y={300} text="every human does it" size={60} />
      <Pop t={t} from={c2 + 10} x={1400} y={400} text="100+ antimatter particles / hour" size={52} fill={RED} />
      <Pop t={t} from={c2 + 0.5 * (d - c2)} x={1400} y={520} text="your whole life" size={66} fill={ANTI} />
    </Svg>
  );
};

// ============ 19. THE MIRROR ============
const S19: React.FC<SP> = ({ t, d }) => {
  const c2 = 127;
  return (
    <Svg t={t}>
      <Lab />
      <Bubble t={t} />
      <Floater t={t} x={BX} brow={-0.6} mouth={1} mouthOpen={0.5} squash={1 + 0.04 * Math.sin(t * 0.8)} />
      <Mum t={t} x={200} mouth={0.9} hands={[null, [360, GROUND - 360]]} />
      <Whiteboard x={570} y={GROUND - 380} w={400} h={240} lines={["WE'RE BOTH", "A LITTLE BIT", "ANTIMATTER"]} reveal={ip(t, [10, 0.7 * d], [0, 1])} color={ANTI} />
      {t > c2 ? <Label x={570} y={300} text="the MIRROR" size={70} fill={VIOLET} opacity={ip(t, [c2, c2 + 10], [0, 1])} /> : null}
    </Svg>
  );
};

// ============ 20. THE LAMP ============
const S20: React.FC<SP> = ({ t, d }) => {
  const c2 = 124;
  const dark = ip(t, [0, 30], [0, 1]);
  const on = ip(t, [c2 - 30, c2 - 15], [0, 1]);
  return (
    <PushIn k={ip(t, [c2, d], [1, 1.12])} ox={glassL} oy={BY}>
      <Svg t={t}>
        <Lab night={dark} />
        <Bubble t={t} />
        <Beam x1={glassL - 40} y1={BY + 30} x2={BX + 40} y2={BY - 20} w={220} k={on} />
        <Glow id="lamp" cx={BX} cy={BY} r={300} color="#F2B33D" intensity={0.7 * on} />
        <Floater t={t} x={BX + 40} brow={-0.5} mouth={0.6} eyesClosed={t > c2 + 40} headRot={-8} hands={[[BX - 60, BY - 20], [BX - 40, BY + 20]]} />
        <Mum t={t} x={MUMX + 60} brow={-0.4} mouth={0.6} hands={[[glassL - 80, BY + 50], [glassL - 40, BY + 40]]} />
        <Lamp x={glassL - 40} y={BY + 30} rot={-90} on={on} />
        {t > c2 ? <Pop t={t} from={c2 + 30} x={BX} y={GROUND + 110} text="the only thing that touches both" size={52} fill="#FFE14D" /> : null}
      </Svg>
    </PushIn>
  );
};

// ============ 21. ENDING ============
const S21: React.FC<SP> = ({ t, d }) => {
  const c3 = 124;
  return (
    <PushIn k={ip(t, [0, d], [1.3, 1.6])} ox={glassL} oy={BY}>
      <Svg t={t}>
        <Lab night={1} />
        <Bubble t={t} />
        <Glow id="end" cx={glassL} cy={BY} r={360} color="#F2B33D" intensity={0.85} />
        <Floater t={t} x={BX - 80} brow={-0.4} mouth={0.7} eyesClosed hands={[null, [glassL + 34, BY]]} />
        <Mum t={t} x={MUMX + 100} brow={-0.4} mouth={0.7} eyesClosed hands={[null, [glassL + 6, BY]]} />
        {t > c3 ? (
          <g>
            <Banana x={MUMX - 160} y={GROUND - 40} s={1} />
            <Plus x={MUMX - 140} y={GROUND - 100 - ip(t, [c3 + 60, c3 + 120], [0, 80])} k={ip(t, [c3 + 60, c3 + 70, c3 + 120], [0, 1, 0])} />
          </g>
        ) : null}
      </Svg>
    </PushIn>
  );
};

// ---------------- HUD ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01],
  ["s02-lab", S02],
  ["s03-flash", S03],
  ["s04-mirror", S04],
  ["s05-touch", S05],
  ["s06-stakes", S06],
  ["s07-breathe", S07],
  ["s08-cost", S08],
  ["s09-light", S09],
  ["s10-signs", S10],
  ["s11-dust", S11],
  ["s12-hunger", S12],
  ["s13-low", S13],
  ["s14-why", S14],
  ["s15-test", S15],
  ["s16-experiment", S16],
  ["s17-banana", S17],
  ["s18-body", S18],
  ["s19-mirror", S19],
  ["s20-lamp", S20],
  ["s21-end", S21],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let day = 30;
  let from = 0;
  for (const [id] of ORDER) {
    if (f >= SC[id].from && META[id].day !== day) {
      day = META[id].day;
      from = SC[id].from;
    }
  }
  const k = spring({ frame: f - from, fps, config: { damping: 8, stiffness: 220 } });
  const showWarn = f < SC["s02-lab"].from || f >= SC["s03-flash"].from + 120;
  const blink = Math.floor(f / 15) % 2 === 0;
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: INK, transformOrigin: "0 50%", letterSpacing: 3, scale: `${1.5 - 0.5 * k}` }}>DAY {day}</div>
      {showWarn ? (
        <div style={{ ...txt, position: "absolute", right: 48, top: BAR + 20, fontSize: 52, color: blink ? RED : "#8A2A3A", display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ width: 26, height: 26, borderRadius: 13, background: blink ? RED : "#5A2A30", border: "3px solid #2A2A2A", display: "inline-block" }} />
          TOUCH = BOOM
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "MIRROR";
const DARK_FROM = SC["s12-hunger"].from;
const DARK_TO = SC["s15-test"].from;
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
        <TitleCard word={WORD} line1="He became the mirror image of everything." line2="Only light could reach him." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const AntimatterBody: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
