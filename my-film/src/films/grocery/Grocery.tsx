// "What If You Were Trapped in a Grocery Store Forever?"  —  word: GROW
// 4440 frames (2:28) at 30 fps.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Letterbox, RepCounter, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import {
  CanWall,
  Cart,
  Defs,
  FlourFriend,
  FruitFlies,
  Glow,
  SkyBeams,
  SkyState,
  Store,
  STORE,
  StoreDark,
  StoreGarden,
  StoreLights,
  WobblyRect,
} from "../../components/Scenery";
import { BAR, GROUND, H, W } from "../../components/theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

// ---------------- timeline ----------------
export const S1 = { from: 0, dur: 360 }; // closing time
export const S2 = { from: 360, dur: 360 }; // all you can eat
const S3 = { from: 720, dur: 300 }; // lights out
const S4 = { from: 1020, dur: 420 }; // things go bad
const S5 = { from: 1440, dur: 360 }; // the Shadow arrives
const S6 = { from: 1800, dur: 240 }; // close-up: the can wall
const S7 = { from: 2040, dur: 480 }; // the long months
const S8 = { from: 2520, dur: 360 }; // running low
export const S9 = { from: 2880, dur: 240 }; // low point
const S10 = { from: 3120, dur: 420 }; // something sprouts
export const S11 = { from: 3540, dur: 540 }; // GROW
const TITLE = { from: 4080, dur: 360 };
export const GROCERY_FRAMES = TITLE.from + TITLE.dur;

// ---------------- days and cans ----------------
const DAY_KEYS: [number, number][] = [
  [0, 1],
  [S2.from + 200, 1],
  [S2.from + 201, 2],
  [S3.from, 3],
  [S4.from, 7],
  [S4.from + 419, 30],
  [S5.from, 60],
  [S7.from, 90],
  [S7.from + 479, 250],
  [S8.from, 320],
  [S9.from, 340],
  [S10.from, 341],
  [S11.from + 20, 341],
  [S11.from + 400, 1000],
];
const dayAt = (f: number) => Math.round(interpolate(f, DAY_KEYS.map((k) => k[0]), DAY_KEYS.map((k) => k[1]), clamp));

type CanEvent = { at: number; n: number; pop: boolean };
const CANS: CanEvent[] = [
  { at: S4.from + 300, n: 412, pop: true },
  { at: S5.from, n: 400, pop: false },
  { at: S6.from, n: 341, pop: false },
  { at: S6.from + 120, n: 340, pop: true },
  ...Array.from({ length: 16 }, (_, i) => ({ at: S7.from + i * 30, n: 330 - i * 14, pop: i % 4 === 3 })),
  { at: S8.from, n: 40, pop: true },
  { at: S9.from, n: 9, pop: true },
  { at: S11.from + 150, n: -1, pop: false },
];
const cansAt = (f: number) => {
  let n = -1;
  for (const e of CANS) if (f >= e.at) n = e.n;
  return n;
};

// ---------------- sky ----------------
const skyAt = (f: number): SkyState => {
  const local = (s: { from: number }) => f - s.from;
  if (f < S2.from) return { dusk: 1, night: 0.3 };
  if (f < S3.from) return { night: 1 };
  if (f < S4.from) return { night: 0 };
  if (f < S5.from) return { night: Math.floor(local(S4) / 30) % 2 === 1 ? 1 : 0 };
  if (f < S6.from) return { night: 1 };
  if (f < S7.from) return { night: 0 };
  if (f < S8.from) {
    const i = Math.floor(local(S7) / 30);
    return { night: i % 2 === 1 ? 1 : 0, leaves: i >= 4 && i <= 9 ? 0.9 : 0, snow: i >= 10 ? 1 : 0 };
  }
  if (f < S9.from) return { night: 0.15, snow: 1 };
  if (f < S10.from) return { night: 1, snow: 0.6 };
  if (f < S11.from) return { night: 0 };
  const t = local(S11);
  if (t < 400) {
    const phase = (t / 100) % 1;
    return { night: Math.max(0, Math.sin(t * 0.25)) > 0.5 ? 1 : 0, snow: phase > 0.75 ? 1 : 0, leaves: phase > 0.5 && phase <= 0.75 ? 0.9 : 0 };
  }
  return { night: 0 };
};
const lightsAt = (f: number) => {
  if (f < S3.from + 40) return f > S1.from + 100 && f < S2.from ? ip(f, [S1.from + 100, S1.from + 140], [1, 0.75]) : 1;
  const t = f - S3.from;
  if (t < 75) return [1, 0.2, 1, 0, 0.8, 0, 0.4, 0][Math.floor((t - 40) / 5)] ?? 0;
  return 0;
};
const darkAt = (f: number) => {
  const lights = lightsAt(f);
  const sky = skyAt(f);
  return (1 - lights) * lerp(0.3, 0.68, sky.night ?? 0) * (1 + (sky.snow ?? 0) * 0.15);
};

