// "What If You Shrunk 1 Inch Every Single Day?"  —  word: SMALL
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, RepCounter, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import {
  CarpetFront,
  CarpetJungle,
  Cat,
  CurtainWall,
  DandelionSeed,
  Defs,
  Doorframe,
  GiantCookie,
  Glow,
  Kitchen,
  LivingRoom,
  RoomShell,
  SillWorld,
  Stairs,
  STAIRS,
  stairY,
  WaterDrop,
  WobblyRect,
} from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const SHRINK_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";

// ---------------- per-scene data ----------------
type Cue = [number, string, number];
type Meta = { day: number; compare?: string; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-door": { day: 0, sfx: [0, 30, 60, 90, 120, 150, 180].flatMap((f) => [[f, "zip", 0.45], [f + 4, "pop", 0.2]] as Cue[]) },
  "s02-countdown": { day: 0, sfx: [[0.1, "whoosh", 0.25], [0.3, "tick", 0.4], [0.45, "tick", 0.4], [0.6, "tick", 0.4], [0.75, "tick", 0.4], [0.86, "pop", 0.4]] },
  "s03-science": { day: 0, sfx: [[0.1, "zip", 0.35], [0.55, "pop", 0.35], [0.68, "pop", 0.35], [0.81, "pop", 0.35]] },
  "s04-baggy": { day: 2, sfx: [[0, "zip", 0.3], [0.1, "step", 0.3], [0.25, "step", 0.3], [0.4, "step", 0.3], [0.55, "step", 0.3], [0.7, "whoosh", 0.3], [0.74, "hit", 0.25], [0.74, "boing", 0.3]] },
  "s05-tape": { day: 2, sfx: [[0.1, "rip", 0.25], [0.3, "pop", 0.45], [0.7, "click", 0.4]] },
  "s06-shelf": { day: 5, sfx: [[0, "zip", 0.3], [0.18, "whoosh", 0.25], [0.3, "step", 0.4], [0.45, "creak", 0.3], [0.7, "step", 0.35]] },
  "s07-week": { day: 7, sfx: [[0, "zip", 0.3], [0.5, "pop", 0.3]] },
  "s08-kitchen": { day: 20, compare: "= A 10-YEAR-OLD", sfx: [[0, "zip", 0.35], [0.03, "pop", 0.4], [0.55, "creak", 0.35], [0.6, "step", 0.35]] },
  "s09-strong": { day: 20, sfx: [[0.15, "creak", 0.4], [0.25, "whoosh", 0.3], [0.6, "pop", 0.35], [0.72, "pop", 0.35], [0.84, "pop", 0.35]] },
  "s10-cold": { day: 20, sfx: [[0.3, "click", 0.3], [0.45, "click", 0.3], [0.6, "click", 0.3], [0.3, "pop", 0.35], [0.45, "pop", 0.35], [0.6, "pop", 0.35]] },
  "s11-stairs": { day: 40, compare: "= A TODDLER", sfx: [[0, "zip", 0.35], [0.03, "pop", 0.4], [0.2, "step", 0.35], [0.38, "step", 0.35], [0.56, "step", 0.35], [0.74, "step", 0.35], [0.9, "step", 0.35]] },
  "s12-voice": { day: 40, sfx: [[0.12, "squeakvoice", 0.5], [0.45, "squeakvoice", 0.5], [0.75, "gasp", 0.3]] },
  "s13-shadow": { day: 40, sfx: [[0.05, "whoosh", 0.6], [0.15, "creak", 0.3]] },
  "s14-heart": { day: 40, sfx: [0.05, 0.2, 0.33, 0.44, 0.53, 0.6, 0.66, 0.71, 0.75, 0.79, 0.83, 0.86, 0.89, 0.92, 0.95].map((f) => [f, "heartbeat", 0.45] as Cue) },
  "s15-carpet": { day: 60, compare: "= A CAT", sfx: [[0, "zip", 0.35], [0.03, "pop", 0.4], [0.1, "step", 0.25], [0.3, "step", 0.25], [0.5, "step", 0.25], [0.7, "step", 0.25], [0.9, "step", 0.25]] },
  "s16-cat": { day: 60, sfx: [[0.08, "meow", 0.5], [0.52, "hiss", 0.45], [0.58, "whoosh", 0.4], [0.62, "step", 0.3], [0.68, "step", 0.3], [0.74, "step", 0.3]] },
  "s17-fall": { day: 60, sfx: [[0.12, "whoosh", 0.4], [0.18, "hit", 0.2], [0.22, "whoosh", 0.35], [0.36, "thud", 0.3], [0.36, "boing", 0.3], [0.55, "step", 0.25]] },
  "s18-cookie": { day: 60, sfx: [[0.1, "creak", 0.3], [0.32, "pop", 0.4]] },
  "s19-water": { day: 66, compare: "= A MOUSE", sfx: [[0, "zip", 0.35], [0.03, "pop", 0.4], [0.3, "drip", 0.4], [0.45, "slosh", 0.35], [0.62, "slosh", 0.35], [0.8, "plop", 0.6]] },
  "s20-low": { day: 67, sfx: [[0, "zip", 0.35], [0.1, "clocktick", 0.6], [0.1, "thud", 0.2], [0.35, "clocktick", 0.6], [0.35, "thud", 0.2], [0.6, "clocktick", 0.6], [0.6, "thud", 0.2], [0.85, "clocktick", 0.6], [0.85, "thud", 0.2]] },
  "s21-climb": { day: 68, compare: "= A BEETLE", sfx: [[0, "zip", 0.35], [0.03, "pop", 0.4], [0.2, "rip", 0.2], [0.45, "rip", 0.2], [0.7, "rip", 0.2], [0.9, "chirp", 0.35]] },
  "s22-world": { day: 68, sfx: [[0.05, "chime", 0.25], [0.3, "chirp", 0.35], [0.7, "chirp", 0.3]] },
  "s23-dandelion": { day: 68, sfx: [[0, "wind", 0.45], [100, "wind", 0.45], [200, "wind", 0.4], [0.1, "whoosh", 0.3]] },
};
const at = (id: string, x: number) => SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x);
const heightOf = (day: number) => (day <= 0 ? 69 : 69 - day);
const fmtH = (h: number) => (h >= 12 ? `${Math.floor(h / 12)}'${h % 12}"` : `${h}"`);
const TAPE_AT = at("s05-tape", 0.75);

