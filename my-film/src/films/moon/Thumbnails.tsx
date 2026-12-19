// YouTube thumbnail for "What If the Moon Crashed Into Earth?" (1280x720 still).
// Single-scene style: the boy zoomed in and shocked in his red beanie, a giant cracked Moon
// filling the sky behind him, and a huge wave rising over the harbour.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Stars } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";
import { BigMoon } from "./Moon";

const INK = "#2A2A2A";

export const ThumbMoonSingle: React.FC = () => {
  const t = useT();
  const s = 2.3;
  const cx = 640;
  const cy = 600;
  const footY = cy + 212 * s;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #07091A 0%, #1B2140 60%, #2C3A5C 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Stars t={t} />
        <BigMoon x={1420} y={430} r={560} t={t} crack={1} glow={1.3} />
        {/* burning chunks breaking off */}
        {[
          [1000, 300, 60],
          [1120, 640, 44],
          [880, 90, 36],
        ].map(([x, y, r], i) => (
          <g key={i}>
            <path d={`M ${x} ${y} L ${x + 300} ${y - 170}`} stroke="#F2B33D" strokeWidth={r * 1.3} strokeLinecap="round" opacity={0.85} />
            <path d={`M ${x} ${y} L ${x + 200} ${y - 110}`} stroke="#FFF1C2" strokeWidth={r * 0.6} strokeLinecap="round" />
            <path d={`M ${x - r} ${y} L ${x - r * 0.3} ${y - r} L ${x + r} ${y - r * 0.6} L ${x + r * 0.8} ${y + r * 0.8} L ${x - r * 0.4} ${y + r} Z`} fill="#CFC9BB" stroke={INK} strokeWidth={6} />
          </g>
        ))}
        {/* the wave */}
        <path d="M 700 1080 Q 1100 760 1500 600 Q 1680 540 1760 640 Q 1660 640 1640 760 Q 1800 820 1980 900 L 1980 1080 Z" fill="#2C4258" stroke={INK} strokeWidth={6} />
        <path d="M 1500 600 Q 1680 540 1760 640" stroke="#FBFAF6" strokeWidth={16} fill="none" />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={1560 + i * 50} cy={600 - (i % 2) * 30} r={10 + (i % 3) * 4} fill="#FBFAF6" />
        ))}
        <g filter="url(#sticker)">
          <Character x={cx} y={footY} t={t} scale={s} facing={1} item="beanie" hands={[[cx - 300, cy - 80], [cx + 300, cy - 80]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
      </svg>
      <HookText top="THE MOON" bottom="IS FALLING" size={150} />
    </Thumb>
  );
};
