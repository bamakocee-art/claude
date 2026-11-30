import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BAR, C, FONT, H, W } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Letterbox: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 0, left: 0, width: W, height: BAR, background: "#000" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, width: W, height: BAR, background: "#000" }} />
  </AbsoluteFill>
);

export const DayCounter: React.FC<{ day: number }> = ({ day }) => (
  <div
    style={{
      position: "absolute",
      top: BAR + 24,
      left: 48,
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 34,
      letterSpacing: 3,
      color: C.white,
      opacity: 0.85,
    }}
  >
    DAY {day}
  </div>
);

// Small white line, top centre, fades in and out over its Sequence.
export const NarratorText: React.FC<{ text: string; duration: number }> = ({ text, duration }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: BAR + 28,
        width: W,
        textAlign: "center",
        fontFamily: FONT,
        fontSize: 40,
        color: C.white,
        opacity: interpolate(frame, [0, 12, duration - 12, duration], [0, 1, 1, 0], clamp),
        translate: `0px ${interpolate(frame, [0, 12], [8, 0], clamp)}px`,
      }}
    >
      {text}
    </div>
  );
};

// Violet line that appears beside the Shadow.
export const ShadowText: React.FC<{ text: string; x: number; y: number; duration: number }> = ({
  text,
  x,
  y,
  duration,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 44,
        color: C.accent,
        textShadow: `0 0 18px ${C.accent}`,
        opacity: interpolate(frame, [0, 10, duration - 10, duration], [0, 1, 1, 0], clamp),
        translate: `${interpolate(frame, [0, 14], [-10, 0], clamp)}px 0px`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

// Pops on screen with squash & stretch.
export const RepCounter: React.FC<{ text: string; x: number; y: number }> = ({ text, x, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 8, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 72,
        color: C.white,
        scale: `${s * (1 + (1 - s) * 0.3)} ${s * (1 - (1 - s) * 0.3)}`,
        opacity: interpolate(frame, [10, 15], [1, 0], clamp),
        translate: `0px ${interpolate(frame, [0, 15], [0, -30], clamp)}px`,
        textShadow: "0 0 20px rgba(255,255,255,0.4)",
      }}
    >
      {text}
    </div>
  );
};

export const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{ background: "#fff", opacity: interpolate(frame, [0, 1, 5], [0.9, 0.7, 0], clamp) }}
    />
  );
};

// Radial speed lines around a point.
export const SpeedLines: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 3, 12], [0, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        {Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * Math.PI * 2 + ((i * 7) % 5) * 0.03;
          const r0 = 260 + ((i * 53 + frame * 37) % 140);
          const r1 = r0 + 300 + ((i * 31) % 300);
          return (
            <line
              key={i}
              x1={cx + Math.cos(a) * r0}
              y1={cy + Math.sin(a) * r0}
              x2={cx + Math.cos(a) * r1}
              y2={cy + Math.sin(a) * r1}
              stroke="#fff"
              strokeWidth={2 + (i % 3) * 2}
              opacity={fade * 0.8}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// End title card. Default timing = the channel's 12 second card (360 frames).
// `speed` < 1 compresses it (used only for short tests).
export const TitleCard: React.FC<{
  word: string;
  line1: string;
  line2: string;
  speed?: number;
}> = ({ word, line1, line2, speed = 1 }) => {
  const raw = useCurrentFrame();
  const frame = raw / speed;
  const typeStart = 20;
  const perLetter = 8;
  const typed = Math.max(0, Math.min(word.length, Math.floor((frame - typeStart) / perLetter) + 1));
  const typeEnd = typeStart + word.length * perLetter;
  const underline = interpolate(frame, [typeEnd + 5, typeEnd + 35], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const l1 = interpolate(frame, [typeEnd + 60, typeEnd + 80], [0, 1], clamp);
  const l2 = interpolate(frame, [typeEnd + 110, typeEnd + 130], [0, 1], clamp);
  const fadeOut = interpolate(frame, [300, 355], [1, 0], clamp);

  const wavePath = Array.from({ length: 61 }, (_, i) => {
    const x = (i / 60) * 640;
    const y = 18 + Math.sin(i * 0.5 + raw * 0.25) * 7;
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: fadeOut, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 200,
            color: C.white,
            letterSpacing: 16,
            height: 230,
          }}
        >
          {word.slice(0, typed)}
          <span style={{ opacity: typed < word.length && Math.floor(raw / 8) % 2 === 0 ? 1 : 0 }}>|</span>
        </div>
        <svg width={640} height={40} style={{ overflow: "visible" }}>
          <path
            d={wavePath}
            stroke={C.accent}
            strokeWidth={8}
            fill="none"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - underline}
            style={{ filter: `drop-shadow(0 0 10px ${C.accent})` }}
          />
        </svg>
        <div style={{ fontFamily: FONT, fontSize: 48, color: C.white, marginTop: 50, opacity: l1 }}>
          {line1}
        </div>
        <div
          style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.accent, marginTop: 18, opacity: l2 }}
        >
          {line2}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Frame number (in title-card frames) at which each letter types, for syncing tick sounds.
export const titleCardLetterFrames = (word: string, speed = 1) =>
  Array.from(word, (_, i) => Math.round((20 + i * 8) * speed));
export const titleCardUnderlineFrame = (word: string, speed = 1) =>
  Math.round((20 + word.length * 8 + 5) * speed);
