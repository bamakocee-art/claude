import React from "react";
import { interpolate } from "remotion";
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
      {/* invisible box: a perfectly flat line has zero height, and the rough filter would erase it */}
      <rect x={0} y={GROUND - 12} width={W} height={24} fill="none" />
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

// =====================================================================
// Bedroom props (first used in "What If You Stayed in Bed for a Year?")
// =====================================================================

const PAPER = "#ECE5D6";
const PAPER_LIGHT = "#F3EEE3";
type P2 = [number, number];

// Side-on bed: headboard on the left, low foot end on the right (so he can
// sit on the end with his feet on the floor). `sink` dents the mattress at `sinkX`.
export const BED = { x0: 470, x1: 1205, top: 750 };
export const Bed: React.FC<{ t: number; sink?: number; sinkX?: number; sink2?: number; sink2X?: number }> = ({
  t,
  sink = 0,
  sinkX = 1000,
  sink2 = 0,
  sink2X = 700,
}) => {
  const st = useArtStyle();
  const { x0, x1, top } = BED;
  const pts: string[] = [];
  for (let x = x0 + 30; x <= x1; x += 15) {
    const d =
      sink * Math.exp(-(((x - sinkX) / 95) ** 2)) + sink2 * Math.exp(-(((x - sink2X) / 110) ** 2));
    pts.push(`${x} ${(top + d).toFixed(1)}`);
  }
  const mattress = `M ${x0 + 30} ${top + 50} L ${pts.join(" L ")} L ${x1} ${top + 50} Z`;
  return (
    <g filter={st.propFilter}>
      {/* legs */}
      <WobblyRect x={x0 + 40} y={top + 70} w={18} h={GROUND - top - 70} t={t} seed={41} fill="url(#hatch)" />
      <WobblyRect x={x1 - 50} y={top + 70} w={18} h={GROUND - top - 70} t={t} seed={42} fill="url(#hatch)" />
      {/* frame */}
      <WobblyRect x={x0 + 20} y={top + 48} w={x1 - x0 - 10} h={26} t={t} seed={43} fill="url(#hatch)" />
      {/* headboard */}
      <WobblyRect x={x0} y={top - 230} w={40} h={GROUND - top + 230} t={t} seed={44} fill="url(#hatch)" />
      <circle cx={x0 + 20} cy={top - 236} r={16} fill={PAPER} stroke={st.outline} strokeWidth={st.outlineWidth} />
      {/* foot post */}
      <WobblyRect x={x1 - 6} y={top - 8} w={22} h={GROUND - top + 8} t={t} seed={45} fill="url(#hatch)" />
      {/* mattress */}
      <path d={mattress} fill={PAPER} stroke={st.outline} strokeWidth={st.outlineWidth} strokeLinejoin="round" />
      {/* pillow */}
      <path
        d={wobblyRectPath(x0 + 50, top - 46, 190, 50, t, 46, st.wobble)}
        fill={PAPER_LIGHT}
        stroke={st.outline}
        strokeWidth={st.outlineWidth}
      />
    </g>
  );
};

// Bedside table with a lamp. `on` 0..1. Light comes from under the shade.
export const LAMP = { x: 385, lightY: 640, switch: [410, 712] as P2 };
export const BedsideLamp: React.FC<{ t: number; on: number }> = ({ t, on }) => {
  const st = useArtStyle();
  const { x } = LAMP;
  return (
    <g>
      <g filter={st.propFilter}>
        <WobblyRect x={300} y={725} w={150} h={GROUND - 725} t={t} seed={51} fill="url(#hatchLight)" />
        <line x1={310} y1={775} x2={440} y2={775} stroke={st.outline} strokeWidth={2.5} />
        <circle cx={375} cy={800} r={6} fill={st.outline} />
        {/* lamp */}
        <ellipse cx={x} cy={721} rx={34} ry={8} fill={PAPER} stroke={st.outline} strokeWidth={st.outlineWidth} />
        <rect x={x - 5} y={640} width={10} height={80} fill={PAPER} stroke={st.outline} strokeWidth={2.5} />
        <rect x={LAMP.switch[0] - 8} y={LAMP.switch[1] - 6} width={16} height={10} rx={3} fill={st.outline} />
        <path
          d={`M ${x - 38} 575 L ${x + 38} 575 L ${x + 66} 642 L ${x - 66} 642 Z`}
          fill={PAPER}
          stroke={st.outline}
          strokeWidth={st.outlineWidth}
          strokeLinejoin="round"
        />
        <path d={`M ${x - 38} 575 L ${x + 38} 575 L ${x + 66} 642 L ${x - 66} 642 Z`} fill={st.lampLight} opacity={0.55 * on} />
        <ellipse cx={x} cy={644} rx={22} ry={7} fill={st.lampLight} opacity={0.3 + 0.7 * on} />
      </g>
    </g>
  );
};

// The lamp's light, drawn above the darkness layer so it really lights the room.
export const LampLight: React.FC<{ on: number }> = ({ on }) => {
  const st = useArtStyle();
  if (on <= 0) return null;
  const { x, lightY } = LAMP;
  return (
    <g>
      <defs>
        <linearGradient id="bedlamp-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={st.lampLight} stopOpacity={0.3 * on} />
          <stop offset="100%" stopColor={st.lampLight} stopOpacity={0.05 * on} />
        </linearGradient>
      </defs>
      <path d={`M ${x - 66} ${lightY} L ${x + 66} ${lightY} L ${x + 360} ${GROUND} L ${x - 260} ${GROUND} Z`} fill="url(#bedlamp-cone)" />
      <ellipse cx={x + 40} cy={GROUND} rx={330} ry={24} fill={st.lampLight} opacity={0.14 * on} />
      <Glow id="bedlamp-glow" cx={x} cy={lightY - 20} r={520} color={st.lampLight} intensity={on} />
    </g>
  );
};

// Window with a branch outside. seasonT: 0 spring, 1 summer, 2 autumn, 3 winter, 4 spring again.
// night 0..1 darkens the sky, sunUp 0..1 raises the sun.
export const WIN = { x: 1330, y: 220, w: 280, h: 280 };
export const SeasonWindow: React.FC<{
  t: number;
  seasonT: number;
  night?: number;
  sunUp?: number;
  bird?: number; // 0..1 progress of a bird flying past, or <0 for none
}> = ({ t, seasonT, night = 0, sunUp = 1, bird = -1 }) => {
  const st = useArtStyle();
  const { x, y, w, h } = WIN;
  const wt = (k: number) => {
    const s = ((seasonT % 4) + 4) % 4;
    const d = Math.min(Math.abs(s - k), 4 - Math.abs(s - k));
    return Math.max(0, 1 - d);
  };
  const spring = wt(0);
  const summer = wt(1);
  const autumn = wt(2);
  const winter = wt(3);
  const leafy = summer + spring * 0.5 + autumn * 0.6;

  const twigs: [P2, P2][] = [
    [[x + w + 10, y + 120], [x + 150, y + 150]],
    [[x + 200, y + 140], [x + 170, y + 90]],
    [[x + 150, y + 150], [x + 80, y + 130]],
    [[x + 120, y + 145], [x + 100, y + 190]],
    [[x + 240, y + 135], [x + 230, y + 200]],
  ];
  const tips: P2[] = [
    [x + 170, y + 90],
    [x + 80, y + 130],
    [x + 100, y + 190],
    [x + 230, y + 200],
    [x + 150, y + 150],
    [x + 200, y + 140],
  ];
  const sunY = y + 220 - sunUp * 150;

  return (
    <g>
      <defs>
        <clipPath id="winclip">
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <g clipPath="url(#winclip)">
        <rect x={x} y={y} width={w} height={h} fill={PAPER_LIGHT} />
        {/* sun */}
        <circle cx={x + 200} cy={sunY} r={34} fill={st.windowColor} opacity={(1 - night) * Math.min(1, sunUp * 2)} />
        {/* night sky */}
        <rect x={x} y={y} width={w} height={h} fill="url(#hatch)" opacity={night * 0.9} />
        <rect x={x} y={y} width={w} height={h} fill="#2A2A2A" opacity={night * 0.35} />
        <circle cx={x + 70} cy={y + 70} r={22} fill={st.moonFill} stroke={st.outline} strokeWidth={2} opacity={night} />
        <g filter={st.propFilter}>
          {/* branch */}
          {twigs.map(([a, b], i) => (
            <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={st.outline} strokeWidth={i === 0 ? 9 : 4} strokeLinecap="round" />
          ))}
          {/* leaves */}
          {tips.map((p, i) => (
            <ellipse key={`lf${i}`} cx={p[0]} cy={p[1]} rx={26 * leafy} ry={18 * leafy} fill="url(#hatchLight)" stroke={st.outline} strokeWidth={2} opacity={Math.min(1, leafy)} />
          ))}
          {/* blossoms */}
          {tips.map((p, i) => (
            <g key={`bl${i}`} opacity={spring}>
              {[0, 1, 2, 3, 4].map((k) => (
                <circle
                  key={k}
                  cx={p[0] + 10 + Math.cos((k / 5) * Math.PI * 2) * 7}
                  cy={p[1] - 8 + Math.sin((k / 5) * Math.PI * 2) * 7}
                  r={5}
                  fill={PAPER_LIGHT}
                  stroke={st.outline}
                  strokeWidth={1.5}
                />
              ))}
            </g>
          ))}
          {/* falling leaves */}
          {Array.from({ length: 6 }, (_, i) => {
            const p = ((t * 0.6 + i * 47) % 300) / 300;
            const lx = x + 40 + hash(i + 3) * 200 + Math.sin(t * 0.05 + i) * 30 - p * 60;
            const ly = y + 120 + p * 200;
            return (
              <ellipse
                key={`fl${i}`}
                cx={lx}
                cy={ly}
                rx={9}
                ry={5}
                transform={`rotate(${t * 3 + i * 40} ${lx} ${ly})`}
                fill="url(#hatch)"
                stroke={st.outline}
                strokeWidth={1.5}
                opacity={autumn}
              />
            );
          })}
          {/* snow */}
          {Array.from({ length: 22 }, (_, i) => {
            const p = ((t * 0.9 + hash(i) * 280) % 280) / 280;
            const sx = x + hash(i + 9) * w + Math.sin(t * 0.04 + i) * 10;
            const sy = y + p * h;
            return <circle key={`sn${i}`} cx={sx} cy={sy} r={3 + (i % 3)} fill={PAPER_LIGHT} stroke={st.outline} strokeWidth={1.2} opacity={winter} />;
          })}
          {/* bird */}
          {bird >= 0 && bird <= 1 ? (
            (() => {
              const bx = x + w + 30 - bird * (w + 80);
              const by = y + 80 + Math.sin(bird * 9) * 14;
              const flap = Math.sin(t * 1.2) * 10;
              return (
                <path
                  d={`M ${bx - 18} ${by - flap} Q ${bx - 8} ${by - 6} ${bx} ${by + 2} Q ${bx + 8} ${by - 6} ${bx + 18} ${by - flap}`}
                  stroke={st.outline}
                  strokeWidth={3.5}
                  fill="none"
                  strokeLinecap="round"
                />
              );
            })()
          ) : null}
        </g>
      </g>
      {/* frame */}
      <g filter={st.propFilter}>
        <path d={wobblyRectPath(x, y, w, h, t, 61, st.wobble)} fill="none" stroke={st.outline} strokeWidth={6} />
        <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={st.outline} strokeWidth={5} />
        <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={st.outline} strokeWidth={5} />
        <WobblyRect x={x - 20} y={y + h} w={w + 40} h={18} t={t} seed={62} fill="url(#hatch)" />
        {/* snow on the sill */}
        <path d={`M ${x - 14} ${y + h} Q ${x + w / 2} ${y + h - 16} ${x + w + 14} ${y + h}`} fill={PAPER_LIGHT} stroke={st.outline} strokeWidth={2} opacity={winter} />
      </g>
    </g>
  );
};

export const Door: React.FC<{ t: number }> = ({ t }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      <WobblyRect x={1700} y={430} w={160} h={GROUND - 430} t={t} seed={71} fill="url(#hatchLight)" />
      <WobblyRect x={1722} y={455} w={116} h={150} t={t} seed={72} fill={PAPER} />
      <WobblyRect x={1722} y={630} w={116} h={180} t={t} seed={73} fill={PAPER} />
      <circle cx={1840} cy={640} r={9} fill={st.outline} />
    </g>
  );
};

// Shaft of sunlight from the window toward `target`. Drawn above the darkness layer.
export const sunBeamPoints = (target: P2): P2[] => {
  const { x, y, w, h } = WIN;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const d: P2 = [target[0] - cx, target[1] - cy];
  return [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x + w + d[0], y + h + d[1]],
    [x + d[0], y + h + d[1]],
    [x + d[0], y + d[1]],
  ];
};
export const SunBeam: React.FC<{ target: P2; intensity: number }> = ({ target, intensity }) => {
  const st = useArtStyle();
  if (intensity <= 0) return null;
  const pts = sunBeamPoints(target);
  return (
    <g>
      <defs>
        <linearGradient id="sunbeam-g" gradientUnits="userSpaceOnUse" x1={WIN.x + WIN.w / 2} y1={WIN.y + WIN.h / 2} x2={target[0]} y2={target[1]}>
          <stop offset="0%" stopColor={st.windowColor} stopOpacity={0.4 * intensity} />
          <stop offset="100%" stopColor={st.windowColor} stopOpacity={0.22 * intensity} />
        </linearGradient>
      </defs>
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="url(#sunbeam-g)" />
      <Glow id="sunbeam-spot" cx={target[0]} cy={target[1]} r={260} color={st.windowColor} intensity={intensity * 0.8} />
    </g>
  );
};

// Darkens the room, except where light sources cut holes in it.
export const DarkRoom: React.FC<{
  amount: number;
  lamp?: number;
  beam?: { target: P2; intensity: number } | null;
  phone?: { x: number; y: number; on: number } | null;
}> = ({ amount, lamp = 0, beam = null, phone = null }) => {
  if (amount <= 0) return null;
  return (
    <g>
      <defs>
        <radialGradient id="dark-hole">
          <stop offset="0%" stopColor="#000" stopOpacity={1} />
          <stop offset="55%" stopColor="#000" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <mask id="dark-mask">
          <rect width={W} height={H} fill="#fff" />
          {lamp > 0 ? (
            <g opacity={lamp}>
              <ellipse cx={LAMP.x + 60} cy={LAMP.lightY + 40} rx={560} ry={420} fill="url(#dark-hole)" />
            </g>
          ) : null}
          {phone && phone.on > 0 ? (
            <circle cx={phone.x} cy={phone.y} r={260} fill="url(#dark-hole)" opacity={phone.on * 0.8} />
          ) : null}
          {beam && beam.intensity > 0 ? (
            <g opacity={beam.intensity}>
              <polygon points={sunBeamPoints(beam.target).map((p) => p.join(",")).join(" ")} fill="#000" opacity={0.7} />
              <circle cx={beam.target[0]} cy={beam.target[1]} r={320} fill="url(#dark-hole)" />
            </g>
          ) : null}
        </mask>
      </defs>
      <g mask="url(#dark-mask)">
        <rect width={W} height={H} fill="url(#hatch)" opacity={amount * 0.55} />
        <rect width={W} height={H} fill="#2A2A2A" opacity={amount * 0.4} />
      </g>
    </g>
  );
};

// Blanket over a lying figure. Covers from `fromX` to the foot end of the bed.
// `top` is the height of the bump over his chest (smaller = flatter, thinner him).
export const Blanket: React.FC<{ t: number; fromX: number; chestX: number; topY: number; feetX: number; feetTop: number; off?: number }> = ({
  t,
  fromX,
  chestX,
  topY,
  feetX,
  feetTop,
  off = 0,
}) => {
  const st = useArtStyle();
  const { x1, top } = BED;
  const wob = (i: number) => Math.sin(t * 0.12 + i * 1.7) * 1.5;
  // `off` slides the blanket off the end of the bed (0 = on, 1 = gone off the end)
  const shift = off * 260;
  const d = `M ${fromX + shift} ${top + 40}
    L ${fromX + shift + wob(1)} ${topY + 18 + off * 40}
    Q ${chestX + shift} ${topY - 6 + off * 40} ${(chestX + feetX) / 2 + shift} ${Math.max(topY, feetTop) + 8 + off * 30}
    Q ${feetX + shift} ${feetTop - 10 + off * 20} ${Math.min(x1 + 10, feetX + 70) + shift} ${top - 4 + off * 10}
    L ${x1 + 18 + shift * 0.5} ${top + 4}
    L ${x1 + 22 + shift * 0.3 + wob(2)} ${top + 70 + off * 60}
    Q ${(fromX + x1) / 2 + shift} ${top + 82 + wob(3)} ${fromX + shift} ${top + 62} Z`;
  return (
    <g filter={st.propFilter}>
      <path d={d} fill="url(#hatchLight)" stroke={st.outline} strokeWidth={st.outlineWidth} strokeLinejoin="round" />
      <path
        d={`M ${fromX + shift + 6} ${topY + 34 + off * 40} Q ${chestX + shift} ${topY + 18 + off * 40} ${(chestX + feetX) / 2 + shift} ${Math.max(topY, feetTop) + 26 + off * 30}`}
        stroke={st.outline}
        strokeWidth={2}
        fill="none"
        opacity={0.5}
      />
    </g>
  );
};

export const Glass: React.FC<{ x: number; y: number; tilt?: number; slosh?: number; t: number }> = ({ x, y, tilt = 0, slosh = 0, t }) => {
  const st = useArtStyle();
  const wave = Math.sin(t * 0.9) * 6 * slosh;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(1.5)`} filter={st.propFilter}>
      <path d={`M -16 -46 L 16 -46 L 12 0 L -12 0 Z`} fill={PAPER_LIGHT} stroke={st.outline} strokeWidth={2.5} strokeLinejoin="round" />
      <path d={`M -14.5 ${-30 - wave} Q 0 ${-30 + wave} 14.5 ${-30 + wave} L 12 0 L -12 0 Z`} fill="url(#hatchLight)" stroke={st.outline} strokeWidth={1.5} />
    </g>
  );
};

// A pile of dirty plates on the floor. `count` = plates shown.
export const PlateStack: React.FC<{ x: number; count: number; t: number }> = ({ x, count, t }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      {Array.from({ length: count }, (_, i) => {
        const px = x + Math.sin(i * 2.3) * 8;
        const py = GROUND - 6 - i * 9;
        return (
          <g key={i}>
            <ellipse cx={px} cy={py} rx={42} ry={7} fill={i % 2 ? PAPER : PAPER_LIGHT} stroke={st.outline} strokeWidth={2} />
            {i === count - 1 ? <circle cx={px + 10} cy={py - 5} r={4} fill={st.outline} opacity={0.7 + Math.sin(t * 0.1) * 0.05} /> : null}
          </g>
        );
      })}
    </g>
  );
};

export const Phone: React.FC<{ x: number; y: number; on: number; rot?: number }> = ({ x, y, on, rot = 0 }) => {
  const st = useArtStyle();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <Glow id="phone-glow" cx={0} cy={30} r={200} color="#BFD4FF" intensity={on * 0.9} />
      <g filter={st.propFilter}>
        <rect x={-34} y={-10} width={68} height={16} rx={5} fill={st.outline} />
        <rect x={-28} y={4} width={56} height={4} fill="#BFD4FF" opacity={on} />
      </g>
    </g>
  );
};

export const Remote: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      <WobblyRect x={x - 30} y={y - 12} w={60} h={12} t={t} seed={81} fill="url(#hatch)" />
      <circle cx={x + 18} cy={y - 14} r={3} fill={st.outline} />
    </g>
  );
};

// Small floating "z" letters for sleeping.
export const Zzz: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const st = useArtStyle();
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const p = ((t + i * 20) % 60) / 60;
        return (
          <text
            key={i}
            x={x + p * 50 + i * 6}
            y={y - p * 90}
            fontFamily={st.font}
            fontSize={30 + i * 8}
            fill={st.outline}
            opacity={Math.sin(p * Math.PI)}
          >
            z
          </text>
        );
      })}
    </g>
  );
};

// Sweat drops flying off a straining character.
export const Sweat: React.FC<{ x: number; y: number; t: number; amount: number }> = ({ x, y, t, amount }) => {
  const st = useArtStyle();
  if (amount <= 0) return null;
  return (
    <g opacity={amount}>
      {[0, 1].map((i) => {
        const p = ((t + i * 13) % 26) / 26;
        const dx = x + (i ? 30 : -30) * (0.5 + p);
        const dy = y - 20 + p * 40;
        return (
          <path
            key={i}
            d={`M ${dx} ${dy - 12} Q ${dx + 8} ${dy} ${dx} ${dy + 4} Q ${dx - 8} ${dy} ${dx} ${dy - 12} Z`}
            fill={PAPER_LIGHT}
            stroke={st.outline}
            strokeWidth={2}
            opacity={1 - p}
          />
        );
      })}
    </g>
  );
};

// =====================================================================
// Elevator props (first used in "What If You Were Trapped in an Elevator?")
// Cutaway view into a tiny car: back wall facing us, doors in the back wall.
// =====================================================================

export const CAR = {
  x0: 500,
  x1: 1420,
  top: 380, // ceiling
  floor: GROUND,
  doors: { x0: 1020, x1: 1280, top: 470 },
  bulb: { x: 900, y: 446 }, // centre of the bulb glass
  hatch: { x0: 1000, x1: 1090 },
  tally: { x: 660, y: 662 },
  indicator: { x: 1150, y: 422 },
};

// Panel buttons, two columns: 1..8 then the alarm bell.
export const BUTTONS: Record<string, P2> = {
  "1": [580, 600],
  "2": [612, 600],
  "3": [580, 636],
  "4": [612, 636],
  "5": [580, 672],
  "6": [612, 672],
  "7": [580, 708],
  "8": [612, 708],
  bell: [596, 750],
};

// The dark shaft around the car.
export const ElevatorShaft: React.FC<{ t: number }> = ({ t }) => {
  const st = useArtStyle();
  return (
    <g>
      <rect width={W} height={H} fill="url(#hatch)" />
      <rect width={W} height={H} fill={st.outline} opacity={0.18} />
      <g filter={st.propFilter} opacity={0.8}>
        {/* cables and rails */}
        <line x1={930} y1={0} x2={930} y2={CAR.top - 30} stroke={st.outline} strokeWidth={6} />
        <line x1={990} y1={0} x2={990} y2={CAR.top - 30} stroke={st.outline} strokeWidth={6} />
        <WobblyRect x={300} y={0} w={40} h={H} t={t} seed={301} fill="url(#hatch)" />
        <WobblyRect x={1580} y={0} w={40} h={H} t={t} seed={302} fill="url(#hatch)" />
      </g>
    </g>
  );
};

// Red tally marks in groups of five.
const Tallies: React.FC<{ count: number; t: number }> = ({ count, t }) => {
  const st = useArtStyle();
  const { x, y } = CAR.tally;
  const marks: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const g = Math.floor(i / 5);
    const k = i % 5;
    const gx = x + (g % 3) * 80;
    const gy = y + Math.floor(g / 3) * 78;
    const wob = Math.sin(i * 2.7 + Math.floor(t / 4)) * 1.5;
    if (k < 4) {
      marks.push(<line key={i} x1={gx + k * 14 + wob} y1={gy} x2={gx + k * 14 - wob} y2={gy + 56} stroke={st.scarf} strokeWidth={5} strokeLinecap="round" />);
    } else {
      marks.push(<line key={i} x1={gx - 8} y1={gy + 46} x2={gx + 54} y2={gy + 10} stroke={st.scarf} strokeWidth={5} strokeLinecap="round" />);
    }
  }
  return <g>{marks}</g>;
};

export const ElevatorCar: React.FC<{
  t: number;
  doorsOpen?: number; // 0 closed .. 1 open
  floorNum?: number;
  arrow?: boolean;
  hatchOpen?: number;
  tallies?: number;
  bulbOn?: number;
  pressed?: string | null; // button lit up right now
  worn?: number; // 0..1 how worn and shiny the 7 is
  panelGlow?: number;
  beyond?: React.ReactNode; // drawn in the doorway, behind the doors
}> = ({ t, doorsOpen = 0, floorNum = 1, arrow = false, hatchOpen = 0, tallies = 0, bulbOn = 1, pressed = null, worn = 0, panelGlow = 1, beyond = null }) => {
  const st = useArtStyle();
  const { x0, x1, top, floor, doors } = CAR;
  const dw = (doors.x1 - doors.x0) / 2;
  const slide = doorsOpen * dw;
  return (
    <g>
      {/* back wall */}
      <rect x={x0} y={top} width={x1 - x0} height={floor - top} fill="#EFE9DC" />
      <g filter={st.propFilter}>
        {[640, 760, 1340].map((px) => (
          <line key={px} x1={px} y1={top + 10} x2={px} y2={floor - 10} stroke={st.outline} strokeWidth={1.5} opacity={0.25} />
        ))}
        {/* handrail */}
        <line x1={x0 + 20} y1={floor - 230} x2={doors.x0 - 30} y2={floor - 230} stroke={st.outline} strokeWidth={5} opacity={0.6} />
      </g>

      {/* beyond the doors: the lit landing */}
      <defs>
        <clipPath id="door-gap">
          <rect x={doors.x0} y={doors.top} width={doors.x1 - doors.x0} height={floor - doors.top} />
        </clipPath>
      </defs>
      <g clipPath="url(#door-gap)">
        <rect x={doors.x0} y={doors.top} width={doors.x1 - doors.x0} height={floor - doors.top} fill="#FFF6DC" />
        <rect x={doors.x0} y={doors.top} width={doors.x1 - doors.x0} height={floor - doors.top} fill={st.windowColor} opacity={0.35} />
        <line x1={doors.x0} y1={floor - 60} x2={doors.x1} y2={floor - 60} stroke={st.outline} strokeWidth={2} opacity={0.4} />
        {beyond}
        {/* doors slide apart into the walls */}
        <g filter={st.propFilter}>
          <WobblyRect x={doors.x0 - slide} y={doors.top} w={dw} h={floor - doors.top} t={t} seed={311} fill="url(#hatchLight)" />
          <WobblyRect x={doors.x0 + dw + slide} y={doors.top} w={dw} h={floor - doors.top} t={t} seed={312} fill="url(#hatchLight)" />
        </g>
      </g>
      <g filter={st.propFilter}>
        <path d={wobblyRectPath(doors.x0 - 10, doors.top - 10, doors.x1 - doors.x0 + 20, floor - doors.top + 10, t, 313, st.wobble)} fill="none" stroke={st.outline} strokeWidth={6} />
      </g>

      {/* floor indicator */}
      <g filter={st.propFilter}>
        <WobblyRect x={CAR.indicator.x - 60} y={CAR.indicator.y - 30} w={120} h={52} t={t} seed={314} fill={st.outline} />
      </g>
      <text x={CAR.indicator.x + 8} y={CAR.indicator.y + 14} textAnchor="middle" fontFamily={st.font} fontSize={46} fill={st.windowColor} opacity={0.3 + 0.7 * panelGlow}>
        {floorNum}
      </text>
      {arrow ? <path d={`M ${CAR.indicator.x - 42} ${CAR.indicator.y + 8} l 12 -20 l 12 20 Z`} fill={st.windowColor} /> : null}

      {/* button panel */}
      <g filter={st.propFilter}>
        <WobblyRect x={556} y={570} w={82} h={210} t={t} seed={315} fill="#E4DCCB" />
      </g>
      {Object.entries(BUTTONS).map(([id, [bx, by]]) => {
        const lit = pressed === id;
        const isBell = id === "bell";
        return (
          <g key={id}>
            <circle cx={bx} cy={by} r={isBell ? 13 : 12} fill={lit ? st.windowColor : id === "7" && worn > 0 ? "#FFF8E8" : "#F3EEE3"} stroke={st.outline} strokeWidth={2.5} />
            {lit ? <circle cx={bx} cy={by} r={20} fill={st.windowColor} opacity={0.35} /> : null}
            {isBell ? (
              <path d={`M ${bx - 6} ${by + 4} Q ${bx - 6} ${by - 8} ${bx} ${by - 8} Q ${bx + 6} ${by - 8} ${bx + 6} ${by + 4} Z`} fill={st.outline} />
            ) : (
              <text x={bx} y={by + 6} textAnchor="middle" fontFamily={st.font} fontSize={18} fill={st.outline}>
                {id}
              </text>
            )}
            {id === "7" && worn > 0 ? (
              <path d={`M ${bx - 7} ${by - 5} Q ${bx - 2} ${by - 10} ${bx + 4} ${by - 8}`} stroke="#fff" strokeWidth={3} fill="none" opacity={worn} strokeLinecap="round" />
            ) : null}
            {id === "7" ? <circle cx={bx} cy={by} r={15} fill="none" stroke={st.windowColor} strokeWidth={3} opacity={0.6 * panelGlow} /> : null}
          </g>
        );
      })}

      <Tallies count={tallies} t={t} />

      {/* ceiling with hatch, floor slab */}
      <g filter={st.propFilter}>
        <WobblyRect x={x0} y={top - 26} w={x1 - x0} h={26} t={t} seed={316} fill="url(#hatch)" />
        <rect x={CAR.hatch.x0} y={top - 24} width={CAR.hatch.x1 - CAR.hatch.x0} height={22} fill={st.outline} opacity={0.15 + 0.85 * hatchOpen} />
        <line
          x1={CAR.hatch.x0}
          y1={top}
          x2={CAR.hatch.x0 + (CAR.hatch.x1 - CAR.hatch.x0) * (1 - hatchOpen * 0.85)}
          y2={top + hatchOpen * 60}
          stroke={st.outline}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <WobblyRect x={x0} y={floor} w={x1 - x0} h={30} t={t} seed={317} fill="url(#hatch)" />
        <path d={wobblyRectPath(x0, top, x1 - x0, floor - top, t, 318, st.wobble)} fill="none" stroke={st.outline} strokeWidth={7} />
        {/* bulb fixture */}
        <line x1={CAR.bulb.x} y1={top} x2={CAR.bulb.x} y2={CAR.bulb.y - 18} stroke={st.outline} strokeWidth={3} />
        <rect x={CAR.bulb.x - 9} y={CAR.bulb.y - 24} width={18} height={10} fill={st.outline} />
        <circle cx={CAR.bulb.x} cy={CAR.bulb.y} r={16} fill={bulbOn > 0.5 ? "#FFF3C4" : "#E4DCCB"} stroke={st.outline} strokeWidth={2.5} />
        <circle cx={CAR.bulb.x} cy={CAR.bulb.y} r={10} fill={st.lampLight} opacity={bulbOn} />
      </g>
    </g>
  );
};

// The bulb's light, drawn above the darkness layer.
export const BulbLight: React.FC<{ on: number; uid?: string }> = ({ on, uid = "a" }) => {
  const st = useArtStyle();
  if (on <= 0) return null;
  const { x, y } = CAR.bulb;
  return (
    <g>
      <defs>
        <linearGradient id={`bulb-cone-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={st.lampLight} stopOpacity={0.26 * on} />
          <stop offset="100%" stopColor={st.lampLight} stopOpacity={0.05 * on} />
        </linearGradient>
      </defs>
      <path d={`M ${x - 14} ${y + 10} L ${x + 14} ${y + 10} L ${x + 330} ${CAR.floor} L ${x - 330} ${CAR.floor} Z`} fill={`url(#bulb-cone-${uid})`} />
      <ellipse cx={x} cy={CAR.floor} rx={340} ry={20} fill={st.lampLight} opacity={0.14 * on} />
      <Glow id={`bulb-glow-${uid}`} cx={x} cy={y} r={480} color={st.lampLight} intensity={on} />
    </g>
  );
};

// Darkness inside the car, with holes where light comes from.
export const ElevatorDark: React.FC<{ amount: number; bulb: number; panel?: number; doors?: number; uid?: string }> = ({ amount, bulb, panel = 0, doors = 0, uid = "a" }) => {
  if (amount <= 0) return null;
  const { x, y } = CAR.bulb;
  return (
    <g>
      <defs>
        <radialGradient id={`elev-hole-${uid}`}>
          <stop offset="0%" stopColor="#000" stopOpacity={1} />
          <stop offset="55%" stopColor="#000" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <mask id={`elev-mask-${uid}`}>
          <rect width={W} height={H} fill="#fff" />
          {bulb > 0 ? <ellipse cx={x} cy={y + 180} rx={560} ry={480} fill={`url(#elev-hole-${uid})`} opacity={bulb} /> : null}
          {panel > 0 ? <circle cx={596} cy={680} r={110} fill={`url(#elev-hole-${uid})`} opacity={panel} /> : null}
          {doors > 0 ? <ellipse cx={1150} cy={660} rx={420} ry={360} fill={`url(#elev-hole-${uid})`} opacity={doors} /> : null}
        </mask>
      </defs>
      <g mask={`url(#elev-mask-${uid})`}>
        <rect width={W} height={H} fill="url(#hatch)" opacity={amount * 0.6} />
        <rect width={W} height={H} fill="#2A2A2A" opacity={amount * 0.55} />
      </g>
    </g>
  );
};

// Basket lowered on a rope from the ceiling hatch.
export const Basket: React.FC<{ t: number; y: number; marker?: boolean; food?: boolean }> = ({ t, y, marker = false, food = true }) => {
  const st = useArtStyle();
  const x = (CAR.hatch.x0 + CAR.hatch.x1) / 2 + Math.sin(t * 0.08) * 4;
  return (
    <g filter={st.propFilter}>
      <line x1={x} y1={CAR.top - 20} x2={x} y2={y - 44} stroke={st.outline} strokeWidth={3} />
      <path d={`M ${x - 40} ${y - 10} Q ${x} ${y - 80} ${x + 40} ${y - 10}`} stroke={st.outline} strokeWidth={4} fill="none" />
      {food ? (
        <>
          <path d={`M ${x - 30} ${y - 6} L ${x - 4} ${y - 38} L ${x + 4} ${y - 6} Z`} fill="#F3EEE3" stroke={st.outline} strokeWidth={2.5} />
          <rect x={x + 8} y={y - 44} width={16} height={40} rx={5} fill="url(#hatchLight)" stroke={st.outline} strokeWidth={2.5} />
        </>
      ) : null}
      {marker ? (
        <g transform={`translate(${x - 20} ${y - 14}) rotate(-25)`}>
          <rect x={0} y={-7} width={40} height={14} rx={6} fill={st.scarf} stroke={st.outline} strokeWidth={2.5} />
          <rect x={34} y={-4} width={10} height={8} rx={3} fill={st.outline} />
        </g>
      ) : null}
      <WobblyRect x={x - 44} y={y - 10} w={88} h={44} t={t} seed={321} fill="url(#hatch)" />
    </g>
  );
};

// =====================================================================
// Deep-sea props (first used in "What If You Fell Into the Mariana Trench?")
// =====================================================================

// The pod is drawn around its own centre; R is the hull radius.
export const POD = {
  R: 300,
  inner: 262,
  porthole: { x: 281, y: -40, r: 58 },
  gauge: { x: -190, y: -95, r: 40 },
  lever: { x: -140, y: 200, len: 72 },
  seatTop: 190,
};

const hullRing = (R: number, r: number) =>
  `M ${-R} 0 A ${R} ${R} 0 1 0 ${R} 0 A ${R} ${R} 0 1 0 ${-R} 0 Z M ${-r} 0 A ${r} ${r} 0 1 1 ${r} 0 A ${r} ${r} 0 1 1 ${-r} 0 Z`;

// Cutaway deep-sea pod (or `closed` to see it from outside).
export const Pod: React.FC<{
  t: number;
  cx: number;
  cy: number;
  scale?: number;
  closed?: boolean;
  hatchOpen?: number;
  crack?: number; // 0 none .. 1 hairline .. 2 longer
  drip?: number; // 0..1 a drop swelling then falling (loops via caller)
  frost?: number;
  gauge?: number; // 0..1 needle
  lever?: number; // 0 rest .. 1 pulled
  capOpen?: number;
  labelLit?: number;
  dome?: number; // dome light 0..1
  weights?: number[]; // per weight: 0 hanging .. 1 fallen to the floor
  floorDrop?: number; // how far below the pod the weights fall
  thumb?: boolean;
  children?: React.ReactNode; // hero etc, in screen coordinates
}> = ({
  t,
  cx,
  cy,
  scale = 1,
  closed = false,
  hatchOpen = 0,
  crack = 0,
  drip = 0,
  frost = 0,
  gauge = 0,
  lever = 0,
  capOpen = 0,
  labelLit = 0,
  dome = 1,
  weights = [0, 0, 0],
  floorDrop = 45,
  children,
}) => {
  const st = useArtStyle();
  const { R, inner, porthole: ph, gauge: g, lever: lv } = POD;
  const ink = st.outline;
  const leverAng = ((-125 + 85 * lever) * Math.PI) / 180;
  const tip: P2 = [lv.x + Math.cos(leverAng) * lv.len, lv.y + Math.sin(leverAng) * lv.len];
  const needle = ((-210 + 240 * gauge) * Math.PI) / 180;
  const crackLen = Math.min(2, crack);
  return (
    <g>
      <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
        {/* ballast weights under the pod */}
        {[-70, 0, 70].map((wx, i) => {
          const k = weights[i] ?? 0;
          const fy = 300 + k * floorDrop;
          return (
            <g key={i} filter={st.propFilter}>
              {k < 0.05 ? <line x1={wx} y1={286} x2={wx} y2={fy + 4} stroke={ink} strokeWidth={3} /> : null}
              <WobblyRect x={wx - 26} y={fy} w={52} h={40} t={t} seed={400 + i} fill="url(#hatch)" />
            </g>
          );
        })}
        {/* hatch on top */}
        <g filter={st.propFilter}>
          <WobblyRect x={-62} y={-322} w={124} h={30} t={t} seed={410} fill="url(#hatch)" />
          <g transform={`rotate(${-hatchOpen * 110} -62 -322)`}>
            <WobblyRect x={-70} y={-334} w={140} h={14} t={t} seed={411} fill="#ECE5D6" />
          </g>
        </g>
        {closed ? (
          <g filter={st.propFilter}>
            <circle r={R} fill="url(#hatchLight)" stroke={ink} strokeWidth={5} />
          </g>
        ) : (
          <>
            {/* interior */}
            <circle r={inner} fill="#EDE6D8" />
            <g filter={st.propFilter}>
              {/* gauge */}
              <circle cx={g.x} cy={g.y} r={g.r} fill="#F3EEE3" stroke={ink} strokeWidth={3} />
              {[0, 1, 2, 3, 4].map((k) => {
                const a = ((-210 + 60 * k) * Math.PI) / 180;
                return <line key={k} x1={g.x + Math.cos(a) * 30} y1={g.y + Math.sin(a) * 30} x2={g.x + Math.cos(a) * 36} y2={g.y + Math.sin(a) * 36} stroke={ink} strokeWidth={2} />;
              })}
              <line x1={g.x} y1={g.y} x2={g.x + Math.cos(needle) * 30} y2={g.y + Math.sin(needle) * 30} stroke={ink} strokeWidth={4} strokeLinecap="round" />
              {/* seat */}
              <WobblyRect x={-70} y={POD.seatTop} w={140} h={28} t={t} seed={412} fill="url(#hatchLight)" />
              <line x1={-50} y1={POD.seatTop + 28} x2={-50} y2={252} stroke={ink} strokeWidth={4} />
              <line x1={50} y1={POD.seatTop + 28} x2={50} y2={252} stroke={ink} strokeWidth={4} />
              {/* ballast lever */}
              <rect x={lv.x - 22} y={lv.y - 8} width={44} height={24} rx={4} fill="url(#hatch)" stroke={ink} strokeWidth={2.5} />
              <line x1={lv.x} y1={lv.y} x2={tip[0]} y2={tip[1]} stroke={ink} strokeWidth={8} strokeLinecap="round" />
              <circle cx={tip[0]} cy={tip[1]} r={10} fill="#F3EEE3" stroke={ink} strokeWidth={3} />
              {/* safety cap */}
              <g transform={`rotate(${capOpen * -120} ${lv.x + 26} ${lv.y - 60})`} opacity={1}>
                <path d={`M ${lv.x - 30} ${lv.y - 92} L ${lv.x + 26} ${lv.y - 92} L ${lv.x + 26} ${lv.y - 60} L ${lv.x - 30} ${lv.y - 60} Z`} fill="url(#hatch)" stroke={ink} strokeWidth={2.5} opacity={0.85} />
              </g>
              {/* label */}
              <text x={-232} y={88} fontFamily={st.font} fontSize={24} fill={ink} opacity={0.35 + 0.65 * labelLit}>
                BALLAST: PULL TO RISE
              </text>
              <path d={`M -150 98 L -150 120 M -158 112 L -150 122 L -142 112`} stroke={ink} strokeWidth={2.5} fill="none" opacity={0.35 + 0.65 * labelLit} />
              {/* dome light */}
              <path d={`M -22 ${-inner + 2} A 22 22 0 0 0 22 ${-inner + 2} Z`} fill={dome > 0.5 ? "#FFF3C4" : "#E4DCCB"} stroke={ink} strokeWidth={2.5} />
            </g>
          </>
        )}
        {/* hull ring with rivets */}
        <g filter={st.propFilter}>
          {closed ? null : <path d={hullRing(R, inner)} fill="url(#hatch)" fillRule="evenodd" stroke={ink} strokeWidth={5} />}
          {Array.from({ length: 28 }, (_, k) => {
            const a = (k / 28) * Math.PI * 2;
            return <circle key={k} cx={Math.cos(a) * (closed ? R - 14 : 281)} cy={Math.sin(a) * (closed ? R - 14 : 281)} r={4} fill={ink} opacity={0.7} />;
          })}
          {/* porthole */}
          <circle cx={ph.x} cy={ph.y} r={ph.r + 12} fill="#E4DCCB" stroke={ink} strokeWidth={4} />
          <circle cx={ph.x} cy={ph.y} r={ph.r} fill="#F7F3EA" fillOpacity={0.25} stroke={ink} strokeWidth={3} />
          <path d={`M ${ph.x - 30} ${ph.y - 32} Q ${ph.x - 10} ${ph.y - 44} ${ph.x + 12} ${ph.y - 40}`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
          {/* frost */}
          {frost > 0
            ? [0, 1, 2, 3, 4, 5].map((k) => {
                const a = (k / 6) * Math.PI * 2 + 0.3;
                return (
                  <path
                    key={k}
                    d={`M ${ph.x + Math.cos(a) * ph.r} ${ph.y + Math.sin(a) * ph.r} l ${-Math.cos(a) * 18} ${-Math.sin(a) * 18} m 0 0 l ${-Math.sin(a) * 7} ${Math.cos(a) * 7}`}
                    stroke="#fff"
                    strokeWidth={2.5}
                    fill="none"
                    opacity={frost}
                  />
                );
              })
            : null}
          {/* crack */}
          {crack > 0 ? (
            <path
              d={`M ${ph.x - 52} ${ph.y + 22} L ${ph.x - 34} ${ph.y + 10} L ${ph.x - 26} ${ph.y + 18} L ${ph.x - 8} ${ph.y + 2} L ${ph.x + 4} ${ph.y + 8} L ${ph.x + 22} ${ph.y - 12} L ${ph.x + 30} ${ph.y - 6} L ${ph.x + 46} ${ph.y - 26}`}
              stroke={ink}
              strokeWidth={2.5}
              fill="none"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - Math.min(1, crackLen / 2)}
            />
          ) : null}
          {/* drop of water running down inside, under the porthole */}
          {drip > 0 && !closed ? (
            (() => {
              const swell = Math.min(1, drip * 2.5);
              const fall = Math.max(0, (drip - 0.4) / 0.6);
              const dx = ph.x - 70;
              const dy = ph.y + 30 + fall * 170;
              const r = 4 + swell * 5;
              return (
                <path d={`M ${dx} ${dy - r * 2} Q ${dx + r} ${dy} ${dx} ${dy + r * 0.6} Q ${dx - r} ${dy} ${dx} ${dy - r * 2} Z`} fill="#F7F3EA" stroke={ink} strokeWidth={2} opacity={fall >= 1 ? 0 : 1} />
              );
            })()
          ) : null}
        </g>
      </g>
      {children}
    </g>
  );
};

// Pod-relative point → screen.
export const podPt = (cx: number, cy: number, p: P2, scale = 1): P2 => [cx + p[0] * scale, cy + p[1] * scale];

// Light from the pod's dome light, a soft wash inside the hull.
export const DomeGlow: React.FC<{ cx: number; cy: number; on: number }> = ({ cx, cy, on }) => {
  const st = useArtStyle();
  return <Glow id="dome-glow" cx={cx} cy={cy - 230} r={420} color={st.lampLight} intensity={on * 0.8} />;
};

// Headlamp beam: a cone from `from` in direction `angle` (degrees, 0 = right).
export const beamPoints = (from: P2, angle: number, len = 1100, spread = 17): P2[] => {
  const a = (angle * Math.PI) / 180;
  const s = (spread * Math.PI) / 180;
  return [from, [from[0] + Math.cos(a - s) * len, from[1] + Math.sin(a - s) * len], [from[0] + Math.cos(a + s) * len, from[1] + Math.sin(a + s) * len]];
};
export const HeadlampBeam: React.FC<{ from: P2; angle: number; on: number; len?: number }> = ({ from, angle, on, len = 1100 }) => {
  const st = useArtStyle();
  if (on <= 0) return null;
  const pts = beamPoints(from, angle, len);
  const a = (angle * Math.PI) / 180;
  return (
    <g>
      <defs>
        <linearGradient id="beam-g" gradientUnits="userSpaceOnUse" x1={from[0]} y1={from[1]} x2={from[0] + Math.cos(a) * len} y2={from[1] + Math.sin(a) * len}>
          <stop offset="0%" stopColor={st.lampLight} stopOpacity={0.5 * on} />
          <stop offset="100%" stopColor={st.lampLight} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="url(#beam-g)" />
      <circle cx={from[0]} cy={from[1]} r={10} fill="#FFF1B8" opacity={on} />
    </g>
  );
};

// Water colour by depth, with sunbeams near the surface.
export const darkAtDepth = (d: number) => interpolate(d, [0, 200, 1000, 4000], [0.05, 0.35, 0.9, 0.97], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
export const OceanWater: React.FC<{ t: number; depth: number; scroll: number }> = ({ t, depth, scroll }) => {
  const st = useArtStyle();
  const sun = interpolate(depth, [0, 260], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <g>
      <rect width={W} height={H} fill="#EAE4D6" />
      <rect width={W} height={H} fill="url(#hatchLight)" opacity={0.8} />
      {sun > 0
        ? [0, 1, 2, 3, 4].map((k) => {
            const x0 = 200 + k * 380 + Math.sin(t * 0.02 + k) * 40;
            return <polygon key={k} points={`${x0},0 ${x0 + 90},0 ${x0 - 160},${H} ${x0 - 330},${H}`} fill={st.windowColor} opacity={0.18 * sun} />;
          })
        : null}
      {/* far drifting silhouettes for depth */}
      {Array.from({ length: 4 }, (_, k) => {
        const y = ((((k * 290 - scroll * 0.25) % 1300) + 1300) % 1300) - 110;
        const x = 120 + hash(k + 40) * 1680 + Math.sin(t * 0.01 + k) * 60;
        return <ellipse key={k} cx={x} cy={y} rx={60} ry={14} fill={st.outline} opacity={0.08} />;
      })}
    </g>
  );
};

// Marine snow: specks drifting past (they move up as we sink, down as we rise).
export const MarineSnow: React.FC<{ t: number; scroll: number; visible: number }> = ({ t, scroll, visible }) => {
  if (visible <= 0) return null;
  return (
    <g opacity={visible}>
      {Array.from({ length: 70 }, (_, k) => {
        const layer = k % 3; // 0 far .. 2 near
        const speed = 0.4 + layer * 0.45;
        const span = H + 80;
        const y = ((((hash(k) * span - scroll * speed - t * 0.6) % span) + span) % span) - 40;
        const x = hash(k + 7) * W + Math.sin(t * 0.03 + k) * 12;
        return <circle key={k} cx={x} cy={y} r={1.6 + layer * 1.3} fill="#F3EEE3" opacity={0.35 + layer * 0.25} />;
      })}
    </g>
  );
};

// Darkness over the water, with holes where light falls.
export const OceanDark: React.FC<{ amount: number; holes?: { beam?: P2[] | null; spots?: { x: number; y: number; r: number; k: number }[] } }> = ({ amount, holes = {} }) => {
  if (amount <= 0) return null;
  return (
    <g>
      <defs>
        <radialGradient id="ocean-hole">
          <stop offset="0%" stopColor="#000" stopOpacity={1} />
          <stop offset="60%" stopColor="#000" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ocean-beam-hole" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.1} />
        </linearGradient>
        <mask id="ocean-mask">
          <rect width={W} height={H} fill="#fff" />
          {holes.beam ? <polygon points={holes.beam.map((p) => p.join(",")).join(" ")} fill="#000" opacity={0.75} /> : null}
          {(holes.spots ?? []).map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="url(#ocean-hole)" opacity={s.k} />
          ))}
        </mask>
      </defs>
      <g mask="url(#ocean-mask)">
        <rect width={W} height={H} fill="#1C1C1C" opacity={Math.min(1, amount * 1.05)} />
      </g>
    </g>
  );
};

// ---------------- sea creatures (simple pencil shapes) ----------------
export const Fish: React.FC<{ x: number; y: number; s?: number; facing?: 1 | -1; t: number; fill?: string }> = ({ x, y, s = 1, facing = -1, t, fill }) => {
  const st = useArtStyle();
  const wag = Math.sin(t * 0.6 + x * 0.01) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <path d={`M -26 0 L -48 ${-14 + wag} L -48 ${14 + wag} Z`} fill={fill ?? "url(#hatchLight)"} stroke={st.outline} strokeWidth={2.5} strokeLinejoin="round" />
      <ellipse cx={0} cy={0} rx={30} ry={15} fill={fill ?? "#F3EEE3"} stroke={st.outline} strokeWidth={2.5} />
      <circle cx={16} cy={-3} r={3} fill={st.outline} />
    </g>
  );
};

export const Jellyfish: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const st = useArtStyle();
  const pulse = 1 + Math.sin(t * 0.15) * 0.08;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * pulse} ${s / pulse})`} filter={st.propFilter}>
      {[-22, -8, 8, 22].map((tx, i) => (
        <path key={i} d={`M ${tx} 0 q ${8 * Math.sin(t * 0.2 + i)} 30 0 60 q ${-8 * Math.sin(t * 0.2 + i)} 30 0 60`} stroke={st.outline} strokeWidth={2.5} fill="none" />
      ))}
      <path d="M -40 0 Q -40 -48 0 -48 Q 40 -48 40 0 Q 20 8 0 0 Q -20 8 -40 0 Z" fill="#F3EEE3" fillOpacity={0.85} stroke={st.outline} strokeWidth={3} />
    </g>
  );
};

// Anglerfish with a glowing lure. Returns the lure's screen position via `lure`.
export const anglerLure = (x: number, y: number, s: number, facing: 1 | -1, t: number): P2 => [x + facing * 70 * s + Math.sin(t * 0.2) * 4, y - 78 * s];
export const Anglerfish: React.FC<{ x: number; y: number; s?: number; facing?: 1 | -1; t: number; jaw?: number }> = ({ x, y, s = 1, facing = -1, t, jaw = 0.5 }) => {
  const st = useArtStyle();
  const lure = anglerLure(0, 0, 1, 1, t);
  const open = 10 + jaw * 22;
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} filter={st.propFilter}>
        <path d={`M -60 0 L -100 -30 L -96 30 Z`} fill="url(#hatch)" stroke={st.outline} strokeWidth={3} />
        <path d={`M -64 0 Q -64 -62 0 -62 Q 52 -62 60 ${-open} L 10 0 L 60 ${open} Q 52 56 0 56 Q -64 56 -64 0 Z`} fill="url(#hatch)" stroke={st.outline} strokeWidth={3.5} />
        {/* teeth */}
        <path d={`M 22 ${-open * 0.7} l 8 10 l 6 -12 l 8 12 l 6 -13`} stroke="#F3EEE3" strokeWidth={3} fill="none" />
        <path d={`M 22 ${open * 0.7} l 8 -10 l 6 12 l 8 -12 l 6 13`} stroke="#F3EEE3" strokeWidth={3} fill="none" />
        <circle cx={14} cy={-30} r={9} fill="#F3EEE3" stroke={st.outline} strokeWidth={2} />
        <circle cx={16} cy={-29} r={4} fill={st.outline} />
        {/* lure stalk */}
        <path d={`M 0 -60 Q 30 -110 ${lure[0]} ${lure[1]}`} stroke={st.outline} strokeWidth={3} fill="none" />
        <circle cx={lure[0]} cy={lure[1]} r={9} fill={st.windowColor} stroke={st.outline} strokeWidth={2} />
      </g>
    </g>
  );
};
export const LureGlow: React.FC<{ p: P2; k: number }> = ({ p, k }) => {
  const st = useArtStyle();
  return <Glow id={`lure-${Math.round(p[0])}`} cx={p[0]} cy={p[1]} r={130} color={st.windowColor} intensity={k} />;
};

export const SquidArm: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const st = useArtStyle();
  const w = Math.sin(t * 0.08) * 40;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={st.propFilter}>
      <path d={`M 0 0 C 120 ${-80 + w} 220 ${120 - w} 420 40`} stroke={st.outline} strokeWidth={38} fill="none" strokeLinecap="round" />
      <path d={`M 0 0 C 120 ${-80 + w} 220 ${120 - w} 420 40`} stroke="#E9E2D3" strokeWidth={32} fill="none" strokeLinecap="round" />
      {[0.25, 0.4, 0.55, 0.7, 0.85].map((q, i) => (
        <circle key={i} cx={q * 420} cy={Math.sin(q * Math.PI) * (20 - w * 0.2) + q * 40 - 20} r={5} fill="none" stroke={st.outline} strokeWidth={2} />
      ))}
    </g>
  );
};

export const SeaCucumber: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const st = useArtStyle();
  const sq = 1 + Math.sin(t * 0.1) * 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * sq} ${s / sq})`} filter={st.propFilter}>
      <path d="M -70 0 Q -60 -40 0 -36 Q 60 -40 72 -4 Q 60 26 0 22 Q -60 26 -70 0 Z" fill="#F3EEE3" fillOpacity={0.7} stroke={st.outline} strokeWidth={3} />
      {[-40, -15, 10, 35].map((fx) => (
        <line key={fx} x1={fx} y1={20} x2={fx - 4} y2={34} stroke={st.outline} strokeWidth={2.5} strokeLinecap="round" />
      ))}
      <path d="M -40 -20 Q 0 -30 40 -18" stroke={st.outline} strokeWidth={1.5} fill="none" opacity={0.5} />
    </g>
  );
};

export const Snailfish: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1 }> = ({ x, y, t, s = 1, facing = -1 }) => {
  const st = useArtStyle();
  const wave = Math.sin(t * 0.25) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <path d={`M 40 0 Q 40 -34 0 -30 Q -60 -22 -110 ${wave} Q -60 24 0 28 Q 40 32 40 0 Z`} fill="#F7F1E4" fillOpacity={0.9} stroke={st.outline} strokeWidth={3} />
      <circle cx={20} cy={-8} r={5} fill={st.outline} />
      <path d={`M 26 10 Q 32 14 38 10`} stroke={st.outline} strokeWidth={2} fill="none" />
    </g>
  );
};

export const Amphipod: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const st = useArtStyle();
  const leg = Math.sin(t * 0.9 + x) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={st.propFilter}>
      {[-10, -2, 6].map((lx) => (
        <line key={lx} x1={lx} y1={2} x2={lx + leg} y2={10} stroke={st.outline} strokeWidth={2} />
      ))}
      <path d="M -16 2 Q -14 -10 0 -10 Q 14 -10 16 0 Q 4 6 -16 2 Z" fill="#F3EEE3" stroke={st.outline} strokeWidth={2} />
      <line x1={14} y1={-4} x2={24} y2={-14} stroke={st.outline} strokeWidth={1.5} />
    </g>
  );
};

// The sea floor: soft silt with a few lumps. `y` is its top.
export const Seabed: React.FC<{ t: number; y: number }> = ({ t, y }) => {
  const st = useArtStyle();
  const pts = Array.from({ length: 25 }, (_, k) => `${k * 80} ${y + Math.sin(k * 1.3) * 8 + (k % 4 === 0 ? -10 : 0)}`);
  return (
    <g filter={st.propFilter}>
      <path d={`M 0 ${H} L ${pts.join(" L ")} L ${W} ${H} Z`} fill="url(#hatch)" stroke={st.outline} strokeWidth={4} />
      {[220, 640, 1500, 1760].map((x, i) => (
        <ellipse key={i} cx={x} cy={y + 6} rx={50 + i * 8} ry={12 + Math.sin(t * 0.04 + i) * 1.5} fill="url(#hatchLight)" stroke={st.outline} strokeWidth={2} />
      ))}
    </g>
  );
};

// A puff of silt that billows out and settles.
export const SiltCloud: React.FC<{ x: number; y: number; k: number; spread?: number }> = ({ x, y, k, spread = 1 }) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <g opacity={Math.sin(k * Math.PI) * 0.85}>
      {Array.from({ length: 9 }, (_, i) => {
        const dir = (i / 8 - 0.5) * 2;
        return <circle key={i} cx={x + dir * 260 * k * spread} cy={y - 40 * k - Math.abs(dir) * -10} r={(40 + i * 6) * (0.5 + k)} fill="#D8D0BF" opacity={0.6} />;
      })}
    </g>
  );
};

// Rising bubbles.
export const Bubbles: React.FC<{ x: number; y: number; t: number; n?: number; dir?: 1 | -1 }> = ({ x, y, t, n = 6, dir = -1 }) => {
  const st = useArtStyle();
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const p = ((t * 2.2 + k * 37) % 160) / 160;
        return <circle key={k} cx={x + Math.sin(t * 0.1 + k) * 14 + (k % 3) * 10} cy={y + dir * p * 260} r={3 + (k % 3) * 2} fill="none" stroke={st.outline} strokeWidth={1.5} opacity={1 - p} />;
      })}
    </g>
  );
};

// ---------------- the surface ----------------
export const SeaSurface: React.FC<{ t: number; y: number; sunX?: number; sunY?: number; sunGlow?: number }> = ({ t, y, sunX = 1520, sunY, sunGlow = 1 }) => {
  const st = useArtStyle();
  const sy = sunY ?? y - 40;
  return (
    <g>
      <rect width={W} height={H} fill={st.bg} />
      <Glow id="sea-sun" cx={sunX} cy={sy} r={700} color={st.lampLight} intensity={sunGlow} />
      <circle cx={sunX} cy={sy} r={70} fill={st.windowColor} opacity={0.9} />
      <rect x={0} y={y} width={W} height={H - y} fill="#EAE4D6" />
      <rect x={0} y={y} width={W} height={H - y} fill="url(#hatchLight)" />
      <path d={`M ${sunX - 120} ${y + 20} L ${sunX + 120} ${y + 20} M ${sunX - 80} ${y + 50} L ${sunX + 80} ${y + 50} M ${sunX - 40} ${y + 80} L ${sunX + 40} ${y + 80}`} stroke={st.windowColor} strokeWidth={6} opacity={(0.5 + 0.1 * Math.sin(t * 0.1)) * sunGlow} />
    </g>
  );
};
export const Waves: React.FC<{ t: number; y: number }> = ({ t, y }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      {[0, 1, 2].map((k) => {
        const pts = Array.from({ length: 41 }, (_, i) => {
          const x = i * 50;
          return `${i === 0 ? "M" : "L"} ${x} ${y + k * 26 + Math.sin(i * 0.7 + t * (0.08 + k * 0.03) + k) * (6 - k)}`;
        }).join(" ");
        return <path key={k} d={pts} stroke={st.outline} strokeWidth={k === 0 ? 4 : 2} fill="none" opacity={1 - k * 0.3} />;
      })}
    </g>
  );
};
export const Gull: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const st = useArtStyle();
  const f = Math.sin(t * 0.5) * 10;
  return <path d={`M ${x - 24 * s} ${y - f * s} Q ${x - 10 * s} ${y - 10 * s} ${x} ${y} Q ${x + 10 * s} ${y - 10 * s} ${x + 24 * s} ${y - f * s}`} stroke={st.outline} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
};
// Research ship. `deckY` = deck height; the crane tip is returned by `CRANE_TIP`.
export const CRANE_TIP: P2 = [1350, 300];
export const Ship: React.FC<{ t: number; deckY?: number; x0?: number; x1?: number }> = ({ t, deckY = 620, x0 = 180, x1 = 1110 }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      <path d={`M ${x0} ${deckY} L ${x1} ${deckY} L ${x1 - 60} ${deckY + 160} L ${x0 + 60} ${deckY + 160} Z`} fill="url(#hatch)" stroke={st.outline} strokeWidth={4} />
      <WobblyRect x={x0 + 90} y={deckY - 150} w={260} h={150} t={t} seed={430} fill="url(#hatchLight)" />
      {[0, 1, 2].map((k) => (
        <rect key={k} x={x0 + 115 + k * 75} y={deckY - 120} width={45} height={40} fill={st.windowColor} opacity={0.6} stroke={st.outline} strokeWidth={2.5} />
      ))}
      <WobblyRect x={x0 + 150} y={deckY - 220} w={40} h={70} t={t} seed={431} fill="url(#hatch)" />
      {/* rail */}
      <line x1={x1 - 200} y1={deckY - 48} x2={x1} y2={deckY - 48} stroke={st.outline} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((k) => (
        <line key={k} x1={x1 - 200 + k * 50} y1={deckY - 48} x2={x1 - 200 + k * 50} y2={deckY} stroke={st.outline} strokeWidth={3} />
      ))}
      {/* crane */}
      <WobblyRect x={x1 - 120} y={250} w={26} h={deckY - 250} t={t} seed={432} fill="url(#hatch)" />
      <line x1={x1 - 107} y1={262} x2={CRANE_TIP[0]} y2={CRANE_TIP[1]} stroke={st.outline} strokeWidth={14} strokeLinecap="round" />
      <line x1={x1 - 107} y1={262} x2={CRANE_TIP[0]} y2={CRANE_TIP[1]} stroke="#ECE5D6" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};
export const Splash: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  const st = useArtStyle();
  if (k <= 0 || k >= 1) return null;
  return (
    <g opacity={1 - k}>
      {Array.from({ length: 10 }, (_, i) => {
        const dir = (i / 9 - 0.5) * 2;
        const px = x + dir * 220 * k * s;
        const py = y - (Math.sin(k * Math.PI) * 220 * (1 - Math.abs(dir) * 0.5)) * s;
        return <circle key={i} cx={px} cy={py} r={(10 - Math.abs(dir) * 4) * s} fill="#F3EEE3" stroke={st.outline} strokeWidth={2} />;
      })}
      <ellipse cx={x} cy={y} rx={(80 + 260 * k) * s} ry={(14 + 30 * k) * s} fill="none" stroke={st.outline} strokeWidth={3} />
    </g>
  );
};

// =====================================================================
// Apartment props (first used in "What If You Didn't Sleep for 11 Days?")
// =====================================================================

export const APT = {
  desk: { x0: 380, x1: 820, top: 640 },
  screen: { x0: 500, x1: 720, y0: 470, y1: 610 },
  lampLight: [505, 548] as P2,
  chair: { x: 900, seat: 700 },
  clock: { x: 1000, y: 250, r: 52 },
  calendar: { x: 660, y: 220, w: 130, h: 150 },
  win: { x: 1180, y: 210, w: 260, h: 260 },
  rack: { x: 1100, top: 440 },
  bed: { x0: 1480, x1: 1880, top: 730 },
  mugSpot: [760, 640] as P2,
  glassSpot: [712, 640] as P2,
};

// Wobble filter for hallucinations: wraps the whole room drawing.
export const WarpDefs: React.FC<{ t: number; amount: number }> = ({ t, amount }) => (
  <defs>
    <filter id="warp" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="turbulence" baseFrequency="0.005 0.008" numOctaves={2} seed={Math.floor(t / 3)} />
      <feDisplacementMap in="SourceGraphic" scale={amount} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
);

// Night amount (0 day .. 1 night) from the hour of the day (0..24).
export const nightAt = (hour: number) => {
  const h = ((hour % 24) + 24) % 24;
  if (h < 5) return 1;
  if (h < 7.5) return 1 - (h - 5) / 2.5;
  if (h < 18.5) return 0;
  if (h < 21) return (h - 18.5) / 2.5;
  return 1;
};

export const AptRoom: React.FC<{ t: number; ripple?: number }> = ({ t, ripple = 0 }) => {
  const st = useArtStyle();
  return (
    <g>
      <rect width={W} height={H} fill={st.bg} />
      {/* skirting and floorboards */}
      <g filter={st.propFilter}>
        <rect x={0} y={GROUND - 12} width={W} height={24} fill="none" />
        <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={st.outline} strokeWidth={4} />
        {[40, 95, 165].map((dy, k) => (
          <path
            key={k}
            d={Array.from({ length: 49 }, (_, i) => `${i === 0 ? "M" : "L"} ${i * 40} ${GROUND + dy + Math.sin(i * 0.5 + t * 0.15 + k) * ripple * (10 + k * 4)}`).join(" ")}
            stroke={st.outline}
            strokeWidth={2}
            fill="none"
            opacity={0.45}
          />
        ))}
      </g>
    </g>
  );
};

export const AptWindow: React.FC<{ t: number; hour: number }> = ({ t, hour }) => {
  const st = useArtStyle();
  const { x, y, w, h } = APT.win;
  const night = nightAt(hour);
  const hh = ((hour % 24) + 24) % 24;
  const sunK = Math.max(0, Math.min(1, (hh - 6) / 12)); // 6am..6pm across the sky
  const sunX = x + 30 + sunK * (w - 60);
  const sunY = y + h - 40 - Math.sin(sunK * Math.PI) * (h - 90);
  const moonK = (((hh + 6) % 24) / 12) % 1; // 6pm..6am
  const moonX = x + 30 + moonK * (w - 60);
  const moonY = y + h - 40 - Math.sin(moonK * Math.PI) * (h - 90);
  const blds = [
    [0, 90],
    [45, 140],
    [95, 70],
    [140, 160],
    [195, 110],
  ];
  return (
    <g>
      <defs>
        <clipPath id="apt-win">
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <g clipPath="url(#apt-win)">
        <rect x={x} y={y} width={w} height={h} fill="#F7F1E2" />
        <circle cx={sunX} cy={sunY} r={26} fill={st.windowColor} opacity={1 - night} />
        <rect x={x} y={y} width={w} height={h} fill="url(#hatch)" opacity={night * 0.9} />
        <rect x={x} y={y} width={w} height={h} fill="#2A2A2A" opacity={night * 0.45} />
        <circle cx={moonX} cy={moonY} r={20} fill={st.moonFill} stroke={st.outline} strokeWidth={2} opacity={night} />
        <g filter={st.propFilter}>
          {blds.map(([bx, bh], i) => (
            <g key={i}>
              <rect x={x + bx} y={y + h - bh} width={42} height={bh} fill="url(#hatch)" stroke={st.outline} strokeWidth={2} />
              {[0, 1, 2].map((k) =>
                (i + k) % 2 === 0 ? <rect key={k} x={x + bx + 10 + (k % 2) * 14} y={y + h - bh + 14 + k * 26} width={9} height={12} fill={st.windowColor} opacity={night * 0.9} /> : null,
              )}
            </g>
          ))}
        </g>
      </g>
      <g filter={st.propFilter}>
        <path d={wobblyRectPath(x, y, w, h, t, 501, st.wobble)} fill="none" stroke={st.outline} strokeWidth={6} />
        <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={st.outline} strokeWidth={4} />
        <WobblyRect x={x - 18} y={y + h} w={w + 36} h={16} t={t} seed={502} fill="url(#hatch)" />
      </g>
    </g>
  );
};

export const WallClock: React.FC<{ t: number; hour: number; spin?: number; drip?: number }> = ({ t, hour, spin = 0, drip = 0 }) => {
  const st = useArtStyle();
  const { x, y, r } = APT.clock;
  const h = ((hour % 12) + 12) % 12;
  const hourA = (h / 12) * 360 - 90 + spin * 0.2;
  const minA = (hour % 1) * 360 - 90 + spin;
  const ry = r * (1 + drip * 0.45);
  const cy = y + drip * r * 0.4;
  const hand = (a: number, len: number, w: number) => (
    <line x1={x} y1={cy} x2={x + Math.cos((a * Math.PI) / 180) * len} y2={cy + Math.sin((a * Math.PI) / 180) * len * (1 + drip * 0.4)} stroke={st.outline} strokeWidth={w} strokeLinecap="round" />
  );
  return (
    <g filter={st.propFilter}>
      <ellipse cx={x} cy={cy} rx={r} ry={ry} fill="#F3EEE3" stroke={st.outline} strokeWidth={4} />
      {drip > 0 ? (
        <path d={`M ${x - 10} ${cy + ry - 4} Q ${x - 8} ${cy + ry + 30 * drip} ${x} ${cy + ry + 44 * drip} Q ${x + 8} ${cy + ry + 30 * drip} ${x + 10} ${cy + ry - 4} Z`} fill="#F3EEE3" stroke={st.outline} strokeWidth={3} />
      ) : null}
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return <circle key={k} cx={x + Math.cos(a) * (r - 10)} cy={cy + Math.sin(a) * (ry - 10)} r={k % 3 === 0 ? 3.5 : 2} fill={st.outline} />;
      })}
      {hand(hourA, r * 0.5, 5)}
      {hand(minA, r * 0.78, 3.5)}
      <circle cx={x} cy={cy} r={4} fill={st.outline} />
      {/* second hand ticks once a second */}
      {hand(Math.floor(t / 30) * 6 - 90 + spin * 3, r * 0.85, 1.5)}
    </g>
  );
};

export const Calendar: React.FC<{ t: number; daysDone: number; wriggle?: number }> = ({ t, daysDone, wriggle = 0 }) => {
  const st = useArtStyle();
  const { x, y, w, h } = APT.calendar;
  return (
    <g filter={st.propFilter}>
      <WobblyRect x={x} y={y} w={w} h={h} t={t} seed={511} fill="#F3EEE3" />
      <rect x={x} y={y} width={w} height={26} fill="url(#hatch)" stroke={st.outline} strokeWidth={2} />
      <text x={x + w / 2} y={y + 20} textAnchor="middle" fontFamily={st.font} fontSize={20} fill="#F3EEE3">
        11 DAYS
      </text>
      {Array.from({ length: 12 }, (_, k) => {
        const cx = x + 18 + (k % 4) * 31;
        const cy = y + 50 + Math.floor(k / 4) * 34;
        const wx = Math.sin(t * 0.4 + k * 1.7) * 9 * wriggle;
        const wy = Math.cos(t * 0.35 + k * 2.3) * 7 * wriggle;
        return (
          <g key={k}>
            <text x={cx + wx} y={cy + wy} textAnchor="middle" fontFamily={st.font} fontSize={20} fill={st.outline} transform={`rotate(${Math.sin(t * 0.3 + k) * 25 * wriggle} ${cx + wx} ${cy + wy})`}>
              {k + 1}
            </text>
            {k < daysDone ? <path d={`M ${cx - 9} ${cy - 16} L ${cx + 9} ${cy + 4} M ${cx + 9} ${cy - 16} L ${cx - 9} ${cy + 4}`} stroke={st.outline} strokeWidth={2.5} /> : null}
            {k === 10 ? <ellipse cx={cx} cy={cy - 6} rx={14} ry={13} fill="none" stroke={st.outline} strokeWidth={2.5} /> : null}
          </g>
        );
      })}
    </g>
  );
};

export type ScreenMode = "game" | "text" | "jumble" | "type" | "off" | "dim";
export const Desk: React.FC<{ t: number; rings?: number; screen?: ScreenMode; typed?: number; lampOn?: number; mugOnDesk?: boolean; glass?: boolean }> = ({
  t,
  rings = 0,
  screen = "game",
  typed = 0,
  lampOn = 1,
  mugOnDesk = false,
  glass = false,
}) => {
  const st = useArtStyle();
  const { x0, x1, top } = APT.desk;
  const s = APT.screen;
  const screenOn = screen !== "off";
  const textLines = ["the brain needs", "sleep to clean", "itself and store", "memories..."];
  const typedText = "asdkjhf lkjsd qwpo".slice(0, Math.floor(typed * 18));
  return (
    <g>
      <g filter={st.propFilter}>
        {/* desk */}
        <WobblyRect x={x0} y={top} w={x1 - x0} h={22} t={t} seed={521} fill="url(#hatch)" />
        <WobblyRect x={x0 + 14} y={top + 22} w={18} h={GROUND - top - 22} t={t} seed={522} fill="url(#hatch)" />
        <WobblyRect x={x1 - 150} y={top + 22} w={136} h={110} t={t} seed={523} fill="url(#hatchLight)" />
        <circle cx={x1 - 82} cy={top + 78} r={5} fill={st.outline} />
        {/* coffee rings */}
        {Array.from({ length: Math.min(rings, 14) }, (_, k) => (
          <ellipse key={k} cx={x0 + 60 + ((k * 53) % 330)} cy={top + 4 + (k % 3)} rx={16} ry={4} fill="none" stroke="#5A3E2B" strokeWidth={2} opacity={0.55} />
        ))}
        {/* monitor */}
        <rect x={(s.x0 + s.x1) / 2 - 8} y={s.y1} width={16} height={top - s.y1} fill={st.outline} />
        <rect x={(s.x0 + s.x1) / 2 - 40} y={top - 8} width={80} height={8} fill={st.outline} />
        <WobblyRect x={s.x0 - 10} y={s.y0 - 10} w={s.x1 - s.x0 + 20} h={s.y1 - s.y0 + 20} t={t} seed={524} fill={st.outline} />
        {/* keyboard */}
        <rect x={560} y={top - 8} width={130} height={8} rx={3} fill="url(#hatchLight)" stroke={st.outline} strokeWidth={2} />
        {/* lamp */}
        <ellipse cx={430} cy={top - 3} rx={34} ry={7} fill="#ECE5D6" stroke={st.outline} strokeWidth={3} />
        <path d={`M 430 ${top - 6} L 448 520 L 488 506`} stroke={st.outline} strokeWidth={7} fill="none" strokeLinejoin="round" />
        <path d="M 470 492 L 530 512 L 518 552 L 478 534 Z" fill="#ECE5D6" stroke={st.outline} strokeWidth={3} strokeLinejoin="round" />
        <path d="M 470 492 L 530 512 L 518 552 L 478 534 Z" fill={st.lampLight} opacity={0.5 * lampOn} />
      </g>
      {/* screen contents (a light source) */}
      <rect x={s.x0} y={s.y0} width={s.x1 - s.x0} height={s.y1 - s.y0} fill={screenOn ? "#E8F0FF" : "#3A3A3A"} opacity={screen === "dim" ? 0.5 : 1} />
      {screen === "game" ? (
        <g>
          <rect x={s.x0 + 14} y={s.y0 + 30 + Math.sin(t * 0.2) * 30} width={8} height={40} fill={st.outline} />
          <rect x={s.x1 - 22} y={s.y0 + 50 + Math.sin(t * 0.17 + 1) * 30} width={8} height={40} fill={st.outline} />
          <circle cx={s.x0 + 40 + (Math.abs(((t * 4) % 320) - 160) / 160) * 140} cy={s.y0 + 20 + (Math.abs(((t * 3) % 200) - 100) / 100) * 100} r={7} fill={st.outline} />
        </g>
      ) : null}
      {screen === "text" || screen === "jumble"
        ? textLines.map((line, i) => (
            <g key={i}>
              {Array.from(line).map((ch, k) => {
                const j = screen === "jumble" ? 1 : 0;
                const dx = Math.sin(t * 0.5 + k * 1.3 + i) * 4 * j;
                const dy = Math.cos(t * 0.45 + k * 2.1 + i) * 6 * j;
                return (
                  <text key={k} x={s.x0 + 14 + k * 13 + dx} y={s.y0 + 32 + i * 28 + dy} fontFamily={st.font} fontSize={22} fill={st.outline}>
                    {ch}
                  </text>
                );
              })}
            </g>
          ))
        : null}
      {screen === "type" ? (
        <text x={s.x0 + 14} y={s.y0 + 60} fontFamily={st.font} fontSize={30} fill={st.outline}>
          {typedText}
          {Math.floor(t / 8) % 2 === 0 ? "|" : ""}
        </text>
      ) : null}
      {mugOnDesk ? (
        <g transform={`translate(${APT.mugSpot[0]} ${APT.mugSpot[1] - 12})`} filter={st.propFilter}>
          <path d="M -2 -22 Q -16 -22 -16 -10 Q -16 2 -2 2" stroke={st.outline} strokeWidth={9} fill="none" />
          <path d="M -2 -22 Q -16 -22 -16 -10 Q -16 2 -2 2" stroke={st.scarf} strokeWidth={4.5} fill="none" />
          <rect x={-4} y={-34} width={40} height={46} rx={6} fill={st.scarf} stroke={st.outline} strokeWidth={3} />
        </g>
      ) : null}
      {glass ? (
        <g transform={`translate(${APT.glassSpot[0]} ${APT.glassSpot[1]})`} filter={st.propFilter}>
          <path d="M -15 -48 L 15 -48 L 11 0 L -11 0 Z" fill="#F7F3EA" stroke={st.outline} strokeWidth={2.5} />
          <path d="M -13.5 -30 L 13.5 -30 L 11 0 L -11 0 Z" fill="url(#hatchLight)" />
        </g>
      ) : null}
    </g>
  );
};

export const ScreenGlow: React.FC<{ on: number }> = ({ on }) => (on > 0 ? <Glow id="screen-glow" cx={610} cy={540} r={360} color="#BFD4FF" intensity={on * 0.9} /> : null);
export const DeskLampLight: React.FC<{ on: number }> = ({ on }) => {
  const st = useArtStyle();
  if (on <= 0) return null;
  const [lx, ly] = APT.lampLight;
  return (
    <g>
      <path d={`M ${lx - 26} ${ly - 10} L ${lx + 16} ${ly + 4} L ${lx + 240} ${APT.desk.top} L ${lx - 80} ${APT.desk.top} Z`} fill={st.lampLight} opacity={0.18 * on} />
      <Glow id="desklamp-glow" cx={lx} cy={ly + 40} r={460} color={st.lampLight} intensity={on} />
    </g>
  );
};

export const Chair: React.FC<{ t: number }> = ({ t }) => {
  const st = useArtStyle();
  const { x, seat } = APT.chair;
  return (
    <g filter={st.propFilter}>
      <WobblyRect x={x - 70} y={seat} w={140} h={18} t={t} seed={531} fill="url(#hatchLight)" />
      <WobblyRect x={x + 60} y={seat - 150} w={16} h={150} t={t} seed={532} fill="url(#hatch)" />
      <line x1={x - 60} y1={seat + 18} x2={x - 64} y2={GROUND} stroke={st.outline} strokeWidth={6} />
      <line x1={x + 60} y1={seat + 18} x2={x + 64} y2={GROUND} stroke={st.outline} strokeWidth={6} />
    </g>
  );
};

// Coat rack; `morph` 0..1 turns the coat into a sketchy stranger who waves.
export const CoatRack: React.FC<{ t: number; morph?: number }> = ({ t, morph = 0 }) => {
  const st = useArtStyle();
  const { x, top } = APT.rack;
  const wave = Math.sin(t * 0.3) * 20;
  return (
    <g filter={st.propFilter}>
      <line x1={x} y1={top} x2={x} y2={GROUND} stroke={st.outline} strokeWidth={8} />
      <path d={`M ${x - 50} ${GROUND} L ${x} ${GROUND - 30} L ${x + 50} ${GROUND}`} stroke={st.outline} strokeWidth={6} fill="none" />
      <path d={`M ${x - 30} ${top + 10} L ${x} ${top + 26} L ${x + 30} ${top + 10}`} stroke={st.outline} strokeWidth={5} fill="none" />
      {/* coat */}
      <path d={`M ${x - 26} ${top + 30} Q ${x - 60} ${top + 120} ${x - 50} ${top + 250} L ${x + 50} ${top + 250} Q ${x + 60} ${top + 120} ${x + 26} ${top + 30} Z`} fill="url(#hatch)" stroke={st.outline} strokeWidth={3} />
      {/* hat */}
      <path d={`M ${x - 36} ${top + 4} L ${x + 36} ${top + 4} M ${x - 22} ${top + 4} L ${x - 20} ${top - 30} L ${x + 20} ${top - 30} L ${x + 22} ${top + 4}`} stroke={st.outline} strokeWidth={4} fill="none" />
      {morph > 0 ? (
        <g opacity={morph}>
          <circle cx={x} cy={top + 6} r={30} fill="#ECE5D6" stroke={st.outline} strokeWidth={3} />
          <circle cx={x - 10} cy={top + 2} r={4} fill={st.outline} />
          <circle cx={x + 10} cy={top + 2} r={4} fill={st.outline} />
          <path d={`M ${x - 10} ${top + 18} Q ${x} ${top + 24} ${x + 10} ${top + 18}`} stroke={st.outline} strokeWidth={2.5} fill="none" />
          <path d={`M ${x - 40} ${top + 60} Q ${x - 80} ${top + 20 + wave} ${x - 70} ${top - 20 + wave}`} stroke={st.outline} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M ${x + 40} ${top + 60} Q ${x + 70} ${top + 120} ${x + 60} ${top + 170}`} stroke={st.outline} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

export const AptBed: React.FC<{ t: number; blanket?: boolean }> = ({ t, blanket = true }) => {
  const st = useArtStyle();
  const { x0, x1, top } = APT.bed;
  return (
    <g filter={st.propFilter}>
      <WobblyRect x={x0} y={top - 170} w={32} h={GROUND - top + 170} t={t} seed={541} fill="url(#hatch)" />
      <WobblyRect x={x0 + 32} y={top + 50} w={x1 - x0 - 32} h={22} t={t} seed={542} fill="url(#hatch)" />
      <line x1={x1 - 20} y1={top + 72} x2={x1 - 20} y2={GROUND} stroke={st.outline} strokeWidth={8} />
      <WobblyRect x={x0 + 32} y={top} w={x1 - x0 - 32} h={50} t={t} seed={543} fill="#ECE5D6" />
      <WobblyRect x={x0 + 44} y={top - 40} w={130} h={42} t={t} seed={544} fill="#F3EEE3" />
      {blanket ? <WobblyRect x={x0 + 190} y={top - 12} w={x1 - x0 - 200} h={70} t={t} seed={545} fill="url(#hatchLight)" /> : null}
    </g>
  );
};

export const Rug: React.FC<{ t: number }> = ({ t }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      <path d={wobblyRectPath(1130, GROUND - 4, 340, 18, t, 551, st.wobble)} fill="url(#hatchLight)" stroke={st.outline} strokeWidth={3} />
    </g>
  );
};

// Thought bubble with a scribble or a few letters inside.
export const ThoughtBubble: React.FC<{ x: number; y: number; t: number; text?: string; scribble?: boolean; k?: number }> = ({ x, y, t, text, scribble, k = 1 }) => {
  const st = useArtStyle();
  if (k <= 0) return null;
  return (
    <g opacity={k} filter={st.propFilter}>
      <circle cx={x - 70} cy={y + 90} r={8} fill="#F3EEE3" stroke={st.outline} strokeWidth={2.5} />
      <circle cx={x - 45} cy={y + 62} r={13} fill="#F3EEE3" stroke={st.outline} strokeWidth={2.5} />
      <path
        d={`M ${x - 90} ${y} q -10 -40 30 -45 q 20 -35 60 -15 q 35 -25 65 5 q 40 5 30 45 q 15 35 -25 45 q -20 25 -60 10 q -40 20 -65 -10 q -40 0 -35 -35 Z`}
        fill="#F3EEE3"
        stroke={st.outline}
        strokeWidth={3}
      />
      {scribble ? (
        <path d={`M ${x - 70} ${y} q 10 -25 20 0 t 20 0 t 20 0 t 20 0 t 20 0 M ${x - 60} ${y + 22} l 15 -20 l 10 20 l 15 -20 l 10 20 l 15 -20`} stroke={st.outline} strokeWidth={3} fill="none" transform={`rotate(${Math.sin(t * 0.3) * 5} ${x} ${y})`} />
      ) : null}
      {text ? (
        <text x={x} y={y + 14} textAnchor="middle" fontFamily={st.font} fontSize={44} fill={st.outline}>
          {text}
        </text>
      ) : null}
    </g>
  );
};

// Darkness in the apartment with holes for the lamp, the screen, and moonlight on the bed.
export const AptDark: React.FC<{ amount: number; lamp: number; screen: number; moonbeam?: number }> = ({ amount, lamp, screen, moonbeam = 0 }) => {
  if (amount <= 0) return null;
  const { x, y, w, h } = APT.win;
  return (
    <g>
      <defs>
        <radialGradient id="apt-hole">
          <stop offset="0%" stopColor="#000" stopOpacity={1} />
          <stop offset="55%" stopColor="#000" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <mask id="apt-mask">
          <rect width={W} height={H} fill="#fff" />
          {lamp > 0 ? <ellipse cx={APT.lampLight[0] + 60} cy={APT.lampLight[1] + 60} rx={520} ry={420} fill="url(#apt-hole)" opacity={lamp} /> : null}
          {screen > 0 ? <circle cx={610} cy={540} r={300} fill="url(#apt-hole)" opacity={screen * 0.8} /> : null}
          <rect x={x} y={y} width={w} height={h} fill="#000" opacity={0.6} />
          {moonbeam > 0 ? <polygon points={`${x},${y} ${x + w},${y} 1880,${APT.bed.top + 40} 1500,${APT.bed.top + 40}`} fill="#000" opacity={0.55 * moonbeam} /> : null}
        </mask>
      </defs>
      <g mask="url(#apt-mask)">
        <rect width={W} height={H} fill="#1F1F1F" opacity={amount} />
      </g>
    </g>
  );
};

// =====================================================================
// Grocery store props (first used in "What If You Were Trapped in a Grocery Store Forever?")
// =====================================================================

export const STORE = {
  ceilY: 185,
  skylights: [
    { x0: 560, x1: 760 },
    { x0: 1140, x1: 1340 },
  ],
  lights: [200, 450, 700, 950, 1200, 1450, 1700],
  door: { x0: 60, x1: 300, top: 300 },
  checkout: { x0: 330, x1: 480 },
  produce: { x0: 500, x1: 780, top: 700 },
  shelves: { x0: 800, x1: 1360, rows: [380, 500, 620, 740] },
  freezer: { x0: 1390, x1: 1650, top: 360 },
  garden: { x0: 1675, x1: 1900 },
  potato: [640, 690] as P2,
};

export type SkyState = { night?: number; snow?: number; leaves?: number; dusk?: number };

const Skylight: React.FC<{ x0: number; x1: number; t: number; sky: SkyState; id: string }> = ({ x0, x1, t, sky, id }) => {
  const st = useArtStyle();
  const y0 = 85;
  const y1 = 160;
  const night = sky.night ?? 0;
  const snow = sky.snow ?? 0;
  return (
    <g>
      <defs>
        <clipPath id={`sky-${id}`}>
          <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} />
        </clipPath>
      </defs>
      <g clipPath={`url(#sky-${id})`}>
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#F7F1E2" />
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={st.windowColor} opacity={(sky.dusk ?? 0) * 0.5} />
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="url(#hatch)" opacity={night * 0.85} />
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#2A2A2A" opacity={night * 0.4} />
        <circle cx={x0 + 150} cy={y0 + 34} r={16} fill={st.moonFill} stroke={st.outline} strokeWidth={2} opacity={night} />
        {(sky.leaves ?? 0) > 0
          ? Array.from({ length: 5 }, (_, k) => {
              const lx = x0 + ((k * 47 + t * 2) % (x1 - x0));
              const ly = y0 + 20 + ((k * 23 + t) % 50);
              return <ellipse key={k} cx={lx} cy={ly} rx={10} ry={5} transform={`rotate(${t * 4 + k * 50} ${lx} ${ly})`} fill="url(#hatch)" stroke={st.outline} strokeWidth={1.5} opacity={sky.leaves} />;
            })
          : null}
        {snow > 0 ? <path d={`M ${x0} ${y1} L ${x0} ${y1 - 30 * snow} Q ${(x0 + x1) / 2} ${y1 - 55 * snow} ${x1} ${y1 - 30 * snow} L ${x1} ${y1} Z`} fill="#F3EEE3" stroke={st.outline} strokeWidth={2} /> : null}
      </g>
      <g filter={st.propFilter}>
        <path d={wobblyRectPath(x0, y0, x1 - x0, y1 - y0, t, 600 + x0, st.wobble)} fill="none" stroke={st.outline} strokeWidth={5} />
        <line x1={(x0 + x1) / 2} y1={y0} x2={(x0 + x1) / 2} y2={y1} stroke={st.outline} strokeWidth={3} />
      </g>
    </g>
  );
};

// Light falling from the skylights (warm by day, pale by night). Draw above the darkness.
export const SkyBeams: React.FC<{ sky: SkyState; k?: number }> = ({ sky, k = 1 }) => {
  const st = useArtStyle();
  const night = sky.night ?? 0;
  const col = night > 0.5 ? st.moonLight : st.windowColor;
  const strength = (night > 0.5 ? 0.12 : 0.2) * (1 - (sky.snow ?? 0) * 0.5) * k;
  return (
    <g>
      {STORE.skylights.map((s, i) => (
        <polygon key={i} points={`${s.x0},${STORE.ceilY} ${s.x1},${STORE.ceilY} ${s.x1 + 40},${GROUND} ${s.x0 - 130},${GROUND}`} fill={col} opacity={strength} />
      ))}
    </g>
  );
};

export const StoreDark: React.FC<{ amount: number; sky: SkyState }> = ({ amount, sky }) => {
  if (amount <= 0) return null;
  const k = 1 - (sky.night ?? 0) * 0.5;
  return (
    <g>
      <defs>
        <mask id="store-mask">
          <rect width={W} height={H} fill="#fff" />
          {STORE.skylights.map((s, i) => (
            <polygon key={i} points={`${s.x0},${STORE.ceilY} ${s.x1},${STORE.ceilY} ${s.x1 + 40},${GROUND + 40} ${s.x0 - 130},${GROUND + 40}`} fill="#000" opacity={0.6 * k} />
          ))}
          {STORE.skylights.map((s, i) => (
            <rect key={`r${i}`} x={s.x0} y={85} width={s.x1 - s.x0} height={75} fill="#000" />
          ))}
        </mask>
      </defs>
      <g mask="url(#store-mask)">
        <rect width={W} height={H} fill="#1F1F1F" opacity={amount} />
      </g>
    </g>
  );
};

type StoreProps = {
  t: number;
  sky: SkyState;
  shutter?: number; // 0 open .. 1 down
  lightsOn?: number;
  stock?: number; // 1 full shelves .. 0 empty
  rot?: number; // produce going bad 0..1
  mold?: number; // bread mold 0..1
  bulge?: number; // milk cartons 0..1
  frostDrip?: number;
  dust?: number;
  seedsLeft?: number; // seed packets still on the rack (0..12)
  soilBags?: number; // bags still stacked (0..4)
};
export const Store: React.FC<StoreProps> = ({
  t,
  sky,
  shutter = 1,
  lightsOn = 1,
  stock = 1,
  rot = 0,
  mold = 0,
  bulge = 0,
  frostDrip = 0,
  dust = 0,
  seedsLeft = 12,
  soilBags = 4,
}) => {
  const st = useArtStyle();
  const ink = st.outline;
  const { door, checkout, produce, shelves, freezer, garden } = STORE;
  const shutterBottom = door.top + (GROUND - door.top) * shutter;
  return (
    <g>
      <rect width={W} height={H} fill={st.bg} />
      {/* ceiling and skylights */}
      <g filter={st.propFilter}>
        <rect x={0} y={60} width={W} height={STORE.ceilY - 60} fill="url(#hatchLight)" />
        <line x1={0} y1={STORE.ceilY} x2={W} y2={STORE.ceilY} stroke={ink} strokeWidth={4} />
      </g>
      {STORE.skylights.map((s, i) => (
        <Skylight key={i} x0={s.x0} x1={s.x1} t={t} sky={sky} id={`${i}`} />
      ))}
      {/* hanging tube lights */}
      {STORE.lights.map((lx) => (
        <g key={lx} filter={st.propFilter}>
          <line x1={lx - 50} y1={STORE.ceilY} x2={lx - 50} y2={210} stroke={ink} strokeWidth={2} />
          <line x1={lx + 50} y1={STORE.ceilY} x2={lx + 50} y2={210} stroke={ink} strokeWidth={2} />
          <rect x={lx - 70} y={208} width={140} height={14} rx={6} fill={lightsOn > 0.5 ? "#FFF6D6" : "#E4DCCB"} stroke={ink} strokeWidth={2.5} />
        </g>
      ))}
      {/* entrance: outside view + roll-down shutter */}
      <rect x={door.x0} y={door.top} width={door.x1 - door.x0} height={GROUND - door.top} fill="#F7F1E2" />
      <rect x={door.x0} y={door.top} width={door.x1 - door.x0} height={GROUND - door.top} fill={st.windowColor} opacity={0.35 * (sky.night ? 1 - sky.night : 1)} />
      <rect x={door.x0} y={door.top} width={door.x1 - door.x0} height={GROUND - door.top} fill="url(#hatch)" opacity={(sky.night ?? 0) * 0.8} />
      <g filter={st.propFilter}>
        <rect x={door.x0} y={door.top} width={door.x1 - door.x0} height={shutterBottom - door.top} fill="url(#hatchLight)" stroke={ink} strokeWidth={3} />
        {Array.from({ length: Math.floor((shutterBottom - door.top) / 26) }, (_, k) => (
          <line key={k} x1={door.x0} y1={door.top + 26 * (k + 1)} x2={door.x1} y2={door.top + 26 * (k + 1)} stroke={ink} strokeWidth={2} opacity={0.6} />
        ))}
        <path d={wobblyRectPath(door.x0 - 12, door.top - 30, door.x1 - door.x0 + 24, GROUND - door.top + 30, t, 610, st.wobble)} fill="none" stroke={ink} strokeWidth={6} />
        <WobblyRect x={door.x0 - 12} y={door.top - 40} w={door.x1 - door.x0 + 24} h={30} t={t} seed={611} fill="url(#hatch)" />
      </g>
      {/* checkout */}
      <g filter={st.propFilter}>
        <WobblyRect x={checkout.x0} y={720} w={checkout.x1 - checkout.x0} h={GROUND - 720} t={t} seed={612} fill="url(#hatch)" />
        <WobblyRect x={checkout.x0 + 20} y={660} w={70} h={60} t={t} seed={613} fill="#ECE5D6" />
        <rect x={checkout.x0 + 30} y={672} width={50} height={18} fill={ink} opacity={0.7} />
      </g>
      {/* produce bins */}
      <g filter={st.propFilter}>
        {[0, 1].map((b) => {
          const bx = produce.x0 + b * 140;
          return (
            <g key={b}>
              <path d={`M ${bx} ${produce.top} L ${bx + 130} ${produce.top - 40} L ${bx + 130} ${GROUND} L ${bx} ${GROUND} Z`} fill="url(#hatchLight)" stroke={ink} strokeWidth={3} />
              {Array.from({ length: 9 }, (_, k) => {
                const fx = bx + 18 + (k % 5) * 24;
                const fy = produce.top - 8 - (k % 5) * 8 - Math.floor(k / 5) * 18;
                const bad = rot * (0.5 + hash(k + b * 9) * 0.8);
                return (
                  <circle key={k} cx={fx} cy={fy} r={13 * (1 - bad * 0.25)} fill={bad > 0.6 ? "url(#hatch)" : "#F3EEE3"} stroke={ink} strokeWidth={2.5} />
                );
              })}
            </g>
          );
        })}
        {/* bananas on the bin edge: spots grow as they rot */}
        <path d={`M ${produce.x0 + 150} ${produce.top - 60} q 40 30 90 -10 q -40 14 -90 10 Z`} fill={rot > 0.7 ? "url(#hatch)" : "#F3EEE3"} stroke={ink} strokeWidth={2.5} />
        {Array.from({ length: Math.floor(rot * 8) }, (_, k) => (
          <circle key={k} cx={produce.x0 + 165 + k * 9} cy={produce.top - 53 + Math.sin(k) * 3} r={2.5} fill={ink} />
        ))}
      </g>
      {/* shelving */}
      <g filter={st.propFilter}>
        {[shelves.x0, (shelves.x0 + shelves.x1) / 2, shelves.x1].map((ux) => (
          <rect key={ux} x={ux - 8} y={300} width={16} height={GROUND - 300} fill="url(#hatch)" stroke={ink} strokeWidth={2} />
        ))}
        {shelves.rows.map((ry, r) => (
          <g key={ry}>
            <rect x={shelves.x0} y={ry} width={shelves.x1 - shelves.x0} height={10} fill="#ECE5D6" stroke={ink} strokeWidth={2.5} />
            {Array.from({ length: 14 }, (_, k) => {
              if (hash(k * 13 + r * 7) > stock) return null;
              const ix = shelves.x0 + 20 + k * 38;
              const tall = (k + r) % 3 === 0;
              const isBread = r === 0 && k < 3;
              if (isBread) {
                return (
                  <g key={k}>
                    <path d={`M ${ix - 4} ${ry} q 0 -36 20 -36 q 20 0 20 36 Z`} fill="#ECE5D6" stroke={ink} strokeWidth={2} />
                    {mold > 0 ? <ellipse cx={ix + 16} cy={ry - 20} rx={14 * mold} ry={10 * mold} fill="url(#hatch)" opacity={0.9} /> : null}
                  </g>
                );
              }
              return tall ? (
                <rect key={k} x={ix} y={ry - 64} width={30} height={64} fill="url(#hatchLight)" stroke={ink} strokeWidth={2} />
              ) : (
                <g key={k}>
                  <rect x={ix} y={ry - 38} width={28} height={38} rx={4} fill="#F3EEE3" stroke={ink} strokeWidth={2} />
                  <line x1={ix} y1={ry - 24} x2={ix + 28} y2={ry - 24} stroke={ink} strokeWidth={1.5} />
                </g>
              );
            })}
          </g>
        ))}
        {dust > 0
          ? [0, 1, 2].map((k) => (
              <path key={`web${k}`} d={`M ${shelves.x0 + 8 + k * 270} ${300 + k * 120} q 30 10 50 50 M ${shelves.x0 + 8 + k * 270} ${330 + k * 120} q 20 0 40 20`} stroke={ink} strokeWidth={1.2} fill="none" opacity={dust * 0.7} />
            ))
          : null}
      </g>
      {/* freezer wall */}
      <g filter={st.propFilter}>
        <WobblyRect x={freezer.x0} y={freezer.top} w={freezer.x1 - freezer.x0} h={GROUND - freezer.top} t={t} seed={620} fill="#E4DCCB" />
        {[0, 1, 2].map((d) => {
          const dx = freezer.x0 + 10 + d * 82;
          return (
            <g key={d}>
              <rect x={dx} y={freezer.top + 14} width={74} height={GROUND - freezer.top - 34} fill="#F7F3EA" fillOpacity={0.6} stroke={ink} strokeWidth={2.5} />
              {[0, 1, 2].map((sh) => (
                <g key={sh}>
                  <line x1={dx} y1={freezer.top + 140 + sh * 110} x2={dx + 74} y2={freezer.top + 140 + sh * 110} stroke={ink} strokeWidth={1.5} />
                  {d === 0 && hash(sh) < stock + 0.3
                    ? [0, 1].map((m) => (
                        <path
                          key={m}
                          d={`M ${dx + 10 + m * 32} ${freezer.top + 140 + sh * 110} l 0 -54 l 10 -12 l 10 12 l 0 54 Z`}
                          transform={`translate(${dx + 20 + m * 32} ${freezer.top + 120 + sh * 110}) scale(${1 + bulge * 0.35} 1) translate(${-(dx + 20 + m * 32)} ${-(freezer.top + 120 + sh * 110)})`}
                          fill="#F3EEE3"
                          stroke={ink}
                          strokeWidth={2}
                        />
                      ))
                    : null}
                </g>
              ))}
              <line x1={dx + 62} y1={freezer.top + 300} x2={dx + 62} y2={freezer.top + 360} stroke={ink} strokeWidth={4} />
              {frostDrip > 0
                ? [0, 1].map((k) => (
                    <path key={k} d={`M ${dx + 18 + k * 30} ${freezer.top + 30} l 0 ${frostDrip * 60}`} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
                  ))
                : null}
            </g>
          );
        })}
      </g>
      {/* garden aisle: seed packets and soil bags */}
      <g filter={st.propFilter}>
        <WobblyRect x={garden.x0} y={420} w={garden.x1 - garden.x0 - 20} h={230} t={t} seed={630} fill="url(#hatchLight)" />
        {Array.from({ length: Math.max(0, Math.round(seedsLeft)) }, (_, k) => (
          <g key={k}>
            <rect x={garden.x0 + 14 + (k % 4) * 48} y={440 + Math.floor(k / 4) * 70} width={36} height={50} fill="#F3EEE3" stroke={ink} strokeWidth={2} />
            <circle cx={garden.x0 + 32 + (k % 4) * 48} cy={460 + Math.floor(k / 4) * 70} r={8} fill="none" stroke={ink} strokeWidth={1.5} />
            <path d={`M ${garden.x0 + 32 + (k % 4) * 48} ${468 + Math.floor(k / 4) * 70} l 0 12`} stroke={ink} strokeWidth={1.5} />
          </g>
        ))}
        {Array.from({ length: Math.max(0, Math.round(soilBags)) }, (_, k) => (
          <g key={`s${k}`}>
            <WobblyRect x={garden.x0 + 6 + (k % 2) * 100} y={GROUND - 56 - Math.floor(k / 2) * 56} w={92} h={56} t={t} seed={640 + k} fill="url(#hatch)" />
            <text x={garden.x0 + 52 + (k % 2) * 100} y={GROUND - 22 - Math.floor(k / 2) * 56} textAnchor="middle" fontFamily={st.font} fontSize={20} fill="#F3EEE3">
              SOIL
            </text>
          </g>
        ))}
      </g>
      {/* floor */}
      <g filter={st.propFilter}>
        <rect x={0} y={GROUND - 12} width={W} height={24} fill="none" />
        <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={ink} strokeWidth={4} />
        {[60, 140].map((dy) => (
          <line key={dy} x1={0} y1={GROUND + dy} x2={W} y2={GROUND + dy} stroke={ink} strokeWidth={1.5} opacity={0.35} />
        ))}
      </g>
    </g>
  );
};

// Light from the tube lights while the power is on.
export const StoreLights: React.FC<{ on: number }> = ({ on }) => {
  const st = useArtStyle();
  if (on <= 0) return null;
  return (
    <g>
      {STORE.lights.map((lx) => (
        <Glow key={lx} id={`tube-${lx}`} cx={lx} cy={230} r={260} color={st.lampLight} intensity={on * 0.35} />
      ))}
    </g>
  );
};

export const Cart: React.FC<{ x: number; t: number; soil?: number; sprouts?: number; tilt?: number }> = ({ x, t, soil = 0, sprouts = 0, tilt = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const spin = (t * 20) % 360;
  return (
    <g transform={`rotate(${tilt} ${x} ${GROUND})`} filter={st.propFilter}>
      <path d={`M ${x - 90} ${GROUND - 150} L ${x + 80} ${GROUND - 150} L ${x + 60} ${GROUND - 60} L ${x - 70} ${GROUND - 60} Z`} fill="none" stroke={ink} strokeWidth={4} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <line key={k} x1={x - 80 + k * 30} y1={GROUND - 150} x2={x - 64 + k * 24} y2={GROUND - 60} stroke={ink} strokeWidth={1.5} opacity={0.6} />
      ))}
      <line x1={x - 85} y1={GROUND - 105} x2={x + 70} y2={GROUND - 105} stroke={ink} strokeWidth={1.5} opacity={0.6} />
      <path d={`M ${x - 90} ${GROUND - 150} L ${x - 118} ${GROUND - 178}`} stroke={ink} strokeWidth={6} strokeLinecap="round" />
      <line x1={x - 70} y1={GROUND - 60} x2={x - 60} y2={GROUND - 18} stroke={ink} strokeWidth={4} />
      <line x1={x + 60} y1={GROUND - 60} x2={x + 52} y2={GROUND - 18} stroke={ink} strokeWidth={4} />
      {[x - 60, x + 52].map((wx) => (
        <g key={wx} transform={`rotate(${spin} ${wx} ${GROUND - 12})`}>
          <circle cx={wx} cy={GROUND - 12} r={12} fill="#F3EEE3" stroke={ink} strokeWidth={3} />
          <line x1={wx - 8} y1={GROUND - 12} x2={wx + 8} y2={GROUND - 12} stroke={ink} strokeWidth={2} />
        </g>
      ))}
      {soil > 0 ? <path d={`M ${x - 86} ${GROUND - 150 + 90 * (1 - soil)} Q ${x} ${GROUND - 165 + 90 * (1 - soil)} ${x + 78} ${GROUND - 150 + 90 * (1 - soil)} L ${x + 60} ${GROUND - 60} L ${x - 70} ${GROUND - 60} Z`} fill="url(#hatch)" opacity={0.9} /> : null}
      {sprouts > 0
        ? [-50, -10, 30].map((sx, k) => (
            <g key={k}>
              <line x1={x + sx} y1={GROUND - 152} x2={x + sx} y2={GROUND - 152 - 40 * sprouts} stroke={ink} strokeWidth={3} />
              <ellipse cx={x + sx - 9} cy={GROUND - 152 - 40 * sprouts} rx={10 * sprouts} ry={5 * sprouts} fill="url(#hatchLight)" stroke={ink} strokeWidth={2} />
              <ellipse cx={x + sx + 9} cy={GROUND - 156 - 40 * sprouts} rx={10 * sprouts} ry={5 * sprouts} fill="url(#hatchLight)" stroke={ink} strokeWidth={2} />
            </g>
          ))
        : null}
    </g>
  );
};

// His wall of cans: `count` total, drawn as up to 48 cans in a stepped stack.
export const CanWall: React.FC<{ x: number; count: number; honey?: boolean; t: number }> = ({ x, count, honey = true, t }) => {
  const st = useArtStyle();
  const n = Math.min(48, Math.ceil(count / 9));
  const cans: React.ReactNode[] = [];
  let i = 0;
  for (let row = 0; row < 6 && i < n; row++) {
    for (let c = 0; c < 8 - row && i < n; c++, i++) {
      const cx = x + c * 32 + row * 16;
      const cy = GROUND - 40 - row * 40;
      cans.push(
        <g key={i}>
          <rect x={cx} y={cy} width={30} height={40} rx={4} fill="#F3EEE3" stroke={st.outline} strokeWidth={2} />
          <line x1={cx} y1={cy + 14} x2={cx + 30} y2={cy + 14} stroke={st.outline} strokeWidth={1.5} />
        </g>,
      );
    }
  }
  return (
    <g filter={st.propFilter}>
      {cans}
      {honey ? (
        <g transform={`translate(${x + 270} ${GROUND - 60})`}>
          <rect x={-22} y={0} width={44} height={60} rx={10} fill={st.windowColor} opacity={0.85} stroke={st.outline} strokeWidth={2.5} />
          <rect x={-24} y={-10} width={48} height={14} rx={3} fill="url(#hatch)" stroke={st.outline} strokeWidth={2} />
          <text x={0} y={36} textAnchor="middle" fontFamily={st.font} fontSize={16} fill={st.outline}>
            HONEY
          </text>
          <path d="M -14 8 Q -16 26 -12 40" stroke="#fff" strokeWidth={3} fill="none" opacity={0.5 + 0.2 * Math.sin(t * 0.08)} />
        </g>
      ) : null}
    </g>
  );
};

export const FlourFriend: React.FC<{ x: number; t: number; tipped?: number }> = ({ x, t, tipped = 0 }) => {
  const st = useArtStyle();
  return (
    <g transform={`rotate(${tipped * 80} ${x + 40} ${GROUND})`} filter={st.propFilter}>
      <path d={`M ${x - 40} ${GROUND} L ${x - 34} ${GROUND - 110} Q ${x} ${GROUND - 126} ${x + 34} ${GROUND - 110} L ${x + 40} ${GROUND} Z`} fill="#F3EEE3" stroke={st.outline} strokeWidth={3} />
      <path d={`M ${x - 34} ${GROUND - 110} l 12 -14 l 10 10 l 12 -14 l 12 12 l 12 -12 l 10 16`} stroke={st.outline} strokeWidth={2.5} fill="none" />
      <circle cx={x - 12} cy={GROUND - 72} r={4} fill={st.outline} />
      <circle cx={x + 12} cy={GROUND - 72} r={4} fill={st.outline} />
      <path d={`M ${x - 12} ${GROUND - 54} Q ${x} ${GROUND - 44 + Math.sin(t * 0.05) * 2} ${x + 12} ${GROUND - 54}`} stroke={st.outline} strokeWidth={2.5} fill="none" />
      <text x={x} y={GROUND - 16} textAnchor="middle" fontFamily={st.font} fontSize={18} fill={st.outline}>
        FLOUR
      </text>
    </g>
  );
};

export const FruitFlies: React.FC<{ x: number; y: number; t: number; k: number }> = ({ x, y, t, k }) => {
  const st = useArtStyle();
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={x + Math.sin(t * 0.3 + i * 1.9) * 60 + Math.sin(t * 0.7 + i) * 20} cy={y + Math.cos(t * 0.35 + i * 2.3) * 40} r={2.5} fill={st.outline} />
      ))}
    </g>
  );
};

// The indoor garden. g: 0 bare .. 1 full jungle.
export const StoreGarden: React.FC<{ t: number; g: number }> = ({ t, g }) => {
  const st = useArtStyle();
  if (g <= 0) return null;
  const ink = st.outline;
  const sway = (k: number) => Math.sin(t * 0.04 + k) * 4;
  const vines = [
    { x: 812, h: 520 },
    { x: 1078, h: 540 },
    { x: 1352, h: 520 },
    { x: 1200, h: 380 },
    { x: 950, h: 360 },
  ];
  const vineK = Math.max(0, (g - 0.15) / 0.6);
  return (
    <g filter={st.propFilter}>
      {/* soil patches under the skylight */}
      <path d={`M 1080 ${GROUND} q 60 -26 130 -18 q 70 -10 150 18 Z`} fill="url(#hatch)" stroke={ink} strokeWidth={2.5} />
      {/* sprouts */}
      {Array.from({ length: 7 }, (_, k) => {
        const sx = 1100 + k * 38;
        const h = Math.min(1, g / 0.2) * (30 + (k % 3) * 10) + vineK * 60;
        return (
          <g key={k}>
            <path d={`M ${sx} ${GROUND - 10} q ${sway(k)} ${-h / 2} 0 ${-h}`} stroke={ink} strokeWidth={3} fill="none" />
            <ellipse cx={sx - 10} cy={GROUND - 10 - h} rx={12} ry={6} transform={`rotate(-25 ${sx - 10} ${GROUND - 10 - h})`} fill="url(#hatchLight)" stroke={ink} strokeWidth={2} />
            <ellipse cx={sx + 10} cy={GROUND - 14 - h} rx={12} ry={6} transform={`rotate(25 ${sx + 10} ${GROUND - 14 - h})`} fill="url(#hatchLight)" stroke={ink} strokeWidth={2} />
          </g>
        );
      })}
      {/* climbing vines with leaves and tomatoes */}
      {vines.map((v, k) => {
        const len = v.h * Math.min(1, vineK);
        if (len <= 2) return null;
        const pts = Array.from({ length: 12 }, (_, i) => {
          const q = i / 11;
          return [v.x + Math.sin(q * 9 + k) * 16 + sway(k + i) * 0.5, GROUND - q * len] as P2;
        });
        const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
        return (
          <g key={k}>
            <path d={d} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
            {pts.slice(1).map((p, i) => (
              <ellipse key={i} cx={p[0] + (i % 2 ? 16 : -16)} cy={p[1]} rx={18} ry={9} transform={`rotate(${i % 2 ? 30 : -30} ${p[0]} ${p[1]})`} fill="url(#hatchLight)" stroke={ink} strokeWidth={2} />
            ))}
            {g > 0.6
              ? pts.filter((_, i) => i % 3 === 2).map((p, i) => (
                  <circle key={`tm${i}`} cx={p[0] + (i % 2 ? -14 : 14)} cy={p[1] + 16} r={13 * Math.min(1, (g - 0.6) / 0.25)} fill={st.scarf} stroke={ink} strokeWidth={2} />
                ))
              : null}
          </g>
        );
      })}
      {/* bean pods hanging from the shelves */}
      {g > 0.7
        ? [880, 1000, 1150, 1280].map((bx, k) =>
            STORE.shelves.rows.slice(0, 3).map((ry, r) => (
              <path key={`${k}-${r}`} d={`M ${bx + r * 20} ${ry + 10} q 6 ${30 * Math.min(1, (g - 0.7) / 0.2)} -4 ${50 * Math.min(1, (g - 0.7) / 0.2)}`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
            )),
          )
        : null}
      {/* potatoes overflowing the produce bins */}
      {g > 0.8
        ? Array.from({ length: 10 }, (_, k) => (
            <ellipse key={`p${k}`} cx={STORE.produce.x0 + 20 + k * 26} cy={STORE.produce.top - 30 - (k % 3) * 12} rx={16} ry={11} fill="#ECE5D6" stroke={ink} strokeWidth={2} opacity={Math.min(1, (g - 0.8) / 0.1)} />
          ))
        : null}
    </g>
  );
};

// =====================================================================
// Pain-film sets (first used in "What If You Could Never Feel Pain?")
// =====================================================================

// Plain room: paper wall, skirting, floor line, optional window.
export const RoomShell: React.FC<{ t: number; window?: { x: number; night?: number } | null; wall?: string }> = ({ t, window = null, wall }) => {
  const st = useArtStyle();
  const night = window?.night ?? 0;
  return (
    <g>
      <rect width={W} height={H} fill={wall ?? st.bg} />
      {window ? (
        <g>
          <rect x={window.x} y={230} width={240} height={240} fill="#F7F1E2" />
          <circle cx={window.x + 170} cy={300} r={26} fill={night > 0.5 ? st.moonFill : st.windowColor} stroke={night > 0.5 ? st.outline : "none"} strokeWidth={2} />
          <rect x={window.x} y={230} width={240} height={240} fill="url(#hatch)" opacity={night * 0.85} />
          <g filter={st.propFilter}>
            <path d={wobblyRectPath(window.x, 230, 240, 240, t, 701, st.wobble)} fill="none" stroke={st.outline} strokeWidth={6} />
            <line x1={window.x + 120} y1={230} x2={window.x + 120} y2={470} stroke={st.outline} strokeWidth={4} />
            <line x1={window.x} y1={350} x2={window.x + 240} y2={350} stroke={st.outline} strokeWidth={4} />
          </g>
        </g>
      ) : null}
      <g filter={st.propFilter}>
        <rect x={0} y={GROUND - 12} width={W} height={24} fill="none" />
        <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={st.outline} strokeWidth={4} />
        <line x1={0} y1={GROUND - 26} x2={W} y2={GROUND - 26} stroke={st.outline} strokeWidth={2} opacity={0.4} />
      </g>
    </g>
  );
};

// Kitchen: counter with a stove (heat 0..1 glows the burner), pot, toaster, smoke alarm, table.
export const KITCHEN = { counterTop: 640, burner: [820, 632] as P2, pot: [700, 632] as P2, toaster: [430, 640] as P2, alarm: [960, 110] as P2, table: { x: 1380, top: 700 } };
export const Kitchen: React.FC<{ t: number; heat?: number; pot?: boolean; boil?: number; smoke?: number; alarm?: number; table?: boolean }> = ({
  t,
  heat = 0,
  pot = false,
  boil = 0,
  smoke = 0,
  alarm = 0,
  table = true,
}) => {
  const st = useArtStyle();
  const ink = st.outline;
  const { counterTop, burner, toaster, table: tb } = KITCHEN;
  const potP = KITCHEN.pot;
  return (
    <g>
      <RoomShell t={t} window={{ x: 1180 }} />
      <g filter={st.propFilter}>
        {/* cabinets */}
        <WobblyRect x={300} y={250} w={380} h={170} t={t} seed={711} fill="url(#hatchLight)" />
        <line x1={490} y1={250} x2={490} y2={420} stroke={ink} strokeWidth={3} />
        {/* counter */}
        <WobblyRect x={300} y={counterTop} w={800} h={GROUND - counterTop} t={t} seed={712} fill="url(#hatchLight)" />
        <WobblyRect x={290} y={counterTop - 14} w={820} h={18} t={t} seed={713} fill="#ECE5D6" />
        {/* stove */}
        <WobblyRect x={640} y={counterTop + 10} w={260} h={GROUND - counterTop - 10} t={t} seed={714} fill="url(#hatch)" />
        <rect x={660} y={counterTop + 40} width={220} height={120} rx={6} fill="#ECE5D6" stroke={ink} strokeWidth={3} />
        {[680, 820].map((bx) => (
          <ellipse key={bx} cx={bx} cy={counterTop - 8} rx={48} ry={9} fill={bx === burner[0] && heat > 0 ? "#D6455D" : "#ECE5D6"} opacity={bx === burner[0] ? 0.4 + 0.6 * heat : 1} stroke={ink} strokeWidth={3} />
        ))}
        {/* smoke alarm */}
        <circle cx={KITCHEN.alarm[0]} cy={KITCHEN.alarm[1]} r={26} fill="#F3EEE3" stroke={ink} strokeWidth={3} />
        <circle cx={KITCHEN.alarm[0]} cy={KITCHEN.alarm[1]} r={6} fill={alarm > 0 && Math.floor(t / 5) % 2 === 0 ? "#D6455D" : ink} />
        {/* toaster */}
        <WobblyRect x={toaster[0] - 50} y={toaster[1] - 70} w={100} h={70} t={t} seed={715} fill="#ECE5D6" />
        <rect x={toaster[0] - 30} y={toaster[1] - 84} width={22} height={18} fill={smoke > 0.4 ? ink : "#E4DCCB"} stroke={ink} strokeWidth={2} />
        <rect x={toaster[0] + 6} y={toaster[1] - 84} width={22} height={18} fill={smoke > 0.4 ? ink : "#E4DCCB"} stroke={ink} strokeWidth={2} />
        {/* pot */}
        {pot ? (
          <g>
            <path d={`M ${potP[0] - 60} ${potP[1] - 80} L ${potP[0] + 60} ${potP[1] - 80} L ${potP[0] + 54} ${potP[1] - 6} L ${potP[0] - 54} ${potP[1] - 6} Z`} fill="url(#hatch)" stroke={ink} strokeWidth={3} />
            <line x1={potP[0] - 76} y1={potP[1] - 70} x2={potP[0] - 60} y2={potP[1] - 70} stroke={ink} strokeWidth={6} />
            <line x1={potP[0] + 60} y1={potP[1] - 70} x2={potP[0] + 76} y2={potP[1] - 70} stroke={ink} strokeWidth={6} />
            {Array.from({ length: 6 }, (_, k) => (
              <circle key={k} cx={potP[0] - 45 + k * 18} cy={potP[1] - 82 - Math.abs(Math.sin(t * 0.4 + k)) * 10 * boil} r={6 * boil} fill="#F3EEE3" stroke={ink} strokeWidth={1.5} />
            ))}
          </g>
        ) : null}
        {/* table */}
        {table ? (
          <g>
            <WobblyRect x={tb.x - 160} y={tb.top} w={320} h={16} t={t} seed={716} fill="url(#hatch)" />
            <line x1={tb.x - 140} y1={tb.top + 16} x2={tb.x - 140} y2={GROUND} stroke={ink} strokeWidth={6} />
            <line x1={tb.x + 140} y1={tb.top + 16} x2={tb.x + 140} y2={GROUND} stroke={ink} strokeWidth={6} />
          </g>
        ) : null}
      </g>
      {/* steam over the hot burner or pot */}
      {[heat, pot ? boil : 0].map((k, j) =>
        k > 0
          ? Array.from({ length: 4 }, (_, i) => {
              const p = ((t * 1.5 + i * 25) % 100) / 100;
              const sx = (j === 0 ? burner[0] : potP[0]) + Math.sin(t * 0.1 + i) * 20 - 20 + i * 12;
              return <circle key={`${j}-${i}`} cx={sx} cy={(j === 0 ? burner[1] : potP[1] - 80) - p * 200} r={14 + p * 26} fill="#F3EEE3" stroke={ink} strokeWidth={2} opacity={k * (1 - p) * 0.8} />;
            })
          : null,
      )}
      {heat > 0 ? <Glow id="burner-glow" cx={burner[0]} cy={burner[1]} r={240} color={st.lampLight} intensity={heat} /> : null}
      {/* toaster smoke */}
      {smoke > 0
        ? Array.from({ length: 10 }, (_, i) => {
            const p = ((t * 1.2 + i * 17) % 160) / 160;
            return <circle key={`s${i}`} cx={toaster[0] + Math.sin(t * 0.05 + i) * 60 + p * 300} cy={toaster[1] - 90 - p * 500} r={20 + p * 60} fill="url(#hatch)" opacity={smoke * (1 - p) * 0.9} />;
          })
        : null}
    </g>
  );
};

export const Street: React.FC<{ t: number; offset: number }> = ({ t, offset }) => (
  <g>
    <rect width={W} height={H} fill="#F3EEE3" />
    <CityScroll offset={offset} t={t} />
    <Floor />
  </g>
);

// Things he crashes into on the street (x in screen space).
export const LowWall: React.FC<{ x: number; t: number }> = ({ x, t }) => (
  <g>
    <WobblyRect x={x} y={GROUND - 170} w={160} h={170} t={t} seed={721} fill="url(#hatch)" />
    {[0, 1, 2, 3].map((r) => (
      <line key={r} x1={x} y1={GROUND - 42 * (r + 1)} x2={x + 160} y2={GROUND - 42 * (r + 1)} stroke="#2A2A2A" strokeWidth={2} opacity={0.5} />
    ))}
  </g>
);
export const Fence: React.FC<{ x: number; t: number; shake?: number }> = ({ x, t, shake = 0 }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      {Array.from({ length: 6 }, (_, k) => (
        <path key={k} d={`M ${x + k * 34 + Math.sin(t * 2 + k) * shake * 6} ${GROUND} L ${x + k * 34} ${GROUND - 200} l 14 -18 l 14 18 L ${x + k * 34 + 28} ${GROUND} Z`} fill="#ECE5D6" stroke={st.outline} strokeWidth={3} />
      ))}
      <line x1={x - 10} y1={GROUND - 150} x2={x + 210} y2={GROUND - 150} stroke={st.outline} strokeWidth={6} />
    </g>
  );
};
export const TrashCan: React.FC<{ x: number; y?: number; rot?: number; t: number }> = ({ x, y = GROUND, rot = 0, t }) => {
  const st = useArtStyle();
  return (
    <g transform={`rotate(${rot} ${x} ${y - 60})`} filter={st.propFilter}>
      <path d={`M ${x - 45} ${y - 120} L ${x + 45} ${y - 120} L ${x + 38} ${y} L ${x - 38} ${y} Z`} fill="url(#hatchLight)" stroke={st.outline} strokeWidth={3} />
      <WobblyRect x={x - 52} y={y - 134} w={104} h={16} t={t} seed={722} fill="url(#hatch)" />
    </g>
  );
};

// Staircase from an upper landing (left) down to the floor (right).
export const STAIRS = { topX: 260, topY: 470, bottomX: 1180, steps: 9 };
export const stairY = (x: number) => {
  const { topX, topY, bottomX, steps } = STAIRS;
  if (x <= topX + 160) return topY;
  if (x >= bottomX) return GROUND;
  const k = (x - topX - 160) / (bottomX - topX - 160);
  return topY + Math.floor(k * steps) * ((GROUND - topY) / steps);
};
export const Stairs: React.FC<{ t: number }> = ({ t }) => {
  const st = useArtStyle();
  const { topX, topY, bottomX, steps } = STAIRS;
  const sw = (bottomX - topX - 160) / steps;
  const sh = (GROUND - topY) / steps;
  let d = `M ${topX - 260} ${topY} L ${topX + 160} ${topY}`;
  for (let i = 0; i < steps; i++) d += ` L ${topX + 160 + i * sw} ${topY + (i + 1) * sh} L ${topX + 160 + (i + 1) * sw} ${topY + (i + 1) * sh}`;
  d += ` L ${bottomX} ${GROUND} L ${topX - 260} ${GROUND} Z`;
  return (
    <g>
      <RoomShell t={t} window={{ x: 1450 }} />
      <g filter={st.propFilter}>
        <path d={d} fill="url(#hatchLight)" stroke={st.outline} strokeWidth={4} strokeLinejoin="round" />
        <line x1={topX + 160} y1={topY - 110} x2={bottomX} y2={GROUND - 110} stroke={st.outline} strokeWidth={6} />
        {Array.from({ length: steps }, (_, i) => (
          <line key={i} x1={topX + 160 + i * sw + sw / 2} y1={topY + (i + 1) * sh} x2={topX + 160 + i * sw + sw / 2} y2={topY + (i + 1) * sh - 110} stroke={st.outline} strokeWidth={3} />
        ))}
      </g>
    </g>
  );
};

export const Gym: React.FC<{ t: number }> = ({ t }) => {
  const st = useArtStyle();
  return (
    <g>
      <RoomShell t={t} wall="#EFE9DC" />
      <g filter={st.propFilter}>
        <WobblyRect x={300} y={240} w={520} h={360} t={t} seed={731} fill="#F7F3EA" />
        <line x1={330} y1={270} x2={420} y2={360} stroke={st.outline} strokeWidth={3} opacity={0.4} />
        <WobblyRect x={1320} y={520} w={340} h={30} t={t} seed={732} fill="url(#hatch)" />
        <line x1={1350} y1={550} x2={1350} y2={GROUND} stroke={st.outline} strokeWidth={8} />
        <line x1={1630} y1={550} x2={1630} y2={GROUND} stroke={st.outline} strokeWidth={8} />
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={1400 + k * 110} cy={500} r={40 - k * 6} fill="url(#hatch)" stroke={st.outline} strokeWidth={3} />
        ))}
      </g>
    </g>
  );
};
// A barbell between two hand points, with `plates` per side; `sag` bends the bar.
export const Barbell: React.FC<{ a: P2; b: P2; plates: number; sag?: number }> = ({ a, b, plates, sag = 0 }) => {
  const st = useArtStyle();
  const midx = (a[0] + b[0]) / 2;
  const midy = (a[1] + b[1]) / 2;
  const half = Math.abs(b[0] - a[0]) / 2 + 160;
  const L: P2 = [midx - half, midy + sag * 40];
  const R: P2 = [midx + half, midy + sag * 40];
  return (
    <g filter={st.propFilter}>
      <path d={`M ${L[0]} ${L[1]} Q ${midx} ${midy - sag * 30} ${R[0]} ${R[1]}`} stroke={st.outline} strokeWidth={9} fill="none" strokeLinecap="round" />
      {[L, R].map((p, s) =>
        Array.from({ length: plates }, (_, k) => {
          const px = p[0] + (s === 0 ? 20 + k * 16 : -20 - k * 16);
          return <rect key={`${s}-${k}`} x={px - 7} y={p[1] - 60 + k * 2} width={14} height={120 - k * 4} rx={4} fill="url(#hatch)" stroke={st.outline} strokeWidth={2.5} />;
        }),
      )}
    </g>
  );
};

export const Garage: React.FC<{ t: number; nails?: boolean }> = ({ t, nails = true }) => {
  const st = useArtStyle();
  return (
    <g>
      <RoomShell t={t} wall="#ECE6D8" />
      <g filter={st.propFilter}>
        <WobblyRect x={260} y={260} w={420} h={260} t={t} seed={741} fill="url(#hatchLight)" />
        {[0, 1, 2, 3, 4].map((k) => (
          <path key={k} d={`M ${300 + k * 75} 300 l 0 ${80 + (k % 2) * 40} l 14 0`} stroke={st.outline} strokeWidth={6} fill="none" />
        ))}
        <WobblyRect x={1300} y={470} w={360} h={20} t={t} seed={742} fill="url(#hatch)" />
        <WobblyRect x={1320} y={400} w={90} h={70} t={t} seed={743} fill="#ECE5D6" />
        <WobblyRect x={1450} y={420} w={120} h={50} t={t} seed={744} fill="url(#hatch)" />
        {nails
          ? [380, 560, 760, 1010, 1240].map((nx) => <path key={nx} d={`M ${nx} ${GROUND} l 4 -16 m -9 0 l 18 0`} stroke={st.outline} strokeWidth={3} />)
          : null}
      </g>
    </g>
  );
};

export const LivingRoom: React.FC<{ t: number; night?: number; tv?: number; table?: boolean }> = ({ t, night = 0, tv = 0, table = true }) => {
  const st = useArtStyle();
  return (
    <g>
      <RoomShell t={t} window={{ x: 1460, night }} />
      <g filter={st.propFilter}>
        {/* couch */}
        <WobblyRect x={300} y={600} w={460} h={170} t={t} seed={751} fill="url(#hatch)" />
        <WobblyRect x={300} y={520} w={460} h={90} t={t} seed={752} fill="url(#hatchLight)" />
        <WobblyRect x={270} y={570} w={60} h={200} t={t} seed={753} fill="url(#hatch)" />
        <WobblyRect x={730} y={570} w={60} h={200} t={t} seed={754} fill="url(#hatch)" />
        {/* TV */}
        <WobblyRect x={1040} y={440} w={300} h={190} t={t} seed={755} fill={st.outline} />
        <rect x={1060} y={460} width={260} height={150} fill={tv > 0 ? "#E8F0FF" : "#3A3A3A"} />
        <WobblyRect x={1080} y={640} w={220} h={GROUND - 640} t={t} seed={756} fill="url(#hatchLight)" />
        {table ? <WobblyRect x={850} y={740} w={160} h={GROUND - 740} t={t} seed={757} fill="url(#hatch)" /> : null}
      </g>
      {tv > 0 ? <Glow id="tv-glow" cx={1190} cy={540} r={420} color="#BFD4FF" intensity={tv} /> : null}
    </g>
  );
};

export const Hospital: React.FC<{ t: number; xray?: "foot" | "ankle" | null; monitor?: number; beatRate?: number }> = ({ t, xray = null, monitor = 1, beatRate = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const trace = Array.from({ length: 40 }, (_, i) => {
    const ph = (i * 6 + t * 3 * beatRate) % 60;
    const y = ph > 20 && ph < 24 ? -30 : ph >= 24 && ph < 27 ? 20 : 0;
    return `${i === 0 ? "M" : "L"} ${1430 + i * 5} ${330 + y}`;
  }).join(" ");
  return (
    <g>
      <RoomShell t={t} wall="#EEF0EA" />
      <g filter={st.propFilter}>
        {/* bed */}
        <WobblyRect x={620} y={660} w={600} h={60} t={t} seed={761} fill="#F7F3EA" />
        <WobblyRect x={600} y={540} w={30} h={GROUND - 540} t={t} seed={762} fill="url(#hatch)" />
        <line x1={640} y1={720} x2={640} y2={GROUND} stroke={ink} strokeWidth={6} />
        <line x1={1200} y1={720} x2={1200} y2={GROUND} stroke={ink} strokeWidth={6} />
        <WobblyRect x={640} y={620} w={150} h={44} t={t} seed={763} fill="#F3EEE3" />
        {/* monitor */}
        <WobblyRect x={1410} y={260} w={240} h={150} t={t} seed={764} fill={ink} />
        <line x1={1530} y1={410} x2={1530} y2={GROUND} stroke={ink} strokeWidth={6} />
        {/* x-ray lightbox */}
        <WobblyRect x={180} y={230} w={300} h={260} t={t} seed={765} fill="#F7F7F2" />
      </g>
      <path d={trace} stroke="#9FE0A8" strokeWidth={4} fill="none" opacity={monitor} />
      {xray ? (
        <g>
          <rect x={196} y={246} width={268} height={228} fill="#3A3A3A" />
          <path d="M 300 260 L 300 400 Q 300 440 340 440 L 420 440" stroke="#E8E8E0" strokeWidth={22} fill="none" strokeLinecap="round" />
          {xray === "foot" ? <circle cx={360} cy={440} r={9} fill="#3A3A3A" stroke="#D6455D" strokeWidth={3} /> : null}
          {xray === "ankle" ? <path d="M 288 380 l 12 8 l -6 6 l 14 8" stroke="#D6455D" strokeWidth={4} fill="none" /> : null}
        </g>
      ) : null}
      <Glow id="xray-glow" cx={330} cy={360} r={260} color="#E8F0FF" intensity={xray ? 0.6 : 0} />
    </g>
  );
};

export const Bathroom: React.FC<{ t: number }> = ({ t }) => {
  const st = useArtStyle();
  return (
    <g>
      <RoomShell t={t} wall="#EEF0EA" />
      <g filter={st.propFilter}>
        <WobblyRect x={720} y={220} w={420} h={420} t={t} seed={771} fill="#F7F3EA" />
        <WobblyRect x={760} y={660} w={340} h={50} t={t} seed={772} fill="#ECE5D6" />
        <line x1={930} y1={710} x2={930} y2={GROUND} stroke={st.outline} strokeWidth={10} />
      </g>
    </g>
  );
};

// Diagram: a big arm and hand, a nerve up to the spinal cord and brain. `signal` 0..1 runs the dot.
export const NerveDiagram: React.FC<{ t: number; signal: number; stopAt?: number; reflex?: number; brainK?: number; labels?: boolean }> = ({ t, signal, stopAt = 1, reflex = 0, brainK = 0, labels = true }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const pull = reflex * 80;
  const path = `M ${420 - pull} 760 Q ${700 - pull * 0.5} 700 960 640 Q 1150 600 1250 560 L 1250 330 Q 1250 250 1330 230`;
  // a rough point along the nerve path
  const pts: P2[] = [
    [420 - pull, 760],
    [700, 690],
    [960, 640],
    [1150, 590],
    [1250, 540],
    [1250, 400],
    [1300, 240],
  ];
  const k = Math.min(signal, stopAt) * (pts.length - 1);
  const i0 = Math.min(pts.length - 2, Math.floor(k));
  const f = k - i0;
  const dot: P2 = [pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * f, pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * f];
  return (
    <g>
      <rect width={W} height={H} fill={st.bg} />
      <g filter={st.propFilter}>
        {/* arm */}
        <path d={`M ${1000} 600 Q ${700 - pull * 0.5} 700 ${420 - pull} 760`} stroke={ink} strokeWidth={96} fill="none" strokeLinecap="round" />
        <path d={`M ${1000} 600 Q ${700 - pull * 0.5} 700 ${420 - pull} 760`} stroke={st.hero.fill} strokeWidth={88} fill="none" strokeLinecap="round" />
        {/* spinal cord + brain */}
        <rect x={1220} y={300} width={60} height={520} rx={26} fill="#ECE5D6" stroke={ink} strokeWidth={4} />
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1={1220} y1={340 + i * 60} x2={1280} y2={340 + i * 60} stroke={ink} strokeWidth={2} opacity={0.5} />
        ))}
        <path d="M 1250 230 C 1180 120 1360 60 1420 150 C 1500 120 1540 240 1450 270 C 1400 300 1290 300 1250 230 Z" fill={brainK > 0 ? "#F7E3A8" : "#F3EEE3"} stroke={ink} strokeWidth={4} />
        <path d="M 1300 180 q 30 -20 50 10 q 20 -20 40 10" stroke={ink} strokeWidth={2.5} fill="none" />
      </g>
      <path d={path} stroke="#D6455D" strokeWidth={5} fill="none" strokeDasharray="14 10" opacity={0.85} />
      <circle cx={dot[0]} cy={dot[1]} r={16 + Math.sin(t * 0.5) * 2} fill="#F2C14E" stroke={ink} strokeWidth={3} opacity={signal > 0 ? 1 : 0} />
      <Glow id="signal-glow" cx={dot[0]} cy={dot[1]} r={70} color={st.lampLight} intensity={signal > 0 ? 1 : 0} />
      {labels ? (
        <g fontFamily={st.font} fontSize={40} fill={ink}>
          <text x={300} y={880}>NERVE ENDINGS</text>
          <text x={1310} y={620}>SPINAL CORD</text>
          <text x={1480} y={200}>BRAIN</text>
        </g>
      ) : null}
    </g>
  );
};

// Diagram: a giant eye with dust and scratches. `scratch` 0..1, `lid` 0 open .. 1 closed.
export const EyeCloseUp: React.FC<{ t: number; dust: P2 | null; scratch: number; lid?: number; cloud?: number }> = ({ t, dust, scratch, lid = 0, cloud = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  return (
    <g>
      <rect width={W} height={H} fill={st.hero.fill} />
      <g filter={st.propFilter}>
        <ellipse cx={960} cy={560} rx={520} ry={300} fill="#F7F3EA" stroke={ink} strokeWidth={8} />
        <circle cx={960} cy={560} r={190} fill="url(#hatchLight)" stroke={ink} strokeWidth={6} />
        <circle cx={960} cy={560} r={95 + Math.sin(t * 0.07) * 4} fill={ink} />
        <circle cx={1010} cy={510} r={28} fill="#fff" opacity={0.8} />
        {Array.from({ length: Math.floor(scratch * 14) }, (_, k) => (
          <path key={k} d={`M ${760 + hash(k) * 380} ${420 + hash(k + 7) * 280} l ${40 + hash(k + 3) * 70} ${-20 + hash(k + 5) * 40}`} stroke="#D6455D" strokeWidth={4} opacity={0.8} />
        ))}
        <ellipse cx={960} cy={560} rx={520} ry={300} fill="#FFFFFF" opacity={cloud * 0.45} />
        {/* eyelid closing from the top */}
        <path d={`M 420 560 Q 960 ${260 + lid * 300 * 2} 1500 560 L 1500 200 L 420 200 Z`} fill={st.hero.fill} stroke={ink} strokeWidth={8} opacity={lid > 0 ? 1 : 0} />
      </g>
      {dust ? <circle cx={dust[0]} cy={dust[1]} r={12} fill={ink} /> : null}
    </g>
  );
};

// Diagram: belly cutaway with intestines and an appendix that swells (0..1) and bursts.
export const BellyCutaway: React.FC<{ t: number; swell: number; burst?: number }> = ({ t, swell, burst = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const flash = swell > 0.5 && Math.floor(t / 8) % 2 === 0;
  return (
    <g>
      <rect width={W} height={H} fill={st.bg} />
      <g filter={st.propFilter}>
        <ellipse cx={960} cy={560} rx={460} ry={400} fill={st.hero.fill} stroke={ink} strokeWidth={8} />
        <circle cx={960} cy={600} r={300} fill="#F7E8D8" stroke={ink} strokeWidth={5} />
        <path d="M 760 520 q 60 -60 120 0 t 120 0 t 120 0 M 760 600 q 60 60 120 0 t 120 0 t 120 0 M 780 680 q 60 -60 120 0 t 120 0 t 100 0" stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.6} />
        <path d={`M 860 760 q -20 ${30 + swell * 40} ${-10 - swell * 20} ${60 + swell * 50}`} stroke={flash || burst > 0 ? "#D6455D" : ink} strokeWidth={14 + swell * 22} fill="none" strokeLinecap="round" />
      </g>
      {burst > 0
        ? Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1={850 + Math.cos(a) * 40} y1={860 + Math.sin(a) * 40} x2={850 + Math.cos(a) * (40 + burst * 150)} y2={860 + Math.sin(a) * (40 + burst * 150)} stroke="#D6455D" strokeWidth={6} opacity={1 - burst} />;
          })
        : null}
    </g>
  );
};

// A hand-written warning sign / sticky note.
export const WarnSign: React.FC<{ x: number; y: number; text: string; rot?: number; t: number }> = ({ x, y, text, rot = 0, t }) => {
  const st = useArtStyle();
  return (
    <g transform={`rotate(${rot} ${x} ${y})`} filter={st.propFilter}>
      <WobblyRect x={x - 110} y={y - 50} w={220} h={100} t={t} seed={780 + text.length} fill="#F2C14E" />
      <text x={x} y={y + 14} textAnchor="middle" fontFamily={st.font} fontSize={40} fill={st.outline}>
        {text}
      </text>
    </g>
  );
};

// =====================================================================
// Shrinking-film props (first used in "What If You Shrunk 1 Inch Every Day?")
// Macro sets are drawn at "giant" scale directly, so line widths stay normal.
// =====================================================================

// Doorframe with pencil height marks (count = marks, from the top down).
export const Doorframe: React.FC<{ t: number; x: number; marks: number; top?: number; step?: number }> = ({ t, x, marks, top = 470, step = 14 }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      <WobblyRect x={x} y={300} w={36} h={GROUND - 300} t={t} seed={801} fill="url(#hatchLight)" />
      <WobblyRect x={x + 250} y={300} w={36} h={GROUND - 300} t={t} seed={802} fill="url(#hatchLight)" />
      <WobblyRect x={x} y={280} w={286} h={36} t={t} seed={803} fill="url(#hatchLight)" />
      {Array.from({ length: marks }, (_, i) => (
        <g key={i}>
          <line x1={x + 4} y1={top + i * step} x2={x + 34} y2={top + i * step} stroke={st.outline} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

// Carpet seen from mouse height: blades of "grass", crumb boulders, a couch leg pillar.
export const CarpetJungle: React.FC<{ t: number; scroll?: number; night?: number; floorY?: number }> = ({ t, scroll = 0, night = 0, floorY = 880 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const layer = (n: number, speed: number, hMin: number, hMax: number, seed: number, op: number) => (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const span = W + 200;
        const x = ((((hash(i + seed) * span - scroll * speed) % span) + span) % span) - 100;
        const h = hMin + hash(i + seed + 9) * (hMax - hMin);
        const lean = (hash(i + seed + 3) - 0.5) * 40 + Math.sin(t * 0.03 + i) * 4;
        return <path key={i} d={`M ${x - 7} ${floorY} Q ${x + lean * 0.5} ${floorY - h * 0.6} ${x + lean} ${floorY - h} Q ${x + lean * 0.4 + 4} ${floorY - h * 0.5} ${x + 7} ${floorY} Z`} fill="url(#hatchLight)" stroke={ink} strokeWidth={2} />;
      })}
    </g>
  );
  return (
    <g>
      <rect width={W} height={H} fill="#EDE6D6" />
      <rect x={0} y={0} width={W} height={floorY - 300} fill="url(#hatchLight)" opacity={0.4} />
      {/* far wall skirting, giant */}
      <rect x={0} y={floorY - 420} width={W} height={120} fill="url(#hatchLight)" stroke={ink} strokeWidth={3} opacity={0.7} />
      {layer(40, 0.4, 60, 140, 10, 0.55)}
      {/* couch leg pillar */}
      <g filter={st.propFilter}>
        <WobblyRect x={((1400 - scroll * 0.7) % (W + 600)) - 300} y={0} w={160} h={floorY} t={t} seed={811} fill="url(#hatch)" />
      </g>
      {/* crumb boulders */}
      {[300, 980, 1650].map((cx, i) => {
        const x = ((((cx - scroll) % (W + 400)) + W + 400) % (W + 400)) - 200;
        return <path key={i} d={`M ${x - 70} ${floorY} Q ${x - 80} ${floorY - 90} ${x - 10} ${floorY - 110} Q ${x + 70} ${floorY - 100} ${x + 80} ${floorY} Z`} fill="#E8D7B8" stroke={ink} strokeWidth={3} />;
      })}
      <rect x={0} y={floorY} width={W} height={H - floorY} fill="url(#hatch)" opacity={0.5} />
      <line x1={0} y1={floorY} x2={W} y2={floorY} stroke={ink} strokeWidth={4} />
      {layer(55, 1.2, 90, 220, 50, 1)}
      {night > 0 ? <rect width={W} height={H} fill="#141018" opacity={night * 0.75} /> : null}
    </g>
  );
};
// Front blades drawn over the hero (so he walks "in" the carpet).
export const CarpetFront: React.FC<{ t: number; scroll?: number; floorY?: number }> = ({ t, scroll = 0, floorY = 880 }) => {
  const st = useArtStyle();
  return (
    <g>
      {Array.from({ length: 22 }, (_, i) => {
        const span = W + 200;
        const x = ((((hash(i + 90) * span - scroll * 1.8) % span) + span) % span) - 100;
        const h = 60 + hash(i + 99) * 90;
        const lean = (hash(i + 93) - 0.5) * 30 + Math.sin(t * 0.04 + i) * 4;
        return <path key={i} d={`M ${x - 9} ${H} Q ${x + lean * 0.5} ${floorY + 60 - h * 0.6} ${x + lean} ${floorY + 60 - h} Q ${x + lean * 0.4 + 5} ${floorY + 60 - h * 0.5} ${x + 9} ${H} Z`} fill="url(#hatch)" stroke={st.outline} strokeWidth={2} />;
      })}
    </g>
  );
};

// A pencil house cat. Seen giant: (x, y) = bottom centre of its chest; s = scale.
export const Cat: React.FC<{ t: number; x: number; y: number; s?: number; facing?: 1 | -1; crouch?: number; paw?: number; mouthOpen?: number }> = ({ t, x, y, s = 1, facing = -1, crouch = 0, paw = 0, mouthOpen = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const tail = Math.sin(t * 0.15) * 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {/* tail */}
      <path d={`M 160 -60 Q 260 ${-140 + tail} 220 ${-260 + tail}`} stroke={ink} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={`M 160 -60 Q 260 ${-140 + tail} 220 ${-260 + tail}`} stroke="#9B958A" strokeWidth={22} fill="none" strokeLinecap="round" />
      {/* body */}
      <ellipse cx={80} cy={-90 + crouch * 30} rx={170} ry={100 - crouch * 20} fill="url(#hatch)" stroke={ink} strokeWidth={5} />
      {/* legs */}
      <path d={`M 160 -20 L 170 0 M 30 -20 L 20 0`} stroke={ink} strokeWidth={26} strokeLinecap="round" />
      {/* swiping paw */}
      <path d={`M -40 -110 Q ${-120 - paw * 120} ${-80 + paw * 30} ${-150 - paw * 180} ${-20 + paw * 20}`} stroke={ink} strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d={`M -40 -110 Q ${-120 - paw * 120} ${-80 + paw * 30} ${-150 - paw * 180} ${-20 + paw * 20}`} stroke="#9B958A" strokeWidth={26} fill="none" strokeLinecap="round" />
      {/* head */}
      <g transform={`translate(-70 ${-190 + crouch * 50})`}>
        <path d="M -95 -40 L -80 -150 L -20 -85 Z M 95 -40 L 80 -150 L 20 -85 Z" fill="#9B958A" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
        <circle r={110} fill="#B5AFA3" stroke={ink} strokeWidth={5} />
        {[-42, 42].map((ex) => (
          <g key={ex}>
            <ellipse cx={ex} cy={-10} rx={26} ry={30} fill="#F2C14E" stroke={ink} strokeWidth={4} />
            <ellipse cx={ex} cy={-10} rx={5} ry={24} fill={ink} />
          </g>
        ))}
        <path d="M -10 30 L 10 30 L 0 42 Z" fill={ink} />
        <path d={`M 0 42 q -20 ${16 + mouthOpen * 30} -40 4 M 0 42 q 20 ${16 + mouthOpen * 30} 40 4`} stroke={ink} strokeWidth={4} fill={mouthOpen > 0 ? ink : "none"} />
        {[-1, 1].map((sd) =>
          [0, 1, 2].map((k) => <line key={`${sd}${k}`} x1={sd * 40} y1={35 + k * 10} x2={sd * 150} y2={20 + k * 22} stroke={ink} strokeWidth={2.5} />),
        )}
      </g>
    </g>
  );
};

export const GiantCookie: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  const st = useArtStyle();
  return (
    <g filter={st.propFilter}>
      <circle cx={x} cy={y} r={r} fill="#E2B983" stroke={st.outline} strokeWidth={5} />
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse key={i} cx={x + Math.cos(i * 2.4) * r * 0.6 * hash(i + 3)} cy={y + Math.sin(i * 2.4) * r * 0.6 * hash(i + 5)} rx={r * 0.09} ry={r * 0.07} fill="#5A3E2B" />
      ))}
    </g>
  );
};

// A big wobbling water drop resting on the floor at (x, floorY).
export const WaterDrop: React.FC<{ t: number; x: number; floorY: number; r: number; pull?: number }> = ({ t, x, floorY, r, pull = 0 }) => {
  const st = useArtStyle();
  const wob = Math.sin(t * 0.3) * 6;
  const left = x - r - pull * 60;
  return (
    <g>
      <path
        d={`M ${left} ${floorY} Q ${x - r - wob - pull * 40} ${floorY - r * 1.2} ${x} ${floorY - r * 1.3 + wob} Q ${x + r + wob} ${floorY - r * 1.2} ${x + r} ${floorY} Z`}
        fill="#DCEBF2"
        fillOpacity={0.7}
        stroke={st.outline}
        strokeWidth={4}
      />
      <path d={`M ${x - r * 0.4} ${floorY - r * 0.95} q ${r * 0.2} -${r * 0.2} ${r * 0.45} -${r * 0.15}`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
};

// Curtain folds seen up close (vertical), scrolled by `scroll`.
export const CurtainWall: React.FC<{ t: number; scroll: number; light?: number }> = ({ t, scroll, light = 0 }) => {
  const st = useArtStyle();
  return (
    <g>
      <rect width={W} height={H} fill="#EFE7D6" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M ${i * 240 + 60} 0 Q ${i * 240 + 130 + Math.sin(t * 0.02 + i) * 6} ${H / 2} ${i * 240 + 60} ${H}`} stroke={st.outline} strokeWidth={3} fill="none" opacity={0.5} />
      ))}
      {Array.from({ length: 14 }, (_, i) => {
        const y = ((((i * 160 + scroll) % 1280) + 1280) % 1280) - 100;
        return <line key={`h${i}`} x1={0} y1={y} x2={W} y2={y} stroke={st.outline} strokeWidth={1} opacity={0.15} />;
      })}
      {light > 0 ? <rect width={W} height={H} fill={st.windowColor} opacity={light * 0.18} /> : null}
    </g>
  );
};

// Windowsill world at insect scale: flowerpot cliff, moss forest, dew, an ant with a leaf.
export const SillWorld: React.FC<{ t: number; antX: number; sillY?: number }> = ({ t, antX, sillY = 760 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  return (
    <g>
      <rect width={W} height={H} fill="#FFF4D6" />
      <Glow id="sill-sun" cx={1500} cy={260} r={900} color={st.windowColor} intensity={1} />
      {/* window frame far behind */}
      <rect x={-40} y={60} width={W + 80} height={60} fill="url(#hatchLight)" stroke={ink} strokeWidth={4} opacity={0.6} />
      {/* flowerpot cliff */}
      <g filter={st.propFilter}>
        <path d={`M 1180 ${sillY} L 1240 260 L 1920 260 L 1920 ${sillY} Z`} fill="#E0A27A" stroke={ink} strokeWidth={5} />
        <rect x={1220} y={220} width={720} height={60} fill="#D48F65" stroke={ink} strokeWidth={5} />
        {/* moss "trees" on the soil */}
        {Array.from({ length: 8 }, (_, i) => {
          const x = 1260 + i * 85;
          const h = 90 + (i % 3) * 40;
          return (
            <g key={i}>
              <line x1={x} y1={222} x2={x + Math.sin(t * 0.03 + i) * 4} y2={222 - h} stroke={ink} strokeWidth={5} />
              <circle cx={x + Math.sin(t * 0.03 + i) * 4} cy={222 - h} r={30 + (i % 2) * 12} fill="url(#hatchLight)" stroke={ink} strokeWidth={3} />
            </g>
          );
        })}
      </g>
      {/* sill surface */}
      <rect x={0} y={sillY} width={W} height={H - sillY} fill="#ECE5D6" />
      <line x1={0} y1={sillY} x2={W} y2={sillY} stroke={ink} strokeWidth={5} />
      {/* dew drops */}
      {[220, 560, 900, 1080].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={sillY - 30 - (i % 2) * 10} rx={36 + (i % 2) * 16} ry={30 + (i % 2) * 12} fill="#E6F2F6" fillOpacity={0.7} stroke={ink} strokeWidth={3} />
          <path d={`M ${x - 14} ${sillY - 46} l 6 -6`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 0.2 + i)} />
        </g>
      ))}
      {/* ant carrying a leaf */}
      <g transform={`translate(${antX} ${sillY})`} filter={st.propFilter}>
        <path d="M -140 -120 Q -40 -230 80 -150 Q -30 -110 -140 -120 Z" fill="url(#hatchLight)" stroke={ink} strokeWidth={3} />
        <line x1={-140} y1={-120} x2={80} y2={-150} stroke={ink} strokeWidth={2} />
        <ellipse cx={-50} cy={-40} rx={34} ry={24} fill={ink} />
        <ellipse cx={0} cy={-40} rx={18} ry={14} fill={ink} />
        <circle cx={34} cy={-46} r={18} fill={ink} />
        {[-60, -30, 0].map((lx, k) => (
          <path key={k} d={`M ${lx} -30 l ${-14 + Math.sin(t * 0.8 + k) * 8} 30 M ${lx} -30 l ${14 + Math.sin(t * 0.8 + k + 1) * 8} 30`} stroke={ink} strokeWidth={4} />
        ))}
        <path d="M 46 -58 q 20 -30 40 -20 M 40 -60 q 10 -34 34 -36" stroke={ink} strokeWidth={3} fill="none" />
      </g>
    </g>
  );
};

// A dandelion seed (parachute). (x, y) = bottom of the stalk.
export const DandelionSeed: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const st = useArtStyle();
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 0.05) * 6})`}>
      <line x1={0} y1={0} x2={0} y2={-260} stroke={st.outline} strokeWidth={4} />
      <ellipse cx={0} cy={10} rx={10} ry={18} fill="#B9A67E" stroke={st.outline} strokeWidth={3} />
      {Array.from({ length: 15 }, (_, i) => {
        const a = Math.PI + (i / 14) * Math.PI;
        return <line key={i} x1={0} y1={-260} x2={Math.cos(a) * 160} y2={-260 + Math.sin(a) * 90} stroke={st.outline} strokeWidth={2} opacity={0.8} />;
      })}
      <path d="M -160 -260 Q 0 -390 160 -260" stroke={st.outline} strokeWidth={2} fill="none" opacity={0.4} />
    </g>
  );
};

// ---------------- "Never Stopped Growing" props (sizes in px-per-inch `s`, so everything shares one real-world scale) ----------------

// A two-storey house seen from the front: 30 ft wide, 18 ft walls, 8 ft roof, a door and windows. `x` = left edge.
export const HouseFront: React.FC<{ t: number; x: number; floor: number; s: number; seed?: number; lit?: number; doorOpen?: number; shake?: number }> = ({ t, x, floor, s, seed = 1, lit = 0, doorOpen = 0, shake = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const w = 360 * s;
  const wallH = 216 * s;
  const top = floor - wallH;
  const roofH = 96 * s;
  const doorW = 36 * s;
  const doorH = 80 * s;
  const dx = x + w * 0.42;
  const win = (wx: number, wy: number, k: number) => {
    const j = Math.sin(t * 2.2 + k) * shake * 3;
    return (
      <g key={k} transform={`translate(${j} 0)`}>
        <rect x={wx} y={wy} width={40 * s} height={44 * s} fill={lit > 0 ? "#F2C14E" : "#ECE5D6"} opacity={lit > 0 ? 0.4 + 0.6 * lit : 1} stroke={ink} strokeWidth={3} />
        <line x1={wx + 20 * s} y1={wy} x2={wx + 20 * s} y2={wy + 44 * s} stroke={ink} strokeWidth={2} />
        <line x1={wx} y1={wy + 22 * s} x2={wx + 40 * s} y2={wy + 22 * s} stroke={ink} strokeWidth={2} />
      </g>
    );
  };
  return (
    <g filter={st.propFilter}>
      <WobblyRect x={x} y={top} w={w} h={wallH} t={t} seed={900 + seed} fill={seed % 2 ? "url(#hatchLight)" : "#ECE5D6"} />
      <path d={`M ${x - 16 * s} ${top} L ${x + w / 2} ${top - roofH} L ${x + w + 16 * s} ${top} Z`} fill="url(#hatch)" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <rect x={x + w * 0.74} y={top - roofH * 0.75} width={22 * s} height={roofH * 0.5} fill="#ECE5D6" stroke={ink} strokeWidth={3} />
      {win(x + 40 * s, top + 30 * s, 1)}
      {win(x + w - 80 * s, top + 30 * s, 2)}
      {win(x + 40 * s, top + 130 * s, 3)}
      {win(x + w - 80 * s, top + 130 * s, 4)}
      <rect x={dx} y={floor - doorH} width={doorW} height={doorH} fill={doorOpen > 0 ? "#2A2A2A" : "#ECE5D6"} opacity={doorOpen > 0 ? 0.8 : 1} stroke={ink} strokeWidth={3} />
      {doorOpen > 0 ? <rect x={dx} y={floor - doorH} width={doorW * (1 - doorOpen)} height={doorH} fill="#ECE5D6" stroke={ink} strokeWidth={3} /> : <circle cx={dx + doorW - 7 * s} cy={floor - doorH / 2} r={2.5 * s + 1} fill={ink} />}
    </g>
  );
};

// A small car, side view: 15 ft long, about 5 ft tall. `x` = centre, `facing` 1 = nose right.
export const SmallCar: React.FC<{ t: number; x: number; floor: number; s: number; facing?: 1 | -1; seed?: number }> = ({ t, x, floor, s, facing = 1, seed = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const L = 180 * s;
  const wr = 13 * s;
  return (
    <g filter={st.propFilter} transform={`translate(${x} ${floor}) scale(${facing} 1)`}>
      <path d={`M ${-L / 2} ${-wr} L ${-L / 2} ${-34 * s} Q ${-L / 2} ${-38 * s} ${-L / 2 + 10 * s} ${-38 * s} L ${-L * 0.25} ${-38 * s} L ${-L * 0.14} ${-58 * s} L ${L * 0.2} ${-58 * s} L ${L * 0.32} ${-38 * s} L ${L / 2 - 6 * s} ${-36 * s} Q ${L / 2} ${-34 * s} ${L / 2} ${-26 * s} L ${L / 2} ${-wr} Z`} fill={seed % 2 ? "url(#hatchLight)" : "#ECE5D6"} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M ${-L * 0.21} ${-40 * s} L ${-L * 0.12} ${-54 * s} L ${L * 0.18} ${-54 * s} L ${L * 0.27} ${-40 * s} Z`} fill="#F3EEE3" stroke={ink} strokeWidth={2.5} />
      <line x1={L * 0.03} y1={-54 * s} x2={L * 0.03} y2={-40 * s} stroke={ink} strokeWidth={2.5} />
      {[-L * 0.3, L * 0.3].map((wx, i) => (
        <g key={i}>
          <circle cx={wx} cy={-wr} r={wr} fill={ink} />
          <circle cx={wx} cy={-wr} r={wr * 0.45} fill="#ECE5D6" />
        </g>
      ))}
      <rect x={-L / 2} y={0} width={1} height={1} opacity={t * 0} />
    </g>
  );
};

// A wooden utility pole with sagging power lines to the next pole `gap` px away.
export const PowerPole: React.FC<{ t: number; x: number; floor: number; s: number; gap: number; height?: number }> = ({ t, x, floor, s, gap, height = 400 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const top = floor - height * s;
  return (
    <g filter={st.propFilter}>
      <WobblyRect x={x - 5 * s} y={top} w={10 * s} h={height * s} t={t} seed={950} fill="url(#hatch)" />
      <rect x={x - 40 * s} y={top + 20 * s} width={80 * s} height={7 * s} fill={ink} />
      {[-34, 0, 34].map((o) => (
        <path key={o} d={`M ${x + o * s} ${top + 20 * s} Q ${x + gap / 2 + o * s} ${top + 70 * s} ${x + gap + o * s} ${top + 20 * s}`} stroke={ink} strokeWidth={2.5} fill="none" />
      ))}
    </g>
  );
};

// A blue whale, side view, nose toward `facing`. `x,y` = middle of the body; `s` = overall scale (length about 1000*s px).
export const BlueWhale: React.FC<{ t: number; x: number; y: number; s?: number; facing?: 1 | -1 }> = ({ t, x, y, s = 1, facing = -1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const tail = Math.sin(t * 0.06) * 18;
  return (
    <g filter={st.propFilter} transform={`translate(${x} ${y}) scale(${-facing * s} ${s})`}>
      {/* body: nose on the right in local space (flipped by facing) */}
      <path
        d={`M 500 10 Q 520 -40 440 -70 Q 200 -120 -100 -80 Q -350 -45 -470 -10 L -560 ${-50 + tail} Q -600 ${-60 + tail} -590 ${-30 + tail} L -520 0 L -590 ${30 + tail} Q -600 ${60 + tail} -560 ${50 + tail} L -470 10 Q -300 60 -100 75 Q 250 100 440 60 Q 510 45 500 10 Z`}
        fill="#B8C7D3"
        stroke={ink}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M -470 -10 Q -300 -50 -100 -70 Q 200 -105 430 -62" stroke="url(#hatchLight)" strokeWidth={30} fill="none" opacity={0.6} />
      {/* throat grooves */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M ${470 - i * 10} ${40 + i * 5} Q ${250} ${80 + i * 4} ${60} ${70 + i * 2}`} stroke={ink} strokeWidth={2} fill="none" opacity={0.5} />
      ))}
      {/* flipper */}
      <path d={`M 230 40 Q 170 ${120 + tail * 0.5} 90 ${150 + tail * 0.5} Q 130 90 170 45 Z`} fill="#A3B4C2" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      {/* small dorsal fin */}
      <path d="M -330 -38 Q -310 -70 -280 -52 Z" fill="#A3B4C2" stroke={ink} strokeWidth={3} />
      {/* mouth line + eye */}
      <path d="M 505 12 Q 420 30 330 24" stroke={ink} strokeWidth={3} fill="none" />
      <circle cx={340} cy={6} r={7} fill={ink} />
      <path d="M 326 -8 Q 340 -16 354 -8" stroke={ink} strokeWidth={2} fill="none" />
    </g>
  );
};

// A small sketchy dog, side view, facing right. `run` animates the legs; `bark` opens the mouth.
export const Dog: React.FC<{ x: number; floor: number; t: number; run?: number; bark?: number; s?: number }> = ({ x, floor, t, run = 0, bark = 0, s = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const leg = Math.sin(t * 1.2) * 10 * run;
  return (
    <g stroke={ink} strokeWidth={3} strokeLinecap="round" transform={`translate(${x} ${floor}) scale(${s})`}>
      <ellipse cx={0} cy={-30} rx={34} ry={16} fill="#ECE5D6" />
      <circle cx={34} cy={-46} r={14} fill="#ECE5D6" />
      <path d="M 30 -58 l -6 -12 l 12 6" fill="#ECE5D6" />
      {bark > 0 ? <path d={`M 44 -44 l 14 ${-4 - 6 * bark} M 44 -42 l 14 ${2 + 6 * bark}`} fill="none" /> : null}
      <line x1={-20} y1={-18} x2={-20 + leg} y2={0} />
      <line x1={20} y1={-18} x2={20 - leg} y2={0} />
      <path d="M -34 -34 q -16 -14 -10 -24" fill="none" />
    </g>
  );
};

// ======================= ARCTIC (wolves film) =======================
// An Arctic wolf, side view, facing right at s=1 (feet on `floor`). About 300px long, 170px at the shoulder.
export type WolfProps = {
  x: number;
  floor: number;
  t: number;
  s?: number;
  facing?: 1 | -1;
  run?: number; // 0..1 gallop amount
  phase?: number; // gait phase offset
  walk?: number; // 0..1 walking amount (slower, smaller swing)
  howl?: number; // 0..1 head tipped back, mouth open
  headDown?: number; // 0..1 nose to the ground (sniffing / eating)
  lie?: boolean; // curled up asleep
  earsFlat?: boolean;
  tailUp?: number; // 0..1 tail raised high
  mouthOpen?: number;
  fill?: string;
  collar?: boolean; // Luna's faded red collar
  eyesGlow?: boolean;
  carry?: React.ReactNode; // drawn at the mouth (in head space, at 170,-150)
  snarl?: boolean; // bared fangs, wrinkled snout, angry brow, raised hackles, glowing eyes
  bandana?: boolean; // red neckerchief (Biscuit the dog)
  floppy?: boolean; // dog ears that hang down
};
export const Wolf: React.FC<WolfProps> = ({ x, floor, t, s = 1, facing = 1, run = 0, phase = 0, walk = 0, howl = 0, headDown = 0, lie = false, earsFlat = false, tailUp = 0, mouthOpen = 0, fill = "#F7F3EA", collar = false, eyesGlow = false, carry, snarl = false, bandana = false, floppy = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const g = t * (0.55 * run + 0.22 * walk) + phase;
  const sw = 34 * run + 16 * walk;
  const bob = lie ? 0 : -Math.abs(Math.sin(g)) * 10 * run;
  const bodyY = lie ? -48 : -122;
  const breathe = Math.sin(t * 0.12) * (lie ? 2.5 : 1);
  const leg = (hx: number, a: number, k: number) => {
    const hy = bodyY + 22;
    const rad = (a * Math.PI) / 180;
    const len = -hy;
    const kx = hx + Math.sin(rad) * len * 0.5 + 6 * k;
    const ky = hy + len * 0.5;
    const fx = hx + Math.sin(rad) * len;
    const fy = Math.min(0, hy + Math.cos(rad) * len) - bob;
    const d = `M ${hx} ${hy} Q ${kx} ${ky} ${fx} ${fy}`;
    return (
      <g>
        <path d={d} stroke={ink} strokeWidth={24} fill="none" strokeLinecap="round" />
        <path d={d} stroke={fill} strokeWidth={16} fill="none" strokeLinecap="round" />
      </g>
    );
  };
  const headRot = -55 * howl + 70 * headDown + (lie ? 8 : 0);
  const neck: [number, number] = lie ? [92, bodyY - 10] : [92, bodyY - 30];
  const hx = lie ? 112 : 118;
  const hy = lie ? bodyY - 6 : bodyY - 52;
  const tailA = lie ? 0 : -20 + 70 * tailUp + Math.sin(t * 0.2) * 4;
  const glow = eyesGlow;
  return (
    <g transform={`translate(${x} ${floor + bob}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {/* far legs */}
      {!lie ? (
        <g opacity={0.85}>
          {leg(-58, -Math.sin(g + 1.3) * sw, -1)}
          {leg(66, Math.sin(g + 1.6) * sw, 1)}
        </g>
      ) : null}
      {/* tail */}
      <g transform={`rotate(${-tailA} -88 ${bodyY - 8})`}>
        <path d={`M -88 ${bodyY - 8} Q -150 ${bodyY + 6} -170 ${bodyY + 54} Q -140 ${bodyY + 48} -96 ${bodyY + 14} Z`} fill={fill} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
        <path d={`M -150 ${bodyY + 30} l -14 22`} stroke={ink} strokeWidth={2} opacity={0.5} />
      </g>
      {/* body */}
      <ellipse cx={0} cy={bodyY + breathe * 0.3} rx={lie ? 104 : 98} ry={(lie ? 44 : 44) + breathe} fill={fill} stroke={ink} strokeWidth={3.5} />
      <ellipse cx={0} cy={bodyY + breathe * 0.3} rx={lie ? 104 : 98} ry={(lie ? 44 : 44) + breathe} fill="url(#hatchLight)" opacity={0.35} />
      {snarl && !lie ? (
        <path
          d={
            `M -86 ${bodyY - 20} ` +
            Array.from({ length: 16 }, (_, i) => {
              const x0 = -80 + i * 10;
              const yTop = bodyY - 44 * Math.sqrt(Math.max(0, 1 - (x0 / 98) ** 2)) - 2;
              const h = (x0 > -10 ? 14 : 8) + ((i * 7) % 5) * 2;
              return `L ${x0 + 3 + (i % 2) * 2} ${yTop - h} L ${x0 + 8} ${yTop + 3}`;
            }).join(" ") +
            ` L 90 ${bodyY - 40} Z`
          }
          fill={fill}
          stroke={ink}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      ) : null}
      <circle cx={66} cy={bodyY - 8} r={46} fill={fill} stroke={ink} strokeWidth={3.5} />
      <path d={`M 40 ${bodyY - 40} q 14 30 0 60`} stroke={fill} strokeWidth={14} />
      {/* near legs */}
      {!lie ? (
        <>
          {leg(-46, Math.sin(g) * sw, -1)}
          {leg(80, -Math.sin(g + 0.3) * sw, 1)}
        </>
      ) : (
        <path d={`M 30 ${bodyY + 30} q 60 10 110 2`} stroke={ink} strokeWidth={3.5} fill="none" />
      )}
      {/* head */}
      <g transform={`rotate(${headRot} ${neck[0]} ${neck[1]})`}>
        {collar ? (
          <g>
            <path d={`M ${neck[0] - 4} ${neck[1] - 30} q 12 32 0 60`} stroke={ink} strokeWidth={15} fill="none" strokeLinecap="round" />
            <path d={`M ${neck[0] - 4} ${neck[1] - 30} q 12 32 0 60`} stroke="#C9727F" strokeWidth={10} fill="none" strokeLinecap="round" />
            <circle cx={neck[0] + 6} cy={neck[1] + 34} r={8} fill="#E3C46A" stroke={ink} strokeWidth={2.5} />
          </g>
        ) : null}
        {bandana ? (
          <path d={`M ${neck[0] - 14} ${neck[1] - 34} Q ${neck[0] + 10} ${neck[1] - 4} ${neck[0] - 2} ${neck[1] + 34} L ${neck[0] + 34} ${neck[1] + 70} L ${neck[0] + 30} ${neck[1] + 10} Q ${neck[0] + 24} ${neck[1] - 24} ${neck[0] + 4} ${neck[1] - 40} Z`} fill="#D6455D" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        ) : null}
        {/* ears */}
        {floppy ? (
          <path d={`M ${hx - 26} ${hy - 22} q -24 10 -18 58 q 18 -4 28 -40 Z`} fill={fill} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        ) : null}
        <path d={floppy ? `M 0 0` : earsFlat ? `M ${hx - 22} ${hy - 22} l -36 -2 l 22 16 Z` : `M ${hx - 20} ${hy - 24} l -6 -38 l 26 26 Z`} fill={fill} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        <path d={floppy ? `M ${hx - 4} ${hy - 28} q -10 14 -2 52 q 16 -10 18 -46 Z` : earsFlat ? `M ${hx - 6} ${hy - 28} l -38 -6 l 22 20 Z` : `M ${hx - 2} ${hy - 30} l 4 -38 l 18 32 Z`} fill={fill} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={hx} cy={hy} r={34} fill={fill} stroke={ink} strokeWidth={3.5} />
        {/* snout + jaw */}
        <path d={`M ${hx + 14} ${hy - 12} L ${hx + 62} ${hy + 2} Q ${hx + 66} ${hy + 10} ${hx + 58} ${hy + 12} L ${hx + 22} ${hy + 14}`} fill={fill} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
        <path d={`M ${hx + 20} ${hy + 14} L ${hx + 52} ${hy + 14 + 22 * mouthOpen} L ${hx + 18} ${hy + 26}`} fill={mouthOpen > 0.1 ? "#3A1418" : fill} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={hx + 62} cy={hy + 4} r={5.5} fill={ink} />
        {snarl ? null : lie || howl > 0.6 ? (
          <path d={`M ${hx + 4} ${hy - 6} q 8 5 16 0`} stroke={ink} strokeWidth={3} fill="none" />
        ) : (
          <g>
            {glow ? <circle cx={hx + 12} cy={hy - 6} r={14} fill="#FFF3B0" opacity={0.8} filter="url(#glowWhite)" /> : null}
            <circle cx={hx + 12} cy={hy - 6} r={4.5} fill={glow ? "#FFE14D" : ink} stroke={glow ? ink : "none"} strokeWidth={1.5} />
          </g>
        )}
        {snarl ? (
          <g>
            {/* upper teeth + big fangs */}
            {[30, 37].map((tx) => (
              <path key={tx} d={`M ${hx + tx} ${hy + 13} l 3.5 8 l 3.5 -8`} fill="#FFFFFF" stroke={ink} strokeWidth={1.5} strokeLinejoin="round" />
            ))}
            <path d={`M ${hx + 45} ${hy + 11} l 6 ${18 + 8 * mouthOpen} l 5 ${-18 - 8 * mouthOpen} Z`} fill="#FFFFFF" stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />
            <path d={`M ${hx + 19} ${hy + 12} l 5 ${15 + 6 * mouthOpen} l 5 ${-15 - 6 * mouthOpen} Z`} fill="#FFFFFF" stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />
            {/* lower fang */}
            <path d={`M ${hx + 36} ${hy + 15 + 16 * mouthOpen} l 4 -14 l 4 14 Z`} fill="#FFFFFF" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
            {/* wrinkled snout */}
            <path d={`M ${hx + 28} ${hy - 8} q 4 -5 8 0 M ${hx + 36} ${hy - 6} q 4 -5 8 0 M ${hx + 44} ${hy - 3} q 4 -5 8 0`} stroke={ink} strokeWidth={2.2} fill="none" />
            {/* angry brow */}
            <path d={`M ${hx - 4} ${hy - 20} L ${hx + 24} ${hy - 9}`} stroke={ink} strokeWidth={5} strokeLinecap="round" />
            {/* glowing slit eye */}
            <ellipse cx={hx + 12} cy={hy - 4} rx={16} ry={10} fill="#FFE14D" opacity={0.85} filter="url(#glowWhite)" />
            <path d={`M ${hx + 2} ${hy - 6} Q ${hx + 12} ${hy - 12} ${hx + 22} ${hy - 4} Q ${hx + 12} ${hy + 1} ${hx + 2} ${hy - 6} Z`} fill="#FFE14D" stroke={ink} strokeWidth={2} />
            <ellipse cx={hx + 13} cy={hy - 5} rx={1.6} ry={4} fill={ink} />
            {/* drool */}
            <path d={`M ${hx + 46} ${hy + 18 + 18 * mouthOpen} q 2 10 -1 16`} stroke="#CFE3F0" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          </g>
        ) : null}
        {carry ? <g transform={`translate(${hx + 40} ${hy + 22})`}>{carry}</g> : null}
      </g>
    </g>
  );
};

// A musk ox: shaggy dark hump, curled cream horns, long skirt of hair. Facing right; about 340px long.
export const MuskOx: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; run?: number; down?: boolean }> = ({ x, floor, t, s = 1, facing = 1, run = 0, down = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const g = t * 0.45 * run;
  const lg = (lx: number, k: number) => <line x1={lx} y1={-50} x2={lx + Math.sin(g + k) * 16 * run} y2={0} stroke={ink} strokeWidth={14} strokeLinecap="round" />;
  const skirt = Array.from({ length: 13 }, (_, i) => `L ${-150 + i * 25} ${-44 + (i % 2) * 14}`).join(" ");
  return (
    <g transform={`translate(${x} ${floor + (down ? 46 : 0)}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {!down ? (
        <>
          {lg(-100, 0)}
          {lg(-70, 2)}
          {lg(90, 1)}
          {lg(120, 3)}
        </>
      ) : null}
      <path d={`M -160 -60 Q -170 -170 -40 -200 Q 70 -230 130 -170 Q 175 -120 160 -50 ${skirt.replace(/L/g, "L")} Z`} fill="#6E5A48" stroke={ink} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M -160 -60 Q -170 -170 -40 -200 Q 70 -230 130 -170 Q 175 -120 160 -50 L 150 -44 L -150 -44 Z`} fill="url(#hatch)" opacity={0.5} />
      {/* head + horns */}
      <ellipse cx={170} cy={-90} rx={40} ry={46} fill="#5A4838" stroke={ink} strokeWidth={4} />
      <path d="M 140 -132 Q 190 -150 205 -112 Q 200 -90 186 -96 Q 186 -122 150 -118 Z" fill="#EAD9B8" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      {down ? <path d="M 180 -94 l 12 12 m 0 -12 l -12 12" stroke={ink} strokeWidth={3} /> : <circle cx={186} cy={-88} r={4} fill={ink} />}
      <circle cx={198} cy={-58} r={4} fill={ink} />
    </g>
  );
};

// A caribou: tan body, pale neck, big branching antlers. Facing right.
export const Caribou: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; run?: number; tired?: number }> = ({ x, floor, t, s = 1, facing = 1, run = 0, tired = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const g = t * 0.5 * run;
  const lg = (lx: number, k: number) => {
    const a = Math.sin(g + k) * 26 * run;
    return <line x1={lx} y1={-130} x2={lx + a} y2={0} stroke={ink} strokeWidth={9} strokeLinecap="round" />;
  };
  const droop = 30 * tired;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {lg(-70, 0)}
      {lg(-50, 2)}
      {lg(60, 1)}
      {lg(80, 3)}
      <ellipse cx={0} cy={-160} rx={110} ry={46} fill="#C9A77E" stroke={ink} strokeWidth={4} />
      <ellipse cx={0} cy={-160} rx={110} ry={46} fill="url(#hatchLight)" opacity={0.5} />
      <g transform={`rotate(${droop} 90 -180)`}>
        <path d="M 70 -190 Q 110 -250 130 -270 L 160 -250 Q 130 -200 110 -150 Z" fill="#F3EEE3" stroke={ink} strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={160} cy={-262} rx={38} ry={20} fill="#C9A77E" stroke={ink} strokeWidth={4} transform="rotate(25 160 -262)" />
        <circle cx={160} cy={-272} r={4} fill={ink} />
        <path d="M 140 -280 Q 120 -340 150 -390 M 130 -320 l -30 -16 M 142 -356 l 24 -18 M 150 -282 Q 180 -330 210 -350 M 182 -330 l 10 -30" stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      <path d="M -108 -170 l -16 -10" stroke={ink} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

// An Arctic hare: small, white, long ears. Facing right.
export const Hare: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; hop?: number }> = ({ x, floor, t, s = 1, facing = 1, hop = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const up = -Math.abs(Math.sin(t * 0.5)) * 40 * hop;
  return (
    <g transform={`translate(${x} ${floor + up}) scale(${s * facing} ${s})`} stroke={ink} strokeWidth={3} filter={st.propFilter}>
      <ellipse cx={0} cy={-28} rx={34} ry={26} fill="#F7F3EA" />
      <circle cx={30} cy={-50} r={16} fill="#F7F3EA" />
      <path d="M 26 -62 q -6 -40 6 -44 q 8 10 2 44 M 34 -62 q 4 -36 18 -38 q 4 12 -10 40" fill="#F7F3EA" />
      <circle cx={36} cy={-52} r={2.5} fill={ink} />
      <path d="M -10 -4 l 30 2" />
    </g>
  );
};

// A small research helicopter (orange), facing right. Origin = centre of the cabin.
export const Helicopter: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1 }> = ({ x, y, t, s = 1, facing = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const blade = Math.abs(Math.sin(t * 1.7));
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s}) rotate(${-4 + Math.sin(t * 0.08) * 2})`} filter={st.propFilter}>
      <path d="M -60 -10 L -250 -20 L -250 -2 L -60 18 Z" fill="#E8833A" stroke={ink} strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={-252} cy={-12} rx={10 + 22 * blade} ry={26} fill="none" stroke={ink} strokeWidth={3} opacity={0.7} />
      <ellipse cx={0} cy={0} rx={96} ry={62} fill="#E8833A" stroke={ink} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={96} ry={62} fill="url(#hatchLight)" opacity={0.4} />
      <path d="M 20 -50 Q 90 -40 92 10 L 30 10 Z" fill="#CFE3F0" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <line x1={0} y1={-62} x2={0} y2={-84} stroke={ink} strokeWidth={6} />
      <ellipse cx={0} cy={-86} rx={250 * (0.35 + 0.65 * blade)} ry={6} fill={ink} opacity={0.8} />
      <path d="M -60 62 l 0 22 M 50 58 l 0 26 M -100 86 L 110 86" stroke={ink} strokeWidth={6} strokeLinecap="round" fill="none" />
    </g>
  );
};

// A small bush plane, crashed on the ice: nose down, one wing snapped. Origin = ground under the fuselage.
export const CrashedPlane: React.FC<{ x: number; floor: number; t: number; s?: number; fire?: number }> = ({ x, floor, t, s = 1, fire = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`} filter={st.propFilter}>
      {/* smoke */}
      {[0, 1, 2, 3, 4].map((i) => {
        const k = ((t * 0.01 + i * 0.2) % 1);
        return <circle key={i} cx={-40 + k * 120 + Math.sin(k * 6 + i) * 20} cy={-120 - k * 420} r={30 + k * 60} fill="#8A8A8A" opacity={(1 - k) * 0.55} stroke={ink} strokeWidth={3} />;
      })}
      <g transform="rotate(14)">
        <path d="M -260 -70 L 120 -86 Q 180 -80 190 -50 Q 180 -20 120 -18 L -260 -40 Z" fill="#ECE5D6" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -260 -70 L 120 -86 Q 180 -80 190 -50 Q 180 -20 120 -18 L -260 -40 Z" fill="url(#hatchLight)" opacity={0.6} />
        <path d="M -260 -66 L -300 -150 L -250 -150 L -220 -66 Z" fill="#ECE5D6" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
        <rect x={40} y={-80} width={60} height={26} fill="#CFE3F0" stroke={ink} strokeWidth={4} />
        <rect x={-40} y={-78} width={40} height={24} fill="#CFE3F0" stroke={ink} strokeWidth={4} />
        <path d="M -80 -84 L 60 -96 L 50 -86 L 20 -74" fill="#ECE5D6" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 192 -50 l 0 -40 M 192 -50 l 0 40" stroke={ink} strokeWidth={6} />
      </g>
      {/* snapped wing in the snow */}
      <path d="M 160 -6 L 380 -40 L 390 -18 L 170 14 Z" fill="#ECE5D6" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
      {fire > 0 ? (
        <g>
          <Glow id={`crash-fire-${Math.round(x)}`} cx={60} cy={-40} r={260} color="#FF7A2A" intensity={fire} />
          {[-10, 30, 70].map((fx, i) => (
            <path key={i} d={`M ${fx} -30 q -16 -30 2 ${-70 - 16 * Math.sin(t * 0.6 + i)} q 20 40 12 70 Z`} fill="#F2B33D" stroke={ink} strokeWidth={3} opacity={fire} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

// The Arctic: pale sky, far white hills, snowy ground. `night` darkens it (with stars + aurora); `snow` = falling flakes.
export const Tundra: React.FC<{ t: number; night?: number; snow?: number; scroll?: number; aurora?: number; blizzard?: number; floorY?: number }> = ({ t, night = 0, snow = 0, scroll = 0, aurora = 0, blizzard = 0, floorY = GROUND }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const far = (-scroll * 0.2) % 1200;
  const near = (-scroll) % 160;
  return (
    <g>
      <rect width={W} height={H} fill="#E6EEF0" opacity={0.6} />
      {/* far hills */}
      <g transform={`translate(${far} 0)`}>
        {[0, 1, 2].map((r) => (
          <path key={r} d={`M ${-200 + r * 1200} ${floorY} Q ${100 + r * 1200} ${floorY - 260} ${400 + r * 1200} ${floorY - 120} Q ${650 + r * 1200} ${floorY - 330} ${1000 + r * 1200} ${floorY - 90} L ${1000 + r * 1200} ${floorY} Z`} fill="#F7F7F4" stroke={ink} strokeWidth={3} />
        ))}
        {[0, 1, 2].map((r) => (
          <path key={`h${r}`} d={`M ${-200 + r * 1200} ${floorY} Q ${100 + r * 1200} ${floorY - 260} ${400 + r * 1200} ${floorY - 120} Q ${650 + r * 1200} ${floorY - 330} ${1000 + r * 1200} ${floorY - 90} L ${1000 + r * 1200} ${floorY} Z`} fill="url(#hatchLight)" opacity={0.35} />
        ))}
      </g>
      {/* ground */}
      <rect x={0} y={floorY} width={W} height={H - floorY} fill="#FBFAF6" />
      <line x1={0} y1={floorY} x2={W} y2={floorY} stroke={ink} strokeWidth={3} />
      <g transform={`translate(${near} 0)`}>
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M ${i * 160} ${floorY + 40 + (i % 3) * 30} q 30 -8 60 0`} stroke={ink} strokeWidth={2} fill="none" opacity={0.4} />
        ))}
      </g>
      {/* night */}
      {night > 0 ? (
        <g>
          <rect width={W} height={H} fill="#141A2E" opacity={0.82 * night} />
          {Array.from({ length: 50 }, (_, i) => (
            <circle key={i} cx={hash(i * 3.1) * W} cy={hash(i * 7.7) * 600} r={1.5 + hash(i) * 2} fill="#F3EEE3" opacity={night * (0.5 + 0.5 * Math.sin(t * 0.1 + i))} />
          ))}
        </g>
      ) : null}
      {aurora > 0 ? (
        <g opacity={aurora}>
          <Glow id="aurora" cx={960} cy={220} r={700} color="#59E0A0" intensity={0.5} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M -100 ${200 + i * 50} Q 500 ${80 + i * 40 + Math.sin(t * 0.03 + i) * 50} 960 ${220 + i * 30} T 2020 ${160 + i * 60}`} stroke={i === 1 ? "#8A6CFF" : "#59E0A0"} strokeWidth={30 - i * 6} fill="none" opacity={0.45} strokeLinecap="round" />
          ))}
        </g>
      ) : null}
      {/* falling snow */}
      {snow > 0
        ? Array.from({ length: 70 }, (_, i) => {
            const sp = 1.2 + hash(i * 1.3) * 1.6;
            const xx = (hash(i * 9.1) * (W + 400) + t * (blizzard * 22) ) % (W + 400) - 200;
            const yy = (hash(i * 4.3) * H + t * sp * (1 + blizzard * 2)) % H;
            return <circle key={i} cx={xx + Math.sin(t * 0.05 + i) * 14} cy={yy} r={3 + hash(i * 2.2) * 4} fill="#FFFFFF" stroke={ink} strokeWidth={1.2} opacity={snow} />;
          })
        : null}
      {blizzard > 0 ? <rect width={W} height={H} fill="#FFFFFF" opacity={0.45 * blizzard} /> : null}
    </g>
  );
};

// A rock den: a heap of boulders with a dark cave mouth. Origin = floor centre of the mouth.
export const RockDen: React.FC<{ x: number; floor: number; t: number; s?: number }> = ({ x, floor, s = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`} filter={st.propFilter}>
      <path d="M -420 0 Q -430 -220 -250 -300 Q -60 -400 160 -330 Q 400 -260 420 0 Z" fill="#CFCAC0" stroke={ink} strokeWidth={4} />
      <path d="M -420 0 Q -430 -220 -250 -300 Q -60 -400 160 -330 Q 400 -260 420 0 Z" fill="url(#hatch)" opacity={0.45} />
      <path d="M -260 -300 Q -150 -200 -60 -330 M 60 -360 Q 120 -250 240 -290 M -380 -120 Q -300 -150 -260 -60" stroke={ink} strokeWidth={3} fill="none" />
      <path d="M -170 0 Q -170 -190 0 -200 Q 170 -190 170 0 Z" fill="#2A2A2A" stroke={ink} strokeWidth={4} />
      <path d="M -300 -320 Q -100 -380 100 -360 Q 250 -330 300 -280 Q 150 -300 0 -310 Q -150 -310 -300 -320 Z" fill="#FBFAF6" stroke={ink} strokeWidth={3} />
    </g>
  );
};

// ======================= VIDEO GAME (game film) =======================
export const BLOCK = 80;
// one pencil game block (brick-ish square with a bevel)
export const GameBlock: React.FC<{ x: number; y: number; size?: number; kind?: "ground" | "brick" | "crate" | "q" }> = ({ x, y, size = BLOCK, kind = "brick" }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = kind === "ground" ? "#E8DCC4" : kind === "crate" ? "#D9B98A" : kind === "q" ? "#F2C14E" : "#ECE5D6";
  return (
    <g>
      <rect x={x} y={y} width={size} height={size} fill={fill} stroke={ink} strokeWidth={3} />
      {kind === "ground" ? <rect x={x} y={y} width={size} height={size * 0.22} fill="#9CC98A" stroke={ink} strokeWidth={3} /> : null}
      {kind === "brick" ? <path d={`M ${x} ${y + size / 2} H ${x + size} M ${x + size / 2} ${y} V ${y + size / 2} M ${x + size / 4} ${y + size / 2} V ${y + size}`} stroke={ink} strokeWidth={2} /> : null}
      {kind === "crate" ? <path d={`M ${x + 8} ${y + 8} L ${x + size - 8} ${y + size - 8} M ${x + size - 8} ${y + 8} L ${x + 8} ${y + size - 8}`} stroke={ink} strokeWidth={3} /> : null}
      {kind === "q" ? (
        <text x={x + size / 2} y={y + size * 0.72} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={size * 0.7} fill={ink}>
          ?
        </text>
      ) : null}
      <rect x={x} y={y} width={size} height={size} fill="url(#hatchLight)" opacity={0.35} />
    </g>
  );
};
// the game world: pale sky, frozen sun, drifting clouds, a ground of blocks (with optional pit gaps)
export const GameWorld: React.FC<{ t: number; scroll?: number; floorY?: number; gaps?: [number, number][]; sunSmile?: boolean; dim?: number; flicker?: number }> = ({ t, scroll = 0, floorY = GROUND, gaps = [], sunSmile = true, dim = 0, flicker = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const off = -(scroll % BLOCK);
  const cols = Math.ceil(W / BLOCK) + 2;
  const inGap = (x: number) => gaps.some(([a, b]) => x + BLOCK > a && x < b);
  return (
    <g>
      <rect width={W} height={H} fill="#D8E8F2" opacity={0.75} />
      {/* frozen sun */}
      <g>
        <circle cx={1650} cy={200} r={70} fill="#F2C14E" stroke={ink} strokeWidth={4} />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return <line key={i} x1={1650 + Math.cos(a) * 88} y1={200 + Math.sin(a) * 88} x2={1650 + Math.cos(a) * 112} y2={200 + Math.sin(a) * 112} stroke={ink} strokeWidth={4} strokeLinecap="round" />;
        })}
        {sunSmile ? <path d="M 1625 215 q 25 20 50 0 M 1630 185 l 0 8 M 1670 185 l 0 8" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
      </g>
      {/* clouds (they drift, the sun doesn't) */}
      {[0, 1, 2].map((i) => {
        const cx = ((i * 700 + t * 0.6 - scroll * 0.3) % (W + 400) + W + 400) % (W + 400) - 200;
        const cy = 180 + i * 70;
        return (
          <g key={i} fill="#FBFAF6" stroke={ink} strokeWidth={3}>
            <rect x={cx - 90} y={cy - 20} width={180} height={50} rx={25} />
            <circle cx={cx - 30} cy={cy - 20} r={34} />
            <circle cx={cx + 30} cy={cy - 28} r={42} />
            <rect x={cx - 88} y={cy - 6} width={176} height={34} rx={17} stroke="none" />
          </g>
        );
      })}
      {/* far hills, blocky */}
      <path d={`M 0 ${floorY} L 0 ${floorY - 160} L 240 ${floorY - 160} L 240 ${floorY - 260} L 520 ${floorY - 260} L 520 ${floorY - 120} L 900 ${floorY - 120} L 900 ${floorY - 220} L 1240 ${floorY - 220} L 1240 ${floorY - 140} L 1600 ${floorY - 140} L 1600 ${floorY - 240} L 1920 ${floorY - 240} L 1920 ${floorY} Z`} fill="#CFE2C6" stroke={ink} strokeWidth={3} opacity={0.8} transform={`translate(${-(scroll * 0.25) % 400} 0)`} />
      {/* ground */}
      {Array.from({ length: cols }, (_, i) => {
        const x = off + i * BLOCK;
        const wx = x + scroll;
        if (inGap(wx)) return null;
        return (
          <g key={i}>
            <GameBlock x={x} y={floorY} kind="ground" />
            <GameBlock x={x} y={floorY + BLOCK} kind="brick" />
            <GameBlock x={x} y={floorY + 2 * BLOCK} kind="brick" />
          </g>
        );
      })}
      {dim > 0 ? <rect width={W} height={H} fill="#101018" opacity={dim} /> : null}
      {flicker > 0 && Math.sin(t * 2.7) > 0.3 ? <rect width={W} height={H} fill="#FFFFFF" opacity={0.25 * flicker} /> : null}
    </g>
  );
};
// a floating platform of n blocks
export const Platform: React.FC<{ x: number; y: number; n: number; kind?: "brick" | "crate" | "q" }> = ({ x, y, n, kind = "brick" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <GameBlock key={i} x={x + i * BLOCK} y={y} kind={kind} />
    ))}
  </g>
);
// spinning coin
export const GameCoin: React.FC<{ x: number; y: number; t: number; r?: number }> = ({ x, y, t, r = 26 }) => {
  const st = useArtStyle();
  const k = Math.abs(Math.cos(t * 0.15));
  return (
    <g>
      <ellipse cx={x} cy={y} rx={Math.max(4, r * k)} ry={r} fill="#F2C14E" stroke={st.outline} strokeWidth={3} />
      {k > 0.4 ? <line x1={x} y1={y - r * 0.5} x2={x} y2={y + r * 0.5} stroke={st.outline} strokeWidth={3} /> : null}
    </g>
  );
};
// a row of floor spikes
export const SpikeRow: React.FC<{ x: number; floor: number; n: number }> = ({ x, floor, n }) => {
  const st = useArtStyle();
  return (
    <path
      d={`M ${x} ${floor} ` + Array.from({ length: n }, (_, i) => `L ${x + i * 40 + 20} ${floor - 50} L ${x + i * 40 + 40} ${floor}`).join(" ") + " Z"}
      fill="#D9D3C6"
      stroke={st.outline}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  );
};
// spiky blob enemy (patrols on a loop). Facing left by default.
export const SpikeBlob: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; hitbox?: number; squash?: number }> = ({ x, floor, t, s = 1, facing = -1, hitbox = 0, squash = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const bob = Math.abs(Math.sin(t * 0.3)) * 6;
  return (
    <g transform={`translate(${x} ${floor - bob}) scale(${s * facing} ${s * squash})`} filter={st.propFilter}>
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI + (i / 8) * Math.PI;
        return <path key={i} d={`M ${Math.cos(a - 0.15) * 50} ${-50 + Math.sin(a - 0.15) * 50} L ${Math.cos(a) * 76} ${-50 + Math.sin(a) * 76} L ${Math.cos(a + 0.15) * 50} ${-50 + Math.sin(a + 0.15) * 50} Z`} fill="#F7F3EA" stroke={ink} strokeWidth={3} strokeLinejoin="round" />;
      })}
      <ellipse cx={0} cy={-46} rx={56} ry={48} fill="#7DBB6E" stroke={ink} strokeWidth={3.5} />
      <ellipse cx={0} cy={-46} rx={56} ry={48} fill="url(#hatchLight)" opacity={0.4} />
      <circle cx={18} cy={-56} r={11} fill="#FFFFFF" stroke={ink} strokeWidth={2.5} />
      <circle cx={-8} cy={-56} r={11} fill="#FFFFFF" stroke={ink} strokeWidth={2.5} />
      <circle cx={22} cy={-54} r={4.5} fill={ink} />
      <circle cx={-4} cy={-54} r={4.5} fill={ink} />
      <path d="M -22 -74 L 2 -64 M 34 -74 L 10 -64" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      <path d="M -10 -26 q 14 -10 28 0" stroke={ink} strokeWidth={3} fill="none" />
      <path d="M -40 -4 l -8 6 M 30 -4 l 8 6" stroke={ink} strokeWidth={5} strokeLinecap="round" />
      {hitbox > 0 ? <rect x={-80} y={-130} width={160} height={130} fill="#E8283C" opacity={0.18 * hitbox} stroke="#E8283C" strokeWidth={4} strokeDasharray="10 6" /> : null}
    </g>
  );
};
// the final boss: a big boxy robot with a glowing red visor and an arm cannon. Faces left.
export const RobotBoss: React.FC<{ x: number; floor: number; t: number; s?: number; charge?: number; hurt?: number }> = ({ x, floor, t, s = 1, charge = 0, hurt = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const sway = Math.sin(t * 0.1) * 4;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`} filter={st.propFilter}>
      <rect x={-90} y={-120} width={60} height={120} fill="#B5B0A6" stroke={ink} strokeWidth={4} />
      <rect x={30} y={-120} width={60} height={120} fill="#B5B0A6" stroke={ink} strokeWidth={4} />
      <g transform={`translate(0 ${sway})`}>
        <rect x={-150} y={-420} width={300} height={310} rx={20} fill="#CFCAC0" stroke={ink} strokeWidth={5} />
        <rect x={-150} y={-420} width={300} height={310} rx={20} fill="url(#hatch)" opacity={0.35} />
        <rect x={-110} y={-560} width={220} height={150} rx={16} fill="#CFCAC0" stroke={ink} strokeWidth={5} />
        <rect x={-90} y={-520} width={180} height={50} rx={14} fill="#E8283C" stroke={ink} strokeWidth={4} />
        <Glow id={`visor-${Math.round(x)}`} cx={0} cy={-495} r={140} color="#E8283C" intensity={0.6 + 0.4 * Math.sin(t * 0.2)} />
        <line x1={0} y1={-560} x2={0} y2={-610} stroke={ink} strokeWidth={6} />
        <circle cx={0} cy={-618} r={12} fill="#E8283C" stroke={ink} strokeWidth={3} />
        {[-60, 0, 60].map((bx) => (
          <circle key={bx} cx={bx} cy={-300} r={16} fill="#ECE5D6" stroke={ink} strokeWidth={3} />
        ))}
        {/* cannon arm pointing left */}
        <rect x={-300} y={-330} width={170} height={70} rx={14} fill="#B5B0A6" stroke={ink} strokeWidth={4} />
        <circle cx={-300} cy={-295} r={34} fill="#2A2A2A" stroke={ink} strokeWidth={4} />
        {charge > 0 ? (
          <g>
            <Glow id={`charge-${Math.round(x)}`} cx={-300} cy={-295} r={120 + 80 * charge} color="#FF5A3C" intensity={charge} />
            <circle cx={-300} cy={-295} r={18 + 20 * charge} fill="#FFE14D" stroke={ink} strokeWidth={3} />
          </g>
        ) : null}
        <rect x={130} y={-380} width={60} height={160} rx={14} fill="#B5B0A6" stroke={ink} strokeWidth={4} />
      </g>
      {hurt > 0 ? <rect x={-160} y={-570} width={320} height={460} rx={20} fill="#FFFFFF" opacity={0.6 * hurt} /> : null}
    </g>
  );
};
// checkpoint flag
export const Checkpoint: React.FC<{ x: number; floor: number; t: number; on?: boolean }> = ({ x, floor, t, on = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const w = Math.sin(t * 0.25) * 6;
  return (
    <g>
      <line x1={x} y1={floor} x2={x} y2={floor - 220} stroke={ink} strokeWidth={7} strokeLinecap="round" />
      <path d={`M ${x} ${floor - 218} Q ${x + 50} ${floor - 210 + w} ${x + 100} ${floor - 190} Q ${x + 50} ${floor - 170 - w} ${x} ${floor - 160} Z`} fill={on ? "#D6455D" : "#ECE5D6"} stroke={ink} strokeWidth={3.5} />
      <circle cx={x} cy={floor - 224} r={9} fill="#F2C14E" stroke={ink} strokeWidth={3} />
    </g>
  );
};
// a giant ghostly game controller in the sky (the player's hands are outside the world)
export const SkyController: React.FC<{ x: number; y: number; s?: number; press?: number; opacity?: number }> = ({ x, y, s = 1, press = 0, opacity = 0.7 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <path d="M -260 -40 Q -250 -110 -160 -110 L 160 -110 Q 250 -110 260 -40 L 290 120 Q 300 190 230 190 Q 180 190 150 120 L 120 70 L -120 70 L -150 120 Q -180 190 -230 190 Q -300 190 -290 120 Z" fill="#ECE5D6" stroke={ink} strokeWidth={6} />
      <path d="M -190 -30 h 30 v -30 h 30 v 30 h 30 v 30 h -30 v 30 h -30 v -30 h -30 Z" fill="#B5B0A6" stroke={ink} strokeWidth={4} />
      <circle cx={140} cy={-20} r={26} fill="#B5B0A6" stroke={ink} strokeWidth={4} />
      <circle cx={200} cy={20} r={26 - 6 * press} fill={press > 0.5 ? "#E8283C" : "#B5B0A6"} stroke={ink} strokeWidth={4} />
      <text x={200} y={30} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={28} fill={ink}>
        A
      </text>
    </g>
  );
};
// a speech bubble with text
export const SpeechBubble: React.FC<{ x: number; y: number; text: string; size?: number; tail?: [number, number]; fill?: string; opacity?: number }> = ({ x, y, text, size = 42, tail, fill = "#FBFAF6", opacity = 1 }) => {
  const st = useArtStyle();
  const w = text.length * size * 0.42 + 50;
  const h = size * 1.6;
  return (
    <g opacity={opacity}>
      {tail ? <path d={`M ${x - 20} ${y + h / 2 - 4} L ${tail[0]} ${tail[1]} L ${x + 20} ${y + h / 2 - 4} Z`} fill={fill} stroke={st.outline} strokeWidth={3.5} strokeLinejoin="round" /> : null}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={fill} stroke={st.outline} strokeWidth={3.5} />
      {tail ? <rect x={x - 18} y={y + h / 2 - 8} width={36} height={8} fill={fill} /> : null}
      <text x={x} y={y + size * 0.32} textAnchor="middle" fontFamily="Caveat" fontWeight={600} fontSize={size} fill={st.outline}>
        {text}
      </text>
    </g>
  );
};
// green code showing through a tear in the world
export const CodeLayer: React.FC<{ x: number; y: number; w: number; h: number; t: number; hot?: boolean }> = ({ x, y, w, h, t, hot = false }) => {
  const cols = Math.floor(w / 46);
  const rows = Math.floor(h / 46);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#0E1A12" stroke="#2A2A2A" strokeWidth={4} />
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const v = Math.floor(hash(i * 3.7 + Math.floor(t / 6)) * 256);
        const txt = hot && (i * 7) % 11 === 0 ? "255" : v.toString(2).slice(0, 3);
        return (
          <text key={i} x={x + 12 + c * 46} y={y + 34 + r * 46} fontFamily="monospace" fontSize={22} fill={txt === "255" ? "#FFE14D" : "#59E07A"} opacity={0.4 + 0.6 * hash(i + Math.floor(t / 4))}>
            {txt}
          </text>
        );
      })}
    </g>
  );
};

// ======================= JUNGLE / GORILLAS =======================
type LPt = [number, number];
// a thick furry limb: outline stroke + fur stroke, with a soft elbow/knee bend
const furLimb = (ink: string, fill: string, a: LPt, b: LPt, bend: number, w: number, key?: string) => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend;
  const d = `M ${a[0]} ${a[1]} Q ${cx} ${cy} ${b[0]} ${b[1]}`;
  return (
    <g key={key}>
      <path d={d} stroke={ink} strokeWidth={w + 8} fill="none" strokeLinecap="round" />
      <path d={d} stroke={fill} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={d} stroke="url(#hatchLight)" strokeWidth={w} fill="none" strokeLinecap="round" opacity={0.35} />
    </g>
  );
};

export type GorillaProps = {
  x: number;
  floor: number;
  t: number;
  s?: number;
  facing?: 1 | -1;
  pose?: "walk" | "sit" | "stand";
  walk?: number; // 0..1 knuckle-walking gait
  phase?: number;
  silverback?: boolean; // the big male: crest + silver saddle
  tag?: boolean; // the small metal tag clipped to her ear ("number seven")
  mouthOpen?: number;
  brow?: number; // -1 angry .. 0 calm .. 1 soft/worried
  eyesClosed?: boolean;
  headDown?: number; // 0..1 head lowered (sniffing, grieving)
  headTurn?: number; // degrees, tips the head
  hands?: [LPt | null, LPt | null]; // [far, near] hand targets in LOCAL units (sit/stand)
  chestBeat?: number; // 0..1 (stand): hands drum the chest
  carry?: React.ReactNode; // drawn at the chest (local units), e.g. a baby
  carryAt?: LPt;
  fill?: string;
  roar?: number; // 0..1 big open-mouth roar with teeth
  fierce?: boolean; // bristling fur, heavy V brow, glowing eyes, bared fangs, drool
};
export const GORILLA_FUR = "#68625C";
const GORILLA_FACE = "#A39283";
export const Gorilla: React.FC<GorillaProps> = ({
  x,
  floor,
  t,
  s = 1,
  facing = 1,
  pose = "walk",
  walk = 0,
  phase = 0,
  silverback = false,
  tag = false,
  mouthOpen = 0,
  brow = 0,
  eyesClosed = false,
  headDown = 0,
  headTurn = 0,
  hands,
  chestBeat = 0,
  carry,
  carryAt,
  fill = GORILLA_FUR,
  roar = 0,
  fierce = false,
}) => {
  const st = useArtStyle();
  const ink = st.outline;
  const g = t * 0.2 * walk + phase;
  const sw = Math.sin(g) * 30 * walk;
  const bob = pose === "walk" ? -Math.abs(Math.cos(g)) * 6 * walk : 0;
  const breathe = Math.sin(t * 0.1) * 2;
  const blink = !eyesClosed && Math.floor(t + phase * 37 + 50) % 97 < 3;

  const head = (hx: number, hy: number) => {
    const rot = headDown * 35 + headTurn;
    const mo = Math.max(mouthOpen, roar);
    return (
      <g transform={`rotate(${rot} ${hx - 20} ${hy + 30})`}>
        {silverback ? <path d={`M ${hx - 40} ${hy - 30} Q ${hx - 12} ${hy - 98} ${hx + 18} ${hy - 40} Z`} fill={fill} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" /> : null}
        {fierce ? (
          <path
            d={Array.from({ length: 15 }, (_, i) => {
              const a = Math.PI * (0.95 + (i / 14) * 1.15);
              const r0 = 50;
              const r1 = 78 + (i % 2) * 14;
              const a2 = a + 0.26;
              return `${i ? "L" : "M"} ${hx + Math.cos(a) * r0} ${hy + Math.sin(a) * r0} L ${hx + Math.cos(a + 0.13) * r1} ${hy + Math.sin(a + 0.13) * r1} L ${hx + Math.cos(a2) * r0} ${hy + Math.sin(a2) * r0}`;
            }).join(" ")}
            fill={fill}
            stroke={ink}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        ) : null}
        <ellipse cx={hx} cy={hy} rx={54} ry={58} fill={fill} stroke={ink} strokeWidth={3.5} />
        <ellipse cx={hx} cy={hy} rx={54} ry={58} fill="url(#hatchLight)" opacity={0.35} />
        {/* ear (+ tag) */}
        <circle cx={hx - 22} cy={hy - 2} r={11} fill={GORILLA_FACE} stroke={ink} strokeWidth={3} />
        {tag ? (
          <g>
            <circle cx={hx - 22} cy={hy + 12} r={8} fill="none" stroke="#C4CCD2" strokeWidth={4} />
            <circle cx={hx - 22} cy={hy + 12} r={8} fill="none" stroke={ink} strokeWidth={1.5} />
          </g>
        ) : null}
        {/* face mask */}
        <ellipse cx={hx + 28} cy={hy + 10} rx={32} ry={40} fill={GORILLA_FACE} stroke={ink} strokeWidth={3} />
        {fierce ? (
          <g>
            {/* glowing eye, heavy V brow, wrinkled snout, bared fangs */}
            <circle cx={hx + 36} cy={hy - 2} r={20} fill="#FFB020" opacity={0.45} />
            <path d={`M ${hx + 24} ${hy - 4} Q ${hx + 36} ${hy - 14} ${hx + 48} ${hy - 2} Q ${hx + 36} ${hy + 4} ${hx + 24} ${hy - 4} Z`} fill="#FFE14D" stroke={ink} strokeWidth={2.5} />
            <ellipse cx={hx + 37} cy={hy - 4} rx={2.5} ry={6} fill={ink} />
            <path d={`M ${hx + 2} ${hy - 34} L ${hx + 40} ${hy - 10} L ${hx + 64} ${hy - 26}`} stroke={ink} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M ${hx + 44} ${hy + 2} q 6 -4 12 0 M ${hx + 42} ${hy + 8} q 8 -4 16 0`} stroke={ink} strokeWidth={2.5} fill="none" />
            <ellipse cx={hx + 54} cy={hy + 16} rx={8} ry={5} fill={ink} />
            <path d={`M ${hx + 10} ${hy + 26} Q ${hx + 40} ${hy + 22} ${hx + 70} ${hy + 26} Q ${hx + 66} ${hy + 72 + 20 * roar} ${hx + 40} ${hy + 76 + 20 * roar} Q ${hx + 14} ${hy + 72 + 20 * roar} ${hx + 10} ${hy + 26} Z`} fill="#5A1E22" stroke={ink} strokeWidth={3.5} />
            <path d={`M ${hx + 16} ${hy + 27} l 6 26 l 7 -24 Z M ${hx + 56} ${hy + 25} l 6 26 l 6 -24 Z`} fill="#FBFAF6" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
            <path d={`M ${hx + 30} ${hy + 25} l 4 9 l 4 -9 M ${hx + 40} ${hy + 25} l 4 9 l 4 -9`} fill="#FBFAF6" stroke={ink} strokeWidth={1.5} />
            <path d={`M ${hx + 20} ${hy + 72 + 20 * roar} l 6 -18 l 6 16 Z M ${hx + 50} ${hy + 74 + 20 * roar} l 6 -18 l 6 16 Z`} fill="#FBFAF6" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
            <path d={`M ${hx + 62} ${hy + 50} q 4 24 -2 44`} stroke="#DDEFF7" strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d={`M ${hx + 62} ${hy + 50} q 4 24 -2 44`} stroke={ink} strokeWidth={1.2} fill="none" />
          </g>
        ) : null}
        {/* brow ridge */}
        {fierce ? null : <path d={`M ${hx + 6} ${hy - 16 + brow * 4} Q ${hx + 30} ${hy - 30 - brow * 6 + (brow < 0 ? 8 : 0)} ${hx + 58} ${hy - 14 + (brow < 0 ? 8 : 0)}`} stroke={ink} strokeWidth={9} fill="none" strokeLinecap="round" />}
        {/* eye */}
        {fierce ? null : eyesClosed || blink ? <path d={`M ${hx + 28} ${hy - 4} q 7 5 14 0`} stroke={ink} strokeWidth={3} fill="none" /> : <circle cx={hx + 36} cy={hy - 4} r={5} fill={ink} />}
        {/* nostrils */}
        {fierce ? null : <ellipse cx={hx + 52} cy={hy + 12} rx={6} ry={4} fill={ink} />}
        {/* mouth */}
        {fierce ? null : mo > 0.05 ? (
          <g>
            <path d={`M ${hx + 18 - 6 * roar} ${hy + 28} Q ${hx + 40} ${hy + 30 + (34 + 34 * roar) * mo} ${hx + 60 + 4 * roar} ${hy + 28} Z`} fill="#4A2A2A" stroke={ink} strokeWidth={3} />
            {roar > 0.3 ? <path d={`M ${hx + 26} ${hy + 31} l 5 10 l 5 -10 M ${hx + 46} ${hy + 31} l 5 10 l 5 -10`} fill="#FBFAF6" stroke={ink} strokeWidth={1.5} /> : null}
          </g>
        ) : (
          <path d={`M ${hx + 26} ${hy + 32} q 14 ${-3 + brow * -2} 30 -2`} stroke={ink} strokeWidth={3} fill="none" />
        )}
      </g>
    );
  };

  let body: React.ReactNode;
  if (pose === "walk") {
    const shN: LPt = [80, -200];
    const shF: LPt = [60, -206];
    const hipN: LPt = [-90, -140];
    const hipF: LPt = [-104, -146];
    body = (
      <g>
        <g opacity={0.85}>
          {furLimb(ink, fill, shF, [100 - sw, 0], -18, 40)}
          {furLimb(ink, fill, hipF, [-96 + sw * 0.7, 0], 20, 40)}
        </g>
        <g transform={`translate(0 ${breathe * 0.4})`}>
          <ellipse cx={-20} cy={-175} rx={128} ry={78} transform="rotate(-14 -20 -175)" fill={fill} stroke={ink} strokeWidth={3.5} />
          <circle cx={58} cy={-178} r={70} fill={fill} />
          <path d="M 4 -244 Q 88 -262 124 -190" stroke={ink} strokeWidth={3.5} fill="none" />
          <ellipse cx={-20} cy={-175} rx={128} ry={78} transform="rotate(-14 -20 -175)" fill="url(#hatchLight)" opacity={0.35} />
          {silverback ? <ellipse cx={-50} cy={-228} rx={88} ry={22} transform="rotate(-12 -50 -228)" fill="#CBC6BE" stroke={ink} strokeWidth={2} opacity={0.95} /> : null}
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M ${-110 + i * 30} ${-118 + Math.abs(i - 3) * 3} l -6 12`} stroke={ink} strokeWidth={2} opacity={0.6} />
          ))}
        </g>
        {head(150, -232)}
        {furLimb(ink, fill, hipN, [-80 - sw * 0.7, 0], 20, 44)}
        {furLimb(ink, fill, shN, [118 + sw, 0], -18, 44)}
        <ellipse cx={122 + sw} cy={-8} rx={24} ry={14} fill={fill} stroke={ink} strokeWidth={3} />
        {carry ? <g transform={`translate(${(carryAt ?? [96, -110])[0]} ${(carryAt ?? [96, -110])[1]})`}>{carry}</g> : null}
      </g>
    );
  } else if (pose === "sit") {
    const shN: LPt = [36, -232];
    const shF: LPt = [4, -238];
    const hF = hands?.[0] ?? [74, -26];
    const hN = hands?.[1] ?? [104, -18];
    body = (
      <g>
        {furLimb(ink, fill, shF, hF, -24, 38)}
        <ellipse cx={0} cy={-150 + breathe * 0.3} rx={102} ry={128 + breathe} fill={fill} stroke={ink} strokeWidth={3.5} />
        <ellipse cx={0} cy={-150} rx={102} ry={128} fill="url(#hatchLight)" opacity={0.35} />
        {silverback ? <ellipse cx={-64} cy={-170} rx={26} ry={74} fill="#CBC6BE" stroke={ink} strokeWidth={2} /> : null}
        <ellipse cx={34} cy={-138} rx={40} ry={56} fill={GORILLA_FACE} opacity={0.35} />
        {/* folded legs + big foot */}
        <ellipse cx={78} cy={-12} rx={56} ry={18} fill={GORILLA_FACE} stroke={ink} strokeWidth={3} />
        <path d="M -20 -40 Q 40 -110 96 -34" stroke={ink} strokeWidth={3} fill="none" opacity={0.7} />
        {head(30, -300)}
        {carry ? <g transform={`translate(${(carryAt ?? [60, -150])[0]} ${(carryAt ?? [60, -150])[1]})`}>{carry}</g> : null}
        {furLimb(ink, fill, shN, hN, -24, 42)}
        <circle cx={hN[0]} cy={hN[1]} r={22} fill={GORILLA_FACE} stroke={ink} strokeWidth={3} />
      </g>
    );
  } else {
    const shN: LPt = [26, -320];
    const shF: LPt = [-6, -326];
    const beatA = chestBeat > 0 ? Math.sin(t * 1.4) : 0;
    const hF = hands?.[0] ?? (chestBeat > 0 ? ([60 + 26 * Math.max(0, -beatA), -276] as LPt) : ([40, -150] as LPt));
    const hN = hands?.[1] ?? (chestBeat > 0 ? ([78 + 30 * Math.max(0, beatA), -250] as LPt) : ([70, -140] as LPt));
    body = (
      <g>
        {furLimb(ink, fill, shF, hF, 26, 38)}
        {furLimb(ink, fill, [-24, -120], [-34, 0], 14, 46)}
        {furLimb(ink, fill, [24, -120], [36, 0], -14, 46)}
        <ellipse cx={0} cy={-230 + breathe * 0.3} rx={96} ry={130 + breathe} fill={fill} stroke={ink} strokeWidth={3.5} />
        <ellipse cx={0} cy={-230} rx={96} ry={130} fill="url(#hatchLight)" opacity={0.35} />
        <ellipse cx={40} cy={-250} rx={44} ry={60} fill={GORILLA_FACE} opacity={0.4} />
        {head(26, -392)}
        {carry ? <g transform={`translate(${(carryAt ?? [60, -230])[0]} ${(carryAt ?? [60, -230])[1]})`}>{carry}</g> : null}
        {furLimb(ink, fill, shN, hN, 26, 42)}
        <circle cx={hN[0]} cy={hN[1]} r={22} fill={GORILLA_FACE} stroke={ink} strokeWidth={3} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${floor + bob}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {body}
    </g>
  );
};

// A leopard, side-on. Origin = floor under its middle. crouch lowers it to stalk; eyesGlow for night.
export const Leopard: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; crouch?: number; run?: number; eyesGlow?: boolean; snarl?: boolean }> = ({ x, floor, t, s = 1, facing = 1, crouch = 0, run = 0, eyesGlow = false, snarl = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#E9DCC0";
  const g = t * 0.6 * run;
  const sw = 36 * run;
  const by = -118 + 40 * crouch;
  const leg = (hx: number, a: number) => {
    const rad = (a * Math.PI) / 180;
    const len = -by - 6;
    const fx = hx + Math.sin(rad) * len;
    const d = `M ${hx} ${by + 14} Q ${hx + Math.sin(rad) * len * 0.5 - 10} ${by + 14 + len * 0.55} ${fx} ${-4}`;
    return (
      <g>
        <path d={d} stroke={ink} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={d} stroke={fill} strokeWidth={15} fill="none" strokeLinecap="round" />
      </g>
    );
  };
  const spots = Array.from({ length: 18 }, (_, i) => [-100 + (i % 6) * 38 + (Math.floor(i / 6) % 2) * 16, by - 22 + Math.floor(i / 6) * 18] as LPt);
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <g opacity={0.85}>
        {leg(-80, -Math.sin(g + 1.2) * sw)}
        {leg(90, Math.sin(g + 1.5) * sw)}
      </g>
      <path d={`M -118 ${by - 6} Q -210 ${by + 10} -236 ${by + 70} Q -250 ${by + 96} -222 ${by + 100}`} stroke={ink} strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d={`M -118 ${by - 6} Q -210 ${by + 10} -236 ${by + 70} Q -250 ${by + 96} -222 ${by + 100}`} stroke={fill} strokeWidth={13} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={by} rx={128} ry={40} fill={fill} stroke={ink} strokeWidth={3.5} />
      {spots.map(([sx, sy], i) => (
        <circle key={i} cx={sx} cy={sy} r={7} fill="none" stroke={ink} strokeWidth={3} strokeDasharray="10 5" />
      ))}
      {leg(-60, Math.sin(g) * sw)}
      {leg(108, -Math.sin(g + 0.4) * sw)}
      {/* head */}
      <g transform={`translate(138 ${by - 22 + 20 * crouch})`}>
        <path d="M -24 -30 l -6 -22 l 18 12 Z M 12 -34 l 4 -22 l 12 18 Z" fill={fill} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={0} cy={0} r={38} fill={fill} stroke={ink} strokeWidth={3.5} />
        <ellipse cx={30} cy={12} rx={20} ry={14} fill="#F7F3EA" stroke={ink} strokeWidth={2.5} />
        <path d="M 46 6 l -8 0 l 4 6 Z" fill={ink} />
        {eyesGlow ? <circle cx={16} cy={-10} r={14} fill="#F2C14E" opacity={0.45} /> : null}
        <path d={`M 8 -10 q 8 ${snarl ? 4 : -4} 16 0`} stroke={ink} strokeWidth={2} fill={eyesGlow ? "#F2C14E" : "#FBFAF6"} />
        <circle cx={17} cy={-10} r={3} fill={ink} />
        {snarl ? (
          <g>
            <path d="M 16 22 Q 32 36 48 22 Z" fill="#4A2A2A" stroke={ink} strokeWidth={2.5} />
            <path d="M 22 23 l 3 9 l 3 -9 M 38 23 l 3 9 l 3 -9" fill="#FBFAF6" stroke={ink} strokeWidth={1.2} />
          </g>
        ) : (
          <path d="M 20 24 q 10 4 22 -2" stroke={ink} strokeWidth={2.5} fill="none" />
        )}
        {[-16, -6, 4].map((sy, i) => (
          <circle key={i} cx={-14 + i * 8} cy={sy - 6} r={4} fill="none" stroke={ink} strokeWidth={2} />
        ))}
      </g>
    </g>
  );
};

// The misty mountain jungle (cloud forest). Characters stand on floorY. Draw <JungleFront> after them for big leaves.
export const Jungle: React.FC<{ t: number; scroll?: number; night?: number; rain?: number; mist?: number; dry?: number; floorY?: number; trees?: number }> = ({ t, scroll = 0, night = 0, rain = 0, mist = 0.6, dry = 0, floorY = GROUND, trees = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const far = -scroll * 0.12;
  const mid = (((-scroll * 0.5) % 400) + 400) % 400;
  const near = (((-scroll) % 520) + 520) % 520;
  const leafy = dry > 0 ? "#E2D6B4" : "#D3E0C2";
  return (
    <g>
      <rect width={W} height={H} fill={dry > 0 ? "#F2E9D2" : "#E9F0E2"} opacity={0.75} />
      {/* far volcanoes */}
      <g transform={`translate(${far} 0)`}>
        {[-1, 0, 1, 2].map((r) => (
          <g key={r}>
            <path d={`M ${r * 1300 + 100} ${floorY} L ${r * 1300 + 520} ${floorY - 560} L ${r * 1300 + 600} ${floorY - 560} L ${r * 1300 + 1000} ${floorY} Z`} fill="#F3F4EE" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
            <path d={`M ${r * 1300 + 100} ${floorY} L ${r * 1300 + 520} ${floorY - 560} L ${r * 1300 + 600} ${floorY - 560} L ${r * 1300 + 1000} ${floorY} Z`} fill="url(#hatchLight)" opacity={0.3} />
          </g>
        ))}
      </g>
      <rect x={0} y={floorY - 420} width={W} height={260} fill="#FBFAF6" opacity={0.55 * mist} />
      {/* mid trees: trunks + canopy blobs + hanging vines */}
      {trees > 0 ? (
        <g transform={`translate(${mid - 400} 0)`}>
          {Array.from({ length: 7 }, (_, i) => {
            const tx = i * 400 + (i % 2) * 70;
            const w = 44 + (i % 3) * 10;
            return (
              <g key={i}>
                <path d={`M ${tx - w / 2} ${floorY} Q ${tx - w / 2 + 8} ${floorY - 300} ${tx - w / 2 + 4} 0 L ${tx + w / 2 + 4} 0 Q ${tx + w / 2 + 8} ${floorY - 300} ${tx + w / 2} ${floorY} Z`} fill="#ECE5D6" stroke={ink} strokeWidth={3} />
                <path d={`M ${tx - w / 2} ${floorY} Q ${tx - w / 2 + 8} ${floorY - 300} ${tx - w / 2 + 4} 0 L ${tx + w / 2 + 4} 0 Q ${tx + w / 2 + 8} ${floorY - 300} ${tx + w / 2} ${floorY} Z`} fill="url(#hatch)" opacity={0.35} />
                {[0, 1, 2, 3, 4].map((k) => (
                  <circle key={k} cx={tx - 140 + k * 70} cy={60 + ((k * 37 + i * 11) % 70)} r={78 + ((k + i) % 3) * 14} fill={leafy} stroke={ink} strokeWidth={3} />
                ))}
                {[0, 1, 2, 3, 4].map((k) => (
                  <circle key={`h${k}`} cx={tx - 140 + k * 70} cy={60 + ((k * 37 + i * 11) % 70)} r={78 + ((k + i) % 3) * 14} fill="url(#hatchLight)" opacity={0.35} />
                ))}
                {[0, 1].map((k) => {
                  const vx = tx + 90 + k * 60;
                  const len = 260 + ((i + k) % 3) * 80;
                  const swy = Math.sin(t * 0.04 + i + k) * 8;
                  return (
                    <g key={`v${k}`}>
                      <path d={`M ${vx} 100 Q ${vx + swy} ${100 + len / 2} ${vx + swy * 1.5} ${100 + len}`} stroke={ink} strokeWidth={3} fill="none" />
                      {[0.3, 0.55, 0.8].map((q) => (
                        <path key={q} d={`M ${vx + swy * q} ${100 + len * q} q 14 -4 20 8`} stroke={ink} strokeWidth={2.5} fill={leafy} />
                      ))}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>
      ) : null}
      {/* ground */}
      <rect x={0} y={floorY} width={W} height={H - floorY} fill={dry > 0 ? "#E9DFC6" : "#E3E8D3"} />
      <line x1={0} y1={floorY} x2={W} y2={floorY} stroke={ink} strokeWidth={3} />
      <g transform={`translate(${near - 520} 0)`}>
        {Array.from({ length: 6 }, (_, i) => {
          const fx = i * 520 + 60;
          return (
            <g key={i}>
              {[-1, 1].map((dir) => (
                <g key={dir}>
                  <path d={`M ${fx} ${floorY + 4} Q ${fx + dir * 40} ${floorY - 90} ${fx + dir * 120} ${floorY - 70}`} stroke={ink} strokeWidth={3} fill="none" />
                  {[0.3, 0.5, 0.7, 0.9].map((q) => (
                    <path key={q} d={`M ${fx + dir * 120 * q} ${floorY - 70 * q - 20 * Math.sin(q * 3)} l ${dir * 10} -18`} stroke={ink} strokeWidth={2.5} />
                  ))}
                </g>
              ))}
              <path d={`M ${fx + 200} ${floorY + 50} q 30 -8 60 0 M ${fx + 330} ${floorY + 100} q 30 -8 60 0`} stroke={ink} strokeWidth={2} fill="none" opacity={0.4} />
            </g>
          );
        })}
      </g>
      {night > 0 ? (
        <g>
          <rect width={W} height={H} fill="#0F1A16" opacity={0.8 * night} />
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={hash(i * 3.3) * W + Math.sin(t * 0.03 + i) * 30} cy={200 + hash(i * 5.1) * 600 + Math.cos(t * 0.04 + i) * 20} r={4} fill="#F2C14E" opacity={night * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.08 + i)))} />
          ))}
        </g>
      ) : null}
      {rain > 0 ? (
        <g opacity={rain}>
          <rect width={W} height={H} fill="#5A6670" opacity={0.25} />
          {Array.from({ length: 90 }, (_, i) => {
            const rx = (hash(i * 7.1) * (W + 200) + t * 6) % (W + 200) - 100;
            const ry = (hash(i * 2.7) * H + t * 38) % H;
            return <line key={i} x1={rx} y1={ry} x2={rx - 10} y2={ry + 42} stroke={ink} strokeWidth={2} opacity={0.5} />;
          })}
        </g>
      ) : null}
    </g>
  );
};
// big foreground leaves in the bottom corners (draw after the characters)
export const JungleFront: React.FC<{ t: number; floorY?: number; side?: "both" | "left" | "right" }> = ({ t, floorY = GROUND, side = "both" }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const leaf = (x: number, y: number, a: number, k: number) => (
    <g key={`${x}-${a}`} transform={`translate(${x} ${y}) rotate(${a + Math.sin(t * 0.05 + x) * 3}) scale(${k})`}>
      <path d="M 0 0 Q 80 -60 220 -20 Q 90 40 0 0 Z" fill="#D3E0C2" stroke={ink} strokeWidth={3.5} />
      <path d="M 0 0 Q 80 -60 220 -20 Q 90 40 0 0 Z" fill="url(#hatchLight)" opacity={0.4} />
      <path d="M 6 0 Q 110 -16 214 -20" stroke={ink} strokeWidth={2} fill="none" />
    </g>
  );
  return (
    <g filter={st.propFilter}>
      {side !== "right" ? [leaf(-40, floorY + 120, -30, 1.1), leaf(-60, floorY + 60, -60, 0.9)] : null}
      {side !== "left" ? [leaf(W + 40, floorY + 120, -150, 1.1), leaf(W + 60, floorY + 60, -120, 0.9)] : null}
    </g>
  );
};

// a woven reed basket (side view). Origin = bottom centre.
export const ReedBasket: React.FC<{ x: number; y: number; s?: number; rot?: number; cloth?: boolean; rotten?: number }> = ({ x, y, s = 1, rot = 0, cloth = true, rotten = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = rotten > 0 ? "#CFC6B2" : "#E4CC9A";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter={st.propFilter}>
      {cloth ? <path d="M -80 -62 Q -40 -100 0 -76 Q 40 -104 84 -60 Z" fill="#D6455D" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" /> : null}
      <path d={`M -110 -60 Q -100 0 0 0 Q 100 0 110 -60 Z`} fill={fill} stroke={ink} strokeWidth={4} />
      {[-70, -35, 0, 35, 70].map((bx) => (
        <path key={bx} d={`M ${bx} -60 L ${bx * 0.8} -4`} stroke={ink} strokeWidth={2} opacity={0.6} />
      ))}
      <path d="M -104 -40 Q 0 -30 104 -40 M -94 -20 Q 0 -10 94 -20" stroke={ink} strokeWidth={2} fill="none" opacity={0.6} />
      <ellipse cx={0} cy={-60} rx={110} ry={12} fill="none" stroke={ink} strokeWidth={4} />
      {rotten > 0 ? <path d="M -40 -40 l 20 10 l -6 16 M 50 -30 l -14 14" stroke={ink} strokeWidth={3} fill="none" /> : null}
    </g>
  );
};

// a poacher's wire snare: a bent sapling held down by a wire noose. broken = pulled apart.
export const Snare: React.FC<{ x: number; floor: number; s?: number; broken?: number; t?: number }> = ({ x, floor, s = 1, broken = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const bend = 1 - broken;
  const tipX = 40 + 140 * bend;
  const tipY = -260 + 200 * bend;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`} filter={st.propFilter}>
      <path d={`M 0 0 Q ${10 + 20 * bend} ${-200 + 40 * bend} ${tipX} ${tipY}`} stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M 0 0 Q ${10 + 20 * bend} ${-200 + 40 * bend} ${tipX} ${tipY}`} stroke="#ECE5D6" strokeWidth={8} fill="none" strokeLinecap="round" />
      {broken < 0.5 ? (
        <g>
          <path d={`M ${tipX} ${tipY} L ${tipX + 10} -14`} stroke="#8A9096" strokeWidth={3} />
          <ellipse cx={tipX + 10} cy={-8} rx={44} ry={10} fill="none" stroke="#8A9096" strokeWidth={4} />
          <ellipse cx={tipX + 10} cy={-8} rx={44} ry={10} fill="none" stroke={ink} strokeWidth={1} />
        </g>
      ) : (
        <path d="M 60 -6 q 20 -20 40 0 q 20 20 40 0 q 10 -14 24 -4" stroke="#8A9096" strokeWidth={4} fill="none" />
      )}
    </g>
  );
};

// a camera trap strapped to a tree trunk (draw over a trunk). flash 0..1 fires its flash.
export const CameraTrap: React.FC<{ x: number; y: number; s?: number; flash?: number }> = ({ x, y, s = 1, flash = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={st.propFilter}>
      {flash > 0 ? <circle cx={0} cy={-20} r={120 * flash} fill="#FFF6C8" opacity={0.6 * flash} /> : null}
      <rect x={-60} y={-14} width={120} height={14} fill="#3E3A36" stroke={ink} strokeWidth={2} />
      <rect x={-44} y={-70} width={88} height={110} rx={12} fill="#8C8A6A" stroke={ink} strokeWidth={4} />
      <rect x={-44} y={-70} width={88} height={110} rx={12} fill="url(#hatchLight)" opacity={0.4} />
      <circle cx={0} cy={-26} r={20} fill="#2A2A2A" stroke={ink} strokeWidth={3} />
      <circle cx={6} cy={-32} r={5} fill="#FBFAF6" />
      <circle cx={-24} cy={18} r={6} fill={flash > 0 ? "#E8283C" : "#5A2A2A"} stroke={ink} strokeWidth={2} />
      <rect x={6} y={10} width={28} height={16} fill="#FBFAF6" stroke={ink} strokeWidth={2} />
    </g>
  );
};

// a gorilla night nest: a bowl of bent branches. Origin = floor centre.
export const Nest: React.FC<{ x: number; floor: number; s?: number; built?: number }> = ({ x, floor, s = 1, built = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const n = Math.round(18 * built);
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`} filter={st.propFilter}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / 18) * Math.PI;
        const bx = -Math.cos(a) * 150;
        const by = -Math.sin(a) * 40 - 30;
        return (
          <g key={i}>
            <path d={`M ${bx} 0 Q ${bx * 0.6} ${by - 40} ${-bx * 0.3} ${by}`} stroke={ink} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d={`M ${bx} 0 Q ${bx * 0.6} ${by - 40} ${-bx * 0.3} ${by}`} stroke="#ECE5D6" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d={`M ${bx * 0.6} ${by - 20} q 16 -14 30 -4 q -14 14 -30 4 Z`} fill="#D3E0C2" stroke={ink} strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

// a termite mound. Origin = floor centre.
export const TermiteMound: React.FC<{ x: number; floor: number; s?: number }> = ({ x, floor, s = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const d = "M -120 0 Q -110 -120 -60 -180 Q -40 -280 0 -300 Q 30 -250 50 -200 Q 110 -140 120 0 Z";
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`} filter={st.propFilter}>
      <path d={d} fill="#D9C7A6" stroke={ink} strokeWidth={4} />
      <path d={d} fill="url(#hatch)" opacity={0.4} />
      <circle cx={-30} cy={-120} r={10} fill="#2A2A2A" />
      <circle cx={30} cy={-60} r={8} fill="#2A2A2A" />
    </g>
  );
};

// ======================= SAVANNA / LIONS =======================
export type LionProps = {
  x: number;
  floor: number;
  t: number;
  s?: number;
  facing?: 1 | -1;
  mane?: boolean; // adult male
  cub?: boolean; // bigger head, faint spots
  walk?: number; // 0..1
  run?: number; // 0..1
  phase?: number;
  lie?: boolean; // lying down, head up (sphinx)
  sleep?: boolean; // lying flat, head down on the paws, eyes shut
  headDown?: number; // 0..1 (eating, sniffing)
  roar?: number; // 0..1 head up, jaws wide
  fierce?: boolean; // snarl: wrinkled muzzle, fangs, glowing slit eyes
  eyesClosed?: boolean;
  eyesGlow?: boolean;
  wounded?: boolean; // scratches + a limp
  carry?: React.ReactNode; // drawn at the mouth (local 0,0 = jaws)
  fill?: string;
};
export const LION_FUR = "#E3CB9A";
const LION_MANE = "#B98C52";
export const Lion: React.FC<LionProps> = ({ x, floor, t, s = 1, facing = 1, mane = false, cub = false, walk = 0, run = 0, phase = 0, lie = false, sleep = false, headDown = 0, roar = 0, fierce = false, eyesClosed = false, eyesGlow = false, wounded = false, carry, fill = LION_FUR }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const g = t * (0.5 * run + 0.2 * walk) + phase;
  const sw = 34 * run + 16 * walk;
  const bob = lie || sleep ? 0 : -Math.abs(Math.sin(g)) * 10 * run;
  const breathe = Math.sin(t * 0.1 + phase) * (sleep ? 3 : 1.2);
  const down = lie || sleep;
  const bodyY = down ? -56 : -150;
  const blink = Math.floor(t + phase * 31 + 40) % 89 < 3;
  const limp = wounded && !down ? Math.max(0, Math.sin(g)) * 6 : 0;
  const leg = (hx: number, a: number, k: number, w = 26) => {
    const hy = bodyY + 26;
    const rad = (a * Math.PI) / 180;
    const len = -hy;
    const kx = hx + Math.sin(rad) * len * 0.5 + 8 * k;
    const ky = hy + len * 0.5;
    const fx = hx + Math.sin(rad) * len;
    const fy = Math.min(0, hy + Math.cos(rad) * len) - bob;
    const d = `M ${hx} ${hy} Q ${kx} ${ky} ${fx} ${fy}`;
    return (
      <g>
        <path d={d} stroke={ink} strokeWidth={w + 8} fill="none" strokeLinecap="round" />
        <path d={d} stroke={fill} strokeWidth={w} fill="none" strokeLinecap="round" />
        <ellipse cx={fx + 8} cy={fy - 6} rx={18} ry={10} fill={fill} stroke={ink} strokeWidth={3} />
      </g>
    );
  };
  // head position
  const hx = down ? 170 : 172;
  const hy = sleep ? -40 : down ? -118 : -205 + 40 * headDown;
  const headRot = -28 * roar + 30 * headDown + (sleep ? 10 : 0);
  const hk = cub ? 1.3 : 1;
  const glow = eyesGlow || fierce;
  const mo = Math.max(roar, fierce ? 0.45 : 0);
  const tailA = Math.sin(t * 0.08 + phase) * 8;
  const head = (
    <g transform={`translate(${hx} ${hy}) rotate(${headRot}) scale(${hk})`}>
      {mane ? (
        <path
          d={Array.from({ length: 22 }, (_, i) => {
            const a = (i / 22) * Math.PI * 2;
            const r0 = 70;
            const r1 = 96 + (i % 2) * 12 + (fierce ? 10 : 0);
            const a2 = a + (Math.PI * 2) / 22;
            return `${i ? "L" : "M"} ${-14 + Math.cos(a) * r0} ${Math.sin(a) * r0} L ${-14 + Math.cos(a + 0.14) * r1} ${Math.sin(a + 0.14) * r1} L ${-14 + Math.cos(a2) * r0} ${Math.sin(a2) * r0}`;
          }).join(" ") + " Z"}
          fill={LION_MANE}
          stroke={ink}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
      ) : null}
      {mane ? <circle cx={-14} cy={0} r={72} fill={LION_MANE} /> : null}
      {mane ? <circle cx={-14} cy={0} r={72} fill="url(#hatch)" opacity={0.35} /> : null}
      {/* ear */}
      <circle cx={-22} cy={-38} r={15} fill={fill} stroke={ink} strokeWidth={3} />
      <circle cx={-22} cy={-38} r={7} fill="#5A4636" opacity={0.6} />
      <ellipse cx={0} cy={0} rx={50} ry={44} fill={fill} stroke={ink} strokeWidth={3.5} />
      <ellipse cx={0} cy={0} rx={50} ry={44} fill="url(#hatchLight)" opacity={0.3} />
      {/* muzzle */}
      <ellipse cx={40} cy={14} rx={30} ry={22} fill="#F2E4C4" stroke={ink} strokeWidth={3} />
      <path d="M 62 2 L 52 2 L 57 10 Z" fill="#5A3A30" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
      {/* eye */}
      {glow ? <circle cx={22} cy={-12} r={14} fill="#FFB020" opacity={0.45} /> : null}
      {eyesClosed || sleep || (blink && !glow) ? (
        <path d="M 14 -12 q 8 5 16 0" stroke={ink} strokeWidth={3} fill="none" />
      ) : glow ? (
        <g>
          <path d="M 12 -12 Q 22 -20 32 -11 Q 22 -6 12 -12 Z" fill="#FFE14D" stroke={ink} strokeWidth={2.5} />
          <ellipse cx={22} cy={-12} rx={2} ry={5} fill={ink} />
        </g>
      ) : (
        <circle cx={22} cy={-12} r={5} fill={ink} />
      )}
      {fierce ? <path d="M 6 -26 L 26 -18 L 40 -26" stroke={ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M 12 -24 q 10 -5 20 0" stroke={ink} strokeWidth={3} fill="none" />}
      {fierce ? <path d="M 40 -4 q 6 -3 12 0 M 38 2 q 7 -3 14 0" stroke={ink} strokeWidth={2} fill="none" /> : null}
      {/* mouth */}
      {mo > 0.05 ? (
        <g>
          <path d={`M 24 26 Q 46 ${26 + 44 * mo} 66 22 L 60 20 Q 44 22 24 26 Z`} fill="#5A1E22" stroke={ink} strokeWidth={3} />
          <path d="M 30 25 l 4 14 l 4 -13 M 54 22 l 4 14 l 4 -14" fill="#FBFAF6" stroke={ink} strokeWidth={1.5} />
          {mo > 0.4 ? <path d={`M 34 ${24 + 38 * mo} l 4 -12 l 4 12 M 52 ${22 + 38 * mo} l 4 -12 l 4 12`} fill="#FBFAF6" stroke={ink} strokeWidth={1.5} /> : null}
        </g>
      ) : (
        <path d="M 56 12 q -4 14 -16 14 M 56 12 q 2 14 12 12" stroke={ink} strokeWidth={2.5} fill="none" />
      )}
      {carry ? <g transform="translate(56 34)">{carry}</g> : null}
      {cub ? [0, 1, 2].map((i) => <circle key={i} cx={-20 + i * 12} cy={18 + (i % 2) * 6} r={3} fill={ink} opacity={0.25} />) : null}
    </g>
  );
  let body: React.ReactNode;
  if (down) {
    body = (
      <g>
        {/* tail */}
        <path d={`M -130 ${bodyY + 6} Q -200 ${bodyY + 40} -250 ${-8 + tailA}`} stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={`M -130 ${bodyY + 6} Q -200 ${bodyY + 40} -250 ${-8 + tailA}`} stroke={fill} strokeWidth={8} fill="none" strokeLinecap="round" />
        <ellipse cx={-256} cy={-8 + tailA} rx={16} ry={11} fill="#7A5A3A" stroke={ink} strokeWidth={2.5} />
        <ellipse cx={0} cy={bodyY + breathe * 0.4} rx={150} ry={50 + breathe} fill={fill} stroke={ink} strokeWidth={3.5} />
        <ellipse cx={0} cy={bodyY} rx={150} ry={50} fill="url(#hatchLight)" opacity={0.3} />
        <ellipse cx={-90} cy={-40} rx={56} ry={40} fill={fill} stroke={ink} strokeWidth={3} />
        {/* front paws forward */}
        <path d={`M 90 -40 L 200 -12`} stroke={ink} strokeWidth={30} strokeLinecap="round" />
        <path d={`M 90 -40 L 200 -12`} stroke={fill} strokeWidth={22} strokeLinecap="round" />
        {mane ? <ellipse cx={110} cy={-80} rx={70} ry={60} fill={LION_MANE} stroke={ink} strokeWidth={3} /> : null}
        {head}
      </g>
    );
  } else {
    body = (
      <g>
        <g opacity={0.85}>
          {leg(-80, -Math.sin(g + 1.3) * sw, -1)}
          {leg(96, Math.sin(g + 1.6) * sw, 1)}
        </g>
        <g transform={`rotate(${tailA} -130 ${bodyY - 10})`}>
          <path d={`M -130 ${bodyY - 10} Q -200 ${bodyY - 4} -230 ${bodyY + 90}`} stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M -130 ${bodyY - 10} Q -200 ${bodyY - 4} -230 ${bodyY + 90}`} stroke={fill} strokeWidth={8} fill="none" strokeLinecap="round" />
          <ellipse cx={-232} cy={bodyY + 98} rx={12} ry={17} fill="#7A5A3A" stroke={ink} strokeWidth={2.5} />
        </g>
        <ellipse cx={0} cy={bodyY + breathe * 0.4 + limp} rx={140} ry={54 + breathe} fill={fill} stroke={ink} strokeWidth={3.5} />
        <ellipse cx={0} cy={bodyY + limp} rx={140} ry={54} fill="url(#hatchLight)" opacity={0.3} />
        {mane ? <path d={`M 60 ${bodyY - 40} Q 170 ${bodyY - 110} 190 ${bodyY - 20} Q 170 ${bodyY + 60} 90 ${bodyY + 40} Z`} fill={LION_MANE} stroke={ink} strokeWidth={3} /> : null}
        {wounded ? <path d={`M -30 ${bodyY - 30} l 30 28 M -14 ${bodyY - 36} l 30 28 M 2 ${bodyY - 40} l 30 28`} stroke="#B8484E" strokeWidth={4} strokeLinecap="round" /> : null}
        {leg(-60, Math.sin(g) * sw, -1)}
        {leg(116, -Math.sin(g + 0.4) * sw, 1)}
        {head}
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${floor + bob}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {body}
    </g>
  );
};

// A spotted hyena, side-on (sloping back, round ears). Origin = floor centre.
export const Hyena: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; run?: number; phase?: number; cower?: number; laugh?: number; eyesGlow?: boolean }> = ({ x, floor, t, s = 1, facing = 1, run = 0, phase = 0, cower = 0, laugh = 0, eyesGlow = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#C9BBA0";
  const g = t * 0.5 * run + phase;
  const sw = 30 * run;
  const leg = (hx: number, hy: number, a: number) => {
    const rad = (a * Math.PI) / 180;
    const len = -hy;
    const fx = hx + Math.sin(rad) * len;
    const d = `M ${hx} ${hy} Q ${hx + Math.sin(rad) * len * 0.5 + 6} ${hy + len * 0.5} ${fx} 0`;
    return (
      <g>
        <path d={d} stroke={ink} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={d} stroke={fill} strokeWidth={15} fill="none" strokeLinecap="round" />
      </g>
    );
  };
  const tilt = -14 + 10 * cower;
  const lo = 30 * cower;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <g opacity={0.85}>
        {leg(-70, -110 + lo, -Math.sin(g + 1.2) * sw)}
        {leg(70, -140 + lo, Math.sin(g + 1.5) * sw)}
      </g>
      <path d={`M -105 ${-128 + lo} q -40 20 -36 70`} stroke={ink} strokeWidth={10} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${tilt} 0 ${-140 + lo})`}>
        <ellipse cx={0} cy={-140 + lo} rx={118} ry={46} fill={fill} stroke={ink} strokeWidth={3.5} />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={-80 + (i % 6) * 32} cy={-150 + lo + Math.floor(i / 6) * 22} r={6} fill="#5A4A3A" opacity={0.7} />
        ))}
        <path d={`M 30 ${-184 + lo} l 8 -14 l 8 12 l 8 -14 l 8 12 l 8 -12`} stroke={ink} strokeWidth={3} fill="none" />
      </g>
      {leg(-50, -110 + lo, Math.sin(g) * sw)}
      {leg(90, -150 + lo, -Math.sin(g + 0.4) * sw)}
      <g transform={`translate(130 ${-176 + lo + 30 * cower})`}>
        <circle cx={-10} cy={-34} r={14} fill={fill} stroke={ink} strokeWidth={3} />
        <ellipse cx={0} cy={0} rx={40} ry={34} fill={fill} stroke={ink} strokeWidth={3.5} />
        <path d={`M 20 -6 L 70 6 Q 74 18 62 ${22 + 12 * laugh} L 22 ${22 + 8 * laugh} Z`} fill="#3E342C" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        {laugh > 0.2 ? <path d={`M 30 ${14 + 4 * laugh} l 4 8 l 4 -8 M 46 ${14 + 6 * laugh} l 4 8 l 4 -8`} fill="#FBFAF6" stroke={ink} strokeWidth={1.2} /> : null}
        {eyesGlow ? <circle cx={12} cy={-10} r={11} fill="#F2C14E" opacity={0.5} /> : null}
        <circle cx={12} cy={-10} r={4.5} fill={eyesGlow ? "#F2C14E" : ink} stroke={ink} strokeWidth={1} />
      </g>
    </g>
  );
};

// a flat-topped acacia tree. Origin = floor at the trunk.
export const Acacia: React.FC<{ x: number; floor: number; s?: number; dry?: number }> = ({ x, floor, s = 1, dry = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const leaf = dry > 0 ? "#D9CFAE" : "#CDD8B0";
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`} filter={st.propFilter}>
      <path d="M -14 0 Q -6 -150 -20 -260 L 20 -260 Q 8 -150 14 0 Z" fill="#ECE5D6" stroke={ink} strokeWidth={3.5} />
      <path d="M -10 -200 Q -80 -240 -150 -300 M 10 -220 Q 90 -260 170 -310 M 0 -250 L 0 -320" stroke={ink} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M -260 -300 Q -250 -360 -120 -370 Q 0 -400 140 -372 Q 270 -362 270 -306 Q 140 -286 0 -296 Q -140 -284 -260 -300 Z" fill={leaf} stroke={ink} strokeWidth={3.5} />
      <path d="M -260 -300 Q -250 -360 -120 -370 Q 0 -400 140 -372 Q 270 -362 270 -306 Q 140 -286 0 -296 Q -140 -284 -260 -300 Z" fill="url(#hatchLight)" opacity={0.4} />
    </g>
  );
};

// the African savanna. Characters stand on floorY.
export const Savanna: React.FC<{ t: number; scroll?: number; night?: number; dusk?: number; dry?: number; heat?: number; floorY?: number; trees?: number; sun?: boolean; moon?: boolean }> = ({ t, scroll = 0, night = 0, dusk = 0, dry = 0, heat = 0, floorY = GROUND, trees = 1, sun = true, moon = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const far = (((-scroll * 0.15) % 1400) + 1400) % 1400;
  const mid = (((-scroll * 0.45) % 900) + 900) % 900;
  const near = (((-scroll) % 300) + 300) % 300;
  const ground = dry > 0 ? "#EBDDBC" : "#E7DFC0";
  return (
    <g>
      <rect width={W} height={H} fill={dusk > 0 ? "#F6DDB8" : "#F7EBD2"} opacity={0.7} />
      {dusk > 0 ? <rect width={W} height={floorY} fill="#F2A65A" opacity={0.25 * dusk} /> : null}
      {sun && night < 0.5 ? <Glow id="sav-sun" cx={1600} cy={200} r={360} color="#F2B33D" intensity={0.55 * (1 - night)} /> : null}
      {sun && night < 0.5 ? <circle cx={1600} cy={200} r={60} fill="#F2C14E" stroke={ink} strokeWidth={3} /> : null}
      {/* far hills */}
      <g transform={`translate(${far - 1400} 0)`}>
        {[0, 1, 2].map((r) => (
          <path key={r} d={`M ${r * 1400} ${floorY} Q ${r * 1400 + 300} ${floorY - 130} ${r * 1400 + 620} ${floorY - 60} Q ${r * 1400 + 900} ${floorY - 190} ${r * 1400 + 1400} ${floorY} Z`} fill="#F1E8D2" stroke={ink} strokeWidth={3} />
        ))}
      </g>
      {/* mid acacias */}
      {trees > 0 ? (
        <g transform={`translate(${mid - 900} 0)`}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} opacity={0.8}>
              <Acacia x={i * 900 + 250} floor={floorY} s={0.55} dry={dry} />
            </g>
          ))}
        </g>
      ) : null}
      {/* ground */}
      <rect x={0} y={floorY} width={W} height={H - floorY} fill={ground} />
      <line x1={0} y1={floorY} x2={W} y2={floorY} stroke={ink} strokeWidth={3} />
      {/* grass tufts */}
      <g transform={`translate(${near - 300} 0)`}>
        {Array.from({ length: 9 }, (_, i) => {
          const gx = i * 300 + 40;
          const sway = Math.sin(t * 0.06 + i) * 5;
          return (
            <g key={i}>
              {[-14, -4, 6, 16].map((o) => (
                <path key={o} d={`M ${gx + o} ${floorY + 4} q ${o * 0.6 + sway} -40 ${o * 1.4 + sway * 1.6} -70`} stroke={ink} strokeWidth={2.5} fill="none" />
              ))}
              <path d={`M ${gx + 120} ${floorY + 60} q 30 -8 60 0`} stroke={ink} strokeWidth={2} fill="none" opacity={0.4} />
            </g>
          );
        })}
      </g>
      {dry > 0
        ? Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${i * 260 + 60} ${floorY + 40 + (i % 3) * 40} l 40 10 l 20 -14 l 30 18`} stroke={ink} strokeWidth={2} fill="none" opacity={0.5} />)
        : null}
      {heat > 0
        ? Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M ${i * 340 + 80} ${floorY - 30 - (i % 2) * 40} q 20 ${-10 + Math.sin(t * 0.3 + i) * 6} 40 0 q 20 ${10 - Math.sin(t * 0.3 + i) * 6} 40 0`} stroke={ink} strokeWidth={2} fill="none" opacity={0.35 * heat} />
          ))
        : null}
      {night > 0 ? (
        <g>
          <rect width={W} height={H} fill="#121726" opacity={0.82 * night} />
          {Array.from({ length: 60 }, (_, i) => (
            <circle key={i} cx={hash(i * 3.7) * W} cy={hash(i * 8.3) * (floorY - 200)} r={1.5 + hash(i) * 2} fill="#F3EEE3" opacity={night * (0.5 + 0.5 * Math.sin(t * 0.1 + i))} />
          ))}
          {moon ? (
            <g>
              <Glow id="sav-moon" cx={1600} cy={190} r={260} color="#F2E7B0" intensity={0.5 * night} />
              <circle cx={1600} cy={190} r={50} fill="#F7F1D8" stroke={ink} strokeWidth={3} />
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

// a burning torch (stick + flame). Origin = the flame base.
export const Torch: React.FC<{ x: number; y: number; t: number; s?: number; rot?: number; id?: string }> = ({ x, y, t, s = 1, rot = 0, id = "torch" }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fl = Math.sin(t * 0.9 + x) * 4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <Glow id={`${id}-${Math.round(x)}`} cx={0} cy={-30} r={230} color="#F2B33D" intensity={0.75} />
      <path d="M 0 0 L -6 150" stroke={ink} strokeWidth={14} strokeLinecap="round" />
      <path d="M 0 0 L -6 150" stroke="#B98C52" strokeWidth={8} strokeLinecap="round" />
      <path d={`M -22 0 Q -26 -40 ${-4 + fl} -84 Q 12 -50 22 -26 Q 24 -6 0 4 Q -16 4 -22 0 Z`} fill="#F2B33D" stroke={ink} strokeWidth={3} />
      <path d={`M -10 -2 Q -10 -26 ${fl * 0.6} -50 Q 10 -26 10 -6 Z`} fill="#FFE14D" />
    </g>
  );
};

// a thorn bush (hiding place). Origin = floor centre.
export const ThornBush: React.FC<{ x: number; floor: number; s?: number }> = ({ x, floor, s = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`} filter={st.propFilter}>
      <path d="M -180 0 Q -200 -120 -100 -160 Q 0 -220 100 -170 Q 200 -130 180 0 Z" fill="#D5D6B4" stroke={ink} strokeWidth={4} />
      <path d="M -180 0 Q -200 -120 -100 -160 Q 0 -220 100 -170 Q 200 -130 180 0 Z" fill="url(#hatch)" opacity={0.45} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = Math.PI * (1.05 + (i / 15) * 0.9);
        const bx = Math.cos(a) * 170;
        const by = Math.sin(a) * 160 - 10;
        return <path key={i} d={`M ${bx} ${by} l ${Math.cos(a) * 26} ${Math.sin(a) * 26}`} stroke={ink} strokeWidth={3} />;
      })}
    </g>
  );
};

// a cattle fence with flashing lights ("lion lights"). on 0..1.
export const FenceLights: React.FC<{ x0: number; x1: number; floor: number; t: number; on?: number }> = ({ x0, x1, floor, t, on = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const n = Math.max(2, Math.round((x1 - x0) / 220));
  return (
    <g filter={st.propFilter}>
      {Array.from({ length: n + 1 }, (_, i) => {
        const px = x0 + ((x1 - x0) * i) / n;
        const lit = on > 0 && (Math.floor(t / 6) + i) % 3 === 0;
        return (
          <g key={i}>
            <rect x={px - 8} y={floor - 180} width={16} height={180} fill="#ECE5D6" stroke={ink} strokeWidth={3} />
            {lit ? <Glow id={`fl-${i}-${Math.round(x0)}`} cx={px} cy={floor - 190} r={110} color="#F2C14E" intensity={0.8 * on} /> : null}
            <circle cx={px} cy={floor - 192} r={14} fill={lit ? "#FFE14D" : "#8A8470"} stroke={ink} strokeWidth={3} />
          </g>
        );
      })}
      <path d={`M ${x0} ${floor - 130} L ${x1} ${floor - 130} M ${x0} ${floor - 70} L ${x1} ${floor - 70}`} stroke={ink} strokeWidth={3} />
    </g>
  );
};


// ======================= ANIMAL WAR PROPS =======================
// small city bird; pose "walk" on the ground or "fly"
export const Pigeon: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1; fly?: boolean; phase?: number; crow?: boolean; headTilt?: number; eyesGlow?: boolean }> = ({ x, y, t, s = 1, facing = 1, fly = false, phase = 0, crow = false, headTilt = 0, eyesGlow = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = crow ? "#3A3A44" : "#B8BCC6";
  const flap = fly ? Math.sin(t * 0.9 + phase) : 0;
  const bob = fly ? 0 : Math.abs(Math.sin(t * 0.3 + phase)) * 3;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {!fly ? <path d="M -6 -8 l -4 8 M 8 -8 l 4 8" stroke={ink} strokeWidth={3} /> : null}
      <path d="M -34 -24 l -22 -4 l 6 12 Z" fill={fill} stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
      <ellipse cx={0} cy={-24} rx={34} ry={18} fill={fill} stroke={ink} strokeWidth={3} />
      {fly ? (
        <path d={`M -6 -30 Q -4 ${-30 - 50 * flap} 30 ${-34 - 46 * flap} Q 14 -26 14 -26 Z`} fill={fill} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      ) : (
        <path d="M -22 -28 q 20 -8 38 4 q -18 10 -38 -4 Z" fill={crow ? "#2A2A30" : "#9DA2AE"} stroke={ink} strokeWidth={2.5} />
      )}
      <g transform={`rotate(${headTilt} 30 -40)`}>
        <circle cx={30} cy={-40} r={14} fill={fill} stroke={ink} strokeWidth={3} />
        <path d={crow ? "M 42 -44 l 22 6 l -22 4 Z" : "M 42 -42 l 10 3 l -10 3 Z"} fill={crow ? "#2A2A30" : "#E3C46A"} stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
        {eyesGlow ? <circle cx={34} cy={-44} r={4.5} fill="#F2C14E" /> : <circle cx={34} cy={-44} r={3} fill={crow ? "#F3EEE3" : ink} />}
      </g>
    </g>
  );
};

export const Rat: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1; phase?: number; run?: number }> = ({ x, y, t, s = 1, facing = 1, phase = 0, run = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const g = t * 0.8 * run + phase;
  return (
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(g)) * 4 * run}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <path d={`M -34 -12 Q -70 ${-4 + Math.sin(g) * 8} -96 -14`} stroke={ink} strokeWidth={3} fill="none" />
      <path d={`M -14 -6 l ${Math.sin(g) * 8} 6 M 16 -6 l ${-Math.sin(g) * 8} 6`} stroke={ink} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={0} cy={-18} rx={36} ry={16} fill="#8E8A86" stroke={ink} strokeWidth={3} />
      <path d="M 26 -28 L 54 -16 L 26 -8 Z" fill="#8E8A86" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={24} cy={-32} r={8} fill="#C9A5A0" stroke={ink} strokeWidth={2.5} />
      <circle cx={38} cy={-20} r={2.5} fill={ink} />
      <circle cx={54} cy={-16} r={3} fill="#D98A94" />
    </g>
  );
};

const bearLeg = (ink: string, fill: string, hx: number, hy: number, a: number, w: number) => {
  const rad = (a * Math.PI) / 180;
  const len = -hy;
  const fx = hx + Math.sin(rad) * len;
  const fy = Math.min(0, hy + Math.cos(rad) * len);
  return (
    <g>
      <path d={`M ${hx} ${hy} L ${fx} ${fy}`} stroke={ink} strokeWidth={w + 8} strokeLinecap="round" />
      <path d={`M ${hx} ${hy} L ${fx} ${fy}`} stroke={fill} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
};
// grizzly on all fours, or reared up ("stand")
export const Bear: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; walk?: number; phase?: number; stand?: boolean; roar?: number; sit?: boolean; eyesGlow?: boolean }> = ({ x, floor, t, s = 1, facing = 1, walk = 0, phase = 0, stand = false, roar = 0, sit = false, eyesGlow = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#9B7656";
  const g = t * 0.22 * walk + phase;
  const sw = 18 * walk;
  const breathe = Math.sin(t * 0.1 + phase) * 1.5;
  const head = (hx: number, hy: number, rot: number) => (
    <g transform={`rotate(${rot} ${hx} ${hy})`}>
      <circle cx={hx - 28} cy={hy - 40} r={16} fill={fill} stroke={ink} strokeWidth={3.5} />
      <circle cx={hx} cy={hy} r={50} fill={fill} stroke={ink} strokeWidth={3.5} />
      <ellipse cx={hx + 44} cy={hy + 12} rx={30} ry={22} fill="#C7A27E" stroke={ink} strokeWidth={3.5} />
      <ellipse cx={hx + 66} cy={hy + 4} rx={9} ry={7} fill={ink} />
      {roar > 0.1 ? <path d={`M ${hx + 22} ${hy + 26} Q ${hx + 50} ${hy + 30 + 40 * roar} ${hx + 70} ${hy + 22} Z`} fill="#3A1418" stroke={ink} strokeWidth={3} /> : <path d={`M ${hx + 34} ${hy + 30} q 14 6 26 -2`} stroke={ink} strokeWidth={3} fill="none" />}
      {roar > 0.1 ? <path d={`M ${hx + 30} ${hy + 28} l 4 12 l 4 -12 M ${hx + 56} ${hy + 26} l 4 12 l 4 -12`} fill="#FBFAF6" stroke={ink} strokeWidth={2} /> : null}
      {eyesGlow ? <circle cx={hx + 18} cy={hy - 12} r={6} fill="#F2C14E" stroke={ink} strokeWidth={2} /> : <circle cx={hx + 18} cy={hy - 12} r={5} fill={ink} />}
      <path d={`M ${hx + 4} ${hy - 26} l 26 ${roar > 0.1 || eyesGlow ? 10 : 2}`} stroke={ink} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
  if (stand) {
    return (
      <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
        {bearLeg(ink, fill, -30, -120, 0, 44)}
        {bearLeg(ink, fill, 30, -120, 0, 44)}
        <ellipse cx={0} cy={-230} rx={96} ry={130 + breathe} fill={fill} stroke={ink} strokeWidth={3.5} />
        <ellipse cx={0} cy={-230} rx={96} ry={130 + breathe} fill="url(#hatchLight)" opacity={0.35} />
        <path d={`M 40 -300 Q 120 -340 150 ${-380 + 20 * Math.sin(t * 0.2)}`} stroke={ink} strokeWidth={48} strokeLinecap="round" fill="none" />
        <path d={`M 40 -300 Q 120 -340 150 ${-380 + 20 * Math.sin(t * 0.2)}`} stroke={fill} strokeWidth={40} strokeLinecap="round" fill="none" />
        <path d={`M -40 -300 Q -120 -340 -140 ${-390 + 20 * Math.sin(t * 0.2 + 1)}`} stroke={ink} strokeWidth={48} strokeLinecap="round" fill="none" />
        <path d={`M -40 -300 Q -120 -340 -140 ${-390 + 20 * Math.sin(t * 0.2 + 1)}`} stroke={fill} strokeWidth={40} strokeLinecap="round" fill="none" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${150 + i * 8 - 8} ${-400 + 20 * Math.sin(t * 0.2)} l ${4 + i * 3} -18`} stroke={ink} strokeWidth={3} />
        ))}
        {head(10, -390, -10)}
      </g>
    );
  }
  const bodyY = sit ? -110 : -150;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {!sit ? (
        <g opacity={0.85}>
          {bearLeg(ink, fill, -80, bodyY + 30, -Math.sin(g + 1.3) * sw, 40)}
          {bearLeg(ink, fill, 80, bodyY + 30, Math.sin(g + 1.6) * sw, 40)}
        </g>
      ) : null}
      <ellipse cx={0} cy={bodyY + breathe} rx={sit ? 100 : 140} ry={(sit ? 100 : 80) + breathe} fill={fill} stroke={ink} strokeWidth={3.5} />
      <ellipse cx={0} cy={bodyY + breathe} rx={sit ? 100 : 140} ry={(sit ? 100 : 80) + breathe} fill="url(#hatchLight)" opacity={0.35} />
      <path d={`M 20 ${bodyY - 76} q 40 -20 70 6`} stroke={ink} strokeWidth={3} fill="none" />
      {sit ? (
        <>
          <ellipse cx={-40} cy={-24} rx={46} ry={26} fill={fill} stroke={ink} strokeWidth={3.5} />
          <ellipse cx={60} cy={-24} rx={46} ry={26} fill={fill} stroke={ink} strokeWidth={3.5} />
        </>
      ) : (
        <>
          {bearLeg(ink, fill, -64, bodyY + 40, Math.sin(g) * sw, 44)}
          {bearLeg(ink, fill, 96, bodyY + 40, -Math.sin(g + 0.3) * sw, 44)}
        </>
      )}
      {head(sit ? 60 : 150, sit ? -220 : bodyY - 30, roar * -20)}
    </g>
  );
};

export const Hippo: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; walk?: number; roar?: number }> = ({ x, floor, t, s = 1, facing = 1, walk = 0, roar = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#A99AA6";
  const g = t * 0.3 * walk;
  const leg = (lx: number, a: number) => (
    <path d={`M ${lx} -70 L ${lx + Math.sin(a) * 18} 0`} stroke={ink} strokeWidth={50} strokeLinecap="round" />
  );
  const legF = (lx: number, a: number) => (
    <path d={`M ${lx} -70 L ${lx + Math.sin(a) * 18} 0`} stroke={fill} strokeWidth={42} strokeLinecap="round" />
  );
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {[-80, 90].map((lx, i) => (
        <g key={i} opacity={0.85}>
          {leg(lx + 20, Math.sin(g + i * 1.5) * walk)}
          {legF(lx + 20, Math.sin(g + i * 1.5) * walk)}
        </g>
      ))}
      <ellipse cx={0} cy={-130} rx={170} ry={90} fill={fill} stroke={ink} strokeWidth={3.5} />
      <ellipse cx={0} cy={-130} rx={170} ry={90} fill="url(#hatchLight)" opacity={0.35} />
      {[-110, 70].map((lx, i) => (
        <g key={i}>
          {leg(lx, -Math.sin(g + i * 1.5) * walk)}
          {legF(lx, -Math.sin(g + i * 1.5) * walk)}
        </g>
      ))}
      <g transform={`rotate(${-30 * roar} 150 -150)`}>
        <ellipse cx={210} cy={-150} rx={80} ry={56} fill={fill} stroke={ink} strokeWidth={3.5} />
        <circle cx={186} cy={-206} r={12} fill={fill} stroke={ink} strokeWidth={3} />
        <circle cx={206} cy={-188} r={6} fill={ink} />
        <ellipse cx={278} cy={-168} rx={8} ry={6} fill={ink} />
        {roar > 0.1 ? (
          <g>
            <path d={`M 160 -120 Q 230 ${-120 + 110 * roar} 290 -130 L 290 -126 Q 230 -112 160 -116 Z`} fill="#C9727F" stroke={ink} strokeWidth={3} />
            <path d="M 196 -120 l 6 30 l 8 -30 M 262 -126 l 6 30 l 8 -30" fill="#FBFAF6" stroke={ink} strokeWidth={2.5} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

export const Elephant: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; walk?: number; phase?: number; trunkUp?: number }> = ({ x, floor, t, s = 1, facing = 1, walk = 0, phase = 0, trunkUp = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#B9B4AE";
  const g = t * 0.2 * walk + phase;
  const leg = (lx: number, a: number) => (
    <g>
      <path d={`M ${lx} -150 L ${lx + Math.sin(a) * 30} 0`} stroke={ink} strokeWidth={60} strokeLinecap="round" />
      <path d={`M ${lx} -150 L ${lx + Math.sin(a) * 30} 0`} stroke={fill} strokeWidth={52} strokeLinecap="round" />
    </g>
  );
  const tr = trunkUp;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <g opacity={0.85}>
        {leg(-90, Math.sin(g + 1.5) * walk * 0.4)}
        {leg(110, -Math.sin(g + 1.5) * walk * 0.4)}
      </g>
      <ellipse cx={0} cy={-240} rx={190} ry={130} fill={fill} stroke={ink} strokeWidth={3.5} />
      <ellipse cx={0} cy={-240} rx={190} ry={130} fill="url(#hatchLight)" opacity={0.35} />
      {leg(-120, Math.sin(g) * walk * 0.4)}
      {leg(80, -Math.sin(g) * walk * 0.4)}
      <path d={`M 230 -230 Q ${300 + 60 * tr} ${-120 - 260 * tr} ${270 + 120 * tr} ${-30 - 360 * tr}`} stroke={ink} strokeWidth={44} strokeLinecap="round" fill="none" />
      <path d={`M 230 -230 Q ${300 + 60 * tr} ${-120 - 260 * tr} ${270 + 120 * tr} ${-30 - 360 * tr}`} stroke={fill} strokeWidth={36} strokeLinecap="round" fill="none" />
      <circle cx={210} cy={-280} r={80} fill={fill} stroke={ink} strokeWidth={3.5} />
      <path d="M 150 -330 Q 80 -340 70 -250 Q 90 -180 160 -220 Z" fill="#A8A29C" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <circle cx={240} cy={-300} r={6} fill={ink} />
      <path d="M 250 -240 q 40 10 50 40" stroke="#FBFAF6" strokeWidth={12} strokeLinecap="round" fill="none" />
    </g>
  );
};

export const Orca: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1; phase?: number }> = ({ x, y, t, s = 1, facing = 1, phase = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const sw = Math.sin(t * 0.15 + phase) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <path d={`M -180 ${sw} L -250 ${-40 + sw} L -236 ${sw} L -250 ${40 + sw} Z`} fill="#2A2A30" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <path d="M -200 0 Q -60 -90 120 -50 Q 200 -30 210 10 Q 160 60 0 60 Q -140 50 -200 0 Z" fill="#2A2A30" stroke={ink} strokeWidth={3.5} />
      <path d="M -10 -70 L 10 -190 L 60 -62 Z" fill="#2A2A30" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M 40 20 Q 100 60 190 18 Q 120 34 40 20 Z" fill="#F3EEE3" />
      <ellipse cx={120} cy={-24} rx={26} ry={12} fill="#F3EEE3" />
      <path d="M -100 30 Q -30 50 20 40" stroke="#F3EEE3" strokeWidth={10} fill="none" opacity={0.6} />
    </g>
  );
};

export const Sailboat: React.FC<{ x: number; y: number; t: number; s?: number; rudder?: number; tilt?: number }> = ({ x, y, t, s = 1, rudder = 1, tilt = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const rock = Math.sin(t * 0.08) * 3 + tilt;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rock}) scale(${s})`} filter={st.propFilter}>
      {rudder > 0 ? <path d={`M -190 10 l -10 ${60 * rudder} l 24 0 Z`} fill="#ECE5D6" stroke={ink} strokeWidth={3} /> : null}
      <path d="M -220 -20 L 220 -20 L 170 40 L -190 40 Z" fill="#ECE5D6" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -220 -20 L 220 -20 L 170 40 L -190 40 Z" fill="url(#hatchLight)" opacity={0.4} />
      <line x1={0} y1={-20} x2={0} y2={-340} stroke={ink} strokeWidth={6} />
      <path d="M 8 -330 L 8 -40 L 180 -40 Z" fill="#FBFAF6" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <path d="M -8 -300 L -8 -40 L -140 -40 Z" fill="#FBFAF6" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

// cloud of insects: drifting dark specks inside a hazy blob
export const InsectCloud: React.FC<{ cx: number; cy: number; rx: number; ry: number; t: number; n?: number; seed?: number; opacity?: number; color?: string }> = ({ cx, cy, rx, ry, t, n = 120, seed = 0, opacity = 1, color = "#2A2A2A" }) => (
  <g opacity={opacity}>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={color} opacity={0.12} />
    {Array.from({ length: n }, (_, i) => {
      const a = (i * 2.399 + seed) % (Math.PI * 2);
      const r = Math.sqrt(((i * 37 + seed * 13) % 100) / 100);
      const px = cx + Math.cos(a + t * 0.02 * (i % 3 ? 1 : -1)) * rx * r + Math.sin(t * 0.3 + i) * 8;
      const py = cy + Math.sin(a + t * 0.02) * ry * r + Math.cos(t * 0.27 + i * 1.7) * 8;
      return <circle key={i} cx={px} cy={py} r={2.6 + (i % 3)} fill={color} />;
    })}
  </g>
);
export const Mosquito: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1 }> = ({ x, y, t, s = 1, facing = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const w = Math.sin(t * 2.4) * 10;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 0.3) * 6}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {[-20, 0, 20].map((lx, i) => (
        <path key={i} d={`M ${lx} 0 l ${-10 + i * 4} 50 l -8 30`} stroke={ink} strokeWidth={2.5} fill="none" />
      ))}
      <ellipse cx={-30} cy={-34 - w} rx={40} ry={14} fill="#E6EEF5" stroke={ink} strokeWidth={2.5} opacity={0.85} transform={`rotate(-30 -10 -10)`} />
      <ellipse cx={-50} cy={6} rx={46} ry={12} fill="#8E8A86" stroke={ink} strokeWidth={3} transform="rotate(10 -50 6)" />
      <ellipse cx={4} cy={-4} rx={22} ry={16} fill="#8E8A86" stroke={ink} strokeWidth={3} />
      <circle cx={30} cy={-8} r={12} fill="#8E8A86" stroke={ink} strokeWidth={3} />
      <circle cx={34} cy={-12} r={4} fill="#D6455D" />
      <path d="M 40 -4 L 90 14" stroke={ink} strokeWidth={3} />
    </g>
  );
};
export const Ant: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1; phase?: number }> = ({ x, y, t, s = 1, facing = 1, phase = 0 }) => {
  const g = Math.sin(t * 0.9 + phase) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
      <path d={`M -10 -10 l ${-8 + g} 10 M 0 -10 l ${g} 10 M 10 -10 l ${8 - g} 10`} stroke="#2A2A2A" strokeWidth={2} />
      <ellipse cx={-18} cy={-14} rx={11} ry={8} fill="#5A3A2A" stroke="#2A2A2A" strokeWidth={1.5} />
      <ellipse cx={0} cy={-14} rx={7} ry={5} fill="#5A3A2A" stroke="#2A2A2A" strokeWidth={1.5} />
      <circle cx={14} cy={-16} r={7} fill="#5A3A2A" stroke="#2A2A2A" strokeWidth={1.5} />
      <path d="M 18 -22 l 8 -8 M 16 -22 l 2 -10" stroke="#2A2A2A" strokeWidth={1.5} />
    </g>
  );
};
export const Bee: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1 }> = ({ x, y, t, s = 1, facing = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const w = Math.sin(t * 2.2) * 8;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 0.25) * 6}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <ellipse cx={-6} cy={-30 - w} rx={16} ry={22} fill="#E6EEF5" stroke={ink} strokeWidth={2.5} opacity={0.85} />
      <ellipse cx={0} cy={0} rx={30} ry={20} fill="#F2C14E" stroke={ink} strokeWidth={3} />
      <path d="M -12 -18 q -4 18 0 36 M 4 -20 q -4 20 0 40" stroke={ink} strokeWidth={7} fill="none" />
      <circle cx={30} cy={-4} r={12} fill="#3A3A44" stroke={ink} strokeWidth={2.5} />
      <path d="M -30 0 l -12 0" stroke={ink} strokeWidth={3} />
    </g>
  );
};
export const Flower: React.FC<{ x: number; floor: number; t: number; s?: number; wilt?: number; color?: string }> = ({ x, floor, t, s = 1, wilt = 0, color = "#F2C14E" }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const sway = Math.sin(t * 0.06 + x) * 3;
  const tip = wilt * 70;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`} filter={st.propFilter}>
      <path d={`M 0 0 Q ${4 + sway} -60 ${sway + tip * 0.6} ${-110 + tip * 0.6}`} stroke={wilt > 0.5 ? "#8E8A6A" : "#6E9A5A"} strokeWidth={5} fill="none" />
      <path d="M 0 -40 q 18 -14 30 -4 q -16 12 -30 4 Z" fill={wilt > 0.5 ? "#B9B08A" : "#8FB97A"} stroke={ink} strokeWidth={2} />
      <g transform={`translate(${sway + tip * 0.6} ${-110 + tip * 0.6}) rotate(${wilt * 110})`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={Math.cos((i * 2 * Math.PI) / 5) * 14} cy={Math.sin((i * 2 * Math.PI) / 5) * 14} rx={11} ry={8} transform={`rotate(${i * 72} ${Math.cos((i * 2 * Math.PI) / 5) * 14} ${Math.sin((i * 2 * Math.PI) / 5) * 14})`} fill={wilt > 0.5 ? "#C8B99A" : color} stroke={ink} strokeWidth={2} />
        ))}
        <circle cx={0} cy={0} r={8} fill="#8E5A3A" stroke={ink} strokeWidth={2} />
      </g>
    </g>
  );
};
// ruined street: cracked buildings, broken windows, rubble, weeds
export const RuinedCity: React.FC<{ t: number; night?: number; dusk?: number }> = ({ t, night = 0, dusk = 0 }) => {
  void t;
  const st = useArtStyle();
  const ink = st.outline;
  const blds = [
    { x: -20, w: 260, h: 520 },
    { x: 260, w: 200, h: 380 },
    { x: 480, w: 280, h: 600 },
    { x: 1180, w: 240, h: 460 },
    { x: 1440, w: 300, h: 560 },
    { x: 1760, w: 200, h: 400 },
  ];
  return (
    <g>
      <rect x={0} y={0} width={W} height={GROUND} fill={dusk > 0 ? "#F2D2A8" : st.bg} opacity={dusk > 0 ? dusk * 0.6 : 1} />
      {blds.map((b, i) => (
        <g key={i}>
          <path d={`M ${b.x} ${GROUND} L ${b.x} ${GROUND - b.h} L ${b.x + b.w * 0.4} ${GROUND - b.h} L ${b.x + b.w * 0.55} ${GROUND - b.h + 40} L ${b.x + b.w * 0.7} ${GROUND - b.h + 10} L ${b.x + b.w} ${GROUND - b.h + 30} L ${b.x + b.w} ${GROUND} Z`} fill={i % 2 ? "#E4DCCB" : "#DCD3C0"} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M ${b.x} ${GROUND} L ${b.x} ${GROUND - b.h} L ${b.x + b.w} ${GROUND - b.h + 30} L ${b.x + b.w} ${GROUND} Z`} fill="url(#hatchLight)" opacity={0.3} />
          {Array.from({ length: 8 }, (_, k) => {
            const wx = b.x + 26 + (k % 3) * (b.w / 3.2);
            const wy = GROUND - b.h + 70 + Math.floor(k / 3) * 110;
            if (wy > GROUND - 80 || wx > b.x + b.w - 40) return null;
            const broken = (i + k) % 3 === 0;
            return <rect key={k} x={wx} y={wy} width={40} height={54} fill={broken ? "#3A3A44" : "#C9D3DA"} stroke={ink} strokeWidth={2.5} opacity={0.9} />;
          })}
          <path d={`M ${b.x + b.w * 0.5} ${GROUND - b.h + 40} l -20 80 l 24 40 l -14 70`} stroke={ink} strokeWidth={2.5} fill="none" />
        </g>
      ))}
      {[180, 840, 1100, 1680].map((rx, i) => (
        <path key={i} d={`M ${rx - 70} ${GROUND} l 20 -30 l 30 6 l 24 -36 l 34 26 l 28 34 Z`} fill="#CFC5B2" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      ))}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D6D0C4" />
      <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={ink} strokeWidth={3} />
      <path d={`M 300 ${GROUND + 40} l 80 20 l 40 -14 l 90 30 M 1200 ${GROUND + 70} l 60 -10 l 50 24`} stroke={ink} strokeWidth={2.5} fill="none" />
      {[60, 640, 990, 1500].map((wx, i) => (
        <path key={i} d={`M ${wx} ${GROUND} q -4 -30 -14 -40 M ${wx} ${GROUND} q 6 -34 18 -46`} stroke="#6E9A5A" strokeWidth={3} fill="none" />
      ))}
      {night > 0 ? <rect x={0} y={0} width={W} height={H} fill="#0E1222" opacity={night * 0.7} /> : null}
    </g>
  );
};

// ======================= BLACK HOLE PROPS =======================
// a black hole: inky core, a thin bright photon ring, a tilted glowing accretion disc, and bent light around it
export const BlackHoleDot: React.FC<{ x: number; y: number; t: number; r: number; glow?: number; disc?: boolean; hot?: number }> = ({ x, y, t, r, glow = 1, disc = true, hot = 0 }) => {
  const spin = t * 4;
  const discCol = hot > 0 ? `rgb(255,${Math.round(220 + 35 * hot)},${Math.round(160 + 95 * hot)})` : "#F2B33D";
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={0} cy={0} r={r * 3.2} fill="url(#bhHalo)" opacity={0.5 * glow} />
      <defs>
        <radialGradient id="bhHalo">
          <stop offset="0%" stopColor={hot > 0 ? "#FFFFFF" : "#F2B33D"} stopOpacity={0.9} />
          <stop offset="60%" stopColor={hot > 0 ? "#BFD8F0" : "#D6455D"} stopOpacity={0.25} />
          <stop offset="100%" stopColor="#000" stopOpacity={0} />
        </radialGradient>
      </defs>
      {disc ? (
        <g transform="rotate(-12)">
          <ellipse cx={0} cy={0} rx={r * 2.6} ry={r * 0.55} fill="none" stroke={discCol} strokeWidth={r * 0.35} opacity={0.85 * glow} />
          <ellipse cx={0} cy={0} rx={r * 2.6} ry={r * 0.55} fill="none" stroke="#FFF4D6" strokeWidth={r * 0.08} strokeDasharray={`${r * 0.6} ${r * 0.4}`} strokeDashoffset={-spin * r * 0.1} opacity={0.9 * glow} />
        </g>
      ) : null}
      <circle cx={0} cy={0} r={r * 1.18} fill="none" stroke="#FFF4D6" strokeWidth={Math.max(1.5, r * 0.1)} opacity={0.9 * glow} />
      <circle cx={0} cy={0} r={r} fill="#05050A" />
      {disc ? (
        <g transform="rotate(-12)">
          {/* front half of the disc, drawn over the core */}
          <path d={`M ${-r * 2.6} 0 A ${r * 2.6} ${r * 0.55} 0 0 0 ${r * 2.6} 0`} fill="none" stroke={discCol} strokeWidth={r * 0.35} opacity={0.9 * glow} />
        </g>
      ) : null}
    </g>
  );
};

// the collider lab: curved tunnel wall, big beam pipe with blue magnets, warning sign, console
export const ColliderLab: React.FC<{ t: number; flash?: number; sign?: boolean }> = ({ t, flash = 0, sign = true }) => {
  void t;
  const st = useArtStyle();
  const ink = st.outline;
  const pipeY = GROUND - 250;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#E8E4DA" />
      <path d={`M -100 ${GROUND} Q ${W / 2} -260 ${W + 100} ${GROUND}`} fill="#DDD7CA" stroke={ink} strokeWidth={4} />
      <path d={`M -100 ${GROUND} Q ${W / 2} -260 ${W + 100} ${GROUND}`} fill="url(#hatchLight)" opacity={0.3} />
      {[0.15, 0.32, 0.5, 0.68, 0.85].map((k, i) => (
        <path key={i} d={`M ${k * W} ${GROUND} L ${k * W + (k - 0.5) * 80} ${GROUND - 560 + Math.abs(k - 0.5) * 520}`} stroke={ink} strokeWidth={2.5} opacity={0.4} />
      ))}
      {[220, 960, 1700].map((lx, i) => (
        <g key={i}>
          <rect x={lx - 50} y={150 + Math.abs(lx - 960) * 0.18} width={100} height={22} rx={8} fill="#FBF4D8" stroke={ink} strokeWidth={3} />
        </g>
      ))}
      {/* beam pipe */}
      <rect x={-20} y={pipeY - 34} width={W + 40} height={68} fill="#C9D3DA" stroke={ink} strokeWidth={4} />
      <rect x={-20} y={pipeY - 34} width={W + 40} height={68} fill="url(#hatchLight)" opacity={0.35} />
      {[160, 640, 1120, 1600].map((mx, i) => (
        <g key={i}>
          <rect x={mx} y={pipeY - 70} width={220} height={140} rx={10} fill="#6E9AD6" stroke={ink} strokeWidth={4} />
          <rect x={mx} y={pipeY - 70} width={220} height={140} rx={10} fill="url(#hatch)" opacity={0.25} />
          <circle cx={mx + 110} cy={pipeY} r={26} fill="#C9D3DA" stroke={ink} strokeWidth={3} />
          <line x1={mx + 40} y1={pipeY + 70} x2={mx + 40} y2={GROUND} stroke={ink} strokeWidth={10} />
          <line x1={mx + 180} y1={pipeY + 70} x2={mx + 180} y2={GROUND} stroke={ink} strokeWidth={10} />
        </g>
      ))}
      {flash > 0 ? <rect x={0} y={pipeY - 40} width={W} height={80} fill="#FFF4D6" opacity={flash} /> : null}
      {sign ? (
        <g>
          <rect x={1340} y={420} width={420} height={120} fill="#F2C14E" stroke={ink} strokeWidth={4} />
          <text x={1550} y={470} textAnchor="middle" fontFamily={st.font} fontWeight={700} fontSize={40} fill={ink}>
            PARTICLE COLLIDER
          </text>
          <text x={1550} y={516} textAnchor="middle" fontFamily={st.font} fontWeight={600} fontSize={30} fill={ink}>
            DO NOT TOUCH
          </text>
        </g>
      ) : null}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#CFC9BC" />
      <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={ink} strokeWidth={3} />
    </g>
  );
};

// Earth cut in half: crust, mantle, outer core, inner core
export const EarthCutaway: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => {
  const st = useArtStyle();
  const ink = st.outline;
  void t;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={0} cy={0} r={r} fill="#9CC3E6" stroke={ink} strokeWidth={4} />
      <path d={`M ${-r * 0.7} ${-r * 0.5} q ${r * 0.2} ${-r * 0.3} ${r * 0.5} ${-r * 0.1} q ${r * 0.1} ${r * 0.3} ${-r * 0.2} ${r * 0.4} Z M ${r * 0.2} ${r * 0.3} q ${r * 0.3} ${-r * 0.2} ${r * 0.5} 0 q 0 ${r * 0.3} ${-r * 0.3} ${r * 0.4} Z`} fill="#8FB97A" stroke={ink} strokeWidth={3} />
      <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} Z`} fill="#D98A5A" stroke={ink} strokeWidth={4} />
      <path d={`M 0 ${-r * 0.88} A ${r * 0.88} ${r * 0.88} 0 0 1 0 ${r * 0.88} Z`} fill="#E6A86A" stroke={ink} strokeWidth={2.5} />
      <path d={`M 0 ${-r * 0.55} A ${r * 0.55} ${r * 0.55} 0 0 1 0 ${r * 0.55} Z`} fill="#F2C14E" stroke={ink} strokeWidth={2.5} />
      <path d={`M 0 ${-r * 0.2} A ${r * 0.2} ${r * 0.2} 0 0 1 0 ${r * 0.2} Z`} fill="#FFF4D6" stroke={ink} strokeWidth={2.5} />
    </g>
  );
};

// ======================= ANTIMATTER PROPS =======================
// magnetic vacuum bubble: glass sphere, two magnet rings, a base, faint field lines
export const VacuumBubble: React.FC<{ cx: number; cy: number; r: number; t: number; alarm?: number }> = ({ cx, cy, r, t, alarm = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  return (
    <g>
      <rect x={cx - r * 0.5} y={cy + r * 0.92} width={r} height={GROUND - cy - r * 0.92} fill="#C9C2B2" stroke={ink} strokeWidth={4} />
      <rect x={cx - r * 0.5} y={cy + r * 0.92} width={r} height={GROUND - cy - r * 0.92} fill="url(#hatchLight)" opacity={0.35} />
      <circle cx={cx} cy={cy} r={r} fill="#DCEBF2" opacity={0.35} />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={r * (0.5 + i * 0.2)} ry={r * 0.95} fill="none" stroke="#9CC3E6" strokeWidth={2} strokeDasharray="8 10" strokeDashoffset={-t * (1 + i)} opacity={0.5} />
      ))}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={ink} strokeWidth={5} />
      <path d={`M ${cx - r * 0.7} ${cy - r * 0.55} Q ${cx - r * 0.5} ${cy - r * 0.85} ${cx - r * 0.1} ${cy - r * 0.92}`} stroke="#FBFAF6" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
      {[-1, 1].map((k) => (
        <g key={k}>
          <rect x={cx + k * r - 30} y={cy - r * 0.45} width={60} height={r * 0.9} rx={14} fill="#6E9AD6" stroke={ink} strokeWidth={4} />
          <rect x={cx + k * r - 30} y={cy - r * 0.45} width={60} height={r * 0.9} rx={14} fill="url(#hatch)" opacity={0.25} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={cx + k * r - 30} y1={cy - r * 0.3 + i * r * 0.2} x2={cx + k * r + 30} y2={cy - r * 0.3 + i * r * 0.2} stroke={ink} strokeWidth={2.5} />
          ))}
        </g>
      ))}
      <circle cx={cx + r * 0.62} cy={cy + r * 1.02} r={16} fill={alarm > 0 && Math.floor(t / 5) % 2 ? "#D6455D" : "#5A2A30"} stroke={ink} strokeWidth={3} />
    </g>
  );
};
export const Banana: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M -60 -10 Q 0 40 70 -30 Q 20 10 -56 -22 Z" fill="#F2D24E" stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M 70 -30 l 8 -8" stroke={ink} strokeWidth={6} strokeLinecap="round" />
      <path d="M -60 -10 l -8 4" stroke="#5A4A3A" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
export const Whiteboard: React.FC<{ x: number; y: number; w?: number; h?: number; lines: string[]; color?: string; reveal?: number }> = ({ x, y, w = 380, h = 220, lines, color = "#2A2A2A", reveal = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const total = lines.join("").length;
  let left = Math.round(total * reveal);
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} fill="#FBFAF6" stroke={ink} strokeWidth={5} />
      {lines.map((ln, i) => {
        const shown = ln.slice(0, Math.max(0, left));
        left -= ln.length;
        return (
          <text key={i} x={x} y={y - h / 2 + 30 + ((i + 1) * (h - 40)) / (lines.length + 0.4)} textAnchor="middle" fontFamily={st.font} fontWeight={700} fontSize={Math.min(64, (w * 1.5) / Math.max(6, ln.length))} fill={color}>
            {shown}
          </text>
        );
      })}
    </g>
  );
};

// ======================= POLAR PROPS =======================
// a polar bear, side-on. poses: walk (walk>0), stand still, lie (curled on the ice), swim (low in the water), sniff (head down)
export const PolarBear: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; walk?: number; phase?: number; roar?: number; lie?: boolean; swim?: boolean; sniff?: number; collar?: boolean; eyesGlow?: boolean; eyesClosed?: boolean; fierce?: boolean }> = ({ x, floor, t, s = 1, facing = 1, walk = 0, phase = 0, roar = 0, lie = false, swim = false, sniff = 0, collar = false, eyesGlow = false, eyesClosed = false, fierce = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#F6F2E8";
  const g = t * 0.22 * walk + phase;
  const sw = 18 * walk;
  const breathe = Math.sin(t * 0.1 + phase) * 1.5;
  const bodyY = lie ? -62 : swim ? -20 : -150;
  const rx = lie ? 170 : 150;
  const ry = lie ? 62 : swim ? 55 : 82;
  const hx = lie ? 200 : swim ? 190 : 205;
  const hy = (lie ? -60 : swim ? -60 : bodyY - 55) + sniff * (lie ? 0 : 75);
  const leg = (lx: number, a: number, w = 44) => (
    <g>
      <path d={`M ${lx} ${bodyY + 30} L ${lx + Math.sin(a) * 26} -6`} stroke={ink} strokeWidth={w + 7} strokeLinecap="round" />
      <path d={`M ${lx} ${bodyY + 30} L ${lx + Math.sin(a) * 26} -6`} stroke={fill} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {!lie && !swim ? (
        <g opacity={0.9}>
          {leg(-90, -Math.sin(g + 1.3) * (sw / 18))}
          {leg(70, Math.sin(g + 1.6) * (sw / 18))}
        </g>
      ) : null}
      <ellipse cx={0} cy={bodyY + breathe} rx={rx} ry={ry + breathe} fill={fill} stroke={ink} strokeWidth={3.5} />
      <ellipse cx={0} cy={bodyY + breathe} rx={rx} ry={ry + breathe} fill="url(#hatchLight)" opacity={0.25} />
      <path d={`M ${-rx + 10} ${bodyY - 10} q -24 6 -30 22`} stroke={ink} strokeWidth={3} fill="none" />
      {!lie && !swim ? (
        <>
          {leg(-60, Math.sin(g) * (sw / 18), 48)}
          {leg(100, -Math.sin(g + 0.3) * (sw / 18), 48)}
        </>
      ) : null}
      {lie ? (
        <>
          <ellipse cx={120} cy={-16} rx={70} ry={20} fill={fill} stroke={ink} strokeWidth={3.5} />
          <ellipse cx={-110} cy={-14} rx={60} ry={18} fill={fill} stroke={ink} strokeWidth={3.5} />
        </>
      ) : null}
      {/* long neck */}
      <path d={`M ${rx * 0.6} ${bodyY - 10} Q ${hx - 40} ${(bodyY + hy) / 2 - 20} ${hx - 10} ${hy}`} stroke={ink} strokeWidth={86} strokeLinecap="round" fill="none" />
      <path d={`M ${rx * 0.6} ${bodyY - 10} Q ${hx - 40} ${(bodyY + hy) / 2 - 20} ${hx - 10} ${hy}`} stroke={fill} strokeWidth={78} strokeLinecap="round" fill="none" />
      {collar ? (
        <g>
          <ellipse cx={hx - 58} cy={(bodyY + hy) / 2 - 4} rx={14} ry={44} fill="#3B3B44" stroke={ink} strokeWidth={3} transform={`rotate(-30 ${hx - 58} ${(bodyY + hy) / 2 - 4})`} />
          <rect x={hx - 74} y={(bodyY + hy) / 2 + 26} width={30} height={24} rx={4} fill="#F2C14E" stroke={ink} strokeWidth={3} />
        </g>
      ) : null}
      {fierce ? (
        <g>
          {/* hackles: bristling fur along the neck and back */}
          {Array.from({ length: 16 }, (_, i) => {
            const k = i / 15;
            const bx = -rx * 0.5 + k * (hx - 30 + rx * 0.5);
            const by = bodyY - ry * (1 - Math.pow(k - 0.3, 2) * 0.6) + k * (hy - bodyY) * 0.6;
            const len = 14 + ((i * 7) % 3) * 7;
            const lean = -10 - ((i * 5) % 4) * 3;
            return <path key={i} d={`M ${bx - 10} ${by + 10} Q ${bx - 6} ${by - len * 0.5} ${bx + lean + Math.sin(t * 0.3 + i) * 2} ${by - len} Q ${bx + 2} ${by - len * 0.3} ${bx + 9} ${by + 10} Z`} fill={fill} stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />;
          })}
        </g>
      ) : null}
      {/* head */}
      {fierce ? (
        <g transform={`rotate(${-roar * 14} ${hx} ${hy})`}>
          {/* pinned-back ear */}
          <path d={`M ${hx - 30} ${hy - 30} L ${hx - 58} ${hy - 44} L ${hx - 36} ${hy - 14} Z`} fill={fill} stroke={ink} strokeWidth={3.5} />
          <ellipse cx={hx + 2} cy={hy - 4} rx={54} ry={42} fill={fill} stroke={ink} strokeWidth={3.5} />
          {/* wide-open jaws */}
          <path d={`M ${hx + 20} ${hy + 4} L ${hx + 112} ${hy - 10} L ${hx + 112} ${hy + 4} Q ${hx + 70} ${hy + 30} ${hx + 26} ${hy + 22} Z`} fill={fill} stroke={ink} strokeWidth={3.5} />
          <path d={`M ${hx + 24} ${hy + 26} Q ${hx + 60} ${hy + 50} ${hx + 104} ${hy + 76} L ${hx + 98} ${hy + 90} Q ${hx + 50} ${hy + 84} ${hx + 14} ${hy + 40} Z`} fill={fill} stroke={ink} strokeWidth={3.5} />
          <path d={`M ${hx + 26} ${hy + 22} Q ${hx + 70} ${hy + 30} ${hx + 112} ${hy + 4} L ${hx + 104} ${hy + 76} Q ${hx + 60} ${hy + 50} ${hx + 24} ${hy + 26} Z`} fill="#5A0E16" stroke={ink} strokeWidth={3} />
          <path d={`M ${hx + 40} ${hy + 34} Q ${hx + 70} ${hy + 44} ${hx + 96} ${hy + 50}`} stroke="#C2445A" strokeWidth={9} strokeLinecap="round" fill="none" />
          {/* fangs */}
          {[
            [36, 22, 1, 26],
            [62, 22, 1, 18],
            [88, 12, 1, 16],
            [104, 4, 1, 30],
            [44, 36, -1, 20],
            [72, 50, -1, 16],
            [96, 66, -1, 26],
          ].map(([fx, fy, dir, len], i) => (
            <path key={i} d={`M ${hx + fx - 7} ${hy + fy} L ${hx + fx} ${hy + fy + dir * len} L ${hx + fx + 7} ${hy + fy} Z`} fill="#FBFAF6" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
          ))}
          <ellipse cx={hx + 112} cy={hy - 12} rx={12} ry={10} fill={ink} />
          {/* snarl wrinkles on the snout */}
          <path d={`M ${hx + 56} ${hy - 14} q 6 -8 12 0 M ${hx + 72} ${hy - 16} q 6 -8 12 0 M ${hx + 88} ${hy - 18} q 5 -7 10 0`} stroke={ink} strokeWidth={3} fill="none" />
          {/* drool */}
          <path d={`M ${hx + 82} ${hy + 30} q 4 ${26 + Math.sin(t * 0.2) * 4} 0 ${40 + Math.sin(t * 0.2) * 6}`} stroke="#DDEFF8" strokeWidth={5} strokeLinecap="round" fill="none" />
          {/* furious glowing eye under a heavy brow */}
          <path d={`M ${hx + 8} ${hy - 16} Q ${hx + 26} ${hy - 6} ${hx + 40} ${hy - 12} Q ${hx + 26} ${hy - 22} ${hx + 8} ${hy - 16} Z`} fill="#FFB020" stroke={ink} strokeWidth={2.5} />
          <ellipse cx={hx + 26} cy={hy - 14} rx={2.5} ry={5} fill={ink} />
          <path d={`M ${hx - 2} ${hy - 34} L ${hx + 46} ${hy - 16}`} stroke={ink} strokeWidth={7} strokeLinecap="round" />
        </g>
      ) : (
      <g transform={`rotate(${-roar * 18} ${hx} ${hy})`}>
        <circle cx={hx - 20} cy={hy - 38} r={13} fill={fill} stroke={ink} strokeWidth={3.5} />
        <ellipse cx={hx + 6} cy={hy} rx={50} ry={40} fill={fill} stroke={ink} strokeWidth={3.5} />
        <ellipse cx={hx + 54} cy={hy + 10} rx={30} ry={20} fill="#ECE5D6" stroke={ink} strokeWidth={3.5} />
        <ellipse cx={hx + 80} cy={hy + 4} rx={10} ry={8} fill={ink} />
        {roar > 0.1 ? (
          <g>
            <path d={`M ${hx + 30} ${hy + 22} Q ${hx + 56} ${hy + 30 + 44 * roar} ${hx + 82} ${hy + 18} Z`} fill="#3A1418" stroke={ink} strokeWidth={3} />
            <path d={`M ${hx + 38} ${hy + 24} l 5 13 l 5 -13 M ${hx + 66} ${hy + 22} l 5 13 l 5 -13`} fill="#FBFAF6" stroke={ink} strokeWidth={2} />
          </g>
        ) : (
          <path d={`M ${hx + 40} ${hy + 26} q 16 6 30 -2`} stroke={ink} strokeWidth={3} fill="none" />
        )}
        {eyesClosed ? (
          <path d={`M ${hx + 14} ${hy - 10} q 8 6 16 0`} stroke={ink} strokeWidth={3.5} fill="none" />
        ) : eyesGlow ? (
          <circle cx={hx + 22} cy={hy - 10} r={7} fill="#F2C14E" stroke={ink} strokeWidth={2} />
        ) : (
          <circle cx={hx + 22} cy={hy - 10} r={5.5} fill={ink} />
        )}
        <path d={`M ${hx + 8} ${hy - 26} l 26 ${roar > 0.1 || eyesGlow ? 10 : 3}`} stroke={ink} strokeWidth={4} strokeLinecap="round" />
      </g>
      )}
    </g>
  );
};

// ======================= DINOSAUR PROPS =======================
// all side-on, facing right at facing=1, origin = between the feet on the floor.
const limb = (pts: [number, number][], w: number, ink: string, fill: string, key?: string) => {
  const d = pts.map(([px, py], i) => `${i === 0 ? "M" : "L"} ${px} ${py}`).join(" ");
  return (
    <g key={key}>
      <path d={d} stroke={ink} strokeWidth={w + 7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
};
// Anzu: a big feathered, beaked, crested oviraptorosaur ("the chicken from hell")
export const Anzu: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; pose?: "stand" | "walk" | "run" | "brood"; phase?: number; beak?: number; flap?: number; look?: number; eyesClosed?: boolean; fierce?: boolean; fill?: string }> = ({ x, floor, t, s = 1, facing = 1, pose = "stand", phase = 0, beak = 0, flap = 0, look = 0, eyesClosed = false, fierce = false, fill: fillIn }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = fillIn ?? "#E9E1D0";
  const dark = "#B9AE98";
  const brood = pose === "brood";
  const sp = pose === "run" ? 0.45 : 0.25;
  const g = (pose === "walk" || pose === "run" ? t * sp : 0) + phase;
  const amp = pose === "run" ? 1.3 : pose === "walk" ? 0.8 : 0;
  const bob = Math.sin(t * 0.1 + phase) * 2 + (amp ? Math.abs(Math.sin(g)) * -8 * amp : 0);
  const hipY = brood ? -90 : -200 + bob;
  const leg = (a: number, key: string) => {
    if (brood) return limb([[0, hipY], [50, -20], [-10, -10]], 30, ink, dark, key);
    const sw = Math.sin(a) * 40 * amp;
    const lift = Math.max(0, Math.cos(a)) * 30 * amp;
    return (
      <g key={key}>
        {limb([[0, hipY], [26 + sw * 0.4, -112 - lift * 0.5], [-8 + sw, -30 - lift], [24 + sw, -lift]], 30, ink, dark)}
        <path d={`M ${8 + sw} ${-lift} l 40 0`} stroke={ink} strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  };
  const nx = 90;
  const ny = hipY - 50;
  const hx = 150 + look * 10;
  const hy = (brood ? -280 : -400) + bob;
  const arm = brood ? 1 : flap;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {leg(g + Math.PI, "l2")}
      {/* tail fan */}
      <path d={`M -90 ${hipY - 30} Q -190 ${hipY - 60} -250 ${hipY - 110 + Math.sin(t * 0.12) * 6} L -230 ${hipY - 40} L -250 ${hipY - 10} Q -170 ${hipY + 10} -90 ${hipY + 10} Z`} fill={fill} stroke={ink} strokeWidth={3.5} />
      {[-200, -225, -245].map((fx, i) => (
        <path key={i} d={`M ${fx + 40} ${hipY - 30} L ${fx} ${hipY - 90 + i * 30}`} stroke={ink} strokeWidth={2.5} />
      ))}
      {/* far wing when spread */}
      {arm > 0.05 ? (
        <path d={`M 40 ${hipY - 40} Q ${-40 - 80 * arm} ${hipY - 120 - 60 * arm} ${-160 * arm} ${hipY - 40 - 40 * arm} L ${-140 * arm} ${hipY} Z`} fill={dark} stroke={ink} strokeWidth={3.5} />
      ) : null}
      {/* body */}
      <ellipse cx={-10} cy={hipY - 20} rx={115} ry={68} fill={fill} stroke={ink} strokeWidth={3.5} />
      <ellipse cx={-10} cy={hipY - 20} rx={115} ry={68} fill="url(#hatchLight)" opacity={0.35} />
      {/* neck */}
      <path d={`M ${nx - 10} ${ny} Q ${nx + 50} ${(ny + hy) / 2} ${hx - 10} ${hy + 30}`} stroke={ink} strokeWidth={68} strokeLinecap="round" fill="none" />
      <path d={`M ${nx - 10} ${ny} Q ${nx + 50} ${(ny + hy) / 2} ${hx - 10} ${hy + 30}`} stroke={fill} strokeWidth={60} strokeLinecap="round" fill="none" />
      {leg(g, "l1")}
      {/* near wing: folded, or spread wide */}
      {arm > 0.05 ? (
        <g>
          <path d={`M 60 ${hipY - 40} Q ${120 + 60 * arm} ${hipY - 120 - 60 * arm} ${170 + 120 * arm} ${hipY - 30 - 50 * arm} L ${150 + 110 * arm} ${hipY + 10} Q 100 ${hipY} 40 ${hipY - 10} Z`} fill={dark} stroke={ink} strokeWidth={3.5} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M ${70 + i * 10} ${hipY - 30} L ${140 + 120 * arm - i * 18} ${hipY - 30 - 40 * arm + i * 14}`} stroke={ink} strokeWidth={2.5} />
          ))}
        </g>
      ) : (
        <g>
          <path d={`M 50 ${hipY - 50} Q 10 ${hipY - 10} -70 ${hipY + 10} Q 0 ${hipY + 20} 60 ${hipY - 10} Z`} fill={dark} stroke={ink} strokeWidth={3.5} />
          <path d={`M 40 ${hipY - 34} L -40 ${hipY + 8} M 30 ${hipY - 22} L -20 ${hipY + 12}`} stroke={ink} strokeWidth={2.5} />
        </g>
      )}
      {/* head with a tall crest and a deep toothless beak */}
      <g transform={`rotate(${-beak * 12} ${hx} ${hy})`}>
        <path d={`M ${hx - 30} ${hy - 6} Q ${hx - 6} ${hy - 110} ${hx + 36} ${hy - 30} Z`} fill="#C9A27A" stroke={ink} strokeWidth={3.5} />
        <circle cx={hx} cy={hy} r={34} fill={fill} stroke={ink} strokeWidth={3.5} />
        {/* upper beak */}
        <path d={`M ${hx + 22} ${hy - 18} Q ${hx + 74} ${hy - 6} ${hx + 70} ${hy + 18} L ${hx + 26} ${hy + 10} Z`} fill="#8C7F68" stroke={ink} strokeWidth={3.5} />
        {/* lower beak */}
        <path d={`M ${hx + 26} ${hy + 12} L ${hx + 62} ${hy + 20 + beak * 34} Q ${hx + 40} ${hy + 36 + beak * 30} ${hx + 14} ${hy + 26} Z`} fill="#8C7F68" stroke={ink} strokeWidth={3.5} />
        {beak > 0.2 ? <path d={`M ${hx + 28} ${hy + 14} L ${hx + 62} ${hy + 20} L ${hx + 58} ${hy + 18 + beak * 30} Z`} fill="#5A0E16" /> : null}
        {eyesClosed ? (
          <path d={`M ${hx + 2} ${hy - 6} q 8 6 16 0`} stroke={ink} strokeWidth={3.5} fill="none" />
        ) : fierce ? (
          <g>
            <path d={`M ${hx - 2} ${hy - 8} Q ${hx + 10} ${hy + 2} ${hx + 22} ${hy - 6} Q ${hx + 10} ${hy - 16} ${hx - 2} ${hy - 8} Z`} fill="#FFB020" stroke={ink} strokeWidth={2.5} />
            <path d={`M ${hx - 8} ${hy - 22} L ${hx + 26} ${hy - 10}`} stroke={ink} strokeWidth={6} strokeLinecap="round" />
          </g>
        ) : (
          <circle cx={hx + 10} cy={hy - 6} r={5.5} fill={ink} />
        )}
      </g>
    </g>
  );
};
// a fluffy Anzu chick; grow from ~0.3 (hatchling) to ~1 (teen)
export const DinoChick: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; phase?: number; hop?: number; beak?: number }> = ({ x, floor, t, s = 1, facing = 1, phase = 0, hop = 0, beak = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#EFE6D2";
  const y = -Math.abs(Math.sin(t * 0.3 + phase)) * 30 * hop;
  const step = Math.sin(t * 0.3 + phase) * 14 * hop;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <g transform={`translate(0 ${y})`}>
        {limb([[-14, -70], [-10 - step, -30], [-18 - step, 0]], 10, ink, "#B9AE98")}
        {limb([[14, -70], [18 + step, -30], [10 + step, 0]], 10, ink, "#B9AE98")}
        <ellipse cx={0} cy={-100} rx={56} ry={44} fill={fill} stroke={ink} strokeWidth={3.5} />
        {[-40, -20, 0, 20].map((fx) => (
          <path key={fx} d={`M ${fx} ${-140} l 6 -10 l 6 10`} stroke={ink} strokeWidth={2} fill="none" />
        ))}
        <path d={`M -54 -100 l -22 -10 l 6 14 l -8 8 Z`} fill={fill} stroke={ink} strokeWidth={3} />
        <circle cx={40} cy={-150} r={30} fill={fill} stroke={ink} strokeWidth={3.5} />
        <path d={`M 62 -160 Q 90 -152 84 -140 L 64 -142 Z`} fill="#8C7F68" stroke={ink} strokeWidth={3} />
        <path d={`M 64 -140 L 82 ${-138 + beak * 14} L 60 -132 Z`} fill="#8C7F68" stroke={ink} strokeWidth={3} />
        <circle cx={48} cy={-156} r={5} fill={ink} />
      </g>
    </g>
  );
};
// Tyrannosaurus rex
export const TRex: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; walk?: number; phase?: number; roar?: number; lean?: number; eyesGlow?: boolean }> = ({ x, floor, t, s = 1, facing = 1, walk = 0, phase = 0, roar = 0, lean = 0, eyesGlow = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#9A968C";
  const dark = "#7E7A70";
  const g = t * 0.12 * walk + phase;
  const leg = (a: number, key: string, near: boolean) => {
    const o = near ? 40 : -50;
    const sw = Math.sin(a) * 70 * walk;
    const lift = Math.max(0, Math.cos(a)) * 40 * walk;
    return (
      <g key={key}>
        <ellipse cx={20 + o} cy={-330} rx={95} ry={120} fill={near ? fill : dark} stroke={ink} strokeWidth={4} />
        {limb([[40 + o, -260], [10 + o + sw * 0.5, -140 - lift * 0.4], [40 + o + sw, -40 - lift], [80 + o + sw, -lift]], 72, ink, near ? fill : dark)}
        <path d={`M ${60 + o + sw} ${-lift} l 80 0`} stroke={ink} strokeWidth={14} strokeLinecap="round" />
      </g>
    );
  };
  const hx = 360;
  const hy = -500 + lean * 60;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {leg(g + Math.PI, "b", false)}
      {/* tail */}
      <path d={`M -120 -430 Q -380 -${430 + Math.sin(t * 0.08 + phase) * 20} -620 ${-380 + Math.sin(t * 0.08 + phase) * 30} Q -380 -300 -100 -300 Z`} fill={fill} stroke={ink} strokeWidth={4} />
      {/* body */}
      <ellipse cx={60} cy={-400} rx={230} ry={140} fill={fill} stroke={ink} strokeWidth={4} />
      <ellipse cx={60} cy={-400} rx={230} ry={140} fill="url(#hatch)" opacity={0.25} />
      {/* neck */}
      <path d={`M 200 -450 Q 290 ${(-450 + hy) / 2 - 30} ${hx - 40} ${hy + 20}`} stroke={ink} strokeWidth={130} strokeLinecap="round" fill="none" />
      <path d={`M 200 -450 Q 290 ${(-450 + hy) / 2 - 30} ${hx - 40} ${hy + 20}`} stroke={fill} strokeWidth={122} strokeLinecap="round" fill="none" />
      {/* tiny arm */}
      {limb([[230, -380], [270, -340], [300, -350]], 16, ink, fill)}
      {leg(g, "f", true)}
      {/* huge head */}
      <g transform={`rotate(${-roar * 14} ${hx - 40} ${hy})`}>
        <path d={`M ${hx - 90} ${hy - 60} Q ${hx + 40} ${hy - 110} ${hx + 230} ${hy - 50} L ${hx + 240} ${hy + 10} L ${hx - 80} ${hy + 30} Z`} fill={fill} stroke={ink} strokeWidth={4} />
        <path d={`M ${hx - 70} ${hy + 30} L ${hx + 220} ${hy + 10 + roar * 70} Q ${hx + 100} ${hy + 90 + roar * 70} ${hx - 60} ${hy + 80} Z`} fill={fill} stroke={ink} strokeWidth={4} />
        {roar > 0.15 ? <path d={`M ${hx - 60} ${hy + 28} L ${hx + 236} ${hy + 10} L ${hx + 218} ${hy + 10 + roar * 66} Z`} fill="#5A0E16" /> : null}
        {Array.from({ length: 8 }, (_, i) => (
          <path key={`u${i}`} d={`M ${hx - 30 + i * 32} ${hy + 18} l 9 ${16 + (i % 2) * 6} l 9 ${-16 - (i % 2) * 6}`} fill="#FBFAF6" stroke={ink} strokeWidth={2} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <path key={`l${i}`} d={`M ${hx - 20 + i * 34} ${hy + 30 + roar * 64 * (i / 7)} l 9 ${-16} l 9 16`} fill="#FBFAF6" stroke={ink} strokeWidth={2} />
        ))}
        <circle cx={hx + 210} cy={hy - 40} r={6} fill={ink} />
        {eyesGlow ? <path d={`M ${hx + 20} ${hy - 50} Q ${hx + 40} ${hy - 38} ${hx + 60} ${hy - 48} Q ${hx + 40} ${hy - 60} ${hx + 20} ${hy - 50} Z`} fill="#FFB020" stroke={ink} strokeWidth={3} /> : <circle cx={hx + 40} cy={hy - 48} r={9} fill={ink} />}
        <path d={`M ${hx + 6} ${hy - 72} L ${hx + 74} ${hy - 52}`} stroke={ink} strokeWidth={8} strokeLinecap="round" />
      </g>
    </g>
  );
};
// Triceratops
export const Triceratops: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; walk?: number; phase?: number }> = ({ x, floor, t, s = 1, facing = 1, walk = 0, phase = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#B4AC9C";
  const g = t * 0.12 * walk + phase;
  const leg = (lx: number, a: number) => limb([[lx, -150], [lx + Math.sin(a) * 26 * walk, -6]], 46, ink, fill, `${lx}`);
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {leg(-120, g + 1)}
      {leg(130, g + 2.6)}
      <path d="M -180 -210 Q -300 -200 -360 -120 Q -280 -150 -170 -140 Z" fill={fill} stroke={ink} strokeWidth={4} />
      <ellipse cx={0} cy={-200} rx={210} ry={110} fill={fill} stroke={ink} strokeWidth={4} />
      <ellipse cx={0} cy={-200} rx={210} ry={110} fill="url(#hatchLight)" opacity={0.35} />
      {leg(-80, g)}
      {leg(170, g + Math.PI)}
      {/* frill + head */}
      <path d="M 170 -330 Q 260 -380 300 -270 Q 290 -200 230 -170 Z" fill="#CFC6B2" stroke={ink} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={200 + i * 26} cy={-330 + i * 26} r={9} fill={ink} opacity={0.5} />
      ))}
      <path d="M 230 -250 Q 330 -260 380 -190 L 350 -150 Q 270 -140 220 -170 Z" fill={fill} stroke={ink} strokeWidth={4} />
      <path d="M 260 -255 L 340 -340 L 290 -250 Z M 300 -250 L 400 -310 L 330 -240 Z" fill="#F3EEE3" stroke={ink} strokeWidth={3} />
      <path d="M 365 -205 L 400 -240 L 380 -195 Z" fill="#F3EEE3" stroke={ink} strokeWidth={3} />
      <circle cx={300} cy={-225} r={6} fill={ink} />
    </g>
  );
};
// Edmontosaurus (duck-billed), on all fours
export const DuckBill: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; walk?: number; phase?: number }> = ({ x, floor, t, s = 1, facing = 1, walk = 0, phase = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#C2BAA8";
  const g = t * 0.15 * walk + phase;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {limb([[-40, -200], [-40 + Math.sin(g + Math.PI) * 40 * walk, -4]], 38, ink, fill)}
      {limb([[120, -180], [120 + Math.sin(g) * 30 * walk, -4]], 26, ink, fill)}
      <path d="M -120 -250 Q -330 -270 -420 -200 Q -300 -190 -120 -190 Z" fill={fill} stroke={ink} strokeWidth={4} />
      <ellipse cx={20} cy={-240} rx={170} ry={90} fill={fill} stroke={ink} strokeWidth={4} />
      <path d={`M 150 -270 Q 220 -330 260 -330`} stroke={ink} strokeWidth={62} strokeLinecap="round" fill="none" />
      <path d={`M 150 -270 Q 220 -330 260 -330`} stroke={fill} strokeWidth={55} strokeLinecap="round" fill="none" />
      <path d="M 240 -360 Q 300 -370 350 -330 Q 360 -300 320 -300 L 250 -305 Z" fill={fill} stroke={ink} strokeWidth={4} />
      <circle cx={275} cy={-342} r={5} fill={ink} />
      {limb([[-10, -190], [-10 + Math.sin(g) * 40 * walk, -4]], 40, ink, fill)}
      {limb([[100, -170], [100 + Math.sin(g + Math.PI) * 30 * walk, -4]], 26, ink, fill)}
    </g>
  );
};
// Ankylosaurus: low, armoured, with a tail club
export const Ankylo: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; swing?: number }> = ({ x, floor, t, s = 1, facing = 1, swing = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#A8A090";
  const a = swing * 30 + Math.sin(t * 0.06) * 4;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <g transform={`rotate(${a} -160 -100)`}>
        <path d="M -160 -110 L -380 -80" stroke={ink} strokeWidth={34} strokeLinecap="round" />
        <path d="M -160 -110 L -380 -80" stroke={fill} strokeWidth={27} strokeLinecap="round" />
        <ellipse cx={-400} cy={-78} rx={46} ry={32} fill={fill} stroke={ink} strokeWidth={4} />
      </g>
      {[-120, -40, 60, 130].map((lx) => limb([[lx, -80], [lx, -4]], 34, ink, fill, `${lx}`))}
      <path d="M -190 -80 Q -170 -220 20 -230 Q 190 -220 210 -80 Z" fill={fill} stroke={ink} strokeWidth={4} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M ${-150 + i * 40} ${-200 + Math.abs(i - 4) * 12} l 14 -26 l 14 26 Z`} fill="#D8D0BE" stroke={ink} strokeWidth={2.5} />
      ))}
      <path d="M 200 -150 Q 280 -160 280 -100 L 200 -80 Z" fill={fill} stroke={ink} strokeWidth={4} />
      <circle cx={245} cy={-128} r={5} fill={ink} />
    </g>
  );
};
// a mother hen, wings optionally spread over chicks
export const Hen: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; spread?: number }> = ({ x, floor, s = 1, facing = 1, spread = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const fill = "#C98B5A";
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {limb([[-10, -40], [-14, 0]], 8, ink, "#E0A23A")}
      {limb([[14, -40], [18, 0]], 8, ink, "#E0A23A")}
      <path d="M -90 -90 L -120 -150 L -70 -110 Z" fill={fill} stroke={ink} strokeWidth={3} />
      <ellipse cx={0} cy={-80} rx={80} ry={50} fill={fill} stroke={ink} strokeWidth={3.5} />
      {spread > 0 ? (
        <path d={`M 20 -100 Q ${-40 - 70 * spread} ${-150} ${-110 - 40 * spread} ${-40} L ${-60 - 50 * spread} -20 Z`} fill="#A8693E" stroke={ink} strokeWidth={3} />
      ) : null}
      <path d={`M 40 -110 Q ${60 + 80 * spread} ${-150 - 10 * spread} ${100 + 50 * spread} ${-40 + 10 * spread} L ${40 + 30 * spread} -40 Z`} fill="#A8693E" stroke={ink} strokeWidth={3} />
      <circle cx={70} cy={-140} r={26} fill={fill} stroke={ink} strokeWidth={3.5} />
      <path d="M 60 -166 q 6 -16 12 0 q 6 -16 12 0" fill="#D6455D" stroke={ink} strokeWidth={2.5} />
      <path d="M 94 -144 L 110 -138 L 94 -132 Z" fill="#E0A23A" stroke={ink} strokeWidth={2.5} />
      <circle cx={80} cy={-146} r={4} fill={ink} />
    </g>
  );
};

// ======================= ORCA PROPS =======================
// a killer whale, side-on, facing right at facing=1. (x, y) is the body centre.
// rot tilts the whole whale (negative = nose up: breaching / spyhopping).
// tail 0..1 = fluke beat strength. mouth 0..1 opens the jaw. fin = dorsal fin height
// (adult female ~110, big male ~200, calf ~50). notch cuts a nick in the fin (the grandmother).
export const KillerWhale: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1; rot?: number; tail?: number; mouth?: number; fin?: number; notch?: boolean; eyeGlow?: boolean; phase?: number; fierce?: boolean }> = ({ x, y, t, s = 1, facing = 1, rot = 0, tail = 0.6, mouth = 0, fin = 110, notch = false, eyeGlow = false, phase = 0, fierce = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const black = "#1C1C24";
  const white = "#F6F2E8";
  const beat = Math.sin(t * 0.16 + phase) * tail;
  const flex = beat * 6;
  const jaw = mouth * 26;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s}) rotate(${rot})`} filter={st.propFilter}>
      {/* far pectoral fin */}
      <path d="M 70 34 Q 40 70 30 96 Q 60 84 96 40 Z" fill="#2A2A33" stroke={ink} strokeWidth={3} />
      {/* tail stock + flukes, beating */}
      <g transform={`rotate(${flex} -170 0)`}>
        <path d="M -130 -36 Q -190 -16 -222 -6 L -222 8 Q -190 18 -130 40 Z" fill={black} stroke={ink} strokeWidth={4} />
        <g transform={`rotate(${beat * 18} -222 0)`}>
          <path d="M -218 -4 Q -250 -40 -300 -58 Q -290 -22 -262 0 Q -290 22 -300 58 Q -250 40 -218 4 Z" fill={black} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
        </g>
      </g>
      {/* dorsal fin */}
      <path
        d={notch
          ? `M 40 -66 Q 10 ${-66 - fin * 0.6} ${-18} ${-64 - fin} Q ${-22} ${-64 - fin * 0.7} ${-30} ${-64 - fin * 0.55} L ${-46} ${-64 - fin * 0.5} L ${-36} ${-64 - fin * 0.42} Q ${-44} ${-64 - fin * 0.2} -70 -56 Z`
          : `M 40 -66 Q 10 ${-66 - fin * 0.6} ${-18} ${-64 - fin} Q ${-30} ${-64 - fin * 0.5} -70 -56 Z`}
        fill={black}
        stroke={ink}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* body */}
      <path d="M 238 8 Q 232 -40 160 -60 Q 40 -84 -80 -58 Q -160 -38 -200 -12 L -200 14 Q -150 34 -40 54 Q 100 64 176 40 Q 230 28 238 8 Z" fill={black} stroke={ink} strokeWidth={4.5} strokeLinejoin="round" />
      {/* white belly + flank patch */}
      <path d="M 210 26 Q 150 50 60 50 Q 0 48 -40 40 Q 20 32 80 30 Q 160 26 210 26 Z" fill={white} stroke={ink} strokeWidth={2.5} />
      <path d="M -30 44 Q -80 6 -140 16 Q -110 34 -40 52 Z" fill={white} stroke={ink} strokeWidth={2.5} />
      {mouth > 0.1 ? <path d={`M 132 18 L 238 8 Q 200 ${26 + jaw * 1.4} 132 ${24 + jaw * 0.3} Z`} fill="#8E3B4A" stroke={ink} strokeWidth={3} /> : null}
      {/* lower jaw (opens) */}
      <g transform={`rotate(${jaw} 140 18)`}>
        <path d="M 236 10 Q 230 34 180 40 Q 150 42 130 30 L 140 16 Z" fill={black} stroke={ink} strokeWidth={4} />
        {mouth > 0.1 ? [150, 170, 190, 210].map((tx) => <path key={tx} d={`M ${tx} 18 l 5 -10 l 5 10 Z`} fill={white} stroke={ink} strokeWidth={1.5} />) : null}
      </g>
      {/* grey saddle patch behind the fin */}
      <path d="M 20 -70 Q -40 -48 -110 -50 Q -60 -78 20 -70 Z" fill="#7C7C88" opacity={0.85} />
      {/* white eye patch */}
      <ellipse cx={128} cy={-26} rx={34} ry={13} transform="rotate(-12 128 -26)" fill={white} stroke={ink} strokeWidth={2.5} />
      {/* eye (just in front of / below the patch, like a real orca) */}
      {eyeGlow ? <circle cx={158} cy={-12} r={9} fill="#FFE14D" opacity={0.6} /> : null}
      <circle cx={158} cy={-12} r={4.5} fill={eyeGlow ? "#FFE14D" : white} stroke={ink} strokeWidth={1.5} />
      {fierce ? <path d="M 140 -24 L 176 -16" stroke={ink} strokeWidth={5} strokeLinecap="round" /> : null}
      {/* near pectoral fin (paddle) */}
      <path d={`M 110 36 Q ${80 + beat * 6} 90 ${60 + beat * 8} 116 Q 104 100 140 42 Z`} fill={black} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
      {/* blowhole */}
      <path d="M 110 -60 q 8 -4 16 0" stroke="#7C7C88" strokeWidth={3} fill="none" />
    </g>
  );
};

// a silver salmon, side-on, facing right
export const Salmon: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1; rot?: number; phase?: number }> = ({ x, y, t, s = 1, facing = 1, rot = 0, phase = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const w = Math.sin(t * 0.5 + phase) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s}) rotate(${rot})`}>
      <g transform={`rotate(${w} -36 0)`}>
        <path d="M -34 0 L -60 -18 L -54 0 L -60 18 Z" fill="#9FB0B8" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
      </g>
      <path d="M 50 0 Q 30 -22 -10 -18 Q -30 -12 -38 0 Q -30 12 -10 16 Q 30 20 50 0 Z" fill="#C9D3D6" stroke={ink} strokeWidth={3} />
      <path d="M 40 4 Q 0 12 -30 2" stroke="#D6455D" strokeWidth={3} fill="none" opacity={0.7} />
      <circle cx={34} cy={-4} r={3} fill={ink} />
    </g>
  );
};

// ======================= WISH FILM PROPS =======================
// the wish machine: a wooden cabinet with brass trim, a round screen, a coin slot and a big lever.
// pull 0..1 swings the lever down; glow 0..1 lights it up; screen = text on the screen; sparks = crackles
export const WishMachine: React.FC<{ x: number; floor: number; t: number; s?: number; pull?: number; glow?: number; screen?: string; sparks?: number; label?: boolean; off?: boolean }> = ({ x, floor, t, s = 1, pull = 0, glow = 0, screen = "WISH?", sparks = 0, label = true, off = false }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const brass = "#C9A24A";
  const wood = "#8C5E3C";
  const blink = off ? 0 : 0.75 + 0.25 * Math.sin(t * 0.25);
  return (
    <g transform={`translate(${x} ${floor}) scale(${s})`} filter={st.propFilter}>
      {glow > 0 ? <Glow id={`wm-${Math.round(x)}`} cx={0} cy={-260} r={420} color="#A5F27A" intensity={0.8 * glow} /> : null}
      {/* legs + cabinet */}
      <rect x={-130} y={-40} width={26} height={40} fill={wood} stroke={ink} strokeWidth={4} />
      <rect x={104} y={-40} width={26} height={40} fill={wood} stroke={ink} strokeWidth={4} />
      <path d="M -150 -40 L -150 -420 Q -150 -470 -100 -470 L 100 -470 Q 150 -470 150 -420 L 150 -40 Z" fill={wood} stroke={ink} strokeWidth={5} />
      <path d="M -150 -40 L -150 -420 Q -150 -470 -100 -470 L 100 -470 Q 150 -470 150 -420 L 150 -40 Z" fill="url(#hatchLight)" opacity={0.4} />
      <rect x={-150} y={-200} width={300} height={16} fill={brass} stroke={ink} strokeWidth={3} />
      {/* screen */}
      <circle cx={0} cy={-340} r={92} fill={brass} stroke={ink} strokeWidth={5} />
      <circle cx={0} cy={-340} r={74} fill={off ? "#2B2F2A" : "#163020"} stroke={ink} strokeWidth={4} />
      {!off ? <circle cx={0} cy={-340} r={74} fill="#6FE38A" opacity={0.12 + 0.25 * glow} /> : null}
      <text x={0} y={-326} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={screen.length > 6 ? 34 : 46} fill="#9CF5AE" opacity={blink}>
        {off ? "" : screen}
      </text>
      {/* coin slot + button */}
      <rect x={-30} y={-160} width={60} height={12} rx={6} fill="#2A2A2A" stroke={brass} strokeWidth={3} />
      <circle cx={-80} cy={-120} r={20} fill="#D6455D" stroke={ink} strokeWidth={4} />
      {/* output tray */}
      <path d="M -70 -90 L 70 -90 L 56 -60 L -56 -60 Z" fill="#3A2A20" stroke={ink} strokeWidth={4} />
      {/* label */}
      {label ? (
        <g transform="rotate(-4 70 -130)">
          <rect x={40} y={-150} width={90} height={34} fill="#F3EEE3" stroke={ink} strokeWidth={2.5} />
          <path d="M 48 -138 h 72 M 48 -128 h 60" stroke={ink} strokeWidth={2} opacity={0.6} />
        </g>
      ) : null}
      {/* lever */}
      <g transform={`rotate(${-35 + 110 * pull} 150 -300)`}>
        <rect x={150} y={-306} width={130} height={14} rx={7} fill="#9A9A9A" stroke={ink} strokeWidth={4} />
        <circle cx={290} cy={-299} r={24} fill="#D6455D" stroke={ink} strokeWidth={4} />
      </g>
      <circle cx={150} cy={-300} r={14} fill={brass} stroke={ink} strokeWidth={4} />
      {/* sparks */}
      {sparks > 0
        ? Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + t * 0.3;
            const r = 110 + ((t * 9 + i * 23) % 60);
            return <path key={i} d={`M ${Math.cos(a) * r} ${-340 + Math.sin(a) * r} l ${Math.cos(a) * 22} ${Math.sin(a) * 22}`} stroke="#F2E86A" strokeWidth={5} strokeLinecap="round" opacity={sparks * (0.5 + 0.5 * Math.sin(t + i))} />;
          })
        : null}
    </g>
  );
};

// a small round pet dog, side-on, facing right. walk 0..1, wag 0..1, tag shows a little name tag on the collar
export const Pup: React.FC<{ x: number; floor: number; t: number; s?: number; facing?: 1 | -1; walk?: number; wag?: number; tag?: boolean; fill?: string; lookUp?: number; jump?: number }> = ({ x, floor, t, s = 1, facing = 1, walk = 0, wag = 1, tag = true, fill = "#D9B27C", lookUp = 0, jump = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const g = Math.sin(t * 0.6) * 14 * walk;
  const hop = -Math.abs(Math.sin(t * 0.3)) * 30 * jump;
  const tail = Math.sin(t * 0.9) * 22 * wag;
  return (
    <g transform={`translate(${x} ${floor + hop}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      {[[-40, g], [-22, -g], [28, -g], [46, g]].map(([lx, sw], i) => (
        <path key={i} d={`M ${lx} -46 L ${lx + sw} -4`} stroke={ink} strokeWidth={16} strokeLinecap="round" />
      ))}
      {[[-40, g], [-22, -g], [28, -g], [46, g]].map(([lx, sw], i) => (
        <path key={`f${i}`} d={`M ${lx} -46 L ${lx + sw} -4`} stroke={i % 2 ? "#C49A63" : fill} strokeWidth={10} strokeLinecap="round" />
      ))}
      <g transform={`rotate(${tail} -62 -70)`}>
        <path d="M -62 -70 Q -96 -96 -88 -124" stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M -62 -70 Q -96 -96 -88 -124" stroke={fill} strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
      <ellipse cx={0} cy={-66} rx={74} ry={36} fill={fill} stroke={ink} strokeWidth={4} />
      <ellipse cx={-10} cy={-60} rx={26} ry={16} fill="#F3EEE3" opacity={0.6} />
      <g transform={`rotate(${-18 * lookUp} 60 -96)`}>
        <circle cx={74} cy={-104} r={36} fill={fill} stroke={ink} strokeWidth={4} />
        <ellipse cx={104} cy={-94} rx={20} ry={14} fill="#F3EEE3" stroke={ink} strokeWidth={3} />
        <circle cx={120} cy={-98} r={7} fill={ink} />
        <path d={`M 50 -132 Q 30 -110 ${44 + Math.sin(t * 0.4) * 3} -80`} stroke={ink} strokeWidth={4} fill="#8C6A44" />
        <circle cx={86} cy={-114} r={5} fill={ink} />
        <path d="M 104 -82 q 8 6 14 0" stroke={ink} strokeWidth={2.5} fill="none" />
        {/* collar + tag */}
        <path d="M 46 -78 Q 70 -66 96 -76" stroke="#D6455D" strokeWidth={9} fill="none" />
        {tag ? <circle cx={74} cy={-62} r={10} fill="#F2C14E" stroke={ink} strokeWidth={3} /> : null}
      </g>
    </g>
  );
};

// ======================= TRENCH FILM PROPS =======================
// a one-person deep-sea sub: a glass sphere in a steel ring, two lamps, iron ballast weights hung from
// electromagnets underneath. Draw part="back" first, then the pilot, then part="front".
// lamps 0..1, panel 0..1 (inside lights), drop 0..1 (weights fall away), squeeze 0..1 (pressure wobble)
export const MiniSub: React.FC<{ x: number; y: number; t: number; s?: number; part: "back" | "front"; lamps?: number; panel?: number; drop?: number; squeeze?: number; cable?: number; crack?: number; facing?: 1 | -1 }> = ({ x, y, t, s = 1, part, lamps = 1, panel = 1, drop = 0, squeeze = 0, cable = 0, crack = 0, facing = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const sq = 1 + squeeze * 0.025 * Math.sin(t * 1.7);
  const R = 170;
  if (part === "back") {
    return (
      <g transform={`translate(${x} ${y}) scale(${s * facing * sq} ${s / sq})`}>
        <circle cx={0} cy={0} r={R} fill="#27313B" />
        <circle cx={0} cy={0} r={R} fill="url(#hatch)" opacity={0.25} />
        <path d={`M -90 110 Q 0 90 90 110 L 80 150 L -80 150 Z`} fill="#4A4F55" stroke={ink} strokeWidth={4} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing * sq} ${s / sq})`}>
      {/* lamp beams */}
      {lamps > 0 ? (
        <g opacity={lamps}>
          <path d={`M 190 40 L 900 -160 L 900 300 Z`} fill="#F7E9A8" opacity={0.22} />
          <path d={`M 190 40 L 700 -60 L 700 180 Z`} fill="#F7E9A8" opacity={0.18} />
        </g>
      ) : null}
      {/* cable */}
      {cable > 0 ? <line x1={0} y1={-R - 40} x2={0} y2={-R - 40 - 1400 * cable} stroke={ink} strokeWidth={6} /> : null}
      {/* inside panel */}
      <g filter={st.propFilter}>
        <rect x={-70} y={60} width={140} height={46} rx={8} fill="#3A3F45" stroke={ink} strokeWidth={3} />
        {[-46, -18, 10, 38].map((px, i) => (
          <circle key={i} cx={px} cy={83} r={8} fill={panel > 0.5 ? (i === 3 ? "#FF6B6B" : "#7BE38A") : "#2A2A2A"} />
        ))}
      </g>
      {panel > 0.5 ? <Glow id={`panel-${Math.round(x)}`} cx={0} cy={83} r={110} color="#7BE38A" intensity={0.35 * panel} /> : null}
      {/* glass */}
      <circle cx={0} cy={0} r={R} fill="#BFE6F2" opacity={0.18} />
      <path d={`M -110 -90 Q -60 -140 10 -150`} stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.5} strokeLinecap="round" />
      {crack > 0 ? <path d={`M 60 -40 l ${30 * crack} ${-20 * crack} l ${10 * crack} ${-30 * crack} M 60 -40 l ${34 * crack} ${16 * crack} l ${26 * crack} ${-4 * crack} M 60 -40 l ${-10 * crack} ${36 * crack}`} stroke="#FFFFFF" strokeWidth={3} fill="none" /> : null}
      <g filter={st.propFilter}>
        <circle cx={0} cy={0} r={R} fill="none" stroke="#E0A33A" strokeWidth={26} />
        <circle cx={0} cy={0} r={R} fill="none" stroke={ink} strokeWidth={4} />
        <circle cx={0} cy={0} r={R + 13} fill="none" stroke={ink} strokeWidth={4} />
        {/* top hatch */}
        <rect x={-50} y={-R - 44} width={100} height={36} rx={10} fill="#E0A33A" stroke={ink} strokeWidth={4} />
        {/* lamps */}
        {[-1, 1].map((k) => (
          <g key={k}>
            <rect x={150} y={20 + k * 40} width={50} height={34} rx={8} fill="#9AA3AB" stroke={ink} strokeWidth={4} />
            <circle cx={200} cy={37 + k * 40} r={10} fill={lamps > 0.3 ? "#FFF3B0" : "#555"} stroke={ink} strokeWidth={3} />
          </g>
        ))}
        {/* skids + magnets */}
        <path d={`M -140 ${R} L -170 ${R + 60} M 140 ${R} L 170 ${R + 60} M -200 ${R + 60} L 200 ${R + 60}`} stroke={ink} strokeWidth={8} strokeLinecap="round" />
        {[-90, 90].map((mx) => (
          <rect key={mx} x={mx - 26} y={R + 4} width={52} height={30} fill="#B0B6BC" stroke={ink} strokeWidth={4} />
        ))}
      </g>
      {/* iron ballast weights */}
      {[-90, 90].map((mx, i) => {
        const dy = drop * (500 + i * 80);
        return (
          <g key={mx} transform={`translate(${mx} ${R + 34 + dy}) rotate(${drop * (i ? 25 : -20)})`} opacity={1 - Math.max(0, drop - 0.8) * 5} filter={st.propFilter}>
            <rect x={-40} y={0} width={80} height={70} fill="#4D5257" stroke={ink} strokeWidth={4} />
            <rect x={-40} y={0} width={80} height={70} fill="url(#hatch)" opacity={0.5} />
            <text x={0} y={46} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={28} fill="#DDD">
              IRON
            </text>
          </g>
        );
      })}
    </g>
  );
};

// a big deep-sea anglerfish, side-on facing left (facing=1). mouth 0..1, glow = lure brightness
export const DeepAngler: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1; mouth?: number; glow?: number; eye?: number }> = ({ x, y, t, s = 1, facing = 1, mouth = 0.5, glow = 1, eye = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const sway = Math.sin(t * 0.12) * 14;
  const open = 40 + mouth * 110;
  const lure: P2 = [-300 + sway, -260 + Math.sin(t * 0.09) * 10];
  const teeth = (y0: number, dir: 1 | -1, n: number) =>
    Array.from({ length: n }, (_, i) => {
      const tx = -250 + i * 34;
      const h = 34 + (i % 3) * 16;
      return <path key={i} d={`M ${tx} ${y0} L ${tx + 9} ${y0 + dir * h} L ${tx + 18} ${y0}`} fill="#F7F1E4" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />;
    });
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
      {glow > 0 ? <Glow id={`angl-${Math.round(x)}-${Math.round(y)}`} cx={lure[0]} cy={lure[1]} r={260} color="#9FF3FF" intensity={0.9 * glow} /> : null}
      <g filter={st.propFilter}>
        {/* tail + fins */}
        <path d={`M 230 0 L 380 ${-110 + sway * 0.5} L 360 0 L 380 ${110 + sway * 0.5} Z`} fill="#2E2A30" stroke={ink} strokeWidth={5} />
        <path d="M 60 -150 Q 120 -230 170 -140" fill="#2E2A30" stroke={ink} strokeWidth={5} />
        {/* body: huge head, open jaw at the left */}
        <path d={`M 240 0 Q 230 -170 40 -190 Q -180 -200 -270 ${-open} L -90 -10 L -270 ${open} Q -200 190 20 180 Q 220 160 240 0 Z`} fill="#3A343C" stroke={ink} strokeWidth={6} />
        <path d={`M 240 0 Q 230 -170 40 -190 Q -180 -200 -270 ${-open} L -90 -10 L -270 ${open} Q -200 190 20 180 Q 220 160 240 0 Z`} fill="url(#hatch)" opacity={0.5} />
        {/* mouth inside */}
        <path d={`M -270 ${-open} L -90 -10 L -270 ${open} Z`} fill="#120E14" />
        {teeth(-open + 4, 1, 6)}
        {teeth(open - 4, -1, 6)}
        {/* eye */}
        <circle cx={-80} cy={-110} r={30} fill="#F7F1E4" stroke={ink} strokeWidth={4} />
        <circle cx={-88} cy={-108} r={13} fill={eye > 0 ? "#9FF3FF" : ink} />
        {/* lure stalk */}
        <path d={`M -40 -185 Q -160 -330 ${lure[0]} ${lure[1]}`} stroke={ink} strokeWidth={7} fill="none" />
      </g>
      <circle cx={lure[0]} cy={lure[1]} r={24} fill={glow > 0.2 ? "#DFFBFF" : "#555"} stroke={ink} strokeWidth={3} />
    </g>
  );
};
export const deepAnglerLure = (x: number, y: number, t: number, s = 1, facing: 1 | -1 = 1): P2 => [x + facing * s * (-300 + Math.sin(t * 0.12) * 14), y + s * (-260 + Math.sin(t * 0.09) * 10)];

// vampire squid: a red-brown dome with a webbed cloak of arms. inside 0..1 = arms flipped over its head
export const VampireSquid: React.FC<{ x: number; y: number; t: number; s?: number; inside?: number }> = ({ x, y, t, s = 1, inside = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const flap = Math.sin(t * 0.15) * 0.2;
  const k = 1 - 2 * inside; // arms point down (1) .. up over the body (-1)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Glow id={`vs-${Math.round(x)}`} cx={0} cy={0} r={150} color="#9FF3FF" intensity={0.35} />
      <g filter={st.propFilter}>
        <path d={`M -80 0 Q ${-120} ${k * (90 + flap * 60)} 0 ${k * 150} Q 120 ${k * (90 - flap * 60)} 80 0 Z`} fill="#8E3B44" stroke={ink} strokeWidth={4} opacity={0.95} />
        {[-60, -20, 20, 60].map((ax, i) => (
          <path key={i} d={`M ${ax * 0.6} ${k * 20} L ${ax} ${k * 140}`} stroke={ink} strokeWidth={3} />
        ))}
        <path d="M -80 0 Q -70 -110 0 -120 Q 70 -110 80 0 Z" fill="#A4434E" stroke={ink} strokeWidth={4} opacity={1 - inside * 0.7} />
        <path d="M -90 -60 q -30 -10 -36 14 M 90 -60 q 30 -10 36 14" stroke={ink} strokeWidth={4} fill="#A4434E" />
        <circle cx={-26} cy={-40} r={14} fill="#9FF3FF" stroke={ink} strokeWidth={3} opacity={1 - inside * 0.8} />
        <circle cx={26} cy={-40} r={14} fill="#9FF3FF" stroke={ink} strokeWidth={3} opacity={1 - inside * 0.8} />
      </g>
    </g>
  );
};

// a small lanternfish with a row of glowing dots
export const Lanternfish: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1 }> = ({ x, y, t, s = 1, facing = -1 }) => {
  const st = useArtStyle();
  const wag = Math.sin(t * 0.7 + x * 0.02) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
      <path d={`M -28 0 L -50 ${-14 + wag} L -50 ${14 + wag} Z`} fill="#3E4652" stroke={st.outline} strokeWidth={2.5} />
      <ellipse cx={0} cy={0} rx={34} ry={14} fill="#4C5664" stroke={st.outline} strokeWidth={2.5} />
      <circle cx={20} cy={-3} r={6} fill="#F7F1E4" />
      <circle cx={21} cy={-3} r={3} fill={st.outline} />
      {[-20, -10, 0, 10].map((dx) => (
        <circle key={dx} cx={dx} cy={8} r={3.2} fill="#9FF3FF" />
      ))}
    </g>
  );
};

// ======================= DOGS FILM PROPS =======================
// A street dog, side view, facing right at facing=1, feet on `floor`. About 200px long, 125px at the shoulder.
// pose: stand | walk | run | sit | lie. yawn 0..1 (jaw wide, eyes shut), snarl 0..1 (teeth, flat ears, glare),
// puppy 0..1 (inner eyebrow raised), notch = a bite out of the ear (Grey), spot = a patch colour.
export type StreetDogProps = {
  x: number;
  floor: number;
  t: number;
  s?: number;
  facing?: 1 | -1;
  pose?: "stand" | "walk" | "run" | "sit" | "lie";
  fill?: string;
  spot?: string;
  ears?: "up" | "floppy";
  tail?: "up" | "down" | "curl";
  yawn?: number;
  snarl?: number;
  puppy?: number;
  notch?: boolean;
  phase?: number;
  headTilt?: number; // degrees
  bark?: number; // 0..1 mouth open + bark lines
  sleep?: boolean;
  long?: number; // body length multiplier (1 = normal)
  eyeGlow?: string; // glowing eye colour (thumbnails)
};
export const StreetDog: React.FC<StreetDogProps> = ({ x, floor, t, s = 1, facing = 1, pose = "stand", fill = "#CFC6B5", spot, ears = "up", tail = "down", yawn = 0, snarl = 0, puppy = 0, notch = false, phase = 0, headTilt = 0, bark = 0, sleep = false, long = 1, eyeGlow }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const run = pose === "run" ? 1 : 0;
  const walk = pose === "walk" ? 1 : 0;
  const g = t * (0.6 * run + 0.25 * walk) + phase;
  const bob = run ? -Math.abs(Math.sin(g)) * 8 : walk ? -Math.abs(Math.sin(g)) * 2 : 0;
  const breathe = Math.sin(t * 0.13 + phase) * 1.5;
  const L = 70 * long;
  const sit = pose === "sit";
  const lie = pose === "lie";
  // body + head anchors
  const bx = sit ? -14 : 0;
  const by = (lie ? -28 : sit ? -62 : -84) + bob;
  const bodyRot = sit ? -32 : 0;
  const hx = sit ? 46 : lie ? L + 18 : L + 10;
  const hy = (sit ? -138 : lie ? -46 : -122) + bob + (snarl > 0 ? 10 * snarl : 0);
  const legW = 13;
  const legPath = (x0: number, y0: number, x1: number, y1: number) => <path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2 + 4} ${(y0 + y1) / 2} ${x1} ${y1}`} stroke={ink} strokeWidth={legW + 6} strokeLinecap="round" fill="none" />;
  const legFill = (x0: number, y0: number, x1: number, y1: number) => <path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2 + 4} ${(y0 + y1) / 2} ${x1} ${y1}`} stroke={fill} strokeWidth={legW} strokeLinecap="round" fill="none" />;
  const legs: [number, number, number, number][] = [];
  if (lie) {
    legs.push([L - 10, -16, L + 30, -6], [L - 30, -14, L + 10, -4], [-L + 20, -16, -L + 40, -4]);
  } else if (sit) {
    legs.push([30, -86, 34, -2], [14, -86, 18, -2], [-46, -16, -10, -2]);
  } else {
    const sw = 26 * run + 12 * walk;
    const yl = by + 18;
    const ft = (a: number) => -Math.max(0, Math.sin(a)) * (10 * run + 6 * walk);
    legs.push(
      [L - 18, yl, L - 18 + Math.sin(g) * sw, ft(g)],
      [L - 34, yl, L - 34 + Math.sin(g + Math.PI) * sw, ft(g + Math.PI)],
      [-L + 22, yl, -L + 22 + Math.sin(g + Math.PI * 0.5) * sw, ft(g + Math.PI * 0.5)],
      [-L + 6, yl, -L + 6 + Math.sin(g + Math.PI * 1.5) * sw, ft(g + Math.PI * 1.5)],
    );
  }
  // tail
  const tw = Math.sin(t * (snarl > 0 ? 0.4 : 0.25) + phase) * (tail === "down" ? 4 : 8);
  const tb: [number, number] = sit ? [-62, -26] : lie ? [-L - 2, -30] : [-L + 2, by - 8];
  const tailD =
    tail === "up" || snarl > 0.5
      ? `M ${tb[0]} ${tb[1]} q -30 -20 ${-26 + tw} -64`
      : tail === "curl"
        ? `M ${tb[0]} ${tb[1]} q -34 -10 -30 -44 q 4 -20 ${22 + tw} -10`
        : sit || lie
          ? `M ${tb[0]} ${tb[1]} q -30 10 ${-60 + tw} 18`
          : `M ${tb[0]} ${tb[1]} q -26 14 ${-30 + tw} 52`;
  // mouth
  const jaw = Math.max(yawn * 34, bark * 18, snarl * 12);
  const shut = sleep || yawn > 0.5;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s})`} filter={st.propFilter}>
      <path d={tailD} stroke={ink} strokeWidth={17} strokeLinecap="round" fill="none" />
      <path d={tailD} stroke={fill} strokeWidth={11} strokeLinecap="round" fill="none" />
      {legs.slice(1).map(([a, b, c, d2], i) => (
        <g key={`b${i}`}>
          {legPath(a, b, c, d2)}
          {legFill(a, b, c, d2)}
        </g>
      ))}
      {sit ? <ellipse cx={-34} cy={-34} rx={36} ry={32} fill={fill} stroke={ink} strokeWidth={3.5} /> : null}
      <g transform={`rotate(${bodyRot} ${bx} ${by})`}>
        <ellipse cx={bx} cy={by} rx={L + breathe * 0.4} ry={(lie ? 24 : 30) + breathe * 0.5} fill={fill} stroke={ink} strokeWidth={3.5} />
        {spot ? <ellipse cx={bx - L * 0.3} cy={by - 8} rx={L * 0.38} ry={16} fill={spot} opacity={0.9} /> : null}
        <ellipse cx={bx} cy={by} rx={L} ry={lie ? 24 : 30} fill="url(#hatchLight)" opacity={0.35} />
        {snarl > 0 ? (
          <path d={`M ${bx + L * 0.7} ${by - 26} ${Array.from({ length: 7 }, (_, i) => `l ${-L * 0.14} ${i % 2 ? 8 : -14 * snarl}`).join(" ")}`} stroke={ink} strokeWidth={3} fill={fill} />
        ) : null}
      </g>
      {legs.slice(0, 1).map(([a, b, c, d2], i) => (
        <g key={`f${i}`}>
          {legPath(a, b, c, d2)}
          {legFill(a, b, c, d2)}
        </g>
      ))}
      {/* neck */}
      {!lie ? <path d={`M ${sit ? 16 : L - 30} ${sit ? -96 : by - 10} L ${hx - 8} ${hy + 10}`} stroke={ink} strokeWidth={36} strokeLinecap="round" /> : null}
      {!lie ? <path d={`M ${sit ? 16 : L - 30} ${sit ? -96 : by - 10} L ${hx - 8} ${hy + 10}`} stroke={fill} strokeWidth={29} strokeLinecap="round" /> : null}
      {/* head */}
      <g transform={`rotate(${headTilt - yawn * 18} ${hx} ${hy})`}>
        {/* back ear */}
        {ears === "up" ? (
          <path d={`M ${hx - 16} ${hy - 16} L ${hx - 22 - snarl * 18} ${hy - 50 + snarl * 30} L ${hx - 2} ${hy - 22} Z`} fill={fill} stroke={ink} strokeWidth={3} />
        ) : null}
        {/* lower jaw */}
        <g transform={`rotate(${jaw} ${hx + 10} ${hy + 6})`}>
          <path d={`M ${hx + 4} ${hy + 6} L ${hx + 44} ${hy + 8} Q ${hx + 48} ${hy + 18} ${hx + 38} ${hy + 20} L ${hx + 4} ${hy + 18} Z`} fill={fill} stroke={ink} strokeWidth={3} />
          {jaw > 4 ? <path d={`M ${hx + 10} ${hy + 9} L ${hx + 42} ${hy + 10}`} stroke="#D9707E" strokeWidth={5} /> : null}
          {snarl > 0.3 ? <path d={`M ${hx + 28} ${hy + 8} l 3 -9 l 3 9 M ${hx + 16} ${hy + 8} l 2 -6 l 2 6`} fill="#FFFFFF" stroke={ink} strokeWidth={1.5} /> : null}
        </g>
        {jaw > 4 ? <path d={`M ${hx + 4} ${hy + 6} L ${hx + 44} ${hy + 6} L ${hx + 30} ${hy + 6 + jaw * 0.6} Z`} fill="#5A1F2A" /> : null}
        <circle cx={hx} cy={hy - 4} r={27} fill={fill} stroke={ink} strokeWidth={3.5} />
        {/* snout */}
        <path d={`M ${hx + 8} ${hy - 14} L ${hx + 46} ${hy - 6} Q ${hx + 54} ${hy + 2} ${hx + 46} ${hy + 8} L ${hx + 6} ${hy + 10} Z`} fill={fill} stroke={ink} strokeWidth={3.5} />
        <ellipse cx={hx + 50} cy={hy - 3} rx={7} ry={6} fill={ink} />
        {snarl > 0.3 ? (
          <g>
            <path d={`M ${hx + 14} ${hy + 6} l 3 9 l 3 -9 M ${hx + 26} ${hy + 6} l 3 11 l 3 -11 M ${hx + 38} ${hy + 6} l 2 7 l 2 -7`} fill="#FFFFFF" stroke={ink} strokeWidth={1.5} />
            <path d={`M ${hx + 16} ${hy - 12} q 5 -4 10 0 M ${hx + 26} ${hy - 10} q 5 -4 10 0`} stroke={ink} strokeWidth={2} fill="none" />
          </g>
        ) : null}
        {jaw > 4 && snarl < 0.3 ? <path d={`M ${hx + 40} ${hy + 6} l 2 7 l 2 -7`} fill="#FFFFFF" stroke={ink} strokeWidth={1.5} /> : null}
        {/* eye + brow */}
        {shut ? (
          <path d={`M ${hx + 2} ${hy - 12} q 7 5 14 0`} stroke={ink} strokeWidth={3} fill="none" />
        ) : (
          <g>
            {eyeGlow ? <circle cx={hx + 9} cy={hy - 12} r={13} fill={eyeGlow} opacity={0.45} /> : null}
            <circle cx={hx + 9} cy={hy - 12} r={eyeGlow ? 6.5 : snarl > 0.3 ? 4 : 5.5} fill={eyeGlow ?? (snarl > 0.5 ? "#F2C14E" : ink)} stroke={snarl > 0.5 || eyeGlow ? ink : "none"} strokeWidth={1.5} />
            <circle cx={hx + 10.5} cy={hy - 13.5} r={1.6} fill="#FFFFFF" />
          </g>
        )}
        <path d={`M ${hx + 3} ${hy - 23 + snarl * 6 - puppy * 2} L ${hx + 16} ${hy - 23 + snarl * -2 - puppy * -6}`} stroke={ink} strokeWidth={3} strokeLinecap="round" transform={puppy > 0 ? `rotate(${puppy * 14} ${hx + 18} ${hy - 22})` : undefined} />
        {/* front ear */}
        {ears === "up" ? (
          <g>
            <path d={`M ${hx - 8} ${hy - 22} L ${hx - 10 - snarl * 22} ${hy - 58 + snarl * 32} L ${hx + 10} ${hy - 26} Z`} fill={fill} stroke={ink} strokeWidth={3.5} />
            {notch ? <path d={`M ${hx - 13 - snarl * 18} ${hy - 50 + snarl * 26} l 8 4 l -2 -10 Z`} fill="#F3EEE3" stroke={ink} strokeWidth={2} /> : null}
          </g>
        ) : (
          <path d={`M ${hx - 6} ${hy - 26} Q ${hx - 34} ${hy - 22} ${hx - 26} ${hy + 14} Q ${hx - 14} ${hy + 10} ${hx - 2} ${hy - 14} Z`} fill={fill} stroke={ink} strokeWidth={3.5} />
        )}
      </g>
      {bark > 0 ? <path d={`M ${hx + 64} ${hy - 8} l 18 ${-8 - 6 * bark} M ${hx + 66} ${hy + 4} l 22 0 M ${hx + 64} ${hy + 14} l 18 ${8 + 6 * bark}`} stroke={ink} strokeWidth={4} strokeLinecap="round" /> : null}
      {sleep ? <text x={hx + 20} y={hy - 50} fontFamily="Caveat" fontWeight={700} fontSize={30} fill={ink}>z</text> : null}
    </g>
  );
};

// a city air vent: a metal grate in the pavement with rising steam (steam 0..1)
export const SteamVent: React.FC<{ x: number; floor: number; t: number; steam?: number; w?: number }> = ({ x, floor, t, steam = 1, w = 360 }) => {
  const st = useArtStyle();
  return (
    <g>
      {steam > 0
        ? Array.from({ length: 7 }, (_, i) => {
            const life = (t * 1.4 + i * 30) % 210;
            return <circle key={i} cx={x - w / 2 + 40 + ((i * 53) % (w - 80)) + Math.sin(t * 0.05 + i) * 14} cy={floor - 10 - life * 1.4} r={26 + life * 0.25} fill="#FFFFFF" opacity={steam * 0.35 * (1 - life / 210)} />;
          })
        : null}
      <g filter={st.propFilter}>
        <rect x={x - w / 2} y={floor - 10} width={w} height={20} rx={4} fill="#8A8F96" stroke={st.outline} strokeWidth={3} />
        {Array.from({ length: Math.floor(w / 26) }, (_, i) => (
          <line key={i} x1={x - w / 2 + 14 + i * 26} y1={floor - 8} x2={x - w / 2 + 14 + i * 26} y2={floor + 8} stroke={st.outline} strokeWidth={3} />
        ))}
      </g>
    </g>
  );
};

// ======================= CROCODILE PROPS =======================
// A crocodile, side-on, facing right (facing -1 flips). Origin = belly centre on the floor/water line.
// At s=1 it is about 750 px from snout to tail tip. jaw 0..1 opens the mouth; pose: crawl | swim | still.
// roll = death-roll spin (deg); baby = hatchling proportions (big head, stripes); scar = Scar's marks;
// eyeGlow = night eyeshine colour. Use crocMouth() to place something held in the jaws.
export type CrocProps = {
  x: number;
  floor: number;
  t: number;
  s?: number;
  facing?: 1 | -1;
  jaw?: number;
  pose?: "crawl" | "swim" | "still";
  phase?: number;
  fill?: string;
  belly?: string;
  roll?: number;
  baby?: boolean;
  scar?: boolean;
  eyeGlow?: string;
  eyeShut?: boolean;
  lift?: number; // raises the head (deg)
};
export const crocMouth = (x: number, floor: number, s = 1, facing: 1 | -1 = 1): [number, number] => [x + 390 * s * facing, floor - 58 * s];
export const Crocodile: React.FC<CrocProps> = ({ x, floor, t, s = 1, facing = 1, jaw = 0, pose = "still", phase = 0, fill = "#6E7D4C", belly = "#CFCB9C", roll = 0, baby = false, scar = false, eyeGlow, eyeShut = false, lift = 0 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const g = t * (pose === "crawl" ? 0.28 : pose === "swim" ? 0.18 : 0.04) + phase;
  const tailW = pose === "swim" ? 26 : pose === "crawl" ? 10 : 4;
  const tw = (k: number) => Math.sin(g + k) * tailW * k;
  const hs = (baby ? 1.35 : 1) * 1.3; // head scale
  const step = pose === "crawl" ? Math.sin(g * 2) : 0;
  const tuck = pose === "swim" ? 1 : 0;
  const leg = (lx: number, ph: number, front: boolean, back: boolean) => {
    const a = (front ? 1 : -1) * step * (ph ? 1 : -1) * 18 + tuck * (front ? 55 : 60);
    return (
      <g transform={`rotate(${a} ${lx} -22)`} opacity={back ? 0.85 : 1}>
        <path d={`M ${lx - 14} -28 Q ${lx - 18} -4 ${lx - 4} 2 L ${lx + 26} 2 Q ${lx + 20} -10 ${lx + 12} -28 Z`} fill={back ? shade(fill) : fill} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
        <path d={`M ${lx + 6} 2 l 4 -6 M ${lx + 14} 2 l 4 -6 M ${lx + 22} 2 l 3 -6`} stroke={ink} strokeWidth={2.5} />
      </g>
    );
  };
  // upper body outline (tail tip -> back -> head top), lower outline back
  const tail = [-160, -230, -300, -370, -440].map((tx, i) => [tx, -34 + i * 5 + tw(i * 0.5)] as [number, number]);
  const topPts = `M 120 -60 Q 20 -86 -90 -74 Q -150 -66 ${tail[0][0]} ${tail[0][1] - 18} L ${tail[1][0]} ${tail[1][1] - 12} L ${tail[2][0]} ${tail[2][1] - 8} L ${tail[3][0]} ${tail[3][1] - 5} L ${tail[4][0]} ${tail[4][1] - 1}`;
  const botPts = `L ${tail[4][0]} ${tail[4][1] + 2} L ${tail[3][0]} ${tail[3][1] + 6} L ${tail[2][0]} ${tail[2][1] + 10} L ${tail[1][0]} ${tail[1][1] + 14} L ${tail[0][0]} ${tail[0][1] + 18} Q -100 -2 0 -4 Q 90 -6 130 -24`;
  const jawA = jaw * 26;
  const upA = -jaw * 10 - lift;
  return (
    <g transform={`translate(${x} ${floor}) scale(${s * facing} ${s * (baby ? 1.25 : 1)}) rotate(${roll} 0 -40)`} filter="url(#rough)">
      <g transform="scale(1 1.6)">
      {leg(-110, 1, false, true)}
      {leg(80, 0, true, true)}
      {/* body + tail */}
      <path d={`${topPts} ${botPts} Z`} fill={fill} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M -150 -8 Q -40 2 120 -14`} stroke={belly} strokeWidth={12} fill="none" opacity={0.85} />
      {/* back scutes */}
      {Array.from({ length: 13 }, (_, i) => {
        const sx = 100 - i * 40;
        const sy = sx > -140 ? -80 + Math.abs(sx + 20) * 0.03 : tail[Math.max(0, Math.min(4, Math.floor((-sx - 160) / 70)))][1] - 14 + i * 0.5;
        return <path key={i} d={`M ${sx - 12} ${sy + 8} L ${sx - 2} ${sy - 6} L ${sx + 8} ${sy + 8}`} fill={shade(fill)} stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />;
      })}
      {baby
        ? [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${40 - i * 70} -78 L ${30 - i * 70} -10`} stroke="#E6C85A" strokeWidth={9} opacity={0.8} />)
        : null}
      {scar ? <path d="M -40 -78 l 30 50 M -10 -80 l 30 50 M 20 -78 l 24 44" stroke="#E8D9C2" strokeWidth={6} strokeLinecap="round" /> : null}
      {leg(-90, 0, false, false)}
      {leg(100, 1, true, false)}
      </g>
      {/* head */}
      <g transform={`translate(120 -62) scale(${hs}) translate(-120 40)`}>
        {/* lower jaw */}
        <g transform={`rotate(${jawA} 130 -36)`}>
          <path d="M 126 -36 L 330 -34 Q 340 -28 330 -20 L 140 -14 Q 118 -18 126 -36 Z" fill={fill} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
          {jaw > 0.05 ? <path d="M 140 -32 L 322 -32 L 318 -26 L 144 -22 Z" fill="#E7A3A0" /> : null}
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M ${160 + i * 21} -34 l 5 -11 l 5 11`} fill="#FFFDF3" stroke={ink} strokeWidth={1.8} />
          ))}
        </g>
        {/* upper jaw + skull */}
        <g transform={`rotate(${upA} 130 -40)`}>
          <path d="M 118 -64 Q 150 -78 190 -72 Q 270 -62 326 -50 Q 342 -46 338 -38 L 330 -34 L 128 -36 Q 108 -48 118 -64 Z" fill={fill} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M ${150 + i * 21} -36 l 5 11 l 5 -11`} fill="#FFFDF3" stroke={ink} strokeWidth={1.8} />
          ))}
          <circle cx={322} cy={-52} r={6} fill={shade(fill)} stroke={ink} strokeWidth={2.5} />
          {/* eye bump */}
          <path d="M 150 -70 Q 168 -94 190 -72" fill={fill} stroke={ink} strokeWidth={3.5} />
          {eyeGlow ? <circle cx={170} cy={-76} r={16} fill={eyeGlow} opacity={0.45} /> : null}
          {eyeShut ? (
            <path d="M 162 -76 q 8 4 16 0" stroke={ink} strokeWidth={3} fill="none" />
          ) : (
            <g>
              <circle cx={170} cy={-77} r={7} fill={eyeGlow ?? "#E8C547"} stroke={ink} strokeWidth={2.5} />
              <ellipse cx={171} cy={-77} rx={1.8} ry={5.5} fill={ink} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
// just the eyes and nostrils above the water line (river shots). glow = night eyeshine.
export const CrocEyes: React.FC<{ x: number; y: number; t: number; s?: number; glow?: string; facing?: 1 | -1 }> = ({ x, y, t, s = 1, glow, facing = 1 }) => {
  const st = useArtStyle();
  const ink = st.outline;
  const bob = Math.sin(t * 0.07 + x) * 2;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s * facing} ${s})`}>
      {glow ? (
        [-14, 14].map((ex) => <circle key={ex} cx={ex} cy={-10} r={16} fill={glow} opacity={0.5} />)
      ) : (
        <g filter="url(#rough)">
          <path d="M -34 0 Q -26 -22 -6 -4 M 6 -4 Q 26 -22 34 0" fill="#6E7D4C" stroke={ink} strokeWidth={3.5} />
          <path d="M 110 0 Q 118 -12 128 0" fill="#6E7D4C" stroke={ink} strokeWidth={3} />
        </g>
      )}
      {[-14, 14].map((ex) => (
        <circle key={ex} cx={ex} cy={-9} r={glow ? 6 : 4.5} fill={glow ?? "#E8C547"} stroke={ink} strokeWidth={2} />
      ))}
      {!glow ? <path d="M -60 4 Q 30 -2 150 4" stroke="#DDE7E0" strokeWidth={3} fill="none" opacity={0.7} /> : null}
    </g>
  );
};
// darken a #rrggbb colour (crocodile scutes and far legs)
function shade(hex: string, k = 0.78) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
