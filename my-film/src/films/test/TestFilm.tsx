import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Character } from "../../components/Character";
import {
  DayCounter,
  Flash,
  Letterbox,
  NarratorText,
  RepCounter,
  ShadowText,
  SpeedLines,
  TitleCard,
  titleCardLetterFrames,
  titleCardUnderlineFrame,
} from "../../components/Overlays";
import { CityScroll, Defs, Floor, Glow, StreetLamp } from "../../components/Scenery";
import { C, GROUND, H, W } from "../../components/theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);

// ---------------- timeline (frames @ 30fps) ----------------
const STREET = { from: 0, dur: 150 };
const RUN = { from: 150, dur: 42 };
const SLAM = { from: 192, dur: 18 };
const TITLE = { from: 210, dur: 90 };
const TITLE_SPEED = 0.25; // compressed title card, test only
const REPS = [100, 116, 132]; // frames where each squat completes (absolute)

// ---------------- Scene 1: street lamp, squats, the Shadow ----------------
const StreetScene: React.FC = () => {
  const t = useCurrentFrame();
  // lamp flickers on at frame 10
  const flicker = [0, 1, 0, 1, 0.3, 1];
  const lampOn = t < 10 ? 0 : t < 16 ? flicker[t - 10] : 1;

  // squat amount: bell curve around each rep
  const squat = REPS.reduce((s, r) => {
    const local = t - (r - 14);
    return local >= 0 && local <= 14 ? Math.max(s, Math.sin((local / 14) * Math.PI)) : s;
  }, 0);
  const pose = t >= REPS[0] - 14 && t <= REPS[2] + 2 ? "squat" : "idle";

  // Shadow appears at 118, grows slowly
  const shadowIn = interpolate(t, [118, 134], [0, 1], clamp);
  const shadowScale = interpolate(t, [118, 150], [1.5, 1.65], clamp);

  // brows: worried at first, then determined once the Shadow speaks
  const brow = interpolate(t, [0, 60, 135, 145], [0.8, 0.5, 0.5, -0.7], clamp);
  const mouth = interpolate(t, [135, 145], [-0.3, -0.1], clamp);

  // slow push-in on the emotional moment
  const push = interpolate(t, [110, 150], [1, 1.08], { ...clamp, easing: Easing.inOut(Easing.quad) });

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ scale: push, transformOrigin: "900px 600px" }}>
        <svg width={W} height={H}>
          <Defs />
          <Floor />
          <StreetLamp x={1060} t={t} on={lampOn} id="lamp1" />
          <Character
            x={620}
            y={GROUND}
            t={t}
            shadow
            scale={shadowScale}
            opacity={shadowIn}
          />
          <Character x={960} y={GROUND} t={t} scale={1.3} pose={pose} squat={squat} brow={brow} mouth={mouth} />
        </svg>
        <Sequence from={118} durationInFrames={32} layout="none">
          <ShadowText text="You'll quit by Day 3." x={120} y={300} duration={32} />
        </Sequence>
      </AbsoluteFill>
      {REPS.map((r, i) => (
        <Sequence key={r} from={r} durationInFrames={16} layout="none">
          <RepCounter text={`x${i + 1}`} x={1160} y={480} />
        </Sequence>
      ))}
      <Sequence from={18} durationInFrames={75} layout="none">
        <NarratorText text="Day one. The lamp still works." duration={75} />
      </Sequence>
      <DayCounter day={1} />
    </AbsoluteFill>
  );
};

// ---------------- Scene 2: running, city scrolls ----------------
const RunScene: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={W} height={H}>
        <Defs />
        <Glow id="moon-glow" cx={1600} cy={220} r={380} color={C.moonLight} intensity={0.8} />
        <circle cx={1600} cy={220} r={48} fill="#E8EEFF" />
        <CityScroll offset={t * 26} t={t} />
        <Floor />
        <Character x={900} y={GROUND - Math.abs(Math.sin(t * 0.5)) * 10} t={t} pose="run" scale={1.3} brow={-0.7} item="scarf" />
      </svg>
      <Sequence from={4} durationInFrames={38} layout="none">
        <NarratorText text="He ran anyway." duration={38} />
      </Sequence>
      <DayCounter day={2} />
    </AbsoluteFill>
  );
};

