// "What If You Were Trapped Inside a Video Game for 100 Days?"  —  word: CONTINUE
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist: he isn't the player. Player One drops in on day 40; he's a background character, so every choice was his.
// The game world is our own pencil-sketch platformer (blocks, spiky blobs, a robot boss), not any real game.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { BLOCK, Checkpoint, CodeLayer, Defs, GameBlock, GameCoin, GameWorld, Glow, Platform, RobotBoss, SkyController, SpeechBubble, SpikeBlob, SpikeRow } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const GAME_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const P1C = "#7FB0E0"; // Player One (blue pencil)
const VILL = "#A8C49A"; // the villager
const HS = 1.3;
const HEROH = 286 * HS; // his height in px

// ---------------- per-scene data ----------------
type Cue = [number, string, number];
type Meta = { day: number; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { day: 1, sfx: [[0, "step", 0.25], [8, "step", 0.25], [16, "step", 0.25], [26, "boing", 0.35], [44, "hurt", 0.4], [46, "hit", 0.3], [83, "gasp", 0.35], [83, "pop", 0.3]] },
  "s02-wake": { day: 1, sfx: [[0.12, "yawn", 0.3], [0.32, "step", 0.25], [0.37, "step", 0.25], [0.42, "clunk", 0.4], [0.47, "boing", 0.25], [0.45, "pop", 0.35]] },
  "s03-frames": { day: 1, sfx: [[0.1, "tick", 0.3], [0.2, "tick", 0.3], [0.3, "tick", 0.3], [0.4, "tick", 0.3], [0.62, "flutter", 0.35], [0.75, "flutter", 0.35]] },
  "s04-physics": { day: 1, sfx: [[0.05, "boing", 0.35], [0.22, "boing", 0.35], [0.38, "whoosh", 0.25], [0.6, "creak", 0.2], [0.75, "pop", 0.35], [0.85, "boing", 0.35]] },
  "s05-power": { day: 1, sfx: [[0.1, "boing", 0.3], [0.18, "clunk", 0.35], [0.22, "pop", 0.35], [0.38, "powerup", 0.4], [0.5, "pop", 0.35], [0.7, "whoosh", 0.35], [0.8, "boing", 0.3]] },
  "s06-enemy": { day: 2, sfx: [[0.05, "step", 0.2], [0.3, "pop", 0.35], [0.76, "pop", 0.35], [0.86, "hurt", 0.4], [0.87, "hit", 0.3]] },
  "s07-gameover": { day: 3, sfx: [[0.1, "whoosh", 0.3], [0.16, "hurt", 0.4], [0.22, "gameover", 0.45], [0.55, "whoosh", 0.4], [0.7, "pop", 0.35], [0.8, "pop", 0.35]] },
  "s08-villager": { day: 5, sfx: [[0.05, "bleep", 0.25], [0.2, "bleep", 0.25], [0.35, "bleep", 0.25], [0.5, "pop", 0.35], [0.65, "gasp", 0.25], [0.88, "bleep", 0.25]] },
  "s09-frozen": { day: 9, sfx: [[0.15, "pop", 0.35], [0.28, "pop", 0.35], [0.41, "pop", 0.35], [0.6, "clocktick", 0.3], [0.75, "clocktick", 0.3]] },
  "s10-speedrun": { day: 14, sfx: [[0.1, "boing", 0.3], [0.25, "boing", 0.3], [0.4, "boing", 0.3], [0.5, "coin", 0.3], [0.55, "coin", 0.3], [0.6, "coin", 0.3], [0.72, "chime", 0.3], [0.8, "pop", 0.4]] },
  "s11-glitch": { day: 23, sfx: [[0.05, "step", 0.2], [0.18, "glitch", 0.45], [0.24, "glitch", 0.3], [0.45, "tick", 0.3], [0.52, "tick", 0.3], [0.6, "tick", 0.3], [0.66, "glitch", 0.45]] },
  "s12-shadow": { day: 30, sfx: [[0.05, "whoosh", 0.55], [0.1, "glitch", 0.25], [0.6, "step", 0.25], [0.7, "step", 0.25]] },
  "s13-puppet": { day: 33, sfx: [[0.15, "click", 0.4], [0.17, "boing", 0.3], [0.35, "click", 0.4], [0.37, "boing", 0.3], [0.7, "step", 0.25], [0.78, "step", 0.25], [0.86, "step", 0.25]] },
  "s14-p1": { day: 40, sfx: [[0.1, "whoosh", 0.35], [0.2, "thud", 0.4], [0.35, "click", 0.4], [0.37, "boing", 0.3], [0.5, "click", 0.4], [0.75, "pop", 0.45]] },
  "s15-npc": { day: 40, sfx: [[0.1, "pop", 0.3], [0.55, "pop", 0.35], [0.65, "pop", 0.35], [0.75, "pop", 0.35]] },
  "s16-quit": { day: 60, sfx: [[0.1, "laser", 0.3], [0.15, "hurt", 0.35], [0.3, "hurt", 0.3], [0.4, "pop", 0.3], [0.5, "pop", 0.3], [0.58, "pop", 0.3], [0.7, "whoosh", 0.35]] },
  "s17-fade": { day: 61, sfx: [[0, "powerdown", 0.35], [0.1, "glitch", 0.3], [0.2, "whoosh", 0.55], [0.6, "glitch", 0.25]] },
  "s18-help": { day: 70, sfx: [[0.1, "step", 0.2], [0.3, "step", 0.2], [0.6, "thud", 0.35], [0.66, "boing", 0.3], [0.74, "hit", 0.3], [0.86, "click", 0.4], [0.88, "chime", 0.25]] },
  "s19-easier": { day: 85, sfx: [[0.1, "pop", 0.35], [0.5, "warm", 0.2]] },
  "s20-boss": { day: 99, sfx: [[0.05, "laser", 0.45], [0.4, "whoosh", 0.4], [0.62, "hit", 0.35], [0.64, "hurt", 0.4], [0.7, "gameover", 0.3]] },
  "s21-continue": { day: 99, sfx: [[0.3, "tick", 0.45], [0.42, "tick", 0.45], [0.54, "tick", 0.45], [0.66, "tick", 0.45], [0.7, "click", 0.55], [0.72, "powerup", 0.4]] },
  "s22-end": { day: 100, sfx: [[0.02, "pop", 0.35], [0.12, "hit", 0.3], [0.15, "bulbpop", 0.3], [0.2, "chime", 0.35], [0.24, "pop", 0.3], [0.28, "pop", 0.3], [0.32, "pop", 0.3], [0.45, "chime", 0.25], [0.75, "warm", 0.2]] },
};
const at = (id: string, x: number) => SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x);
const HEADBAND_AT = at("s05-power", 0.5);
// lives over time: [absolute frame, lives]
const LIVES: [number, number][] = [
  [0, 3],
  [44, 2],
  [SC["s02-wake"].from, 3],
  [SC["s06-enemy"].from, 2],
  [at("s06-enemy", 0.86), 1],
  [at("s07-gameover", 0.16), 0],
  [at("s07-gameover", 0.55), 3],
  [SC["s20-boss"].from, 1],
  [at("s20-boss", 0.62), 0],
  [at("s22-end", 0.02), 3],
];
const livesAt = (f: number) => {
  let l = 3;
  let from = 0;
  for (const [fr, v] of LIVES) if (f >= fr) [l, from] = [v, fr];
  return { l, from };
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
  opacity?: number;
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
    opacity={p.opacity}
    item={p.abs >= HEADBAND_AT ? "headband" : null}
  />
);
const P1: React.FC<HP & { label?: number }> = (p) => (
  <g>
    <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? HS} facing={p.facing ?? 1} brow={p.brow ?? -0.3} mouth={p.mouth ?? 0.5} mouthOpen={p.mouthOpen} hands={p.hands} squash={p.squash} tint={P1C} item="cap" />
    {(p.label ?? 0) > 0 ? <P1Tag x={p.x} y={(p.y ?? GROUND) - 300 * (p.scale ?? HS) - 40} k={p.label ?? 0} /> : null}
  </g>
);
const P1Tag: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-52} y={-78} width={104} height={62} rx={12} fill={P1C} stroke={INK} strokeWidth={4} />
    <text x={0} y={-32} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={46} fill={INK}>
      P1
    </text>
    <path d="M -16 -16 L 0 4 L 16 -16 Z" fill={P1C} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
