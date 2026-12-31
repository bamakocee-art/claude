// "What If You Didn't Sleep for 11 Days?"  —  word: REST
// 4440 frames (2:28) at 30 fps.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Letterbox, RepCounter, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import {
  APT,
  AptBed,
  AptDark,
  AptRoom,
  AptWindow,
  Calendar,
  Chair,
  CoatRack,
  Defs,
  Desk,
  DeskLampLight,
  Glow,
  nightAt,
  Rug,
  ScreenGlow,
  ScreenMode,
  ThoughtBubble,
  WallClock,
  WarpDefs,
  Zzz,
} from "../../components/Scenery";
import { BAR, GROUND, H, W } from "../../components/theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const shake = (t: number, amt: number, seed = 0) => (Math.sin(t * 1.7 + seed) + Math.sin(t * 2.9 + seed * 2) * 0.5) * amt;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);

// ---------------- timeline ----------------
const S1 = { from: 0, dur: 360 }; // the dare
const S2 = { from: 360, dur: 360 }; // night one
const S3 = { from: 720, dur: 360 }; // day two: the fog
const S4 = { from: 1080, dur: 360 }; // days 3–4 montage
const S5 = { from: 1440, dur: 360 }; // the Shadow arrives
const S6 = { from: 1800, dur: 240 }; // close-up: the eyes
export const S7 = { from: 2040, dur: 480 }; // things get weird
const S8 = { from: 2520, dur: 360 }; // falling apart
export const S9 = { from: 2880, dur: 300 }; // the low point
const S10 = { from: 3180, dur: 360 }; // the choice
const S11 = { from: 3540, dur: 540 }; // REST
const TITLE = { from: 4080, dur: 360 };
export const NOSLEEP_FRAMES = TITLE.from + TITLE.dur;
const FACEPLANT = S10.from + 346;
// camera: the room is drawn wide and framed in tighter
const ZOOM = 1.22;
const CAM_X = 1130;
const CAM_Y = 560;
export const sx = (x: number) => 960 + (x - CAM_X) * ZOOM;
export const sy = (y: number) => 560 + (y - CAM_Y) * ZOOM;

// ---------------- hours awake / asleep ----------------
const HOUR_KEYS: [number, number][] = [
  [S2.from, 0],
  [S3.from, 24],
  [S4.from, 48],
  [S5.from, 96],
  [S6.from, 100],
  [S7.from, 110],
  [S8.from, 190],
  [S9.from, 256],
  [S10.from, 262],
  [S10.from + 250, 264],
];
const hoursAt = (f: number) => interpolate(f, HOUR_KEYS.map((k) => k[0]), HOUR_KEYS.map((k) => k[1]), clamp);
const sleepAt = (f: number) => ip(f, [S11.from, S11.from + 330], [0, 14]);
const clockAt = (f: number) => 23 + hoursAt(f) + sleepAt(f);
const tiredAt = (f: number) => (f < S11.from ? ip(hoursAt(f), [0, 24, 48, 96, 190, 256], [0, 0.15, 0.35, 0.55, 0.8, 0.95]) : ip(f, [S11.from, S11.from + 330], [0.95, 0]));
const warpAt = (f: number) => (f >= FACEPLANT ? 0 : ip(hoursAt(f), [60, 110, 150, 190, 256, 263], [0, 5, 18, 14, 26, 24]));

// ---------------- coffee ----------------
const REFILLS: [number, number][] = [
  [S1.from + 200, 1],
  [S2.from + 120, 2],
  [S2.from + 280, 3],
  [S3.from + 150, 6],
  [S3.from + 300, 8],
  [S4.from + 2 * 30 + 14, 12],
  [S4.from + 6 * 30 + 14, 17],
  [S4.from + 10 * 30 + 14, 21],
  [S5.from + 280, 25],
  [S7.from + 200, 31],
  [S7.from + 400, 36],
  [S8.from + 60, 42],
  [S8.from + 300, 47],
];
const cupsAt = (f: number) => {
  let c = 0;
  for (const [fr, n] of REFILLS) if (f >= fr) c = n;
  return c;
};
// sip motion around each refill in a scene (0..1)
const sipK = (scene: { from: number }, t: number) =>
  Math.max(0, ...REFILLS.map(([f]) => f - scene.from).map((l) => ip(t, [l - 22, l - 8, l + 6, l + 18], [0, 1, 1, 0], ease)));

// ---------------- the hero ----------------
export const S = 1.2;
export const SIT_X = APT.chair.x;
const SIT_HIP = APT.chair.seat - 4;
const SIT_Y = SIT_HIP + 78 * S;
const SIT_FEET: [Pt, Pt] = [
  [830, GROUND],
  [805, GROUND],
];
const MUG_REST: Pt = [800, 628];
export const MUG_SIP: Pt = [835, 600];
const standMouth = (x: number, facing: 1 | -1): Pt => [x + facing * 26, 650];

