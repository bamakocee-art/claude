// "What If the Moon Crashed Into Earth?"  —  word: RINGS
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist (real science): a falling Moon never hits. At the Roche limit (~18,000 km) Earth's tides tear it
// apart, and Earth gets rings. Mars's moon Phobos is really heading for the same fate.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Defs, Glow, HouseFront, Sailboat, Stars } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const MOON_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const GRAN = "#C7A6E0";
const GREEN = "#2E8B57";
const SEA = "#3E5468";
const NIGHT = "#141A2E";
const MOONLIGHT = "#F2E7B8";

type Cue = [number, string, number];
// km: moon distance shown in the HUD for this scene (interpolated from the previous scene's value)
type Meta = { day: number; km: number; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { day: 59, km: 18000, sfx: [[0, "tremor", 0.35], [0.02, "pop", 0.4], [0.2, "pop", 0.35], [0.5, "tide", 0.25]] },
  "s02-scope": { day: 1, km: 384100, sfx: [[0.05, "chirp", 0.15], [0.2, "click", 0.3], [0.45, "beep", 0.3], [0.5, "pop", 0.35]] },
  "s03-drift": { day: 3, km: 383500, sfx: [[0.1, "pop", 0.3], [0.4, "pop", 0.3], [0.8, "whoosh", 0.35], [0.82, "hit", 0.25]] },
  "s04-gran": { day: 5, km: 382000, sfx: [[0.05, "waves", 0.25], [0.2, "step", 0.3], [0.3, "step", 0.3], [0.5, "gull", 0.2], [0.65, "pop", 0.35], [0.75, "warm", 0.2]] },
  "s05-tides": { day: 10, km: 300000, sfx: [[0.1, "pop", 0.3], [0.4, "slosh", 0.3], [0.55, "pop", 0.35], [0.75, "pop", 0.4]] },
  "s06-flood": { day: 15, km: 220000, sfx: [[0.02, "tide", 0.4], [0.3, "pop", 0.35], [0.45, "creak", 0.3], [0.7, "tide", 0.3]] },
  "s07-quakes": { day: 20, km: 160000, sfx: [[0.02, "tremor", 0.45], [0.2, "boom", 0.25], [0.35, "pop", 0.35], [0.5, "whoosh", 0.25], [0.6, "pop", 0.35]] },
  "s08-day": { day: 25, km: 120000, sfx: [[0.05, "clocktick", 0.35], [0.25, "clocktick", 0.35], [0.45, "pop", 0.35], [0.72, "bell", 0.3]] },
  "s09-bright": { day: 30, km: 90000, sfx: [[0.1, "chirp", 0.3], [0.3, "chirp", 0.25], [0.5, "pop", 0.3], [0.6, "chirp", 0.25]] },
  "s10-panic": { day: 35, km: 70000, sfx: [[0.02, "alert", 0.3], [0.2, "siren", 0.2], [0.5, "scribble", 0.25], [0.72, "whoosh", 0.55]] },
  "s11-doom": { day: 40, km: 50000, sfx: [[0.05, "alert", 0.25], [0.2, "pop", 0.35], [0.82, "whoosh", 0.5]] },
  "s12-low": { day: 42, km: 45000, sfx: [[0.02, "tide", 0.3], [0.5, "wind", 0.25]] },
  "s13-net": { day: 43, km: 42000, sfx: [[0.1, "waves", 0.15], [0.3, "pop", 0.3], [0.55, "rip", 0.3], [0.75, "ding", 0.4]] },
  "s14-roche": { day: 44, km: 40000, sfx: [[0.1, "pop", 0.35], [0.3, "pop", 0.35], [0.5, "pop", 0.35], [0.7, "shatter", 0.4]] },
  "s15-proof": { day: 45, km: 38000, sfx: [[0.05, "step", 0.3], [0.15, "step", 0.3], [0.4, "scribble", 0.25], [0.7, "ding", 0.4], [0.75, "cheer", 0.3]] },
  "s16-phobos": { day: 50, km: 30000, sfx: [[0.1, "pop", 0.35], [0.4, "whoosh", 0.25], [0.6, "shimmer", 0.3], [0.65, "pop", 0.35]] },
  "s17-line": { day: 59, km: 18000, sfx: [[0, "tremor", 0.4], [0.8, "pop", 0.35]] },
  "s18-break": { day: 60, km: 18000, sfx: [[0.05, "shatter", 0.6], [0.1, "hit", 0.3], [0.4, "whoosh", 0.35]] },
  "s19-rings": { day: 61, km: 18000, sfx: [[0.05, "shimmer", 0.35], [0.15, "warm", 0.3], [0.4, "pop", 0.35], [0.7, "whoosh", 0.2], [0.8, "whoosh", 0.2]] },
  "s20-cost": { day: 90, km: 18000, sfx: [[0.05, "waves", 0.2], [0.6, "gull", 0.2], [0.8, "warm", 0.2]] },
  "s21-end": { day: 0, km: 384400, sfx: [[0.05, "chirp", 0.15], [0.3, "click", 0.3], [0.5, "beep", 0.3], [0.55, "pop", 0.35], [0.8, "chime", 0.25]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y?: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; headRot?: number; hands?: [Pt | null, Pt | null]; squash?: number; squat?: number; eyesClosed?: boolean; walkPhase?: number; hat?: boolean; opacity?: number };
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 0.95} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} squash={p.squash} squat={p.squat} eyesClosed={p.eyesClosed} opacity={p.opacity} item={p.hat === false ? null : "beanie"} />
);
const Gran: React.FC<{ t: number; x: number; y?: number; facing?: 1 | -1; pose?: Pose; brow?: number; mouth?: number; mouthOpen?: number; eyesClosed?: boolean; s?: number }> = (p) => {
  const s = p.s ?? 1.2;
  const y = p.y ?? GROUND;
  const seated = p.pose === "sit";
  return (
    <g>
      <circle cx={p.x - (p.facing ?? 1) * 20 * s} cy={y - (seated ? 230 : 292) * s} r={26 * s} fill="#D9D4CC" stroke={INK} strokeWidth={3} />
      <Character x={p.x} y={y} t={p.t} scale={s} facing={p.facing ?? 1} tint={GRAN} item="glasses" pose={p.pose ?? "idle"} brow={p.brow ?? 0} mouth={p.mouth ?? 0.3} mouthOpen={p.mouthOpen} eyesClosed={p.eyesClosed} />
    </g>
  );
};
const Scientist: React.FC<{ t: number; x: number; facing?: 1 | -1; nod?: number; tint?: string }> = ({ t, x, facing = -1, nod = 0, tint = "#B9C4CC" }) => (
  <Character x={x} y={GROUND} t={t} scale={1.25} facing={facing} tint={tint} item="glasses" brow={nod > 0 ? 0.6 : -0.2} mouth={nod > 0 ? 0.5 : -0.1} headRot={Math.sin(t * 0.3) * 6 * nod} />
);
const Shadow: React.FC<{ t: number; x: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={facing} />
  </g>
);

