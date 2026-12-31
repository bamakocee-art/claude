// "What If Your Blood Turned Into Lava?"  —  word: ALIVE
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Real science framing: time freezes between heartbeats so we can see what each beat does.
// Twist: no human could survive it, but the Earth has lava "blood", and it's the reason Earth is alive.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Defs, EarthCutaway, Glow, Stars } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const LAVA_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const LAVA = "#FF7A1A";
const HOT = "#FFD25A";
const STONE = "#8A8174";
const SAGE = "#B9C7A0"; // grandpa
const MARIGOLD = "#F4B26A";
const HS = 1.3; // hero scale in the frozen-time room
const HX = 960;

// mix two #rrggbb colours
const mix = (a: string, b: string, k: number) => {
  const p = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  const kk = Math.max(0, Math.min(1, k));
  return "#" + [0, 1, 2].map((i) => Math.round(lerp(p(a, i), p(b, i), kk)).toString(16).padStart(2, "0")).join("");
};

type Cue = [number, string, number];
type Meta = { beat: number | "EARTH"; beat2?: [number, number]; temp?: number; temp2?: [number, number]; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { beat: 10, temp: 1100, sfx: [[0, "heartbeat", 0.5], [0.02, "glop", 0.3], [0.15, "pop", 0.4], [0.35, "sizzle", 0.2], [0.45, "pop", 0.4], [0.6, "heartbeat", 0.45], [0.85, "heartbeat", 0.4]] },
  "s02-observatory": { beat: 0, sfx: [[0, "wind", 0.15], [0.1, "glop", 0.2], [0.2, "step", 0.2], [0.3, "step", 0.2], [0.55, "pop", 0.35], [0.6, "warm", 0.15], [0.8, "glop", 0.2]] },
  "s03-question": { beat: 0, temp: 37, temp2: [138, 1100], sfx: [[0.05, "glop", 0.25], [0.33, "heartbeat", 0.4], [0.36, "sizzle", 0.3], [0.85, "freeze", 0.35]] },
  "s04-blood": { beat: 0, temp: 37, sfx: [[0.1, "pop", 0.35], [0.25, "pop", 0.35], [0.4, "pop", 0.35], [0.55, "whoosh", 0.3], [0.75, "pop", 0.4]] },
  "s05-beat1": { beat: 1, temp: 200, sfx: [[0, "heartbeat", 0.5], [0.35, "thud", 0.4], [0.38, "creak", 0.25], [0.45, "pop", 0.4]] },
  "s06-beat2": { beat: 2, temp: 350, sfx: [[0, "heartbeat", 0.5], [0.1, "glop", 0.3], [0.3, "pop", 0.35], [0.5, "squeak", 0.25], [0.6, "glop", 0.3]] },
  "s07-beat3": { beat: 3, temp: 525, sfx: [[0, "heartbeat", 0.5], [0.05, "powerdown", 0.2], [0.15, "hum", 0.2], [0.3, "pop", 0.35], [0.65, "fire", 0.2]] },
  "s08-beat4": { beat: 4, temp: 650, sfx: [[0, "heartbeat", 0.5], [0.15, "hiss", 0.3], [0.3, "boil", 0.25], [0.45, "pop", 0.35], [0.55, "kettle", 0.3], [0.75, "hiss", 0.3]] },
  "s09-beat5": { beat: 5, temp: 800, sfx: [[0, "heartbeat", 0.5], [0.25, "pop", 0.35], [0.62, "pop", 0.4], [0.86, "whoosh", 0.55]] },
  "s10-low": { beat: 6, temp: 900, sfx: [[0.05, "heartbeat", 0.4], [0.2, "drone", 0.2], [0.7, "whoosh", 0.4]] },
  "s11-photo": { beat: 6, temp: 900, sfx: [[0.2, "click", 0.3], [0.6, "pop", 0.35], [0.7, "warm", 0.15]] },
  "s12-tube": { beat: 6, beat2: [285, 7], temp: 900, temp2: [285, 700], sfx: [[0.1, "glop", 0.3], [0.3, "pop", 0.35], [0.45, "heartbeat", 0.45], [0.5, "crunch", 0.3], [0.6, "pop", 0.4], [0.8, "crunch", 0.3]] },
  "s13-glass": { beat: 7, temp: 650, sfx: [[0.15, "splash", 0.3], [0.2, "hiss", 0.35], [0.3, "clunk", 0.3], [0.4, "pop", 0.35], [0.6, "crunch", 0.3], [0.7, "ding", 0.25]] },
  "s14-vent": { beat: 8, temp: 650, temp2: [228, 450], sfx: [[0, "heartbeat", 0.5], [0.15, "boil", 0.25], [0.35, "boom", 0.3], [0.55, "kettle", 0.35], [0.6, "hiss", 0.35], [0.8, "warm", 0.15]] },
  "s15-beat9": { beat: 9, temp: 450, temp2: [120, 1000], sfx: [[0, "heartbeat", 0.5], [0.2, "sizzle", 0.25], [0.4, "groan", 0.25], [0.55, "drone", 0.2], [0.7, "pop", 0.35]] },
  "s16-beat10": { beat: 10, temp: 1100, sfx: [[0, "heartbeat", 0.55], [0.15, "powerdown", 0.25], [0.3, "pop", 0.35], [0.6, "warm", 0.2]] },
  "s17-earth": { beat: "EARTH", sfx: [[0, "whoosh", 0.35], [0.1, "tremor", 0.25], [0.25, "pop", 0.35], [0.4, "pop", 0.35], [0.7, "glop", 0.3]] },
  "s18-shield": { beat: "EARTH", sfx: [[0.1, "hum", 0.2], [0.25, "whoosh", 0.25], [0.35, "pop", 0.35], [0.55, "chime", 0.2], [0.65, "warm", 0.15]] },
  "s19-mars": { beat: "EARTH", sfx: [[0.1, "pop", 0.3], [0.45, "powerdown", 0.25], [0.55, "wind", 0.25], [0.8, "pop", 0.35]] },
  "s20-alive": { beat: "EARTH", sfx: [[0.05, "tremor", 0.25], [0.12, "boom", 0.25], [0.2, "splash", 0.25], [0.35, "pop", 0.35], [0.55, "rain", 0.15], [0.8, "warm", 0.2]] },
  "s21-tremor": { beat: 0, sfx: [[0.05, "whoosh", 0.25], [0.3, "step", 0.2], [0.4, "tremor", 0.35], [0.55, "tremor", 0.3], [0.65, "pop", 0.35], [0.8, "heartbeat", 0.3]] },
  "s22-end": { beat: 0, sfx: [[0.05, "glop", 0.15], [0.1, "warm", 0.2], [0.5, "glop", 0.15], [0.7, "chime", 0.2]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y?: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; headRot?: number; hands?: [Pt | null, Pt | null]; squash?: number; squat?: number; eyesClosed?: boolean; walkPhase?: number; cap?: boolean; heat?: number };
// the boy. heat 0..1 shifts his marigold toward lava orange
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 1.1} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} squash={p.squash} squat={p.squat} eyesClosed={p.eyesClosed} item={p.cap === false ? null : "cap"} tint={p.heat ? mix(MARIGOLD, "#FF8A3D", p.heat) : undefined} />
);
// glowing lava veins drawn over a standing hero (x = feet x, s = his scale). mode: lava -> stone crust -> glass
const Veins: React.FC<{ t: number; x: number; y?: number; s: number; k: number; crust?: number; glass?: number; glow?: number }> = ({ t, x, y = GROUND, s, k, crust = 0, glass = 0, glow = 1 }) => {
  if (k <= 0) return null;
  const hx = x;
  const hy = y - 212 * s;
  const by = y - 100 * s;
  const pulse = 0.75 + 0.25 * Math.sin(t * 0.25);
  const col = glass > 0 ? mix(mix(LAVA, STONE, crust), "#1B1B22", glass) : mix(LAVA, STONE, crust);
  const paths = [
    `M ${hx - 40 * s} ${hy - 50 * s} l ${10 * s} ${18 * s} l ${-8 * s} ${16 * s} l ${12 * s} ${14 * s}`,
    `M ${hx + 46 * s} ${hy - 40 * s} l ${-12 * s} ${16 * s} l ${8 * s} ${14 * s}`,
    `M ${hx - 58 * s} ${hy + 22 * s} l ${14 * s} ${8 * s} l ${4 * s} ${16 * s}`,
    `M ${hx + 60 * s} ${hy + 18 * s} l ${-14 * s} ${10 * s} l ${-2 * s} ${18 * s}`,
    `M ${hx - 20 * s} ${by - 30 * s} l ${10 * s} ${20 * s} l ${-6 * s} ${22 * s} l ${10 * s} ${18 * s}`,
    `M ${hx + 22 * s} ${by - 34 * s} l ${-8 * s} ${22 * s} l ${10 * s} ${18 * s}`,
    `M ${hx - 32 * s} ${by + 10 * s} l ${12 * s} ${6 * s}`,
  ];
  return (
    <g opacity={k}>
      {glow > 0 && crust < 1 ? <Glow id={`veins-${Math.round(x)}`} cx={hx} cy={y - 150 * s} r={260 * s} color={LAVA} intensity={0.55 * glow * (1 - crust) * pulse} /> : null}
      {paths.map((d, i) => (
        <g key={i}>
          {crust < 1 ? <path d={d} stroke={HOT} strokeWidth={15 * s} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.35 * pulse * (1 - crust)} /> : null}
          <path d={d} stroke={col} strokeWidth={7 * s} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {crust > 0 ? <path d={d} stroke={INK} strokeWidth={1.5 * s} fill="none" opacity={crust} strokeDasharray={`${4 * s} ${5 * s}`} /> : null}
        </g>
      ))}
    </g>
  );
};
// steam puffs from both ears
const Steam: React.FC<{ t: number; x: number; y?: number; s: number; k: number }> = ({ t, x, y = GROUND, s, k }) => {
  if (k <= 0) return null;
  const hy = y - 212 * s;
  return (
    <g opacity={Math.min(1, k)}>
      {[-1, 1].map((side) =>
        [0, 1, 2, 3].map((i) => {
          const ph = ((t * 0.04 + i * 0.25) % 1 + 1) % 1;
          const px = x + side * (74 * s + ph * 140 * k);
          const py = hy - 10 * s - ph * 120 * k;
          return <circle key={`${side}-${i}`} cx={px} cy={py} r={(14 + ph * 40) * s * Math.min(1, k)} fill="#FBFAF6" stroke={INK} strokeWidth={2.5} opacity={1 - ph} />;
        }),
      )}
    </g>
  );
};
// grandpa: sage green, glasses, white beard
const Grandpa: React.FC<{ t: number; x: number; y?: number; s?: number; facing?: 1 | -1; pose?: Pose; hands?: [Pt | null, Pt | null]; brow?: number; mouth?: number; walkPhase?: number; eyesClosed?: boolean }> = (p) => {
  const s = p.s ?? 1.25;
  const y = p.y ?? GROUND;
  const sitting = p.pose === "sit";
  const hx = p.x + (p.facing ?? 1) * 6 * s;
  const hy = y - (sitting ? 160 : 212) * s;
  return (
    <g>
      <Character x={p.x} y={y} t={p.t} scale={s} facing={p.facing ?? 1} tint={SAGE} item="glasses" pose={p.pose ?? "idle"} hands={p.hands} brow={p.brow ?? 0} mouth={p.mouth ?? 0.4} walkPhase={p.walkPhase} eyesClosed={p.eyesClosed} />
      {!sitting ? <path d={`M ${hx - 52 * s} ${hy + 26 * s} Q ${hx - 50 * s} ${hy + 96 * s} ${hx} ${hy + 104 * s} Q ${hx + 50 * s} ${hy + 96 * s} ${hx + 52 * s} ${hy + 26 * s} Q ${hx + 26 * s} ${hy + 44 * s} ${hx} ${hy + 40 * s} Q ${hx - 26 * s} ${hy + 44 * s} ${hx - 52 * s} ${hy + 26 * s} Z`} fill="#FBFAF6" stroke={INK} strokeWidth={3} /> : null}
    </g>
  );
};
const Shadow: React.FC<{ t: number; x: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={facing} />
  </g>
);