// ---------------- the hero ----------------
const sOf = (h: number) => (1.3 * h) / 69;
type HP = {
  t: number;
  abs: number;
  h: number;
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
  scale?: number; // override (macro scenes draw him at a fixed screen size)
  baggy?: number;
  squat?: number;
};
const Hero: React.FC<HP> = (p) => (
  <Character
    x={p.x}
    y={p.y ?? GROUND}
    t={p.t}
    pose={p.pose ?? "idle"}
    walkPhase={p.walkPhase}
    scale={p.scale ?? sOf(p.h)}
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
    baggy={p.baggy ?? Math.min(1, Math.max(0, (69 - p.h) / 18))}
    item={p.abs >= TAPE_AT ? "tape" : null}
  />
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
const SText: React.FC<{ text: string; from: number; dur: number; x: number; y?: number }> = ({ text, from, dur, x, y = 160 }) => {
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
const Hit: React.FC<{ at: number; cx: number; cy: number }> = ({ at: a, cx, cy }) => (
  <Sequence from={a} durationInFrames={10} layout="none">
    <SpeedLines cx={cx} cy={cy} />
    <Flash />
  </Sequence>
);
type SP = { t: number; d: number; abs: number };

// ============ HOOK ============
const S01: React.FC<SP> = ({ t, abs }) => {
  const zips = [0, 30, 60, 90, 120, 150, 180];
  const n = zips.filter((z) => t >= z).length;
  const h = 70 - n; // 69 at the first zip... 63 at the last
  const last = zips[n - 1] ?? 0;
  const sq = ip(t - last, [0, 4, 12], [0.86, 1.05, 1]);
  const marks = Array.from({ length: n }, (_, i) => GROUND - 286 * sOf(70 - (i + 1)));
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <Doorframe t={t} x={820} marks={0} />
      {marks.map((y, i) => (
        <line key={i} x1={826} y1={y} x2={870} y2={y} stroke={INK} strokeWidth={4} />
      ))}
      <Hero t={t} abs={abs} h={h} x={960} facing={-1} brow={ip(t, [0, 120], [0.2, 0.9])} mouth={ip(t, [0, 120], [0, -0.4])} squash={sq} baggy={0} />
    </Svg>
  );
};

const S02: React.FC<SP> = ({ t, d, abs }) => {
  const v = ip(t, [0.1 * d, 0.85 * d], [69, 0.5], Easing.inOut(Easing.sin));
  const xOf = (val: number) => 180 + ((69 - val) / 69) * 1560;
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <rect x={160} y={700} width={1600} height={90} rx={10} fill="#F2C14E" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 70 }, (_, i) => (
        <line key={i} x1={xOf(i)} y1={700} x2={xOf(i)} y2={700 + (i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 20)} stroke={INK} strokeWidth={i % 10 === 0 ? 4 : 2} />
      ))}
      {[69, 60, 50, 40, 30, 20, 10, 0].map((n) => (
        <text key={n} x={xOf(n)} y={778} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={34} fill={INK}>
          {n}
        </text>
      ))}
      <path d={`M ${xOf(v)} 690 l -18 -30 l 36 0 Z`} fill={RED} stroke={INK} strokeWidth={3} />
      <Hero t={t} abs={abs} h={Math.max(1, v)} x={xOf(v)} y={655} brow={0.4} mouth={0} baggy={0} />
      {t > 0.86 * d ? (
        <text x={xOf(0)} y={560} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={160} fill={INK} stroke={PAPER} strokeWidth={8} paintOrder="stroke">
          ?
        </text>
      ) : null}
    </Svg>
  );
};

