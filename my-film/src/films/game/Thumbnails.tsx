// YouTube thumbnail for "What If You Were Trapped Inside a Video Game for 100 Days?" (1280x720 still).
// Single-scene style: the hero zoomed in, shocked, on his last heart; the arrow teases the mysterious Player One.
// The bottom-right corner is kept clear for YouTube's duration badge.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, GameBlock, GameCoin } from "../../components/Scenery";
import { Arrow, Burst, FrontFace, HookText, Thumb } from "../../components/Thumb";

const INK = "#0B0B14";
const RED = "#E8283C";

const Heart: React.FC<{ x: number; y: number; s: number; broken?: boolean }> = ({ x, y, s, broken }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} filter={broken ? undefined : "url(#glowRed)"}>
    <path d="M 0 18 C -30 -4 -30 -26 -14 -28 C -6 -29 -1 -22 0 -16 C 1 -22 6 -29 14 -28 C 30 -26 30 -4 0 18 Z" fill={broken ? "#3A3550" : RED} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    {broken ? <path d="M 0 -16 l -5 10 l 8 6 l -6 12" stroke="#FFFFFF" strokeWidth={3} fill="none" /> : null}
  </g>
);

export const ThumbGameSingle: React.FC = () => {
  const t = useT();
  const s = 3.0;
  const cx = 1130;
  const cy = 600;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 58% 40%, #8FE0FF 0%, #3AA8F0 40%, #1C5FC0 75%, #0D2E78 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Burst cx={cx} cy={cy} color="#FFFFFF" opacity={0.25} />
        {/* blocky game world */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={i * 300 - 40} y={760 - (i % 3) * 90} width={260} height={400} fill="#5BC46A" stroke={INK} strokeWidth={6} />
        ))}
        {Array.from({ length: 25 }, (_, i) => (
          <GameBlock key={i} x={i * 80} y={1000} kind="ground" />
        ))}
        <GameBlock x={1560} y={300} kind="q" />
        <GameBlock x={1640} y={300} kind="brick" />
        <GameCoin x={1500} y={230} t={t} r={30} />
        <GameCoin x={1780} y={230} t={t} r={30} />

        {/* the hero, zoomed in, last heart */}
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={1} item="headband" hands={[[cx - 300, cy - 40], [cx + 290, cy - 30]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
        {/* the red headband, across his forehead */}
        <path d={`M ${cx - 50 * s} ${cy - 56 * s} Q ${cx} ${cy - 70 * s} ${cx + 50 * s} ${cy - 56 * s}`} stroke={INK} strokeWidth={22 * s} fill="none" strokeLinecap="round" />
        <path d={`M ${cx - 50 * s} ${cy - 56 * s} Q ${cx} ${cy - 70 * s} ${cx + 50 * s} ${cy - 56 * s}`} stroke="#D6455D" strokeWidth={17 * s} fill="none" strokeLinecap="round" />

        {/* lives: two gone, one left */}
        <g>
          <Heart x={1420} y={110} s={2.1} broken />
          <Heart x={1560} y={110} s={2.1} broken />
          <Heart x={1700} y={110} s={2.6} />
        </g>

        {/* Player One: mysterious, half in silhouette */}
        <g filter="url(#sticker)">
          <Character x={330} y={1060} t={t} scale={1.75} facing={1} tint="#7FB0E0" item="cap" brow={-0.4} mouth={0.6} />
        </g>
        <g transform="translate(330 470)">
          <rect x={-80} y={-70} width={160} height={92} rx={16} fill="#7FB0E0" stroke={INK} strokeWidth={6} />
          <text x={0} y={2} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={80} fill={INK}>
            P1 ?
          </text>
        </g>
        <Arrow from={[640, 520]} to={[470, 640]} width={34} />
      </svg>
      <HookText top="GAME" bottom="OVER?" size={190} />
    </Thumb>
  );
};
