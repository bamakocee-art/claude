// YouTube thumbnail for "What If You Shrunk 1 Inch Every Single Day?" (1280x720 still).
// Channel split-screen standard: DAY 1 (full size, bright) vs DAY 68 (one inch tall, a giant cat looming).
// The bottom-right corner is kept clear for YouTube's duration badge.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Cat, Defs, Glow } from "../../components/Scenery";
import { JaggedDivider, SplitBackgrounds, Thumb, THUMB_GREEN, THUMB_INK as INK, THUMB_RED as RED, ThumbBadge as Badge, ThumbTitle as Title } from "../../components/Thumb";

export const ThumbShrinkSplit: React.FC = () => {
  const t = useT();
  const floor = 1010;
  // tiny hero on the right
  const tx = 1150;
  const ts = 0.42;
  return (
    <Thumb>
      <SplitBackgrounds />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <defs>
          <clipPath id="leftHalf">
            <rect x={0} y={0} width={960} height={1080} />
          </clipPath>
          <clipPath id="rightHalf">
            <rect x={960} y={0} width={960} height={1080} />
          </clipPath>
        </defs>

        {/* ---------- LEFT: DAY 1, full size ---------- */}
        <g clipPath="url(#leftHalf)">
          <line x1={0} y1={floor} x2={960} y2={floor} stroke={INK} strokeWidth={8} />
          {/* height ruler */}
          <rect x={720} y={300} width={70} height={floor - 300} fill="#F2C14E" stroke={INK} strokeWidth={7} />
          {Array.from({ length: 15 }, (_, i) => (
            <line key={i} x1={720} y1={floor - i * 48} x2={i % 2 ? 748 : 768} y2={floor - i * 48} stroke={INK} strokeWidth={5} />
          ))}
          <path d={`M 700 330 l -50 -24 l 0 48 Z`} fill={RED} stroke={INK} strokeWidth={5} />
          <g filter="url(#sticker)">
            <Character x={430} y={floor} t={t} scale={2.4} facing={1} brow={-0.4} mouth={1} hands={[null, [690, 360]]} />
          </g>
        </g>

        {/* ---------- RIGHT: DAY 68, one inch ---------- */}
        <g clipPath="url(#rightHalf)">
          <line x1={960} y1={floor} x2={1920} y2={floor} stroke="#000" strokeWidth={8} opacity={0.6} />
          <g filter="url(#sticker)">
            <Cat t={0} x={1720} y={1196} s={3} facing={1} crouch={1} mouthOpen={1} />
          </g>
          <Glow id="thumb-tiny" cx={tx} cy={floor - 60} r={220} color="#FFF3B0" intensity={1} />
          <g filter="url(#sticker)">
            <Character x={tx} y={floor} t={t} scale={ts} facing={1} brow={1} mouth={-0.6} mouthOpen={0.6} baggy={1} />
          </g>
          {/* tiny arrow pointing at him */}
          <path d={`M ${tx - 170} ${floor - 260} Q ${tx - 120} ${floor - 170} ${tx - 50} ${floor - 120}`} stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M ${tx - 50} ${floor - 120} l -46 -6 m 46 6 l -14 -42`} stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" />
        </g>

        <JaggedDivider />
      </svg>

      <Title text="DAY 1" x={40} y={16} size={220} color="#FFFFFF" rotate={-4} />
      <Badge text={`5'9"`} x={70} y={258} fill={THUMB_GREEN} rotate={-3} />
      <Title text="DAY 68" x={40} y={16} size={220} color={RED} align="right" rotate={3} glow="rgba(255,255,255,0.85)" />
      <Badge text="1 INCH" x={1450} y={258} fill={RED} icon rotate={3} />
    </Thumb>
  );
};
