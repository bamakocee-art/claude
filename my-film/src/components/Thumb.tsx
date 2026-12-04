// Shared building blocks for YouTube thumbnails (1280x720 stills).
// Each thumbnail is drawn in the films' 1920x1080 space and scaled down.
import React from "react";
import { AbsoluteFill } from "remotion";
import { HouseStyle } from "../styles/styles";
import { useArtStyle } from "../styles/StyleContext";

export const PAPER = "#F3EEE3";
export const INK = "#2A2A2A";
export const RED = "#D6455D";
export const VIOLET = "#6A3FD1";

// 1920x1080 artboard scaled to fill the 1280x720 frame.
export const Thumb: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <HouseStyle>
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1920, height: 1080, scale: 2 / 3, transformOrigin: "0 0" }}>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <defs>
            {/* white "sticker" outline + soft drop shadow, for making a subject pop */}
            <filter id="sticker" x="-20%" y="-20%" width="140%" height="140%">
              <feMorphology in="SourceAlpha" operator="dilate" radius={7} result="fat" />
              <feFlood floodColor="#FFFFFF" />
              <feComposite in2="fat" operator="in" result="outline" />
              <feGaussianBlur in="fat" stdDeviation={8} result="blur" />
              <feOffset in="blur" dx={6} dy={8} result="shadowOff" />
              <feFlood floodColor="#000" floodOpacity={0.45} />
              <feComposite in2="shadowOff" operator="in" result="shadow" />
              <feMerge>
                <feMergeNode in="shadow" />
                <feMergeNode in="outline" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            {/* glows used by the channel thumbnail style */}
            <filter id="glowRed" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={10} result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glowWhite" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation={14} />
            </filter>
          </defs>
        </svg>
        {children}
        <Grain />
      </div>
    </AbsoluteFill>
  </HouseStyle>
);

const Grain: React.FC = () => {
  const st = useArtStyle();
  const Overlay = st.Overlay;
  return Overlay ? <Overlay t={0} /> : null;
};

// A window onto the scene: `w` wide, zoomed in on (ox, oy).
export const Panel: React.FC<{ x: number; w: number; zoom: number; ox: number; oy: number; children: React.ReactNode }> = ({
  x,
  w,
  zoom,
  ox,
  oy,
  children,
}) => (
  <div style={{ position: "absolute", left: x, top: 0, width: w, height: 1080, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        transformOrigin: "0 0",
        transform: `translate(${w / 2 - ox * zoom}px, ${540 - oy * zoom}px) scale(${zoom})`,
      }}
    >
      {children}
    </div>
  </div>
);

// Big hand-lettered thumbnail text with a paper outline and an ink drop shadow.
export const BigText: React.FC<{
  text: string;
  x: number;
  y: number;
  size: number;
  color?: string;
  rotate?: number;
  align?: "left" | "right";
}> = ({ text, x, y, size, color = INK, rotate = -3, align = "left" }) => {
  const st = useArtStyle();
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        ...(align === "left" ? { left: x } : { right: x }),
        fontFamily: st.font,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1,
        color,
        whiteSpace: "nowrap",
        rotate: `${rotate}deg`,
        WebkitTextStroke: `${size * 0.09}px ${PAPER}`,
        paintOrder: "stroke fill",
        textShadow: `${size * 0.04}px ${size * 0.05}px 0 ${INK}`,
        letterSpacing: size * 0.02,
      }}
    >
      {text}
    </div>
  );
};