// ---------------- the Moon ----------------
// a big Moon. crack 0..1 draws glowing cracks; split 0..1 breaks it into wedges that spread along an arc.
export const BigMoon: React.FC<{ x: number; y: number; r: number; t: number; crack?: number; split?: number; glow?: number }> = ({ x, y, r, t, crack = 0, split = 0, glow = 1 }) => {
  const craters: [number, number, number][] = [
    [-0.35, -0.3, 0.16],
    [0.3, -0.1, 0.12],
    [-0.1, 0.35, 0.2],
    [0.42, 0.38, 0.09],
    [-0.5, 0.15, 0.08],
    [0.05, -0.55, 0.1],
  ];
  const disc = (
    <g>
      <circle cx={0} cy={0} r={r} fill="#E8E4DA" stroke={INK} strokeWidth={Math.max(3, r * 0.012)} />
      <circle cx={0} cy={0} r={r} fill="url(#hatchLight)" opacity={0.35} />
      {craters.map(([cx, cy, cr], i) => (
        <g key={i}>
          <circle cx={cx * r} cy={cy * r} r={cr * r} fill="#CFC9BB" stroke={INK} strokeWidth={Math.max(2, r * 0.006)} />
          <circle cx={cx * r} cy={cy * r} r={cr * r} fill="url(#hatch)" opacity={0.3} />
        </g>
      ))}
      {crack > 0 ? (
        <g opacity={crack}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + 0.4;
            const d = `M 0 0 L ${Math.cos(a) * r * 0.35 + Math.sin(a * 3) * r * 0.08} ${Math.sin(a) * r * 0.35} L ${Math.cos(a + 0.15) * r * 0.7} ${Math.sin(a + 0.15) * r * 0.7} L ${Math.cos(a) * r} ${Math.sin(a) * r}`;
            return (
              <g key={i}>
                <path d={d} stroke="#F28C3A" strokeWidth={Math.max(5, r * 0.035)} fill="none" strokeLinejoin="round" opacity={0.7 + 0.2 * Math.sin(t * 0.3 + i)} />
                <path d={d} stroke={INK} strokeWidth={Math.max(2, r * 0.01)} fill="none" strokeLinejoin="round" />
              </g>
            );
          })}
        </g>
      ) : null}
    </g>
  );
  return (
    <g>
      {glow > 0 ? <Glow id={`bm${Math.round(r)}`} cx={x} cy={y} r={r * 2.2} color={MOONLIGHT} intensity={0.7 * glow} /> : null}
      {split <= 0 ? (
        <g transform={`translate(${x} ${y})`}>{disc}</g>
      ) : (
        Array.from({ length: 8 }, (_, i) => {
          const a0 = (i / 8) * Math.PI * 2;
          const a1 = ((i + 1) / 8) * Math.PI * 2;
          const am = (a0 + a1) / 2;
          const spread = split * r * (1.2 + (i % 3) * 0.6);
          const dx = Math.cos(am) * spread * 0.5 + (i - 3.5) * split * r * 0.9;
          const dy = Math.sin(am) * spread * 0.4 - Math.abs(i - 3.5) * split * r * 0.15;
          const clip = `M 0 0 L ${Math.cos(a0) * r * 1.1} ${Math.sin(a0) * r * 1.1} A ${r * 1.1} ${r * 1.1} 0 0 1 ${Math.cos(a1) * r * 1.1} ${Math.sin(a1) * r * 1.1} Z`;
          return (
            <g key={i} transform={`translate(${x + dx} ${y + dy}) rotate(${split * (i % 2 ? 40 : -30)})`}>
              <clipPath id={`wedge${i}`}>
                <path d={clip} />
              </clipPath>
              <g clipPath={`url(#wedge${i})`}>{disc}</g>
              <path d={clip} fill="none" stroke="#F28C3A" strokeWidth={6} opacity={0.8} />
            </g>
          );
        })
      )}
    </g>
  );
};
// a night or day sky with a coastal town and a sea. flood raises the water; quake shakes it all
const Harbour: React.FC<{ t: number; night?: number; flood?: number; quake?: number; moon?: [number, number, number]; crack?: number; children?: React.ReactNode; boatsOnRoofs?: boolean; sky?: string }> = ({ t, night = 1, flood = 0, quake = 0, moon, crack = 0, children, boatsOnRoofs = false, sky }) => {
  const sx = quake ? Math.sin(t * 2.7) * quake * 8 : 0;
  const seaY = GROUND + 30 - flood * 200;
  const skyC = sky ?? (night > 0.5 ? NIGHT : "#DCE6EC");
  return (
    <g transform={`translate(${sx} 0)`}>
      <rect x={-20} y={0} width={W + 40} height={H} fill={skyC} />
      {night > 0.5 ? <Stars t={t} /> : null}
      {moon ? <BigMoon x={moon[0]} y={moon[1]} r={moon[2]} t={t} crack={crack} /> : null}
      {children}
      {/* the town on the left */}
      <rect x={-20} y={GROUND} width={1000} height={H - GROUND} fill={night > 0.5 ? "#2B2A30" : "#D8CDB2"} />
      <rect x={-20} y={GROUND} width={1000} height={H - GROUND} fill="url(#hatchLight)" opacity={0.5} />
      {[120, 380, 640].map((hx, i) => (
        <g key={hx}>
          <HouseFront t={t} x={hx} floor={GROUND} s={0.8} seed={i + 2} lit={night > 0.5 ? 1 : 0} />
          {boatsOnRoofs && i === 1 ? <Sailboat x={hx} y={GROUND - 300} t={t} s={0.5} tilt={-12} /> : null}
        </g>
      ))}
      <rect x={960} y={GROUND - 20} width={420} height={24} fill="#8C7F68" stroke={INK} strokeWidth={4} />
      {[1000, 1120, 1240, 1360].map((px) => (
        <rect key={px} x={px - 8} y={GROUND} width={16} height={200} fill="#6E6252" stroke={INK} strokeWidth={3} />
      ))}
      {/* the sea */}
      <rect x={flood > 0.3 ? -20 : 960} y={seaY} width={W + 40} height={H - seaY} fill={night > 0.5 ? "#1E2A3A" : SEA} opacity={0.92} />
      <path d={`M ${flood > 0.3 ? -20 : 960} ${seaY} ${Array.from({ length: 25 }, (_, i) => `q 20 ${-8 + Math.sin(t * 0.2 + i) * 4} 40 0`).join(" ")}`} stroke={PAPER} strokeWidth={3} fill="none" opacity={0.7} />
      {!boatsOnRoofs ? <Sailboat x={1600} y={seaY + 10 + Math.sin(t * 0.1) * 6} t={t} s={0.6} /> : null}
    </g>
  );
};
const Telescope: React.FC<{ x: number; tilt?: number }> = ({ x, tilt = -35 }) => (
  <g>
    <path d={`M ${x} ${GROUND - 160} L ${x - 60} ${GROUND} M ${x} ${GROUND - 160} L ${x + 60} ${GROUND} M ${x} ${GROUND - 160} L ${x} ${GROUND}`} stroke={INK} strokeWidth={6} />
    <g transform={`rotate(${tilt} ${x} ${GROUND - 170})`}>
      <rect x={x - 90} y={GROUND - 196} width={240} height={52} rx={10} fill={RED} stroke={INK} strokeWidth={4} />
      <rect x={x + 140} y={GROUND - 204} width={30} height={68} rx={6} fill="#ECE5D6" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);
