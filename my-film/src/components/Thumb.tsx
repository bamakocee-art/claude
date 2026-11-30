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
