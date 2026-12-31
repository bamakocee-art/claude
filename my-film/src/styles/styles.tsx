import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { H, W } from "../components/theme";
import { ArtStyle, CHANNEL_STYLE, hash, StyleProvider } from "./StyleContext";
import { Pixelate } from "./Pixelate";

// Bundled open-licence fonts (public/fonts).
const font = (family: string, file: string, weight = "400") => {
  loadFont({ family, url: staticFile(`fonts/${file}`), weight });
  return `"${family}"`; // quoted: names like "Press Start 2P" are invalid unquoted
};
const PIXEL_FONT = font("Press Start 2P", "PressStart2P.woff2");
const NEON_FONT = font("Orbitron", "Orbitron-Bold.woff2", "700");
const SKETCH_FONT = font("Caveat", "Caveat-SemiBold.woff2", "600");
const PAPER_FONT = font("Amatic SC", "AmaticSC-Bold.woff2", "700");
const VINTAGE_FONT = font("Limelight", "Limelight.woff2");

// A full-frame noise texture (paper, film grain).
const Noise: React.FC<{
  id: string;
  freq: number;
  seed: number;
  opacity: number;
  blend: React.CSSProperties["mixBlendMode"];
  octaves?: number;
}> = ({ id, freq, seed, opacity, blend, octaves = 2 }) => (
  <AbsoluteFill style={{ mixBlendMode: blend, opacity, pointerEvents: "none" }}>
    <svg width={W} height={H}>
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={octaves} seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter={`url(#${id})`} />
    </svg>
  </AbsoluteFill>
);

const Vignette: React.FC<{ strength: number }> = ({ strength }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

// ------------------------------------------------------------------
// 1. PIXEL ART — chunky 8px pixels, limited palette, 15fps sprite feel
// ------------------------------------------------------------------
export const PIXEL: ArtStyle = {
  ...CHANNEL_STYLE,
  id: "PixelArt",
  label: "Pixel art",
  font: PIXEL_FONT,
  fontWeight: 400,
  textScale: 0.62,
  textColor: "#F4F4F4",
  accent: "#B55CFF",
  textGlow: false,
  bg: "#1A1C2C",
  floor: "#566C86",
  outline: "#0B0B14",
  outlineWidth: 8,
  propFill: "#333C57",
  buildingFills: ["#29366F", "#3B5DC9"],
  farBuildingFills: ["#1F2541"],
  windowColor: "#FFCD75",
  lampLight: "#FFCD75",
  moonFill: "#F4F4F4",
  moonLight: "#94B0C2",
  glowStrength: 1.2,
  wobble: 0,
  stars: true,
  hero: { fill: "#EF7D57", line: "#0B0B14", lineWidth: 8, ink: "#0B0B14", limbWidth: 22 },
  shadow: { fill: "#000", line: "#B55CFF", eye: "#B55CFF", glow: true },
  scarf: "#B13E53",
  frameStep: 2,
  SceneWrap: ({ children }) => (
    <Pixelate px={8} bg="#1A1C2C">
      {children}
    </Pixelate>
  ),
};

// ------------------------------------------------------------------
// 2. NEON — glowing synthwave line art, perspective grid, scanlines
// ------------------------------------------------------------------
export const NEON: ArtStyle = {
  ...CHANNEL_STYLE,
  id: "Neon",
  label: "Neon line art",
  font: NEON_FONT,
  fontWeight: 700,
  textScale: 0.8,
  textColor: "#E9F8FF",
  accent: "#FF3DF2",
  titleBg: "#07021A",
  bg: "linear-gradient(180deg, #07021A 0%, #1A0533 70%, #07021A 100%)",
  floor: "#FF3DF2",
  floorStyle: "grid",
  outline: "#22E4FF",
  outlineWidth: 3,
  propFill: "rgba(4,2,16,0.85)",
  buildingFills: ["#05010F"],
  farBuildingFills: ["#0B0322"],
  windowColor: "#FFE66D",
  lampLight: "#22E4FF",
  moonFill: "#FF9A3C",
  moonLight: "#FF3DF2",
  glowStrength: 0.8,
  wobble: 0,
  propFilter: "url(#neon)",
  stars: true,
  hero: { fill: "#04030C", line: "#22E4FF", lineWidth: 4, ink: "#22E4FF", limbWidth: 12 },
  shadow: { fill: "#000", line: "#FF3DF2", eye: "#FF3DF2", glow: true },
  scarf: "#FFE66D",
  charFilter: "url(#neon)",
  Defs: () => (
    <filter id="neon" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b1" />
      <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="b2" />
      <feMerge>
        <feMergeNode in="b2" />
        <feMergeNode in="b1" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  ),
  Overlay: () => (
    <AbsoluteFill
      style={{
        background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 5px)",
        pointerEvents: "none",
      }}
    />
  ),
};