// ---------------- the hero ----------------
const S = 1.3;
type HeroProps = {
  t: number;
  abs: number;
  x: number;
  y?: number;
  facing?: 1 | -1;
  pose?: Pose;
  walkPhase?: number;
  brow: number;
  mouth: number;
  headRot?: number;
  hands?: [Pt | null, Pt | null];
  eyesClosed?: boolean;
  squash?: number;
  rot?: number;
  feet?: [Pt | null, Pt | null];
  apron?: boolean;
};
export const Hero: React.FC<HeroProps> = (p) => (
  <Character
    x={p.x}
    y={p.y ?? GROUND}
    t={p.t}
    pose={p.pose ?? "idle"}
    walkPhase={p.walkPhase}
    scale={S}
    facing={p.facing ?? 1}
    brow={p.brow}
    mouth={p.mouth}
    headRot={p.headRot ?? 0}
    hands={p.hands}
    eyesClosed={p.eyesClosed}
    squash={p.squash ?? 1}
    rot={p.rot ?? 0}
    feet={p.feet}
    item={(p.apron ?? p.abs >= S2.from + 300) ? "apron" : null}
  />
);
// sitting on a crate or on the floor
const CRATE_Y = GROUND - 74 + 78 * S;
export const floorY = GROUND - 16 * S + 78 * S;
export const sitFeet = (x: number, facing: 1 | -1, onCrate: boolean): [Pt, Pt] => [
  [x + facing * (onCrate ? 70 : 100), GROUND],
  [x + facing * (onCrate ? 95 : 125), GROUND],
];
const Crate: React.FC<{ x: number; t: number }> = ({ x, t }) => (
  <g>
    <WobblyRect x={x - 45} y={GROUND - 70} w={90} h={70} t={t} seed={701} fill="url(#hatchLight)" />
  </g>
);
export const ChipBag: React.FC<{ p: Pt; tilt?: number }> = ({ p, tilt = 0 }) => {
  const st = useArtStyle();
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${tilt})`} filter={st.propFilter}>
      <path d="M -22 -50 l 6 -6 l 6 6 l 6 -6 l 6 6 l 6 -6 l 6 6 l 6 -6 L 24 0 L -22 0 Z" fill="#F3EEE3" stroke={st.outline} strokeWidth={2.5} />
      <circle cx={0} cy={-26} r={10} fill="none" stroke={st.outline} strokeWidth={2} />
    </g>
  );
};
export const Basket: React.FC<{ p: Pt; full?: number }> = ({ p, full = 1 }) => {
  const st = useArtStyle();
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} filter={st.propFilter}>
      <path d="M -6 0 Q 26 -40 56 0" stroke={st.outline} strokeWidth={4} fill="none" />
      {[0, 1, 2, 3].map((k) => (
        <circle key={k} cx={6 + k * 14} cy={-2 - (k % 2) * 8} r={10 * full} fill={st.scarf} stroke={st.outline} strokeWidth={2} />
      ))}
      <path d="M -10 0 L 60 0 L 52 30 L -2 30 Z" fill="url(#hatch)" stroke={st.outline} strokeWidth={3} />
    </g>
  );
};

// ---------------- the frame ----------------
type FrameProps = {
  t: number;
  abs: number;
  shutter?: number;
  stock?: number;
  rot?: number;
  mold?: number;
  bulge?: number;
  frostDrip?: number;
  dust?: number;
  seedsLeft?: number;
  soilBags?: number;
  garden?: number;
  canWall?: { x: number; honey?: boolean } | null;
  children?: React.ReactNode;
  shadow?: React.ReactNode;
  front?: React.ReactNode;
  doorLight?: number;
};
export const Frame: React.FC<FrameProps> = ({
  t,
  abs,
  shutter = 1,
  stock = 1,
  rot = 0,
  mold = 0,
  bulge = 0,
  frostDrip = 0,
  dust = 0,
  seedsLeft = 12,
  soilBags = 4,
  garden = 0,
  canWall = null,
  children,
  shadow,
  front,
  doorLight = 0,
}) => {
  const st = useArtStyle();
  const sky = skyAt(abs);
  const lights = lightsAt(abs);
  const cans = cansAt(abs);
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        <Store t={t} sky={sky} shutter={shutter} lightsOn={lights} stock={stock} rot={rot} mold={mold} bulge={bulge} frostDrip={frostDrip} dust={dust} seedsLeft={seedsLeft} soilBags={soilBags} />
        <StoreGarden t={t} g={garden} />
        {canWall && cans > 0 ? <CanWall x={canWall.x} count={cans} honey={canWall.honey ?? true} t={t} /> : null}
        {children}
        <StoreDark amount={darkAt(abs)} sky={sky} />
        {shadow ? <g clipPath="url(#below-ceiling)">{shadow}</g> : null}
        <defs>
          <clipPath id="below-ceiling">
            <rect x={0} y={STORE.ceilY} width={W} height={H} />
          </clipPath>
        </defs>
        {lights < 1 ? <SkyBeams sky={sky} k={1 - lights} /> : null}
        <StoreLights on={lights} />
        {doorLight > 0 ? <Glow id="door-light" cx={180} cy={600} r={700} color={st.windowColor} intensity={doorLight} /> : null}
        {front}
      </svg>
    </AbsoluteFill>
  );
};
const PushIn: React.FC<{ k: number; ox: number; oy: number; children: React.ReactNode }> = ({ k, ox, oy, children }) => (
  <AbsoluteFill style={{ scale: k, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);

export const Shadow: React.FC<{ t: number; x: number; s: number; rot?: number; opacity?: number; hands?: [Pt | null, Pt | null]; sit?: boolean; jitter?: number }> = ({ t, x, s, rot = 0, opacity = 1, hands, sit, jitter = 0 }) => {
  if (sit) {
    const sy = s * 1.2;
    return <Character shadow x={x + jitter} y={GROUND - 16 * sy + 78 * sy} t={t} pose="sit" scale={s} facing={-1} opacity={opacity} feet={[[x - 100 * s, GROUND], [x - 125 * s, GROUND]]} />;
  }
  return <Character shadow x={x + jitter} y={GROUND} t={t} scale={s} facing={-1} rot={rot} opacity={opacity} hands={hands} />;
};

// ---------------- text ----------------
const Narr: React.FC<{ text: string; duration: number }> = ({ text, duration }) => {
  const st = useArtStyle();
  const f = useT();
  return (
    <div
      style={{
        position: "absolute",
        top: GROUND + 45, // on the light floor, below the floor line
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
const SText: React.FC<{ text: string; duration: number; x: number; y?: number }> = ({ text, duration, x, y = 220 }) => {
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

// ============ Scene 1: closing time (DAY 1) ============
const ClosingTime: React.FC = () => {
  const t = useT();
  const abs = S1.from + t;
  const shutter = ip(t, [0, 180, 240], [0, 0, 1], Easing.in(Easing.quad));
  const look = t >= 245;
  const lift = (k: number) => Math.max(0, Math.sin(t * 0.07 + k * Math.PI)) * 30;
  const hands: [Pt, Pt] = [
    [1000 - 70, 600 - lift(0)],
    [1000 + 70, 600 - lift(1)],
  ];
  return (
    <>
      <Frame t={t} abs={abs} shutter={shutter} front={<>{hands.map((h, i) => <ChipBag key={i} p={[h[0], h[1] + 10]} tilt={i ? 8 : -8} />)}</>}>
        <Hero t={t} abs={abs} x={1000} facing={look ? -1 : 1} brow={look ? 0.9 : t % 120 < 60 ? 0.3 : -0.2} mouth={look ? -0.2 : 0.2} headRot={look ? -6 : 0} hands={hands} squash={ip(t, [245, 249, 258], [1, 0.9, 1])} />
      </Frame>
      <Sequence from={255} durationInFrames={105} layout="none">
        <Narr text="Trapped in a grocery store. Forever." duration={105} />
      </Sequence>
    </>
  );
};

// ============ Scene 2: all you can eat (DAY 1–2) ============
const AllYouCanEat: React.FC = () => {
  const t = useT();
  const abs = S2.from + t;
  let hero: React.ReactNode;
  let props: React.ReactNode = null;
  if (t < 120) {
    const k = ip(t, [0, 115], [0, 1], Easing.inOut(Easing.sin));
    const cx = lerp(320, 1580, k);
    props = <Cart x={cx} t={t} />;
    hero = <Hero t={t} abs={abs} x={cx - 10} y={GROUND - 110} pose="jump" brow={-0.4} mouth={1} hands={[[cx - 120, GROUND - 380], [cx + 110, GROUND - 390]]} />;
  } else if (t < 200) {
    const spoon = Math.max(0, Math.sin((t - 120) * 0.25));
    hero = <Hero t={t} abs={abs} x={1480} facing={-1} brow={-0.2} mouth={0.9 - spoon * 0.4} hands={[[1500, 690], lerpPt([1440, 690], [1455, 640], spoon)]} />;
    props = (
      <g>
        <rect x={1488} y={680} width={50} height={40} rx={6} fill="#F3EEE3" stroke="#2A2A2A" strokeWidth={2.5} />
        <ellipse cx={1513} cy={680} rx={25} ry={7} fill="#ECE5D6" stroke="#2A2A2A" strokeWidth={2} />
      </g>
    );
  } else if (t < 262) {
    const boxes = Math.min(6, Math.floor((t - 200) / 9) + 1);
    hero = <Hero t={t} abs={abs} x={1150} facing={1} brow={-0.3} mouth={0.9} hands={[null, [1240, GROUND - 60 - boxes * 50]]} />;
    props = (
      <g>
        {Array.from({ length: boxes }, (_, k) => (
          <rect key={k} x={1230 + (k % 2) * 6} y={GROUND - 60 - k * 60} width={44} height={60} fill="url(#hatchLight)" stroke="#2A2A2A" strokeWidth={2.5} />
        ))}
      </g>
    );
  } else {
    const walk = ip(t, [262, 296], [0, 1], ease);
    const x = lerp(1150, 560, walk);
    const tag = ip(t, [310, 322, 338, 346], [0, 1, 1, 0]);
    hero = (
      <Hero
        t={t}
        abs={abs}
        x={x}
        facing={-1}
        pose={walk > 0 && walk < 1 ? "walk" : "idle"}
        walkPhase={walk * Math.PI * 6}
        brow={-0.4}
        mouth={0.9}
        squash={ip(t, [300, 304, 312], [1, 1.1, 1])}
        apron={t >= 300}
        hands={tag > 0 ? [null, [x - 14 + Math.sin(t * 1.2) * 6, GROUND - 130]] : undefined}
      />
    );
  }
  return (
    <>
      <Frame t={t} abs={abs}>
        {props}
        {hero}
      </Frame>
      {t < 120 ? <SpeedLines cx={lerp(320, 1580, ip(t, [0, 115], [0, 1]))} cy={560} /> : null}
      <Sequence from={20} durationInFrames={170} layout="none">
        <Narr text="At first, it's the best night ever." duration={170} />
      </Sequence>
      <Sequence from={300} durationInFrames={18} layout="none">
        <RepCounter text="MANAGER" x={460} y={420} />
      </Sequence>
    </>
  );
};

// ============ Scene 3: lights out (DAY 3) ============
const LightsOut: React.FC = () => {
  const t = useT();
  const abs = S3.from + t;
  const touch = ip(t, [150, 170, 220, 235], [0, 1, 1, 0], ease);
  return (
    <>
      <Frame t={t} abs={abs} frostDrip={ip(t, [110, 290], [0, 1])}>
        <Hero t={t} abs={abs} x={1330} facing={1} brow={t < 45 ? 0 : 0.8} mouth={t < 45 ? 0.4 : -0.3} headRot={t > 45 && t < 140 ? -20 : 0} hands={touch > 0 ? [null, lerpPt([1380, 760], [1440, 620], touch)] : undefined} />
      </Frame>
      <Sequence from={140} durationInFrames={155} layout="none">
        <Narr text="A full freezer stays frozen about two days." duration={155} />
      </Sequence>
    </>
  );
};

// ============ Scene 4: things go bad (WEEKS 1–4) ============
const BAD = ["bread", "bananas", "flies", "milk", "nose", "stack", "bread", "flies", "stack", "nose", "count", "stack", "honey", "milk"] as const;
const GoBad: React.FC = () => {
  const t = useT();
  const abs = S4.from + t;
  const i = Math.min(13, Math.floor(t / 30));
  const lt = t - i * 30;
  const act = BAD[i];
  const k = i / 13;
  let hero: React.ReactNode = null;
  let view = { k: 1, ox: 960, oy: 540 };
  if (act === "bread") view = { k: 2.4, ox: 880, oy: 340 };
  if (act === "bananas") view = { k: 2.4, ox: 700, oy: 640 };
  if (act === "milk") view = { k: 2.2, ox: 1450, oy: 560 };
  if (act === "flies") {
    view = { k: 1.7, ox: 640, oy: 600 };
    hero = <Hero t={t} abs={abs} x={860} facing={-1} brow={0.8} mouth={-0.5} hands={[null, [790 + Math.sin(t * 1.2) * 30, 560]]} />;
  }
  if (act === "nose") hero = <Hero t={t} abs={abs} x={820} facing={-1} brow={0.9} mouth={-0.7} eyesClosed hands={[null, [770, 600]]} />;
  if (act === "stack") {
    const x = lerp(900, 1090, lt / 30);
    hero = <Hero t={t} abs={abs} x={x} facing={1} pose="walk" walkPhase={lt * 0.4} brow={-0.3} mouth={0.2} hands={[[x + 50, 690], [x + 70, 690]]} />;
  }
  if (act === "count") hero = <Hero t={t} abs={abs} x={1020} facing={1} brow={0.3} mouth={0.4} hands={[null, [1120 + (lt % 10) * 10, 700 - (lt % 10) * 6]]} />;
  if (act === "honey") hero = <Hero t={t} abs={abs} x={1020} facing={1} brow={-0.5} mouth={1} hands={[null, [1120, 560]]} squash={1.05} />;
  const body = (
    <Frame
      t={t}
      abs={abs}
      stock={lerp(1, 0.85, k)}
      rot={k}
      mold={k}
      bulge={k}
      frostDrip={1}
      canWall={i >= 5 ? { x: 1120, honey: i >= 12 } : null}
      front={
        <>
          <FruitFlies x={650} y={620} t={t} k={act === "flies" || i >= 7 ? 1 : 0} />
          {act === "honey" ? (
            <g transform="translate(1120 560)">
              <rect x={-22} y={-60} width={44} height={60} rx={10} fill="#F2C14E" opacity={0.9} stroke="#2A2A2A" strokeWidth={2.5} />
            </g>
          ) : null}
        </>
      }
    >
      {hero}
    </Frame>
  );
  return (
    <>
      {view.k > 1 ? <PushIn k={view.k} ox={view.ox} oy={view.oy}>{body}</PushIn> : body}
    </>
  );
};

// ============ Scene 5: the Shadow arrives (DAY 60) ============
const SHADOW_STOP = 1560;
const ShadowArrives: React.FC = () => {
  const t = useT();
  const abs = S5.from + t;
  const sx = ip(t, [50, 180], [2050, SHADOW_STOP], Easing.out(Easing.quad));
  const cartX = sx - 160;
  const frozen = t >= 185 && t < 260;
  const bite = frozen ? 0.5 : Math.max(0, Math.sin(t * (t < 185 ? 0.2 : 0.08)));
  const hero = (
    <Hero
      t={t}
      abs={abs}
      x={880}
      y={CRATE_Y}
      pose="sit"
      facing={1}
      feet={sitFeet(880, 1, true)}
      brow={t < 185 ? 0.2 : t < 260 ? 0.95 : 0.6}
      mouth={t < 185 ? 0.1 : -0.3}
      hands={[[920, 760], lerpPt([925, 740], [905, 650], bite)]}
    />
  );
  return (
    <>
      <Frame
        t={t}
        abs={abs}
        stock={0.8}
        rot={1}
        mold={1}
        bulge={1}
        canWall={{ x: 1060 }}
        shadow={
          t >= 50 ? (
            <>
              <g transform={`translate(${2 * cartX} 0) scale(-1 1)`}>
                <Cart x={cartX} t={t < 180 ? t : 180} />
              </g>
              <Shadow t={t} x={sx} s={1.25} hands={[[cartX + 118, GROUND - 178], [cartX + 118, GROUND - 178]]} />
            </>
          ) : null
        }
      >
        <Crate x={880} t={t} />
        {hero}
      </Frame>
      <Sequence from={190} durationInFrames={140} layout="none">
        <SText text="Nobody's coming back." x={SHADOW_STOP} duration={140} />
      </Sequence>
    </>
  );
};

// ============ Scene 6: close-up of the can wall ============
const CanCloseUp: React.FC = () => {
  const t = useT();
  const abs = S6.from + t;
  const mark = ip(t, [90, 115, 125, 140], [0, 1, 1, 0], ease);
  const rest = ip(t, [150, 175], [0, 1], ease);
  const hand: Pt = rest > 0 ? lerpPt([1080, 740], [1390, 790], rest) : lerpPt([1080, 740], [1210, 640], mark);
  return (
    <>
      <PushIn k={2.2} ox={1270} oy={GROUND}>
        <Frame t={t} abs={abs} stock={0.75} rot={1} mold={1} bulge={1} canWall={{ x: 1060 }}>
          <Hero t={t} abs={abs} x={1000} facing={1} brow={0.4} mouth={-0.1} hands={[null, hand]} />
        </Frame>
      </PushIn>
      <Sequence from={20} durationInFrames={210} layout="none">
        <Narr text="Canned food can last for years." duration={210} />
      </Sequence>
    </>
  );
};

// ============ Scene 7: the long months (DAYS 90–250) ============
const MONTHS = ["dust", "flour", "talk", "cart", "leaves", "flour", "dust", "cart", "leaves", "talk", "snow", "talk", "snow", "cart", "snow", "talk"] as const;
const LongMonths: React.FC = () => {
  const t = useT();
  const abs = S7.from + t;
  const i = Math.min(15, Math.floor(t / 30));
  const lt = t - i * 30;
  const act = MONTHS[i];
  const s = 1.4 + i * 0.04;
  let hero: React.ReactNode;
  let extra: React.ReactNode = null;
  if (act === "cart") {
    const cx = lerp(500, 800, lt / 30);
    extra = <Cart x={cx} t={t * 0.3} />;
    hero = <Hero t={t} abs={abs} x={cx - 10} y={GROUND - 110} brow={0.7} mouth={-0.3} />;
  } else if (act === "flour") {
    hero = <Hero t={t} abs={abs} x={880} y={CRATE_Y} pose="sit" facing={1} feet={sitFeet(880, 1, true)} brow={0.3} mouth={0.2} hands={[null, [990 + Math.sin(t * 0.8) * 8, 760]]} />;
  } else if (act === "talk") {
    hero = <Hero t={t} abs={abs} x={880} y={CRATE_Y} pose="sit" facing={1} feet={sitFeet(880, 1, true)} brow={0.4} mouth={Math.sin(t * 0.9) * 0.5} hands={[null, [960, 700 + Math.sin(t * 0.3) * 30]]} />;
  } else {
    const x = lerp(700, 950, lt / 30);
    hero = <Hero t={t} abs={abs} x={x} facing={1} pose="walk" walkPhase={lt * 0.3} brow={0.7} mouth={-0.3} />;
  }
  return (
    <>
      <Frame
        t={t}
        abs={abs}
        stock={lerp(0.75, 0.35, i / 15)}
        rot={1}
        mold={1}
        bulge={1}
        dust={Math.min(1, i / 8)}
        canWall={{ x: 1060 }}
        shadow={<Shadow t={t} x={1560} s={s} rot={-6} />}
      >
        {act === "flour" || act === "talk" ? <Crate x={880} t={t} /> : null}
        {act === "flour" || act === "talk" ? <FlourFriend x={1000} t={t} /> : null}
        {extra}
        {hero}
      </Frame>
      <Sequence from={300} durationInFrames={170} layout="none">
        <SText text="This is all there is now." x={1500} duration={170} />
      </Sequence>
    </>
  );
};

// ============ Scene 8: running low (DAY 320) ============
const PaperTowels: React.FC<{ x: number; t: number }> = ({ x, t }) => (
  <g>
    <path d={`M ${x - 70} ${GROUND - 6} Q ${x - 80} ${GROUND - 120} ${x - 20} ${GROUND - 150} Q ${x + 60} ${GROUND - 140} ${x + 70} ${GROUND - 6} Z`} fill="#F7F3EA" stroke="#2A2A2A" strokeWidth={3} />
    {[0, 1, 2].map((k) => (
      <path key={k} d={`M ${x - 60 + k * 4} ${GROUND - 40 - k * 36} Q ${x} ${GROUND - 30 - k * 36 + Math.sin(t * 0.05) * 2} ${x + 60 - k * 4} ${GROUND - 40 - k * 36}`} stroke="#2A2A2A" strokeWidth={1.5} fill="none" opacity={0.5} />
    ))}
  </g>
);
const RunningLow: React.FC = () => {
  const t = useT();
  const abs = S8.from + t;
  const shakeCan = t >= 60 && t < 160;
  return (
    <>
      <Frame t={t} abs={abs} stock={0.15} rot={1} mold={1} bulge={1} dust={1} canWall={{ x: 1060, honey: false }} shadow={<Shadow t={t} x={1500} s={2.3} rot={-10} />}>
        <Hero
          t={t}
          abs={abs}
          x={900}
          y={floorY}
          pose="sit"
          facing={1}
          feet={sitFeet(900, 1, false)}
          brow={0.85}
          mouth={-0.4}
          headRot={shakeCan ? 12 : 0}
          hands={[null, shakeCan ? [960 + Math.sin(t * 1.6) * 8, 590] : [960, 760]]}
          squash={1 + Math.sin(t * 1.4) * 0.008}
        />
        <PaperTowels x={900} t={t} />
        {shakeCan ? <rect x={952 + Math.sin(t * 1.6) * 8} y={560} width={26} height={36} rx={4} fill="#F3EEE3" stroke="#2A2A2A" strokeWidth={2} /> : null}
      </Frame>
      <Sequence from={170} durationInFrames={170} layout="none">
        <SText text="Count them. That's how long you've got." x={1400} duration={170} />
      </Sequence>
    </>
  );
};

// ============ Scene 9: the low point (DAY 340) ============
const LowPoint: React.FC = () => {
  const t = useT();
  const abs = S9.from + t;
  return (
    <PushIn k={ip(t, [0, 240], [1, 1.06])} ox={1150} oy={700}>
      <Frame t={t} abs={abs} stock={0.1} rot={1} mold={1} bulge={1} dust={1} shadow={<Shadow t={t} x={1520} s={2.5} rot={-12} />}>
        <FlourFriend x={1290} t={t} tipped={1} />
        {[0, 1, 2].map((k) => (
          <rect key={k} x={1020 + k * 34} y={GROUND - 40} width={30} height={40} rx={4} fill="#F3EEE3" stroke="#2A2A2A" strokeWidth={2} />
        ))}
        <Hero t={t} abs={abs} x={1160} y={floorY} pose="sit" facing={-1} feet={sitFeet(1160, -1, false)} brow={1} mouth={-0.6} headRot={14} />
      </Frame>
    </PushIn>
  );
};

// ============ Scene 10: something sprouts (DAY 341) ============
const GRABS = Array.from({ length: 8 }, (_, k) => 205 + k * 11);
const Sprouts: React.FC = () => {
  const t = useT();
  const abs = S10.from + t;
  const sprout = ip(t, [20, 90], [0, 1]);
  const run1 = ip(t, [150, 200], [0, 1], ease);
  const run2 = ip(t, [320, 360], [0, 1], ease);
  const grabbed = GRABS.filter((g) => t >= g).length;
  const reach = Math.max(0, ...GRABS.map((g) => ip(t, [g - 6, g, g + 4], [0, 1, 0])));
  const soilBags = ip(t, [290, 315], [4, 1]);
  const planting = t >= 360;
  const pour = ip(t, [372, 382, 405, 412], [0, 1, 1, 0]);
  const s = Math.max(1.6, 2.5 - grabbed * 0.11);
  let hero: React.ReactNode;
  if (t < 150) {
    const brow = t < 95 ? 1 : t < 125 ? ip(t, [95, 120], [1, 0.1]) : ip(t, [125, 145], [0.1, -0.7]);
    hero = <Hero t={t} abs={abs} x={1160} y={floorY} pose="sit" facing={-1} feet={sitFeet(1160, -1, false)} brow={brow} mouth={t < 125 ? -0.5 : 0.2} headRot={t > 60 ? -4 : 14} />;
  } else if (t < 320) {
    const x = lerp(1160, 1640, run1);
    hero = (
      <Hero
        t={t}
        abs={abs}
        x={x}
        facing={1}
        pose={run1 > 0 && run1 < 1 ? "run" : "idle"}
        brow={-0.7}
        mouth={0.3}
        hands={reach > 0 ? [null, lerpPt([x + 40, 760], [1730 + (grabbed % 4) * 40, 470 + Math.floor(grabbed / 4) * 70], reach)] : t >= 290 ? [[x + 70, 780], [x + 90, 760]] : undefined}
      />
    );
  } else {
    const x = lerp(1640, 1250, run2);
    hero = (
      <Hero
        t={t}
        abs={abs}
        x={x}
        facing={-1}
        pose={run2 > 0 && run2 < 1 ? "run" : "idle"}
        brow={-0.6}
        mouth={0.5}
        squash={planting ? 0.86 : 1}
        hands={planting ? [[x - 60, GROUND - 30], lerpPt([x - 50, 720], [x - 90, 640], pour)] : undefined}
      />
    );
  }
  return (
    <>
      <Frame
        t={t}
        abs={abs}
        stock={0.1}
        rot={1}
        mold={1}
        bulge={1}
        dust={1}
        seedsLeft={12 - grabbed}
        soilBags={soilBags}
        garden={ip(t, [365, 415], [0, 0.06])}
        shadow={<Shadow t={t} x={ip(t, [150, 300], [400, 290])} s={s} rot={ip(t, [150, 300], [-6, 0])} />}
        front={
          <>
            {/* the sprouting potato in the produce bin, caught in a sunbeam */}
            <g transform={`translate(${STORE.potato[0]} ${STORE.potato[1]})`}>
              <ellipse cx={0} cy={0} rx={24} ry={16} fill="#ECE5D6" stroke="#2A2A2A" strokeWidth={2.5} />
              {[-10, 4, 14].map((sx, k) => (
                <path key={k} d={`M ${sx} -12 q ${4 - k * 3} ${-20 * sprout} ${8 - k * 6} ${-36 * sprout}`} stroke="#2A2A2A" strokeWidth={3} fill="none" />
              ))}
            </g>
            <Glow id="potato-glow" cx={STORE.potato[0]} cy={STORE.potato[1]} r={140} color="#F2C14E" intensity={sprout * (t < 150 ? 0.8 : 0.3)} />
            {pour > 0 ? (
              <g>
                <path d="M 1160 640 q -10 60 -30 150" stroke="#F3EEE3" strokeWidth={4} strokeDasharray="10 10" fill="none" opacity={pour} />
              </g>
            ) : null}
          </>
        }
      >
        {t >= 330 ? <Cart x={1450} t={0} soil={ip(t, [330, 350], [0, 1])} /> : null}
        {hero}
      </Frame>
      {GRABS.map((g, k) => (
        <Sequence key={g} from={g} durationInFrames={14} layout="none">
          <RepCounter text={`SEEDS x${k + 1}`} x={1480} y={300} />
        </Sequence>
      ))}
      <Sequence from={160} durationInFrames={140} layout="none">
        <Narr text="Then he found the garden aisle." duration={140} />
      </Sequence>
    </>
  );
};

// ============ Scene 11: GROW (DAY 341 → 1,000) ============
const GrowScene: React.FC = () => {
  const t = useT();
  const abs = S11.from + t;
  const g = ip(t, [0, 380], [0.06, 1], Easing.inOut(Easing.sin));
  const spots = [900, 1180, 1330, 1000];
  const spot = Math.min(3, Math.floor(t / 100));
  const shutter = ip(t, [420, 470], [1, 0], ease);
  const leave = ip(t, [488, 535], [0, 1], Easing.in(Easing.quad));
  let hero: React.ReactNode;
  if (t < 410) {
    const x = spots[spot];
    const pick = Math.max(0, Math.sin((t % 100) * 0.12));
    hero = (
      <Hero
        t={t}
        abs={abs}
        x={x}
        facing={spot % 2 ? -1 : 1}
        brow={ip(t, [0, 300], [0.3, -0.3])}
        mouth={ip(t, [0, 300], [0.3, 1])}
        hands={[null, lerpPt([x + (spot % 2 ? -50 : 50), 720], [x + (spot % 2 ? -70 : 70), 520], pick)]}
      />
    );
  } else {
    const x = lerp(1150, 150, leave);
    const facing: 1 | -1 = t >= 470 && t < 488 ? 1 : -1;
    hero = (
      <Hero
        t={t}
        abs={abs}
        x={x}
        facing={facing}
        pose={leave > 0 && leave < 1 ? "walk" : "idle"}
        walkPhase={leave * Math.PI * 8}
        brow={facing === 1 ? 0.2 : -0.3}
        mouth={0.9}
        headRot={facing === 1 ? -6 : 0}
      />
    );
  }
  const basketHand: Pt | null = t >= 300 ? (t < 410 ? null : [lerp(1150, 150, leave) + (t >= 470 && t < 488 ? 40 : -60), 700]) : null;
  return (
    <>
      <Frame
        t={t}
        abs={abs}
        shutter={shutter}
        stock={0.1}
        rot={1}
        mold={1}
        bulge={1}
        dust={ip(t, [0, 300], [1, 0.3])}
        seedsLeft={4}
        soilBags={1}
        garden={g}
        doorLight={ip(t, [430, 480], [0, 1])}
        shadow={t < 300 ? <Shadow t={t} x={1340} s={ip(t, [0, 260], [1.6, 0.4])} sit opacity={ip(t, [180, 290], [1, 0])} /> : null}
        front={basketHand ? <Basket p={basketHand} /> : null}
      >
        <Cart x={1450} t={0} soil={1} sprouts={Math.min(1, g * 2)} />
        {hero}
      </Frame>
    </>
  );
};

// ---------------- counters ----------------
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  const day = dayAt(f);
  const cans = cansAt(f);
  let canPop = -1000;
  for (const e of CANS) if (e.pop && f >= e.at) canPop = e.at;
  const kc = spring({ frame: f - canPop, fps, config: { damping: 8, stiffness: 220 } });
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
  };
  return (
    <>
      <div style={{ ...base, top: BAR + 20, fontSize: 50 }}>DAY {fmt(day)}</div>
      {cans >= 0 ? <div style={{ ...base, top: BAR + 80, fontSize: 38, scale: `${1.4 - 0.4 * kc}` }}>CANS LEFT x{fmt(cans)}</div> : null}
    </>
  );
};

// ---------------- sound ----------------
const WORD = "GROW";
const droneVolume = (abs: number) =>
  interpolate(abs, [0, S3.from, S5.from, S7.from, S8.from, S9.from, S9.from + 200, S10.from + 150, S10.from + 300], [0, 0.05, 0.18, 0.28, 0.4, 0.52, 0.55, 0.2, 0], clamp);

const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const a = (from: number, name: string, volume = 1, label?: string, dur?: number) => (
    <Audio key={`${name}-${from}-${label ?? ""}`} name={label ?? name} from={from} src={sfx(name)} volume={volume} durationInFrames={dur} />
  );
  const range = (from: number, to: number, step: number) => Array.from({ length: Math.max(0, Math.ceil((to - from) / step)) }, (_, i) => from + i * step);
  const montageFx = BAD.flatMap((act, i) => {
    const f = S4.from + i * 30;
    if (act === "flies") return [a(f, "flies", 0.35, "Fruit flies", 30)];
    if (act === "stack") return [a(f + 8, "click", 0.4, "Can"), a(f + 20, "click", 0.4, "Can")];
    if (act === "nose") return [a(f + 2, "whoosh", 0.2, "Sniff")];
    if (act === "honey") return [a(f + 4, "chime", 0.25, "Honey!", 40)];
    return [];
  });
  return (
    <>
      {range(0, S10.from + 300, 300).map((s) => (
        <Audio key={`drone-${s}`} name="Drone" from={s} src={sfx("drone")} durationInFrames={360} volume={(f) => droneVolume(s + f)} />
      ))}
      {[S10.from + 160, S10.from + 340, S11.from + 100, S11.from + 280, S11.from + 440, TITLE.from + 120].map((s) => (
        <Audio key={`warm-${s}`} name="Warm hope" from={s} src={sfx("warm")} durationInFrames={240} volume={s >= TITLE.from ? 0.25 : 0.3} />
      ))}
      {CANS.filter((e) => e.pop).map((e) => a(e.at, "pop", 0.5, "Cans pop"))}
      {range(0, S3.from + 40, 150).map((s) => (
        <Audio key={`hum-${s}`} name="Store hum" from={s} src={sfx("hum")} durationInFrames={180} volume={0.12} />
      ))}

      {/* Scene 1 */}
      {range(S1.from + 10, S1.from + 230, 40).map((f) => a(f, "rip", 0.15, "Crinkle"))}
      {a(S1.from + 80, "ding", 0.6, "Store closing chime")}
      {a(S1.from + 100, "powerdown", 0.2, "Lights dim", 40)}
      {a(S1.from + 172, "shutter", 0.7, "Shutter")}
      {a(S1.from + 246, "whoosh", 0.3, "Looks up")}

      {/* Scene 2 */}
      {a(S2.from, "cart", 0.6, "Cart ride", 60)}
      {a(S2.from + 60, "cart", 0.6, "Cart ride", 60)}
      {range(S2.from + 124, S2.from + 200, 25).map((f) => a(f, "click", 0.3, "Spoon"))}
      {range(S2.from + 200, S2.from + 255, 9).map((f) => a(f, "pop", 0.35, "Box"))}
      {range(S2.from + 264, S2.from + 296, 10).map((f) => a(f, "step", 0.5, "Walk"))}
      {a(S2.from + 300, "pop", 0.6, "Apron on")}
      {a(S2.from + 314, "squeak", 0.5, "Writes tag")}

      {/* Scene 3 */}
      {a(S3.from + 40, "powerdown", 0.7, "Power out")}
      {a(S3.from + 42, "flicker", 0.5, "Lights flicker")}
      {[180, 240].map((f) => a(S3.from + f, "drip", 0.5, "Drip"))}

      {/* Scene 4 */}
      {range(S4.from + 30, S4.from + 420, 30).map((f) => a(f, "tick", 0.4, "Montage cut"))}
      {montageFx}

      {/* Scene 5 */}
      {range(S5.from + 50, S5.from + 180, 16).map((f) => a(f, "squeak", 0.35, "Cart squeak"))}
      {a(S5.from + 48, "whoosh", 0.6, "Shadow whoosh")}
      {range(S5.from + 10, S5.from + 180, 30).map((f) => a(f, "click", 0.2, "Spoon"))}

      {/* Scene 6 */}
      {a(S6.from - 4, "whoosh", 0.35, "Cut to cans")}
      {a(S6.from + 112, "squeak", 0.6, "Cross off")}

      {/* Scene 7 */}
      {range(S7.from + 30, S7.from + 480, 30).map((f) => a(f, "tick", 0.35, "Montage cut"))}
      {MONTHS.map((act, i) => (act === "cart" ? a(S7.from + i * 30, "cart", 0.3, "Slow cart", 30) : null))}

      {/* Scene 8 */}
      {range(S8.from + 60, S8.from + 160, 12).map((f) => a(f, "click", 0.3, "Shake can"))}

      {/* Scene 10 */}
      {a(S10.from + 90, "chime", 0.3, "Notices sprout", 60)}
      {range(S10.from + 152, S10.from + 200, 8).map((f) => a(f, "step", 0.5, "Run"))}
      {GRABS.map((g) => a(S10.from + g, "pop", 0.5, "Seed packet"))}
      {[292, 302, 312].map((f) => a(S10.from + f, "rip", 0.6, "Rip soil bag"))}
      {range(S10.from + 322, S10.from + 360, 8).map((f) => a(f, "step", 0.5, "Run back"))}
      {a(S10.from + 374, "pour", 0.6, "Water")}

      {/* Scene 11 */}
      {range(S11.from + 50, S11.from + 400, 100).map((f) => a(f, "pop", 0.3, "Harvest"))}
      {a(S11.from + 418, "shutter", 0.55, "Shutter opens", 60)}
      {[478, 500].map((f) => a(S11.from + f, "chirp", 0.45, "Birds outside"))}
      {range(S11.from + 490, S11.from + 535, 11).map((f) => a(f, "step", 0.5, "Walk out"))}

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
    ["1 Closing time", S1, ClosingTime],
    ["2 All you can eat", S2, AllYouCanEat],
    ["3 Lights out", S3, LightsOut],
    ["4 Things go bad", S4, GoBad],
    ["5 The Shadow arrives", S5, ShadowArrives],
    ["6 The can wall", S6, CanCloseUp],
    ["7 The long months", S7, LongMonths],
    ["8 Running low", S8, RunningLow],
    ["9 Low point", S9, LowPoint],
    ["10 Something sprouts", S10, Sprouts],
    ["11 Grow", S11, GrowScene],
  ];
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      {scenes.map(([name, s, C]) => (
        <Sequence key={name} name={name} from={s.from} durationInFrames={s.dur}>
          <C />
        </Sequence>
      ))}
      <Sequence name="Title card" from={TITLE.from} durationInFrames={TITLE.dur}>
        <TitleCard word={WORD} line1="Even in a dead end, something can grow." line2="...cleanup on aisle five?" />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const Grocery: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
