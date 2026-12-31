// "I Found a Wish Machine in My Room… Then the Neighbours Started Losing Things"  —  word: GIVE
// Narrated (Kokoro am_michael 1.05x). Every scene's length comes from voiceover.generated.json.
// Twist 1 (real physics): matter can't be made from nothing (a pizza from pure energy = ~8 megatons by
// E=mc²), so the machine MOVES things: every wish is taken from someone. Twist 2: knowledge isn't moved,
// it's copied, so his last wish ("I wish I knew how to fix things") takes from nobody.
// Growth rules: frame 1 is mid-action (a room buried in wishes, police lights), cuts every 2-3 s for 30 s.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SketchStyle } from "../../styles/styles";
import { useArtStyle, useT } from "../../styles/StyleContext";
import { Character, Pose, Pt } from "../../components/Character";
import { Letterbox, TitleCard, titleCardLetterFrames, titleCardUnderlineFrame } from "../../components/Overlays";
import { Defs, Glow, HouseFront, Pup, WishMachine } from "../../components/Scenery";
import { VoiceManifest, voiceScenes, VoiceTrack } from "../../components/Voiceover";
import { BAR, GROUND, H, W } from "../../components/theme";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SC = voiceScenes(VO);
const TITLE = { from: SC["title"].from, dur: 360 };
export const WISH_FRAMES = TITLE.from + TITLE.dur;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ip = (t: number, i: number[], o: number[], easing?: (n: number) => number) => interpolate(t, i, o, { ...clamp, easing });
const ease = Easing.inOut(Easing.quad);
const sfx = (name: string) => staticFile(`sfx/${name}.wav`);
const INK = "#2A2A2A";
const PAPER = "#F3EEE3";
const RED = "#D6455D";
const VIOLET = "#6A3FD1";
const YEL = "#FFE14D";
const GREEN = "#2E8B57";
const IVY = "#9ED9C4";

type Cue = [number, string, number];
type Meta = { wish: number; taken: number; sfx?: Cue[] };
const META: Record<string, Meta> = {
  "s01-hook": { wish: 47, taken: 46, sfx: [[0, "hum", 0.3], [0, "siren", 0.25], [0.05, "bulbpop", 0.3], [0.4, "wishflash", 0.3], [0.7, "pop", 0.35]] },
  "s02-ivy": { wish: 47, taken: 46, sfx: [[0.05, "whoosh", 0.35], [0.4, "pop", 0.3], [0.75, "rewind", 0.4]] },
  "s03-crate": { wish: 0, taken: 0, sfx: [[0.05, "chirp", 0.2], [0.3, "creak", 0.35], [0.6, "thud", 0.35], [0.75, "pop", 0.3]] },
  "s04-machine": { wish: 0, taken: 0, sfx: [[0.05, "creak", 0.4], [0.2, "rip", 0.3], [0.35, "hum", 0.3], [0.5, "beep", 0.3], [0.8, "pop", 0.3]] },
  "s05-pizza": { wish: 1, taken: 0, sfx: [[0.3, "clunk", 0.4], [0.35, "wishflash", 0.45], [0.55, "pop", 0.35], [0.75, "slurp", 0.3]] },
  "s06-emc2": { wish: 1, taken: 0, sfx: [[0.05, "scribble", 0.3], [0.3, "pop", 0.35], [0.5, "boom", 0.3], [0.85, "pop", 0.3]] },
  "s07-driver": { wish: 1, taken: 0, sfx: [[0.05, "step", 0.3], [0.25, "creak", 0.3], [0.4, "pop", 0.3], [0.75, "slurp", 0.3]] },
  "s08-montage": { wish: 10, taken: 0, sfx: [[0.05, "clunk", 0.35], [0.08, "wishflash", 0.3], [0.3, "clunk", 0.35], [0.33, "wishflash", 0.3], [0.55, "clunk", 0.35], [0.58, "wishflash", 0.3], [0.8, "clunk", 0.35], [0.83, "wishflash", 0.3]] },
  "s09-dopamine": { wish: 12, taken: 0, sfx: [[0.05, "ding", 0.35], [0.3, "ding", 0.25], [0.5, "ding", 0.15], [0.75, "pop", 0.3]] },
  "s10-shadow": { wish: 20, taken: 0, sfx: [[0.05, "clunk", 0.3], [0.1, "wishflash", 0.25], [0.68, "whoosh", 0.5]] },
  "s11-missing": { wish: 24, taken: 20, sfx: [[0.05, "pop", 0.35], [0.3, "alarm", 0.25], [0.6, "gasp", 0.3], [0.8, "pop", 0.35]] },
  "s12-label": { wish: 30, taken: 29, sfx: [[0.05, "creak", 0.3], [0.2, "ding", 0.35], [0.5, "pop", 0.35], [0.75, "whoosh", 0.3]] },
  "s13-fix": { wish: 31, taken: 34, sfx: [[0.1, "clunk", 0.35], [0.14, "wishflash", 0.3], [0.45, "bulbpop", 0.35], [0.6, "pop", 0.35]] },
  "s14-dog": { wish: 46, taken: 45, sfx: [[0.1, "clunk", 0.35], [0.14, "wishflash", 0.35], [0.35, "bark", 0.35], [0.8, "ding", 0.35]] },
  "s15-knock": { wish: 47, taken: 46, sfx: [[0.02, "siren", 0.25], [0.3, "knock", 0.5], [0.72, "whoosh", 0.55]] },
  "s16-door": { wish: 47, taken: 46, sfx: [[0.1, "hum", 0.3], [0.4, "creak", 0.35], [0.6, "bark", 0.35], [0.8, "warm", 0.3]] },
  "s17-return": { wish: 48, taken: 0, sfx: [[0.05, "clunk", 0.4], [0.1, "wishflash", 0.5], [0.3, "whoosh", 0.4], [0.5, "whoosh", 0.35], [0.7, "cheer", 0.3]] },
  "s18-idea": { wish: 49, taken: 0, sfx: [[0.1, "pop", 0.35], [0.4, "pop", 0.35], [0.7, "ding", 0.4]] },
  "s19-last": { wish: 50, taken: 0, sfx: [[0.3, "clunk", 0.4], [0.35, "whir", 0.45], [0.7, "thud", 0.35]] },
  "s20-fixing": { wish: 50, taken: 0, sfx: [[0.05, "clunk", 0.25], [0.3, "ding", 0.3], [0.55, "squeak", 0.3], [0.8, "cheer", 0.3]] },
  "s21-end": { wish: 50, taken: 0, sfx: [[0.1, "hum", 0.25], [0.6, "powerdown", 0.35], [0.75, "warm", 0.3]] },
};