const Villager: React.FC<{ t: number; x: number; facing?: 1 | -1; mouth?: number }> = ({ t, x, facing = -1, mouth = 0.9 }) => (
  <Character x={x} y={GROUND} t={t} scale={HS * 0.95} facing={facing} tint={VILL} brow={-0.2} mouth={mouth} />
);
// jump arc: y offset (negative = up) for a jump starting at f0 lasting dur frames with peak h
const jumpY = (t: number, f0: number, dur: number, h: number) => {
  const k = (t - f0) / dur;
  return k <= 0 || k >= 1 ? 0 : -4 * h * k * (1 - k);
};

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
const Heart: React.FC<{ x: number; y: number; s?: number; broken?: boolean; fill?: string }> = ({ x, y, s = 1, broken = false, fill = RED }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 18 C -30 -4 -30 -26 -14 -28 C -6 -29 -1 -22 0 -16 C 1 -22 6 -29 14 -28 C 30 -26 30 -4 0 18 Z" fill={broken ? "#ECE5D6" : fill} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    {broken ? <path d="M 0 -16 l -5 10 l 8 6 l -6 12" stroke={INK} strokeWidth={3} fill="none" /> : null}
  </g>
);
const BigText: React.FC<{ text: string; k: number; color?: string; y?: number; size?: number }> = ({ text, k, color = PAPER, y = 540, size = 200 }) => (
  <g transform={`translate(960 ${y}) scale(${k})`} opacity={Math.min(1, k * 2)}>
    <text x={0} y={size * 0.32} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={size} fill={color} stroke={INK} strokeWidth={18} paintOrder="stroke">
      {text}
    </text>
  </g>
);
type SP = { t: number; d: number; abs: number };

// ============ 1. HOOK ============
const S01: React.FC<SP> = ({ t, abs }) => {
  const fall = t >= 26;
  if (t < 83) {
    const hx = ip(t, [0, 26], [500, 860]);
    const fy = fall ? ip(t, [26, 44], [0, 240], Easing.in(Easing.quad)) + jumpY(t, 26, 18, 60) : 0;
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <GameWorld t={t} gaps={[[880, 1200]]} />
          <SpikeRow x={880} floor={GROUND + 230} n={8} />
          <Hero t={t} abs={abs} x={fall ? lerp(860, 990, ip(t, [26, 44], [0, 1])) : hx} y={GROUND + fy} pose={fall ? "jump" : "run"} walkPhase={t * 0.6} brow={fall ? 1 : -0.2} mouth={fall ? -0.6 : 0.3} mouthOpen={fall ? 0.8 : 0} />
          <rect x={880} y={GROUND + 230} width={320} height={H - GROUND} fill="#D8E8F2" />
          {t > 44 ? <Pop t={t} from={44} x={1050} y={520} text="-1 ♥" size={110} fill={RED} /> : null}
        </Svg>
        <At from={44}>
          <Flash />
        </At>
      </AbsoluteFill>
    );
  }
  return (
    <Svg t={t}>
      <GameWorld t={t} />
      <Checkpoint x={480} floor={GROUND} t={t} on />
      <Hero t={t} abs={abs} x={700} brow={0.9} mouth={-0.5} mouthOpen={ip(t, [83, 90], [1, 0.4])} squash={ip(t, [83, 88, 96], [0.7, 1.1, 1])} hands={[[640, 520], [760, 520]]} />
      <Pop t={t} from={150} x={1200} y={400} text="you remember." size={80} fill={RED} />
    </Svg>
  );
};

// ============ 2. WAKE UP ============
const S02: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 217;
  const c3 = 292;
  const up = t > 0.15 * d;
  const hx = t < c2 ? ip(t, [0.3 * d, 0.42 * d], [900, 330]) : 330;
  const bonk = t > 0.42 * d;
  return (
    <Svg t={t}>
      <GameWorld t={t} />
      <Platform x={1300} y={560} n={3} kind="q" />
      <GameCoin x={1420} y={460} t={t} />
      {!up ? (
        <Hero t={t} abs={abs} x={900} y={GROUND - 44 * HS + 78 * HS} pose="lie" rot={-90} eyesClosed={t < 0.1 * d} brow={0.4} />
      ) : (
        <Hero t={t} abs={abs} x={t < c2 ? hx : ip(t, [c2, c2 + 40], [330, 700])} pose={(t > 0.3 * d && t < 0.42 * d) || (t > c2 && t < c2 + 40) ? "walk" : "idle"} walkPhase={t * 0.35} facing={t < c2 ? -1 : 1} brow={bonk ? 0.7 : 0.4} mouth={bonk ? -0.4 : 0.2} squash={bonk ? ip(t, [0.42 * d, 0.45 * d, 0.5 * d], [1, 0.85, 1]) : 1} />
      )}
      {bonk ? (
        <g opacity={ip(t, [0.42 * d, 0.46 * d], [0, 1])}>
          <line x1={150} y1={GROUND} x2={150} y2={200} stroke={INK} strokeWidth={4} strokeDasharray="14 12" />
          <Label x={150} y={180} text="invisible wall" size={44} />
        </g>
      ) : null}
      {t > c2 ? (
        <g transform={`translate(1100 ${GROUND}) scale(${ip(t, [c2, c2 + 6, c2 + 12], [0, 1.2, 1])})`} style={{ transformOrigin: "0 0" }}>
          <line x1={0} y1={0} x2={0} y2={-180} stroke={INK} strokeWidth={8} />
          <path d="M -60 -230 L 80 -230 L 120 -190 L 80 -150 L -60 -150 Z" fill="#F7F3EA" stroke={INK} strokeWidth={5} />
          <Label x={20} y={-174} text="→ RIGHT" size={48} />
        </g>
      ) : null}
      {t > c3
        ? [0, 1, 2].map((i) => {
            const k = ((t - c3) * 0.01 + i * 0.33) % 1;
            return <Label key={i} x={500 + i * 300 + Math.sin(k * 6) * 30} y={520 - k * 260} text="♪" size={80} opacity={1 - k} />;
          })
        : null}
    </Svg>
  );
};

