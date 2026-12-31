// "I Was Raised by Street Dogs… But They Weren't Raising Me"  —  word: FOLLOW
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Script uses Open-Loop Chaining (every line answers the last question and opens a bigger one).
// Twist: the dogs were never raising him; in dog terms he was the leader (a real 1998 case near Moscow).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Defs, Glow, SteamVent, StreetDog, StreetDogProps, StreetLamp } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const DOGS_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const YEL = "#FFE14D";
const ORANGE = "#F2B33D";

type Cue = [number, string, number];
type Meta = { day: number; temp: number; future?: boolean; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-standoff": { day: 730, temp: -30, future: true, sfx: [[0, "wind", 0.3], [0.02, "snarl", 0.4], [0.3, "growl", 0.4], [0.55, "bark", 0.4], [0.8, "growl", 0.35]] },
  "s02-promise": { day: 730, temp: -30, future: true, sfx: [[0, "wind", 0.25], [0.3, "whimper", 0.3], [0.7, "rewind", 0.4]] },
  "s03-night": { day: 1, temp: -20, sfx: [[0, "wind", 0.35], [0.2, "crunch", 0.3], [0.45, "crunch", 0.3], [0.7, "crunch", 0.3]] },
  "s04-vent": { day: 1, temp: -20, sfx: [[0, "wind", 0.3], [0.15, "hum", 0.15], [0.45, "growl", 0.3], [0.62, "crunch", 0.3], [0.8, "whimper", 0.25]] },
  "s05-humans": { day: 1, temp: -18, sfx: [[0.1, "pop", 0.3], [0.35, "pop", 0.3], [0.65, "chime", 0.25]] },
  "s06-bakery": { day: 12, temp: -12, sfx: [[0.05, "creak", 0.3], [0.25, "clunk", 0.45], [0.32, "thud", 0.3], [0.55, "bark", 0.3], [0.75, "pop", 0.35]] },
  "s07-rules": { day: 20, temp: -10, sfx: [[0.2, "crunch", 0.25], [0.55, "snarl", 0.4], [0.62, "gasp", 0.3]] },
  "s08-language": { day: 45, temp: -8, sfx: [[0.1, "pop", 0.3], [0.3, "pop", 0.3], [0.45, "yawn", 0.35], [0.7, "growl", 0.25], [0.85, "wind", 0.25]] },
  "s09-shadow": { day: 90, temp: -5, sfx: [[0.0, "whoosh", 0.5], [0.6, "step", 0.3]] },
  "s10-metro": { day: 90, temp: -5, sfx: [[0.02, "train", 0.5], [0.55, "pop", 0.3]] },
  "s11-market": { day: 120, temp: 2, sfx: [[0.1, "cheer", 0.12], [0.35, "ding", 0.3], [0.55, "ding", 0.3], [0.8, "bark", 0.25]] },
  "s12-rival": { day: 200, temp: 14, sfx: [[0.1, "growl", 0.4], [0.35, "snarl", 0.45], [0.55, "hit", 0.35], [0.6, "bark", 0.4], [0.8, "whimper", 0.3]] },
  "s13-eyebrow": { day: 300, temp: 6, sfx: [[0.1, "pop", 0.3], [0.4, "whimper", 0.25], [0.7, "pop", 0.3]] },
  "s14-winter": { day: 720, temp: -30, sfx: [[0, "wind", 0.4], [0.5, "powerdown", 0.35]] },
  "s15-collapse": { day: 730, temp: -30, sfx: [[0, "wind", 0.35], [0.2, "thud", 0.35], [0.55, "crunch", 0.25], [0.7, "whoosh", 0.5]] },
  "s16-alarm": { day: 730, temp: -30, sfx: [[0.05, "step", 0.3], [0.25, "train", 0.3], [0.5, "bark", 0.45], [0.7, "bark", 0.45]] },
  "s17-guard": { day: 730, temp: -30, sfx: [[0.1, "step", 0.3], [0.4, "crunch", 0.3], [0.65, "gasp", 0.3], [0.85, "siren", 0.35]] },
  "s18-return": { day: 730, temp: -30, sfx: [[0, "growl", 0.35], [0.5, "yawn", 0.35], [0.75, "thud", 0.25], [0.85, "warm", 0.3]] },
  "s19-leader": { day: 730, temp: -30, sfx: [[0.1, "whoosh", 0.3], [0.4, "train", 0.2], [0.75, "warm", 0.3]] },
  "s20-real": { day: 730, temp: -30, sfx: [[0.05, "shutter", 0.3], [0.5, "pop", 0.3]] },
  "s21-home": { day: 739, temp: -10, sfx: [[0.05, "chime", 0.25], [0.4, "bark", 0.3], [0.7, "warm", 0.35]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y?: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; headRot?: number; hands?: [Pt | null, Pt | null]; eyesClosed?: boolean; walkPhase?: number; mitten?: boolean; squash?: number; rot?: number; tired?: number; squat?: number };
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 0.8} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} eyesClosed={p.eyesClosed} squash={p.squash} rot={p.rot ?? (p.pose === "lie" ? -90 : undefined)} tired={p.tired} squat={p.squat} item={p.mitten ? "mitten" : null} />
);
const Person: React.FC<{ t: number; x: number; y?: number; tint: string; s?: number; facing?: 1 | -1; mouth?: number; mouthOpen?: number; hands?: [Pt | null, Pt | null]; brow?: number; hair?: boolean; pose?: Pose; walkPhase?: number }> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} scale={p.s ?? 1.0} facing={p.facing ?? 1} tint={p.tint} hair={p.hair} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} hands={p.hands} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} />
);
const Shadow: React.FC<{ t: number; x: number; y: number; s: number; k?: number }> = ({ t, x, y, s, k = 1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={y} t={t} scale={s} facing={-1} />
  </g>
);
const POLICE = "#7F93B5";
const GUARD = "#B9A27E";
const NURSE = "#9ED9C4";

// the pack: Grey (leader, notched ear) + five more
const PACK: Partial<StreetDogProps>[] = [
  { fill: "#9DA3A8", notch: true, ears: "up", tail: "down", s: 1.15 },
  { fill: "#C98F55", spot: "#F3EEE3", ears: "floppy", tail: "curl", s: 0.95 },
  { fill: "#3E3A36", ears: "up", tail: "up", s: 1.0 },
  { fill: "#E3D3B0", ears: "up", tail: "curl", s: 0.82 },
  { fill: "#7A5A3A", ears: "floppy", tail: "down", s: 1.05 },
  { fill: "#B9B2A3", spot: "#5C5650", ears: "up", tail: "curl", s: 0.8 },
];
type PD = Omit<StreetDogProps, "s"> & { i: number; k?: number };
const PackDog: React.FC<PD> = ({ i, k = 1, ...p }) => {
  const base = PACK[i];
  // Grey's ear notch only appears after the fight (day 200)
  return <StreetDog {...base} {...p} s={(base.s ?? 1) * k} phase={(p.phase ?? 0) + i * 1.7} />;
};

// ---------------- helpers ----------------
const Svg: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const st = useArtStyle();
  const kids = React.Children.toArray(children);
  const html = kids.filter((c) => React.isValidElement(c) && c.type === SText);
  const drawn = kids.filter((c) => !(React.isValidElement(c) && c.type === SText));
  return (
    <AbsoluteFill style={{ background: st.bg }}>
      <svg width={W} height={H}>
        <Defs t={t} />
        {drawn}
      </svg>
      {html}
    </AbsoluteFill>
  );
};
// camera: zoom k around (ox, oy) plus a pan (dx, dy)
const Cam: React.FC<{ k?: number; ox?: number; oy?: number; dx?: number; dy?: number; center?: boolean; children: React.ReactNode }> = ({ k = 1, ox = 960, oy = 540, dx = 0, dy = 0, center = false, children }) => (
  <g transform={`translate(${dx + (center ? 960 - ox : 0)} ${dy + (center ? 540 - oy : 0)}) translate(${ox} ${oy}) scale(${k}) translate(${-ox} ${-oy})`}>{children}</g>
);
const Label: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; opacity?: number; rot?: number }> = ({ x, y, text, size = 48, fill = INK, anchor = "middle", opacity = 1, rot = 0 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Caveat" fontWeight={700} fontSize={size} fill={fill} stroke={fill === PAPER || fill === YEL ? INK : PAPER} strokeWidth={9} paintOrder="stroke" opacity={opacity} transform={`rotate(${rot} ${x} ${y})`}>
    {text}
  </text>
);
const Pop: React.FC<{ t: number; from: number; x: number; y: number; text: string; size?: number; fill?: string; rot?: number; until?: number; anchor?: "start" | "middle" | "end" }> = ({ t, from, x, y, text, size = 56, fill = INK, rot = 0, until = 1e9, anchor = "middle" }) => {
  if (t < from || t > until) return null;
  const k = ip(t - from, [0, 4, 9], [1.4, 0.9, 1]);
  const o = ip(t, [until - 8, until], [1, 0]);
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} opacity={o}>
      <Label x={x} y={y} text={text} size={size} fill={fill} rot={rot} anchor={anchor} />
    </g>
  );
};
const SText: React.FC<{ text: string; from: number; dur: number; x: number; y?: number; size?: number }> = ({ text, from, dur, x, y = 170, size = 70 }) => {
  const st = useArtStyle();
  const f = useT();
  const cx = Math.min(Math.max(x, 520), 1400);
  return (
    <div style={{ position: "absolute", left: cx - 500, width: 1000, top: y, textAlign: "center", fontFamily: st.font, fontWeight: 600, fontSize: size, color: VIOLET, WebkitTextStroke: "10px #F3EEE3", paintOrder: "stroke fill", opacity: ip(f, [from, from + 10, from + dur - 10, from + dur], [0, 1, 1, 0]) }}>
      {text}
    </div>
  );
};
// picks the active shot from [startFrame, element] pairs
const Shots: React.FC<{ t: number; shots: [number, React.ReactNode][] }> = ({ t, shots }) => {
  let cur = shots[0][1];
  for (const [from, el] of shots) if (t >= from) cur = el;
  return <>{cur}</>;
};