// ---------------- characters ----------------
type HP = { t: number; x: number; y?: number; scale?: number; pose?: Pose; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; headRot?: number; hands?: [Pt | null, Pt | null]; squash?: number; squat?: number; eyesClosed?: boolean; walkPhase?: number; crown?: boolean; opacity?: number; rot?: number; tired?: number };
const Hero: React.FC<HP> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} scale={p.scale ?? 0.95} facing={p.facing ?? 1} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} headRot={p.headRot} hands={p.hands} squash={p.squash} squat={p.squat} eyesClosed={p.eyesClosed} opacity={p.opacity} rot={p.rot} tired={p.tired} item={p.crown ? "crown" : null} />
);
const Person: React.FC<{ t: number; x: number; y?: number; tint: string; s?: number; facing?: 1 | -1; brow?: number; mouth?: number; mouthOpen?: number; hair?: boolean; cap?: boolean; hands?: [Pt | null, Pt | null]; pose?: Pose; walkPhase?: number; eyesClosed?: boolean }> = (p) => (
  <Character x={p.x} y={p.y ?? GROUND} t={p.t} scale={p.s ?? 0.95} facing={p.facing ?? 1} tint={p.tint} hair={p.hair} item={p.cap ? "cap" : null} brow={p.brow ?? 0} mouth={p.mouth ?? 0.2} mouthOpen={p.mouthOpen} hands={p.hands} pose={p.pose ?? "idle"} walkPhase={p.walkPhase} eyesClosed={p.eyesClosed} />
);
const Ivy: React.FC<{ t: number; x: number; y?: number; facing?: 1 | -1; cry?: boolean; happy?: boolean; s?: number; hands?: [Pt | null, Pt | null] }> = ({ t, x, y, facing = -1, cry = false, happy = false, s = 0.85, hands }) => (
  <g>
    <Person t={t} x={x} y={y} tint={IVY} hair s={s} facing={facing} brow={cry ? 1 : happy ? -0.2 : 0.2} mouth={cry ? -0.8 : happy ? 0.9 : 0.1} mouthOpen={cry ? 0.5 : happy ? 0.3 : 0} eyesClosed={cry && Math.sin(t * 0.2) > 0.6} hands={hands} />
    {cry ? <path d={`M ${x - 26 * facing} ${(y ?? GROUND) - 230 * s} q -4 ${20 + ((t * 2) % 20)} 0 ${30 + ((t * 2) % 20)}`} stroke="#7FB6E0" strokeWidth={5} fill="none" /> : null}
  </g>
);
const Shadow: React.FC<{ t: number; x: number; y?: number; s: number; k?: number; facing?: 1 | -1 }> = ({ t, x, y, s, k = 1, facing = -1 }) => (
  <g opacity={k}>
    <Character shadow x={x} y={y ?? GROUND} t={t} scale={s} facing={facing} />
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

// ---------------- the bedroom ----------------
const WIN_X = 1180;
const MX = 760; // wish machine x
const MS = 0.85; // wish machine scale
const lever = (pull: number, mx = MX, s = MS): Pt => {
  const a = ((-35 + 110 * pull) * Math.PI) / 180;
  return [mx + s * (150 + 140 * Math.cos(a)), GROUND + s * (-300 + 140 * Math.sin(a))];
};
// lever pull curve and flash, starting at t0
const pullAt = (t: number, t0: number) => ip(t, [t0, t0 + 8, t0 + 22, t0 + 34], [0, 1, 1, 0], ease);
const flashAt = (t: number, t0: number) => ip(t, [t0 + 8, t0 + 10, t0 + 15], [0, 0.9, 0]);
const WhiteFlash: React.FC<{ k: number }> = ({ k }) => (k > 0 ? <rect width={W} height={H} fill="#FFFFFF" opacity={k} /> : null);

const Bed: React.FC = () => (
  <g filter="url(#rough)">
    <rect x={90} y={700} width={440} height={110} fill="#ECE5D6" stroke={INK} strokeWidth={4} />
    <rect x={90} y={700} width={440} height={110} fill="url(#hatchLight)" opacity={0.5} />
    <rect x={80} y={600} width={30} height={240} fill="#B98A5E" stroke={INK} strokeWidth={4} />
    <rect x={512} y={660} width={26} height={180} fill="#B98A5E" stroke={INK} strokeWidth={4} />
    <rect x={120} y={668} width={110} height={40} rx={18} fill={PAPER} stroke={INK} strokeWidth={4} />
    <path d="M 240 700 Q 380 676 510 700 L 510 760 L 240 760 Z" fill="#6E8FC9" stroke={INK} strokeWidth={4} />
  </g>
);
const Desk: React.FC<{ lamp?: number }> = ({ lamp = 1 }) => (
  <g>
    {lamp > 0 ? <Glow id="desklamp" cx={1700} cy={560} r={260} color="#F2C14E" intensity={0.5 * lamp} /> : null}
    <g filter="url(#rough)">
      <rect x={1520} y={680} width={330} height={20} fill="#B98A5E" stroke={INK} strokeWidth={4} />
      <rect x={1540} y={700} width={18} height={140} fill="#B98A5E" stroke={INK} strokeWidth={4} />
      <rect x={1812} y={700} width={18} height={140} fill="#B98A5E" stroke={INK} strokeWidth={4} />
      <path d="M 1720 680 L 1700 600 L 1740 540" stroke={INK} strokeWidth={6} fill="none" />
      <path d="M 1716 540 L 1780 520 L 1772 566 Z" fill="#F2C14E" stroke={INK} strokeWidth={4} />
      <rect x={1560} y={640} width={110} height={40} fill={PAPER} stroke={INK} strokeWidth={3} />
    </g>
  </g>
);
const Poster: React.FC = () => (
  <g filter="url(#rough)" transform="rotate(-3 380 340)">
    <rect x={300} y={250} width={160} height={200} fill="#ECE5D6" stroke={INK} strokeWidth={4} />
    <path d="M 380 290 L 405 360 L 380 350 L 355 360 Z" fill={RED} stroke={INK} strokeWidth={3} />
    <path d="M 370 372 q 10 30 20 0" stroke="#F2B33D" strokeWidth={6} fill="none" />
    <circle cx={330} cy={420} r={6} fill={INK} />
    <circle cx={430} cy={280} r={4} fill={INK} />
  </g>
);
// police lights flashing through the window and over the wall
const PoliceLights: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => {
  const red = Math.floor(t / 6) % 2 === 0;
  return (
    <g opacity={k}>
      <rect x={WIN_X} y={230} width={240} height={240} fill={red ? "#E23B3B" : "#3B6BE2"} opacity={0.55} />
      <rect width={W} height={H} fill={red ? "#E23B3B" : "#3B6BE2"} opacity={0.1} />
    </g>
  );
};
const Room: React.FC<{ t: number; night?: number; police?: number; lamp?: number }> = ({ t, night = 0, police = 0, lamp = 0 }) => (
  <g>
    <rect width={W} height={H} fill="#EFE7D6" />
    <g filter="url(#rough)">
      <rect x={WIN_X} y={230} width={240} height={240} fill={night > 0.5 ? "#2C3550" : "#CFE6F2"} />
      {night < 0.5 ? <circle cx={WIN_X + 70} cy={290} r={22} fill="#F2C14E" /> : <circle cx={WIN_X + 170} cy={290} r={18} fill={PAPER} />}
      <rect x={WIN_X} y={230} width={240} height={240} fill="none" stroke={INK} strokeWidth={6} />
      <line x1={WIN_X + 120} y1={230} x2={WIN_X + 120} y2={470} stroke={INK} strokeWidth={4} />
      <line x1={WIN_X} y1={350} x2={WIN_X + 240} y2={350} stroke={INK} strokeWidth={4} />
      <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={4} />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#E3D6BD" />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#hatchLight)" opacity={0.5} />
    </g>
    {police > 0 ? <PoliceLights t={t} k={police} /> : null}
    <Poster />
    <Bed />
    <Desk lamp={lamp} />
    {night > 0 ? <rect width={W} height={H} fill="#1C2340" opacity={0.25 * night} /> : null}
  </g>
);

// ---------------- the wished-for stuff ----------------
const GiftBox: React.FC<{ x: number; y: number; w: number; h: number; c: string }> = ({ x, y, w, h, c }) => (
  <g filter="url(#rough)">
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={4} />
    <rect x={x - 7} y={y - h} width={14} height={h} fill={PAPER} stroke={INK} strokeWidth={2} />
    <path d={`M ${x} ${y - h} q -24 -26 -30 -6 q 10 10 30 6 q 24 -26 30 -6 q -10 10 -30 6`} fill={PAPER} stroke={INK} strokeWidth={2.5} />
  </g>
);
export const PizzaBox: React.FC<{ x: number; y: number; s?: number; full?: boolean }> = ({ x, y, s = 1, full = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#rough)">
    <path d="M -90 -22 L 90 -22 L 90 0 L -90 0 Z" fill="#D8B98C" stroke={INK} strokeWidth={4} />
    <path d="M -90 -22 L -70 -110 L 110 -110 L 90 -22 Z" fill="#E6CDA6" stroke={INK} strokeWidth={4} />
    {full ? (
      <g>
        <ellipse cx={0} cy={-26} rx={80} ry={16} fill="#F2B33D" stroke={INK} strokeWidth={3} />
        {[-50, -18, 18, 48, -30, 30].map((px, i) => (
          <circle key={i} cx={px} cy={-26 + (i > 3 ? 6 : -4)} r={7} fill={RED} />
        ))}
      </g>
    ) : null}
  </g>
);
const Trophy: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#rough)">
    <rect x={-40} y={-24} width={80} height={24} fill="#8C5E3C" stroke={INK} strokeWidth={4} />
    <rect x={-12} y={-70} width={24} height={46} fill="#E9C24F" stroke={INK} strokeWidth={4} />
    <path d="M -50 -170 L 50 -170 Q 50 -80 0 -74 Q -50 -80 -50 -170 Z" fill="#E9C24F" stroke={INK} strokeWidth={4} />
    <path d="M -50 -150 q -34 0 -26 30 q 8 20 30 18 M 50 -150 q 34 0 26 30 q -8 20 -30 18" stroke={INK} strokeWidth={5} fill="none" />
    <path d="M -24 -150 L -20 -100" stroke={PAPER} strokeWidth={6} opacity={0.7} />
  </g>
);
const Console: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#rough)">
    <rect x={-80} y={-40} width={160} height={40} rx={8} fill="#3A3A44" stroke={INK} strokeWidth={4} />
    <circle cx={50} cy={-20} r={6} fill="#7BE38A" />
    <path d="M -60 -50 q 0 -30 30 -30 l 60 0 q 30 0 30 30 q -10 14 -30 0 l -60 0 q -20 14 -30 0 Z" fill="#55555F" stroke={INK} strokeWidth={4} />
    <circle cx={-34} cy={-62} r={6} fill={RED} />
    <circle cx={34} cy={-62} r={6} fill="#3B6BE2" />
  </g>
);
const Trainers: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#rough)">
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${i * 70 - 40} ${-i * 6})`}>
        <path d="M -40 0 L -40 -40 Q -20 -50 0 -36 L 40 -20 Q 56 -14 56 0 Z" fill={i ? PAPER : RED} stroke={INK} strokeWidth={4} />
        <path d="M -40 -8 L 56 -8" stroke={INK} strokeWidth={3} />
        <path d="M -14 -36 L 10 -22" stroke={i ? RED : PAPER} strokeWidth={5} />
      </g>
    ))}
  </g>
);
const Bike: React.FC<{ x: number; y: number; s?: number; rot?: number; c?: string }> = ({ x, y, s = 1, rot = 0, c = "#3B8FD1" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter="url(#rough)">
    <circle cx={-80} cy={-60} r={58} fill="none" stroke={INK} strokeWidth={8} />
    <circle cx={80} cy={-60} r={58} fill="none" stroke={INK} strokeWidth={8} />
    <path d="M -80 -60 L -20 -60 L 30 -140 L -40 -140 Z M -20 -60 L -40 -160 M 80 -60 L 40 -170 L 60 -186" stroke={c} strokeWidth={10} fill="none" strokeLinejoin="round" />
    <path d="M -60 -164 L -20 -164" stroke={INK} strokeWidth={10} strokeLinecap="round" />
  </g>
);
const CafeLamp: React.FC<{ x: number; y: number; on?: number; gone?: number }> = ({ x, y, on = 1, gone = 0 }) => (
  <g opacity={1 - gone}>
    {on > 0 ? <Glow id={`cafe-${x}`} cx={x} cy={y + 90} r={220} color="#F2C14E" intensity={0.6 * on} /> : null}
    <g filter="url(#rough)">
      <line x1={x} y1={BAR} x2={x} y2={y} stroke={INK} strokeWidth={4} />
      <path d={`M ${x - 60} ${y + 60} L ${x - 24} ${y} L ${x + 24} ${y} L ${x + 60} ${y + 60} Z`} fill="#2E8B57" stroke={INK} strokeWidth={4} />
      <circle cx={x} cy={y + 68} r={14} fill={on > 0 ? "#FFE9A6" : "#CCC"} stroke={INK} strokeWidth={3} />
    </g>
  </g>
);
const Book: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter="url(#rough)">
    <rect x={-80} y={-60} width={160} height={60} fill="#2E6FB5" stroke={INK} strokeWidth={4} />
    <rect x={-80} y={-60} width={160} height={14} fill="#F2C14E" stroke={INK} strokeWidth={3} />
    <path d="M -70 -8 L 70 -8" stroke={PAPER} strokeWidth={4} />
    <text x={0} y={-22} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={22} fill={PAPER}>
      HOW TO FIX ANYTHING
    </text>
  </g>
);
const Crate: React.FC<{ x: number; y?: number; lid?: number; s?: number }> = ({ x, y = GROUND, lid = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#rough)">
    <rect x={-170} y={-300} width={340} height={300} fill="#C9A06A" stroke={INK} strokeWidth={5} />
    <rect x={-170} y={-300} width={340} height={300} fill="url(#hatchLight)" opacity={0.5} />
    <path d="M -170 -300 L 170 0 M 170 -300 L -170 0" stroke={INK} strokeWidth={4} opacity={0.6} />
    <rect x={-60} y={-190} width={120} height={60} fill={PAPER} stroke={INK} strokeWidth={3} transform="rotate(-6 0 -160)" />
    <text x={0} y={-148} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={46} fill={RED} transform="rotate(-6 0 -160)">
      ???
    </text>
    <g transform={`translate(${-170 + lid * -120} ${-300 - lid * 260}) rotate(${-50 * lid})`}>
      <rect x={0} y={-30} width={340} height={30} fill="#B98A5E" stroke={INK} strokeWidth={5} />
    </g>
  </g>
);
// the pile of wishes that fills his room (level 0..1)
type StuffItem = [string, number, number, number, number]; // kind, x, y, s, appears at level
const STUFF: StuffItem[] = [
  ["pizza", 1650, 680, 0.7, 0.02], ["trainers", 1120, GROUND, 1, 0.08], ["console", 1300, GROUND, 1, 0.12], ["gift", 1000, GROUND, 1, 0.16],
  ["trophy", 1700, 680, 0.6, 0.2], ["gift2", 420, 700, 0.8, 0.25], ["bike", 1260, GROUND - 20, 0.9, 0.32], ["gift3", 1120, GROUND - 60, 0.8, 0.38],
  ["pizza", 260, 700, 0.6, 0.42], ["gift", 1440, GROUND, 1.1, 0.48], ["trophy", 1500, GROUND - 120, 0.7, 0.52], ["console", 300, 650, 0.8, 0.56],
  ["gift2", 980, GROUND - 70, 0.9, 0.6], ["trainers", 1380, GROUND - 170, 0.8, 0.64], ["gift3", 560, GROUND, 1, 0.68], ["pizza", 1040, GROUND - 150, 0.7, 0.72],
  ["gift", 1620, GROUND, 1.2, 0.76], ["trophy", 200, 640, 0.6, 0.8], ["gift2", 1180, GROUND - 190, 0.9, 0.84], ["bike", 420, 640, 0.7, 0.88],
  ["gift3", 1320, GROUND - 240, 0.9, 0.92], ["console", 1580, GROUND - 160, 0.8, 0.96],
];
const Stuff: React.FC<{ kind: string; x: number; y: number; s: number }> = ({ kind, x, y, s }) => {
  if (kind === "pizza") return <PizzaBox x={x} y={y} s={s} />;
  if (kind === "trophy") return <Trophy x={x} y={y} s={s} />;
  if (kind === "console") return <Console x={x} y={y} s={s} />;
  if (kind === "trainers") return <Trainers x={x} y={y} s={s} />;
  if (kind === "bike") return <Bike x={x} y={y} s={s} rot={-8} />;
  const c = kind === "gift" ? "#9B7BD8" : kind === "gift2" ? "#5FBF8F" : "#E58B5A";
  return <GiftBox x={x} y={y} w={120 * s} h={90 * s} c={c} />;
};
// fly: 0..1 everything lifts off and flies out of the window (the return wish)
export const Pile: React.FC<{ t: number; level: number; fly?: number }> = ({ t, level, fly = 0 }) => (
  <g>
    {STUFF.filter((it) => level >= it[4]).map(([kind, x, y, s, at], i) => {
      const pop = ip(level, [at, at + 0.02], [0.4, 1]);
      const my = fly > 0 ? ip(fly, [i * 0.025, i * 0.025 + 0.4], [0, 1], ease) : 0;
      const tx = x + (WIN_X + 120 - x) * my;
      const ty = y + (350 - y) * my - Math.sin(my * Math.PI) * 220;
      if (my >= 1) return null;
      return (
        <g key={i} transform={`translate(${tx} ${ty}) scale(${pop * (1 - 0.7 * my)}) rotate(${my * 360 * (i % 2 ? 1 : -1)}) translate(${-x} ${-y})`}>
          <Stuff kind={kind} x={x} y={y} s={s} />
        </g>
      );
    })}
  </g>
);

// ---------------- outside ----------------
const Street: React.FC<{ t: number; night?: number; police?: number; ivyHouse?: boolean }> = ({ t, night = 0, police = 0 }) => (
  <g>
    <rect width={W} height={H} fill={night > 0.5 ? "#3A4466" : "#D8EAF2"} />
    <HouseFront t={t} x={420} floor={GROUND} s={1} seed={3} lit={night} />
    <HouseFront t={t} x={1460} floor={GROUND} s={1} seed={7} lit={night} />
    <g filter="url(#rough)">
      <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={4} />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#CFC6B4" />
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={i * 90 - 10} y={GROUND - 90} width={16} height={90} fill="#ECE5D6" stroke={INK} strokeWidth={3} />
      ))}
      <line x1={0} y1={GROUND - 70} x2={W} y2={GROUND - 70} stroke={INK} strokeWidth={4} />
      <line x1={0} y1={GROUND - 30} x2={W} y2={GROUND - 30} stroke={INK} strokeWidth={4} />
    </g>
    {police > 0 ? <rect width={W} height={H} fill={Math.floor(t / 6) % 2 ? "#E23B3B" : "#3B6BE2"} opacity={0.12 * police} /> : null}
    {night > 0 ? <rect width={W} height={H} fill="#1C2340" opacity={0.3 * night} /> : null}
  </g>
);
const Lead: React.FC<{ from: Pt; t: number; len?: number }> = ({ from, t, len = 160 }) => (
  <g>
    <path d={`M ${from[0]} ${from[1]} q 30 ${len * 0.6} ${10 + Math.sin(t * 0.1) * 6} ${len}`} stroke={RED} strokeWidth={6} fill="none" />
    <circle cx={from[0] + 10 + Math.sin(t * 0.1) * 6} cy={from[1] + len + 14} r={16} fill="none" stroke={RED} strokeWidth={6} />
  </g>
);
const Scooter: React.FC<{ x: number; s?: number; box?: number }> = ({ x, s = 1, box = 0 }) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`} filter="url(#rough)">
    <circle cx={-90} cy={-40} r={40} fill={PAPER} stroke={INK} strokeWidth={6} />
    <circle cx={110} cy={-40} r={40} fill={PAPER} stroke={INK} strokeWidth={6} />
    <path d="M -120 -80 Q -40 -130 60 -90 L 90 -60 L -130 -60 Z" fill="#E58B5A" stroke={INK} strokeWidth={5} />
    <path d="M 90 -70 L 120 -200 L 150 -200" stroke={INK} strokeWidth={8} fill="none" />
    <rect x={-170} y={-230} width={130} height={110} fill={RED} stroke={INK} strokeWidth={5} />
    <path d={`M -170 -230 L ${-170 - 40 * box} ${-230 - 100 * box} L ${-40 - 40 * box} ${-230 - 100 * box} L -40 -230`} fill="#B83A4F" stroke={INK} strokeWidth={5} />
    <text x={-105} y={-160} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={34} fill={PAPER}>
      PIZZA
    </text>
  </g>
);
const PoliceCar: React.FC<{ t: number; x: number; s?: number }> = ({ t, x, s = 1 }) => {
  const red = Math.floor(t / 6) % 2 === 0;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <Glow id={`pc-${x}`} cx={0} cy={-210} r={200} color={red ? "#E23B3B" : "#3B6BE2"} intensity={0.7} />
      <g filter="url(#rough)">
        <path d="M -220 -40 L -220 -110 L -130 -120 L -80 -190 L 90 -190 L 150 -120 L 220 -110 L 220 -40 Z" fill={PAPER} stroke={INK} strokeWidth={5} />
        <path d="M -220 -90 L 220 -90" stroke="#2E5FB5" strokeWidth={16} />
        <path d="M -66 -178 L -20 -178 L -20 -124 L -110 -124 Z M 0 -178 L 80 -178 L 126 -124 L 0 -124 Z" fill="#CFE6F2" stroke={INK} strokeWidth={4} />
        <rect x={-50} y={-212} width={50} height={22} fill={red ? "#E23B3B" : "#7A2020"} stroke={INK} strokeWidth={3} />
        <rect x={0} y={-212} width={50} height={22} fill={red ? "#20307A" : "#3B6BE2"} stroke={INK} strokeWidth={3} />
        <circle cx={-130} cy={-40} r={40} fill={INK} />
        <circle cx={130} cy={-40} r={40} fill={INK} />
        <circle cx={-130} cy={-40} r={16} fill="#999" />
        <circle cx={130} cy={-40} r={16} fill="#999" />
      </g>
    </g>
  );
};
const Bubble: React.FC<{ x: number; y: number; text: string; t: number; from: number; size?: number; w?: number; tail?: "left" | "right" }> = ({ x, y, text, t, from, size = 54, w, tail = "left" }) => {
  if (t < from) return null;
  const k = ip(t - from, [0, 5, 10], [0.3, 1.08, 1]);
  const bw = w ?? Math.max(220, text.length * size * 0.42 + 70);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} filter="url(#rough)">
      <ellipse cx={0} cy={0} rx={bw / 2} ry={size * 1.05} fill={PAPER} stroke={INK} strokeWidth={4} />
      <path d={tail === "left" ? `M ${-bw * 0.2} ${size * 0.9} L ${-bw * 0.32} ${size * 1.9} L ${-bw * 0.05} ${size}` : `M ${bw * 0.2} ${size * 0.9} L ${bw * 0.32} ${size * 1.9} L ${bw * 0.05} ${size}`} fill={PAPER} stroke={INK} strokeWidth={4} />
      <text x={0} y={size * 0.33} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={size} fill={INK}>
        {text}
      </text>
    </g>
  );
};
// a paper card that fills the frame for diagrams
const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <rect width={W} height={H} fill="#E9E1CF" />
    <g filter="url(#rough)">
      <rect x={120} y={140} width={W - 240} height={H - 280} fill={PAPER} stroke={INK} strokeWidth={5} />
    </g>
    {children}
  </g>
);
const BigLabel: React.FC<{ t: number; reveal?: number }> = ({ t, reveal = 1 }) => {
  const msg = "EVERY WISH MUST COME FROM SOMEWHERE";
  const n = Math.round(msg.length * reveal);
  return (
    <g>
      <rect width={W} height={H} fill="#5C3E28" />
      <rect width={W} height={H} fill="url(#hatch)" opacity={0.3} />
      <g filter="url(#rough)" transform={`rotate(-3 960 540)`}>
        <rect x={260} y={330} width={1400} height={420} fill={PAPER} stroke={INK} strokeWidth={8} />
        <circle cx={300} cy={370} r={10} fill="#C9A24A" stroke={INK} strokeWidth={3} />
        <circle cx={1620} cy={370} r={10} fill="#C9A24A" stroke={INK} strokeWidth={3} />
        <circle cx={300} cy={710} r={10} fill="#C9A24A" stroke={INK} strokeWidth={3} />
        <circle cx={1620} cy={710} r={10} fill="#C9A24A" stroke={INK} strokeWidth={3} />
      </g>
      <text x={960} y={500} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={110} fill={INK} transform="rotate(-3 960 540)">
        {msg.slice(0, Math.min(n, 16))}
      </text>
      <text x={960} y={640} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={110} fill={RED} transform="rotate(-3 960 540)">
        {n > 16 ? msg.slice(16, n) : ""}
      </text>
    </g>
  );
};
const Rewind: React.FC<{ t: number; k: number }> = ({ t, k }) =>
  k > 0 ? (
    <g opacity={k}>
      <rect width={W} height={H} fill="#1C1C24" opacity={0.35} />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={0} y={((i * 97 + t * 40) % H)} width={W} height={6} fill={PAPER} opacity={0.35} />
      ))}
      <text x={960} y={560} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={140} fill={PAPER} stroke={INK} strokeWidth={10} paintOrder="stroke">
        ◀◀ MONDAY
      </text>
    </g>
  ) : null;

