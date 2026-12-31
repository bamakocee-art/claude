// Neon thumbnails for "The 7 Levels of Wealth". 1280x720 stills drawn in 1920x1080 units.
// A: giant glowing staircase, tiny hero  ·  B: huge clock "$1 = 1 SEC"  ·  C: crash + giant Shadow "SELL?!"
// D: neon split LEVEL 1 vs LEVEL 7.
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { HouseStyle } from "../../styles/styles";
import { useArtStyle } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Floor, Glow, Moon, Stars } from "../../components/Scenery";
import { GROUND, H, W } from "../../components/theme";
import { Bill, Chart, Coin, CRASH, Stairs, Window } from "./Wealth";

loadFont({ family: "Luckiest Guy", url: staticFile("fonts/LuckiestGuy.woff2"), weight: "400" });

const GOLD = "#FFC94D";
const RED = "#FF3B4E";
const CY = "#22E4FF";
const YE = "#FFE01A";

const NeonThumb: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg }) => (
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
// big punchy text: white/yellow fill, thick dark stroke, neon glow
const Big: React.FC<{ x: number; y: number; text: string; size: number; c?: string; glow?: string; rot?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, text, size, c = "#FFFFFF", glow = CY, rot = -4, anchor = "start" }) => (
  <g transform={`rotate(${rot} ${x} ${y})`} fontFamily="Luckiest Guy" fontSize={size} textAnchor={anchor}>
    <text x={x} y={y} fill="none" stroke={glow} strokeWidth={22} opacity={0.5} filter="url(#neon)">{text}</text>
    <text x={x + 8} y={y + 10} fill="#000" stroke="#000" strokeWidth={18} strokeLinejoin="round">{text}</text>
    <text x={x} y={y} fill={c} stroke="#07021A" strokeWidth={16} strokeLinejoin="round" paintOrder="stroke">{text}</text>
  </g>
);

// A — the staircase to a blazing gold Level 7; tiny hero at the bottom looking up
export const ThumbWealthA: React.FC = () => (
  <NeonThumb>
    <Stars t={3} />
    <Floor />
    <Glow id="topgold" cx={1640} cy={200} r={620} color={GOLD} intensity={0.9} />
    <g transform="translate(-60 0)">
      <Stairs t={0} lit={7} x0={420} step={225} rise={92} labels={false} />
    </g>
    {Array.from({ length: 12 }, (_, i) => { const a = i * 0.52 - 2.9; return <Coin key={i} x={1640 + Math.cos(a) * (230 + (i % 3) * 40)} y={170 + Math.sin(a) * (150 + (i % 2) * 40)} r={24 + (i % 3) * 6} spin={Math.cos(i * 1.3)} />; })}
    <g filter="url(#neon)">
      <text x={1630} y={200} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={170} fill={GOLD}>7</text>
    </g>
    <Character x={470} y={GROUND - 92} t={0} scale={0.75} pose="idle" brow={0.9} mouth={-0.3} mouthOpen={0.8} item="coin" hands={[[400, GROUND - 330], [560, GROUND - 330]]} />
    <Big x={60} y={230} text="1 IN 2" size={150} />
    <Big x={60} y={390} text="MILLION" size={150} c={YE} />
  </NeonThumb>
);

// B — a giant neon clock; the hero tiny and running; "$1 = 1 SEC"
export const ThumbWealthB: React.FC = () => {
  const cx = 1240;
  const cy = 520;
  const R = 400;
  return (
    <NeonThumb>
      <Stars t={5} />
      <Floor />
      <Glow id="clk" cx={cx} cy={cy} r={700} color={GOLD} intensity={0.6} />
      <g filter="url(#neon)">
        <circle cx={cx} cy={cy} r={R} fill="rgba(4,2,16,0.9)" stroke={GOLD} strokeWidth={14} />
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2;
          const l = i % 5 === 0 ? 50 : 20;
          return <line key={i} x1={cx + Math.sin(a) * (R - 20)} y1={cy - Math.cos(a) * (R - 20)} x2={cx + Math.sin(a) * (R - 20 - l)} y2={cy - Math.cos(a) * (R - 20 - l)} stroke={i % 5 === 0 ? GOLD : CY} strokeWidth={i % 5 === 0 ? 8 : 4} />;
        })}
        <line x1={cx} y1={cy} x2={cx + 250} y2={cy - 160} stroke={CY} strokeWidth={16} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={cx - 60} y2={cy - 320} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={22} fill={GOLD} />
      </g>
      {Array.from({ length: 10 }, (_, i) => <Coin key={i} x={cx + Math.sin(i * 0.63) * (R + 90)} y={cy - Math.cos(i * 0.63) * (R + 90)} r={30} spin={Math.cos(i)} />)}
      <Character x={330} y={GROUND} t={0} scale={0.95} pose="run" walkPhase={1.2} facing={1} brow={0.9} mouth={-0.2} mouthOpen={0.9} item="coin" />
      <Big x={50} y={220} text="$1 =" size={160} />
      <Big x={50} y={390} text="1 SEC" size={160} c={YE} />
    </NeonThumb>
  );
};

