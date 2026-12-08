// YouTube thumbnail for "What If You Could Never Feel Pain?" (1280x720 still).
// Split screen: DAY 1 (bright, grinning, hand on the burner) vs YEAR 1 (the Shadow, in casts, cracked).
// The bottom-right corner is kept clear for YouTube's duration badge.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow } from "../../components/Scenery";
import { Arrow, Burst, FrontFace, HookText, ThumbBolt } from "../../components/Thumb";
import { JaggedDivider, SplitBackgrounds, Thumb, THUMB_GREEN, THUMB_INK as INK, THUMB_RED as RED, ThumbBadge as Badge, ThumbTitle as Title } from "../../components/Thumb";



export const ThumbPainSplit: React.FC = () => {
  const t = useT();
  // left: hero with his hand flat on the burner
  const hx = 420;
  const hs = 2.55;
  const hHeadY = 590;
  const burner: [number, number] = [700, 812];
  // right: the Shadow, scale s (drawn 1.2x taller)
  const sx = 1330;
  const s = 2.2;
  const sy = s * 1.2;
  const sHeadY = 590;
  const sY = sHeadY + 212 * sy;
  const P = (lx: number, ly: number): [number, number] => [sx - lx * s, sY + ly * sy]; // facing -1
  const eyes = [P(12, -216), P(44, -216)];
  const shoulderF = P(26, -132);
  const shoulderB = P(-26, -132);
  const handF: [number, number] = [sx - 120, 850];
  const handB: [number, number] = [sx + 130, 860];
  const hipF = P(12, -78);
  const footF = P(19, 0);
  return (
    <Thumb>
      {/* backgrounds */}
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

        {/* ---------- LEFT: DAY 1 ---------- */}
        <g clipPath="url(#leftHalf)">
          {/* stove */}
          <rect x={520} y={822} width={460} height={340} rx={10} fill="#F3EEE3" stroke={INK} strokeWidth={8} />
          <rect x={560} y={870} width={360} height={150} rx={8} fill="url(#hatchLight)" stroke={INK} strokeWidth={6} />
          <Glow id="thumb-burner" cx={burner[0]} cy={burner[1]} r={300} color="#FF5A1F" intensity={1} />
          <ellipse cx={burner[0]} cy={burner[1]} rx={120} ry={22} fill={RED} stroke={INK} strokeWidth={7} filter="url(#glowRed)" />
          <ellipse cx={burner[0]} cy={burner[1]} rx={78} ry={12} fill="#FFB020" opacity={0.9} />
          {/* steam */}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={burner[0] - 70 + i * 40 + (i % 2) * 20} cy={740 - i * 70} r={34 + i * 12} fill="#FFFFFF" stroke={INK} strokeWidth={5} opacity={0.9 - i * 0.13} />
          ))}
          <g filter="url(#sticker)">
            <Character x={hx} y={hHeadY + 212 * hs} t={t} scale={hs} facing={1} brow={-0.5} mouth={1} hands={[null, [burner[0] - 20, burner[1] - 18]]} />
          </g>
          {/* sizzle marks around the hand */}
          {[-1, 1].map((sgn) => (
            <path key={sgn} d={`M ${burner[0] - 20 + sgn * 70} ${burner[1] - 60} l ${sgn * 30} -30 m ${-sgn * 10} 40 l ${sgn * 40} -10`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          ))}
        </g>

        {/* ---------- RIGHT: YEAR 1 ---------- */}
        <g clipPath="url(#rightHalf)">
          <Character shadow x={sx} y={sY} t={t} scale={s} facing={-1} hands={[handB, handF]} />
          {/* casts on the front arm and front leg */}
          {[
            [shoulderF, handF],
            [hipF, footF],
          ].map(([a, b], i) => {
            const m: [number, number] = [a[0] + (b[0] - a[0]) * 0.3, a[1] + (b[1] - a[1]) * 0.3];
            return (
              <g key={i}>
                <path d={`M ${m[0]} ${m[1]} L ${b[0]} ${b[1] - 10}`} stroke={INK} strokeWidth={84} strokeLinecap="round" />
                <path d={`M ${m[0]} ${m[1]} L ${b[0]} ${b[1] - 10}`} stroke="#F7F3EA" strokeWidth={66} strokeLinecap="round" />
                {[0.3, 0.6].map((q) => (
                  <path key={q} d={`M ${m[0] + (b[0] - m[0]) * q - 26} ${m[1] + (b[1] - m[1]) * q} l 52 6`} stroke={INK} strokeWidth={4} opacity={0.5} />
                ))}
              </g>
            );
          })}
          {/* back arm in a sling-style cast too */}
          <path d={`M ${shoulderB[0] + (handB[0] - shoulderB[0]) * 0.3} ${shoulderB[1] + (handB[1] - shoulderB[1]) * 0.3} L ${handB[0]} ${handB[1]}`} stroke={INK} strokeWidth={80} strokeLinecap="round" />
          <path d={`M ${shoulderB[0] + (handB[0] - shoulderB[0]) * 0.3} ${shoulderB[1] + (handB[1] - shoulderB[1]) * 0.3} L ${handB[0]} ${handB[1]}`} stroke="#F7F3EA" strokeWidth={62} strokeLinecap="round" />
          {/* glowing red internal damage cracks */}
          <g filter="url(#glowRed)">
            {[
              `M ${sx - 60} ${sHeadY - 120} l 30 50 l -24 30 l 40 60 l -14 40`,
              `M ${sx + 70} ${sHeadY - 40} l -20 40 l 30 20 l -16 50`,
              `M ${sx - 20} ${sY - 330} l 26 40 l -30 34 l 34 50 l -10 46`,
              `M ${sx + 40} ${sY - 250} l -22 36 l 26 30`,
            ].map((d, i) => (
              <path key={i} d={d} stroke="#FF3B3B" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </g>
          {/* glowing white eyes */}
          {eyes.map(([ex, ey], i) => (
            <ellipse key={`g${i}`} cx={ex} cy={ey} rx={70} ry={30} fill="#FFFFFF" opacity={0.7} filter="url(#glowWhite)" />
          ))}
          {eyes.map(([ex, ey], i) => (
            <ellipse key={`e${i}`} cx={ex} cy={ey} rx={13 * s} ry={4.2 * s} fill="#FFFFFF" transform={`rotate(${i === 0 ? -12 : 12} ${ex} ${ey})`} />
          ))}
        </g>

        {/* ---------- glowing jagged divider ---------- */}
        <JaggedDivider />
      </svg>

      {/* ---------- text: 2–3 words per side, all in the top half ---------- */}
      <Title text="DAY 1" x={40} y={16} size={220} color="#FFFFFF" rotate={-4} />
      <Badge text="0% PAIN" x={70} y={258} fill={THUMB_GREEN} rotate={-3} />
      <Title text="YEAR 1" x={40} y={16} size={220} color={RED} align="right" rotate={3} glow="rgba(255,255,255,0.85)" />
      <Badge text="DANGER" x={1450} y={258} fill={RED} icon rotate={3} />
    </Thumb>
  );
};

// ======================================================================
// Single-scene thumbnail: one zoomed-in hero grinning with his hand flat on a red-hot burner.
// Bottom-right corner kept empty for YouTube's duration badge.
// ======================================================================
export const ThumbPainSingle: React.FC = () => {
  const t = useT();
  const s = 3.2;
  const cx = 1220;
  const cy = 600;
  const burner: [number, number] = [700, 930];
  const flame = (x: number, y: number, k: number) => `M ${x} ${y} q ${-38 * k} ${-60 * k} ${-6 * k} ${-130 * k} q ${6 * k} ${50 * k} ${30 * k} ${60 * k} q ${18 * k} ${-30 * k} ${8 * k} ${-60 * k} q ${44 * k} ${60 * k} ${14 * k} ${130 * k} Z`;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 60% 40%, #B3182C 0%, #6A0A1C 38%, #2A0410 70%, #0E0106 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Burst cx={burner[0]} cy={burner[1]} color="#FF6A2A" opacity={0.3} />
        <Glow id="pain-fire" cx={burner[0]} cy={burner[1] - 60} r={620} color="#FF5A1F" intensity={1} />

        {/* the stove top */}
        <rect x={330} y={burner[1] + 10} width={740} height={260} rx={14} fill="#3A3A44" stroke={INK} strokeWidth={9} />
        <rect x={330} y={burner[1] + 10} width={740} height={34} rx={10} fill="#55555F" stroke={INK} strokeWidth={6} />
        <ellipse cx={burner[0]} cy={burner[1] + 18} rx={190} ry={36} fill={RED} stroke={INK} strokeWidth={8} filter="url(#glowRed)" />
        <ellipse cx={burner[0]} cy={burner[1] + 18} rx={130} ry={20} fill="#FFB020" />

        {/* flames licking up round his hand */}
        <g filter="url(#glowRed)">
          {[
            [560, 1.2, "#FF5A1F"],
            [640, 1.6, "#FF7A1F"],
            [790, 1.5, "#FF5A1F"],
            [860, 1.1, "#FF7A1F"],
          ].map(([x, k, c], i) => (
            <path key={i} d={flame(x as number, burner[1] + 10, k as number)} fill={c as string} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          ))}
        </g>
        {[
          [575, 1.2 * 0.55],
          [655, 1.6 * 0.55],
          [805, 1.5 * 0.55],
          [870, 1.1 * 0.55],
        ].map(([x, k], i) => (
          <path key={i} d={flame(x, burner[1] + 8, k)} fill="#FFE14D" />
        ))}

        {/* the hero: zoomed right in, grinning, hand flat on the fire */}
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={1} hands={[[cx + 330, cy + 40], [burner[0] + 10, burner[1] - 10]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="grin" sweat={false} />
        {/* plasters */}
        {[
          [cx - 34 * s, cy - 58 * s, -24],
          [cx + 50 * s, cy + 22 * s, 30],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`rotate(${r} ${x} ${y})`}>
            <rect x={x - 30 * s * 0.6} y={y - 9 * s * 0.6} width={60 * s * 0.6} height={18 * s * 0.6} rx={8} fill="#F3DCC0" stroke={INK} strokeWidth={6} />
            <rect x={x - 8 * s * 0.6} y={y - 9 * s * 0.6} width={16 * s * 0.6} height={18 * s * 0.6} fill="#E3C3A0" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {/* sizzle marks */}
        {[-1, 1].map((sg) => (
          <path key={sg} d={`M ${burner[0] + sg * 120} ${burner[1] - 120} l ${sg * 40} -40 m ${-sg * 14} 54 l ${sg * 52} -14`} stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
        ))}
        <ThumbBolt x={cx + 420} y={cy - 360} s={1.3} rot={20} />
        <ThumbBolt x={cx - 420} y={cy - 280} s={1.1} rot={-25} />

        <Arrow from={[430, 500]} to={[burner[0] - 30, burner[1] - 170]} width={34} />
      </svg>
      <HookText top="PAIN:" bottom="0%" size={230} />
    </Thumb>
  );
};
