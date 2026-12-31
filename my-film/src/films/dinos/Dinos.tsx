// "What If You Were Raised by Dinosaurs?"  —  word: NEST
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist 1: he buries a message stone; 66 million years later his dad finds it just under the asteroid's
// iridium layer, so he knows exactly when to pull him back. Twist 2 (real science): birds ARE dinosaurs.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Flash, Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Ankylo, Anzu, Defs, DinoChick, DuckBill, Glow, Hen, Stars, Triceratops, TRex } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const DINOS_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const DAD = "#9DB7C8";
const GREEN = "#2E8B57";

type Cue = [number, string, number];
// year: -1 = present day ("TODAY"); impact: countdown text, "" hides it
type Meta = { year: number; impact: string; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { year: 10, impact: "2 DAYS", sfx: [[0, "jungle", 0.15], [0.02, "pop", 0.4], [0.2, "pop", 0.35], [0.55, "whoosh", 0.2], [0.62, "pop", 0.35]] },
  "s02-dig": { year: -1, impact: "", sfx: [[0.05, "hum", 0.2], [0.3, "pop", 0.3], [0.68, "step", 0.3], [0.75, "clunk", 0.35], [0.85, "warp", 0.45], [0.86, "hit", 0.3]] },
  "s03-arrive": { year: 0, impact: "10 YRS", sfx: [[0, "jungle", 0.25], [0.05, "powerdown", 0.3], [0.25, "pop", 0.35], [0.45, "pop", 0.3], [0.6, "pop", 0.35], [0.7, "clocktick", 0.3]] },
  "s04-trex": { year: 0, impact: "10 YRS", sfx: [[0.05, "stomp", 0.5], [0.15, "stomp", 0.55], [0.25, "stomp", 0.6], [0.3, "roar", 0.45], [0.35, "pop", 0.35], [0.5, "pop", 0.35], [0.6, "stomp", 0.5], [0.7, "step", 0.3], [0.75, "stomp", 0.5], [0.85, "gasp", 0.3]] },
  "s05-rescue": { year: 0, impact: "10 YRS", sfx: [[0.05, "thud", 0.4], [0.15, "snarl", 0.35], [0.33, "screech", 0.55], [0.4, "flutter", 0.35], [0.5, "roar", 0.35], [0.6, "stomp", 0.4], [0.75, "stomp", 0.3], [0.85, "screech", 0.25]] },
  "s06-nest": { year: 0, impact: "10 YRS", sfx: [[0.05, "pop", 0.35], [0.2, "pop", 0.35], [0.35, "pop", 0.3], [0.48, "flutter", 0.3], [0.6, "wind", 0.2], [0.8, "rustle", 0.25], [0.9, "warm", 0.25]] },
  "s07-hatch": { year: 1, impact: "9 YRS", sfx: [[0.04, "hatch", 0.45], [0.1, "hatch", 0.45], [0.16, "hatch", 0.45], [0.22, "hatch", 0.45], [0.28, "hatch", 0.45], [0.4, "pop", 0.35], [0.47, "pop", 0.35], [0.6, "click", 0.3], [0.68, "pop", 0.35]] },
  "s08-life": { year: 2, impact: "8 YRS", sfx: [[0.02, "stomp", 0.3], [0.15, "stomp", 0.3], [0.3, "pop", 0.35], [0.5, "whoosh", 0.4], [0.55, "thud", 0.45], [0.6, "pop", 0.35], [0.8, "stomp", 0.3]] },
  "s09-grow": { year: 4, impact: "6 YRS", sfx: [[0.05, "step", 0.3], [0.15, "screech", 0.2], [0.3, "step", 0.3], [0.79, "whoosh", 0.55]] },
  "s10-low": { year: 5, impact: "5 YRS", sfx: [[0.1, "clunk", 0.4], [0.2, "clunk", 0.4], [0.3, "clunk", 0.35], [0.5, "scribble", 0.3], [0.6, "pop", 0.35], [0.85, "whoosh", 0.55]] },
  "s11-message": { year: 6, impact: "4 YRS", sfx: [[0.05, "pop", 0.3], [0.3, "pop", 0.3], [0.5, "scribble", 0.35], [0.6, "scribble", 0.35], [0.75, "plop", 0.4], [0.85, "slosh", 0.3]] },
  "s12-useful": { year: 7, impact: "3 YRS", sfx: [[0.1, "rustle", 0.3], [0.3, "whoosh", 0.35], [0.35, "bonk", 0.35], [0.4, "screech", 0.3], [0.55, "pop", 0.35], [0.7, "chime", 0.25]] },
  "s13-star": { year: 9, impact: "1 YR", sfx: [[0.05, "jungle", 0.15], [0.2, "ping", 0.25], [0.45, "ping", 0.25], [0.7, "ping", 0.3]] },
  "s14-impact": { year: 10, impact: "1 DAY", sfx: [[0.05, "whoosh", 0.4], [0.18, "boom", 0.5], [0.2, "hit", 0.3], [0.4, "sizzle", 0.3], [0.65, "powerdown", 0.3], [0.75, "pop", 0.35]] },
  "s15-last": { year: 10, impact: "TODAY", sfx: [[0.05, "wind", 0.3], [0.3, "tremor", 0.35], [0.6, "flutter", 0.3], [0.8, "warm", 0.25]] },
  "s16-found": { year: -1, impact: "", sfx: [[0.05, "scribble", 0.25], [0.2, "pop", 0.35], [0.3, "gasp", 0.3], [0.5, "pop", 0.35], [0.7, "pop", 0.35]] },
  "s17-dial": { year: -1, impact: "", sfx: [[0.1, "click", 0.35], [0.2, "click", 0.35], [0.3, "beep", 0.3], [0.5, "hum", 0.3], [0.7, "ding", 0.35]] },
  "s18-pull": { year: 10, impact: "NOW", sfx: [[0.02, "tremor", 0.35], [0.1, "powerup", 0.35], [0.3, "whoosh", 0.3], [0.5, "screech", 0.25], [0.88, "warp", 0.5], [0.9, "hit", 0.35]] },
  "s19-home": { year: -1, impact: "", sfx: [[0.05, "thud", 0.4], [0.2, "gasp", 0.3], [0.4, "warm", 0.3], [0.55, "pop", 0.3]] },
  "s20-birds": { year: -1, impact: "", sfx: [[0.05, "chirp", 0.3], [0.15, "pop", 0.35], [0.35, "pop", 0.35], [0.5, "chirp", 0.25], [0.64, "pop", 0.35], [0.75, "ding", 0.35]] },
  "s21-end": { year: -1, impact: "", sfx: [[0.05, "chirp", 0.25], [0.3, "flutter", 0.25], [0.5, "chirp", 0.2], [0.7, "warm", 0.25], [0.85, "chirp", 0.2]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y?: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; headRot?: number; hands?: [Pt | null, Pt | null]; squash?: number; squat?: number; eyesClosed?: boolean; walkPhase?: number; cap?: boolean; rot?: number; opacity?: number };
const HeroUp: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 0.95} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} squash={p.squash} squat={p.squat} eyesClosed={p.eyesClosed} rot={p.rot} opacity={p.opacity} item={p.cap ? "cap" : null} />
);
const Hero: React.FC<HP> = (p) =>
  p.pose === "lie" ? (
    <g transform={`translate(0 -44) rotate(${(p.facing ?? 1) === 1 ? -90 : 90} ${p.x} ${p.y ?? GROUND})`}>
      <HeroUp {...p} pose="idle" />
    </g>
  ) : (
    <HeroUp {...p} />
  );
