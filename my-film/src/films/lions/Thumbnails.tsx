// YouTube thumbnail for "What If You Were Raised by Lions?" (1280x720 still).
// Single-scene style: the boy zoomed in and shocked at night, fierce roaring lions on both sides,
// hunters' torches glowing behind, and his red bead anklet glinting.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow, Lion, Torch } from "../../components/Scenery";
import { Burst, FrontFace, HookText, Thumb } from "../../components/Thumb";

export const ThumbLionsSingle: React.FC = () => {
  const t = useT();
  const s = 2.9;
  const cx = 1000;
  const cy = 560;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 55% 45%, #FFB347 0%, #E0662B 30%, #7A2416 62%, #1C0B0A 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Burst cx={cx} cy={cy} color="#FFE14D" opacity={0.2} />
        {/* hunters' torches on the horizon */}
        {Array.from({ length: 7 }, (_, i) => (
          <Torch key={i} x={560 + i * 150} y={1000 - (i % 2) * 30} t={t + i * 5} s={0.7} id={`tt${i}`} />
        ))}
        <Glow id="th-l1" cx={1560} cy={620} r={480} color="#FF3B1F" intensity={0.55} />
        <Glow id="th-l2" cx={330} cy={760} r={380} color="#FF3B1F" intensity={0.5} />
        {/* the male, roaring behind him on the right */}
        <g filter="url(#sticker)">
          <Lion x={1960} floor={1260} t={t} s={2.5} facing={-1} mane fierce roar={1} eyesGlow />
        </g>
        {/* the boy, zoomed right in */}
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={1} item="anklet" hands={[[cx - 290, cy - 40], [cx + 280, cy - 20]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
        {/* lioness snarling close on the left */}
        <g filter="url(#sticker)">
          <Lion x={-60} floor={1300} t={t} s={2.3} facing={1} fierce roar={0.7} eyesGlow />
        </g>
      </svg>
      <HookText top="RAISED BY" bottom="LIONS" size={200} />
    </Thumb>
  );
};
