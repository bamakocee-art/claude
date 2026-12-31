// Channel art in the NEON house style (from 2026-12-31). The pencil versions stay in ChannelArt.tsx.
// Avatar 800x800 (YouTube crops it to a circle). Banner 2560x1440; phones only show the centre
// 1546x423 (x 507–2053, y 508–931), so the title, tagline and characters all sit inside that box.
import React from "react";
import { AbsoluteFill } from "remotion";
import { HouseStyle } from "../styles/styles";
import { useArtStyle } from "../styles/StyleContext";
import { Character } from "../components/Character";
import { Defs, Glow, Stars } from "../components/Scenery";

const CY = "#22E4FF";
const MG = "#FF3DF2";
const OR = "#FF9A3C";
const YE = "#FFE66D";
const BG = "linear-gradient(180deg,#07021A 0%,#1A0533 62%,#07021A 100%)";

// synthwave sun: orange→magenta disc cut by horizontal stripes
const Sun: React.FC<{ cx: number; cy: number; r: number; id: string }> = ({ cx, cy, r, id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={YE} />
        <stop offset="0.45" stopColor={OR} />
        <stop offset="1" stopColor={MG} />
      </linearGradient>
      <mask id={`${id}-m`}>
        <rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill="#fff" />
        {Array.from({ length: 7 }, (_, i) => {
          const y = cy + r * (0.05 + i * 0.14);
          return <rect key={i} x={cx - r} y={y} width={2 * r} height={4 + i * 3.2 * (r / 300)} fill="#000" />;
        })}
      </mask>
    </defs>
    <Glow id={`${id}-glow`} cx={cx} cy={cy} r={r * 2.1} color={MG} intensity={0.7} />
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-g)`} mask={`url(#${id}-m)`} />
  </g>
);

// perspective grid floor from horizon y0 to bottom y1
const Grid: React.FC<{ w: number; y0: number; y1: number; cx: number; n?: number }> = ({ w, y0, y1, cx, n = 26 }) => (
  <g filter="url(#neon)">
    <rect x={0} y={y0} width={w} height={y1 - y0} fill="#0A0220" />
    {Array.from({ length: n * 2 + 1 }, (_, k) => {
      const i = k - n;
      return <line key={k} x1={cx + i * (w / n / 6)} y1={y0} x2={cx + i * (w / n) * 1.6} y2={y1} stroke={MG} strokeWidth={3} opacity={0.75} />;
    })}
    {Array.from({ length: 10 }, (_, j) => {
      const p = ((j + 1) / 10) ** 2;
      const y = y0 + p * (y1 - y0);
      return <line key={j} x1={0} y1={y} x2={w} y2={y} stroke={MG} strokeWidth={3} opacity={0.75} />;
    })}
    <line x1={0} y1={y0} x2={w} y2={y0} stroke={MG} strokeWidth={5} />
  </g>
);

// neon city skyline silhouette along the horizon
const Skyline: React.FC<{ w: number; y: number; seed?: number; scale?: number; gap?: [number, number] }> = ({ w, y, seed = 1, scale = 1, gap }) => {
  const blds: React.ReactNode[] = [];
  let x = 0;
  let i = 0;
  while (x < w) {
    const bw = (70 + ((i * 53 + seed * 31) % 90)) * scale;
    const bh = (90 + ((i * 97 + seed * 17) % 220)) * scale;
    const skip = gap && x + bw > gap[0] && x < gap[1];
    blds.push(
      skip ? null : <g key={i}>
        <rect x={x} y={y - bh} width={bw - 10} height={bh} fill="#0B0322" stroke={CY} strokeWidth={3} opacity={0.85} />
        {Array.from({ length: 5 }, (_, k) =>
          (i + k) % 3 === 0 ? <rect key={k} x={x + 12 + ((k * 23) % Math.max(10, bw - 40))} y={y - bh + 18 + k * 30} width={10} height={14} fill={YE} opacity={0.8} /> : null,
        )}
      </g>,
    );
    x += bw;
    i++;
  }
  return <g filter="url(#neon)">{blds}</g>;
};

// ---------------- avatar ----------------
const AvatarBody: React.FC = () => {
  const st = useArtStyle();
  const Overlay = st.Overlay;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <svg width={800} height={800}>
        <Defs t={0} />
        <Stars t={4} />
        <Sun cx={400} cy={470} r={250} id="av-sun" />
        <Grid w={800} y0={560} y1={800} cx={400} n={12} />
        {/* the hero, big and front-on, grinning */}
        <Character x={400} y={930} t={10} scale={2.55} brow={-0.35} mouth={0.8} />
      </svg>
      {Overlay ? <Overlay t={0} /> : null}
    </AbsoluteFill>
  );
};
export const NeonChannelAvatar: React.FC = () => (
  <HouseStyle>
    <AvatarBody />
  </HouseStyle>
);

// ---------------- banner ----------------
const BannerBody: React.FC<{ guides?: boolean }> = ({ guides = false }) => {
  const st = useArtStyle();
  const Overlay = st.Overlay;
  const horizon = 800;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <svg width={2560} height={1440}>
        <Defs t={0} />
        <g transform="scale(1.34)">
          <Stars t={2} />
        </g>
        <Sun cx={1280} cy={720} r={330} id="bn-sun" />
        <Skyline w={2560} y={horizon} seed={3} scale={1.1} gap={[880, 1680]} />
        <Grid w={2560} y0={horizon} y1={1440} cx={1280} />
        {/* hero left, the Shadow right, inside the phone-safe box */}
        <Character x={600} y={925} t={10} scale={1.0} brow={-0.4} mouth={0.6} item="coin" />
        <Character shadow x={1960} y={925} t={0} scale={0.95} facing={-1} />
        {guides ? (
          <g>
            <rect x={507} y={508} width={1546} height={423} fill="none" stroke="red" strokeWidth={4} strokeDasharray="20 12" />
            <rect x={0} y={508} width={2560} height={423} fill="none" stroke="#4AF" strokeWidth={3} strokeDasharray="12 12" />
          </g>
        ) : null}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 2560,
          top: 548,
          textAlign: "center",
          fontFamily: "Orbitron",
          fontWeight: 700,
          fontSize: 230,
          lineHeight: 1,
          color: "#E9F8FF",
          letterSpacing: 36,
          paddingLeft: 36,
          WebkitTextStroke: "4px #07021A",
          textShadow: `0 0 10px ${CY}, 0 0 30px ${CY}, 0 0 70px ${MG}`,
        }}
      >
        PLEX
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 2560,
          top: 836,
          textAlign: "center",
          fontFamily: "Orbitron",
          fontWeight: 700,
          fontSize: 40,
          letterSpacing: 8,
          color: YE,
          textShadow: `0 0 8px ${OR}, 0 0 24px ${MG}, 0 3px 0 #07021A`,
        }}
      >
        WHAT IF…? · NEW STORY EVERY WEEK
      </div>
      {Overlay ? <Overlay t={0} /> : null}
    </AbsoluteFill>
  );
};
export const NeonChannelBanner: React.FC = () => (
  <HouseStyle>
    <BannerBody />
  </HouseStyle>
);
export const NeonChannelBannerGuides: React.FC = () => (
  <HouseStyle>
    <BannerBody guides />
  </HouseStyle>
);
