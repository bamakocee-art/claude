// "What If You Were Trapped in an Elevator for 30 Days?"  —  word: PRESS
// 4440 frames (2:28) at 30 fps.
import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pt } from "../../components/Character";
import {
  Flash,
  Letterbox,
  NarratorText,
  RepCounter,
  SpeedLines,
  TitleCard,
  titleCardLetterFrames,
  titleCardUnderlineFrame,
} from "../../components/Overlays";
import {
  Basket,
  BUTTONS,
  BulbLight,
  CAR,
  Defs,
  ElevatorCar,
  ElevatorDark,
  ElevatorShaft,
  Glow,
  Zzz,
} from "../../components/Scenery";
import { BAR, GROUND, H, W } from "../../components/theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) =>
  interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const shake = (t: number, amt: number, seed = 0) =>
  (Math.sin(t * 1.7 + seed) + Math.sin(t * 2.9 + seed * 2) * 0.5) * amt;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
// bulb flicker: 1 = on, dips toward 0 more often as `rate` (0..1) grows
const flick = (t: number, rate: number) =>
  Math.sin(t * 0.9) + Math.sin(t * 2.3 + 1) + Math.sin(t * 5.1 + 2) > 3 - rate * 1.6 ? 0.15 : 1;

// ---------------- timeline ----------------
const S1 = { from: 0, dur: 300 }; // ding
const S2 = { from: 300, dur: 360 }; // no big deal
const S3 = { from: 660, dur: 300 }; // the hatch
const S4 = { from: 960, dur: 360 }; // montage
const S5 = { from: 1320, dur: 420 }; // the Shadow arrives
const S6 = { from: 1740, dur: 240 }; // close-up: the button
const S7 = { from: 1980, dur: 480 }; // closing in
const S8 = { from: 2460, dur: 360 }; // silence
export const S9 = { from: 2820, dur: 300 }; // low point
const S10 = { from: 3120, dur: 420 }; // one more
export const S11 = { from: 3540, dur: 540 }; // PRESS
const TITLE = { from: 4080, dur: 360 };
export const ELEVATOR_FRAMES = TITLE.from + TITLE.dur;

// ---------------- the press log ----------------
// Every press: scene, local frame, new total, button, and whether the count pops on screen.
type Press = { at: number; count: number; btn: string; pop: boolean };
const presses: Press[] = [];
const add = (scene: { from: number }, f: number, count: number, btn = "7", pop = true) =>
  presses.push({ at: scene.from + f, count, btn, pop });

add(S1, 55, 1);
[30, 52, 74].forEach((f, i) => add(S2, f, 2 + i));
add(S2, 100, 5, "bell");
["1", "2", "3", "4", "5", "6", "8"].forEach((b, i) => add(S2, 140 + i * 8, 6 + i, b));
// montage: totals climb every shot; the hand presses in the "press" shots
const MONTAGE_COUNTS = [40, 70, 100, 140, 180, 220, 250, 300, 350, 400, 450, 500];
const MONTAGE_ACTS = ["press", "pushups", "press", "sleep", "eat", "tally", "press", "pushups", "sleep", "tally", "eat", "press"] as const;
MONTAGE_COUNTS.forEach((c, i) => add(S4, i * 30 + 10, c, "7", [2, 6, 11].includes(i)));
add(S5, 0, 999, "7", false);
add(S5, 330, 1000);
for (let k = 0; k < 16; k++) add(S6, 20 + k * 12, Math.round(1000 + (k + 1) * 62.5), "7", [3, 7, 15].includes(k));
add(S7, 60, 3000);
add(S7, 200, 4000);
add(S7, 300, 4812);
add(S10, 160, 4813);
for (let k = 0; k < 15; k++) add(S10, 200 + k * 14, 4813 + Math.round(((k + 1) * (9997 - 4813)) / 15));
add(S11, 30, 9998);
add(S11, 70, 9999);
add(S11, 120, 10000);

const countAt = (abs: number) => {
  let c = 0;
  for (const p of presses) if (abs >= p.at) c = p.count;
  return c;
};
const lastPressAt = (abs: number) => {
  let a = -1000;
  for (const p of presses) if (abs >= p.at) a = p.at;
  return a;
};
const fmt = (n: number) => n.toLocaleString("en-US");

// ---------------- days ----------------
const DAYS: [number, number][] = [
  [0, 1],
  [S3.from, 2],
  ...Array.from({ length: 5 }, (_, i) => [S4.from + (i + 1) * 60, 3 + i] as [number, number]),
  [S5.from, 8],
  ...Array.from({ length: 6 }, (_, i) => [S7.from + i * 80, 9 + i] as [number, number]),
  ...Array.from({ length: 7 }, (_, i) => [S8.from + i * 52, 15 + i] as [number, number]),
  [S9.from, 22],
  ...Array.from({ length: 7 }, (_, i) => [S10.from + (i === 0 ? 0 : 175 + i * 35), 23 + i] as [number, number]),
  [S11.from, 30],
];
const dayAt = (abs: number) => {
  let d = 1;
  for (const [f, v] of DAYS) if (abs >= f) d = v;
  return d;
};
// tally marks on the wall lag the day by one (he marks each finished day)
const talliesAt = (abs: number) => (abs < S3.from + 245 ? 0 : dayAt(abs) - 1);

