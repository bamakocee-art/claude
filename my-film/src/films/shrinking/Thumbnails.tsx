// YouTube thumbnail for "What If You Shrunk 1 Inch Every Single Day?" (1280x720 still).
// Channel split-screen standard: DAY 1 (full size, bright) vs DAY 68 (one inch tall, a giant cat looming).
// The bottom-right corner is kept clear for YouTube's duration badge.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Cat, Defs, Glow } from "../../components/Scenery";
import { Arrow, Burst, FrontFace, HookText } from "../../components/Thumb";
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

// ======================================================================
// Single-scene thumbnail: the 1-inch hero zoomed right in, a giant cat looming over him.
// Bottom-right corner kept empty for YouTube's duration badge.
// ======================================================================
export const ThumbShrinkSingle: React.FC = () => {
  const t = useT();
  const s = 3.1;
  const cx = 1000;
  const cy = 660;
  const cc: [number, number] = [1580, 250]; // cat face centre
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 55% 45%, #8A33D6 0%, #4A1592 35%, #220A55 65%, #0A0320 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Burst cx={cx} cy={cy} color="#B07BFF" opacity={0.3} />
        {/* the giant cat's face looming over him (top-right, clear of the corner) */}
        <g filter="url(#sticker)">
          <g stroke={INK} strokeWidth={10} strokeLinejoin="round">
            <path d={`M ${cc[0] - 300} ${cc[1] - 120} L ${cc[0] - 250} ${cc[1] - 430} L ${cc[0] - 60} ${cc[1] - 260} Z`} fill="#9A9AA6" />
            <path d={`M ${cc[0] + 300} ${cc[1] - 120} L ${cc[0] + 250} ${cc[1] - 430} L ${cc[0] + 60} ${cc[1] - 260} Z`} fill="#9A9AA6" />
            <path d={`M ${cc[0] - 250} ${cc[1] - 170} L ${cc[0] - 228} ${cc[1] - 350} L ${cc[0] - 120} ${cc[1] - 250} Z`} fill="#F2A0B0" strokeWidth={6} />
            <ellipse cx={cc[0]} cy={cc[1]} rx={360} ry={310} fill="#A9A9B4" />
          </g>
        </g>
        {[-1, 1].map((sg) => (
          <g key={sg}>
            <ellipse cx={cc[0] + sg * 140} cy={cc[1] - 40} rx={100} ry={80} fill="#FFE14D" opacity={0.85} filter="url(#glowWhite)" />
            <ellipse cx={cc[0] + sg * 140} cy={cc[1] - 40} rx={82} ry={66} fill="#FFD23A" stroke={INK} strokeWidth={9} />
            <ellipse cx={cc[0] + sg * 140 - sg * 30} cy={cc[1] - 40} rx={14} ry={58} fill="#141414" />
            <circle cx={cc[0] + sg * 140 - sg * 10} cy={cc[1] - 66} r={12} fill="#FFFFFF" />
          </g>
        ))}
        <path d={`M ${cc[0] - 34} ${cc[1] + 50} L ${cc[0] + 34} ${cc[1] + 50} L ${cc[0]} ${cc[1] + 84} Z`} fill="#E87A90" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {/* open mouth with fangs */}
        <path d={`M ${cc[0] - 110} ${cc[1] + 110} Q ${cc[0]} ${cc[1] + 270} ${cc[0] + 110} ${cc[1] + 110} Q ${cc[0]} ${cc[1] + 140} ${cc[0] - 110} ${cc[1] + 110} Z`} fill="#3A1418" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {[-1, 1].map((sg) => (
          <path key={`f${sg}`} d={`M ${cc[0] + sg * 80} ${cc[1] + 122} l ${sg * -18} 54 l ${sg * -16} -50 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        ))}
        {[-1, 1].map((sg) =>
          [-30, 0, 30].map((dy) => (
            <path key={`w${sg}${dy}`} d={`M ${cc[0] + sg * 170} ${cc[1] + 90 + dy * 0.4} q ${sg * 140} ${dy - 20} ${sg * 300} ${dy * 2}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          )),
        )}
        <Glow id="shrink-hero" cx={cx} cy={cy} r={520} color="#FFF3B0" intensity={0.9} />
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={1} baggy={1} hands={[[cx - 280, cy + 60], [cx + 270, cy + 20]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />

        <Arrow from={[440, 500]} to={[cx - 270, cy - 150]} width={34} />
      </svg>
      <HookText top="1 INCH" bottom="TALL" size={230} />
    </Thumb>
  );
};
