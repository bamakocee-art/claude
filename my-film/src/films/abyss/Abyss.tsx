// "I Sank to the Bottom of the Mariana Trench… Then the Power Went Out"  —  word: FLOAT
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist (real engineering): deep subs hang their iron ballast on electromagnets, so when the power dies
// the weights fall off and the sub floats up (the bathyscaphe Trieste was built this way).
// Growth rules: frame 1 is the darkest moment (11 km down, lights dying), cuts every 2-3 s for 30 s.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, interpolateColors, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Amphipod, DeepAngler, deepAnglerLure, Defs, Glow, Jellyfish, Lanternfish, MiniSub, Snailfish, VampireSquid } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const ABYSS_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const YEL = "#FFE14D";
const CYAN = "#9FF3FF";

type Cue = [number, string, number];
// depth in metres at the END of each scene; air in minutes left (null = not sealed in yet)
type Meta = { depth: number; air: number | null; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { depth: 10935, air: 360, sfx: [[0, "underwater", 0.35], [0.05, "sonar", 0.3], [0.35, "hullcreak", 0.3], [0.78, "powerdown", 0.45]] },
  "s02-promise": { depth: 10935, air: 360, sfx: [[0.05, "whoosh", 0.35], [0.4, "hullcreak", 0.25], [0.72, "rewind", 0.4]] },
  "s03-ship": { depth: 0, air: null, sfx: [[0, "waves", 0.3], [0.2, "gull", 0.25], [0.55, "pop", 0.3], [0.75, "pop", 0.3]] },
  "s04-sub": { depth: 0, air: null, sfx: [[0, "waves", 0.2], [0.15, "step", 0.3], [0.38, "click", 0.4], [0.62, "creak", 0.3], [0.8, "clunk", 0.45]] },
  "s05-snap": { depth: 0, air: 720, sfx: [[0.12, "creak", 0.4], [0.22, "twang", 0.5], [0.42, "splash", 0.45], [0.6, "bubbles", 0.4], [0.62, "underwater", 0.3]] },
  "s06-zones": { depth: 1000, air: 690, sfx: [[0, "underwater", 0.3], [0.3, "bubbles", 0.25], [0.5, "pop", 0.3], [0.7, "sonar", 0.25]] },
  "s07-glow": { depth: 2500, air: 640, sfx: [[0, "underwater", 0.25], [0.1, "shimmer", 0.25], [0.45, "shimmer", 0.25], [0.75, "whoosh", 0.3]] },
  "s08-titanic": { depth: 3800, air: 590, sfx: [[0, "underwater", 0.25], [0.3, "pop", 0.35], [0.65, "pop", 0.35]] },
  "s09-pressure": { depth: 6000, air: 520, sfx: [[0, "underwater", 0.25], [0.25, "pop", 0.3], [0.45, "thud", 0.3], [0.7, "hullcreak", 0.45], [0.85, "creak", 0.3]] },
  "s10-air": { depth: 7500, air: 380, sfx: [[0, "underwater", 0.25], [0.15, "beep", 0.25], [0.45, "pour", 0.12], [0.75, "pour", 0.1]] },
  "s11-angler": { depth: 8000, air: 375, sfx: [[0, "underwater", 0.25], [0.1, "shimmer", 0.3], [0.38, "gasp", 0.35], [0.4, "chomp", 0.35], [0.7, "pop", 0.3]] },
  "s12-snailfish": { depth: 8336, air: 370, sfx: [[0, "underwater", 0.25], [0.2, "warm", 0.2], [0.5, "pop", 0.3], [0.8, "shutter", 0.3]] },
  "s13-bottom": { depth: 10935, air: 362, sfx: [[0, "underwater", 0.25], [0.08, "thud", 0.5], [0.12, "rumblevoice", 0.0], [0.5, "pop", 0.35], [0.7, "pop", 0.35]] },
  "s14-dark": { depth: 10935, air: 360, sfx: [[0.15, "crash", 0.3], [0.25, "bulbpop", 0.4], [0.4, "powerdown", 0.5]] },
  "s15-shadow": { depth: 10935, air: 358, sfx: [[0, "underwater", 0.2], [0.3, "hullcreak", 0.3], [0.78, "whoosh", 0.55]] },
  "s16-sticker": { depth: 10935, air: 356, sfx: [[0.1, "click", 0.35], [0.4, "creak", 0.2], [0.7, "ding", 0.35]] },
  "s17-twist": { depth: 10935, air: 354, sfx: [[0.1, "scribble", 0.3], [0.4, "pop", 0.35], [0.7, "hum", 0.3]] },
  "s18-drop": { depth: 10935, air: 350, sfx: [[0.15, "powerdown", 0.3], [0.3, "clunk", 0.5], [0.34, "thud", 0.4], [0.5, "bubbles", 0.4], [0.72, "warm", 0.35]] },
  "s19-rise": { depth: 200, air: 220, sfx: [[0, "underwater", 0.3], [0.1, "bubbles", 0.3], [0.4, "shimmer", 0.25], [0.7, "sonar", 0.25]] },
  "s20-light": { depth: 0, air: 190, sfx: [[0, "bubbles", 0.3], [0.4, "warm", 0.35]] },
  "s21-surface": { depth: 0, air: 180, sfx: [[0.03, "splash", 0.5], [0.12, "waves", 0.3], [0.2, "cheer", 0.4], [0.6, "gull", 0.25], [0.8, "shutter", 0.3]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; headRot?: number; hands?: [Pt | null, Pt | null]; eyesClosed?: boolean; walkPhase?: number; lamp?: boolean; squash?: number; rot?: number; tired?: number };
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 0.95} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} eyesClosed={p.eyesClosed} squash={p.squash} rot={p.rot} tired={p.tired} item={p.lamp === false ? null : "headlamp"} />
);
const Person: React.FC<{ t: number; x: number; y: number; tint: string; s?: number; facing?: 1 | -1; mouth?: number; mouthOpen?: number; hands?: [Pt | null, Pt | null]; brow?: number; hair?: boolean }> = (p) => (
  <Character x={p.x} y={p.y} t={p.t} scale={p.s ?? 0.85} facing={p.facing ?? 1} tint={p.tint} hair={p.hair} brow={p.brow ?? 0} mouth={p.mouth ?? 0.3} mouthOpen={p.mouthOpen} hands={p.hands} item="cap" />
);
const Shadow: React.FC<{ t: number; x: number; y: number; s: number; k?: number }> = ({ t, x, y, s, k = 1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={y} t={t} scale={s} facing={-1} />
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
// camera: zoom k around (ox, oy) plus a pan (dx, dy)
const Cam: React.FC<{ k?: number; ox?: number; oy?: number; dx?: number; dy?: number; center?: boolean; children: React.ReactNode }> = ({ k = 1, ox = 960, oy = 540, dx = 0, dy = 0, center = false, children }) => (
  <g transform={`translate(${dx + (center ? 960 - ox : 0)} ${dy + (center ? 540 - oy : 0)}) translate(${ox} ${oy}) scale(${k}) translate(${-ox} ${-oy})`}>{children}</g>
);
const Label: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; opacity?: number; rot?: number }> = ({ x, y, text, size = 48, fill = INK, anchor = "middle", opacity = 1, rot = 0 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Caveat" fontWeight={700} fontSize={size} fill={fill} stroke={fill === INK ? PAPER : INK} strokeWidth={9} paintOrder="stroke" opacity={opacity} transform={`rotate(${rot} ${x} ${y})`}>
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

// ---------------- the sea ----------------
const seaColor = (d: number) => interpolateColors(d, [0, 200, 1000, 4000, 11000], ["#9CC9D9", "#4F86A6", "#1C3550", "#0B1422", "#05080F"]);
// the water at a depth, with marine snow; dir -1 = sinking (snow drifts up), 1 = rising (snow streams down)
const Deep: React.FC<{ t: number; depth: number; dir?: number; speed?: number }> = ({ t, depth, dir = 0, speed = 1 }) => (
  <g>
    <rect width={W} height={H} fill={seaColor(depth)} />
    {depth < 400 ? (
      <g opacity={ip(depth, [0, 400], [0.35, 0])}>
        {[300, 700, 1100, 1500].map((rx, i) => (
          <path key={i} d={`M ${rx} 0 L ${rx + 140} 0 L ${rx + 340} ${H} L ${rx + 200} ${H} Z`} fill="#FFFFFF" opacity={0.25} />
        ))}
      </g>
    ) : null}
    {Array.from({ length: 46 }, (_, i) => {
      const x0 = (i * 397) % W;
      const y0 = (i * 211) % H;
      const y = (((y0 - dir * t * (3 + (i % 4)) * speed + t * 0.3) % H) + H) % H;
      const x = x0 + Math.sin(t * 0.03 + i) * 14;
      return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill="#E8F2F5" opacity={depth > 300 ? 0.35 : 0.5} />;
    })}
  </g>
);
// the sub with the boy sitting inside it
type SubP = { t: number; x: number; y: number; s?: number; lamps?: number; panel?: number; drop?: number; squeeze?: number; crack?: number; cable?: number; brow?: number; mouth?: number; mouthOpen?: number; eyesClosed?: boolean; hands?: [Pt | null, Pt | null]; headRot?: number; torch?: number };
export const Sub: React.FC<SubP> = ({ t, x, y, s = 1, lamps = 1, panel = 1, drop = 0, squeeze = 0, crack = 0, cable = 0, brow = 0, mouth = 0, mouthOpen, eyesClosed, hands, headRot, torch = 0 }) => (
  <g>
    <MiniSub x={x} y={y} t={t} s={s} part="back" squeeze={squeeze} />
    {torch > 0 ? <path d={`M ${x + 40 * s} ${y - 40 * s} L ${x + 900} ${y - 300} L ${x + 900} ${y + 200} Z`} fill="#FFF6C8" opacity={0.18 * torch} /> : null}
    <Hero t={t} x={x - 10 * s} y={y + 118 * s} scale={0.56 * s} pose="sit" brow={brow} mouth={mouth} mouthOpen={mouthOpen} eyesClosed={eyesClosed} hands={hands} headRot={headRot} />
    {torch > 0 ? <Glow id={`torch-${Math.round(x)}`} cx={x + 24 * s} cy={y - 30 * s} r={140 * s} color="#FFF3B0" intensity={0.7 * torch} /> : null}
    <MiniSub x={x} y={y} t={t} s={s} part="front" lamps={lamps} panel={panel} drop={drop} squeeze={squeeze} crack={crack} cable={cable} />
  </g>
);
// darkness that only lets a torch circle through
const Darkness: React.FC<{ k: number; hole?: [number, number, number] }> = ({ k, hole }) =>
  k > 0 ? (
    <g>
      <defs>
        <radialGradient id="torchHole">
          <stop offset="0" stopColor="#000" stopOpacity={0} />
          <stop offset="0.7" stopColor="#000" stopOpacity={0.4} />
          <stop offset="1" stopColor="#000" stopOpacity={1} />
        </radialGradient>
      </defs>
      {hole ? (
        <g opacity={k}>
          <rect width={W} height={H} fill="#000" mask="url(#holeMask)" />
          <mask id="holeMask">
            <rect width={W} height={H} fill="#fff" />
            <circle cx={hole[0]} cy={hole[1]} r={hole[2]} fill="#000" />
          </mask>
          <circle cx={hole[0]} cy={hole[1]} r={hole[2] + 2} fill="url(#torchHole)" />
        </g>
      ) : (
        <rect width={W} height={H} fill="#000" opacity={k} />
      )}
    </g>
  ) : null;

// ---------------- the surface ----------------
const WATER = 640;
const SurfaceSea: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={W} height={H} fill="#F6E2C0" />
    <Glow id="sun" cx={1500} cy={420} r={420} color="#F2B33D" intensity={0.8} />
    <circle cx={1500} cy={430} r={70} fill="#F2C14E" stroke={INK} strokeWidth={4} />
    <rect x={0} y={WATER} width={W} height={H - WATER} fill="#8DB9C9" />
    <rect x={0} y={WATER} width={W} height={H - WATER} fill="url(#hatchLight)" opacity={0.5} />
    <path d={`M 0 ${WATER} ${Array.from({ length: 20 }, (_, i) => `q 50 ${(i + Math.floor(t / 10)) % 2 ? 12 : -12} 100 0`).join(" ")}`} stroke={INK} strokeWidth={4} fill="none" filter="url(#rough)" />
  </g>
);
const CRANE_X = 1180;
const ResearchShip: React.FC<{ t: number; x?: number; bob?: boolean; craneJerk?: number }> = ({ t, x = 0, bob = true, craneJerk = 0 }) => {
  const b = bob ? Math.sin(t * 0.08) * 6 : 0;
  return (
    <g transform={`translate(${x} ${b})`} filter="url(#rough)">
      <path d={`M 260 ${WATER - 120} L 1320 ${WATER - 120} L 1240 ${WATER + 40} L 340 ${WATER + 40} Z`} fill="#ECE5D6" stroke={INK} strokeWidth={5} />
      <path d={`M 260 ${WATER - 60} L 1320 ${WATER - 60}`} stroke={RED} strokeWidth={14} />
      <rect x={380} y={WATER - 300} width={300} height={180} fill="#ECE5D6" stroke={INK} strokeWidth={5} />
      <rect x={380} y={WATER - 300} width={300} height={180} fill="url(#hatchLight)" opacity={0.5} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={410 + i * 90} y={WATER - 270} width={60} height={44} fill="#CFE6F2" stroke={INK} strokeWidth={3} />
      ))}
      <rect x={470} y={WATER - 380} width={30} height={80} fill="#9AA3AB" stroke={INK} strokeWidth={4} />
      {/* A-frame crane over the stern */}
      <g transform={`rotate(${craneJerk * 4} ${CRANE_X - 120} ${WATER - 120})`}>
        <path d={`M ${CRANE_X - 120} ${WATER - 120} L ${CRANE_X + 40} ${WATER - 430} L ${CRANE_X + 70} ${WATER - 420} L ${CRANE_X - 80} ${WATER - 120}`} fill="#E0A33A" stroke={INK} strokeWidth={5} />
      </g>
    </g>
  );
};
const CRANE_TIP: Pt = [CRANE_X + 60, WATER - 420];