type SP = { t: number; d: number };
const heroAtLever = (t: number, pull: number, extra: Partial<HP> = {}) => (
  <Hero t={t} x={MX + 400} facing={-1} hands={[null, lever(pull)]} brow={-0.3} mouth={0.6} {...extra} />
);

// ================= SCENES =================
// S01: frame 1 — a room buried in wishes, the machine sparking, police lights in the window
const S01: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, 70], [1.0, 1.12])} ox={900} oy={600}>
            <svg width={W} height={H}>
              <Room t={t} police={1} night={1} lamp={1} />
              <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={1} sparks={1} screen="WISH #47" />
              <Pile t={t} level={1} />
              <Hero t={t} x={1130} y={GROUND - 230} crown brow={0.8} mouth={-0.3} mouthOpen={0.6} headRot={-8} hands={[[1060, GROUND - 420], [1250, GROUND - 400]]} />
              <Pop t={t} from={12} x={560} y={330} text="47 WISHES" size={100} fill={YEL} />
            </svg>
          </Cam>,
        ],
        [
          66,
          <Cam k={ip(t, [66, 125], [1.9, 2.15])} ox={MX} oy={GROUND - 300}>
            <svg width={W} height={H}>
              <Room t={t} police={1} night={1} />
              <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={1} sparks={1} screen="WISH #47" />
            </svg>
          </Cam>,
        ],
        [
          125,
          <Cam k={ip(t, [125, 183], [2.0, 2.3])} ox={1130} oy={GROUND - 420}>
            <svg width={W} height={H}>
              <Room t={t} police={1} night={1} />
              <Pile t={t} level={1} />
              <Hero t={t} x={1130} y={GROUND - 230} crown brow={1} mouth={-0.6} mouthOpen={0.4} hands={[[1080, GROUND - 330], [1180, GROUND - 330]]} />
              <PoliceLights t={t} />
              <Pop t={t} from={130} x={1130} y={GROUND - 640} text="...from WHERE?" size={46} fill={RED} />
            </svg>
          </Cam>,
        ],
      ]}
    />
  </Svg>
);