// ---------------- places ----------------
// outside: the volcano at dusk/night, crater with a lava lake (left), observatory hut (right)
const Volcano: React.FC<{ t: number; night?: number; lake?: number }> = ({ t, night = 0, lake = 1 }) => {
  const sky = mix("#EDE0CB", "#151a33", night);
  const glowK = 0.6 + 0.4 * night;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill={sky} />
      {night > 0.3 ? <g opacity={night}><Stars t={t} /></g> : null}
      <path d={`M -100 ${GROUND} L 260 300 Q 420 250 600 300 L 1100 ${GROUND} Z`} fill={mix("#9C8F7E", "#3B3546", night)} stroke={INK} strokeWidth={4} />
      <path d={`M -100 ${GROUND} L 260 300 Q 420 250 600 300 L 1100 ${GROUND} Z`} fill="url(#hatch)" opacity={0.25} />
      {/* crater lava lake */}
      <ellipse cx={430} cy={300} rx={150 * lake} ry={26} fill={LAVA} stroke={INK} strokeWidth={4} />
      <ellipse cx={430 + Math.sin(t * 0.05) * 40} cy={300} rx={50} ry={8} fill={HOT} />
      <Glow id="crater" cx={430} cy={290} r={360} color={LAVA} intensity={0.55 * glowK} />
      {[0, 1, 2].map((i) => {
        const ph = ((t * 0.012 + i / 3) % 1 + 1) % 1;
        return <circle key={i} cx={400 + i * 30} cy={270 - ph * 160} r={20 + ph * 40} fill={mix("#D8D0C4", "#4A4458", night)} opacity={0.6 * (1 - ph)} />;
      })}
      {/* observatory hut */}
      <rect x={1380} y={GROUND - 260} width={380} height={260} fill={mix("#ECE5D6", "#5A5470", night)} stroke={INK} strokeWidth={4} />
      <rect x={1380} y={GROUND - 260} width={380} height={260} fill="url(#hatchLight)" opacity={0.3} />
      <path d={`M 1470 ${GROUND - 260} A 100 100 0 0 1 1670 ${GROUND - 260} Z`} fill={mix("#C9C2B2", "#4A4458", night)} stroke={INK} strokeWidth={4} />
      <rect x={1600} y={GROUND - 190} width={90} height={80} fill={night > 0.3 ? "#F2C14E" : "#DCEBF2"} stroke={INK} strokeWidth={3} />
      {night > 0.3 ? <Glow id="hutwin" cx={1645} cy={GROUND - 150} r={160} color="#F2B33D" intensity={0.5 * night} /> : null}
      <rect x={1430} y={GROUND - 170} width={80} height={170} fill={mix("#B8AFA0", "#3B3546", night)} stroke={INK} strokeWidth={3} />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={mix("#CFC6B6", "#2B2738", night)} />
      <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
    </g>
  );
};
// inside the observatory, time frozen: wall, a window with the volcano glow, the lava-tube photo, a seismograph
const Room: React.FC<{ t: number; dark?: number; frozen?: number }> = ({ t, dark = 0, frozen = 1 }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="#ECE5D6" />
    <rect x={0} y={0} width={W} height={GROUND} fill="url(#hatchLight)" opacity={0.2} />
    {/* the lava tube photo */}
    <g transform="rotate(4 1510 330)">
      <rect x={1410} y={250} width={200} height={160} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
      <rect x={1425} y={265} width={170} height={110} fill="#3B3546" />
      <ellipse cx={1510} cy={325} rx={60} ry={40} fill="#1B1B22" />
      <ellipse cx={1510} cy={340} rx={30} ry={8} fill={LAVA} />
      <circle cx={1510} cy={248} r={7} fill={RED} stroke={INK} strokeWidth={2} />
    </g>
    {/* seismograph desk */}
    <rect x={1500} y={GROUND - 180} width={300} height={20} fill="#C9C2B2" stroke={INK} strokeWidth={3} />
    <rect x={1520} y={GROUND - 160} width={20} height={160} fill="#C9C2B2" stroke={INK} strokeWidth={3} />
    <rect x={1760} y={GROUND - 160} width={20} height={160} fill="#C9C2B2" stroke={INK} strokeWidth={3} />
    <rect x={1540} y={GROUND - 260} width={220} height={80} fill="#FBFAF6" stroke={INK} strokeWidth={3} />
    <path d={`M 1550 ${GROUND - 220} ${Array.from({ length: 20 }, (_, i) => `L ${1550 + i * 10} ${GROUND - 220 + Math.sin(i * 1.7 + (frozen > 0 ? 0 : t * 0.3)) * 14}`).join(" ")}`} stroke={RED} strokeWidth={3} fill="none" />
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D3CDBF" />
    <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
    {dark > 0 ? <rect x={0} y={0} width={W} height={H} fill="#0E1222" opacity={0.75 * dark} /> : null}
  </g>
);
// a "PAUSE" badge for frozen time
const Frozen: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <g opacity={k}>
    <rect x={W / 2 - 110} y={BAR + 22} width={220} height={62} rx={14} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
    <rect x={W / 2 - 84} y={BAR + 36} width={10} height={34} fill={INK} />
    <rect x={W / 2 - 66} y={BAR + 36} width={10} height={34} fill={INK} />
    <text x={W / 2 + 22} y={BAR + 68} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={40} fill={INK}>
      FROZEN
    </text>
  </g>
);
// a cartoon heart, squeezing
const Heart: React.FC<{ x: number; y: number; s: number; squeeze: number; color?: string }> = ({ x, y, s, squeeze, color = RED }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 - 0.12 * squeeze)} ${s * (1 + 0.06 * squeeze)})`}>
    <path d="M 0 60 C -120 -10 -90 -110 0 -50 C 90 -110 120 -10 0 60 Z" fill={color} stroke={INK} strokeWidth={5 / s} />
    <path d="M -50 -40 Q -60 -10 -40 10" stroke="#FBFAF6" strokeWidth={8 / s} fill="none" strokeLinecap="round" opacity={0.7} />
    <path d="M 20 -70 L 20 -110 M 50 -60 L 70 -100" stroke={INK} strokeWidth={14 / s} strokeLinecap="round" />
    <path d="M 20 -70 L 20 -110 M 50 -60 L 70 -100" stroke={color} strokeWidth={8 / s} strokeLinecap="round" />
  </g>
);
const Planet: React.FC<{ x: number; y: number; r: number; color: string; core?: number; air?: number; t: number; land?: string }> = ({ x, y, r, color, core = 0, air = 0, t, land }) => (
  <g>
    {air > 0 ? <circle cx={x} cy={y} r={r * 1.12} fill="#9CC3E6" opacity={0.35 * air} /> : null}
    <circle cx={x} cy={y} r={r} fill={color} stroke={INK} strokeWidth={4} />
    {land ? <path d={`M ${x - r * 0.6} ${y - r * 0.3} q ${r * 0.3} ${-r * 0.4} ${r * 0.6} ${-r * 0.1} q 0 ${r * 0.4} ${-r * 0.4} ${r * 0.5} Z M ${x + r * 0.1} ${y + r * 0.3} q ${r * 0.3} ${-r * 0.2} ${r * 0.5} 0 q 0 ${r * 0.3} ${-r * 0.3} ${r * 0.3} Z`} fill={land} stroke={INK} strokeWidth={3} /> : null}
    {core > 0 ? (
      <g>
        <circle cx={x} cy={y} r={r * 0.4} fill={mix("#6E5A4A", LAVA, core)} stroke={INK} strokeWidth={3} opacity={0.9} />
        <Glow id={`core-${Math.round(x)}`} cx={x} cy={y} r={r * 0.7} color={LAVA} intensity={0.6 * core * (0.8 + 0.2 * Math.sin(t * 0.2))} />
      </g>
    ) : null}
  </g>
);
// magnetic field loops around a planet
const Field: React.FC<{ x: number; y: number; r: number; k: number; t: number }> = ({ x, y, r, k, t }) => (
  <g opacity={k}>
    {[1.6, 2.1, 2.6].map((m, i) => (
      <g key={i}>
        <ellipse cx={x - r * m * 0.5} cy={y} rx={r * m * 0.55} ry={r * m * 0.42} fill="none" stroke={VIOLET} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-t * 1.5} />
        <ellipse cx={x + r * m * 0.5} cy={y} rx={r * m * 0.55} ry={r * m * 0.42} fill="none" stroke={VIOLET} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={t * 1.5} />
      </g>
    ))}
  </g>
);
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
type SP = { t: number; d: number };
const HEADY = GROUND - 212 * HS; // hero head centre in the room
// a heartbeat "thump" squash, once at frame `at`
const thump = (t: number, at = 0) => 1 + 0.07 * Math.exp(-Math.max(0, t - at) / 4) * (t >= at ? 1 : 0);
// the standing lava boy in the frozen room
const LavaBoy: React.FC<{ t: number; heat: number; veins: number; crust?: number; glass?: number; brow?: number; mouth?: number; mouthOpen?: number; squash?: number; squat?: number; eyesClosed?: boolean; hands?: [Pt | null, Pt | null]; x?: number; glow?: number }> = ({ t, heat, veins, crust, glass, brow = 0.6, mouth = -0.2, mouthOpen, squash, squat, eyesClosed, hands, x = HX, glow = 1 }) => (
  <g>
    <Hero t={t} x={x} scale={HS} heat={heat} brow={brow} mouth={mouth} mouthOpen={mouthOpen} squash={squash} squat={squat} eyesClosed={eyesClosed} hands={hands} />
    {!squat ? <Veins t={t} x={x} s={HS * (squash ?? 1)} k={veins} crust={crust} glass={glass} glow={glow} /> : <Veins t={t} x={x} y={GROUND} s={HS * 0.85} k={veins} crust={crust} glass={glass} glow={glow} />}
  </g>
);

// ============ 1. HOOK ============
const S01: React.FC<SP> = ({ t, d }) => {
  const c2 = 124;
  const beat = Math.floor(t / 26);
  const sq = thump(t, beat * 26);
  return (
    <PushIn k={ip(t, [0, d], [1, 1.1])} ox={HX} oy={HEADY}>
      <Svg t={t}>
        <Room t={t} dark={0.8} />
        <Glow id="hookglow" cx={HX} cy={GROUND - 200} r={600} color={LAVA} intensity={0.5} />
        <LavaBoy t={t} heat={1} veins={1} brow={1} mouth={-0.4} mouthOpen={0.6} squash={sq} />
        <Pop t={t} from={20} x={460} y={300} text="1,100°C blood" size={70} fill={HOT} />
        {t > c2 ? <Pop t={t} from={c2 + 10} x={1340} y={480} text="10 beats left" size={70} fill={RED} /> : null}
      </Svg>
    </PushIn>
  );
};

// ============ 2. THE OBSERVATORY ============
const S02: React.FC<SP> = ({ t, d }) => {
  const c2 = 230;
  const walk = ip(t, [0, 0.4 * d], [0, 1], ease);
  const capOn = t > c2 + 50;
  return (
    <Svg t={t}>
      <Volcano t={t} night={ip(t, [0, d], [0.2, 0.55])} />
      <Grandpa t={t} x={lerp(1500, 1250, walk)} facing={-1} pose={walk < 1 ? "walk" : "idle"} walkPhase={t * 0.25} mouth={0.6} hands={t > c2 ? [null, [1060, GROUND - 330]] : undefined} />
      <Hero t={t} x={lerp(1700, 960, walk)} facing={-1} pose={walk < 1 ? "walk" : "idle"} walkPhase={t * 0.3} mouth={0.6} brow={-0.2} cap={capOn} />
      {t > c2 && !capOn ? (
        <g transform={`translate(${lerp(1080, 960, ip(t, [c2, c2 + 50], [0, 1]))} ${lerp(GROUND - 340, GROUND - 330, ip(t, [c2, c2 + 50], [0, 1]))})`}>
          <path d="M -60 0 A 60 50 0 0 1 60 0 Z" fill={RED} stroke={INK} strokeWidth={4} />
          <path d="M 40 0 L 100 6" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        </g>
      ) : null}
      <Pop t={t} from={30} x={760} y={230} text="a LIVE volcano" size={58} fill={RED} />
      {capOn ? <Pop t={t} from={c2 + 52} x={960} y={GROUND - 420} text="Grandpa's old cap" size={50} /> : null}
    </Svg>
  );
};

// ============ 3. THE QUESTION ============
const S03: React.FC<SP> = ({ t, d }) => {
  const c2 = 138;
  const v = ip(t, [c2 + 10, c2 + 60], [0, 1]);
  const freeze = t > 0.82 * d;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Volcano t={freeze ? Math.round(0.82 * d) : t} night={0.6} />
        <Grandpa t={t} x={1350} facing={-1} mouth={0.5} hands={[null, [1150, GROUND - 420]]} />
        <Hero t={t} x={960} facing={-1} scale={1.15} heat={v} brow={v > 0.5 ? 1 : 0} mouth={v > 0.5 ? -0.4 : 0.2} mouthOpen={v > 0.5 ? 0.5 : 0} />
        <Veins t={t} x={960} s={1.15} k={v} />
        <Label x={1350} y={GROUND - 430} text={'"What if THAT was inside you?"'} size={52} opacity={ip(t, [10, 20, c2, c2 + 10], [0, 1, 1, 0])} />
        {freeze ? <Frozen k={ip(t, [0.82 * d, 0.82 * d + 6], [0, 1])} /> : null}
        {freeze ? <rect x={0} y={0} width={W} height={H} fill="#9CC3E6" opacity={0.12} /> : null}
      </Svg>
      {freeze ? (
        <At from={Math.round(0.82 * d)}>
          <Flash />
        </At>
      ) : null}
    </AbsoluteFill>
  );
};

// ============ 4. YOUR BLOOD ============
const S04: React.FC<SP> = ({ t }) => {
  const c2 = 264;
  if (t < c2) {
    return (
      <Svg t={t}>
        <Room t={t} />
        <Frozen />
        <Hero t={t} x={HX} scale={HS} brow={-0.2} mouth={0.3} />
        {/* x-ray red vessels */}
        <g opacity={0.85}>
          <path d={`M ${HX} ${HEADY + 90} L ${HX} ${GROUND - 60} M ${HX} ${HEADY + 120} Q ${HX - 80} ${HEADY + 150} ${HX - 150} ${HEADY + 260} M ${HX} ${HEADY + 120} Q ${HX + 80} ${HEADY + 150} ${HX + 150} ${HEADY + 260} M ${HX - 10} ${GROUND - 60} L ${HX - 40} ${GROUND - 4} M ${HX + 10} ${GROUND - 60} L ${HX + 40} ${GROUND - 4}`} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" />
          <Heart x={HX + 18} y={HEADY + 170} s={0.22} squeeze={Math.max(0, Math.sin(t * 0.3))} />
        </g>
        <Pop t={t} from={20} x={440} y={620} text="5 litres" size={66} fill={RED} />
        <Pop t={t} from={70} x={440} y={710} text="37°C" size={66} fill={RED} />
        <Pop t={t} from={140} x={1480} y={560} text="1 lap every minute" size={54} />
      </Svg>
    );
  }
  const k = ip(t, [c2 + 10, c2 + 120], [0, 1], ease);
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#0E1222" />
      <Stars t={t} />
      <Planet x={960} y={560} r={250} color="#6E9AD6" land="#8FB97A" t={t} />
      <ellipse cx={960} cy={560} rx={300} ry={110} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={`${k * 1300} 3000`} transform="rotate(-20 960 560)" />
      <ellipse cx={960} cy={560} rx={290} ry={130} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={`${Math.max(0, k * 1300 - 650)} 3000`} transform="rotate(25 960 560)" />
      <Pop t={t} from={c2 + 20} x={960} y={200} text="100,000 km of blood vessels" size={60} fill="#FFE14D" />
      <Pop t={t} from={c2 + 120} x={960} y={930} text="= twice around the Earth" size={60} fill={PAPER} />
    </Svg>
  );
};

// ============ 5. BEAT 1: HEAVY ============
const S05: React.FC<SP> = ({ t }) => {
  const c2 = 120;
  const sink = ip(t, [c2, c2 + 14], [0, 1], Easing.out(Easing.back(2)));
  return (
    <Svg t={t}>
      <Room t={t} />
      <Frozen />
      <rect x={HX - 150} y={GROUND - 36} width={300} height={36} rx={8} fill="#C9C2B2" stroke={INK} strokeWidth={4} />
      <LavaBoy t={t} heat={0.4} veins={0.6} brow={0.9} mouth={-0.3} mouthOpen={sink * 0.4} squash={thump(t) * (1 - 0.12 * sink)} />
      <Label x={HX} y={GROUND - 8} text={t < c2 ? "40 kg" : "48 kg"} size={30} />
      <Pop t={t} from={30} x={440} y={320} text="lava = 2.5× heavier" size={60} />
      {t > c2 ? <Pop t={t} from={c2 + 4} x={1300} y={540} text="+8 kg" size={110} fill={RED} /> : null}
    </Svg>
  );
};

// ============ 6. BEAT 2: THICK ============
const S06: React.FC<SP> = ({ t, d }) => {
  const c2 = 104;
  const sq = Math.max(0, Math.sin(t * 0.12));
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill={PAPER} />
      <Frozen />
      <Heart x={600} y={560} s={2.6} squeeze={sq} />
      {/* the lava "artery" out of the heart, barely moving */}
      <path d="M 760 380 Q 1000 300 1300 380 L 1660 380" stroke={INK} strokeWidth={70} fill="none" />
      <path d="M 760 380 Q 1000 300 1300 380 L 1660 380" stroke={LAVA} strokeWidth={56} fill="none" />
      <path d="M 760 380 Q 1000 300 1300 380 L 1660 380" stroke={HOT} strokeWidth={10} fill="none" strokeDasharray="20 60" strokeDashoffset={-t * 0.15} />
      <Pop t={t} from={20} x={1260} y={240} text="thousands × thicker than blood" size={56} fill={RED} />
      {t > c2 ? (
        <g opacity={ip(t, [c2, c2 + 10], [0, 1])}>
          <rect x={1240} y={560} width={200} height={240} rx={20} fill="#C98A4A" stroke={INK} strokeWidth={5} />
          <rect x={1230} y={540} width={220} height={40} rx={10} fill="#E9E6DE" stroke={INK} strokeWidth={4} />
          <Label x={1340} y={700} text="PB" size={60} fill={PAPER} />
          <path d="M 1500 820 L 1640 520" stroke={RED} strokeWidth={18} strokeLinecap="round" />
          <Pop t={t} from={c2 + 20} x={1440} y={900} text="peanut butter through a straw" size={52} />
        </g>
      ) : null}
      {void d}
    </Svg>
  );
};

// ============ 7. BEAT 3: GLOW ============
const S07: React.FC<SP> = ({ t }) => {
  const c2 = 277;
  const dark = ip(t, [0, 20], [0, 1]);
  return (
    <Svg t={t}>
      <Room t={t} dark={dark} />
      <Frozen />
      <Glow id="boyglow" cx={HX} cy={GROUND - 200} r={ip(t, [10, 80], [200, 560])} color={LAVA} intensity={0.75} />
      <LavaBoy t={t} heat={0.75} veins={1} brow={0.8} mouth={-0.2} squash={thump(t)} />
      <Pop t={t} from={40} x={440} y={260} text="525°C → things GLOW" size={58} fill={HOT} />
      <Pop t={t} from={110} x={440} y={340} text="(discovered 1847)" size={46} fill={PAPER} />
      {t > c2 ? (
        <g>
          <path d="M 1380 660 q 40 -60 100 -30 q 60 -40 100 20 q 30 60 -40 80 q -80 30 -150 0 q -40 -30 -10 -70 Z" fill="#3B3546" stroke={INK} strokeWidth={4} />
          <path d="M 1420 680 l 30 -20 l 30 30 l 40 -30" stroke={LAVA} strokeWidth={8} fill="none" strokeLinecap="round" />
          <Glow id="coal" cx={1480} cy={680} r={150} color={LAVA} intensity={0.5} />
          <Pop t={t} from={c2 + 10} x={1480} y={560} text="like a coal" size={54} fill={HOT} />
        </g>
      ) : null}
    </Svg>
  );
};

// ============ 8. BEAT 4: STEAM ============
const S08: React.FC<SP> = ({ t }) => {
  const c2 = 175;
  return (
    <Svg t={t}>
      <Room t={t} />
      <Frozen />
      <LavaBoy t={t} heat={0.85} veins={1} brow={1} mouth={-0.4} mouthOpen={t > c2 ? 0.6 : 0.2} squash={thump(t)} />
      <Steam t={t} x={HX} s={HS} k={ip(t, [20, c2, c2 + 40], [0.3, 0.6, 1.3])} />
      <Pop t={t} from={20} x={420} y={600} text="60% water" size={64} fill="#6E9AD6" />
      <Pop t={t} from={90} x={420} y={690} text="boils at 100°C" size={56} />
      {t > c2 ? <Pop t={t} from={c2 + 10} x={1380} y={520} text="steam = 1,700× bigger" size={54} fill={RED} /> : null}
      {t > c2 + 60 ? <Pop t={t} from={c2 + 60} x={1300} y={640} text="WHEEEE!" size={70} fill={INK} rot={-6} /> : null}
    </Svg>
  );
};

// ============ 9. BEAT 5: BRAIN ============
const S09: React.FC<SP> = ({ t, d }) => {
  const c2 = 203;
  const c3 = 286;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Room t={t} />
        <Frozen />
        <LavaBoy t={t} heat={0.9} veins={1} brow={1} mouth={-0.5} mouthOpen={0.3} squash={thump(t)} />
        {/* brain thermometer */}
        <g transform="translate(470 330)">
          <path d="M -90 20 q -30 -90 60 -110 q 60 -40 120 10 q 70 20 30 100 q -40 40 -100 20 q -60 30 -110 -20 Z" fill="#F2A7B0" stroke={INK} strokeWidth={5} />
          <path d="M -40 -40 q 20 20 0 40 M 20 -60 q -20 30 10 50 M 60 -20 q -20 20 0 40" stroke={INK} strokeWidth={3} fill="none" />
          <rect x={190} y={-110} width={36} height={220} rx={18} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
          <rect x={198} y={ip(t, [20, c2], [60, -100])} width={20} height={ip(t, [20, c2], [40, 200])} rx={10} fill={RED} />
          <circle cx={208} cy={120} r={28} fill={RED} stroke={INK} strokeWidth={4} />
        </g>
        <Pop t={t} from={60} x={470} y={560} text="brain limit: 42°C" size={58} fill={RED} />
        {t > c2 ? <Pop t={t} from={c2} x={470} y={650} text="you: +1,000°C" size={64} fill={RED} /> : null}
        {t > c3 ? <Shadow t={t} x={1580} s={ip(t, [c3, d], [1.1, 1.5])} /> : null}
      </Svg>
      <SText text="It's over." from={c3 + 2} dur={d - c3 - 2} x={1580} y={150} />
    </AbsoluteFill>
  );
};

// ============ 10. LOW POINT ============
const S10: React.FC<SP> = ({ t, d }) => {
  const c2 = 197;
  return (
    <AbsoluteFill>
      <PushIn k={ip(t, [0, d], [1, 1.15])} ox={HX} oy={HEADY}>
        <Svg t={t}>
          <Room t={t} dark={0.5} />
          <LavaBoy t={t} heat={0.9} veins={1} brow={1} mouth={-0.6} squat={0.5} glow={ip(t, [0, d], [1, 0.4])} />
          <Shadow t={t} x={1440} s={ip(t, [0, d], [1.6, 2.1])} />
          <Pop t={t} from={30} x={480} y={330} text="chance: 0%" size={66} fill={RED} />
        </Svg>
      </PushIn>
      <SText text="Four beats left. That's all." from={c2} dur={d - c2} x={1300} y={150} />
    </AbsoluteFill>
  );
};

// ============ 11. THE PHOTO ============
const S11: React.FC<SP> = ({ t, d }) => {
  const c2 = 246;
  const z = ip(t, [40, 100], [0, 1], ease);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${(960 - 1510) * z}px, ${(560 - 330) * z}px) scale(${1 + 2.2 * z})`, transformOrigin: `1510px 330px` }}>
        <Svg t={t}>
          <Room t={t} dark={0.4 * (1 - z)} />
          <LavaBoy t={t} heat={0.9} veins={1} brow={ip(t, [0, 40], [1, -0.3])} mouth={0} />
        </Svg>
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {t > c2 ? <Pop t={t} from={c2 + 6} x={960} y={950} text="LAVA TUBE (real, Hawaii)" size={64} fill={HOT} /> : null}
        {t > c2 + 60 ? <Pop t={t} from={c2 + 60} x={960} y={230} text="lava has a trick…" size={60} fill={PAPER} /> : null}
      </svg>
      {void d}
    </AbsoluteFill>
  );
};

