// "What If You Were Raised by Polar Bears?"  —  word: DRIFT
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist 1: the ice was going round the Beaufort Gyre, so it brought him back to where he vanished.
// Twist 2: his mum tracked the mother bear's collar the whole time and waited where the circle would close.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Defs, Glow, PolarBear, Stars } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const POLAR_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const MUM = "#C7A6E0";
const SEA = "#3E5468";
const ICE = "#FBFAF6";
const HORIZON = 560;
const MS = 1.45; // mother bear scale

type Cue = [number, string, number];
type Meta = { day: number; km: number; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { day: 1000, km: 2940, sfx: [[0, "wind", 0.2], [0.05, "waves", 0.15], [0.3, "pop", 0.35], [0.55, "pop", 0.35], [0.8, "snore", 0.12]] },
  "s02-ship": { day: 1, km: 0, sfx: [[0.02, "horn", 0.2], [0.1, "hum", 0.15], [0.25, "ping", 0.3], [0.45, "ping", 0.25], [0.75, "crunch", 0.3], [0.85, "crunch", 0.3]] },
  "s03-crack": { day: 1, km: 0, sfx: [[0.05, "wind", 0.3], [0.12, "icecrack", 0.5], [0.3, "icecrack", 0.4], [0.5, "splash", 0.25], [0.65, "horn", 0.18], [0.8, "wind", 0.25]] },
  "s04-bears": { day: 2, km: 2, sfx: [[0.05, "wind", 0.25], [0.15, "pop", 0.35], [0.4, "pop", 0.3], [0.6, "crunch", 0.3], [0.7, "crunch", 0.3], [0.8, "growl", 0.3], [0.88, "gasp", 0.25]] },
  "s05-stay": { day: 2, km: 5, sfx: [[0.1, "squeakvoice", 0.2], [0.2, "boing", 0.2], [0.35, "crunch", 0.2], [0.5, "growl", 0.2], [0.65, "slurp", 0.15], [0.8, "warm", 0.2]] },
  "s06-fur": { day: 10, km: 40, sfx: [[0.1, "pop", 0.35], [0.3, "pop", 0.35], [0.5, "pop", 0.35], [0.7, "wind", 0.2], [0.75, "pop", 0.3]] },
  "s07-hunt": { day: 40, km: 150, sfx: [[0.1, "wind", 0.15], [0.3, "clocktick", 0.25], [0.5, "clocktick", 0.25], [0.65, "splash", 0.35], [0.67, "hit", 0.3], [0.8, "pop", 0.35]] },
  "s08-food": { day: 60, km: 220, sfx: [[0.1, "chomp", 0.3], [0.25, "pop", 0.35], [0.45, "pop", 0.3], [0.55, "growl", 0.15], [0.7, "pop", 0.35]] },
  "s09-drift": { day: 120, km: 700, sfx: [[0.05, "ping", 0.25], [0.3, "ping", 0.25], [0.55, "ping", 0.25], [0.8, "ping", 0.25]] },
  "s10-night": { day: 200, km: 900, sfx: [[0.05, "wind", 0.35], [0.4, "wind", 0.3], [0.82, "whoosh", 0.55]] },
  "s11-swim": { day: 300, km: 1200, sfx: [[0.1, "splash", 0.3], [0.25, "paddle", 0.2], [0.35, "paddle", 0.2], [0.5, "pop", 0.35], [0.7, "pop", 0.35]] },
  "s12-pip": { day: 850, km: 2300, sfx: [[0.1, "growl", 0.35], [0.3, "roar", 0.3], [0.35, "whoosh", 0.25], [0.5, "crunch", 0.2], [0.6, "crunch", 0.2], [0.8, "wind", 0.2]] },
  "s13-melt": { day: 900, km: 2500, sfx: [[0.05, "drip", 0.3], [0.2, "icecrack", 0.5], [0.45, "splash", 0.35], [0.55, "paddle", 0.2], [0.83, "whoosh", 0.55]] },
  "s14-kayak": { day: 901, km: 2500, sfx: [[0.1, "clunk", 0.25], [0.2, "creak", 0.25], [0.35, "clunk", 0.25], [0.55, "rip", 0.25], [0.75, "pop", 0.35], [0.9, "splash", 0.25]] },
  "s15-paddle": { day: 902, km: 2510, sfx: [[0.05, "paddle", 0.35], [0.15, "paddle", 0.35], [0.25, "paddle", 0.35], [0.35, "paddle", 0.35], [0.5, "pop", 0.3], [0.6, "warm", 0.2], [0.7, "chime", 0.2]] },
  "s16-shrink": { day: 950, km: 2700, sfx: [[0.1, "pop", 0.35], [0.35, "pop", 0.35], [0.7, "pop", 0.3]] },
  "s17-lights": { day: 1000, km: 2940, sfx: [[0.1, "waves", 0.2], [0.5, "chime", 0.25], [0.7, "horn", 0.15]] },
  "s18-gyre": { day: 1000, km: 2940, sfx: [[0.05, "whoosh", 0.3], [0.2, "pop", 0.35], [0.55, "ping", 0.3], [0.7, "ding", 0.35], [0.8, "warm", 0.2]] },
  "s19-collar": { day: 1000, km: 2940, sfx: [[0.05, "ping", 0.25], [0.2, "ping", 0.25], [0.4, "pop", 0.35], [0.6, "ping", 0.25], [0.8, "pop", 0.35]] },
  "s20-shore": { day: 1000, km: 2940, sfx: [[0.1, "waves", 0.2], [0.55, "click", 0.3], [0.65, "gasp", 0.25], [0.8, "pop", 0.3]] },
  "s21-end": { day: 1000, km: 2940, sfx: [[0.05, "step", 0.3], [0.1, "step", 0.3], [0.15, "step", 0.3], [0.25, "warm", 0.25], [0.6, "crunch", 0.2], [0.7, "crunch", 0.2], [0.85, "ping", 0.25], [0.9, "chime", 0.2]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y?: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; headRot?: number; hands?: [Pt | null, Pt | null]; squash?: number; squat?: number; eyesClosed?: boolean; walkPhase?: number; goggles?: boolean; rot?: number };
const Hero: React.FC<HP> = (p) =>
  p.pose === "lie" ? (
    <g transform={`translate(0 -46) rotate(${(p.facing ?? 1) === 1 ? -90 : 90} ${p.x} ${p.y ?? GROUND})`}>
      <HeroUp {...p} pose="idle" />
    </g>
  ) : (
    <HeroUp {...p} />
  );
const HeroUp: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 1} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} squash={p.squash} squat={p.squat} eyesClosed={p.eyesClosed} rot={p.rot} item={p.goggles === false ? null : "goggles"} />
);
const Mum: React.FC<{ t: number; x: number; y?: number; s?: number; facing?: 1 | -1; pose?: Pose; hands?: [Pt | null, Pt | null]; brow?: number; mouth?: number; mouthOpen?: number; eyesClosed?: boolean; walkPhase?: number }> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} scale={p.s ?? 1.3} facing={p.facing ?? 1} tint={MUM} hair item="glasses" pose={p.pose ?? "idle"} hands={p.hands} brow={p.brow ?? 0} mouth={p.mouth ?? 0.3} mouthOpen={p.mouthOpen} eyesClosed={p.eyesClosed} walkPhase={p.walkPhase} />
);
const Shadow: React.FC<{ t: number; x: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={facing} />
  </g>
);