type HeroProps = {
  t: number;
  abs: number;
  x?: number;
  y?: number;
  sit?: boolean;
  facing?: 1 | -1;
  pose?: Pose;
  walkPhase?: number;
  brow: number;
  mouth: number;
  headRot?: number;
  hands?: [Pt | null, Pt | null];
  mug?: boolean;
  eyesClosed?: boolean;
  squash?: number;
  rot?: number;
  feet?: [Pt | null, Pt | null];
  twitch?: number;
  tired?: number;
};
export const Hero: React.FC<HeroProps> = (p) => {
  const tired = p.tired ?? tiredAt(p.abs);
  const sit = p.sit ?? false;
  return (
    <Character
      x={p.x ?? (sit ? SIT_X : 1000)}
      y={p.y ?? (sit ? SIT_Y : GROUND)}
      t={p.t}
      pose={p.pose ?? (sit ? "sit" : "idle")}
      walkPhase={p.walkPhase}
      scale={S}
      facing={p.facing ?? -1}
      brow={p.brow}
      mouth={p.mouth}
      headRot={p.headRot ?? 0}
      hands={p.hands}
      item={p.mug === false ? null : "mug"}
      eyesClosed={p.eyesClosed}
      squash={(p.squash ?? 1) * (1 - tired * 0.05)}
      rot={p.rot ?? 0}
      feet={p.feet ?? (sit ? SIT_FEET : undefined)}
      tired={tired}
      twitch={p.twitch ?? (tired > 0.7 ? (tired - 0.7) * 2 : 0)}
      muscle={0.95}
    />
  );
};