// ------------------------------------------------------------------
// 3. PENCIL SKETCH — hand-drawn lines on paper, hatching, boiling lines
// ------------------------------------------------------------------
const INK = "#2A2A2A";
export const SKETCH: ArtStyle = {
  ...CHANNEL_STYLE,
  id: "PencilSketch",
  label: "Pencil sketch",
  font: SKETCH_FONT,
  fontWeight: 600,
  textScale: 1.45,
  textColor: INK,
  accent: "#6A3FD1",
  textGlow: false,
  titleBg: "#F3EEE3",
  titleColor: INK,
  bg: "#F3EEE3",
  floor: INK,
  outline: INK,
  outlineWidth: 3,
  propFill: "url(#hatchLight)",
  buildingFills: ["url(#hatch)", "#ECE5D6"],
  farBuildingFills: ["url(#hatchLight)"],
  windowColor: "#F2C14E",
  lampLight: "#F2B33D",
  moonFill: "#FFF8E1",
  moonLight: "#F2C14E",
  glowStrength: 0.9,
  wobble: 2.5,
  propFilter: "url(#rough)",
  hero: { fill: "#F4B26A", line: INK, lineWidth: 3, ink: INK, limbWidth: 14 },
  shadow: { fill: INK, line: "#6A3FD1", eye: "#F3EEE3", glow: false },
  scarf: "#D6455D",
  charFilter: "url(#rough)",
  Defs: ({ t }) => (
    <>
      <filter id="rough" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={Math.floor(t / 4)} />
        <feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <rect width="14" height="14" fill="#E4DCCB" />
        <line x1="0" y1="0" x2="0" y2="14" stroke={INK} strokeWidth="2" opacity="0.55" />
      </pattern>
      <pattern id="hatchLight" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
        <rect width="22" height="22" fill="#EDE7DA" />
        <line x1="0" y1="0" x2="0" y2="22" stroke={INK} strokeWidth="1.5" opacity="0.35" />
      </pattern>
    </>
  ),
  Overlay: () => (
    <>
      <Noise id="paperGrain" freq={0.9} seed={3} opacity={0.22} blend="multiply" />
      <Vignette strength={0.18} />
    </>
  ),
};

// ------------------------------------------------------------------
// 4. PAPER CUT-OUT — coloured paper, drop shadows, animated "on twos"
// ------------------------------------------------------------------
export const PAPER: ArtStyle = {
  ...CHANNEL_STYLE,
  id: "PaperCutout",
  label: "Paper cut-out",
  font: PAPER_FONT,
  fontWeight: 700,
  textScale: 1.55,
  textColor: "#FFF6E0",
  accent: "#C7A6FF",
  textGlow: false,
  titleBg: "#1F2A44",
  titleColor: "#FFF6E0",
  bg: "#1F2A44",
  floor: "#4A5C86",
  outline: "none",
  outlineWidth: 0,
  propFill: "#3D4F7A",
  buildingFills: ["#2F8F83", "#D9A441", "#B5523B", "#4A6FA5"],
  farBuildingFills: ["#2B3B5E", "#33466F"],
  windowColor: "#FFE9A8",
  lampLight: "#FFE08A",
  moonFill: "#FFF3D1",
  moonLight: "#FFE9A8",
  glowStyle: "rings",
  wobble: 0,
  propFilter: "url(#paper)",
  hero: { fill: "#F2A541", line: "#F2A541", lineWidth: 0.1, ink: "#3A2414", limbWidth: 17 },
  shadow: { fill: "#0E0E14", line: "#0E0E14", eye: "#C7A6FF", glow: false },
  scarf: "#E2574C",
  charFilter: "url(#paper)",
  frameStep: 2,
  tiltJitter: 1.6,
  Defs: () => (
    <filter id="paper" x="-10%" y="-10%" width="125%" height="125%">
      <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="1" seed="5" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3" result="cut" />
      <feDropShadow in="cut" dx="6" dy="7" stdDeviation="2.5" floodColor="#000" floodOpacity="0.55" />
    </filter>
  ),
  Overlay: () => (
    <>
      <Noise id="paperFibre" freq={0.55} seed={9} opacity={0.28} blend="multiply" octaves={3} />
      <Vignette strength={0.3} />
    </>
  ),
};