// ---------------- scenery ----------------
const Snow: React.FC<{ t: number; k?: number; wind?: number }> = ({ t, k = 1, wind = 1 }) => (
  <g opacity={k}>
    {Array.from({ length: 70 }, (_, i) => {
      const x0 = (i * 277) % W;
      const sp = 1.6 + (i % 5) * 0.5;
      const y = ((i * 131 + t * sp * 2) % (H + 40)) - 20;
      const x = (((x0 + t * wind * (1.5 + (i % 3)) + Math.sin(t * 0.04 + i) * 18) % W) + W) % W;
      return <circle key={i} cx={x} cy={y} r={2 + (i % 3) * 1.4} fill="#FFFFFF" opacity={0.85} />;
    })}
  </g>
);
// a winter city street at night: dark sky, block buildings with a few lit windows, snowy pavement
const NightStreet: React.FC<{ t: number; lamp?: number; pan?: number; lit?: number; dawn?: number }> = ({ t, lamp = 1, pan = 0, lit = 1, dawn = 0 }) => {
  const sky = dawn > 0 ? interpolateColorsSafe(dawn) : "#1F2944";
  return (
    <g>
      <rect width={W} height={H} fill={sky} />
      <g transform={`translate(${-pan * 0.3} 0)`}>
        {[
          [-60, 300, 260], [220, 180, 220], [470, 260, 300], [800, 140, 240], [1070, 230, 280], [1380, 170, 260], [1660, 280, 300], [1980, 200, 260],
        ].map(([bx, top, bw], i) => (
          <g key={i} filter="url(#rough)">
            <rect x={bx} y={top} width={bw} height={GROUND - top} fill={i % 2 ? "#3A4360" : "#323B57"} stroke={INK} strokeWidth={3} />
            {Array.from({ length: 12 }, (_, j) => {
              const wx = bx + 30 + (j % 3) * (bw / 3.4);
              const wy = top + 40 + Math.floor(j / 3) * 90;
              if (wy > GROUND - 80) return null;
              const on = ((i * 7 + j * 3) % 5 === 0 ? 1 : 0) * lit;
              return <rect key={j} x={wx} y={wy} width={34} height={44} fill={on ? "#F2C14E" : "#262D45"} stroke={INK} strokeWidth={2} opacity={on ? 0.95 : 1} />;
            })}
          </g>
        ))}
      </g>
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#E9EEF2" />
      <path d={`M 0 ${GROUND} Q 480 ${GROUND - 14} 960 ${GROUND} T 1920 ${GROUND}`} stroke={INK} strokeWidth={4} fill="none" filter="url(#rough)" />
      {lamp > 0 ? <StreetLamp x={1500 - pan * 0.8} t={t} on={lamp} id={`sl-${Math.round(pan)}`} /> : null}
    </g>
  );
};
const interpolateColorsSafe = (k: number) => {
  const a = [31, 41, 68];
  const b = [214, 170, 140];
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};
// the police torch beam
const Torch: React.FC<{ from: Pt; to: Pt; k?: number }> = ({ from, to, k = 1 }) => {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]) + 200;
  const w = 220;
  const p1: Pt = [from[0] + Math.cos(a) * len - Math.sin(a) * w, from[1] + Math.sin(a) * len + Math.cos(a) * w];
  const p2: Pt = [from[0] + Math.cos(a) * len + Math.sin(a) * w, from[1] + Math.sin(a) * len - Math.cos(a) * w];
  return <path d={`M ${from[0]} ${from[1]} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} Z`} fill="#FFF6C8" opacity={0.28 * k} />;
};
const PoliceCap: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#rough)">
    <path d="M -62 0 L 62 0 L 50 -34 L -50 -34 Z" fill="#2E3A55" stroke={INK} strokeWidth={4} />
    <path d="M -66 0 L 66 0 L 80 12 L -10 12 Z" fill="#1E1E1E" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={-17} r={8} fill={YEL} stroke={INK} strokeWidth={2} />
  </g>
);
// the back of the bakery: brick wall, door with a warm window, a big bin (lid 0..1 open)
const BakeryBack: React.FC<{ t: number; lid?: number; bread?: number; dawn?: number }> = ({ t, lid = 0, bread = 0, dawn = 0.5 }) => (
  <g>
    <rect width={W} height={H} fill={interpolateColorsSafe(dawn)} />
    <g filter="url(#rough)">
      <rect x={0} y={120} width={W} height={GROUND - 120} fill="#B86F55" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 14 }, (_, r) => (
        <line key={r} x1={0} y1={160 + r * 50} x2={W} y2={160 + r * 50} stroke="#8E4E3B" strokeWidth={3} />
      ))}
      <rect x={260} y={380} width={220} height={GROUND - 380} fill="#6B4A3A" stroke={INK} strokeWidth={5} />
      <rect x={300} y={420} width={140} height={110} fill="#F2C14E" stroke={INK} strokeWidth={4} />
      <rect x={220} y={300} width={300} height={64} fill={PAPER} stroke={INK} strokeWidth={4} />
    </g>
    <Glow id="bkw" cx={370} cy={470} r={220} color={ORANGE} intensity={0.6} />
    <text x={370} y={346} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={50} fill={INK}>
      BAKERY
    </text>
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#E9EEF2" />
    <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={4} filter="url(#rough)" />
    {/* the bin */}
    <g filter="url(#rough)">
      <rect x={1000} y={GROUND - 260} width={420} height={260} fill="#3F6B4E" stroke={INK} strokeWidth={5} />
      <rect x={1000} y={GROUND - 260} width={420} height={260} fill="url(#hatch)" opacity={0.3} />
      {bread > 0
        ? [0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={1080 + i * 90} cy={GROUND - 262 - (i % 2) * 14} rx={50} ry={22} fill="#E0A55A" stroke={INK} strokeWidth={3} opacity={bread} />
          ))
        : null}
      <g transform={`rotate(${-lid * 75} 1000 ${GROUND - 260})`}>
        <rect x={990} y={GROUND - 284} width={440} height={26} fill="#2F5440" stroke={INK} strokeWidth={5} />
        <rect x={1180} y={GROUND - 300} width={60} height={18} fill="#2F5440" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  </g>
);
// a metro platform (wall tiles, station sign) with a train in (x offset `trainX`)
const Platform: React.FC<{ t: number; trainX?: number; doors?: number; crowd?: boolean }> = ({ t, trainX = 0, doors = 0, crowd = false }) => (
  <g>
    <rect width={W} height={H} fill="#D9D1BE" />
    <g filter="url(#rough)">
      {Array.from({ length: 9 }, (_, r) => (
        <line key={r} x1={0} y1={140 + r * 70} x2={W} y2={140 + r * 70} stroke="#BDB49E" strokeWidth={3} />
      ))}
      <rect x={720} y={170} width={480} height={90} rx={10} fill="#2E3A55" stroke={INK} strokeWidth={5} />
    </g>
    <text x={960} y={235} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={64} fill={PAPER}>
      ZARYA STATION
    </text>
    {[300, 1620].map((lx) => (
      <g key={lx}>
        <Glow id={`pl-${lx}`} cx={lx} cy={150} r={200} color={ORANGE} intensity={0.5} />
        <rect x={lx - 70} y={120} width={140} height={20} fill="#F2C14E" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    {/* train */}
    <g transform={`translate(${trainX} 0)`} filter="url(#rough)">
      <rect x={-40} y={330} width={2000} height={420} rx={30} fill="#5B7F9E" stroke={INK} strokeWidth={6} />
      <rect x={-40} y={600} width={2000} height={40} fill="#E0A33A" stroke={INK} strokeWidth={4} />
      {[120, 560, 1000, 1440].map((dx, i) => (
        <g key={i}>
          <rect x={dx} y={380} width={260} height={150} rx={14} fill="#CFE6F2" stroke={INK} strokeWidth={4} />
          <rect x={dx + 300 - doors * 60} y={400} width={60} height={340} fill="#4C6A84" stroke={INK} strokeWidth={4} />
          <rect x={dx + 360 + doors * 60} y={400} width={60} height={340} fill="#4C6A84" stroke={INK} strokeWidth={4} />
        </g>
      ))}
    </g>
    <rect x={0} y={GROUND - 90} width={W} height={H - GROUND + 90} fill="#BFB6A2" />
    <rect x={0} y={GROUND - 96} width={W} height={18} fill={YEL} stroke={INK} strokeWidth={3} />
    {crowd
      ? [200, 420, 1460, 1700].map((px, i) => <Person key={i} t={t} x={px} y={GROUND + 40} s={0.95} tint={["#B8C4CF", "#C9B7E0", "#D9C49A", "#A9C9A4"][i]} facing={i < 2 ? 1 : -1} mouth={0} />)
      : null}
  </g>
);
// inside the train: a seat row, windows with tunnel lights streaking past
const TrainInside: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={W} height={H} fill="#E6DCC6" />
    <g filter="url(#rough)">
      {[160, 700, 1240].map((wx, i) => (
        <g key={i}>
          <rect x={wx} y={200} width={480} height={260} rx={20} fill="#1C2233" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((k) => {
            const lx = ((wx + 480 - ((t * 60 + k * 170 + i * 90) % 480)) | 0) as number;
            return <rect key={k} x={lx - 30} y={300} width={60} height={10} fill={ORANGE} opacity={0.9} />;
          })}
        </g>
      ))}
      <rect x={0} y={GROUND - 170} width={W} height={60} fill="#B5524A" stroke={INK} strokeWidth={5} />
      <rect x={0} y={GROUND - 110} width={W} height={110} fill="#8A3E38" stroke={INK} strokeWidth={4} />
      <line x1={0} y1={150} x2={W} y2={150} stroke={INK} strokeWidth={8} />
    </g>
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#9E9584" />
  </g>
);
// a busy market: striped awnings, crates, people walking
const Market: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={W} height={H} fill="#EAD9B8" />
    {[[80, "#D6455D"], [620, "#3E7BD6"], [1160, "#2E8B57"], [1700, "#E0A33A"]].map(([sx, c], i) => (
      <g key={i} filter="url(#rough)">
        <rect x={(sx as number) + 20} y={360} width={400} height={GROUND - 360} fill="#ECE5D6" stroke={INK} strokeWidth={4} />
        <path d={`M ${sx} 360 L ${(sx as number) + 440} 360 L ${(sx as number) + 420} 260 L ${(sx as number) + 20} 260 Z`} fill={c as string} stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} cx={(sx as number) + 90 + k * 80} cy={540} r={28} fill={["#E8283C", "#F2B33D", "#7BE38A", "#E58B8B"][(k + i) % 4]} stroke={INK} strokeWidth={3} />
        ))}
        <rect x={(sx as number) + 40} y={580} width={360} height={60} fill="#B98A5A" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D2C6AE" />
    <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={4} filter="url(#rough)" />
  </g>
);
const Alley: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={W} height={H} fill="#5A5048" />
    <g filter="url(#rough)">
      <path d={`M 0 80 L 520 260 L 520 ${GROUND} L 0 ${GROUND} Z`} fill="#7A6658" stroke={INK} strokeWidth={4} />
      <path d={`M ${W} 80 L 1400 260 L 1400 ${GROUND} L ${W} ${GROUND} Z`} fill="#7A6658" stroke={INK} strokeWidth={4} />
      <rect x={520} y={260} width={880} height={GROUND - 260} fill="#4A4038" stroke={INK} strokeWidth={3} />
      <rect x={1460} y={GROUND - 200} width={200} height={200} fill="#3F6B4E" stroke={INK} strokeWidth={4} />
    </g>
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#8E857A" />
  </g>
);
const HospitalFront: React.FC<{ t: number; snow?: number }> = ({ t, snow = 1 }) => (
  <g>
    <rect width={W} height={H} fill="#C9D6E2" />
    <g filter="url(#rough)">
      <rect x={300} y={160} width={1320} height={GROUND - 160} fill="#ECE5D6" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 10 }, (_, j) => (
        <rect key={j} x={360 + (j % 5) * 250} y={220 + Math.floor(j / 5) * 150} width={120} height={90} fill="#CFE6F2" stroke={INK} strokeWidth={3} />
      ))}
      <rect x={810} y={560} width={300} height={GROUND - 560} fill="#9EC7D8" stroke={INK} strokeWidth={5} />
      <line x1={960} y1={560} x2={960} y2={GROUND} stroke={INK} strokeWidth={4} />
      <rect x={900} y={470} width={120} height={60} fill={PAPER} stroke={INK} strokeWidth={3} />
      <path d="M 945 480 h 30 v 15 h 15 v 30 h -15 v 15 h -30 v -15 h -15 v -30 h 15 Z" transform="translate(0 -10) scale(1 0.8) translate(0 120)" fill={RED} />
    </g>
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#E9EEF2" />
    <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={4} filter="url(#rough)" />
    <Snow t={t} k={snow * 0.6} wind={0.3} />
  </g>
);
const Card: React.FC<{ children: React.ReactNode; tone?: string }> = ({ children, tone = "#E9E1CF" }) => (
  <g>
    <rect width={W} height={H} fill={tone} />
    <g filter="url(#rough)">
      <rect x={120} y={140} width={W - 240} height={H - 280} fill={PAPER} stroke={INK} strokeWidth={5} />
    </g>
    {children}
  </g>
);
const Rewind: React.FC<{ t: number; k: number; text: string }> = ({ t, k, text }) =>
  k > 0 ? (
    <g opacity={k}>
      <rect width={W} height={H} fill="#1C1C24" opacity={0.4} />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={0} y={(i * 97 + t * 40) % H} width={W} height={6} fill={PAPER} opacity={0.35} />
      ))}
      <text x={960} y={560} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={130} fill={PAPER} stroke={INK} strokeWidth={10} paintOrder="stroke">
        {text}
      </text>
    </g>
  ) : null;