const Readout: React.FC<{ x: number; y: number; text: string; color?: string; w?: number }> = ({ x, y, text, color = "#6FE3A8", w = 520 }) => (
  <g>
    <rect x={x - w / 2} y={y - 60} width={w} height={90} rx={14} fill="#16202A" stroke={INK} strokeWidth={5} />
    <text x={x} y={y + 6} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={64} fill={color}>
      {text}
    </text>
  </g>
);
const TV: React.FC<{ x: number; y: number; w: number; h: number; lines: string[]; t: number; color?: string }> = ({ x, y, w, h, lines, t, color = RED }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={18} fill="#1B1E26" stroke={INK} strokeWidth={8} />
    <rect x={x + 20} y={y + h - 90} width={w - 40} height={60} fill={color} opacity={0.9} />
    <text x={x + w / 2} y={y + h - 45} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={44} fill="#FBFAF6">
      {lines[0]}
    </text>
    {lines.slice(1).map((l, i) => (
      <text key={i} x={x + w / 2} y={y + 90 + i * 70} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={58} fill={i === 0 ? "#FFE14D" : "#FBFAF6"} opacity={0.85 + 0.15 * Math.sin(t * 0.3)}>
        {l}
      </text>
    ))}
  </g>
);
// the ring system across the sky
const SkyRing: React.FC<{ k: number; t: number }> = ({ k, t }) => (
  <g opacity={k}>
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M -200 ${760 - i * 26} Q 960 ${-140 - i * 26} 2120 ${760 - i * 26}`} stroke={i % 2 ? "#E8E1CF" : "#FBF5E2"} strokeWidth={i === 2 ? 30 : 16} fill="none" opacity={0.85} />
    ))}
    <path d={`M -200 660 Q 960 -240 2120 660`} stroke={INK} strokeWidth={2} fill="none" opacity={0.5} />
    <path d={`M -200 770 Q 960 -130 2120 770`} stroke={INK} strokeWidth={2} fill="none" opacity={0.5} />
    {Array.from({ length: 30 }, (_, i) => {
      const u = i / 29;
      const px = -200 + u * 2320;
      const py = (1 - u) * (1 - u) * 710 + 2 * u * (1 - u) * -190 + u * u * 710;
      return <circle key={i} cx={px} cy={py + Math.sin(i * 7) * 12} r={3 + (i % 3)} fill="#FBFAF6" opacity={0.6 + 0.4 * Math.sin(t * 0.1 + i)} />;
    })}
  </g>
);
const Meteor: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const u = (t - at) / 22;
  if (u < 0 || u > 1) return null;
  return <path d={`M ${x + u * 260} ${y + u * 160} l -120 -74`} stroke="#FFF1C2" strokeWidth={5} strokeLinecap="round" opacity={1 - u} />;
};
const Svg: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const st = useArtStyle();
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        {children}
      </svg>
    </AbsoluteFill>
  );
};
const PushIn: React.FC<{ k: number; ox: number; oy: number; children: React.ReactNode }> = ({ k, ox, oy, children }) => (
  <AbsoluteFill style={{ scale: k, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);
const SText: React.FC<{ text: string; from: number; dur: number; x: number; y?: number; size?: number }> = ({ text, from, dur, x, y = 170, size = 70 }) => {
  const st = useArtStyle();
  const f = useT();
  const cx = Math.min(Math.max(x, 520), 1400);
  return (
    <div
      style={{
        position: "absolute",
        left: cx - 500,
        width: 1000,
        top: y,
        textAlign: "center",
        fontFamily: st.font,
        fontWeight: 600,
        fontSize: size,
        color: VIOLET,
        WebkitTextStroke: "10px #F3EEE3",
        paintOrder: "stroke fill",
        opacity: ip(f, [from, from + 10, from + dur - 10, from + dur], [0, 1, 1, 0]),
      }}
    >
      {text}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; opacity?: number; rot?: number }> = ({ x, y, text, size = 48, fill = INK, anchor = "middle", opacity = 1, rot = 0 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Caveat" fontWeight={600} fontSize={size} fill={fill} stroke={fill === PAPER || fill === "#FFE14D" ? INK : PAPER} strokeWidth={9} paintOrder="stroke" opacity={opacity} transform={`rotate(${rot} ${x} ${y})`}>
    {text}
  </text>
);
const Pop: React.FC<{ t: number; from: number; x: number; y: number; text: string; size?: number; fill?: string; rot?: number; until?: number }> = ({ t, from, x, y, text, size = 56, fill = INK, rot = 0, until = 1e9 }) => {
  if (t < from || t > until) return null;
  const k = ip(t - from, [0, 4, 9], [1.4, 0.9, 1]);
  const o = ip(t, [until - 8, until], [1, 0]);
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} opacity={o}>
      <Label x={x} y={y} text={text} size={size} fill={fill} rot={rot} />
    </g>
  );
};
const At: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => (
  <Sequence from={Math.round(from)} layout="none">
    {children}
  </Sequence>
);

// ---------------- scenes ----------------
type SP = { t: number; d: number };
const Wave: React.FC<{ t: number; x: number; h: number }> = ({ t, x, h }) => (
  <g>
    <path d={`M ${x - 500} ${GROUND + 40} Q ${x - 200} ${GROUND - h * 0.3} ${x} ${GROUND - h} Q ${x + 120} ${GROUND - h - 60 + Math.sin(t * 0.1) * 6} ${x + 60} ${GROUND - h + 80} Q ${x + 200} ${GROUND - h * 0.4} ${x + 700} ${GROUND + 40} Z`} fill="#2C4258" stroke={INK} strokeWidth={5} />
    <path d={`M ${x - 40} ${GROUND - h + 10} Q ${x + 60} ${GROUND - h - 50} ${x + 60} ${GROUND - h + 80}`} stroke={PAPER} strokeWidth={10} fill="none" />
  </g>
);
const Hook: React.FC<{ t: number; d: number; first: boolean }> = ({ t, d, first }) => {
  const k = ip(t, [0, d], [1, 1.1]);
  return (
    <AbsoluteFill>
      <PushIn k={k} ox={700} oy={700}>
        <Svg t={t}>
          <Harbour t={t} night={1} flood={0.25} quake={0.4} moon={[1350, 320, 520]} crack={0.55}>
            <Wave t={t} x={1500} h={420} />
          </Harbour>
          <Hero t={t} x={600} facing={1} brow={-0.7} mouth={-0.5} mouthOpen={0.6} headRot={-14} />
          {first ? (
            <>
              <Pop t={t} from={3} x={480} y={290} text="18,000 km away" size={80} fill="#FFE14D" />
              <Pop t={t} from={60} x={480} y={380} text="(it should be 384,400)" size={52} fill={PAPER} />
              <Pop t={t} from={225} x={480} y={470} text="NOT what you think" size={70} fill={RED} />
            </>
          ) : (
            <Pop t={t} from={20} x={480} y={290} text="THE LINE" size={100} fill={RED} />
          )}
        </Svg>
      </PushIn>
    </AbsoluteFill>
  );
};
const S01: React.FC<SP> = ({ t, d }) => <Hook t={t} d={d} first />;

const Garden: React.FC<{ t: number; children?: React.ReactNode; moonR?: number }> = ({ t, children, moonR = 46 }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill={NIGHT} />
    <Stars t={t} />
    <BigMoon x={1500} y={240} r={moonR} t={t} />
    <HouseFront t={t} x={260} floor={GROUND} s={1} seed={3} lit={1} />
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#2B2A30" />
    <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={4} />
    {children}
  </g>
);
const S02: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Garden t={t}>
      <Telescope x={900} />
      <Hero t={t} x={760} facing={1} hat={false} brow={t > 146 ? 0.9 : 0.1} mouth={t > 146 ? -0.4 : 0.2} mouthOpen={t > 160 ? 0.6 : 0} headRot={-10} />
      <Readout x={1300} y={520} text={t < 146 ? "384,400 km" : "384,100 km?!"} color={t < 146 ? "#6FE3A8" : RED} />
      <Pop t={t} from={150} x={1300} y={640} text="CLOSER" size={80} fill={RED} />
    </Garden>
  </Svg>
);

const S03: React.FC<SP> = ({ t }) => {
  const bend = 282;
  const grow = ip(t, [10, 200], [0, 1]);
  const fall = ip(t, [bend, bend + 40], [0, 1]);
  const x0 = 260;
  const x1 = 1300;
  const y0 = 760;
  const yEnd = 500;
  const px = x0 + (x1 - x0) * grow;
  const py = y0 + (yEnd - y0) * grow;
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill={PAPER} />
      <path d={`M 220 860 L 220 220 M 220 860 L 1760 860`} stroke={INK} strokeWidth={5} />
      <Label x={180} y={540} text="distance" size={48} rot={-90} />
      <Label x={990} y={930} text="time" size={48} />
      <path d={`M ${x0} ${y0} L ${px} ${py}`} stroke={GREEN} strokeWidth={10} strokeLinecap="round" />
      {fall > 0 ? <path d={`M ${x1} ${yEnd} Q ${x1 + 150} ${yEnd - 30} ${x1 + 120 + 300 * fall} ${yEnd + 330 * fall}`} stroke={RED} strokeWidth={12} strokeLinecap="round" fill="none" /> : null}
      <Pop t={t} from={60} x={800} y={420} text="moving AWAY: ~4 cm / year (REAL)" size={58} fill={GREEN} />
      <Pop t={t} from={150} x={800} y={500} text="≈ how fast fingernails grow" size={50} />
      <Pop t={t} from={bend + 10} x={1500} y={330} text="FALLING" size={100} fill={RED} />
    </Svg>
  );
};

const S04: React.FC<SP> = ({ t }) => {
  const give = 300;
  return (
    <Svg t={t}>
      <Harbour t={t} night={0} flood={0.12} moon={[1600, 220, 70]} />
      <Gran t={t} x={1150} y={GROUND - 20} facing={-1} brow={0.2} mouth={t > 226 ? 0.6 : 0} />
      <Hero t={t} x={ip(t, [0, 80], [300, 900], ease)} y={GROUND} facing={1} pose={t < 80 ? "run" : "idle"} walkPhase={t * 0.4} hat={t > give} brow={0.6} mouth={0.4} squash={t > give && t < give + 10 ? 1.06 : 1} />
      <Pop t={t} from={60} x={1500} y={420} text="highest tide in 60 years" size={56} fill={PAPER} until={226} />
      <Pop t={t} from={230} x={1150} y={300} text={`"The sea always knows first."`} size={58} until={give - 10} />
      <Pop t={t} from={give} x={900} y={330} text="Grandma's red hat" size={64} fill={RED} />
    </Svg>
  );
};

const S05: React.FC<SP> = ({ t }) => {
  const close = ip(t, [207, 330], [0, 1], ease);
  const mx = 1600 - close * 500;
  const bulge = 1 + close * 0.6;
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#141A2E" />
      <Stars t={t} />
      <ellipse cx={600} cy={560} rx={260 * bulge} ry={230 / Math.sqrt(bulge)} fill="#3E6A8A" stroke={INK} strokeWidth={4} opacity={0.85} />
      <circle cx={600} cy={560} r={200} fill="#6F9A6A" stroke={INK} strokeWidth={5} />
      <circle cx={600} cy={560} r={200} fill="url(#hatchLight)" opacity={0.4} />
      <BigMoon x={mx} y={560} r={80} t={t} glow={0.5} />
      <path d={`M ${mx - 100} 560 L 900 560`} stroke="#FFE14D" strokeWidth={4} strokeDasharray="16 12" />
      <Pop t={t} from={40} x={600} y={250} text="ocean bulge = TIDE" size={64} fill={PAPER} />
      <Pop t={t} from={220} x={1300} y={300} text="½ the distance" size={70} fill={PAPER} />
      <Pop t={t} from={300} x={1300} y={390} text="= 8× the tides" size={90} fill={RED} />
    </Svg>
  );
};

const S06: React.FC<SP> = ({ t }) => {
  const r = ip(t, [205, 298], [120, 200]);
  return (
    <Svg t={t}>
      <Harbour t={t} night={1} flood={ip(t, [0, 120], [0.2, 0.7]) - ip(t, [140, 200], [0, 0.3])} moon={[1500, 280, r]} boatsOnRoofs={t > 120} />
      <Pop t={t} from={30} x={1250} y={560} text="every high tide: a city floods" size={56} fill={PAPER} />
      <Pop t={t} from={130} x={380} y={330} text="boats on rooftops" size={62} fill="#FFE14D" />
    </Svg>
  );
};

const S07: React.FC<SP> = ({ t }) => {
  if (t < 191) {
    return (
      <Svg t={t}>
        <Harbour t={t} night={1} flood={0.25} quake={1} moon={[1500, 260, 220]}>
          {[1200, 1550, 1800].map((vx, i) => (
            <g key={vx}>
              <Glow id={`vol${i}`} cx={vx} cy={GROUND - 340} r={260} color="#F28C3A" intensity={0.6 + 0.2 * Math.sin(t * 0.2 + i)} />
              <path d={`M ${vx - 260} ${GROUND + 40} L ${vx - 40} ${GROUND - 320} L ${vx + 40} ${GROUND - 320} L ${vx + 260} ${GROUND + 40} Z`} fill="#3A3438" stroke={INK} strokeWidth={4} />
              <path d={`M ${vx - 40} ${GROUND - 320} L ${vx + 40} ${GROUND - 320}`} stroke="#F28C3A" strokeWidth={12} />
            </g>
          ))}
        </Harbour>
        <Hero t={t} x={500} facing={1} squash={1 + Math.sin(t * 2) * 0.03} brow={-0.6} mouth={-0.4} />
        <Pop t={t} from={30} x={760} y={320} text="the rock is STRETCHING" size={66} fill={PAPER} />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#141A2E" />
      <Stars t={t} />
      <circle cx={1500} cy={540} r={420} fill="#C89A5A" stroke={INK} strokeWidth={5} opacity={0.9} />
      <circle cx={700} cy={560} r={230} fill="#E8C95A" stroke={INK} strokeWidth={5} />
      <circle cx={700} cy={560} r={230} fill="url(#hatchLight)" opacity={0.35} />
      {[
        [620, 480],
        [760, 520],
        [680, 640],
        [800, 650],
        [580, 590],
        [740, 410],
      ].map(([vx, vy], i) => (
        <g key={i}>
          <circle cx={vx} cy={vy} r={18} fill="#3A2A22" stroke={INK} strokeWidth={2} />
          <circle cx={vx} cy={vy} r={8} fill="#F28C3A" opacity={0.7 + 0.3 * Math.sin(t * 0.3 + i)} />
        </g>
      ))}
      <Label x={1500} y={540} text="JUPITER" size={70} fill={PAPER} />
      <Pop t={t} from={200} x={700} y={240} text="Io: ~400 volcanoes (REAL)" size={66} fill="#FFE14D" />
    </Svg>
  );
};

const Clock: React.FC<{ x: number; y: number; r: number; a: number; b: number }> = ({ x, y, r, a, b }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#FBFAF6" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M ${x + Math.sin((i / 12) * Math.PI * 2) * r * 0.82} ${y - Math.cos((i / 12) * Math.PI * 2) * r * 0.82} L ${x + Math.sin((i / 12) * Math.PI * 2) * r * 0.92} ${y - Math.cos((i / 12) * Math.PI * 2) * r * 0.92}`} stroke={INK} strokeWidth={4} />
    ))}
    <path d={`M ${x} ${y} L ${x + Math.sin(a) * r * 0.5} ${y - Math.cos(a) * r * 0.5}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d={`M ${x} ${y} L ${x + Math.sin(b) * r * 0.78} ${y - Math.cos(b) * r * 0.78}`} stroke={RED} strokeWidth={6} strokeLinecap="round" />
  </g>
);
const S08: React.FC<SP> = ({ t }) => {
  const many = t > 234;
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill={PAPER} />
      {!many ? (
        <g>
          <Clock x={960} y={540} r={280} a={t * 0.02} b={t * 0.24 + Math.sin(t * 0.1) * 0.8} />
          <Pop t={t} from={60} x={960} y={190} text="the Moon brakes Earth's spin" size={62} />
          <Pop t={t} from={150} x={960} y={930} text="a day: 24 h → ?" size={76} fill={RED} />
        </g>
      ) : (
        Array.from({ length: 6 }, (_, i) => <Clock key={i} x={360 + (i % 3) * 600} y={340 + Math.floor(i / 3) * 400} r={150} a={i * 1.3 + t * 0.03} b={i * 2.1 + t * (0.2 + i * 0.05)} />)
      )}
    </Svg>
  );
};

const S09: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Harbour t={t} night={0} sky="#B9BDC4" flood={0.2} moon={[1350, 330, 320]}>
      <rect x={0} y={0} width={W} height={H} fill="#141A2E" opacity={0.15} />
    </Harbour>
    <path d={`M 0 300 Q 500 330 1000 300`} stroke={INK} strokeWidth={4} fill="none" />
    {[200, 320, 460, 620].map((bx, i) => (
      <g key={bx} transform={`translate(${bx} ${312 - (bx - 500) * (bx - 500) * 0.00003}) translate(0 ${-Math.abs(Math.sin(t * 0.3 + i)) * 4})`}>
        <ellipse cx={0} cy={-20} rx={24} ry={18} fill="#8A7A66" stroke={INK} strokeWidth={3} />
        <circle cx={18} cy={-38} r={12} fill="#8A7A66" stroke={INK} strokeWidth={3} />
        <path d="M 28 -40 l 10 3 l -10 3 Z" fill="#E0A23A" />
        {Math.sin(t * 0.2 + i * 2) > 0.3 ? <Label x={40} y={-70} text="♪" size={44} /> : null}
      </g>
    ))}
    <Hero t={t} x={560} facing={1} brow={0.5} mouth={-0.2} headRot={-10} />
    <Pop t={t} from={10} x={480} y={190} text="2:00 AM" size={84} fill={RED} />
    <Pop t={t} from={154} x={1100} y={830} text="nothing knows what time it is" size={56} fill={PAPER} />
  </Svg>
);

const S10: React.FC<SP> = ({ t }) => {
  const sh = 150;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Harbour t={t} night={1} flood={0.55} moon={[1450, 300, 300]} />
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${ip(t, [0, 200], [-300 + i * 260, 2200 + i * 260])} ${GROUND - 60})`}>
            <rect x={-150} y={-120} width={300} height={130} rx={18} fill="#E0A23A" stroke={INK} strokeWidth={4} />
            {[0, 1, 2, 3].map((w) => (
              <rect key={w} x={-130 + w * 66} y={-100} width={50} height={40} fill="#9CC3E6" stroke={INK} strokeWidth={2} />
            ))}
            <circle cx={-90} cy={12} r={22} fill={INK} />
            <circle cx={90} cy={12} r={22} fill={INK} />
          </g>
        ))}
        <Hero t={t} x={620} y={GROUND} facing={1} brow={-0.5} mouth={-0.3} squash={1 + Math.sin(t * 0.5) * 0.02} />
        <rect x={680} y={GROUND - 180} width={60} height={80} fill="#FBFAF6" stroke={INK} strokeWidth={3} transform={`rotate(-10 700 ${GROUND - 140})`} />
        {t > sh ? <Shadow t={t} x={1150} s={ip(t, [sh, sh + 12], [1.3, 1.8])} k={ip(t, [sh, sh + 8], [0, 1])} /> : null}
        <Pop t={t} from={20} x={760} y={260} text="EVACUATE" size={90} fill={RED} until={sh - 4} />
      </Svg>
      <SText text="You can't stop the Moon." from={sh + 3} dur={50} x={1150} y={170} size={72} />
    </AbsoluteFill>
  );
};