// ============ 3. SIXTY FRAMES ============
const S03: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 335;
  if (t < c2) {
    const blank = t > 0.25 * d && Math.floor(t / 4) % 2 === 1;
    return (
      <Svg t={t}>
        {!blank ? (
          <g>
            <GameWorld t={t} />
            <Hero t={t} abs={abs} x={900} brow={0.6} mouth={-0.2} />
          </g>
        ) : (
          <g>
            <rect width={W} height={H} fill={PAPER} />
            <Label x={960} y={540} text="(nothing)" size={70} opacity={0.6} />
          </g>
        )}
        <Label x={1150} y={330} text={`FRAME ${(Math.floor(t / 2) % 60) + 1} / 60`} size={64} fill={RED} />
        <Pop t={t} from={0.1 * d} x={1150} y={250} text="60 FPS" size={90} />
      </Svg>
    );
  }
  const page = Math.floor((t - c2) / 3) % 6;
  return (
    <Svg t={t}>
      <GameWorld t={t} dim={0.1} />
      {[5, 4, 3, 2, 1, 0].map((i) => (
        <rect key={i} x={660 + i * 10} y={280 - i * 8} width={600} height={460} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
      ))}
      <g transform="translate(0 0)">
        <Hero t={t} abs={abs} x={960} y={700} scale={0.8} pose="run" walkPhase={page * 1.05} brow={0} mouth={0.3} />
      </g>
      <path d={`M 1260 ${300 + page * 10} q -60 ${120 - page * 20} -80 260`} stroke={INK} strokeWidth={4} fill="#ECE5D6" />
      <Pop t={t} from={c2 + 30} x={960} y={850} text="a flipbook: 60 pages a second" size={60} />
    </Svg>
  );
};

// ============ 4. PHYSICS ============
const S04: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 154;
  if (t < c2) {
    const j0 = 0.08 * d;
    const jd = 0.5 * d;
    const k = ip(t, [j0, j0 + jd], [0, 1]);
    const SM = 0.55;
    const hh = 286 * SM;
    const jy = jumpY(t, j0, jd, hh * 3.6);
    const steer = Math.sin(k * Math.PI * 2) * 160;
    const hx = 760 + steer;
    return (
      <Svg t={t}>
        <GameWorld t={t} />
        {/* height ruler: four of him */}
        {[0, 1, 2, 3].map((i) => (
          <g key={i} opacity={ip(t, [0.1 * d + i * 6, 0.1 * d + i * 6 + 4], [0, 1])}>
            <rect x={1300} y={GROUND - (i + 1) * hh} width={40} height={hh} fill={i % 2 ? "#F7F3EA" : "#F2C14E"} stroke={INK} strokeWidth={3} />
            <Label x={1370} y={GROUND - (i + 0.5) * hh} text={`x${i + 1}`} size={44} anchor="start" />
          </g>
        ))}
        <path d={Array.from({ length: 30 }, (_, i) => i / 29).map((kk, i) => `${i ? "L" : "M"} ${760 + Math.sin(kk * Math.PI * 2) * 160} ${GROUND - 4 * hh * 3.6 * kk * (1 - kk)}`).join(" ")} stroke={INK} strokeWidth={4} strokeDasharray="10 10" fill="none" opacity={0.5} />
        <Hero t={t} abs={abs} x={hx} y={GROUND + jy} scale={SM} pose={jy < 0 ? "jump" : "idle"} brow={-0.4} mouth={0.9} mouthOpen={jy < 0 ? 0.4 : 0} />
      </Svg>
    );
  }
  // coyote time: run off the ledge, hang, then jump
  const s2 = t - c2;
  const runX = ip(s2, [0, 40], [500, 880]);
  const hang = s2 > 40 && s2 < 110;
  const jumpStart = 110;
  const jx = ip(s2, [jumpStart, jumpStart + 40], [880, 1320]);
  const jy = jumpY(s2, jumpStart, 40, 200) + (s2 > jumpStart + 40 ? 0 : 0);
  return (
    <Svg t={t}>
      <GameWorld t={t} gaps={[[960, 1200]]} />
      <rect x={960} y={GROUND} width={240} height={H - GROUND} fill="#D8E8F2" />
      {s2 < jumpStart ? (
        <Hero t={t} abs={abs} x={hang ? 1000 : runX} y={GROUND} pose={hang ? "idle" : "run"} walkPhase={t * 0.6} brow={hang ? 0.9 : -0.2} mouth={hang ? -0.4 : 0.3} mouthOpen={hang ? 0.5 : 0} />
      ) : (
        <Hero t={t} abs={abs} x={lerp(1000, 1360, ip(s2, [jumpStart, jumpStart + 40], [0, 1]))} y={GROUND + jy} pose={jy < 0 ? "jump" : "idle"} brow={-0.4} mouth={0.8} />
      )}
      {hang ? (
        <g>
          <path d="M 1000 860 l 0 40 M 970 870 l -10 30 M 1030 870 l 10 30" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <Pop t={s2} from={50} x={1000} y={300} text="COYOTE TIME" size={86} fill={RED} />
          <Label x={1000} y={380} text="(a real design trick)" size={44} opacity={ip(s2, [60, 70], [0, 1])} />
        </g>
      ) : null}
      {void jx}
    </Svg>
  );
};

// ============ 5. POWER-UP ============
const S05: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 152;
  const bump = 0.18 * d;
  const pop = ip(t, [bump, bump + 20], [0, 1], Easing.out(Easing.quad));
  const fly = ip(t, [0.38 * d, 0.5 * d], [0, 1], ease);
  const hx = 900;
  const jy = jumpY(t, 0.1 * d, 0.16 * d, 220);
  if (t < c2) {
    const bandX = lerp(900, hx, fly);
    const bandY = lerp(380 - 120 * pop, GROUND - 300 * HS, fly);
    return (
      <Svg t={t}>
        <GameWorld t={t} />
        <Platform x={860} y={420} n={1} kind={t > bump ? "brick" : "q"} />
        {t > bump && fly < 1 ? (
          <g transform={`translate(${bandX} ${bandY})`}>
            <Glow id="pw" cx={0} cy={0} r={160} color="#F2B33D" intensity={0.8} />
            <ellipse cx={0} cy={0} rx={56} ry={18} fill="none" stroke={INK} strokeWidth={20} />
            <ellipse cx={0} cy={0} rx={56} ry={18} fill="none" stroke={RED} strokeWidth={14} />
          </g>
        ) : null}
        <Hero t={t} abs={abs} x={hx} y={GROUND + jy} pose={jy < 0 ? "jump" : "idle"} brow={fly >= 1 ? -0.4 : 0.3} mouth={fly >= 1 ? 1 : 0.4} hands={jy < 0 ? [null, [hx + 20, 500]] : undefined} />
        <Pop t={t} from={0.5 * d} x={960} y={250} text="POWER UP!" size={110} fill={RED} />
      </Svg>
    );
  }
  const scroll = (t - c2) * 30;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <GameWorld t={t} scroll={scroll} />
        <Hero t={t} abs={abs} x={800} y={GROUND + jumpY((t - c2) % 70, 10, 50, 300)} pose="run" walkPhase={t * 0.8} brow={-0.5} mouth={1} />
        <Pop t={t} from={c2 + 30} x={1300} y={300} text="the hero?" size={80} />
      </Svg>
      <At from={c2}>
        <SpeedLines cx={800} cy={600} />
      </At>
    </AbsoluteFill>
  );
};

