// "I Was Raised by Crocodiles for 10 Years… Everyone Thought I Was Eaten"  —  word: CARRIED
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Open-Loop Chaining script. Twist: the news footage everyone saw ("baby taken by crocodile") was cut
// short; the unseen part shows her lifting the seat out of the flood and setting it in her nest.
// All on-screen words hide inside text-free Shorts (useTextless).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Crocodile, CrocEyes, CrocProps, crocMouth, Defs, Glow } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { useTextless } from "../../components/Textless";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const CROC_FRAMES = TITLE.from + TITLE.dur;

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
const WATER = "#5F7A68";
const MUD = "#8A7458";
const SCAR = "#4E5A38";

type Cue = [number, string, number];
type Meta = { year: number; level: number; sfx?: Cue[] };
// level = river gauge 0..1 (top-right meter)
const META: Record<string, Meta> = {
  "s01-jaws": { year: 10, level: 0.5, sfx: [[0, "bellow", 0.35], [0.3, "hiss", 0.3], [0.7, "jawsnap", 0.18]] },
  "s02-wrong": { year: 10, level: 0.5, sfx: [[0.1, "jungle", 0.18], [0.8, "rewind", 0.4]] },
  "s03-flood": { year: 0, level: 1, sfx: [[0, "rain", 0.4], [0.1, "tide", 0.35], [0.55, "crash", 0.4], [0.7, "splash", 0.45]] },
  "s04-seat": { year: 0, level: 1, sfx: [[0, "rain", 0.35], [0.15, "gasp", 0.3], [0.5, "tide", 0.3]] },
  "s05-camera": { year: 0, level: 1, sfx: [[0, "rain", 0.25], [0.35, "splash", 0.4], [0.55, "jawsnap", 0.45], [0.75, "glitch", 0.35]] },
  "s06-memorial": { year: 0, level: 0.9, sfx: [[0.05, "whoosh", 0.35], [0.35, "bell", 0.25], [0.7, "jungle", 0.2]] },
  "s07-sensors": { year: 0, level: 0.8, sfx: [[0.1, "pop", 0.3], [0.45, "crunch", 0.4], [0.75, "pop", 0.3]] },
  "s08-carry": { year: 0, level: 0.8, sfx: [[0.1, "chirp", 0.25], [0.45, "splash", 0.3], [0.75, "warm", 0.25]] },
  "s09-feed": { year: 0, level: 0.7, sfx: [[0.1, "jawsnap", 0.2], [0.3, "flies", 0.2], [0.6, "chomp", 0.3]] },
  "s10-scraps": { year: 2, level: 0.6, sfx: [[0.1, "chomp", 0.35], [0.3, "rip", 0.3], [0.65, "rustle", 0.3], [0.85, "chime", 0.3]] },
  "s11-nursery": { year: 3, level: 0.75, sfx: [[0.05, "chirp", 0.3], [0.3, "pop", 0.3], [0.7, "pop", 0.3]] },
  "s12-hunters": { year: 3, level: 0.7, sfx: [[0.05, "screech", 0.35], [0.4, "splash", 0.3], [0.7, "hiss", 0.4], [0.78, "jawsnap", 0.35]] },
  "s13-swim": { year: 5, level: 0.7, sfx: [[0, "splash", 0.35], [0.1, "underwater", 0.4], [0.5, "bubbles", 0.3]] },
  "s14-reflex": { year: 5, level: 0.7, sfx: [[0.1, "heartbeat", 0.35], [0.5, "bubbles", 0.3]] },
  "s15-shadow": { year: 5, level: 0.7, sfx: [[0, "whoosh", 0.5]] },
  "s16-scar": { year: 6, level: 0.7, sfx: [[0, "bellow", 0.45], [0.5, "splash", 0.3]] },
  "s17-lunge": { year: 6, level: 0.7, sfx: [[0.1, "hiss", 0.4], [0.6, "splash", 0.4], [0.7, "gasp", 0.35]] },
  "s18-fight": { year: 6, level: 0.7, sfx: [[0.05, "jawsnap", 0.4], [0.15, "splash", 0.45], [0.3, "hit", 0.35], [0.45, "splash", 0.4], [0.75, "bellow", 0.3]] },
  "s19-drought": { year: 7, level: 0.12, sfx: [[0, "wind", 0.3], [0.4, "flies", 0.25], [0.75, "glop", 0.3]] },
  "s20-gone": { year: 7, level: 0.08, sfx: [[0, "whoosh", 0.5]] },
  "s21-dig": { year: 7, level: 0.08, sfx: [[0.3, "crunch", 0.35], [0.5, "crunch", 0.35], [0.7, "crunch", 0.35]] },
  "s22-water": { year: 7, level: 0.25, sfx: [[0.1, "drip", 0.35], [0.35, "slosh", 0.35], [0.7, "slurp", 0.3]] },
  "s23-rising": { year: 9, level: 0.85, sfx: [[0, "rain", 0.4], [0.3, "tide", 0.35]] },
  "s24-mound": { year: 9, level: 0.95, sfx: [[0, "rain", 0.3], [0.2, "glop", 0.3], [0.4, "glop", 0.3], [0.7, "hatch", 0.4], [0.8, "chirp", 0.3]] },
  "s25-hands": { year: 9, level: 0.9, sfx: [[0.1, "chirp", 0.3], [0.5, "splash", 0.25], [0.8, "warm", 0.3]] },
  "s26-drone": { year: 10, level: 0.6, sfx: [[0, "whir", 0.35], [0.6, "beep", 0.3]] },
  "s27-footage": { year: 10, level: 0.6, sfx: [[0.1, "click", 0.3], [0.5, "rewind", 0.35]] },
  "s28-truth": { year: 10, level: 0.6, sfx: [[0.1, "jawsnap", 0.3], [0.35, "splash", 0.3], [0.7, "warm", 0.35]] },
  "s29-bridge": { year: 10, level: 0.5, sfx: [[0.05, "jungle", 0.2], [0.4, "step", 0.3], [0.6, "step", 0.3]] },
  "s30-flowers": { year: 10, level: 0.5, sfx: [[0.15, "gasp", 0.35], [0.5, "warm", 0.4]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y?: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; hands?: [Pt | null, Pt | null]; eyesClosed?: boolean; walkPhase?: number; strap?: boolean; squash?: number; rot?: number; tired?: number; squat?: number };
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 0.6} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} hands={p.hands} eyesClosed={p.eyesClosed} squash={p.squash} rot={p.rot ?? (p.pose === "lie" ? -90 : undefined)} tired={p.tired} squat={p.squat} item={p.strap ? "bracelet" : null} />
);
const Person: React.FC<{ t: number; x: number; y?: number; tint: string; s?: number; facing?: 1 | -1; mouth?: number; mouthOpen?: number; hands?: [Pt | null, Pt | null]; brow?: number; hair?: boolean; pose?: Pose; walkPhase?: number; eyesClosed?: boolean }> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} scale={p.s ?? 1.0} facing={p.facing ?? 1} tint={p.tint} hair={p.hair} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} hands={p.hands} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} eyesClosed={p.eyesClosed} />
);
const Shadow: React.FC<{ t: number; x: number; y: number; s: number; k?: number }> = ({ t, x, y, s, k = 1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={y} t={t} scale={s} facing={-1} />
  </g>
);
const MUM = "#E7A9C0";
const RANGER = "#B9A27E";
const RESCUE = "#E58B4E";
// the mother crocodile and Scar
const Mother: React.FC<Omit<CrocProps, "fill">> = (p) => <Crocodile {...p} />;
const Scar: React.FC<Omit<CrocProps, "fill" | "scar">> = (p) => <Crocodile {...p} fill={SCAR} scar />;
const Baby: React.FC<{ t: number; x: number; y: number; s?: number; cry?: number }> = ({ t, x, y, s = 1, cry = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Character x={0} y={0} t={t} scale={0.32} pose="lie" rot={-90} brow={cry ? 1 : 0} mouth={cry ? -0.5 : 0.3} mouthOpen={cry ? 0.5 + 0.3 * Math.sin(t * 0.6) : 0} />
    {cry
      ? [0, 1, 2].map((i) => <path key={i} d={`M ${-80 - i * 14} ${-60 - i * 10} q -10 -10 -20 -6`} stroke={INK} strokeWidth={3} fill="none" opacity={0.5 + 0.5 * Math.sin(t * 0.5 + i)} />)
      : null}
  </g>
);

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
// centred shots are clamped so the frame never shows past the scene's edges
const Cam: React.FC<{ k?: number; ox?: number; oy?: number; dx?: number; dy?: number; center?: boolean; children: React.ReactNode }> = ({ k = 1, ox: ox0 = 960, oy: oy0 = 540, dx = 0, dy = 0, center = false, children }) => {
  const ox = center && k >= 1 ? Math.min(Math.max(ox0, 960 / k), W - 960 / k) : ox0;
  const oy = center && k >= 1 ? Math.min(Math.max(oy0, 540 / k), H - 540 / k) : oy0;
  return (
  <g transform={`translate(${dx + (center ? 960 - ox : 0)} ${dy + (center ? 540 - oy : 0)}) translate(${ox} ${oy}) scale(${k}) translate(${-ox} ${-oy})`}>{children}</g>
  );
};
const Label: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; opacity?: number; rot?: number }> = ({ x, y, text, size = 48, fill = INK, anchor = "middle", opacity = 1, rot = 0 }) => {
  const off = useTextless();
  if (off) return null;
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily="Caveat" fontWeight={700} fontSize={size} fill={fill} stroke={fill === INK || fill === RED || fill === VIOLET ? PAPER : INK} strokeWidth={9} paintOrder="stroke" opacity={opacity} transform={`rotate(${rot} ${x} ${y})`}>
      {text}
    </text>
  );
};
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
  const off = useTextless();
  if (off) return null;
  const cx = Math.min(Math.max(x, 520), 1400);
  return (
    <div style={{ position: "absolute", left: cx - 500, width: 1000, top: y, textAlign: "center", fontFamily: st.font, fontWeight: 600, fontSize: size, color: VIOLET, WebkitTextStroke: "10px #F3EEE3", paintOrder: "stroke fill", opacity: ip(f, [from, from + 10, from + dur - 10, from + dur], [0, 1, 1, 0]) }}>
      {text}
    </div>
  );
};
const Shots: React.FC<{ t: number; shots: [number, React.ReactNode][] }> = ({ t, shots }) => {
  let cur = shots[0][1];
  for (const [from, el] of shots) if (t >= from) cur = el;
  return <>{cur}</>;
};
const WhiteFlash: React.FC<{ k: number }> = ({ k }) => (k > 0 ? <rect width={W} height={H} fill="#FFFFFF" opacity={k} /> : null);