const S11: React.FC<SP> = ({ t }) => {
  const sh = 276;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill="#2B2A30" />
        <TV x={260} y={220} w={1000} h={560} t={t} lines={["BREAKING: THE MOON IS FALLING", "IMPACT ENERGY:", "10,000,000 ×", "the dinosaur asteroid"]} />
        <Hero t={t} x={1450} facing={-1} brow={-0.8} mouth={-0.6} mouthOpen={0.4} />
        {t > sh ? <Shadow t={t} x={1700} s={ip(t, [sh, sh + 12], [1.6, 2.1])} k={ip(t, [sh, sh + 8], [0, 1])} /> : null}
      </Svg>
      <SText text="There's nothing to calculate." from={sh + 3} dur={55} x={1350} y={130} size={70} />
    </AbsoluteFill>
  );
};

const S12: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Harbour t={t} night={1} flood={0.95} moon={[1450, 300, 360]} crack={0.2} />
    <rect x={480} y={GROUND - 260} width={320} height={40} fill="#8C7F68" stroke={INK} strokeWidth={4} />
    <Hero t={t} x={640} y={GROUND - 260} facing={1} pose="sit" brow={-0.8} mouth={-0.5} eyesClosed={t > 120} />
    <Pop t={t} from={20} x={1250} y={760} text="Grandma's boat: gone" size={58} fill={PAPER} />
  </Svg>
);