// ---------------- the hero ----------------
export const HS = 1.35;
const ZOOM = 1.45; // camera: the car fills the frame
export const HOME = 700; // standing spot, near the panel
export const restFront = (x: number): Pt => [x - 51, 754];
export const btnPt = (b: string): Pt => [BUTTONS[b][0] + 8, BUTTONS[b][1] + 2];
// How far the hand is reaching for a press at local frame t (0..1), and which button.
const pressReach = (scene: { from: number }, t: number) => {
  let k = 0;
  let btn = "7";
  for (const p of presses) {
    const local = p.at - scene.from;
    const v = ip(t, [local - 7, local - 1, local + 3, local + 9], [0, 1, 1, 0]);
    if (v > k) {
      k = v;
      btn = p.btn;
    }
  }
  return { k, btn };
};
const litButton = (scene: { from: number }, t: number) => {
  for (const p of presses) {
    const local = p.at - scene.from;
    if (t >= local - 1 && t < local + 5) return p.btn;
  }
  return null;
};

const sitY = (sc = HS) => GROUND - 16 * sc + 78 * sc;
export const SitHero: React.FC<{ t: number; x: number; facing?: 1 | -1; brow: number; mouth: number; eyesClosed?: boolean; headRot?: number }> = ({
  t,
  x,
  facing = 1,
  brow,
  mouth,
  eyesClosed,
  headRot = 0,
}) => (
  <Character
    x={x}
    y={sitY()}
    t={t}
    pose="sit"
    scale={HS}
    facing={facing}
    brow={brow}
    mouth={mouth}
    eyesClosed={eyesClosed}
    headRot={headRot}
    item="marker"
    muscle={0.9}
    feet={[
      [x + facing * 110, GROUND],
      [x + facing * 135, GROUND],
    ]}
  />
);

// ---------------- the Shadow in the corner ----------------
export const ShadowCorner: React.FC<{ t: number; s: number; rot?: number; opacity?: number; jitter?: number }> = ({ t, s, rot = 0, opacity = 1, jitter = 0 }) => (
  <g clipPath="url(#car-inside)">
    <Character shadow x={1345 + jitter} y={GROUND} t={t} scale={s} facing={-1} rot={rot} opacity={opacity} />
  </g>
);