// C — the crash: a huge red falling line and a giant magenta Shadow looming over the hero
export const ThumbWealthC: React.FC = () => (
  <NeonThumb bg="linear-gradient(180deg,#1A0208,#33050F 70%,#0A0105)">
    <Stars t={2} />
    <Floor />
    <Glow id="redglow" cx={1300} cy={500} r={700} color={RED} intensity={0.5} />
    <g transform="translate(0 -40)">
      <Chart pts={CRASH.slice(0, 9)} x={700} y={160} w={1180} h={640} prog={1} crashFrom={5} />
    </g>
    <g opacity={1}>
      <Character shadow x={1420} y={GROUND} t={0} scale={2.4} facing={-1} />
    </g>
    <Character x={760} y={GROUND} t={0} scale={0.95} pose="idle" brow={1} mouth={-0.6} mouthOpen={0.9} item="coin" facing={1} />
    <Big x={60} y={230} text="SELL" size={190} c="#FFFFFF" glow={RED} />
    <Big x={60} y={420} text="IT ALL?!" size={150} c={YE} glow={RED} />
  </NeonThumb>
);

// D — neon split: LEVEL 1 (cold blue, bills, worried) vs LEVEL 7 (gold penthouse, grinning)
export const ThumbWealthD: React.FC = () => (
  <NeonThumb bg="#07021A">
    <defs>
      <clipPath id="leftHalf">
        <polygon points={`0,0 990,0 930,${H} 0,${H}`} />
      </clipPath>
      <clipPath id="rightHalf">
        <polygon points={`990,0 ${W},0 ${W},${H} 930,${H}`} />
      </clipPath>
    </defs>
    <g clipPath="url(#leftHalf)">
      <rect width={W} height={H} fill="#030B1F" />
      <Stars t={1} />
      <Floor />
      <rect x={120} y={360} width={700} height={480} fill="#05010F" stroke={RED} strokeWidth={5} filter="url(#neon)" />
      <Bill x={260} y={520} s={1} rot={-10} />
      <Bill x={700} y={540} s={1} rot={12} />
      <Bill x={480} y={430} s={0.8} rot={4} />
      <Character x={470} y={GROUND} t={0} scale={1.1} brow={1} mouth={-0.6} mouthOpen={0.4} />
      <Big x={70} y={210} text="LEVEL 1" size={120} c="#9FD8FF" glow={CY} rot={-3} />
    </g>
    <g clipPath="url(#rightHalf)">
      <rect width={W} height={H} fill="#1A0533" />
      <Glow id="pent" cx={1450} cy={420} r={700} color={GOLD} intensity={0.7} />
      <Window x={1020} y={220} w={860} h={560} t={0} />
      <Moon x={1720} y={330} />
      <Floor />
      {Array.from({ length: 12 }, (_, i) => <Coin key={i} x={1080 + ((i * 151) % 760)} y={300 + ((i * 97) % 420)} r={26} spin={Math.cos(i * 1.7)} />)}
      <Character x={1450} y={GROUND} t={0} scale={1.1} brow={-0.4} mouth={0.9} item="coin" hands={[[1330, GROUND - 330], [1570, GROUND - 330]]} />
      <Big x={1030} y={210} text="LEVEL 7" size={120} c={GOLD} glow={GOLD} rot={-3} />
    </g>
    <line x1={990} y1={0} x2={930} y2={H} stroke="#111111" strokeWidth={22} />
  </NeonThumb>
);