// ---------------- diagrams ----------------
const Card: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <g>
    <rect width={W} height={H} fill={dark ? "#0F1622" : "#E9E1CF"} />
    <g filter="url(#rough)">
      <rect x={120} y={140} width={W - 240} height={H - 280} fill={PAPER} stroke={INK} strokeWidth={5} />
    </g>
    {children}
  </g>
);
// vertical depth scale with markers; marker = current depth
export const DepthScale: React.FC<{ t: number; marker: number; showTitanic?: boolean; showEverest?: boolean; x?: number }> = ({ t, marker, showTitanic = true, showEverest = false, x = 960 }) => {
  const top = 190;
  const bot = 900;
  const yOf = (d: number) => top + ((bot - top) * d) / 11000;
  return (
    <g>
      <defs>
        <linearGradient id="dscale" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9CC9D9" />
          <stop offset="0.1" stopColor="#1C3550" />
          <stop offset="1" stopColor="#05080F" />
        </linearGradient>
      </defs>
      <g filter="url(#rough)">
        <rect x={x - 90} y={top} width={180} height={bot - top} fill="url(#dscale)" stroke={INK} strokeWidth={4} />
        {[0, 2000, 4000, 6000, 8000, 10000].map((d) => (
          <g key={d}>
            <line x1={x - 110} y1={yOf(d)} x2={x - 90} y2={yOf(d)} stroke={INK} strokeWidth={3} />
            <text x={x - 120} y={yOf(d) + 10} textAnchor="end" fontFamily="Caveat" fontWeight={700} fontSize={32} fill={INK}>
              {`${d.toLocaleString("en-US")} m`}
            </text>
          </g>
        ))}
      </g>
      {showTitanic ? (
        <g>
          <line x1={x - 90} y1={yOf(3800)} x2={x + 150} y2={yOf(3800)} stroke={RED} strokeWidth={4} strokeDasharray="12 8" />
          <g filter="url(#rough)" transform={`translate(${x + 270} ${yOf(3800)})`}>
            <path d="M -110 0 L 110 0 L 96 24 L -96 24 Z" fill="#4D5257" stroke={INK} strokeWidth={3} />
            {[-50, -10, 30, 70].map((fx) => (
              <rect key={fx} x={fx - 8} y={-30} width={16} height={30} fill="#E0A33A" stroke={INK} strokeWidth={2.5} />
            ))}
          </g>
          <text x={x + 270} y={yOf(3800) + 70} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={40} fill={RED}>
            TITANIC 3,800 m
          </text>
        </g>
      ) : null}
      {showEverest ? (
        <g filter="url(#rough)">
          <path d={`M ${x + 140} ${yOf(10935)} L ${x + 330} ${yOf(10935 - 8849)} L ${x + 520} ${yOf(10935)} Z`} fill="#ECE5D6" stroke={INK} strokeWidth={4} />
          <path d={`M ${x + 290} ${yOf(10935 - 8849) + 60} L ${x + 330} ${yOf(10935 - 8849)} L ${x + 370} ${yOf(10935 - 8849) + 60} Z`} fill={PAPER} stroke={INK} strokeWidth={3} />
          <text x={x + 330} y={yOf(10935) - 30} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={40} fill={INK}>
            EVEREST 8,849 m
          </text>
        </g>
      ) : null}
      {/* the sub marker */}
      <g transform={`translate(${x} ${yOf(marker)})`}>
        <Glow id="dsm" cx={0} cy={0} r={60} color={YEL} intensity={0.8} />
        <circle cx={0} cy={0} r={22} fill={YEL} stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};
const BigSticker: React.FC<{ t: number; magnets?: number; drop?: number; power?: number }> = ({ t, magnets = 1, drop = 0, power = 1 }) => (
  <g>
    <rect width={W} height={H} fill="#2A2F36" />
    <g filter="url(#rough)" transform="rotate(-2 960 540)">
      <rect x={300} y={170} width={1320} height={740} fill="#EFE6CF" stroke={INK} strokeWidth={8} />
    </g>
    <text x={960} y={250} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={64} fill={INK} transform="rotate(-2 960 540)">
      HOW THIS SUB WORKS
    </text>
    <g transform="translate(860 520) scale(0.95)">
      <MiniSub x={0} y={0} t={t} part="back" lamps={0} />
      <MiniSub x={0} y={0} t={t} part="front" lamps={0} panel={power} drop={drop} />
      {magnets > 0
        ? [-90, 90].map((mx) => (
            <g key={mx}>
              <Glow id={`mag-${mx}`} cx={mx} cy={190} r={60} color={power > 0.5 ? "#F2C14E" : "#555555"} intensity={power > 0.5 ? 0.9 : 0} />
              <path d={`M ${mx - 8} 160 l 10 18 l -8 0 l 10 18`} stroke={power > 0.5 ? "#F2B33D" : "#888"} strokeWidth={5} fill="none" />
            </g>
          ))
        : null}
    </g>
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
const Bubbles: React.FC<{ t: number; x: number; y: number; n?: number; spread?: number }> = ({ t, x, y, n = 14, spread = 160 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const life = (t * 4 + i * 37) % 300;
      return <circle key={i} cx={x + Math.sin(i * 2.3 + t * 0.1) * spread * ((i % 5) / 5)} cy={y - life} r={4 + (i % 4) * 3} fill="none" stroke="#E8F2F5" strokeWidth={2.5} opacity={1 - life / 300} />;
    })}
  </g>
);

