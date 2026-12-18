// YouTube thumbnail for "What If You Were Raised by Polar Bears?" (1280x720 still).
// Single-scene style: the boy zoomed in, shocked, in his red goggles, a giant roaring
// polar bear towering behind him on a cracking ice floe under the aurora.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow, PolarBear, Stars } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";

const INK = "#2A2A2A";

export const ThumbPolarSingle: React.FC = () => {
  const t = useT();
  const s = 2.4;
  const cx = 700;
  const cy = 560;
  const footY = cy + 212 * s;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0B1430 0%, #1C3357 55%, #3E5468 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Stars t={t} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M -50 ${330 + i * 60} Q 600 ${120 + i * 50} 1150 ${300 + i * 40} T 1980 ${180 + i * 50}`} stroke={i === 1 ? "#7FF0B8" : "#4FD39A"} strokeWidth={60 - i * 14} fill="none" opacity={0.45} />
        ))}
        {/* the floe, cracking */}
        <path d="M -40 960 L 1960 960 L 1960 1080 L -40 1080 Z" fill="#FBFAF6" stroke={INK} strokeWidth={6} />
        <path d="M 1040 960 l -40 40 l 50 30 l -40 60" stroke={INK} strokeWidth={10} fill="none" />
        <path d="M 300 960 l 30 50 l -40 30" stroke={INK} strokeWidth={8} fill="none" />
        <Glow id="th-bear" cx={1450} cy={560} r={520} color="#E0453A" intensity={0.55} />
        <g filter="url(#sticker)">
          <PolarBear x={1980} floor={1180} t={t} s={3.3} facing={-1} roar={0.6} fierce collar />
        </g>
        <g filter="url(#sticker)">
          <Character x={cx} y={footY} t={t} scale={s} facing={1} item="goggles" hands={[[cx - 330, cy - 40], [cx + 330, cy - 40]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
      </svg>
      <HookText top="RAISED BY" bottom="POLAR BEARS" size={160} />
    </Thumb>
  );
};