const Cubes: React.FC<{ k: number; bars: number; x?: number; y?: number; sc?: number }> = ({ k, bars, x = 0, y = 0, sc = 1 }) => {
  const cube = (cx: number, cy: number, s: number) => {
    const o = s * 0.35;
    return (
      <g>
        <rect x={cx} y={cy - s} width={s} height={s} fill="#F4B26A" stroke={INK} strokeWidth={5} />
        <path d={`M ${cx} ${cy - s} l ${o} ${-o} l ${s} 0 l ${-o} ${o} Z`} fill="#F8CC93" stroke={INK} strokeWidth={5} />
        <path d={`M ${cx + s} ${cy} l ${o} ${-o} l 0 ${-s} l ${-o} ${o} Z`} fill="#D99550" stroke={INK} strokeWidth={5} />
      </g>
    );
  };
  const labels: [string, string, number][] = [
    ["HEIGHT", "1/2", 0.5],
    ["SURFACE", "1/4", 0.25],
    ["WEIGHT", "1/8", 0.125],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      {cube(260, 620, 300)}
      {cube(820, 620, lerp(300, 150, k))}
      {labels.map(([name, frac, v], i) => {
        const show = ip(bars, [i, i + 1], [0, 1]);
        return (
          <g key={name} opacity={show}>
            <text x={1200} y={330 + i * 120} fontFamily="Caveat" fontWeight={600} fontSize={52} fill={INK}>
              {name}
            </text>
            <rect x={1420} y={295 + i * 120} width={360} height={44} fill="none" stroke={INK} strokeWidth={4} />
            <rect x={1420} y={295 + i * 120} width={360 * lerp(1, v, show)} height={44} fill={i === 2 ? RED : "#F2C14E"} stroke={INK} strokeWidth={4} />
            <text x={1800} y={330 + i * 120} fontFamily="Caveat" fontWeight={600} fontSize={52} fill={INK}>
              {frac}
            </text>
          </g>
        );
      })}
    </g>
  );
};
const S03: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <RoomShell t={t} />
    <Cubes k={ip(t, [0.1 * d, 0.35 * d], [0, 1], ease)} bars={ip(t, [0.5 * d, 0.85 * d], [0, 3])} />
  </Svg>
);

// ============ DAYS 1–7 ============
const S04: React.FC<SP> = ({ t, d, abs }) => {
  const h = 67;
  const walk = ip(t, [0, 0.7 * d], [0, 1]);
  const x = lerp(450, 1150, walk);
  const trip = ip(t, [0.7 * d, 0.74 * d, 0.85 * d, 0.95 * d], [0, 1, 1, 0]);
  return (
    <>
      <Svg t={t}>
        <LivingRoom t={t} />
        <Hero t={t} abs={abs} h={h} x={x} pose={walk < 1 ? "walk" : "idle"} walkPhase={walk * Math.PI * 8} brow={trip > 0 ? 0.9 : 0.3} mouth={trip > 0 ? -0.4 : 0} mouthOpen={trip > 0.5 ? 0.4 : 0} rot={trip * 70} baggy={0.35} />
      </Svg>
      <Hit at={Math.round(0.74 * d)} cx={1150} cy={780} />
    </>
  );
};

const S05: React.FC<SP> = ({ t, d, abs }) => {
  const h = 67;
  const tapeH = ip(t, [0.05 * d, 0.25 * d], [0, 72 * 5.39]);
  const grab = ip(t, [0.6 * d, 0.75 * d], [0, 1], ease);
  return (
    <>
      <Svg t={t}>
        <RoomShell t={t} />
        {grab < 1 ? (
          <g opacity={1 - grab}>
            <rect x={1040} y={GROUND - tapeH} width={34} height={tapeH} fill={RED} stroke={INK} strokeWidth={3} />
            {Array.from({ length: Math.floor(tapeH / 27) }, (_, i) => (
              <line key={i} x1={1040} y1={GROUND - i * 27} x2={1058} y2={GROUND - i * 27} stroke={INK} strokeWidth={2} />
            ))}
          </g>
        ) : null}
        <Hero t={t} abs={abs} h={h} x={960} facing={1} brow={0.3} mouth={-0.1} baggy={0.35} hands={grab > 0 && grab < 1 ? [[960 - 40, 560], [960 + 40, 560]] : undefined} />
      </Svg>
      <Sequence from={Math.round(0.3 * d)} durationInFrames={20} layout="none">
        <RepCounter text={`${fmtH(h)}`} x={1110} y={430} />
      </Sequence>
    </>
  );
};