const Dad: React.FC<{ t: number; x: number; y?: number; facing?: 1 | -1; pose?: Pose; brow?: number; mouth?: number; mouthOpen?: number; eyesClosed?: boolean; squat?: number }> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} scale={1.3} facing={p.facing ?? 1} tint={DAD} item="glasses" pose={p.pose ?? "idle"} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} eyesClosed={p.eyesClosed} squat={p.squat} />
);
const Shadow: React.FC<{ t: number; x: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={facing} />
  </g>
);

// ---------------- the Cretaceous ----------------
const mixHex = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(",")})`;
};
// a steamy fern forest. night 0..1, burn 0..1 (impact-day orange sky)
const Forest: React.FC<{ t: number; night?: number; burn?: number; scroll?: number; streaks?: number }> = ({ t, night = 0, burn = 0, scroll = 0, streaks = 0 }) => {
  const sky = burn > 0 ? mixHex("#F3EEE3", "#E8743B", burn) : mixHex("#F3EEE3", "#141A2E", night);
  const wrap = (x: number, k: number) => ((((x - scroll * k) % 2400) + 2400) % 2400) - 240;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill={sky} />
      {night > 0.4 ? (
        <g opacity={night}>
          <Stars t={t} />
        </g>
      ) : null}
      {burn > 0 ? <rect x={0} y={0} width={W} height={H} fill="#B83A1E" opacity={burn * 0.25} /> : null}
      {streaks > 0
        ? Array.from({ length: 9 }, (_, i) => {
            const p = ((t * (0.006 + i * 0.0013) + i * 0.27) % 1) * 1.3;
            const sx = 200 + i * 190 + p * 300;
            const sy = -60 + p * 700;
            return (
              <g key={i} opacity={streaks}>
                <path d={`M ${sx - 140} ${sy - 160} L ${sx} ${sy}`} stroke="#F2C14E" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
                <circle cx={sx} cy={sy} r={10} fill="#FFF1C2" />
              </g>
            );
          })
        : null}
      {/* far conifers */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = wrap(i * 270, 0.2);
        const h = 300 + ((i * 97) % 5) * 40;
        return <path key={`f${i}`} d={`M ${x} ${GROUND - 40} L ${x + 50} ${GROUND - 40 - h} L ${x + 100} ${GROUND - 40} Z`} fill={night > 0.5 ? "#2A3446" : "#D9D1BE"} stroke={INK} strokeWidth={2.5} opacity={0.85} />;
      })}
      {Array.from({ length: 9 }, (_, i) => {
        const x = wrap(i * 270, 0.2);
        const h = 300 + ((i * 97) % 5) * 40;
        return <path key={`fh${i}`} d={`M ${x} ${GROUND - 40} L ${x + 50} ${GROUND - 40 - h} L ${x + 100} ${GROUND - 40} Z`} fill="url(#hatchLight)" opacity={0.5} />;
      })}
      {/* mid trees: tall trunks with leafy tops */}
      {Array.from({ length: 6 }, (_, i) => {
        const x = wrap(120 + i * 400, 0.5);
        return (
          <g key={`m${i}`}>
            <rect x={x - 14} y={GROUND - 420} width={28} height={420} fill={night > 0.5 ? "#3A3A44" : "#B8AD96"} stroke={INK} strokeWidth={3} />
            <ellipse cx={x} cy={GROUND - 430} rx={110} ry={60} fill={night > 0.5 ? "#2E3A2E" : "#C9C3A6"} stroke={INK} strokeWidth={3} />
            <ellipse cx={x} cy={GROUND - 430} rx={110} ry={60} fill="url(#hatch)" opacity={0.3} />
          </g>
        );
      })}
      {/* ground */}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={night > 0.5 ? "#2B2A30" : "#D8CDB2"} />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#hatchLight)" opacity={0.5} />
      <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={4} />
    </g>
  );
};
// foreground fern clumps (draw last)
const Ferns: React.FC<{ t: number; scroll?: number; night?: number; xs?: number[] }> = ({ t, scroll = 0, night = 0, xs = [60, 1840] }) => (
  <g>
    {xs.map((x0, i) => {
      const x = ((((x0 - scroll) % 2400) + 2400) % 2400) - 240;
      const sway = Math.sin(t * 0.05 + i) * 4;
      return (
        <g key={i}>
          {[-60, -30, 0, 30, 60].map((a) => (
            <g key={a} transform={`rotate(${a + sway} ${x} ${GROUND + 20})`}>
              <path d={`M ${x} ${GROUND + 20} Q ${x + 10} ${GROUND - 120} ${x} ${GROUND - 220}`} stroke={INK} strokeWidth={4} fill="none" />
              {Array.from({ length: 7 }, (_, k) => (
                <path key={k} d={`M ${x + 3} ${GROUND - 20 - k * 28} l ${-34 + k * 3} -12 M ${x + 3} ${GROUND - 20 - k * 28} l ${34 - k * 3} -12`} stroke={night > 0.5 ? "#55705A" : "#5E7A54"} strokeWidth={9} strokeLinecap="round" />
              ))}
            </g>
          ))}
        </g>
      );
    })}
  </g>
);
// the bright "new star" (the asteroid), a light source
const Rock: React.FC<{ x: number; y: number; r: number; t: number; tail?: number }> = ({ x, y, r, t, tail = 0 }) => (
  <g>
    <Glow id={`rock${Math.round(x)}`} cx={x} cy={y} r={r * 6} color="#F2C14E" intensity={0.8 + 0.1 * Math.sin(t * 0.3)} />
    {tail > 0 ? <path d={`M ${x} ${y} L ${x + 260 * tail} ${y - 160 * tail}`} stroke="#F2C14E" strokeWidth={r * 0.9} strokeLinecap="round" opacity={0.5} /> : null}
    <circle cx={x} cy={y} r={r} fill="#FFF6D8" />
  </g>
);
// the time probe pod
const Pod: React.FC<{ x: number; t: number; on?: number; door?: number; tilt?: number; dead?: boolean }> = ({ x, t, on = 0, door = 0, tilt = 0, dead = false }) => (
  <g transform={`rotate(${tilt} ${x} ${GROUND})`}>
    {on > 0 ? <Glow id={`pod${Math.round(x)}`} cx={x} cy={GROUND - 170} r={360} color="#7FD9F0" intensity={on * (0.8 + 0.2 * Math.sin(t * 0.5))} /> : null}
    <rect x={x - 110} y={GROUND - 340} width={220} height={340} rx={100} fill={dead ? "#B9B4A8" : "#DDE3E6"} stroke={INK} strokeWidth={5} />
    <rect x={x - 110} y={GROUND - 340} width={220} height={340} rx={100} fill="url(#hatchLight)" opacity={0.4} />
    <rect x={x - 60} y={GROUND - 280} width={120 * (1 - door)} height={220} rx={40} fill={dead ? "#6E6A62" : "#3B4A56"} stroke={INK} strokeWidth={4} />
    {door > 0 ? <rect x={x - 60} y={GROUND - 280} width={120} height={220} rx={40} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 8" /> : null}
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={x - 40 + i * 40} cy={GROUND - 310} r={9} fill={on > 0 ? "#7FD9F0" : dead ? (i === 1 && Math.sin(t * 0.9) > 0.7 ? "#F2C14E" : "#6E6A62") : "#8FD18A"} stroke={INK} strokeWidth={2} />
    ))}
    <rect x={x - 130} y={GROUND - 20} width={260} height={20} rx={6} fill="#8C877C" stroke={INK} strokeWidth={4} />
  </g>
);
// present-day badlands dig site
const Badlands: React.FC<{ t: number }> = () => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill={PAPER} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M ${-50} ${GROUND - 60 - i * 70} L 300 ${GROUND - 120 - i * 70} L 700 ${GROUND - 90 - i * 70} L 1200 ${GROUND - 150 - i * 60} L 1980 ${GROUND - 100 - i * 70} L 1980 ${GROUND} L -50 ${GROUND} Z`} fill={["#E2D3B8", "#D9C4A2", "#CDB48E", "#E8DCC6"][i]} stroke={INK} strokeWidth={3} opacity={i === 3 ? 0.6 : 1} />
    )).reverse()}
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D8CDB2" />
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#hatchLight)" opacity={0.5} />
    <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={4} />
  </g>
);
const Tent: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <path d={`M ${x - 260} ${GROUND} L ${x} ${GROUND - 330} L ${x + 260} ${GROUND} Z`} fill="#ECE5D6" stroke={INK} strokeWidth={5} />
    <path d={`M ${x - 260} ${GROUND} L ${x} ${GROUND - 330} L ${x + 260} ${GROUND} Z`} fill="url(#hatchLight)" opacity={0.4} />
    <path d={`M ${x} ${GROUND - 330} L ${x - 40} ${GROUND} M ${x} ${GROUND - 330} L ${x + 40} ${GROUND}`} stroke={INK} strokeWidth={3} />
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

