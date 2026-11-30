import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useVideoConfig } from "remotion";
import { useArtStyle, useT } from "../styles/StyleContext";
import { BAR, H, W } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Letterbox: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 0, left: 0, width: W, height: BAR, background: "#000" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, width: W, height: BAR, background: "#000" }} />
  </AbsoluteFill>
);

// Progress counter, e.g. DAY 3, YEAR 7, HOUR 12.
export const DayCounter: React.FC<{ day: number; label?: string }> = ({ day, label = "DAY" }) => {
  const st = useArtStyle();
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
      }}
    >
      {label} {day}
    </div>
  );
};

// Small line, top centre, fades in and out over its Sequence.
export const NarratorText: React.FC<{ text: string; duration: number }> = ({ text, duration }) => {
  const st = useArtStyle();
  const frame = useT();
  return (
    <div
      style={{
        position: "absolute",
        top: BAR + 28,
        width: W,
        textAlign: "center",
        fontFamily: st.font,
        fontSize: 40 * st.textScale,
        color: st.textColor,
        opacity: interpolate(frame, [0, 12, duration - 12, duration], [0, 1, 1, 0], clamp),
        translate: `0px ${interpolate(frame, [0, 12], [8, 0], clamp)}px`,
      }}
    >
      {text}
    </div>
  );
};

// Accent-coloured line that appears beside the Shadow.
export const ShadowText: React.FC<{ text: string; x: number; y: number; duration: number }> = ({
  text,
  x,
  y,
  duration,
}) => {
  const st = useArtStyle();
  const frame = useT();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: st.font,
        fontWeight: st.fontWeight,
        fontSize: 44 * st.textScale,
        color: st.accent,
        textShadow: st.textGlow ? `0 0 18px ${st.accent}` : undefined,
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
  const st = useArtStyle();
  const frame = useT();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 8, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: st.font,
        fontWeight: st.fontWeight,
        fontSize: 72 * st.textScale,
        color: st.textColor,
        scale: `${s * (1 + (1 - s) * 0.3)} ${s * (1 - (1 - s) * 0.3)}`,
        opacity: interpolate(frame, [10, 15], [1, 0], clamp),
        translate: `0px ${interpolate(frame, [0, 15], [0, -30], clamp)}px`,
        textShadow: st.textGlow ? "0 0 20px rgba(255,255,255,0.4)" : undefined,
      }}
    >
      {text}
    </div>
  );
};

export const Flash: React.FC = () => {
  const frame = useT();
  return (
    <AbsoluteFill
      style={{ background: "#fff", opacity: interpolate(frame, [0, 1, 5], [0.9, 0.7, 0], clamp) }}
    />
  );
};

// Radial speed lines around a point.
export const SpeedLines: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color }) => {
  const st = useArtStyle();
  const frame = useT();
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
              stroke={color ?? (st.titleBg === "#000" ? "#fff" : st.titleColor)}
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
  const st = useArtStyle();
  const raw = useT();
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
    <AbsoluteFill style={{ background: st.titleBg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: fadeOut, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
          style={{
            fontFamily: st.font,
            fontWeight: st.fontWeight,
            fontSize: 200 * st.textScale,
            color: st.titleColor,
            letterSpacing: 16,
            height: 230,
            display: "flex",
            alignItems: "center",
          }}
        >
          {word.slice(0, typed)}
          <span style={{ opacity: typed < word.length && Math.floor(raw / 8) % 2 === 0 ? 1 : 0 }}>|</span>
        </div>
        <svg width={640} height={40} style={{ overflow: "visible" }}>
          <path
            d={wavePath}
            stroke={st.accent}
            strokeWidth={8}
            fill="none"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - underline}
            style={{ filter: st.textGlow ? `drop-shadow(0 0 10px ${st.accent})` : undefined }}
          />
        </svg>
        <div style={{ fontFamily: st.font, fontSize: 48 * st.textScale, color: st.titleColor, marginTop: 50, opacity: l1 }}>
          {line1}
        </div>
        <div
          style={{
            fontFamily: st.font,
            fontWeight: st.fontWeight,
            fontSize: 40 * st.textScale,
            color: st.accent,
            marginTop: 18,
            opacity: l2,
          }}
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
