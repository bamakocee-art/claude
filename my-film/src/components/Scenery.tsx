import React from "react";
import { C, GROUND, W } from "./theme";

// SVG defs every scene needs (glow filters). Put once inside each <svg>.
export const Defs: React.FC = () => (
  <defs>
    <filter id="shadowGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={C.accent} floodOpacity="0.9" />
      <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={C.accent} floodOpacity="0.5" />
    </filter>
  </defs>
);

// Big soft glow from a light source.
export const Glow: React.FC<{
  id: string;
  cx: number;
  cy: number;
  r: number;
  color: string;
  intensity?: number;
}> = ({ id, cx, cy, r, color, intensity = 1 }) => (
  <g opacity={intensity}>
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={color} stopOpacity={0.55} />
        <stop offset="35%" stopColor={color} stopOpacity={0.18} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
  </g>
);

// A rectangle whose outline gently "boils" every frame.
export const wobblyRectPath = (
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  seed = 0,
) => {
  const pts: [number, number][] = [];
  const step = 30;
  const push = (px: number, py: number, i: number) => {
    const j = Math.sin(t * 0.12 + seed + i * 1.7) * 1.3;
    const k = Math.cos(t * 0.1 + seed * 2 + i * 2.3) * 1.3;
    pts.push([px + j, py + k]);
  };
  let i = 0;
  for (let d = 0; d < w; d += step) push(x + d, y, i++);
  for (let d = 0; d < h; d += step) push(x + w, y + d, i++);
  for (let d = 0; d < w; d += step) push(x + w - d, y + h, i++);
  for (let d = 0; d < h; d += step) push(x, y + h - d, i++);
  return `M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ")} Z`;
};

export const WobblyRect: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  seed?: number;
  fill?: string;
}> = ({ x, y, w, h, t, seed = 0, fill = "#161A22" }) => (
  <path
    d={wobblyRectPath(x, y, w, h, t, seed)}
    fill={fill}
    stroke={C.outline}
    strokeWidth={2}
    strokeLinejoin="round"
  />
);

export const Floor: React.FC = () => (
  <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={C.floor} strokeWidth={2} />
);

// Street lamp. `on` is 0..1 brightness.
export const StreetLamp: React.FC<{ x: number; t: number; on: number; id: string }> = ({
  x,
  t,
  on,
  id,
}) => {
  const headY = 380;
  return (
    <g>
      {/* light cone */}
      <defs>
        <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.lampLight} stopOpacity={0.28 * on} />
          <stop offset="100%" stopColor={C.lampLight} stopOpacity={0.04 * on} />
        </linearGradient>
      </defs>
      <path
        d={`M ${x - 40} ${headY + 20} L ${x + 40} ${headY + 20} L ${x + 300} ${GROUND} L ${x - 300} ${GROUND} Z`}
        fill={`url(#${id}-cone)`}
      />
      {/* pool of light on the floor */}
      <ellipse cx={x} cy={GROUND} rx={320} ry={26} fill={C.lampLight} opacity={0.12 * on} />
      <WobblyRect x={x - 6} y={headY} w={12} h={GROUND - headY} t={t} seed={3} fill="#1A1E27" />
      <WobblyRect x={x - 50} y={headY - 24} w={100} h={30} t={t} seed={7} fill="#1F2430" />
      <rect x={x - 38} y={headY + 6} width={76} height={10} rx={5} fill={C.lampLight} opacity={0.15 + 0.85 * on} />
      <Glow id={`${id}-glow`} cx={x} cy={headY + 12} r={420} color={C.lampLight} intensity={on} />
    </g>
  );
};

// Parallax city for running shots. `offset` grows over time.
export const CityScroll: React.FC<{ offset: number; t: number }> = ({ offset, t }) => {
  const far = Array.from({ length: 12 }, (_, i) => ({
    w: 140 + ((i * 53) % 90),
    h: 220 + ((i * 97) % 260),
    gap: 30 + ((i * 31) % 40),
  }));
  const near = Array.from({ length: 8 }, (_, i) => ({
    w: 220 + ((i * 71) % 120),
    h: 160 + ((i * 113) % 200),
    gap: 120 + ((i * 47) % 100),
  }));

  const layer = (
    items: { w: number; h: number; gap: number }[],
    speed: number,
    fill: string,
    seedBase: number,
  ) => {
    const total = items.reduce((s, b) => s + b.w + b.gap, 0);
    const shift = (offset * speed) % total;
    let cursor = 0;
    return items.flatMap((b, i) => {
      const x0 = cursor;
      cursor += b.w + b.gap;
      return [0, 1].map((rep) => {
        const bx = x0 - shift + rep * total;
        if (bx > W + 50 || bx + b.w < -50) return null;
        const by = GROUND - b.h;
        return (
          <g key={`${seedBase}-${i}-${rep}`}>
            <WobblyRect x={bx} y={by} w={b.w} h={b.h} t={t} seed={seedBase + i} fill={fill} />
            {/* a few lit windows: each one is a tiny light source */}
            {Array.from({ length: 6 }, (_, k) => {
              if ((i * 7 + k * 3) % 5 !== 0) return null;
              const wx = bx + 20 + ((k * 37) % Math.max(1, b.w - 50));
              const wy = by + 30 + k * 34;
              if (wy > GROUND - 30) return null;
              return (
                <rect key={k} x={wx} y={wy} width={16} height={20} fill={C.lampLight} opacity={0.55} />
              );
            })}
          </g>
        );
      });
    });
  };

  return (
    <g>
      {layer(far, 0.35, "#10131A", 100)}
      {layer(near, 1, "#171B24", 200)}
    </g>
  );
};
