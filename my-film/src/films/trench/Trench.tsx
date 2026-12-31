// "What If You Fell Into the Mariana Trench?"  —  word: LIGHTER
// 4440 frames (2:28) at 30 fps.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, headlampPoint, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, RepCounter, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import {
  Amphipod,
  Anglerfish,
  anglerLure,
  beamPoints,
  Bubbles,
  CRANE_TIP,
  darkAtDepth,
  Defs,
  DomeGlow,
  Fish,
  Gull,
  HeadlampBeam,
  Jellyfish,
  LureGlow,
  MarineSnow,
  OceanDark,
  OceanWater,
  Pod,
  POD,
  SeaCucumber,
  Seabed,
  SeaSurface,
  Ship,
  SiltCloud,
  Snailfish,
  Splash,
  SquidArm,
  Waves,
} from "../../components/Scenery";
import { BAR, H, W } from "../../components/theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const shake = (t: number, amt: number, seed = 0) => (Math.sin(t * 1.7 + seed) + Math.sin(t * 2.9 + seed * 2) * 0.5) * amt;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

// ---------------- timeline ----------------
const S1 = { from: 0, dur: 360 }; // the ship
const S2 = { from: 360, dur: 300 }; // the snap
const S3 = { from: 660, dur: 360 }; // sunlight zone
const S4 = { from: 1020, dur: 360 }; // twilight zone
export const S5 = { from: 1380, dur: 360 }; // midnight zone
const S6 = { from: 1740, dur: 240 }; // close-up: the glass
const S7 = { from: 1980, dur: 480 }; // abyss montage
const S8 = { from: 2460, dur: 360 }; // hadal zone
export const S9 = { from: 2820, dur: 300 }; // the bottom
const S10 = { from: 3120, dur: 420 }; // let it go
const S11 = { from: 3540, dur: 540 }; // LIGHTER
const TITLE = { from: 4080, dur: 360 };
export const TRENCH_FRAMES = TITLE.from + TITLE.dur;
const BOTTOM = 10935;
const SURFACE_AT = S11.from + 420; // frame the pod breaks the surface

// ---------------- depth and scroll (precomputed per frame) ----------------
const DEPTH_KEYS: [number, number][] = [
  [0, 0],
  [S2.from + 250, 0],
  [S3.from, 8],
  [S4.from, 200],
  [S5.from, 1000],
  [S6.from, 4000],
  [S7.from, 4300],
  [S8.from, 6000],
  [S9.from, 10000],
  [S9.from + 30, BOTTOM],
  [S11.from + 20, BOTTOM],
];
const depthRaw = (f: number) => {
  if (f >= S11.from + 20) return BOTTOM * (1 - ip(f, [S11.from + 20, SURFACE_AT], [0, 1], Easing.inOut(Easing.sin)));
  return interpolate(f, DEPTH_KEYS.map((k) => k[0]), DEPTH_KEYS.map((k) => k[1]), clamp);
};
const DEPTH: number[] = [];
const SCROLL: number[] = [];
{
  let sc = 0;
  for (let f = 0; f < TRENCH_FRAMES; f++) {
    const d = depthRaw(f);
    const prev = f > 0 ? DEPTH[f - 1] : 0;
    if (d > prev + 0.01) sc += 7;
    else if (d < prev - 0.01) sc -= 16;
    DEPTH.push(d);
    SCROLL.push(sc);
  }
}
const depthAt = (f: number) => DEPTH[Math.max(0, Math.min(DEPTH.length - 1, Math.round(f)))];
const scrollAt = (f: number) => SCROLL[Math.max(0, Math.min(SCROLL.length - 1, Math.round(f)))];
const pressureOf = (d: number) => 1 + d / 10;
const MILESTONES = [200, 1000, 4000, 6000, BOTTOM];

// ---------------- the hero in the pod ----------------
export const S = 1.1;
export const PC: Pt = [960, 560]; // pod centre
export const SIT_X = 960;
const SIT_HIP = PC[1] + POD.seatTop - 6;
const sitY = SIT_HIP + 78 * S;
const SIT_FEET: [Pt, Pt] = [
  [1035, 806],
  [1060, 806],
];
const STAND_X = 1110;
const STAND_Y = 775; // pod floor under the porthole
export const PORT: Pt = [PC[0] + POD.porthole.x, PC[1] + POD.porthole.y];
export const CRACK_PT: Pt = [PORT[0] - 18, PORT[1] + 6];
const LEVER_BASE: Pt = [PC[0] + POD.lever.x, PC[1] + POD.lever.y];
const leverTip = (k: number): Pt => {
  const a = ((-125 + 85 * k) * Math.PI) / 180;
  return [LEVER_BASE[0] + Math.cos(a) * POD.lever.len, LEVER_BASE[1] + Math.sin(a) * POD.lever.len];
};
const SEABED = 905;
const PILE_X = PC[0] + 360; // where the Shadow sits once he lets go

export type HeroState = {
  mode: "sit" | "stand";
  x?: number;
  y?: number;
  facing?: 1 | -1;
  headRot?: number;
  brow: number;
  mouth: number;
  lamp: boolean;
  hands?: [Pt | null, Pt | null];
  eyesClosed?: boolean;
  squash?: number;
  rot?: number;
  pose?: Pose;
};
const heroNode = (t: number, h: HeroState, lift = 0) => {
  const sit = h.mode === "sit";
  const x = h.x ?? (sit ? SIT_X : STAND_X);
  const y = (h.y ?? (sit ? sitY : STAND_Y)) + lift;
  return (
    <Character
      x={x}
      y={y}
      t={t}
      pose={h.pose ?? (sit ? "sit" : "idle")}
      scale={S}
      facing={h.facing ?? 1}
      headRot={h.headRot ?? 0}
      brow={h.brow}
      mouth={h.mouth}
      item={h.lamp ? "headlamp" : null}
      hands={h.hands}
      eyesClosed={h.eyesClosed}
      squash={h.squash ?? 1}
      rot={h.rot ?? 0}
      feet={sit ? [[SIT_FEET[0][0], SIT_FEET[0][1] + lift], [SIT_FEET[1][0], SIT_FEET[1][1] + lift]] : undefined}
    />
  );
};
const lampOf = (h: HeroState, lift = 0): { from: Pt; angle: number } => {
  const sit = h.mode === "sit";
  const x = h.x ?? (sit ? SIT_X : STAND_X);
  const y = (h.y ?? (sit ? sitY : STAND_Y)) + lift;
  const f = h.facing ?? 1;
  const hr = h.headRot ?? 0;
  const from = headlampPoint(x, y, S, f, hr);
  return { from, angle: f === 1 ? hr : 180 - hr };
};