// ============ 12. LAVA TUBES ============
const S12: React.FC<SP> = ({ t, d }) => {
  const c2 = 285;
  if (t < c2) {
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        <rect x={120} y={380} width={1680} height={300} rx={150} fill={STONE} stroke={INK} strokeWidth={5} />
        <rect x={120} y={380} width={1680} height={300} rx={150} fill="url(#hatch)" opacity={0.4} />
        <rect x={190} y={450} width={1540} height={160} rx={80} fill={LAVA} stroke={INK} strokeWidth={4} />
        <path d="M 240 530 L 1680 530" stroke={HOT} strokeWidth={14} strokeDasharray="40 50" strokeDashoffset={-t * 3} strokeLinecap="round" />
        <Glow id="tube" cx={960} cy={530} r={500} color={LAVA} intensity={0.35} />
        <Label x={960} y={340} text="rock crust" size={58} />
        <Pop t={t} from={60} x={330} y={790} text="1,150°C" size={60} fill={RED} />
        <Pop t={t} from={140} x={1590} y={790} text="1 km later: 1,149°C" size={56} fill={RED} />
        <Pop t={t} from={200} x={960} y={200} text="the shell keeps the heat IN" size={60} fill={INK} />
      </Svg>
    );
  }
  const cr = ip(t, [c2 + 30, c2 + 150], [0, 1], ease);
  return (
    <Svg t={t}>
      <Room t={t} />
      <Frozen />
      <LavaBoy t={t} heat={lerp(0.9, 0.5, cr)} veins={1} crust={cr} brow={lerp(0.8, -0.2, cr)} mouth={lerp(-0.4, 0.2, cr)} squash={thump(t, c2)} />
      <Pop t={t} from={c2 + 60} x={440} y={320} text="veins → stone tubes" size={58} fill={STONE} />
      {void d}
    </Svg>
  );
};

