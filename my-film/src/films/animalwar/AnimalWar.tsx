// "What If Every Animal Declared War on Humans?"  —  word: LOYAL
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist: the dog with the red bandana who keeps saving him is his own dog Biscuit, and the animals' "war camp"
// is a refuge: they fought because they were running out of places to live. Cartoon action only, nobody dies.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, SpeedLines, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Ant, Bear, Bee, Defs, Elephant, Flower, Glow, Helicopter, Hippo, InsectCloud, Mosquito, Orca, Pigeon, Rat, RuinedCity, Sailboat, Savanna, Cat, Wolf, WolfProps, CityScroll } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const ANIMALWAR_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const HS = 1.1; // hero scale
const DOG_FILL = "#E0B47A";

type Cue = [number, string, number];
type Meta = { day: number; score: number; sfx?: Cue[] };
// score = how far the war has tipped toward the animals (0 = humans winning, 1 = animals winning)
const META: Record<string, Meta> = {
  "s01-hook": { day: 30, score: 0.85, sfx: [[0, "caw", 0.3], [0.05, "whoosh", 0.3], [0.2, "pop", 0.4], [0.3, "pop", 0.4], [0.45, "growl", 0.2], [0.75, "step", 0.2], [0.85, "step", 0.2]] },
  "s02-morning": { day: 1, score: 0.5, sfx: [[0.05, "chirp", 0.2], [0.15, "click", 0.4], [0.45, "growl", 0.15], [0.6, "pop", 0.3], [0.8, "flock", 0.2]] },
  "s03-run": { day: 1, score: 0.55, sfx: [[0.03, "whoosh", 0.4], [0.05, "bark", 0.4], [0.3, "pop", 0.4], [0.45, "pop", 0.4], [0.5, "bark", 0.2], [0.7, "squeak", 0.2], [0.8, "bark", 0.25]] },
  "s04-city": { day: 2, score: 0.6, sfx: [[0.03, "flock", 0.45], [0.2, "flock", 0.3], [0.35, "squeak", 0.3], [0.45, "pop", 0.35], [0.55, "squeak", 0.25], [0.7, "caw", 0.4], [0.85, "caw", 0.3]] },
  "s05-crow": { day: 3, score: 0.6, sfx: [[0.1, "flock", 0.3], [0.3, "thud", 0.25], [0.55, "caw", 0.35], [0.6, "heartbeat", 0.25]] },
  "s06-bears": { day: 5, score: 0.65, sfx: [[0.05, "roar", 0.4], [0.3, "pop", 0.35], [0.55, "step", 0.3], [0.7, "hit", 0.4], [0.72, "thud", 0.3], [0.85, "pop", 0.3]] },
  "s07-hippos": { day: 6, score: 0.68, sfx: [[0.05, "roar", 0.3], [0.2, "splash", 0.3], [0.35, "pop", 0.35], [0.66, "step", 0.3], [0.75, "twang", 0.35], [0.8, "twang", 0.3]] },
  "s08-orcas": { day: 8, score: 0.7, sfx: [[0.05, "waves", 0.25], [0.3, "pop", 0.3], [0.45, "splash", 0.3], [0.6, "thud", 0.35], [0.7, "creak", 0.35], [0.78, "bonecrack", 0.2], [0.85, "splash", 0.25]] },
  "s09-bandana": { day: 9, score: 0.7, sfx: [[0.05, "wind", 0.2], [0.3, "heartbeat", 0.2], [0.75, "whoosh", 0.25]] },
  "s10-fight": { day: 10, score: 0.4, sfx: [[0.03, "siren", 0.25], [0.25, "pop", 0.35], [0.4, "pop", 0.35], [0.55, "pop", 0.35], [0.6, "heli", 0.25], [0.85, "warm", 0.2]] },
  "s11-hum": { day: 12, score: 0.45, sfx: [[0.05, "swarm", 0.15], [0.3, "swarm", 0.25], [0.55, "swarm", 0.35], [0.75, "swarm", 0.45], [0.7, "whoosh", 0.3]] },
  "s12-mosquito": { day: 12, score: 0.85, sfx: [[0.0, "swarm", 0.35], [0.1, "pop", 0.4], [0.3, "swarm", 0.3], [0.45, "pop", 0.35], [0.6, "swarm", 0.3], [0.8, "swarm", 0.3]] },
  "s13-ants": { day: 14, score: 0.88, sfx: [[0.05, "rustle", 0.35], [0.25, "rustle", 0.35], [0.35, "pop", 0.4], [0.5, "rustle", 0.3], [0.6, "pop", 0.35], [0.8, "rustle", 0.3]] },
  "s14-bees": { day: 15, score: 0.92, sfx: [[0.05, "swarm", 0.15], [0.3, "whoosh", 0.2], [0.4, "pop", 0.35], [0.7, "cart", 0.25], [0.85, "pop", 0.3]] },
  "s15-low": { day: 18, score: 0.95, sfx: [[0.05, "wind", 0.25], [0.3, "powerdown", 0.25], [0.7, "whoosh", 0.55]] },
  "s16-alley": { day: 20, score: 0.95, sfx: [[0.05, "roar", 0.45], [0.2, "heartbeat", 0.3], [0.45, "bark", 0.45], [0.55, "step", 0.25], [0.65, "step", 0.25], [0.75, "bark", 0.25]] },
  "s17-sightings": { day: 22, score: 0.9, sfx: [[0.05, "squeak", 0.3], [0.1, "bark", 0.35], [0.3, "pop", 0.35], [0.4, "clunk", 0.35], [0.45, "caw", 0.3], [0.55, "pop", 0.35], [0.66, "bark", 0.3], [0.75, "pop", 0.35], [0.85, "pop", 0.4]] },
  "s18-turn": { day: 24, score: 0.8, sfx: [[0.1, "step", 0.2], [0.3, "step", 0.2], [0.5, "pour", 0.3], [0.7, "pop", 0.3], [0.8, "chirp", 0.2], [0.85, "warm", 0.18]] },
  "s19-biscuit": { day: 28, score: 0.75, sfx: [[0.05, "step", 0.2], [0.25, "heartbeat", 0.25], [0.45, "pop", 0.35], [0.6, "bark", 0.35], [0.65, "gasp", 0.25], [0.8, "warm", 0.25]] },
  "s20-refuge": { day: 28, score: 0.7, sfx: [[0.05, "whoosh", 0.25], [0.3, "wind", 0.25], [0.45, "pop", 0.3], [0.6, "pop", 0.3], [0.75, "pop", 0.3], [0.85, "drone", 0.15]] },
  "s21-choice": { day: 30, score: 0.85, sfx: [[0.05, "caw", 0.25], [0.2, "pop", 0.35], [0.3, "pop", 0.35], [0.6, "step", 0.2], [0.75, "heartbeat", 0.3]] },
  "s22-end": { day: 30, score: 0.5, sfx: [[0.05, "step", 0.2], [0.15, "step", 0.2], [0.25, "pop", 0.3], [0.35, "thud", 0.2], [0.45, "chirp", 0.2], [0.7, "warm", 0.22], [0.85, "chirp", 0.2]] },
};

