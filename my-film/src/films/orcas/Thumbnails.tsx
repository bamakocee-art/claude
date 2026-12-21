// Three YouTube thumbnails for "I Was Raised by Orcas for 7 Years… They Had a Plan" (1280x720 stills),
// made for YouTube Studio's Test & Compare. Growth rules: the orca is HUGE, the boy is smaller and in
// danger, the text is never the title, a new colour scheme (deep ocean teal), no arrows.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow, KillerWhale, Salmon } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";

const INK = "#1E1E1E";
const Spray: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g>
    {Array.from({ length: 16 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      const a = -Math.PI / 2 + side * (0.9 + 0.5 * ((i * 7) % 8) / 8);
      const r = (260 + (i % 4) * 60) * s;
      return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.8} r={(16 + (i % 3) * 8) * s} fill="#F6F2E8" stroke={INK} strokeWidth={3} />;
    })}
  </g>
);
const Waves: React.FC<{ y: number; color: string }> = ({ y, color }) => (
  <g>
    <path d={`M -40 ${y} ${Array.from({ length: 14 }, (_, i) => `q 75 ${i % 2 ? 26 : -26} 150 0`).join(" ")} L 2000 1120 L -40 1120 Z`} fill={color} stroke={INK} strokeWidth={5} />
    <path d={`M -40 ${y} ${Array.from({ length: 14 }, (_, i) => `q 75 ${i % 2 ? 26 : -26} 150 0`).join(" ")}`} stroke="#F6F2E8" strokeWidth={6} fill="none" opacity={0.8} />
  </g>
);
const Rock: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <path d={`M ${x - 220 * s} ${y + 200 * s} L ${x - 170 * s} ${y + 20 * s} Q ${x - 100 * s} ${y - 20 * s} ${x} ${y} Q ${x + 140 * s} ${y - 10 * s} ${x + 210 * s} ${y + 60 * s} L ${x + 250 * s} ${y + 200 * s} Z`} fill="#8A877F" stroke={INK} strokeWidth={5} />
);

// A — a giant orca exploding out of the sea, jaws open, the boy tiny on his rock
export const ThumbOrcasA: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #0C2A33 0%, #155563 55%, #1E7A85 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Glow id="tha-sky" cx={1300} cy={420} r={700} color="#7FE0E6" intensity={0.35} />
        <Waves y={830} color="#0F3C47" />
        <Spray x={1300} y={880} s={1.2} />
        <g filter="url(#sticker)">
          <KillerWhale x={1380} y={640} t={6} s={3.4} facing={-1} rot={-30} mouth={1} fin={150} tail={0} eyeGlow fierce />
        </g>
        <Rock x={330} y={800} s={1.1} />
        <g filter="url(#sticker)">
          <Character x={330} y={800} t={t} scale={1.35} facing={-1} item="whistle" pose="run" walkPhase={1.2} brow={1} mouth={-0.6} mouthOpen={1} headRot={-20} />
        </g>
      </svg>
      <HookText top="7 YEARS" bottom="AT SEA" size={175} />
    </Thumb>
  );
};

// B — split view: the boy floating at the surface, a gigantic orca shadow rising right under him
export const ThumbOrcasB: React.FC = () => {
  const t = useT();
  const wl = 520;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #8FB7C2 0%, #C9DEE2 48%, #0B2230 48.2%, #061620 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        {[260, 760, 1260, 1700].map((rx) => (
          <path key={rx} d={`M ${rx - 50} ${wl} L ${rx + 50} ${wl} L ${rx + 220} 1080 L ${rx + 80} 1080 Z`} fill="#BFE6EA" opacity={0.08} />
        ))}
        <g opacity={0.95}>
          <KillerWhale x={1040} y={880} t={4} s={4.6} facing={1} rot={-14} mouth={0.55} fin={130} tail={0} eyeGlow fierce />
        </g>
        <Glow id="thb-eye" cx={1690} cy={640} r={160} color="#FFE14D" intensity={0.6} />
        <path d={`M -40 ${wl} ${Array.from({ length: 14 }, (_, i) => `q 75 ${i % 2 ? 14 : -14} 150 0`).join(" ")}`} stroke="#F6F2E8" strokeWidth={7} fill="none" />
        <g filter="url(#sticker)">
          <Character x={760} y={620} t={t} scale={1.5} facing={1} item="whistle" pose="jump" brow={1} mouth={-0.6} mouthOpen={0.9} />
        </g>
        <rect x={-40} y={wl + 6} width={2000} height={140} fill="#0B2230" opacity={0.55} />
        <circle cx={1690} cy={640} r={120} fill="none" stroke="#FFE14D" strokeWidth={10} strokeDasharray="26 18" />
      </svg>
      <HookText top="IT CHOSE" bottom="HIM" size={180} />
    </Thumb>
  );
};

// C — close-up: the boy grinning with his red whistle, the grandmother's huge head offering him a fish
export const ThumbOrcasC: React.FC = () => {
  const t = useT();
  const s = 2.2;
  const cx = 560;
  const cy = 600;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #F2A65A 0%, #E0734A 40%, #1F5E6A 72%, #0F3540 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Glow id="thc-sun" cx={300} cy={240} r={420} color="#FFE3A0" intensity={0.7} />
        <Waves y={860} color="#14495A" />
        <g filter="url(#sticker)">
          <KillerWhale x={1620} y={720} t={2} s={4.4} facing={-1} rot={-24} mouth={0.75} fin={150} notch tail={0} />
        </g>
        <g filter="url(#sticker)">
          <Salmon x={1010} y={505} t={3} s={3.2} rot={-18} facing={1} />
        </g>
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={1} item="whistle" hands={[[cx - 250, cy + 60], [cx + 300, cy - 40]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="grin" />
        <circle cx={1010} cy={505} r={190} fill="none" stroke="#FFE14D" strokeWidth={10} strokeDasharray="26 18" />
      </svg>
      <HookText top="WHY THE" bottom="FISH?" size={180} />
    </Thumb>
  );
};