// ============ 13. OBSIDIAN ============
const S13: React.FC<SP> = ({ t }) => {
  const c2 = 203;
  if (t < c2) {
    const fall = ip(t, [20, 60], [0, 1], Easing.in(Easing.quad));
    const hitW = t > 60;
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        <rect x={360} y={620} width={1200} height={300} fill="#9CC3E6" stroke={INK} strokeWidth={4} />
        <path d="M 360 620 q 50 -16 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0" stroke={INK} strokeWidth={3} fill="none" />
        {!hitW ? (
          <g>
            <circle cx={960} cy={lerp(220, 610, fall)} r={60} fill={LAVA} stroke={INK} strokeWidth={4} />
            <Glow id="blob" cx={960} cy={lerp(220, 610, fall)} r={160} color={LAVA} intensity={0.5} />
          </g>
        ) : (
          <g>
            <path d={`M 900 ${700} l 40 -60 l 50 10 l 30 50 l -20 50 l -70 10 Z`} fill="#1B1B22" stroke={INK} strokeWidth={4} />
            <path d="M 935 660 l 30 10" stroke="#FBFAF6" strokeWidth={6} strokeLinecap="round" />
            {[0, 1, 2].map((i) => {
              const ph = ((t - 60) * 0.02 + i / 3) % 1;
              return <circle key={i} cx={930 + i * 40} cy={600 - ph * 200} r={20 + ph * 30} fill="#FBFAF6" stroke={INK} strokeWidth={2} opacity={1 - ph} />;
            })}
          </g>
        )}
        <Pop t={t} from={20} x={960} y={160} text="lava + water" size={64} />
        {hitW ? <Pop t={t} from={70} x={960} y={1000} text="OBSIDIAN (volcanic glass)" size={60} fill={INK} /> : null}
      </Svg>
    );
  }
  const g = ip(t, [c2 + 20, c2 + 120], [0, 1]);
  return (
    <Svg t={t}>
      <Room t={t} />
      <Frozen />
      <LavaBoy t={t} heat={0.55} veins={1} crust={1} glass={g} brow={-0.3} mouth={0.2} />
      <Pop t={t} from={c2 + 40} x={440} y={320} text="veins lined with glass" size={58} />
    </Svg>
  );
};

