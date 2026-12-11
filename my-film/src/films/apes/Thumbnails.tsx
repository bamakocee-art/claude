// YouTube thumbnail for "What If You Were Raised by Apes in the Jungle?" (1280x720 still).
// Single-scene style: the boy zoomed in and shocked, a roaring silverback behind him,
// and the red arrow teasing the twist: his gorilla mother's ear tag (#7).
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow, Gorilla } from "../../components/Scenery";
import { Arrow, Burst, FrontFace, HookText, Thumb } from "../../components/Thumb";

const INK = "#0B0B14";

export const ThumbApesSingle: React.FC = () => {
  const t = useT();
  const s = 2.9;
  const cx = 1060;
  const cy = 600;
  // mother: sitting, facing right, close to camera on the left
  const ms = 2.1;
  const mx = 300;
  const mf = 1240;
  const tagX = mx + 8 * ms;
  const tagY = mf - 288 * ms;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 58% 40%, #B8F07A 0%, #4FB84A 38%, #1F6B34 72%, #0C3A1E 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Burst cx={cx} cy={cy} color="#FFFFFF" opacity={0.22} />
        {/* jungle leaves framing the top */}
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M ${i * 230 - 40} -20 Q ${i * 230 + 60} ${140 + (i % 3) * 30} ${i * 230 + 190} -10 Z`} fill="#3E9A45" stroke={INK} strokeWidth={6} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path key={`v${i}`} d={`M ${520 + i * 260} 0 Q ${540 + i * 260} 200 ${510 + i * 260} ${300 + (i % 2) * 90}`} stroke="#1F5A2A" strokeWidth={10} fill="none" strokeLinecap="round" />
        ))}

        {/* the silverback, roaring behind him */}
        <Glow id="th-roar" cx={1560} cy={560} r={460} color="#FF5A3C" intensity={0.6} />
        <Glow id="th-roar2" cx={360} cy={640} r={360} color="#FF5A3C" intensity={0.5} />
        <g filter="url(#sticker)">
          <Gorilla x={1620} floor={1420} t={t} s={2.15} facing={-1} pose="stand" silverback fierce roar={0.6} chestBeat={1} />
        </g>

        {/* the boy, zoomed right in */}
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={1} item="scarf" hands={[[cx - 290, cy - 40], [cx + 280, cy - 20]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />

        {/* his gorilla mother, close, with the ear tag */}
        <g filter="url(#sticker)">
          <Gorilla x={mx} floor={mf} t={t} s={ms} facing={1} pose="sit" tag fierce roar={0.3} />
        </g>
        <circle cx={tagX} cy={tagY} r={46} fill="none" stroke="#FFE14D" strokeWidth={9} strokeDasharray="20 12" />
        <text x={tagX + 10} y={tagY + 130} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={84} fill="#FFE14D" stroke={INK} strokeWidth={12} paintOrder="stroke">
          #7
        </text>
        <Arrow from={[90, 450]} to={[tagX - 48, tagY - 26]} width={34} />
      </svg>
      <HookText top="RAISED BY" bottom="APES" size={200} />
    </Thumb>
  );
};