// S02: Ivy crying next door with an empty lead, then a rewind
const S02: React.FC<SP> = ({ t, d }) => (
  <Svg t={t}>
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, 90], [1, 1.1])} ox={1100} oy={600}>
            <svg width={W} height={H}>
              <Street t={t} night={1} police={1} />
              <Ivy t={t} x={1100} cry hands={[null, [1040, GROUND - 160]]} />
              <Lead from={[1040, GROUND - 160]} t={t} len={110} />
              <PoliceCar t={t} x={1620} s={0.7} />
              <Pop t={t} from={30} x={1100} y={GROUND - 330} text="PEPPER?!" size={60} fill={RED} />
            </svg>
          </Cam>,
        ],
        [
          90,
          <Cam k={ip(t, [90, 170], [2.3, 2.5])} ox={1050} oy={GROUND - 120} center>
            <svg width={W} height={H}>
              <Street t={t} night={1} police={1} />
              <Ivy t={t} x={1100} cry hands={[null, [1040, GROUND - 160]]} />
              <Lead from={[1040, GROUND - 160]} t={t} len={110} />
              <Pop t={t} from={100} x={1160} y={GROUND - 30} text="empty" size={40} />
            </svg>
          </Cam>,
        ],
        [
          170,
          <Cam k={ip(t, [170, 240], [1.3, 1.45])} ox={1100} oy={500}>
            <svg width={W} height={H}>
              <Room t={t} police={1} night={1} lamp={1} />
              <Pile t={t} level={1} />
              <Hero t={t} x={1130} y={GROUND - 230} crown brow={1} mouth={-0.5} headRot={6} />
              <Pop t={t} from={180} x={640} y={470} text="1 LAST WISH" size={80} fill={YEL} />
              <Pop t={t} from={200} x={640} y={550} text="costs NOBODY anything?" size={52} />
            </svg>
          </Cam>,
        ],
      ]}
    />
    <Rewind t={t} k={ip(t, [d - 50, d - 40, d - 4, d], [0, 1, 1, 0])} />
  </Svg>
);

// S03: a normal Monday; a crate appears in his room
const S03: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, 80], [1.15, 1.05])} ox={500} oy={600}>
            <svg width={W} height={H}>
              <Room t={t} />
              <Hero t={t} x={380} y={GROUND - 110} pose="sit" brow={0} mouth={0.1} mouthOpen={ip(t, [10, 20, 40], [0, 0.7, 0])} eyesClosed={t < 30} hands={[[300, GROUND - 320], [470, GROUND - 330]]} />
              <Pop t={t} from={10} x={760} y={330} text="MONDAY" size={90} />
            </svg>
          </Cam>,
        ],
        [
          80,
          <Cam k={ip(t, [80, 160], [1, 1.08])} ox={MX} oy={600}>
            <svg width={W} height={H}>
              <Room t={t} />
              <Crate x={MX} />
              <Hero t={t} x={330} y={GROUND - 110} pose="sit" brow={0.9} mouth={-0.2} mouthOpen={0.5} />
              <Pop t={t} from={92} x={MX} y={GROUND - 380} text="?!" size={90} fill={RED} />
            </svg>
          </Cam>,
        ],
        [
          160,
          <Cam k={ip(t, [160, 247], [1.7, 1.95])} ox={MX} oy={GROUND - 170}>
            <svg width={W} height={H}>
              <Room t={t} />
              <Crate x={MX} />
              <Pop t={t} from={175} x={MX} y={GROUND - 340} text="wasn't here last night" size={44} />
            </svg>
          </Cam>,
        ],
      ]}
    />
  </Svg>
);

// S04: open the crate — the machine, its screen, the tiny label
const S04: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, 75], [1.05, 1.15])} ox={MX} oy={600}>
            <svg width={W} height={H}>
              <Room t={t} />
              {t > 30 ? <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={ip(t, [30, 50], [0, 1])} /> : null}
              <Crate x={MX} lid={ip(t, [18, 32], [0, 1], Easing.out(Easing.quad))} s={1} />
              {t > 30 ? (
                <g opacity={ip(t, [30, 40], [1, 0])}>
                  <Crate x={MX} lid={1} />
                </g>
              ) : null}
              <Hero t={t} x={MX + 330} facing={-1} brow={t > 30 ? 0.9 : -0.4} mouth={t > 30 ? 0.3 : 0} mouthOpen={t > 30 ? 0.7 : 0} hands={[[MX + 180, GROUND - 300], [MX + 200, GROUND - 320]]} />
            </svg>
          </Cam>,
        ],
        [
          75,
          <Cam k={ip(t, [75, 150], [1.2, 1.3])} ox={MX} oy={GROUND - 250}>
            <svg width={W} height={H}>
              <Room t={t} />
              <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={1} />
              <Pop t={t} from={85} x={MX - 330} y={GROUND - 420} text="1 LEVER" size={54} />
              <Pop t={t} from={105} x={MX + 360} y={GROUND - 420} text="1 SCREEN" size={54} />
            </svg>
          </Cam>,
        ],
        [
          150,
          <Cam k={ip(t, [150, 210], [2.6, 2.9])} ox={MX} oy={GROUND - 290}>
            <svg width={W} height={H}>
              <Room t={t} />
              <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={1} />
            </svg>
          </Cam>,
        ],
        [
          210,
          <Cam k={ip(t, [210, 287], [3.3, 3.6])} ox={MX + 72} oy={GROUND - 112} center>
            <svg width={W} height={H}>
              <Room t={t} />
              <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={1} />
              <Pop t={t} from={225} x={MX + 72} y={GROUND - 160} text="read me" size={20} fill={RED} />
            </svg>
          </Cam>,
        ],
      ]}
    />
  </Svg>
);