// ============ 14. VENT ============
const S14: React.FC<SP> = ({ t, d }) => {
  const c2 = 228;
  if (t < c2) {
    const erupt = t > 0.45 * c2;
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        <path d={`M 400 ${GROUND} L 860 420 L 1060 420 L 1520 ${GROUND} Z`} fill="#9C8F7E" stroke={INK} strokeWidth={5} />
        <path d={`M 400 ${GROUND} L 860 420 L 1060 420 L 1520 ${GROUND} Z`} fill="url(#hatch)" opacity={0.3} />
        <path d={`M 960 ${GROUND - 30} L 960 440`} stroke={LAVA} strokeWidth={40} />
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={950 + (i % 2) * 20} cy={lerp(GROUND - 60, 460, (((t * 0.01 + i / 6) % 1) + 1) % 1)} r={10 + i * 2} fill="#FBFAF6" stroke={INK} strokeWidth={2} />
        ))}
        {erupt ? (
          <g>
            <path d={`M 960 420 Q 900 ${ip(t, [0.45 * c2, 0.6 * c2], [420, 150])} 800 ${ip(t, [0.45 * c2, 0.6 * c2], [420, 220])}`} stroke={LAVA} strokeWidth={30} fill="none" strokeLinecap="round" />
            <path d={`M 960 420 Q 1020 ${ip(t, [0.45 * c2, 0.6 * c2], [420, 140])} 1130 ${ip(t, [0.45 * c2, 0.6 * c2], [420, 230])}`} stroke={LAVA} strokeWidth={30} fill="none" strokeLinecap="round" />
            <Glow id="erupt" cx={960} cy={300} r={400} color={LAVA} intensity={0.6} />
          </g>
        ) : null}
        <Pop t={t} from={20} x={420} y={260} text="trapped gas" size={60} />
        {erupt ? <Pop t={t} from={Math.round(0.45 * c2)} x={1500} y={260} text="BOOM" size={100} fill={RED} rot={-6} /> : null}
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <Room t={t} />
      <Frozen />
      <LavaBoy t={t} heat={0.5} veins={1} crust={1} glass={1} brow={-0.6} mouth={0.4} squash={thump(t, c2)} />
      <Steam t={t} x={HX} s={HS} k={ip(t, [c2, c2 + 30], [0.3, 1.4])} />
      <Shadow t={t} x={1620} s={ip(t, [c2, d], [1.6, 1.0])} k={0.8} />
      <Pop t={t} from={c2 + 50} x={420} y={320} text="pressure ↓" size={66} fill="#3F8F5A" />
    </Svg>
  );
};