// ---------------- the Shadow ----------------
type ShadowState =
  | { kind: "float"; s: number; x: number; y: number; opacity?: number; jitter?: number }
  | { kind: "wrap"; s: number; opacity?: number; jitter?: number; grip?: number }
  | { kind: "pile"; s: number; y: number; opacity?: number };
const shadowNode = (t: number, sh: ShadowState | null, lift = 0) => {
  if (!sh) return null;
  const op = sh.opacity ?? 1;
  if (op <= 0) return null;
  if (sh.kind === "float") {
    return <Character shadow x={sh.x + (sh.jitter ?? 0)} y={sh.y + Math.sin(t * 0.05) * 12} t={t} scale={sh.s} facing={-1} opacity={op} />;
  }
  if (sh.kind === "wrap") {
    const sy = sh.s * 1.2;
    const headY = 330 - sh.s * 50;
    const g = sh.grip ?? 1;
    return (
      <Character
        shadow
        x={PC[0] + (sh.jitter ?? 0)}
        y={headY + 212 * sy + lift * 0.3}
        t={t}
        scale={sh.s}
        facing={-1}
        opacity={op}
        hands={[
          [PC[0] + 300, lerp(PC[1] + 260, PC[1] + 40, g) + lift],
          [PC[0] - 300, lerp(PC[1] + 280, PC[1] + 60, g) + lift],
        ]}
      />
    );
  }
  // sitting on the pile of dropped weights
  return (
    <Character
      shadow
      x={PILE_X}
      y={sh.y + 78 * sh.s * 1.2}
      t={t}
      pose="sit"
      scale={sh.s}
      facing={-1}
      opacity={op}
      feet={[
        [PILE_X - 90 * sh.s, sh.y + 40],
        [PILE_X - 110 * sh.s, sh.y + 40],
      ]}
    />
  );
};