// ---------------- the room ----------------
type AptProps = {
  t: number;
  abs: number;
  lampOn?: number;
  screen?: ScreenMode;
  typed?: number;
  morph?: number;
  ripple?: number;
  spin?: number;
  drip?: number;
  wriggle?: number;
  mugOnDesk?: boolean;
  glass?: boolean;
  moonbeam?: number;
  tilt?: number;
  hourOverride?: number;
  children?: React.ReactNode;
  shadow?: React.ReactNode;
  front?: React.ReactNode;
};
export const Apartment: React.FC<AptProps> = ({
  t,
  abs,
  lampOn = 1,
  screen = "game",
  typed = 0,
  morph = 0,
  ripple = 0,
  spin = 0,
  drip = 0,
  wriggle = 0,
  mugOnDesk = false,
  glass = false,
  moonbeam = 0,
  tilt = 0,
  hourOverride,
  children,
  shadow,
  front,
}) => {
  const st = useArtStyle();
  const hour = hourOverride ?? clockAt(abs);
  const night = nightAt(hour);
  const warp = warpAt(abs);
  const screenOn = screen === "off" ? 0 : screen === "dim" ? 0.4 : 1;
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        <WarpDefs t={t} amount={warp} />
        <g transform={`translate(960 560) scale(${ZOOM}) translate(${-CAM_X} ${-CAM_Y})`}>
        <g filter={warp > 0.5 ? "url(#warp)" : undefined} transform={`rotate(${tilt} 1130 600)`}>
          <AptRoom t={t} ripple={ripple} />
          <AptWindow t={t} hour={hour} />
          <WallClock t={t} hour={hour} spin={spin} drip={drip} />
          <Calendar t={t} daysDone={Math.min(11, Math.floor(hoursAt(abs) / 24))} wriggle={wriggle} />
          <CoatRack t={t} morph={morph} />
          <AptBed t={t} />
          <Rug t={t} />
          <Chair t={t} />
          <Desk t={t} rings={Math.floor(cupsAt(abs) / 3)} screen={screen} typed={typed} lampOn={lampOn} mugOnDesk={mugOnDesk} glass={glass} />
          {children}
          <AptDark amount={night * 0.72} lamp={lampOn} screen={screenOn} moonbeam={moonbeam} />
          {moonbeam > 0 ? <Glow id="moonbeam" cx={1690} cy={APT.bed.top} r={300} color={st.moonLight} intensity={moonbeam * 0.6} /> : null}
          {shadow}
          <DeskLampLight on={lampOn} />
          <ScreenGlow on={screenOn * (0.4 + night * 0.6)} />
          {night < 0.5 ? (
            <polygon
              points={`${APT.win.x},${APT.win.y + APT.win.h} ${APT.win.x + APT.win.w},${APT.win.y + APT.win.h} ${APT.win.x + APT.win.w - 120},${GROUND + 120} ${APT.win.x - 260},${GROUND + 120}`}
              fill={st.windowColor}
              opacity={0.12 * (1 - night * 2)}
            />
          ) : null}
          {front}
        </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Shadow: React.FC<{ t: number; x: number; s: number; rot?: number; opacity?: number; sitOnBed?: boolean; sitOnFloor?: boolean; arms?: boolean; eyesClosed?: boolean; jitter?: number }> = ({
  t,
  x,
  s,
  rot = 0,
  opacity = 1,
  sitOnBed,
  sitOnFloor,
  arms,
  eyesClosed,
  jitter = 0,
}) => {
  const sy = s * 1.2;
  if (sitOnBed || sitOnFloor) {
    const hipY = sitOnBed ? APT.bed.top - 4 : GROUND - 16 * sy;
    return (
      <Character
        shadow
        x={x + jitter}
        y={hipY + 78 * sy}
        t={t}
        pose="sit"
        scale={s}
        facing={-1}
        opacity={opacity}
        eyesClosed={eyesClosed}
        feet={sitOnBed ? [[x - 60 * s, GROUND], [x - 85 * s, GROUND]] : [[x - 100 * s, GROUND], [x - 125 * s, GROUND]]}
        hands={arms ? [[x - 30 * s, hipY - 90 * sy], [x - 10 * s, hipY - 100 * sy]] : undefined}
      />
    );
  }
  return <Character shadow x={x + jitter} y={GROUND} t={t} scale={s} facing={-1} rot={rot} opacity={opacity} eyesClosed={eyesClosed} />;
};

// ---------------- text ----------------
const Narr: React.FC<{ text: string; duration: number; bottom?: boolean; size?: number }> = ({ text, duration, bottom, size = 58 }) => {
  const st = useArtStyle();
  const f = useT();
  return (
    <div
      style={{
        position: "absolute",
        top: bottom ? H - BAR - 90 : BAR + 26,
        width: W,
        textAlign: "center",
        fontFamily: st.font,
        fontWeight: 600,
        fontSize: size,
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
const SText: React.FC<{ text: string; duration: number; x: number; y?: number }> = ({ text, duration, x, y = 150 }) => {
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
const CupPops: React.FC<{ scene: { from: number; dur: number }; x?: number; y?: number }> = ({ scene, x = 960, y = 300 }) => (
  <>
    {REFILLS.filter(([f]) => f >= scene.from && f < scene.from + scene.dur).map(([f, n]) => (
      <Sequence key={f} from={f - scene.from} durationInFrames={18} layout="none">
        <RepCounter text={`x${n}`} x={x} y={y} />
      </Sequence>
    ))}
  </>
);

// sitting at the desk, sipping on the refill frames
const sitHands = (scene: { from: number }, t: number, back: Pt | null = null): [Pt | null, Pt | null] => [back, lerpPt(MUG_REST, MUG_SIP, sipK(scene, t))];

// ============ Scene 1: the dare (HOUR 0) ============
const DareScene: React.FC = () => {
  const t = useT();
  const abs = S1.from + t;
  const lookBed = t >= 60 && t < 115;
  const wiggle = t >= 72 && t < 100 ? Math.sin(t * 1.4) : 0;
  return (
    <>
      <Apartment t={t} abs={abs} screen="game">
        <Hero
          t={t}
          abs={abs}
          sit
          facing={lookBed ? 1 : -1}
          feet={lookBed ? [[970, GROUND], [995, GROUND]] : undefined}
          brow={lookBed ? -0.5 : -0.2}
          mouth={lookBed ? 0.2 + wiggle * 0.8 : 0.6}
          hands={lookBed ? [null, [SIT_X + 60, 650]] : sitHands(S1, t)}
          squash={t >= 60 && t < 66 ? 0.94 : 1}
        />
      </Apartment>
      <Sequence from={20} durationInFrames={170} layout="none">
        <Narr text="What if you didn't sleep for 11 days?" duration={170} />
      </Sequence>
      <Sequence from={215} durationInFrames={140} layout="none">
        <Narr text="Don't try this. Seriously." duration={140} bottom size={44} />
      </Sequence>
      <CupPops scene={S1} x={700} y={380} />
    </>
  );
};

// ============ Scene 2: night one (HOURS 0–24) ============
const NightOne: React.FC = () => {
  const t = useT();
  const abs = S2.from + t;
  const spinning = t >= 190 && t < 220;
  const facing: 1 | -1 = spinning ? (Math.floor((t - 190) / 6) % 2 === 0 ? 1 : -1) : -1;
  return (
    <>
      <Apartment t={t} abs={abs} screen="game">
        <Hero
          t={t}
          abs={abs}
          sit
          facing={facing}
          feet={facing === 1 ? [[970, GROUND], [995, GROUND]] : undefined}
          brow={-0.3}
          mouth={0.9}
          headRot={Math.sin(t * 0.32) * 9}
          hands={spinning ? [[SIT_X + 70, 520], [SIT_X - 70, 520]] : sitHands(S2, t, [640, 632])}
          squash={1 + Math.abs(Math.sin(t * 0.32)) * 0.03}
        />
      </Apartment>
      <Sequence from={30} durationInFrames={160} layout="none">
        <Narr text="The first night feels like a party." duration={160} />
      </Sequence>
      <CupPops scene={S2} x={700} y={380} />
    </>
  );
};

// ============ Scene 3: day two, the fog (HOURS 24–48) ============
const FogScene: React.FC = () => {
  const t = useT();
  const abs = S3.from + t;
  const yawn = ip(t, [50, 70, 95, 112], [0, 1, 1, 0]);
  const rub = ip(t, [200, 212, 232, 244], [0, 1, 1, 0]);
  return (
    <>
      <Apartment t={t} abs={abs} screen={t < 170 ? "text" : "jumble"}>
        <Hero
          t={t}
          abs={abs}
          sit
          brow={t >= 170 ? 0.6 : 0.2}
          mouth={yawn > 0.5 ? -0.6 : -0.1}
          eyesClosed={yawn > 0.5 || rub > 0.5}
          headRot={-16 * yawn}
          squash={1 + 0.12 * yawn}
          hands={rub > 0 ? [lerpPt([SIT_X + 50, 760], [SIT_X - 20, 548 + Math.sin(t * 0.9) * 8], rub), lerpPt(MUG_REST, MUG_SIP, sipK(S3, t))] : sitHands(S3, t)}
        />
      </Apartment>
      <Sequence from={130} durationInFrames={210} layout="none">
        <Narr text="24 hours awake: reactions as slow as drunk." duration={210} />
      </Sequence>
      <CupPops scene={S3} x={700} y={380} />
    </>
  );
};

// ============ Scene 4: days 3–4 montage ============
const MONTAGE = ["jacks", "splash", "sip", "bonk", "nod", "clock", "sip", "pace", "jacks", "nod", "sip", "bonk"] as const;
const Stars: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g>
    {[0, 1, 2].map((k) => {
      const a = t * 0.2 + (k / 3) * Math.PI * 2;
      const sx = x + Math.cos(a) * 70;
      const sy = y + Math.sin(a) * 20;
      return <path key={k} d={`M ${sx} ${sy - 12} L ${sx + 4} ${sy - 3} L ${sx + 13} ${sy} L ${sx + 4} ${sy + 3} L ${sx} ${sy + 12} L ${sx - 4} ${sy + 3} L ${sx - 13} ${sy} L ${sx - 4} ${sy - 3} Z`} fill="#F2C14E" stroke="#2A2A2A" strokeWidth={2} />;
    })}
  </g>
);
const MontageScene: React.FC = () => {
  const t = useT();
  const abs = S4.from + t;
  const i = Math.min(11, Math.floor(t / 30));
  const lt = t - i * 30;
  const act = MONTAGE[i];
  let hero: React.ReactNode = null;
  let extra: React.ReactNode = null;
  if (act === "jacks") {
    const up = Math.floor(lt / 7) % 2 === 0;
    hero = <Hero t={t} abs={abs} x={1000} pose={up ? "jump" : "idle"} brow={-0.3} mouth={-0.2} squash={up ? 1.08 : 0.92} y={GROUND - (up ? 30 : 0)} />;
  } else if (act === "splash") {
    hero = <Hero t={t} abs={abs} x={1000} brow={0.8} mouth={-0.4} eyesClosed hands={[[1000, 420], null]} mug={false} />;
    extra = (
      <g>
        {Array.from({ length: 8 }, (_, k) => (
          <circle key={k} cx={940 + k * 16 + Math.sin(k) * 10} cy={430 + ((lt * 9 + k * 23) % 160)} r={6} fill="#F3EEE3" stroke="#2A2A2A" strokeWidth={2} />
        ))}
      </g>
    );
  } else if (act === "sip") {
    hero = <Hero t={t} abs={abs} sit brow={0.6} mouth={-0.2} hands={[null, lerpPt(MUG_REST, MUG_SIP, ip(lt, [0, 10, 22, 30], [0.3, 1, 1, 0.5]))]} />;
  } else if (act === "bonk") {
    const walk = ip(lt, [0, 14], [0, 1]);
    const bonked = lt >= 14;
    const x = bonked ? 1040 - (lt - 14) * 2 : lerp(940, 1046, walk);
    hero = <Hero t={t} abs={abs} x={x} facing={1} pose={bonked ? "idle" : "walk"} walkPhase={walk * Math.PI * 3} brow={bonked ? 1 : 0.4} mouth={bonked ? -0.6 : 0} squash={bonked ? ip(lt, [14, 17, 24], [0.8, 1.05, 1]) : 1} />;
    extra = bonked ? <Stars x={x + 10} y={540} t={t} /> : null;
  } else if (act === "nod") {
    const sink = ip(lt, [0, 21], [0, 1]);
    const snap = lt >= 22;
    hero = <Hero t={t} abs={abs} sit brow={snap ? 1 : 0.4} mouth={snap ? -0.4 : 0} eyesClosed={!snap && sink > 0.3} headRot={snap ? -6 : sink * 34} squash={snap && lt < 26 ? 1.08 : 1} hands={sitHands(S4, t)} />;
  } else if (act === "pace") {
    const x = 1000 + Math.sin((lt / 30) * Math.PI) * 180;
    hero = <Hero t={t} abs={abs} x={x} facing={lt < 15 ? 1 : -1} pose="walk" walkPhase={lt * 0.4} brow={0.5} mouth={-0.2} />;
  } else {
    hero = <Hero t={t} abs={abs} x={980} facing={1} brow={0.7} mouth={-0.3} headRot={-30} />;
  }
  const body = (
    <Apartment t={t} abs={abs} screen="dim">
      {hero}
      {extra}
    </Apartment>
  );
  return (
    <>
      {act === "clock" ? <AbsoluteFill style={{ scale: 2.6, transformOrigin: `${sx(APT.clock.x)}px ${sy(APT.clock.y + 30)}px` }}>{body}</AbsoluteFill> : body}
      <CupPops scene={S4} x={700} y={380} />
    </>
  );
};

// ============ Scene 5: the Shadow arrives (HOUR ~100) ============
const ShadowArrives: React.FC = () => {
  const t = useT();
  const abs = S5.from + t;
  const out = ip(t, [0, 70], [0, 1], ease);
  const back = ip(t, [295, 355], [0, 1], ease);
  const walking = (t > 0 && t < 70) || (t >= 295 && t < 355);
  const x = t < 295 ? lerp(SIT_X, 1440, out) : lerp(1440, 1060, back);
  const facing: 1 | -1 = t < 295 ? 1 : -1;
  const salute = ip(t, [258, 272, 288, 296], [0, 1, 1, 0]);
  const sIn = ip(t, [72, 84], [0, 1]);
  return (
    <>
      <Apartment
        t={t}
        abs={abs}
        screen="dim"
        shadow={t >= 72 ? <Shadow t={t} x={1700} s={1.25} sitOnBed arms opacity={sIn} /> : null}
      >
        <Hero
          t={t}
          abs={abs}
          x={x}
          facing={facing}
          pose={walking ? "walk" : "idle"}
          walkPhase={t * 0.35}
          brow={t < 75 ? 0.5 : t < 230 ? 0.75 : -0.3}
          mouth={t < 75 ? 0 : t < 230 ? -0.4 : 0.2}
          eyesClosed={t >= 232 && t < 250}
          hands={salute > 0 ? [null, lerpPt([x + 50, 760], [x + 40, 480], salute)] : undefined}
        />
      </Apartment>
      <Sequence from={95} durationInFrames={130} layout="none">
        <SText text="Don't you dare stop now." x={sx(1700)} duration={130} />
      </Sequence>
      <CupPops scene={S5} x={1300} y={330} />
    </>
  );
};

// ============ Scene 6: close-up of the eyes ============
const EyesScene: React.FC = () => {
  const t = useT();
  const abs = S6.from + t;
  const asleep = t >= 100 && t < 132;
  return (
    <>
      <AbsoluteFill style={{ scale: 3.1, transformOrigin: `${sx(872)}px ${sy(540)}px` }}>
        <Apartment t={t} abs={abs} screen="text">
          <Hero
            t={t}
            abs={abs}
            sit
            brow={asleep ? 0 : t >= 132 ? 1 : 0.5}
            mouth={-0.2}
            eyesClosed={asleep}
            headRot={asleep ? ip(t, [100, 130], [0, 12]) : 0}
            squash={ip(t, [132, 136, 146], [1, 1.06, 1])}
            twitch={0.7}
            hands={sitHands(S6, t)}
          />
        </Apartment>
      </AbsoluteFill>
      <Sequence from={20} durationInFrames={210} layout="none">
        <Narr text="Micro-sleeps: tiny naps you don't even notice." duration={210} />
      </Sequence>
    </>
  );
};

// ============ Scene 7: things get weird (HOURS 110–190) ============
const WeirdScene: React.FC = () => {
  const t = useT();
  const abs = S7.from + t;
  const morph = ip(t, [30, 90, 130, 170], [0, 1, 1, 0]);
  const wave = ip(t, [90, 100, 125, 135], [0, 1, 1, 0]);
  const ripple = ip(t, [150, 200, 280, 310], [0, 1, 1, 0.3]);
  const spin = ip(t, [300, 360], [0, -720], ease);
  const drip = ip(t, [360, 420], [0, 1]);
  const wriggle = ip(t, [360, 400], [0, 1]);
  const s = ip(t, [0, 480], [1.4, 1.7]);
  const sip = sipK(S7, t);
  const facing: 1 | -1 = t >= 290 && t < 440 ? -1 : 1;
  const hero = (
    <Hero
      t={t}
      abs={abs}
      x={960}
      facing={facing}
      pose={ripple > 0.5 ? "wobble" : "idle"}
      brow={morph > 0.5 ? 0.2 : ripple > 0.5 ? 0.9 : t > 300 ? 0.8 : 0.5}
      mouth={morph > 0.5 ? 0.4 : -0.3}
      headRot={ripple > 0.5 ? 22 : t > 300 && t < 440 ? -28 : 0}
      hands={wave > 0 ? [null, [1010 + Math.sin(t * 0.8) * 20, 520]] : sip > 0 ? [null, lerpPt([1020, 760], standMouth(960, facing), sip)] : undefined}
    />
  );
  return (
    <>
      <Apartment
        t={t}
        abs={abs}
        screen="dim"
        morph={morph}
        ripple={ripple}
        spin={spin}
        drip={drip}
        wriggle={wriggle}
        shadow={<Shadow t={t} x={1400 + Math.sin(t * 0.04) * 70} s={s} />}
      >
        {hero}
      </Apartment>
      <Sequence from={320} durationInFrames={150} layout="none">
        <SText text="Keep going. You're almost legendary." x={sx(1300)} duration={150} />
      </Sequence>
      <CupPops scene={S7} x={700} y={380} />
    </>
  );
};

// ============ Scene 8: falling apart (HOURS 190–256) ============
const FallingApart: React.FC = () => {
  const t = useT();
  const abs = S8.from + t;
  const typing = t >= 95 && t < 185;
  const fumble = t >= 190 && t < 262;
  let hands: [Pt | null, Pt | null] = sitHands(S8, t);
  if (t < 95) hands = [null, lerpPt(MUG_REST, [830, 612], ip(t, [0, 25], [0, 1]))];
  if (typing) hands = [[650 + Math.sin(t * 1.3) * 10, 630], [600 + Math.cos(t * 1.1) * 10, 630]];
  if (fumble) {
    const a = ip(t, [190, 214], [0, 1]);
    const drop = ip(t, [214, 228, 246, 262], [0, 1, 1, 0]);
    const toward: Pt = lerpPt([830, 612], [790, 630], a);
    hands = [null, [toward[0] + drop * 20, toward[1] + drop * 90 + shake(t, drop * 4)]];
  }
  const s = 2.0;
  return (
    <>
      <Apartment
        t={t}
        abs={abs}
        screen={typing || t >= 185 ? "type" : "dim"}
        typed={ip(t, [100, 180], [0, 1])}
        mugOnDesk={typing}
        shadow={<Shadow t={t} x={1280} s={s} rot={-16} />}
      >
        <Hero
          t={t}
          abs={abs}
          sit
          mug={!typing}
          brow={t < 95 ? 0 : fumble ? 1 : 0.6}
          mouth={t < 95 ? 0 : fumble ? -0.6 : -0.3}
          rot={fumble ? ip(t, [214, 228, 246, 262], [0, -10, -10, 0]) : 0}
          hands={hands}
        />
        {fumble
          ? Array.from({ length: 5 }, (_, k) => (
              <circle key={k} cx={800 + k * 12} cy={ip(t, [222, 250], [640, 760]) + k * 6} r={5} fill="#5A3E2B" opacity={ip(t, [222, 232, 255], [0, 1, 0])} />
            ))
          : null}
      </Apartment>
      <Sequence durationInFrames={95} layout="none">
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          <ThoughtBubble x={1010} y={330} t={t} text="?" k={ip(t, [25, 35, 85, 95], [0, 1, 1, 0])} />
        </svg>
      </Sequence>
      <Sequence from={262} durationInFrames={98} layout="none">
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          <ThoughtBubble x={1010} y={330} t={t} scribble k={ip(t, [262, 272, 350, 360], [0, 1, 1, 0])} />
        </svg>
      </Sequence>
      <Sequence from={225} durationInFrames={125} layout="none">
        <SText text="Sleep is for quitters." x={sx(1280)} y={120} duration={125} />
      </Sequence>
      <CupPops scene={S8} x={700} y={380} />
    </>
  );
};

// ============ Scene 9: the low point (HOURS 256–262) ============
export const FLOOR_X = 860;
export const FLOOR_Y = GROUND - 16 * S + 78 * S;
export const FLOOR_FEET: [Pt, Pt] = [
  [970, GROUND],
  [995, GROUND],
];
const LowPoint: React.FC = () => {
  const t = useT();
  const abs = S9.from + t;
  return (
    <Apartment
      t={t}
      abs={abs}
      screen="dim"
      hourOverride={ip(t, [0, 300], [22, 24])}
      tilt={Math.sin(t * 0.025) * 3}
      shadow={<Shadow t={t} x={1340} s={2.5} rot={-10} />}
      front={
        <g clipPath="url(#apt-win)" opacity={0.35}>
          <Character x={1310} y={600} t={t} scale={0.55} facing={-1} brow={1} mouth={-0.6} tired={1} item="mug" />
        </g>
      }
    >
      <Hero t={t} abs={abs} x={FLOOR_X} y={FLOOR_Y} pose="sit" facing={1} feet={FLOOR_FEET} brow={1} mouth={-0.6} headRot={-6} hands={[null, [930, 760]]} />
    </Apartment>
  );
};

// ============ Scene 10: the choice (HOURS 262–264) ============
const ChoiceScene: React.FC = () => {
  const t = useT();
  const abs = S10.from + t;
  const lampOn = t < 255 ? 1 : 0;
  const standUp = t >= 200;
  const putDown = ip(t, [228, 246], [0, 1], ease);
  const mugDown = t >= 248;
  const walk = ip(t, [270, 330], [0, 1], ease);
  const plant = ip(t, [330, 346], [0, 1], Easing.in(Easing.quad));
  const s = t < 255 ? 2.5 : ip(t, [255, 290], [2.5, 1.6], Easing.out(Easing.cubic));
  const flinch = t >= 255 && t < 270 ? shake(t, 8) : 0;
  const brow = t < 160 ? 0.9 : t < 190 ? ip(t, [160, 185], [0.9, 0.3]) : -0.7;
  let hero: React.ReactNode;
  if (!standUp) {
    const facing: 1 | -1 = t < 60 ? -1 : 1;
    hero = (
      <Hero
        t={t}
        abs={abs}
        x={FLOOR_X}
        y={FLOOR_Y}
        pose="sit"
        facing={facing}
        feet={facing === 1 ? FLOOR_FEET : [[750, GROUND], [725, GROUND]]}
        brow={brow}
        mouth={t < 190 ? -0.5 : -0.2}
        headRot={t < 60 ? -22 : t < 100 ? -26 : -8}
        hands={[null, [facing === 1 ? 930 : 790, 760]]}
      />
    );
  } else if (plant <= 0) {
    const x = walk > 0 ? lerp(900, 1560, walk) : 900;
    hero = (
      <Hero
        t={t}
        abs={abs}
        x={x}
        facing={walk > 0 ? 1 : -1}
        pose={walk > 0 && walk < 1 ? "walk" : "idle"}
        walkPhase={walk * Math.PI * 6}
        brow={-0.7}
        mouth={-0.1}
        mug={!mugDown}
        squash={ip(t, [200, 204, 214], [0.88, 1.05, 1])}
        hands={!mugDown && putDown > 0 ? [null, lerpPt([850, 760], [APT.mugSpot[0], APT.mugSpot[1] - 12], putDown)] : undefined}
      />
    );
  } else {
    hero = (
      <Hero
        t={t}
        abs={abs}
        x={lerp(1560, 1640, plant)}
        y={lerp(GROUND, APT.bed.top - 48 + 78 * S, plant)}
        facing={1}
        rot={88 * plant}
        brow={0}
        mouth={0}
        eyesClosed
        mug={false}
        squash={ip(t, [346, 350, 360], [0.85, 1.05, 1])}
      />
    );
  }
  return (
    <>
      <Apartment
        t={t}
        abs={abs}
        lampOn={lampOn}
        hourOverride={ip(t, [0, 360], [0, 1])}
        screen={t < 255 ? "dim" : "off"}
        mugOnDesk={mugDown}
        moonbeam={ip(t, [0, 60], [0.4, 1])}
        shadow={<Shadow t={t} x={1340} s={s} rot={t < 255 ? -10 : 0} jitter={flinch} />}
      >
        {hero}
      </Apartment>
      <Sequence from={120} durationInFrames={95} layout="none">
        <SText text="Why stop? Go for twelve." x={sx(1340)} duration={95} />
      </Sequence>
    </>
  );
};

// ============ Scene 11: REST ============
const RestScene: React.FC = () => {
  const t = useT();
  const abs = S11.from + t;
  const asleep = t < 330;
  const stretch = ip(t, [360, 378, 392, 404], [0, 1, 1, 0]);
  const walk = ip(t, [404, 446], [0, 1], ease);
  const reachMug = ip(t, [446, 456], [0, 1]);
  const toGlass = ip(t, [458, 470], [0, 1]);
  const sip = ip(t, [470, 482, 496, 506], [0, 1, 1, 0]);
  const holdingGlass = t >= 470;
  const wink = t >= 514 && t < 524;
  let hero: React.ReactNode;
  if (asleep) {
    hero = <Hero t={t} abs={abs} x={1640} y={APT.bed.top - 48 + 78 * S} facing={1} rot={88} brow={0} mouth={0.1} eyesClosed mug={false} squash={1 + Math.sin(t * 0.08) * 0.02} />;
  } else if (t < 404) {
    hero = (
      <Hero
        t={t}
        abs={abs}
        x={1560}
        y={APT.bed.top - 2 + 78 * S}
        pose="sit"
        facing={-1}
        feet={[[1495, GROUND], [1470, GROUND]]}
        brow={-0.2}
        mouth={0.6}
        eyesClosed={stretch > 0.3}
        mug={false}
        squash={ip(t, [330, 334, 344], [0.9, 1.04, 1]) * (1 + stretch * 0.12)}
        hands={stretch > 0 ? [[1620, lerp(700, 400, stretch)], [1500, lerp(700, 400, stretch)]] : undefined}
      />
    );
  } else {
    const x = lerp(1560, 840, walk);
    const glassHand: Pt = holdingGlass ? lerpPt([x - 40, 720], standMouth(x, -1), sip) : lerpPt(lerpPt([x - 40, 740], [APT.mugSpot[0] + 10, 610], reachMug), [APT.glassSpot[0] + 4, 612], toGlass);
    hero = (
      <Hero
        t={t}
        abs={abs}
        x={x}
        facing={t >= 508 ? 1 : -1}
        pose={walk > 0 && walk < 1 ? "walk" : "idle"}
        walkPhase={walk * Math.PI * 6}
        brow={wink ? -0.3 : reachMug > 0 && toGlass < 1 ? 0.4 : -0.1}
        mouth={0.85}
        eyesClosed={wink}
        mug={false}
        hands={walk >= 1 ? [null, glassHand] : undefined}
      />
    );
  }
  const glassHandPos = (() => {
    if (!holdingGlass || asleep || t < 404) return null;
    const x = lerp(1560, 840, walk);
    return lerpPt([x - 40, 720], standMouth(x, -1), sip);
  })();
  return (
    <>
      <Apartment
        t={t}
        abs={abs}
        lampOn={0}
        hourOverride={ip(t, [0, 330], [1, 15])}
        screen="off"
        mugOnDesk
        glass={!holdingGlass}
        shadow={t < 230 ? <Shadow t={t} x={1300} s={ip(t, [0, 220], [1.0, 0.5])} sitOnFloor eyesClosed opacity={ip(t, [60, 220], [1, 0])} /> : null}
        front={
          <>
            {asleep ? <Zzz x={1800} y={620} t={t} /> : null}
            {glassHandPos ? (
              <g transform={`translate(${glassHandPos[0] - 14} ${glassHandPos[1] + 26})`}>
                <path d="M -15 -48 L 15 -48 L 11 0 L -11 0 Z" fill="#F7F3EA" stroke="#2A2A2A" strokeWidth={2.5} />
                <path d="M -13.5 -30 L 13.5 -30 L 11 0 L -11 0 Z" fill="url(#hatchLight)" />
              </g>
            ) : null}
          </>
        }
      >
        {hero}
      </Apartment>
      <Sequence from={340} durationInFrames={180} layout="none">
        <Narr text="After 11 days awake, he slept 14 hours." duration={180} />
      </Sequence>
    </>
  );
};

// ---------------- counters ----------------
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  const sleeping = f >= S11.from;
  const hours = Math.floor(hoursAt(f));
  const day = Math.min(11, Math.floor(hoursAt(f) / 24) + 1);
  // pop on each new day (and each new hour of sleep)
  let popAt = -1000;
  if (!sleeping) {
    for (let g = 1; g <= f; g++) if (Math.floor(hoursAt(g) / 24) > Math.floor(hoursAt(g - 1) / 24)) popAt = g;
    if (f >= FACEPLANT - 96) popAt = Math.max(popAt, S10.from + 250);
  } else {
    for (let g = S11.from + 1; g <= f; g++) if (Math.floor(sleepAt(g)) > Math.floor(sleepAt(g - 1))) popAt = g;
  }
  const k = popAt < 0 ? 1 : spring({ frame: f - popAt, fps, config: { damping: 8, stiffness: 220 } });
  const sc = 1.4 - 0.4 * k;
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
  return sleeping ? (
    <div style={{ ...base, top: BAR + 20, fontSize: 50, scale: `${sc}` }}>SLEEP {Math.floor(sleepAt(f))}h</div>
  ) : (
    <>
      <div style={{ ...base, top: BAR + 20, fontSize: 50, scale: `${sc}` }}>HOURS AWAKE {hours}</div>
      <div style={{ ...base, top: BAR + 80, fontSize: 36 }}>DAY {day}</div>
    </>
  );
};

// ---------------- sound ----------------
const WORD = "REST";
const droneVolume = (abs: number) =>
  interpolate(abs, [0, S4.from, S5.from, S7.from, S9.from, S9.from + 200, S10.from + 250, S10.from + 330], [0, 0.06, 0.15, 0.3, 0.5, 0.55, 0.2, 0], clamp);

const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const a = (from: number, name: string, volume = 1, label?: string, dur?: number) => (
    <Audio key={`${name}-${from}-${label ?? ""}`} name={label ?? name} from={from} src={sfx(name)} volume={volume} durationInFrames={dur} />
  );
  const range = (from: number, to: number, step: number) => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step);
  const montageCuts = range(S4.from + 30, S4.from + 360, 30);
  const montageFx = MONTAGE.flatMap((act, i) => {
    const f = S4.from + i * 30;
    if (act === "jacks") return [0, 7, 14, 21].map((o) => a(f + o, "step", 0.4, "Jumping jack"));
    if (act === "splash") return [a(f + 2, "splash", 0.35, "Water splash")];
    if (act === "bonk") return [a(f + 14, "boing", 0.7, "Bonk"), a(f + 14, "step", 0.6, "Bonk thump")];
    if (act === "nod") return [a(f + 22, "gasp", 0.6, "Snap awake")];
    if (act === "pace") return [0, 8, 16, 24].map((o) => a(f + o, "step", 0.35, "Pace"));
    return [];
  });
  return (
    <>
      {range(0, S10.from + 330, 300).map((s) => (
        <Audio key={`drone-${s}`} name="Drone" from={s} src={sfx("drone")} durationInFrames={360} volume={(f) => droneVolume(s + f)} />
      ))}
      {[S10.from + 270, S11.from + 60, S11.from + 240, S11.from + 400, TITLE.from + 120].map((s) => (
        <Audio key={`warm-${s}`} name="Warm hope" from={s} src={sfx("warm")} durationInFrames={240} volume={s >= TITLE.from ? 0.25 : 0.3} />
      ))}
      {/* a quiet clock in the calm, lonely scenes */}
      {[...range(S1.from, S1.from + 360, 30), ...range(S6.from, S6.from + 240, 30), ...range(S9.from, S10.from + 340, 30)].map((f) => a(f, "clocktick", 0.35, "Clock"))}
      {REFILLS.map(([f]) => a(f - 10, "slurp", 0.5, "Slurp"))}
      {REFILLS.map(([f]) => a(f, "pop", 0.5, "Cup pop"))}

      {/* Scene 1 */}
      {a(S1.from + 60, "whoosh", 0.2, "Look at bed")}
      {range(S1.from + 10, S1.from + 360, 26).map((f) => a(f, "bleep", 0.18, "Game"))}

      {/* Scene 2 */}
      {range(S2.from, S2.from + 360, 22).map((f) => a(f, "bleep", 0.22, "Game"))}
      {a(S2.from + 190, "whoosh", 0.4, "Chair spin")}
      {a(S2.from + 205, "whoosh", 0.3, "Chair spin")}

      {/* Scene 3 */}
      {a(S3.from + 50, "yawn", 0.7, "Yawn")}
      {a(S3.from + 200, "creak", 0.25, "Rub eyes")}

      {/* Scene 4 */}
      {montageCuts.map((f) => a(f, "tick", 0.4, "Montage cut"))}
      {montageFx}

      {/* Scene 5 */}
      {range(S5.from + 4, S5.from + 70, 12).map((f) => a(f, "step", 0.5, "Shuffle"))}
      {a(S5.from + 70, "whoosh", 0.7, "Shadow whoosh")}
      {a(S5.from + 76, "creak", 0.5, "Bed creak")}
      {range(S5.from + 298, S5.from + 355, 12).map((f) => a(f, "step", 0.5, "Shuffle back"))}

      {/* Scene 6 */}
      {a(S6.from - 4, "whoosh", 0.35, "Cut to eyes")}
      {a(S6.from + 132, "gasp", 0.8, "Snap awake")}

      {/* Scene 7 */}
      {a(S7.from + 30, "whoosh", 0.4, "Coat comes alive")}
      {a(S7.from + 150, "bubbles", 0.4, "Floor ripples", 150)}
      {a(S7.from + 300, "whoosh", 0.5, "Clock spins")}
      {a(S7.from + 360, "drip", 0.6, "Clock drips")}

      {/* Scene 8 */}
      {range(S8.from + 100, S8.from + 180, 5).map((f) => a(f, "tick", 0.35, "Typing"))}
      {a(S8.from + 216, "slosh", 0.7, "Fumble")}
      {a(S8.from + 228, "step", 0.4, "Catch")}

      {/* Scene 10 */}
      {a(S10.from + 202, "step", 0.5, "Stand up")}
      {a(S10.from + 246, "click", 0.4, "Mug down")}
      {a(S10.from + 255, "click", 0.9, "Lamp off")}
      {a(S10.from + 256, "whoosh", 0.5, "Shadow flinch")}
      {range(S10.from + 272, S10.from + 330, 12).map((f) => a(f, "step", 0.55, "Walk to bed"))}
      {a(S10.from + 330, "whoosh", 0.5, "Falls")}
      {a(S10.from + 345, "thud", 0.45, "Fwump")}
      {a(S10.from + 346, "creak", 0.5, "Bed")}

      {/* Scene 11 */}
      {[30, 110, 190, 270].map((f) => a(S11.from + f, "snore", 0.45, "Snore"))}
      {[300, 352, 420].map((f) => a(S11.from + f, "chirp", 0.45, "Birds"))}
      {a(S11.from + 330, "creak", 0.4, "Wakes")}
      {a(S11.from + 360, "yawn", 0.45, "Stretch")}
      {range(S11.from + 406, S11.from + 446, 12).map((f) => a(f, "step", 0.5, "Walk"))}
      {a(S11.from + 470, "click", 0.3, "Glass")}
      {a(S11.from + 482, "slurp", 0.35, "Sip water")}
      {a(S11.from + 514, "pop", 0.4, "Wink")}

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
    ["1 The dare", S1, DareScene],
    ["2 Night one", S2, NightOne],
    ["3 The fog", S3, FogScene],
    ["4 Days 3-4", S4, MontageScene],
    ["5 The Shadow arrives", S5, ShadowArrives],
    ["6 The eyes", S6, EyesScene],
    ["7 Things get weird", S7, WeirdScene],
    ["8 Falling apart", S8, FallingApart],
    ["9 Low point", S9, LowPoint],
    ["10 The choice", S10, ChoiceScene],
    ["11 Rest", S11, RestScene],
  ];
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      {scenes.map(([name, s, C]) => (
        <Sequence key={name} name={name} from={s.from} durationInFrames={s.dur}>
          <C />
        </Sequence>
      ))}
      <Sequence name="Title card" from={TITLE.from} durationInFrames={TITLE.dur}>
        <TitleCard word={WORD} line1="Your brain does its best work asleep." line2="...one more episode?" />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const NoSleep: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
