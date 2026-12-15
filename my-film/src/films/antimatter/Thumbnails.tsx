// YouTube thumbnail for "What If Your Body Turned Into Antimatter?" (1280x720 still).
// Single-scene style: the boy zoomed in and shocked, floating in a glowing vacuum bubble,
// his body crackling with mirror-blue antimatter sparkles, his mum's hand pressed to the glass.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";

const ANTI = "#5FA8E8";
const MUM = "#C7A6E0";

const Spark: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <path d={`M ${x} ${y - r} L ${x + r * 0.25} ${y - r * 0.25} L ${x + r} ${y} L ${x + r * 0.25} ${y + r * 0.25} L ${x} ${y + r} L ${x - r * 0.25} ${y + r * 0.25} L ${x - r} ${y} L ${x - r * 0.25} ${y - r * 0.25} Z`} fill="#EAF6FF" stroke={ANTI} strokeWidth={3} />
);

export const ThumbAntimatterSingle: React.FC = () => {
  const t = useT();
  const s = 2.4;
  const cx = 1180;
  const cy = 500;
  const footY = cy + 212 * s;
  const R = 470;
  const bcy = 560;
  const gx = cx - R; // left edge of the glass
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 62% 52%, #2F6FB8 0%, #142A5C 38%, #070A18 78%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        {Array.from({ length: 50 }, (_, i) => (
          <circle key={i} cx={(i * 263) % 1920} cy={(i * 151) % 1080} r={1.5 + (i % 3)} fill="#FBFAF6" opacity={0.35 + (i % 4) * 0.1} />
        ))}
        <Glow id="th-am" cx={cx} cy={bcy} r={620} color={ANTI} intensity={0.9} />
        {/* the bubble */}
        <circle cx={cx} cy={bcy} r={R} fill="#BFE0FA" opacity={0.18} />
        <g filter="url(#sticker)">
          <Character x={cx} y={footY} t={t} scale={s} facing={1} hands={[[cx - 330, cy - 40], [cx + 320, cy - 60]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
        {/* antimatter crackle over his body */}
        {Array.from({ length: 16 }, (_, i) => {
          const a = i * 2.39;
          const rr = 160 + ((i * 71) % 260);
          const x = cx + Math.cos(a) * rr;
          const y = cy + 120 + Math.sin(a) * rr * 0.9;
          if (Math.hypot(x - cx, y - cy) < 200) return null; // keep his face clear
          return <Spark key={i} x={x} y={y} r={14 + (i % 4) * 7} />;
        })}
        {Array.from({ length: 7 }, (_, i) => {
          const a = i * 0.9 + 0.3;
          const x1 = cx + Math.cos(a) * 140;
          const y1 = cy + 260 + Math.sin(a) * 150;
          if (y1 < cy + 230) return null; // keep his face clear
          return <path key={i} d={`M ${x1} ${y1} l ${Math.cos(a) * 40} ${Math.sin(a) * 30 - 20} l ${Math.cos(a) * 20 + 20} ${Math.sin(a) * 20 + 25} l ${Math.cos(a) * 45} ${Math.sin(a) * 30 - 15}`} stroke="#EAF6FF" strokeWidth={5} fill="none" opacity={0.85} />;
        })}
        {/* glass rim + highlight */}
        <circle cx={cx} cy={bcy} r={R} fill="none" stroke="#EAF6FF" strokeWidth={14} opacity={0.9} />
        <circle cx={cx} cy={bcy} r={R} fill="none" stroke="#2A2A2A" strokeWidth={4} />
        <path d={`M ${cx - R * 0.62} ${bcy - R * 0.55} A ${R * 0.85} ${R * 0.85} 0 0 1 ${cx - R * 0.05} ${bcy - R * 0.82}`} stroke="#FFFFFF" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.8} />
        {/* mum's hand pressed against the glass */}
        <path d={`M -40 900 Q ${gx - 220} 760 ${gx + 18} 650`} stroke="#2A2A2A" strokeWidth={70} fill="none" strokeLinecap="round" />
        <path d={`M -40 900 Q ${gx - 220} 760 ${gx + 18} 650`} stroke={MUM} strokeWidth={60} fill="none" strokeLinecap="round" />
        <circle cx={gx + 22} cy={648} r={52} fill={MUM} stroke="#2A2A2A" strokeWidth={5} />
        <Glow id="th-touch" cx={gx + 40} cy={648} r={120} color="#F2C14E" intensity={0.7} />
      </svg>
      <HookText top="ANTI-MATTER" bottom="BODY" size={170} />
    </Thumb>
  );
};
