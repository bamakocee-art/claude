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