type HP = {
  t: number;
  x: number;
  y?: number;
  scale?: number;
  facing?: 1 | -1;
  pose?: Pose;
  walkPhase?: number;
  brow?: number;
  mouth?: number;
  mouthOpen?: number;
  headRot?: number;
  hands?: [Pt | null, Pt | null];
  squash?: number;
  squat?: number;
  eyesClosed?: boolean;
  noLeash?: boolean;
};
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? HS} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} squash={p.squash} squat={p.squat} eyesClosed={p.eyesClosed} item={p.noLeash ? null : "leash"} />
);
const Shadow: React.FC<{ t: number; x: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={facing} />
  </g>
);
// Biscuit (and other dogs): the wolf drawing with floppy ears and a warm coat
const Dog: React.FC<Omit<WolfProps, "floor"> & { floor?: number; bandana?: boolean; collarRed?: boolean }> = ({ floor, fill, ...p }) => <Wolf floor={floor ?? GROUND} fill={fill ?? DOG_FILL} floppy s={p.s ?? 0.8} {...p} />;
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
const ZoomTo: React.FC<{ p: number; k: number; x: number; y: number; children: React.ReactNode }> = ({ p, k, x, y, children }) => {
  const kk = 1 + (k - 1) * p;
  return <AbsoluteFill style={{ transform: `translate(${(960 - x) * p}px, ${(560 - y) * p}px) scale(${kk})`, transformOrigin: `${x}px ${y}px` }}>{children}</AbsoluteFill>;
};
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