const S13: React.FC<SP> = ({ t }) => {
  const idea = 337;
  return (
    <Svg t={t}>
      <Harbour t={t} night={1} flood={0.9} moon={[1500, 280, 360]} />
      <rect x={300} y={GROUND - 260} width={560} height={40} fill="#8C7F68" stroke={INK} strokeWidth={4} />
      <Gran t={t} x={420} y={GROUND - 260} facing={1} pose="sit" mouth={0.4} mouthOpen={t < idea && Math.sin(t * 0.5) > 0 ? 0.3 : 0} />
      <Hero t={t} x={700} y={GROUND - 260} facing={-1} pose="sit" brow={t > idea ? 0.9 : -0.4} mouth={t > idea ? 0.4 : -0.3} mouthOpen={t > idea ? 0.5 : 0} />
      <g opacity={ip(t, [20, 40], [0, 1]) * ip(t, [idea - 10, idea], [1, 0])}>
        <ellipse cx={1050} cy={260} rx={380} ry={170} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
        {/* the fish pulls one way, the boat the other, the net rips */}
        <path d="M 760 260 L 900 260" stroke={INK} strokeWidth={5} />
        <path d="M 700 230 L 760 230 L 770 290 L 690 290 Z" fill="#8C7F68" stroke={INK} strokeWidth={3} />
        <path d={`M 900 200 L 1060 200 L 1060 320 L 900 320 Z`} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="10 8" />
        <ellipse cx={1180 + Math.sin(t * 0.3) * 10} cy={260} rx={70} ry={34} fill="#9CC3E6" stroke={INK} strokeWidth={3} />
        <path d={`M 1250 260 l 30 -22 l 0 44 Z`} fill="#9CC3E6" stroke={INK} strokeWidth={3} />
        <Label x={850} y={180} text="←" size={70} />
        <Label x={1300} y={180} text="→" size={70} />
      </g>
      {t > idea ? <Pop t={t} from={idea} x={700} y={420} text="!" size={160} fill="#FFE14D" /> : null}
      {t > idea ? <Pop t={t} from={idea + 20} x={1200} y={300} text="pulled TWO ways…" size={70} fill={PAPER} /> : null}
    </Svg>
  );
};

