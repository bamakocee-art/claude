// "What If You Swallowed a Black Hole?"  —  word: GULP
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Real science: no swallowable black hole is safe (heavy = gravity, light = Hawking explosion) — except the
// micro black holes a collider might make, which would evaporate instantly. Cartoon outcomes only.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { BlackHoleDot, ColliderLab, Defs, EarthCutaway, Glow, Mosquito, Stars } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const BLACKHOLE_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const SPACE = "#0B0D1A";
const HS = 1.15;

type Cue = [number, string, number];
type Meta = { time: string; tl?: string; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { time: "0.000 s", sfx: [[0, "warp", 0.3], [0.1, "pop", 0.4], [0.25, "pop", 0.4], [0.4, "pop", 0.4], [0.6, "slurp", 0.3]] },
  "s02-lab": { time: "—", sfx: [[0.03, "hum", 0.2], [0.2, "slosh", 0.25], [0.4, "slosh", 0.2], [0.55, "pop", 0.35], [0.6, "whoosh", 0.3], [0.75, "whoosh", 0.3]] },
  "s03-glass": { time: "—", sfx: [[0.05, "step", 0.2], [0.15, "click", 0.3], [0.3, "hum", 0.2], [0.33, "zip", 0.4], [0.36, "plop", 0.4], [0.6, "pop", 0.35], [0.7, "whoosh", 0.25]] },
  "s04-gulp": { time: "0.000 s", sfx: [[0.1, "step", 0.2], [0.3, "slurp", 0.5], [0.6, "warp", 0.3]] },
  "s05-freeze": { time: "0.001 s", sfx: [[0.0, "freeze", 0.5], [0.1, "scribble", 0.35], [0.6, "pop", 0.3]] },
  "s06-what": { time: "0.001 s", sfx: [[0.05, "warp", 0.25], [0.2, "whoosh", 0.3], [0.4, "pop", 0.35], [0.7, "boom", 0.25], [0.8, "warp", 0.25]] },
  "s07-sizes": { time: "0.001 s", sfx: [[0.1, "whoosh", 0.3], [0.2, "pop", 0.4], [0.5, "whoosh", 0.3], [0.62, "pop", 0.4], [0.75, "ding", 0.35]] },
  "s08-earth": { time: "0.001 s", tl: "TIMELINE 1", sfx: [[0.03, "warp", 0.4], [0.1, "whoosh", 0.4], [0.2, "rumblevoice", 0.0], [0.3, "crash", 0.3], [0.45, "warp", 0.35], [0.7, "hum", 0.2]] },
  "s09-rewind1": { time: "0.001 s", sfx: [[0.0, "rewind", 0.5]] },
  "s10-everest": { time: "0.001 s", tl: "TIMELINE 2", sfx: [[0.05, "whoosh", 0.3], [0.2, "pop", 0.35], [0.4, "warp", 0.35], [0.45, "crash", 0.3], [0.55, "stretchvoice", 0.0], [0.6, "pop", 0.4], [0.75, "zip", 0.35]] },
  "s11-fall": { time: "0.001 s", tl: "TIMELINE 2", sfx: [[0.05, "whoosh", 0.35], [0.15, "rumblevoice", 0.0], [0.3, "whoosh", 0.3], [0.38, "pop", 0.35], [0.6, "sizzle", 0.25], [0.8, "warp", 0.25]] },
  "s12-rewind2": { time: "0.001 s", sfx: [[0.0, "rewind", 0.5], [0.45, "whoosh", 0.55]] },
  "s13-hawking": { time: "0.001 s", tl: "TIMELINE 3", sfx: [[0.05, "pop", 0.3], [0.2, "sizzle", 0.3], [0.3, "pop", 0.4], [0.62, "pop", 0.35], [0.75, "sizzle", 0.3]] },
  "s14-boom": { time: "0.001 s", tl: "TIMELINE 3", sfx: [[0.05, "sizzle", 0.3], [0.2, "boom", 0.45], [0.22, "hit", 0.35], [0.55, "pop", 0.4], [0.7, "rumblevoice", 0.0]] },
  "s15-low": { time: "0.001 s", sfx: [[0.05, "pop", 0.3], [0.15, "pop", 0.3], [0.25, "pop", 0.3], [0.7, "whoosh", 0.55]] },
  "s16-sign": { time: "0.001 s", sfx: [[0.15, "tick", 0.4], [0.55, "pop", 0.4], [0.7, "ding", 0.3]] },
  "s17-collider": { time: "0.001 s", sfx: [[0.05, "zip", 0.35], [0.1, "zip", 0.35], [0.15, "hit", 0.3], [0.2, "pop", 0.35], [0.55, "pop", 0.35], [0.85, "plop", 0.3]] },
  "s18-cosmic": { time: "0.001 s", sfx: [[0.05, "zip", 0.3], [0.15, "zip", 0.3], [0.3, "pop", 0.35], [0.45, "zip", 0.25], [0.7, "pop", 0.35], [0.85, "warm", 0.2]] },
  "s19-tiny": { time: "0.001 s", sfx: [[0.05, "whoosh", 0.3], [0.3, "sizzle", 0.25], [0.45, "bulbpop", 0.35], [0.6, "pop", 0.35], [0.8, "warm", 0.2]] },
  "s20-unfreeze": { time: "0.002 s", sfx: [[0.02, "rewind", 0.0], [0.03, "splash", 0.3], [0.1, "slurp", 0.4], [0.17, "hiccup", 0.6], [0.2, "chime", 0.2], [0.4, "pop", 0.35], [0.45, "flies", 0.2], [0.7, "warm", 0.2]] },
  "s21-scientist": { time: "0.002 s", sfx: [[0.05, "step", 0.3], [0.1, "step", 0.3], [0.15, "step", 0.3], [0.2, "gasp", 0.25], [0.65, "pop", 0.3], [0.8, "boing", 0.2]] },
  "s22-end": { time: "—", sfx: [[0.05, "chirp", 0.2], ...[0.1, 0.2, 0.3, 0.4].map((x) => [x, "step", 0.15] as Cue), [0.6, "chime", 0.2], [0.75, "warm", 0.22]] },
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
  opacity?: number;
  rot?: number;
};
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? HS} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} squash={p.squash} squat={p.squat} eyesClosed={p.eyesClosed} opacity={p.opacity} rot={p.rot} item="goggles" />
);
const Shadow: React.FC<{ t: number; x: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={facing} />
  </g>
);
// a drinking glass with water; children drawn inside the water
const Glass: React.FC<{ x: number; y: number; s?: number; tilt?: number; level?: number; children?: React.ReactNode }> = ({ x, y, s = 1, tilt = 0, level = 0.7, children }) => {
  const h = 160;
  const wy = -h * level;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <path d={`M -56 ${wy} L 56 ${wy} L 48 0 L -48 0 Z`} fill="#BFD8F0" opacity={0.8} />
      {children}
      <path d={`M -60 ${-h} L 60 ${-h} L 48 0 L -48 0 Z`} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M -44 ${-h + 20} L -36 -20`} stroke="#FBFAF6" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
    </g>
  );
};
const Mop: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <line x1={0} y1={0} x2={0} y2={300} stroke="#B98C52" strokeWidth={10} strokeLinecap="round" />
    <line x1={0} y1={0} x2={0} y2={300} stroke={INK} strokeWidth={2} opacity={0.4} />
    <path d="M -40 300 L 40 300 L 52 340 L -52 340 Z" fill="#ECE5D6" stroke={INK} strokeWidth={3} />
    {[-40, -20, 0, 20, 40].map((k) => (
      <line key={k} x1={k} y1={340} x2={k * 1.2} y2={370} stroke={INK} strokeWidth={3} />
    ))}
  </g>
);
const Chair: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -50 0 L -50 -90 M 50 0 L 50 -90 M -50 -90 L 60 -90 M 50 -90 L 50 -200 Q 50 -214 36 -214 L 30 -214" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
    <rect x={-58} y={-100} width={120} height={18} rx={6} fill="#6E9AD6" stroke={INK} strokeWidth={3} />
  </g>
);
// VHS rewind overlay: shaky scanlines, a ◀◀ badge
const RewindFX: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }} opacity={k}>
    <rect x={0} y={0} width={W} height={H} fill="#2A2A40" opacity={0.18} />
    {Array.from({ length: 6 }, (_, i) => {
      const y = ((t * 37 + i * 190) % (H - 2 * BAR)) + BAR;
      return <rect key={i} x={0} y={y} width={W} height={10 + (i % 3) * 8} fill="#FBFAF6" opacity={0.35} />;
    })}
    <g transform={`translate(${W - 330} ${BAR + 130})`}>
      <path d="M 0 0 L -50 30 L 0 60 Z M 50 0 L 0 30 L 50 60 Z" fill="#FBFAF6" stroke={INK} strokeWidth={3} />
      <text x={70} y={48} fontFamily="Caveat" fontWeight={700} fontSize={64} fill="#FBFAF6" stroke={INK} strokeWidth={8} paintOrder="stroke">
        REWIND
      </text>
    </g>
  </svg>
);
// pause badge drawn in pencil
const PauseBadge: React.FC<{ k: number }> = ({ k }) => (
  <g opacity={k} transform={`translate(${W / 2} 420) scale(${0.6 + 0.4 * k})`}>
    <circle cx={0} cy={0} r={130} fill="none" stroke={VIOLET} strokeWidth={8} strokeDasharray={`${816 * k} 1000`} />
    <rect x={-50} y={-60} width={34} height={120} rx={8} fill={VIOLET} />
    <rect x={16} y={-60} width={34} height={120} rx={8} fill={VIOLET} />
  </g>
);
// frozen water droplets hanging in the air
const Droplets: React.FC<{ x: number; y: number; fall?: number }> = ({ x, y, fall = 0 }) => (
  <g>
    {[
      [-60, -40, 10],
      [-20, -90, 14],
      [30, -60, 9],
      [70, -110, 12],
      [10, -140, 7],
      [-90, -120, 8],
    ].map(([dx, dy, r], i) => (
      <path key={i} d={`M ${x + dx} ${y + dy + fall * (400 + i * 40) - r * 1.6} q ${r} ${r * 1.6} 0 ${r * 2.6} q ${-r} ${-r} 0 ${-r * 2.6} Z`} fill="#BFD8F0" stroke={INK} strokeWidth={2.5} />
    ))}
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
type SP = { t: number; d: number };
const BELLY = (x: number, s = HS): [number, number] => [x + 6 * s, GROUND - 88 * s];
const Space: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill={SPACE} />
    <Stars t={t} />
  </g>
);

// ============ 1. HOOK ============
const S01: React.FC<SP> = ({ t, d }) => {
  const c2 = 75;
  const lift = ip(t, [0.55 * d, d], [0, 1], ease);
  const hs = 2.4;
  const hx = 700;
  return (
    <PushIn k={ip(t, [0, d], [1, 1.1])} ox={1150} oy={560}>
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill="#E8E4DA" />
        {t > c2 ? <Hero t={t} x={hx} y={GROUND + 520} scale={hs} brow={0.3} mouth={0.2} hands={[null, [lerp(1150, 1000, lift), lerp(760, 560, lift)]]} /> : null}
        <Glass x={t > c2 ? lerp(1150, 1000, lift) : 960} y={t > c2 ? lerp(800, 600, lift) : 780} s={t > c2 ? 1.7 : 3.2} tilt={-20 * lift}>
          <BlackHoleDot x={0} y={-60} t={t} r={10} />
        </Glass>
        <Pop t={t} from={c2 + 0.1 * (d - c2)} x={360} y={240} text="EXPLODE?" size={70} fill={RED} rot={-4} />
        <Pop t={t} from={c2 + 0.25 * (d - c2)} x={960} y={200} text="CRUSHED?" size={70} fill={RED} />
        <Pop t={t} from={c2 + 0.4 * (d - c2)} x={1560} y={240} text="SWALLOW EARTH?" size={70} fill={RED} rot={4} />
        {t < c2 ? <Label x={960} y={260} text="a black hole" size={80} opacity={ip(t, [10, 20], [0, 1])} /> : null}
      </Svg>
    </PushIn>
  );
};

// ============ 2. THE LAB ============
const S02: React.FC<SP> = ({ t, d }) => {
  const c2 = 253;
  const mop = Math.sin(t * 0.15) * 10;
  const pipeY = GROUND - 250;
  return (
    <Svg t={t}>
      <ColliderLab t={t} />
      <Hero t={t} x={ip(t, [0, c2], [500, 820])} brow={0.5} mouth={0.1} hands={[[ip(t, [0, c2], [600, 920]) + mop, GROUND - 250], [ip(t, [0, c2], [620, 940]) + mop, GROUND - 180]]} />
      <Mop x={ip(t, [0, c2], [610, 930]) + mop} y={GROUND - 330} rot={-12 + mop * 0.6} />
      <Pop t={t} from={0.12 * d} x={820} y={300} text="new red goggles" size={54} fill={RED} until={c2} />
      <Pop t={t} from={0.3 * d} x={820} y={380} text="job: DON'T TOUCH ANYTHING" size={54} until={c2} />
      {t > c2
        ? [0, 1].map((i) => {
            const k = ((t - c2) * 0.04 + i * 0.5) % 1;
            const px = i ? W - k * W : k * W;
            return (
              <g key={i}>
                <line x1={px - (i ? -120 : 120)} y1={pipeY} x2={px} y2={pipeY} stroke="#F2B33D" strokeWidth={6} opacity={0.8} />
                <circle cx={px} cy={pipeY} r={10} fill="#FFF4D6" stroke="#F2B33D" strokeWidth={4} />
              </g>
            );
          })
        : null}
      <Pop t={t} from={c2 + 10} x={960} y={300} text="17 miles of tunnel" size={66} />
      <Pop t={t} from={c2 + 0.45 * (d - c2)} x={960} y={390} text="99.999999% the speed of light" size={54} fill={RED} />
    </Svg>
  );
};

// ============ 3. THE GLASS ============
const CONSOLE_X = 820;
const Console: React.FC = () => (
  <g>
    <rect x={CONSOLE_X - 160} y={GROUND - 200} width={320} height={200} fill="#C9C2B2" stroke={INK} strokeWidth={4} />
    <rect x={CONSOLE_X - 130} y={GROUND - 180} width={160} height={70} fill="#3A3A44" stroke={INK} strokeWidth={3} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={CONSOLE_X + 60 + i * 30} cy={GROUND - 150} r={9} fill={["#D6455D", "#F2C14E", "#3F8F5A"][i]} stroke={INK} strokeWidth={2} />
    ))}
  </g>
);
const S03: React.FC<SP> = ({ t }) => {
  const c2 = 123;
  const c3 = 277;
  const drop = ip(t, [c2 + 8, c2 + 30], [0, 1], Easing.in(Easing.quad));
  const pipeY = GROUND - 250;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <ColliderLab t={t} flash={ip(t, [c2, c2 + 3, c2 + 10], [0, 1, 0])} />
        <Console />
        <Glass x={CONSOLE_X + 100} y={GROUND - 200} s={0.55}>
          {drop >= 1 ? <BlackHoleDot x={0} y={-50} t={t} r={6} disc={false} /> : null}
        </Glass>
        {drop > 0 && drop < 1 ? <circle cx={lerp(1000, CONSOLE_X + 100, drop)} cy={lerp(pipeY, GROUND - 230, drop)} r={6} fill="#05050A" /> : null}
        <Hero t={t} x={ip(t, [0, c2], [CONSOLE_X - 20, -200])} pose="walk" walkPhase={t * 0.3} facing={-1} brow={-0.3} mouth={0.6} />
        {t > c2 + 30 && t < c3 ? <circle cx={CONSOLE_X + 100} cy={GROUND - 250} r={60} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="12 8" /> : null}
        {t > c3 ? (
          <g>
            {Array.from({ length: 8 }, (_, i) => (
              <circle key={i} cx={(((t - c3) * 30 + i * 260) % W)} cy={pipeY} r={7} fill="#FFF4D6" stroke="#F2B33D" strokeWidth={3} />
            ))}
          </g>
        ) : null}
        <Pop t={t} from={c3 + 10} x={960} y={330} text="40 MILLION collisions / second" size={60} fill={RED} />
      </Svg>
      <At from={c2}>
        <SpeedLines cx={1000} cy={pipeY} />
      </At>
    </AbsoluteFill>
  );
};

// ============ 4. GULP ============
const S04: React.FC<SP> = ({ t, d }) => {
  const s = 2.6;
  const hx = 820;
  const sip = ip(t, [0.15 * d, 0.45 * d], [0, 1], ease);
  const slide = ip(t, [0.45 * d, 0.85 * d], [0, 1], ease);
  const mouthY = GROUND + 520 - 212 * s + 30 * s;
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#E8E4DA" />
      <Hero t={t} x={hx} y={GROUND + 520} scale={s} brow={-0.2} mouth={0.2} eyesClosed={sip > 0.5} hands={[null, [hx + 260, mouthY + 40]]} />
      <Glass x={hx + 210} y={mouthY + 120} s={1.4} tilt={-60 * sip} level={0.7 - 0.4 * sip}>
        {slide <= 0 ? <BlackHoleDot x={0} y={-40} t={t} r={8} disc={false} /> : null}
      </Glass>
      {slide > 0 ? <BlackHoleDot x={hx + 30} y={lerp(mouthY, mouthY + 400, slide)} t={t} r={10} disc={false} /> : null}
      {slide > 0 ? <path d={`M ${hx + 30} ${mouthY} L ${hx + 30} ${lerp(mouthY, mouthY + 400, slide)}`} stroke={INK} strokeWidth={3} strokeDasharray="8 8" opacity={0.5} /> : null}
      <Pop t={t} from={0.3 * d} x={1450} y={300} text="GULP" size={110} fill={RED} rot={-6} />
    </Svg>
  );
};

// ============ 5. FREEZE ============
const FrozenHero: React.FC<{ t: number; x?: number; dot?: number; hot?: number; scale?: number }> = ({ t, x = 760, dot = 0, hot = 0, scale = HS }) => {
  const [bx, by] = BELLY(x, scale);
  return (
    <g>
      <Hero t={0} x={x} scale={scale} brow={0.6} mouth={0} mouthOpen={0.3} hands={[null, [x + 100 * scale, GROUND - 220 * scale]]} />
      <Glass x={x + 100 * scale} y={GROUND - 180 * scale} s={0.5 * scale} tilt={-50} level={0.3} />
      <Droplets x={x + 120 * scale} y={GROUND - 240 * scale} />
      {dot > 0 ? <BlackHoleDot x={bx} y={by} t={t} r={dot} disc={dot > 8} hot={hot} /> : null}
    </g>
  );
};
const S05: React.FC<SP> = ({ t, d }) => {
  const c3 = 286;
  return (
    <AbsoluteFill style={{ filter: "saturate(0.6)" }}>
      <Svg t={t}>
        <ColliderLab t={0} />
        <Console />
        <FrozenHero t={t} x={760} />
        <PauseBadge k={ip(t, [0, 25], [0, 1])} />
        <Pop t={t} from={0.25 * d} x={960} y={230} text="0.001 seconds in" size={64} fill={VIOLET} until={c3} />
        <Pop t={t} from={0.5 * d} x={1450} y={340} text="HOW HEAVY?" size={80} fill={RED} until={c3} />
        {t > c3 ? <Label x={1100} y={300} text="every way this could go…" size={60} opacity={ip(t, [c3, c3 + 10], [0, 1])} /> : null}
      </Svg>
    </AbsoluteFill>
  );
};

// ============ 6. WHAT IS A BLACK HOLE ============
const S06: React.FC<SP> = ({ t, d }) => {
  const c2 = 197;
  const c3 = 361;
  if (t < c2) {
    const sq = ip(t, [0.1 * d, c2 - 30], [1, 0], ease);
    const r = lerp(30, 300, sq);
    const dark = sq < 0.08;
    return (
      <Svg t={t}>
        <Space t={t} />
        {dark ? <BlackHoleDot x={960} y={540} t={t} r={40} /> : <circle cx={960} cy={540} r={r} fill="#F2C14E" stroke={INK} strokeWidth={4} />}
        {!dark ? <Glow id="sq" cx={960} cy={540} r={r * 1.5} color="#F2B33D" intensity={0.5} /> : null}
        {[0, 1, 2, 3].map((i) => {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          const rr = r + 80;
          return <path key={i} d={`M ${960 + Math.cos(a) * (rr + 120)} ${540 + Math.sin(a) * (rr + 120)} L ${960 + Math.cos(a) * rr} ${540 + Math.sin(a) * rr}`} stroke={PAPER} strokeWidth={8} markerEnd="" opacity={dark ? 0 : 0.8} />;
        })}
        <Label x={960} y={220} text="SQUEEZE" size={80} fill={PAPER} />
      </Svg>
    );
  }
  if (t < c3) {
    const k = ip(t, [c2, c3 - 20], [0, 1]);
    return (
      <Svg t={t}>
        <Space t={t} />
        <BlackHoleDot x={1100} y={540} t={t} r={70} />
        <path d={`M 100 440 Q ${lerp(700, 1000, k)} 430 ${lerp(900, 1060, k)} ${lerp(440, 520, k)}`} stroke="#F2C14E" strokeWidth={8} fill="none" strokeDasharray="20 12" strokeDashoffset={-t * 3} />
        <Label x={500} y={380} text="light" size={60} fill="#F2C14E" />
        <Pop t={t} from={c2 + 60} x={960} y={250} text="not even light escapes" size={70} fill={PAPER} />
      </Svg>
    );
  }
  const col = ip(t, [c3 + 20, d - 20], [0, 1], Easing.in(Easing.quad));
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Space t={t} />
        {col < 1 ? <circle cx={960} cy={540} r={lerp(360, 40, col)} fill="#E6876A" stroke={INK} strokeWidth={4} /> : <BlackHoleDot x={960} y={540} t={t} r={50} />}
        <Pop t={t} from={c3 + 10} x={960} y={200} text="giant star runs out of fuel" size={60} fill={PAPER} />
      </Svg>
      <At from={d - 20}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 7. SIZES ============
const S07: React.FC<SP> = ({ t, d }) => {
  const c2 = 149;
  if (t < c2) {
    const k = ip(t, [0.15 * c2, 0.6 * c2], [0, 1], ease);
    return (
      <Svg t={t}>
        <Space t={t} />
        {k < 1 ? <circle cx={lerp(1300, 1100, k)} cy={540} r={lerp(900, 20, k)} fill="#F2C14E" stroke={INK} strokeWidth={4} /> : <BlackHoleDot x={1100} y={540} t={t} r={26} />}
        <Pop t={t} from={0.1 * c2} x={500} y={300} text="the SUN" size={80} fill="#F2C14E" />
        {k >= 1 ? <Pop t={t} from={0.65 * c2} x={1100} y={420} text="≈ 6 km across" size={70} fill={PAPER} /> : null}
      </Svg>
    );
  }
  const k = ip(t, [c2 + 10, c2 + 0.5 * (d - c2)], [0, 1], ease);
  return (
    <Svg t={t}>
      <Space t={t} />
      {k < 1 ? (
        <g>
          <circle cx={960} cy={540} r={lerp(380, 20, k)} fill="#9CC3E6" stroke={INK} strokeWidth={4} />
          <circle cx={960 - lerp(100, 5, k)} cy={540 - lerp(60, 3, k)} r={lerp(120, 6, k)} fill="#8FB97A" />
        </g>
      ) : (
        <g>
          <BlackHoleDot x={860} y={560} t={t} r={30} />
          <circle cx={1120} cy={560} r={70} fill="#E3C46A" stroke={INK} strokeWidth={4} />
          <circle cx={1120} cy={560} r={52} fill="none" stroke={INK} strokeWidth={2} />
          <Label x={1120} y={680} text="a coin" size={50} fill={PAPER} />
        </g>
      )}
      <Pop t={t} from={c2 + 5} x={960} y={190} text="the whole EARTH" size={76} fill="#9CC3E6" />
      {k >= 1 ? <Pop t={t} from={c2 + 0.5 * (d - c2)} x={860} y={470} text="≈ 9 mm" size={70} fill="#FFE14D" /> : null}
    </Svg>
  );
};

// ============ 8. TIMELINE 1: EARTH MASS ============
const S08: React.FC<SP> = ({ t, d }) => {
  const c2 = 182;
  const c3 = 391;
  if (t < c2) {
    const pull = ip(t, [0.15 * d, c2], [0, 1], Easing.in(Easing.quad));
    const [bx, by] = BELLY(760);
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <g transform={`translate(${bx} ${by}) scale(${1 - 0.25 * pull}) translate(${-bx} ${-by})`}>
            <ColliderLab t={t} />
            <Console />
            <Chair x={lerp(1300, bx, pull)} y={lerp(GROUND, by, pull)} rot={pull * 220} />
            <Mop x={lerp(1600, bx, pull)} y={lerp(GROUND - 340, by, pull)} rot={pull * 400} />
          </g>
          <Hero t={t} x={760} scale={HS * (1 - pull)} y={GROUND - 88 * HS * pull} brow={1} mouth={-0.5} mouthOpen={0.8} />
          <BlackHoleDot x={bx} y={by} t={t} r={14 + 20 * pull} />
          <Pop t={t} from={0.05 * d} x={1300} y={280} text="coin-sized = EARTH'S MASS" size={60} fill={RED} />
        </Svg>
      </AbsoluteFill>
    );
  }
  const ang = (t - c3) * 0.02;
  const earthK = ip(t, [c2, c3 - 30], [1, 0], Easing.in(Easing.quad));
  return (
    <Svg t={t}>
      <Space t={t} />
      {earthK > 0.02 ? (
        <g transform={`translate(960 540) rotate(${(1 - earthK) * 300}) scale(${earthK})`}>
          <circle cx={0} cy={0} r={260} fill="#9CC3E6" stroke={INK} strokeWidth={4} />
          <path d="M -150 -80 q 60 -80 140 -20 q 20 70 -60 100 Z M 40 60 q 80 -40 140 20 q -20 80 -100 70 Z" fill="#8FB97A" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      <BlackHoleDot x={960} y={540} t={t} r={22} />
      {t > c3 ? (
        <g>
          <ellipse cx={960} cy={540} rx={600} ry={180} fill="none" stroke={PAPER} strokeWidth={2} strokeDasharray="10 10" opacity={0.4} />
          <circle cx={960 + Math.cos(ang) * 600} cy={540 + Math.sin(ang) * 180} r={40} fill="#D8D4CC" stroke={INK} strokeWidth={3} />
          <Label x={960 + Math.cos(ang) * 600} y={540 + Math.sin(ang) * 180 - 60} text="the Moon" size={46} fill={PAPER} />
        </g>
      ) : null}
      <Pop t={t} from={c2 + 20} x={960} y={190} text="the lab… the city… EARTH" size={66} fill={RED} />
    </Svg>
  );
};

// ============ 9 & 12. REWIND ============
const S09: React.FC<SP> = ({ t }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "saturate(0.5)" }}>
      <Svg t={t}>
        <ColliderLab t={0} />
        <Console />
        <FrozenHero t={t} x={760} />
        <Pop t={t} from={5} x={1300} y={300} text="NOPE." size={110} fill={RED} rot={-6} />
      </Svg>
    </AbsoluteFill>
    <RewindFX t={t} />
  </AbsoluteFill>
);
const S12: React.FC<SP> = ({ t, d }) => {
  const c2 = 70;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "saturate(0.5)" }}>
        <Svg t={t}>
          <ColliderLab t={0} />
          <Console />
          <FrozenHero t={t} x={760} />
          {t > c2 ? <Shadow t={t} x={1350} s={ip(t, [c2, c2 + 20], [0.6, 1.5])} k={ip(t, [c2, c2 + 12], [0, 1])} /> : null}
        </Svg>
      </AbsoluteFill>
      <RewindFX t={t} k={ip(t, [c2 - 10, c2 + 5], [1, 0])} />
      <SText text="Every timeline ends the same." from={c2 + 8} dur={d - c2 - 8} x={1350} y={140} size={64} />
    </AbsoluteFill>
  );
};

// ============ 10. TIMELINE 2: EVEREST MASS ============
const S10: React.FC<SP> = ({ t, d }) => {
  const c2 = 156;
  if (t < c2) {
    const k = ip(t, [0.4 * c2, 0.85 * c2], [0, 1], ease);
    return (
      <Svg t={t}>
        <Sky />
        {k < 1 ? (
          <g transform={`translate(960 ${GROUND}) scale(${1 - k * 0.98})`}>
            <path d="M -520 0 L -180 -420 L -60 -300 L 60 -560 L 520 0 Z" fill="#D8D4CC" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M -40 -330 L 60 -560 L 140 -440 L 80 -400 L 20 -430 Z" fill="#FBFAF6" stroke={INK} strokeWidth={4} />
          </g>
        ) : (
          <BlackHoleDot x={960} y={GROUND - 120} t={t} r={6} disc={false} />
        )}
        <Pop t={t} from={0.05 * c2} x={480} y={260} text="MOUNT EVEREST" size={70} />
        {k >= 1 ? <Pop t={t} from={0.86 * c2} x={960} y={GROUND - 220} text="smaller than an atom" size={60} fill={RED} /> : null}
      </Svg>
    );
  }
  const pull = ip(t, [c2 + 20, c2 + 0.65 * (d - c2)], [0, 1], Easing.in(Easing.cubic));
  const [bx, by] = BELLY(760);
  const gone = pull >= 0.99;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <ColliderLab t={t} />
        <Chair x={lerp(1300, bx, pull)} y={lerp(GROUND, by, pull)} rot={pull * 200} s={1 - 0.9 * pull} />
        <Chair x={lerp(200, bx, pull)} y={lerp(GROUND, by, pull)} rot={-pull * 200} s={1 - 0.9 * pull} />
        <Mop x={lerp(1600, bx, pull)} y={lerp(GROUND - 340, by, pull)} rot={pull * 300} />
        {!gone ? <Hero t={t} x={lerp(760, bx, pull)} y={lerp(GROUND, by + 40, pull)} scale={HS * (1 - pull * 0.95)} squash={1 + pull * 1.5} brow={1} mouth={-0.5} mouthOpen={0.8} /> : null}
        <BlackHoleDot x={bx} y={by} t={t} r={6 + 6 * pull} disc={false} />
        <Pop t={t} from={c2 + 5} x={1350} y={260} text="6,800 g at 1 metre" size={70} fill={RED} />
        {gone ? <Label x={bx} y={by - 80} text="…a point" size={56} /> : null}
      </Svg>
    </AbsoluteFill>
  );
};
const Sky: React.FC = () => <rect x={0} y={0} width={W} height={H} fill={PAPER} />;

// ============ 11. FALL THROUGH EARTH ============
const S11: React.FC<SP> = ({ t, d }) => {
  const c3 = 370;
  const r = 360;
  const ph = (t / 180) * Math.PI;
  const y = 540 - Math.cos(ph) * r;
  return (
    <Svg t={t}>
      <Space t={t} />
      <EarthCutaway x={960} y={540} r={r} t={t} />
      <line x1={960} y1={540 - r} x2={960} y2={540 + r} stroke={PAPER} strokeWidth={2} strokeDasharray="10 10" opacity={0.6} />
      <BlackHoleDot x={960} y={y} t={t} r={12} disc={false} />
      <Pop t={t} from={0.1 * d} x={420} y={300} text="straight through" size={60} fill={PAPER} />
      <Pop t={t} from={0.36 * d} x={1500} y={300} text="every 84 minutes" size={66} fill="#FFE14D" />
      {t > c3 ? <Label x={1480} y={560} text="eating hot iron" size={56} fill={RED} opacity={ip(t, [c3, c3 + 10], [0, 1])} /> : null}
    </Svg>
  );
};

// ============ 13. TIMELINE 3: HAWKING ============
const S13: React.FC<SP> = ({ t, d }) => {
  const c2 = 125;
  const c3 = 358;
  if (t < c3) {
    const hot = ip(t, [c2, c3], [0, 1]);
    const [bx, by] = BELLY(760);
    return (
      <Svg t={t}>
        <ColliderLab t={t} sign={false} />
        <Hero t={t} x={760} brow={0.6} mouth={-0.2} />
        <Glow id="hw" cx={bx} cy={by} r={80 + 160 * hot} color="#FFF4D6" intensity={0.3 + 0.6 * hot} />
        <BlackHoleDot x={bx} y={by} t={t} r={10} disc={false} hot={hot} />
        <Pop t={t} from={0.05 * d} x={1350} y={260} text="the weight of a CAR" size={64} />
        <Pop t={t} from={c2 + 20} x={1350} y={360} text="HAWKING RADIATION" size={70} fill={RED} />
        {t > c2 + 120 ? <Label x={1350} y={450} text="tiny = HOT" size={60} fill={RED} opacity={ip(t, [c2 + 120, c2 + 130], [0, 1])} /> : null}
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <Space t={t} />
      <BlackHoleDot x={520} y={540} t={t} r={110} glow={0.25} />
      <Label x={520} y={800} text="BIG: barely glows" size={56} fill={PAPER} />
      <Glow id="hw2" cx={1400} cy={540} r={260} color="#FFF4D6" intensity={0.9} />
      <BlackHoleDot x={1400} y={540} t={t} r={14} disc={false} hot={1} />
      <Label x={1400} y={800} text="tiny: hotter than the Sun's core" size={56} fill="#FFE14D" />
    </Svg>
  );
};

// ============ 14. BOOM ============
const S14: React.FC<SP> = ({ t, d }) => {
  const c2 = 136;
  const bang = 0.2 * d;
  const grow = ip(t, [bang, bang + 60], [0, 1], Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Space t={t} />
        <circle cx={960} cy={1400} r={1000} fill="#9CC3E6" stroke={INK} strokeWidth={4} />
        <path d="M 500 500 q 200 -80 460 -40 q 220 40 420 120 L 1500 700 L 420 700 Z" fill="#8FB97A" stroke={INK} strokeWidth={3} />
        {t > bang ? (
          <g>
            <Glow id="boom" cx={960} cy={560} r={200 + 700 * grow} color="#FFF4D6" intensity={1} />
            <circle cx={960} cy={560} r={40 + 380 * grow} fill="#FFF4D6" opacity={0.85} />
            <circle cx={960} cy={560} r={30 + 260 * grow} fill="#F2C14E" opacity={0.7} />
          </g>
        ) : (
          <BlackHoleDot x={960} y={560} t={t} r={8} disc={false} hot={1} />
        )}
        <Pop t={t} from={0.05 * d} x={960} y={200} text="< 0.000001 seconds" size={64} fill="#FFE14D" until={bang} />
        <Pop t={t} from={c2 + 10} x={960} y={200} text="≈ 400 × the biggest bomb ever" size={70} fill={RED} />
      </Svg>
      <At from={bang}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 15. LOW POINT ============
const S15: React.FC<SP> = ({ t, d }) => {
  const c2 = 145;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <ColliderLab t={0} />
        <rect x={0} y={0} width={W} height={H} fill={SPACE} opacity={0.45} />
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={ip(t, [i * 10, i * 10 + 8], [0, 1])}>
            <rect x={240 + i * 300} y={200} width={240} height={150} rx={12} fill="#2A2A30" stroke={PAPER} strokeWidth={4} />
            <Label x={360 + i * 300} y={260} text={`TIMELINE ${i + 1}`} size={40} fill={PAPER} />
            <Label x={360 + i * 300} y={330} text="✗" size={70} fill={RED} />
          </g>
        ))}
        <FrozenHero t={t} x={620} />
        <Shadow t={t} x={1450} s={ip(t, [0, d], [1.8, 2.3])} />
        <Pop t={t} from={0.45 * c2} x={560} y={460} text="NO SAFE SIZE" size={70} fill={RED} />
      </Svg>
      <SText text="You're already gone." from={c2 - 4} dur={d - c2 + 4} x={1400} y={100} />
    </AbsoluteFill>
  );
};

// ============ 16. THE SIGN ============
const S16: React.FC<SP> = ({ t, d }) => {
  const c2 = 167;
  const z = ip(t, [0.35 * d, 0.55 * d], [0, 1], ease);
  return (
    <AbsoluteFill style={{ filter: "saturate(0.7)" }}>
      <ZoomTo p={z} k={2.2} x={1550} y={480}>
        <Svg t={t}>
          <ColliderLab t={0} />
          <Console />
          <FrozenHero t={t} x={760} />
          <g>
            <circle cx={760 + 14} cy={GROUND - 212 * HS - 4} r={5} fill="#FBFAF6" opacity={0} />
          </g>
          {t > 0.15 * d && z < 0.5 ? <path d={`M 860 ${GROUND - 260 * HS} Q 1200 300 1330 460`} stroke={RED} strokeWidth={5} strokeDasharray="12 10" fill="none" /> : null}
        </Svg>
      </ZoomTo>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {t > c2 ? <Label x={960} y={880} text="where did it come FROM?" size={76} fill={RED} opacity={ip(t, [c2, c2 + 10], [0, 1])} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

// ============ 17. COLLIDER BLACK HOLES ============
const S17: React.FC<SP> = ({ t }) => {
  const c2 = 283;
  const c3 = 448;
  if (t < c2) {
    const k = ip(t, [10, 40], [0, 1], Easing.in(Easing.quad));
    const hit = k >= 1;
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <Space t={t} />
          {!hit ? (
            <g>
              <circle cx={lerp(200, 930, k)} cy={540} r={60} fill="#D6455D" stroke={PAPER} strokeWidth={4} />
              <circle cx={lerp(1720, 990, k)} cy={540} r={60} fill="#6E9AD6" stroke={PAPER} strokeWidth={4} />
            </g>
          ) : (
            <g>
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                const rr = (t - 40) * 9;
                return <line key={i} x1={960 + Math.cos(a) * rr * 0.5} y1={540 + Math.sin(a) * rr * 0.5} x2={960 + Math.cos(a) * rr} y2={540 + Math.sin(a) * rr} stroke="#F2C14E" strokeWidth={4} opacity={ip(t, [40, 100], [1, 0])} />;
              })}
              <BlackHoleDot x={960} y={540} t={t} r={14} disc={false} />
              <circle cx={960} cy={540} r={60} fill="none" stroke="#FFE14D" strokeWidth={4} strokeDasharray="10 8" />
            </g>
          )}
          <Label x={480} y={420} text="proton" size={50} fill={PAPER} opacity={hit ? 0 : 1} />
          <Label x={1440} y={420} text="proton" size={50} fill={PAPER} opacity={hit ? 0 : 1} />
          <Pop t={t} from={60} x={960} y={250} text="a micro black hole? (REAL theory)" size={60} fill="#FFE14D" />
        </Svg>
        <At from={40}>
          <Flash />
        </At>
      </AbsoluteFill>
    );
  }
  if (t < c3) {
    return (
      <Svg t={t}>
        <Space t={t} />
        <BlackHoleDot x={960} y={560} t={t} r={14} disc={false} />
        <circle cx={960} cy={560} r={60} fill="none" stroke="#FFE14D" strokeWidth={4} strokeDasharray="10 8" />
        <Pop t={t} from={c2 + 10} x={960} y={260} text="lighter than a speck of dust" size={62} fill={PAPER} />
        <Pop t={t} from={c2 + 70} x={960} y={360} text="lighter than a VIRUS" size={70} fill="#FFE14D" />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <ColliderLab t={0} />
      <Console />
      <Glass x={CONSOLE_X + 100} y={GROUND - 200} s={0.9}>
        <BlackHoleDot x={0} y={-60} t={t} r={6} disc={false} />
      </Glass>
      <circle cx={CONSOLE_X + 100} cy={GROUND - 260} r={70} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="12 8" />
    </Svg>
  );
};

// ============ 18. COSMIC RAYS ============
const S18: React.FC<SP> = ({ t, d }) => {
  const c2 = 225;
  const yrs = ip(t, [c2, d - 20], [0, 4.5]);
  return (
    <Svg t={t}>
      <Space t={t} />
      <circle cx={960} cy={1350} r={900} fill="#9CC3E6" stroke={INK} strokeWidth={4} />
      <path d="M 300 560 q 200 -80 460 -40 q 220 40 420 120 L 1600 700 L 300 700 Z" fill="#8FB97A" stroke={INK} strokeWidth={3} opacity={0.9} />
      {Array.from({ length: 10 }, (_, i) => {
        const k = ((t * 0.03 + i * 0.13) % 1);
        const x0 = 200 + i * 170;
        return <line key={i} x1={x0 + 300 * (1 - k)} y1={100 + 200 * (1 - k) - 100} x2={x0 + 300 * (1 - k) - 120} y2={100 + 200 * (1 - k) + 40} stroke="#F2C14E" strokeWidth={5} opacity={0.9} />;
      })}
      <Pop t={t} from={0.05 * d} x={560} y={250} text="COSMIC RAYS" size={76} fill="#FFE14D" />
      <Pop t={t} from={0.25 * d} x={1300} y={250} text="more energy than any collider" size={56} fill={PAPER} />
      {t > c2 ? <Label x={960} y={420} text={`${yrs.toFixed(1)} billion years`} size={80} fill={PAPER} /> : null}
      {t > d - 40 ? <Label x={960} y={520} text="…Earth still here" size={64} fill="#3F8F5A" opacity={ip(t, [d - 40, d - 30], [0, 1])} /> : null}
    </Svg>
  );
};

// ============ 19. TINY, GONE ============
const S19: React.FC<SP> = ({ t, d }) => {
  const c2 = 128;
  const vanish = 0.45 * d;
  const flick = t < vanish ? (Math.floor(t / 3) % 3 === 0 ? 0.3 : 1) : 0;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Space t={t} />
        <circle cx={760} cy={540} r={220} fill="none" stroke={PAPER} strokeWidth={3} strokeDasharray="10 8" opacity={0.6} />
        <Label x={760} y={290} text="one atom" size={50} fill={PAPER} />
        <circle cx={760} cy={540} r={24} fill="#D6455D" stroke={PAPER} strokeWidth={3} />
        <Label x={760} y={600} text="nucleus" size={36} fill={PAPER} />
        <g opacity={flick}>
          <BlackHoleDot x={1350} y={540} t={t} r={4} disc={false} hot={1} />
        </g>
        {t > vanish ? <Glow id="van" cx={1350} cy={540} r={ip(t, [vanish, vanish + 20], [60, 0])} color="#FFF4D6" intensity={1} /> : null}
        <Pop t={t} from={0.1 * d} x={1350} y={440} text="the black hole" size={50} fill="#FFE14D" until={vanish} />
        <Pop t={t} from={vanish + 5} x={1250} y={300} text="GONE" size={100} fill="#FFE14D" />
        <Pop t={t} from={vanish + 25} x={960} y={830} text="< a trillionth of a trillionth of a second" size={54} fill={PAPER} />
        <Shadow t={t} x={240} s={ip(t, [c2, d], [1.2, 0.5])} k={ip(t, [c2, d], [0.7, 0.15])} facing={1} />
      </Svg>
    </AbsoluteFill>
  );
};

// ============ 20. UNFREEZE ============
const S20: React.FC<SP> = ({ t, d }) => {
  const c2 = 90;
  const c3 = 260;
  const fall = ip(t, [0, 25], [0, 1], Easing.in(Easing.quad));
  const hic = t > 0.17 * d && t < 0.17 * d + 8;
  const hx = 760;
  if (t < c2 + 40) {
    return (
      <Svg t={t}>
        <ColliderLab t={t} />
        <Console />
        <Hero t={t} x={hx} brow={-0.3} mouth={t > 0.17 * d ? 0.5 : 0} squash={hic ? 1.12 : 1} eyesClosed={hic} hands={[null, [hx + 100 * HS, GROUND - 200 * HS]]} />
        <Glass x={hx + 100 * HS} y={GROUND - 160 * HS} s={0.5 * HS} tilt={-20 * (1 - fall)} level={0.3} />
        <Droplets x={hx + 120 * HS} y={GROUND - 240 * HS} fall={fall} />
        {t > 0.17 * d ? <Pop t={t} from={0.17 * d} x={hx + 160} y={GROUND - 380} text="hic!" size={80} fill={RED} rot={-8} /> : null}
        {t > 0.17 * d && t < 0.17 * d + 30 ? <Glow id="spark" cx={hx + 10} cy={GROUND - 100} r={30} color="#FFF4D6" intensity={1} /> : null}
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <ColliderLab t={t} sign={false} />
      <Hero t={t} x={hx} brow={-0.4} mouth={0.6} />
      <Mosquito x={1350} y={460} t={t} s={1.4} facing={-1} />
      <Pop t={t} from={c2 + 45} x={1350} y={280} text="energy ≈ a flying mosquito" size={60} fill={RED} />
      {t > c3 ? (
        <g>
          {["no explosion ✓", "no crushing ✓", "Earth still here ✓"].map((s2, i) => (
            <Pop key={i} t={t} from={c3 + i * 25} x={420} y={230 + i * 70} text={s2} size={56} fill="#3F8F5A" />
          ))}
        </g>
      ) : null}
    </Svg>
  );
};

// ============ 21. THE SCIENTIST ============
const S21: React.FC<SP> = ({ t, d }) => {
  const c2 = 150;
  const sx = ip(t, [0, 0.25 * d], [2200, 1300], ease);
  return (
    <Svg t={t}>
      <ColliderLab t={t} sign={false} />
      <Character x={sx} y={GROUND} t={t} scale={1.25} facing={-1} tint="#F7F3EA" pose={t < 0.25 * d ? "walk" : "idle"} walkPhase={t * 0.4} brow={0.9} mouth={-0.4} mouthOpen={0.5} />
      <Hero t={t} x={760} brow={t > c2 ? -0.1 : 0.4} mouth={t > c2 ? 0.3 : 0} hands={t > c2 ? [[640, GROUND - 260], [880, GROUND - 260]] : [[700, GROUND - 120], [720, GROUND - 110]]} />
      {t > 0.25 * d ? <Label x={1300} y={GROUND - 420} text="Anything STRANGE happen?!" size={56} opacity={ip(t, [0.25 * d, 0.3 * d], [0, 1])} /> : null}
      {t > c2 ? <Pop t={t} from={c2 + 20} x={760} y={GROUND - 420} text="*shrug*" size={64} /> : null}
      {t > c2 ? <Pop t={t} from={c2 + 60} x={760} y={250} text="the only human ever to swallow a black hole" size={52} fill={RED} /> : null}
    </Svg>
  );
};

// ============ 22. ENDING ============
const S22: React.FC<SP> = ({ t, d }) => {
  const hx = ip(t, [0, d], [700, 1100]);
  return (
    <PushIn k={ip(t, [0, d], [1, 1.1])} ox={hx} oy={GROUND - 200}>
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill="#F2D2A8" />
        <Glow id="sun" cx={1500} cy={GROUND - 60} r={600} color="#F2B33D" intensity={0.8} />
        <circle cx={1500} cy={GROUND - 60} r={120} fill="#F2C14E" stroke={INK} strokeWidth={4} />
        <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D8CDB4" />
        <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
        <rect x={80} y={GROUND - 420} width={420} height={420} fill="#DDD7CA" stroke={INK} strokeWidth={4} />
        <Label x={290} y={GROUND - 340} text="LAB" size={60} />
        <Hero t={t} x={hx} pose="walk" walkPhase={t * 0.3} brow={-0.4} mouth={0.6} />
        <Glow id="tw" cx={hx + 20} cy={GROUND - 270 * HS} r={ip(t, [0.55 * d, 0.6 * d, 0.7 * d], [0, 40, 0])} color="#FFF4D6" intensity={1} />
      </Svg>
    </PushIn>
  );
};

// ---------------- HUD ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01],
  ["s02-lab", S02],
  ["s03-glass", S03],
  ["s04-gulp", S04],
  ["s05-freeze", S05],
  ["s06-what", S06],
  ["s07-sizes", S07],
  ["s08-earth", S08],
  ["s09-rewind1", S09],
  ["s10-everest", S10],
  ["s11-fall", S11],
  ["s12-rewind2", S12],
  ["s13-hawking", S13],
  ["s14-boom", S14],
  ["s15-low", S15],
  ["s16-sign", S16],
  ["s17-collider", S17],
  ["s18-cosmic", S18],
  ["s19-tiny", S19],
  ["s20-unfreeze", S20],
  ["s21-scientist", S21],
  ["s22-end", S22],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let cur = ORDER[0][0];
  for (const [id] of ORDER) if (f >= SC[id].from) cur = id;
  const m = META[cur];
  let from = 0;
  let prev = "";
  for (const [id] of ORDER) {
    if (f >= SC[id].from && META[id].time !== prev) {
      prev = META[id].time;
      from = SC[id].from;
    }
  }
  const k = spring({ frame: f - from, fps, config: { damping: 8, stiffness: 220 } });
  const kt = spring({ frame: f - SC[cur].from, fps, config: { damping: 9, stiffness: 200 } });
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: INK, transformOrigin: "0 50%", letterSpacing: 3, scale: `${1.5 - 0.5 * k}` }}>TIME {m.time}</div>
      {m.tl ? <div style={{ ...txt, position: "absolute", right: 48, top: BAR + 16, fontSize: 64, color: RED, transformOrigin: "100% 50%", scale: `${1.5 - 0.5 * kt}` }}>{m.tl}</div> : null}
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "GULP";
const DARK_FROM = SC["s12-rewind2"].from;
const DARK_TO = SC["s16-sign"].from;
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
        <TitleCard word={WORD} line1="Every timeline said he wouldn't survive." line2="Science said: relax." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const SwallowedBlackHole: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