// S05: wish #1 — a pizza
const S05: React.FC<SP> = ({ t, d }) => {
  const p0 = Math.round(d * 0.3);
  const pz = ip(t, [p0 + 10, p0 + 18], [0, 1], Easing.out(Easing.back(2)));
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.05, 1.2])} ox={MX + 100} oy={600}>
        <svg width={W} height={H}>
          <Room t={t} lamp={1} />
          <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={0.6 + flashAt(t, p0)} pull={pullAt(t, p0)} />
          {pz > 0 ? (
            <g transform={`translate(${MX} ${GROUND - 64}) scale(${pz}) translate(${-MX} ${-(GROUND - 64)})`}>
              <PizzaBox x={MX} y={GROUND - 64} s={0.75} />
            </g>
          ) : null}
          {heroAtLever(t, pullAt(t, p0), { mouth: t > p0 + 20 ? 0.9 : 0.5, mouthOpen: t > p0 + 20 ? 0.4 : 0, brow: t > p0 + 20 ? 0.6 : -0.3 })}
          <Bubble x={MX + 560} y={GROUND - 520} text="A PIZZA!" t={t} from={8} />
          <Pop t={t} from={p0 + 24} x={MX - 260} y={GROUND - 420} text="HOT. PERFECT. REAL." size={56} fill={RED} />
          <WhiteFlash k={flashAt(t, p0)} />
        </svg>
      </Cam>
    </Svg>
  );
};

// S06: E=mc² — a pizza from nothing = 8 megatons
const S06: React.FC<SP> = ({ t, d }) => {
  const a = d * 0.22;
  const b = d * 0.42;
  const c = d * 0.62;
  const e = d * 0.84;
  const boom = ip(t, [c, c + 20], [0, 1], Easing.out(Easing.quad));
  return (
    <Svg t={t}>
      <Card>
        <PizzaBox x={360} y={520} s={1.2} />
        <Pop t={t} from={10} x={360} y={600} text="400 g of pizza" size={52} />
        <Pop t={t} from={a} x={830} y={430} text="E = mc²" size={130} fill={VIOLET} />
        <Pop t={t} from={a + 30} x={830} y={520} text="(Einstein, 1905)" size={40} />
        <Pop t={t} from={b} x={1350} y={360} text="36,000,000,000,000,000 J" size={56} />
        {t > c ? (
          <g transform={`translate(1400 820) scale(${boom}) translate(-1400 -820)`} filter="url(#rough)">
            <path d="M 1370 820 L 1380 640 L 1420 640 L 1430 820 Z" fill="#E58B5A" stroke={INK} strokeWidth={4} />
            <ellipse cx={1400} cy={600} rx={170} ry={90} fill="#F2B33D" stroke={INK} strokeWidth={5} />
            <ellipse cx={1400} cy={580} rx={110} ry={50} fill="#FFE14D" />
            <ellipse cx={1400} cy={820} rx={200} ry={24} fill="#E58B5A" stroke={INK} strokeWidth={4} />
          </g>
        ) : null}
        <Pop t={t} from={c + 10} x={1400} y={470} text="≈ 8 MEGATONS" size={84} fill={RED} />
        <Pop t={t} from={e} x={760} y={800} text="so it's NOT making anything..." size={60} fill={VIOLET} />
      </Card>
    </Svg>
  );
};

// S07: the delivery driver opens an empty box
const S07: React.FC<SP> = ({ t }) => (
  <Svg t={t}>
    <Shots
      t={t}
      shots={[
        [
          0,
          <Cam k={ip(t, [0, 140], [1, 1.12])} ox={1000} oy={650}>
            <svg width={W} height={H}>
              <Street t={t} />
              <Scooter x={720} box={ip(t, [40, 55], [0, 1])} />
              <Person t={t} x={960} tint="#B8C4CF" cap facing={-1} brow={t > 60 ? 1 : 0} mouth={t > 60 ? -0.2 : 0.2} mouthOpen={t > 60 ? 0.6 : 0} hands={t > 60 ? [[1010, GROUND - 330], [905, GROUND - 330]] : [[650, GROUND - 240], [700, GROUND - 240]]} />
              <Pop t={t} from={62} x={620} y={GROUND - 330} text="EMPTY?!" size={64} fill={RED} />
              <Pop t={t} from={85} x={1000} y={GROUND - 380} text="?" size={90} />
            </svg>
          </Cam>,
        ],
        [
          140,
          <Cam k={ip(t, [140, 219], [1.3, 1.4])} ox={MX + 200} oy={600}>
            <svg width={W} height={H}>
              <Room t={t} lamp={1} />
              <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={0.5} />
              <PizzaBox x={MX + 320} y={GROUND} s={0.8} />
              <Hero t={t} x={MX + 380} y={GROUND} pose="sit" facing={-1} brow={-0.2} mouth={0.9} mouthOpen={Math.abs(Math.sin(t * 0.4)) * 0.5} hands={[null, [MX + 300, GROUND - 230]]} />
              <Pop t={t} from={150} x={MX + 380} y={GROUND - 380} text="nom" size={50} />
            </svg>
          </Cam>,
        ],
      ]}
    />
  </Svg>
);

// S08: montage of wishes #2-10 (trainers, console, test score, crown)
const S08: React.FC<SP> = ({ t, d }) => {
  const q = d / 4;
  const shot = (i: number, prop: React.ReactNode, label: string, crown: boolean) => {
    const t0 = i * q + 8;
    return (
      <Cam k={ip(t, [i * q, (i + 1) * q], [1.05, 1.15])} ox={MX + 150} oy={600}>
        <svg width={W} height={H}>
          <Room t={t} lamp={1} />
          <Pile t={t} level={0.02 + i * 0.05} />
          <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={0.6 + flashAt(t, t0)} pull={pullAt(t, t0)} />
          {t > t0 + 10 ? <g transform={`translate(${MX - 330} ${GROUND}) scale(${ip(t, [t0 + 10, t0 + 18], [0.2, 1], Easing.out(Easing.back(2)))}) translate(${-(MX - 330)} ${-GROUND})`}>{prop}</g> : null}
          {heroAtLever(t, pullAt(t, t0), { crown, mouth: 0.9, brow: -0.2 })}
          <Pop t={t} from={t0 + 16} x={MX - 330} y={GROUND - 380} text={label} size={60} fill={RED} />
          <WhiteFlash k={flashAt(t, t0)} />
        </svg>
      </Cam>
    );
  };
  const Test = (
    <g filter="url(#rough)">
      <rect x={MX - 440} y={GROUND - 260} width={220} height={260} fill={PAPER} stroke={INK} strokeWidth={4} />
      <text x={MX - 330} y={GROUND - 130} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={90} fill={RED}>
        100%
      </text>
      <path d={`M ${MX - 410} ${GROUND - 60} h 160 M ${MX - 410} ${GROUND - 36} h 120`} stroke={INK} strokeWidth={3} opacity={0.5} />
    </g>
  );
  const CrownBig = (
    <g filter="url(#rough)">
      <path d={`M ${MX - 420} ${GROUND - 40} L ${MX - 420} ${GROUND - 200} L ${MX - 375} ${GROUND - 120} L ${MX - 330} ${GROUND - 230} L ${MX - 285} ${GROUND - 120} L ${MX - 240} ${GROUND - 200} L ${MX - 240} ${GROUND - 40} Z`} fill={RED} stroke={INK} strokeWidth={5} />
      <circle cx={MX - 330} cy={GROUND - 90} r={14} fill="#F2C14E" stroke={INK} strokeWidth={3} />
    </g>
  );
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [0, shot(0, <Trainers x={MX - 330} y={GROUND} s={1.4} />, "NEW TRAINERS", false)],
          [q, shot(1, <Console x={MX - 330} y={GROUND} s={1.4} />, "GAMES CONSOLE", false)],
          [2 * q, shot(2, Test, "PERFECT SCORE", false)],
          [3 * q, shot(3, CrownBig, "KING OF WISHES", t > 3 * q + 40)],
        ]}
      />
    </Svg>
  );
};

// S09: dopamine shrinks every time; the lottery winners study
const S09: React.FC<SP> = ({ t, d }) => {
  const half = d * 0.55;
  const bars = [1, 0.72, 0.5, 0.32, 0.2];
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Card>
              <g filter="url(#rough)">
                <path d="M 300 560 Q 260 380 420 330 Q 520 270 620 330 Q 760 360 720 520 Q 740 620 600 640 Q 480 690 380 630 Q 280 620 300 560 Z" fill="#F2B7C4" stroke={INK} strokeWidth={5} />
                <path d="M 400 400 q 40 30 0 60 M 500 360 q 30 40 -10 80 M 600 420 q -40 30 0 70 M 450 560 q 50 -20 90 20" stroke={INK} strokeWidth={4} fill="none" />
              </g>
              <Glow id="dop" cx={520} cy={480} r={220} color="#F2C14E" intensity={ip(t, [10, 30, 80, 140], [0, 0.9, 0.5, 0.25])} />
              <Pop t={t} from={8} x={510} y={760} text="DOPAMINE" size={64} fill={VIOLET} />
              {bars.map((h, i) => {
                const from = 30 + i * 40;
                const k = ip(t, [from, from + 12], [0, 1], Easing.out(Easing.back(1.6)));
                return (
                  <g key={i} filter="url(#rough)">
                    <rect x={940 + i * 150} y={820 - 480 * h * k} width={100} height={480 * h * k} fill={YEL} stroke={INK} strokeWidth={4} />
                    {k > 0 ? (
                      <text x={990 + i * 150} y={870} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={40} fill={INK}>
                        {`#${[1, 3, 6, 9, 12][i]}`}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              <Pop t={t} from={210} x={1300} y={250} text="the rush gets SMALLER" size={64} fill={RED} />
            </Card>,
          ],
          [
            half,
            <Card>
              <g filter="url(#rough)" transform={`rotate(-6 520 520)`}>
                <rect x={360} y={380} width={320} height={200} fill="#FFE9A6" stroke={INK} strokeWidth={5} />
                <text x={520} y={470} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={70} fill={RED}>
                  WINNER!
                </text>
                <path d="M 390 520 h 260" stroke={INK} strokeWidth={3} strokeDasharray="10 8" />
              </g>
              <Pop t={t} from={half + 10} x={520} y={740} text="LOTTERY WINNERS (1978 study)" size={46} />
              <g filter="url(#rough)">
                <line x1={1000} y1={760} x2={1680} y2={760} stroke={INK} strokeWidth={4} />
                <line x1={1000} y1={760} x2={1000} y2={300} stroke={INK} strokeWidth={4} />
              </g>
              {(() => {
                const p = ip(t, [half + 20, d - 40], [0, 1]);
                const pts: string[] = [];
                for (let i = 0; i <= 40 * p; i++) {
                  const x = 1000 + (680 * i) / 40;
                  const u = i / 40;
                  const y = 600 - 260 * Math.exp(-Math.pow((u - 0.25) / 0.09, 2));
                  pts.push(`${x},${y}`);
                }
                return <polyline points={pts.join(" ")} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" />;
              })()}
              <Pop t={t} from={half + 30} x={1180} y={300} text="WOW!" size={50} />
              <Pop t={t} from={d - 60} x={1540} y={560} text="...back to normal" size={46} />
            </Card>,
          ],
        ]}
      />
    </Svg>
  );
};

// S10: wish 20 — full room, empty feeling; the Shadow arrives
const S10: React.FC<SP> = ({ t }) => {
  const sh = ip(t, [92, 112], [0, 1]);
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, 154], [1, 1.14])} ox={1000} oy={560}>
        <svg width={W} height={H}>
          <Room t={t} night={1} lamp={1} />
          <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={0.6 + flashAt(t, 5)} pull={pullAt(t, 5)} screen="WISH #20" />
          <Pile t={t} level={0.62} />
          <Hero t={t} x={1150} y={GROUND} pose="sit" crown brow={0.8} mouth={-0.4} headRot={8} />
          {sh > 0 ? <Shadow t={t} x={1460} s={1.25 * sh} k={sh} /> : null}
          <WhiteFlash k={flashAt(t, 5)} />
        </svg>
      </Cam>
      <SText text="Just one more." from={109} dur={45} x={1300} y={190} />
    </Svg>
  );
};