type SP = { t: number; d: number };
const SX = 820; // the sub's usual screen position
const SY = 520;

// ================= SCENES =================
// S01: frame 1 — 11 km down, a lure swings past, the lights die
const S01: React.FC<SP> = ({ t, d }) => {
  const out = ip(t, [d * 0.78, d * 0.84], [1, 0]);
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, 60], [1.0, 1.1])} ox={SX} oy={SY}>
              <Deep t={t} depth={10935} />
              <DeepAngler x={ip(t, [0, 60], [1900, 1500])} y={360} t={t} s={0.8} mouth={0.4} />
              <Sub t={t} x={SX} y={SY} lamps={1} brow={1} mouth={-0.4} mouthOpen={0.5} torch={1} />
              <Pop t={t} from={8} x={560} y={260} text="11 KM DOWN" size={90} fill={YEL} />
            </Cam>,
          ],
          [
            60,
            <Cam k={ip(t, [60, 110], [2.6, 2.8])} ox={SX} oy={SY + 80} center>
              <Deep t={t} depth={10935} />
              <Sub t={t} x={SX} y={SY} lamps={1} panel={Math.floor(t / 4) % 2 ? 1 : 0.2} brow={1} mouth={-0.5} torch={1} />
            </Cam>,
          ],
          [
            110,
            <Cam k={ip(t, [110, d], [1.2, 1.35])} ox={SX} oy={SY}>
              <Deep t={t} depth={10935} />
              <Sub t={t} x={SX} y={SY} lamps={out} panel={out} brow={1} mouth={-0.6} mouthOpen={0.7} torch={1} crack={1} />
              <Darkness k={1 - out} hole={[SX + 12, SY - 20, 160]} />
              <Pop t={t} from={d * 0.82} x={SX} y={SY - 260} text="POWER: 0%" size={80} fill={RED} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S02: teeth, a face in torchlight, then rewind to the ship
const S02: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, 55], [1.4, 1.55])} ox={900} oy={500}>
            <Deep t={t} depth={10935} />
            <DeepAngler x={1100} y={560} t={t} s={1.5} mouth={ip(t, [0, 40], [0.3, 1])} eye={1} />
          </Cam>,
        ],
        [
          55,
          <Cam k={ip(t, [55, 115], [2.2, 2.4])} ox={SX} oy={SY + 60} center>
            <Deep t={t} depth={10935} />
            <Sub t={t} x={SX} y={SY} lamps={0} panel={0} brow={-0.3} mouth={-0.2} torch={1} />
            <Darkness k={1} hole={[SX + 12, SY + 40, 120]} />
            <Pop t={t} from={65} x={SX} y={SY - 120} text="how does he get home?" size={34} fill={YEL} />
          </Cam>,
        ],
        [
          115,
          <g>
            <SurfaceSea t={t} />
            <ResearchShip t={t} />
          </g>,
        ],
      ]}
    />
    <Rewind t={t} k={ip(t, [d - 52, d - 44, d - 4, d], [0, 1, 1, 0])} text="◀◀ THAT MORNING" />
  </Svg>
);