// ---------------- shared sets ----------------
const Sky: React.FC<{ night?: number; dusk?: number }> = ({ night = 0, dusk = 0 }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill={PAPER} />
    {dusk > 0 ? <rect x={0} y={0} width={W} height={GROUND} fill="#F2C9A0" opacity={dusk * 0.5} /> : null}
    {night > 0 ? <rect x={0} y={0} width={W} height={H} fill="#0E1222" opacity={night * 0.75} /> : null}
  </g>
);
const Ground: React.FC<{ fill?: string }> = ({ fill = "#E6DDCB" }) => (
  <g>
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={fill} />
    <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
  </g>
);
// his flat: wall, floor, a big window onto a wire full of pigeons
const Flat: React.FC<{ t: number; night?: number; turn?: number }> = ({ t, night = 0, turn = 0 }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="#EDE5D3" />
    <rect x={0} y={0} width={W} height={H} fill="url(#hatchLight)" opacity={0.25} />
    <rect x={1180} y={180} width={560} height={460} fill={night ? "#1A2034" : "#DCE8F0"} stroke={INK} strokeWidth={5} />
    <line x1={1460} y1={180} x2={1460} y2={640} stroke={INK} strokeWidth={4} />
    <line x1={1180} y1={410} x2={1740} y2={410} stroke={INK} strokeWidth={4} />
    <path d="M 1180 330 Q 1460 360 1740 330" stroke={INK} strokeWidth={2.5} fill="none" />
    {night
      ? null
      : [0, 1, 2, 3, 4, 5].map((i) => (
          <Pigeon key={i} x={1230 + i * 92} y={338 + Math.sin(i) * 4} t={t} s={0.7} facing={turn > i / 6 ? -1 : 1} phase={i} headTilt={turn > i / 6 ? 10 : 0} />
        ))}
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D9C7A6" />
    <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={3} />
    {night ? <rect x={0} y={0} width={W} height={H} fill="#0E1222" opacity={0.6 * night} /> : null}
  </g>
);
const Car: React.FC<{ x: number; floor: number; rot?: number; s?: number }> = ({ x, floor, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${floor}) rotate(${rot}) scale(${s})`}>
    <path d="M -200 -40 L -200 -110 L -120 -110 L -80 -180 L 90 -180 L 140 -110 L 200 -100 L 200 -40 Z" fill="#C9D3DA" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -64 -168 L 80 -168 L 116 -114 L -100 -114 Z" fill="#E6EEF5" stroke={INK} strokeWidth={3} />
    <circle cx={-120} cy={-36} r={36} fill="#3A3A44" stroke={INK} strokeWidth={4} />
    <circle cx={120} cy={-36} r={36} fill="#3A3A44" stroke={INK} strokeWidth={4} />
  </g>
);
const Bandana: React.FC<{ x: number; y: number; r?: number; label?: string; t: number; from: number }> = ({ x, y, r = 60, label, t, from }) =>
  t < from ? null : (
    <g opacity={ip(t, [from, from + 8], [0, 1])}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="12 8" />
      {label ? <Label x={x} y={y - r - 20} text={label} size={52} fill={RED} /> : null}
    </g>
  );
const Wire: React.FC<{ y: number }> = ({ y }) => <path d={`M 0 ${y} Q ${W / 2} ${y + 40} ${W} ${y}`} stroke={INK} strokeWidth={3} fill="none" />;
type SP = { t: number; d: number; abs: number };

// ============ 1. HOOK: day 30, the standoff ============
const Standoff: React.FC<{ t: number; dogX: number; dogFacing?: 1 | -1; dogLie?: boolean; humans?: number; calm?: number }> = ({ t, dogX, dogFacing = -1, dogLie = false, humans = 0, calm = 0 }) => (
  <g>
    <RuinedCity t={t} dusk={0.8} />
    <InsectCloud cx={1560} cy={250} rx={360} ry={100} t={t} n={160} opacity={1 - calm * 0.8} />
    {[1250, 1340, 1440, 1560, 1690, 1820].map((cx, i) => (
      <Pigeon key={i} crow x={cx} y={GROUND - 470 - (i % 2) * 70} t={t} s={0.7} facing={-1} phase={i} eyesGlow={calm < 0.5} />
    ))}
    <Wolf x={1300} floor={GROUND} t={t} s={0.75} facing={-1} snarl={calm < 0.5} fill="#B8BCC6" lie={calm > 0.5} />
    <Bear x={1640} floor={GROUND} t={t} s={0.95} facing={-1} stand={calm < 0.5} sit={calm >= 0.5} roar={calm < 0.5 ? 0.3 + 0.2 * Math.sin(t * 0.1) : 0} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <Rat key={i} x={1150 + i * 90} y={GROUND + 30 + (i % 2) * 24} t={t} s={0.7} facing={-1} run={calm < 0.5 ? 0.3 : 0} phase={i} />
    ))}
    {Array.from({ length: humans }, (_, i) => (
      <Character key={i} x={60 + i * 120} y={GROUND} t={t} scale={0.95} tint={["#9CC3A6", "#C7A6E0", "#9CC3E6", "#E6B8A2"][i % 4]} brow={0.4 - calm * 0.4} mouth={-0.2 + calm * 0.5} />
    ))}
    <Dog x={dogX} t={t} facing={dogFacing} bandana lie={dogLie} s={0.75} tailUp={0.4} />
  </g>
);
const S01: React.FC<SP> = ({ t, d }) => {
  const dogX = ip(t, [0.45 * d, 0.95 * d], [1150, 870], ease);
  return (
    <PushIn k={ip(t, [0, d], [1, 1.12])} ox={860} oy={GROUND - 120}>
      <Svg t={t}>
        <Standoff t={t} dogX={dogX} />
        <Hero t={t} x={520} brow={0.7} mouth={-0.4} />
        <Pop t={t} from={0.15 * d} x={520} y={GROUND - 400} text="8 billion humans" size={60} fill="#FFE14D" />
        <Pop t={t} from={0.27 * d} x={1450} y={GROUND - 520} text="20 quadrillion ants" size={60} fill="#FFE14D" />
        <Pop t={t} from={0.75 * d} x={dogX} y={GROUND - 210} text="1 dog" size={66} fill={RED} />
      </Svg>
    </PushIn>
  );
};

// ============ 2. DAY 1 MORNING ============
const S02: React.FC<SP> = ({ t, d }) => {
  const c2 = 147;
  const turn = ip(t, [c2 + 40, d - 20], [0, 1]);
  return (
    <Svg t={t}>
      <Flat t={t} turn={turn} />
      <Hero t={t} x={560} pose="squat" squat={t < c2 ? 0.45 : 0.3} brow={t < c2 ? -0.2 : 0.6} mouth={t < c2 ? 0.7 : -0.1} hands={[null, [830, GROUND - 150]]} />
      <path d={`M 640 ${GROUND - 160} Q 740 ${GROUND - 120} 830 ${GROUND - 150}`} stroke={RED} strokeWidth={5} fill="none" />
      <Dog x={900} t={t} facing={1} collar s={0.85} headDown={t < c2 ? 0 : -0.1} tailUp={t < c2 ? 0.8 : 0} earsFlat={t > c2} />
      {t > c2 ? <Label x={1050} y={GROUND - 260} text="!" size={90} fill={RED} opacity={ip(t, [c2, c2 + 8], [0, 1])} /> : null}
      <Pop t={t} from={0.6 * d} x={1460} y={720} text="every pigeon… staring back" size={56} />
    </Svg>
  );
};

// ============ 3. SHE RUNS. THEY ALL RUN ============
const S03: React.FC<SP> = ({ t, d }) => {
  const c2 = 120;
  if (t < c2) {
    return (
      <AbsoluteFill>
        <Svg t={t}>
          <Flat t={t} turn={1} />
          <Hero t={t} x={560} brow={1} mouth={-0.5} mouthOpen={0.6} hands={[null, [720, GROUND - 170]]} />
          <path d={`M 690 ${GROUND - 180} Q 730 ${GROUND - 120} 720 ${GROUND - 70}`} stroke={RED} strokeWidth={5} fill="none" />
          <path d={`M 712 ${GROUND - 70} q 20 10 0 24 q -20 -10 0 -24`} stroke={RED} strokeWidth={6} fill="none" />
          <Dog x={ip(t, [4, 40], [900, 2200])} t={t} facing={1} run={1} s={0.85} />
          <Label x={1000} y={300} text="empty leash" size={60} opacity={ip(t, [50, 60], [0, 1])} />
        </Svg>
        <At from={4}>
          <SpeedLines cx={1100} cy={GROUND - 120} />
        </At>
      </AbsoluteFill>
    );
  }
  const k = t - c2;
  return (
    <Svg t={t}>
      <CityScroll offset={k * 6} t={t} />
      <Ground />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Dog key={i} x={((k * 18 + i * 360) % 2400) - 240} t={t} facing={1} run={1} phase={i} s={0.55 + (i % 3) * 0.08} fill={["#E0B47A", "#F7F3EA", "#8E7A64", "#D8CDB4", "#B8BCC6", "#E6C9A0"][i]} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Cat key={i} x={((k * 14 + i * 520 + 200) % 2400) - 240} y={GROUND + 60} t={t} s={0.5} facing={1} />
      ))}
      <Pop t={t} from={c2 + 20} x={620} y={250} text="900 million dogs" size={70} />
      <Pop t={t} from={c2 + 0.45 * (d - c2)} x={1300} y={340} text="600 million cats" size={70} />
    </Svg>
  );
};

// ============ 4. DAY 2: CITY ANIMALS ============
const S04: React.FC<SP> = ({ t, d }) => {
  const c2 = 216;
  if (t < c2) {
    const k = ip(t, [0, c2], [0, 1]);
    return (
      <Svg t={t}>
        <CityScroll offset={0} t={t} />
        <Ground />
        <InsectCloud cx={960} cy={260} rx={900 * Math.min(1, k * 2)} ry={200} t={t} n={40} color="#6E7280" opacity={0.5} />
        {Array.from({ length: 16 }, (_, i) => (
          <Pigeon key={i} fly x={((t * (6 + (i % 4)) + i * 140) % 2200) - 140} y={140 + (i % 5) * 70 + Math.sin(i) * 20} t={t} s={0.55 + (i % 3) * 0.1} phase={i} />
        ))}
        <rect x={860} y={GROUND - 6} width={200} height={20} fill="#3A3A44" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 9 }, (_, i) => {
          const start = 0.35 * c2 + i * 8;
          if (t < start) return null;
          return <Rat key={i} x={960 + (i % 2 ? 1 : -1) * (t - start) * 9} y={GROUND + 50 + (i % 3) * 40} t={t} s={1.2} facing={i % 2 ? 1 : -1} phase={i} />;
        })}
        <Pop t={t} from={0.12 * d} x={480} y={180} text="billions of pigeons" size={58} fill={RED} />
        <Pop t={t} from={0.45 * c2} x={1460} y={GROUND - 100} text="≈ 1 rat per person" size={56} />
      </Svg>
    );
  }
  return (
    <PushIn k={ip(t, [c2, d], [1, 1.12])} ox={960} oy={500}>
      <Svg t={t}>
        <Sky />
        <Wire y={480} />
        <Pigeon crow x={960} y={520} t={t} s={4} facing={-1} headTilt={ip(t, [c2 + 20, c2 + 40], [0, 18])} />
        <Pop t={t} from={c2 + 50} x={960} y={270} text="remembers faces for YEARS" size={72} fill={RED} />
      </Svg>
    </PushIn>
  );
};

// ============ 5. THEY REMEMBER YOU ============
const S05: React.FC<SP> = ({ t, d }) => {
  const land = ip(t, [0, 0.3 * d], [0, 1], ease);
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <CityScroll offset={200} t={t} />
        <Ground />
        <Hero t={t} x={720} pose="squat" squat={0.55} brow={0.9} mouth={-0.4} />
        <Car x={1060} floor={GROUND} s={1.1} />
        <Pigeon crow x={lerp(1700, 1080, land)} y={lerp(200, GROUND - 200, land)} t={t} s={1.3} facing={-1} fly={land < 1} headTilt={land >= 1 ? 22 : 0} />
        <Shadow t={t} x={260} s={0.9} k={ip(t, [0.5 * d, 0.6 * d], [0, 0.55])} facing={1} />
      </Svg>
      <SText text="They remember who you are." from={82} dur={d - 82} x={900} y={150} size={64} />
    </AbsoluteFill>
  );
};

// ============ 6. DAY 5: BEARS ============
const S06: React.FC<SP> = ({ t }) => {
  const c2 = 244;
  if (t < c2) {
    const bx = ip(t, [0, 0.45 * c2], [2100, 1300], ease);
    return (
      <Svg t={t}>
        <Sky />
        <path d={`M 0 ${GROUND - 120} Q 500 ${GROUND - 220} 1000 ${GROUND - 140} T ${W} ${GROUND - 160} L ${W} ${GROUND} L 0 ${GROUND} Z`} fill="#DDE3C8" stroke={INK} strokeWidth={3} />
        <Ground fill="#E2DCC0" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <line x1={200 + i * 140} y1={GROUND} x2={200 + i * 140} y2={GROUND - 120} stroke={INK} strokeWidth={8} />
          </g>
        ))}
        <path d={`M 200 ${GROUND - 90} L 900 ${GROUND - 90} M 200 ${GROUND - 50} L 900 ${GROUND - 50}`} stroke={INK} strokeWidth={4} />
        <Bear x={bx} floor={GROUND} t={t} s={1.1} facing={-1} walk={t < 0.45 * c2 ? 1 : 0} stand={t > 0.55 * c2} roar={t > 0.6 * c2 ? 1 : 0} />
        <Pop t={t} from={0.3 * c2} x={560} y={250} text="300 kg = 4 men" size={66} />
        <Pop t={t} from={0.55 * c2} x={560} y={340} text="faster than Usain Bolt" size={58} fill={RED} />
      </Svg>
    );
  }
  const flip = ip(t, [c2 + 10, c2 + 30], [0, 1], Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Sky />
        <Ground fill="#E2DCC0" />
        <Car x={lerp(1000, 1250, flip)} floor={GROUND - 140 * Math.sin(Math.PI * flip) - 200 * flip} rot={180 * flip} s={1.1} />
        <Bear x={700} floor={GROUND} t={t} s={1.1} facing={1} roar={flip > 0.2 ? 0.6 : 0} />
        <Pop t={t} from={c2 + 30} x={1250} y={260} text="CRUNCH" size={90} fill={RED} rot={-6} />
      </Svg>
      <At from={c2 + 28}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 7. DAY 6: HIPPOS & ELEPHANTS ============
const S07: React.FC<SP> = ({ t, d }) => {
  const c2 = 253;
  if (t < c2) {
    const charge = ip(t, [0.15 * c2, 0.5 * c2], [0, 1], ease);
    return (
      <Svg t={t}>
        <Savanna t={t} trees={1} />
        <rect x={1100} y={GROUND - 20} width={820} height={H - GROUND + 20} fill="#9CC3E6" opacity={0.8} />
        <path d={`M 1100 ${GROUND - 20} L ${W} ${GROUND - 20}`} stroke={INK} strokeWidth={3} />
        <g transform={`rotate(${charge * 30} 1500 ${GROUND - 10})`}>
          <path d={`M 1360 ${GROUND - 30} L 1640 ${GROUND - 30} L 1600 ${GROUND + 10} L 1400 ${GROUND + 10} Z`} fill="#B98C52" stroke={INK} strokeWidth={4} />
        </g>
        <Hippo x={lerp(1500, 900, charge)} floor={GROUND + 10} t={t} s={1} facing={-1} walk={charge > 0 && charge < 1 ? 1 : 0} roar={charge > 0.8 ? 1 : 0.2} />
        <Pop t={t} from={0.1 * c2} x={560} y={240} text="not the lion…" size={60} />
        <Pop t={t} from={0.35 * c2} x={560} y={330} text="the HIPPO" size={90} fill={RED} />
        <Pop t={t} from={0.6 * c2} x={560} y={420} text="3 tonnes" size={60} />
      </Svg>
    );
  }
  const walk = ip(t, [c2, d], [0, 1]);
  return (
    <Svg t={t}>
      <Savanna t={t} trees={1} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const px = 400 + i * 160;
        const hitT = lerp(1800, 400, ip(px, [400, 1360], [0, 1]));
        const knocked = 1800 - walk * 1600 < px + 260;
        void hitT;
        return <line key={i} x1={px} y1={GROUND} x2={px + (knocked ? -60 : 0)} y2={GROUND - (knocked ? 40 : 130)} stroke={INK} strokeWidth={8} />;
      })}
      <Elephant x={1800 - walk * 1600} floor={GROUND} t={t} s={0.9} facing={-1} walk={1} />
      <Pop t={t} from={c2 + 10} x={960} y={200} text="fences = string" size={70} />
    </Svg>
  );
};

// ============ 8. DAY 8: ORCAS ============
const S08: React.FC<SP> = ({ t, d }) => {
  const c2 = 145;
  const sea = 640;
  const snap = 0.75 * d;
  const ang = t * 0.03;
  const ox = 960 + Math.cos(ang) * 520;
  const oy = sea + 150 + Math.sin(ang) * 40;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <rect x={0} y={0} width={W} height={sea} fill="#EAF0F2" />
        <rect x={0} y={sea} width={W} height={H - sea} fill="#9CC3E6" />
        <rect x={0} y={sea} width={W} height={H - sea} fill="url(#hatchLight)" opacity={0.3} />
        <Orca x={ox} y={oy} t={t} s={0.8} facing={Math.sin(ang) > 0 ? -1 : 1} />
        <Sailboat x={960} y={sea} t={t} s={1.1} rudder={t < snap ? 1 : 0} tilt={t > snap ? 4 : 0} />
        <path d={`M 0 ${sea} Q 240 ${sea - 12} 480 ${sea} T 960 ${sea} T 1440 ${sea} T ${W} ${sea}`} stroke={INK} strokeWidth={3} fill="none" />
        {t > snap ? <path d={`M ${760 + (t - snap) * 4} ${sea + 60 + (t - snap) * 2} l -10 50 l 24 0 Z`} fill="#ECE5D6" stroke={INK} strokeWidth={3} /> : null}
        <Pop t={t} from={0.2 * c2} x={480} y={200} text="REAL: since 2020" size={66} fill={RED} />
        <Pop t={t} from={c2 + 30} x={1420} y={200} text="hundreds of boats" size={60} />
        <Pop t={t} from={snap} x={700} y={sea - 400} text="SNAP" size={80} fill={RED} rot={-8} />
      </Svg>
      <At from={snap}>
        <Flash />
      </At>
    </AbsoluteFill>
  );
};

// ============ 9. DAY 9: THE RED BANDANA ============
const S09: React.FC<SP> = ({ t, d }) => {
  const gone = 0.8 * d;
  return (
    <PushIn k={ip(t, [0, d], [1, 1.08])} ox={400} oy={GROUND - 200}>
      <Svg t={t}>
        <RuinedCity t={t} />
        <Hero t={t} x={400} brow={0.5} mouth={-0.2} hands={[[440, GROUND - 210], null]} />
        {t < gone ? <Dog x={1560} t={t} facing={-1} bandana s={0.42} /> : null}
        <Bandana x={1590} y={GROUND - 100} r={90} label="red bandana" t={t} from={0.3 * d} />
        {t > gone ? <Label x={1590} y={GROUND - 40} text="…gone" size={56} opacity={ip(t, [gone, gone + 10], [0, 1])} /> : null}
      </Svg>
    </PushIn>
  );
};

// ============ 10. DAY 10: HUMANS FIGHT BACK ============
const S10: React.FC<SP> = ({ t, d }) => {
  const c2 = 251;
  const flash = Math.floor(t / 6) % 2;
  return (
    <Svg t={t}>
      <Sky />
      <Ground />
      <Helicopter x={ip(t, [0.5 * d, d], [-200, 1200])} y={420} t={t} s={0.9} />
      {[0, 1, 2].map((i) => (
        <Character key={i} x={300 + i * 170} y={GROUND} t={t} scale={1} tint={["#9CC3A6", "#9CC3E6", "#E6B8A2"][i]} brow={-0.4} mouth={0.2} />
      ))}
      <rect x={760} y={GROUND - 130} width={120} height={70} rx={10} fill="#C9D3DA" stroke={INK} strokeWidth={4} />
      <rect x={790} y={GROUND - 150} width={60} height={20} fill={flash ? "#D6455D" : "#6E9AD6"} stroke={INK} strokeWidth={3} />
      <circle cx={790} cy={GROUND - 54} r={20} fill="#3A3A44" />
      <circle cx={850} cy={GROUND - 54} r={20} fill="#3A3A44" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={1040 + i * 80} y1={GROUND} x2={1040 + i * 80} y2={GROUND - 220} stroke={INK} strokeWidth={9} />
      ))}
      <path d={`M 1040 ${GROUND - 200} L 1440 ${GROUND - 200} M 1040 ${GROUND - 130} L 1440 ${GROUND - 130} M 1040 ${GROUND - 60} L 1440 ${GROUND - 60}`} stroke={INK} strokeWidth={4} />
      <Bear x={1700} floor={GROUND} t={t} s={0.85} facing={-1} />
      <Pop t={t} from={0.2 * d} x={400} y={230} text="tools" size={66} />
      <Pop t={t} from={0.35 * d} x={720} y={230} text="cities" size={66} />
      <Pop t={t} from={0.5 * d} x={1040} y={230} text="teamwork" size={66} />
      <Pop t={t} from={c2 + 10} x={960} y={350} text="we might WIN?" size={72} fill="#3F8F5A" />
    </Svg>
  );
};

// ============ 11. DAY 12: THE HUM ============
const S11: React.FC<SP> = ({ t, d }) => {
  const c2 = 121;
  const grow = ip(t, [0, d], [0.15, 1]);
  return (
    <PushIn k={ip(t, [0, d], [1, 1.1])} ox={1500} oy={400}>
      <Svg t={t}>
        <Sky dusk={0.7} />
        <Ground fill="#E2DCC0" />
        <InsectCloud cx={lerp(1900, 1450, grow)} cy={lerp(GROUND - 80, 380, grow)} rx={500 * grow} ry={220 * grow} t={t} n={220} />
        <Hero t={t} x={500} brow={0.8} mouth={-0.3} headRot={8} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${1000 + i * 40} ${520 - i * 30} q 20 -16 40 0 q 20 16 40 0`} stroke={INK} strokeWidth={3} fill="none" opacity={0.6 + 0.4 * Math.sin(t * 0.3 + i)} />
        ))}
        <Pop t={t} from={0.15 * d} x={1000} y={380} text="mmmmmMMMM" size={60} />
        {t > c2 ? <Label x={500} y={220} text="the small ones" size={70} fill={RED} opacity={ip(t, [c2 + 10, c2 + 20], [0, 1])} /> : null}
      </Svg>
    </PushIn>
  );
};