// ============ 6. ENEMIES ============
const S06: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 241;
  const hit = 0.86 * d;
  const bx = t < c2 ? ip(t, [0, c2], [1500, 1250]) : ip(t, [c2, hit], [1250, 1020]);
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <GameWorld t={t} />
        <SpikeBlob x={bx} floor={GROUND} t={t} s={1.3} hitbox={t > 0.3 * d && t < c2 ? 1 : 0} />
        {t > 0.3 * d && t < c2 ? (
          <g>
            <rect x={bx - 50} y={GROUND - 120} width={100} height={100} fill="none" stroke="#2FA04A" strokeWidth={6} />
            <Label x={bx} y={GROUND - 210} text="danger zone: smaller" size={50} fill="#2FA04A" />
          </g>
        ) : null}
        <Hero t={t} abs={abs} x={t > hit ? ip(t, [hit, hit + 12], [800, 680]) : 800} brow={t > hit ? 1 : 0.4} mouth={t > hit ? -0.7 : 0} mouthOpen={t > hit ? 0.8 : 0} squash={t > hit ? ip(t, [hit, hit + 4, hit + 12], [0.8, 1.1, 1]) : 1} opacity={t > hit && Math.floor(t / 3) % 2 === 0 ? 0.4 : 1} />
        {t > c2 ? (
          <g opacity={ip(t, [c2, c2 + 8], [0, 1])}>
            <rect x={800 - 230} y={GROUND - HEROH - 60} width={460} height={HEROH + 60} fill="#E8283C" opacity={0.12} stroke="#E8283C" strokeWidth={6} strokeDasharray="14 8" />
            <Label x={800} y={GROUND - HEROH - 90} text="yours: HUGE" size={58} fill={RED} />
          </g>
        ) : null}
      </Svg>
      <At from={hit}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 7. GAME OVER ============
const S07: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 245;
  const dead = 0.16 * d;
  const reset = 0.55 * d;
  if (t < dead) {
    return (
      <Svg t={t}>
        <GameWorld t={t} gaps={[[880, 1120]]} />
        <rect x={880} y={GROUND} width={240} height={H - GROUND} fill="#D8E8F2" />
        <Hero t={t} abs={abs} x={ip(t, [0, dead], [620, 990])} y={GROUND + ip(t, [0.08 * d, dead], [0, 300], Easing.in(Easing.quad))} pose="jump" brow={1} mouth={-0.7} mouthOpen={1} />
      </Svg>
    );
  }
  if (t < reset) {
    return (
      <Svg t={t}>
        <rect width={W} height={H} fill="#141414" />
        <BigText text="GAME OVER" k={ip(t, [dead, dead + 8, dead + 14], [2.5, 0.9, 1])} color={RED} />
        <Label x={960} y={760} text="everything resets…" size={60} fill={PAPER} opacity={ip(t, [0.3 * d, 0.35 * d], [0, 1])} />
      </Svg>
    );
  }
  const rw = ip(t, [reset, reset + 20], [1, 0]);
  return (
    <Svg t={t}>
      <GameWorld t={t} />
      <Checkpoint x={460} floor={GROUND} t={t} on />
      <GameCoin x={1100} y={500} t={t} />
      <GameCoin x={1200} y={500} t={t} />
      <SpikeBlob x={1500} floor={GROUND} t={t} s={1.1} />
      <Hero t={t} abs={abs} x={700} brow={0.6} mouth={-0.3} />
      {rw > 0 ? (
        <g opacity={rw}>
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={0} y1={100 + i * 80} x2={W} y2={100 + i * 80 + 20} stroke={INK} strokeWidth={6} opacity={0.4} />
          ))}
          <Label x={960} y={300} text="◀◀ REWIND" size={90} />
        </g>
      ) : null}
      <Label x={700} y={330} text="(but you remember)" size={52} fill={RED} opacity={ip(t, [reset + 30, reset + 40], [0, 1])} />
      {t > c2 ? <Pop t={t} from={c2} x={1350} y={330} text="GAME OVER x40" size={78} fill={RED} /> : null}
    </Svg>
  );
};

// ============ 8. THE VILLAGER ============
const S08: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 262;
  const count = Math.round(ip(t, [0.1 * d, 0.55 * d], [1, 4000]));
  const bubbles = Math.min(5, Math.floor(ip(t, [0.05 * d, 0.5 * d], [1, 5.99])));
  return (
    <Svg t={t}>
      <GameWorld t={t} />
      <Villager t={t} x={1200} />
      <Hero t={t} abs={abs} x={760} brow={t > c2 ? 0.8 : 0.3} mouth={t > c2 ? -0.4 : 0.1} mouthOpen={t > c2 && t < c2 + 0.5 * (d - c2) ? 0.8 : 0} hands={t > c2 && t < c2 + 0.5 * (d - c2) ? [[680, 520], [860, 500]] : undefined} />
      {t < c2 ? (
        Array.from({ length: bubbles }, (_, i) => <SpeechBubble key={i} x={1250 + (i % 2) * 60} y={480 - i * 70} text="Nice weather in Level One!" size={40} tail={i === 0 ? [1200, 560] : undefined} opacity={i === bubbles - 1 ? 1 : 0.55} />)
      ) : (
        <g>
          {t < c2 + 0.5 * (d - c2) ? (
            <g>
              <SpeechBubble x={620} y={360} text="HELLO?!" size={56} tail={[720, 460]} />
              <SpeechBubble x={560} y={230} text="PLEASE!" size={50} />
            </g>
          ) : (
            <SpeechBubble x={1250} y={480} text="Nice weather in Level One!" size={40} tail={[1200, 560]} />
          )}
        </g>
      )}
      <Label x={560} y={330} text={`x${count.toLocaleString("en-US")}`} size={80} fill={RED} />
    </Svg>
  );
};

// ============ 9. FROZEN ============
const S09: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 273;
  if (t < c2) {
    const items = [
      ["hungry", 0.15],
      ["tired", 0.28],
      ["older", 0.41],
    ] as const;
    return (
      <Svg t={t}>
        <GameWorld t={t} />
        <Hero t={t} abs={abs} x={600} brow={0.5} mouth={-0.1} />
        <rect x={980} y={260} width={620} height={420} rx={20} fill="#FBFAF6" stroke={INK} strokeWidth={5} />
        {items.map(([w, f], i) => (
          <g key={w} opacity={ip(t, [f * d, f * d + 5], [0, 1])}>
            <Label x={1040} y={360 + i * 110} text={`never ${w}`} size={64} anchor="start" />
            <Label x={1520} y={360 + i * 110} text="✗" size={74} fill={RED} />
          </g>
        ))}
      </Svg>
    );
  }
  const s2 = t - c2;
  return (
    <Svg t={t}>
      <GameWorld t={t} />
      <Hero t={t} abs={abs} x={700} brow={0.7} mouth={-0.2} headRot={-12} />
      <g transform="translate(1200 380)">
        <circle cx={0} cy={0} r={110} fill="#F7F3EA" stroke={INK} strokeWidth={6} />
        <line x1={0} y1={0} x2={Math.sin(s2 * 0.4) * 80} y2={-Math.cos(s2 * 0.4) * 80} stroke={INK} strokeWidth={6} />
        <line x1={0} y1={0} x2={Math.sin(s2 * 0.05) * 55} y2={-Math.cos(s2 * 0.05) * 55} stroke={RED} strokeWidth={8} />
      </g>
      <Label x={1650} y={360} text="← sun: stuck" size={50} anchor="end" opacity={0} />
      <Pop t={t} from={c2 + 40} x={1200} y={590} text="the sun never moves" size={54} fill={RED} />
    </Svg>
  );
};

