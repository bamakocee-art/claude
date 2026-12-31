// "What If You Stayed in Bed for a Year?"  —  word: RISE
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
import { Character, Pose, Pt } from "../../components/Character";
import {
  Letterbox,
  NarratorText,
  RepCounter,
  ShadowText,
  TitleCard,
  titleCardLetterFrames,
  titleCardUnderlineFrame,
} from "../../components/Overlays";
import {
  BED,
  Bed,
  BedsideLamp,
  Blanket,
  DarkRoom,
  Defs,
  Door,
  Floor,
  Glass,
  Glow,
  LAMP,
  LampLight,
  Phone,
  PlateStack,
  Remote,
  SeasonWindow,
  SunBeam,
  Sweat,
  WobblyRect,
  Zzz,
} from "../../components/Scenery";
import { BAR, GROUND, H, W } from "../../components/theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) =>
  interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const easeOut = Easing.out(Easing.cubic);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const shake = (t: number, amt: number, seed = 0) =>
  (Math.sin(t * 1.7 + seed) + Math.sin(t * 2.9 + seed * 2) * 0.5) * amt;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);

// ---------------- timeline (absolute frames) ----------------
const S1 = { from: 0, dur: 300 }; // the choice
const S2 = { from: 300, dur: 360 }; // holiday
const S3 = { from: 660, dur: 360 }; // montage
const S4 = { from: 1020, dur: 420 }; // the Shadow arrives
const S5 = { from: 1440, dur: 240 }; // close-up: the arm
const S6 = { from: 1680, dur: 480 }; // slipping
const S7 = { from: 2160, dur: 360 }; // the cup
const S8 = { from: 2520, dur: 360 }; // winter
const S9 = { from: 2880, dur: 300 }; // low point
const S10 = { from: 3180, dur: 360 }; // the light comes back
const S11 = { from: 3540, dur: 540 }; // RISE
const TITLE = { from: 4080, dur: 360 };
export const YEAR_IN_BED_FRAMES = TITLE.from + TITLE.dur;

const MONTHS: [number, number][] = [
  [0, 0],
  [S2.from, 1],
  [S3.from + 120, 2],
  [S3.from + 240, 3],
  [S6.from, 4],
  [S6.from + 160, 5],
  [S6.from + 320, 6],
  [S7.from, 7],
  [S8.from, 8],
  [S8.from + 180, 9],
  [S9.from, 10],
  [S10.from, 11],
  [S11.from, 12],
];

// ---------------- the hero in bed ----------------
export const S = 1.15; // hero scale
export const HIP_X = 800;
export const HIP_LIE = BED.top - 93; // hip height while lying on the pillow
const heroY = (hipY: number, sc = S) => hipY + 78 * sc;
// where his face is while lying (for phones, snacks, light)
const FACE: Pt = [680, 625];
const ARM_REST: [Pt, Pt] = [
  [735, 612],
  [775, 610],
];

type HeroBedProps = {
  t: number;
  muscle: number;
  brow?: number;
  mouth?: number;
  hands?: [Pt | null, Pt | null];
  arms?: boolean; // draw arms over the blanket
  headRot?: number;
  rot?: number;
  hipX?: number;
  hipY?: number;
  eyesClosed?: boolean;
  capDrop?: number;
  cap?: boolean;
  feet?: [Pt | null, Pt | null];
  pose?: Pose;
  reveal?: number; // blanket visible right of this x
  blanketFrom?: number;
  blanketOff?: number;
  blanketOpacity?: number;
  squash?: number;
};

export const HeroInBed: React.FC<HeroBedProps> = (p) => {
  const hipX = p.hipX ?? HIP_X;
  const hipY = p.hipY ?? HIP_LIE;
  const rot = p.rot ?? -90;
  const m = p.muscle;
  const up = Math.max(0, Math.min(1, (rot + 90) / 90)); // 0 lying .. 1 upright
  const bodyR = 40 * (0.82 + 0.18 * m);
  const common = {
    x: hipX,
    y: heroY(hipY),
    t: p.t,
    pose: p.pose ?? ("lie" as Pose),
    rot,
    scale: S,
    muscle: m,
    brow: p.brow ?? 0,
    mouth: p.mouth ?? 0,
    headRot: p.headRot ?? 0,
    eyesClosed: p.eyesClosed,
    item: p.cap === false ? null : ("nightcap" as const),
    capDrop: p.capDrop ?? 0,
    feet: p.feet,
    squash: p.squash ?? 1,
  };
  const fromX = p.blanketFrom ?? lerp(hipX - 80 * S, hipX - 10, up);
  const topY = lerp(hipY - (bodyR + 8) * S, hipY - 28 * S, up);
  const feetX = hipX + 85 * S;
  const feetTop = hipY - lerp(32, 25, up) * S;
  const showArms = p.arms || !!p.hands;
  // long reaches toward the bedside table arc up over his head instead of across his face
  const over = (h: Pt | null | undefined) =>
    h && rot < -60 ? { p: [(hipX - 60 + h[0]) / 2, HIP_LIE - 230] as Pt, w: Math.max(0, Math.min(1, (690 - h[0]) / 90)) } : null;
  const elbows: [{ p: Pt; w: number } | null, { p: Pt; w: number } | null] = [over(p.hands?.[0]), over(p.hands?.[1])];
  return (
    <>
      <Character {...common} parts="back" />
      <defs>
        <clipPath id="blanket-reveal">
          <rect x={p.reveal ?? 0} y={0} width={W} height={H} />
        </clipPath>
      </defs>
      <g clipPath="url(#blanket-reveal)" opacity={p.blanketOpacity ?? 1}>
        <Blanket t={p.t} fromX={fromX} chestX={hipX - 50 * S} topY={topY} feetX={feetX} feetTop={feetTop} off={p.blanketOff ?? 0} />
      </g>
      {showArms ? <Character {...common} parts="front" hands={p.hands} elbows={elbows} /> : null}
    </>
  );
};

// top of the blanket bump over his chest, for resting hands/bowls on it
export const blanketTop = (m: number) => HIP_LIE - (40 * (0.82 + 0.18 * m) + 8) * S;

