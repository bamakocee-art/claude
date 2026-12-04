// YouTube thumbnail for "What If You Could Never Feel Pain?" (1280x720 still).
// Split screen: DAY 1 (bright, grinning, hand on the burner) vs YEAR 1 (the Shadow, in casts, cracked).
// The bottom-right corner is kept clear for YouTube's duration badge.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow } from "../../components/Scenery";
import { Thumb } from "../../components/Thumb";

const INK = "#1E1E1E";
const RED = "#E8283C";

const Title: React.FC<{ text: string; x: number; y: number; size: number; color: string; align?: "left" | "right"; rotate?: number; glow?: string }> = ({ text, x, y, size, color, align = "left", rotate = 0, glow }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      ...(align === "left" ? { left: x } : { right: x }),
      fontFamily: "Caveat",
      fontWeight: 600,
      fontSize: size,
      lineHeight: 1,
      color,
      whiteSpace: "nowrap",
      rotate: `${rotate}deg`,
      WebkitTextStroke: `${size * 0.11}px ${INK}`,
      paintOrder: "stroke fill",
      textShadow: glow ? `0 0 ${size * 0.12}px ${glow}, 0 0 ${size * 0.05}px ${glow}, ${size * 0.035}px ${size * 0.05}px 0 ${INK}` : `${size * 0.035}px ${size * 0.05}px 0 ${INK}`,
      letterSpacing: size * 0.03,
    }}
  >
    {text}
  </div>
);

const Badge: React.FC<{ text: string; x: number; y: number; fill: string; icon?: boolean; rotate?: number }> = ({ text, x, y, fill, icon = false, rotate = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      rotate: `${rotate}deg`,
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "6px 30px 10px",
      background: fill,
      border: `9px solid ${INK}`,
      borderRadius: 28,
      boxShadow: `8px 10px 0 ${INK}`,
      fontFamily: "Caveat",
      fontWeight: 600,
      fontSize: 92,
      lineHeight: 1,
      color: "#FFFFFF",
      WebkitTextStroke: `9px ${INK}`,
      paintOrder: "stroke fill",
      whiteSpace: "nowrap",
    }}
  >
    {icon ? (
      <svg width={84} height={76} viewBox="0 0 84 76">
        <path d="M 42 6 L 80 72 L 4 72 Z" fill="#FFD23F" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 42 28 L 42 50" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <circle cx={42} cy={61} r={5} fill={INK} />
      </svg>
    ) : null}
    {text}
  </div>
);

// jagged divider down the middle
const zig = Array.from({ length: 19 }, (_, k) => `${k === 0 ? "M" : "L"} ${960 + (k % 2 ? 34 : -34)} ${k * 62 - 20}`).join(" ");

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
      <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1080, background: "radial-gradient(circle at 45% 55%, #FFE36A 0%, #FFC233 45%, #F58A1F 100%)" }} />
      <div style={{ position: "absolute", left: 960, top: 0, width: 960, height: 1080, background: "radial-gradient(circle at 45% 50%, #3B1D5C 0%, #1D0E30 55%, #07040C 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <defs>
          <filter id="glowRed" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={10} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glowWhite" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation={14} />
          </filter>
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
        <path d={zig} stroke="#FF2A2A" strokeWidth={46} fill="none" strokeLinejoin="miter" filter="url(#glowRed)" opacity={0.9} />
        <path d={zig} stroke={INK} strokeWidth={30} fill="none" strokeLinejoin="miter" />
        <path d={zig} stroke="#FFD23F" strokeWidth={16} fill="none" strokeLinejoin="miter" />
      </svg>

      {/* ---------- text: 2–3 words per side, all in the top half ---------- */}
      <Title text="DAY 1" x={40} y={16} size={220} color="#FFFFFF" rotate={-4} />
      <Badge text="0% PAIN" x={70} y={258} fill="#2FBF4A" rotate={-3} />
      <Title text="YEAR 1" x={40} y={16} size={220} color={RED} align="right" rotate={3} glow="rgba(255,255,255,0.85)" />
      <Badge text="DANGER" x={1450} y={258} fill={RED} icon rotate={3} />
    </Thumb>
  );
};