// Radiating rays behind a subject (comic-book burst).
export const Burst: React.FC<{ cx: number; cy: number; r?: number; color: string; color2?: string; rays?: number; opacity?: number }> = ({
  cx,
  cy,
  r = 1400,
  color,
  color2 = "transparent",
  rays = 22,
  opacity = 0.85,
}) => (
  <g opacity={opacity}>
    {Array.from({ length: rays }, (_, i) => {
      const a0 = (i / rays) * Math.PI * 2;
      const a1 = ((i + 0.5) / rays) * Math.PI * 2;
      return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a0) * r},${cy + Math.sin(a0) * r} ${cx + Math.cos(a1) * r},${cy + Math.sin(a1) * r}`} fill={i % 2 ? color2 : color} />;
    })}
  </g>
);

// Thick hand-drawn arrow from `from` to `to`.
export const Arrow: React.FC<{ from: [number, number]; to: [number, number]; color?: string; width?: number }> = ({ from, to, color = RED, width = 26 }) => {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const head = width * 2.4;
  const mid: [number, number] = [(from[0] + to[0]) / 2 + Math.sin(a) * 40, (from[1] + to[1]) / 2 - Math.cos(a) * 40];
  const h1: [number, number] = [to[0] - Math.cos(a - 0.5) * head, to[1] - Math.sin(a - 0.5) * head];
  const h2: [number, number] = [to[0] - Math.cos(a + 0.5) * head, to[1] - Math.sin(a + 0.5) * head];
  return (
    <g>
      {[
        [INK, width + 12],
        [color, width],
      ].map(([c, w]) => (
        <g key={String(c)}>
          <path d={`M ${from[0]} ${from[1]} Q ${mid[0]} ${mid[1]} ${to[0]} ${to[1]}`} stroke={String(c)} strokeWidth={Number(w)} fill="none" strokeLinecap="round" />
          <path d={`M ${h1[0]} ${h1[1]} L ${to[0]} ${to[1]} L ${h2[0]} ${h2[1]}`} stroke={String(c)} strokeWidth={Number(w)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </g>
  );
};

// =====================================================================
// CHANNEL THUMBNAIL STYLE (see "Thumbnails" in CLAUDE.md)
// Split screen: bright warm "before" half vs dark purple "after" half,
// a glowing jagged divider, huge outlined titles and punchy badges.
// =====================================================================
export const THUMB_INK = "#1E1E1E";
export const THUMB_RED = "#E8283C";
export const THUMB_GREEN = "#2FBF4A";

export const ThumbTitle: React.FC<{ text: string; x: number; y: number; size: number; color: string; align?: "left" | "right"; rotate?: number; glow?: string }> = ({ text, x, y, size, color, align = "left", rotate = 0, glow }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      ...(align === "left" ? { left: x } : { right: x }),
      fontFamily: "Caveat",
      fontWeight: 600,
      fontSize: size,
      lineHeight: 1,
      color,
      whiteSpace: "nowrap",
      rotate: `${rotate}deg`,
      WebkitTextStroke: `${size * 0.11}px ${THUMB_INK}`,
      paintOrder: "stroke fill",
      textShadow: glow ? `0 0 ${size * 0.12}px ${glow}, 0 0 ${size * 0.05}px ${glow}, ${size * 0.035}px ${size * 0.05}px 0 ${THUMB_INK}` : `${size * 0.035}px ${size * 0.05}px 0 ${THUMB_INK}`,
      letterSpacing: size * 0.03,
    }}
  >
    {text}
  </div>
);

export const ThumbBadge: React.FC<{ text: string; x: number; y: number; fill: string; icon?: boolean; rotate?: number }> = ({ text, x, y, fill, icon = false, rotate = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      rotate: `${rotate}deg`,
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "6px 30px 10px",
      background: fill,
      border: `9px solid ${THUMB_INK}`,
      borderRadius: 28,
      boxShadow: `8px 10px 0 ${THUMB_INK}`,
      fontFamily: "Caveat",
      fontWeight: 600,
      fontSize: 92,
      lineHeight: 1,
      color: "#FFFFFF",
      WebkitTextStroke: `9px ${THUMB_INK}`,
      paintOrder: "stroke fill",
      whiteSpace: "nowrap",
    }}
  >
    {icon ? (
      <svg width={84} height={76} viewBox="0 0 84 76">
        <path d="M 42 6 L 80 72 L 4 72 Z" fill="#FFD23F" stroke={THUMB_INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 42 28 L 42 50" stroke={THUMB_INK} strokeWidth={9} strokeLinecap="round" />
        <circle cx={42} cy={61} r={5} fill={THUMB_INK} />
      </svg>
    ) : null}
    {text}
  </div>
);


// The two half backgrounds: warm yellow/orange (left) and dark purple/black (right).
export const SplitBackgrounds: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1080, background: "radial-gradient(circle at 45% 55%, #FFE36A 0%, #FFC233 45%, #F58A1F 100%)" }} />
    <div style={{ position: "absolute", left: 960, top: 0, width: 960, height: 1080, background: "radial-gradient(circle at 45% 50%, #3B1D5C 0%, #1D0E30 55%, #07040C 100%)" }} />
  </>
);

// Glowing jagged red/yellow divider down the centre. Put it inside an <svg>.
const ZIG = Array.from({ length: 19 }, (_, k) => `${k === 0 ? "M" : "L"} ${960 + (k % 2 ? 34 : -34)} ${k * 62 - 20}`).join(" ");
export const JaggedDivider: React.FC = () => (
  <>
    <path d={ZIG} stroke="#FF2A2A" strokeWidth={46} fill="none" strokeLinejoin="miter" filter="url(#glowRed)" opacity={0.9} />
    <path d={ZIG} stroke={THUMB_INK} strokeWidth={30} fill="none" strokeLinejoin="miter" />
    <path d={ZIG} stroke="#FFD23F" strokeWidth={16} fill="none" strokeLinejoin="miter" />
  </>
);
