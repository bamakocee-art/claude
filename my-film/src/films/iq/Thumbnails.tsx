// YouTube thumbnail for "What If Your IQ Doubled Every Minute?" (1280x720 still).
// Channel split-screen standard, pushed for CTR:
//   LEFT  MINUTE 1  — smug toothy grin, raised eyebrow, blazing idea bulb, crossword with a green tick.
//   RIGHT MINUTE 30 — screaming face, huge glowing eyes, a glowing brain bursting out of his cracked head, the Shadow behind.
// Faces are drawn larger and more extreme than the film's dot-eye faces so they read on a phone.
// The bottom-right corner is kept clear for YouTube's duration badge.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow } from "../../components/Scenery";
import { Arrow, Burst, JaggedDivider, SplitBackgrounds, Thumb, THUMB_GREEN, THUMB_INK as INK, THUMB_RED as RED, ThumbBadge as Badge, ThumbTitle as Title } from "../../components/Thumb";

const SKIN = "#F4B26A";
const GLASS = "#E8283C";
const MOUTH = "#3A1418";
const TONGUE = "#F27A8A";

const BigBulb: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <Glow id="thumb-bulb" cx={x} cy={y} r={420} color="#FFFFFF" intensity={1} />
    <circle cx={x} cy={y} r={82} fill="#FFF9D6" filter="url(#glowWhite)" />
    <circle cx={x} cy={y} r={72} fill="#FFF6C8" stroke={INK} strokeWidth={10} />
    <rect x={x - 34} y={y + 64} width={68} height={50} fill="url(#hatch)" stroke={INK} strokeWidth={8} />
    <path d={`M ${x - 26} ${y + 16} q 13 -38 26 0 q 13 38 26 0`} stroke={INK} strokeWidth={7} fill="none" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const a = Math.PI + (i / 6) * Math.PI;
      return <line key={i} x1={x + Math.cos(a) * 100} y1={y + Math.sin(a) * 100} x2={x + Math.cos(a) * 150} y2={y + Math.sin(a) * 150} stroke={INK} strokeWidth={11} strokeLinecap="round" />;
    })}
  </g>
);

// thick hand-drawn line helper
const L: React.FC<{ d: string; w?: number; c?: string }> = ({ d, w = 12, c = INK }) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;