// ---------------- scenes ----------------
type SP = { t: number; d: number };
const Nest: React.FC<{ x: number; eggs?: number; cracked?: number }> = ({ x, eggs = 6, cracked = 0 }) => (
  <g>
    <ellipse cx={x} cy={GROUND - 6} rx={170} ry={34} fill="#B8A27E" stroke={INK} strokeWidth={4} />
    {Array.from({ length: eggs }, (_, i) => {
      const ex = x - 110 + i * 44;
      const broken = i < cracked;
      return broken ? (
        <path key={i} d={`M ${ex - 18} ${GROUND - 20} q 18 14 36 0 l -6 -14 l -6 8 l -6 -10 l -6 8 l -6 -8 Z`} fill="#F7F1E6" stroke={INK} strokeWidth={3} />
      ) : (
        <ellipse key={i} cx={ex} cy={GROUND - 40} rx={20} ry={30} fill="#9EB7B0" stroke={INK} strokeWidth={3} />
      );
    })}
  </g>
);
const Stone: React.FC<{ x: number; y: number; s?: number; text: string; shown?: number; hand?: number }> = ({ x, y, s = 1, text, shown = 1, hand = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -230 -110 L 200 -130 L 250 60 L -210 90 Z" fill="#B7B0A2" stroke={INK} strokeWidth={5} />
    <path d="M -230 -110 L 200 -130 L 250 60 L -210 90 Z" fill="url(#hatchLight)" opacity={0.5} />
    <text x={0} y={-20} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={82} fill="#4A443A">
      {text.slice(0, Math.round(text.length * shown))}
    </text>
    {hand > 0 ? (
      <g opacity={hand} transform="translate(130 40)">
        <ellipse cx={0} cy={0} rx={30} ry={36} fill="#7C7466" />
        {[-26, -12, 2, 16].map((fx, i) => (
          <ellipse key={i} cx={fx} cy={-48 - (i === 1 || i === 2 ? 8 : 0)} rx={8} ry={18} fill="#7C7466" />
        ))}
        <ellipse cx={34} cy={-6} rx={8} ry={16} fill="#7C7466" transform="rotate(40 34 -6)" />
      </g>
    ) : null}
  </g>
);
const Bird: React.FC<{ x: number; y: number; s?: number; kind: "sparrow" | "eagle" | "penguin" }> = ({ x, y, s = 1, kind }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {kind === "penguin" ? (
      <g>
        <ellipse cx={0} cy={-60} rx={40} ry={64} fill="#3B3B44" stroke={INK} strokeWidth={3} />
        <ellipse cx={8} cy={-50} rx={24} ry={48} fill="#FBFAF6" />
        <circle cx={10} cy={-112} r={5} fill="#FBFAF6" />
        <path d="M 30 -108 L 52 -102 L 30 -98 Z" fill="#E0A23A" stroke={INK} strokeWidth={2} />
      </g>
    ) : (
      <g>
        <ellipse cx={0} cy={-40} rx={kind === "eagle" ? 70 : 44} ry={kind === "eagle" ? 40 : 28} fill={kind === "eagle" ? "#8A6A4A" : "#B08A5A"} stroke={INK} strokeWidth={3} />
        <circle cx={kind === "eagle" ? 66 : 40} cy={kind === "eagle" ? -80 : -58} r={kind === "eagle" ? 28 : 20} fill={kind === "eagle" ? "#FBFAF6" : "#B08A5A"} stroke={INK} strokeWidth={3} />
        <path d={kind === "eagle" ? "M 90 -86 Q 112 -80 100 -66 L 90 -72 Z" : "M 58 -62 L 74 -58 L 58 -54 Z"} fill="#E0A23A" stroke={INK} strokeWidth={2} />
        <circle cx={kind === "eagle" ? 72 : 44} cy={kind === "eagle" ? -86 : -62} r={4} fill={INK} />
        <path d={kind === "eagle" ? "M -60 -40 L -120 -60 L -60 -24 Z" : "M -40 -40 L -70 -56 L -40 -28 Z"} fill={kind === "eagle" ? "#8A6A4A" : "#B08A5A"} stroke={INK} strokeWidth={3} />
        <path d={`M -6 -10 L -10 0 M 10 -10 L 12 0`} stroke={INK} strokeWidth={4} />
      </g>
    )}
  </g>
);

const S01: React.FC<SP> = ({ t, d }) => {
  const k = ip(t, [0, d], [1, 1.12]);
  return (
    <AbsoluteFill>
      <PushIn k={k} ox={1000} oy={720}>
        <Svg t={t}>
          <Forest t={t} night={1} />
          <Rock x={1500} y={260} r={14} t={t} tail={0.6} />
          <Nest x={1120} eggs={4} />
          <Anzu x={1150} floor={GROUND} t={t} s={1.3} facing={-1} pose="brood" eyesClosed />
          <Hero t={t} x={980} pose="lie" eyesClosed cap mouth={0.3} />
          <Ferns t={t} night={1} />
          <Pop t={t} from={3} x={520} y={300} text="IMPACT IN 2 DAYS" size={84} fill={RED} />
          <Pop t={t} from={60} x={520} y={390} text="66 million years ago" size={60} fill={PAPER} />
          <Pop t={t} from={240} x={1300} y={470} text="relatives in your garden?!" size={58} fill="#FFE14D" />
        </Svg>
      </PushIn>
    </AbsoluteFill>
  );
};

const S02: React.FC<SP> = ({ t }) => {
  const go = 259;
  const hx = ip(t, [go, go + 50], [760, 1360], ease);
  const gone = t > go + 60;
  const fl = go + 70;
  return (
    <Svg t={t}>
      <Badlands t={t} />
      <Tent x={400} />
      <Pod x={1360} t={t} on={ip(t, [fl - 10, fl], [0.2, 1]) * (t < fl + 20 ? 1 : 0.2)} door={gone ? 0 : 1} />
      <Dad t={t} x={600} facing={1} brow={t > fl ? 0.9 : 0.2} mouth={t > fl ? -0.5 : 0.4} mouthOpen={t > fl ? 0.8 : 0} />
      {!gone ? <Hero t={t} x={hx} facing={1} pose={t > go && t < go + 50 ? "walk" : "idle"} walkPhase={t * 0.3} brow={0.5} mouth={0.5} opacity={ip(t, [go + 45, go + 60], [1, 0])} /> : null}
      <Pop t={t} from={60} x={1360} y={360} text="TIME PROBE" size={72} until={fl} />
      <Pop t={t} from={120} x={1360} y={430} text="(camera only!)" size={52} until={go + 40} />
      <At from={fl}>
        <Flash />
      </At>
      {t > fl ? <Pop t={t} from={fl + 6} x={1000} y={420} text="GONE" size={110} fill={RED} /> : null}
    </Svg>
  );
};

const S03: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Forest t={t} />
    <Pod x={560} t={t} tilt={-8} dead />
    <Hero t={t} x={900} facing={1} brow={0.6} mouth={-0.2} mouthOpen={t < 90 ? 0.5 : 0} headRot={Math.sin(t * 0.04) * 8} />
    <Ferns t={t} xs={[1500, 1840]} />
    <Pop t={t} from={20} x={1200} y={300} text="66,000,000 YEARS AGO" size={74} fill={RED} />
    <Pop t={t} from={130} x={1200} y={390} text="grass: almost none" size={58} />
    <g transform="translate(1520 500)" opacity={ip(t, [246, 256], [0, 1])}>
      <circle cx={0} cy={0} r={70} fill="#FBFAF6" stroke={INK} strokeWidth={5} />
      <path d={`M 0 0 L 0 -50 M 0 0 L ${Math.sin(t * 0.2) * 40} ${-Math.cos(t * 0.2) * 40}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
    <Pop t={t} from={256} x={1200} y={630} text="1 day = 23.5 hours" size={64} fill={GREEN} />
  </Svg>
);

const S04: React.FC<SP> = ({ t, d }) => {
  const shake = t < 140 && Math.floor(t / 47) !== Math.floor((t - 6) / 47) ? 6 : 0;
  const rx = ip(t, [110, 220], [2600, 1550], ease);
  const run = t > 330;
  const hx = run ? ip(t, [330, d], [800, -200]) : 800;
  const tx = run ? ip(t, [360, d], [1550, 900]) : rx;
  return (
    <Svg t={t}>
      <g transform={`translate(${Math.sin(t * 3) * shake} 0)`}>
        <Forest t={t} />
        <ellipse cx={1100} cy={GROUND + 30} rx={110} ry={20} fill="#8AA0AC" stroke={INK} strokeWidth={3} />
        {[0, 1].map((i) => (
          <ellipse key={i} cx={1100} cy={GROUND + 30} rx={(t * 1.2 + i * 30) % 100} ry={((t * 1.2 + i * 30) % 100) / 5} fill="none" stroke="#FBFAF6" strokeWidth={2} />
        ))}
        <TRex x={tx} floor={GROUND} t={t} s={0.85} facing={-1} walk={t > 110 && t < 220 ? 1 : run ? 1.3 : 0} roar={ip(t, [140, 150, 190, 200], [0, 1, 1, 0])} />
        <Hero t={t} x={hx} facing={run ? -1 : 1} pose={run ? "run" : "idle"} walkPhase={t * 0.5} brow={-0.8} mouth={-0.6} mouthOpen={t > 140 ? 0.8 : 0} />
        <Ferns t={t} xs={[60]} />
      </g>
      <Pop t={t} from={160} x={700} y={290} text="STRONGEST BITE" size={76} fill={RED} until={330} />
      <Pop t={t} from={175} x={700} y={370} text="of any land animal" size={54} until={330} />
      <Pop t={t} from={210} x={1300} y={250} text="top speed ≈ 20 km/h" size={64} />
      {run ? <Label x={1300} y={340} text={`${Math.min(10, Math.floor((t - 330) / 13) + 1)} s…`} size={72} fill={RED} /> : null}
    </Svg>
  );
};

const S05: React.FC<SP> = ({ t }) => {
  const burst = 115;
  const ax = ip(t, [burst, burst + 50, burst + 200], [2300, 1350, 2500]);
  const rx = t < burst + 70 ? 1150 : ip(t, [burst + 70, burst + 230], [1150, 2700]);
  return (
    <Svg t={t}>
      <Forest t={t} />
      <TRex x={rx} floor={GROUND} t={t} s={0.85} facing={t < burst + 60 ? -1 : 1} walk={t > burst + 70 ? 1.2 : 0} lean={t < burst ? 0.6 : 0} roar={ip(t, [burst + 40, burst + 50, burst + 70], [0, 1, 0])} />
      {/* the hollow log */}
      <g>
        <rect x={250} y={GROUND - 150} width={420} height={150} rx={20} fill="#9C8A6A" stroke={INK} strokeWidth={5} />
        <rect x={250} y={GROUND - 150} width={420} height={150} rx={20} fill="url(#hatch)" opacity={0.4} />
        <ellipse cx={670} cy={GROUND - 75} rx={50} ry={75} fill="#3A2E22" stroke={INK} strokeWidth={5} />
        <circle cx={658} cy={GROUND - 90} r={8} fill="#FBFAF6" />
        <circle cx={686} cy={GROUND - 90} r={8} fill="#FBFAF6" />
        <circle cx={660} cy={GROUND - 88} r={4} fill={INK} />
        <circle cx={688} cy={GROUND - 88} r={4} fill={INK} />
      </g>
      {t > burst ? <Anzu x={ax} floor={GROUND} t={t} s={1.1} facing={t < burst + 50 ? -1 : 1} pose="run" flap={0.6 + 0.4 * Math.sin(t * 0.8)} beak={0.5 + 0.5 * Math.sin(t * 0.5)} /> : null}
      <Ferns t={t} xs={[1840]} />
      <Pop t={t} from={20} x={1000} y={300} text="sniff… sniff…" size={60} until={burst - 5} />
      <Pop t={t} from={burst + 5} x={1000} y={300} text="SCREEEECH!" size={96} fill={RED} until={burst + 90} />
    </Svg>
  );
};

const S06: React.FC<SP> = ({ t }) => {
  const br = 276;
  const night = ip(t, [br, br + 60], [0, 1]);
  const hx = ip(t, [br + 120, br + 260], [420, 860], ease);
  return (
    <Svg t={t}>
      <Forest t={t} night={night} />
      <Nest x={1180} />
      <Anzu x={1200} floor={GROUND} t={t} s={1.3} facing={-1} pose={t > br + 40 ? "brood" : "stand"} flap={ip(t, [br, br + 40], [0, 1])} look={Math.sin(t * 0.05)} />
      <Hero t={t} x={t > br + 260 ? 940 : hx} facing={1} pose={t > br + 260 ? "lie" : t > br + 120 ? "walk" : "wobble"} walkPhase={t * 0.2} brow={-0.4} mouth={-0.3} squash={1 + Math.sin(t * 1.5) * 0.02} eyesClosed={t > br + 300} />
      <Ferns t={t} night={night} xs={[60]} />
      <Pop t={t} from={15} x={700} y={290} text="ANZU" size={110} fill={RED} until={br} />
      <Pop t={t} from={50} x={700} y={380} text={`"chicken from hell"`} size={64} until={br} />
      <Pop t={t} from={60} x={700} y={450} text="(its real nickname)" size={48} until={br} />
      <Pop t={t} from={150} x={1500} y={260} text="3.5 m long" size={58} until={br} />
      <Pop t={t} from={br + 20} x={700} y={290} text="brooding pose (REAL fossils)" size={58} fill={PAPER} until={br + 200} />
    </Svg>
  );
};

const S07: React.FC<SP> = ({ t }) => {
  const hatched = Math.min(5, Math.floor(ip(t, [15, 160], [0, 5.99])));
  const capT = 330;
  const second = t > 287;
  if (second) {
    return (
      <Svg t={t}>
        <Forest t={t} />
        <Pod x={1300} t={t} tilt={-8} dead door={1} />
        <Hero t={t} x={ip(t, [287, 330], [700, 1100], ease)} facing={1} pose={t < 330 ? "walk" : "idle"} walkPhase={t * 0.3} cap={t > capT} brow={0.5} mouth={0.5} squash={t > capT && t < capT + 10 ? 1.06 : 1} />
        <Pop t={t} from={capT} x={1100} y={420} text="Dad's red cap" size={64} fill={RED} />
      </Svg>
    );
  }
  return (
    <Svg t={t}>
      <Forest t={t} />
      <Nest x={1000} eggs={5} cracked={hatched} />
      {Array.from({ length: hatched }, (_, i) => (
        <DinoChick key={i} x={850 + i * 75} floor={GROUND - 10} t={t} s={0.48} facing={i % 2 ? -1 : 1} phase={i} hop={0.4} beak={Math.max(0, Math.sin(t * 0.3 + i))} />
      ))}
      <Anzu x={1500} floor={GROUND} t={t} s={1.3} facing={-1} look={Math.sin(t * 0.04)} beak={t > 200 && t < 240 ? 0.4 : 0} />
      <Hero t={t} x={600} facing={1} brow={0.5} mouth={0.6} />
      {hatched > 0 ? <Pop key={hatched} t={t} from={15 + (hatched - 1) * 29} x={1000} y={600} text={`x${hatched}`} size={90} fill={RED} /> : null}
      <Pop t={t} from={175} x={600} y={460} text="+1" size={90} fill={GREEN} />
      <Pop t={t} from={200} x={1100} y={300} text="beak, no teeth" size={58} />
      <Pop t={t} from={230} x={1100} y={380} text="ferns ✗  fruit ✓" size={58} fill={GREEN} />
    </Svg>
  );
};

const S08: React.FC<SP> = ({ t }) => {
  const scroll = t * 4;
  const ank = t > 207;
  return (
    <Svg t={t}>
      <Forest t={t} scroll={scroll} />
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={0.75}>
          <DuckBill x={((1900 - t * 2.5 + i * 330) % 2300 + 2300) % 2300 - 200} floor={GROUND - 120} t={t} s={0.45} facing={-1} walk={1} phase={i} />
        </g>
      ))}
      {!ank ? <Triceratops x={1350 - t * 0.6} floor={GROUND} t={t} s={0.85} facing={-1} walk={0.6} /> : <Ankylo x={1400} floor={GROUND} t={t} s={1} facing={1} swing={ip(t, [230, 245, 275], [0, 1, 0])} />}
      <Anzu x={450} floor={GROUND} t={t} s={1.15} facing={1} pose="walk" />
      {[0, 1, 2].map((i) => (
        <DinoChick key={i} x={230 + i * 70} floor={GROUND} t={t} s={0.5} facing={1} phase={i} hop={0.6} />
      ))}
      <Hero t={t} x={720} facing={1} pose="walk" walkPhase={t * 0.25} cap brow={0.2} mouth={0.3} />
      <Ferns t={t} scroll={scroll * 1.6} xs={[300, 1300, 2100]} />
      <Pop t={t} from={20} x={1100} y={260} text="duck-bills" size={58} until={200} />
      <Pop t={t} from={110} x={1350} y={330} text="skull ≈ as long as a car" size={58} until={200} />
      <Pop t={t} from={230} x={1250} y={330} text="TAIL CLUB" size={84} fill={RED} />
    </Svg>
  );
};

const S09: React.FC<SP> = ({ t }) => {
  const sh = 175;
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Forest t={t} scroll={t * 6} />
        {[0, 1, 2].map((i) => (
          <Anzu key={i} x={ip(t, [0, 220], [700 + i * 300, 2200 + i * 300])} floor={GROUND} t={t} s={0.95} facing={1} pose="run" phase={i} />
        ))}
        <Hero t={t} x={ip(t, [0, 220], [500, 640])} facing={1} pose="run" walkPhase={t * 0.4} cap brow={-0.5} mouth={-0.4} />
        {t > sh ? <Shadow t={t} x={260} s={ip(t, [sh, sh + 12], [1.2, 1.7])} k={ip(t, [sh, sh + 8], [0, 1])} facing={1} /> : null}
        <Pop t={t} from={20} x={1300} y={300} text="2× taller  2× faster" size={68} until={sh - 4} />
      </Svg>
      <SText text="You don't belong here." from={sh + 3} dur={45} x={560} y={170} size={74} />
    </AbsoluteFill>
  );
};

const S10: React.FC<SP> = ({ t }) => {
  const sh = 253;
  const marks = Math.floor(ip(t, [120, 240], [1, 40]));
  return (
    <AbsoluteFill>
      <Svg t={t}>
        <Forest t={t} night={1} />
        <Pod x={1050} t={t} tilt={-8} dead door={1} />
        <rect x={300} y={GROUND - 220} width={380} height={220} rx={30} fill="#8E887C" stroke={INK} strokeWidth={4} />
        {Array.from({ length: marks }, (_, i) => (
          <path key={i} d={`M ${330 + (i % 20) * 16} ${GROUND - 190 + Math.floor(i / 20) * 70} l ${i % 5 === 4 ? -60 : 0} 50`} stroke="#FBFAF6" strokeWidth={4} />
        ))}
        <Hero t={t} x={t < 120 ? 820 : 560} facing={t < 120 ? 1 : -1} cap brow={-0.6} mouth={-0.5} squash={t < 110 && t % 30 < 5 ? 0.92 : 1} />
        {t > sh ? <Shadow t={t} x={1500} s={ip(t, [sh, sh + 12], [1.5, 2.0])} k={ip(t, [sh, sh + 8], [0, 1])} /> : null}
        <Pop t={t} from={170} x={490} y={500} text="x1,825 days" size={76} fill="#FFE14D" until={sh + 40} />
      </Svg>
      <SText text="No one's coming." from={sh + 3} dur={40} x={1450} y={130} size={74} />
    </AbsoluteFill>
  );
};

const S11: React.FC<SP> = ({ t }) => {
  const cut = 292;
  if (t < cut) {
    return (
      <Svg t={t}>
        <Forest t={t} />
        <Hero t={t} x={500} facing={1} cap brow={0.6} mouth={0.2} headRot={-8} />
        <g opacity={ip(t, [10, 25], [0, 1])}>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={620 + i * 40} cy={560 - i * 50} r={12 + i * 8} fill="#FBFAF6" stroke={INK} strokeWidth={3} />
          ))}
          <ellipse cx={1150} cy={360} rx={430} ry={210} fill="#FBFAF6" stroke={INK} strokeWidth={4} />
          <Dad t={t} x={900} y={530} facing={1} mouth={0.5} />
          <Label x={1250} y={330} text={`"Fossils are`} size={62} />
          <Label x={1250} y={400} text={`messages from the past."`} size={62} />
        </g>
        <Pop t={t} from={150} x={1150} y={720} text="buried fast in mud → millions of years" size={54} fill={GREEN} />
      </Svg>
    );
  }
  const u = t - cut;
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill="#C9B994" />
      <rect x={0} y={0} width={W} height={H} fill="url(#hatchLight)" opacity={0.5} />
      <Stone x={960} y={560} s={1.6} text="DAD I'M HERE" shown={ip(u, [10, 140], [0, 1])} hand={ip(u, [160, 175], [0, 1])} />
      <rect x={0} y={ip(u, [220, 290], [H, 0], ease)} width={W} height={H} fill="#7E6A4E" />
      <rect x={0} y={ip(u, [220, 290], [H, 0], ease)} width={W} height={H} fill="url(#hatch)" opacity={0.4} />
      <Pop t={t} from={cut + 200} x={960} y={300} text="see you in 66 million years" size={64} fill={PAPER} />
    </Svg>
  );
};