const S06: React.FC<SP> = ({ t, d, abs }) => {
  const h = 64;
  const jump = ip(t, [0.15 * d, 0.32 * d], [0, 1]);
  const jy = jump > 0 && jump < 1 ? -Math.sin(jump * Math.PI) * 90 : 0;
  const drag = ip(t, [0.42 * d, 0.6 * d], [0, 1], ease);
  const stoolX = lerp(800, 520, drag);
  const onStool = t >= 0.68 * d;
  const x = onStool ? 520 : t < 0.42 * d ? 520 : stoolX + 90;
  return (
    <Svg t={t}>
      <Kitchen t={t} table={false} />
      <rect x={380} y={170} width={70} height={80} fill="#ECE5D6" stroke={INK} strokeWidth={3} />
      <rect x={460} y={160} width={60} height={90} fill="url(#hatchLight)" stroke={INK} strokeWidth={3} />
      <g>
        <rect x={stoolX - 60} y={760} width={120} height={16} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
        <line x1={stoolX - 46} y1={776} x2={stoolX - 50} y2={GROUND} stroke={INK} strokeWidth={6} />
        <line x1={stoolX + 46} y1={776} x2={stoolX + 50} y2={GROUND} stroke={INK} strokeWidth={6} />
      </g>
      <Hero
        t={t}
        abs={abs}
        h={h}
        x={x}
        y={(onStool ? 760 : GROUND) + jy}
        facing={-1}
        pose={jump > 0 && jump < 1 ? "jump" : t >= 0.42 * d && t < 0.6 * d ? "walk" : "idle"}
        walkPhase={t * 0.3}
        brow={onStool ? -0.2 : 0.5}
        mouth={onStool ? 0.5 : -0.2}
        headRot={-20}
        hands={onStool ? [null, [470, 240]] : t >= 0.42 * d && t < 0.6 * d ? [null, [stoolX + 30, 760]] : undefined}
      />
    </Svg>
  );
};

const S07: React.FC<SP> = ({ t, abs }) => (
  <Svg t={t}>
    <RoomShell t={t} />
    <g>
      <rect x={300} y={180} width={460} height={560} fill="#F7F3EA" stroke={INK} strokeWidth={10} />
      <defs>
        <clipPath id="photo">
          <rect x={310} y={190} width={440} height={540} />
        </clipPath>
      </defs>
      <g clipPath="url(#photo)">
        <Hero t={0} abs={0} h={69} x={530} y={740} brow={-0.3} mouth={0.8} baggy={0} />
      </g>
    </g>
    <Hero t={t} abs={abs} h={62} x={1150} facing={-1} brow={0.6} mouth={-0.2} headRot={-6} />
  </Svg>
);

// ============ DAY 20 ============
const S08: React.FC<SP> = ({ t, d, abs }) => {
  const h = 49;
  const climb = ip(t, [0.55 * d, 0.65 * d], [0, 1]);
  const x = 1160;
  return (
    <Svg t={t}>
      <Kitchen t={t} table={false} />
      <g>
        <rect x={x - 60} y={740} width={120} height={16} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
        <line x1={x - 46} y1={756} x2={x - 50} y2={GROUND} stroke={INK} strokeWidth={6} />
        <line x1={x + 46} y1={756} x2={x + 50} y2={GROUND} stroke={INK} strokeWidth={6} />
      </g>
      <Hero t={t} abs={abs} h={h} x={x - 140 * (1 - climb)} y={lerp(GROUND, 740, climb) - (climb > 0 && climb < 1 ? Math.sin(climb * Math.PI) * 60 : 0)} facing={-1} pose={climb > 0 && climb < 1 ? "jump" : "idle"} brow={0.4} mouth={0} />
    </Svg>
  );
};

const S09: React.FC<SP> = ({ t, d, abs }) => {
  const h = 49;
  const lift = ip(t, [0.15 * d, 0.3 * d], [0, 1], ease);
  const x = 900;
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <g transform={`rotate(${-lift * 14} 1300 ${GROUND})`}>
        <WobblyRect x={720} y={600} w={560} h={170} t={t} seed={901} fill="url(#hatch)" />
        <WobblyRect x={720} y={520} w={560} h={90} t={t} seed={902} fill="url(#hatchLight)" />
      </g>
      <Hero t={t} abs={abs} h={h} x={x - 220} facing={1} pose="squat" squat={1 - lift} brow={lift > 0.5 ? -0.5 : 0.2} mouth={0.6} mouthOpen={lift > 0.3 && lift < 1 ? 0.3 : 0} hands={[[730, lerp(700, 560, lift)], [740, lerp(700, 560, lift)]]} />
      {t > 0.45 * d ? (
        <g opacity={ip(t, [0.45 * d, 0.5 * d], [0, 1])}>
          <rect x={1060} y={120} width={820} height={430} fill={PAPER} stroke={INK} strokeWidth={5} />
          <Cubes k={1} bars={ip(t, [0.55 * d, 0.9 * d], [0, 3])} x={1040} y={60} sc={0.45} />
        </g>
      ) : null}
    </Svg>
  );
};