// Violet Shadow line above the car, with a paper outline so it reads over the dark shaft.
const SText: React.FC<{ text: string; duration: number; cx?: number; y?: number; small?: boolean }> = ({ text, duration, cx = 1350, y = 160, small }) => {
  const st = useArtStyle();
  const f = useT();
  const c = Math.min(Math.max(cx, 540), 1380);
  return (
    <div
      style={{
        position: "absolute",
        left: c - 500,
        width: 1000,
        top: y,
        textAlign: "center",
        fontFamily: st.font,
        fontWeight: 600,
        fontSize: (small ? 40 : 64) * 1.0,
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

// ---------------- the set ----------------
type SetProps = {
  t: number;
  abs: number;
  shakeY?: number;
  doorsOpen?: number;
  floorNum?: number;
  arrow?: boolean;
  hatchOpen?: number;
  bulb?: number; // 0..1
  dark?: number; // darkness when the bulb is fully off
  pressed?: string | null;
  worn?: number;
  panelGlow?: number;
  beyond?: React.ReactNode;
  shadow?: React.ReactNode;
  children?: React.ReactNode;
  front?: React.ReactNode;
  uid?: string; // unique id when two sets share one picture
};
export const ElevatorSet: React.FC<SetProps> = ({
  t,
  abs,
  shakeY = 0,
  doorsOpen = 0,
  floorNum = 3,
  arrow = false,
  hatchOpen = 0,
  bulb = 1,
  dark = 0.9,
  pressed = null,
  worn = 0,
  panelGlow = 1,
  beyond = null,
  shadow,
  children,
  front,
  uid = "a",
}) => {
  const st = useArtStyle();
  // dim even with the bulb on; very dark when it is off
  const darkness = lerp(dark, 0.3, bulb);
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        <defs>
          <clipPath id="car-inside">
            <rect x={CAR.x0} y={CAR.top} width={CAR.x1 - CAR.x0} height={CAR.floor - CAR.top} />
          </clipPath>
        </defs>
        <g transform={`translate(960 600) scale(${ZOOM}) translate(-960 -600)`}>
        <ElevatorShaft t={t} />
        <g transform={`translate(0 ${shakeY})`}>
          <ElevatorCar
            t={t}
            doorsOpen={doorsOpen}
            floorNum={floorNum}
            arrow={arrow}
            hatchOpen={hatchOpen}
            tallies={talliesAt(abs)}
            bulbOn={bulb}
            pressed={pressed}
            worn={worn}
            panelGlow={panelGlow}
            beyond={beyond}
          />
          {children}
          <ElevatorDark amount={darkness} bulb={bulb} panel={panelGlow * 0.6} doors={doorsOpen} uid={uid} />
          {shadow}
          <BulbLight on={bulb} uid={uid} />
          {doorsOpen > 0 ? <Glow id="door-glow" cx={1150} cy={650} r={520} color={st.windowColor} intensity={doorsOpen} /> : null}
          {front}
        </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const PushIn: React.FC<{ k: number; ox: number; oy: number; children: React.ReactNode }> = ({ k, ox, oy, children }) => (
  <AbsoluteFill style={{ scale: k, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);

// Pops for presses that happen inside a scene.
const PressPops: React.FC<{ scene: { from: number; dur: number }; x?: number; y?: number; big?: number }> = ({ scene, x = 330, y = 290, big }) => (
  <>
    {presses
      .filter((p) => p.pop && p.at >= scene.from && p.at < scene.from + scene.dur)
      .map((p) => (
        <Sequence key={p.at} from={p.at - scene.from} durationInFrames={16} layout="none">
          <div style={{ position: "absolute", left: 0, top: 0, scale: p.count === big ? 1.8 : 1, transformOrigin: `${x}px ${y}px` }}>
            <RepCounter text={`x${fmt(p.count)}`} x={x} y={y} />
          </div>
        </Sequence>
      ))}
  </>
);

// ============ Scene 1: ding (DAY 1) ============
const DingScene: React.FC = () => {
  const t = useT();
  const abs = S1.from + t;
  const walk = ip(t, [0, 50], [0, 1], ease);
  const x = lerp(1150, HOME, walk);
  const sc = lerp(1.1, HS, walk);
  const y = lerp(806, GROUND, walk);
  const doors = ip(t, [70, 100], [1, 0], ease);
  const rising = t >= 105 && t < 200;
  const floorNum = t < 130 ? 1 : t < 165 ? 2 : 3;
  const jolt = t >= 200 ? shake(t, 14 * Math.exp(-(t - 200) / 8)) : rising ? shake(t, 1.2) : 0;
  const bulb = t >= 200 && t < 235 ? flick(t * 3, 1) : 1;
  const { k } = pressReach(S1, t);
  const squash = ip(t, [200, 204, 214], [0.8, 1.06, 1]);
  const brow = t < 200 ? -0.1 : ip(t, [200, 215], [0.9, 0.5]);
  const mouth = t < 200 ? 0.8 : -0.1;
  return (
    <>
      <ElevatorSet t={t} abs={abs} shakeY={jolt} doorsOpen={doors} floorNum={floorNum} arrow={rising} bulb={bulb} pressed={litButton(S1, t)} shadow={null}>
        <Character
          x={x}
          y={y + (t >= 200 ? jolt * 0.5 : 0)}
          t={t}
          pose={walk < 1 ? "walk" : "idle"}
          walkPhase={walk * Math.PI * 4}
          scale={sc}
          facing={-1}
          brow={brow}
          mouth={mouth}
          squash={squash}
          muscle={0.9}
          hands={k > 0 ? [null, lerpPt(restFront(x), btnPt("7"), k)] : undefined}
        />
      </ElevatorSet>
      <Sequence from={200} durationInFrames={10} layout="none">
        <SpeedLines cx={960} cy={600} />
        <Flash />
      </Sequence>
      <Sequence from={110} durationInFrames={180} layout="none">
        <NarratorText text="What if the elevator just... stopped?" duration={180} />
      </Sequence>
      <PressPops scene={S1} />
    </>
  );
};

// ============ Scene 2: no big deal (DAY 1) ============
const NoBigDeal: React.FC = () => {
  const t = useT();
  const abs = S2.from + t;
  const { k, btn } = pressReach(S2, t);
  const wrist = ip(t, [240, 258, 300, 318], [0, 1, 1, 0], ease);
  const tap = t > 215 && t < 360 ? Math.max(0, Math.sin(t * 0.55)) * 14 : 0;
  const front: Pt = lerpPt(restFront(HOME), btnPt(btn), k);
  const back: Pt | null = wrist > 0 ? lerpPt([HOME + 51, 754], [HOME - 20, 600], wrist) : null;
  const brow = t < 200 ? -0.2 : t < 260 ? 0.1 : 0.35;
  const mouth = t < 200 ? 0.5 : 0;
  return (
    <>
      <ElevatorSet t={t} abs={abs} pressed={litButton(S2, t)}>
        <Character
          x={HOME}
          y={GROUND}
          t={t}
          scale={HS}
          facing={-1}
          brow={brow}
          mouth={mouth}
          muscle={0.9}
          hands={[back, k > 0 ? front : null]}
          feet={[null, [HOME - 20, GROUND - tap]]}
        />
      </ElevatorSet>
      <Sequence from={20} durationInFrames={190} layout="none">
        <NarratorText text="Day one. Help is surely on the way." duration={190} />
      </Sequence>
      <PressPops scene={S2} />
    </>
  );
};

// ============ Scene 3: the hatch (DAY 2) ============
const tallyPt = (i: number): Pt => {
  const g = Math.floor(i / 5);
  const kk = i % 5;
  const gx = CAR.tally.x + (g % 3) * 80;
  const gy = CAR.tally.y + Math.floor(g / 3) * 78;
  return kk < 4 ? [gx + kk * 14, gy + 28] : [gx + 24, gy + 28];
};
const HatchScene: React.FC = () => {
  const t = useT();
  const abs = S3.from + t;
  const hatch = ip(t, [20, 40, 210, 225], [0, 1, 1, 0]);
  const basketY = ip(t, [40, 100, 160, 210], [330, 600, 600, 330], ease);
  const hasMarker = t >= 130;
  const grab = ip(t, [105, 125, 140, 155], [0, 1, 1, 0], ease);
  const eat = t > 160 && t < 215 ? ip(t, [160, 172, 200, 212], [0, 1, 1, 0]) : 0;
  const draw = ip(t, [222, 236, 250, 262], [0, 1, 1, 0], ease);
  const facing: 1 | -1 = (t >= 95 && t < 160) || (t >= 215 && t < 270) ? 1 : -1;
  const x = 790;
  let hands: [Pt | null, Pt | null] | undefined;
  if (grab > 0) hands = [lerpPt([x - 51, 754], [1040, 590], grab), null];
  if (eat > 0) hands = [null, lerpPt(restFront(x), [x - 40, 620], eat)];
  if (draw > 0) {
    const p = tallyPt(0);
    hands = [lerpPt([x - 51, 754], [p[0], p[1] - 20 + draw * 40], draw), null];
  }
  const look = ip(t, [30, 50, 150, 165], [0, 1, 1, 0]);
  return (
    <>
      <ElevatorSet t={t} abs={abs} hatchOpen={hatch}>
        {basketY > 335 ? <Basket t={t} y={basketY} marker={!hasMarker} /> : null}
        <Character
          x={x}
          y={GROUND}
          t={t}
          scale={HS}
          facing={facing}
          brow={ip(t, [30, 45], [0.2, 0.8])}
          mouth={eat > 0 ? Math.abs(Math.sin(t * 0.6)) * 0.6 : look > 0.5 ? 0 : 0.3}
          headRot={-22 * look}
          muscle={0.9}
          item={hasMarker ? "marker" : null}
          hands={hands}
        />
      </ElevatorSet>
      <Sequence from={30} durationInFrames={175} layout="none">
        <NarratorText text="Someone sends food. Nobody opens the door." duration={175} />
      </Sequence>
    </>
  );
};

// ============ Scene 4: montage (DAYS 2–7) ============
const MontageScene: React.FC = () => {
  const t = useT();
  const abs = S4.from + t;
  const i = Math.min(11, Math.floor(t / 30));
  const lt = t - i * 30;
  const act = MONTAGE_ACTS[i];
  const bulb = i % 4 === 3 ? flick(t * 2, 0.8) : 1;
  let hero: React.ReactNode = null;
  let extra: React.ReactNode = null;
  if (act === "press") {
    const kk = Math.max(ip(lt, [2, 8, 11, 16], [0, 1, 1, 0]), ip(lt, [14, 20, 23, 28], [0, 1, 1, 0]));
    hero = (
      <Character x={HOME} y={GROUND} t={t} scale={HS} facing={-1} brow={-0.2} mouth={0.1} item="marker" muscle={0.9} hands={[null, lerpPt(restFront(HOME), btnPt("7"), kk)]} />
    );
  } else if (act === "pushups") {
    const bob = (Math.sin(lt * 0.42) + 1) / 2;
    const hx = 760;
    hero = (
      <Character
        x={hx}
        y={770 + bob * 18 + 78 * HS}
        t={t}
        scale={HS}
        rot={78 + bob * 6}
        brow={-0.5}
        mouth={-0.3}
        item="marker"
        muscle={0.9}
        hands={[
          [hx + 140, GROUND],
          [hx + 165, GROUND],
        ]}
        feet={[
          [hx - 125, GROUND],
          [hx - 110, GROUND],
        ]}
      />
    );
  } else if (act === "sleep") {
    hero = <SitHero t={t} x={640} brow={0} mouth={0.1} eyesClosed headRot={18} />;
    extra = <Zzz x={700} y={560} t={t} />;
  } else if (act === "eat") {
    const kk = ip(lt, [0, 10, 22, 30], [0.2, 1, 1, 0.6]);
    hero = (
      <Character x={880} y={GROUND} t={t} scale={HS} facing={1} brow={0.1} mouth={0.6} headRot={-15} item="marker" muscle={0.9} hands={[null, lerpPt([931, 754], [1040, 590], kk)]} />
    );
    extra = <Basket t={t} y={600} />;
  } else if (act === "tally") {
    const p = tallyPt(Math.max(0, talliesAt(abs)));
    const kk = Math.sin((lt / 30) * Math.PI);
    hero = (
      <Character x={790} y={GROUND} t={t} scale={HS} facing={1} brow={-0.1} mouth={0.2} item="marker" muscle={0.9} hands={[lerpPt([739, 754], [p[0], p[1] - 20 + (lt / 30) * 40], kk), null]} />
    );
  }
  return (
    <ElevatorSet t={t} abs={abs} bulb={bulb} pressed={act === "press" ? litButton(S4, t) ?? (lt % 12 < 4 ? "7" : null) : null} hatchOpen={act === "eat" ? 1 : 0}>
      {extra}
      {hero}
    </ElevatorSet>
  );
};
const MontagePops: React.FC = () => <PressPops scene={S4} />;

// ============ Scene 5: the Shadow arrives (DAY 8) ============
const ShadowArrives: React.FC = () => {
  const t = useT();
  const abs = S5.from + t;
  const bulb = t < 30 ? 1 : t < 60 ? flick(t * 3, 1) : t < 90 ? 0 : t < 100 ? flick(t * 5, 1) : 1;
  const shadowOn = t >= 90;
  const { k } = pressReach(S5, t);
  const facing: 1 | -1 = t >= 268 && t < 300 ? 1 : -1;
  const brow = t < 95 ? 0 : t < 300 ? 0.75 : -0.45;
  const mouth = t < 95 ? 0.1 : t < 300 ? -0.3 : -0.2;
  const push = ip(t, [100, 410], [1, 1.06], ease);
  return (
    <>
      <PushIn k={push} ox={1000} oy={620}>
        <ElevatorSet t={t} abs={abs} bulb={bulb} pressed={litButton(S5, t)} shadow={shadowOn ? <ShadowCorner t={t} s={1.25} /> : null}>
          <Character x={HOME} y={GROUND} t={t} scale={HS} facing={facing} brow={brow} mouth={mouth} item="marker" muscle={0.88} hands={k > 0 ? [null, lerpPt(restFront(HOME), btnPt("7"), k)] : undefined} />
        </ElevatorSet>
      </PushIn>
      <Sequence from={110} durationInFrames={150} layout="none">
        <SText text="Pressing won't help." duration={150} />
      </Sequence>
      <PressPops scene={S5} />
    </>
  );
};

// ============ Scene 6: close-up of the button ============
const ButtonCloseUp: React.FC = () => {
  const t = useT();
  const abs = S6.from + t;
  const { k } = pressReach(S6, t);
  return (
    <>
      <PushIn k={2.3} ox={432} oy={745}>
        <ElevatorSet t={t} abs={abs} pressed={litButton(S6, t)} worn={1}>
          <Character x={HOME + 260} y={GROUND} t={t} scale={HS} facing={-1} brow={-0.3} mouth={-0.1} item="marker" muscle={0.85} hands={[null, lerpPt(restFront(HOME + 260), btnPt("7"), k)]} />
        </ElevatorSet>
      </PushIn>
      <Sequence from={20} durationInFrames={210} layout="none">
        <NarratorText text="He counted every single press." duration={210} />
      </Sequence>
      <PressPops scene={S6} x={640} y={440} />
    </>
  );
};

// ============ Scene 7: closing in (DAYS 9–14) ============
const ClosingIn: React.FC = () => {
  const t = useT();
  const abs = S7.from + t;
  const s = ip(t, [0, 480], [1.3, 1.6]);
  const { k } = pressReach(S7, t);
  const slide = ip(t, [350, 420], [0, 1], ease);
  const sitting = t >= 400;
  const push = ip(t, [0, 480], [1, 1.12], ease);
  const brow = ip(t, [0, 300, 400], [0.2, 0.6, 0.85]);
  const mouth = ip(t, [0, 300, 400], [-0.1, -0.3, -0.5]);
  const bulb = flick(t * 1.3, 0.3);
  const x = lerp(HOME, 660, slide);
  return (
    <>
      <PushIn k={push} ox={950} oy={640}>
        <ElevatorSet t={t} abs={abs} bulb={bulb} pressed={litButton(S7, t)} shadow={<ShadowCorner t={t} s={s} rot={-8} />}>
          {sitting ? (
            <SitHero t={t} x={660} brow={brow} mouth={mouth} />
          ) : (
            <Character
              x={x}
              y={GROUND + slide * 60}
              t={t}
              scale={HS}
              facing={-1}
              squash={1 - slide * 0.25}
              brow={brow}
              mouth={mouth}
              item="marker"
              muscle={0.85}
              hands={k > 0 ? [null, lerpPt(restFront(x), btnPt("7"), k)] : undefined}
            />
          )}
        </ElevatorSet>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${lerp(60, 35, t / 480)}%, rgba(20,20,20,${lerp(0, 0.45, t / 480)}) 100%)` }} />
      </PushIn>
      <Sequence from={200} durationInFrames={140} layout="none">
        <SText text="No one is coming." duration={140} />
      </Sequence>
      <PressPops scene={S7} />
    </>
  );
};

// ============ Scene 8: silence (DAYS 15–21) ============
const Silence: React.FC = () => {
  const t = useT();
  const abs = S8.from + t;
  const s = ip(t, [0, 360], [1.6, 1.75]);
  const hatch = ip(t, [90, 105, 250, 265], [0, 1, 1, 0]);
  const basketY = ip(t, [100, 150, 220, 260], [330, 500, 500, 330], ease);
  const bulb = flick(t * 1.6, ip(t, [0, 360], [0.5, 1]));
  return (
    <>
      <ElevatorSet t={t} abs={abs} bulb={bulb} hatchOpen={hatch} shadow={<ShadowCorner t={t} s={s} rot={-14} />}>
        {basketY > 335 ? <Basket t={t} y={basketY} /> : null}
        <SitHero t={t} x={660} brow={0.85} mouth={-0.55} headRot={12} />
      </ElevatorSet>
      <Sequence from={170} durationInFrames={170} layout="none">
        <SText text="Stop counting. It's pointless." duration={170} />
      </Sequence>
    </>
  );
};

// ============ Scene 9: the low point (DAY 22) ============
const LowPoint: React.FC = () => {
  const t = useT();
  const abs = S9.from + t;
  const bulb = t < 10 ? 1 : t < 45 ? flick(t * 4, 1) : 0;
  const push = ip(t, [50, 300], [1, 1.05], ease);
  return (
    <PushIn k={push} ox={900} oy={640}>
      <ElevatorSet t={t} abs={abs} bulb={bulb} dark={0.94} panelGlow={0.45} shadow={<ShadowCorner t={t} s={1.8} rot={-16} />}>
        <SitHero t={t} x={660} brow={1} mouth={-0.6} headRot={16} />
      </ElevatorSet>
    </PushIn>
  );
};

// ============ Scene 10: one more (DAYS 23–29) ============
const OneMore: React.FC = () => {
  const t = useT();
  const abs = S10.from + t;
  const bulb = t < 170 ? 0 : t < 192 ? flick(t * 5, 1) : 1;
  const glow = t < 170 ? 0.45 + 0.4 * Math.max(0, Math.sin(t * 0.12)) : 1;
  const stand = ip(t, [110, 145], [0, 1], ease);
  const standing = t >= 145;
  const { k } = pressReach(S10, t);
  const pressesDone = presses.filter((p) => p.at >= S10.from && abs >= p.at).length;
  const s = Math.max(0.85, ip(t, [160, 190], [1.8, 1.5]) - Math.max(0, pressesDone - 1) * 0.04);
  const flinch = t >= 162 && t < 178 ? shake(t, 7) : 0;
  const brow = t < 60 ? 1 : t < 110 ? ip(t, [60, 90], [1, 0.2]) : t < 200 ? -0.3 : -0.65;
  const mouth = t < 110 ? -0.5 : t < 200 ? -0.3 : 0.25;
  let hero: React.ReactNode;
  if (!standing) {
    hero =
      t < 110 ? (
        <SitHero t={t} x={660} facing={t < 60 ? 1 : -1} brow={brow} mouth={mouth} headRot={t < 60 ? 16 : 0} />
      ) : (
        <Character x={lerp(660, HOME, stand)} y={lerp(sitY(), GROUND, stand)} t={t} pose="sit" scale={HS} facing={-1} brow={-0.5} mouth={-0.5} item="marker" muscle={0.8} squash={lerp(0.85, 1, stand)} hands={[null, [600, 700]]} />
      );
  } else {
    hero = (
      <Character
        x={HOME}
        y={GROUND}
        t={t}
        pose={t < 200 ? "wobble" : "idle"}
        wobble={0.4}
        scale={HS}
        facing={-1}
        brow={brow}
        mouth={mouth}
        item="marker"
        muscle={0.8}
        squash={ip(t, [145, 149, 158], [0.9, 1.05, 1])}
        hands={[null, lerpPt(restFront(HOME), btnPt("7"), Math.max(k, t < 160 ? ip(t, [145, 158], [0.5, 1]) : 0))]}
      />
    );
  }
  return (
    <>
      <ElevatorSet t={t} abs={abs} bulb={bulb} dark={0.94} panelGlow={glow} pressed={litButton(S10, t)} shadow={<ShadowCorner t={t} s={s} rot={ip(t, [160, 200], [-16, -4])} jitter={flinch} />}>
        {hero}
      </ElevatorSet>
      <Sequence from={210} durationInFrames={160} layout="none">
        <NarratorText text="So he started counting again." duration={160} />
      </Sequence>
      <PressPops scene={S10} />
    </>
  );
};

// ============ Scene 11: PRESS (DAY 30) ============
const PressScene: React.FC = () => {
  const t = useT();
  const abs = S11.from + t;
  const { k } = pressReach(S11, t);
  const breath = t > 75 && t < 112 ? 1 + Math.sin(((t - 75) / 37) * Math.PI) * 0.06 : 1;
  const jolt = t >= 128 && t < 160 ? shake(t, 12 * Math.exp(-(t - 128) / 7)) : 0;
  const rising = t >= 140 && t < 262;
  const floorNum = t < 170 ? 3 : t < 200 ? 4 : t < 230 ? 5 : t < 255 ? 6 : 7;
  const ride = rising ? shake(t, 1.2) : 0;
  const doors = ip(t, [282, 322, 500, 535], [0, 1, 1, 0], ease);
  const walk = ip(t, [340, 420], [0, 1], ease);
  const deep = ip(t, [420, 468], [0, 1], ease);
  const outside = t >= 420;
  const turned = t >= 472;
  const s = Math.max(0.3, ip(t, [0, 120, 300, 520], [1.0, 0.85, 0.5, 0.35]));
  const joy = t >= 262;
  const brow = joy ? ip(t, [262, 275], [0.6, 0.15]) : t > 75 && t < 120 ? -0.8 : -0.5;
  const mouth = joy ? 0.9 : t > 75 && t < 120 ? -0.4 : 0;
  const x = lerp(HOME, 1150, walk);
  const hero = (
    <Character
      x={x}
      y={lerp(GROUND, 806, deep)}
      t={t}
      pose={walk > 0 && walk < 1 ? "walk" : deep > 0 && deep < 1 ? "walk" : "idle"}
      walkPhase={(walk + deep) * Math.PI * 4}
      scale={lerp(HS, 1.1, deep) * breath}
      facing={outside ? (turned ? -1 : 1) : walk > 0 ? 1 : -1}
      brow={turned ? 0.3 : brow}
      mouth={turned ? 0.5 : mouth}
      item="marker"
      muscle={0.8}
      hands={k > 0 ? [null, lerpPt(restFront(x), btnPt("7"), k)] : undefined}
    />
  );
  return (
    <>
      <ElevatorSet
        t={t}
        abs={abs}
        shakeY={jolt + ride}
        doorsOpen={doors}
        floorNum={floorNum}
        arrow={rising}
        pressed={litButton(S11, t) ?? (t >= 120 && t < 262 ? "7" : null)}
        worn={1}
        shadow={<ShadowCorner t={t} s={s} opacity={ip(t, [500, 535], [1, 0.7])} />}
        beyond={outside ? hero : null}
      >
        {outside ? null : hero}
      </ElevatorSet>
      <Sequence from={128} durationInFrames={10} layout="none">
        <SpeedLines cx={960} cy={600} />
        <Flash />
      </Sequence>
      <PressPops scene={S11} big={10000} />
    </>
  );
};

// ---------------- counters (top left) ----------------
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let dayFrom = 0;
  for (const [fr] of DAYS) if (f >= fr) dayFrom = fr;
  const kd = dayFrom === 0 ? 1 : spring({ frame: f - dayFrom, fps, config: { damping: 8, stiffness: 220 } });
  const sd = 1.5 - 0.5 * kd;
  const lp = lastPressAt(f);
  const kp = lp < 0 ? 1 : spring({ frame: f - lp, fps, config: { damping: 9, stiffness: 260 } });
  const sp = 1.35 - 0.35 * kp;
  const count = countAt(f);
  const base: React.CSSProperties = {
    position: "absolute",
    left: 48,
    fontFamily: st.font,
    fontWeight: st.fontWeight,
    color: "#F3EEE3",
    opacity: 0.92,
    transformOrigin: "0 50%",
    letterSpacing: 3,
  };
  return (
    <>
      <div style={{ ...base, top: BAR + 24, fontSize: 34 * st.textScale, scale: `${sd}` }}>DAY {dayAt(f)}</div>
      {count > 0 ? (
        <div style={{ ...base, top: BAR + 80, fontSize: 30 * st.textScale, scale: `${sp}`, color: "#F2C14E" }}>PRESSES x{fmt(count)}</div>
      ) : null}
    </>
  );
};

// ---------------- sound ----------------
const WORD = "PRESS";
const droneVolume = (abs: number) =>
  interpolate(
    abs,
    [0, S2.from, S5.from, S7.from, S8.from, S9.from, S9.from + 200, S10.from + 170, S10.from + 300, S11.from],
    [0, 0.08, 0.18, 0.28, 0.38, 0.5, 0.55, 0.3, 0.1, 0],
    clamp,
  );

const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const a = (from: number, name: string, volume = 1, label?: string, dur?: number) => (
    <Audio key={`${name}-${from}-${label ?? ""}`} name={label ?? name} from={from} src={sfx(name)} volume={volume} durationInFrames={dur} />
  );
  const droneStarts = Array.from({ length: Math.ceil(S11.from / 300) }, (_, i) => i * 300);
  const warmStarts = [S10.from + 200, S10.from + 380, S11.from + 140, S11.from + 320, TITLE.from + 120];
  const days = DAYS.slice(1).map(([f]) => f);
  const montageCuts = Array.from({ length: 11 }, (_, i) => S4.from + (i + 1) * 30);
  const montageExtras = MONTAGE_ACTS.flatMap((act, i) => {
    const f = S4.from + i * 30;
    if (act === "tally") return [a(f + 8, "squeak", 0.45, "Tally")];
    if (act === "pushups") return [a(f + 6, "step", 0.4, "Push-up"), a(f + 21, "step", 0.4, "Push-up")];
    if (act === "eat") return [a(f + 2, "creak", 0.35, "Rope"), a(f + 18, "click", 0.25, "Crunch")];
    if (act === "press") return [a(f + 8, "click", 0.5, "Press"), a(f + 20, "click", 0.5, "Press")];
    return [];
  });
  return (
    <>
      {droneStarts.map((s) => (
        <Audio key={`drone-${s}`} name="Drone" from={s} src={sfx("drone")} durationInFrames={360} volume={(f) => droneVolume(s + f)} />
      ))}
      {warmStarts.map((s) => (
        <Audio key={`warm-${s}`} name="Warm hope" from={s} src={sfx("warm")} durationInFrames={240} volume={s >= TITLE.from ? 0.25 : 0.32} />
      ))}

      {/* every press clicks; pops get a pop */}
      {presses
        .filter((p) => !(p.at >= S4.from && p.at < S4.from + S4.dur) && p.at !== S5.from)
        .map((p) => (p.btn === "bell" ? a(p.at, "bell", 0.6, "Alarm bell") : a(p.at - 1, "click", 0.6, "Press")))}
      {presses.filter((p) => p.pop).map((p) => a(p.at, "pop", p.count === 10000 ? 0.9 : 0.5, "Count pop"))}
      {days.map((f) => a(f, "tick", 0.35, "Day tick"))}

      {/* Scene 1 */}
      {[10, 26, 42].map((f) => a(S1.from + f, "step", 0.6, "Step in"))}
      {a(S1.from + 70, "whoosh", 0.3, "Doors close")}
      {a(S1.from + 100, "hum", 0.5, "Lift hum", 100)}
      {a(S1.from + 199, "clunk", 0.55, "Jam")}
      {a(S1.from + 200, "hit", 0.3, "Jam hit")}
      {a(S1.from + 203, "flicker", 0.5, "Bulb flicker")}

      {/* Scene 2 */}
      {[220, 238, 256, 274, 292, 310, 328, 346].map((f) => a(S2.from + f, "step", 0.25, "Foot tap"))}

      {/* Scene 3 */}
      {a(S3.from + 20, "creak", 0.7, "Hatch")}
      {a(S3.from + 45, "creak", 0.4, "Rope")}
      {a(S3.from + 125, "click", 0.3, "Grab")}
      {[172, 186, 198].map((f) => a(S3.from + f, "click", 0.25, "Crunch"))}
      {a(S3.from + 165, "creak", 0.4, "Rope up")}
      {a(S3.from + 212, "creak", 0.5, "Hatch close")}
      {a(S3.from + 232, "squeak", 0.6, "First tally")}

      {/* Scene 4 */}
      {montageCuts.map((f) => a(f, "tick", 0.4, "Montage cut"))}
      {montageExtras}

      {/* Scene 5 */}
      {a(S5.from + 30, "flicker", 0.6, "Flicker")}
      {a(S5.from + 86, "whoosh", 0.7, "Shadow whoosh")}
      {a(S5.from + 90, "flicker", 0.4, "Bulb back")}
      {a(S5.from + 268, "whoosh", 0.15, "Look")}

      {/* Scene 6 */}
      {a(S6.from - 4, "whoosh", 0.35, "Cut to button")}

      {/* Scene 7 */}
      {a(S7.from + 350, "step", 0.5, "Slide down")}
      {a(S7.from + 398, "step", 0.6, "Sit")}

      {/* Scene 8 */}
      {a(S8.from + 90, "creak", 0.6, "Hatch")}
      {a(S8.from + 250, "creak", 0.5, "Hatch close")}
      {[40, 150, 260].map((f) => a(S8.from + f, "flicker", 0.35, "Flicker"))}

      {/* Scene 9 */}
      {a(S9.from + 10, "flicker", 0.6, "Flicker")}
      {a(S9.from + 45, "bulbpop", 0.8, "Bulb dies")}

      {/* Scene 10 */}
      {a(S10.from + 115, "step", 0.5, "Gets up")}
      {a(S10.from + 145, "step", 0.6, "Stands")}
      {a(S10.from + 170, "flicker", 0.6, "Bulb returns")}
      {a(S10.from + 163, "whoosh", 0.5, "Shadow flinch")}

      {/* Scene 11 */}
      {a(S11.from + 127, "clunk", 0.55, "Unjam")}
      {a(S11.from + 128, "hit", 0.3, "Unjam hit")}
      {a(S11.from + 140, "hum", 0.55, "Lift hum", 122)}
      {[170, 200, 230].map((f) => a(S11.from + f, "tick", 0.5, "Floor tick"))}
      {a(S11.from + 262, "ding", 0.8, "DING")}
      {a(S11.from + 284, "whoosh", 0.4, "Doors open")}
      {[350, 370, 390, 410, 432, 452].map((f) => a(S11.from + f, "step", 0.6, "Walk out"))}
      {a(S11.from + 500, "whoosh", 0.35, "Doors close")}
      {a(S11.from + 534, "click", 0.6, "Doors shut")}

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
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <Sequence name="1 Ding" from={S1.from} durationInFrames={S1.dur}>
        <DingScene />
      </Sequence>
      <Sequence name="2 No big deal" from={S2.from} durationInFrames={S2.dur}>
        <NoBigDeal />
      </Sequence>
      <Sequence name="3 The hatch" from={S3.from} durationInFrames={S3.dur}>
        <HatchScene />
      </Sequence>
      <Sequence name="4 Montage" from={S4.from} durationInFrames={S4.dur}>
        <MontageScene />
        <MontagePops />
      </Sequence>
      <Sequence name="5 The Shadow arrives" from={S5.from} durationInFrames={S5.dur}>
        <ShadowArrives />
      </Sequence>
      <Sequence name="6 The button" from={S6.from} durationInFrames={S6.dur}>
        <ButtonCloseUp />
      </Sequence>
      <Sequence name="7 Closing in" from={S7.from} durationInFrames={S7.dur}>
        <ClosingIn />
      </Sequence>
      <Sequence name="8 Silence" from={S8.from} durationInFrames={S8.dur}>
        <Silence />
      </Sequence>
      <Sequence name="9 Low point" from={S9.from} durationInFrames={S9.dur}>
        <LowPoint />
      </Sequence>
      <Sequence name="10 One more" from={S10.from} durationInFrames={S10.dur}>
        <OneMore />
      </Sequence>
      <Sequence name="11 Press" from={S11.from} durationInFrames={S11.dur}>
        <PressScene />
      </Sequence>
      <Sequence name="Title card" from={TITLE.from} durationInFrames={TITLE.dur}>
        <TitleCard word={WORD} line1="Some doors open on the ten-thousandth try." line2="Probably just luck." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const Elevator: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