const WhiteFlash: React.FC<{ k: number }> = ({ k }) => (k > 0 ? <rect width={W} height={H} fill="#FFFFFF" opacity={k} /> : null);
const Breath: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const c = (t % 60) / 60;
  return <circle cx={x + c * 40} cy={y - c * 30} r={10 + c * 26} fill="#FFFFFF" opacity={0.5 * (1 - c)} />;
};

type SP = { t: number; d: number };
// a ring of dogs around the boy (used by the standoff)
const RING: [number, number, 1 | -1][] = [[420, GROUND + 10, 1], [700, GROUND + 60, 1], [600, GROUND - 20, 1], [1260, GROUND + 60, -1], [1220, GROUND - 20, -1], [1480, GROUND + 20, -1]];
const Standoff: React.FC<{ t: number; snarl?: number; sit?: number; boy?: "scared" | "stand" | "yawn" | "palm" }> = ({ t, snarl = 1, sit = 0, boy = "scared" }) => (
  <g>
    <NightStreet t={t} lamp={0.8} />
    <Torch from={[1650, 520]} to={[960, GROUND - 120]} k={1} />
    {RING.slice(0, 3).map(([x, y, f], i) => (
      <PackDog key={i} i={i * 2} x={x} floor={y} t={t} facing={f} snarl={sit > 0.5 ? 0 : snarl} pose={sit > 0.5 ? "sit" : "stand"} k={1.15} />
    ))}
    <Hero
      t={t}
      x={960}
      scale={0.8}
      mitten
      brow={boy === "scared" ? 1 : boy === "yawn" ? 0 : -0.3}
      mouth={boy === "scared" ? -0.4 : 0}
      mouthOpen={boy === "yawn" ? 1 : boy === "scared" ? 0.4 : 0}
      eyesClosed={boy === "yawn"}
      hands={boy === "palm" ? [null, [1090, GROUND - 210]] : boy === "scared" ? [[880, GROUND - 230], [1040, GROUND - 230]] : undefined}
    />
    {RING.slice(3).map(([x, y, f], i) => (
      <PackDog key={i} i={i * 2 + 1} x={x} floor={y} t={t} facing={f} snarl={sit > 0.5 ? 0 : snarl} pose={sit > 0.5 ? "sit" : "stand"} k={1.15} />
    ))}
    <Person t={t} x={1700} tint={POLICE} s={1.15} facing={-1} brow={0.8} mouth={-0.2} hands={[null, [1650, 520]]} />
    <PoliceCap x={1700} y={GROUND - 352} s={1} />
    <Snow t={t} k={0.8} />
  </g>
);