const S12: React.FC<SP> = ({ t }) => {
  const throwT = 120;
  const sp = ip(t, [throwT, throwT + 30], [0, 1]);
  const sh = 273;
  return (
    <Svg t={t}>
      <Forest t={t} />
      <TRex x={1750} floor={GROUND} t={t} s={0.5} facing={-1} walk={t < throwT + 30 ? 0.6 : 0} roar={ip(t, [throwT + 30, throwT + 40, throwT + 70], [0, 1, 0])} />
      {/* his lookout tree */}
      <rect x={470} y={GROUND - 600} width={40} height={600} fill="#B8AD96" stroke={INK} strokeWidth={4} />
      <path d={`M 400 ${GROUND - 470} L 580 ${GROUND - 470}`} stroke={INK} strokeWidth={10} />
      <Hero t={t} x={490} y={GROUND - 470} facing={1} cap brow={0.4} mouth={0.4} squash={t > throwT && t < throwT + 8 ? 1.06 : 1} />
      {sp > 0 && sp < 1 ? <circle cx={520 + sp * 1100} cy={GROUND - 600 + Math.pow(sp - 0.4, 2) * 900 - 140} r={14} fill="#8E887C" stroke={INK} strokeWidth={3} /> : null}
      {[0, 1, 2].map((i) => (
        <Anzu key={i} x={t > throwT + 40 ? ip(t, [throwT + 40, throwT + 140], [900 + i * 260, 300 + i * 120]) : 900 + i * 260} floor={GROUND} t={t} s={0.9} facing={t > throwT + 40 ? -1 : 1} pose={t > throwT + 40 && t < throwT + 140 ? "run" : "stand"} phase={i} beak={t > throwT + 35 && t < throwT + 60 ? 0.8 : 0} />
      ))}
      {t > sh ? <Shadow t={t} x={1150} s={ip(t, [sh, sh + 140], [1.1, 0.3])} k={ip(t, [sh, sh + 150], [1, 0])} /> : null}
      <Pop t={t} from={50} x={1100} y={260} text="hands: throw + climb" size={64} />
      <Pop t={t} from={200} x={900} y={360} text="LOOKOUT ✓" size={84} fill={GREEN} />
    </Svg>
  );
};