// ---------------- the Arctic ----------------
const Sky: React.FC<{ t: number; night?: number; summer?: number }> = ({ t, night = 0, summer = 0 }) => {
  const day = summer > 0 ? "#E4ECEF" : "#DCE6EC";
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill={night > 0.5 ? "#141A2E" : day} />
      {night > 0 && night <= 0.5 ? <rect x={0} y={0} width={W} height={H} fill="#141A2E" opacity={night * 2} /> : null}
      {night > 0.3 ? (
        <g opacity={night}>
          <Stars t={t} />
        </g>
      ) : null}
      <rect x={0} y={HORIZON} width={W} height={H - HORIZON} fill={night > 0.5 ? "#1E2A3A" : SEA} />
      <rect x={0} y={HORIZON} width={W} height={H - HORIZON} fill="url(#hatch)" opacity={0.25} />
      {[
        [120, 300],
        [600, 180],
        [1100, 260],
        [1600, 220],
      ].map(([fx, fw], i) => (
        <rect key={i} x={fx} y={HORIZON - 6} width={fw} height={12} rx={4} fill={night > 0.5 ? "#9AA6B8" : ICE} stroke={INK} strokeWidth={2} />
      ))}
    </g>
  );
};
// a floe: flat white top at y, blue side below
const Floe: React.FC<{ x0: number; x1: number; y?: number; night?: number }> = ({ x0, x1, y = GROUND, night = 0 }) => (
  <g>
    <path d={`M ${x0} ${y} L ${x1} ${y} L ${x1 - 16} ${y + 46} L ${x0 + 16} ${y + 46} Z`} fill={night > 0.5 ? "#7F94AE" : "#BFD9EA"} stroke={INK} strokeWidth={4} />
    <path d={`M ${x0 - 8} ${y} Q ${(x0 + x1) / 2} ${y - 14} ${x1 + 8} ${y} Z`} fill={night > 0.5 ? "#C9D3E0" : ICE} stroke={INK} strokeWidth={4} />
    <path d={`M ${x0 - 8} ${y} L ${x1 + 8} ${y}`} stroke={INK} strokeWidth={4} />
  </g>
);
const Fog: React.FC<{ k: number }> = ({ k }) => (k > 0 ? <rect x={0} y={0} width={W} height={H} fill="#EEF2F4" opacity={0.85 * k} /> : null);
const Snow: React.FC<{ t: number; n?: number; wind?: number }> = ({ t, n = 60, wind = 4 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = (((i * 173 + t * wind * (1 + (i % 3))) % (W + 200)) + W + 200) % (W + 200) - 100;
      const y = ((i * 97 + t * (3 + (i % 4))) % H + H) % H;
      return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#FFFFFF" opacity={0.8} />;
    })}
  </g>
);
const Icebreaker: React.FC<{ x: number; y?: number; s?: number }> = ({ x, y = GROUND, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -420 -10 L -380 -150 L 360 -150 L 440 -60 L 400 -10 Z" fill={RED} stroke={INK} strokeWidth={5} />
    <rect x={-300} y={-280} width={360} height={130} fill={ICE} stroke={INK} strokeWidth={5} />
    <rect x={-240} y={-360} width={220} height={80} fill={ICE} stroke={INK} strokeWidth={5} />
    {[-220, -160, -100].map((wx) => (
      <rect key={wx} x={wx} y={-340} width={40} height={30} fill="#9CC3E6" stroke={INK} strokeWidth={3} />
    ))}
    {[-270, -190, -110, -30].map((wx) => (
      <circle key={wx} cx={wx + 20} cy={-215} r={16} fill="#9CC3E6" stroke={INK} strokeWidth={3} />
    ))}
    <rect x={120} y={-260} width={36} height={110} fill="#E3DCCB" stroke={INK} strokeWidth={4} />
    <path d="M 80 -150 L 150 -300" stroke={INK} strokeWidth={6} />
  </g>
);
const Seal: React.FC<{ x: number; y?: number; s?: number; t: number }> = ({ x, y = GROUND, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-30} rx={90} ry={32} fill="#8E949C" stroke={INK} strokeWidth={4} />
    <circle cx={74} cy={-56 + Math.sin(t * 0.1) * 3} r={28} fill="#8E949C" stroke={INK} strokeWidth={4} />
    <circle cx={86} cy={-62} r={4} fill={INK} />
    <path d="M 96 -50 l 16 -4 M 96 -46 l 16 2" stroke={INK} strokeWidth={2} />
    <path d="M -90 -30 l -30 -16 l 0 32 Z" fill="#8E949C" stroke={INK} strokeWidth={4} />
  </g>
);
const Kayak: React.FC<{ x: number; y: number; s?: number; frame?: number; skin?: number }> = ({ x, y, s = 1, frame = 1, skin = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {skin > 0 ? <path d="M -260 -20 Q 0 40 260 -20 Q 0 -40 -260 -20 Z" fill="#B08A5A" stroke={INK} strokeWidth={5} opacity={skin} /> : null}
    {frame > 0 && skin < 1 ? (
      <g opacity={frame}>
        <path d="M -260 -20 Q 0 40 260 -20 Q 0 -40 -260 -20" stroke="#E6DCC4" strokeWidth={8} fill="none" />
        {[-180, -110, -40, 30, 100, 170].map((rx) => (
          <path key={rx} d={`M ${rx} ${-30 + Math.abs(rx) * 0.04} L ${rx} ${14 - Math.abs(rx) * 0.06}`} stroke="#E6DCC4" strokeWidth={8} />
        ))}
        <path d="M -260 -20 Q 0 40 260 -20 Q 0 -40 -260 -20" stroke={INK} strokeWidth={2} fill="none" />
      </g>
    ) : null}
  </g>
);
// the tracking screen: a dark monitor with the Bear 22 dot
const Screen: React.FC<{ x: number; y: number; w: number; h: number; t: number; loop?: number; label?: string }> = ({ x, y, w, h, t, loop = 0, label = "BEAR 22" }) => {
  const cx = x + w / 2;
  const cy = y + h / 2 + 10;
  const r = Math.min(w, h) * 0.32;
  const a = -Math.PI / 2 + loop * Math.PI * 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill="#16202A" stroke={INK} strokeWidth={6} />
      <circle cx={cx} cy={cy} r={r * 1.35} fill="#1F3A4A" />
      {loop > 0 ? <circle cx={cx} cy={cy} r={r} fill="none" stroke="#6FE3A8" strokeWidth={3} strokeDasharray={`${loop * 2 * Math.PI * r} 9999`} transform={`rotate(-90 ${cx} ${cy})`} /> : null}
      <circle cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={9 + 3 * Math.sin(t * 0.3)} fill="#6FE3A8" />
      <text x={x + 20} y={y + 40} fontFamily="Caveat" fontWeight={700} fontSize={34} fill="#6FE3A8">
        {label}
      </text>
    </g>
  );
};
// the Arctic map: ocean disc, land rim, the drift track
const ArcticMap: React.FC<{ t: number; k: number; close?: number; gyre?: number; label?: boolean }> = ({ t, k, close = 0, gyre = 0, label = false }) => {
  const cx = 960;
  const cy = 560;
  const r = 280;
  const start = -Math.PI * 0.7;
  const a = start + k * Math.PI * 2 * 0.97 + close * Math.PI * 2 * 0.03;
  const arc = (from: number, to: number) => {
    const steps = 60;
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const aa = from + ((to - from) * i) / steps;
      const rr = r * (1 + 0.08 * Math.sin(aa * 3));
      d += `${i === 0 ? "M" : "L"} ${cx + 60 + Math.cos(aa) * rr} ${cy - 20 + Math.sin(aa) * rr * 0.8} `;
    }
    return d;
  };
  const rr = r * (1 + 0.08 * Math.sin(a * 3));
  const dx = cx + 60 + Math.cos(a) * rr;
  const dy = cy - 20 + Math.sin(a) * rr * 0.8;
  const sr = r * (1 + 0.08 * Math.sin(start * 3));
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#1B2C3E" />
      <circle cx={cx} cy={cy} r={460} fill="#2D4A63" stroke={INK} strokeWidth={5} />
      <path d={`M ${cx - 460} ${cy} A 460 460 0 0 1 ${cx - 200} ${cy - 414} L ${cx - 150} ${cy - 300} Q ${cx - 380} ${cy - 200} ${cx - 400} ${cy} Z`} fill="#B9A98A" stroke={INK} strokeWidth={4} />
      <path d={`M ${cx + 460} ${cy} A 460 460 0 0 1 ${cx + 200} ${cy + 414} L ${cx + 170} ${cy + 330} Q ${cx + 400} ${cy + 200} ${cx + 410} ${cy} Z`} fill="#B9A98A" stroke={INK} strokeWidth={4} />
      <circle cx={cx + 40} cy={cy - 10} r={300} fill="#EAF2F6" opacity={0.55} />
      {gyre > 0
        ? [0, 1, 2].map((i) => (
            <circle key={i} cx={cx + 60} cy={cy - 20} r={r * (0.55 + i * 0.25)} fill="none" stroke="#9CC3E6" strokeWidth={4} strokeDasharray="20 16" strokeDashoffset={-t * 2} opacity={gyre * 0.8} />
          ))
        : null}
      <path d={arc(start, a)} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="18 10" />
      <circle cx={cx + 60 + Math.cos(start) * sr} cy={cy - 20 + Math.sin(start) * sr * 0.8} r={16} fill="#F2C14E" stroke={INK} strokeWidth={4} />
      <circle cx={dx} cy={dy} r={14} fill={RED} stroke={INK} strokeWidth={4} />
      {label ? <Label x={cx + 60} y={cy + 10} text="BEAUFORT GYRE" size={60} fill={PAPER} /> : null}
    </g>
  );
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
const WaterOver: React.FC<{ y?: number; night?: number }> = ({ y = GROUND + 18, night = 0 }) => (
  <g>
    <rect x={0} y={y} width={W} height={H - y} fill={night > 0.5 ? "#1E2A3A" : SEA} opacity={0.92} />
    <path d={`M 0 ${y} ${Array.from({ length: 25 }, () => `q 40 -10 80 0`).join(" ")}`} stroke={INK} strokeWidth={3} fill="none" />
  </g>
);
const Cabin: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="#ECE5D6" />
    <rect x={0} y={0} width={W} height={H} fill="url(#hatchLight)" opacity={0.35} />
    <circle cx={1500} cy={360} r={110} fill="#DCE6EC" stroke={INK} strokeWidth={8} />
    <path d={`M 1400 400 L 1600 400`} stroke="#FBFAF6" strokeWidth={30} />
    <Snow t={t} n={8} />
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D9CDB4" stroke={INK} strokeWidth={4} />
    <rect x={380} y={700} width={720} height={30} fill="#B08A5A" stroke={INK} strokeWidth={4} />
    <path d="M 420 730 L 420 840 M 1060 730 L 1060 840" stroke={INK} strokeWidth={8} />
  </g>
);
const Binoculars: React.FC<{ x: number; y: number; facing?: 1 | -1 }> = ({ x, y, facing = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${facing} 1)`}>
    <rect x={0} y={-30} width={70} height={26} rx={8} fill="#3B3B44" stroke={INK} strokeWidth={3} />
    <rect x={0} y={2} width={70} height={26} rx={8} fill="#3B3B44" stroke={INK} strokeWidth={3} />
  </g>
);
const Coast: React.FC<{ t: number; lights: number }> = ({ t, lights }) => (
  <g>
    <path d={`M 0 ${HORIZON} L 0 ${HORIZON - 70} Q 300 ${HORIZON - 110} 620 ${HORIZON - 60} Q 980 ${HORIZON - 30} 1300 ${HORIZON - 50} L 1920 ${HORIZON - 30} L 1920 ${HORIZON} Z`} fill="#4A4A52" stroke={INK} strokeWidth={4} />
    {[220, 400, 470, 760, 1010, 1180, 1460].map((lx, i) => {
      const k = ip(lights, [i * 0.08, i * 0.08 + 0.2], [0, 1]);
      return (
        <g key={lx} opacity={k}>
          <Glow id={`cl${i}`} cx={lx} cy={HORIZON - 70 + (i % 3) * 10} r={46} color="#F2C14E" intensity={0.6 + 0.15 * Math.sin(t * 0.2 + i)} />
          <circle cx={lx} cy={HORIZON - 70 + (i % 3) * 10} r={7} fill="#F2C14E" />
        </g>
      );
    })}
  </g>
);

const S01: React.FC<SP> = ({ t, d }) => {
  const k = ip(t, [0, d], [1, 1.12]);
  return (
    <AbsoluteFill>
      <PushIn k={k} ox={900} oy={760}>
        <Svg t={t}>
          <Sky t={t} night={1} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M 0 ${220 + i * 50} Q 600 ${120 + i * 40 + Math.sin(t * 0.03 + i) * 30} 1200 ${230 + i * 40} T 1920 ${200 + i * 40}`} stroke={i === 1 ? "#7FD9B0" : "#5FBF9A"} strokeWidth={26 - i * 6} fill="none" opacity={0.35} />
          ))}
          <Floe x0={260} x1={1660} night={1} />
          <PolarBear x={1180} floor={GROUND} t={t} s={MS} facing={-1} lie collar eyesClosed />
          <Hero t={t} x={780} pose="lie" eyesClosed />
          <Snow t={t} n={50} />
          <Pop t={t} from={4} x={520} y={330} text="1,000 DAYS AT SEA" size={78} fill="#FFE14D" />
          <Pop t={t} from={90} x={1380} y={330} text="0 days on land" size={64} fill={PAPER} />
          <Pop t={t} from={215} x={960} y={450} text="400 kg family" size={70} fill={PAPER} />
        </Svg>
      </PushIn>
    </AbsoluteFill>
  );
};