// ============ 15. BEAT 9 ============
const S15: React.FC<SP> = ({ t, d }) => {
  const c2 = 242;
  return (
    <PushIn k={ip(t, [c2, d], [1, 1.12])} ox={HX} oy={HEADY}>
      <Svg t={t}>
        <Room t={t} dark={ip(t, [c2, c2 + 40], [0, 0.6])} />
        <Frozen />
        <LavaBoy t={t} heat={0.9} veins={1} crust={1} glass={1} brow={ip(t, [0, c2], [0, 1])} mouth={-0.4} squash={thump(t)} />
        {/* heat leaking through the stone */}
        {Array.from({ length: 6 }, (_, i) => {
          const ph = ((t * 0.02 + i / 6) % 1 + 1) % 1;
          const x = HX - 120 + i * 48;
          return <path key={i} d={`M ${x} ${GROUND - 120 - ph * 300} q 12 -20 0 -40 q -12 -20 0 -40`} stroke={LAVA} strokeWidth={5} fill="none" opacity={(1 - ph) * 0.8} />;
        })}
        <Shadow t={t} x={1600} s={ip(t, [0, d], [1.1, 1.7])} />
        {t > c2 ? <Pop t={t} from={c2 + 10} x={460} y={330} text="no human could survive" size={56} fill={PAPER} /> : null}
      </Svg>
    </PushIn>
  );
};