// ---------------- scenery ----------------
type Sky = "day" | "dusk" | "night" | "storm" | "dawn";
const SKY: Record<Sky, [string, string]> = {
  day: ["#CFE3E0", "#EEE6C8"],
  dusk: ["#E7B58C", "#F2D7A8"],
  night: ["#1E2A3A", "#2E3E4E"],
  storm: ["#4A5560", "#6B7680"],
  dawn: ["#F2C7A0", "#F6E3C4"],
};
const Rain: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => (
  <g opacity={0.6 * k}>
    {Array.from({ length: 90 }, (_, i) => {
      const x = (i * 211 + t * 9) % (W + 200) - 100;
      const y = (i * 137 + t * 38) % (H + 100) - 50;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 34} stroke="#DDE7F0" strokeWidth={2.5} />;
    })}
  </g>
);
// mangrove trees: arching roots + a round canopy
const Mangrove: React.FC<{ x: number; y: number; s?: number; dark?: boolean }> = ({ x, y, s = 1, dark = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#rough)">
    {[-70, -35, 0, 35, 70].map((rx, i) => (
      <path key={i} d={`M ${rx} 0 Q ${rx * 0.6} -60 0 -110`} stroke={INK} strokeWidth={6} fill="none" />
    ))}
    <path d="M -10 -100 L -16 -230 L 16 -230 L 10 -100 Z" fill="#7A6450" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-280} rx={150} ry={90} fill={dark ? "#36503C" : "#5E8A5A"} stroke={INK} strokeWidth={4} />
    <ellipse cx={-70} cy={-250} rx={80} ry={50} fill={dark ? "#2E4433" : "#527C4E"} stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={-280} rx={150} ry={90} fill="url(#hatchLight)" opacity={0.5} />
  </g>
);
// the river: sky, far bank with mangroves, mudbank (left), water from waterY down
const River: React.FC<{ t: number; sky?: Sky; waterY?: number; bank?: number; trees?: boolean; dry?: number }> = ({ t, sky = "day", waterY = 760, bank = 700, trees = true, dry = 0 }) => {
  const [a, b] = SKY[sky];
  const dark = sky === "night" || sky === "storm";
  return (
    <g>
      <defs>
        <linearGradient id={`sky-${sky}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#sky-${sky})`} />
      {sky === "night" ? Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 397) % W} cy={(i * 131) % 420 + 70} r={1.8 + (i % 3)} fill="#F3EEE3" opacity={0.7} />) : null}
      {/* far bank */}
      <path d={`M 0 ${waterY - 40} Q 480 ${waterY - 80} 960 ${waterY - 50} T 1920 ${waterY - 60} L 1920 ${waterY + 10} L 0 ${waterY + 10} Z`} fill={dark ? "#3A4A3A" : "#7C9A6A"} stroke={INK} strokeWidth={3} filter="url(#rough)" />
      {trees ? [120, 520, 980, 1380, 1780].map((mx, i) => <Mangrove key={i} x={mx} y={waterY - 40} s={0.8 + (i % 2) * 0.2} dark={dark} />) : null}
      {/* water */}
      <rect x={0} y={waterY} width={W} height={H - waterY} fill={dry > 0.5 ? "#9C8668" : dark ? "#33483F" : WATER} />
      {dry < 0.5
        ? Array.from({ length: 16 }, (_, i) => {
            const x = ((i * 263 + t * 2) % (W + 200)) - 100;
            const y = waterY + 20 + ((i * 53) % Math.max(40, H - waterY - 40));
            return <path key={i} d={`M ${x} ${y} q 30 -8 60 0`} stroke="#DDE7E0" strokeWidth={3} fill="none" opacity={0.5} />;
          })
        : null}
      {/* mudbank on the left */}
      <path d={`M 0 ${bank} Q 300 ${bank - 20} 640 ${bank + 30} Q 760 ${bank + 60} 820 ${H} L 0 ${H} Z`} fill={MUD} stroke={INK} strokeWidth={4} filter="url(#rough)" />
      <path d={`M 0 ${bank} Q 300 ${bank - 20} 640 ${bank + 30} Q 760 ${bank + 60} 820 ${H} L 0 ${H} Z`} fill="url(#hatchLight)" opacity={0.35} />
      {dark ? <rect width={W} height={H} fill="#0E1626" opacity={0.25} /> : null}
    </g>
  );
};
// a mud nest mound with optional eggs (wiggle = about to hatch)
const NestMound: React.FC<{ x: number; y: number; s?: number; eggs?: number; wiggle?: number; t: number }> = ({ x, y, s = 1, eggs = 0, wiggle = 0, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#rough)">
    <path d="M -200 0 Q -120 -120 0 -130 Q 120 -120 200 0 Z" fill="#7A6247" stroke={INK} strokeWidth={4} />
    {[-120, -60, 0, 60, 120].map((lx, i) => (
      <path key={i} d={`M ${lx - 30} ${-60 - (i % 2) * 30} q 30 -20 60 0`} stroke="#4E6B40" strokeWidth={6} fill="none" />
    ))}
    {Array.from({ length: eggs }, (_, i) => {
      const ex = -90 + i * 45;
      const w = wiggle * Math.sin(t * 1.1 + i * 2) * 8;
      return <ellipse key={i} cx={ex} cy={-118} rx={20} ry={26} fill="#F6F0E0" stroke={INK} strokeWidth={3} transform={`rotate(${w} ${ex} -100)`} />;
    })}
  </g>
);
const BabySeat: React.FC<{ x: number; y: number; s?: number; rot?: number; baby?: boolean; t: number; cry?: number }> = ({ x, y, s = 1, rot = 0, baby = true, t, cry = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <g filter="url(#rough)">
      <path d="M -80 0 Q -90 -70 -40 -100 L 70 -60 Q 90 -20 70 0 Z" fill="#5C6B80" stroke={INK} strokeWidth={4} />
      <path d="M -95 10 Q 0 40 95 10" stroke={INK} strokeWidth={6} fill="none" />
    </g>
    {baby ? <Baby t={t} x={-10} y={-20} s={0.9} cry={cry} /> : null}
    <path d="M -50 -70 L 40 -14" stroke={RED} strokeWidth={9} strokeLinecap="round" />
  </g>
);
const Bridge: React.FC<{ t: number; y?: number; memorial?: boolean; flowers?: boolean }> = ({ t, y = 420, memorial = false, flowers = false }) => (
  <g filter="url(#rough)">
    <rect x={-20} y={y} width={W + 40} height={50} fill="#BDB6A6" stroke={INK} strokeWidth={4} />
    <rect x={-20} y={y - 30} width={W + 40} height={14} fill="#A39C8C" stroke={INK} strokeWidth={3} />
    {Array.from({ length: 20 }, (_, i) => <line key={i} x1={i * 100} y1={y - 30} x2={i * 100} y2={y} stroke={INK} strokeWidth={4} />)}
    {[400, 1100, 1700].map((px) => (
      <rect key={px} x={px - 40} y={y + 50} width={80} height={GROUND - y} fill="#ABA494" stroke={INK} strokeWidth={4} />
    ))}
    {memorial ? (
      <g>
        <rect x={180} y={GROUND - 150} width={150} height={150} fill="#9D998F" stroke={INK} strokeWidth={4} />
        <rect x={200} y={GROUND - 130} width={110} height={70} fill="#C2BDB0" stroke={INK} strokeWidth={3} />
        {flowers ? [0, 1, 2, 3].map((i) => <circle key={i} cx={205 + i * 32} cy={GROUND - 6} r={12} fill={[RED, YEL, "#F2A6C4", RED][i]} stroke={INK} strokeWidth={2} />) : null}
      </g>
    ) : null}
  </g>
);
const CarSide: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter="url(#rough)">
    <path d="M -150 0 L -150 -50 L -90 -60 L -50 -110 L 70 -110 L 110 -60 L 150 -50 L 150 0 Z" fill="#B8C9D8" stroke={INK} strokeWidth={5} />
    <path d="M -40 -100 L 60 -100 L 90 -62 L -70 -62 Z" fill="#E4EEF2" stroke={INK} strokeWidth={4} />
    <circle cx={-90} cy={0} r={30} fill="#3E3A36" stroke={INK} strokeWidth={4} />
    <circle cx={90} cy={0} r={30} fill="#3E3A36" stroke={INK} strokeWidth={4} />
  </g>
);
// a TV frame; children are drawn inside (clipped to the screen)
const TV: React.FC<{ id: string; t: number; children: React.ReactNode; live?: boolean; staticK?: number }> = ({ id, t, children, live = true, staticK = 0 }) => (
  <g>
    <rect width={W} height={H} fill="#3B342C" />
    <g filter="url(#rough)">
      <rect x={260} y={110} width={1400} height={850} rx={40} fill="#2A2522" stroke={INK} strokeWidth={6} />
    </g>
    <defs>
      <clipPath id={`tv-${id}`}>
        <rect x={320} y={160} width={1280} height={720} rx={20} />
      </clipPath>
    </defs>
    <g clipPath={`url(#tv-${id})`}>
      <g transform="translate(320 160) scale(0.6667)">{children}</g>
      {staticK > 0 ? (
        <g opacity={staticK}>
          <rect x={320} y={160} width={1280} height={720} fill="#111" />
          {Array.from({ length: 60 }, (_, i) => (
            <rect key={i} x={320} y={160 + ((i * 53 + t * 31) % 720)} width={1280} height={4} fill="#DDD" opacity={0.15 + ((i * 7 + t) % 5) * 0.08} />
          ))}
        </g>
      ) : null}
    </g>
    {live ? (
      <g>
        <rect x={350} y={190} width={110} height={50} fill={RED} stroke={INK} strokeWidth={3} />
        <Label x={405} y={228} text="LIVE" size={40} fill={PAPER} />
      </g>
    ) : null}
  </g>
);
const Drone: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#rough)">
    <rect x={-40} y={-14} width={80} height={28} rx={10} fill="#E9E5DA" stroke={INK} strokeWidth={4} />
    {[-70, 70].map((px) => (
      <g key={px}>
        <line x1={px * 0.5} y1={-8} x2={px} y2={-20} stroke={INK} strokeWidth={5} />
        <ellipse cx={px} cy={-24} rx={34 * Math.abs(Math.cos(t * 1.7))} ry={5} fill="#BFC6CC" stroke={INK} strokeWidth={2} />
      </g>
    ))}
    <circle cx={0} cy={20} r={9} fill="#2A2A2A" />
  </g>
);
const Eagle: React.FC<{ x: number; y: number; t: number; s?: number; facing?: 1 | -1 }> = ({ x, y, t, s = 1, facing = 1 }) => {
  const w = Math.sin(t * 0.5) * 20;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`} filter="url(#rough)">
      <path d={`M 0 0 Q -60 ${-40 - w} -150 ${-20 - w} Q -80 10 0 10 Q 80 10 150 ${-20 - w} Q 60 ${-40 - w} 0 0 Z`} fill="#6B5240" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={8} rx={26} ry={34} fill="#6B5240" stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-22} r={18} fill="#F3EEE3" stroke={INK} strokeWidth={4} />
      <path d="M 10 -22 L 30 -14 L 12 -12 Z" fill={YEL} stroke={INK} strokeWidth={2} />
      <path d="M -10 40 l -8 16 M 10 40 l 8 16" stroke={INK} strokeWidth={4} />
    </g>
  );
};
const Fish: React.FC<{ x: number; y: number; s?: number; facing?: 1 | -1; fill?: string; t?: number }> = ({ x, y, s = 1, facing = 1, fill = "#A8B6B0", t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * facing} ${s}) rotate(${Math.sin(t * 0.3) * 4})`} filter="url(#rough)">
    <path d="M 60 0 Q 20 -30 -40 0 Q 20 30 60 0 Z" fill={fill} stroke={INK} strokeWidth={3} />
    <path d="M -40 0 L -70 -20 L -65 0 L -70 20 Z" fill={fill} stroke={INK} strokeWidth={3} />
    <circle cx={38} cy={-4} r={4} fill={INK} />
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
      <Label x={960} y={560} text={text} size={130} fill={PAPER} />
    </g>
  ) : null;
