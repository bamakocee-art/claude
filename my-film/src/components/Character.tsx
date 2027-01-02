import React from "react";
import { hash, useArtStyle } from "../styles/StyleContext";

// idle/squat/run/jump: standing poses.
// lie: lying on his back (use with rot={-90}: head to the left, face up).
// sit: sitting; pass `feet` (screen points) to dangle legs to the floor.
// wobble: standing on shaky legs. walk: slow steps, driven by `walkPhase`.
export type Pose = "idle" | "squat" | "run" | "jump" | "lie" | "sit" | "wobble" | "walk";

export type Pt = [number, number];

export type Injury = {
  plasters?: number; // 0..6 sticking plasters on head/body
  legCast?: boolean; // front leg in a cast
  armCast?: boolean; // front arm in a cast
  handBandage?: boolean; // front hand wrapped
  ankleSwell?: number; // 0..1 swollen front ankle
  eyePatch?: boolean; // front eye covered
  flush?: number; // 0..1 feverish red cheeks
  tongue?: number; // 0..1 tongue sticking out (with a blister)
};

type Props = {
  x: number;
  y: number; // ground position (feet, before rotation)
  t: number; // frame number, drives cycles (breathing, blinking, running)
  pose?: Pose;
  squat?: number; // 0..1 how deep the squat is
  brow?: number; // -1 angry/determined .. 0 neutral .. 1 worried/sad
  mouth?: number; // -1 frown .. 1 smile
  mouthOpen?: number; // 0 closed line .. 1 wide-open shocked "O"
  squash?: number; // 1 = normal, <1 squashed, >1 stretched
  scale?: number;
  facing?: 1 | -1;
  item?: "scarf" | "nightcap" | "marker" | "headlamp" | "mug" | "apron" | "bracelet" | "tape" | "cap" | "glasses" | "headband" | "anklet" | "leash" | "goggles" | "beanie" | "whistle" | "crown" | "mitten" | "coin" | "badge" | null;
  tint?: string; // body colour override (other people: friends, passers-by)
  hair?: boolean; // a ponytail (his friend)
  capSmall?: number; // "cap": 0 = fits, 1 = far too small, perched on top of a big head
  tight?: number; // 0..1 clothes that are too small (shirt rides up over the belly, sleeves stop short)
  baggy?: number; // 0..1 clothes that are too big (shirt, sleeves over the hands, pooled cuffs)
  injury?: Injury; // visible injuries (cartoon, no gore)
  capDrop?: number; // nightcap lifted this far above the head (for putting it on)
  shadow?: boolean; // draw as The Shadow
  opacity?: number;
  rot?: number; // degrees, rotates the whole body around the hip
  headRot?: number; // degrees, turns the head (positive = face tips forward/down)
  muscle?: number; // 1 = strong .. 0 = wasted away (limb and body thickness)
  hands?: [Pt | null, Pt | null]; // screen-space targets for [back, front] hand
  feet?: [Pt | null, Pt | null]; // screen-space targets for [back, front] foot
  elbows?: [{ p: Pt; w: number } | null, { p: Pt; w: number } | null]; // pull an elbow toward a screen point (w 0..1)
  flex?: number; // 0..1 front arm curls into a flex
  ghostBulge?: number; // 0..1 opacity of a dashed outline of his old, full-size bicep
  walkPhase?: number; // radians, for the walk pose
  wobble?: number; // 0..1 knee shake for the wobble pose
  eyesClosed?: boolean;
  tired?: number; // 0..1 droopy lids and dark rings under the eyes
  twitch?: number; // 0..1 one eyelid flickers
  parts?: "all" | "back" | "front"; // back = legs/body/head, front = arms (lets a blanket go between)
};

const limbPath = (a: Pt, c: Pt, b: Pt) =>
  `M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`;

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

const HIP_Y = -78;
const HEADLAMP_LENS = "#FFF1B8";

// Where the headlamp lens sits on screen, for drawing its beam.
// (Ignores breathing; good to a few pixels.)
export const headlampPoint = (x: number, y: number, scale: number, facing: 1 | -1 = 1, headRot = 0): [number, number] => {
  const headY = -212;
  const pivotY = headY + 64;
  const r = (headRot * Math.PI) / 180;
  const lx = 84;
  const ly = headY - 39;
  // rotate the lens around the neck pivot
  const rx = lx * Math.cos(r) - (ly - pivotY) * Math.sin(r);
  const ry = lx * Math.sin(r) + (ly - pivotY) * Math.cos(r) + pivotY;
  return [x + rx * scale * facing, y + ry * scale];
};

