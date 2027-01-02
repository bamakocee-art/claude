// Thumbnails for "The 7 Levels of Corruption". 1280x720 stills drawn in 1920x1080 units.
// A: 7-column template, flags + scores, officials from honest (blue) to shady (red).
// B: neon split LEVEL 1 vs LEVEL 7. C: a giant briefcase of cash, "9/100".
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { HouseStyle } from "../../styles/styles";
import { useArtStyle } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Floor, Glow, Stars } from "../../components/Scenery";
import { GROUND, H, W } from "../../components/theme";
import { FLAGS } from "./Corruption";

loadFont({ family: "Luckiest Guy", url: staticFile("fonts/LuckiestGuy.woff2"), weight: "400" });

const CY = "#22E4FF";
const GREEN = "#7CFF4F";
const RED = "#FF3B4E";
const GOLD = "#FFC94D";
const YE = "#FFE01A";
const INK = "#04030C";

const Frame: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg }) => (
  <HouseStyle>
    <Inner bg={bg}>{children}</Inner>
  </HouseStyle>
);
const Inner: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg }) => {
  const st = useArtStyle();
  const Overlay = st.Overlay;
  return (
    <AbsoluteFill style={{ background: bg ?? st.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: W, height: H, scale: 2 / 3, transformOrigin: "0 0" }}>
        <svg width={W} height={H}>
          <Defs t={0} />
          {children}
        </svg>
        {Overlay ? <Overlay t={0} /> : null}
      </div>
    </AbsoluteFill>
  );
};
const Big: React.FC<{ x: number; y: number; text: string; size: number; c?: string; glow?: string; rot?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, text, size, c = "#FFFFFF", glow = CY, rot = -4, anchor = "start" }) => (
  <g transform={`rotate(${rot} ${x} ${y})`} fontFamily="Luckiest Guy" fontSize={size} textAnchor={anchor}>
    <text x={x} y={y} fill="none" stroke={glow} strokeWidth={22} opacity={0.5} filter="url(#neon)">{text}</text>
    <text x={x + 8} y={y + 10} fill="#000" stroke="#000" strokeWidth={18} strokeLinejoin="round">{text}</text>
    <text x={x} y={y} fill={c} stroke="#07021A" strokeWidth={16} strokeLinejoin="round" paintOrder="stroke">{text}</text>
  </g>
);
const Cash: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter="url(#neon)">
    <rect x={-60} y={-28} width={120} height={56} rx={6} fill="#0E2A12" stroke={GREEN} strokeWidth={5} />
    <circle r={14} fill="none" stroke={GREEN} strokeWidth={4} />
  </g>
);

// ---- A: 7-column template ----
const COLS = ["#5CB4FF", "#3F8CFA", "#2F6BE8", "#2450C8", "#C0161F", "#E0202A", "#FF3B30"]; // blue (clean) → red (corrupt)
const ORDER = ["DK", "CA", "US", "BR", "MX", "RU", "SS"] as const;
const SCORES = [89, 75, 64, 35, 27, 22, 9];
const L = CY;