// ================= SCENES =================
// S01: frame 1 — six snarling dogs, a police torch, the boy in the middle. Cuts every ~2 s.
const S01: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Shots
      t={t}
      shots={[
        [0, <Cam k={ip(t, [0, 60], [1.0, 1.08])} ox={960} oy={700}><Standoff t={t} /></Cam>],
        [60, <Cam k={ip(t, [60, 115], [2.4, 2.6])} ox={RING[1][0] + 90} oy={RING[1][1] - 150} center><Standoff t={t} /></Cam>],
        [115, <Cam k={ip(t, [115, 160], [2.2, 2.35])} ox={960} oy={GROUND - 260} center><Standoff t={t} /></Cam>],
        [160, <Cam k={ip(t, [160, d], [1.5, 1.6])} ox={1600} oy={GROUND - 300}><Standoff t={t} /></Cam>],
      ]}
    />
    <Pop t={t} from={20} x={430} y={240} text="6 DOGS" size={90} fill={YEL} until={110} />
    <Pop t={t} from={125} x={960} y={230} text="age 6" size={80} fill={YEL} />
  </Svg>
);

// S02: two years without a bed — then rewind
const S02: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, 70], [1.6, 1.75])} ox={960} oy={GROUND - 200} center>
            <NightStreet t={t} lamp={0.8} />
            <SteamVent x={960} floor={GROUND + 10} t={t} steam={0.3} />
            <Hero t={t} x={940} y={GROUND + 10} pose="lie" scale={0.8} mitten eyesClosed brow={0.5} />
            <PackDog i={0} x={1080} floor={GROUND + 14} t={t} pose="lie" sleep facing={-1} />
            <Snow t={t} />
          </Cam>,
        ],
        [
          70,
          <Cam k={ip(t, [70, d], [1.15, 1.0])} ox={960} oy={600}>
            <NightStreet t={t} lamp={0.8} />
            <Hero t={t} x={960} scale={0.8} mitten brow={-0.2} mouth={0.1} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <PackDog key={i} i={i} x={[640, 760, 1180, 1300, 560, 1420][i]} floor={GROUND + [20, 40, 30, 10, 0, 40][i]} t={t} pose="sit" facing={i % 2 ? -1 : 1} />
            ))}
            <Snow t={t} />
            <Pop t={t} from={90} x={960} y={250} text="who is raising who?" size={70} fill={YEL} />
          </Cam>,
        ],
      ]}
    />
    <Rewind t={t} k={ip(t, [d - 48, d - 40, d - 4, d], [0, 1, 1, 0])} text="◀◀ 2 YEARS EARLIER" />
  </Svg>
);

// S03: a four-year-old walks out into the frozen city
const S03: React.FC<SP> = ({ t, d }) => {
  const pan = t * 3;
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.05, 1.15])} ox={900} oy={700}>
        <NightStreet t={t} pan={pan} lamp={1} />
        <g filter="url(#rough)">
          <rect x={120 - pan * 0.8} y={GROUND - 330} width={150} height={330} fill="#6B4A3A" stroke={INK} strokeWidth={5} />
          <rect x={150 - pan * 0.8} y={GROUND - 300} width={90} height={60} fill="#F2C14E" stroke={INK} strokeWidth={3} />
        </g>
        <Hero t={t} x={ip(t, [0, d], [380, 960])} scale={0.6} pose="walk" walkPhase={t * 0.22} brow={0.6} mouth={-0.3} />
        <Breath t={t} x={ip(t, [0, d], [420, 1000])} y={GROUND - 230} />
        <Snow t={t} wind={1.5} />
      </Cam>
      <Pop t={t} from={20} x={1400} y={260} text="age 4" size={80} fill={YEL} />
      <Pop t={t} from={110} x={1400} y={360} text="nobody looking for him" size={54} fill={PAPER} />
    </Svg>
  );
};

// S04: minus twenty, one warm vent, six dogs on it — Grey lies down against him
const S04: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.6;
  const greyX = ip(t, [c2, c2 + 90], [1250, 1010], ease);
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, 150], [1, 1.1])} ox={960} oy={GROUND - 150}>
              <NightStreet t={t} lamp={1} />
              <SteamVent x={1100} floor={GROUND + 10} t={t} steam={1} w={520} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <PackDog key={i} i={i} x={880 + i * 80} floor={GROUND + 12} t={t} pose="lie" notch={false} sleep={i !== 0} facing={i % 2 ? -1 : 1} />
              ))}
              <Hero t={t} x={420} scale={0.6} brow={0.8} mouth={-0.4} hands={[[380, GROUND - 160], [460, GROUND - 160]]} />
              <Snow t={t} />
              <Pop t={t} from={25} x={500} y={260} text="-20°C" size={110} fill={YEL} until={150} />
            </Cam>,
          ],
          [
            150,
            <Cam k={ip(t, [150, c2], [2.1, 2.3])} ox={1100} oy={GROUND - 60} center>
              <NightStreet t={t} lamp={1} />
              <SteamVent x={1100} floor={GROUND + 10} t={t} steam={1} w={520} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <PackDog key={i} i={i} x={880 + i * 80} floor={GROUND + 12} t={t} pose="lie" notch={false} sleep={i !== 0} facing={i % 2 ? -1 : 1} />
              ))}
              <Pop t={t} from={170} x={1100} y={GROUND - 200} text="6 DOGS. 1 VENT." size={50} fill={YEL} />
            </Cam>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.5, 1.7])} ox={900} oy={GROUND - 120} center>
              <NightStreet t={t} lamp={1} />
              <SteamVent x={1000} floor={GROUND + 10} t={t} steam={1} w={520} />
              {[1, 2, 3, 4, 5].map((i) => (
                <PackDog key={i} i={i} x={1150 + i * 80} floor={GROUND + 12} t={t} pose="lie" sleep facing={-1} />
              ))}
              <Hero t={t} x={880} y={GROUND + 10} pose={t > c2 + 100 ? "lie" : "sit"} scale={0.6} brow={t > c2 + 100 ? -0.2 : 1} mouth={t > c2 + 100 ? 0.2 : -0.4} eyesClosed={t > c2 + 130} />
              <PackDog i={0} x={greyX} floor={GROUND + 12} t={t} facing={-1} pose={t > c2 + 90 ? "lie" : "walk"} notch={false} />
              <Snow t={t} k={0.6} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S05: dogs and humans — 15,000 years; puppies follow a pointing finger; humans = food