// ============ 10. SPEEDRUN ============
const S10: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 322;
  const loopA = (k: number) => 900 + Math.sin(k) * 200;
  const ka = t * 0.05;
  const run = t < c2;
  const hx = ip(t, [0.05 * d, 0.65 * d], [250, 1580]);
  const jy = jumpY(t, 0.18 * d, 0.1 * d, 260) + jumpY(t, 0.36 * d, 0.1 * d, 260) + jumpY(t, 0.52 * d, 0.1 * d, 300);
  const timer = (ip(t, [0.05 * d, 0.65 * d], [0, 41.07])).toFixed(2);
  return (
    <Svg t={t}>
      <GameWorld t={t} />
      <path d={`M 700 ${GROUND + 20} H 1100`} stroke={RED} strokeWidth={4} strokeDasharray="10 8" />
      <path d={`M 1250 ${GROUND + 20} H 1650`} stroke={RED} strokeWidth={4} strokeDasharray="10 8" />
      <SpikeBlob x={loopA(ka)} floor={GROUND} t={t} s={0.9} facing={Math.cos(ka) > 0 ? 1 : -1} />
      <SpikeBlob x={1450 + Math.sin(ka * 1.3 + 2) * 200} floor={GROUND} t={t} s={0.9} facing={Math.cos(ka * 1.3 + 2) > 0 ? 1 : -1} />
      {[1000, 1100, 1200].map((cx) => (t < 0.5 * d + (cx - 1000) * 0.05 ? <GameCoin key={cx} x={cx} y={440} t={t} /> : null))}
      {run || t < c2 + 10 ? <Hero t={t} abs={abs} x={hx} y={GROUND + jy} pose={jy < 0 ? "jump" : "run"} walkPhase={t * 0.7} brow={-0.6} mouth={0.4} /> : <Hero t={t} abs={abs} x={1580} brow={-0.4} mouth={1} />}
      <Label x={1250} y={260} text={`⏱ ${timer}`} size={72} />
      <Pop t={t} from={0.72 * d} x={960} y={330} text="NO HITS. PERFECT." size={96} fill="#2FA04A" rot={-4} />
    </Svg>
  );
};

// ============ 11. GLITCH ============
const S11: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 127;
  const clip = ip(t, [0.12 * d, 0.22 * d], [0, 1]);
  const tear = ip(t, [0.18 * d, 0.3 * d], [0, 1], ease);
  const n = Math.round(ip(t, [0.42 * d, 0.62 * d], [252, 256]));
  return (
    <Svg t={t}>
      <GameWorld t={t} />
      {tear > 0 ? <CodeLayer x={960 - 520 * tear} y={200} w={1040 * tear + 1} h={GROUND - 200} t={t} hot={t > 0.6 * d} /> : null}
      <Platform x={1040} y={GROUND - BLOCK * 4} n={1} />
      {Array.from({ length: 4 }, (_, i) => (tear < 0.5 ? <GameBlock key={i} x={1040} y={GROUND - BLOCK * (i + 1)} /> : null))}
      <Hero t={t} abs={abs} x={lerp(900, 1180, clip)} brow={tear > 0 ? 1 : -0.5} mouth={tear > 0 ? -0.4 : 0} mouthOpen={tear > 0 ? 0.6 : 0} opacity={clip > 0 && clip < 1 && Math.floor(t / 2) % 2 ? 0.4 : 1} />
      {t > c2 ? (
        <g>
          <rect x={1510} y={300} width={330} height={170} rx={16} fill="#FBFAF6" stroke={INK} strokeWidth={5} />
          <Label x={1675} y={410} text={n > 255 ? "0 ?!" : `${n}`} size={110} fill={n > 255 ? RED : INK} />
          <Label x={1675} y={520} text="max: 255" size={50} />
        </g>
      ) : null}
      {t > 0.66 * d ? (
        <g>
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={980 + (i % 7) * 120} y={200 + Math.floor(i / 7) * 300 + ((t * 7 + i * 31) % 60)} width={110} height={70} fill={i % 3 ? "#59E07A" : "#E8283C"} opacity={0.5} />
          ))}
          <Pop t={t} from={0.7 * d} x={500} y={330} text="KILL SCREEN" size={84} fill={RED} />
        </g>
      ) : null}
    </Svg>
  );
};

// ============ 12. THE SHADOW ============
const PixelShadow: React.FC<{ t: number; x: number; s: number; k: number }> = ({ t, x, s, k }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={-1} />
    {Array.from({ length: 10 }, (_, i) => (
      <rect key={i} x={x - 120 * s + ((i * 53 + Math.floor(t / 3) * 17) % (240 * s))} y={GROUND - 300 * s + ((i * 97) % (280 * s))} width={18 * s} height={18 * s} fill="#2A2A2A" stroke={VIOLET} strokeWidth={2} />
    ))}
  </g>
);
const S12: React.FC<SP> = ({ t, d, abs }) => {
  const walk = t > 0.55 * d;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <GameWorld t={t} dim={0.45} />
        <PixelShadow t={t} x={1300} s={1.5} k={ip(t, [0.03 * d, 0.15 * d], [0, 1])} />
        <Hero t={t} abs={abs} x={walk ? ip(t, [0.55 * d, d], [700, 820]) : 700} pose={walk ? "walk" : "idle"} walkPhase={t * 0.3} brow={walk ? 1 : 0.6} mouth={-0.4} mouthOpen={walk ? 0.6 : 0} />
        {walk ? <Pop t={t} from={0.6 * d} x={700} y={420} text="?!" size={100} fill={RED} /> : null}
      </Svg>
      <SText text="You're just pixels." from={0.1 * d} dur={0.45 * d} x={1300} y={150} />
    </AbsoluteFill>
  );
};

// ============ 13. PUPPET ============
const S13: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 235;
  const presses = [0.15 * d, 0.35 * d];
  const press = presses.some((p) => t > p && t < p + 10) ? 1 : 0;
  const jy = presses.reduce((acc, p) => acc + jumpY(t, p, 30, 130), 0);
  const ctrlK = ip(t, [0.05 * d, 0.12 * d], [0, 0.75]);
  return (
    <Svg t={t}>
      <GameWorld t={t} dim={0.2} />
      <SkyController x={960} y={160} s={0.85} press={press} opacity={ctrlK} />
      {/* puppet strings */}
      {[-60, 0, 60].map((sx) => (
        <line key={sx} x1={960 + sx * 2} y1={290} x2={860 + sx} y2={GROUND - HEROH + 40 + jy} stroke={INK} strokeWidth={2} opacity={ctrlK * 0.7} strokeDasharray="6 6" />
      ))}
      <Hero t={t} abs={abs} x={t > c2 ? ip(t, [c2, d], [860, 1000]) : 860} y={GROUND + jy} pose={jy < 0 ? "jump" : t > c2 ? "walk" : "idle"} walkPhase={t * 0.3} brow={0.9} mouth={-0.5} mouthOpen={0.5} headRot={t < c2 ? -16 : 0} />
      {t > c2 ? <Pop t={t} from={c2 + 20} x={1400} y={560} text="STAND STILL!" size={66} fill={RED} /> : null}
    </Svg>
  );
};