const OfficialFace: React.FC<{ lv: number }> = ({ lv }) => {
  const ex = 44;
  const eyeY = -10;
  const eye = (x: number) => {
    if (lv === 5) return null; // shades
    if (lv === 6) return <text x={x} y={eyeY + 22} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={66} fill={GOLD} filter="url(#neon)">$</text>;
    const side = lv === 2 || lv === 4 ? 8 : 0; // side-eye
    return (
      <g>
        <circle cx={x} cy={eyeY} r={lv === 3 ? 24 : 19} fill="#E9F8FF" stroke={L} strokeWidth={4} />
        <circle cx={x + side} cy={eyeY + 2} r={lv === 3 ? 7 : 10} fill={INK} />
      </g>
    );
  };
  const brows: [number, number, number, number][] = [
    [-50, -56, -50, -56], // honest, relaxed
    [-52, -56, -52, -56],
    [-46, -54, -56, -46], // one low (suspicious)
    [-66, -50, -66, -50], // worried, sweating
    [-40, -58, -40, -58], // scheming
    [-44, -62, -44, -62], // smug
    [-38, -66, -38, -66], // evil
  ];
  const [li, lo, ri, ro] = brows[lv];
  const mouth = [
    "M -50 40 Q 0 100 50 40 Z", // big honest smile
    "M -40 48 Q 0 78 40 48", // smile
    "M -26 58 L 26 54", // flat
    "M -40 62 q 10 -10 20 0 q 10 10 20 0 q 10 -10 20 0 q 10 10 20 0", // nervous
    "M -36 60 Q 10 74 44 44", // smirk
    "M -30 56 Q 14 72 46 42", // smirk
    "M -66 30 Q 0 130 66 30 Z", // evil grin
  ][lv];
  const filled = lv === 0 || lv === 6;
  return (
    <g>
      <circle r={125} fill={INK} stroke={L} strokeWidth={6} filter="url(#neon)" />
      {eye(-ex)}
      {eye(ex)}
      <path d={`M ${-ex - 26} ${lo} L ${-ex + 22} ${li}`} stroke={L} strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${ex + 26} ${ro} L ${ex - 22} ${ri}`} stroke={L} strokeWidth={10} strokeLinecap="round" />
      <path d={mouth} stroke={L} strokeWidth={7} fill={filled ? "#3A0A1E" : "none"} strokeLinecap="round" strokeLinejoin="round" />
      {lv === 0 ? <path d="M -46 44 L 46 44 L 42 58 L -42 58 Z" fill="#FFFFFF" /> : null}
      {lv === 6 ? (
        <g>
          <path d="M -58 38 L 58 38 L 54 54 L -54 54 Z" fill="#FFFFFF" />
          {[-40, -20, 0, 20, 40].map((x) => <path key={x} d={`M ${x - 6} 38 L ${x} 50 L ${x + 6} 38`} fill={INK} />)}
        </g>
      ) : null}
      {lv === 3 ? (
        <g fill="#7FD8FF">
          <path d="M 98 -70 q 14 22 0 34 q -14 -12 0 -34 Z" />
          <path d="M -104 -40 q 10 16 0 26 q -10 -10 0 -26 Z" />
        </g>
      ) : null}
      {lv === 5 ? (
        <path d="M -90 -30 L 90 -30 L 82 -20 L 72 18 Q 44 30 16 14 L 8 -14 L -8 -14 L -16 14 Q -44 30 -72 18 L -82 -20 Z" fill={INK} stroke={GOLD} strokeWidth={6} filter="url(#neon)" />
      ) : null}
    </g>
  );
};
const Suit: React.FC<{ lv: number }> = ({ lv }) => {
  const suit = ["#0A1E4A", "#0A1A44", "#0A163C", "#0A1234", "#3A0608", "#44080C", "#520A0E"][lv];
  return (
    <g>
      <path d="M -134 520 L -132 230 Q -128 150 -60 128 L 60 128 Q 128 150 132 230 L 134 520 Z" fill={suit} stroke={L} strokeWidth={6} filter="url(#neon)" />
      <path d="M -46 128 L 0 200 L 46 128 Z" fill="#E9F8FF" />
      <path d="M -9 140 L 9 140 L 14 240 L 0 258 L -14 240 Z" fill={lv >= 4 ? GOLD : "#1E3A8A"} stroke={INK} strokeWidth={3} />
      <path d="M -60 132 L -10 230 M 60 132 L 10 230" stroke={L} strokeWidth={5} fill="none" />
    </g>
  );
};
export const ThumbCorruptionA: React.FC = () => {
  const cw = W / 7;
  return (
    <Frame bg="#000">
      <defs>
        <linearGradient id="cShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.12} />
          <stop offset="0.6" stopColor="#000000" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.4} />
        </linearGradient>
        <filter id="hide7" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={16} />
        </filter>
        {COLS.map((_, i) => (
          <clipPath key={i} id={`ccol${i}`}>
            <rect x={i * cw} y={0} width={cw + 1} height={H} />
          </clipPath>
        ))}
      </defs>
      {COLS.map((c, i) => {
        const x = i * cw;
        const mid = x + cw / 2;
        const F = FLAGS[ORDER[i]];
        return (
          <g key={i} clipPath={`url(#ccol${i})`}>
            <rect x={x} y={0} width={cw + 1} height={H} fill={c} />
            <rect x={x} y={0} width={cw + 1} height={H} fill="url(#cShade)" />
            {i === 6 ? <Glow id="c7" cx={mid} cy={620} r={200} color={GREEN} intensity={0.6} /> : null}
            <text x={mid} y={190} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={180} fill="#0A0A0A">{i + 1}</text>
            <text x={mid} y={262} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={56} fill="#0A0A0A">LEVEL</text>
            <g transform={`translate(${mid} 340)`} filter={i === 6 ? "url(#hide7)" : undefined}>
              <F w={150} />
            </g>
            {i === 6 ? <text x={mid} y={372} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={90} fill="#FFFFFF" stroke="#0A0A0A" strokeWidth={10} paintOrder="stroke">?</text> : null}
            <g transform={`translate(${mid} 620)`}>
              <Suit lv={i} />
              <OfficialFace lv={i} />
            </g>
            {i >= 4 ? <Cash x={mid + 70} y={960 - (i - 4) * 10} s={0.75 + (i - 4) * 0.15} rot={-14} /> : null}
            {i === 6 ? <Cash x={mid - 60} y={920} s={0.9} rot={18} /> : null}
            {i === 4 ? null : null}
            <text x={mid} y={1050} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={54} fill="#FFFFFF" stroke="#0A0A0A" strokeWidth={10} paintOrder="stroke" filter={i === 6 ? "url(#hide7)" : undefined}>{SCORES[i]}</text>
          </g>
        );
      })}
      {COLS.slice(1).map((_, i) => <line key={i} x1={(i + 1) * cw} y1={0} x2={(i + 1) * cw} y2={H} stroke="#0A0A0A" strokeWidth={4} opacity={0.5} />)}
    </Frame>
  );
};