// S11: things go missing around town
const S11: React.FC<SP> = ({ t, d }) => {
  const q = d / 3;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, q], [1, 1.1])} ox={900} oy={650}>
              <svg width={W} height={H}>
                <Street t={t} />
                <g filter="url(#rough)">
                  <rect x={640} y={GROUND - 40} width={320} height={40} fill="#9A9A9A" stroke={INK} strokeWidth={4} />
                </g>
                <g opacity={0.35} strokeDasharray="12 10">
                  <Bike x={800} y={GROUND - 20} s={0.9} c={INK} />
                </g>
                <Person t={t} x={1100} tint="#C9B7E0" facing={-1} brow={1} mouth={-0.4} mouthOpen={0.5} hands={[[1170, GROUND - 330], [1030, GROUND - 330]]} />
                <Pop t={t} from={10} x={800} y={GROUND - 270} text="MY BIKE?!" size={56} fill={RED} />
              </svg>
            </Cam>,
          ],
          [
            q,
            <Cam k={ip(t, [q, 2 * q], [1, 1.1])} ox={960} oy={600}>
              <svg width={W} height={H}>
                <rect width={W} height={H} fill="#E9E1CF" />
                <g filter="url(#rough)">
                  {[0, 1, 2].map((r) => (
                    <line key={r} x1={320} y1={360 + r * 160} x2={1600} y2={360 + r * 160} stroke={INK} strokeWidth={6} />
                  ))}
                  <rect x={300} y={200} width={1320} height={GROUND - 200} fill="none" stroke={INK} strokeWidth={6} />
                  <text x={960} y={170} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={60} fill={INK}>
                    SHOE SHOP
                  </text>
                </g>
                <Glow id="alarm" cx={1700} cy={240} r={160} color="#E23B3B" intensity={Math.floor(t / 6) % 2 ? 0.9 : 0.2} />
                <Pop t={t} from={q + 10} x={960} y={460} text="EMPTY" size={90} fill={RED} />
              </svg>
            </Cam>,
          ],
          [
            2 * q,
            <Cam k={ip(t, [2 * q, d], [1, 1.12])} ox={800} oy={600}>
              <svg width={W} height={H}>
                <rect width={W} height={H} fill="#EFE7D6" />
                <g filter="url(#rough)">
                  <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={4} />
                  <rect x={560} y={300} width={420} height={GROUND - 300} fill="#CFE6F2" stroke={INK} strokeWidth={6} opacity={0.8} />
                  <line x1={560} y1={560} x2={980} y2={560} stroke={INK} strokeWidth={5} />
                  <rect x={700} y={540} width={140} height={20} fill="#8C5E3C" stroke={INK} strokeWidth={3} />
                  <text x={770} y={280} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={50} fill={INK}>
                    SCHOOL TROPHY
                  </text>
                </g>
                <Person t={t} x={1200} tint="#E0C7A8" hair={false} facing={-1} brow={1} mouth={-0.5} mouthOpen={0.6} hands={[[1270, GROUND - 330], [1130, GROUND - 330]]} />
                <Pop t={t} from={2 * q + 10} x={770} y={480} text="GONE" size={80} fill={RED} />
              </svg>
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S12: he reads the label — matter can't be made from nothing; it's MOVED
const S12: React.FC<SP> = ({ t, d }) => {
  const a = d * 0.42;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, a], [1, 1.08])} ox={960} oy={540}>
              <svg width={W} height={H}>
                <BigLabel t={t} reveal={ip(t, [10, 90], [0, 1])} />
              </svg>
            </Cam>,
          ],
          [
            a,
            <Card>
              <HouseFront t={t} x={340} floor={600} s={0.45} seed={3} />
              <HouseFront t={t} x={340} floor={860} s={0.45} seed={7} />
              <WishMachine x={960} floor={820} t={t} s={0.6} glow={0.6} />
              <g filter="url(#rough)">
                <rect x={1430} y={480} width={300} height={260} fill="#EFE7D6" stroke={INK} strokeWidth={5} />
                <text x={1580} y={460} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={44} fill={INK}>
                  his room
                </text>
              </g>
              {[0, 1, 2, 3].map((i) => {
                const p = ((t - a + i * 20) % 80) / 80;
                const x = p < 0.5 ? 480 + (840 - 480) * p * 2 : 1080 + (1500 - 1080) * (p - 0.5) * 2;
                const y = p < 0.5 ? 560 + i * 60 - 60 * Math.sin(p * 2 * Math.PI) : 600 - 60 * Math.sin((p - 0.5) * 2 * Math.PI);
                return <GiftBox key={i} x={x} y={y} w={50} h={40} c={["#9B7BD8", "#5FBF8F", "#E58B5A", RED][i]} />;
              })}
              <Pop t={t} from={a + 10} x={960} y={260} text="MATTER CAN'T BE MADE FROM NOTHING" size={58} fill={INK} />
              <Pop t={t} from={a + 60} x={960} y={920} text="MOVED — not made" size={74} fill={RED} />
            </Card>,
          ],
        ]}
      />
    </Svg>
  );
};