// ------------------------------------------------------------------
// 5. VINTAGE 1930s CARTOON — black & white film, grain, flicker, gate weave
// ------------------------------------------------------------------
export const VINTAGE: ArtStyle = {
  ...CHANNEL_STYLE,
  id: "Vintage1930s",
  label: "1930s cartoon film",
  font: VINTAGE_FONT,
  fontWeight: 400,
  textScale: 0.95,
  textColor: "#F5F0E6",
  accent: "#FFFFFF",
  textGlow: false,
  titleBg: "#111",
  titleColor: "#F5F0E6",
  bg: "radial-gradient(ellipse at 50% 45%, #9A9A9A 0%, #3C3C3C 85%)",
  floor: "#111",
  outline: "#111",
  outlineWidth: 5,
  propFill: "#6E6E6E",
  buildingFills: ["#5A5A5A", "#7A7A7A"],
  farBuildingFills: ["#4A4A4A"],
  windowColor: "#E8E8E8",
  lampLight: "#FFFFFF",
  moonFill: "#F0F0F0",
  moonLight: "#FFFFFF",
  glowStrength: 0.8,
  wobble: 0.6,
  hero: { fill: "#F2F2F2", line: "#111", lineWidth: 5, ink: "#111", limbWidth: 12 },
  shadow: { fill: "#000", line: "#FFFFFF", eye: "#FFFFFF", glow: false },
  scarf: "#2E2E2E",
  frameStep: 2,
  frameFilter: (t) => `grayscale(1) sepia(0.35) contrast(1.2) brightness(${(0.9 + hash(t) * 0.14).toFixed(3)})`,
  frameJitter: (t) => ({ x: (hash(t + 3) - 0.5) * 5, y: (hash(t + 7) - 0.5) * 5 }),
  Overlay: ({ t }) => (
    <>
      <Noise id="filmGrain" freq={0.85} seed={t} opacity={0.35} blend="overlay" />
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={W} height={H}>
          {/* scratches and dust */}
          {hash(t + 11) > 0.55 ? (
            <line x1={hash(t + 1) * W} y1={0} x2={hash(t + 1) * W + 6} y2={H} stroke="#fff" strokeWidth={1.5} opacity={0.45} />
          ) : null}
          {Array.from({ length: 5 }, (_, i) => (
            <circle key={i} cx={hash(t * 3 + i) * W} cy={hash(t * 5 + i) * H} r={1 + hash(t + i * 9) * 3} fill={i % 2 ? "#000" : "#fff"} opacity={0.6} />
          ))}
        </svg>
      </AbsoluteFill>
      <Vignette strength={0.75} />
    </>
  ),
};

// THE CHANNEL STYLE: neon (the user's choice from 2026-12-31 on). Every NEW film is wrapped in <HouseStyle>.
export const HOUSE_STYLE = NEON;
export const HouseStyle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <StyleProvider value={HOUSE_STYLE}>{children}</StyleProvider>
);
// The pencil-sketch films made before the switch (films 1–26) stay pinned to their own look.
export const SketchStyle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <StyleProvider value={SKETCH}>{children}</StyleProvider>
);

// All styles, including retired experiments (only used if the user asks).
export const ARTSTYLES: ArtStyle[] = [SKETCH, CHANNEL_STYLE, PIXEL, NEON, PAPER, VINTAGE];