// ---------------- underwater frame ----------------
type DeepProps = {
  t: number;
  abs: number;
  hero: HeroState;
  shadow?: ShadowState | null;
  lift?: number;
  lampOn?: number;
  dome?: number;
  crack?: number;
  drip?: number;
  frost?: number;
  lever?: number;
  capOpen?: number;
  labelLit?: number;
  weights?: number[];
  floorDrop?: number;
  creatures?: React.ReactNode; // behind the darkness (lit by holes)
  spots?: { x: number; y: number; r: number; k: number }[];
  glows?: React.ReactNode; // light sources outside (lures)
  seabedY?: number | null;
  silt?: number;
  front?: React.ReactNode;
};
export const Deep: React.FC<DeepProps> = ({
  t,
  abs,
  hero,
  shadow = null,
  lift = 0,
  lampOn = 0,
  dome = 1,
  crack = 0,
  drip = 0,
  frost = 0,
  lever = 0,
  capOpen = 0,
  labelLit = 0,
  weights = [0, 0, 0],
  floorDrop = 45,
  creatures,
  spots = [],
  glows,
  seabedY = null,
  silt = 0,
  front,
}) => {
  const st = useArtStyle();
  const depth = depthAt(abs);
  const scroll = scrollAt(abs);
  const dark = darkAtDepth(depth);
  const lamp = lampOf(hero, lift);
  const beam = lampOn > 0 ? beamPoints(lamp.from, lamp.angle) : null;
  const sinking = depth > 1 && depth < BOTTOM && abs < S11.from;
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        <OceanWater t={t} depth={depth} scroll={scroll} />
        {creatures}
        {seabedY !== null ? <Seabed t={t} y={seabedY} /> : null}
        <MarineSnow t={t} scroll={scroll} visible={Math.min(1, dark * 1.3)} />
        <OceanDark amount={dark} holes={{ beam: beam && lampOn > 0.5 ? beam : null, spots: [...spots, { x: PC[0], y: PC[1] + lift, r: 380, k: dome * 0.35 }] }} />
        {shadow && shadow.kind !== "float" ? shadowNode(t, shadow, lift) : null}
        {seabedY !== null ? <SiltCloud x={PC[0]} y={seabedY} k={silt} spread={1.6} /> : null}
        <Pod
          t={t}
          cx={PC[0]}
          cy={PC[1] + lift}
          crack={crack}
          drip={drip}
          frost={frost}
          gauge={Math.min(1, depth / BOTTOM)}
          lever={lever}
          capOpen={capOpen}
          labelLit={labelLit}
          dome={dome}
          weights={weights}
          floorDrop={floorDrop}
        >
          {heroNode(t, hero, lift)}
        </Pod>
        {/* the inside of the pod dims with the water, except near the dome light */}
        <circle cx={PC[0]} cy={PC[1] + lift} r={POD.inner} fill="#2A2A2A" opacity={dark * (0.55 - dome * 0.35)} />
        <DomeGlow cx={PC[0]} cy={PC[1] + lift} on={dome} />
        <HeadlampBeam from={lamp.from} angle={lamp.angle} on={lampOn} />
        {shadow && shadow.kind === "float" ? shadowNode(t, shadow, lift) : null}
        {glows}
        {sinking ? <Bubbles x={PC[0] - 10} y={PC[1] + lift - 340} t={t} n={5} /> : null}
        {front}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- text ----------------
const Narr: React.FC<{ text: string; duration: number }> = ({ text, duration }) => {
  const st = useArtStyle();
  const f = useT();
  return (
    <div
      style={{
        position: "absolute",
        top: BAR + 26,
        width: W,
        textAlign: "center",
        fontFamily: st.font,
        fontWeight: 600,
        fontSize: 58,
        color: "#2A2A2A",
        WebkitTextStroke: "9px #F3EEE3",
        paintOrder: "stroke fill",
        opacity: ip(f, [0, 12, duration - 12, duration], [0, 1, 1, 0]),
        translate: `0px ${ip(f, [0, 12], [8, 0])}px`,
      }}
    >
      {text}
    </div>
  );
};
const SText: React.FC<{ text: string; duration: number; x: number; y: number }> = ({ text, duration, x, y }) => {
  const st = useArtStyle();
  const f = useT();
  return (
    <div
      style={{
        position: "absolute",
        left: x - 500,
        width: 1000,
        top: y,
        textAlign: "center",
        fontFamily: st.font,
        fontWeight: 600,
        fontSize: 64,
        color: st.accent,
        WebkitTextStroke: "10px #F3EEE3",
        paintOrder: "stroke fill",
        opacity: ip(f, [0, 10, duration - 10, duration], [0, 1, 1, 0]),
        translate: `0px ${ip(f, [0, 12], [10, 0])}px`,
      }}
    >
      {text}
    </div>
  );
};

// ============ Scene 1: the ship (DEPTH 0) ============
const ShipScene: React.FC = () => {
  const t = useT();
  const rock = Math.sin(t * 0.05) * 1.5 + ip(t, [150, 165, 200, 230], [0, 6, 6, 0], ease);
  const fly = ip(t, [200, 245], [0, 1], Easing.in(Easing.quad));
  const podC: Pt = [CRANE_TIP[0], 560];
  const hatchTop: Pt = [podC[0], podC[1] - 100];
  const start: Pt = [1000, 620];
  const hx = lerp(start[0], hatchTop[0], fly);
  const hy = lerp(start[1], hatchTop[1] + 40, fly) - Math.sin(fly * Math.PI) * 160;
  const lean = ip(t, [60, 90, 140], [0, 14, 14]);
  const wobbling = t >= 150 && t < 200;
  const lid = t < 248 ? 1 : ip(t, [248, 253], [1, 0]);
  return (
    <>
      <AbsoluteFill>
        <svg width={W} height={H}>
          <Defs t={t} />
          <SeaSurface t={t} y={700} sunX={1650} sunY={640} />
          <Gull x={300 + t * 2.2} y={220 + Math.sin(t * 0.04) * 20} t={t} />
          <Gull x={520 + t * 1.8} y={300 + Math.sin(t * 0.05 + 1) * 16} t={t} s={0.7} />
          <g transform={`rotate(${rock} 650 700)`}>
            <Ship t={t} />
            <line x1={CRANE_TIP[0]} y1={CRANE_TIP[1]} x2={podC[0]} y2={podC[1] - 104} stroke="#2A2A2A" strokeWidth={4} />
            <Pod t={t} cx={podC[0]} cy={podC[1]} scale={0.3} closed hatchOpen={lid} />
            {t < 245 ? (
              <Character
                x={hx}
                y={hy}
                t={t}
                scale={lerp(0.85, 0.4, fly)}
                pose={fly > 0 ? "jump" : wobbling ? "wobble" : "idle"}
                wobble={1}
                rot={fly > 0 ? fly * 340 : wobbling ? Math.sin(t * 0.5) * 18 : lean}
                brow={t < 150 ? -0.2 : 0.9}
                mouth={t < 150 ? 0.6 : -0.5}
                hands={wobbling ? [[hx - 90 + Math.sin(t * 0.9) * 30, 450 + Math.cos(t * 0.8) * 40], [hx + 90 + Math.cos(t * 0.9) * 30, 440 + Math.sin(t * 0.7) * 40]] : undefined}
              />
            ) : null}
          </g>
          <Waves t={t} y={700} />
        </svg>
      </AbsoluteFill>
      <Sequence from={20} durationInFrames={150} layout="none">
        <Narr text="What if you fell into the Mariana Trench?" duration={150} />
      </Sequence>
    </>
  );
};

// ============ Scene 2: the snap ============
const SnapScene: React.FC = () => {
  const t = useT();
  const st = useArtStyle();
  // A: inside, hanging over the sea
  if (t < 110) {
    const pop = ip(t, [4, 22], [90, 0], Easing.out(Easing.back(2)));
    const rub = ip(t, [28, 40, 62, 72], [0, 1, 1, 0]);
    const hero: HeroState = {
      mode: "sit",
      y: sitY + pop,
      brow: t < 30 ? 0.6 : t < 72 ? 0.3 : -0.1,
      mouth: t < 72 ? -0.2 : 0.7,
      lamp: false,
      squash: ip(t, [20, 24, 32], [0.85, 1.08, 1]),
      hands: rub > 0 ? [null, lerpPt([SIT_X + 40, 760], [SIT_X + 20, 520 + Math.sin(t * 0.8) * 10], rub)] : undefined,
      headRot: -10,
    };
    const sway = Math.sin(t * 0.06) * 2;
    return (
      <AbsoluteFill>
        <svg width={W} height={H}>
          <Defs t={t} />
          <SeaSurface t={t} y={950} sunX={1700} sunY={900} />
          <Waves t={t} y={950} />
          <g transform={`rotate(${sway} 960 -200)`}>
            <line x1={960} y1={0} x2={960} y2={240} stroke={st.outline} strokeWidth={6} />
            <Pod t={t} cx={PC[0]} cy={PC[1]} dome={1}>
              {heroNode(t, hero)}
            </Pod>
            <DomeGlow cx={PC[0]} cy={PC[1]} on={1} />
          </g>
        </svg>
      </AbsoluteFill>
    );
  }
  // B: close-up of the cable fraying and snapping
  if (t < 190) {
    const lt = t - 110;
    const snapped = [lt >= 15, lt >= 35, lt >= 60];
    return (
      <>
        <AbsoluteFill style={{ background: st.bg }}>
          <svg width={W} height={H}>
            <Defs t={t} />
            <Gull x={300 + t * 3} y={300} t={t} />
            <g filter={st.propFilter}>
              {[-26, 0, 26].map((dx, i) => {
                const gone = snapped[i];
                const recoil = gone ? Math.min(1, (lt - [15, 35, 60][i]) / 10) : 0;
                return (
                  <g key={i}>
                    {[
                      [st.outline, 24],
                      ["#E4DCCB", 15],
                    ].map(([c, w]) => (
                      <g key={String(c)}>
                        <path d={`M ${960 + dx} 0 Q ${960 + dx * 0.6} 250 ${960 + dx} ${gone ? 470 - recoil * 140 : 560}`} stroke={String(c)} strokeWidth={Number(w)} fill="none" strokeLinecap="round" />
                        <path d={`M ${960 + dx} ${gone ? 610 + recoil * 160 : 560} Q ${960 + dx * 0.6} 830 ${960 + dx} 1080`} stroke={String(c)} strokeWidth={Number(w)} fill="none" strokeLinecap="round" />
                      </g>
                    ))}
                    {[0, 1, 2].map((k) => (
                      <line key={k} x1={960 + dx - 7} y1={100 + k * 300 + i * 40} x2={960 + dx + 7} y2={124 + k * 300 + i * 40} stroke={st.outline} strokeWidth={2.5} />
                    ))}
                  </g>
                );
              })}
            </g>
          </svg>
        </AbsoluteFill>
        <Sequence from={60} durationInFrames={10} layout="none">
          <SpeedLines cx={960} cy={560} />
          <Flash />
        </Sequence>
      </>
    );
  }
  // C: wide — the pod drops into the sea
  if (t < 250) {
    const lt = t - 190;
    const fall = ip(lt, [0, 32], [0, 1], Easing.in(Easing.quad));
    const podY = lt < 32 ? lerp(560, 700, fall) : 700 + ip(lt, [32, 44, 60], [0, -14, 60], ease);
    return (
      <AbsoluteFill>
        <svg width={W} height={H}>
          <Defs t={t} />
          <SeaSurface t={t} y={700} sunX={1650} sunY={640} />
          <Ship t={t} />
          <line x1={CRANE_TIP[0]} y1={CRANE_TIP[1]} x2={CRANE_TIP[0] + Math.sin(t * 0.4) * 20} y2={CRANE_TIP[1] + 90} stroke={st.outline} strokeWidth={4} />
          <Pod t={t} cx={CRANE_TIP[0]} cy={podY} scale={0.3} closed />
          <rect x={0} y={702} width={W} height={H} fill="#EAE4D6" opacity={0.75} />
          <Waves t={t} y={700} />
          <Splash x={CRANE_TIP[0]} y={700} k={ip(lt, [32, 62], [0, 1])} />
        </svg>
      </AbsoluteFill>
    );
  }
  // D: inside again, the waterline rises past the pod
  const lt = t - 250;
  const wl = ip(lt, [0, 45], [1080, -120], ease);
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <Defs t={t} />
        <rect width={W} height={H} fill={st.bg} />
        <defs>
          <clipPath id="under-wl">
            <rect x={0} y={wl} width={W} height={H} />
          </clipPath>
        </defs>
        <g clipPath="url(#under-wl)">
          <OceanWater t={t} depth={0} scroll={0} />
        </g>
        <Waves t={t} y={wl} />
        <Pod t={t} cx={PC[0]} cy={PC[1]}>
          {heroNode(t, { mode: "sit", brow: 1, mouth: -0.3, lamp: false })}
        </Pod>
        <DomeGlow cx={PC[0]} cy={PC[1]} on={1} />
        <Bubbles x={PC[0]} y={PC[1] - 340} t={t} n={8} />
      </svg>
    </AbsoluteFill>
  );
};

