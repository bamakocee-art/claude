// Three YouTube thumbnails for "I Sank to the Bottom of the Mariana Trench… Then the Power Went Out"
// (1280x720 stills) for Test & Compare. New colour scheme: pitch black with electric blue + pink glow.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { DeepAngler, Defs, Glow, Lanternfish, MiniSub } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";
import { Sub } from "./Abyss";

const BG = "radial-gradient(circle at 60% 55%, #0E2140 0%, #050912 55%, #000000 100%)";
const CYAN = "#5FE8FF";
const PINK = "#FF4FB4";

// A — a giant anglerfish fills the frame; the tiny sub shines its torch at it
export const ThumbAbyssA: React.FC = () => {
  const t = 0;
  useT();
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Glow id="taa" cx={1150} cy={620} r={900} color={CYAN} intensity={0.35} />
        <Glow id="tab" cx={1500} cy={900} r={500} color={PINK} intensity={0.35} />
        <g filter="url(#sticker)">
          <DeepAngler x={1360} y={660} t={t} s={2.1} mouth={1} glow={1} eye={1} />
        </g>
        <g filter="url(#sticker)">
          <Sub t={t} x={330} y={800} s={0.75} lamps={1} brow={1} mouth={-0.6} mouthOpen={0.9} torch={1} />
        </g>
      </svg>
      <HookText top="11 KM" bottom="DOWN" size={200} />
    </Thumb>
  );
};

// B — close-up: the boy pressed to cracked glass in the dark, lit by his head torch, POWER 0%
export const ThumbAbyssB: React.FC = () => {
  const t = 0;
  useT();
  const cx = 1240;
  const cy = 560;
  const s = 2.4;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "#000" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Glow id="tbb" cx={cx} cy={cy - 40} r={620} color="#FFF3B0" intensity={0.55} />
        <circle cx={cx} cy={cy + 40} r={560} fill="#1B2A36" opacity={0.85} />
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={1} item="headlamp" hands={[[cx - 330, cy - 120], [cx + 330, cy - 160]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" coverTop={-40} />
        {/* the glass ring + cracks */}
        <circle cx={cx} cy={cy + 40} r={560} fill="#BFE6F2" opacity={0.12} />
        <circle cx={cx} cy={cy + 40} r={560} fill="none" stroke="#E0A33A" strokeWidth={46} />
        <path d={`M ${cx + 180} ${cy - 330} l 90 -60 l 40 -90 M ${cx + 180} ${cy - 330} l 130 40 l 90 -20 M ${cx + 180} ${cy - 330} l -40 140 l 30 90 M ${cx + 180} ${cy - 330} l -110 -40`} stroke="#FFFFFF" strokeWidth={7} fill="none" />
        {/* power readout */}
        <g filter="url(#sticker)" transform="rotate(-6 380 830)">
          <rect x={120} y={730} width={520} height={190} rx={18} fill="#1A1A1A" stroke="#2A2A2A" strokeWidth={8} />
          <text x={380} y={860} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={120} fill={PINK}>
            POWER 0%
          </text>
        </g>
        <Glow id="tbp" cx={380} cy={830} r={300} color={PINK} intensity={0.5} />
      </svg>
      <HookText top="NO POWER" bottom="6 HRS AIR" size={150} />
    </Thumb>
  );
};

// C — Mount Everest standing on the sea floor: its peak is still far under the waves. The tiny sub sits at the bottom.
export const ThumbAbyssC: React.FC = () => {
  const t = 0;
  useT();
  const floor = 1010;
  const surf = 170;
  const peak = floor - ((floor - surf) * 8849) / 10935;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #F2C88A 0%, #F2C88A 15.5%, #5FA7C9 15.8%, #123150 35%, #050912 70%, #000 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        {/* tiny ship on the surface */}
        <g filter="url(#sticker)">
          <path d={`M 1380 ${surf - 28} L 1560 ${surf - 28} L 1540 ${surf} L 1400 ${surf} Z`} fill="#ECE5D6" stroke="#2A2A2A" strokeWidth={4} />
          <rect x={1420} y={surf - 60} width={50} height={32} fill="#ECE5D6" stroke="#2A2A2A" strokeWidth={4} />
        </g>
        {/* Everest */}
        <g filter="url(#sticker)">
          <path d={`M 560 ${floor} L 1060 ${peak} L 1560 ${floor} Z`} fill="#6E7884" stroke="#2A2A2A" strokeWidth={6} />
          <path d={`M 940 ${peak + 160} L 1060 ${peak} L 1180 ${peak + 160} L 1120 ${peak + 130} L 1060 ${peak + 175} L 1000 ${peak + 130} Z`} fill="#F7F7F7" stroke="#2A2A2A" strokeWidth={4} />
        </g>
        <text x={1060} y={peak + 330} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={64} fill="#F7F7F7" stroke="#000" strokeWidth={8} paintOrder="stroke">
          EVEREST
        </text>
        {/* the gap above the peak */}
        <line x1={1060} y1={surf + 10} x2={1060} y2={peak - 20} stroke="#FFE14D" strokeWidth={6} strokeDasharray="18 12" />
        <text x={1090} y={(surf + peak) / 2 + 20} fontFamily="Caveat" fontWeight={700} fontSize={64} fill="#FFE14D" stroke="#000" strokeWidth={8} paintOrder="stroke">
          +2 km of water
        </text>
        <rect x={0} y={floor} width={1920} height={80} fill="#3E3C39" />
        {Array.from({ length: 6 }, (_, i) => (
          <Lanternfish key={i} x={200 + i * 70} y={620 + (i % 2) * 70} t={i * 7} s={1.2} />
        ))}
        <Glow id="tcp" cx={1730} cy={940} r={260} color={PINK} intensity={0.8} />
        <g filter="url(#sticker)">
          <MiniSub x={1730} y={915} t={t} s={0.36} part="back" />
          <MiniSub x={1730} y={915} t={t} s={0.36} part="front" lamps={0} />
        </g>
        <circle cx={1730} cy={930} r={120} fill="none" stroke="#FFE14D" strokeWidth={10} strokeDasharray="26 16" />
      </svg>
      <HookText top="DEEPER THAN" bottom="EVEREST" size={150} />
    </Thumb>
  );
};
