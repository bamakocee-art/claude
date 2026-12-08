// YouTube thumbnail for "What If You Were Raised by Wolves in the Arctic?" (1280x720 still).
// Single-scene style: the boy zoomed in, shocked, in the Arctic night; Luna's red collar teased by the arrow.
// The bottom-right corner is kept clear for YouTube's duration badge.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow, Wolf } from "../../components/Scenery";
import { Arrow, Burst, FrontFace, HookText, Thumb } from "../../components/Thumb";

export const ThumbWolvesSingle: React.FC = () => {
  const t = useT();
  const s = 3.0;
  const cx = 1170;
  const cy = 610;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 60% 35%, #3A4FB0 0%, #1E2A70 38%, #0E1440 68%, #05081E 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        {/* stars */}
        {Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={(i * 397) % 1920} cy={(i * 211) % 700} r={2 + (i % 3)} fill="#FFFFFF" opacity={0.7} />
        ))}
        {/* aurora */}
        <Glow id="th-aurora" cx={1100} cy={200} r={800} color="#59E0A0" intensity={0.55} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M -100 ${240 + i * 60} Q 600 ${80 + i * 50} 1100 ${230 + i * 30} T 2050 ${150 + i * 70}`} stroke={i === 1 ? "#9A7CFF" : "#59E0A0"} strokeWidth={46 - i * 8} fill="none" opacity={0.55} strokeLinecap="round" filter="url(#glowWhite)" />
        ))}
        <Burst cx={cx} cy={cy} color="#7FA0FF" opacity={0.22} />
        {/* snow ground */}
        <path d="M 0 900 Q 600 860 1920 910 L 1920 1080 L 0 1080 Z" fill="#EEF3F7" stroke="#0B0B14" strokeWidth={6} />

        {/* wild white wolves closing in: snarling, hackles up, eyes glowing, breath steaming */}
        <Glow id="th-eyesR" cx={1600} cy={560} r={260} color="#FFB020" intensity={0.45} />
        <Glow id="th-eyesL" cx={720} cy={560} r={220} color="#FFB020" intensity={0.4} />
        <Wolf x={1770} floor={830} t={t} s={1.5} facing={-1} snarl mouthOpen={0.8} earsFlat headDown={0.25} />
        <Wolf x={560} floor={800} t={t} s={1.2} facing={1} snarl mouthOpen={0.7} earsFlat headDown={0.25} />
        {[
          [1490, 610, 1],
          [830, 580, -1],
        ].map(([bx, by, dir], i) => (
          <g key={i} opacity={0.7}>
            {[0, 1, 2].map((j) => (
              <circle key={j} cx={bx + dir * (-20 - j * 34)} cy={by - j * 22} r={16 + j * 10} fill="#FFFFFF" />
            ))}
          </g>
        ))}

        {/* the boy, zoomed right in */}
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={1} hands={[[cx - 280, cy + 60], [cx + 280, cy + 50]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />

        {/* Luna, close in front: grey, with the faded red collar */}
        <g filter="url(#sticker)">
          <Wolf x={300} floor={1210} t={t} s={2.3} facing={1} fill="#B9B6B0" collar snarl mouthOpen={0.5} earsFlat />
        </g>
        <circle cx={300 + 98 * 2.3} cy={1210 - 152 * 2.3} r={95} fill="none" stroke="#FFE14D" strokeWidth={9} strokeDasharray="22 14" />

        <Arrow from={[170, 540]} to={[430, 800]} width={34} />
      </svg>
      <HookText top="RAISED BY" bottom="WOLVES" size={200} />
    </Thumb>
  );
};
