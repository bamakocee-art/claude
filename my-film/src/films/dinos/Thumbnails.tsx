// YouTube thumbnail for "What If You Were Raised by Dinosaurs?" (1280x720 still).
// Single-scene style: the boy zoomed in and shocked in his red cap, a roaring T. rex lunging in,
// the feathered Anzu mother shielding him, and the asteroid burning across an orange sky.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Anzu, Defs, Glow, TRex } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";

export const ThumbDinosSingle: React.FC = () => {
  const t = useT();
  const s = 2.3;
  const cx = 930;
  const cy = 600;
  const footY = cy + 212 * s;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #3A0F1A 0%, #B8361E 45%, #F08A3A 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        {/* the asteroid */}
        <Glow id="th-rock" cx={1180} cy={170} r={420} color="#FFD27A" intensity={0.9} />
        <path d="M 1180 170 L 1700 -120" stroke="#FFD27A" strokeWidth={60} strokeLinecap="round" opacity={0.6} />
        <circle cx={1180} cy={170} r={46} fill="#FFF6D8" />
        {/* jungle silhouettes */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M ${i * 300 - 60} 1080 L ${i * 300 + 40} ${560 + (i % 3) * 60} L ${i * 300 + 140} 1080 Z`} fill="#2A1014" opacity={0.55} />
        ))}
        <g filter="url(#sticker)">
          <TRex x={2060} floor={1400} t={t} s={1.55} facing={-1} roar={1} lean={0.6} eyesGlow />
        </g>
        <g filter="url(#sticker)">
          <Anzu x={170} floor={1120} t={t} s={1.6} facing={1} pose="stand" flap={1} beak={0.8} fierce />
        </g>
        <g filter="url(#sticker)">
          <Character x={cx} y={footY} t={t} scale={s} facing={1} item="cap" hands={[[cx - 280, cy - 80], [cx + 280, cy - 80]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
      </svg>
      <HookText top="RAISED BY" bottom="DINOSAURS" size={160} />
    </Thumb>
  );
};