const S14: React.FC<SP> = ({ t }) => {
  const mx = ip(t, [0, 300], [1650, 1050], ease);
  const stretch = ip(t, [0, 300], [1, 1.35]);
  const br = ip(t, [330, 400], [0, 1]);
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#141A2E" />
      <Stars t={t} />
      <circle cx={420} cy={560} r={220} fill="#6F9A6A" stroke={INK} strokeWidth={5} />
      <circle cx={420} cy={560} r={220} fill="url(#hatchLight)" opacity={0.4} />
      <circle cx={420} cy={560} r={620} fill="none" stroke="#FFE14D" strokeWidth={5} strokeDasharray="22 16" />
      <g transform={`translate(${mx} 560) scale(${stretch} ${1 / stretch}) translate(${-mx} -560)`}>
        <BigMoon x={mx} y={560} r={110} t={t} glow={0.4} split={br} crack={ip(t, [250, 330], [0, 1])} />
      </g>
      {br === 0 ? (
        <g>
          <path d={`M ${mx - 120} 560 l -150 0`} stroke={RED} strokeWidth={14} strokeLinecap="round" />
          <path d={`M ${mx - 270} 560 l 30 -20 l 0 40 Z`} fill={RED} />
          <path d={`M ${mx + 120} 560 l -70 0`} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
          <Label x={mx - 200} y={500} text="STRONG" size={46} fill={RED} />
          <Label x={mx + 160} y={500} text="weak" size={40} fill={PAPER} />
        </g>
      ) : null}
      <Pop t={t} from={240} x={1080} y={240} text="ROCHE LIMIT (REAL)" size={80} fill="#FFE14D" />
      <Pop t={t} from={260} x={1080} y={320} text="~18,000 km" size={60} fill={PAPER} />
    </Svg>
  );
};