// E — the "7 LEVELS" column template (the user's reference): one big expressive face per column,
// clothes and objects get richer from level 1 to 7; columns shade from red (broke) to blue (billionaire).
const COLS = ["#FF3B30", "#E0202A", "#C0161F", "#2450C8", "#2F6BE8", "#3F8CFA", "#5CB4FF"]; // reds (1–3) then blues (4–7), no pink/purple
const AMOUNTS = ["-$20K", "$1K", "$10K", "$100K", "$1M", "$10M", "$1B"];
const INK = "#04030C";
const L = CY; // glowing line colour
const sw = 6;

// the bust: shoulders + clothes that get richer
const Bust: React.FC<{ lv: number }> = ({ lv }) => {
  const shirt = ["#8A1E1E", "#6A1218", "#4A0A10", "#0E2A78", "#0C2262", "#0A1A4E", "#08143C"][lv]; // reds (1–3) then blues (4–7), darker than the column
  return (
    <g>
      <path d="M -134 520 L -132 230 Q -128 150 -60 128 L 60 128 Q 128 150 132 230 L 134 520 Z" fill={shirt} stroke={L} strokeWidth={sw} filter="url(#neon)" />
      {lv === 0 ? (
        <g stroke={L} strokeWidth={4} fill="none">
          {/* ragged shirt: rips + a patch */}
          <path d="M -70 200 l 14 -18 l 10 20 l 12 -16" />
          <rect x={30} y={175} width={42} height={34} fill="#C0392B" />
          <path d="M 34 180 l 34 0 M 34 204 l 34 0" strokeDasharray="5 5" />
        </g>
      ) : null}
      {lv === 1 ? <path d="M -34 128 Q 0 160 34 128" stroke={L} strokeWidth={5} fill="none" /> : null}
      {lv === 2 ? (
        <g stroke={L} strokeWidth={5} fill="none">
          {/* hoodie: hood edge + strings */}
          <path d="M -70 132 Q 0 190 70 132" />
          <path d="M -20 160 L -24 210 M 20 160 L 24 210" />
        </g>
      ) : null}
      {lv === 3 ? (
        <g stroke={L} strokeWidth={5} fill="none">
          {/* collared shirt */}
          <path d="M -40 128 L 0 172 L 40 128 M -40 128 L -20 160 M 40 128 L 20 160" />
          {[190, 220, 250].map((y) => <circle key={y} cx={0} cy={y} r={4} fill={L} />)}
        </g>
      ) : null}
      {lv === 4 ? (
        <g stroke={L} strokeWidth={5} fill="none">
          {/* blazer over a tee */}
          <path d="M -60 132 L -18 260 M 60 132 L 18 260" />
          <path d="M -60 132 L -36 190 L -50 200 M 60 132 L 36 190 L 50 200" />
        </g>
      ) : null}
      {lv >= 5 ? (
        <g>
          {/* suit, white shirt, tie (gold at level 7) */}
          <path d="M -46 128 L 0 200 L 46 128 Z" fill="#E9F8FF" />
          <path d="M -9 140 L 9 140 L 14 240 L 0 258 L -14 240 Z" fill={lv === 6 ? GOLD : RED} stroke={INK} strokeWidth={3} />
          <path d="M -60 132 L -10 230 M 60 132 L 10 230" stroke={L} strokeWidth={5} fill="none" />
          {lv === 6 ? <path d="M -70 140 Q 0 230 70 140" stroke={GOLD} strokeWidth={7} fill="none" strokeDasharray="10 6" filter="url(#neon)" /> : null}
        </g>
      ) : null}
    </g>
  );
};

