// Channel artwork: YouTube profile picture (800x800) and banner (2560x1440).
// Same hero, Shadow and pencil-sketch look as the films.
import React from "react";
import { AbsoluteFill } from "remotion";
import { SketchStyle } from "../styles/styles";
import { useArtStyle } from "../styles/StyleContext";
import { Character } from "../components/Character";
import { Defs, Glow, Moon, StreetLamp } from "../components/Scenery";

const PAPER = "#F3EEE3";
const INK = "#2A2A2A";
const VIOLET = "#6A3FD1";

// Paper grain + vignette sized to any canvas.
const Paper: React.FC<{ w: number; h: number; id: string; vignette?: number }> = ({ w, h, id, vignette = 0.18 }) => (
  <>
    <AbsoluteFill style={{ mixBlendMode: "multiply", opacity: 0.22, pointerEvents: "none" }}>
      <svg width={w} height={h}>
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={3} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={w} height={h} filter={`url(#${id})`} />
      </svg>
    </AbsoluteFill>
    <AbsoluteFill
      style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,${vignette}) 100%)` }}
    />
  </>
);

// ---------------- profile picture ----------------
const AvatarBody: React.FC = () => {
  const st = useArtStyle();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={800} height={800}>
        <Defs t={0} />
        {/* hatched backdrop disc keeps the circle crop tidy */}
        <circle cx={400} cy={400} r={372} fill="url(#hatchLight)" opacity={0.7} />
        <Glow id="av-glow" cx={300} cy={330} r={460} color={st.lampLight} intensity={0.9} />
        {/* the Shadow, peeking over his shoulder */}
        <Character shadow x={625} y={870} t={0} scale={2.1} facing={-1} />
        {/* the hero */}
        <Character x={300} y={1110} t={10} scale={3.2} brow={0.35} mouth={0.55} />
      </svg>
      <Paper w={800} h={800} id="av-grain" vignette={0.12} />
    </AbsoluteFill>
  );
};

export const ChannelAvatar: React.FC = () => (
  <SketchStyle>
    <AvatarBody />
  </SketchStyle>
);

// ---------------- banner ----------------
// YouTube shows only the centre 1546x423 on phones (x 507–2053, y 508–931).
const BannerBody: React.FC = () => {
  const st = useArtStyle();
  const lift = 70; // scene drawn on the film's floor (y 840), moved down to y 910
  const wave = Array.from({ length: 61 }, (_, i) => {
    const x = (i / 60) * 620;
    const y = Math.sin(i * 0.5) * 9;
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={2560} height={1440}>
        <Defs t={0} />
        <g transform={`translate(0 ${lift})`}>
          {/* outer scenery: only seen on desktop and TV */}
          <Moon x={2290} y={330} />
          <StreetLamp x={330} t={0} on={1} id="banner-lamp" />
          <g filter={st.propFilter}>
            <rect x={0} y={828} width={2560} height={24} fill="none" />
            <line x1={0} y1={840} x2={2560} y2={840} stroke={INK} strokeWidth={4} />
          </g>
          {/* hero (left of title) and the Shadow (right of title) */}
          <Character x={640} y={840} t={10} scale={1.3} brow={0.3} mouth={0.5} />
          <Character shadow x={1950} y={840} t={0} scale={1.15} facing={-1} />
        </g>
        {/* title underline */}
        <path d={wave} transform="translate(1010 825)" stroke={VIOLET} strokeWidth={10} fill="none" strokeLinecap="round" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 2560,
          top: 520,
          textAlign: "center",
          fontFamily: st.font,
          fontWeight: 600,
          fontSize: 320,
          lineHeight: 1,
          color: INK,
          letterSpacing: 40,
          paddingLeft: 40,
        }}
      >
        PLEX
      </div>
      <Paper w={2560} h={1440} id="banner-grain" />
    </AbsoluteFill>
  );
};

export const ChannelBanner: React.FC = () => (
  <SketchStyle>
    <BannerBody />
  </SketchStyle>
);

// Same banner with YouTube's safe areas drawn on, for checking only.
export const ChannelBannerGuides: React.FC = () => (
  <SketchStyle>
    <BannerBody />
    <AbsoluteFill>
      <svg width={2560} height={1440}>
        <rect x={507} y={508} width={1546} height={423} fill="none" stroke="red" strokeWidth={4} strokeDasharray="20 12" />
        <rect x={0} y={508} width={2560} height={423} fill="none" stroke="blue" strokeWidth={3} strokeDasharray="12 12" />
      </svg>
    </AbsoluteFill>
  </SketchStyle>
);
