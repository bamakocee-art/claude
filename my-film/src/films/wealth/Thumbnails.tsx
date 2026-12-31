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

// E — the "7 LEVELS" column template (the user's reference), our own hero in every column,
// columns shading from red (level 1, broke) through magenta/purple to blue (level 7, billionaire).
const COLS = ["#FF2A3D", "#F0245E", "#D9258A", "#B52BB0", "#8634C9", "#5A4BE0", "#2F6BFF"];
const AMOUNTS = ["-$20K", "$1K", "$10K", "$100K", "$1M", "$10M", "$1B"];
export const ThumbWealthE: React.FC = () => {
  const cw = W / 7;
  return (
    <NeonThumb bg="#000">
      {COLS.map((c, i) => {
        const x = i * cw;
        const mid = x + cw / 2;
        const happy = i / 6;
        return (
          <g key={i}>
            <rect x={x} y={0} width={cw + 1} height={H} fill={c} />
            <rect x={x} y={0} width={cw + 1} height={H} fill="url(#colShade)" />
            {i === 6 ? <Glow id="lvl7" cx={mid} cy={620} r={190} color={GOLD} intensity={0.85} /> : null}
            {i === 0 ? <><Bill x={mid - 70} y={520} s={0.55} rot={-14} /><Bill x={mid + 80} y={470} s={0.5} rot={12} /></> : null}
            {i === 6 ? [0, 1, 2, 3, 4].map((k) => <Coin key={k} x={mid + (k % 2 ? 105 : -105)} y={600 + k * 55} r={20} spin={Math.cos(k * 1.4)} />) : null}
            <text x={mid} y={210} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={200} fill="#0A0A0A">{i + 1}</text>
            <text x={mid} y={290} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={62} fill="#0A0A0A">LEVEL</text>
            <text x={mid} y={360} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={52} fill="#FFFFFF" stroke="#0A0A0A" strokeWidth={10} paintOrder="stroke">{AMOUNTS[i]}</text>
            <Character
              x={mid}
              y={1000}
              t={0}
              scale={1.7}
              brow={1 - 1.6 * happy}
              mouth={i === 6 ? 1 : -0.6 + 1.4 * happy}
              mouthOpen={i === 0 ? 0.3 : 0}
              tired={0}
              item={i === 6 ? "crown" : i >= 1 ? "coin" : null}
              facing={1}
            />
          </g>
        );
      })}
      <defs>
        <linearGradient id="colShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.12} />
          <stop offset="0.6" stopColor="#000000" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.35} />
        </linearGradient>
      </defs>
      {COLS.slice(1).map((_, i) => <line key={i} x1={(i + 1) * cw} y1={0} x2={(i + 1) * cw} y2={H} stroke="#0A0A0A" strokeWidth={4} opacity={0.5} />)}
    </NeonThumb>
  );
};