// S13: wishing it back steals something new
const S13: React.FC<SP> = ({ t, d }) => {
  const p0 = 14;
  const half = d * 0.42;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, half], [1, 1.1])} ox={1000} oy={560}>
              <svg width={W} height={H}>
                <Room t={t} night={1} lamp={1} />
                <Pile t={t} level={0.86} />
                <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={0.6 + flashAt(t, p0)} pull={pullAt(t, p0)} screen="BIKE BACK" />
                {(() => {
                  const k = ip(t, [p0 + 12, p0 + 50], [0, 1], ease);
                  return k > 0 && k < 1 ? <Bike x={1260 + (WIN_X + 120 - 1260) * k} y={GROUND - 20 - (GROUND - 360) * k} s={0.9 * (1 - 0.6 * k)} rot={360 * k} /> : null;
                })()}
                {heroAtLever(t, pullAt(t, p0), { crown: true, brow: 0.5, mouth: 0 })}
                <WhiteFlash k={flashAt(t, p0)} />
              </svg>
            </Cam>,
          ],
          [
            half,
            <Cam k={ip(t, [half, d], [1, 1.12])} ox={960} oy={560}>
              <svg width={W} height={H}>
                <rect width={W} height={H} fill="#EFE7D6" />
                <g filter="url(#rough)">
                  <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={4} />
                  <rect x={760} y={640} width={400} height={20} fill="#B98A5E" stroke={INK} strokeWidth={4} />
                  <line x1={960} y1={660} x2={960} y2={GROUND} stroke={INK} strokeWidth={8} />
                  <text x={960} y={210} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={60} fill={INK}>
                    CAFÉ
                  </text>
                </g>
                <CafeLamp x={960} y={300} on={ip(t, [half + 40, half + 44], [1, 0])} gone={ip(t, [half + 40, half + 50], [0, 1])} />
                {t > half + 40 && t < half + 60 ? <Pop t={t} from={half + 40} x={960} y={400} text="POOF" size={70} /> : null}
                <Person t={t} x={1340} tint="#B8D1A8" facing={-1} brow={1} mouth={-0.3} mouthOpen={t > half + 50 ? 0.6 : 0} />
                <Pop t={t} from={half + 70} x={960} y={540} text="every fix STEALS something new" size={58} fill={RED} />
              </svg>
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S14: wish 46 — a dog appears; the tag says PEPPER
const S14: React.FC<SP> = ({ t, d }) => {
  const p0 = Math.round(d * 0.1);
  const zoom = d * 0.7;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, zoom], [1, 1.12])} ox={MX} oy={600}>
              <svg width={W} height={H}>
                <Room t={t} night={1} lamp={1} />
                <Pile t={t} level={1} />
                <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={0.6 + flashAt(t, p0)} pull={pullAt(t, p0)} screen="A DOG" />
                {t > p0 + 10 ? <Pup x={MX - 330} floor={GROUND} t={t} s={ip(t, [p0 + 10, p0 + 18], [0.3, 1], Easing.out(Easing.back(2)))} wag={1} jump={0.5} /> : null}
                {heroAtLever(t, pullAt(t, p0), { crown: true, brow: t > p0 + 20 ? -0.2 : 0.6, mouth: t > p0 + 20 ? 0.9 : -0.2 })}
                <Pop t={t} from={p0 + 24} x={MX - 330} y={GROUND - 260} text="WOOF!" size={54} />
                <WhiteFlash k={flashAt(t, p0)} />
              </svg>
            </Cam>,
          ],
          [
            zoom,
            <Cam k={ip(t, [zoom, d], [3.2, 3.5])} ox={MX - 330 + 74} oy={GROUND - 80} center>
              <svg width={W} height={H}>
                <Room t={t} night={1} />
                <Pup x={MX - 330} floor={GROUND} t={t} wag={1} />
                <g filter="url(#rough)">
                  <circle cx={MX - 330 + 74} cy={GROUND - 52} r={30} fill="#F2C14E" stroke={INK} strokeWidth={3} />
                </g>
                <text x={MX - 330 + 74} y={GROUND - 46} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={17} fill={INK}>
                  PEPPER
                </text>
              </svg>
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S15: Ivy calls for Pepper, police knock, the Shadow is huge
const S15: React.FC<SP> = ({ t, d }) => {
  const sh = ip(t, [125, 150], [0, 1]);
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, 60], [1.05, 1.15])} ox={1100} oy={600}>
              <svg width={W} height={H}>
                <Street t={t} night={1} police={1} />
                <Ivy t={t} x={1100} cry hands={[[1170, GROUND - 330], [1040, GROUND - 330]]} />
                <PoliceCar t={t} x={1600} s={0.7} />
                <Pop t={t} from={8} x={1100} y={GROUND - 330} text="PEPPER!" size={70} fill={RED} />
              </svg>
            </Cam>,
          ],
          [
            60,
            <Cam k={ip(t, [60, 120], [1.2, 1.3])} ox={WIN_X} oy={560}>
              <svg width={W} height={H}>
                <Room t={t} night={1} police={1} lamp={1} />
                <Pile t={t} level={1} />
                <Pup x={600} floor={GROUND} t={t} s={0.8} wag={0.3} lookUp={0.6} />
                <Hero t={t} x={900} brow={1} mouth={-0.5} mouthOpen={0.5} crown facing={1} />
                <Pop t={t} from={70} x={WIN_X + 120} y={560} text="KNOCK KNOCK" size={64} fill={INK} />
              </svg>
            </Cam>,
          ],
          [
            120,
            <Cam k={ip(t, [120, d], [1, 1.08])} ox={1000} oy={560}>
              <svg width={W} height={H}>
                <Room t={t} night={1} police={1} />
                <Pile t={t} level={1} />
                <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={0.7} sparks={0.5} screen="WISH?" />
                {heroAtLever(t, 0.1 + Math.sin(t * 0.8) * 0.03, { crown: true, brow: 1, mouth: -0.4 })}
                {sh > 0 ? <Shadow t={t} x={1500} s={1.7 * sh} k={sh} /> : null}
              </svg>
            </Cam>,
          ],
        ]}
      />
      <SText text="Wish them all away." from={155} dur={d - 155} x={1250} y={190} />
    </Svg>
  );
};

// S16: he lets go and gives Pepper back
const S16: React.FC<SP> = ({ t, d }) => {
  const half = d * 0.42;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, half], [1.5, 1.65])} ox={MX + 220} oy={GROUND - 330}>
              <svg width={W} height={H}>
                <Room t={t} night={1} police={1} />
                <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={0.6} screen="WISH?" />
                {heroAtLever(t, t < 70 ? 0.12 + Math.sin(t * 0.9) * 0.04 : 0, {
                  crown: true,
                  brow: t < 70 ? 1 : -0.4,
                  mouth: t < 70 ? -0.4 : 0.1,
                  hands: t < 70 ? [null, lever(0.12 + Math.sin(t * 0.9) * 0.04)] : [null, [MX + 340, GROUND - 160]],
                })}
                {t >= 70 ? <Shadow t={t} x={1450} s={ip(t, [70, half], [1.7, 0.7])} k={ip(t, [70, half], [1, 0.2])} /> : <Shadow t={t} x={1450} s={1.7} />}
                <Pop t={t} from={75} x={MX + 230} y={GROUND - 560} text="NO." size={80} fill={RED} />
              </svg>
            </Cam>,
          ],
          [
            half,
            <Cam k={ip(t, [half, d], [1, 1.12])} ox={960} oy={600}>
              <svg width={W} height={H}>
                <Street t={t} night={1} police={0.6} />
                <g filter="url(#rough)">
                  <rect x={330} y={GROUND - 330} width={180} height={330} fill="#F2C14E" stroke={INK} strokeWidth={5} />
                </g>
                <Glow id="door" cx={420} cy={GROUND - 160} r={280} color="#F2C14E" intensity={0.6} />
                <Hero t={t} x={640} crown brow={0.4} mouth={0.3} hands={[[760, GROUND - 230], [800, GROUND - 210]]} />
                {(() => {
                  const k = ip(t, [half + 20, half + 70], [0, 1], ease);
                  return <Pup x={760 + 180 * k} floor={GROUND - 200 + 10 * k} t={t} s={0.6} wag={1} />;
                })()}
                <Ivy t={t} x={1080} happy={t > half + 70} cry={t <= half + 70} hands={[[990, GROUND - 230], [1030, GROUND - 210]]} />
                <Person t={t} x={1340} tint="#5D78B8" cap facing={-1} mouth={0.4} />
                <Pop t={t} from={half + 80} x={950} y={GROUND - 420} text="PEPPER!!" size={64} fill={GREEN} />
              </svg>
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S17: wish 48 — send everything back
const S17: React.FC<SP> = ({ t, d }) => {
  const p0 = 12;
  const out = d * 0.7;
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, out], [1, 1.1])} ox={1000} oy={540}>
              <svg width={W} height={H}>
                <Room t={t} lamp={1} />
                <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={0.8 + flashAt(t, p0)} pull={pullAt(t, p0)} sparks={ip(t, [p0, p0 + 20, out], [0, 1, 0])} screen="SEND BACK" />
                <Pile t={t} level={1} fly={ip(t, [p0 + 14, out], [0, 1])} />
                {heroAtLever(t, pullAt(t, p0), { brow: -0.6, mouth: 0.4 })}
                <Pop t={t} from={p0 + 30} x={560} y={340} text="EVERYTHING. HOME." size={74} fill={RED} />
                <WhiteFlash k={flashAt(t, p0)} />
              </svg>
            </Cam>,
          ],
          [
            out,
            <Cam k={ip(t, [out, d], [1, 1.08])} ox={960} oy={600}>
              <svg width={W} height={H}>
                <Street t={t} />
                <Bike x={760} y={GROUND} s={0.9} />
                <Scooter x={1200} box={1} />
                <Person t={t} x={1460} tint="#B8C4CF" cap facing={-1} brow={-0.2} mouth={0.9} mouthOpen={0.3} hands={[[1550, GROUND - 330], [1380, GROUND - 330]]} />
                <PizzaBox x={1200} y={GROUND - 240} s={0.6} />
                <Pop t={t} from={out + 8} x={760} y={GROUND - 260} text="BACK!" size={60} fill={GREEN} />
              </svg>
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S18: things are moved, ideas are copied
const S18: React.FC<SP> = ({ t, d }) => {
  const b = d * 0.48;
  const give = ip(t, [50, 90], [0, 1], ease);
  const copy = ip(t, [b + 40, b + 80], [0, 1], ease);
  return (
    <Svg t={t}>
      <Card>
        <g filter="url(#rough)">
          <line x1={960} y1={180} x2={960} y2={900} stroke={INK} strokeWidth={4} strokeDasharray="14 12" />
        </g>
        <Pop t={t} from={10} x={540} y={240} text="A SANDWICH" size={66} />
        <Person t={t} x={360} y={820} tint={PAPER} s={0.6} brow={give > 0.5 ? 0.6 : 0} mouth={give > 0.5 ? -0.2 : 0.4} />
        <Person t={t} x={720} y={820} tint={IVY} hair s={0.6} facing={-1} mouth={give > 0.5 ? 0.8 : 0.1} />
        <g filter="url(#rough)" transform={`translate(${430 + 220 * give} ${600})`}>
          <path d="M -50 0 L 50 0 L 40 -30 L -40 -30 Z" fill="#E6CDA6" stroke={INK} strokeWidth={4} />
          <path d="M -46 -10 L 46 -10" stroke="#7BBF5A" strokeWidth={8} />
        </g>
        <Pop t={t} from={100} x={360} y={420} text="0" size={70} fill={RED} />
        <Pop t={t} from={100} x={720} y={420} text="1" size={70} fill={GREEN} />
        {t > b ? (
          <>
            <Pop t={t} from={b} x={1380} y={240} text="AN IDEA" size={66} />
            <Person t={t} x={1200} y={820} tint={PAPER} s={0.6} mouth={0.7} />
            <Person t={t} x={1560} y={820} tint={IVY} hair s={0.6} facing={-1} mouth={copy > 0.5 ? 0.8 : 0.1} />
            <Glow id="bulb1" cx={1200} cy={480} r={90} color="#F2C14E" intensity={0.9} />
            <g filter="url(#rough)">
              <circle cx={1200} cy={480} r={40} fill="#FFE9A6" stroke={INK} strokeWidth={4} />
              {copy > 0 ? (
                <g transform={`translate(${360 * copy} 0)`} opacity={copy}>
                  <circle cx={1200} cy={480} r={40} fill="#FFE9A6" stroke={INK} strokeWidth={4} />
                </g>
              ) : null}
            </g>
            {copy > 0.9 ? <Glow id="bulb2" cx={1560} cy={480} r={90} color="#F2C14E" intensity={0.9} /> : null}
            <Pop t={t} from={b + 90} x={1200} y={400} text="1" size={70} fill={GREEN} />
            <Pop t={t} from={b + 90} x={1560} y={400} text="1" size={70} fill={GREEN} />
          </>
        ) : null}
        <Pop t={t} from={d * 0.82} x={960} y={960} text="MOVED vs COPIED" size={70} fill={VIOLET} />
      </Card>
    </Svg>
  );
};

// S19: the last wish — "I wish I knew how to fix things" → a book
const S19: React.FC<SP> = ({ t, d }) => {
  const p0 = Math.round(d * 0.3);
  const drop = ip(t, [p0 + 50, p0 + 66], [0, 1], Easing.in(Easing.quad));
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1.05, 1.25])} ox={MX} oy={600}>
        <svg width={W} height={H}>
          <Room t={t} lamp={1} />
          <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={0.6 + flashAt(t, p0)} pull={pullAt(t, p0)} screen="WISH #50" sparks={ip(t, [p0 + 10, p0 + 20, p0 + 50, p0 + 60], [0, 1, 1, 0])} />
          {drop > 0 ? <Book x={MX} y={GROUND - 64 - 140 * (1 - drop)} s={0.7} rot={-4} /> : null}
          {heroAtLever(t, pullAt(t, p0), { brow: -0.4, mouth: t > p0 + 70 ? 0.8 : 0.2 })}
          <Bubble x={MX + 520} y={GROUND - 560} text="I wish I knew how to FIX things" t={t} from={6} size={46} />
          <Pop t={t} from={p0 + 70} x={MX - 320} y={GROUND - 300} text="takes from NOBODY" size={56} fill={GREEN} />
          <WhiteFlash k={flashAt(t, p0)} />
        </svg>
      </Cam>
    </Svg>
  );
};