// ============ Scene 3: sunlight zone (0–200 m) ============
const SunlightScene: React.FC = () => {
  const t = useT();
  const abs = S3.from + t;
  const stand = t >= 70 && t < 250;
  const wave = ip(t, [110, 125, 175, 190], [0, 1, 1, 0]);
  const hero: HeroState = stand
    ? {
        mode: "stand",
        brow: t < 230 ? -0.1 : 0.5,
        mouth: t < 230 ? 0.8 : 0,
        lamp: false,
        hands: wave > 0 ? [null, [PORT[0] - 30 + Math.sin(t * 0.6) * 14, PORT[1] - 10]] : undefined,
        headRot: t > 220 ? -18 : 0,
      }
    : { mode: "sit", brow: t < 70 ? 0.4 : 0.5, mouth: t < 70 ? 0.2 : 0, lamp: false, headRot: t >= 250 ? -18 : 0 };
  const fishX = (k: number) => lerp(2100, -200, ip(t, [30 + k * 6, 260 + k * 6], [0, 1])) + (k % 3) * 70;
  return (
    <>
      <Deep
        t={t}
        abs={abs}
        hero={hero}
        creatures={
          <>
            {Array.from({ length: 9 }, (_, k) => (
              <Fish key={k} x={fishX(k)} y={300 + (k % 4) * 120 + Math.sin(t * 0.08 + k) * 20 - t * 0.4} s={k % 3 === 0 ? 1.2 : 0.8} t={t} />
            ))}
            <Jellyfish x={1550} y={ip(t, [120, 360], [1150, 200])} s={1.3} t={t} />
          </>
        }
      />
      <Sequence from={120} durationInFrames={190} layout="none">
        <Narr text="Sunlight barely reaches past 200 meters." duration={190} />
      </Sequence>
    </>
  );
};

// ============ Scene 4: twilight zone (200–1,000 m) ============
const TwilightScene: React.FC = () => {
  const t = useT();
  const abs = S4.from + t;
  const fumble = ip(t, [110, 130, 180, 195], [0, 1, 1, 0]);
  const strap = ip(t, [195, 210, 222, 232], [0, 1, 1, 0]);
  const lamp = t >= 222;
  const hands: [Pt | null, Pt | null] | undefined =
    fumble > 0
      ? [null, lerpPt([SIT_X + 40, 760], [SIT_X + 70 + Math.sin(t * 0.7) * 10, 790], fumble)]
      : strap > 0
        ? [lerpPt([SIT_X - 40, 760], [SIT_X - 20, 560], strap), lerpPt([SIT_X + 40, 760], [SIT_X + 60, 560], strap)]
        : undefined;
  const hero: HeroState = {
    mode: "sit",
    brow: t < 222 ? ip(t, [0, 100], [0.4, 0.8]) : -0.3,
    mouth: t < 222 ? -0.3 : 0.4,
    lamp,
    hands,
    headRot: fumble > 0 ? 20 : 0,
    squash: ip(t, [222, 226, 236], [1, 1.06, 1]),
  };
  return (
    <>
      <Deep
        t={t}
        abs={abs}
        hero={hero}
        lampOn={t >= 236 ? 1 : 0}
        creatures={
          <>
            {[0, 1, 2].map((k) => (
              <Fish key={k} x={lerp(-200, 2100, ip(t, [k * 60, 300 + k * 60], [0, 1]))} y={380 + k * 170} s={1.6} facing={1} t={t} fill="#2A2A2A" />
            ))}
          </>
        }
      />
      <Sequence from={240} durationInFrames={115} layout="none">
        <Narr text="By 1,000 meters, the sunlight is gone." duration={115} />
      </Sequence>
    </>
  );
};

// ============ Scene 5: midnight zone (1,000–4,000 m) ============
const MidnightScene: React.FC = () => {
  const t = useT();
  const abs = S5.from + t;
  const ax = ip(t, [30, 170, 210, 240], [1900, 1520, 1500, 2100], ease);
  const ay = ip(t, [30, 170, 240], [380, 520, 300]);
  const as = ip(t, [30, 170], [0.6, 1.4]);
  const lure = anglerLure(ax, ay, as, -1, t);
  const scared = t >= 255;
  const hero: HeroState = {
    mode: "sit",
    x: scared ? SIT_X - 20 : SIT_X,
    brow: t < 150 ? 0.3 : scared ? 0.9 : 0.6,
    mouth: t < 150 ? 0.1 : -0.4,
    lamp: true,
    headRot: t < 170 ? -8 : 0,
  };
  const sIn = ip(t, [250, 270], [0, 1]);
  return (
    <>
      <Deep
        t={t}
        abs={abs}
        hero={hero}
        lampOn={1}
        shadow={t >= 250 ? { kind: "float", s: 1.3, x: 1640, y: 980, opacity: sIn } : null}
        creatures={<Anglerfish x={ax} y={ay} s={as} t={t} jaw={0.4 + 0.4 * Math.max(0, Math.sin(t * 0.15))} />}
        spots={[{ x: lure[0], y: lure[1], r: 140, k: 1 }]}
        glows={<LureGlow p={lure} k={1} />}
      />
      <Sequence from={275} durationInFrames={85} layout="none">
        <SText text="Nobody's coming down this far." x={1450} y={160} duration={85} />
      </Sequence>
    </>
  );
};