// S03: the research ship above the Mariana Trench; the trench cross-section
const S03: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, d * 0.5], [1.0, 1.08])} ox={800} oy={500}>
            <SurfaceSea t={t} />
            <ResearchShip t={t} />
            <Pop t={t} from={20} x={760} y={230} text="MARIANA TRENCH" size={84} fill={INK} />
          </Cam>,
        ],
        [
          d * 0.5,
          <Card>
            <path d="M 160 340 L 700 340 Q 820 340 880 820 Q 940 860 1000 820 Q 1060 340 1180 340 L 1760 340" fill="none" stroke={INK} strokeWidth={6} filter="url(#rough)" />
            <path d="M 160 340 L 700 340 Q 820 340 880 820 Q 940 860 1000 820 Q 1060 340 1180 340 L 1760 340 L 1760 860 L 160 860 Z" fill="#C9B79A" opacity={0.6} />
            <rect x={160} y={260} width={1600} height={80} fill="#8DB9C9" opacity={0.6} />
            <path d="M 920 260 L 1000 260 L 990 240 L 930 240 Z" fill="#ECE5D6" stroke={INK} strokeWidth={3} />
            <line x1={960} y1={270} x2={960} y2={820} stroke={RED} strokeWidth={5} strokeDasharray="14 10" />
            <Pop t={t} from={d * 0.5 + 10} x={1140} y={620} text="11 km" size={90} fill={RED} />
            <Pop t={t} from={d * 0.5 + 30} x={960} y={220} text="the deepest place on Earth" size={52} />
          </Card>,
        ],
      ]}
    />
  </Svg>
);

// S04: on deck — the sub on its cable, the head torch, in, hatch shut
const S04: React.FC<SP> = ({ t, d }) => {
  const subX = CRANE_TIP[0];
  const subY = WATER - 260;
  const a = d * 0.35;
  const b = d * 0.62;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, a], [1.05, 1.15])} ox={1000} oy={420}>
              <SurfaceSea t={t} />
              <ResearchShip t={t} />
              <line x1={CRANE_TIP[0]} y1={CRANE_TIP[1]} x2={subX} y2={subY - 125} stroke={INK} strokeWidth={5} />
              <MiniSub x={subX} y={subY} t={t} s={0.6} part="back" />
              <MiniSub x={subX} y={subY} t={t} s={0.6} part="front" lamps={0} />
              <Hero t={t} x={ip(t, [0, a], [700, 940])} y={WATER - 120} scale={0.7} pose="walk" walkPhase={t * 0.25} lamp={false} brow={0.5} mouth={0.5} />
              <Person t={t} x={560} y={WATER - 120} tint="#B8C4CF" s={0.7} mouth={0.2} />
            </Cam>,
          ],
          [
            a,
            <Cam k={ip(t, [a, b], [1.6, 1.75])} ox={940} oy={WATER - 320} center>
              <SurfaceSea t={t} />
              <ResearchShip t={t} bob={false} />
              <Hero t={t} x={940} y={WATER - 120} scale={0.9} lamp={t > a + 25} brow={-0.3} mouth={0.7} hands={t > a + 25 ? [null, [990, WATER - 330]] : [null, [1020, WATER - 230]]} />
              <Pop t={t} from={a + 28} x={1080} y={WATER - 440} text="click!" size={46} fill={RED} />
            </Cam>,
          ],
          [
            b,
            <Cam k={ip(t, [b, d], [1.5, 1.65])} ox={subX} oy={subY} center>
              <SurfaceSea t={t} />
              <ResearchShip t={t} bob={false} />
              <line x1={CRANE_TIP[0]} y1={CRANE_TIP[1]} x2={subX} y2={subY - 125} stroke={INK} strokeWidth={5} />
              <Sub t={t} x={subX} y={subY} s={0.6} lamps={0} brow={-0.2} mouth={0.6} />
              <Pop t={t} from={d * 0.8} x={subX} y={subY - 170} text="CLUNK" size={50} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S05: the cable snaps, the sub drops into the sea
const S05: React.FC<SP> = ({ t, d }) => {
  const snap = d * 0.22;
  const subX = CRANE_TIP[0];
  const fall = ip(t, [snap, snap + 22], [0, 1], Easing.in(Easing.quad));
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={1.1} ox={subX} oy={400}>
              <SurfaceSea t={t} />
              <ResearchShip t={t} craneJerk={ip(t, [snap - 14, snap - 6, snap, snap + 10], [0, 1, -0.6, 0])} />
              {t < snap ? <line x1={CRANE_TIP[0]} y1={CRANE_TIP[1]} x2={subX} y2={WATER - 385} stroke={INK} strokeWidth={5} /> : <line x1={CRANE_TIP[0]} y1={CRANE_TIP[1]} x2={CRANE_TIP[0] + Math.sin(t) * 30} y2={CRANE_TIP[1] + 120} stroke={INK} strokeWidth={5} />}
              <Sub t={t} x={subX} y={WATER - 260 + fall * 420} s={0.6} lamps={0} brow={1} mouth={-0.4} mouthOpen={0.8} />
              {t > snap + 18 ? <Pop t={t} from={snap + 18} x={subX - 260} y={WATER - 80} text="SPLASH!" size={80} fill={INK} /> : null}
              <Pop t={t} from={snap} x={subX - 220} y={240} text="SNAP!" size={90} fill={RED} />
              <WhiteFlash k={ip(t, [snap, snap + 2, snap + 6], [0, 0.6, 0])} />
            </Cam>,
          ],
          [
            d * 0.6,
            <Cam k={1} ox={960} oy={540}>
              <Deep t={t} depth={ip(t, [d * 0.6, d], [10, 120])} dir={-1} speed={2} />
              <Bubbles t={t} x={SX} y={SY - 200} n={20} />
              <Sub t={t} x={SX} y={ip(t, [d * 0.6, d], [300, SY])} lamps={1} brow={1} mouth={-0.5} mouthOpen={0.6} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S06: sinking through the zones; the light dies
const S06: React.FC<SP> = ({ t, d }) => {
  const half = d * 0.55;
  const depth = ip(t, [0, d], [120, 1000]);
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <g>
              <Deep t={t} depth={depth} dir={-1} />
              <Sub t={t} x={SX} y={SY + Math.sin(t * 0.05) * 8} lamps={ip(depth, [150, 500], [0, 1])} brow={0.6} mouth={-0.1} torch={ip(depth, [300, 700], [0, 1])} />
              <Pop t={t} from={20} x={420} y={300} text="200 m: sunlight almost gone" size={48} fill={PAPER} />
            </g>,
          ],
          [
            half,
            <Card>
              <DepthScale t={t} marker={depth} showTitanic={false} x={760} />
              <Pop t={t} from={half + 10} x={1300} y={300} text="SUNLIGHT ZONE" size={50} />
              <Pop t={t} from={half + 30} x={1300} y={420} text="TWILIGHT ZONE" size={50} fill="#4F86A6" />
              <Pop t={t} from={half + 50} x={1300} y={560} text="MIDNIGHT ZONE" size={50} fill={VIOLET} />
              <Pop t={t} from={half + 70} x={1300} y={720} text="...still falling" size={46} fill={RED} />
            </Card>,
          ],
        ]}
      />
    </Svg>
  );
};

