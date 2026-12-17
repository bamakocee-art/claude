// YouTube thumbnail for "What If Every Lie You Told Came True?" (1280x720 still).
// Single-scene style: the boy zoomed in with a sly grin and his fingers crossed,
// a dinosaur bursting through the wall behind him, sparkles of reality rewriting itself.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";
import { Dino } from "./Lies";

const GOLD = "#F2C14E";
const INK = "#2A2A2A";

const Spark: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <path d={`M ${x} ${y - r} L ${x + r * 0.25} ${y - r * 0.25} L ${x + r} ${y} L ${x + r * 0.25} ${y + r * 0.25} L ${x} ${y + r} L ${x - r * 0.25} ${y + r * 0.25} L ${x - r} ${y} L ${x - r * 0.25} ${y - r * 0.25} Z`} fill="#FFF4D6" stroke={GOLD} strokeWidth={3} />
);

export const ThumbLiesSingle: React.FC = () => {
  const t = useT();
  const s = 2.5;
  const cx = 820;
  const cy = 520;
  const footY = cy + 212 * s;
  const hx = cx + 300;
  const hy = cy + 120;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 60% 50%, #FFE7A8 0%, #F2A04E 45%, #B4462E 85%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        {/* the wall it smashed through */}
        <path d="M 1180 1080 L 1220 260 L 1340 330 L 1420 130 L 1560 290 L 1700 170 L 1800 340 L 1920 300 L 1920 1080 Z" fill="#3B2A2A" opacity={0.55} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={1180 + (i % 3) * 70 - i * 18} y={220 + i * 70} width={70} height={40} fill="#D9CFC0" stroke={INK} strokeWidth={4} transform={`rotate(${i * 33} ${1200 + i * 20} ${240 + i * 70})`} />
        ))}
        <Glow id="th-burst" cx={1500} cy={420} r={600} color={GOLD} intensity={0.7} />
        <g transform="translate(1500 1180) scale(1.45) translate(-1500 -1180)">
          <Dino x={1560} y={1180} s={1.0} t={t} roar={1} />
        </g>
        <g filter="url(#sticker)">
          <Character x={cx} y={footY} t={t} scale={s} facing={1} item="scarf" hands={[[cx - 300, cy + 180], [hx, hy]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="grin" />
        {/* sly eyebrows */}
        <path d={`M ${cx - 70 * s} ${cy - 44 * s} L ${cx - 16 * s} ${cy - 30 * s}`} stroke={INK} strokeWidth={7 * s} strokeLinecap="round" />
        <path d={`M ${cx + 16 * s} ${cy - 30 * s} L ${cx + 70 * s} ${cy - 50 * s}`} stroke={INK} strokeWidth={7 * s} strokeLinecap="round" />
        {/* crossed fingers */}
        <g transform={`translate(${hx} ${hy})`}>
          <circle cx={0} cy={0} r={44} fill="#F4B26A" stroke={INK} strokeWidth={6} />
          <path d="M -10 -20 L 20 -110" stroke={INK} strokeWidth={34} strokeLinecap="round" />
          <path d="M -10 -20 L 20 -110" stroke="#F4B26A" strokeWidth={24} strokeLinecap="round" />
          <path d="M 18 -20 L -22 -104" stroke={INK} strokeWidth={34} strokeLinecap="round" />
          <path d="M 18 -20 L -22 -104" stroke="#F4B26A" strokeWidth={24} strokeLinecap="round" />
        </g>
        {[
          [1080, 360, 30],
          [1150, 560, 22],
          [600, 300, 26],
          [1300, 700, 26],
          [1040, 760, 18],
        ].map(([x, y, r], i) => (
          <Spark key={i} x={x} y={y} r={r} />
        ))}
        {/* LIES counter popping */}
        <g transform="translate(300 930) rotate(-8)">
          <text x={0} y={0} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={130} fill="#D6455D" stroke="#FBFAF6" strokeWidth={14} paintOrder="stroke">
            LIES x91
          </text>
        </g>
      </svg>
      <HookText top="EVERY LIE" bottom="COMES TRUE" size={170} />
    </Thumb>
  );
};