// ============ Scene 6: close-up of the glass ============
const CrackScene: React.FC = () => {
  const t = useT();
  const abs = S6.from + t;
  const crack = ip(t, [40, 90], [0, 1]);
  const drip = ip(t, [100, 175], [0, 1]);
  const hero: HeroState = { mode: "sit", brow: 0.9, mouth: -0.4, lamp: true, headRot: -10 };
  return (
    <>
      <AbsoluteFill style={{ scale: 3, transformOrigin: `${PORT[0] - 40}px ${PORT[1] + 30}px` }}>
        <Deep t={t} abs={abs} hero={hero} lampOn={1} crack={crack} drip={drip} shadow={{ kind: "float", s: 1.35, x: 1640, y: 980 }} />
      </AbsoluteFill>
      <Sequence from={20} durationInFrames={210} layout="none">
        <Narr text="Every 10 meters adds more pressure." duration={210} />
      </Sequence>
    </>
  );
};

// ============ Scene 7: the abyss (4,000–6,000 m), montage ============
const ABYSS = ["hug", "tap", "squid", "gauge", "doze", "cucumber", "hug", "tap", "gauge", "squid", "doze", "hug", "cucumber", "gauge", "tap", "hug"] as const;
const AbyssScene: React.FC = () => {
  const t = useT();
  const abs = S7.from + t;
  const i = Math.min(15, Math.floor(t / 30));
  const lt = t - i * 30;
  const act = ABYSS[i];
  const s = 1.4 + i * 0.045;
  const shadow: ShadowState = { kind: "float", s, x: 1640 - i * 8, y: 980 + i * 10 };
  let hero: HeroState = { mode: "sit", brow: 0.7, mouth: -0.3, lamp: true };
  let creatures: React.ReactNode = null;
  if (act === "hug") hero = { mode: "sit", brow: 0.85, mouth: -0.4, lamp: true, headRot: 12, hands: [[SIT_X + 20, 770], [SIT_X + 60, 772]] };
  if (act === "tap") hero = { mode: "stand", brow: 0.6, mouth: -0.2, lamp: true, hands: [null, [PORT[0] - 36, PORT[1] - 4 + (lt % 8 < 4 ? 0 : 8)]] };
  if (act === "doze") hero = { mode: "sit", brow: lt < 22 ? 0 : 1, mouth: lt < 22 ? 0 : -0.5, lamp: true, eyesClosed: lt < 22, headRot: lt < 22 ? 18 : 0, squash: lt >= 22 && lt < 26 ? 1.08 : 1 };
  if (act === "squid") creatures = <SquidArm x={ip(lt, [0, 30], [1950, 1300])} y={ip(lt, [0, 30], [700, 420])} t={t} s={1.2} />;
  if (act === "cucumber") creatures = <SeaCucumber x={1500} y={ip(lt, [0, 30], [760, 480])} t={t} s={1.3} />;
  const body = <Deep t={t} abs={abs} hero={hero} lampOn={1} crack={1} drip={(lt % 30) / 30} shadow={shadow} creatures={creatures} />;
  return (
    <>
      {act === "gauge" ? (
        <AbsoluteFill style={{ scale: 3.2, transformOrigin: `${PC[0] + POD.gauge.x}px ${PC[1] + POD.gauge.y}px` }}>{body}</AbsoluteFill>
      ) : (
        body
      )}
      <Sequence from={300} durationInFrames={170} layout="none">
        <SText text="Heavier. And heavier." x={1450} y={160} duration={170} />
      </Sequence>
    </>
  );
};

// ============ Scene 8: hadal zone (6,000–10,000 m) ============
const HadalScene: React.FC = () => {
  const t = useT();
  const abs = S8.from + t;
  const fx = ip(t, [30, 170, 230, 330], [2000, 1480, 1460, 2100], ease);
  const hold = t >= 210;
  const reach = ip(t, [200, 225], [0, 1], ease);
  const hero: HeroState = hold
    ? { mode: "stand", brow: 0.8 + shake(t, 0.12), mouth: -0.4, lamp: true, hands: [null, lerpPt([STAND_X + 30, 700], CRACK_PT, reach)] }
    : { mode: "sit", brow: t < 120 ? 0.2 : 0.7, mouth: t < 120 ? 0.3 : -0.3, lamp: true, headRot: -6 };
  const wrapped = t >= 235;
  const shadow: ShadowState = wrapped ? { kind: "wrap", s: ip(t, [235, 360], [2.2, 2.4]), opacity: ip(t, [235, 250], [0, 1]) } : { kind: "float", s: 2.1, x: 1530, y: 1100, opacity: ip(t, [205, 225], [1, 0]) };
  return (
    <>
      <Deep
        t={t}
        abs={abs}
        hero={hero}
        lampOn={1}
        frost={ip(t, [0, 120], [0, 1])}
        crack={ip(t, [150, 190], [1, 1.6])}
        drip={ip(t, [170, 230], [0, 1])}
        shadow={shadow}
        creatures={<Snailfish x={fx} y={540 + Math.sin(t * 0.05) * 20} t={t} s={1.4} />}
      />
      <Sequence from={20} durationInFrames={160} layout="none">
        <Narr text="Even down here, something still lives." duration={160} />
      </Sequence>
      <Sequence from={250} durationInFrames={105} layout="none">
        <SText text="You're too heavy to go back." x={1380} y={150} duration={105} />
      </Sequence>
    </>
  );
};