// ============ 14. PLAYER ONE ============
const S14: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 255;
  const land = 0.2 * d;
  const p1y = t < land ? ip(t, [0.05 * d, land], [-500, GROUND], Easing.in(Easing.quad)) : GROUND;
  const presses = [0.35 * d, 0.5 * d];
  const jy = presses.reduce((acc, p) => acc + jumpY(t, p, 30, 220), 0);
  const press = presses.some((p) => t > p && t < p + 10) ? 1 : 0;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <GameWorld t={t} />
        <SkyController x={960} y={200} s={0.9} press={press} opacity={0.6} />
        <Hero t={t} abs={abs} x={520} brow={0.8} mouth={-0.2} mouthOpen={0.3} />
        <P1 t={t} abs={abs} x={1250} y={p1y + jy} pose={jy < 0 || t < land ? "jump" : "idle"} squash={t > land ? ip(t, [land, land + 4, land + 12], [0.7, 1.1, 1]) : 1} label={t > c2 ? ip(t, [c2 + 10, c2 + 16, c2 + 22], [0, 1.3, 1]) : 0} />
      </Svg>
      <At from={land}>
        <SpeedLines cx={1250} cy={GROUND - 200} />
      </At>
    </AbsoluteFill>
  );
};

// ============ 15. NO LABEL ============
const S15: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 125;
  if (t < c2) {
    return (
      <PushIn k={ip(t, [0, c2], [1, 1.3])} ox={600} oy={500}>
        <Svg t={t}>
          <GameWorld t={t} />
          <P1 t={t} abs={abs} x={1300} label={1} />
          <Hero t={t} abs={abs} x={600} brow={0.6} mouth={-0.1} headRot={-14} />
          <rect x={540} y={GROUND - HEROH - 130} width={120} height={70} rx={12} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
          <Label x={600} y={GROUND - HEROH - 150} text="no label" size={50} fill={RED} />
          <PixelShadow t={t} x={170} s={1} k={Math.floor(t / 4) % 2 ? 0.25 : 0.6} />
        </Svg>
      </PushIn>
    );
  }
  const items = ["the headband", "the speedrun", "the glitch"];
  return (
    <Svg t={t}>
      <GameWorld t={t} />
      <Hero t={t} abs={abs} x={500} brow={-0.3} mouth={0.6} />
      {items.map((w, i) => (
        <g key={w} opacity={ip(t, [(0.55 + i * 0.1) * d, (0.55 + i * 0.1) * d + 5], [0, 1])}>
          <Label x={1000} y={360 + i * 120} text={w} size={62} anchor="start" />
          <Label x={1520} y={360 + i * 120} text="YOURS ✓" size={62} fill="#2FA04A" anchor="start" />
        </g>
      ))}
    </Svg>
  );
};

// ============ 16. THE KID WANTS TO QUIT ============
const S16: React.FC<SP> = ({ t, d, abs }) => {
  const c3 = 311;
  const tries = Math.round(ip(t, [0.35 * d, 0.62 * d], [1, 200]));
  const cyc = t % 60;
  const p1hit = cyc > 30 && cyc < 45;
  if (t < c3) {
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <GameWorld t={t} dim={0.15} />
          <RobotBoss x={1500} floor={GROUND} t={t} charge={cyc < 30 ? cyc / 30 : 0} />
          {cyc >= 28 && cyc < 34 ? <rect x={700} y={GROUND - 340} width={500} height={50} fill="#FF5A3C" stroke={INK} strokeWidth={3} /> : null}
          <P1 t={t} abs={abs} x={600} brow={p1hit ? 1 : -0.3} mouth={p1hit ? -0.7 : 0.2} mouthOpen={p1hit ? 0.8 : 0} opacity={p1hit && Math.floor(t / 3) % 2 ? 0.3 : 1} />
          <Hero t={t} abs={abs} x={200} brow={0.6} mouth={-0.3} />
          {t > 0.35 * d ? <Label x={960} y={260} text={`TRY #${tries}`} size={90} fill={RED} /> : null}
        </Svg>
      </AbsoluteFill>
    );
  }
  return (
    <Svg t={t}>
      <GameWorld t={t} dim={0.4} />
      <P1 t={t} abs={abs} x={700} brow={0.8} mouth={-0.4} />
      <Hero t={t} abs={abs} x={300} brow={0.9} mouth={-0.5} headRot={-18} />
      <SpeechBubble x={1100} y={300} text="This game is too hard. I'm quitting." size={60} tail={[1100, 80]} opacity={ip(t, [c3 + 40, c3 + 50], [0, 1])} />
      <Label x={1100} y={170} text="(from outside the sky)" size={44} fill={PAPER} opacity={ip(t, [c3 + 40, c3 + 50], [0, 1])} />
    </Svg>
  );
};

// ============ 17. FADING ============
const S17: React.FC<SP> = ({ t, d, abs }) => {
  const eat = ip(t, [0, d], [0, 1]);
  const secs = Math.max(0, 10 - Math.floor(ip(t, [0, d], [0, 6])));
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <GameWorld t={t} dim={0.5} flicker={1} />
        <Villager t={t} x={420} facing={1} mouth={0.2} />
        <Hero t={t} abs={abs} x={760} brow={1} mouth={-0.7} mouthOpen={0.5} />
        <PixelShadow t={t} x={1320} s={ip(t, [0, d], [1.8, 2.4])} k={1} />
        {Array.from({ length: 40 }, (_, i) => {
          const side = i % 4;
          const k = Math.min(1, eat * 1.4 * (0.4 + 0.6 * ((i * 37) % 10) / 10));
          const sz = 120;
          const x = side === 0 ? (i * 53) % W : side === 1 ? W - sz * k * 2 : side === 2 ? (i * 91) % W : 0;
          const y = side === 0 ? 0 : side === 1 ? (i * 71) % H : side === 2 ? H - sz * k * 2 : (i * 47) % H;
          return <rect key={i} x={x} y={y} width={sz * k * 2} height={sz * k * 2} fill="#050505" />;
        })}
        <Label x={960} y={980} text={`POWER OFF IN ${secs}…`} size={60} fill={PAPER} />
      </Svg>
      <SText text="You can't stop him." from={0.45 * d} dur={0.55 * d} x={1320} y={130} />
    </AbsoluteFill>
  );
};