// ============ 12. MOSQUITOES ============
const S12: React.FC<SP> = ({ t, d }) => {
  const c2 = 143;
  return (
    <Svg t={t}>
      <Sky />
      <InsectCloud cx={960} cy={520} rx={960} ry={380} t={t} n={260} opacity={0.6} />
      <Mosquito x={960} y={580} t={t} s={3.2} facing={-1} />
      <Pop t={t} from={0.08 * d} x={960} y={250} text="DEADLIEST ANIMAL ON EARTH" size={76} fill={RED} />
      <Pop t={t} from={c2 + 30} x={960} y={930} text="hundreds of thousands of deaths / year (real)" size={50} />
    </Svg>
  );
};

// ============ 13. ANTS ============
const S13: React.FC<SP> = ({ t, d }) => {
  const c2 = 139;
  if (t < c2) {
    return (
      <Svg t={t}>
        <Sky />
        <Ground fill="#E2D6BE" />
        {Array.from({ length: 160 }, (_, i) => (
          <Ant key={i} x={((i * 53 + t * (4 + (i % 3))) % 2100) - 90} y={GROUND + 20 + ((i * 29) % 170)} t={t} s={0.9 + (i % 3) * 0.2} facing={1} phase={i} />
        ))}
        <Hero t={t} x={1500} brow={1} mouth={-0.4} mouthOpen={0.4} />
        <Pop t={t} from={0.45 * c2} x={700} y={300} text="20 QUADRILLION" size={96} fill={RED} />
      </Svg>
    );
  }
  const tilt = ip(t, [c2 + 0.4 * (d - c2), c2 + 0.6 * (d - c2)], [0, -10], ease);
  return (
    <Svg t={t}>
      <Sky />
      <Ground fill="#E2D6BE" />
      <Pop t={t} from={c2 + 10} x={960} y={250} text="2.5 MILLION ants per human" size={70} fill={RED} />
      <path d={`M 960 ${GROUND} L 920 ${GROUND - 140} L 1000 ${GROUND - 140} Z`} fill="#ECE5D6" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${tilt} 960 ${GROUND - 150})`}>
        <rect x={360} y={GROUND - 160} width={1200} height={20} fill="#B98C52" stroke={INK} strokeWidth={4} />
        <path d={`M 400 ${GROUND - 160} Q 560 ${GROUND - 330} 720 ${GROUND - 160} Z`} fill="#5A3A2A" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 24 }, (_, i) => (
          <Ant key={i} x={420 + (i % 8) * 36} y={GROUND - 160 - Math.floor(i / 8) * 40 - 20} t={t} s={1} phase={i} />
        ))}
        <Label x={560} y={GROUND - 360} text="ANTS" size={60} />
        <Bear x={1340} floor={GROUND - 160} t={t} s={0.45} facing={-1} />
        <Elephant x={1150} floor={GROUND - 160} t={t} s={0.3} facing={-1} />
        <Pigeon x={1480} y={GROUND - 160} t={t} s={0.8} facing={-1} />
        <Label x={1350} y={GROUND - 380} text="all wild birds + mammals" size={46} />
      </g>
    </Svg>
  );
};

// ============ 14. BEES STOP ============
const S14: React.FC<SP> = ({ t, d }) => {
  const c2 = 104;
  if (t < c2) {
    const wilt = ip(t, [0.3 * c2, c2], [0, 1]);
    return (
      <Svg t={t}>
        <Sky />
        <Ground fill="#E2DCC0" />
        {Array.from({ length: 10 }, (_, i) => (
          <Flower key={i} x={160 + i * 170} floor={GROUND} t={t} s={1.3} wilt={wilt} color={["#F2C14E", "#E6A0B4", "#F2C14E", "#B6A0E6"][i % 4]} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <Bee key={i} x={300 + i * 330 + t * 10} y={GROUND - 260 - (i % 2) * 60 - t * 2} t={t + i * 5} s={1.1} />
        ))}
      </Svg>
    );
  }
  const k = ip(t, [c2, d], [0, 1]);
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#EDE8DC" />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x={260} y={300 + r * 200} width={1400} height={16} fill="#C9C2B2" stroke={INK} strokeWidth={3} />
          {Array.from({ length: 14 }, (_, i) => {
            if ((i * 7 + r * 3) % 14 < k * 16) return null;
            return <rect key={i} x={290 + i * 96} y={300 + r * 200 - 90} width={70} height={90} fill={["#F2C14E", "#E6A0B4", "#9CC3A6", "#E6B8A2"][(i + r) % 4]} stroke={INK} strokeWidth={3} />;
          })}
        </g>
      ))}
      <Pop t={t} from={c2 + 10} x={960} y={240} text="3 of 4 crop types need pollinators" size={62} fill={RED} />
      <Pop t={t} from={c2 + 0.6 * (d - c2)} x={960} y={950} text="EMPTY" size={80} fill={RED} />
    </Svg>
  );
};

// ============ 15. LOW POINT ============
const S15: React.FC<SP> = ({ t, d }) => {
  const c2 = 207;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Flat t={t} night={1} />
        <Hero t={t} x={760} pose="squat" squat={0.7} brow={1} mouth={-0.5} hands={[[800, GROUND - 120], [830, GROUND - 110]]} />
        <path d={`M 800 ${GROUND - 120} q 30 60 90 80`} stroke={RED} strokeWidth={5} fill="none" />
        <Shadow t={t} x={1400} s={ip(t, [0, d], [1.6, 2.2])} />
        <Pop t={t} from={0.2 * d} x={560} y={230} text="no people. no power." size={56} fill={PAPER} />
      </Svg>
      <SText text="She left you. Everything left you." from={c2 - 6} dur={d - c2 + 6} x={1300} y={110} size={60} />
    </AbsoluteFill>
  );
};

// ============ 16. DAY 20: THE ALLEY ============
const S16: React.FC<SP> = ({ t, d }) => {
  const c2 = 130;
  const turn = t > c2 + 20;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <RuinedCity t={t} night={0.75} />
        <Hero t={t} x={320} brow={1} mouth={-0.5} mouthOpen={0.4} facing={1} />
        <Bear x={turn ? ip(t, [c2 + 30, d], [900, 2300]) : 950} floor={GROUND} t={t} s={1} facing={turn ? 1 : -1} stand={!turn} walk={turn ? 1 : 0} roar={!turn ? 0.8 : 0} eyesGlow />
        {t > c2 ? <Label x={1700} y={GROUND - 300} text="WOOF!" size={80} fill="#FFE14D" opacity={ip(t, [c2, c2 + 6], [0, 1])} rot={-8} /> : null}
        {t > c2 && t < c2 + 40 ? <path d={`M 1880 ${GROUND - 80} L 1940 ${GROUND - 40} L 1880 ${GROUND - 20} Z`} fill={RED} stroke={INK} strokeWidth={3} /> : null}
        <Pop t={t} from={0.2 * c2} x={700} y={230} text="nowhere to run" size={60} fill={PAPER} />
      </Svg>
    </AbsoluteFill>
  );
};

// ============ 17. SIX TIMES ============
const S17: React.FC<SP> = ({ t, d }) => {
  const part = Math.min(5, Math.floor((t / d) * 6));
  const pt = t - (part * d) / 6;
  const kinds = ["rats", "bins", "crows", "bear", "rats", "wolves"];
  const kind = kinds[part];
  return (
    <Svg t={t}>
      <RuinedCity t={t} night={part % 2 ? 0.5 : 0} />
      <Hero t={t} x={420} pose="squat" squat={0.5} brow={0.9} mouth={-0.3} />
      {kind === "rats"
        ? Array.from({ length: 8 }, (_, i) => <Rat key={i} x={1000 + i * 90 + pt * 6} y={GROUND + 40 + (i % 3) * 30} t={t} s={0.8} facing={1} phase={i} />)
        : null}
      {kind === "bins" || kind === "crows" ? (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`rotate(${ip(pt, [0, 8], [0, 80])} ${900 + i * 100} ${GROUND})`}>
              <rect x={860 + i * 100} y={GROUND - 120} width={80} height={120} fill="#9DA2AE" stroke={INK} strokeWidth={4} />
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <Pigeon key={i} crow fly x={1300 + i * 120 + pt * 8} y={300 + (i % 2) * 60 - pt * 3} t={t} s={0.9} facing={1} phase={i} />
          ))}
        </g>
      ) : null}
      {kind === "bear" ? <Bear x={1100 + pt * 10} floor={GROUND} t={t} s={0.9} facing={1} walk={1} /> : null}
      {kind === "wolves"
        ? [0, 1].map((i) => <Wolf key={i} x={1100 + i * 240 + pt * 12} floor={GROUND} t={t} s={0.7} facing={1} run={1} phase={i} fill="#B8BCC6" />)
        : null}
      <path d={`M 1880 ${GROUND - 100} L 1940 ${GROUND - 60} L 1880 ${GROUND - 40} Z`} fill={RED} stroke={INK} strokeWidth={3} opacity={pt < 14 ? 1 : 0} />
      <Label x={1600} y={260} text={`x${part + 1}`} size={110} fill={RED} />
    </Svg>
  );
};

// ============ 18. DAY 24: HE STOPS FIGHTING ============
const S18: React.FC<SP> = ({ t, d, abs }) => {
  const c2 = 184;
  if (t < c2) {
    return (
      <Svg t={t}>
        <CityScroll offset={t * 3} t={t} />
        <Ground />
        {Array.from({ length: 10 }, (_, i) => {
          const px = ((i * 220 - t * 3) % 2200) + 200;
          return <ellipse key={i} cx={px} cy={GROUND + 60 + (i % 2) * 30} rx={14} ry={10} fill="#8E7A64" opacity={0.7} />;
        })}
        <Hero t={t} x={760} pose="walk" walkPhase={t * 0.3} brow={-0.4} mouth={0.1} />
        <Shadow t={t} x={240} s={ip(t, [0, d], [1.2, 0.8])} k={0.6} facing={1} />
        <Pop t={t} from={0.3 * d} x={760} y={260} text="follow the trail" size={60} />
      </Svg>
    );
  }
  const k = ip(t, [c2, d], [0, 1]);
  return (
    <Svg t={t}>
      <RuinedCity t={t} />
      <ellipse cx={800} cy={GROUND + 30} rx={60} ry={18} fill="#9CC3E6" stroke={INK} strokeWidth={3} />
      <Hero t={t} x={600} pose="squat" squat={0.5} brow={-0.2} mouth={0.5} hands={[[720, GROUND - 40], null]} />
      {[0, 1, 2, 3].map((i) => (
        <Flower key={i} x={1050 + i * 140} floor={GROUND} t={t} s={ip(k, [i * 0.15, i * 0.15 + 0.3], [0.01, 1.1])} color={["#F2C14E", "#E6A0B4"][i % 2]} />
      ))}
      {k > 0.6 ? <Bee x={1300} y={GROUND - 200} t={t} s={1} /> : null}
      {k > 0.4 ? <Dog x={260} t={t} facing={1} s={0.55} fill="#B8BCC6" headDown={0.8} /> : null}
      <Shadow t={t} x={1700} s={ip(t, [c2, d], [0.8, 0.45])} k={ip(t, [c2, d], [0.5, 0.15])} />
      <Pop t={t} from={c2 + 10} x={960} y={220} text="water for the strays" size={56} />
      <Pop t={t} from={c2 + 0.4 * (d - c2)} x={960} y={300} text="flowers for the bees" size={56} />
      {void abs}
    </Svg>
  );
};

// ============ 19. DAY 28: BISCUIT ============
const S19: React.FC<SP> = ({ t, d }) => {
  const c2 = 231;
  const z = ip(t, [0.3 * d, 0.45 * d], [0, 1], ease);
  const unz = ip(t, [c2 - 10, c2 + 10], [1, 0], ease);
  const p = Math.min(z, unz);
  const dogX = ip(t, [0, 0.25 * d], [1500, 1150], ease);
  const nx = dogX + 92 * 0.95 - 20;
  const ny = GROUND - 140;
  return (
    <AbsoluteFill>
      <ZoomTo p={p} k={2.6} x={nx} y={ny}>
        <Svg t={t}>
          <Sky />
          <path d={`M 0 ${GROUND} Q 960 ${GROUND - 60} ${W} ${GROUND}`} fill="#DDE3C8" />
          <Ground fill="#DDE3C8" />
          {[300, 1700].map((tx) => (
            <g key={tx}>
              <line x1={tx} y1={GROUND} x2={tx} y2={GROUND - 260} stroke={INK} strokeWidth={14} />
              <circle cx={tx} cy={GROUND - 330} r={120} fill="#B9D3A6" stroke={INK} strokeWidth={4} />
            </g>
          ))}
          <Hero t={t} x={760} pose={t > c2 + 30 ? "squat" : "idle"} squat={0.5} brow={t > c2 ? -0.3 : 0.6} mouth={t > c2 ? 0.9 : -0.1} hands={t > c2 + 30 ? [[900, GROUND - 150], [960, GROUND - 160]] : undefined} />
          <Dog x={t > c2 + 30 ? 1000 : dogX} t={t} facing={-1} bandana s={0.95} tailUp={t > c2 ? 1 : 0.3} mouthOpen={t > c2 ? 0.4 : 0} />
        </Svg>
      </ZoomTo>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <Label x={960} y={240} text="a strip of her blanket" size={70} fill={RED} opacity={ip(t, [0.45 * d, 0.5 * d], [0, 1]) * unz} />
        <Pop t={t} from={c2 + 5} x={960} y={250} text="BISCUIT" size={120} fill={RED} />
      </svg>
    </AbsoluteFill>
  );
};

// ============ 20. THE REFUGE ============
const S20: React.FC<SP> = ({ t, d }) => {
  const c2 = 149;
  const reveal = ip(t, [c2, c2 + 30], [0, 1]);
  return (
    <PushIn k={ip(t, [0, d], [1, 1.08])} ox={960} oy={GROUND - 200}>
      <Svg t={t}>
        <Savanna t={t} dry={1} heat={0.6} dusk={0.6} trees={0} />
        {[220, 520, 1580].map((bx, i) => (
          <g key={i}>
            <path d={`M ${bx} ${GROUND} L ${bx} ${GROUND - 260} M ${bx} ${GROUND - 160} l -50 -60 M ${bx} ${GROUND - 200} l 40 -50`} stroke="#3A3A44" strokeWidth={10} strokeLinecap="round" />
          </g>
        ))}
        <path d={`M 700 ${GROUND + 70} Q 1000 ${GROUND + 40} 1400 ${GROUND + 80} L 1400 ${GROUND + 120} Q 1000 ${GROUND + 90} 700 ${GROUND + 110} Z`} fill="#C9B08A" stroke={INK} strokeWidth={3} />
        <path d={`M 780 ${GROUND + 90} l 40 10 l 30 -8 M 1100 ${GROUND + 95} l 50 8`} stroke={INK} strokeWidth={2} />
        <g opacity={reveal}>
          <Elephant x={1150} floor={GROUND} t={t} s={0.6} facing={-1} />
          <Bear x={760} floor={GROUND} t={t} s={0.6} sit facing={1} />
          <Dog x={1450} t={t} s={0.6} facing={-1} lie fill="#B8BCC6" />
          {[0, 1, 2].map((i) => (
            <Pigeon key={i} x={900 + i * 120} y={GROUND} t={t} s={0.7} phase={i} />
          ))}
        </g>
        <Hero t={t} x={ip(t, [0, c2], [-100, 380])} pose={t < c2 ? "walk" : "idle"} walkPhase={t * 0.3} brow={t > c2 ? 0.8 : 0} mouth={t > c2 ? -0.3 : 0.1} />
        <Dog x={ip(t, [0, c2], [80, 540])} t={t} s={0.7} bandana walk={t < c2 ? 1 : 0} />
        <Pop t={t} from={0.1 * d} x={960} y={280} text="an army camp?" size={60} />
        <Pop t={t} from={c2 + 40} x={420} y={340} text="burned forest" size={56} fill={RED} />
        <Pop t={t} from={c2 + 90} x={1050} y={GROUND + 150} text="dried-up rivers" size={50} fill={RED} />
        <Pop t={t} from={c2 + 0.55 * (d - c2)} x={1300} y={300} text="NOWHERE LEFT TO LIVE" size={70} fill={RED} />
      </Svg>
    </PushIn>
  );
};

// ============ 21. DAY 30: THE CHOICE ============
const S21: React.FC<SP> = ({ t, d }) => (
  <PushIn k={ip(t, [0, d], [1, 1.12])} ox={900} oy={GROUND - 120}>
    <Svg t={t}>
      <Standoff t={t} dogX={900} dogFacing={Math.floor(t / 40) % 2 ? 1 : -1} humans={3} />
      <Hero t={t} x={520} brow={0.5} mouth={-0.2} />
      <Pop t={t} from={0.2 * d} x={300} y={GROUND - 400} text="8 billion humans" size={56} fill="#FFE14D" />
      <Pop t={t} from={0.35 * d} x={1450} y={GROUND - 520} text="every animal on Earth" size={56} fill="#FFE14D" />
      <Pop t={t} from={0.72 * d} x={900} y={GROUND - 220} text="choosing…" size={60} fill={RED} />
    </Svg>
  </PushIn>
);

// ============ 22. ENDING ============
const S22: React.FC<SP> = ({ t, d }) => {
  const c2 = 183;
  const dogX = ip(t, [0, 0.25 * d], [900, 640], ease);
  const sat = t > 0.25 * d;
  const calm = ip(t, [0.3 * d, 0.45 * d], [0, 1]);
  return (
    <PushIn k={ip(t, [0, d], [1, 1.1])} ox={600} oy={GROUND - 160}>
      <Svg t={t}>
        <Standoff t={t} dogX={dogX} dogFacing={-1} dogLie={sat} humans={3} calm={calm} />
        <Hero t={t} x={520} brow={-0.3} mouth={0.7} hands={sat ? [[600, GROUND - 120], null] : undefined} />
        {Array.from({ length: 8 }, (_, i) => (
          <Flower key={i} x={150 + i * 230} floor={GROUND + 20} t={t} s={ip(t, [c2 + i * 12, c2 + i * 12 + 40], [0.01, 0.9])} color={["#F2C14E", "#E6A0B4", "#B6A0E6"][i % 3]} />
        ))}
        {t > c2 ? <Glow id="endsun" cx={960} cy={200} r={600} color="#F2B33D" intensity={ip(t, [c2, d], [0, 0.6])} /> : null}
        <Pop t={t} from={c2 + 0.5 * (d - c2)} x={1000} y={220} text="sharing the planet" size={70} fill="#3F8F5A" />
      </Svg>
    </PushIn>
  );
};

// ---------------- HUD: day counter + war score ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01],
  ["s02-morning", S02],
  ["s03-run", S03],
  ["s04-city", S04],
  ["s05-crow", S05],
  ["s06-bears", S06],
  ["s07-hippos", S07],
  ["s08-orcas", S08],
  ["s09-bandana", S09],
  ["s10-fight", S10],
  ["s11-hum", S11],
  ["s12-mosquito", S12],
  ["s13-ants", S13],
  ["s14-bees", S14],
  ["s15-low", S15],
  ["s16-alley", S16],
  ["s17-sightings", S17],
  ["s18-turn", S18],
  ["s19-biscuit", S19],
  ["s20-refuge", S20],
  ["s21-choice", S21],
  ["s22-end", S22],
];
const scoreAt = (f: number) => {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [id] of ORDER) {
    xs.push(SC[id].from + 20);
    ys.push(META[id].score);
  }
  return interpolate(f, xs, ys, clamp);
};
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let day = 30;
  let from = 0;
  for (const [id] of ORDER) {
    if (f >= SC[id].from && META[id].day !== day) {
      day = META[id].day;
      from = SC[id].from;
    }
  }
  const k = spring({ frame: f - from, fps, config: { damping: 8, stiffness: 220 } });
  const sc = scoreAt(f);
  const bw = 520;
  const bx = (W - bw) / 2;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 48, top: BAR + 16, fontFamily: st.font, fontWeight: 600, fontSize: 64, color: INK, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill", transformOrigin: "0 50%", letterSpacing: 3, scale: `${1.5 - 0.5 * k}` }}>DAY {day}</div>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={bx} y={BAR + 30} width={bw} height={30} rx={15} fill="#3F8F5A" stroke={PAPER} strokeWidth={8} paintOrder="stroke" />
        <rect x={bx + bw * (1 - sc)} y={BAR + 30} width={bw * sc} height={30} rx={15} fill={RED} />
        <rect x={bx} y={BAR + 30} width={bw} height={30} rx={15} fill="none" stroke={INK} strokeWidth={3} />
        <line x1={bx + bw * (1 - sc)} y1={BAR + 24} x2={bx + bw * (1 - sc)} y2={BAR + 66} stroke={INK} strokeWidth={4} />
        <Label x={bx - 14} y={BAR + 58} text="HUMANS" size={36} anchor="end" />
        <Label x={bx + bw + 14} y={BAR + 58} text="ANIMALS" size={36} anchor="start" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "LOYAL";
const DARK_FROM = SC["s12-mosquito"].from;
const DARK_TO = SC["s18-turn"].from;
const droneVolume = (abs: number) => interpolate(abs, [DARK_FROM - 60, DARK_FROM, DARK_TO - 30, DARK_TO + 30], [0, 0.14, 0.2, 0], clamp);
const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues = ORDER.flatMap(([id]) => (META[id].sfx ?? []).filter(([, , v]) => v > 0).map(([x, name, vol], i) => <Audio key={`${id}-${i}`} name={`${id} ${name}`} from={SC[id].from + (x < 1 ? Math.round(x * SC[id].dur) : x)} src={sfx(name)} volume={vol} />));
  const drones = Array.from({ length: Math.ceil((DARK_TO + 60 - DARK_FROM) / 300) + 1 }, (_, i) => DARK_FROM - 60 + i * 300);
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
  return <C t={t} d={SC[id].dur} abs={SC[id].from + t} />;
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
        <TitleCard word={WORD} line1="She was never on their side or yours." line2="She was on the side of home." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const AnimalWar: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