const S05: React.FC<SP> = ({ t, d }) => {
  const c2 = 294;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Card>
              <line x1={300} y1={700} x2={1620} y2={700} stroke={INK} strokeWidth={6} filter="url(#rough)" />
              {[[340, "15,000 years ago"], [1580, "today"]].map(([x, l], i) => (
                <g key={i}>
                  <line x1={x as number} y1={680} x2={x as number} y2={720} stroke={INK} strokeWidth={5} />
                  <text x={x as number} y={780} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={46} fill={INK}>
                    {l}
                  </text>
                </g>
              ))}
              <Hero t={t} x={ip(t, [0, 130], [340, 1450])} y={690} scale={0.7} pose="walk" walkPhase={t * 0.25} />
              <PackDog i={1} x={ip(t, [0, 130], [220, 1330])} floor={690} t={t} pose="walk" />
              <Pop t={t} from={130} x={960} y={300} text="15,000+ YEARS TOGETHER" size={70} fill={RED} />
            </Card>,
          ],
          [
            150,
            <Card>
              <g filter="url(#rough)">
                <path d="M 600 520 L 900 520 Q 930 520 930 550 Q 930 580 900 580 L 700 580 L 700 640 L 600 640 Z" fill="#F4B26A" stroke={INK} strokeWidth={5} />
              </g>
              <path d="M 960 550 L 1400 650" stroke={RED} strokeWidth={5} strokeDasharray="16 12" />
              <circle cx={1440} cy={660} r={26} fill={RED} stroke={INK} strokeWidth={3} />
              <StreetDog x={1180} floor={860} t={t} s={0.8} pose="sit" fill="#E3D3B0" ears="floppy" headTilt={ip(t, [170, 200], [0, 20])} />
              <Pop t={t} from={180} x={960} y={300} text="even PUPPIES follow a pointing finger" size={56} />
            </Card>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.3, 1.45])} ox={960} oy={GROUND - 150} center>
              <NightStreet t={t} lamp={1} />
              <SteamVent x={960} floor={GROUND + 10} t={t} steam={1} w={520} />
              <Hero t={t} x={880} y={GROUND + 10} pose="lie" scale={0.6} eyesClosed />
              {[0, 2, 4].map((i, k) => (
                <PackDog key={i} i={i} x={1040 + k * 110} floor={GROUND + 12} t={t} pose="lie" notch={false} headTilt={-10} facing={-1} />
              ))}
              <Pop t={t} from={c2 + 15} x={960} y={GROUND - 360} text="human = FOOD SOURCE?" size={64} fill={YEL} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S06: the bakery bin — no dog can open it, he can; the red mitten
const S06: React.FC<SP> = ({ t, d }) => {
  const c2 = 244;
  const lift = ip(t, [100, 150], [0, 1], Easing.out(Easing.back(1.4)));
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, c2], [1, 1.08])} ox={1100} oy={GROUND - 200}>
              <BakeryBack t={t} lid={t < 100 ? 0 : lift} bread={t > 120 ? 1 : 0} dawn={0.45} />
              {[0, 1, 2].map((i) => (
                <PackDog key={i} i={i} x={1540 + i * 110} floor={GROUND + 10 + i * 10} t={t} pose="sit" notch={false} facing={-1} />
              ))}
              {t < 60 ? <PackDog i={3} x={1300} floor={GROUND + 8} t={t} facing={-1} headTilt={-20} /> : null}
              <Hero t={t} x={ip(t, [0, 80], [700, 980])} scale={0.6} pose={t < 80 ? "walk" : "idle"} walkPhase={t * 0.25} brow={t > 100 ? -0.3 : 0.4} mouth={t > 120 ? 0.8 : 0} hands={t > 80 ? [[1000, GROUND - 270], [1020, GROUND - 290 - lift * 120]] : undefined} />
              <Pop t={t} from={20} x={700} y={250} text="5 AM" size={80} fill={INK} />
              <Pop t={t} from={60} x={1300} y={480} text="no dog can open it" size={50} fill={RED} until={110} />
              <Pop t={t} from={120} x={1300} y={480} text="HE CAN." size={90} fill={RED} />
            </Cam>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.6, 1.75])} ox={1000} oy={GROUND - 200} center>
              <BakeryBack t={t} lid={1} bread={1} dawn={0.6} />
              <Hero t={t} x={960} scale={0.6} mitten={t > c2 + 60} brow={-0.4} mouth={1} hands={[null, [1060, GROUND - 330]]} />
              {[0, 1, 2, 3].map((i) => (
                <PackDog key={i} i={i} x={[760, 1180, 660, 1300][i]} floor={GROUND + 10} t={t} pose="sit" notch={false} facing={i % 2 ? -1 : 1} tail="curl" />
              ))}
              <Pop t={t} from={c2 + 60} x={1100} y={GROUND - 430} text="1 red mitten" size={50} fill={RED} />
              <Pop t={t} from={c2 + 140} x={760} y={GROUND - 430} text="breakfast!" size={50} fill={INK} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S07: eating order — he reaches in at the wrong time and gets snapped at
const S07: React.FC<SP> = ({ t, d }) => {
  const snap = d * 0.55;
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.3, 1.5])} ox={960} oy={GROUND - 120} center>
        <NightStreet t={t} lamp={1} />
        <ellipse cx={960} cy={GROUND + 10} rx={90} ry={16} fill="#E0A55A" stroke={INK} strokeWidth={3} />
        <PackDog i={0} x={820} floor={GROUND + 10} t={t} notch={false} snarl={t > snap ? 1 : 0} headTilt={t < snap ? 30 : 0} />
        <PackDog i={2} x={1120} floor={GROUND + 10} t={t} facing={-1} headTilt={30} />
        <Hero t={t} x={ip(t, [snap, snap + 8], [1000, 1200])} y={GROUND + 10} scale={0.55} pose="squat" mitten brow={t > snap ? 1 : 0.3} mouth={t > snap ? -0.6 : 0.3} mouthOpen={t > snap ? 0.6 : 0} hands={t < snap ? [null, [960, GROUND - 10]] : undefined} />
        <Pop t={t} from={20} x={960} y={GROUND - 330} text="RULE #1: ???" size={60} fill={RED} />
        <Pop t={t} from={snap} x={760} y={GROUND - 210} text="SNAP!" size={70} fill={RED} />
      </Cam>
      <WhiteFlash k={ip(t, [snap, snap + 2, snap + 6], [0, 0.5, 0])} />
    </Svg>
  );
};

