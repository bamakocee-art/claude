import React from "react";
import { hash, useArtStyle } from "../styles/StyleContext";

export type Pose = "idle" | "squat" | "run" | "jump";

type Pt = [number, number];

type Props = {
  x: number;
  y: number; // ground position (feet)
  t: number; // frame number, drives cycles (breathing, blinking, running)
  pose?: Pose;
  squat?: number; // 0..1 how deep the squat is
  brow?: number; // -1 angry/determined .. 0 neutral .. 1 worried/sad
  mouth?: number; // -1 frown .. 1 smile
  squash?: number; // 1 = normal, <1 squashed, >1 stretched
  scale?: number;
  facing?: 1 | -1;
  item?: "scarf" | null;
  shadow?: boolean; // draw as The Shadow
  opacity?: number;
};

const limbPath = (a: Pt, c: Pt, b: Pt) =>
  `M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`;

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

export const Character: React.FC<Props> = ({
  x,
  y,
  t,
  pose = "idle",
  squat = 0,
  brow = 0,
  mouth = 0,
  squash = 1,
  scale = 1,
  facing = 1,
  item = null,
  shadow = false,
  opacity = 1,
}) => {
  const st = useArtStyle();
  const breath = Math.sin(t * 0.08) * 2.5;
  const drop = pose === "squat" ? squat * 48 : 0;

  const hip: Pt[] = [
    [-14, -78 + drop],
    [12, -78 + drop],
  ];
  const sh: Pt[] = [
    [-26, -132 + drop + breath * 0.4],
    [26, -132 + drop + breath * 0.4],
  ];

  // ---- legs ----
  const legs: [Pt, Pt, Pt][] = hip.map((h, i) => {
    if (pose === "run") {
      const p = t * 0.5 + i * Math.PI;
      const foot: Pt = [Math.sin(p) * 46, -Math.max(0, -Math.cos(p)) * 32];
      const m = mid(h, foot);
      return [h, [m[0] + 20, m[1]], foot];
    }
    if (pose === "jump") {
      const foot: Pt = [h[0] + 14, -34];
      const m = mid(h, foot);
      return [h, [m[0] + 34, m[1] + 6], foot];
    }
    const foot: Pt = [h[0] * 1.6 + (pose === "squat" ? 6 : 0), 0];
    const m = mid(h, foot);
    return [h, [m[0] + 6 + squat * 62, m[1]], foot];
  });

  // ---- arms ----
  const arms: [Pt, Pt, Pt][] = sh.map((s, i) => {
    const dir = i === 0 ? -1 : 1;
    if (pose === "run") {
      const p = t * 0.5 + i * Math.PI;
      const hand: Pt = [-Math.sin(p) * 44, -88 + Math.abs(Math.cos(p)) * -10];
      const m = mid(s, hand);
      return [s, [m[0] - 14, m[1] + 10], hand];
    }
    if (pose === "jump") {
      const hand: Pt = [dir * 54, -232];
      return [s, [dir * 62, -178], hand];
    }
    if (pose === "squat") {
      const reach = squat;
      const hand: Pt = [70 + reach * 30 - i * 8, -118 + drop - reach * 14];
      return [s, [44, -136 + drop], hand];
    }
    const sway = Math.sin(t * 0.08 + i) * 3;
    const hand: Pt = [dir * 38 + sway, -64 + breath];
    return [s, [dir * 50, -100], hand];
  });

  const headY = -212 + drop + breath * 0.6;
  const bodyY = -112 + drop + breath * 0.3;

  // Blink every ~3 seconds for 4 frames.
  const blinking = t % 95 > 90;
  const eyeRy = blinking ? 1.2 : 7.5;

  // Eyebrows: positive brow = worried (inner ends up).
  const browBase = headY - 30;
  const eyesX = [8, 40];
  const innerX = 24;

  const fill = shadow ? st.shadow.fill : st.hero.fill;
  const line = shadow ? st.shadow.line : st.hero.line;
  const limbW = st.hero.limbWidth;
  const lineW = st.hero.lineWidth;
  const ink = st.hero.ink;
  const tilt = st.tiltJitter ? (hash(Math.floor(t / st.frameStep) + (shadow ? 99 : 0)) - 0.5) * 2 * st.tiltJitter : 0;

  const sx = facing * scale * (1 / Math.sqrt(squash));
  const sy = scale * squash * (shadow ? 1.2 : 1);

  return (
    <g
      transform={`translate(${x} ${y}) rotate(${tilt}) scale(${sx} ${sy})`}
      opacity={opacity}
      filter={shadow && st.shadow.glow ? "url(#shadowGlow)" : st.charFilter}
    >
      {/* legs (behind body) */}
      {legs.map(([a, c, b], i) => (
        <g key={`l${i}`}>
          <path d={limbPath(a, c, b)} stroke={line} strokeWidth={limbW + lineW * 2} fill="none" strokeLinecap="round" />
          <path d={limbPath(a, c, b)} stroke={fill} strokeWidth={limbW} fill="none" strokeLinecap="round" />
        </g>
      ))}

      {/* body */}
      <ellipse cx={0} cy={bodyY} rx={40} ry={50} fill={fill} stroke={line} strokeWidth={lineW} />

      {/* scarf (the Day 2+ item) */}
      {item === "scarf" && !shadow ? (
        <g>
          <path
            d={`M -14 ${headY + 62} Q ${-60 - (pose === "run" ? 30 : 0)} ${headY + 70 + Math.sin(t * 0.4) * 10} ${-92 - (pose === "run" ? 40 : 0)} ${headY + 86 + Math.sin(t * 0.4 + 1) * 14}`}
            stroke={st.scarf}
            strokeWidth={16}
            fill="none"
            strokeLinecap="round"
          />
          <rect x={-44} y={headY + 54} width={88} height={22} rx={11} fill={st.scarf} />
        </g>
      ) : null}

      {/* head */}
      <circle cx={0} cy={headY} r={74} fill={fill} stroke={line} strokeWidth={lineW} />

      {shadow ? (
        // two glowing slit eyes
        eyesX.map((ex, i) => (
          <ellipse
            key={i}
            cx={ex + 4}
            cy={headY - 4}
            rx={13}
            ry={blinking ? 0.6 : 2.6}
            fill={st.shadow.eye}
            transform={`rotate(${i === 0 ? 12 : -12} ${ex + 4} ${headY - 4})`}
          />
        ))
      ) : (
        <g>
          {eyesX.map((ex, i) => (
            <ellipse key={i} cx={ex} cy={headY - 4} rx={7} ry={eyeRy} fill={ink} />
          ))}
          {eyesX.map((ex, i) => {
            const isLeft = i === 0;
            const inner = isLeft ? ex + 12 : ex - 12;
            const outer = isLeft ? ex - 12 : ex + 12;
            const innerY = browBase - brow * 9;
            const outerY = browBase + brow * 6;
            return (
              <line
                key={`b${i}`}
                x1={Math.min(inner, innerX + (isLeft ? -2 : 2))}
                y1={innerY}
                x2={outer}
                y2={outerY}
                stroke={ink}
                strokeWidth={5}
                strokeLinecap="round"
              />
            );
          })}
          <path
            d={`M 10 ${headY + 30} Q 25 ${headY + 30 + mouth * 14} 40 ${headY + 30}`}
            stroke={ink}
            strokeWidth={4.5}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* arms (in front of body) */}
      {arms.map(([a, c, b], i) => (
        <g key={`a${i}`}>
          <path d={limbPath(a, c, b)} stroke={line} strokeWidth={limbW + lineW * 2} fill="none" strokeLinecap="round" />
          <path d={limbPath(a, c, b)} stroke={fill} strokeWidth={limbW} fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};