const S02: React.FC<SP> = ({ t, d }) => {
  const cut = 352;
  if (t < cut) {
    return (
      <Svg t={t}>
        <Cabin t={t} />
        <Screen x={460} y={420} w={420} h={280} t={t} loop={0.04} />
        <Mum t={t} x={1150} facing={-1} brow={0.2} mouth={0.4} />
        <Hero t={t} x={1500} scale={0.85} facing={-1} brow={0.3} />
        <Pop t={t} from={150} x={670} y={380} text="BEAR 22" size={70} fill="#2E8B57" />
        <Pop t={t} from={230} x={670} y={300} text="tracked for years" size={54} />
      </Svg>
    );
  }
  const u = t - cut;
  const hx = ip(u, [0, d - cut], [1200, 820]);
  return (
    <Svg t={t}>
      <Sky t={t} />
      <Floe x0={-40} x1={1960} />
      <Icebreaker x={1500} y={GROUND + 20} s={0.95} />
      <Seal x={360} t={t} s={0.9} />
      <Hero t={t} x={hx} pose="walk" walkPhase={u * 0.25} facing={-1} brow={0.4} mouth={0.5} />
      <Pop t={t} from={cut + 20} x={420} y={640} text="seal!" size={60} />
    </Svg>
  );
};

const S03: React.FC<SP> = ({ t }) => {
  const gap = ip(t, [30, 150], [0, 520], ease);
  const fog = ip(t, [154, 260], [0, 1]);
  return (
    <Svg t={t}>
      <Sky t={t} />
      <g transform={`translate(${gap * 0.15} 0)`}>
        <Icebreaker x={1500} y={GROUND + 20} s={0.95} />
        <Floe x0={1060} x1={1980} />
      </g>
      <g transform={`translate(${-gap * 0.85} 0)`}>
        <Floe x0={-40} x1={1040} />
        <Hero t={t} x={900} facing={1} brow={-0.6} mouth={-0.5} mouthOpen={ip(t, [30, 50], [0, 1])} squash={t < 40 ? 1 : 1 + Math.sin(t * 0.8) * 0.02} />
      </g>
      {t > 30 && t < 70 ? <path d={`M 1050 ${GROUND - 4} l -20 20 l 25 15 l -20 20`} stroke={INK} strokeWidth={6} fill="none" /> : null}
      <Fog k={fog} />
      <Snow t={t} n={40} wind={10} />
      <Pop t={t} from={40} x={960} y={420} text="CRACK!" size={110} fill={RED} rot={-6} until={120} />
      {fog > 0.6 ? <Label x={660} y={430} text="drifting…" size={70} opacity={ip(t, [230, 260], [0, 1])} /> : null}
    </Svg>
  );
};