// The Shadow sitting on the bed, facing the hero by default.
export const ShadowOnBed: React.FC<{
  t: number;
  s: number;
  hipX: number;
  opacity?: number;
  rot?: number;
  facing?: 1 | -1;
  jitter?: number;
}> = ({ t, s, hipX, opacity = 1, rot = 0, facing = -1, jitter = 0 }) => {
  const sy = s * 1.2;
  const hipY = BED.top - 4;
  return (
    <Character
      shadow
      x={hipX + jitter}
      y={hipY + 78 * sy}
      t={t}
      pose="sit"
      scale={s}
      facing={facing}
      rot={rot}
      opacity={opacity}
      feet={[
        [hipX + jitter + facing * 95 * s, BED.top - 2],
        [hipX + jitter + facing * 118 * s, BED.top - 2],
      ]}
    />
  );
};
const shadowTextPos = (hipX: number, s: number, text = "") =>
  s >= 1.7
    ? { x: hipX - 100 * s - text.length * 23, y: BAR + 150 }
    : { x: hipX + 95 * s, y: Math.max(BAR + 70, BED.top - 4 - 205 * s) };

const Bowl: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      {[-14, 0, 13].map((dx, i) => (
        <circle key={i} cx={x + dx} cy={y - 14 - (i % 2) * 5} r={9} fill={st.windowColor} opacity={0.85} stroke={st.outline} strokeWidth={1.5} />
      ))}
      <path d={`M ${x - 34} ${y - 12} Q ${x} ${y + 26} ${x + 34} ${y - 12} Z`} fill="#ECE5D6" stroke={st.outline} strokeWidth={2.5} />
    </g>
  );
};

// ---------------- the room ----------------
type RoomProps = {
  t: number;
  seasonT: number;
  night?: number;
  sunUp?: number;
  lamp?: number;
  dark?: number;
  beam?: { target: Pt; intensity: number } | null;
  bird?: number;
  sink?: number;
  sinkX?: number;
  sink2?: number;
  sink2X?: number;
  plates?: number;
  remote?: boolean;
  phone?: { x: number; y: number; on: number } | null;
  children?: React.ReactNode;
  shadow?: React.ReactNode; // drawn above the darkness, so he stays solid black
  front?: React.ReactNode;
};

const WallPicture: React.FC<{ t: number }> = ({ t }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      <WobblyRect x={760} y={290} w={170} h={120} t={t} seed={91} fill="#ECE5D6" />
      <path d="M 775 395 L 820 335 L 850 370 L 880 325 L 915 395 Z" fill="url(#hatchLight)" stroke={st.outline} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={790} cy={318} r={10} fill="none" stroke={st.outline} strokeWidth={2} />
    </g>
  );
};

export const Room: React.FC<RoomProps> = ({
  t,
  seasonT,
  night = 0,
  sunUp = 1,
  lamp = 1,
  dark = 0,
  beam = null,
  bird = -1,
  sink = 0,
  sinkX = 1060,
  sink2 = 0,
  sink2X = 700,
  plates = 0,
  remote = false,
  phone = null,
  children,
  shadow,
  front,
}) => {
  const st = useArtStyle();
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        <WallPicture t={t} />
        <SeasonWindow t={t} seasonT={seasonT} night={night} sunUp={sunUp} bird={bird} />
        <Door t={t} />
        <Floor />
        <BedsideLamp t={t} on={lamp} />
        <Bed t={t} sink={sink} sinkX={sinkX} sink2={sink2} sink2X={sink2X} />
        {plates > 0 ? <PlateStack x={215} count={Math.min(plates, 14)} t={t} /> : null}
        {remote ? <Remote x={735} y={GROUND} t={t} /> : null}
        {children}
        <DarkRoom amount={dark} lamp={lamp} beam={beam} phone={phone} />
        {shadow}
        <LampLight on={lamp} />
        {beam ? <SunBeam target={beam.target} intensity={beam.intensity} /> : null}
        {phone ? <Phone x={phone.x} y={phone.y} on={phone.on} /> : null}
        {front}
      </svg>
    </AbsoluteFill>
  );
};