const Splash: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2) * (1 - k * 0.6)}>
      {[-60, -30, 0, 30, 60].map((a, i) => (
        <path key={i} d={`M 0 0 Q ${a * 1.5} ${-120 * k - (i % 2) * 40} ${a * 3} ${-60 * k}`} stroke="#E8F1F2" strokeWidth={14 - i} fill="none" strokeLinecap="round" />
      ))}
      <ellipse cx={0} cy={0} rx={160 * k + 40} ry={20} fill="#E8F1F2" opacity={0.7} />
    </g>
  ) : null;
// a cracked dry riverbed with one small pool
const DryBed: React.FC<{ t: number; pool?: number; well?: number }> = ({ t, pool = 1, well = 0 }) => (
  <g>
    <rect width={W} height={H} fill="#EAD2A4" />
    <circle cx={1580} cy={220} r={90} fill="#F7D774" />
    <Glow id="sun-dry" cx={1580} cy={220} r={320} color={ORANGE} intensity={0.6} />
    <rect x={0} y={560} width={W} height={H - 560} fill="#B89B70" />
    <g filter="url(#rough)">
      {Array.from({ length: 26 }, (_, i) => {
        const cx = (i * 331) % W;
        const cy = 600 + ((i * 173) % 440);
        return <path key={i} d={`M ${cx} ${cy} l 60 20 l 30 -40 M ${cx + 60} ${cy + 20} l 10 50`} stroke="#6E5A40" strokeWidth={4} fill="none" />;
      })}
      <ellipse cx={1150} cy={800} rx={420 * pool} ry={90 * pool} fill="#6F7A5E" stroke={INK} strokeWidth={4} />
      {well > 0 ? <ellipse cx={560} cy={880} rx={110} ry={40} fill={well > 0.5 ? "#6F8A7A" : "#5A4A36"} stroke={INK} strokeWidth={4} /> : null}
    </g>
  </g>
);

type SP = { t: number; d: number };
const CROC_GROUND = 820;

// ================= SCENES =================
// S01: frame 1 — his head between her open jaws; the jaws close... gently. He smiles.
const JawsShot: React.FC<{ t: number; jaw: number; smile?: number }> = ({ t, jaw, smile = 1 }) => {
  const [mx, my] = crocMouth(560, CROC_GROUND, 1.6, 1);
  return (
    <g>
      <River t={t} sky="dusk" waterY={780} bank={760} />
      <Mother x={560} floor={CROC_GROUND} t={t} s={1.6} jaw={jaw} />
      <Hero t={t} x={mx - 70} y={my + 40} scale={0.75} pose="lie" strap brow={-0.3} mouth={0.6 * smile} />
    </g>
  );
};
const mxS = crocMouth(560, CROC_GROUND, 1.6, 1)[0];
const S01: React.FC<SP> = ({ t, d }) => {
  const jaw = ip(t, [0, 60, 150, 200], [0.75, 0.75, 0.35, 0.3]);
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [0, <Cam k={ip(t, [0, 70], [1.0, 1.1])} ox={1100} oy={620}><JawsShot t={t} jaw={jaw} /></Cam>],
          [70, <Cam k={ip(t, [70, 140], [2.2, 2.35])} ox={1180} oy={640} center><JawsShot t={t} jaw={jaw} /></Cam>],
          [140, <Cam k={ip(t, [140, d], [2.9, 3.1])} ox={mxS - 180} oy={720} center><JawsShot t={t} jaw={jaw} /></Cam>],
        ]}
      />
      <Pop t={t} from={20} x={760} y={260} text="STRONGEST BITE EVER MEASURED" size={70} fill={YEL} until={135} />
      <Pop t={t} from={150} x={960} y={250} text="not scared?!" size={80} fill={YEL} />
    </Svg>
  );
};