const S04: React.FC<SP> = ({ t }) => {
  const mx = ip(t, [190, 330], [2300, 1350], ease);
  const cx = ip(t, [200, 340], [2400, 1700], ease);
  return (
    <Svg t={t}>
      <Sky t={t} night={0.6} />
      <Floe x0={-40} x1={1960} night={0.6} />
      <PolarBear x={mx} floor={GROUND} t={t} s={MS} facing={-1} walk={t < 330 ? 1 : 0} collar sniff={t > 330 ? 0.4 : 0} />
      <PolarBear x={cx} floor={GROUND} t={t} s={0.7} facing={-1} walk={t < 340 ? 1 : 0} phase={1} />
      <Hero t={t} x={600} facing={1} brow={t > 200 ? -0.8 : -0.3} mouth={-0.6} mouthOpen={t > 300 ? 0.8 : 0} squash={1 + Math.sin(t * 1.2) * 0.015} />
      <Fog k={ip(t, [180, 320], [0.7, 0.15])} />
      <Snow t={t} n={50} />
      <Pop t={t} from={10} x={500} y={330} text="-30°C" size={90} fill={PAPER} />
      <Pop t={t} from={80} x={1240} y={330} text="smell: 1 km+ away" size={64} fill={PAPER} />
    </Svg>
  );
};