export const PushIn: React.FC<{ k: number; ox: number; oy: number; children: React.ReactNode }> = ({ k, ox, oy, children }) => (
  <AbsoluteFill style={{ scale: k, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);

// phone held above his face
const PHONE_HANDS: [Pt, Pt] = [
  [668, 552],
  [714, 552],
];
const PHONE_AT: Pt = [690, 540];

// ============ Scene 1: the choice (MONTH 0) ============
const ChoiceScene: React.FC = () => {
  const t = useT();
  const sitHip: Pt = [1150, BED.top - 2];
  const jumpP = ip(t, [172, 198], [0, 1], ease);
  const facing: 1 | -1 = t < 95 ? 1 : t < 125 ? -1 : t < 150 ? 1 : t < 168 ? -1 : 1;
  const flips = [95, 125, 150, 168];
  const lastFlip = flips.filter((f) => t >= f).pop() ?? -100;
  const flipSquash = 1 - 0.1 * Math.exp(-(t - lastFlip) / 4) * (t >= lastFlip ? 1 : 0);
  const brow = t < 95 ? -0.3 : t < 125 ? 0.4 : t < 150 ? 0.7 : 0.1;
  const mouth = t < 95 ? 0.5 : t < 125 ? 0.6 : t < 150 ? -0.4 : 1;
  const flex = ip(t, [15, 30, 62, 76], [0, 1, 1, 0], ease);

  const night = ip(t, [205, 265], [0, 0.6]);
  const lampOn = t >= 268 ? 1 : 0;
  const reveal = ip(t, [205, 238], [1260, 0], ease);
  const pullHands: [Pt, Pt] = [
    [Math.max(reveal, 720), blanketTop(1) + 4],
    [Math.max(reveal, 720) + 40, blanketTop(1) + 2],
  ];
  const reach = ip(t, [244, 266, 270, 292], [0, 1, 1, 0], ease);

  let hero: React.ReactNode;
  if (t < 172) {
    hero = (
      <Character
        x={sitHip[0]}
        y={heroY(sitHip[1])}
        t={t}
        pose="sit"
        scale={S}
        facing={facing}
        squash={flipSquash}
        brow={brow}
        mouth={mouth}
        flex={facing === 1 ? flex : 0}
        feet={[
          [1205, GROUND],
          [1240, GROUND],
        ]}
      />
    );
  } else if (t < 198) {
    const hx = lerp(sitHip[0], HIP_X, jumpP);
    const hy = lerp(sitHip[1], HIP_LIE, jumpP) - Math.sin(jumpP * Math.PI) * 130;
    hero = <Character x={hx} y={heroY(hy)} t={t} pose="jump" scale={S} rot={-90 * jumpP} brow={-0.2} mouth={1} squash={1.08} />;
  } else {
    const squash = ip(t, [198, 202, 212], [0.78, 1.08, 1]);
    const hands: [Pt | null, Pt | null] | undefined =
      t < 242 ? pullHands : reach > 0 ? [ARM_REST[0], lerpPt(ARM_REST[1], LAMP.switch, reach)] : undefined;
    hero = (
      <HeroInBed t={t} muscle={1} cap={false} brow={0.1} mouth={0.9} squash={squash} reveal={reveal} hands={hands} />
    );
  }

  return (
    <>
      <Room t={t} seasonT={0} night={night} sunUp={ip(t, [180, 265], [1, 0.1])} lamp={lampOn} dark={night * 0.6} sink={t >= 198 ? 0 : 8} sinkX={1150} plates={0}>
        {hero}
      </Room>
      <Sequence from={20} durationInFrames={130} layout="none">
        <NarratorText text="What if you stayed in bed all year?" duration={130} />
      </Sequence>
    </>
  );
};

// ============ Scene 2: holiday (MONTH 1) ============
const HolidayScene: React.FC = () => {
  const t = useT();
  const m = 0.95;
  const capDrop = ip(t, [5, 45], [160, 0], easeOut);
  const capSquash = ip(t, [45, 49, 58], [1, 0.9, 1]);
  const bt = blanketTop(m);
  const bowl: Pt = [800, bt + 2];
  const capHands: [Pt, Pt] = [
    [561 - capDrop * S - 20, 612],
    [561 - capDrop * S - 20, 700],
  ];
  // phone hold, then a snack, then back to the phone
  const toPhone = ip(t, [50, 72], [0, 1], ease);
  let hands: [Pt, Pt] = [lerpPt(capHands[0], PHONE_HANDS[0], toPhone), lerpPt(capHands[1], PHONE_HANDS[1], toPhone)];
  const snack1 = ip(t, [190, 210], [0, 1], ease);
  const snack2 = ip(t, [212, 230], [0, 1], ease);
  const snack3 = ip(t, [252, 272], [0, 1], ease);
  if (t >= 190) {
    const mouthPt: Pt = [FACE[0] + 14, FACE[1] - 30];
    const a = lerpPt(PHONE_HANDS[1], [bowl[0], bowl[1] - 20], snack1);
    const b = lerpPt(a, mouthPt, snack2);
    const c = lerpPt(b, PHONE_HANDS[1], snack3);
    hands = [PHONE_HANDS[0], c];
  }
  const phoneOn = ip(t, [70, 80], [0, 1]);
  const chew = t > 232 && t < 262 ? Math.abs(Math.sin(t * 0.6)) * 0.5 : 0;
  return (
    <>
      <Room
        t={t}
        seasonT={0.2}
        night={0}
        sunUp={0.9}
        lamp={1}
        plates={3}
        phone={{ x: PHONE_AT[0], y: PHONE_AT[1], on: phoneOn }}
        front={null}
      >
        <HeroInBed t={t} muscle={m} brow={0.15} mouth={0.85 - chew} capDrop={capDrop} squash={capSquash} hands={hands} />
        <Bowl x={bowl[0]} y={bowl[1]} />
      </Room>
      <Sequence from={90} durationInFrames={190} layout="none">
        <NarratorText text="Month one. It feels like a holiday." duration={190} />
      </Sequence>
    </>
  );
};

// ============ Scene 3: montage (MONTHS 1–3) ============
const MONTAGE_POPS: Record<number, string> = { 2: "x12", 6: "x40", 10: "x90" };
const MontageScene: React.FC = () => {
  const t = useT();
  const i = Math.min(11, Math.floor(t / 30));
  const lt = t - i * 30;
  const night = i % 2 === 1 ? 1 : 0;
  const m = 0.92 - i * 0.02;
  const act = (["phone", "sleep", "snack"] as const)[i % 3];
  const bt = blanketTop(m);
  const bowl: Pt = [800, bt + 2];
  let hands: [Pt, Pt] | undefined;
  if (act === "phone") hands = PHONE_HANDS;
  if (act === "snack") {
    const k = (Math.sin(lt * 0.35) + 1) / 2;
    hands = [ARM_REST[0], lerpPt([bowl[0], bowl[1] - 20], [FACE[0] + 14, FACE[1] - 30], k)];
  }
  const plates = 3 + i * 1;
  return (
    <>
      <Room
        t={t}
        seasonT={0.3 + i * 0.07}
        night={night}
        sunUp={night ? 0 : 1}
        lamp={1}
        dark={night * 0.55}
        plates={plates}
        phone={act === "phone" ? { x: PHONE_AT[0], y: PHONE_AT[1], on: 1 } : null}
      >
        <HeroInBed
          t={t + i * 37}
          muscle={m}
          brow={act === "sleep" ? 0 : 0.1}
          mouth={act === "sleep" ? 0.2 : 0.6}
          eyesClosed={act === "sleep"}
          hands={hands}
        />
        {act === "snack" ? <Bowl x={bowl[0]} y={bowl[1]} /> : null}
        {act === "sleep" ? <Zzz x={600} y={540} t={t} /> : null}
      </Room>
      {MONTAGE_POPS[i] ? (
        <Sequence from={i * 30 + 6} durationInFrames={18} layout="none">
          <RepCounter text={MONTAGE_POPS[i]} x={150} y={640 - plates * 9} />
        </Sequence>
      ) : null}
    </>
  );
};

// ============ Scene 4: the Shadow arrives (MONTH 3) ============
const ShadowArrives: React.FC = () => {
  const t = useT();
  const { fps } = useVideoConfig();
  const m = 0.68;
  const sIn = spring({ frame: t - 70, fps, config: { damping: 12, stiffness: 120 } });
  const shadowS = 0.6 + 0.55 * sIn;
  const shadowOp = ip(t, [70, 80], [0, 1]);
  const bt = blanketTop(m);
  const lower = ip(t, [110, 135], [0, 1], ease);
  const shrug = ip(t, [240, 258, 290, 305], [0, 1, 1, 0], ease);
  const back = ip(t, [320, 345], [0, 1], ease);
  const chest: [Pt, Pt] = [
    [735, bt + 8],
    [785, bt + 6],
  ];
  const shrugHands: [Pt, Pt] = [
    [700, 560],
    [790, 555],
  ];
  const k = lower * (1 - back);
  let hands: [Pt, Pt] = [lerpPt(PHONE_HANDS[0], chest[0], k), lerpPt(PHONE_HANDS[1], chest[1], k)];
  if (shrug > 0) hands = [lerpPt(hands[0], shrugHands[0], shrug), lerpPt(hands[1], shrugHands[1], shrug)];
  const phonePos = lerpPt(PHONE_AT, [760, bt - 4], k);
  const brow = t < 105 ? 0.1 : t < 250 ? ip(t, [105, 120], [0.1, 0.5]) : ip(t, [250, 270], [0.5, 0.1]);
  const mouth = t < 105 ? 0.6 : t < 260 ? 0 : 0.8;
  const push = ip(t, [60, 410], [1, 1.08], ease);
  const pos = shadowTextPos(1060, 1.15);
  return (
    <PushIn k={push} ox={900} oy={600}>
      <Room
        t={t}
        seasonT={1.05}
        sunUp={1}
        lamp={1}
        plates={15}
        sink={10 * shadowOp}
        sinkX={1060}
        phone={{ x: phonePos[0], y: phonePos[1], on: 1 - k * 0.6 }}
        shadow={<ShadowOnBed t={t} s={shadowS} hipX={1060} opacity={shadowOp} />}
      >
        <HeroInBed t={t} muscle={m} brow={brow} mouth={mouth} hands={hands} />
      </Room>
      <Sequence from={100} durationInFrames={130} layout="none">
        <ShadowText text="Why get up?" x={pos.x} y={pos.y} duration={130} />
      </Sequence>
    </PushIn>
  );
};

// ============ Scene 5: close-up of the arm ============
const ArmCloseUp: React.FC = () => {
  const t = useT();
  const st = useArtStyle();
  const flex = ip(t, [18, 34], [0, 1], easeOut);
  const brow = ip(t, [60, 80], [-0.2, 0.7], ease);
  const mouth = ip(t, [60, 80], [0.4, -0.3], ease);
  const ghost = ip(t, [90, 110], [0, 0.9]);
  const tremble = shake(t, 1.2);
  return (
    <>
      <AbsoluteFill style={{ background: st.bg }}>
        <svg width={W} height={H}>
          <Defs t={t} />
          <g filter={st.propFilter}>
            <WobblyRect x={150} y={150} w={110} h={1000} t={t} seed={5} fill="url(#hatch)" />
            <WobblyRect x={260} y={560} w={420} h={360} t={t} seed={6} fill="#F3EEE3" />
          </g>
          <Glow id="close-lamp" cx={-40} cy={520} r={700} color={st.lampLight} intensity={0.8} />
          <Character
            x={700}
            y={1150 + tremble}
            t={t}
            pose="idle"
            scale={3}
            muscle={0.62}
            flex={flex}
            ghostBulge={ghost}
            brow={brow}
            mouth={mouth}
            item="nightcap"
            hands={[[560, 1000], null]}
          />
          <g filter={st.propFilter}>
            <WobblyRect x={-20} y={900} w={W + 40} h={260} t={t} seed={7} fill="url(#hatchLight)" />
          </g>
        </svg>
      </AbsoluteFill>
      <Sequence from={30} durationInFrames={200} layout="none">
        <NarratorText text="Muscles you don't use start to leave." duration={200} />
      </Sequence>
    </>
  );
};

// ============ Scene 6: slipping (MONTHS 4–6) ============
const SlippingScene: React.FC = () => {
  const t = useT();
  const m = ip(t, [0, 480], [0.6, 0.42]);
  const s = ip(t, [0, 480], [1.25, 1.6]);
  const bt = blanketTop(m);
  const reach = ip(t, [40, 130], [0, 1], ease);
  const flop = ip(t, [132, 146], [0, 1], Easing.in(Easing.quad));
  const rest: Pt = [770, bt + 10];
  const target: Pt = [735, 795];
  let front = lerpPt(rest, target, reach);
  front = [front[0] + shake(t, 3 * reach), front[1] + shake(t, 3 * reach, 2)];
  if (flop > 0) front = lerpPt(front, [775, bt + 14], flop);
  const brow = t < 130 ? ip(t, [30, 120], [0.2, 0.7]) : 0.6;
  const mouth = t < 130 ? -0.1 : -0.35;
  const pos = shadowTextPos(1060, s, "Stay. It's warm here.");
  return (
    <>
      <Room
        t={t}
        seasonT={ip(t, [0, 480], [1.5, 2.3])}
        sunUp={ip(t, [0, 480], [0.9, 0.5])}
        lamp={1}
        dark={ip(t, [0, 480], [0.1, 0.3])}
        plates={14}
        remote
        sink={12}
        sinkX={1060}
        shadow={<ShadowOnBed t={t} s={s} hipX={1060} />}
      >
        <HeroInBed t={t} muscle={m} brow={brow} mouth={mouth} hands={[[735, bt + 10], front]} />
      </Room>
      <Sequence from={220} durationInFrames={170} layout="none">
        <ShadowText text="Stay. It's warm here." x={pos.x} y={pos.y} duration={170} />
      </Sequence>
    </>
  );
};

// ============ Scene 7: the cup (MONTH 7) ============
const CUP_HOME: Pt = [440, 725];
const CupScene: React.FC = () => {
  const t = useT();
  const m = 0.33;
  const s = 1.8;
  const bt = blanketTop(m);
  const rest: Pt = [770, bt + 10];
  const grip: Pt = [CUP_HOME[0], CUP_HOME[1] - 40];
  const lifted: Pt = [720, 520];
  const toCup = ip(t, [30, 100], [0, 1], ease);
  const lift = ip(t, [100, 190], [0, 1], ease);
  const putBack = ip(t, [245, 300], [0, 1], ease);
  const home = ip(t, [305, 345], [0, 1], ease);
  const shakeAmt = t < 100 ? 2 * toCup : t < 245 ? ip(t, [100, 190, 230], [2, 7, 12]) : ip(t, [245, 300], [12, 3]);
  let hand: Pt;
  if (t < 100) hand = lerpPt(rest, grip, toCup);
  else if (t < 245) hand = lerpPt(grip, lifted, lift);
  else if (t < 305) hand = lerpPt(lifted, grip, putBack);
  else hand = lerpPt(grip, rest, home);
  if (t >= 100 && t < 305) hand = [hand[0], hand[1] - Math.sin((t < 245 ? lift : putBack) * Math.PI) * 150];
  const shaken: Pt = [hand[0] + shake(t, shakeAmt), hand[1] + shake(t, shakeAmt, 3)];
  const holding = t >= 100 && t < 305;
  const cup: Pt = holding ? [shaken[0], shaken[1] + 40] : CUP_HOME;
  const brow = ip(t, [0, 40, 200, 240], [0.4, -0.2, 0.3, 0.95]);
  const mouth = ip(t, [0, 200, 240], [-0.1, -0.2, -0.6]);
  const push = ip(t, [40, 340], [1, 1.15], ease);
  const pos = shadowTextPos(1060, s, "See? Too hard.");
  return (
    <PushIn k={push} ox={560} oy={620}>
      <Room t={t} seasonT={2.6} sunUp={0.4} lamp={1} dark={0.3} plates={14} remote sink={14} sinkX={1060} shadow={<ShadowOnBed t={t} s={s} hipX={1060} />}>
        <HeroInBed t={t} muscle={m} brow={brow} mouth={mouth} hands={[[735, bt + 10], shaken]} />
        <Glass x={cup[0]} y={cup[1]} t={t} slosh={holding ? shakeAmt / 6 : 0} tilt={holding ? shake(t, shakeAmt * 0.6, 5) : 0} />
      </Room>
      <Sequence from={250} durationInFrames={108} layout="none">
        <ShadowText text="See? Too hard." x={pos.x} y={pos.y} duration={108} />
      </Sequence>
    </PushIn>
  );
};

// ============ Scene 8: winter (MONTHS 8–9) ============
const WinterScene: React.FC = () => {
  const t = useT();
  const m = ip(t, [0, 360], [0.25, 0.18]);
  const s = ip(t, [0, 360], [2.0, 2.2]);
  const lean = ip(t, [0, 360], [-6, -14]);
  const push = ip(t, [0, 360], [1, 1.06], ease);
  const pos = shadowTextPos(1060, s, "Nothing out there needs you.");
  return (
    <PushIn k={push} ox={800} oy={600}>
      <Room t={t} seasonT={3} night={0.75} sunUp={0.2} lamp={1} dark={0.6} plates={14} remote sink={16} sinkX={1060} shadow={<ShadowOnBed t={t} s={s} hipX={1060} rot={lean} />}>
        <HeroInBed t={t} muscle={m} brow={0.75} mouth={-0.4} blanketFrom={HIP_X - 100 * S} />
      </Room>
      <Sequence from={90} durationInFrames={220} layout="none">
        <ShadowText text="Nothing out there needs you." x={pos.x} y={pos.y} duration={220} />
      </Sequence>
    </PushIn>
  );
};

// ============ Scene 9: the low point (MONTH 10) ============
const FLICKER = [20, 21, 22, 26, 27, 33, 34, 200, 201, 204];
const LowPoint: React.FC = () => {
  const t = useT();
  const m = 0.12;
  const s = 2.3;
  const lamp = FLICKER.includes(t) ? 0.15 : 1;
  const tryUp = ip(t, [60, 110], [0, 1], ease);
  const flop = ip(t, [124, 134], [0, 1], Easing.in(Easing.quad));
  const rot = -90 + 28 * tryUp * (1 - flop) + (t > 60 && t < 124 ? shake(t, 1.5) : 0);
  const squash = ip(t, [134, 138, 148], [1, 0.85, 1]);
  const straining = t >= 60 && t < 124;
  const brow = straining ? -0.4 : t < 60 ? 0.7 : 1;
  const mouth = straining ? -0.5 : t < 60 ? -0.3 : -0.65;
  const headPt: Pt = [lerp(646, 690, tryUp * (1 - flop)), lerp(HIP_LIE, 610, tryUp * (1 - flop))];
  const pos = shadowTextPos(1060, s, "You can't even stand.");
  return (
    <>
      <Room t={t} seasonT={3.3} night={1} sunUp={0} lamp={lamp} dark={0.75} plates={14} remote sink={18} sinkX={1060} shadow={<ShadowOnBed t={t} s={s} hipX={1060} rot={-18} />}>
        <HeroInBed
          t={t}
          muscle={m}
          rot={rot}
          brow={brow}
          mouth={mouth}
          squash={squash}
          hands={
            straining
              ? [
                  [700, BED.top - 2],
                  [760, BED.top - 2],
                ]
              : undefined
          }
        />
        <Sweat x={headPt[0]} y={headPt[1] - 60} t={t} amount={straining ? 1 : 0} />
      </Room>
      <Sequence from={160} durationInFrames={135} layout="none">
        <ShadowText text="You can't even stand." x={pos.x} y={pos.y} duration={135} />
      </Sequence>
    </>
  );
};

// ============ Scene 10: the light comes back (MONTH 11) ============
const LightScene: React.FC = () => {
  const t = useT();
  const m = 0.13;
  const lampOn = t < 285 ? 1 : 0;
  const night = ip(t, [0, 200], [1, 0.15]);
  const beamI = ip(t, [30, 80], [0, 1]);
  const beamTarget = lerpPt([1150, 930], [FACE[0] - 10, FACE[1] + 10], ip(t, [40, 170], [0, 1], ease));
  const headRot = ip(t, [150, 190], [0, 30], ease);
  const brow = t < 190 ? 0.8 : t < 230 ? ip(t, [190, 212], [0.8, 0.05]) : ip(t, [230, 250], [0.05, -0.65]);
  const mouth = t < 190 ? -0.3 : t < 230 ? 0.1 : -0.1;
  const reach = ip(t, [250, 282, 290, 322], [0, 1, 1, 0], ease);
  const bt = blanketTop(m);
  const flinch = t >= 286 && t < 300 ? shake(t, 6) : 0;
  const s = ip(t, [286, 330], [2.3, 1.8], easeOut);
  const rot = ip(t, [286, 330], [-18, -5]);
  const dark = Math.max(ip(t, [0, 250], [0.75, 0.3]), 0) - (lampOn ? 0 : 0.1);
  return (
    <>
      <Room
        t={t}
        seasonT={3.7}
        night={night}
        sunUp={ip(t, [0, 220], [0, 0.8])}
        lamp={lampOn}
        dark={dark}
        beam={{ target: beamTarget, intensity: beamI }}
        bird={ip(t, [80, 140], [0, 1]) - (t < 80 ? 1 : 0)}
        plates={14}
        remote
        sink={18}
        sinkX={1060}
        shadow={<ShadowOnBed t={t} s={s} hipX={1060} rot={rot} jitter={flinch} />}
      >
        <HeroInBed
          t={t}
          muscle={m}
          brow={brow}
          mouth={mouth}
          headRot={headRot}
          hands={reach > 0 ? [[735, bt + 10], lerpPt([770, bt + 10], LAMP.switch, reach)] : undefined}
        />
      </Room>
      <Sequence from={15} durationInFrames={140} layout="none">
        <NarratorText text="Then one morning, the light came back." duration={140} />
      </Sequence>
    </>
  );
};

// ============ Scene 11: RISE (MONTH 12) ============
const STEPS = [
  { at: 360, from: 1215, to: 1275 },
  { at: 398, from: 1275, to: 1335 },
  { at: 452, from: 1335, to: 1405 },
];
const STEP_DUR = 22;
const RiseScene: React.FC = () => {
  const t = useT();
  const m = 0.16;
  const beam = { target: [1440, 620] as Pt, intensity: 0.9 };

  // ---- the Shadow: on the bed, then jumps to the pillow, shrinks and fades
  const onPillow = t >= 150;
  const sBed = ip(t, [0, 90], [1.8, 1.5], easeOut);
  const stepCount = STEPS.filter((s) => t >= s.at + STEP_DUR).length;
  const sPillow = ip(t, [150, 300, 330], [1.45, 1.45, 1.2]) - stepCount * 0.22;
  const shadowOp = onPillow ? ip(t, [150, 162], [0, 1]) * ip(t, [480, 530], [1, 0]) : ip(t, [138, 150], [1, 0]);

  // ---- the hero
  const sitUp = ip(t, [10, 90], [0, 1], ease);
  const hop = (a: number) => ip(t, [a, a + 26], [0, 1], ease);
  const hops = [140, 172, 204];
  const hopX = [820, 930, 1040, 1150];
  const hopIdx = hops.filter((h) => t >= h).length - 1;
  let hipX = 820;
  let hopLift = 0;
  if (t < hops[0]) hipX = lerp(HIP_X, 820, sitUp);
  else {
    const h = hop(hops[hopIdx]);
    hipX = lerp(hopX[hopIdx], hopX[hopIdx + 1], h);
    hopLift = Math.sin(h * Math.PI) * 14;
  }
  const sitHipY = BED.top - 4;
  const hipY = lerp(HIP_LIE, sitHipY, sitUp) - hopLift;
  const rot = -90 * (1 - sitUp) + (t > 10 && t < 90 ? shake(t, 1.5) : 0);
  const swing = ip(t, [235, 268], [0, 1], ease);
  const standing = t >= 300;
  const strain = (t > 10 && t < 90) || (t > 270 && t < 330);

  let hero: React.ReactNode;
  let headPt: Pt = [hipX + 10, hipY - 150];
  if (!standing) {
    const straight: [Pt, Pt] = [
      [hipX + 88, sitHipY - 2 - hopLift * 0.5],
      [hipX + 104, sitHipY - hopLift * 0.5],
    ];
    const lyingFeet: [Pt, Pt] = [
      [hipX + 90, hipY - 10],
      [hipX + 92, hipY + 10],
    ];
    const floorFeet: [Pt, Pt] = [
      [1205, GROUND],
      [1238, GROUND],
    ];
    const feet: [Pt, Pt] =
      t < 235
        ? [lerpPt(lyingFeet[0], straight[0], sitUp), lerpPt(lyingFeet[1], straight[1], sitUp)]
        : [lerpPt(straight[0], floorFeet[0], swing), lerpPt(straight[1], floorFeet[1], swing)];
    const grab = ip(t, [270, 290], [0, 1], ease);
    const pushHands: [Pt, Pt] = [
      [hipX - 40, BED.top - 2],
      [hipX + 30, BED.top - 2],
    ];
    const hands: [Pt, Pt] = [pushHands[0], lerpPt(pushHands[1], [BED.x1 + 4, BED.top - 10], grab)];
    const rising = ip(t, [285, 300], [0, 1]);
    hero = (
      <HeroInBed
        t={t}
        muscle={m}
        pose={t < 235 ? "lie" : "sit"}
        rot={rot}
        hipX={hipX}
        hipY={hipY - rising * 6}
        feet={feet}
        hands={hands}
        brow={strain ? -0.5 : -0.3}
        mouth={strain ? -0.5 : -0.1}
        blanketOff={ip(t, [96, 136], [0, 1], ease)}
        blanketOpacity={ip(t, [120, 140], [1, 0])}
      />
    );
    headPt = [hipX + 10, hipY - 150];
  } else {
    // standing, wobbling, then three steps
    const active = STEPS.find((s) => t >= s.at && t < s.at + STEP_DUR);
    let x = 1215;
    for (const s of STEPS) if (t >= s.at + STEP_DUR) x = s.to;
    let pose: Pose = "wobble";
    let walkPhase = 0;
    if (active) {
      const k = (t - active.at) / STEP_DUR;
      x = lerp(active.from, active.to, ease(k));
      pose = "walk";
      walkPhase = k * Math.PI;
    }
    const stumble = ip(t, [415, 425, 440, 450], [0, 1, 1, 0], ease);
    const lean = stumble * 14 + shake(t, stumble * 2);
    const standSquash = ip(t, [300, 305, 316], [0.9, 1.05, 1]);
    const landing = STEPS.map((s) => s.at + STEP_DUR).filter((f) => t >= f).pop() ?? -100;
    const stepSquash = 1 - 0.07 * Math.exp(-(t - landing) / 3) * (t >= landing ? 1 : 0);
    const proud = t >= 474;
    const holdPost = t < 330;
    hero = (
      <Character
        x={x}
        y={GROUND}
        t={t}
        pose={pose}
        walkPhase={walkPhase}
        wobble={proud ? 0.25 : 1}
        scale={S}
        muscle={m}
        rot={lean}
        squash={standSquash * stepSquash}
        item="nightcap"
        brow={proud ? ip(t, [474, 494], [-0.4, 0.25]) : stumble > 0.3 ? 0.8 : -0.45}
        mouth={proud ? ip(t, [480, 500], [-0.1, 0.75]) : stumble > 0.3 ? -0.5 : -0.2}
        headRot={proud ? ip(t, [474, 500], [0, -12], ease) : 0}
        hands={holdPost ? [null, [BED.x1 + 4, BED.top - 10]] : undefined}
      />
    );
    headPt = [x + 10, GROUND - 250];
  }

  const push = ip(t, [430, 540], [1, 1.08], ease);
  const textPos = shadowTextPos(1060, sBed);
  return (
    <PushIn k={push} ox={1400} oy={600}>
      <Room
        t={t}
        seasonT={4}
        sunUp={1}
        lamp={0}
        dark={0.08}
        beam={beam}
        plates={14}
        remote
        sink={onPillow ? 0 : 14 * shadowOp}
        sinkX={1060}
        sink2={standing ? 0 : 10}
        sink2X={hipX}
      >
        {onPillow ? (
          <ShadowOnBed t={t} s={Math.max(0.45, sPillow)} hipX={600} facing={1} opacity={shadowOp} />
        ) : (
          <ShadowOnBed t={t} s={sBed} hipX={1060} opacity={shadowOp} />
        )}
        {hero}
        <Sweat x={headPt[0]} y={headPt[1]} t={t} amount={strain ? 1 : 0} />
      </Room>
      <Sequence from={40} durationInFrames={95} layout="none">
        <div style={{ position: "absolute", left: textPos.x, top: textPos.y, scale: 0.6, transformOrigin: "0 0" }}>
          <ShadowText text="Why get up?" x={0} y={0} duration={95} />
        </div>
      </Sequence>
      {STEPS.map((s, i) => (
        <Sequence key={i} from={s.at + STEP_DUR} durationInFrames={16} layout="none">
          <RepCounter text={`STEP x${i + 1}`} x={s.to - 110} y={GROUND - 600} />
        </Sequence>
      ))}
    </PushIn>
  );
};

// ---------------- progress counter ----------------
const MonthCounter: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let cur = MONTHS[0];
  for (const m of MONTHS) if (f >= m[0]) cur = m;
  const k = cur[0] === 0 ? 1 : spring({ frame: f - cur[0], fps, config: { damping: 8, stiffness: 220 } });
  const sc = 1.5 - 0.5 * k;
  return (
    <div
      style={{
        position: "absolute",
        top: BAR + 24,
        left: 48,
        fontFamily: st.font,
        fontWeight: st.fontWeight,
        fontSize: 34 * st.textScale,
        letterSpacing: 3,
        color: st.textColor,
        opacity: 0.85,
        scale: `${sc * (1 + (1 - k) * 0.15)} ${sc * (1 - (1 - k) * 0.15)}`,
        transformOrigin: "0 50%",
      }}
    >
      MONTH {cur[1]}
    </div>
  );
};

// ---------------- sound design ----------------
const WORD = "RISE";
const droneVolume = (abs: number) =>
  interpolate(
    abs,
    [0, S4.from, S6.from, S8.from, S9.from, S9.from + 200, S10.from + 150, S10.from + 300, S11.from],
    [0.12, 0.15, 0.25, 0.38, 0.5, 0.55, 0.3, 0.1, 0],
    clamp,
  );

const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const a = (from: number, name: string, volume = 1, label?: string) => (
    <Audio key={`${name}-${from}`} name={label ?? name} from={from} src={sfx(name)} volume={volume} />
  );
  const droneStarts = Array.from({ length: Math.ceil(S11.from / 300) }, (_, i) => i * 300);
  const warmStarts = [S10.from + 160, S10.from + 340, S11.from + 160, S11.from + 340, TITLE.from + 120];
  const montageCuts = Array.from({ length: 11 }, (_, i) => S3.from + (i + 1) * 30);
  const montageLamp = [1, 3, 5, 7, 9, 11].map((i) => S3.from + i * 30 + 2);
  const snackCrunch = [2, 5, 8, 11].flatMap((i) => [S3.from + i * 30 + 9, S3.from + i * 30 + 27]);
  return (
    <>
      {droneStarts.map((s) => (
        <Audio
          key={`drone-${s}`}
          name="Drone"
          from={s}
          src={sfx("drone")}
          durationInFrames={360}
          volume={(f) => droneVolume(s + f)}
        />
      ))}
      {warmStarts.map((s) => (
        <Audio key={`warm-${s}`} name="Warm hope" from={s} src={sfx("warm")} durationInFrames={240} volume={s >= TITLE.from ? 0.25 : 0.35} />
      ))}
      {MONTHS.slice(1).map(([f]) => a(f, "pop", 0.45, "Month pop"))}

      {/* Scene 1 */}
      {a(S1.from + 30, "pop", 0.5, "Flex")}
      {[95, 125, 150, 168].map((f) => a(S1.from + f - 2, "whoosh", 0.15, "Look"))}
      {a(S1.from + 168, "whoosh", 0.5, "Flop whoosh")}
      {a(S1.from + 197, "creak", 0.8, "Bed creak")}
      {a(S1.from + 205, "whoosh", 0.25, "Blanket")}
      {a(S1.from + 268, "click", 0.8, "Lamp on")}

      {/* Scene 2 */}
      {a(S2.from + 44, "pop", 0.6, "Cap on")}
      {a(S2.from + 232, "click", 0.35, "Crunch")}
      {a(S2.from + 240, "click", 0.3, "Crunch")}
      {a(S2.from + 249, "click", 0.3, "Crunch")}

      {/* Scene 3 */}
      {montageCuts.map((f) => a(f, "tick", 0.5, "Montage cut"))}
      {montageLamp.map((f) => a(f, "click", 0.3, "Night lamp"))}
      {snackCrunch.map((f) => a(f, "click", 0.25, "Crunch"))}
      {Object.keys(MONTAGE_POPS).map((i) => a(S3.from + Number(i) * 30 + 6, "pop", 0.7, "Plates pop"))}

      {/* Scene 4 */}
      {a(S4.from + 64, "whoosh", 0.7, "Shadow whoosh")}
      {a(S4.from + 76, "creak", 0.6, "Shadow sits")}
      {a(S4.from + 238, "whoosh", 0.15, "Shrug")}

      {/* Scene 5 */}
      {a(S5.from - 4, "whoosh", 0.35, "Cut to arm")}
      {a(S5.from + 32, "pop", 0.35, "Tiny bicep")}

      {/* Scene 6 */}
      {a(S6.from + 40, "creak", 0.35, "Reach creak")}
      {a(S6.from + 144, "step", 0.6, "Arm flops")}
      {a(S6.from + 146, "creak", 0.3, "Flop creak")}

      {/* Scene 7 */}
      {a(S7.from + 98, "click", 0.4, "Grab glass")}
      {[130, 168, 200, 222, 262].map((f) => a(S7.from + f, "slosh", 0.6, "Slosh"))}
      {a(S7.from + 300, "click", 0.55, "Glass down")}

      {/* Scene 8 */}
      {a(S8.from, "whoosh", 0.3, "Shadow grows")}

      {/* Scene 9 */}
      {a(S9.from + 20, "flicker", 0.6, "Lamp flicker")}
      {a(S9.from + 200, "flicker", 0.5, "Lamp flicker")}
      {a(S9.from + 62, "creak", 0.6, "Try to sit")}
      {a(S9.from + 132, "creak", 0.8, "Flop back")}
      {a(S9.from + 134, "step", 0.7, "Flop thump")}

      {/* Scene 10 */}
      {a(S10.from + 92, "chirp", 0.6, "Bird")}
      {a(S10.from + 122, "chirp", 0.5, "Bird")}
      {a(S10.from + 150, "creak", 0.3, "Turns head")}
      {a(S10.from + 285, "click", 0.9, "Lamp off")}
      {a(S10.from + 286, "whoosh", 0.5, "Shadow flinch")}

      {/* Scene 11 */}
      {a(S11.from + 12, "creak", 0.7, "Sit up")}
      {a(S11.from + 60, "creak", 0.5, "Sit up")}
      {a(S11.from + 98, "whoosh", 0.45, "Blanket off")}
      {a(S11.from + 140, "whoosh", 0.5, "Shadow moves")}
      {[140, 172, 204].map((f) => a(S11.from + f + 4, "creak", 0.5, "Scoot"))}
      {a(S11.from + 266, "step", 0.6, "Feet on floor")}
      {a(S11.from + 268, "step", 0.5, "Feet on floor")}
      {a(S11.from + 290, "click", 0.4, "Grab post")}
      {a(S11.from + 296, "creak", 0.7, "Stand up")}
      {STEPS.map((s) => a(S11.from + s.at + STEP_DUR, "step", 0.9, "Step"))}
      {STEPS.map((s) => a(S11.from + s.at + STEP_DUR, "pop", 0.6, "Step pop"))}
      {a(S11.from + 414, "whoosh", 0.4, "Stumble")}
      {a(S11.from + 440, "step", 0.6, "Catch")}
      {a(S11.from + 470, "chirp", 0.5, "Bird")}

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
      <Sequence name="1 The choice" from={S1.from} durationInFrames={S1.dur}>
        <ChoiceScene />
      </Sequence>
      <Sequence name="2 Holiday" from={S2.from} durationInFrames={S2.dur}>
        <HolidayScene />
      </Sequence>
      <Sequence name="3 Montage" from={S3.from} durationInFrames={S3.dur}>
        <MontageScene />
      </Sequence>
      <Sequence name="4 The Shadow arrives" from={S4.from} durationInFrames={S4.dur}>
        <ShadowArrives />
      </Sequence>
      <Sequence name="5 The arm" from={S5.from} durationInFrames={S5.dur}>
        <ArmCloseUp />
      </Sequence>
      <Sequence name="6 Slipping" from={S6.from} durationInFrames={S6.dur}>
        <SlippingScene />
      </Sequence>
      <Sequence name="7 The cup" from={S7.from} durationInFrames={S7.dur}>
        <CupScene />
      </Sequence>
      <Sequence name="8 Winter" from={S8.from} durationInFrames={S8.dur}>
        <WinterScene />
      </Sequence>
      <Sequence name="9 Low point" from={S9.from} durationInFrames={S9.dur}>
        <LowPoint />
      </Sequence>
      <Sequence name="10 The light" from={S10.from} durationInFrames={S10.dur}>
        <LightScene />
      </Sequence>
      <Sequence name="11 Rise" from={S11.from} durationInFrames={S11.dur}>
        <RiseScene />
      </Sequence>
      <Sequence name="Title card" from={TITLE.from} durationInFrames={TITLE.dur}>
        <TitleCard word={WORD} line1="Muscles forget fast. They remember, too." line2="You'll be back." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <MonthCounter />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const YearInBed: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