const S13: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Forest t={t} night={1} />
    <Rock x={1400} y={260} r={ip(t, [0, 280], [4, 16])} t={t} tail={ip(t, [100, 280], [0, 0.5])} />
    {[0, 1, 2].map((i) => (
      <Anzu key={i} x={300 + i * 280} floor={GROUND} t={t} s={0.95} facing={1} pose="brood" eyesClosed phase={i} />
    ))}
    <Hero t={t} x={1350} facing={1} cap brow={-0.3} mouth={-0.2} headRot={-12} />
    <Ferns t={t} night={1} xs={[1840]} />
    <Pop t={t} from={20} x={1400} y={420} text="a new star?" size={64} fill={PAPER} until={140} />
    <Pop t={t} from={150} x={1400} y={420} text="brighter every night" size={60} fill="#FFE14D" />
  </Svg>
);

const S14: React.FC<SP> = ({ t }) => {
  const hit = 85;
  const ax = ip(t, [0, hit], [60, 420]);
  const ay = ip(t, [0, hit], [-80, GROUND - 20]);
  const heat = ip(t, [hit + 60, hit + 160], [0, 1]);
  const dark = ip(t, [307, 360], [0, 1]);
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill={mixHex("#F3EEE3", "#E8743B", heat * (1 - dark))} />
      <rect x={0} y={0} width={W} height={H} fill="#1A1A22" opacity={dark * 0.85} />
      <path d={`M 0 ${GROUND} Q 960 ${GROUND - 120} 1920 ${GROUND}`} fill="none" stroke={INK} strokeWidth={5} />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D8CDB2" />
      <Label x={420} y={GROUND + 70} text="MEXICO" size={56} />
      <Label x={1500} y={GROUND + 70} text="HELL CREEK" size={56} />
      <path d={`M 560 ${GROUND + 110} L 1360 ${GROUND + 110}`} stroke={INK} strokeWidth={4} strokeDasharray="14 10" />
      <Label x={960} y={GROUND + 150} text="3,000 km" size={50} />
      {t < hit ? <Rock x={ax} y={ay} r={24} t={t} tail={1} /> : null}
      {t >= hit ? <Glow id="impact" cx={420} cy={GROUND - 40} r={ip(t, [hit, hit + 30], [100, 700])} color="#FFF1C2" intensity={ip(t, [hit, hit + 20, hit + 200], [1, 1, 0.3])} /> : null}
      {t > hit + 30
        ? Array.from({ length: 12 }, (_, i) => {
            const p = ((t - hit - 30) * 0.008 + i * 0.083) % 1;
            const x = 420 + p * 1200;
            const y = GROUND - 40 - Math.sin(p * Math.PI) * 600;
            return <circle key={i} cx={x} cy={y} r={9} fill="#F2C14E" stroke={INK} strokeWidth={2} opacity={1 - dark} />;
          })
        : null}
      <Pop t={t} from={10} x={1200} y={250} text="10 km wide · 20 km/s" size={60} until={hit + 40} />
      <At from={hit}>
        <Flash />
      </At>
      <Pop t={t} from={hit + 50} x={1200} y={250} text="1. the flash" size={60} until={307} />
      <Pop t={t} from={hit + 120} x={1200} y={330} text="2. the sky heats like an oven" size={60} until={307} />
      <Pop t={t} from={312} x={960} y={360} text="3. years of darkness" size={70} fill={PAPER} />
      <Pop t={t} from={340} x={960} y={470} text="~75% of species GONE" size={84} fill={RED} />
    </Svg>
  );
};