const S05: React.FC<SP> = ({ t }) => {
  const lieM = t > 380;
  const cubX = ip(t, [0, 60, 120, 180], [1500, 900, 760, 700], ease);
  const heroLie = t > 430;
  const hx = ip(t, [430, 520], [600, 860], ease);
  return (
    <Svg t={t}>
      <Sky t={t} night={0.6} />
      <Floe x0={-40} x1={1960} night={0.6} />
      <PolarBear x={1350} floor={GROUND} t={t} s={MS} facing={-1} collar sniff={ip(t, [264, 300, 360, 380], [0, 1, 1, 0])} lie={lieM} />
      {heroLie ? (
        <Hero t={t} x={hx} pose="lie" eyesClosed={t > 520} mouth={0.4} />
      ) : (
        <Hero t={t} x={600} facing={1} brow={t > 300 ? 0.3 : -0.4} mouth={t > 150 ? 0.4 : -0.3} rot={t > 120 && t < 200 ? Math.sin(t * 0.3) * 10 : 0} squash={t > 120 && t < 200 ? 1 + Math.sin(t * 0.6) * 0.06 : 1} />
      )}
      <PolarBear x={heroLie ? 540 : cubX} floor={GROUND} t={t} s={0.7} facing={-1} walk={t < 180 ? 1 : 0} phase={1} lie={heroLie} />
      <Snow t={t} n={40} />
      {t > 264 && t < 380 ? <Label x={1500} y={430} text="sniff… sniff…" size={56} fill={PAPER} /> : null}
      <Pop t={t} from={120} x={760} y={400} text="tug!" size={64} fill={PAPER} until={240} />
    </Svg>
  );
};

const S06: React.FC<SP> = ({ t }) => {
  if (t < 311) {
    return (
      <Svg t={t}>
        <rect x={360} y={200} width={1200} height={640} fill="#F7F1E6" stroke={INK} strokeWidth={5} />
        <rect x={360} y={640} width={1200} height={200} fill="#F2D49A" stroke={INK} strokeWidth={4} />
        <rect x={360} y={640} width={1200} height={200} fill="url(#hatchLight)" opacity={0.4} />
        <rect x={360} y={600} width={1200} height={40} fill="#2A2A2A" />
        {[480, 640, 800, 960, 1120, 1280, 1440].map((hx, i) => (
          <g key={hx} transform={`rotate(${-6 + (i % 3) * 5} ${hx} 600)`}>
            <rect x={hx - 22} y={260 + (i % 2) * 30} width={44} height={340 - (i % 2) * 30} rx={22} fill="#EAF4FA" stroke={INK} strokeWidth={4} opacity={0.85} />
            <rect x={hx - 9} y={280 + (i % 2) * 30} width={18} height={300 - (i % 2) * 30} rx={9} fill="#FFFFFF" stroke="#9CC3E6" strokeWidth={3} />
          </g>
        ))}
        <Pop t={t} from={20} x={960} y={175} text="each hair: CLEAR + HOLLOW" size={66} />
        <Pop t={t} from={130} x={1360} y={590} text="BLACK SKIN" size={56} fill={PAPER} />
        <Pop t={t} from={200} x={960} y={760} text="10 cm OF FAT" size={70} />
      </Svg>
    );
  }
  const u = t - 311;
  const bx = ip(u, [70, 140], [2300, 1350], ease);
  return (
    <Svg t={t}>
      <Sky t={t} night={0.7} />
      <Floe x0={-40} x1={1960} night={0.7} />
      <PolarBear x={bx} floor={GROUND} t={t} s={MS} facing={-1} lie collar />
      <Hero t={t} x={860} pose="wobble" brow={-0.6} mouth={-0.5} squash={1 + Math.sin(t * 2) * 0.02} />
      <Snow t={t} n={70} wind={9} />
      <Pop t={t} from={311 + 10} x={560} y={400} text="fur: 0 cm" size={64} fill={PAPER} />
    </Svg>
  );
};

const S07: React.FC<SP> = ({ t }) => {
  const strike = 337;
  const seal = ip(t, [strike - 10, strike], [0, 1]);
  const lunge = ip(t, [strike, strike + 10, strike + 40], [0, 1, 0.3]);
  const hours = Math.min(3, Math.floor(ip(t, [60, 280], [1, 3.99])));
  return (
    <Svg t={t}>
      <Sky t={t} />
      <Floe x0={-40} x1={1960} />
      <ellipse cx={1000} cy={GROUND + 4} rx={70} ry={14} fill="#16202A" stroke={INK} strokeWidth={4} />
      {seal > 0 && t < strike + 30 ? (
        <g>
          <circle cx={1000} cy={GROUND - 20 * seal} r={26} fill="#8E949C" stroke={INK} strokeWidth={4} />
          <circle cx={1008} cy={GROUND - 26 * seal} r={4} fill={INK} />
        </g>
      ) : null}
      <g transform={`translate(${-lunge * 120} 0)`}>
        <PolarBear x={1380} floor={GROUND} t={t} s={MS} facing={-1} lie={t < strike} roar={lunge} collar />
      </g>
      <Hero t={t} x={620} pose="lie" brow={0.1} mouth={0} />
      {t >= 60 && t < strike ? <Pop key={hours} t={t} from={60 + (hours - 1) * 73} x={1000} y={500} text={`${hours} hr`} size={90} /> : null}
      <Pop t={t} from={10} x={1000} y={950} text="breathing hole" size={56} fill={PAPER} until={120} />
      <At from={strike}>
        <Flash />
      </At>
      <Pop t={t} from={strike + 40} x={960} y={420} text="PATIENCE" size={110} fill="#2E8B57" />
    </Svg>
  );
};

const S08: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Sky t={t} />
    <Floe x0={-40} x1={1960} />
    <PolarBear x={1450} floor={GROUND} t={t} s={1} facing={-1} sniff={0.8} phase={1} />
    <Hero t={t} x={620} facing={1} brow={t > 229 ? -0.5 : 0.2} mouth={t > 229 ? -0.4 : 0.3} squash={1 + Math.abs(Math.sin(t * 0.4)) * 0.03} />
    <Pop t={t} from={20} x={620} y={330} text="raw seal skin" size={64} />
    <Pop t={t} from={70} x={620} y={420} text="= VITAMIN C ✓" size={70} fill="#2E8B57" />
    {t > 229 ? (
      <g>
        <ellipse cx={1100} cy={GROUND - 30} rx={70} ry={36} fill="#7A2E3A" stroke={INK} strokeWidth={4} />
        <path d={`M 1030 ${GROUND - 90} l 140 120 M 1170 ${GROUND - 90} l -140 120`} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={ip(t, [290, 300], [0, 1])} />
      </g>
    ) : null}
    <Pop t={t} from={240} x={1260} y={330} text="NEVER the liver" size={70} fill={RED} />
    <Pop t={t} from={330} x={1260} y={420} text="too much vitamin A" size={56} />
    <Pop t={t} from={430} x={960} y={200} text="explorers learned the hard way" size={54} />
  </Svg>
);