const S15: React.FC<SP> = ({ t }) => {
  const nod = t > 150 ? 1 : 0;
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#ECE5D6" />
      <rect x={0} y={0} width={W} height={H} fill="url(#hatchLight)" opacity={0.35} />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D9CDB4" stroke={INK} strokeWidth={4} />
      <TV x={1150} y={160} w={640} h={380} t={t} color={t > 219 ? GREEN : RED} lines={[t > 219 ? "THE MOON WON'T HIT US" : "LIVE: OBSERVATORY", t > 219 ? "ROCHE LIMIT" : "", t > 219 ? "→ RINGS" : ""]} />
      <Scientist t={t} x={1100} nod={nod} />
      <Scientist t={t} x={1400} nod={nod} tint="#C9B9A0" />
      <Hero t={t} x={620} facing={1} brow={0.6} mouth={0.5} />
      <rect x={700} y={GROUND - 210} width={90} height={110} fill="#FBFAF6" stroke={INK} strokeWidth={3} />
      <path d="M 712 600 l 60 0 M 712 620 l 50 0 M 712 640 l 64 0 M 712 660 l 40 0" stroke={INK} strokeWidth={3} transform={`translate(0 ${GROUND - 840})`} />
      <Pop t={t} from={160} x={1250} y={640} text="✓ ✓ ✓" size={84} fill={GREEN} />
    </Svg>
  );
};

const S16: React.FC<SP> = ({ t }) => {
  const ring = ip(t, [240, 340], [0, 1]);
  const a = t * 0.05;
  const pr = ip(t, [0, 230], [330, 230]);
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#141A2E" />
      <Stars t={t} />
      <circle cx={960} cy={560} r={200} fill="#C8643A" stroke={INK} strokeWidth={5} />
      <circle cx={960} cy={560} r={200} fill="url(#hatchLight)" opacity={0.4} />
      <Label x={960} y={575} text="MARS" size={64} fill={PAPER} />
      {ring < 1 ? <ellipse cx={960 + Math.cos(a) * pr * 1.6} cy={560 + Math.sin(a) * pr * 0.5} rx={30} ry={22} fill="#8A7A66" stroke={INK} strokeWidth={3} opacity={1 - ring} /> : null}
      <ellipse cx={960} cy={560} rx={360} ry={90} fill="none" stroke="#E8E1CF" strokeWidth={22} opacity={ring} />
      <ellipse cx={960} cy={560} rx={360} ry={90} fill="none" stroke={INK} strokeWidth={2} opacity={ring} />
      <Pop t={t} from={20} x={960} y={200} text="PHOBOS: creeping closer (REAL)" size={64} fill="#FFE14D" />
      <Pop t={t} from={250} x={960} y={900} text="a ring in ~30–50 million years" size={64} fill={PAPER} />
    </Svg>
  );
};

const S17: React.FC<SP> = ({ t, d }) => <Hook t={t} d={d} first={false} />;

const S18: React.FC<SP> = ({ t }) => {
  const sp = ip(t, [10, 250], [0, 1.4], Easing.out(Easing.quad));
  return (
    <Svg t={t}>
      <Harbour t={t} night={1} flood={0.25} quake={ip(t, [0, 60], [1, 0])}>
        <BigMoon x={1350} y={320} r={520} t={t} crack={1} split={Math.max(0.0001, sp * 0.6)} />
      </Harbour>
      <Hero t={t} x={600} facing={1} brow={0.8} mouth={-0.3} mouthOpen={0.8} headRot={-14} />
      <At from={10}>
        <Flash />
      </At>
      <Pop t={t} from={60} x={600} y={260} text="millions of pieces" size={74} fill="#FFE14D" />
    </Svg>
  );
};

const S19: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Harbour t={t} night={0} sky="#F2D6B8" flood={0.1}>
      <Glow id="dawn" cx={1700} cy={760} r={600} color="#F2B33D" intensity={0.7} />
      <SkyRing k={ip(t, [0, 60], [0, 1])} t={t} />
      <Meteor t={t} at={221} x={400} y={150} />
      <Meteor t={t} at={250} x={900} y={120} />
      <Meteor t={t} at={290} x={1300} y={200} />
    </Harbour>
    <Gran t={t} x={1100} y={GROUND - 20} facing={-1} brow={0.8} mouth={0.8} />
    <Hero t={t} x={880} y={GROUND - 20} facing={1} brow={0.9} mouth={0.8} mouthOpen={0.4} headRot={-16} />
    <Pop t={t} from={60} x={960} y={330} text="EARTH HAS RINGS" size={96} fill="#FFE14D" />
    <Pop t={t} from={230} x={960} y={420} text="shooting stars every night" size={60} fill={INK} />
  </Svg>
);