const S15: React.FC<SP> = ({ t, d }) => {
  const k = ip(t, [0, d], [1, 1.15]);
  return (
    <AbsoluteFill>
      <PushIn k={k} ox={1100} oy={700}>
        <Svg t={t}>
          <Forest t={t} burn={ip(t, [0, 60], [0.5, 1])} streaks={1} />
          <Nest x={1120} eggs={4} />
          <Anzu x={1150} floor={GROUND} t={t} s={1.3} facing={-1} pose={t > 120 ? "brood" : "walk"} flap={ip(t, [100, 150], [0, 1])} />
          <Hero t={t} x={t > 160 ? 970 : ip(t, [0, 160], [600, 900])} facing={1} pose={t > 160 ? "squat" : "walk"} walkPhase={t * 0.25} cap squat={0.6} brow={-0.3} mouth={-0.2} eyesClosed={t > 200} />
          <Ferns t={t} xs={[60]} />
        </Svg>
      </PushIn>
    </AbsoluteFill>
  );
};

const RockWall: React.FC<{ t: number; found?: number }> = ({ found = 1 }) => (
  <g>
    {["#D9C4A2", "#C9AE88", "#BBA07A", "#D2BC98", "#C4A882"].map((c, i) => (
      <rect key={i} x={0} y={120 + i * 170} width={W} height={170} fill={c} stroke={INK} strokeWidth={2} />
    ))}
    <rect x={0} y={120} width={W} height={900} fill="url(#hatchLight)" opacity={0.4} />
    {/* the asteroid layer */}
    <rect x={0} y={430} width={W} height={22} fill="#5C5A5E" stroke={INK} strokeWidth={2} />
    <g opacity={found}>
      <Stone x={1000} y={560} s={0.75} text="DAD I'M HERE" />
    </g>
  </g>
);