// a big expressive face, centred at 0,0, radius 125
const Face: React.FC<{ lv: number }> = ({ lv }) => {
  const R = 125;
  const eyeY = -10;
  const ex = 44;
  const eye = (x: number) => {
    if (lv === 0) return <path d={`M ${x - 22} ${eyeY} Q ${x} ${eyeY - 16} ${x + 22} ${eyeY}`} stroke={L} strokeWidth={8} fill="none" strokeLinecap="round" />; // squeezed shut (crying)
    if (lv === 5) return null; // sunglasses
    if (lv === 6)
      return (
        <text x={x} y={eyeY + 22} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={66} fill={GOLD} filter="url(#neon)">$</text>
      ); // money eyes
    const r = lv === 1 ? 24 : lv === 4 ? 22 : 18;
    const pr = lv === 1 ? 7 : lv === 4 ? 13 : 10;
    return (
      <g>
        <circle cx={x} cy={eyeY} r={r} fill="#E9F8FF" stroke={L} strokeWidth={4} />
        <circle cx={x + (lv === 2 ? 6 : 0)} cy={eyeY + (lv === 2 ? -4 : 2)} r={pr} fill={INK} />
        <circle cx={x + (lv === 2 ? 9 : 3)} cy={eyeY - 2} r={3} fill="#FFFFFF" />
      </g>
    );
  };
  // eyebrows: [left, right] as [inner y, outer y]
  const brows: [number, number, number, number][] = [
    [-62, -42, -62, -42], // L1: worried (inner up)
    [-66, -50, -66, -50], // L2: worried
    [-52, -52, -70, -48], // L3: one raised (unsure)
    [-50, -54, -50, -54], // L4: relaxed
    [-62, -66, -62, -66], // L5: excited, raised
    [-44, -60, -44, -60], // L6: smug (above shades)
    [-70, -74, -70, -74], // L7: thrilled
  ];
  const [li, lo, ri, ro] = brows[lv];
  const mouth = [
    "M -48 70 Q -24 40 0 52 Q 24 40 48 70 Q 0 58 -48 70 Z", // L1 wobbly open frown
    "M -40 62 q 10 -10 20 0 q 10 10 20 0 q 10 -10 20 0 q 10 10 20 0", // L2 wavy nervous
    "M -26 60 L 26 54", // L3 flat, unsure
    "M -40 48 Q 0 78 40 48", // L4 content smile
    "M -54 40 Q 0 112 54 40 Z", // L5 big open smile
    "M -30 56 Q 14 72 46 42", // L6 smirk
    "M -70 30 Q 0 140 70 30 Z", // L7 huge laughing grin
  ][lv];
  const filled = lv === 0 || lv === 4 || lv === 6;
  return (
    <g>
      <circle r={R} fill={INK} stroke={L} strokeWidth={sw} filter="url(#neon)" />
      {eye(-ex)}
      {eye(ex)}
      <path d={`M ${-ex - 26} ${lo} L ${-ex + 22} ${li}`} stroke={L} strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${ex + 26} ${ro} L ${ex - 22} ${ri}`} stroke={L} strokeWidth={10} strokeLinecap="round" />
      <path d={mouth} stroke={L} strokeWidth={7} fill={filled ? "#3A0A1E" : "none"} strokeLinecap="round" strokeLinejoin="round" />
      {lv === 6 ? <path d="M -60 38 L 60 38 L 56 56 L -56 56 Z" fill="#FFFFFF" /> : null}
      {lv === 4 ? <path d="M -46 46 L 46 46 L 42 60 L -42 60 Z" fill="#FFFFFF" /> : null}
      {lv === 0 ? (
        <g fill="#7FD8FF" opacity={0.95}>
          {/* tears streaming */}
          <path d="M -60 6 Q -66 50 -58 110 Q -50 112 -50 104 Q -54 50 -50 8 Z" />
          <path d="M 60 6 Q 66 50 58 110 Q 50 112 50 104 Q 54 50 50 8 Z" />
          <circle cx={-62} cy={124} r={8} />
          <circle cx={64} cy={130} r={7} />
        </g>
      ) : null}
      {lv === 1 ? (
        <g fill="#7FD8FF">
          <path d="M 98 -70 q 14 22 0 34 q -14 -12 0 -34 Z" />
          <path d="M -104 -40 q 10 16 0 26 q -10 -10 0 -26 Z" />
        </g>
      ) : null}
      {lv === 5 ? (
        <g>
          {/* gold sunglasses */}
          <path d="M -90 -30 L 90 -30 L 82 -20 L 72 18 Q 44 30 16 14 L 8 -14 L -8 -14 L -16 14 Q -44 30 -72 18 L -82 -20 Z" fill={INK} stroke={GOLD} strokeWidth={6} filter="url(#neon)" />
          <path d="M -62 -18 L -40 -18" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />
          <path d="M 26 -18 L 48 -18" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />
        </g>
      ) : null}
      {lv === 6 ? (
        <g filter="url(#neon)">
          {/* crown */}
          <path d="M -86 -104 L -96 -178 L -48 -136 L 0 -196 L 48 -136 L 96 -178 L 86 -104 Z" fill={GOLD} stroke="#7A4A00" strokeWidth={5} />
          <circle cx={0} cy={-136} r={10} fill={MAGENTA} />
          <circle cx={-52} cy={-120} r={7} fill={CY} />
          <circle cx={52} cy={-120} r={7} fill={CY} />
        </g>
      ) : null}
    </g>
  );
};

// small neon props that show the climb
const GroceryBag: React.FC = () => (
  <g filter="url(#neon)">
    <path d="M -46 -60 L 46 -60 L 38 40 L -38 40 Z" fill="#2A1A0A" stroke={YE} strokeWidth={5} />
    <circle cx={-14} cy={-72} r={16} fill="none" stroke={LIME} strokeWidth={5} />
    <path d="M 14 -60 L 26 -108 M 22 -60 L 40 -100" stroke={LIME} strokeWidth={6} />
  </g>
);
const Burger: React.FC = () => (
  <g filter="url(#neon)">
    <ellipse cx={0} cy={30} rx={70} ry={14} fill={INK} stroke={CY} strokeWidth={4} />
    <path d="M -46 0 Q 0 -60 46 0 Z" fill="#B8761E" stroke={YE} strokeWidth={4} />
    <rect x={-50} y={0} width={100} height={10} fill={LIME} />
    <rect x={-48} y={10} width={96} height={12} rx={5} fill="#6B2A12" />
    <rect x={-46} y={22} width={92} height={8} rx={4} fill="#B8761E" />
  </g>
);
const Plane: React.FC = () => (
  <g filter="url(#neon)" transform="rotate(-14)">
    <path d="M -80 0 Q -80 -12 -60 -12 L 70 -12 Q 90 -12 96 0 Q 90 12 70 12 L -60 12 Q -80 12 -80 0 Z" fill={INK} stroke={CY} strokeWidth={4} />
    <path d="M -10 -10 L 20 -56 L 34 -56 L 24 -10 Z M -10 10 L 20 56 L 34 56 L 24 10 Z M -70 -10 L -86 -36 L -72 -36 L -56 -10 Z" fill={INK} stroke={CY} strokeWidth={4} />
  </g>
);
const Mansion: React.FC = () => (
  <g filter="url(#neon)">
    <path d="M -90 60 L -90 -20 L 0 -80 L 90 -20 L 90 60 Z" fill={INK} stroke={CY} strokeWidth={4} />
    {[-55, -15, 25, 55].map((x, i) => <rect key={i} x={x - 12} y={-6} width={24} height={26} fill={YE} fillOpacity={0.5} stroke={YE} strokeWidth={3} />)}
    <rect x={-14} y={26} width={28} height={34} fill={YE} fillOpacity={0.3} stroke={YE} strokeWidth={3} />
  </g>
);
const SportsCar: React.FC = () => (
  <g filter="url(#neon)">
    <path d="M -90 10 L -80 -14 L -30 -22 L 0 -40 L 50 -40 L 80 -14 L 96 -8 L 96 10 Z" fill={INK} stroke={RED} strokeWidth={5} />
    <circle cx={-52} cy={12} r={16} fill={INK} stroke={RED} strokeWidth={5} />
    <circle cx={60} cy={12} r={16} fill={INK} stroke={RED} strokeWidth={5} />
  </g>
);
const GoldBars: React.FC = () => (
  <g filter="url(#neon)">
    {[[-46, 0], [0, 0], [46, 0], [-23, -30], [23, -30], [0, -60]].map(([x, y], i) => (
      <path key={i} d={`M ${x - 22} ${y + 14} L ${x - 16} ${y - 14} L ${x + 16} ${y - 14} L ${x + 22} ${y + 14} Z`} fill={GOLD} stroke="#7A4A00" strokeWidth={3} />
    ))}
  </g>
);
const CashStack: React.FC<{ n?: number }> = ({ n = 3 }) => (
  <g filter="url(#neon)">
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(i % 2) * 8} ${-i * 14})`}>
        <rect x={-46} y={-10} width={92} height={22} rx={3} fill="#0E3A1A" stroke={LIME} strokeWidth={4} />
        <circle cx={0} cy={1} r={6} fill="none" stroke={LIME} strokeWidth={3} />
      </g>
    ))}
  </g>
);
const Jar: React.FC = () => (
  <g filter="url(#neon)">
    <path d="M -36 -56 L 36 -56 L 36 40 Q 36 52 24 52 L -24 52 Q -36 52 -36 40 Z" fill={INK} stroke={GOLD} strokeWidth={5} />
    <rect x={-32} y={20} width={64} height={28} fill={GOLD} opacity={0.45} />
  </g>
);
const LIME = "#7CFF4F";
const MAGENTA = "#FF3DF2";