// ============ Scene 9: the bottom (10,935 m) ============
const BottomScene: React.FC = () => {
  const t = useT();
  const abs = S9.from + t;
  const seabedY = ip(t, [0, 30], [1250, SEABED], Easing.out(Easing.quad));
  const thud = t >= 30;
  const jolt = thud ? shake(t, 10 * Math.exp(-(t - 30) / 8)) : 0;
  const lampOn = t > 60 && t < 220 ? (Math.sin(t * 0.9) + Math.sin(t * 2.1) > 1.2 ? 0.15 : 1) : 1;
  const hero: HeroState = { mode: "sit", brow: thud ? 1 : 0.8, mouth: thud ? -0.6 : -0.4, lamp: true, headRot: 14, squash: ip(t, [30, 34, 44], [0.82, 1.06, 1]) };
  return (
    <>
      <Deep
        t={t}
        abs={abs}
        hero={hero}
        lift={jolt}
        lampOn={lampOn}
        dome={0.6}
        frost={1}
        crack={1.6}
        drip={((t + 20) % 90) / 90}
        seabedY={seabedY}
        silt={ip(t, [30, 200], [0, 1])}
        shadow={{ kind: "wrap", s: 2.6 }}
        creatures={
          <>
            {[300, 520, 1450, 1640].map((x, k) => (
              <Amphipod key={k} x={x + Math.sin(t * 0.03 + k) * 40 + t * (k % 2 ? 0.4 : -0.3)} y={SEABED - 4} t={t} s={1.6} />
            ))}
          </>
        }
      />
      <Sequence from={30} durationInFrames={8} layout="none">
        <SpeedLines cx={960} cy={860} />
      </Sequence>
      <Sequence from={170} durationInFrames={120} layout="none">
        <SText text="Stay down here. It's easier." x={960} y={150} duration={120} />
      </Sequence>
    </>
  );
};

// ============ Scene 10: let it go ============
const PULLS = [210, 270, 330];
const LetGoScene: React.FC = () => {
  const t = useT();
  const abs = S10.from + t;
  const lampOn = t < 40 ? (Math.sin(t * 0.9) + Math.sin(t * 2.1) > 1.2 ? 0.15 : 1) : 1;
  const turn = t >= 70;
  const pulled = PULLS.filter((p) => t >= p + 12).length;
  const pullK = Math.max(...PULLS.map((p) => ip(t, [p - 8, p + 6, p + 16, p + 30], [0, 1, 1, 0])));
  const lever = pullK;
  const capOpen = ip(t, [175, 190], [0, 1]);
  const weights = [0, 1, 2].map((i) => ip(t, [PULLS[i] + 6, PULLS[i] + 22], [0, 1], Easing.in(Easing.quad)));
  const lift = -[0, 6, 14, 26][pulled] + (pullK > 0 ? shake(t, 2) : 0);
  const floorDrop = SEABED - (PC[1] + 300) - 40;
  const s = [2.6, 2.2, 1.8, 1.4][pulled];
  const onPile = t >= 345;
  const stand = t >= 150;
  const hero: HeroState = !turn
    ? { mode: "sit", brow: 1, mouth: -0.6, lamp: true, headRot: 14 }
    : !stand
      ? { mode: "sit", facing: -1, headRot: 28, brow: ip(t, [80, 110, 130, 150], [1, 0.2, 0.2, -0.7]), mouth: ip(t, [110, 150], [-0.5, -0.2]), lamp: true }
      : {
          mode: "stand",
          x: LEVER_BASE[0] + 120,
          y: 800,
          facing: -1,
          headRot: 18,
          brow: -0.75,
          mouth: pullK > 0.3 ? -0.6 : -0.2,
          lamp: true,
          rot: pullK * 8,
          hands: capOpen < 1 && t < 195 ? [null, [LEVER_BASE[0] + 4, LEVER_BASE[1] - 70]] : [leverTip(lever), leverTip(lever)],
        };
  const shadow: ShadowState = onPile
    ? { kind: "pile", s: 0.85, y: SEABED - 6, opacity: ip(t, [345, 365], [0, 1]) }
    : { kind: "wrap", s: s + shake(t, pullK * 0.03), grip: pulled >= 3 ? ip(t, [PULLS[2] + 12, 345], [1, 0]) : 1, opacity: pulled >= 3 ? ip(t, [330, 345], [1, 0]) : 1 };
  return (
    <>
      <Deep
        t={t}
        abs={abs}
        hero={hero}
        lift={lift}
        lampOn={lampOn}
        dome={0.6}
        frost={1}
        crack={1.6}
        lever={lever}
        capOpen={capOpen}
        labelLit={ip(t, [80, 110], [0, 1])}
        weights={weights}
        floorDrop={floorDrop}
        seabedY={SEABED}
        silt={Math.max(...PULLS.map((p) => ip(t, [p + 20, p + 80], [0, 1])).filter((v) => v > 0 && v < 1), 0)}
        shadow={shadow}
      />
      {PULLS.map((p, i) => (
        <Sequence key={p} from={p + 20} durationInFrames={16} layout="none">
          <RepCounter text={`x${i + 1}`} x={1240} y={820} />
        </Sequence>
      ))}
      <Sequence from={340} durationInFrames={78} layout="none">
        <Narr text="To rise, he had to let go." duration={78} />
      </Sequence>
    </>
  );
};