// LEFT: smug grin (facing right, so the face sits toward +x)
const SmugFace: React.FC<{ cx: number; cy: number; s: number }> = ({ cx, cy, s }) => {
  const P = (x: number, y: number) => `${cx + x * s} ${cy + y * s}`;
  const eyes = [10, 44];
  return (
    <g>
      <circle cx={cx} cy={cy} r={74 * s - 6} fill={SKIN} />
      {/* blush */}
      <ellipse cx={cx - 8 * s} cy={cy + 22 * s} rx={14 * s} ry={7 * s} fill="#F0857A" opacity={0.55} />
      <ellipse cx={cx + 64 * s} cy={cy + 16 * s} rx={10 * s} ry={6 * s} fill="#F0857A" opacity={0.55} />
      {/* eyes: big, confident, with glints */}
      {eyes.map((ex, i) => (
        <g key={i}>
          <ellipse cx={cx + ex * s} cy={cy - 6 * s} rx={8.5 * s} ry={(i === 0 ? 9 : 11) * s} fill={INK} />
          <circle cx={cx + (ex + 3) * s} cy={cy - 10 * s} r={3 * s} fill="#FFFFFF" />
        </g>
      ))}
      {/* half-lid on the back eye: smug */}
      <L d={`M ${P(-2, -14)} Q ${P(10, -19)} ${P(21, -13)}`} w={4 * s} />
      {/* glasses */}
      {eyes.map((ex, i) => (
        <circle key={i} cx={cx + ex * s} cy={cy - 6 * s} r={19 * s} fill="none" stroke={GLASS} strokeWidth={4.5 * s} />
      ))}
      <L d={`M ${P(29, -8)} Q ${P(27, -14)} ${P(25, -8)}`} w={4 * s} c={GLASS} />
      <L d={`M ${P(-9, -10)} L ${P(-60, -16)}`} w={4 * s} c={GLASS} />
      {/* brows: back one arched way up, front one low and cocky */}
      <L d={`M ${P(-8, -40)} Q ${P(8, -58)} ${P(26, -44)}`} w={6 * s} />
      <L d={`M ${P(32, -34)} Q ${P(48, -40)} ${P(64, -30)}`} w={6 * s} />
      {/* huge toothy grin */}
      <path d={`M ${P(-6, 18)} Q ${P(28, 30)} ${P(66, 10)} Q ${P(60, 62)} ${P(26, 62)} Q ${P(0, 58)} ${P(-6, 18)} Z`} fill={MOUTH} stroke={INK} strokeWidth={4 * s} strokeLinejoin="round" />
      <path d={`M ${P(-3, 20)} Q ${P(28, 31)} ${P(63, 12)} L ${P(60, 24)} Q ${P(28, 40)} ${P(0, 31)} Z`} fill="#FFFFFF" />
      <path d={`M ${P(12, 56)} Q ${P(28, 44)} ${P(46, 54)} Q ${P(30, 62)} ${P(12, 56)} Z`} fill={TONGUE} />
      {/* sparkle on the glasses */}
      <path d={`M ${P(60, -26)} l ${3 * s} ${8 * s} l ${8 * s} ${3 * s} l ${-8 * s} ${3 * s} l ${-3 * s} ${8 * s} l ${-3 * s} ${-8 * s} l ${-8 * s} ${-3 * s} l ${8 * s} ${-3 * s} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
    </g>
  );
};

// RIGHT: screaming, eyes blazing, brain bursting out (facing left, so the face sits toward -x)
const PanicHead: React.FC<{ cx: number; cy: number; s: number }> = ({ cx, cy, s }) => {
  const P = (x: number, y: number) => `${cx + x * s} ${cy + y * s}`;
  const R = 74 * s;
  const eyes = [-10, -44];
  // jagged skull line where the brain breaks out
  const zig = [-76, -58, -40, -22, -4, 14, 32, 50, 68, 80].map((x, i) => [x, -42 + (i % 2 ? -12 : 8)] as [number, number]);
  const zigPath = zig.map(([x, y], i) => `${i ? "L" : "M"} ${P(x, y)}`).join(" ");
  return (
    <g>
      <defs>
        <clipPath id="panicHead">
          <circle cx={cx} cy={cy} r={R - 5} />
        </clipPath>
      </defs>
      {/* the brain, bulging up out of the head */}
      <ellipse cx={cx} cy={cy - 70 * s} rx={88 * s} ry={58 * s} fill="#FF6FB1" opacity={0.6} filter="url(#glowRed)" />
      {[
        [-52, -70, 34],
        [-18, -96, 38],
        [22, -98, 37],
        [56, -74, 32],
        [-30, -56, 34],
        [18, -60, 36],
        [52, -48, 26],
        [-60, -42, 24],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={cx + x * s} cy={cy + y * s} r={r * s} fill="#F7A6C9" stroke={INK} strokeWidth={3.5 * s} />
      ))}
      {[
        `M ${P(-60, -78)} q ${10 * s} ${-14 * s} ${22 * s} ${-2 * s} q ${10 * s} ${12 * s} ${22 * s} 0`,
        `M ${P(-8, -108)} q ${12 * s} ${10 * s} ${4 * s} ${24 * s} q ${-8 * s} ${12 * s} ${8 * s} ${20 * s}`,
        `M ${P(30, -100)} q ${14 * s} ${4 * s} ${10 * s} ${20 * s} q ${-4 * s} ${14 * s} ${14 * s} ${18 * s}`,
        `M ${P(-40, -60)} q ${12 * s} ${8 * s} ${26 * s} ${-2 * s}`,
      ].map((d, i) => (
        <path key={i} d={d} stroke={INK} strokeWidth={2.6 * s} fill="none" strokeLinecap="round" />
      ))}
      {/* the head below the crack: redraw skin so the brain sits "inside" */}
      <g clipPath="url(#panicHead)">
        <path d={`${zigPath} L ${P(90, 90)} L ${P(-90, 90)} Z`} fill={SKIN} />
      </g>
      {/* glowing red crack along the break + down the head */}
      <g filter="url(#glowRed)">
        <path d={zigPath} stroke="#FF3B3B" strokeWidth={4 * s} fill="none" strokeLinejoin="round" />
        <path d={`M ${P(58, -34)} l ${-8 * s} ${16 * s} l ${10 * s} ${10 * s} l ${-6 * s} ${16 * s}`} stroke="#FF3B3B" strokeWidth={3.2 * s} fill="none" strokeLinejoin="round" />
      </g>
      {/* electric sparks around the brain */}
      <g filter="url(#glowWhite)">
        {[
          `M ${P(-96, -80)} l ${-16 * s} ${-10 * s} l ${10 * s} ${-6 * s} l ${-18 * s} ${-14 * s}`,
          `M ${P(96, -86)} l ${16 * s} ${-12 * s} l ${-8 * s} ${-6 * s} l ${18 * s} ${-12 * s}`,
          `M ${P(0, -140)} l ${-6 * s} ${-16 * s} l ${10 * s} ${-2 * s} l ${-6 * s} ${-18 * s}`,
        ].map((d, i) => (
          <path key={i} d={d} stroke="#FFE14D" strokeWidth={4.5 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>
      {/* blazing eyes */}
      {eyes.map((ex, i) => (
        <ellipse key={`h${i}`} cx={cx + ex * s} cy={cy - 6 * s} rx={26 * s} ry={22 * s} fill="#FFFFFF" opacity={0.85} filter="url(#glowWhite)" />
      ))}
      {eyes.map((ex, i) => (
        <g key={`e${i}`}>
          <ellipse cx={cx + ex * s} cy={cy - 6 * s} rx={14 * s} ry={16 * s} fill="#FFFFFF" stroke={INK} strokeWidth={3 * s} />
          <circle cx={cx + ex * s} cy={cy - 4 * s} r={3.2 * s} fill={INK} />
        </g>
      ))}
      {/* glasses, one lens cracked */}
      {eyes.map((ex, i) => (
        <circle key={`g${i}`} cx={cx + ex * s} cy={cy - 6 * s} r={20 * s} fill="none" stroke={GLASS} strokeWidth={4.5 * s} />
      ))}
      <L d={`M ${P(-58, -18)} l ${8 * s} ${8 * s} l ${-4 * s} ${8 * s} l ${10 * s} ${8 * s}`} w={1.6 * s} c="#FFFFFF" />
      <L d={`M ${P(-30, -8)} Q ${P(-27, -14)} ${P(-24, -8)}`} w={4 * s} c={GLASS} />
      <L d={`M ${P(10, -10)} L ${P(60, -16)}`} w={4 * s} c={GLASS} />
      {/* brows shot up in terror */}
      <L d={`M ${P(-70, -30)} Q ${P(-56, -42)} ${P(-34, -38)}`} w={6 * s} />
      <L d={`M ${P(-20, -38)} Q ${P(2, -42)} ${P(14, -28)}`} w={6 * s} />
      {/* screaming mouth */}
      <ellipse cx={cx - 26 * s} cy={cy + 44 * s} rx={20 * s} ry={26 * s} fill={MOUTH} stroke={INK} strokeWidth={4 * s} />
      <path d={`M ${P(-40, 30)} Q ${P(-26, 22)} ${P(-12, 30)} L ${P(-14, 34)} Q ${P(-26, 28)} ${P(-38, 34)} Z`} fill="#FFFFFF" />
      <ellipse cx={cx - 26 * s} cy={cy + 60 * s} rx={11 * s} ry={7 * s} fill={TONGUE} />
      {/* sweat */}
      {[
        [40, -6, 1],
        [-86, 10, 0.8],
        [52, 30, 0.7],
      ].map(([x, y, k], i) => (
        <path key={i} d={`M ${P(x, y)} q ${-7 * s * k} ${12 * s * k} 0 ${16 * s * k} q ${7 * s * k} ${-4 * s * k} 0 ${-16 * s * k} Z`} fill="#7FC8F8" stroke={INK} strokeWidth={2.5 * s} />
      ))}
    </g>
  );
};

export const ThumbIQSplit: React.FC = () => {
  const t = useT();
  const floor = 1010;
  // left hero
  const lx = 390;
  const ls = 2.5;
  const ly = floor + 90;
  const lcy = ly - 212 * ls;
  // right hero (facing -1)
  const gx = 1300;
  const gs = 2.35;
  const gy = floor + 110;
  const gcy = gy - 212 * gs;
  // the Shadow's eyes
  const sx = 1700;
  const ss = 2.6;
  const sY = floor + 60;
  const sEyes: [number, number][] = [12, 44].map((lx2) => [sx - lx2 * ss, sY - 216 * ss * 1.2]);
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
          {/* sunburst behind him */}
          {Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            const b = a + Math.PI / 36;
            const R = 1400;
            return <path key={i} d={`M ${lx + 120} ${lcy} L ${lx + 120 + Math.cos(a) * R} ${lcy + Math.sin(a) * R} L ${lx + 120 + Math.cos(b) * R} ${lcy + Math.sin(b) * R} Z`} fill="#FFFFFF" opacity={0.22} />;
          })}
          <BigBulb x={700} y={330} />
          <g filter="url(#sticker)">
            <Character x={lx} y={ly} t={t} scale={ls} facing={1} brow={-0.5} mouth={1} hands={[null, [650, 820]]} />
          </g>
          <SmugFace cx={lx} cy={lcy} s={ls} />
          {/* finished crossword + green tick */}
          <g transform="rotate(-8 720 860)">
            <rect x={610} y={770} width={230} height={180} fill="#FBF8F1" stroke={INK} strokeWidth={8} />
            {Array.from({ length: 25 }, (_, i) => (
              <rect key={i} x={634 + (i % 5) * 37} y={788 + Math.floor(i / 5) * 32} width={33} height={28} fill={INK} opacity={0.6} stroke={INK} strokeWidth={2} />
            ))}
            <path d="M 650 860 l 60 60 l 130 -150" stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 650 860 l 60 60 l 130 -150" stroke={THUMB_GREEN} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>

        {/* ---------- RIGHT: MINUTE 30 ---------- */}
        <g clipPath="url(#rightHalf)">
          <Glow id="thumb-panic" cx={gx} cy={gcy - 120} r={620} color="#FF2A55" intensity={0.9} />
          {/* frozen rain */}
          {Array.from({ length: 30 }, (_, i) => (
            <line key={i} x1={990 + ((i * 137) % 900)} y1={420 + ((i * 71) % 480)} x2={986 + ((i * 137) % 900)} y2={444 + ((i * 71) % 480)} stroke="#9FB4C7" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
          ))}
          <Character shadow x={sx} y={sY} t={t} scale={ss} facing={-1} />
          {sEyes.map(([ex, ey], i) => (
            <ellipse key={i} cx={ex} cy={ey} rx={52} ry={20} fill="#FFFFFF" opacity={0.75} filter="url(#glowWhite)" />
          ))}
          <g filter="url(#sticker)">
            <Character x={gx} y={gy} t={t} scale={gs} facing={-1} brow={1} mouth={-0.6} hands={[[gx - 200, gcy + 40], [gx + 190, gcy + 50]]} />
          </g>
          <PanicHead cx={gx} cy={gcy} s={gs} />
        </g>

        <JaggedDivider />
      </svg>

      <Title text="MINUTE 1" x={40} y={16} size={170} color="#FFFFFF" rotate={-4} />
      <Badge text="IQ 200" x={70} y={232} fill={THUMB_GREEN} rotate={-3} />
      <Title text="MINUTE 30" x={30} y={16} size={160} color={RED} align="right" rotate={3} glow="rgba(255,255,255,0.85)" />
      <Badge text="IQ ∞" x={1590} y={232} fill={RED} icon rotate={3} />
    </Thumb>
  );
};

// ======================================================================
// Single-scene thumbnail (Grocery "-Extreme" composition: one zoomed-in subject, one text hook, one arrow).
// No split screen, no divider, no pill badges. Bottom-right corner kept empty for the duration badge.
// ======================================================================
const NEON_A = "#7B5CFF";
const NEON_B = "#4FC3FF";
const BOLT = "#FFE14D";

const Bolt: React.FC<{ x: number; y: number; s: number; rot: number }> = ({ x, y, s, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 10 -60 L -22 6 L 2 6 L -12 60 L 26 -10 L 2 -10 L 18 -60 Z" fill={BOLT} stroke={INK} strokeWidth={5} strokeLinejoin="round" filter="url(#glowBolt)" />
    <path d="M 10 -60 L -22 6 L 2 6 L -12 60 L 26 -10 L 2 -10 L 18 -60 Z" fill={BOLT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

const Equation: React.FC<{ x: number; y: number; text: string; size: number; rot: number; color?: string }> = ({ x, y, text, size, rot, color = "#FFFFFF" }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={size} fill={color} stroke="#0B0620" strokeWidth={size * 0.12} paintOrder="stroke" transform={`rotate(${rot} ${x} ${y})`} filter="url(#glowSoft)">
    {text}
  </text>
);

// the shocked face, drawn frontal and big; neon brain bursting out of the top
const MegaBrainHead: React.FC<{ cx: number; cy: number; s: number }> = ({ cx, cy, s }) => {
  const P = (x: number, y: number) => `${cx + x * s} ${cy + y * s}`;
  const R = 74 * s;
  const eyes = [-30, 30];
  const zig = [-74, -56, -38, -20, -2, 16, 34, 52, 70, 78].map((x, i) => [x, -40 + (i % 2 ? -12 : 8)] as [number, number]);
  const zigPath = zig.map(([x, y], i) => `${i ? "L" : "M"} ${P(x, y)}`).join(" ");
  // a real-looking brain, front view: two scalloped hemispheres, a centre fissure and folded gyri
  const hemi = (hx: number) => {
    const n = 22;
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return [hx + Math.cos(a) * 54, -86 + Math.sin(a) * 62] as [number, number];
    });
    let d = `M ${P(...pts[0])}`;
    pts.forEach((p0, i) => {
      const p1 = pts[(i + 1) % n];
      const mx = (p0[0] + p1[0]) / 2;
      const my = (p0[1] + p1[1]) / 2;
      const ox = mx - hx;
      const oy = my + 86;
      const k = 1.14 + (i % 3) * 0.03; // bump outward, a little uneven
      d += ` Q ${P(hx + ox * k, -86 + (oy - 2) * k)} ${P(...p1)}`;
    });
    return d + " Z";
  };
  // a wiggly fold line through the hemisphere
  const fold = (x0: number, y0: number, x1: number, y1: number, amp: number, waves: number) => {
    let d = `M ${P(x0, y0)}`;
    const segs = waves * 2;
    for (let i = 0; i < segs; i++) {
      const a = i / segs;
      const b = (i + 1) / segs;
      const ax = x0 + (x1 - x0) * a;
      const ay = y0 + (y1 - y0) * a;
      const bx = x0 + (x1 - x0) * b;
      const by = y0 + (y1 - y0) * b;
      const nx = -(y1 - y0);
      const ny = x1 - x0;
      const len = Math.hypot(nx, ny);
      const sg = i % 2 ? -1 : 1;
      d += ` Q ${P((ax + bx) / 2 + (nx / len) * amp * sg, (ay + by) / 2 + (ny / len) * amp * sg)} ${P(bx, by)}`;
    }
    return d;
  };
  // organic meandering folds: seeded random walks of curves, so it reads as a brain not a grid
  const gyri = (side: number) => {
    let seed = side > 0 ? 7 : 3;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    const out: string[] = [];
    const starts: [number, number][] = [];
    for (let gy = -140; gy <= -40; gy += 22) for (let gx = 10; gx <= 96; gx += 24) starts.push([gx + (gy % 44 ? 12 : 0) + (rnd() - 0.5) * 6, gy + (rnd() - 0.5) * 6]);
    starts.forEach(([sx, sy]) => {
      let x = sx;
      let y = sy;
      let ang = rnd() * Math.PI * 2;
      let d = `M ${P(side * x, y)}`;
      const steps = 3;
      for (let i = 0; i < steps; i++) {
        ang += (rnd() > 0.5 ? 1 : -1) * (0.9 + rnd() * 1.2);
        const len = 10 + rnd() * 5;
        const nx = x + Math.cos(ang) * len;
        const ny = y + Math.sin(ang) * len;
        const bend = (rnd() - 0.5) * 16;
        const cxp = (x + nx) / 2 - Math.sin(ang) * bend;
        const cyp = (y + ny) / 2 + Math.cos(ang) * bend;
        d += ` Q ${P(side * cxp, cyp)} ${P(side * nx, ny)}`;
        x = nx;
        y = ny;
      }
      out.push(d);
    });
    return out;
  };
  return (
    <g>
      <defs>
        <clipPath id="megaHead">
          <circle cx={cx} cy={cy} r={R - 5} />
        </clipPath>
        <linearGradient id="brainFill" gradientUnits="userSpaceOnUse" x1={cx} y1={cy - 150 * s} x2={cx} y2={cy - 30 * s}>
          <stop offset="0" stopColor="#9C7BFF" />
          <stop offset="0.55" stopColor={NEON_A} />
          <stop offset="1" stopColor="#3E7BFF" />
        </linearGradient>
        <clipPath id="hemiL">
          <path d={hemi(-44)} />
        </clipPath>
        <clipPath id="hemiR">
          <path d={hemi(44)} />
        </clipPath>
      </defs>
      {/* brain glow */}
      <ellipse cx={cx} cy={cy - 86 * s} rx={112 * s} ry={80 * s} fill={NEON_B} opacity={0.75} filter="url(#glowNeon)" />
      {[
        [-44, "hemiL", -1],
        [44, "hemiR", 1],
      ].map(([hx, id, side]) => (
        <g key={id as string}>
          <path d={hemi(hx as number)} fill="url(#brainFill)" stroke="#0B0620" strokeWidth={5 * s} strokeLinejoin="round" />
          <g clipPath={`url(#${id})`}>
            {/* dark grooves between folds */}
            <rect x={cx - 200 * s} y={cy - 200 * s} width={400 * s} height={300 * s} fill="#24106E" />
            {/* the folds: rounded tubes with an outline, a body and a highlight */}
            {gyri(side as number).map((d, i) => (
              <g key={i}>
                <path d={d} stroke="#140A40" strokeWidth={20 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <path d={d} stroke="url(#brainFill)" strokeWidth={15 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <path d={d} stroke="#D6EEFF" strokeWidth={2.4 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${-2.4 * s} ${-3 * s})`} opacity={0.55} />
              </g>
            ))}
          </g>
          <path d={hemi(hx as number)} fill="none" stroke="#CFEFFF" strokeWidth={1.6 * s} opacity={0.8} />
        </g>
      ))}
      {/* centre fissure */}
      <path d={fold(0, -150, 0, -40, 2.5, 4)} stroke="#0B0620" strokeWidth={4 * s} fill="none" strokeLinecap="round" />
      {/* skin below the break */}
      <g clipPath="url(#megaHead)">
        <path d={`${zigPath} L ${P(90, 90)} L ${P(-90, 90)} Z`} fill={SKIN} />
      </g>
      <g filter="url(#glowNeon)">
        <path d={zigPath} stroke={NEON_B} strokeWidth={4 * s} fill="none" strokeLinejoin="round" />
      </g>
      <path d={zigPath} stroke="#FFFFFF" strokeWidth={1.6 * s} fill="none" strokeLinejoin="round" />
      {/* glowing white eyes */}
      {eyes.map((ex, i) => (
        <ellipse key={`h${i}`} cx={cx + ex * s} cy={cy - 8 * s} rx={28 * s} ry={24 * s} fill="#FFFFFF" opacity={0.9} filter="url(#glowWhite)" />
      ))}
      {eyes.map((ex, i) => (
        <g key={`e${i}`}>
          <ellipse cx={cx + ex * s} cy={cy - 8 * s} rx={16 * s} ry={18 * s} fill="#FFFFFF" stroke={INK} strokeWidth={3 * s} />
          <circle cx={cx + ex * s} cy={cy - 6 * s} r={3.4 * s} fill={INK} />
        </g>
      ))}
      {/* his red glasses */}
      {eyes.map((ex, i) => (
        <circle key={`g${i}`} cx={cx + ex * s} cy={cy - 8 * s} r={22 * s} fill="none" stroke={GLASS} strokeWidth={4.5 * s} />
      ))}
      <L d={`M ${P(-8, -10)} Q ${P(0, -16)} ${P(8, -10)}`} w={4 * s} c={GLASS} />
      {/* brows shot up */}
      <L d={`M ${P(-58, -36)} Q ${P(-34, -50)} ${P(-10, -40)}`} w={6 * s} />
      <L d={`M ${P(10, -40)} Q ${P(34, -50)} ${P(58, -36)}`} w={6 * s} />
      {/* huge open mouth */}
      <ellipse cx={cx} cy={cy + 44 * s} rx={24 * s} ry={28 * s} fill={MOUTH} stroke={INK} strokeWidth={4 * s} />
      <path d={`M ${P(-16, 26)} Q ${P(0, 18)} ${P(16, 26)} L ${P(15, 31)} Q ${P(0, 25)} ${P(-15, 31)} Z`} fill="#FFFFFF" />
      <ellipse cx={cx} cy={cy + 61 * s} rx={13 * s} ry={8 * s} fill={TONGUE} />
      {/* sweat */}
      {[
        [64, -2, 1],
        [-68, 6, 0.85],
      ].map(([x, y, k], i) => (
        <path key={i} d={`M ${P(x, y)} q ${-7 * s * k} ${12 * s * k} 0 ${16 * s * k} q ${7 * s * k} ${-4 * s * k} 0 ${-16 * s * k} Z`} fill="#7FC8F8" stroke={INK} strokeWidth={2.5 * s} />
      ))}
    </g>
  );
};

export const ThumbIQSingle: React.FC = () => {
  const t = useT();
  const s = 3.3;
  const cx = 1190;
  const cy = 650; // head centre
  const charY = cy + 212 * s;
  return (
    <Thumb>
      {/* vibrant dark blue / purple background */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 62% 38%, #4B2BC2 0%, #2A1680 32%, #150B4A 62%, #070320 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <defs>
          <filter id="glowNeon" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={26} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glowBolt" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation={14} />
          </filter>
          <filter id="glowSoft" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur in="SourceAlpha" stdDeviation={8} result="b" />
            <feFlood floodColor={NEON_B} floodOpacity={0.8} />
            <feComposite in2="b" operator="in" result="g" />
            <feMerge>
              <feMergeNode in="g" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <Burst cx={cx} cy={cy - 260} color="#6E5BFF" opacity={0.35} />
        <Glow id="iq-halo" cx={cx} cy={cy - 260} r={760} color={NEON_B} intensity={0.75} />

        {/* floating maths, swirling round him (nothing in the bottom-right corner) */}
        <Equation x={1700} y={250} text="E=mc²" size={96} rot={12} />
        <Equation x={1760} y={520} text="∑ n²" size={88} rot={-10} color="#BFE8FF" />
        <Equation x={1640} y={720} text="π" size={120} rot={8} color={BOLT} />
        <Equation x={640} y={720} text="√x" size={100} rot={-14} color="#BFE8FF" />
        <Equation x={430} y={920} text="∫ f(x) dx" size={86} rot={-6} />
        <Equation x={720} y={960} text="a²+b²=c²" size={70} rot={8} color="#BFE8FF" />
        <Equation x={1500} y={110} text="∞" size={110} rot={-8} color={BOLT} />

        {/* the hero: head + upper body fill most of the frame */}
        <g filter="url(#sticker)">
          <Character x={cx} y={charY} t={t} scale={s} facing={1} brow={1} mouth={-0.6} hands={[[cx - 300, cy + 90], [cx + 300, cy + 90]]} />
        </g>
        <MegaBrainHead cx={cx} cy={cy} s={s} />

        {/* lightning bolts crackling off the brain */}
        <Bolt x={cx - 400} y={cy - 40} s={1.4} rot={-25} />
        <Bolt x={cx + 470} y={cy - 330} s={1.6} rot={22} />
        <Bolt x={cx - 360} y={cy - 520} s={1.0} rot={-40} />
        <Bolt x={cx + 340} y={cy - 540} s={1.1} rot={35} />

        {/* the red arrow from the text to the brain */}
        <Arrow from={[520, 540]} to={[cx - 300, cy - 300]} width={34} />
      </svg>

      {/* one bold hook, top-left: white "IQ:" + yellow number, thick black outline */}
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 6,
          fontFamily: "Caveat",
          fontWeight: 700,
          fontSize: 210,
          lineHeight: 0.92,
          WebkitTextStroke: "26px #0B0B14",
          paintOrder: "stroke fill",
          rotate: "-5deg",
          transformOrigin: "0 0",
          textShadow: "0 10px 0 #0B0B14",
        }}
      >
        <div style={{ color: "#FFFFFF" }}>IQ:</div>
        <div style={{ color: BOLT }}>1,000,000</div>
      </div>
    </Thumb>
  );
};
