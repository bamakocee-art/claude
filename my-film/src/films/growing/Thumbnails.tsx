// YouTube thumbnail for "What If You Never Stopped Growing?" (1280x720 still).
// Channel split-screen standard: DAY 1 (normal size, next to his front door) vs DAY 365 (36 ft, towering over a town at night).
// The bottom-right corner is kept clear for YouTube's duration badge.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, HouseFront, PowerPole, SmallCar } from "../../components/Scenery";
import { Arrow, Burst, FrontFace, HookText } from "../../components/Thumb";
import { JaggedDivider, SplitBackgrounds, Thumb, THUMB_GREEN, THUMB_INK as INK, THUMB_RED as RED, ThumbBadge as Badge, ThumbTitle as Title } from "../../components/Thumb";

export const ThumbGrowSplit: React.FC = () => {
  const t = useT();
  const floor = 1010;
  const gx = 1255;
  const gs = 2.5;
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

        {/* ---------- LEFT: DAY 1, normal size ---------- */}
        <g clipPath="url(#leftHalf)">
          <line x1={0} y1={floor} x2={960} y2={floor} stroke={INK} strokeWidth={8} />
          {/* front door: taller than him */}
          <rect x={560} y={250} width={340} height={floor - 250} fill="#F3EEE3" stroke={INK} strokeWidth={9} />
          <rect x={600} y={300} width={260} height={300} fill="url(#hatchLight)" stroke={INK} strokeWidth={5} />
          <circle cx={850} cy={680} r={16} fill={INK} />
          <g filter="url(#sticker)">
            <Character x={370} y={floor} t={t} scale={2.25} facing={1} brow={-0.5} mouth={1} hands={[null, [640, 520]]} item="cap" />
          </g>
        </g>

        {/* ---------- RIGHT: DAY 365, 36 ft ---------- */}
        <g clipPath="url(#rightHalf)">
          {/* tiny sleeping town */}
          <HouseFront t={t} x={960} floor={floor} s={0.6} seed={2} lit={1} />
          <HouseFront t={t} x={1400} floor={floor} s={0.55} seed={3} lit={1} />
          <HouseFront t={t} x={1640} floor={floor} s={0.6} seed={4} lit={1} />
          <PowerPole t={t} x={1210} floor={floor} s={0.6} gap={400} height={300} />
          <line x1={960} y1={floor} x2={1920} y2={floor} stroke="#000" strokeWidth={8} opacity={0.7} />
          <g filter="url(#sticker)">
            <Character x={gx} y={floor} t={t} scale={gs} facing={-1} brow={1} mouth={-0.6} mouthOpen={0.4} item="cap" capSmall={1} tight={1} />
          </g>
          <SmallCar t={t} x={1470} floor={floor} s={0.6} facing={-1} />
          {/* glowing red stress cracks in his legs */}
          <g filter="url(#glowRed)">
            {[
              `M ${gx - 40} ${floor - 170} l 16 24 l -12 18 l 18 26`,
              `M ${gx + 30} ${floor - 150} l -14 22 l 14 18 l -10 24`,
            ].map((d, i) => (
              <path key={i} d={d} stroke="#FF3B3B" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </g>
        </g>

        <JaggedDivider />
      </svg>

      <Title text="DAY 1" x={40} y={16} size={220} color="#FFFFFF" rotate={-4} />
      <Badge text={`5'9"`} x={70} y={258} fill={THUMB_GREEN} rotate={-3} />
      <Title text="DAY 365" x={40} y={16} size={220} color={RED} align="right" rotate={3} glow="rgba(255,255,255,0.85)" />
      <Badge text="36 FT" x={1520} y={258} fill={RED} icon rotate={3} />
    </Thumb>
  );
};

// ======================================================================
// Single-scene thumbnail: a 36-foot hero towering over a house, cap perched on top, shirt far too small.
// Bottom-right corner kept empty for YouTube's duration badge.
// ======================================================================
export const ThumbGrowSingle: React.FC = () => {
  const t = useT();
  const s = 3.3;
  const cx = 1200;
  const cy = 600;
  const floor = cy + 212 * s; // his feet, well below the frame
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 62% 30%, #8FE0FF 0%, #3C9BFF 30%, #1F4FC4 62%, #0B1A5E 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Burst cx={cx} cy={cy - 120} color="#FFFFFF" opacity={0.22} />
        {/* clouds drifting past at his head height */}
        {[
          [1740, 210, 1],
          [1760, 560, 0.75],
        ].map(([x, y, k], i) => (
          <g key={i} fill="#FFFFFF" stroke={INK} strokeWidth={6}>
            <ellipse cx={x} cy={y} rx={150 * k} ry={52 * k} />
            <circle cx={x - 60 * k} cy={y - 30 * k} r={54 * k} />
            <circle cx={x + 40 * k} cy={y - 44 * k} r={66 * k} />
            <ellipse cx={x} cy={y + 4 * k} rx={140 * k} ry={44 * k} stroke="none" />
          </g>
        ))}
        {/* a two-storey house: its roof only reaches his chest */}
        <HouseFront t={t} x={190} floor={floor} s={1.85} seed={2} lit={1} />

        <g filter="url(#sticker)">
          <Character x={cx} y={floor} t={t} scale={s} facing={1} item="cap" capSmall={1} tight={1} hands={[[cx - 290, cy + 30], [cx + 290, cy + 30]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" coverTop={-50} />
        {/* the ground shaking */}
        {[-1, 1].map((sg) => (
          <path key={sg} d={`M ${cx + sg * 290} ${cy - 330} l ${sg * 50} -40 m ${-sg * 6} 70 l ${sg * 66} -10`} stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" />
        ))}

        <Arrow from={[560, 470]} to={[500, 730]} width={34} />
      </svg>
      <HookText top="36 FEET" bottom="TALL!" size={205} />
    </Thumb>
  );
};