// ============ Scene 11: LIGHTER ============
const RiseScene: React.FC = () => {
  const t = useT();
  const st = useArtStyle();
  const abs = S11.from + t;
  if (abs < SURFACE_AT) {
    const lift = ip(t, [0, 40], [-26, 0], ease);
    const fall = scrollAt(S11.from) - scrollAt(abs); // how far the floor has dropped away
    const seabedY = SEABED + fall;
    const depth = depthAt(abs);
    const hero: HeroState = {
      mode: "sit",
      brow: ip(t, [0, 200, 400], [0.5, 0.2, -0.1]),
      mouth: ip(t, [0, 200, 380], [0, 0.4, 0.9]),
      lamp: true,
      headRot: ip(t, [0, 120, 300], [10, -8, -18]),
    };
    const lureP = anglerLure(1500, ip(t, [170, 240], [-100, 1200]), 1, -1, t);
    return (
      <Deep
        t={t}
        abs={abs}
        hero={hero}
        lift={lift}
        lampOn={depth > 300 ? 1 : ip(depth, [100, 300], [0, 1])}
        dome={0.8}
        frost={ip(t, [0, 250], [1, 0])}
        crack={1.6}
        weights={[1, 1, 1]}
        floorDrop={0}
        seabedY={seabedY < H + 50 ? seabedY : null}
        shadow={seabedY < H + 300 ? { kind: "pile", s: ip(t, [0, 110], [0.85, 0.45]), y: seabedY - 6, opacity: ip(t, [30, 120], [1, 0]) } : null}
        creatures={
          <>
            {seabedY < H + 50
              ? [0, 1, 2].map((k) => <rect key={k} x={PC[0] - 96 + k * 70} y={seabedY - 40} width={52} height={40} fill="url(#hatch)" stroke="#2A2A2A" strokeWidth={3} />)
              : null}
            <Snailfish x={1450} y={ip(t, [80, 150], [-100, 1200])} t={t} s={1.2} />
            <Anglerfish x={1500} y={ip(t, [170, 240], [-100, 1200])} s={1} t={t} />
            {Array.from({ length: 8 }, (_, k) => (
              <Fish key={k} x={300 + k * 190} y={ip(t, [330, 420], [-120, 1150]) + (k % 3) * 60} s={0.9} t={t} />
            ))}
          </>
        }
        spots={[{ x: lureP[0], y: lureP[1], r: 140, k: 1 }]}
        glows={<LureGlow p={lureP} k={1} />}
      />
    );
  }
  // at the surface: sunrise
  const lt = abs - SURFACE_AT;
  const bob = Math.sin(lt * 0.12) * 8;
  const podY = lt < 18 ? lerp(900, 640, ip(lt, [0, 18], [0, 1], Easing.out(Easing.quad))) : 640 + bob;
  const hatch = ip(lt, [30, 55], [0, 1], ease);
  const rise = ip(lt, [50, 85], [0, 1], ease);
  const breath = ip(lt, [85, 100, 112], [1, 1.08, 1]);
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <Defs t={t} />
        <g transform="translate(960 520) scale(1.55) translate(-960 -560)">
        <SeaSurface t={t} y={600} sunX={1500} sunY={560} />
        <g transform="translate(120 410) scale(0.22)">
          <Ship t={t} />
        </g>
        <Gull x={1200 + lt * 2} y={260} t={t} />
        <defs>
          <clipPath id="above-hatch">
            <rect x={0} y={0} width={W} height={podY - 0.8 * 318} />
          </clipPath>
        </defs>
        <g clipPath="url(#above-hatch)">
          <Character
            x={960}
            y={lerp(760, 560, rise) + bob}
            t={t}
            scale={0.9}
            squash={breath}
            brow={0.1}
            mouth={lt > 85 ? 0.6 : 0.9}
            eyesClosed={lt > 85 && lt < 112}
            headRot={lt > 85 && lt < 112 ? -12 : 0}
            item="headlamp"
            hands={rise > 0.6 ? [[880, podY - 250], [1040, podY - 250]] : undefined}
          />
        </g>
        <Pod t={t} cx={960} cy={podY} scale={0.8} closed hatchOpen={hatch} />
        <rect x={0} y={603} width={W} height={H - 603} fill="#EAE4D6" opacity={0.72} />
        <rect x={0} y={603} width={W} height={H - 603} fill="url(#hatchLight)" opacity={0.6} />
        <Waves t={t} y={600} />
        <Splash x={960} y={600} k={ip(lt, [0, 40], [0, 1])} s={1.4} />
        </g>
        <rect width={W} height={H} fill={st.windowColor} opacity={0.06} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- counters ----------------
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  const d = depthAt(f);
  // pop when crossing a milestone (or reaching the surface again)
  let popAt = -1000;
  for (let g = 1; g <= f; g++) {
    const a = DEPTH[g - 1];
    const b = DEPTH[g];
    if (MILESTONES.some((m) => a < m && b >= m) || (a > 0 && b <= 0)) popAt = g;
  }
  const k = popAt < 0 ? 1 : spring({ frame: f - popAt, fps, config: { damping: 8, stiffness: 220 } });
  const sc = 1.45 - 0.45 * k;
  const base: React.CSSProperties = {
    position: "absolute",
    left: 48,
    fontFamily: st.font,
    fontWeight: 600,
    color: "#2A2A2A",
    WebkitTextStroke: "8px #F3EEE3",
    paintOrder: "stroke fill",
    transformOrigin: "0 50%",
    letterSpacing: 3,
    scale: `${sc}`,
  };
  return (
    <>
      <div style={{ ...base, top: BAR + 20, fontSize: 50 }}>DEPTH {fmt(d)} m</div>
      <div style={{ ...base, top: BAR + 80, fontSize: 38 }}>PRESSURE x{fmt(pressureOf(d))}</div>
    </>
  );
};

// ---------------- sound ----------------
const WORD = "LIGHTER";
const droneVolume = (abs: number) =>
  interpolate(abs, [0, S4.from, S5.from, S7.from, S9.from, S9.from + 200, S10.from + 200, S11.from + 100, S11.from + 300], [0, 0.08, 0.2, 0.32, 0.5, 0.55, 0.35, 0.1, 0], clamp);
const bubblesVolume = (abs: number) => (abs < S2.from + 250 ? 0 : abs < SURFACE_AT ? interpolate(abs, [S2.from + 250, S2.from + 290, S9.from, S9.from + 40, S10.from, S11.from], [0, 0.5, 0.5, 0.25, 0.25, 0.5], clamp) : 0);