const S16: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <RockWall t={t} found={ip(t, [20, 90], [0.2, 1])} />
    <Dad t={t} x={520} facing={1} brow={t > 100 ? 0.9 : -0.4} mouth={t > 100 ? -0.4 : -0.3} mouthOpen={t > 100 ? 0.8 : 0} eyesClosed={false} />
    <path d={`M 640 ${600 + Math.sin(t * 0.6) * 10} l 70 -20`} stroke="#B08A5A" strokeWidth={10} strokeLinecap="round" />
    <Pop t={t} from={60} x={1000} y={760} text="a small handprint" size={58} until={214} />
    <Pop t={t} from={214} x={1400} y={400} text="THE ASTEROID LAYER (REAL)" size={60} fill={RED} />
    <Pop t={t} from={330} x={1400} y={330} text="full of iridium" size={58} />
    <Pop t={t} from={400} x={1500} y={260} text="message: just below it" size={56} fill={GREEN} />
  </Svg>
);

const S17: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Badlands t={t} />
    <Pod x={1200} t={t} on={ip(t, [118, 150], [0, 0.7])} />
    <Dad t={t} x={700} facing={1} brow={0.5} mouth={-0.2} />
    <rect x={420} y={300} width={760} height={160} rx={16} fill="#16202A" stroke={INK} strokeWidth={6} />
    <text x={800} y={370} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={56} fill="#6FE3A8">
      {`TARGET: ${Math.round(ip(t, [10, 90], [0, 66000000])).toLocaleString("en-US")} yrs ago`}
    </text>
    <text x={800} y={430} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={52} fill={t > 100 && Math.floor(t / 8) % 2 ? RED : "#6FE3A8"}>
      {t > 90 ? "DAY: IMPACT DAY" : ""}
    </text>
    <Pop t={t} from={118} x={1200} y={230} text="ONE CHANCE" size={84} fill={RED} />
  </Svg>
);

const S18: React.FC<SP> = ({ t }) => {
  const go = 300;
  const push = ip(t, [202, 240, 260, 290], [0, 1, 0.3, 1]);
  return (
    <Svg t={t}>
      <Forest t={t} burn={1} streaks={1} />
      <Pod x={420} t={t} on={ip(t, [10, 60], [0, 1])} door={1} dead />
      <Anzu x={1150 - push * 80} floor={GROUND} t={t} s={1.3} facing={-1} look={-push} beak={t > 120 && t < 160 ? 0.6 : 0} />
      <Hero t={t} x={ip(t, [202, 295], [900, 560], ease)} facing={1} cap brow={-0.6} mouth={-0.5} mouthOpen={t > 150 ? 0.5 : 0} opacity={ip(t, [go - 5, go], [1, 0])} />
      <At from={go}>
        <Flash />
      </At>
      <Pop t={t} from={60} x={420} y={300} text="IT'S ON!" size={84} fill="#7FD9F0" />
    </Svg>
  );
};

