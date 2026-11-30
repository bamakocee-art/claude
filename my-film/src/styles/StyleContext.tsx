import React, { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT } from "../components/theme";

// Everything that changes between art styles. The story/timing never changes.
export type ArtStyle = {
  id: string;
  label: string;
  font: string;
  fontWeight: number;
  textScale: number; // multiplies all text sizes
  textColor: string;
  accent: string;
  textGlow: boolean;
  titleBg: string;
  titleColor: string;

  bg: string; // CSS background for scenes
  floor: string;
  floorStyle: "line" | "grid";
  outline: string;
  outlineWidth: number;
  propFill: string;
  buildingFills: string[];
  farBuildingFills: string[];
  windowColor: string;
  lampLight: string;
  moonFill: string;
  moonLight: string;
  glowStyle: "radial" | "rings" | "none";
  glowStrength: number;
  wobble: number; // outline boil amount
  propFilter?: string; // svg filter url for props/buildings
  stars: boolean;

  hero: { fill: string; line: string; lineWidth: number; ink: string; limbWidth: number };
  shadow: { fill: string; line: string; eye: string; glow: boolean };
  scarf: string;
  charFilter?: string; // svg filter url applied to characters

  frameStep: number; // 1 = smooth, 2 = animate "on twos"
  tiltJitter: number; // degrees of per-hold random tilt (cut-out feel)
  frameFilter?: (t: number) => string | undefined; // CSS filter on the whole frame
  SceneWrap?: React.FC<{ children: React.ReactNode }>; // wraps scene artwork only (not text)
  Defs?: React.FC<{ t: number }>; // extra svg defs (inside each scene svg)
  GlobalDefs?: React.FC<{ t: number }>; // svg defs for CSS-referenced filters
  Overlay?: React.FC<{ t: number }>; // texture/grain over the frame
  frameJitter?: (t: number) => { x: number; y: number };
};

export const CHANNEL_STYLE: ArtStyle = {
  id: "OriginalDark",
  label: "Original dark look (retired; base values other styles build on)",
  font: FONT,
  fontWeight: 700,
  textScale: 1,
  textColor: C.white,
  accent: C.accent,
  textGlow: true,
  titleBg: "#000",
  titleColor: C.white,
  bg: C.bg,
  floor: C.floor,
  floorStyle: "line",
  outline: C.outline,
  outlineWidth: 2,
  propFill: "#161A22",
  buildingFills: ["#171B24"],
  farBuildingFills: ["#10131A"],
  windowColor: C.lampLight,
  lampLight: C.lampLight,
  moonFill: "#E8EEFF",
  moonLight: C.moonLight,
  glowStyle: "radial",
  glowStrength: 1,
  wobble: 1.3,
  stars: false,
  hero: { fill: C.hero, line: C.heroLine, lineWidth: 3, ink: "#1A1A1A", limbWidth: 15 },
  shadow: { fill: "#000", line: C.accent, eye: C.accent, glow: true },
  scarf: C.scarf,
  frameStep: 1,
  tiltJitter: 0,
};

const Ctx = createContext<ArtStyle>(CHANNEL_STYLE);
export const StyleProvider = Ctx.Provider;
export const useArtStyle = () => useContext(Ctx);

// Frame number snapped to the style's frame step ("on twos" etc).
export const useT = () => {
  const frame = useCurrentFrame();
  const { frameStep } = useArtStyle();
  return Math.floor(frame / frameStep) * frameStep;
};

// Deterministic pseudo-random from a number.
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