const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const a = (from: number, name: string, volume = 1, label?: string, dur?: number) => (
    <Audio key={`${name}-${from}-${label ?? ""}`} name={label ?? name} from={from} src={sfx(name)} volume={volume} durationInFrames={dur} />
  );
  const loops = (name: string, start: number, end: number, vol: (abs: number) => number, label: string) =>
    Array.from({ length: Math.ceil((end - start) / 150) }, (_, i) => start + i * 150).map((s) => (
      <Audio key={`${label}-${s}`} name={label} from={s} src={sfx(name)} durationInFrames={180} volume={(f) => vol(s + f)} />
    ));
  const milestoneFrames: number[] = [];
  for (let g = 1; g < TITLE.from; g++) {
    const p = DEPTH[g - 1];
    const q = DEPTH[g];
    if (MILESTONES.some((m) => p < m && q >= m) || (p > 0 && q <= 0)) milestoneFrames.push(g);
  }
  const montageCuts = Array.from({ length: 15 }, (_, i) => S7.from + (i + 1) * 30);
  const taps = ABYSS.flatMap((act, i) => (act === "tap" ? [0, 8, 16, 24].map((o) => a(S7.from + i * 30 + o + 2, "click", 0.35, "Tap glass")) : []));
  return (
    <>
      {loops("waves", 0, S2.from + 280, (f) => (f < S2.from + 250 ? 0.35 : interpolate(f, [S2.from + 250, S2.from + 280], [0.35, 0], clamp)), "Waves")}
      {loops("waves", SURFACE_AT, TITLE.from + 60, (f) => interpolate(f, [SURFACE_AT, SURFACE_AT + 20, TITLE.from, TITLE.from + 60], [0, 0.35, 0.35, 0], clamp), "Waves end")}
      {loops("bubbles", S2.from + 240, SURFACE_AT, bubblesVolume, "Underwater")}
      {loops("drone", 0, S11.from + 300, droneVolume, "Drone")}
      {[S10.from + 300, S11.from + 60, S11.from + 240, S11.from + 420, TITLE.from + 120].map((s) => (
        <Audio key={`warm-${s}`} name="Warm hope" from={s} src={sfx("warm")} durationInFrames={240} volume={s >= TITLE.from ? 0.25 : 0.32} />
      ))}
      {milestoneFrames.map((f) => a(f, "pop", 0.5, "Depth pop"))}

      {/* Scene 1 */}
      {a(S1.from + 30, "gull", 0.5, "Gull")}
      {a(S1.from + 150, "whoosh", 0.4, "Wave rocks")}
      {a(S1.from + 200, "whoosh", 0.55, "Falls")}
      {a(S1.from + 246, "clunk", 0.45, "Lands inside")}
      {a(S1.from + 249, "click", 0.8, "Hatch slams")}

      {/* Scene 2 */}
      {a(S2.from + 22, "step", 0.6, "Pops up")}
      {a(S2.from + 110 + 15, "tick", 0.9, "Strand ping")}
      {a(S2.from + 110 + 35, "tick", 0.9, "Strand ping")}
      {a(S2.from + 110 + 60, "twang", 0.45, "Cable snaps")}
      {a(S2.from + 110 + 60, "hit", 0.22, "Snap hit")}
      {a(S2.from + 190, "whoosh", 0.5, "Drop")}
      {a(S2.from + 222, "splash", 0.85, "Splash")}

      {/* Scene 3 */}
      {a(S3.from + 112, "pop", 0.3, "Wave hello")}

      {/* Scene 4 */}
      {[118, 140, 162].map((f) => a(S4.from + f, "click", 0.25, "Rummage"))}
      {a(S4.from + 222, "pop", 0.4, "Strap on")}
      {a(S4.from + 236, "click", 0.8, "Headlamp on")}

      {/* Scene 5 */}
      {a(S5.from + 160, "whoosh", 0.25, "Anglerfish")}
      {a(S5.from + 250, "whoosh", 0.7, "Shadow whoosh")}
      {a(S5.from + 120, "groan", 0.4, "Hull groan")}

      {/* Scene 6 */}
      {a(S6.from - 4, "whoosh", 0.35, "Cut to glass")}
      {a(S6.from + 38, "groan", 0.8, "Crack groan")}
      {a(S6.from + 40, "creak", 0.5, "Crack")}
      {a(S6.from + 172, "drip", 0.8, "Drip")}

      {/* Scene 7 */}
      {montageCuts.map((f) => a(f, "tick", 0.4, "Montage cut"))}
      {taps}
      {[2, 9].map((i) => a(S7.from + i * 30, "whoosh", 0.3, "Squid"))}
      {[4, 10].map((i) => a(S7.from + i * 30 + 22, "step", 0.4, "Wakes"))}
      {[1, 5, 9, 13].map((i) => a(S7.from + i * 30 + 6, "drip", 0.5, "Drip"))}
      {a(S7.from + 200, "groan", 0.5, "Groan")}

      {/* Scene 8 */}
      {a(S8.from + 150, "groan", 0.7, "Groan")}
      {a(S8.from + 152, "creak", 0.5, "Crack grows")}
      {a(S8.from + 228, "drip", 0.7, "Drip")}
      {a(S8.from + 235, "whoosh", 0.6, "Shadow wraps")}

      {/* Scene 9 */}
      {a(S9.from + 29, "thud", 0.55, "Sea floor")}
      {a(S9.from + 60, "flicker", 0.5, "Lamp flicker")}
      {a(S9.from + 150, "flicker", 0.4, "Lamp flicker")}
      {[100, 190, 280].map((f) => a(S9.from + f, "drip", 0.45, "Drip"))}

      {/* Scene 10 */}
      {a(S10.from + 10, "flicker", 0.4, "Lamp flicker")}
      {a(S10.from + 150, "step", 0.5, "Gets up")}
      {a(S10.from + 178, "click", 0.7, "Safety cap")}
      {PULLS.map((p) => a(S10.from + p + 4, "clunk", 0.6, "Ballast release"))}
      {PULLS.map((p) => a(S10.from + p + 21, "thud", 0.6, "Weight lands"))}
      {PULLS.map((p) => a(S10.from + p + 20, "pop", 0.6, "Ballast pop"))}
      {a(S10.from + 330, "whoosh", 0.5, "Shadow lets go")}

      {/* Scene 11 */}
      {a(S11.from + 10, "groan", 0.4, "Lift off")}
      {a(S11.from + 120, "whoosh", 0.25, "Snailfish")}
      {a(S11.from + 200, "whoosh", 0.25, "Anglerfish")}
      {a(SURFACE_AT, "splash", 0.85, "Surface")}
      {a(SURFACE_AT + 30, "creak", 0.6, "Hatch opens")}
      {a(SURFACE_AT + 50, "gull", 0.45, "Gull")}
      {a(SURFACE_AT + 85, "whoosh", 0.3, "Big breath")}
      {a(SURFACE_AT + 100, "horn", 0.5, "Ship horn")}

      {/* Title */}
      {titleCardLetterFrames(WORD).map((f) => a(TITLE.from + f, "tick", 1, "Type tick"))}
      <Audio name="Title chime" from={TITLE.from + titleCardUnderlineFrame(WORD)} src={sfx("chime")} volume={0.7} durationInFrames={2 * fps} />
    </>
  );
};

// ---------------- the film ----------------
const FilmBody: React.FC = () => {
  const st = useArtStyle();
  const Overlay = st.Overlay;
  const t = useT();
  const scenes: [string, { from: number; dur: number }, React.FC][] = [
    ["1 The ship", S1, ShipScene],
    ["2 The snap", S2, SnapScene],
    ["3 Sunlight zone", S3, SunlightScene],
    ["4 Twilight zone", S4, TwilightScene],
    ["5 Midnight zone", S5, MidnightScene],
    ["6 The glass", S6, CrackScene],
    ["7 Abyss", S7, AbyssScene],
    ["8 Hadal zone", S8, HadalScene],
    ["9 The bottom", S9, BottomScene],
    ["10 Let it go", S10, LetGoScene],
    ["11 Lighter", S11, RiseScene],
  ];
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      {scenes.map(([name, s, C]) => (
        <Sequence key={name} name={name} from={s.from} durationInFrames={s.dur}>
          <C />
        </Sequence>
      ))}
      <Sequence name="Title card" from={TITLE.from} durationInFrames={TITLE.dur}>
        <TitleCard word={WORD} line1="Sometimes rising means letting something go." line2="I'll still be down there." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const Trench: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
