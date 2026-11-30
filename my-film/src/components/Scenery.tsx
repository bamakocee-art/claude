import React from "react";
import { hash, useArtStyle } from "../styles/StyleContext";
import { GROUND, H, W } from "./theme";

// SVG defs every scene needs (glow filters + the style's own). Put once inside each <svg>.
export const Defs: React.FC<{ t?: number }> = ({ t = 0 }) => {
  const st = useArtStyle();
  const StyleDefs = st.Defs;
  return (
    <defs>
      <filter id="shadowGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={st.accent} floodOpacity="0.9" />
        <feDropShadow dx="0" dy="0" stdDeviation="22" floodColor={st.accent} floodOpacity="0.5" />
      </filter>
      {StyleDefs ? <StyleDefs t={t} /> : null}
    </defs>
  );
};

// Light from a source: soft radial glow, flat paper rings, or nothing.
export const Glow: React.FC<{
  id: string;
  cx: number;
  cy: number;
  r: number;
  color: string;
  intensity?: number;
}> = ({ id, cx, cy, r, color, intensity = 1 }) => {
  const st = useArtStyle();
  const k = intensity * st.glowStrength;
  if (st.glowStyle === "none" || k <= 0) return null;
  if (st.glowStyle === "rings") {
    return (
      <g opacity={k}>
        {[1, 0.72, 0.48, 0.28].map((f, i) => (
          <circle key={i} cx={cx} cy={cy} r={r * f * 0.8} fill={color} opacity={0.1 + i * 0.03} />
        ))}
      </g>
    );
  }
  return (
    <g opacity={Math.min(1, k)}>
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
};

// A rectangle whose outline gently "boils" every frame.
export const wobblyRectPath = (
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  seed = 0,
  amount = 1.3,
) => {
  const pts: [number, number][] = [];
  const step = 30;
  const push = (px: number, py: number, i: number) => {
    const j = Math.sin(t * 0.12 + seed + i * 1.7) * amount;
    const k = Math.cos(t * 0.1 + seed * 2 + i * 2.3) * amount;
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
}> = ({ x, y, w, h, t, seed = 0, fill }) => {
  const st = useArtStyle();
  return (
    <path
      d={wobblyRectPath(x, y, w, h, t, seed, st.wobble)}
      fill={fill ?? st.propFill}
      stroke={st.outline}
      strokeWidth={st.outlineWidth}
      strokeLinejoin="round"
    />
  );
};

// Floor: a thin line, or a scrolling perspective grid (neon).
export const Floor: React.FC<{ scroll?: number }> = ({ scroll = 0 }) => {
  const st = useArtStyle();
  if (st.floorStyle === "grid") {
    const vx = W / 2;
    const lines = [];
    for (let i = -20; i <= 20; i++) {
      lines.push(
        <line key={`v${i}`} x1={vx + i * 40} y1={GROUND} x2={vx + i * 260} y2={H} stroke={st.floor} strokeWidth={2} opacity={0.6} />,
      );
    }
    for (let j = 0; j < 8; j++) {
      const p = ((j + (scroll / 60) % 1) / 8) ** 2;
      const y = GROUND + p * (H - GROUND);
      lines.push(<line key={`h${j}`} x1={0} y1={y} x2={W} y2={y} stroke={st.floor} strokeWidth={2} opacity={0.6} />);
    }
    return (
      <g filter={st.propFilter}>
        {lines}
        <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={st.floor} strokeWidth={3} />
      </g>
    );
  }
  return (
    <g filter={st.propFilter}>
      <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={st.floor} strokeWidth={Math.max(2, st.outlineWidth)} />
    </g>
  );
};

export const Stars: React.FC<{ t: number; shift?: number }> = ({ t, shift = 0 }) => {
  const st = useArtStyle();
  if (!st.stars) return null;
  return (
    <g>
      {Array.from({ length: 60 }, (_, i) => {
        const x = (((hash(i) * W - shift) % W) + W) % W;
        const y = 80 + hash(i + 50) * (GROUND - 380);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.07 + i));
        return <rect key={i} x={x} y={y} width={6} height={6} fill={st.moonFill} opacity={tw} />;
      })}
    </g>
  );
};

export const Moon: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const st = useArtStyle();
  return (
    <g>
      <Glow id="moon-glow" cx={x} cy={y} r={380} color={st.moonLight} intensity={0.8} />
      <g filter={st.propFilter}>
        <circle cx={x} cy={y} r={48} fill={st.moonFill} stroke={st.floorStyle === "grid" ? st.moonLight : "none"} strokeWidth={3} />
      </g>
    </g>
  );
};

// Street lamp. `on` is 0..1 brightness.
export const StreetLamp: React.FC<{ x: number; t: number; on: number; id: string }> = ({
  x,
  t,
  on,
  id,
}) => {
  const st = useArtStyle();
  const headY = 380;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={st.lampLight} stopOpacity={0.28 * on} />
          <stop offset="100%" stopColor={st.lampLight} stopOpacity={0.04 * on} />
        </linearGradient>
      </defs>
      <path
        d={`M ${x - 40} ${headY + 20} L ${x + 40} ${headY + 20} L ${x + 300} ${GROUND} L ${x - 300} ${GROUND} Z`}
        fill={st.glowStyle === "rings" ? st.lampLight : `url(#${id}-cone)`}
        opacity={st.glowStyle === "rings" ? 0.25 * on : 1}
      />
      <ellipse cx={x} cy={GROUND} rx={320} ry={26} fill={st.lampLight} opacity={0.12 * on} />
      <g filter={st.propFilter}>
        <WobblyRect x={x - 6} y={headY} w={12} h={GROUND - headY} t={t} seed={3} />
        <WobblyRect x={x - 50} y={headY - 24} w={100} h={30} t={t} seed={7} />
        <rect x={x - 38} y={headY + 6} width={76} height={10} rx={5} fill={st.lampLight} opacity={0.15 + 0.85 * on} />
      </g>
      <Glow id={`${id}-glow`} cx={x} cy={headY + 12} r={420} color={st.lampLight} intensity={on} />
    </g>
  );
};

// Parallax city for running shots. `offset` grows over time.
export const CityScroll: React.FC<{ offset: number; t: number }> = ({ offset, t }) => {
  const st = useArtStyle();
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
    fills: string[],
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
            <WobblyRect x={bx} y={by} w={b.w} h={b.h} t={t} seed={seedBase + i} fill={fills[i % fills.length]} />
            {Array.from({ length: 6 }, (_, k) => {
              if ((i * 7 + k * 3) % 5 !== 0) return null;
              const wx = bx + 20 + ((k * 37) % Math.max(1, b.w - 50));
              const wy = by + 30 + k * 34;
              if (wy > GROUND - 30) return null;
              return <rect key={k} x={wx} y={wy} width={16} height={20} fill={st.windowColor} opacity={0.75} />;
            })}
          </g>
        );
      });
    });
  };

  return (
    <g filter={st.propFilter}>
      {layer(far, 0.35, st.farBuildingFills, 100)}
      {layer(near, 1, st.buildingFills, 200)}
    </g>
  );
};