// S07: the glowing creatures
const S07: React.FC<SP> = ({ t, d }) => {
  const q = d / 3;
  const depth = ip(t, [0, d], [1000, 2500]);
  return (
    <Svg t={t}>
      <Deep t={t} depth={depth} dir={-1} />
      <Shots
        t={t}
        shots={[
          [
            0,
            <g>
              {Array.from({ length: 14 }, (_, i) => (
                <Lanternfish key={i} x={((1900 - t * 4 - i * 140) % 2100) + 100} y={300 + ((i * 97) % 500)} t={t} s={1.3} facing={-1} />
              ))}
              <Sub t={t} x={SX} y={SY} lamps={0.4} brow={0.8} mouth={0.6} mouthOpen={0.3} torch={1} />
              <Pop t={t} from={15} x={1400} y={260} text="3 OUT OF 4 MAKE LIGHT" size={56} fill={CYAN} />
            </g>,
          ],
          [
            q,
            <Cam k={1.05}>
              <Glow id="jg1" cx={500} cy={420} r={200} color={CYAN} intensity={0.5} />
              <Glow id="jg2" cx={1450} cy={640} r={200} color="#F29BD0" intensity={0.5} />
              <Jellyfish x={500} y={400 + Math.sin(t * 0.05) * 20} t={t} s={2} />
              <Jellyfish x={1450} y={620 + Math.sin(t * 0.06) * 20} t={t} s={1.6} />
              <Sub t={t} x={SX + 80} y={SY + 40} s={0.7} lamps={0.3} brow={0.6} mouth={0.7} torch={1} />
              <Pop t={t} from={q + 10} x={960} y={260} text="GLOWING JELLIES" size={56} fill={CYAN} />
            </Cam>,
          ],
          [
            2 * q,
            <Cam k={ip(t, [2 * q, d], [1.1, 1.25])} ox={1200} oy={520}>
              <VampireSquid x={1250} y={500} t={t} s={2} inside={ip(t, [2 * q + 40, 2 * q + 70], [0, 1], ease)} />
              <Sub t={t} x={560} y={560} s={0.7} lamps={0.4} brow={1} mouth={0.2} mouthOpen={0.6} torch={1} />
              <Pop t={t} from={2 * q + 15} x={1250} y={240} text="VAMPIRE SQUID" size={60} fill="#E58B8B" />
              <Pop t={t} from={2 * q + 70} x={1250} y={860} text="turns itself INSIDE OUT" size={48} fill={PAPER} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S08: past the Titanic's depth
const S08: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Card>
      <DepthScale t={t} marker={ip(t, [0, d * 0.7], [2500, 3800], ease)} x={760} />
      <Pop t={t} from={d * 0.6} x={760} y={980} text="NOT EVEN HALFWAY" size={64} fill={RED} />
    </Card>
  </Svg>
);

// S09: the pressure — a car on every fingernail; the walls creak
const S09: React.FC<SP> = ({ t, d }) => {
  const half = d * 0.55;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Card>
              <g filter="url(#rough)">
                {/* a big finger */}
                <path d="M 560 900 L 560 560 Q 560 470 680 470 Q 800 470 800 560 L 800 900" fill="#F4B26A" stroke={INK} strokeWidth={6} />
                <path d="M 600 590 Q 600 520 680 520 Q 760 520 760 590 L 760 640 L 600 640 Z" fill="#F7D7B0" stroke={INK} strokeWidth={5} />
              </g>
              {(() => {
                const k = ip(t, [30, 55], [0, 1], Easing.out(Easing.bounce));
                return (
                  <g transform={`translate(680 ${-300 + (520 - -300) * k})`} filter="url(#rough)">
                    <path d="M -150 0 L -150 -50 L -90 -60 L -60 -110 L 60 -110 L 100 -60 L 150 -50 L 150 0 Z" fill={RED} stroke={INK} strokeWidth={5} />
                    <circle cx={-90} cy={0} r={26} fill={INK} />
                    <circle cx={90} cy={0} r={26} fill={INK} />
                  </g>
                );
              })()}
              <Pop t={t} from={60} x={1300} y={400} text="x1,000 PRESSURE" size={84} fill={RED} />
              <Pop t={t} from={100} x={1300} y={520} text="a car on every fingernail" size={54} />
            </Card>,
          ],
          [
            half,
            <Cam k={ip(t, [half, d], [1.3, 1.5])} ox={SX} oy={SY} center>
              <Deep t={t} depth={ip(t, [0, d], [3800, 6000])} dir={-1} />
              <Sub t={t} x={SX} y={SY} lamps={0.5} squeeze={1} brow={1} mouth={-0.5} mouthOpen={0.4} torch={1} />
              <Pop t={t} from={half + 30} x={SX + 260} y={SY - 220} text="CREEEAK" size={56} fill={PAPER} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S10: six hours of air — slow breathing
const S10: React.FC<SP> = ({ t, d }) => {
  const breath = (Math.sin(t * 0.07) + 1) / 2;
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.5, 1.8])} ox={SX} oy={SY + 40} center>
        <Deep t={t} depth={ip(t, [0, d], [6000, 7500])} dir={-0.5} />
        <Sub t={t} x={SX} y={SY} lamps={0.4} brow={t > 90 ? -0.2 : 1} mouth={t > 90 ? 0.1 : -0.4} mouthOpen={t > 90 ? breath * 0.3 : 0.5} eyesClosed={t > 90 && breath > 0.3} torch={1} />
        {t > 90 ? <circle cx={SX + 10} cy={SY + 10} r={30 + breath * 60} fill="none" stroke={CYAN} strokeWidth={4} opacity={0.6 - breath * 0.4} /> : null}
      </Cam>
      <Pop t={t} from={20} x={430} y={300} text="PANIC = MORE OXYGEN" size={64} fill={RED} until={110} />
      <Pop t={t} from={120} x={430} y={300} text="in... and out..." size={70} fill={CYAN} />
    </Svg>
  );
};

// S11: the anglerfish at the glass
const S11: React.FC<SP> = ({ t, d }) => {
  const a = d * 0.3;
  const b = d * 0.62;
  return (
    <Svg t={t}>
      <Deep t={t} depth={8000} />
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, a], [1, 1.1])} ox={SX} oy={SY}>
              <Glow id="lure1" cx={1300 - t * 2} cy={420} r={200} color={CYAN} intensity={0.9} />
              <circle cx={1300 - t * 2} cy={420} r={18} fill="#DFFBFF" />
              <Sub t={t} x={SX} y={SY} lamps={0.2} brow={0.8} mouth={0.2} mouthOpen={0.3} torch={1} />
              <Pop t={t} from={20} x={1300} y={260} text="a light...?" size={52} fill={CYAN} />
            </Cam>,
          ],
          [
            a,
            <Cam k={ip(t, [a, b], [1.0, 1.08])} ox={960} oy={540}>
              <DeepAngler x={1340} y={560} t={t} s={1.25} mouth={ip(t, [a, a + 30], [0.2, 1])} />
              <Sub t={t} x={560} y={560} s={0.8} lamps={0.6} brow={1} mouth={-0.6} mouthOpen={1} torch={1} />
              <Pop t={t} from={a + 30} x={1340} y={220} text="ANGLERFISH" size={84} fill={CYAN} />
            </Cam>,
          ],
          [
            b,
            <Cam k={ip(t, [b, d], [2.4, 2.6])} ox={deepAnglerLure(1340, 560, t, 1.25)[0]} oy={deepAnglerLure(1340, 560, t, 1.25)[1]} center>
              <DeepAngler x={1340} y={560} t={t} s={1.25} mouth={0.8} />
              <Pop t={t} from={b + 15} x={deepAnglerLure(1340, 560, t, 1.25)[0]} y={deepAnglerLure(1340, 560, t, 1.25)[1] + 110} text="the light is a TRAP" size={34} fill={PAPER} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S12: the snailfish — the deepest fish ever filmed
const S12: React.FC<SP> = ({ t, d }) => {
  const half = d * 0.6;
  return (
    <Svg t={t}>
      <Deep t={t} depth={8336} />
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, half], [1, 1.1])} ox={1100} oy={520}>
              <Sub t={t} x={600} y={540} s={0.85} lamps={1} brow={-0.3} mouth={0.8} torch={1} />
              <Snailfish x={ip(t, [0, half], [1800, 1250])} y={560 + Math.sin(t * 0.05) * 20} t={t} s={2.4} facing={-1} />
              <Pop t={t} from={60} x={1300} y={300} text="SNAILFISH" size={80} fill={PAPER} />
              <Pop t={t} from={110} x={1300} y={820} text="deepest fish ever filmed: 8,336 m (2022)" size={54} fill={CYAN} />
            </Cam>,
          ],
          [
            half,
            <Cam k={ip(t, [half, d], [1.7, 1.85])} ox={700} oy={480} center>
              <Sub t={t} x={600} y={540} s={0.85} lamps={1} brow={-0.4} mouth={1} torch={1} />
              <Snailfish x={1150} y={540} t={t} s={2.4} facing={-1} />
              <g transform="translate(560 330)">
                <circle cx={0} cy={0} r={10} fill={RED} opacity={Math.floor(t / 12) % 2 ? 1 : 0.2} />
                <text x={18} y={10} fontFamily="Caveat" fontWeight={700} fontSize={30} fill={PAPER}>
                  REC
                </text>
              </g>
              <Pop t={t} from={half + 20} x={900} y={720} text="soft body = can't be crushed" size={38} fill={PAPER} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S13: touchdown at the bottom; deeper than Everest is tall
const MUD = 800;
const S13: React.FC<SP> = ({ t, d }) => {
  const land = 20;
  const half = d * 0.5;
  const y = ip(t, [0, land], [MUD - 520, MUD - 245], Easing.in(Easing.quad));
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, half], [1, 1.1])} ox={SX} oy={MUD - 200}>
              <Deep t={t} depth={10935} />
              <path d={`M 0 ${MUD} Q 480 ${MUD - 30} 960 ${MUD} T 1920 ${MUD} L 1920 ${H} L 0 ${H} Z`} fill="#5C5A55" stroke={INK} strokeWidth={4} filter="url(#rough)" />
              <Sub t={t} x={SX} y={y} lamps={1} brow={0.6} mouth={0.2} mouthOpen={0.4} torch={1} />
              {t > land
                ? Array.from({ length: 10 }, (_, i) => {
                    const k = ip(t, [land, land + 40], [0, 1]);
                    return <circle key={i} cx={SX + (i - 5) * 60 * k * 1.6} cy={MUD - 20 - Math.sin((i / 10) * Math.PI) * 80 * k} r={30 + 20 * k} fill="#8A877F" opacity={0.5 * (1 - k * 0.6)} />;
                  })
                : null}
              {[1200, 1300, 1420, 1540].map((ax, i) => (
                <Amphipod key={i} x={ax + Math.sin(t * 0.05 + i) * 20} y={MUD - 12} t={t} s={1.6} />
              ))}
              <Pop t={t} from={land + 2} x={SX - 300} y={MUD - 380} text="THUD." size={80} fill={PAPER} />
              <Pop t={t} from={land + 30} x={1300} y={300} text="10,935 m" size={84} fill={YEL} />
            </Cam>,
          ],
          [
            half,
            <Card>
              <DepthScale t={t} marker={10935} showTitanic={false} showEverest x={700} />
              <Pop t={t} from={half + 20} x={1400} y={420} text="DEEPER THAN" size={70} />
              <Pop t={t} from={half + 30} x={1400} y={510} text="EVEREST IS TALL" size={70} fill={RED} />
            </Card>,
          ],
        ]}
      />
    </Svg>
  );
};