const S20: React.FC<SP> = ({ t }) => {
  const night = t > 120 && t < 216;
  return (
    <Svg t={t}>
      <Harbour t={t} night={night ? 1 : 0} sky={night ? "#0B0E18" : "#E4ECEF"} flood={-0.05}>
        <SkyRing k={night ? 0.25 : 0.7} t={t} />
      </Harbour>
      <Gran t={t} x={1150} y={GROUND - 20} facing={1} brow={0.4} mouth={0.6} eyesClosed={t > 230} />
      <Hero t={t} x={900} y={GROUND - 20} facing={1} brow={0.2} mouth={0.3} />
      <Pop t={t} from={20} x={600} y={300} text="tides: small + steady" size={62} until={120} />
      <Pop t={t} from={122} x={600} y={300} text="nights: much darker" size={62} fill={PAPER} until={215} />
      <Pop t={t} from={230} x={1150} y={330} text={`"The sea will learn."`} size={66} />
    </Svg>
  );
};

const S21: React.FC<SP> = ({ t, d }) => {
  const k = ip(t, [0, d], [1, 1.12]);
  return (
    <AbsoluteFill>
      <PushIn k={k} ox={1300} oy={400}>
        <Svg t={t}>
          <Garden t={t}>
            <Telescope x={900} />
            <Hero t={t} x={760} facing={1} brow={0.6} mouth={0.7} headRot={-10} />
            <Readout x={1300} y={560} w={600} text={t < 161 ? "384,400 km" : "384,400.04 km"} color={t < 161 ? "#6FE3A8" : "#FFE14D"} />
            <Pop t={t} from={165} x={1300} y={680} text="+4 cm a year: leaving us gently" size={52} fill={PAPER} />
          </Garden>
        </Svg>
      </PushIn>
    </AbsoluteFill>
  );
};

// ---------------- HUD ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01], ["s02-scope", S02], ["s03-drift", S03], ["s04-gran", S04], ["s05-tides", S05], ["s06-flood", S06], ["s07-quakes", S07],
  ["s08-day", S08], ["s09-bright", S09], ["s10-panic", S10], ["s11-doom", S11], ["s12-low", S12], ["s13-net", S13], ["s14-roche", S14],
  ["s15-proof", S15], ["s16-phobos", S16], ["s17-line", S17], ["s18-break", S18], ["s19-rings", S19], ["s20-cost", S20], ["s21-end", S21],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let day = 59;
  let dFrom = 0;
  let km = 18000;
  let prev = 384400;
  for (const [id] of ORDER) {
    if (f < SC[id].from) break;
    const m = META[id];
    if (m.day !== day) {
      day = m.day;
      dFrom = SC[id].from;
    }
    const p = ip(f, [SC[id].from, SC[id].from + SC[id].dur * 0.8], [0, 1]);
    km = id === "s01-hook" || id === "s17-line" || id === "s21-end" ? m.km : Math.round(prev + (m.km - prev) * p);
    prev = id === "s01-hook" ? 384400 : m.km;
  }
  const k = spring({ frame: f - dFrom, fps, config: { damping: 8, stiffness: 220 } });
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  const ring = f >= SC["s18-break"].from && f < SC["s21-end"].from;
  const danger = km < 100000 && !ring;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: INK, transformOrigin: "0 50%", letterSpacing: 3, scale: `${1.5 - 0.5 * k}` }}>{day === 0 ? "TONIGHT" : `DAY ${day}`}</div>
      <div style={{ ...txt, position: "absolute", right: 56, top: BAR + 16, fontSize: 56, color: ring ? GREEN : danger ? RED : "#2F6E9E" }}>{ring ? "MOON: RINGS" : `MOON: ${km.toLocaleString("en-US")} km`}</div>
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "RINGS";
const DARK_FROM = SC["s10-panic"].from;
const DARK_TO = SC["s12-low"].from + SC["s12-low"].dur;
const droneVolume = (abs: number) => interpolate(abs, [DARK_FROM - 30, DARK_FROM, DARK_TO - 30, DARK_TO + 30], [0, 0.14, 0.2, 0], clamp);
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) => (META[id].sfx ?? []).filter(([, , v]) => v > 0).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x)} src={sfx(name)} volume={vol} />));
  const drones = Array.from({ length: Math.ceil((DARK_TO + 60 - DARK_FROM) / 300) + 1 }, (_, i) => DARK_FROM - 30 + i * 300);
  return (
    <>
      <VoiceTrack manifest={VO} />
      {drones.map((s) => (
        <Audio key={`drone-${s}`} name="Drone" from={s} src={sfx("drone")} durationInFrames={360} volume={(f) => droneVolume(s + f)} />
      ))}
      {cues}
      {titleCardLetterFrames(WORD).map((f) => (
        <Audio key={`tick-${f}`} name="Type tick" from={TITLE.from + f} src={sfx("tick")} volume={0.55} />
      ))}
      <Audio name="Title chime" from={TITLE.from + titleCardUnderlineFrame(WORD)} src={sfx("chime")} volume={0.5} durationInFrames={2 * fps} />
      <Audio name="Title warm" from={TITLE.from + 120} src={sfx("warm")} volume={0.18} durationInFrames={240} />
    </>
  );
};

// ---------------- the film ----------------
const SceneWrap: React.FC<{ id: string; C: React.FC<SP> }> = ({ id, C }) => {
  const t = useT();
  return <C t={t} d={SC[id].dur} />;
};
const FilmBody: React.FC = () => {
  const st = useArtStyle();
  const Overlay = st.Overlay;
  const t = useT();
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      {ORDER.map(([id, C]) => (
        <Sequence key={id} name={id} from={SC[id].from} durationInFrames={SC[id].dur}>
          <SceneWrap id={id} C={C} />
        </Sequence>
      ))}
      <Sequence name="Title card" from={TITLE.from} durationInFrames={TITLE.dur}>
        <TitleCard word={WORD} line1="The Moon was never going to hit us." line2="It would have given us rings instead." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const MoonCrash: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
