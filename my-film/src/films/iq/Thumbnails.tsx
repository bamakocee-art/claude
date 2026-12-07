// YouTube thumbnail for "What If Your IQ Doubled Every Minute?" (1280x720 still).
// Channel split-screen standard: MINUTE 1 (grinning, bulb glowing) vs MINUTE 30 (glowing eyes, frozen world, the Shadow).
// The bottom-right corner is kept clear for YouTube's duration badge.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow } from "../../components/Scenery";
import { JaggedDivider, SplitBackgrounds, Thumb, THUMB_GREEN, THUMB_INK as INK, THUMB_RED as RED, ThumbBadge as Badge, ThumbTitle as Title } from "../../components/Thumb";

const BigBulb: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <Glow id="thumb-bulb" cx={x} cy={y} r={340} color="#FFF3B0" intensity={1} />
    <circle cx={x} cy={y} r={70} fill="#FFF6C8" stroke={INK} strokeWidth={9} />
    <rect x={x - 32} y={y + 62} width={64} height={46} fill="url(#hatch)" stroke={INK} strokeWidth={7} />
    <path d={`M ${x - 24} ${y + 14} q 12 -34 24 0 q 12 34 24 0`} stroke={INK} strokeWidth={6} fill="none" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const a = Math.PI + (i / 6) * Math.PI;
      return <line key={i} x1={x + Math.cos(a) * 96} y1={y + Math.sin(a) * 96} x2={x + Math.cos(a) * 136} y2={y + Math.sin(a) * 136} stroke={INK} strokeWidth={9} strokeLinecap="round" />;
    })}
  </g>
);

export const ThumbIQSplit: React.FC = () => {
  const t = useT();
  const floor = 1010;
  // right hero (facing -1) and his eye positions
  const gx = 1290;
  const gs = 2.3;
  const eyes: [number, number][] = [8, 40].map((ex) => [gx - ex * gs, floor + 40 - 216 * gs]);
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

        {/* ---------- LEFT: MINUTE 1 ---------- */}
        <g clipPath="url(#leftHalf)">
          <BigBulb x={650} y={330} />
          <g filter="url(#sticker)">
            <Character x={420} y={floor + 40} t={t} scale={2.3} facing={1} brow={-0.5} mouth={1} item="glasses" hands={[null, [640, 720]]} />
          </g>
          {/* finished crossword */}
          <g transform="rotate(-8 700 760)">
            <rect x={600} y={680} width={210} height={170} fill="#FBF8F1" stroke={INK} strokeWidth={7} />
            {Array.from({ length: 25 }, (_, i) => (
              <rect key={i} x={622 + (i % 5) * 34} y={696 + Math.floor(i / 5) * 30} width={30} height={26} fill={INK} opacity={0.6} stroke={INK} strokeWidth={2} />
            ))}
          </g>
        </g>

        {/* ---------- RIGHT: MINUTE 30 ---------- */}
        <g clipPath="url(#rightHalf)">
          {/* frozen rain */}
          {Array.from({ length: 34 }, (_, i) => (
            <line key={i} x1={990 + ((i * 137) % 900)} y1={380 + ((i * 71) % 520)} x2={986 + ((i * 137) % 900)} y2={402 + ((i * 71) % 520)} stroke="#9FB4C7" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
          ))}
          <Character shadow x={1650} y={floor + 60} t={t} scale={2.5} facing={-1} />
          <g filter="url(#sticker)">
            <Character x={gx} y={floor + 40} t={t} scale={gs} facing={-1} brow={0.9} mouth={-0.4} item="glasses" />
          </g>
          {/* glowing white eyes behind the glasses */}
          {eyes.map(([ex, ey], i) => (
            <ellipse key={`g${i}`} cx={ex} cy={ey} rx={46} ry={30} fill="#FFFFFF" opacity={0.75} filter="url(#glowWhite)" />
          ))}
          {eyes.map(([ex, ey], i) => (
            <ellipse key={`e${i}`} cx={ex} cy={ey} rx={17} ry={17} fill="#FFFFFF" />
          ))}
        </g>

        <JaggedDivider />
      </svg>

      <Title text="MINUTE 1" x={40} y={16} size={170} color="#FFFFFF" rotate={-4} />
      <Badge text="IQ 200" x={70} y={240} fill={THUMB_GREEN} rotate={-3} />
      <Title text="MINUTE 30" x={30} y={16} size={160} color={RED} align="right" rotate={3} glow="rgba(255,255,255,0.85)" />
      <Badge text="IQ ∞" x={1560} y={240} fill={RED} icon rotate={3} />
    </Thumb>
  );
};