const S10: React.FC<SP> = ({ t, d, abs }) => {
  const h = 49;
  const plates = [0.3, 0.45, 0.6].filter((f) => t >= f * d).length * 3;
  const shiver = Math.sin(t * 2.4) * 2;
  return (
    <>
      <Svg t={t}>
        <LivingRoom t={t} night={0.4} />
        <Hero t={t} abs={abs} h={h} x={520 + shiver} y={600 - 4 + 78 * sOf(h)} pose="sit" facing={1} feet={[[600, GROUND], [625, GROUND]]} brow={0.7} mouth={-0.3} hands={[null, [620 + Math.sin(t * 0.3) * 20, 560]]} />
        <path d={`M ${430 + shiver} 700 Q ${420 + shiver} 470 ${520 + shiver} 480 Q ${620 + shiver} 470 ${610 + shiver} 700 Z`} fill="url(#hatchLight)" stroke={INK} strokeWidth={3} opacity={0.95} />
        {Array.from({ length: plates }, (_, i) => (
          <ellipse key={i} cx={930} cy={736 - i * 9} rx={60} ry={9} fill={i % 2 ? "#ECE5D6" : PAPER} stroke={INK} strokeWidth={2} />
        ))}
      </Svg>
      {[0.3, 0.45, 0.6].map((f, i) => (
        <Sequence key={f} from={Math.round(f * d)} durationInFrames={18} layout="none">
          <RepCounter text={`x${(i + 1) * 3}`} x={1000} y={520} />
        </Sequence>
      ))}
    </>
  );
};

// ============ DAY 40 ============
const S11: React.FC<SP> = ({ t, d, abs }) => {
  const h = 29;
  const steps = [0.2, 0.38, 0.56, 0.74, 0.9].map((f) => f * d);
  const n = steps.filter((s) => t >= s).length;
  const last = steps[n - 1] ?? -100;
  const hop = ip(t - last, [0, 10], [0, 1]);
  const stepW = (STAIRS.bottomX - STAIRS.topX - 160) / STAIRS.steps;
  const x0 = STAIRS.bottomX + 40 - n * stepW;
  const y = stairY(x0 + 5);
  const railTop: Pt = [x0 - 60, y - 120];
  return (
    <PushIn k={1.6} ox={1000} oy={760}>
      <Svg t={t}>
        <Stairs t={t} />
        <line x1={railTop[0]} y1={railTop[1]} x2={x0 - 10} y2={y - 60} stroke={RED} strokeWidth={6} />
        <Hero t={t} abs={abs} h={h} x={x0 + 20} y={y - (hop < 1 && n > 0 ? Math.sin(hop * Math.PI) * 30 : 0)} facing={-1} pose={hop < 1 && n > 0 ? "jump" : "idle"} brow={-0.4} mouth={-0.2} hands={[[x0 - 10, y - 60], [x0 - 20, y - 70]]} squash={ip(t - last, [10, 13, 20], [0.9, 1.04, 1])} />
      </Svg>
    </PushIn>
  );
};

const S12: React.FC<SP> = ({ t, d, abs }) => {
  const h = 29;
  const x = 900;
  const talk = (from: number) => ip(t, [from * d, from * d + 6, from * d + 20, from * d + 26], [0, 1, 1, 0]);
  const k = Math.max(talk(0.12), talk(0.45));
  const freq = lerp(0.05, 0.25, ip(t, [0, d], [0, 1]));
  const mouthPt: Pt = [x + 30 * sOf(h), GROUND - 182 * sOf(h)];
  const wave = Array.from({ length: 60 }, (_, i) => `${i === 0 ? "M" : "L"} ${mouthPt[0] + 20 + i * 8} ${mouthPt[1] - i * 2 + Math.sin(i * freq * 6 + t) * 18 * k}`).join(" ");
  return (
    <PushIn k={2} ox={x} oy={720}>
      <Svg t={t}>
        <RoomShell t={t} />
        <path d={wave} stroke={RED} strokeWidth={4} fill="none" opacity={k} />
        <Hero t={t} abs={abs} h={h} x={x} brow={t > 0.7 * d ? 1 : 0.3} mouth={0} mouthOpen={k > 0.2 ? 0.5 : t > 0.75 * d ? 0.3 : 0} hands={t > 0.75 * d ? [null, [mouthPt[0], mouthPt[1] + 10]] : undefined} />
      </Svg>
    </PushIn>
  );
};

const S13: React.FC<SP> = ({ t, d, abs }) => {
  const h = 29;
  const sIn = ip(t, [0.05 * d, 0.15 * d], [0, 1]);
  return (
    <>
      <PushIn k={ip(t, [0.5 * d, d], [1, 1.08])} ox={900} oy={700}>
        <Svg t={t}>
          <LivingRoom t={t} night={0.6} />
          <Character shadow x={1180} y={GROUND} t={t} scale={1.3} facing={-1} pose="squat" squat={ip(t, [0.15 * d, 0.35 * d], [0, 0.9])} opacity={sIn} />
          <Hero t={t} abs={abs} h={h} x={800} brow={0.9} mouth={-0.3} headRot={-14} />
        </Svg>
      </PushIn>
      <SText text="Smaller. And smaller." from={Math.round(0.12 * d)} dur={Math.round(0.5 * d)} x={1200} y={170} />
    </>
  );
};