const S09: React.FC<SP> = ({ t, d }) => {
  const k = ip(t, [0, d], [0.02, 0.28]);
  const km = Math.round(ip(t, [0, d], [220, 700]));
  return (
    <Svg t={t}>
      <ArcticMap t={t} k={k} />
      <Label x={360} y={330} text={`${km} km`} size={96} fill="#FFE14D" />
      <Label x={360} y={420} text="a few km a day" size={52} fill={PAPER} />
      <Pop t={t} from={205} x={1560} y={330} text="where to?" size={72} fill={PAPER} />
    </Svg>
  );
};

const S10: React.FC<SP> = ({ t }) => {
  const sh = 218;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Sky t={t} night={1} />
        <Floe x0={-40} x1={1960} night={1} />
        <PolarBear x={760} floor={GROUND} t={t} s={MS} facing={1} lie eyesClosed collar />
        <PolarBear x={330} floor={GROUND} t={t} s={1} facing={1} lie eyesClosed phase={2} />
        <Hero t={t} x={1400} pose="lie" brow={-0.4} mouth={-0.3} />
        <Snow t={t} n={90} wind={12} />
        {t > sh ? <Shadow t={t} x={1560} s={ip(t, [sh, sh + 15], [1.2, 1.7])} k={ip(t, [sh, sh + 8], [0, 1])} /> : null}
        <Pop t={t} from={20} x={960} y={330} text="months of night" size={80} fill={PAPER} until={sh - 5} />
      </Svg>
      <SText text="You're not a bear." from={sh + 4} dur={60} x={1500} y={200} size={78} />
    </AbsoluteFill>
  );
};

const S11: React.FC<SP> = ({ t }) => {
  const px = ip(t, [10, 200], [640, 1360], ease);
  const swim = t > 20 && t < 200;
  return (
    <Svg t={t}>
      <Sky t={t} />
      <Floe x0={-40} x1={700} />
      <Floe x0={1300} x1={1960} />
      {swim ? (
        <PolarBear x={px} floor={GROUND + 40} t={t} s={1.05} facing={1} swim />
      ) : (
        <PolarBear x={t <= 20 ? 520 : 1600} floor={GROUND} t={t} s={1.05} facing={t <= 20 ? 1 : -1} walk={0} />
      )}
      <WaterOver y={GROUND + 22} />
      <Floe x0={-40} x1={700} />
      <Floe x0={1300} x1={1960} />
      {t > 200 ? <PolarBear x={1600} floor={GROUND} t={t} s={1.05} facing={-1} /> : null}
      <Hero t={t} x={560} facing={1} brow={0.1} mouth={-0.1} />
      <Pop t={t} from={30} x={1000} y={330} text="PIP" size={80} until={230} />
      <Pop t={t} from={240} x={960} y={300} text="687 km nonstop" size={84} fill="#FFE14D" />
      <Pop t={t} from={320} x={960} y={400} text="9 days (REAL)" size={64} />
      <Pop t={t} from={420} x={960} y={490} text="human: a few minutes" size={60} fill={RED} />
    </Svg>
  );
};

const S12: React.FC<SP> = ({ t }) => {
  if (t < 326) {
    const growl = ip(t, [40, 60, 130, 150], [0, 1, 1, 0]);
    const px = ip(t, [160, 320], [900, 2300]);
    return (
      <Svg t={t}>
        <Sky t={t} />
        <Floe x0={-40} x1={1960} />
        <PolarBear x={330} floor={GROUND} t={t} s={MS} facing={1} roar={growl} collar />
        <PolarBear x={t < 160 ? 1180 : px} floor={GROUND} t={t} s={1.2} facing={t < 160 ? -1 : 1} walk={t > 160 ? 1 : 0} phase={1} />
        <Hero t={t} x={1640} facing={-1} brow={-0.5} mouth={-0.4} scale={1.05} />
        <Pop t={t} from={10} x={960} y={330} text="~2.5 years old" size={70} />
        <Pop t={t} from={60} x={620} y={360} text="GRRR" size={90} fill={RED} until={150} />
        {t > 160 ? <Label x={1640} y={330} text="bye, Pip…" size={64} opacity={ip(t, [160, 180], [0, 1])} /> : null}
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <Sky t={t} night={1} />
      <Floe x0={-40} x1={1960} night={1} />
      <PolarBear x={1100} floor={GROUND} t={t} s={MS} facing={-1} lie eyesClosed collar />
      <Hero t={t} x={720} pose="lie" brow={-0.5} mouth={-0.3} />
      <Label x={720} y={480} text="am I next?" size={64} fill={PAPER} opacity={ip(t, [340, 360], [0, 1])} />
    </Svg>
  );
};

const S13: React.FC<SP> = ({ t }) => {
  const split = 168;
  const g = ip(t, [split, split + 60], [0, 240], ease);
  const swimT = t > 230;
  const bx = ip(t, [230, 320], [1350, 2300]);
  const sh = 308;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Sky t={t} summer={1} />
        {swimT ? <PolarBear x={bx} floor={GROUND + 40} t={t} s={MS} facing={1} swim collar /> : null}
        <WaterOver y={GROUND + 22} />
        <g transform={`translate(${g} 0)`}>
          <Floe x0={980} x1={1880} />
          {!swimT ? <PolarBear x={1300} floor={GROUND} t={t} s={MS} facing={1} walk={t > 200 ? 1 : 0} collar /> : null}
        </g>
        <Floe x0={40} x1={960} />
        <Hero t={t} x={760} facing={1} brow={t > split ? -0.7 : 0} mouth={t > split ? -0.6 : 0.2} mouthOpen={t > 240 && t < 300 ? 0.7 : 0} />
        {t > 100 ? <path d={`M 970 ${GROUND - 4} l -16 20 l 20 14 l -16 18`} stroke={INK} strokeWidth={6} fill="none" /> : null}
        <Pop t={t} from={10} x={600} y={330} text="summer melt" size={70} until={sh - 5} />
        <Pop t={t} from={split} x={1200} y={430} text="CRACK" size={100} fill={RED} until={split + 60} />
        {t > sh ? <Shadow t={t} x={380} s={ip(t, [sh, sh + 15], [1.3, 1.7])} k={ip(t, [sh, sh + 8], [0, 1])} facing={1} /> : null}
      </Svg>
      <SText text="She left you. Like she left Pip." from={sh + 2} dur={62} x={560} y={150} size={64} />
    </AbsoluteFill>
  );
};