// S14: crack, spark, every light out
const S14: React.FC<SP> = ({ t, d }) => {
  const off = d * 0.35;
  const k = ip(t, [off, off + 6], [1, 0]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.3, 1.45])} ox={SX} oy={MUD - 245} center>
        <Deep t={t} depth={10935} />
        <path d={`M 0 ${MUD} Q 480 ${MUD - 30} 960 ${MUD} T 1920 ${MUD} L 1920 ${H} L 0 ${H} Z`} fill="#5C5A55" stroke={INK} strokeWidth={4} />
        <Sub t={t} x={SX} y={MUD - 245} lamps={k * (Math.floor(t / 3) % 2 ? 1 : 0.4)} panel={k} crack={ip(t, [d * 0.15, d * 0.25], [0, 1])} brow={1} mouth={-0.6} mouthOpen={0.8} torch={1} />
        {t > d * 0.2 && t < off + 4 ? (
          <g>
            <Glow id="spark" cx={SX + 40} cy={MUD - 160} r={90} color="#FFF3B0" intensity={0.9} />
            <path d={`M ${SX + 40} ${MUD - 160} l 20 -30 l -10 0 l 20 -26`} stroke="#FFF3B0" strokeWidth={5} fill="none" />
          </g>
        ) : null}
        <Darkness k={1 - k} hole={[SX + 12, MUD - 260, 150]} />
      </Cam>
    </Svg>
  );
};