// ---------------- Scene 3: jump + slam under a spotlight ----------------
const SlamScene: React.FC = () => {
  const t = useCurrentFrame();
  const land = 9;
  const height = t < land ? Math.sin((t / land) * Math.PI * 0.5 + Math.PI * 0.5) * 220 : 0;
  const squash = t < land ? 1.15 : interpolate(t, [land, land + 3, land + 8], [0.65, 1.12, 1], clamp);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg width={W} height={H}>
        <Defs />
        <defs>
          <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <path d={`M 900 60 L 1020 60 L 1260 ${GROUND} L 660 ${GROUND} Z`} fill="url(#spot)" />
        <ellipse cx={960} cy={GROUND} rx={300} ry={24} fill="#fff" opacity={0.12} />
        <Floor />
        <Character
          x={960}
          y={GROUND - height}
          t={t}
          scale={1.3}
          pose={t < land ? "jump" : "idle"}
          squash={squash}
          brow={-0.9}
          mouth={-0.2}
          item="scarf"
        />
      </svg>
      <Sequence from={land} durationInFrames={9} layout="none">
        <SpeedLines cx={960} cy={GROUND - 120} />
        <Flash />
      </Sequence>
      <DayCounter day={2} />
    </AbsoluteFill>
  );
};

// ---------------- sound design ----------------
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const steps = Array.from({ length: Math.floor(RUN.dur / 8) }, (_, i) => RUN.from + 4 + i * 8);
  const word = "TEST";
  return (
    <>
      <Audio name="Drone" src={sfx("drone")} volume={0.35} durationInFrames={TITLE.from + 30} />
      <Audio name="Lamp click" from={10} src={sfx("click")} />
      {REPS.map((r) => (
        <Audio key={r} name="Rep pop" from={r} src={sfx("pop")} volume={0.8} />
      ))}
      <Audio name="Shadow whoosh" from={114} src={sfx("whoosh")} volume={0.7} />
      <Audio name="Cut whoosh" from={RUN.from - 6} src={sfx("whoosh")} volume={0.4} />
      {steps.map((s) => (
        <Audio key={s} name="Step" from={s} src={sfx("step")} volume={0.7} />
      ))}
      <Audio name="Jump whoosh" from={SLAM.from} src={sfx("whoosh")} volume={0.5} />
      <Audio name="Slam hit" from={SLAM.from + 9} src={sfx("hit")} volume={0.6} />
      {titleCardLetterFrames(word, TITLE_SPEED).map((f) => (
        <Audio key={f} name="Type tick" from={TITLE.from + f} src={sfx("tick")} />
      ))}
      <Audio
        name="Title chime"
        from={TITLE.from + titleCardUnderlineFrame(word, TITLE_SPEED)}
        src={sfx("chime")}
        volume={0.7}
        durationInFrames={2 * fps}
      />
    </>
  );
};

export const TestFilm: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence name="Street" from={STREET.from} durationInFrames={STREET.dur}>
        <StreetScene />
      </Sequence>
      <Sequence name="Run" from={RUN.from} durationInFrames={RUN.dur}>
        <RunScene />
      </Sequence>
      <Sequence name="Slam" from={SLAM.from} durationInFrames={SLAM.dur}>
        <SlamScene />
      </Sequence>
      <Sequence name="Title card" from={TITLE.from} durationInFrames={TITLE.dur}>
        <TitleCard word="TEST" line1="Every story starts on Day 1." line2="See you there." speed={TITLE_SPEED} />
      </Sequence>
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};