const S14: React.FC<SP> = ({ t }) => {
  const skin = ip(t, [216, 330], [0, 1]);
  const launch = t > 400;
  return (
    <Svg t={t}>
      <Sky t={t} summer={1} />
      <Floe x0={-40} x1={1960} />
      {launch ? <WaterOver y={GROUND + 22} /> : null}
      <Kayak x={launch ? 1100 : 1000} y={launch ? GROUND + 10 + Math.sin(t * 0.2) * 4 : GROUND - 30} s={1.1} frame={ip(t, [10, 120], [0, 1])} skin={skin} />
      <Hero t={t} x={620} pose={t > 380 ? "jump" : "squat"} squat={0.4} brow={0.4} mouth={0.4} squash={1 + Math.sin(t * 0.5) * 0.04} />
      <Pop t={t} from={15} x={1000} y={330} text="HANDS THAT BUILD" size={80} fill={RED} until={210} />
      <Pop t={t} from={90} x={1000} y={600} text="driftwood + bone" size={56} until={210} />
      <Pop t={t} from={220} x={1000} y={330} text="+ sealskin" size={72} />
      <Pop t={t} from={400} x={1000} y={430} text="IT FLOATS ✓" size={84} fill="#2E8B57" />
    </Svg>
  );
};

const S15: React.FC<SP> = ({ t }) => {
  const scroll = t * 3;
  const reach = ip(t, [180, 280], [2400, 1500], ease);
  const sh = 224;
  return (
    <Svg t={t}>
      <Sky t={t} summer={1} />
      {[0, 700, 1400].map((fx, i) => {
        const x = ((fx - scroll * 0.4) % 2100 + 2100) % 2100 - 200;
        return <rect key={i} x={x} y={HORIZON + 40} width={200} height={20} rx={6} fill={ICE} stroke={INK} strokeWidth={3} />;
      })}
      <g transform={`translate(${reach - 1500} 0)`}>
        <Floe x0={1300} x1={2300} />
        <PolarBear x={1650} floor={GROUND} t={t} s={MS} facing={-1} collar />
      </g>
      <WaterOver y={GROUND + 30} />
      <g transform={`translate(0 ${Math.sin(t * 0.2) * 4})`}>
        <Kayak x={700} y={GROUND + 34} s={1} />
        <Hero t={t} x={700} y={GROUND + 30} pose="sit" brow={t > 200 ? 0.6 : 0.1} mouth={t > 200 ? 0.6 : 0} />
        <path d={`M ${620 + Math.sin(t * 0.25) * 60} ${GROUND - 140} L ${780 - Math.sin(t * 0.25) * 60} ${GROUND + 40}`} stroke="#B08A5A" strokeWidth={10} strokeLinecap="round" />
      </g>
      {t > sh ? <Shadow t={t} x={260} s={ip(t, [sh, sh + 120], [1.3, 0.35])} k={ip(t, [sh, sh + 150], [1, 0])} facing={1} /> : null}
      <Pop t={t} from={200} x={1450} y={330} text="WAITING" size={90} fill="#2E8B57" />
      <Pop t={t} from={250} x={1300} y={430} text="looking for strong ice" size={56} />
    </Svg>
  );
};

const S16: React.FC<SP> = ({ t }) => {
  if (t < 305) {
    const shrink = ip(t, [60, 200], [1, 0.62], ease);
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill="#1B2C3E" />
        {[
          [560, 1, "1979"],
          [1360, shrink, "NOW"],
        ].map(([cx, s, lab]) => (
          <g key={lab as string}>
            <circle cx={cx as number} cy={560} r={300} fill="#2D4A63" stroke={INK} strokeWidth={5} />
            <circle cx={cx as number} cy={560} r={230 * (s as number)} fill={ICE} stroke={INK} strokeWidth={4} />
            <Label x={cx as number} y={230} text={lab as string} size={80} fill={PAPER} />
          </g>
        ))}
        <Pop t={t} from={200} x={960} y={940} text="summer sea ice (satellites)" size={52} fill={PAPER} />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <Sky t={t} summer={1} />
      <Floe x0={760} x1={1160} />
      <PolarBear x={950} floor={GROUND} t={t} s={1.1} facing={-1} collar />
      <Pop t={t} from={310} x={960} y={330} text="running out of floor" size={72} fill={RED} />
    </Svg>
  );
};

const S17: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Sky t={t} night={0.4} />
    <Coast t={t} lights={ip(t, [110, 170], [0, 1])} />
    <Floe x0={-40} x1={1960} />
    <PolarBear x={500} floor={GROUND} t={t} s={MS} facing={1} collar />
    <Hero t={t} x={1150} facing={1} brow={ip(t, [110, 130], [0, 0.9])} mouth={ip(t, [110, 130], [0, 0.6])} mouthOpen={t > 130 ? 0.6 : 0} />
    <Pop t={t} from={128} x={1300} y={330} text="LAND" size={110} fill="#FFE14D" />
  </Svg>
);

const S18: React.FC<SP> = ({ t }) => {
  const k = ip(t, [0, 280], [0.28, 1], ease);
  const close = ip(t, [306, 360], [0, 1]);
  return (
    <Svg t={t}>
      <ArcticMap t={t} k={k} close={close} gyre={ip(t, [20, 60], [0, 1])} label={t > 60} />
      <Pop t={t} from={70} x={960} y={150} text="(REAL)" size={56} fill={PAPER} />
      <Pop t={t} from={360} x={960} y={1000} text="3 years = 1 loop" size={66} fill="#FFE14D" />
      <Pop t={t} from={370} x={500} y={250} text="back where he began" size={56} fill={PAPER} />
    </Svg>
  );
};