const S19: React.FC<SP> = ({ t }) => {
  const out = ip(t, [0, 30], [1150, 900], ease);
  const hug = t > 60;
  return (
    <Svg t={t}>
      <Badlands t={t} />
      <Pod x={1300} t={t} on={ip(t, [0, 40], [1, 0])} door={1} />
      <Dad t={t} x={hug ? 760 : 650} facing={1} brow={0.9} mouth={0.8} eyesClosed={hug} />
      <Hero t={t} x={hug ? 880 : out} facing={-1} scale={1.15} pose={t < 30 ? "jump" : "idle"} cap brow={0.8} mouth={0.8} eyesClosed={hug} squash={t > 28 && t < 36 ? 0.9 : 1} />
      <Pop t={t} from={101} x={1250} y={300} text="Dad: 1 week" size={70} />
      <Pop t={t} from={140} x={1250} y={390} text="Him: 10 years" size={80} fill={RED} />
    </Svg>
  );
};

const S20: React.FC<SP> = ({ t }) => {
  const grow = ip(t, [20, 160], [0, 1]);
  const leaves: [number, number, "sparrow" | "eagle" | "penguin" | "hen"][] = [
    [1150, 330, "eagle"],
    [1450, 480, "sparrow"],
    [1150, 690, "penguin"],
    [1600, 830, "hen"],
  ];
  return (
    <Svg t={t}>
      <rect x={0} y={0} width={W} height={H} fill={PAPER} />
      <g transform="translate(330 820)">
        <Anzu x={0} floor={0} t={t} s={0.75} facing={1} />
      </g>
      <Label x={330} y={900} text="Anzu's family" size={50} />
      {leaves.map(([lx, ly], i) => {
        const k = ip(grow, [i * 0.2, i * 0.2 + 0.4], [0, 1]);
        const sx = 520;
        const sy = 640;
        return <path key={i} d={`M ${sx} ${sy} Q ${(sx + lx) / 2} ${ly} ${sx + (lx - 80 - sx) * k} ${sy + (ly - sy) * k}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
      })}
      {leaves.map(([lx, ly, kind], i) =>
        grow > i * 0.2 + 0.35 ? (
          kind === "hen" ? <Hen key={i} x={lx} floor={ly + 40} t={t} s={0.9} /> : <Bird key={i} x={lx} y={ly + 40} s={1.1} kind={kind} />
        ) : null,
      )}
      <Pop t={t} from={60} x={900} y={200} text="BIRDS ARE DINOSAURS" size={90} fill={RED} />
      <Pop t={t} from={210} x={1650} y={330} text="~11,000 species" size={60} />
      <Pop t={t} from={360} x={960} y={1000} text="T. rex proteins → closest match: CHICKEN" size={56} fill={GREEN} />
    </Svg>
  );
};

const S21: React.FC<SP> = ({ t, d }) => {
  const k = ip(t, [0, d], [1, 1.14]);
  const spread = ip(t, [30, 90], [0, 1]);
  return (
    <AbsoluteFill>
      <PushIn k={k} ox={1150} oy={760}>
        <Svg t={t}>
          <rect x={0} y={0} width={W} height={H} fill={PAPER} />
          <circle cx={1600} cy={240} r={70} fill="#F2C14E" opacity={0.8} />
          <Glow id="sun21" cx={1600} cy={240} r={300} color="#F2C14E" intensity={0.5} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#D8CDB2" />
          <path d={`M 0 ${GROUND} L ${W} ${GROUND}`} stroke={INK} strokeWidth={4} />
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={i * 200 + 40} y={GROUND - 200} width={18} height={200} fill="#ECE5D6" stroke={INK} strokeWidth={3} />
          ))}
          <path d={`M 0 ${GROUND - 160} L ${W} ${GROUND - 160} M 0 ${GROUND - 80} L ${W} ${GROUND - 80}`} stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((i) => (
            <g key={i} opacity={1 - spread * 0.6}>
              <circle cx={1180 + i * 40} cy={GROUND - 22} r={20} fill="#F6D36A" stroke={INK} strokeWidth={3} />
            </g>
          ))}
          <Hen x={1250} floor={GROUND} t={t} s={1.6} facing={-1} spread={spread} />
          <Hero t={t} x={780} facing={1} scale={1.15} pose="squat" squat={0.5} cap brow={0.6} mouth={0.8} />
        </Svg>
      </PushIn>
    </AbsoluteFill>
  );
};

// ---------------- HUD ----------------
const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01], ["s02-dig", S02], ["s03-arrive", S03], ["s04-trex", S04], ["s05-rescue", S05], ["s06-nest", S06], ["s07-hatch", S07],
  ["s08-life", S08], ["s09-grow", S09], ["s10-low", S10], ["s11-message", S11], ["s12-useful", S12], ["s13-star", S13], ["s14-impact", S14],
  ["s15-last", S15], ["s16-found", S16], ["s17-dial", S17], ["s18-pull", S18], ["s19-home", S19], ["s20-birds", S20], ["s21-end", S21],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let year = 10;
  let impact = "";
  let dFrom = 0;
  let iFrom = 0;
  for (const [id] of ORDER) {
    if (f < SC[id].from) break;
    const m = META[id];
    if (m.year !== year) {
      year = m.year;
      dFrom = SC[id].from;
    }
    if (m.impact !== impact) {
      impact = m.impact;
      iFrom = SC[id].from;
    }
  }
  const k = spring({ frame: f - dFrom, fps, config: { damping: 8, stiffness: 220 } });
  const ki = spring({ frame: f - iFrom, fps, config: { damping: 7, stiffness: 260 } });
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  const blink = impact === "NOW" && Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: INK, transformOrigin: "0 50%", letterSpacing: 3, scale: `${1.5 - 0.5 * k}` }}>{year < 0 ? "TODAY" : `YEAR ${year}`}</div>
      {impact ? (
        <div style={{ ...txt, position: "absolute", right: 56, top: BAR + 16, fontSize: 58, color: RED, opacity: blink ? 0.35 : 1, transformOrigin: "100% 50%", scale: `${1.5 - 0.5 * ki} ${0.6 + 0.4 * ki}` }}>{impact === "NOW" || impact === "TODAY" ? `IMPACT: ${impact}` : `IMPACT IN: ${impact}`}</div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "NEST";
const DARK_FROM = SC["s09-grow"].from;
const DARK_TO = SC["s10-low"].from + SC["s10-low"].dur;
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
        <TitleCard word={WORD} line1="Dinosaurs never really disappeared." line2="One of them is still keeping someone warm." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const RaisedByDinosaurs: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
