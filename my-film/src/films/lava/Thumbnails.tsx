// YouTube thumbnail for "What If Your Blood Turned Into Lava?" (1280x720 still).
// Single-scene style: the boy zoomed in and screaming, glowing lava veins cracking across his skin,
// steam blasting from his ears, a volcano erupting behind him in the dark.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";

const LAVA = "#FF7A1A";
const HOT = "#FFD25A";

export const ThumbLavaSingle: React.FC = () => {
  const t = useT();
  const s = 2.6;
  const cx = 1180;
  const cy = 470;
  const footY = cy + 212 * s;
  const crack = (d: string, i: number) => (
    <g key={i}>
      <path d={d} stroke={HOT} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.45} />
      <path d={d} stroke={LAVA} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke="#FFF4D6" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
  // cracks around (not over) the face
  const cracks = [
    `M ${cx - 170} ${cy - 120} l 40 30 l -10 40 l 40 30`,
    `M ${cx + 175} ${cy - 110} l -40 35 l 15 40 l -35 30`,
    `M ${cx - 185} ${cy + 40} l 45 10 l 10 50`,
    `M ${cx + 185} ${cy + 50} l -45 15 l -5 50`,
    `M ${cx - 60} ${cy + 230} l 30 50 l -20 60 l 30 50`,
    `M ${cx + 70} ${cy + 240} l -25 55 l 30 50`,
    `M ${cx - 330} ${cy - 40} l 50 30 l 40 -10 l 40 30`,
    `M ${cx + 320} ${cy - 70} l -50 30 l -40 -10 l -40 30`,
  ];
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 62% 55%, #B8321A 0%, #5A1410 40%, #12070A 80%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        {/* erupting volcano behind */}
        <path d="M 560 1080 L 1000 560 L 1360 560 L 1800 1080 Z" fill="#2B1A1A" stroke="#2A2A2A" strokeWidth={6} />
        <Glow id="th-erupt" cx={1180} cy={540} r={700} color={LAVA} intensity={0.9} />
        {/* lava rivers down the slopes */}
        {[-1, 1].map((k) => (
          <path key={k} d={`M ${1180 + k * 150} 580 q ${k * 60} 120 ${k * 40} 220 q ${k * -20} 100 ${k * 90} 280`} stroke={LAVA} strokeWidth={34} fill="none" strokeLinecap="round" />
        ))}
        {/* lava bombs flying through the sky */}
        {[
          [520, 600, 30],
          [760, 760, 24],
          [1560, 160, 30],
          [1760, 330, 38],
          [1880, 120, 22],
        ].map(([x, y, r], i) => (
          <g key={i}>
            <path d={`M ${x - r * 0.8} ${y} L ${x + (x < 1180 ? 1 : -1) * r * 3} ${y + r * 4.5} L ${x + r * 0.8} ${y} Z`} fill={HOT} opacity={0.35} />
            <circle cx={x} cy={y} r={r} fill={LAVA} stroke="#2A2A2A" strokeWidth={4} />
            <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill={HOT} />
          </g>
        ))}
        <g filter="url(#sticker)">
          <Character x={cx} y={footY} t={t} scale={s} facing={1} tint="#FF8A3D" item={null} hands={[[cx - 340, cy + 300], [cx + 340, cy + 300]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
        {cracks.map(crack)}
        {/* steam from the ears */}
        {[-1, 1].map((side) =>
          [0, 1, 2].map((i) => (
            <circle key={`${side}${i}`} cx={cx + side * (225 + i * 80)} cy={cy - 40 - i * 90} r={38 + i * 26} fill="#FBFAF6" stroke="#2A2A2A" strokeWidth={4} />
          )),
        )}
      </svg>
      <HookText top="LAVA" bottom="BLOOD" size={220} />
    </Thumb>
  );
};