const S19: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Cabin t={t} />
    <Screen x={420} y={380} w={560} h={340} t={t} loop={ip(t, [0, 300], [0.1, 1])} />
    <Mum t={t} x={1250} facing={-1} brow={0.3} mouth={0.2} />
    <Pop t={t} from={120} x={700} y={240} text="collars: mothers only" size={62} />
    <Pop t={t} from={220} x={700} y={320} text="male neck > head" size={54} />
    <Pop t={t} from={360} x={1120} y={190} text="never left the ice" size={62} fill={RED} />
    <Pop t={t} from={450} x={1120} y={260} text="guarding something?" size={56} />
  </Svg>
);

const S20: React.FC<SP> = ({ t }) => {
  const view = t > 203;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Sky t={t} summer={1} />
        <path d={`M 0 ${GROUND - 20} L 760 ${GROUND - 20} L 820 ${H} L 0 ${H} Z`} fill="#8C8A80" stroke={INK} strokeWidth={4} />
        <path d={`M 0 ${GROUND - 20} L 760 ${GROUND - 20} L 820 ${H} L 0 ${H} Z`} fill="url(#hatch)" opacity={0.4} />
        <rect x={80} y={GROUND - 220} width={260} height={200} fill="#ECE5D6" stroke={INK} strokeWidth={4} />
        <path d={`M 60 ${GROUND - 220} L 210 ${GROUND - 310} L 360 ${GROUND - 220} Z`} fill={RED} stroke={INK} strokeWidth={4} />
        <Mum t={t} x={560} y={GROUND - 20} facing={1} brow={view ? 0.9 : 0} mouth={view ? 0.5 : 0} mouthOpen={view ? 0.6 : 0} />
        <Binoculars x={600} y={GROUND - 296} />
        <rect x={1300} y={GROUND - 40} width={260} height={12} fill={ICE} stroke={INK} strokeWidth={2} />
        <Pop t={t} from={20} x={1200} y={330} text="every summer, same spot" size={60} />
      </Svg>
      {view ? (
        <AbsoluteFill style={{ opacity: ip(t, [203, 213], [0, 1]) }}>
          <svg width={W} height={H}>
            <defs>
              <clipPath id="bino">
                <circle cx={760} cy={540} r={320} />
                <circle cx={1160} cy={540} r={320} />
              </clipPath>
            </defs>
            <rect x={0} y={0} width={W} height={H} fill="#111" />
            <g clipPath="url(#bino)">
              <Sky t={t} summer={1} />
              <Floe x0={300} x1={1600} />
              <PolarBear x={1200} floor={GROUND} t={t} s={MS} facing={-1} collar />
              <Hero t={t} x={620} facing={1} />
            </g>
          </svg>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const S21: React.FC<SP> = ({ t, d }) => {
  const run = ip(t, [0, 120], [1300, 700], ease);
  const turn = t > 251;
  const bx = turn ? ip(t, [251, 420], [1500, 2400]) : 1500;
  const screen = t > 380;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Sky t={t} summer={1} />
        <path d={`M 0 ${GROUND} L 900 ${GROUND} L 960 ${H} L 0 ${H} Z`} fill="#8C8A80" stroke={INK} strokeWidth={4} />
        <path d={`M 0 ${GROUND} L 900 ${GROUND} L 960 ${H} L 0 ${H} Z`} fill="url(#hatch)" opacity={0.4} />
        <Floe x0={940} x1={1960} />
        <PolarBear x={bx} floor={GROUND} t={t} s={MS} facing={turn ? 1 : -1} walk={turn ? 1 : 0} collar />
        <Mum t={t} x={500} facing={1} brow={0.8} mouth={0.8} />
        <Hero t={t} x={run} facing={-1} pose={t < 120 ? "run" : "idle"} walkPhase={t * 0.3} brow={0.8} mouth={0.8} eyesClosed={t > 130 && t < 250} />
        <Pop t={t} from={60} x={600} y={330} text="LAND ✓" size={80} fill="#2E8B57" />
      </Svg>
      {screen ? (
        <AbsoluteFill style={{ opacity: ip(t, [380, 395], [0, 1]) }}>
          <svg width={W} height={H}>
            <rect x={0} y={0} width={W} height={H} fill="#ECE5D6" />
            <Screen x={560} y={260} w={800} h={520} t={t} loop={ip(t, [380, d], [0.02, 0.12])} />
            <Label x={960} y={880} text="checked every single day" size={60} />
          </svg>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------- HUD ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01], ["s02-ship", S02], ["s03-crack", S03], ["s04-bears", S04], ["s05-stay", S05], ["s06-fur", S06], ["s07-hunt", S07],
  ["s08-food", S08], ["s09-drift", S09], ["s10-night", S10], ["s11-swim", S11], ["s12-pip", S12], ["s13-melt", S13], ["s14-kayak", S14],
  ["s15-paddle", S15], ["s16-shrink", S16], ["s17-lights", S17], ["s18-gyre", S18], ["s19-collar", S19], ["s20-shore", S20], ["s21-end", S21],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let day = 1;
  let dFrom = 0;
  let km = 0;
  let prevKm = 0;
  for (const [id] of ORDER) {
    if (f < SC[id].from) break;
    const m = META[id];
    if (m.day !== day) {
      day = m.day;
      dFrom = SC[id].from;
    }
    const p = ip(f, [SC[id].from, SC[id].from + SC[id].dur], [0, 1]);
    km = id === "s01-hook" ? m.km : Math.round(lerp(prevKm, m.km, p));
    prevKm = id === "s01-hook" ? 0 : m.km;
  }
  const k = spring({ frame: f - dFrom, fps, config: { damping: 8, stiffness: 220 } });
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: INK, transformOrigin: "0 50%", letterSpacing: 3, scale: `${1.5 - 0.5 * k}` }}>DAY {day.toLocaleString("en-US")}</div>
      <div style={{ ...txt, position: "absolute", right: 56, top: BAR + 16, fontSize: 56, color: "#2F6E9E" }}>DRIFT {km.toLocaleString("en-US")} km</div>
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "DRIFT";
const DARK_FROM = SC["s10-night"].from;
const DARK_TO = SC["s13-melt"].from + SC["s13-melt"].dur;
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
        <TitleCard word={WORD} line1="The ice went in a circle." line2="So did he. All the way home." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const RaisedByPolarBears: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