// ============ 16. BEAT 10 ============
const S16: React.FC<SP> = ({ t, d }) => {
  const c2 = 34;
  if (t < c2) {
    return (
      <Svg t={t}>
        <Room t={t} dark={0.8} />
        <Glow id="last" cx={HX} cy={GROUND - 200} r={500} color={LAVA} intensity={0.6} />
        <LavaBoy t={t} heat={1} veins={1} brow={1} mouth={-0.4} squash={thump(t)} />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#0B0D1A" />
      <Pop t={t} from={c2 + 20} x={960} y={540} text="But something DOES." size={110} fill="#FFE14D" />
      {void d}
    </Svg>
  );
};

// ============ 17. EARTH ============
const S17: React.FC<SP> = ({ t }) => {
  const c2 = 156;
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#0B0D1A" />
      <Stars t={t} />
      <EarthCutaway x={960} y={560} r={360} t={t} />
      <Glow id="core" cx={960} cy={560} r={200} color={HOT} intensity={0.6 + 0.2 * Math.sin(t * 0.2)} />
      <Pop t={t} from={30} x={1610} y={560} text="HEART: the core" size={58} fill="#FFE14D" />
      <Pop t={t} from={80} x={1610} y={640} text="≈ as hot as the Sun's surface" size={44} fill={PAPER} />
      {t > c2 ? (
        <g>
          {[0, 1, 2].map((i) => {
            const a = -Math.PI / 2 + i * 1.0 + t * 0.004;
            return <path key={i} d={`M ${960 + Math.cos(a) * 300} ${560 + Math.sin(a) * 300} A 300 300 0 0 1 ${960 + Math.cos(a + 0.6) * 300} ${560 + Math.sin(a + 0.6) * 300}`} stroke={PAPER} strokeWidth={6} fill="none" markerEnd="" strokeDasharray="16 10" />;
          })}
          <Pop t={t} from={c2 + 10} x={420} y={460} text="VEINS: the mantle" size={56} fill="#FFE14D" />
          <Pop t={t} from={c2 + 60} x={420} y={540} text="flows as fast as" size={44} fill={PAPER} />
          <Pop t={t} from={c2 + 60} x={420} y={590} text="fingernails grow" size={44} fill={PAPER} />
          <path d="M 940 210 l 20 -40 l 20 40" fill={LAVA} stroke={INK} strokeWidth={3} />
          <Pop t={t} from={c2 + 140} x={960} y={150} text="…and it bleeds lava" size={50} fill={LAVA} />
        </g>
      ) : null}
    </Svg>
  );
};

// ============ 18. THE SHIELD ============
const S18: React.FC<SP> = ({ t, d }) => {
  const c2 = 277;
  if (t < c2) {
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill="#0B0D1A" />
        <Stars t={t} />
        <circle cx={-80} cy={560} r={200} fill="#F2C14E" stroke={INK} strokeWidth={4} />
        <Glow id="sun" cx={0} cy={560} r={400} color="#F2B33D" intensity={0.7} />
        <Field x={1150} y={560} r={150} k={ip(t, [30, 60], [0, 1])} t={t} />
        <Planet x={1150} y={560} r={150} color="#6E9AD6" land="#8FB97A" core={1} t={t} />
        {/* solar wind bending around the shield */}
        {Array.from({ length: 7 }, (_, i) => {
          const yy = 260 + i * 100;
          const off = ((t * 6 + i * 70) % 300) - 100;
          const bend = (yy - 560) * 0.9;
          return <path key={i} d={`M ${200 + off} ${yy} Q ${700 + off * 0.3} ${yy} ${780} ${560 + bend * 1.3}`} stroke="#F2C14E" strokeWidth={4} fill="none" opacity={0.7} strokeDasharray="20 16" strokeDashoffset={-t * 4} />;
        })}
        <Pop t={t} from={40} x={1150} y={180} text="magnetic SHIELD" size={64} fill={VIOLET} />
        <Pop t={t} from={130} x={420} y={180} text="deadly solar wind" size={54} fill="#FFE14D" />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <Volcano t={t} night={1} />
      {/* aurora curtains */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${300 + i * 380} 120 q 120 ${60 + Math.sin(t * 0.04 + i) * 40} 260 0 l 0 ${200 + i * 20} q -130 ${50 + Math.sin(t * 0.05 + i) * 30} -260 0 Z`} fill={i % 2 ? "#6FE3A8" : "#56C7A0"} opacity={0.45} />
      ))}
      <Glow id="aur" cx={960} cy={200} r={700} color="#6FE3A8" intensity={0.3} />
      <Hero t={t} x={1100} cap brow={-0.6} mouth={0.8} mouthOpen={0.3} headRot={-14} />
      <Pop t={t} from={c2 + 20} x={760} y={480} text="the northern lights" size={64} fill="#6FE3A8" />
      {void d}
    </Svg>
  );
};

// ============ 19. MARS ============
const S19: React.FC<SP> = ({ t, d }) => {
  const c2 = 187;
  const cool = ip(t, [c2, c2 + 90], [0, 1]);
  const airGone = ip(t, [c2 + 80, d], [0, 1]);
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#0B0D1A" />
      <Stars t={t} />
      <Field x={560} y={560} r={150} k={1} t={t} />
      <Planet x={560} y={560} r={150} color="#6E9AD6" land="#8FB97A" core={1} air={1} t={t} />
      <Field x={1360} y={560} r={130} k={1 - cool} t={t} />
      <Planet x={1360} y={560} r={130} color={mix("#C86A4A", "#A0583E", cool)} core={1 - cool} air={1 - airGone} t={t} />
      {airGone > 0
        ? Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M ${1440 + airGone * 200 + i * 30} ${430 + i * 50} q 60 -20 120 0`} stroke="#9CC3E6" strokeWidth={5} fill="none" opacity={1 - airGone} />
          ))
        : null}
      <Label x={560} y={300} text="EARTH" size={60} fill={PAPER} />
      <Label x={1360} y={300} text="MARS" size={60} fill="#E69A7A" />
      {t > c2 ? <Pop t={t} from={c2 + 10} x={1360} y={820} text="≈ 4 billion years ago" size={52} fill="#FFE14D" /> : null}
      {airGone > 0.8 ? <Pop t={t} from={Math.round(c2 + 80 + 0.8 * (d - c2 - 80))} x={1360} y={900} text="red, cold, empty" size={52} fill={RED} /> : null}
    </Svg>
  );
};