const S14: React.FC<SP> = ({ t, d }) => {
  const bpm = Math.round(ip(t, [0, 0.95 * d], [70, 240]));
  const speed = ip(t, [0, d], [3, 14]);
  const trace = Array.from({ length: 120 }, (_, i) => {
    const ph = (i * 10 + t * speed) % 120;
    const y = ph > 40 && ph < 48 ? -120 : ph >= 48 && ph < 54 ? 80 : 0;
    return `${i === 0 ? "M" : "L"} ${360 + i * 10} ${560 + y}`;
  }).join(" ");
  return (
    <Svg t={t}>
      <RoomShell t={t} />
      <rect x={320} y={300} width={1280} height={520} rx={20} fill="#1F2422" stroke={INK} strokeWidth={8} />
      <path d={trace} stroke="#9FE0A8" strokeWidth={6} fill="none" />
      <text x={1560} y={410} textAnchor="end" fontFamily="Caveat" fontWeight={600} fontSize={110} fill="#9FE0A8">
        {bpm}
      </text>
      <text x={1560} y={470} textAnchor="end" fontFamily="Caveat" fontSize={44} fill="#9FE0A8">
        BEATS / MIN
      </text>
      <path d="M 420 360 c -20 -30 -70 -20 -60 20 c 10 30 60 50 60 50 c 0 0 50 -20 60 -50 c 10 -40 -40 -50 -60 -20 Z" fill={RED} stroke={INK} strokeWidth={3} transform={`scale(${1 + Math.max(0, Math.sin(t * speed * 0.06)) * 0.1})`} style={{ transformOrigin: "420px 380px" }} />
    </Svg>
  );
};