// S02: the town on the bridge, the memorial — "everyone was wrong" — rewind
const S02: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Cam k={ip(t, [0, d], [1.15, 1.0])} ox={700} oy={560}>
      <River t={t} sky="day" waterY={800} bank={800} />
      <Bridge t={t} memorial flowers />
      {[700, 820, 940, 1060, 1180, 1300].map((px, i) => (
        <Person key={i} t={t} x={px} y={420} s={0.6} tint={["#B8C4CF", "#C9B7E0", "#D9C49A", "#A9C9A4", "#E3B5A4", "#B5D3E3"][i]} brow={0.6} mouth={-0.3} mouthOpen={0.3} hands={i % 2 ? [null, [px + 40, 340]] : undefined} />
      ))}
      <CrocEyes x={1250} y={900} t={t} s={1.6} />
    </Cam>
    <Pop t={t} from={15} x={960} y={250} text="THE WHOLE TOWN WATCHED" size={70} fill={INK} until={100} />
    <Pop t={t} from={100} x={960} y={250} text="EVERYONE WAS WRONG" size={84} fill={RED} />
    <Rewind t={t} k={ip(t, [d - 40, d - 32, d - 4, d], [0, 1, 1, 0])} text="◀◀ 10 YEARS EARLIER" />
  </Svg>
);

// S03: the flood night — a car slides off the bridge
const S03: React.FC<SP> = ({ t, d }) => {
  const slide = d * 0.5;
  const cx = ip(t, [0, slide], [300, 900], ease);
  const fall = ip(t, [slide, slide + 40], [0, 1], Easing.in(Easing.quad));
  const splashK = ip(t, [slide + 38, slide + 70], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.0, 1.12])} ox={960} oy={540}>
        <River t={t} sky="storm" waterY={620} bank={1000} />
        <Bridge t={t} y={380} />
        <CarSide x={cx + fall * 120} y={380 - 2 + fall * 360} rot={fall * 70} s={0.9} />
        <Splash x={1020} y={640} k={splashK} s={1.4} />
        <Rain t={t} />
      </Cam>
      <Pop t={t} from={10} x={420} y={250} text="WET SEASON" size={70} fill={PAPER} />
      <Pop t={t} from={slide - 20} x={1400} y={250} text="a baby in the back" size={64} fill={YEL} />
    </Svg>
  );
};

// S04: parents pulled out; the baby seat spins away downstream
const S04: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.42;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={1.05} ox={760} oy={600}>
              <River t={t} sky="storm" waterY={700} bank={680} />
              <Person t={t} x={300} y={720} tint={RESCUE} s={0.85} hands={[null, [430, 640]]} brow={0.6} mouth={-0.2} />
              <Person t={t} x={470} y={740} tint={MUM} hair s={0.8} facing={-1} brow={1} mouth={-0.6} mouthOpen={0.6} hands={[[560, 600], null]} />
              <Person t={t} x={620} y={740} tint="#9DB7D8" s={0.85} facing={-1} brow={1} mouth={-0.5} mouthOpen={0.4} hands={[[700, 600], null]} />
              <Rain t={t} />
              <Pop t={t} from={20} x={460} y={320} text="parents: SAFE" size={60} fill={YEL} />
            </Cam>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.6, 1.8])} ox={ip(t, [c2, d], [700, 1300])} oy={720} center>
              <River t={t} sky="storm" waterY={700} bank={1100} />
              <BabySeat x={ip(t, [c2, d], [600, 1400])} y={740 + Math.sin(t * 0.2) * 10} rot={(t - c2) * 4} s={0.9} t={t} cry={1} />
              <Rain t={t} />
              <Pop t={t} from={c2 + 20} x={ip(t, [c2, d], [700, 1300])} y={520} text="the baby seat: NOT" size={56} fill={RED} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S05: the news camera — her jaws close on the seat — the picture cuts out
const NewsShot: React.FC<{ t: number; t0: number; extended?: boolean }> = ({ t, t0, extended = false }) => {
  const k = t - t0;
  const rise = ip(k, [20, 60], [0, 1], ease);
  const jaw = ip(k, [40, 70, 90], [0, 0.9, 0.25]);
  const lift = extended ? ip(k, [100, 160], [0, 1], ease) : 0;
  const swim = extended ? ip(k, [160, 230], [0, 1], ease) : 0;
  const crocX = 760 + swim * -420;
  const crocY = 760 - rise * 40 - lift * 20;
  const [mx, my] = crocMouth(crocX, crocY, 1.1, 1);
  const seatFree = !extended || k < 230;
  const down = extended && k >= 230;
  return (
    <g>
      <River t={t} sky="storm" waterY={700} bank={extended ? 760 : 1100} />
      {extended ? <NestMound x={330} y={790} s={0.8} t={t} /> : null}
      <g opacity={rise}>
        <Mother x={crocX} floor={crocY} t={t} s={1.1} jaw={jaw} pose="swim" lift={lift * 14} />
      </g>
      {seatFree ? <BabySeat x={k < 70 ? ip(k, [0, 70], [1500, mx + 40]) : mx + 40} y={k < 70 ? 730 : my - 10 - lift * 40} rot={k < 70 ? k * 4 : -10} s={0.8} t={t} cry={1} /> : null}
      {down ? <BabySeat x={340} y={680} rot={0} s={0.8} t={t} cry={0} /> : null}
      <rect x={0} y={700} width={W} height={60 + (1 - rise) * 40} fill={WATER} opacity={extended && lift > 0.5 ? 0 : 0.6} />
      <Rain t={t} k={0.7} />
    </g>
  );
};
const S05: React.FC<SP> = ({ t, d }) => {
  const cut = d * 0.72;
  return (
    <Svg t={t}>
      <TV id="s05" t={t} staticK={ip(t, [cut, cut + 6], [0, 1])}>
        <NewsShot t={t} t0={0} />
      </TV>
      <Pop t={t} from={20} x={960} y={1010} text="5 METRES" size={56} fill={YEL} until={cut} />
      <Pop t={t} from={cut + 10} x={960} y={540} text="SIGNAL LOST" size={90} fill={PAPER} />
    </Svg>
  );
};