// ============ 18. SECRET HELP ============
const S18: React.FC<SP> = ({ t, d, abs }) => {
  const c3 = 314;
  if (t < c3) {
    return (
      <Svg t={t}>
        <GameWorld t={t} dim={0.1} />
        <Platform x={1200} y={GROUND - BLOCK * 2} n={2} kind="crate" />
        <Platform x={1200} y={GROUND - BLOCK} n={2} kind="crate" />
        <Hero t={t} abs={abs} x={1380} y={GROUND} brow={-0.6} mouth={0.2} headRot={-10} squat={0.6} pose="squat" />
        <P1 t={t} abs={abs} x={ip(t, [0.05 * d, 0.5 * d], [200, 900])} pose="run" walkPhase={t * 0.5} />
        <Pop t={t} from={122} x={960} y={300} text="seventy days of patterns" size={66} />
        <Pop t={t} from={200} x={960} y={380} text="→ in secret" size={56} fill={RED} />
      </Svg>
    );
  }
  const part = Math.min(2, Math.floor(ip(t, [c3, d], [0, 2.999])));
  const pk = ip(t, [c3 + part * ((d - c3) / 3), c3 + (part + 1) * ((d - c3) / 3)], [0, 1]);
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <GameWorld t={t} gaps={part === 0 ? [[800, 1120]] : []} />
        {part === 0 ? (
          <g>
            <rect x={800} y={GROUND} width={320} height={H - GROUND} fill="#D8E8F2" />
            <Platform x={800} y={lerp(300, GROUND, Math.min(1, pk * 2))} n={4} kind="brick" />
            <Hero t={t} abs={abs} x={1400} brow={-0.5} mouth={0.5} hands={[[1300, 500], null]} />
            <P1 t={t} abs={abs} x={ip(pk, [0.4, 1], [500, 1150])} pose="run" walkPhase={t * 0.5} />
            <Label x={960} y={240} text="a bridge, right on time" size={60} />
          </g>
        ) : part === 1 ? (
          <g>
            <circle cx={lerp(1700, 1080, pk)} cy={GROUND - 120} r={44} fill="#FF7A2A" stroke={INK} strokeWidth={4} />
            <GameBlock x={1000} y={GROUND - BLOCK} kind="crate" />
            <Hero t={t} abs={abs} x={900} pose="squat" squat={0.4} hands={[[990, GROUND - 50], [1000, GROUND - 40]]} brow={-0.6} />
            <P1 t={t} abs={abs} x={500} />
            <Label x={960} y={240} text="a crate vs. a fireball" size={60} />
          </g>
        ) : (
          <g>
            <rect x={1100} y={GROUND - 160} width={40} height={160} fill="#B5B0A6" stroke={INK} strokeWidth={4} />
            <line x1={1120} y1={GROUND - 160} x2={pk > 0.3 ? 1180 : 1060} y2={GROUND - 240} stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <circle cx={pk > 0.3 ? 1180 : 1060} cy={GROUND - 240} r={18} fill={pk > 0.3 ? "#2FA04A" : RED} stroke={INK} strokeWidth={4} />
            <Hero t={t} abs={abs} x={1260} brow={-0.4} mouth={0.7} hands={[[1180, GROUND - 240], null]} />
            <P1 t={t} abs={abs} x={ip(pk, [0.5, 1], [300, 700])} pose="run" walkPhase={t * 0.5} />
            <Label x={960} y={240} text="a switch, already flicked" size={60} />
          </g>
        )}
      </Svg>
    </AbsoluteFill>
  );
};

// ============ 19. EASIER ============
const S19: React.FC<SP> = ({ t, d, abs }) => (
  <Svg t={t}>
    <GameWorld t={t} scroll={t * 14} />
    <P1 t={t} abs={abs} x={1000} pose="run" walkPhase={t * 0.6} mouth={0.9} />
    <Hero t={t} abs={abs} x={500} brow={-0.4} mouth={0.8} />
    <PixelShadow t={t} x={180} s={0.6} k={0.5} />
    <SpeechBubble x={1100} y={240} text="Wait… I think I can do this." size={62} tail={[1100, 80]} opacity={ip(t, [0.08 * d, 0.14 * d], [0, 1])} />
  </Svg>
);

// ============ 20. FINAL BOSS ============
const S20: React.FC<SP> = ({ t, d, abs }) => {
  const fire = 0.45 * d;
  const hitT = 0.62 * d;
  const charge = ip(t, [0, fire], [0, 1]);
  const leap = ip(t, [0.38 * d, hitT], [0, 1], ease);
  const beamOn = t > fire && t < hitT + 20;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <GameWorld t={t} dim={0.25} />
        <RobotBoss x={1550} floor={GROUND} t={t} charge={t < fire ? charge : 0} />
        <P1 t={t} abs={abs} x={500} brow={1} mouth={-0.6} mouthOpen={0.7} />
        {beamOn ? (
          <g>
            <Glow id="beam" cx={1000} cy={GROUND - 300} r={400} color="#FF5A3C" intensity={0.9} />
            <rect x={t < hitT ? 560 : 900} y={GROUND - 330} width={t < hitT ? 700 : 360} height={70} rx={35} fill="#FFE14D" stroke="#E8283C" strokeWidth={10} />
          </g>
        ) : null}
        <Hero t={t} abs={abs} x={lerp(250, 860, leap)} y={GROUND + jumpY(t, 0.38 * d, hitT - 0.38 * d + 10, 120)} pose={leap > 0 && leap < 1 ? "jump" : "idle"} brow={-0.8} mouth={-0.2} hands={leap > 0.5 ? [[960, 560], [980, 520]] : undefined} opacity={t > hitT && Math.floor(t / 3) % 2 ? 0.3 : 1} />
        {t > hitT ? <Heart x={860} y={300} s={ip(t, [hitT, hitT + 8], [1, 3])} broken /> : null}
        {t > hitT + 20 ? <Label x={860} y={460} text="LAST LIFE" size={80} fill={RED} /> : null}
      </Svg>
      <At from={hitT}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 21. CONTINUE? ============
const S21: React.FC<SP> = ({ t, d }) => {
  const c2 = 154;
  const n = Math.max(7, 10 - Math.floor(ip(t, [0.25 * d, c2], [0, 3.99])));
  const yes = t > 0.7 * d;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <rect width={W} height={H} fill="#0E0E12" />
        <BigText text="CONTINUE?" k={ip(t, [0.1 * d, 0.14 * d], [0, 1])} y={420} size={180} />
        {t > 0.25 * d ? <Label x={960} y={650} text={[10, 9, 8, 7].filter((v) => v >= n).join("  ·  ")} size={110} fill={RED} /> : null}
        <g opacity={ip(t, [0.14 * d, 0.2 * d], [0, 1])}>
          <Label x={760} y={840} text={yes ? "▶ YES" : "YES"} size={80} fill={yes ? "#FFE14D" : PAPER} />
          <Label x={1160} y={840} text="NO" size={80} fill={PAPER} />
        </g>
      </Svg>
      <At from={0.7 * d}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 22. ENDING ============
const S22: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 162;
  const c3 = 372;
  if (t < c2) {
    const boom = 0.12 * d;
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <GameWorld t={t} />
          <Checkpoint x={200} floor={GROUND} t={t} on />
          {t < boom ? <RobotBoss x={1550} floor={GROUND} t={t} hurt={ip(t, [0, boom], [0, 1])} /> : null}
          {t >= boom
            ? Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                const r = (t - boom) * 12;
                return <rect key={i} x={1550 + Math.cos(a) * r} y={GROUND - 300 + Math.sin(a) * r + ((t - boom) ** 2) * 0.3} width={50} height={50} fill="#CFCAC0" stroke={INK} strokeWidth={3} transform={`rotate(${(t - boom) * 8 + i * 30} ${1550 + Math.cos(a) * r} ${GROUND - 300 + Math.sin(a) * r})`} />;
              })
            : null}
          {t >= boom
            ? [0, 1, 2].map((i) => {
                const k = ip(t - boom - i * 12, [0, 30], [0, 1]);
                return k > 0 ? (
                  <g key={i} opacity={1 - k * 0.6}>
                    {Array.from({ length: 10 }, (_, j) => {
                      const a = (j / 10) * Math.PI * 2;
                      return <line key={j} x1={600 + i * 400} y1={250 + (i % 2) * 80} x2={600 + i * 400 + Math.cos(a) * 120 * k} y2={250 + (i % 2) * 80 + Math.sin(a) * 120 * k} stroke={[RED, "#F2C14E", P1C][i]} strokeWidth={6} strokeLinecap="round" />;
                    })}
                  </g>
                ) : null;
              })
            : null}
          <Hero t={t} abs={abs} x={420} squash={ip(t, [0, 4, 10], [0.7, 1.1, 1])} brow={-0.3} mouth={1} />
          <P1 t={t} abs={abs} x={1000} y={GROUND + jumpY(t, boom, 40, 160)} pose={t > boom && t < boom + 40 ? "jump" : "idle"} mouth={1} />
          <Villager t={t} x={1700} />
          <SpeechBubble x={1600} y={480} text="What a day!" size={50} tail={[1690, 560]} opacity={ip(t, [0.45 * d, 0.5 * d], [0, 1])} />
        </Svg>
      </AbsoluteFill>
    );
  }
  if (t < c3) {
    const roll = ip(t, [c2, c3 - 40], [0, 600]);
    const lines: [string, string][] = [
      ["CREDITS", PAPER],
      ["Player One ……… the kid", PAPER],
      ["Robot Boss ……… himself", PAPER],
      ["Villager ……… Nice Weather", PAPER],
      ["★ SECRET HELPER ★", "#FFE14D"],
    ];
    return (
      <Svg t={t}>
        <rect width={W} height={H} fill="#0E0E12" />
        {lines.map(([l, c], i) => (
          <Label key={l} x={760} y={1000 + i * 110 - roll} text={l} size={i === 0 ? 90 : i === 4 ? 80 : 56} fill={c} />
        ))}
        <Hero t={t} abs={abs} x={1180} y={1000 + 4 * 110 - roll + 30} scale={0.45} brow={-0.3} mouth={1} />
        <SpeechBubble x={1150} y={170} text="There's a secret character who helps you!" size={50} tail={[1150, 40]} opacity={ip(t, [c2 + 60, c2 + 70], [0, 1])} />
      </Svg>
    );
  }
  return (
    <PushIn k={ip(t, [c3, d], [1, 1.12])} ox={900} oy={640}>
      <Svg t={t}>
        <GameWorld t={t} />
        <Platform x={760} y={GROUND - BLOCK} n={3} kind="brick" />
        <Hero t={t} abs={abs} x={940} y={GROUND - BLOCK - 4 + 78 * HS} pose="sit" feet={[[1000, GROUND], [1020, GROUND]]} brow={-0.3} mouth={1} eyesClosed={t > c3 + 60} />
        <Villager t={t} x={1260} />
        <Label x={1000} y={300} text="still trapped. happy anyway." size={64} opacity={ip(t, [c3 + 40, c3 + 50], [0, 1])} />
      </Svg>
    </PushIn>
  );
};