// S08: dog body language chart; he yawns at an angry dog; the cold edge of the pile
const S08: React.FC<SP> = ({ t, d }) => {
  const c2 = 300;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Card>
              <StreetDog x={420} floor={720} t={t} s={1.1} tail="up" fill="#9DA3A8" />
              <StreetDog x={960} floor={720} t={t} s={1.1} pose="sit" yawn={ip(t, [110, 140], [0, 1])} fill="#C98F55" ears="floppy" />
              <StreetDog x={1500} floor={720} t={t} s={1.1} fill="#3E3A36" snarl={ip(t, [190, 210], [0, 0.6])} />
              <Pop t={t} from={30} x={420} y={830} text="tail HIGH = careful" size={46} fill={RED} />
              <Pop t={t} from={120} x={960} y={830} text="yawn = calm down" size={46} fill="#2E8B57" />
              <Pop t={t} from={200} x={1500} y={830} text="stare = fight" size={46} fill={RED} />
              <Pop t={t} from={5} x={960} y={250} text="LEARNING DOG" size={70} fill={INK} />
            </Card>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, c2 + 140], [1.4, 1.5])} ox={960} oy={GROUND - 120} center>
              <NightStreet t={t} lamp={1} />
              <PackDog i={4} x={1150} floor={GROUND + 10} t={t} facing={-1} snarl={ip(t, [c2 + 60, c2 + 90], [1, 0])} />
              <Hero t={t} x={860} scale={0.6} mitten eyesClosed={t > c2 + 30 && t < c2 + 70} mouthOpen={t > c2 + 30 && t < c2 + 70 ? 1 : 0} brow={0} mouth={0.2} />
              <Pop t={t} from={c2 + 35} x={860} y={GROUND - 300} text="*yawn*" size={56} fill={INK} until={c2 + 130} />
            </Cam>,
          ],
          [
            c2 + 140,
            <Cam k={ip(t, [c2 + 140, d], [1.5, 1.65])} ox={980} oy={GROUND - 60} center>
              <NightStreet t={t} lamp={0.6} lit={0.3} />
              <SteamVent x={1080} floor={GROUND + 10} t={t} steam={1} w={420} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <PackDog key={i} i={i} x={980 + (i % 3) * 80} floor={GROUND + 12 - Math.floor(i / 3) * 20} t={t} pose="lie" sleep notch={false} facing={i % 2 ? -1 : 1} />
              ))}
              <Hero t={t} x={760} y={GROUND + 10} pose="lie" scale={0.55} mitten brow={0.7} mouth={-0.3} />
              <Snow t={t} />
              <Pop t={t} from={c2 + 160} x={760} y={GROUND - 200} text="the COLD side" size={50} fill={PAPER} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S09: the Shadow — "You're not a dog."
const S09: React.FC<SP> = ({ t, d }) => {
  const sh = ip(t, [0, 12], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.1, 1.2])} ox={960} oy={GROUND - 200}>
        <NightStreet t={t} lamp={0.6} />
        {[0, 1, 2].map((i) => (
          <PackDog key={i} i={i} x={1200 + i * 120} floor={GROUND + 12} t={t} pose="lie" sleep notch={false} facing={-1} />
        ))}
        <Hero t={t} x={760} scale={0.6} mitten brow={0.9} mouth={-0.4} />
        <Shadow t={t} x={440} y={GROUND} s={1.4 * sh} k={sh} />
        <Snow t={t} />
      </Cam>
      <SText text="You're not a dog." from={0} dur={70} x={600} y={190} />
      <Pop t={t} from={60} x={1300} y={260} text="DAY 90..." size={70} fill={YEL} />
    </Svg>
  );
};

// S10: the dogs ride the metro
const S10: React.FC<SP> = ({ t, d }) => {
  const c2 = 153;
  const tx = ip(t, [0, 60], [2000, 0], Easing.out(Easing.quad));
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <g>
              <Platform t={t} trainX={tx} doors={ip(t, [70, 85], [0, 1])} />
              {t > 90
                ? [0, 1, 2].map((i) => <PackDog key={i} i={i} x={ip(t, [90, 140], [500 + i * 120, 760 + i * 40])} floor={GROUND - 40} t={t} pose="walk" notch={false} />)
                : [0, 1, 2].map((i) => <PackDog key={i} i={i} x={500 + i * 120} floor={GROUND - 40} t={t} pose="sit" notch={false} />)}
              <Hero t={t} x={360} y={GROUND - 40} scale={0.55} mitten brow={0.9} mouth={0.6} mouthOpen={0.5} />
            </g>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.05, 1.15])} ox={960} oy={GROUND - 150}>
              <TrainInside t={t} />
              {[0, 1, 2, 3].map((i) => (
                <PackDog key={i} i={i} x={420 + i * 300} floor={GROUND - 170} t={t} pose="sit" notch={false} k={0.85} />
              ))}
              <Hero t={t} x={1500} y={GROUND - 170} pose="sit" scale={0.5} mitten brow={0.6} mouth={0.8} />
              <Pop t={t} from={c2 + 20} x={960} y={250} text="THIS IS REAL" size={80} fill={RED} />
              <Pop t={t} from={c2 + 90} x={960} y={350} text="Moscow's metro dogs" size={56} fill={INK} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S11: the market — people feel sorry for a small boy and drop food
const S11: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Cam k={ip(t, [0, d], [1, 1.1])} ox={960} oy={GROUND - 150}>
      <Market t={t} />
      <Person t={t} x={ip(t, [0, d], [300, 700])} s={1.0} tint="#C9B7E0" pose="walk" walkPhase={t * 0.2} mouth={-0.2} brow={0.6} hands={t > 80 && t < 160 ? [null, [ip(t, [0, d], [300, 700]) + 110, GROUND - 280]] : undefined} />
      <Person t={t} x={ip(t, [0, d], [1700, 1300])} s={1.0} tint="#D9C49A" facing={-1} pose="walk" walkPhase={t * 0.2} />
      <Hero t={t} x={900} scale={0.55} mitten brow={0.7} mouth={-0.1} hands={[null, [960, GROUND - 200]]} />
      {[0, 1, 2].map((i) => (
        <PackDog key={i} i={i} x={1050 + i * 120} floor={GROUND + 10} t={t} pose="sit" notch={false} facing={-1} />
      ))}
      {t > 90 ? <ellipse cx={940} cy={ip(t, [90, 110], [GROUND - 260, GROUND - 190])} rx={34} ry={16} fill="#E0A55A" stroke={INK} strokeWidth={3} /> : null}
      <Pop t={t} from={30} x={960} y={250} text="same station. same exit. every day." size={52} fill={INK} />
      <Pop t={t} from={200} x={1200} y={GROUND - 260} text="using him?" size={60} fill={RED} />
    </Cam>
  </Svg>
);

// S12: a rival pack goes for him; Grey fights and loses part of her ear
const S12: React.FC<SP> = ({ t, d }) => {
  const c2 = 253;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, c2], [1, 1.12])} ox={960} oy={GROUND - 150}>
              <Alley t={t} />
              <Hero t={t} x={760} scale={0.55} mitten brow={1} mouth={-0.6} mouthOpen={0.6} hands={[[700, GROUND - 180], [820, GROUND - 180]]} />
              {[0, 1, 2].map((i) => (
                <StreetDog key={i} x={ip(t, [0, 120], [1900 + i * 140, 1150 + i * 150])} floor={GROUND + 10} t={t} s={1.3 - i * 0.1} facing={-1} pose={t < 120 ? "run" : "stand"} snarl={1} fill={["#4A3A30", "#6E5A48", "#2E2A26"][i]} ears="up" tail="up" />
              ))}
              <Pop t={t} from={130} x={1300} y={300} text="a BIGGER pack" size={70} fill={RED} />
            </Cam>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.5, 1.7])} ox={960} oy={GROUND - 150} center>
              <Alley t={t} />
              <Hero t={t} x={700} scale={0.55} mitten brow={1} mouth={-0.5} mouthOpen={0.3} />
              <PackDog i={0} x={920 + Math.sin(t * 0.9) * 10} floor={GROUND + 10} t={t} snarl={1} notch={t > c2 + 50} k={1.2} />
              <StreetDog x={1180 - Math.sin(t * 0.9) * 10} floor={GROUND + 10} t={t} s={1.3} facing={-1} snarl={t > c2 + 70 ? 0 : 1} pose={t > c2 + 70 ? "run" : "stand"} fill="#4A3A30" tail={t > c2 + 70 ? "down" : "up"} />
              <WhiteFlash k={ip(t, [c2 + 40, c2 + 43, c2 + 48], [0, 0.4, 0])} />
              <Pop t={t} from={c2 + 70} x={960} y={GROUND - 360} text="she wins." size={60} fill={INK} />
              <Pop t={t} from={c2 + 95} x={960} y={GROUND - 290} text="...minus part of an ear" size={50} fill={RED} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S13: the eyebrow muscle — dogs evolved to read humans; every dog watches him