// S15: alone in the dark; the Shadow
const S15: React.FC<SP> = ({ t, d }) => {
  const sh = ip(t, [220, 250], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.1, 1.25])} ox={SX} oy={MUD - 245}>
        <Deep t={t} depth={10935} />
        <Sub t={t} x={SX} y={MUD - 245} lamps={0} panel={0} crack={1} brow={1} mouth={-0.6} torch={1} />
        <Darkness k={1} hole={[SX + 12, MUD - 260, 170]} />
        {sh > 0 ? <Shadow t={t} x={1380} y={MUD + 40} s={1.9 * sh} k={sh * 0.85} /> : null}
        {sh > 0 ? (
          <g opacity={sh}>
            <circle cx={1350} cy={MUD - 480} r={7} fill={PAPER} />
            <circle cx={1410} cy={MUD - 480} r={7} fill={PAPER} />
          </g>
        ) : null}
        <Pop t={t} from={40} x={SX} y={MUD - 520} text="no rescue sub on the way" size={60} fill={PAPER} until={200} />
      </Cam>
      <SText text="Nobody can reach you here." from={250} dur={d - 250} x={1250} y={190} />
    </Svg>
  );
};

// S16: the torch finds a faded sticker
const S16: React.FC<SP> = ({ t, d }) => {
  const half = d * 0.55;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, half], [2.2, 2.4])} ox={SX} oy={MUD - 245} center>
              <Deep t={t} depth={10935} />
              <Sub t={t} x={SX} y={MUD - 245} lamps={0} panel={0} crack={1} brow={0.6} mouth={-0.2} headRot={-10} torch={1} hands={[null, [SX + 60, MUD - 330]]} />
              <g transform={`translate(${SX - 120} ${MUD - 340}) rotate(-8)`}>
                <rect x={0} y={0} width={70} height={50} fill="#EFE6CF" stroke={INK} strokeWidth={2} />
                <circle cx={35} cy={22} r={12} fill="none" stroke={INK} strokeWidth={2} />
              </g>
              <Darkness k={1} hole={[ip(t, [0, half], [SX + 60, SX - 90]), ip(t, [0, half], [MUD - 260, MUD - 320]), 110]} />
            </Cam>,
          ],
          [half, <BigSticker t={t} />],
        ]}
      />
    </Svg>
  );
};

// S17: the weights pulled him down — and they hang on magnets that need power
const S17: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <BigSticker t={t} />
    <Pop t={t} from={10} x={600} y={820} text="IRON WEIGHTS pulled him down" size={50} fill={RED} />
    <Pop t={t} from={d * 0.4} x={1340} y={720} text="held on by MAGNETS" size={56} fill={INK} />
    <Pop t={t} from={d * 0.65} x={1340} y={800} text="...that need POWER" size={56} fill={RED} />
  </Svg>
);