// ============ 20. ALIVE ============
const S20: React.FC<SP> = ({ t, d }) => {
  const c2 = 137;
  if (t < c2) {
    const rise = ip(t, [10, 90], [0, 1], ease);
    return (
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={H} fill="#E9F1F4" />
        <path d={`M 560 ${720 - 320 * rise} L 760 ${720 - 420 * rise} L 1160 ${720 - 420 * rise} L 1360 ${720 - 320 * rise} L 1460 760 L 460 760 Z`} fill="#6E5A4A" stroke={INK} strokeWidth={4} />
        <ellipse cx={960} cy={720 - 420 * rise} rx={90} ry={16} fill={LAVA} stroke={INK} strokeWidth={3} />
        <Glow id="isl" cx={960} cy={720 - 420 * rise} r={240} color={LAVA} intensity={0.5} />
        <rect x={0} y={700} width={W} height={H - 700} fill="#6E9AD6" />
        <path d="M 0 700 q 60 -14 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0" stroke={INK} strokeWidth={3} fill="none" />
        <Pop t={t} from={60} x={960} y={200} text="NEW land: Hawaii, Iceland" size={60} fill={INK} />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#D9CFC0" />
      <path d={`M 300 ${GROUND} L 760 420 L 1000 420 L 1460 ${GROUND} Z`} fill="#6E5A4A" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => {
        const ph = ((t * 0.01 + i / 4) % 1 + 1) % 1;
        return <circle key={i} cx={880 + ph * 300} cy={380 - ph * 220} r={50 + ph * 70} fill="#FBFAF6" stroke={INK} strokeWidth={3} opacity={1 - ph * 0.6} />;
      })}
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M ${1250 + i * 40} ${260 + ((t * 8 + i * 37) % 300)} l -6 26`} stroke="#6E9AD6" strokeWidth={4} />
      ))}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#6E9AD6" opacity={ip(t, [c2, c2 + 120], [0.2, 1])} />
      <Pop t={t} from={c2 + 20} x={420} y={260} text="first AIR + WATER" size={60} />
      <Pop t={t} from={c2 + 0.55 * (d - c2)} x={960} y={170} text="lava blood made Earth ALIVE" size={64} fill={RED} />
    </Svg>
  );
};

// ============ 21. THE TREMOR ============
const S21: React.FC<SP> = ({ t, d }) => {
  const c2 = 230;
  const shake = t > 0.35 * d ? Math.sin(t * 1.3) * 3 * Math.max(0, Math.sin(t * 0.12)) : 0;
  return (
    <AbsoluteFill style={{ translate: `${shake}px 0px` }}>
      <Svg t={t}>
        <Volcano t={t} night={0.8} />
        <Grandpa t={t} x={1260} facing={-1} mouth={t > c2 ? 0.9 : 0.4} />
        <Hero t={t} x={940} facing={1} pose={t > 0.25 * d ? "squat" : "idle"} squat={ip(t, [0.25 * d, 0.32 * d], [0, 1])} hands={t > 0.3 * d ? [[880, GROUND - 4], [1000, GROUND - 4]] : undefined} brow={-0.3} mouth={0.5} mouthOpen={t > c2 ? 0.3 : 0} />
        {t > c2 ? (
          <g>
            <rect x={300} y={560} width={420} height={140} rx={10} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
            <path d={`M 320 630 ${Array.from({ length: 38 }, (_, i) => `L ${320 + i * 10} ${630 + Math.sin(i * 0.9 + t * 0.3) * 30 * Math.max(0.2, Math.sin(i * 0.25 + t * 0.05))}`).join(" ")}`} stroke={RED} strokeWidth={4} fill="none" />
            <Pop t={t} from={c2 + 10} x={510} y={530} text="volcanic tremor (REAL)" size={50} fill={HOT} />
          </g>
        ) : null}
        <Pop t={t} from={30} x={940} y={330} text="normal blood again" size={54} fill={PAPER} />
      </Svg>
    </AbsoluteFill>
  );
};

// ============ 22. ENDING ============
const S22: React.FC<SP> = ({ t, d }) => (
  <PushIn k={ip(t, [0, d], [1, 1.15])} ox={700} oy={500}>
    <Svg t={t}>
      <Volcano t={t} night={1} />
      <Hero t={t} x={880} pose="sit" facing={-1} mouth={0.6} brow={-0.4} />
      <Grandpa t={t} x={1080} pose="sit" facing={-1} mouth={0.6} />
    </Svg>
  </PushIn>
);

// ---------------- HUD ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01],
  ["s02-observatory", S02],
  ["s03-question", S03],
  ["s04-blood", S04],
  ["s05-beat1", S05],
  ["s06-beat2", S06],
  ["s07-beat3", S07],
  ["s08-beat4", S08],
  ["s09-beat5", S09],
  ["s10-low", S10],
  ["s11-photo", S11],
  ["s12-tube", S12],
  ["s13-glass", S13],
  ["s14-vent", S14],
  ["s15-beat9", S15],
  ["s16-beat10", S16],
  ["s17-earth", S17],
  ["s18-shield", S18],
  ["s19-mars", S19],
  ["s20-alive", S20],
  ["s21-tremor", S21],
  ["s22-end", S22],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let label = "";
  let from = 0;
  let temp: number | undefined;
  let tFrom = 0;
  let tTo: number | undefined;
  let tAt = 0;
  for (const [id] of ORDER) {
    if (f < SC[id].from) break;
    const m = META[id];
    let b: number | "EARTH" = m.beat;
    let bFrom = SC[id].from;
    if (m.beat2 && f >= SC[id].from + m.beat2[0]) {
      b = m.beat2[1];
      bFrom = SC[id].from + m.beat2[0];
    }
    const l = b === "EARTH" ? "EARTH" : `HEARTBEAT ${b}`;
    if (l !== label) {
      label = l;
      from = bFrom;
    }
    temp = m.temp;
    tTo = m.temp2 ? m.temp2[1] : undefined;
    tAt = m.temp2 ? SC[id].from + m.temp2[0] : 0;
    tFrom = SC[id].from;
  }
  const k = spring({ frame: f - from, fps, config: { damping: 8, stiffness: 220 } });
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  let tv = temp;
  if (temp !== undefined && tTo !== undefined) tv = Math.round(interpolate(f, [tAt, tAt + 40], [temp, tTo], clamp));
  void tFrom;
  const frac = tv !== undefined ? Math.min(1, (tv - 30) / 1070) : 0;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: label === "EARTH" ? "#2F6FB8" : RED, transformOrigin: "0 50%", letterSpacing: 3, scale: `${1.5 - 0.5 * k}` }}>{label}</div>
      {tv !== undefined ? (
        <div style={{ position: "absolute", right: 56, top: BAR + 40, width: 120, height: 470, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ ...txt, fontSize: 46, color: frac > 0.4 ? RED : INK }}>{tv}°C</div>
          <div style={{ position: "relative", width: 38, height: 360, borderRadius: 19, background: "#FBFAF6", border: "4px solid #2A2A2A", marginTop: 6 }}>
            <div style={{ position: "absolute", left: 6, right: 6, bottom: 6, height: `${Math.max(6, frac * 340)}px`, borderRadius: 13, background: frac > 0.4 ? LAVA : RED }} />
          </div>
          <div style={{ width: 62, height: 62, borderRadius: 31, background: frac > 0.4 ? LAVA : RED, border: "4px solid #2A2A2A", marginTop: -14 }} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "ALIVE";
const DARK_FROM = SC["s09-beat5"].from;
const DARK_TO = SC["s16-beat10"].from + SC["s16-beat10"].dur;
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
        <TitleCard word={WORD} line1="Lava blood would stop any heart." line2="It's what keeps Earth's beating." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const LavaBlood: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