const S13: React.FC<SP> = ({ t, d }) => {
  const c2 = 353;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Card>
              <StreetDog x={560} floor={760} t={t} s={2.2} fill="#D8D2C4" ears="up" tail="down" />
              <StreetDog x={1380} floor={760} t={t} s={2.2} fill="#C98F55" ears="floppy" puppy={ip(t, [120, 150], [0, 1])} />
              <text x={560} y={850} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={54} fill={INK}>
                WOLF
              </text>
              <text x={1380} y={850} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={54} fill={INK}>
                DOG
              </text>
              {t > 150 ? <circle cx={1380 + 82 * 2.2} cy={760 - 145 * 2.2} r={60} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" /> : null}
              <Pop t={t} from={60} x={960} y={260} text="a NEW face muscle" size={70} fill={RED} />
              <Pop t={t} from={160} x={960} y={360} text="the puppy-eyes look" size={54} fill={INK} />
              <Pop t={t} from={260} x={1380} y={950} text="built for HUMANS" size={54} fill={RED} />
            </Card>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.2, 1.4])} ox={960} oy={GROUND - 180} center>
              <NightStreet t={t} lamp={1} />
              <Hero t={t} x={960} scale={0.6} mitten brow={0.4} mouth={0.1} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <PackDog key={i} i={i} x={[560, 680, 1240, 1360, 460, 1460][i]} floor={GROUND + [20, 0, 0, 20, 40, 40][i]} t={t} pose="sit" facing={i === 2 || i === 3 || i === 5 ? -1 : 1} headTilt={-8} puppy={1} />
              ))}
              <Pop t={t} from={c2 + 60} x={960} y={GROUND - 420} text="watching him... for what?" size={60} fill={YEL} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S14: year two, minus thirty — the vent goes cold
const S14: React.FC<SP> = ({ t, d }) => {
  const off = d * 0.5;
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.1, 1.3])} ox={1000} oy={GROUND - 80}>
        <NightStreet t={t} lamp={0.5} lit={t < off ? 0.6 : 0} />
        <SteamVent x={1080} floor={GROUND + 10} t={t} steam={ip(t, [off, off + 30], [1, 0])} w={460} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <PackDog key={i} i={i} x={940 + (i % 3) * 90} floor={GROUND + 12 - Math.floor(i / 3) * 20} t={t} pose="lie" sleep={t < off} facing={i % 2 ? -1 : 1} />
        ))}
        <Hero t={t} x={760} y={GROUND + 10} pose="lie" scale={0.65} mitten brow={0.6} mouth={-0.3} />
        <Snow t={t} wind={3} />
      </Cam>
      <Pop t={t} from={10} x={500} y={260} text="YEAR 2" size={80} fill={YEL} />
      <Pop t={t} from={40} x={500} y={360} text="-30°C" size={110} fill={PAPER} />
      <Pop t={t} from={off + 10} x={1300} y={300} text="HEATING: OFF" size={70} fill={RED} />
    </Svg>
  );
};

// S15: fever; the dogs walk away; the Shadow at its biggest
const S15: React.FC<SP> = ({ t, d }) => {
  const sh = ip(t, [110, 130], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.3, 1.5])} ox={900} oy={GROUND - 120} center>
        <NightStreet t={t} lamp={0.5} lit={0} />
        <Hero t={t} x={ip(t, [0, 30], [880, 860])} y={GROUND + 10} pose={t > 30 ? "lie" : "wobble"} scale={0.65} mitten brow={0.8} mouth={-0.4} eyesClosed={t > 40} tired={1} />
        {[0, 1, 2].map((i) => (
          <PackDog key={i} i={i * 2} x={ip(t, [50, d], [1040 + i * 90, 1900 + i * 90])} floor={GROUND + 10} t={t} pose="walk" />
        ))}
        <Shadow t={t} x={500} y={GROUND} s={1.15 * sh} k={sh} />
        <Snow t={t} wind={3} />
      </Cam>
      <SText text="They only needed your hands." from={125} dur={d - 125} x={1250} y={190} />
    </Svg>
  );
};

// S16: they ran to the metro and barked at every human
const S16: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={1.1} ox={960} oy={600}>
            <NightStreet t={t} lamp={0.5} lit={0} />
            <g filter="url(#rough)">
              <rect x={1300} y={GROUND - 220} width={420} height={220} fill="#2E3A55" stroke={INK} strokeWidth={5} />
              <circle cx={1510} cy={GROUND - 270} r={44} fill={RED} stroke={INK} strokeWidth={4} />
              <text x={1510} y={GROUND - 255} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={46} fill={PAPER}>
                M
              </text>
            </g>
            {[0, 1, 2].map((i) => (
              <PackDog key={i} i={i * 2} x={ip(t, [0, 70], [400 + i * 120, 1400 + i * 60])} floor={GROUND + 10} t={t} pose="run" />
            ))}
            <Snow t={t} wind={3} />
            <Pop t={t} from={10} x={600} y={260} text="they didn't walk away" size={60} fill={YEL} />
          </Cam>,
        ],
        [
          80,
          <Cam k={ip(t, [80, d], [1.1, 1.2])} ox={960} oy={GROUND - 150}>
            <Platform t={t} crowd />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <PackDog key={i} i={i} x={640 + i * 130} floor={GROUND - 30 + (i % 2) * 30} t={t} bark={Math.floor((t + i * 5) / 8) % 2 ? 1 : 0} facing={i % 2 ? -1 : 1} />
            ))}
            <Pop t={t} from={100} x={960} y={330} text="WOOF! WOOF! WOOF!" size={70} fill={RED} />
          </Cam>,
        ],
      ]}
    />
  </Svg>
);

// S17: the night guard follows, finds the boy, calls for help — the police arrive
const S17: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.55;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, c2], [1, 1.1])} ox={960} oy={GROUND - 150}>
              <NightStreet t={t} lamp={0.5} lit={0} />
              {[0, 1, 2].map((i) => (
                <PackDog key={i} i={i * 2} x={ip(t, [0, c2], [1400 + i * 100, 700 + i * 100])} floor={GROUND + 10} t={t} pose="walk" facing={-1} />
              ))}
              <Person t={t} x={ip(t, [0, c2], [1750, 1150])} tint={GUARD} s={1.05} facing={-1} pose="walk" walkPhase={t * 0.2} brow={0.6} mouth={-0.2} />
              <Hero t={t} x={480} y={GROUND + 10} pose="lie" scale={0.65} mitten eyesClosed brow={0.6} tired={1} />
              <Snow t={t} wind={2} />
            </Cam>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.4, 1.55])} ox={640} oy={GROUND - 150} center>
              <NightStreet t={t} lamp={0.5} lit={0} />
              <Hero t={t} x={480} y={GROUND + 10} pose="lie" scale={0.65} mitten eyesClosed brow={0.6} tired={1} />
              <Person t={t} x={700} tint={GUARD} s={1.05} facing={-1} brow={1} mouth={-0.5} mouthOpen={0.6} hands={[null, [640, GROUND - 330]]} />
              <g opacity={Math.floor(t / 6) % 2 ? 1 : 0.3}>
                <Glow id="siren" cx={1300} cy={300} r={400} color="#6FA8FF" intensity={0.6} />
              </g>
              <Snow t={t} wind={2} />
              <Pop t={t} from={c2 + 50} x={900} y={GROUND - 420} text="the POLICE arrive" size={60} fill={YEL} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S18: back to the start — he stands, yawns, holds up one palm; six dogs sit