// S20: fixing montage — scooter, café lamp, Ivy's fence, teaching Ivy
const S20: React.FC<SP> = ({ t, d }) => {
  const q = d / 4;
  const wrench = (x: number, y: number) => (
    <g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 0.6) * 25})`} filter="url(#rough)">
      <path d="M 0 0 L 70 -70" stroke="#9A9A9A" strokeWidth={14} strokeLinecap="round" />
      <path d="M 60 -90 q 30 -10 30 20 l -14 4 l -10 -14 Z" fill="#9A9A9A" stroke={INK} strokeWidth={3} />
    </g>
  );
  return (
    <Svg t={t}>
      <Shots
        t={t}
        shots={[
          [
            0,
            <Cam k={ip(t, [0, q], [1, 1.08])} ox={960} oy={650}>
              <svg width={W} height={H}>
                <Street t={t} />
                <Scooter x={860} />
                <Hero t={t} x={1150} pose="squat" squat={0.6} facing={-1} brow={-0.4} mouth={0.4} hands={[null, [1020, GROUND - 120]]} />
                {wrench(1020, GROUND - 120)}
                <Person t={t} x={1450} tint="#B8C4CF" cap facing={-1} mouth={0.8} />
                <Pop t={t} from={20} x={860} y={GROUND - 340} text="FIXED" size={60} fill={GREEN} />
              </svg>
            </Cam>,
          ],
          [
            q,
            <Cam k={ip(t, [q, 2 * q], [1, 1.08])} ox={960} oy={560}>
              <svg width={W} height={H}>
                <rect width={W} height={H} fill="#EFE7D6" />
                <g filter="url(#rough)">
                  <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={4} />
                </g>
                <CafeLamp x={960} y={300} on={ip(t, [q + 30, q + 34], [0, 1])} />
                <Hero t={t} x={760} brow={-0.2} mouth={0.6} hands={[null, [930, 380]]} />
                <Person t={t} x={1260} tint="#B8D1A8" facing={-1} mouth={0.8} />
                <Pop t={t} from={q + 36} x={960} y={520} text="FIXED" size={60} fill={GREEN} />
              </svg>
            </Cam>,
          ],
          [
            2 * q,
            <Cam k={ip(t, [2 * q, 3 * q], [1, 1.08])} ox={960} oy={650}>
              <svg width={W} height={H}>
                <Street t={t} />
                <Hero t={t} x={760} pose="squat" squat={0.4} brow={-0.4} mouth={0.4} hands={[null, [900, GROUND - 60]]} />
                {wrench(900, GROUND - 60)}
                <Ivy t={t} x={1180} happy />
                <Pup x={1420} floor={GROUND} t={t} s={0.6} facing={-1} wag={1} />
                <Pop t={t} from={2 * q + 20} x={960} y={GROUND - 300} text="FENCE: FIXED" size={56} fill={GREEN} />
              </svg>
            </Cam>,
          ],
          [
            3 * q,
            <Cam k={ip(t, [3 * q, d], [1, 1.1])} ox={960} oy={650}>
              <svg width={W} height={H}>
                <Street t={t} />
                <Bike x={960} y={GROUND} s={0.9} c={IVY} />
                <Hero t={t} x={700} brow={-0.2} mouth={0.7} hands={[null, [860, GROUND - 150]]} />
                <Ivy t={t} x={1220} happy hands={[[1080, GROUND - 120], [1100, GROUND - 120]]} />
                {wrench(1080, GROUND - 120)}
                <Pop t={t} from={3 * q + 15} x={960} y={GROUND - 330} text="now SHE can fix it too" size={52} fill={VIOLET} />
              </svg>
            </Cam>,
          ],
        ]}
      />
    </Svg>
  );
};

// S21: the crown goes on Pepper; the machine goes dark
const S21: React.FC<SP> = ({ t, d }) => {
  const give = ip(t, [40, 90], [0, 1], ease);
  const off = t > d * 0.6;
  return (
    <Svg t={t}>
      <Cam k={ip(t, [0, d], [1, 1.18])} ox={900} oy={600}>
        <svg width={W} height={H}>
          <Room t={t} lamp={1} />
          <WishMachine x={MX} floor={GROUND} t={t} s={MS} glow={off ? 0 : 0.4} off={off} />
          <Hero t={t} x={1150} crown={give < 0.5} brow={-0.2} mouth={0.8} hands={[null, [1150 + 120 * give, GROUND - 330 + 200 * give]]} />
          <Pup x={1380} floor={GROUND} t={t} s={0.8} facing={-1} wag={1} lookUp={0.4} />
          {give >= 0.5 ? (
            <g transform={`translate(${1320} ${GROUND - 118}) scale(0.55) rotate(-8)`} filter="url(#rough)">
              <path d="M -62 0 L -62 -66 L -34 -34 L -12 -80 L 12 -34 L 36 -72 L 62 -30 L 62 0 Z" fill={RED} stroke={INK} strokeWidth={6} />
            </g>
          ) : null}
          <Ivy t={t} x={WIN_X + 120} y={470} s={0.5} happy />
          <Pop t={t} from={d * 0.62} x={MX} y={GROUND - 440} text="click." size={50} />
        </svg>
      </Cam>
    </Svg>
  );
};

const ORDER: [string, React.FC<SP>][] = [
  ["s01-hook", S01], ["s02-ivy", S02], ["s03-crate", S03], ["s04-machine", S04], ["s05-pizza", S05], ["s06-emc2", S06], ["s07-driver", S07],
  ["s08-montage", S08], ["s09-dopamine", S09], ["s10-shadow", S10], ["s11-missing", S11], ["s12-label", S12], ["s13-fix", S13], ["s14-dog", S14],
  ["s15-knock", S15], ["s16-door", S16], ["s17-return", S17], ["s18-idea", S18], ["s19-last", S19], ["s20-fixing", S20], ["s21-end", S21],
];
const Counters: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const st = useArtStyle();
  if (f >= TITLE.from) return null;
  let wish = 0;
  let wFrom = 0;
  let prevWish = 0;
  let taken = 0;
  let tFrom = 0;
  let prevTaken = 0;
  for (const [id] of ORDER) {
    if (f < SC[id].from) break;
    const m = META[id];
    // the hook scenes show the future; the story restarts at s03
    if (id === "s03-crate") {
      prevWish = 0;
      prevTaken = 0;
    }
    const p = ip(f, [SC[id].from, SC[id].from + SC[id].dur * 0.7], [0, 1]);
    const tw = id === "s01-hook" || id === "s02-ivy" ? m.wish : Math.round(prevWish + (m.wish - prevWish) * p);
    if (tw !== wish) wFrom = f;
    wish = tw;
    prevWish = m.wish;
    const tt = id === "s01-hook" || id === "s02-ivy" ? m.taken : Math.round(prevTaken + (m.taken - prevTaken) * p);
    if (tt !== taken) tFrom = f;
    taken = tt;
    prevTaken = m.taken;
  }
  const k = spring({ frame: f - wFrom, fps, config: { damping: 8, stiffness: 220 } });
  const kt = spring({ frame: f - tFrom, fps, config: { damping: 7, stiffness: 260 } });
  const txt = { fontFamily: st.font, fontWeight: 600, WebkitTextStroke: "9px #F3EEE3", paintOrder: "stroke fill" } as const;
  const showTaken = f < SC["s03-crate"].from || f >= SC["s11-missing"].from;
  return (
    <AbsoluteFill>
      <div style={{ ...txt, position: "absolute", left: 48, top: BAR + 16, fontSize: 64, color: INK, transformOrigin: "0 50%", letterSpacing: 3, scale: `${1.5 - 0.5 * k}` }}>{wish === 0 ? "WISH #0" : `WISH #${wish}`}</div>
      {showTaken ? <div style={{ ...txt, position: "absolute", right: 56, top: BAR + 16, fontSize: 54, color: RED, transformOrigin: "100% 50%", scale: `${1.25 - 0.25 * kt}` }}>{`TAKEN FROM: x${taken}`}</div> : null}
    </AbsoluteFill>
  );
};

// ---------------- sound ----------------
const WORD = "GIVE";
const DARK_FROM = SC["s15-knock"].from;
const DARK_TO = SC["s16-door"].from + Math.round(SC["s16-door"].dur * 0.4);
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
        <TitleCard word={WORD} line1="Every wish he made took something." line2="So he learned to give instead." />
      </Sequence>
      {Overlay ? <Overlay t={t} /> : null}
      <Counters />
      <Letterbox />
      <SoundTrack />
    </AbsoluteFill>
  );
};

export const WishMachineFilm: React.FC = () => (
  <SketchStyle>
    <FilmBody />
  </SketchStyle>
);