export const Character: React.FC<Props> = ({
  x,
  y,
  t,
  pose = "idle",
  squat = 0,
  brow = 0,
  mouth = 0,
  mouthOpen = 0,
  squash = 1,
  scale = 1,
  facing = 1,
  item = null,
  capDrop = 0,
  shadow = false,
  opacity = 1,
  rot = 0,
  headRot = 0,
  muscle = 1,
  hands,
  feet,
  elbows,
  flex = 0,
  ghostBulge = 0,
  walkPhase = 0,
  wobble = 0,
  eyesClosed = false,
  tired = 0,
  twitch = 0,
  injury = {},
  baggy = 0,
  capSmall = 0,
  tint,
  hair = false,
  tight = 0,
  parts = "all",
}) => {
  const st = useArtStyle();
  const m = shadow ? 1 : Math.max(0, Math.min(1, muscle));
  const breath = Math.sin(t * 0.08) * 2.5;
  const drop = pose === "squat" ? squat * 48 : 0;

  const tilt = st.tiltJitter ? (hash(Math.floor(t / st.frameStep) + (shadow ? 99 : 0)) - 0.5) * 2 * st.tiltJitter : 0;
  const sx = facing * scale * (1 / Math.sqrt(squash));
  const sy = scale * squash * (shadow ? 1.2 : 1);
  const totalRot = rot + tilt;

  // Screen point -> this character's local drawing space.
  const toLocal = (p: Pt): Pt => {
    const px = p[0] - x;
    const py = p[1] - (y + HIP_Y * sy);
    const r = (-totalRot * Math.PI) / 180;
    const rx = px * Math.cos(r) - py * Math.sin(r);
    const ry = px * Math.sin(r) + py * Math.cos(r);
    return [rx / sx, (ry + HIP_Y * sy) / sy];
  };

  const droop = (1 - m) * 8;
  const hip: Pt[] = [
    [-14, HIP_Y + drop],
    [12, HIP_Y + drop],
  ];
  const sh: Pt[] = [
    [-26, -132 + drop + breath * 0.4 + droop],
    [26, -132 + drop + breath * 0.4 + droop],
  ];

  // ---- legs ----
  const legs: [Pt, Pt, Pt][] = hip.map((h, i) => {
    const target = feet?.[i];
    if (pose === "sit") {
      const foot: Pt = target ? toLocal(target) : [h[0] + 100, HIP_Y + 8];
      const c: Pt =
        foot[1] - h[1] > 40
          ? [foot[0] + Math.sign(foot[0] - h[0] || 1) * 10, h[1] - 4] // dangling: knee forward, shin down
          : [(h[0] + foot[0]) / 2, Math.min(h[1], foot[1]) - 10]; // straight out
      return [h, c, foot];
    }
    if (target) {
      const foot = toLocal(target);
      const mm = mid(h, foot);
      return [h, [mm[0] + 8, mm[1]], foot];
    }
    if (pose === "run") {
      const p = t * 0.5 + i * Math.PI;
      const foot: Pt = [Math.sin(p) * 46, -Math.max(0, -Math.cos(p)) * 32];
      const mm = mid(h, foot);
      return [h, [mm[0] + 20, mm[1]], foot];
    }
    if (pose === "walk") {
      const p = walkPhase + i * Math.PI;
      const foot: Pt = [Math.sin(p) * 26, -Math.max(0, -Math.cos(p)) * 14];
      const mm = mid(h, foot);
      return [h, [mm[0] + 12, mm[1]], foot];
    }
    if (pose === "jump") {
      const foot: Pt = [h[0] + 14, -34];
      const mm = mid(h, foot);
      return [h, [mm[0] + 34, mm[1] + 6], foot];
    }
    if (pose === "wobble") {
      const foot: Pt = [h[0] * 1.8, 0];
      const mm = mid(h, foot);
      const shake = Math.sin(t * 1.3 + i * 2.1) * 12 * wobble;
      // knees knock inward and shake
      return [h, [mm[0] - (i === 0 ? -10 : 10) * wobble + shake, mm[1] + Math.cos(t * 1.1 + i) * 4 * wobble], foot];
    }
    const foot: Pt = [h[0] * 1.6 + (pose === "squat" ? 6 : 0), 0];
    const mm = mid(h, foot);
    return [h, [mm[0] + 6 + squat * 62, mm[1]], foot];
  });

  // ---- arms ----
  const elbowFor = (s: Pt, hand: Pt): Pt => {
    // bend the elbow sideways, always sagging downward
    const v: Pt = [hand[0] - s[0], hand[1] - s[1]];
    const len = Math.hypot(v[0], v[1]) || 1;
    let perp: Pt = [-v[1] / len, v[0] / len];
    if (perp[1] < 0) perp = [-perp[0], -perp[1]];
    const bend = Math.min(26, 10 + len * 0.12);
    const mm = mid(s, hand);
    return [mm[0] + perp[0] * bend, mm[1] + perp[1] * bend];
  };

  const arms: [Pt, Pt, Pt][] = sh.map((s, i) => {
    const dir = i === 0 ? -1 : 1;
    const target = hands?.[i];
    let arm: [Pt, Pt, Pt];
    if (target) {
      const hand = toLocal(target);
      let e = elbowFor(s, hand);
      const ov = elbows?.[i];
      if (ov && ov.w > 0) {
        const lp = toLocal(ov.p);
        e = [e[0] + (lp[0] - e[0]) * ov.w, e[1] + (lp[1] - e[1]) * ov.w];
      }
      arm = [s, e, hand];
    } else if (pose === "run") {
      const p = t * 0.5 + i * Math.PI;
      const hand: Pt = [-Math.sin(p) * 44, -88 + Math.abs(Math.cos(p)) * -10];
      const mm = mid(s, hand);
      arm = [s, [mm[0] - 14, mm[1] + 10], hand];
    } else if (pose === "walk") {
      const p = walkPhase + i * Math.PI;
      const hand: Pt = [dir * 30 - Math.sin(p) * 18, -70];
      arm = [s, [dir * 46, -104], hand];
    } else if (pose === "jump") {
      const hand: Pt = [dir * 54, -232];
      arm = [s, [dir * 62, -178], hand];
    } else if (pose === "squat") {
      const reach = squat;
      const hand: Pt = [70 + reach * 30 - i * 8, -118 + drop - reach * 14];
      arm = [s, [44, -136 + drop], hand];
    } else if (pose === "sit") {
      const hand: Pt = [dir * 22 + 34, -76 + breath * 0.5];
      arm = [s, [dir * 40 + 10, -100], hand];
    } else if (pose === "wobble") {
      // arms out for balance
      const hand: Pt = [dir * 70 + Math.sin(t * 0.3 + i) * 8, -120 + Math.cos(t * 0.27 + i) * 10];
      arm = [s, [dir * 52, -116], hand];
    } else {
      const sway = Math.sin(t * 0.08 + i) * 3;
      const hand: Pt = [dir * 38 + sway, -64 + breath + droop];
      arm = [s, [dir * 50, -100], hand];
    }
    if (i === 1 && flex > 0) {
      // classic flex: upper arm out, forearm up
      const elbow: Pt = [s[0] + 82, s[1] + 4];
      const fist: Pt = [s[0] + 84, s[1] - 62];
      const fc: Pt = [2 * elbow[0] - (s[0] + fist[0]) / 2, 2 * elbow[1] - (s[1] + fist[1]) / 2];
      const k = flex;
      arm = [
        s,
        [arm[1][0] + (fc[0] - arm[1][0]) * k, arm[1][1] + (fc[1] - arm[1][1]) * k],
        [arm[2][0] + (fist[0] - arm[2][0]) * k, arm[2][1] + (fist[1] - arm[2][1]) * k],
      ];
    }
    return arm;
  });

  const headY = -212 + drop + breath * 0.6 + droop * 0.5;
  const bodyY = -112 + drop + breath * 0.3;
  const bodyRx = 40 * (0.82 + 0.18 * m);
  const bodyRy = 50 * (0.92 + 0.08 * m);

  // Blink every ~3 seconds for 4 frames.
  const blinking = eyesClosed || t % 95 > 90;
  const eyeRy = blinking ? 1.2 : 7.5 * (1 - 0.55 * tired);
  const twitchClosed = twitch > 0 && Math.sin(t * 2.3) > 1 - twitch * 0.9;

  const browBase = headY - 30;
  const eyesX = [8, 40];
  const innerX = 24;

  const fill = shadow ? st.shadow.fill : (tint ?? st.hero.fill);
  const line = shadow ? st.shadow.line : st.hero.line;
  const limbW = shadow ? st.hero.limbWidth * 1.1 : st.hero.limbWidth * (0.4 + 0.85 * m);
  const lineW = st.hero.lineWidth;
  const ink = st.hero.ink;

  const capSway = Math.sin(t * 0.05) * 6;
  const showBack = parts !== "front";
  const showFront = parts !== "back";
  // a baggy sleeve whose hand is above the middle of the head is drawn behind the head
  const raisedSleeve = (i: number) => !shadow && baggy > 0 && showFront && arms[i][2][1] < headY;

  const limb = ([a, c, b]: [Pt, Pt, Pt], key: string, w = limbW) => (
    <g key={key}>
      <path d={limbPath(a, c, b)} stroke={line} strokeWidth={w + lineW * 2} fill="none" strokeLinecap="round" />
      <path d={limbPath(a, c, b)} stroke={fill} strokeWidth={w} fill="none" strokeLinecap="round" />
    </g>
  );

  // bicep bump on the flexing arm
  const s1 = arms[1][0];
  const bulgeC: Pt = [s1[0] + 42, s1[1] - 2];
  const bulgeRy = (3 + 19 * m) * flex;

  return (
    <g
      transform={`translate(${x} ${y}) rotate(${totalRot} 0 ${HIP_Y * sy}) scale(${sx} ${sy})`}
      opacity={opacity}
      filter={shadow && st.shadow.glow ? "url(#shadowGlow)" : st.charFilter}
    >
      {showBack ? (
        <>
          {legs.map((l, i) => limb(l, `l${i}`))}
          {!shadow && tight > 0
            ? legs.map(([a, c], i) => {
                const k = 0.9 - 0.55 * tight;
                const e: Pt = [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k];
                return (
                  <g key={`tp${i}`}>
                    <path d={`M ${a[0]} ${a[1] - 6} L ${e[0]} ${e[1]}`} stroke={ink} strokeWidth={limbW + 12 + lineW * 2} strokeLinecap="butt" />
                    <path d={`M ${a[0]} ${a[1] - 6} L ${e[0]} ${e[1]}`} stroke="#8FA3B8" strokeWidth={limbW + 12} strokeLinecap="butt" />
                  </g>
                );
              })
            : null}
          {!shadow && injury.legCast ? (
            <g>
              <path d={limbPath(mid(legs[1][0], legs[1][1]), legs[1][1], legs[1][2])} stroke={ink} strokeWidth={limbW + 22} fill="none" strokeLinecap="round" />
              <path d={limbPath(mid(legs[1][0], legs[1][1]), legs[1][1], legs[1][2])} stroke="#F7F3EA" strokeWidth={limbW + 16} fill="none" strokeLinecap="round" />
            </g>
          ) : null}
          {!shadow && (injury.ankleSwell ?? 0) > 0 ? (
            <ellipse cx={legs[1][2][0]} cy={legs[1][2][1] - 6} rx={10 + 12 * (injury.ankleSwell ?? 0)} ry={8 + 9 * (injury.ankleSwell ?? 0)} fill={fill} stroke={ink} strokeWidth={lineW} />
          ) : null}
          {!shadow && (injury.ankleSwell ?? 0) > 0 ? (
            <ellipse cx={legs[1][2][0]} cy={legs[1][2][1] - 6} rx={(10 + 12 * (injury.ankleSwell ?? 0)) * 0.8} ry={(8 + 9 * (injury.ankleSwell ?? 0)) * 0.7} fill={st.scarf} opacity={0.35 * (injury.ankleSwell ?? 0)} />
          ) : null}

          {!shadow && item === "anklet"
            ? (() => {
                // a band of red beads just above the front foot
                const [, k, f] = legs[1];
                const dx = k[0] - f[0];
                const dy = k[1] - f[1];
                const len = Math.hypot(dx, dy) || 1;
                const px = f[0] + (dx / len) * (limbW * 0.9 + 6);
                const py = f[1] + (dy / len) * (limbW * 0.9 + 6);
                const nx = -dy / len;
                const ny = dx / len;
                const r = limbW * 0.28 + 3;
                return (
                  <g>
                    {[-1, -0.5, 0, 0.5, 1].map((q) => (
                      <circle key={q} cx={px + nx * q * (limbW * 0.55 + 3)} cy={py + ny * q * (limbW * 0.55 + 3)} r={r} fill={st.scarf} stroke={ink} strokeWidth={2} />
                    ))}
                  </g>
                );
              })()
            : null}
          <ellipse cx={0} cy={bodyY} rx={bodyRx} ry={bodyRy} fill={fill} stroke={line} strokeWidth={lineW} />
          {!shadow && tight > 0 ? (
            <g>
              <clipPath id={`tight-${Math.round(tight * 50)}`}>
                <rect x={-200} y={bodyY - 200} width={400} height={200 + bodyRy * (0.85 - 0.6 * tight)} />
              </clipPath>
              <ellipse cx={0} cy={bodyY} rx={bodyRx + 2} ry={bodyRy + 2} fill="#ECE5D6" stroke={ink} strokeWidth={lineW} clipPath={`url(#tight-${Math.round(tight * 50)})`} />
              <line x1={-bodyRx * Math.sqrt(1 - (0.85 - 0.6 * tight) ** 2)} y1={bodyY + bodyRy * (0.85 - 0.6 * tight)} x2={bodyRx * Math.sqrt(1 - (0.85 - 0.6 * tight) ** 2)} y2={bodyY + bodyRy * (0.85 - 0.6 * tight)} stroke={ink} strokeWidth={lineW} />
            </g>
          ) : null}
          {!shadow && baggy > 0 ? (
            <g>
              <path
                d={`M -44 ${bodyY - 46} L 44 ${bodyY - 46} L ${52 + 22 * baggy} ${bodyY + 46 + 34 * baggy} Q 0 ${bodyY + 62 + 44 * baggy} ${-52 - 22 * baggy} ${bodyY + 46 + 34 * baggy} Z`}
                fill="#ECE5D6"
                stroke={ink}
                strokeWidth={lineW}
                strokeLinejoin="round"
              />
              {legs.map((l, i) => (
                <ellipse key={`cuff${i}`} cx={l[2][0] + 4} cy={l[2][1] - 4} rx={18 + 16 * baggy} ry={7 + 5 * baggy} fill="url(#hatchLight)" stroke={ink} strokeWidth={2.5} />
              ))}
            </g>
          ) : null}
          {!shadow
            ? [
                [-14, bodyY - 20, 30],
                [16, bodyY + 18, -20],
              ]
                .slice(0, Math.max(0, (injury.plasters ?? 0) - 3))
                .map(([px, py, rot], k) => (
                  <g key={`bp${k}`} transform={`rotate(${rot} ${px} ${py})`}>
                    <rect x={px - 16} y={py - 6} width={32} height={12} rx={4} fill="#F3EEE3" stroke={ink} strokeWidth={1.8} />
                    <rect x={px - 5} y={py - 4} width={10} height={8} fill="#E4DCCB" />
                  </g>
                ))
            : null}

          {item === "apron" && !shadow ? (
            <g>
              {/* red staff apron with a hand-written MANAGER tag */}
              <path d={`M -18 ${headY + 66} Q -30 ${headY + 40} -8 ${headY + 52} M 18 ${headY + 66} Q 30 ${headY + 40} 8 ${headY + 52}`} stroke={st.scarf} strokeWidth={6} fill="none" />
              <path
                d={`M -24 ${bodyY - 34} L 24 ${bodyY - 34} L ${bodyRx - 2} ${bodyY + 30} Q 0 ${bodyY + bodyRy + 6} ${-bodyRx + 2} ${bodyY + 30} Z`}
                fill={st.scarf}
                stroke={ink}
                strokeWidth={lineW}
                strokeLinejoin="round"
              />
              <rect x={2} y={bodyY - 22} width={30} height={14} rx={2} fill="#F3EEE3" stroke={ink} strokeWidth={1.5} />
              <path d={`M 6 ${bodyY - 15} l 4 -3 l 4 4 l 4 -4 l 4 4 l 4 -3`} stroke={ink} strokeWidth={1.3} fill="none" />
              <path d={`M -16 ${bodyY + 6} L 16 ${bodyY + 6}`} stroke={ink} strokeWidth={1.5} opacity={0.5} />
            </g>
          ) : null}

          {item === "tape" && !shadow ? (
            <g>
              <rect x={-46} y={headY + 54} width={92} height={18} rx={8} fill={st.scarf} stroke={ink} strokeWidth={2.5} />
              {[-30, -15, 0, 15, 30].map((tx) => (
                <line key={tx} x1={tx} y1={headY + 56} x2={tx} y2={headY + 63} stroke={ink} strokeWidth={1.5} />
              ))}
              <path d={`M 28 ${headY + 66} Q ${40 + Math.sin(t * 0.08) * 4} ${headY + 110} ${30 + Math.sin(t * 0.08) * 6} ${bodyY + 24}`} stroke={ink} strokeWidth={17} fill="none" strokeLinecap="round" />
              <path d={`M 28 ${headY + 66} Q ${40 + Math.sin(t * 0.08) * 4} ${headY + 110} ${30 + Math.sin(t * 0.08) * 6} ${bodyY + 24}`} stroke={st.scarf} strokeWidth={12} fill="none" strokeLinecap="round" />
              <rect x={16 + Math.sin(t * 0.08) * 6} y={bodyY + 18} width={30} height={26} rx={6} fill="#E4DCCB" stroke={ink} strokeWidth={2.5} />
            </g>
          ) : null}
          {item === "badge" && !shadow ? (
            <g>
              {/* a press badge on a lanyard */}
              <path d={`M -26 ${headY + 64} Q -6 ${bodyY + 6} 0 ${bodyY + 12} Q 12 ${bodyY + 6} 30 ${headY + 64}`} stroke={ink} strokeWidth={3} fill="none" />
              <g transform={`translate(${Math.sin(t * 0.08) * 2} ${bodyY + 30}) rotate(${Math.sin(t * 0.08) * 5})`}>
                <rect x={-20} y={-14} width={40} height={30} rx={4} fill={st.scarf} stroke={ink} strokeWidth={2.5} />
                <rect x={-14} y={-8} width={12} height={12} fill={ink} opacity={0.8} />
                <path d="M 2 -6 L 14 -6 M 2 0 L 14 0 M 2 6 L 10 6" stroke={ink} strokeWidth={2} />
              </g>
            </g>
          ) : null}
          {item === "coin" && !shadow ? (
            <g>
              {/* his first saved dollar: a coin on a thin cord around the neck */}
              <path d={`M -26 ${headY + 64} Q -4 ${bodyY + 8} 4 ${bodyY + 14} Q 14 ${bodyY + 8} 30 ${headY + 64}`} stroke={ink} strokeWidth={3} fill="none" />
              <g transform={`translate(${4 + Math.sin(t * 0.08) * 2} ${bodyY + 30}) rotate(${Math.sin(t * 0.08) * 8})`}>
                <circle r={16} fill={st.scarf} stroke={ink} strokeWidth={2.5} />
                <circle r={10} fill="none" stroke={ink} strokeWidth={1.5} opacity={0.7} />
                <path d="M 0 -6 L 0 6 M -4 -3 Q 0 -6 4 -3 Q 0 0 -4 3 Q 0 6 4 3" stroke={ink} strokeWidth={1.6} fill="none" />
              </g>
            </g>
          ) : null}
          {item === "whistle" && !shadow ? (
            <g>
              {/* a red emergency whistle on a thin cord around the neck */}
              <path d={`M -26 ${headY + 64} Q -4 ${bodyY + 8} 6 ${bodyY + 16} Q 16 ${bodyY + 8} 30 ${headY + 64}`} stroke={ink} strokeWidth={3} fill="none" />
              <g transform={`translate(${6 + Math.sin(t * 0.08) * 2} ${bodyY + 22}) rotate(${Math.sin(t * 0.08) * 6})`}>
                <rect x={-10} y={-6} width={34} height={20} rx={8} fill={st.scarf} stroke={ink} strokeWidth={2.5} />
                <rect x={20} y={-4} width={14} height={9} rx={2} fill={st.scarf} stroke={ink} strokeWidth={2.5} />
                <circle cx={4} cy={4} r={3} fill={ink} />
              </g>
            </g>
          ) : null}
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

          {/* baggy sleeves raised above the head go behind it, so they never hide the face */}
          {arms.map(([a, c, b], i) => (raisedSleeve(i) ? (
                <g key={`rs${i}`}>
                  {limb([a, c, b], `ra${i}`)}
                  <g >
                    <path d={limbPath(a, c, b)} stroke={ink} strokeWidth={limbW + 12 + 16 * baggy + lineW * 2} fill="none" strokeLinecap="round" />
                    <path d={limbPath(a, c, b)} stroke="#ECE5D6" strokeWidth={limbW + 12 + 16 * baggy} fill="none" strokeLinecap="round" />
                  </g>
                </g>
              ) : null))}
          <g transform={`rotate(${headRot} 0 ${headY + 64})`}>
            {hair && !shadow ? (
              <g>
                <path d={`M -58 ${headY - 40} Q -118 ${headY - 30} -112 ${headY + 40} Q -96 ${headY + 10} -70 ${headY - 6} Z`} fill="#6B4E3D" stroke={ink} strokeWidth={lineW} strokeLinejoin="round" />
                <circle cx={-66} cy={headY - 40} r={16} fill="#6B4E3D" stroke={ink} strokeWidth={lineW} />
              </g>
            ) : null}
            <circle cx={0} cy={headY} r={74} fill={fill} stroke={line} strokeWidth={lineW} />

            {shadow ? (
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
                {eyesX.map((ex, i) =>
                  eyesClosed ? (
                    <path
                      key={i}
                      d={`M ${ex - 8} ${headY - 4} Q ${ex} ${headY + 3} ${ex + 8} ${headY - 4}`}
                      stroke={ink}
                      strokeWidth={4}
                      fill="none"
                      strokeLinecap="round"
                    />
                  ) : (
                    <ellipse key={i} cx={ex} cy={headY - 4 + (7.5 - eyeRy) * 0.6} rx={7} ry={i === 1 && twitchClosed ? 1.2 : eyeRy} fill={ink} />
                  ),
                )}
                {tired > 0
                  ? eyesX.map((ex, i) => (
                      <g key={`ring${i}`} opacity={Math.min(1, tired * 1.4)}>
                        <path d={`M ${ex - 10} ${headY + 7} Q ${ex} ${headY + 14 + tired * 5} ${ex + 10} ${headY + 7}`} stroke={ink} strokeWidth={2.5} fill="none" strokeLinecap="round" />
                        {tired > 0.55 ? (
                          <path d={`M ${ex - 9} ${headY + 12} Q ${ex} ${headY + 21 + tired * 5} ${ex + 9} ${headY + 12}`} stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" opacity={(tired - 0.55) * 2.2} />
                        ) : null}
                      </g>
                    ))
                  : null}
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
                {mouthOpen > 0 ? (
                  <ellipse cx={25} cy={headY + 34} rx={9 + 5 * mouthOpen} ry={4 + 15 * mouthOpen} fill={ink} />
                ) : (
                  <path
                    d={`M 10 ${headY + 30} Q 25 ${headY + 30 + mouth * 14} 40 ${headY + 30}`}
                    stroke={ink}
                    strokeWidth={4.5}
                    fill="none"
                    strokeLinecap="round"
                  />
                )}
              </g>
            )}

            {!shadow && (injury.flush ?? 0) > 0
              ? [-16, 52].map((cx) => <ellipse key={cx} cx={cx} cy={headY + 18} rx={14} ry={8} fill={st.scarf} opacity={0.45 * (injury.flush ?? 0)} />)
              : null}
            {!shadow && (injury.tongue ?? 0) > 0 ? (
              <g>
                <ellipse cx={30} cy={headY + 36 + 6 * (injury.tongue ?? 0)} rx={8} ry={6 + 6 * (injury.tongue ?? 0)} fill={st.scarf} stroke={ink} strokeWidth={2} />
                <circle cx={33} cy={headY + 40 + 6 * (injury.tongue ?? 0)} r={3} fill="#F3EEE3" stroke={ink} strokeWidth={1.2} />
              </g>
            ) : null}
            {!shadow && injury.eyePatch ? (
              <g>
                <path d={`M -70 ${headY - 40} L 62 ${headY - 2}`} stroke={ink} strokeWidth={3} />
                <ellipse cx={40} cy={headY - 2} rx={15} ry={12} fill={ink} />
              </g>
            ) : null}
            {!shadow
              ? [
                  [-38, headY - 30, -25],
                  [-22, headY + 30, 20],
                  [56, headY - 50, 35],
                ]
                  .slice(0, Math.min(3, injury.plasters ?? 0))
                  .map(([px, py, rot], k) => (
                    <g key={`hp${k}`} transform={`rotate(${rot} ${px} ${py})`}>
                      <rect x={px - 18} y={py - 7} width={36} height={14} rx={5} fill="#F3EEE3" stroke={ink} strokeWidth={2} />
                      <rect x={px - 6} y={py - 5} width={12} height={10} fill="#E4DCCB" />
                    </g>
                  ))
              : null}
            {item === "headlamp" && !shadow ? (
              <g>
                {/* red strap around the head, lamp on the forehead */}
                <path d={`M -70 ${headY - 20} Q 0 ${headY - 66} 70 ${headY - 34}`} stroke={st.scarf} strokeWidth={14} fill="none" strokeLinecap="round" />
                <path d={`M -70 ${headY - 20} Q 0 ${headY - 66} 70 ${headY - 34}`} stroke={ink} strokeWidth={2} fill="none" opacity={0.5} />
                <rect x={52} y={headY - 52} width={30} height={26} rx={6} fill={st.scarf} stroke={ink} strokeWidth={lineW} />
                <rect x={76} y={headY - 47} width={9} height={16} rx={3} fill={HEADLAMP_LENS} stroke={ink} strokeWidth={2} />
              </g>
            ) : null}
            {item === "headband" && !shadow ? (
              <g>
                {/* red sweatband across the forehead, two knot tails fluttering behind */}
                <path d={`M -60 ${headY - 34} Q -90 ${headY - 30 + Math.sin(t * 0.3) * 6} -112 ${headY - 8 + Math.sin(t * 0.3 + 1) * 8}`} stroke={st.scarf} strokeWidth={11} fill="none" strokeLinecap="round" />
                <path d={`M -60 ${headY - 30} Q -84 ${headY - 14 + Math.sin(t * 0.3 + 2) * 6} -100 ${headY + 10 + Math.sin(t * 0.3 + 3) * 8}`} stroke={st.scarf} strokeWidth={10} fill="none" strokeLinecap="round" />
                <path d={`M -63 ${headY - 40} Q 0 ${headY - 52} 63 ${headY - 40}`} stroke={ink} strokeWidth={22} fill="none" />
                <path d={`M -63 ${headY - 40} Q 0 ${headY - 52} 63 ${headY - 40}`} stroke={st.scarf} strokeWidth={17} fill="none" />
              </g>
            ) : null}
            {item === "goggles" && !shadow ? (
              <g>
                {/* red safety goggles pushed up on the forehead */}
                <path d={`M -66 ${headY - 50} Q 0 ${headY - 64} 66 ${headY - 50}`} stroke={ink} strokeWidth={14} fill="none" />
                <path d={`M -66 ${headY - 50} Q 0 ${headY - 64} 66 ${headY - 50}`} stroke={st.scarf} strokeWidth={9} fill="none" />
                {[eyesX[0], eyesX[1]].map((ex, k) => (
                  <g key={k}>
                    <rect x={ex - 20} y={headY - 74} width={40} height={30} rx={12} fill={st.scarf} stroke={ink} strokeWidth={3} />
                    <rect x={ex - 13} y={headY - 68} width={26} height={18} rx={8} fill="#DCEBF2" stroke={ink} strokeWidth={2} />
                    <path d={`M ${ex - 8} ${headY - 64} l 6 -2`} stroke="#FBFAF6" strokeWidth={3} strokeLinecap="round" />
                  </g>
                ))}
              </g>
            ) : null}
            {item === "glasses" && !shadow ? (
              <g fill="none" stroke={st.scarf} strokeWidth={5}>
                <circle cx={eyesX[0]} cy={headY - 4} r={17} />
                <circle cx={eyesX[1]} cy={headY - 4} r={17} />
                <path d={`M ${eyesX[0] + 17} ${headY - 6} Q ${(eyesX[0] + eyesX[1]) / 2} ${headY - 12} ${eyesX[1] - 17} ${headY - 6}`} />
                <path d={`M ${eyesX[0] - 17} ${headY - 8} L -52 ${headY - 14}`} />
              </g>
            ) : null}
            {item === "cap" && !shadow
              ? (() => {
                  const k = 1 - 0.62 * capSmall;
                  const w = 70 * k;
                  const by = headY - Math.sqrt(Math.max(0, 74 * 74 - w * w)) + 4;
                  const tilt = capSmall * 12;
                  return (
                    <g transform={`rotate(${tilt} 0 ${by})`}>
                      <path d={`M ${w - 8} ${by} Q ${w + 30 * k} ${by - 4} ${w + 58 * k} ${by + 6} L ${w - 8} ${by + 8} Z`} fill={st.scarf} stroke={ink} strokeWidth={lineW} strokeLinejoin="round" />
                      <path d={`M ${-w} ${by} Q ${-w} ${by - 58 * k} 0 ${by - 60 * k} Q ${w} ${by - 58 * k} ${w} ${by} Z`} fill={st.scarf} stroke={ink} strokeWidth={lineW} strokeLinejoin="round" />
                      <path d={`M 0 ${by - 60 * k} L ${w * 0.35} ${by}`} stroke={ink} strokeWidth={2} opacity={0.5} />
                      <circle cx={0} cy={by - 60 * k} r={5 * k + 2} fill={st.scarf} stroke={ink} strokeWidth={2} />
                    </g>
                  );
                })()
              : null}
            {item === "crown" && !shadow ? (
              <g>
                {/* a home-made red cardboard crown, a little crooked */}
                <g transform={`rotate(-6 0 ${headY - 70})`}>
                  <path d={`M -62 ${headY - 52} L -62 ${headY - 118} L -34 ${headY - 86} L -12 ${headY - 132} L 12 ${headY - 86} L 36 ${headY - 124} L 62 ${headY - 82} L 62 ${headY - 52} Z`} fill={st.scarf} stroke={ink} strokeWidth={lineW} strokeLinejoin="round" />
                  <circle cx={-12} cy={headY - 70} r={7} fill="#F2C14E" stroke={ink} strokeWidth={2} />
                  <circle cx={22} cy={headY - 68} r={6} fill="#F3EEE3" stroke={ink} strokeWidth={2} />
                  <path d={`M -56 ${headY - 58} L 56 ${headY - 58}`} stroke={ink} strokeWidth={2} opacity={0.4} />
                </g>
              </g>
            ) : null}
            {item === "beanie" && !shadow ? (
              <g>
                <path d={`M -74 ${headY - 10} Q -76 ${headY - 92} 0 ${headY - 94} Q 76 ${headY - 92} 74 ${headY - 10} Z`} fill={st.scarf} stroke={ink} strokeWidth={lineW} strokeLinejoin="round" />
                <path d={`M -78 ${headY - 34} Q 0 ${headY - 46} 78 ${headY - 34} L 78 ${headY - 6} Q 0 ${headY - 18} -78 ${headY - 6} Z`} fill={st.scarf} stroke={ink} strokeWidth={lineW} strokeLinejoin="round" />
                {[-56, -36, -16, 4, 24, 44, 64].map((rx) => (
                  <path key={rx} d={`M ${rx} ${headY - 36} L ${rx} ${headY - 12}`} stroke={ink} strokeWidth={2} opacity={0.45} />
                ))}
                <circle cx={0} cy={headY - 100} r={16} fill="#F3EEE3" stroke={ink} strokeWidth={lineW} />
              </g>
            ) : null}
            {item === "nightcap" && !shadow ? (
              <g transform={`translate(0 ${-capDrop})`}>
                <path
                  d={`M -72 ${headY - 22} Q -6 ${headY - 112} 68 ${headY - 30} Q 34 ${headY - 150} ${-128 + capSway} ${headY - 96} Q -84 ${headY - 116} -72 ${headY - 22} Z`}
                  fill={st.scarf}
                  stroke={ink}
                  strokeWidth={lineW}
                  strokeLinejoin="round"
                />
                <path
                  d={`M -72 ${headY - 22} Q -6 ${headY - 112} 68 ${headY - 30}`}
                  stroke="#F3EEE3"
                  strokeWidth={16}
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d={`M -72 ${headY - 22} Q -6 ${headY - 112} 68 ${headY - 30}`}
                  stroke={ink}
                  strokeWidth={2}
                  fill="none"
                  opacity={0.6}
                />
                <circle cx={-128 + capSway} cy={headY - 96} r={14} fill="#F3EEE3" stroke={ink} strokeWidth={lineW} />
              </g>
            ) : null}
          </g>
        </>
      ) : null}

      {showFront ? (
        <>
          {arms.map((a, i) => (raisedSleeve(i) ? null : limb(a, `a${i}`)))}
          {!shadow && baggy > 0
            ? arms.map(([a, c, b], i) => (raisedSleeve(i) ? null : (
                <g key={`sl${i}`}>
                  <path d={limbPath(a, c, b)} stroke={ink} strokeWidth={limbW + 12 + 16 * baggy + lineW * 2} fill="none" strokeLinecap="round" />
                  <path d={limbPath(a, c, b)} stroke="#ECE5D6" strokeWidth={limbW + 12 + 16 * baggy} fill="none" strokeLinecap="round" />
                </g>
              )))
            : null}
          {!shadow && tight > 0
            ? arms.map(([a, c], i) => {
                const k = 0.75 - 0.45 * tight;
                const e: Pt = [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k];
                return (
                  <g key={`ts${i}`}>
                    <path d={`M ${a[0]} ${a[1]} L ${e[0]} ${e[1]}`} stroke={ink} strokeWidth={limbW + 10 + lineW * 2} strokeLinecap="round" />
                    <path d={`M ${a[0]} ${a[1]} L ${e[0]} ${e[1]}`} stroke="#ECE5D6" strokeWidth={limbW + 10} strokeLinecap="round" />
                  </g>
                );
              })
            : null}
          {!shadow && injury.armCast ? (
            <g>
              <path d={limbPath(mid(arms[1][0], arms[1][1]), arms[1][1], arms[1][2])} stroke={ink} strokeWidth={limbW + 18} fill="none" strokeLinecap="round" />
              <path d={limbPath(mid(arms[1][0], arms[1][1]), arms[1][1], arms[1][2])} stroke="#F7F3EA" strokeWidth={limbW + 12} fill="none" strokeLinecap="round" />
            </g>
          ) : null}
          {!shadow && injury.handBandage ? (
            <g>
              <circle cx={arms[1][2][0]} cy={arms[1][2][1]} r={limbW * 0.9 + 6} fill="#F7F3EA" stroke={ink} strokeWidth={2.5} />
              <path d={`M ${arms[1][2][0] - 9} ${arms[1][2][1] - 6} l 18 12 M ${arms[1][2][0] - 9} ${arms[1][2][1] + 4} l 18 -10`} stroke={ink} strokeWidth={1.5} opacity={0.6} />
            </g>
          ) : null}
          {item === "mitten" && !shadow
            ? (() => {
                const [, c, h] = arms[0];
                const ang = (Math.atan2(h[1] - c[1], h[0] - c[0]) * 180) / Math.PI;
                const r = limbW * 0.95 + 5;
                return (
                  <g transform={`translate(${h[0]} ${h[1]}) rotate(${ang})`}>
                    <ellipse cx={2} cy={0} rx={r * 1.15} ry={r} fill={st.scarf} stroke={ink} strokeWidth={2.5} />
                    <ellipse cx={-2} cy={-r * 0.9} rx={r * 0.45} ry={r * 0.38} fill={st.scarf} stroke={ink} strokeWidth={2.5} />
                    <rect x={-r * 1.3} y={-r * 0.9} width={r * 0.55} height={r * 1.8} rx={3} fill="#F3EEE3" stroke={ink} strokeWidth={2.5} />
                  </g>
                );
              })()
            : null}
          {item === "bracelet" && !shadow
            ? (() => {
                const [, c, h] = arms[0];
                const wx = h[0] + (c[0] - h[0]) * 0.18;
                const wy = h[1] + (c[1] - h[1]) * 0.18;
                return <ellipse cx={wx} cy={wy} rx={limbW * 0.75 + 4} ry={limbW * 0.75 + 4} fill={st.scarf} stroke={ink} strokeWidth={2} />;
              })()
            : null}
          {item === "leash" && !shadow
            ? (() => {
                // a red dog leash wrapped round the back wrist, the clip end dangling
                const [, c, h] = arms[0];
                const wx = h[0] + (c[0] - h[0]) * 0.2;
                const wy = h[1] + (c[1] - h[1]) * 0.2;
                const sway = Math.sin(t * 0.08) * 6;
                return (
                  <g>
                    <path d={`M ${wx} ${wy} q ${8 + sway} 40 ${sway} 70`} stroke={ink} strokeWidth={8} fill="none" strokeLinecap="round" />
                    <path d={`M ${wx} ${wy} q ${8 + sway} 40 ${sway} 70`} stroke={st.scarf} strokeWidth={4.5} fill="none" strokeLinecap="round" />
                    <rect x={wx + sway - 5} y={wy + 68} width={10} height={14} rx={3} fill="#C4CCD2" stroke={ink} strokeWidth={2} />
                    <ellipse cx={wx} cy={wy} rx={limbW * 0.75 + 4} ry={limbW * 0.75 + 4} fill={st.scarf} stroke={ink} strokeWidth={2} />
                  </g>
                );
              })()
            : null}
          {item === "mug" && !shadow
            ? (() => {
                // red coffee mug held upright in the front hand
                const [, , h] = arms[1];
                return (
                  <g transform={`translate(${h[0]} ${h[1]})`}>
                    <path d="M -2 -22 Q -16 -22 -16 -10 Q -16 2 -2 2" stroke={ink} strokeWidth={9} fill="none" />
                    <path d="M -2 -22 Q -16 -22 -16 -10 Q -16 2 -2 2" stroke={st.scarf} strokeWidth={4.5} fill="none" />
                    <rect x={-4} y={-34} width={40} height={46} rx={6} fill={st.scarf} stroke={ink} strokeWidth={3} />
                    <ellipse cx={16} cy={-33} rx={17} ry={4} fill="#5A3E2B" stroke={ink} strokeWidth={2} />
                  </g>
                );
              })()
            : null}
          {item === "marker" && !shadow
            ? (() => {
                // red marker held in the back hand, pointing along the forearm
                const [, c, h] = arms[0];
                const ang = (Math.atan2(h[1] - c[1], h[0] - c[0]) * 180) / Math.PI;
                return (
                  <g transform={`translate(${h[0]} ${h[1]}) rotate(${ang})`}>
                    <rect x={-6} y={-7} width={40} height={14} rx={6} fill={st.scarf} stroke={ink} strokeWidth={2.5} />
                    <rect x={30} y={-4} width={10} height={8} rx={3} fill={ink} />
                  </g>
                );
              })()
            : null}
          {flex > 0 ? (
            <ellipse
              cx={bulgeC[0]}
              cy={bulgeC[1] - bulgeRy * 0.5}
              rx={16 + 12 * m}
              ry={Math.max(0.1, bulgeRy)}
              fill={fill}
              stroke={line}
              strokeWidth={lineW}
            />
          ) : null}
          {ghostBulge > 0 ? (
            <ellipse
              cx={bulgeC[0]}
              cy={bulgeC[1] - 14}
              rx={28}
              ry={22}
              fill="none"
              stroke={ink}
              strokeWidth={2.5}
              strokeDasharray="6 6"
              opacity={ghostBulge}
            />
          ) : null}
        </>
      ) : null}
    </g>
  );
};