const S18: React.FC<SP> = ({ t, d }) => {
  const c2 = 184;
  const sit = t > c2 + 110 ? 1 : 0;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [0, <Cam k={ip(t, [0, c2], [1.0, 1.1])} ox={960} oy={700}><Standoff t={t} boy={t > 90 ? "stand" : "scared"} /></Cam>],
          [c2, <Cam k={ip(t, [c2, c2 + 70], [2.3, 2.5])} ox={960} oy={GROUND - 260} center><Standoff t={t} boy="yawn" /></Cam>],
          [c2 + 70, <Cam k={ip(t, [c2 + 70, d], [1.15, 1.05])} ox={960} oy={700}><Standoff t={t} boy="palm" sit={sit} snarl={1} /></Cam>],
        ]}
      />
      <Pop t={t} from={c2 + 120} x={960} y={250} text="SIT." size={110} fill={YEL} />
    </Svg>
  );
};

// S19: the twist — flashback: every dawn they waited, every train they followed. He was the leader.
const S19: React.FC<SP> = ({ t, d }) => {
  const q = d / 4;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <g>
              <BakeryBack t={t} lid={1} bread={1} dawn={0.55} />
              <Hero t={t} x={960} scale={0.6} mitten brow={-0.2} mouth={0.7} />
              {[0, 1, 2, 3].map((i) => (
                <PackDog key={i} i={i} x={[760, 1160, 660, 1260][i]} floor={GROUND + 10} t={t} pose="sit" headTilt={-6} facing={i % 2 ? -1 : 1} />
              ))}
              <Pop t={t} from={10} x={960} y={250} text="every dawn: THEY WAITED" size={64} fill={RED} />
            </g>,
          ],
          [
            q,
            <g>
              <Platform t={t} doors={1} />
              <Hero t={t} x={ip(t, [q, 2 * q], [500, 900])} y={GROUND - 40} scale={0.55} mitten pose="walk" walkPhase={t * 0.25} />
              {[0, 1, 2].map((i) => (
                <PackDog key={i} i={i} x={ip(t, [q, 2 * q], [320 - i * 130, 720 - i * 130])} floor={GROUND - 40} t={t} pose="walk" />
              ))}
              <Pop t={t} from={q + 10} x={960} y={300} text="every train: THEY FOLLOWED" size={64} fill={RED} />
            </g>,
          ],
          [
            2 * q,
            <Card>
              <Hero t={t} x={960} y={720} scale={0.7} mitten brow={-0.3} mouth={0.6} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <PackDog key={i} i={i} x={[580, 700, 1220, 1340, 470, 1450][i]} floor={720 + [10, 30, 30, 10, 50, 50][i]} t={t} pose="sit" facing={i === 2 || i === 3 || i === 5 ? -1 : 1} k={0.9} />
              ))}
              <Pop t={t} from={2 * q + 20} x={960} y={300} text="not the smallest..." size={64} fill={INK} />
              <Pop t={t} from={2 * q + 90} x={960} y={400} text="THE LEADER" size={110} fill={RED} />
            </Card>,
          ],
        ]}
      />
    </Svg>
  );
};

// S20: it really happened — a drawn newspaper card, 1998
const S20: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <rect width={W} height={H} fill="#3B342C" />
    <Cam k={ip(t, [0, d], [1.0, 1.12])} ox={960} oy={540}>
      <g filter="url(#rough)" transform="rotate(-3 960 540)">
        <rect x={380} y={150} width={1160} height={780} fill="#EADFC6" stroke={INK} strokeWidth={6} />
        <line x1={420} y1={300} x2={1500} y2={300} stroke={INK} strokeWidth={4} />
        <rect x={430} y={340} width={460} height={340} fill="#D8CBAE" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={930} y1={360 + i * 36} x2={1490 - (i % 3) * 60} y2={360 + i * 36} stroke="#9A8F7A" strokeWidth={6} />
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <line key={i} x1={440} y1={720 + i * 36} x2={1490 - (i % 2) * 120} y2={720 + i * 36} stroke="#9A8F7A" strokeWidth={6} />
        ))}
      </g>
      <g transform="rotate(-3 960 540)">
        <text x={960} y={265} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={76} fill={INK}>
          BOY FOUND LIVING WITH DOG PACK
        </text>
        <g transform="translate(660 640) scale(0.55)">
          <Hero t={t} x={0} y={0} scale={0.8} brow={0.3} />
          <StreetDog x={-200} floor={0} t={t} pose="sit" fill="#8A8170" />
          <StreetDog x={220} floor={0} t={t} pose="sit" fill="#6B6253" facing={-1} />
        </g>
      </g>
    </Cam>
    <Pop t={t} from={20} x={960} y={1000} text="near Moscow, 1998" size={64} fill={YEL} />
  </Svg>
);

// S21: the deal; nine days later, home with the nurse and six dogs
const S21: React.FC<SP> = ({ t, d }) => {
  const c2 = 171;
  const c3 = 356;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, c2], [1.3, 1.4])} ox={960} oy={GROUND - 200} center>
              <NightStreet t={t} lamp={0.8} />
              <Hero t={t} x={860} scale={0.8} mitten brow={-0.1} mouth={0.2} hands={[null, [990, GROUND - 210]]} />
              <PackDog i={0} x={700} floor={GROUND + 10} t={t} pose="sit" />
              <Person t={t} x={1150} tint={POLICE} s={1.15} facing={-1} brow={0.3} mouth={0.2} hands={[null, [1000, GROUND - 230]]} />
              <PoliceCap x={1150} y={GROUND - 352} s={1} />
              <Pop t={t} from={60} x={960} y={GROUND - 430} text="ONE DEAL" size={70} fill={YEL} />
              <Snow t={t} k={0.6} />
            </Cam>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.0, 1.12])} ox={960} oy={GROUND - 150}>
              <HospitalFront t={t} />
              <Person t={t} x={ip(t, [c2, d], [900, 1500])} tint={NURSE} s={1.05} hair pose="walk" walkPhase={t * 0.2} mouth={0.8} />
              <Hero t={t} x={ip(t, [c2, d], [760, 1360])} scale={0.62} mitten pose="walk" walkPhase={t * 0.22} brow={-0.4} mouth={1} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <PackDog key={i} i={i} x={ip(t, [c2, d], [600 - i * 120, 1200 - i * 120])} floor={GROUND + 10 + (i % 2) * 14} t={t} pose="walk" tail="curl" />
              ))}
              <Pop t={t} from={c2 + 15} x={600} y={250} text="9 DAYS LATER" size={70} fill={INK} until={c3} />
              <Pop t={t} from={c3} x={960} y={250} text="who followed who?" size={70} fill={RED} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

const ORDER: [string, React.FC<SP>][] = [
  ["s01-standoff", S01], ["s02-promise", S02], ["s03-night", S03], ["s04-vent", S04], ["s05-humans", S05], ["s06-bakery", S06], ["s07-rules", S07],
  ["s08-language", S08], ["s09-shadow", S09], ["s10-metro", S10], ["s11-market", S11], ["s12-rival", S12], ["s13-eyebrow", S13], ["s14-winter", S14],
  ["s15-collapse", S15], ["s16-alarm", S16], ["s17-guard", S17], ["s18-return", S18], ["s19-leader", S19], ["s20-real", S20], ["s21-home", S21],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let day = 1;
  let temp = -20;
  let from = 0;
  for (const [id] of ORDER) {
    if (f < SC[id].from) break;
    const m = META[id];
    if (m.day !== day) from = SC[id].from;
    day = m.day;
    temp = m.temp;
  }
  const k = spring({ frame: f - from, fps, config: { damping: 9, stiffness: 200 } });
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: INK, transformOrigin: "0 50%", letterSpacing: 2, scale: `${1.25 - 0.25 * k}` }}>{`DAY ${day}`}</div>
      <div style={{ ...txt, position: "absolute", right: 56, top: BAR + 16, fontSize: 58, color: temp < 0 ? "#3E7BD6" : RED }}>{`${temp > 0 ? "+" : ""}${temp}°C`}</div>
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "FOLLOW";
const DARK_FROM = SC["s14-winter"].from;
const DARK_TO = SC["s16-alarm"].from + 40;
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
  return (
    <>
      <C t={t} d={SC[id].dur} />
    </>
  );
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
        <TitleCard word={WORD} line1="Everyone thought the dogs raised him." line2="He was leading them home." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const DogsFilm: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