export const ThumbWealthE: React.FC = () => {
  const cw = W / 7;
  const headY = 600;
  return (
    <NeonThumb bg="#000">
      <defs>
        <linearGradient id="colShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.12} />
          <stop offset="0.6" stopColor="#000000" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.4} />
        </linearGradient>
        {COLS.map((_, i) => (
          <clipPath key={i} id={`col${i}`}>
            <rect x={i * cw} y={0} width={cw + 1} height={H} />
          </clipPath>
        ))}
      </defs>
      {COLS.map((c, i) => {
        const x = i * cw;
        const mid = x + cw / 2;
        return (
          <g key={i} clipPath={`url(#col${i})`}>
            <rect x={x} y={0} width={cw + 1} height={H} fill={c} />
            <rect x={x} y={0} width={cw + 1} height={H} fill="url(#colShade)" />
            {/* background objects (behind the head) */}
            {i === 4 ? <g transform={`translate(${mid + 60} ${420}) scale(0.9)`}><Plane /></g> : null}
            {i === 5 ? <g transform={`translate(${mid} ${440}) scale(1.2)`}><Mansion /></g> : null}
            {i === 6 ? (
              <>
                <Glow id="lvl7" cx={mid} cy={600} r={300} color={GOLD} intensity={0.9} />
                {Array.from({ length: 9 }, (_, k) => (
                  <g key={k} transform={`translate(${x + 20 + ((k * 61) % (cw - 40))} ${400 + ((k * 97) % 520)}) rotate(${(k * 37) % 60 - 30}) scale(0.5)`}>
                    <CashStack n={1} />
                  </g>
                ))}
              </>
            ) : null}
            {i === 0 ? (
              <>
                <Bill x={mid - 80} y={440} s={0.55} rot={-18} />
                <Bill x={mid + 84} y={430} s={0.5} rot={14} />
              </>
            ) : null}
            <text x={mid} y={210} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={200} fill="#0A0A0A">{i + 1}</text>
            <text x={mid} y={290} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={62} fill="#0A0A0A">LEVEL</text>
            <text x={mid} y={360} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={52} fill="#FFFFFF" stroke="#0A0A0A" strokeWidth={10} paintOrder="stroke">{AMOUNTS[i]}</text>
            <g transform={`translate(${mid} ${headY})`}>
              <Bust lv={i} />
              <Face lv={i} />
            </g>
            {/* foreground objects (held / in front) */}
            {i === 0 ? <><Bill x={mid + 60} y={980} s={0.55} rot={10} amount="" /><Bill x={mid - 50} y={1000} s={0.5} rot={-12} /></> : null}
            {i === 1 ? <g transform={`translate(${mid + 78} ${960}) scale(0.9)`}><Jar /></g> : null}
            {i === 2 ? <g transform={`translate(${mid + 74} ${980}) scale(0.9)`}><GroceryBag /></g> : null}
            {i === 3 ? <g transform={`translate(${mid + 60} ${990}) scale(0.85)`}><Burger /></g> : null}
            {i === 4 ? <g transform={`translate(${mid + 64} ${1000}) scale(0.9)`}><CashStack n={3} /></g> : null}
            {i === 5 ? <g transform={`translate(${mid + 40} ${1010}) scale(0.95)`}><SportsCar /></g> : null}
            {i === 6 ? <g transform={`translate(${mid - 40} ${1010}) scale(0.95)`}><GoldBars /></g> : null}
          </g>
        );
      })}
      {COLS.slice(1).map((_, i) => <line key={i} x1={(i + 1) * cw} y1={0} x2={(i + 1) * cw} y2={H} stroke="#0A0A0A" strokeWidth={4} opacity={0.5} />)}
    </NeonThumb>
  );
};