// S18: no power = no grip — the weights drop, the sub floats
const S18: React.FC<SP> = ({ t, d }) => {
  const a = d * 0.3;
  const real = d * 0.45;
  const rise = ip(t, [real + 30, d], [0, 1], Easing.in(Easing.quad));
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <g>
              <BigSticker t={t} power={t < a * 0.5 ? 1 : 0} drop={ip(t, [a * 0.6, a], [0, 0.5], Easing.in(Easing.quad))} />
              <Pop t={t} from={a * 0.5} x={1360} y={720} text="NO POWER = NO GRIP" size={56} fill={RED} />
            </g>,
          ],
          [
            real,
            <Cam k={ip(t, [real, d], [1.2, 1.0])} ox={SX} oy={MUD - 245}>
              <Deep t={t} depth={10935} dir={rise > 0 ? 1 : 0} speed={rise * 2} />
              <path d={`M 0 ${MUD + rise * 500} Q 480 ${MUD - 30 + rise * 500} 960 ${MUD + rise * 500} T 1920 ${MUD + rise * 500} L 1920 ${H + 600} L 0 ${H + 600} Z`} fill="#5C5A55" stroke={INK} strokeWidth={4} />
              <Bubbles t={t} x={SX} y={MUD - 60} n={rise > 0 ? 18 : 0} />
              <Sub t={t} x={SX} y={MUD - 245 - rise * 140} lamps={0} panel={0} crack={1} drop={ip(t, [real + 5, real + 40], [0, 1], Easing.in(Easing.quad))} brow={t > real + 40 ? -0.4 : 0.8} mouth={t > real + 40 ? 0.9 : 0} mouthOpen={t > real + 40 ? 0.4 : 0} torch={1} />
              <Darkness k={1} hole={[SX + 12, MUD - 260 - rise * 140, 200]} />
              <Shadow t={t} x={1400} y={MUD + 40} s={ip(t, [real, d], [1.6, 0.6])} k={ip(t, [real, d], [0.8, 0])} />
              <Pop t={t} from={real + 8} x={SX + 260} y={MUD - 60} text="CLUNK" size={60} fill={PAPER} />
              <Pop t={t} from={real + 60} x={SX} y={MUD - 560 - rise * 140} text="built this way ON PURPOSE" size={46} fill={YEL} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S19: eleven kilometres straight up, past everything in reverse
const S19: React.FC<SP> = ({ t, d }) => {
  const q = d / 4;
  const depth = ip(t, [0, d], [10935, 200]);
  return (
    <Svg t={t}>
      <Deep t={t} depth={depth} dir={1} speed={2} />
      <Shots
        t={t}
        shots={[
          [0, <Snailfish x={1300} y={ip(t, [0, q], [300, 900])} t={t} s={2} facing={-1} />],
          [q, <DeepAngler x={1350} y={ip(t, [q, 2 * q], [200, 1000])} t={t} s={0.9} mouth={0.3} />],
          [
            2 * q,
            <g transform={`translate(1350 ${ip(t, [2 * q, 3 * q], [300, 1000])})`} filter="url(#rough)">
              <path d="M -260 0 L 260 0 L 220 70 L -220 70 Z" fill="#3A3F45" stroke={INK} strokeWidth={5} />
              {[-140, -40, 60, 160].map((fx) => (
                <rect key={fx} x={fx - 20} y={-80} width={40} height={80} fill="#7A5A3A" stroke={INK} strokeWidth={4} />
              ))}
              <text x={0} y={140} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={50} fill={PAPER}>
                the Titanic, 3,800 m
              </text>
            </g>,
          ],
          [3 * q, <g>{Array.from({ length: 10 }, (_, i) => <Lanternfish key={i} x={900 + (i % 5) * 160} y={ip(t, [3 * q, d], [200, 900]) + Math.floor(i / 5) * 90} t={t} s={1.2} />)}</g>],
        ]}
      />
      <Sub t={t} x={SX - 200} y={SY + Math.sin(t * 0.05) * 10} s={0.9} lamps={0} panel={0} crack={1} drop={1} brow={-0.3} mouth={0.3} eyesClosed={Math.sin(t * 0.07) > 0.4} torch={1} />
      <Pop t={t} from={10} x={500} y={250} text="11 KM. STRAIGHT UP." size={64} fill={YEL} />
    </Svg>
  );
};

// S20: black → blue → green → gold
const S20: React.FC<SP> = ({ t, d }) => {
  const depth = ip(t, [0, d], [200, 0]);
  const gold = ip(t, [d * 0.6, d], [0, 0.5]);
  return (
    <Svg t={t}>
      <Deep t={t} depth={depth} dir={1} />
      <rect width={W} height={H} fill="#7FBF8F" opacity={ip(t, [d * 0.3, d * 0.6, d], [0, 0.35, 0.1])} />
      <rect width={W} height={H} fill="#F2C14E" opacity={gold} />
      <Sub t={t} x={SX} y={ip(t, [0, d], [SY + 40, SY - 80])} s={0.9} lamps={0} panel={0} crack={1} drop={1} brow={-0.4} mouth={0.9} mouthOpen={0.3} />
    </Svg>
  );
};

// S21: bursting out of the waves; the crew cheers; the footage
const S21: React.FC<SP> = ({ t, d }) => {
  const pop = ip(t, [0, 14], [0, 1], Easing.out(Easing.back(1.6)));
  const half = d * 0.6;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, half], [1, 1.1])} ox={1000} oy={WATER - 100}>
              <SurfaceSea t={t} />
              <ResearchShip t={t} x={-200} />
              {[540, 660, 780].map((px, i) => (
                <Person key={i} t={t} x={px} y={WATER - 120} s={0.6} tint={["#B8C4CF", "#C9B7E0", "#B8D1A8"][i]} mouth={0.9} mouthOpen={0.5} hands={[[px - 70, WATER - 330 - Math.abs(Math.sin(t * 0.3 + i)) * 30], [px + 70, WATER - 330 - Math.abs(Math.sin(t * 0.3 + i + 1)) * 30]]} />
              ))}
              {t < 16 ? <WhiteFlash k={ip(t, [0, 3, 8], [0, 0.4, 0])} /> : null}
              <Sub t={t} x={1450} y={WATER - 60 - 80 * pop + Math.sin(t * 0.1) * 8} s={0.75} lamps={0} panel={0} crack={1} drop={1} brow={-0.3} mouth={1} mouthOpen={0.4} />
              <Pop t={t} from={20} x={1450} y={250} text="9 HOURS LATER" size={70} fill={INK} />
            </Cam>,
          ],
          [
            half,
            <Cam k={ip(t, [half, d], [1, 1.12])} ox={960} oy={540}>
              <rect width={W} height={H} fill="#E9E1CF" />
              <g filter="url(#rough)">
                <rect x={460} y={200} width={1000} height={600} fill="#0B1422" stroke={INK} strokeWidth={10} />
              </g>
              <Snailfish x={980} y={520} t={t} s={3.2} facing={-1} />
              <g transform="translate(510 260)">
                <circle cx={0} cy={0} r={12} fill={RED} />
                <text x={22} y={12} fontFamily="Caveat" fontWeight={700} fontSize={40} fill={PAPER}>
                  REC 8,336 m
                </text>
              </g>
              <Hero t={t} x={1620} y={980} scale={0.95} brow={-0.3} mouth={1} facing={-1} hands={[null, [1520, 780]]} />
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01], ["s02-promise", S02], ["s03-ship", S03], ["s04-sub", S04], ["s05-snap", S05], ["s06-zones", S06], ["s07-glow", S07],
  ["s08-titanic", S08], ["s09-pressure", S09], ["s10-air", S10], ["s11-angler", S11], ["s12-snailfish", S12], ["s13-bottom", S13], ["s14-dark", S14],
  ["s15-shadow", S15], ["s16-sticker", S16], ["s17-twist", S17], ["s18-drop", S18], ["s19-rise", S19], ["s20-light", S20], ["s21-surface", S21],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let depth = 0;
  let air: number | null = null;
  let prevD = 0;
  let prevA = 720;
  let dFrom = 0;
  for (const [id] of ORDER) {
    if (f < SC[id].from) break;
    const m = META[id];
    if (id === "s03-ship") {
      prevD = 0;
      prevA = 720;
    }
    const p = ip(f, [SC[id].from, SC[id].from + SC[id].dur * 0.85], [0, 1]);
    const future = id === "s01-hook" || id === "s02-promise";
    const nd = future ? m.depth : Math.round(prevD + (m.depth - prevD) * p);
    if (Math.abs(nd - depth) > 400 || (nd !== depth && future)) dFrom = f;
    depth = nd;
    prevD = m.depth;
    air = m.air === null ? null : future ? m.air : Math.round(prevA + (m.air - prevA) * p);
    if (m.air !== null) prevA = m.air;
  }
  const k = spring({ frame: f - dFrom, fps, config: { damping: 9, stiffness: 200 } });
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  const hm = air === null ? "" : `${Math.floor(air / 60)}:${String(air % 60).padStart(2, "0")}`;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 60, color: INK, transformOrigin: "0 50%", letterSpacing: 2, scale: `${1.15 - 0.15 * k}` }}>{`DEPTH ${depth.toLocaleString("en-US")} m`}</div>
      {air !== null ? <div style={{ ...txt, position: "absolute", right: 56, top: BAR + 16, fontSize: 56, color: RED }}>{`AIR ${hm}`}</div> : null}
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "FLOAT";
const DARK_FROM = SC["s14-dark"].from;
const DARK_TO = SC["s16-sticker"].from + Math.round(SC["s16-sticker"].dur * 0.5);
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
        <TitleCard word={WORD} line1="The darkness took his power." line2="So he let go and floated home." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const AbyssFilm: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