// S06: the headline, the memorial — and three km downstream the baby is still crying
const S06: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.35;
  const c3 = d * 0.62;
  const spin = ip(t, [0, 30], [720, 0], Easing.out(Easing.quad));
  const sc = ip(t, [0, 30], [0.1, 1], Easing.out(Easing.quad));
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <g>
              <rect width={W} height={H} fill="#3B342C" />
              <g transform={`translate(960 540) rotate(${spin}) scale(${sc}) translate(-960 -540)`}>
                <g filter="url(#rough)">
                  <rect x={430} y={190} width={1060} height={700} fill="#EADFC6" stroke={INK} strokeWidth={6} />
                  <rect x={470} y={380} width={420} height={300} fill="#5F7A68" stroke={INK} strokeWidth={4} />
                  {Array.from({ length: 8 }, (_, i) => <line key={i} x1={930} y1={400 + i * 36} x2={1450 - (i % 3) * 50} y2={400 + i * 36} stroke="#9A8F7A" strokeWidth={6} />)}
                </g>
                <g transform="translate(680 600) scale(0.5)">
                  <Mother x={0} floor={0} t={t} s={1} jaw={0.6} />
                </g>
                <Label x={960} y={300} text="BABY TAKEN BY CROCODILE" size={78} fill={INK} />
              </g>
            </g>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, c3], [1.3, 1.4])} ox={300} oy={700} center>
              <River t={t} sky="day" waterY={800} bank={800} />
              <Bridge t={t} memorial flowers />
              <Pop t={t} from={c2 + 15} x={300} y={560} text="IN MEMORY" size={52} fill={INK} />
            </Cam>,
          ],
          [
            c3,
            <Cam k={ip(t, [c3, d], [1.5, 1.65])} ox={420} oy={720} center>
              <River t={t} sky="dusk" waterY={780} bank={740} />
              <NestMound x={300} y={760} s={0.8} t={t} />
              <BabySeat x={420} y={770} s={0.9} t={t} cry={1} />
              <Mother x={900} floor={830} t={t} s={0.9} facing={-1} />
              <Pop t={t} from={c3 + 15} x={420} y={520} text="3 KM DOWNSTREAM" size={58} fill={RED} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S07: jaw sensors — crush a turtle shell, hold an egg
const S07: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.45;
  return (
    <Svg t={t}>
      <Card>
        <g transform="translate(-120 120)">
          <Mother x={700} floor={600} t={t} s={1.5} jaw={t < c2 ? ip(t, [c2 - 40, c2 - 10], [0.5, 0.05]) : 0.25} />
        </g>
        {Array.from({ length: 26 }, (_, i) => {
          const px = 900 + (i % 13) * 38;
          const py = 610 + Math.floor(i / 13) * 34 + (i % 13) * 2;
          return <circle key={i} cx={px} cy={py} r={6} fill={YEL} stroke={INK} strokeWidth={2} opacity={ip(t, [10 + i * 2, 20 + i * 2], [0, 1])} />;
        })}
        {t < c2 ? (
          <g transform={`translate(1320 ${640}) scale(${t > c2 - 12 ? 1.2 : 1})`} filter="url(#rough)">
            <ellipse cx={0} cy={0} rx={60} ry={36} fill="#7E8E5A" stroke={INK} strokeWidth={4} />
            {t > c2 - 12 ? <path d="M -40 -20 l 20 20 l -10 20 M 20 -30 l -10 30 l 20 10" stroke={INK} strokeWidth={4} fill="none" /> : null}
          </g>
        ) : (
          <ellipse cx={1330} cy={640} rx={26} ry={34} fill="#F6F0E0" stroke={INK} strokeWidth={4} />
        )}
        <Pop t={t} from={20} x={960} y={250} text="thousands of tiny SENSORS" size={66} fill={RED} />
        <Pop t={t} from={60} x={960} y={330} text="more sensitive than your fingertips" size={50} fill={INK} />
        <Pop t={t} from={c2 - 12} x={1330} y={530} text="CRUNCH" size={56} fill={RED} until={c2 + 20} />
        <Pop t={t} from={c2 + 20} x={1330} y={530} text="not a crack" size={52} fill="#2E8B57" />
      </Card>
    </Svg>
  );
};

// S08: she carries her babies to the water in her mouth — and the crying baby
const S08: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.5;
  const x = ip(t, [0, c2], [380, 980], ease);
  const [mx, my] = crocMouth(x, CROC_GROUND, 1.1, 1);
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={1.15} ox={900} oy={640}>
              <River t={t} sky="day" waterY={800} bank={760} />
              <Mother x={x} floor={CROC_GROUND} t={t} s={1.1} jaw={0.3} pose="crawl" />
              {[0, 1, 2].map((i) => (
                <Crocodile key={i} x={mx - 40 + i * 30} floor={my + 6 - i * 4} t={t} s={0.12} baby />
              ))}
              <Pop t={t} from={20} x={900} y={300} text="EVERY YEAR" size={64} fill={INK} />
            </Cam>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.7, 1.85])} ox={560} oy={700} center>
              <River t={t} sky="dusk" waterY={780} bank={740} />
              <NestMound x={300} y={770} s={0.8} t={t} />
              <BabySeat x={520} y={770} s={0.9} t={t} cry={1} />
              {[0, 1, 2, 3].map((i) => <Crocodile key={i} x={640 + i * 50} floor={780 + (i % 2) * 8} t={t} s={0.12} baby facing={-1} jaw={Math.sin(t * 0.4 + i) > 0.6 ? 0.6 : 0} />)}
              <Pop t={t} from={c2 + 30} x={560} y={520} text="crying like a HATCHLING" size={58} fill={RED} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S09: hatchlings hunt from day one; the human baby can't
const S09: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Cam k={ip(t, [0, d], [1.4, 1.55])} ox={760} oy={720} center>
      <River t={t} sky="day" waterY={800} bank={760} />
      {[0, 1, 2, 3, 4].map((i) => {
        const snap = Math.floor((t + i * 9) / 24) % 2 === 0;
        return <Crocodile key={i} x={780 + i * 80} floor={800 + (i % 2) * 10} t={t} s={0.14} baby jaw={snap ? 0.8 : 0} lift={snap ? 12 : 0} />;
      })}
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={820 + i * 90 + Math.sin(t * 0.3 + i) * 20} cy={720 + Math.cos(t * 0.4 + i) * 20} r={5} fill={INK} />
      ))}
      <Baby t={t} x={470} y={760} s={1.2} cry={1} />
      <Pop t={t} from={15} x={900} y={520} text="hunting from DAY 1" size={56} fill={INK} />
      <Pop t={t} from={d * 0.55} x={520} y={640} text="can't hunt ANYTHING" size={56} fill={RED} />
    </Cam>
  </Svg>
);

// S10: she tears, drops scraps; year two he lives on leftovers; finds the red strap in her nest
const S10: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.5;
  const tie = c2 + 110;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, c2], [1.3, 1.4])} ox={900} oy={720} center>
              <River t={t} sky="day" waterY={800} bank={760} />
              <Mother x={1000} floor={CROC_GROUND} t={t} s={1.0} facing={-1} jaw={Math.sin(t * 0.25) > 0 ? 0.6 : 0.1} lift={10} />
              <Fish x={ip(t, [20, 60], [640, 600])} y={ip(t, [20, 60], [700, 810])} s={0.6} />
              <Hero t={t} x={480} scale={0.35} pose={t > 60 ? "squat" : "idle"} brow={-0.2} mouth={0.6} hands={t > 60 ? [null, [560, 800]] : undefined} />
              <Pop t={t} from={15} x={1000} y={540} text="crocodiles CAN'T CHEW" size={58} fill={RED} />
            </Cam>,
          ],
          [
            c2,
            <Cam k={ip(t, [c2, d], [1.7, 1.85])} ox={420} oy={720} center>
              <River t={t} sky="dusk" waterY={800} bank={760} />
              <NestMound x={300} y={780} s={0.8} t={t} />
              <Hero t={t} x={470} scale={0.4} strap={t > tie} brow={t > c2 + 60 ? 0.6 : 0} mouth={0.3} mouthOpen={t > c2 + 50 && t < c2 + 90 ? 0.5 : 0} hands={t < tie ? [null, [400, 690]] : undefined} />
              {t < tie ? <path d="M 360 690 Q 400 660 440 700" stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" /> : null}
              <Pop t={t} from={c2 + 50} x={420} y={520} text="from his old car seat" size={52} fill={RED} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S11: fifty hatchlings — a crocodile nursery — 1 in 100 survive
const S11: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Cam k={ip(t, [0, d], [1.0, 1.15])} ox={760} oy={740}>
      <River t={t} sky="day" waterY={800} bank={760} />
      <Mother x={1450} floor={CROC_GROUND + 10} t={t} s={1.0} facing={-1} />
      {Array.from({ length: 26 }, (_, i) => (
        <Crocodile key={i} x={300 + (i % 9) * 90 + (Math.floor(i / 9) % 2) * 40} floor={790 + Math.floor(i / 9) * 50} t={t} s={0.11} baby facing={i % 3 ? 1 : -1} pose={i % 4 ? "still" : "crawl"} phase={i} />
      ))}
      <Hero t={t} x={720} y={GROUND - 10} scale={0.42} strap brow={-0.3} mouth={0.7} />
    </Cam>
    <Pop t={t} from={15} x={960} y={250} text="50 HATCHLINGS" size={80} fill={INK} />
    <Pop t={t} from={d * 0.6} x={960} y={350} text="1 in 100 grows up" size={66} fill={RED} />
  </Svg>
);

// S12: an eagle dives — she rears up, jaws open — it flees
const S12: React.FC<SP> = ({ t, d }) => {
  const flee = ip(t, [d * 0.62, d], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.0, 1.1])} ox={900} oy={600}>
        <River t={t} sky="day" waterY={800} bank={760} />
        {Array.from({ length: 6 }, (_, i) => <Crocodile key={i} x={500 + i * 80} floor={800 + (i % 2) * 10} t={t} s={0.11} baby />)}
        <Hero t={t} x={360} scale={0.42} strap brow={1} mouth={-0.5} mouthOpen={0.4} />
        <Fish x={1500 + Math.sin(t * 0.2) * 30} y={900} s={1.3} facing={-1} fill="#7F8F88" t={t} />
        <Mother x={1100} floor={CROC_GROUND + 10} t={t} s={1.1} facing={-1} jaw={ip(t, [d * 0.5, d * 0.6], [0, 1])} lift={ip(t, [d * 0.5, d * 0.6], [0, 20])} />
        <Eagle x={ip(t, [0, d * 0.55], [1700, 760]) + flee * 900} y={ip(t, [0, d * 0.55], [150, 600]) - flee * 500} t={t} s={0.9} facing={-1} />
      </Cam>
      <Pop t={t} from={10} x={500} y={250} text="EAGLES" size={60} fill={RED} until={d * 0.45} />
      <Pop t={t} from={40} x={1500} y={760} text="big fish" size={52} fill={RED} until={d * 0.45} />
      <Pop t={t} from={d * 0.6} x={1000} y={300} text="ONLY HER" size={84} fill={YEL} />
    </Svg>
  );
};