// ============ DAY 60: macro ============
const MACRO_FLOOR = 880;
const S15: React.FC<SP> = ({ t, d, abs }) => {
  const scroll = t * 5;
  const second = t > 0.5 * d;
  const bunnyX = 2100 - (t - 0.5 * d) * 9;
  return (
    <Svg t={t}>
      <CarpetJungle t={t} scroll={scroll} />
      {second ? (
        <g>
          <circle cx={bunnyX} cy={MACRO_FLOOR - 70} r={70} fill="url(#hatchLight)" stroke={INK} strokeWidth={3} strokeDasharray="6 5" transform={`rotate(${-t * 3} ${bunnyX} ${MACRO_FLOOR - 70})`} />
          <rect x={1600 - (t - 0.5 * d) * 5} y={300} width={60} height={MACRO_FLOOR - 300} fill="#DADDE2" stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
      <Hero t={t} abs={abs} h={9} scale={1} x={760} y={MACRO_FLOOR + 10} pose="walk" walkPhase={t * 0.3} brow={0.3} mouth={0.2} headRot={-8} baggy={0.6} />
      <CarpetFront t={t} scroll={scroll} />
    </Svg>
  );
};

const S16: React.FC<SP> = ({ t, d, abs }) => {
  const run = ip(t, [0.58 * d, 0.85 * d], [0, 1], Easing.in(Easing.quad));
  const x = lerp(800, 170, run);
  const paw = ip(t, [0.55 * d, 0.62 * d, 0.72 * d], [0, 1, 0]);
  return (
    <Svg t={t}>
      <CarpetJungle t={t} />
      <rect x={0} y={0} width={360} height={MACRO_FLOOR - 160} fill="url(#hatch)" />
      <rect x={0} y={MACRO_FLOOR - 170} width={360} height={170} fill="#1C1A20" opacity={0.85} />
      <Cat t={t} x={1500} y={MACRO_FLOOR + 40} s={1.7} facing={-1} crouch={ip(t, [0.3 * d, 0.5 * d], [0, 1])} paw={paw} mouthOpen={t > 0.5 * d && t < 0.62 * d ? 1 : 0} />
      <Hero t={t} abs={abs} h={9} scale={1} x={x} y={MACRO_FLOOR + 10} facing={run > 0 ? -1 : 1} pose={run > 0 && run < 1 ? "run" : "idle"} brow={0.9} mouth={-0.4} mouthOpen={run > 0 ? 0.5 : 0} baggy={0.6} />
      <CarpetFront t={t} />
    </Svg>
  );
};

const S17: React.FC<SP> = ({ t, d, abs }) => {
  const tableY = 450;
  const fall = ip(t, [0.2 * d, 0.36 * d], [0, 1], Easing.in(Easing.quad));
  const landed = t >= 0.36 * d;
  const walk = ip(t, [0.6 * d, d], [0, 1]);
  const x = fall <= 0 ? 1180 : landed ? lerp(1340, 1700, walk) : lerp(1180, 1340, fall);
  const y = fall <= 0 ? tableY : landed ? MACRO_FLOOR + 10 : lerp(tableY, MACRO_FLOOR + 10, fall);
  const paw = ip(t, [0.1 * d, 0.18 * d, 0.25 * d], [0, 1, 0]);
  return (
    <>
      <Svg t={t}>
        <CarpetJungle t={t} />
        <WobblyRect x={-40} y={tableY} w={1300} h={60} t={t} seed={911} fill="url(#hatch)" />
        <Cat t={t} x={760} y={tableY + 20} s={1.2} facing={1} paw={paw} />
        <Hero
          t={t}
          abs={abs}
          h={9}
          scale={1}
          x={x}
          y={y}
          pose={fall > 0 && !landed ? "jump" : walk > 0 && walk < 1 ? "walk" : "idle"}
          walkPhase={t * 0.3}
          rot={fall > 0 && !landed ? fall * 300 : 0}
          brow={landed ? -0.2 : 0.9}
          mouth={landed ? 0.7 : -0.3}
          mouthOpen={fall > 0 && !landed ? 0.6 : 0}
          squash={landed ? ip(t, [0.36 * d, 0.36 * d + 4, 0.36 * d + 14], [0.7, 1.06, 1]) : 1}
          baggy={0.6}
        />
        <CarpetFront t={t} />
      </Svg>
      <Hit at={Math.round(0.36 * d)} cx={1340} cy={MACRO_FLOOR - 60} />
    </>
  );
};

const S18: React.FC<SP> = ({ t, d, abs }) => {
  const lift = ip(t, [0.1 * d, 0.32 * d], [0, 1], Easing.out(Easing.back(1.2)));
  const x = 960;
  const cy = lerp(MACRO_FLOOR - 150, 260, lift);
  return (
    <Svg t={t}>
      <CarpetJungle t={t} />
      <GiantCookie x={x} y={cy} r={170} />
      <Hero t={t} abs={abs} h={9} scale={1} x={x} y={MACRO_FLOOR + 10} brow={-0.6} mouth={1} hands={[[x - 70, cy + 140], [x + 70, cy + 140]]} squash={1 - (1 - lift) * 0.1} baggy={0.6} />
      <CarpetFront t={t} />
    </Svg>
  );
};

// ============ DAY 66–67 ============
const WoodFloor: React.FC<{ t: number; night?: number }> = ({ t, night = 0 }) => (
  <g>
    <rect width={W} height={H} fill="#EFE8D8" />
    <rect x={0} y={0} width={W} height={MACRO_FLOOR - 260} fill="url(#hatchLight)" opacity={0.5} />
    <rect x={0} y={MACRO_FLOOR - 260} width={W} height={260} fill="#E8DCC4" />
    {[0, 1, 2, 3].map((i) => (
      <line key={i} x1={0} y1={MACRO_FLOOR - 200 + i * 60} x2={W} y2={MACRO_FLOOR - 200 + i * 60} stroke={INK} strokeWidth={2} opacity={0.3} />
    ))}
    <rect x={0} y={MACRO_FLOOR} width={W} height={H - MACRO_FLOOR} fill="#E0D2B6" />
    <line x1={0} y1={MACRO_FLOOR} x2={W} y2={MACRO_FLOOR} stroke={INK} strokeWidth={4} />
    {night > 0 ? <rect width={W} height={H} fill="#141018" opacity={night} /> : null}
    <rect x={0} y={0} width={1} height={1} fill="none" opacity={t * 0} />
  </g>
);
const S19: React.FC<SP> = ({ t, d, abs }) => {
  const walk = ip(t, [0, 0.25 * d], [0, 1]);
  const stuck = t >= 0.3 * d && t < 0.8 * d;
  const pull = stuck ? Math.abs(Math.sin(t * 0.25)) : 0;
  const free = t >= 0.8 * d;
  const x = free ? lerp(760, 600, ip(t, [0.8 * d, 0.9 * d], [0, 1])) : lerp(400, 760, walk) - pull * 30;
  return (
    <Svg t={t}>
      <WoodFloor t={t} />
      <WaterDrop t={t} x={1150} floorY={MACRO_FLOOR} r={280} pull={pull * 0.6} />
      <Hero
        t={t}
        abs={abs}
        h={3}
        scale={1}
        x={x}
        y={MACRO_FLOOR + 10}
        pose={walk < 1 ? "walk" : "idle"}
        walkPhase={walk * Math.PI * 6}
        brow={stuck ? -0.6 : free ? 0.2 : 0.3}
        mouth={stuck ? -0.4 : 0.4}
        rot={stuck ? -8 - pull * 10 : 0}
        hands={stuck ? [null, [880 - pull * 20, 720]] : undefined}
        squash={free ? ip(t, [0.8 * d, 0.8 * d + 4, 0.8 * d + 12], [0.8, 1.05, 1]) : 1}
        baggy={0.6}
      />
    </Svg>
  );
};

const S20: React.FC<SP> = ({ t, d, abs }) => (
  <>
    <PushIn k={ip(t, [0, d], [1, 1.1])} ox={800} oy={800}>
      <Svg t={t}>
        <CarpetJungle t={t} night={1} />
        <Character shadow x={1300} y={MACRO_FLOOR + 200} t={t} scale={2.9} facing={-1} rot={-8} />
        <Hero t={t} abs={abs} h={2} scale={0.7} x={760} y={MACRO_FLOOR - 16 * 0.7 + 78 * 0.7} pose="sit" facing={1} feet={[[820, MACRO_FLOOR], [840, MACRO_FLOOR]]} brow={1} mouth={-0.5} headRot={14} hands={[[790, 820], [800, 826]]} baggy={0.6} />
      </Svg>
    </PushIn>
    <SText text="You're almost nothing." from={Math.round(0.3 * d)} dur={Math.round(0.65 * d)} x={620} y={180} />
  </>
);

// ============ DAY 68 ============
const S21: React.FC<SP> = ({ t, d, abs }) => {
  const pulls = Math.floor(ip(t, [0, d], [0, 7]));
  const k = ip(t, [0, d], [0, 7]) - pulls;
  const reach = Math.sin(k * Math.PI);
  return (
    <Svg t={t}>
      <CurtainWall t={t} scroll={t * 6} light={ip(t, [0, d], [0.3, 1])} />
      <line x1={960} y1={0} x2={960} y2={H} stroke={INK} strokeWidth={22} />
      <line x1={960} y1={0} x2={960} y2={H} stroke={RED} strokeWidth={16} />
      {Array.from({ length: 30 }, (_, i) => (
        <line key={i} x1={952} y1={((i * 40 + t * 6) % 1200) - 60} x2={962} y2={((i * 40 + t * 6) % 1200) - 60} stroke={INK} strokeWidth={2} />
      ))}
      <Character shadow x={1500} y={H + 340} t={t} scale={ip(t, [0, d], [2.2, 1.2])} facing={-1} opacity={ip(t, [0, d], [0.9, 0.2])} />
      <Hero t={t} abs={abs} h={1} scale={1} x={930} y={820 - reach * 20} pose="jump" brow={-0.6} mouth={-0.2} hands={[[960, 440 - reach * 30], [960, 520 + reach * 20]]} feet={[[955, 830], [965, 860]]} baggy={0.6} />
      <Glow id="climb-sun" cx={1600} cy={100} r={700} color="#F2C14E" intensity={ip(t, [0, d], [0.3, 1])} />
    </Svg>
  );
};

const S22: React.FC<SP> = ({ t, d, abs }) => (
  <PushIn k={ip(t, [0, d], [1, 1.06])} ox={700} oy={700}>
    <Svg t={t}>
      <SillWorld t={t} antX={lerp(1150, 560, ip(t, [0.4 * d, d], [0, 1]))} />
      <Hero t={t} abs={abs} h={1} scale={1} x={360} y={770} brow={ip(t, [0, 0.3 * d], [0.4, -0.1])} mouth={0.8} mouthOpen={t < 0.4 * d ? 0.4 : 0} headRot={-6} baggy={0.6} />
    </Svg>
  </PushIn>
);

const S23: React.FC<SP> = ({ t, d, abs }) => {
  const k = ip(t, [0.1 * d, d], [0, 1], Easing.inOut(Easing.sin));
  const sx = lerp(520, 1500, k) + Math.sin(t * 0.05) * 30;
  const sy = lerp(980, 420, k) + Math.sin(t * 0.07) * 20;
  const s = lerp(1, 0.75, k);
  return (
    <Svg t={t}>
      <rect width={W} height={H} fill="#FFF4D6" />
      <Glow id="dand-sun" cx={1600} cy={300} r={1100} color="#F2C14E" intensity={1} />
      <circle cx={1600} cy={300} r={120} fill="#F2C14E" opacity={0.85} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M ${(i * 420 + t * 4) % 2200 - 200} ${200 + i * 140} q 60 -20 120 0`} stroke={INK} strokeWidth={3} fill="none" opacity={0.3} />
      ))}
      <DandelionSeed x={sx} y={sy} s={s} t={t} />
      <Hero t={t} abs={abs} h={1} scale={s} x={sx} y={sy + 360 * s} pose="jump" brow={-0.1} mouth={1} hands={[[sx - 6, sy + 6], [sx + 6, sy + 6]]} baggy={0.6} />
    </Svg>
  );
};

// ---------------- counters ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-door", S01],
  ["s02-countdown", S02],
  ["s03-science", S03],
  ["s04-baggy", S04],
  ["s05-tape", S05],
  ["s06-shelf", S06],
  ["s07-week", S07],
  ["s08-kitchen", S08],
  ["s09-strong", S09],
  ["s10-cold", S10],
  ["s11-stairs", S11],
  ["s12-voice", S12],
  ["s13-shadow", S13],
  ["s14-heart", S14],
  ["s15-carpet", S15],
  ["s16-cat", S16],
  ["s17-fall", S17],
  ["s18-cookie", S18],
  ["s19-water", S19],
  ["s20-low", S20],
  ["s21-climb", S21],
  ["s22-world", S22],
  ["s23-dandelion", S23],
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
const WORD = "SMALL";
const droneVolume = (abs: number) =>
  interpolate(abs, [0, SC["s11-stairs"].from, SC["s15-carpet"].from, SC["s20-low"].from, SC["s20-low"].from + 300, SC["s21-climb"].from + 100], [0.03, 0.06, 0.1, 0.2, 0.2, 0], clamp);
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) => (META[id].sfx ?? []).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={at(id, x)} src={sfx(name)} volume={vol} />));
  const drones = Array.from({ length: Math.ceil(TITLE.from / 300) }, (_, i) => i * 300);
  const warm = [SC["s21-climb"].from, SC["s22-world"].from, SC["s22-world"].from + 180, SC["s23-dandelion"].from + 60, TITLE.from + 120];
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
        <TitleCard word={WORD} line1="The smaller you get, the bigger the world becomes." line2="...still feel small?" />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const Shrinking: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