// ---- B: neon split LEVEL 1 (clean glass office) vs LEVEL 7 (dark room of cash) ----
export const ThumbCorruptionB: React.FC = () => (
  <Frame bg="#07021A">
    <defs>
      <clipPath id="cl">
        <polygon points={`0,0 990,0 930,${H} 0,${H}`} />
      </clipPath>
      <clipPath id="cr">
        <polygon points={`990,0 ${W},0 ${W},${H} 930,${H}`} />
      </clipPath>
    </defs>
    <g clipPath="url(#cl)">
      <rect width={W} height={H} fill="#041230" />
      <Stars t={1} />
      <Floor />
      <Glow id="clean" cx={480} cy={500} r={500} color={CY} intensity={0.45} />
      <g transform={`translate(480 ${GROUND}) scale(1.1)`} filter="url(#neon)">
        <path d="M -260 -330 L 0 -440 L 260 -330 Z" fill="rgba(4,2,16,0.6)" stroke={CY} strokeWidth={5} />
        {[-200, -100, 0, 100, 200].map((px) => <rect key={px} x={px - 18} y={-300} width={36} height={300} fill="none" stroke={CY} strokeWidth={4} />)}
      </g>
      <Character x={480} y={GROUND} t={0} scale={1.05} brow={-0.3} mouth={0.9} item="badge" />
      <g transform="translate(200 700)">
        <FLAGS.DK w={170} />
      </g>
      <Big x={70} y={200} text="LEVEL 1" size={120} c="#BFF4FF" glow={CY} rot={-3} />
    </g>
    <g clipPath="url(#cr)">
      <rect width={W} height={H} fill="#1A0206" />
      <Glow id="dirty" cx={1450} cy={560} r={600} color={RED} intensity={0.55} />
      <Floor />
      {Array.from({ length: 16 }, (_, i) => <Cash key={i} x={1040 + ((i * 157) % 840)} y={300 + ((i * 97) % 520)} s={0.9} rot={(i * 37) % 60 - 30} />)}
      <Character x={1450} y={GROUND} t={0} scale={1.05} brow={1} mouth={-0.6} mouthOpen={0.8} item="badge" />
      <g transform="translate(1760 700)">
        <FLAGS.SS w={170} />
      </g>
      <Big x={1030} y={200} text="LEVEL 7" size={120} c={RED} glow={RED} rot={-3} />
    </g>
    <line x1={990} y1={0} x2={930} y2={H} stroke="#111111" strokeWidth={22} />
  </Frame>
);

// ---- C: giant open briefcase of cash, tiny shocked hero, "9/100" ----
export const ThumbCorruptionC: React.FC = () => (
  <Frame bg="linear-gradient(180deg,#0A1A06,#07021A 70%)">
    <Stars t={3} />
    <Floor />
    <Glow id="case" cx={1240} cy={560} r={700} color={GREEN} intensity={0.55} />
    <g transform="translate(1240 640) scale(3.2)" filter="url(#neon)">
      <rect x={-110} y={-70} width={220} height={140} rx={12} fill="rgba(4,2,16,0.9)" stroke={GOLD} strokeWidth={4} />
      <path d="M -36 -70 L -36 -96 L 36 -96 L 36 -70" fill="none" stroke={GOLD} strokeWidth={4} />
    </g>
    {Array.from({ length: 14 }, (_, i) => <Cash key={i} x={940 + ((i * 113) % 620)} y={250 + ((i * 71) % 260)} s={1.2} rot={(i * 41) % 70 - 35} />)}
    <Character x={420} y={GROUND} t={0} scale={1.0} pose="idle" brow={1} mouth={-0.4} mouthOpen={1} item="badge" hands={[[330, GROUND - 330], [510, GROUND - 330]]} />
    <Big x={60} y={230} text="9 / 100" size={170} c={RED} glow={RED} />
    <Big x={60} y={390} text="LAST PLACE" size={110} c={YE} glow={RED} />
  </Frame>
);