// S13: underwater — he swims before he talks, with the crocodiles
const S13: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <rect width={W} height={H} fill="#4E6B5E" />
    <rect width={W} height={200} fill="#CFE3E0" />
    <path d={`M 0 200 ${Array.from({ length: 20 }, (_, i) => `Q ${i * 100 + 50} ${200 + (i % 2 ? 10 : -10) + Math.sin(t * 0.2 + i) * 4} ${i * 100 + 100} 200`).join(" ")}`} stroke="#E8F1F2" strokeWidth={5} fill="none" />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M ${(i * 180 + t * 3) % W} 200 L ${(i * 180 + t * 3) % W - 160} 1080`} stroke="#E8F1F2" strokeWidth={30} opacity={0.06} />
    ))}
    <Cam k={ip(t, [0, d], [1.0, 1.1])} ox={960} oy={600}>
      <Mother x={ip(t, [0, d], [500, 1100])} floor={720} t={t} s={1.1} pose="swim" />
      <Hero t={t} x={ip(t, [0, d], [700, 1300])} y={560} scale={0.5} strap pose="lie" rot={-80} brow={-0.3} mouth={0.2} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={ip(t, [0, d], [760, 1360]) + Math.sin(t * 0.3 + i) * 10} cy={500 - ((t * 3 + i * 40) % 260)} r={6 + (i % 3) * 2} fill="none" stroke="#E8F1F2" strokeWidth={3} />
      ))}
    </Cam>
    <Pop t={t} from={20} x={960} y={330} text="AGE 5" size={70} fill={PAPER} />
    <Pop t={t} from={d * 0.4} x={960} y={420} text="crocodiles: 1+ HOUR underwater" size={56} fill={YEL} />
  </Svg>
);

// S14: the diving reflex — heart rate slows; babies hold their breath by instinct
const S14: React.FC<SP> = ({ t, d }) => {
  const slow = ip(t, [60, 160], [0, 1]);
  const bpm = Math.round(90 - slow * 30);
  return (
    <Svg t={t}>
      <Card>
        <rect x={260} y={560} width={560} height={250} fill="#7FA8B8" stroke={INK} strokeWidth={5} filter="url(#rough)" />
        <Hero t={t} x={540} y={ip(t, [20, 60], [560, 700])} scale={0.6} brow={0} mouth={0} eyesClosed={t > 50} />
        <path
          d={`M 1000 520 ${Array.from({ length: 30 }, (_, i) => {
            const x = 1000 + i * 25;
            const beat = (i % Math.round(4 + slow * 4)) === 0;
            return `L ${x} 520 ${beat ? `L ${x + 6} 440 L ${x + 12} 580 L ${x + 18} 520` : ""}`;
          }).join(" ")}`}
          stroke={RED}
          strokeWidth={6}
          fill="none"
          opacity={ip(t, [20, 40], [0, 1])}
        />
        <Label x={1370} y={680} text={`${bpm} BPM`} size={70} fill={RED} />
        <Pop t={t} from={15} x={960} y={250} text="the DIVING REFLEX" size={76} fill={INK} />
        <Pop t={t} from={d * 0.55} x={960} y={360} text="newborns hold their breath by instinct" size={50} fill="#2E8B57" />
      </Card>
    </Svg>
  );
};

// S15: the Shadow on the bank
const S15: React.FC<SP> = ({ t, d }) => {
  const sh = ip(t, [0, 12], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.1, 1.2])} ox={760} oy={620}>
        <River t={t} sky="dusk" waterY={800} bank={760} />
        {Array.from({ length: 5 }, (_, i) => <Crocodile key={i} x={1000 + i * 120} floor={800 + (i % 2) * 10} t={t} s={0.12} baby />)}
        <Hero t={t} x={760} scale={0.5} strap brow={0.9} mouth={-0.4} />
        <Shadow t={t} x={430} y={GROUND - 40} s={1.1 * sh} k={sh} />
      </Cam>
      <SText text="You're not one of them. You're food." from={0} dur={57} x={1150} y={190} />
    </Svg>
  );
};

// S16: Scar arrives — six metres, a tonne
const S16: React.FC<SP> = ({ t, d }) => {
  const up = ip(t, [10, 90], [0, 1], ease);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.0, 1.12])} ox={1100} oy={700}>
        <River t={t} sky="dusk" waterY={760} bank={760} />
        <g opacity={up}>
          <Scar x={ip(t, [0, d], [1600, 1250])} floor={850 + (1 - up) * 80} t={t} s={1.8} facing={-1} pose="swim" jaw={ip(t, [100, 130], [0, 0.4])} />
        </g>
        <rect x={0} y={860} width={W} height={220} fill={WATER} opacity={0.55} />
        <Hero t={t} x={380} scale={0.5} strap brow={1} mouth={-0.6} mouthOpen={0.4} />
      </Cam>
      <Pop t={t} from={20} x={1200} y={250} text="SCAR" size={110} fill={RED} />
      <Pop t={t} from={80} x={1200} y={350} text="6 METRES · 1 TONNE" size={60} fill={INK} />
    </Svg>
  );
};

// S17: big males eat smaller crocodiles — he lunges at the boy
const S17: React.FC<SP> = ({ t, d }) => {
  const lunge = ip(t, [d * 0.6, d * 0.72], [0, 1], Easing.out(Easing.quad));
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [0, <Cam k={1.1} ox={900} oy={680}><River t={t} sky="dusk" waterY={780} bank={760} /><Scar x={1300} floor={CROC_GROUND} t={t} s={1.3} facing={-1} jaw={0.2} /><Crocodile x={1000} floor={CROC_GROUND} t={t} s={0.3} facing={-1} pose="crawl" /><Hero t={t} x={420} scale={0.5} strap brow={1} mouth={-0.5} /></Cam>],
          [
            d * 0.55,
            <Cam k={ip(t, [d * 0.55, d], [1.6, 1.8])} ox={700} oy={700} center>
              <River t={t} sky="dusk" waterY={780} bank={760} />
              <Scar x={1200 - lunge * 420} floor={CROC_GROUND} t={t} s={1.3} facing={-1} jaw={0.2 + lunge * 0.8} lift={lunge * 14} />
              <Hero t={t} x={420} scale={0.5} strap brow={1} mouth={-0.8} mouthOpen={0.8} pose="squat" />
              <Splash x={900} y={800} k={lunge} />
            </Cam>,
          ],
        ]}
      />
      <Pop t={t} from={15} x={960} y={250} text="big males EAT small crocodiles" size={60} fill={RED} until={d * 0.55} />
    </Svg>
  );
};

// S18: she gets there first — death roll, white water — she wins, barely
const S18: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.62;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, c2], [1.4, 1.6])} ox={960} oy={760} center>
              <River t={t} sky="dusk" waterY={760} bank={1100} />
              <Mother x={840} floor={830} t={t} s={1.2} roll={(t * 14) % 360} jaw={0.6} />
              <Scar x={1180} floor={830} t={t} s={1.3} facing={-1} roll={-(t * 11) % 360} jaw={0.5} />
              <Splash x={960} y={790} k={0.4 + 0.3 * Math.abs(Math.sin(t * 0.3))} s={2.2} />
              <Splash x={760} y={790} k={0.3 + 0.3 * Math.abs(Math.cos(t * 0.27))} s={1.4} />
              <WhiteFlash k={ip(t % 40, [0, 2, 6], [0, 0.3, 0])} />
            </Cam>,
          ],
          [
            c2,
            <Cam k={1.1} ox={900} oy={680}>
              <River t={t} sky="dusk" waterY={780} bank={760} />
              <Mother x={700} floor={CROC_GROUND} t={t} s={1.1} jaw={0.1} eyeShut={false} />
              <path d="M 640 760 l 30 20 M 700 750 l 20 26" stroke="#B84A3A" strokeWidth={6} />
              <Scar x={ip(t, [c2, d], [1300, 1900])} floor={860} t={t} s={1.2} pose="swim" />
              <Hero t={t} x={330} scale={0.5} strap brow={0.6} mouth={0} />
              <Pop t={t} from={c2 + 10} x={800} y={300} text="she wins... barely" size={66} fill={INK} />
              <Pop t={t} from={c2 + 40} x={800} y={380} text="the DRY SEASON is coming" size={56} fill={RED} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S19: the drought — one pool, forty crocodiles — she sinks into the mud
const S19: React.FC<SP> = ({ t, d }) => {
  const sink = ip(t, [d * 0.55, d * 0.9], [0, 1], ease);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.0, 1.25])} ox={760} oy={820}>
        <DryBed t={t} pool={1} />
        {Array.from({ length: 16 }, (_, i) => <CrocEyes key={i} x={850 + (i % 8) * 75} y={770 + Math.floor(i / 8) * 50} t={t} s={0.55} facing={i % 2 ? 1 : -1} />)}
        <defs>
          <clipPath id="mud-clip">
            <rect x={0} y={0} width={W} height={880} />
          </clipPath>
        </defs>
        <g clipPath="url(#mud-clip)">
          <Mother x={600} floor={880 + sink * 70} t={t} s={1.0} eyeShut={sink > 0.6} />
        </g>
        <Hero t={t} x={280} y={900} scale={0.55} strap brow={1} mouth={-0.5} tired={0.6} />
      </Cam>
      <Pop t={t} from={50} x={1150} y={300} text="40 CROCODILES · 1 POOL" size={62} fill={RED} />
    </Svg>
  );
};

// S20: the Shadow at its biggest
const S20: React.FC<SP> = ({ t, d }) => {
  const sh = ip(t, [0, 12], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.2, 1.3])} ox={700} oy={820}>
        <DryBed t={t} pool={0.8} />
        <Mother x={680} floor={950} t={t} s={1.0} eyeShut />
        <Hero t={t} x={420} y={900} scale={0.5} strap brow={1} mouth={-0.5} tired={0.8} />
        <Shadow t={t} x={1100} y={900} s={1.6 * sh} k={sh} />
      </Cam>
      <SText text="She's gone. And you're the only warm meat left." from={0} dur={d} x={560} y={150} size={60} />
    </Svg>
  );
};

// S21: she's waiting, not dying — he digs
const S21: React.FC<SP> = ({ t, d }) => {
  const dig = d * 0.55;
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.2, 1.4])} ox={620} oy={840} center>
        <DryBed t={t} pool={0.6} well={t > dig ? 0.3 : 0} />
        <Mother x={1000} floor={950} t={t} s={1.0} eyeShut={false} />
        <Hero t={t} x={520} y={900} scale={0.55} strap pose={t > dig ? "squat" : "idle"} brow={t > dig ? -0.6 : 0.2} mouth={0.1} hands={t > dig ? [[520 + Math.sin(t * 0.8) * 30, 890], [600 + Math.cos(t * 0.8) * 30, 880]] : undefined} />
        {t > dig
          ? [0, 1, 2].map((i) => {
              const k = ((t * 3 + i * 20) % 60) / 60;
              return <circle key={i} cx={560 + k * 160 * (i % 2 ? 1 : -1)} cy={880 - Math.sin(k * Math.PI) * 120} r={10} fill="#7A6247" stroke={INK} strokeWidth={2} />;
            })
          : null}
      </Cam>
      <Pop t={t} from={15} x={960} y={250} text="up to 1 YEAR without food" size={70} fill={RED} />
      <Pop t={t} from={dig} x={960} y={350} text="HE DIGS" size={90} fill={YEL} />
    </Svg>
  );
};

// S22: water under the riverbed — the whole pool survives, even Scar
const S22: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Cam k={ip(t, [0, d], [1.0, 1.1])} ox={800} oy={820}>
      <DryBed t={t} pool={ip(t, [0, d], [0.6, 0.9])} well={1} />
      <Hero t={t} x={430} y={900} scale={0.55} strap pose="squat" brow={-0.5} mouth={0.8} hands={[[520, 870], [600, 880]]} />
      <Mother x={850} floor={940} t={t} s={0.9} facing={-1} jaw={0.1} />
      <Scar x={1500} floor={900} t={t} s={1.1} facing={-1} />
      {Array.from({ length: 8 }, (_, i) => <CrocEyes key={i} x={1000 + i * 70} y={800} t={t} s={0.5} />)}
    </Cam>
    <Pop t={t} from={15} x={960} y={250} text="WATER" size={90} fill="#3E7BD6" />
    <Pop t={t} from={d * 0.7} x={1500} y={600} text="even Scar" size={58} fill={RED} />
  </Svg>
);

// S23: year nine — the flood is rising toward her nest
const S23: React.FC<SP> = ({ t, d }) => {
  const wy = ip(t, [0, d], [900, 780]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.1, 1.3])} ox={700} oy={780}>
        <River t={t} sky="storm" waterY={wy} bank={1100} />
        <path d={`M 300 ${H} L 450 700 L 950 700 L 1100 ${H} Z`} fill={MUD} stroke={INK} strokeWidth={4} filter="url(#rough)" />
        <NestMound x={700} y={705} s={0.9} t={t} />
        <rect x={0} y={wy} width={W} height={H - wy} fill="#4F6A5E" opacity={0.6} />
        <Mother x={1300} floor={wy + 30} t={t} s={0.9} facing={-1} pose="swim" />
        <Hero t={t} x={960} y={705} scale={0.65} strap brow={1} mouth={-0.4} />
        <Rain t={t} />
      </Cam>
      <Pop t={t} from={40} x={1300} y={300} text="#1 egg killer: FLOODS" size={62} fill={YEL} />
    </Svg>
  );
};

// S24: all night he packs the mound higher; at dawn the eggs chirp
const S24: React.FC<SP> = ({ t, d }) => {
  const dawn = d * 0.55;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={1.3} ox={700} oy={700} center>
              <River t={t} sky="night" waterY={800} bank={1100} />
              <path d={`M 300 ${H} L 450 700 L 950 700 L 1100 ${H} Z`} fill={MUD} stroke={INK} strokeWidth={4} filter="url(#rough)" />
              <NestMound x={700} y={705} s={ip(t, [0, dawn], [0.9, 1.05])} t={t} />
              <Hero t={t} x={950} y={705} scale={0.6} strap pose="squat" brow={-0.6} mouth={0} hands={[[880 + Math.sin(t * 0.6) * 20, 640], [900, 660]]} />
              <Rain t={t} k={0.6} />
              <Pop t={t} from={15} x={700} y={420} text="ALL NIGHT" size={64} fill={PAPER} />
            </Cam>,
          ],
          [
            dawn,
            <Cam k={ip(t, [dawn, d], [2.0, 2.2])} ox={700} oy={590} center>
              <River t={t} sky="dawn" waterY={800} bank={1100} />
              <path d={`M 300 ${H} L 450 700 L 950 700 L 1100 ${H} Z`} fill={MUD} stroke={INK} strokeWidth={4} filter="url(#rough)" />
              <NestMound x={700} y={705} s={1.05} t={t} eggs={5} wiggle={1} />
              <Pop t={t} from={dawn + 20} x={700} y={440} text="*chirp*" size={56} fill={INK} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S25: he carries the hatchlings to the water in his hands
const S25: React.FC<SP> = ({ t, d }) => {
  const x = ip(t, [0, d * 0.7], [560, 1000], ease);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.3, 1.45])} ox={900} oy={700} center>
        <River t={t} sky="dawn" waterY={800} bank={760} />
        <NestMound x={330} y={780} s={0.8} t={t} />
        <Hero t={t} x={x} scale={0.6} strap pose="walk" walkPhase={t * 0.2} brow={-0.4} mouth={0.8} hands={[[x + 60, GROUND - 150], [x + 80, GROUND - 150]]} />
        {[0, 1, 2].map((i) => <Crocodile key={i} x={x + 40 + i * 22} floor={GROUND - 145 - i * 6} t={t} s={0.09} baby facing={1} />)}
        <Mother x={1350} floor={840} t={t} s={1.0} facing={-1} jaw={0.15} />
        {Array.from({ length: 6 }, (_, i) => <Crocodile key={i} x={1060 + i * 40} floor={810 + (i % 2) * 8} t={t} s={0.09} baby pose="swim" phase={i} />)}
      </Cam>
      <Pop t={t} from={d * 0.45} x={960} y={250} text="in his HANDS" size={80} fill={INK} />
      <Pop t={t} from={d * 0.65} x={960} y={340} text="like she carried him" size={60} fill={RED} />
    </Svg>
  );
};

// S26: a ranger's drone films it — boy, red strap, fifty hatchlings
const S26: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.45;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={1.0} ox={960} oy={540}>
              <River t={t} sky="day" waterY={760} bank={760} />
              <g filter="url(#rough)">
                <path d="M 1200 820 L 1700 820 L 1650 880 L 1250 880 Z" fill="#D9D1BE" stroke={INK} strokeWidth={4} />
              </g>
              <Person t={t} x={1450} y={830} tint={RANGER} s={0.8} hair hands={[[1500, 690], [1520, 700]]} brow={0.4} />
              <Drone x={ip(t, [0, c2], [1400, 700])} y={ip(t, [0, c2], [600, 300])} t={t} s={1.1} />
            </Cam>,
          ],
          [
            c2,
            <g>
              <rect width={W} height={H} fill="#2A2A2A" />
              <g transform="translate(960 540) scale(1.0) translate(-960 -540)">
                <rect x={0} y={0} width={W} height={H} fill="#7C9A6A" />
                <rect x={0} y={560} width={W} height={520} fill={WATER} />
                <path d="M 0 0 L 1920 0 L 1920 420 Q 960 600 0 420 Z" fill={MUD} />
                <g transform="translate(900 420)">
                  <circle r={44} fill="#F4B26A" stroke={INK} strokeWidth={4} />
                  <circle cx={52} cy={30} r={10} fill={RED} stroke={INK} strokeWidth={3} />
                  {Array.from({ length: 30 }, (_, i) => (
                    <path key={i} d="M -14 0 L 14 0" stroke="#6E7D4C" strokeWidth={8} strokeLinecap="round" transform={`translate(${-300 + (i % 10) * 65} ${110 + Math.floor(i / 10) * 60}) rotate(${(i * 37) % 180})`} />
                  ))}
                </g>
              </g>
              <g stroke={PAPER} strokeWidth={4} fill="none">
                <path d="M 120 120 h 80 M 120 120 v 80 M 1800 120 h -80 M 1800 120 v 80 M 120 960 h 80 M 120 960 v -80 M 1800 960 h -80 M 1800 960 v -80" />
              </g>
              <circle cx={180} cy={190} r={14} fill={RED} opacity={Math.floor(t / 15) % 2} />
              <Label x={260} y={205} text="REC" size={44} fill={PAPER} anchor="start" />
              <circle cx={952} cy={450} r={80} fill="none" stroke={YEL} strokeWidth={6} strokeDasharray="20 12" opacity={ip(t, [c2 + 40, c2 + 50], [0, 1])} />
            </g>,
          ],
        ]}
      />
    </Svg>
  );
};

// S27: the ranger knows that strap — back to the old footage, the part that never aired
const S27: React.FC<SP> = ({ t, d }) => {
  const c2 = d * 0.45;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, c2], [1.3, 1.5])} ox={760} oy={560} center>
              <rect width={W} height={H} fill="#D8CDB4" />
              <g filter="url(#rough)">
                <rect x={300} y={GROUND - 260} width={1200} height={30} fill="#9E7B58" stroke={INK} strokeWidth={4} />
                <rect x={820} y={GROUND - 600} width={520} height={330} fill="#2A2A2A" stroke={INK} strokeWidth={5} />
                <rect x={850} y={GROUND - 570} width={460} height={270} fill="#5F7A68" />
              </g>
              <circle cx={1080} cy={GROUND - 430} r={14} fill={RED} stroke={INK} strokeWidth={3} />
              <Person t={t} x={600} tint={RANGER} hair s={1.0} brow={0.9} mouth={-0.3} mouthOpen={0.4} hands={[null, [840, GROUND - 330]]} />
              <Pop t={t} from={20} x={1080} y={GROUND - 640} text="that strap..." size={60} fill={RED} />
            </Cam>,
          ],
          [
            c2,
            <TV id="s27" t={t} live={false}>
              <NewsShot t={t} t0={c2 + 40 - ip(t, [c2, c2 + 60], [200, 0])} />
            </TV>,
          ],
        ]}
      />
      <Pop t={t} from={c2 + 10} x={960} y={1010} text="THE PART THAT NEVER AIRED" size={56} fill={YEL} />
      <Rewind t={t} k={ip(t, [c2, c2 + 5, c2 + 55, c2 + 60], [0, 0.6, 0.6, 0])} text="◀◀" />
    </Svg>
  );
};

// S28: the truth — she lifts the seat out, swims to the bank, sets it in her nest
const S28: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <TV id="s28" t={t} live={false}>
      <NewsShot t={t} t0={-30} extended />
    </TV>
    <Pop t={t} from={d * 0.78} x={960} y={1010} text="SHE SAVED HIM" size={84} fill={YEL} />
  </Svg>
);

// S29: dawn — the boy walks up to his own memorial — a woman laying flowers
const S29: React.FC<SP> = ({ t, d }) => {
  const x = ip(t, [0, d * 0.8], [1500, 640], ease);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.0, 1.15])} ox={500} oy={700}>
        <River t={t} sky="dawn" waterY={800} bank={800} />
        <Bridge t={t} memorial flowers />
        <Person t={t} x={420} tint={MUM} hair s={0.95} pose="squat" brow={0.6} mouth={-0.2} eyesClosed hands={[[300, GROUND - 40], null]} />
        <Hero t={t} x={x} scale={0.8} strap pose={t < d * 0.8 ? "walk" : "idle"} walkPhase={t * 0.2} facing={-1} brow={0.5} mouth={0} />
      </Cam>
      <Pop t={t} from={20} x={960} y={250} text="his own memorial" size={64} fill={INK} />
      <Pop t={t} from={d * 0.6} x={960} y={330} text="every year, for 10 years" size={56} fill={RED} />
    </Svg>
  );
};

// S30: she looks up — the flowers aren't for a grave
const S30: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Cam k={ip(t, [0, d], [1.5, 1.9])} ox={540} oy={660} center>
      <River t={t} sky="dawn" waterY={800} bank={800} />
      <Bridge t={t} memorial flowers />
      <Person t={t} x={420} tint={MUM} hair s={0.95} pose={t > 30 ? "idle" : "squat"} brow={t > 30 ? 1 : 0.6} mouth={t > 60 ? 0.6 : -0.2} mouthOpen={t > 30 ? 0.6 : 0} facing={1} hands={t > 60 ? [[560, GROUND - 260], [600, GROUND - 250]] : undefined} />
      <Hero t={t} x={660} scale={0.8} strap facing={-1} brow={0.3} mouth={0.5} />
    </Cam>
    <Glow id="dawn30" cx={540} cy={500} r={700} color={ORANGE} intensity={ip(t, [40, 120], [0, 0.5])} />
  </Svg>
);

const ORDER: [string, React.FC<SP>][] = [
  ["s01-jaws", S01], ["s02-wrong", S02], ["s03-flood", S03], ["s04-seat", S04], ["s05-camera", S05], ["s06-memorial", S06], ["s07-sensors", S07],
  ["s08-carry", S08], ["s09-feed", S09], ["s10-scraps", S10], ["s11-nursery", S11], ["s12-hunters", S12], ["s13-swim", S13], ["s14-reflex", S14],
  ["s15-shadow", S15], ["s16-scar", S16], ["s17-lunge", S17], ["s18-fight", S18], ["s19-drought", S19], ["s20-gone", S20], ["s21-dig", S21],
  ["s22-water", S22], ["s23-rising", S23], ["s24-mound", S24], ["s25-hands", S25], ["s26-drone", S26], ["s27-footage", S27], ["s28-truth", S28],
  ["s29-bridge", S29], ["s30-flowers", S30],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  const off = useTextless();
  if (f >= TITLE.from || off) return null;
  let year = 0;
  let level = 0.5;
  let from = 0;
  let prev = 0.5;
  let lf = 0;
  for (const [id] of ORDER) {
    if (f < SC[id].from) break;
    const m = META[id];
    if (m.year !== year) from = SC[id].from;
    prev = level;
    year = m.year;
    level = m.level;
    lf = SC[id].from;
  }
  const lv = interpolate(f, [lf, lf + 30], [prev, level], clamp);
  const k = spring({ frame: f - from, fps, config: { damping: 9, stiffness: 200 } });
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: INK, transformOrigin: "0 50%", letterSpacing: 2, scale: `${1.25 - 0.25 * k}` }}>{`YEAR ${year}`}</div>
      <div style={{ position: "absolute", right: 60, top: BAR + 24, width: 34, height: 150, border: `5px solid ${INK}`, borderRadius: 10, background: PAPER, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${lv * 100}%`, background: lv > 0.85 ? RED : "#3E7BD6" }} />
      </div>
      <div style={{ ...txt, position: "absolute", right: 110, top: BAR + 70, fontSize: 40, color: INK }}>RIVER</div>
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "CARRIED";
const DARK_FROM = SC["s19-drought"].from;
const DARK_TO = SC["s21-dig"].from + 60;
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
        <TitleCard word={WORD} line1="The whole town saw a crocodile take him." line2="She was carrying him home." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const CrocFilm: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