// ---------------- counters (DAY + hearts) ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01],
  ["s02-wake", S02],
  ["s03-frames", S03],
  ["s04-physics", S04],
  ["s05-power", S05],
  ["s06-enemy", S06],
  ["s07-gameover", S07],
  ["s08-villager", S08],
  ["s09-frozen", S09],
  ["s10-speedrun", S10],
  ["s11-glitch", S11],
  ["s12-shadow", S12],
  ["s13-puppet", S13],
  ["s14-p1", S14],
  ["s15-npc", S15],
  ["s16-quit", S16],
  ["s17-fade", S17],
  ["s18-help", S18],
  ["s19-easier", S19],
  ["s20-boss", S20],
  ["s21-continue", S21],
  ["s22-end", S22],
];
const dayAt = (f: number) => {
  let day = 1;
  let from = 0;
  for (const [id] of ORDER) {
    if (f >= SC[id].from && META[id].day !== day) {
      day = META[id].day;
      from = SC[id].from;
    }
  }
  return { day, from };
};
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f >= TITLE.from) return null;
  if (f >= SC["s21-continue"].from && f < SC["s22-end"].from) return null;
  const { day, from } = dayAt(f);
  const k = spring({ frame: f - from, fps, config: { damping: 8, stiffness: 220 } });
  const { l, from: lf } = livesAt(f);
  const lost = f - lf < 18 && lf > 0;
  return (
    <>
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
        DAY {day}
      </div>
      <svg width={300} height={80} style={{ position: "absolute", left: 40, top: BAR + 96 }}>
        {[0, 1, 2].map((i) => {
          const full = i < l;
          const breaking = lost && i === l;
          const s = breaking ? 1.2 + (f - lf) * 0.03 : 1;
          return <Heart key={i} x={44 + i * 76} y={40} s={s} broken={!full} fill={RED} />;
        })}
      </svg>
    </>
  );
};

// ---------------- sound ----------------
const WORD = "CONTINUE";
const DARK_FROM = SC["s12-shadow"].from;
const droneVolume = (abs: number) =>
  interpolate(abs, [DARK_FROM - 60, DARK_FROM, SC["s17-fade"].from, SC["s17-fade"].from + 180, SC["s18-help"].from + 60, SC["s20-boss"].from, SC["s21-continue"].from + 240], [0, 0.1, 0.18, 0.22, 0, 0.12, 0], clamp);
// the endless cheerful game tune (it never stops… until the world starts to die)
const tuneVolume = (abs: number) =>
  interpolate(
    abs,
    [0, SC["s02-wake"].from + 280, SC["s02-wake"].from + 300, DARK_FROM - 30, DARK_FROM, SC["s14-p1"].from, SC["s14-p1"].from + 30, SC["s16-quit"].from + 300, SC["s17-fade"].from, SC["s18-help"].from, SC["s18-help"].from + 30, SC["s20-boss"].from, SC["s20-boss"].from + 10, SC["s22-end"].from, SC["s22-end"].from + 20, TITLE.from - 30, TITLE.from],
    [0.05, 0.05, 0.08, 0.08, 0.02, 0.02, 0.07, 0.07, 0, 0, 0.07, 0.07, 0, 0, 0.09, 0.09, 0],
    clamp,
  );
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) => (META[id].sfx ?? []).filter(([, , v]) => v > 0).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={at(id, x)} src={sfx(name)} volume={vol} />));
  const drones = Array.from({ length: Math.ceil((SC["s21-continue"].from + 240 - DARK_FROM) / 300) + 1 }, (_, i) => DARK_FROM - 60 + i * 300);
  const tunes = Array.from({ length: Math.ceil(TITLE.from / 240) }, (_, i) => i * 240);
  const warm = [SC["s19-easier"].from, SC["s22-end"].from + 370, TITLE.from + 120];
  return (
    <>
      <VoiceTrack manifest={VO} />
      {tunes.map((s) => (
        <Audio key={`tune-${s}`} name="Game tune" from={s} src={sfx("chiptune")} durationInFrames={240} volume={(f) => tuneVolume(s + f)} />
      ))}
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
        <TitleCard word={WORD} line1="You're not the player. You never were." line2="…so what will you choose?" />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const TrappedInGame: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
