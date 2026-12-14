// YouTube thumbnail for "What If You Swallowed a Black Hole?" (1280x720 still).
// Single-scene style: the boy zoomed in and shocked, a glowing black hole swirling inside his see-through belly,
// deep space behind him with stars and a bent-light ring.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { BlackHoleDot, Defs, Glow } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";

export const ThumbBlackHoleSingle: React.FC = () => {
  const t = useT();
  const s = 2.7;
  const cx = 1180;
  const cy = 470;
  const footY = cy + 212 * s;
  const bx = cx;
  const by = footY - 92 * s;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 62% 60%, #6A3FD1 0%, #2A1460 35%, #0B0D1A 75%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        {Array.from({ length: 70 }, (_, i) => (
          <circle key={i} cx={(i * 263) % 1920} cy={(i * 151) % 1080} r={1.5 + (i % 3)} fill="#FBFAF6" opacity={0.5 + (i % 4) * 0.12} />
        ))}
        {/* bent light ring behind him */}
        <ellipse cx={bx} cy={by} rx={760} ry={300} fill="none" stroke="#F2C14E" strokeWidth={18} opacity={0.75} transform={`rotate(-12 ${bx} ${by})`} />
        <ellipse cx={bx} cy={by} rx={640} ry={240} fill="none" stroke="#FFF4D6" strokeWidth={6} opacity={0.4} transform={`rotate(-12 ${bx} ${by})`} />
        <Glow id="th-bh" cx={bx} cy={by} r={700} color="#F2B33D" intensity={0.8} />
        <g filter="url(#sticker)">
          <Character x={cx} y={footY} t={t} scale={s} facing={1} hands={[[cx - 300, cy - 30], [cx + 290, cy - 10]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
        {/* red goggles pushed up on his forehead */}
        <path d={`M ${cx - 72 * s} ${cy - 46 * s} Q ${cx} ${cy - 62 * s} ${cx + 72 * s} ${cy - 46 * s}`} stroke="#2A2A2A" strokeWidth={9 * s} fill="none" />
        <path d={`M ${cx - 72 * s} ${cy - 46 * s} Q ${cx} ${cy - 62 * s} ${cx + 72 * s} ${cy - 46 * s}`} stroke="#D6455D" strokeWidth={6 * s} fill="none" />
        {[-1, 1].map((k) => (
          <g key={k}>
            <rect x={cx + k * 26 * s - 22 * s} y={cy - 74 * s} width={44 * s} height={30 * s} rx={12 * s} fill="#D6455D" stroke="#2A2A2A" strokeWidth={4} />
            <rect x={cx + k * 26 * s - 15 * s} y={cy - 68 * s} width={30 * s} height={18 * s} rx={8 * s} fill="#DCEBF2" stroke="#2A2A2A" strokeWidth={3} />
          </g>
        ))}
        {/* see-through belly window */}
        <ellipse cx={bx} cy={by} rx={175} ry={140} fill="#0B0D1A" stroke="#FBFAF6" strokeWidth={8} />
        <ellipse cx={bx} cy={by} rx={175} ry={140} fill="none" stroke="#2A2A2A" strokeWidth={3} />
        <Glow id="th-core" cx={bx} cy={by} r={150} color="#F2B33D" intensity={0.7} />
        <BlackHoleDot x={bx} y={by} t={t} r={50} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return <path key={i} d={`M ${bx + Math.cos(a) * 130} ${by + Math.sin(a) * 100} Q ${bx + Math.cos(a + 0.8) * 90} ${by + Math.sin(a + 0.8) * 70} ${bx + Math.cos(a + 1.4) * 50} ${by + Math.sin(a + 1.4) * 40}`} stroke="#FFF4D6" strokeWidth={3} fill="none" opacity={0.6} />;
        })}
      </svg>
      <HookText top="I SWALLOWED A" bottom="BLACK HOLE" size={170} />
    </Thumb>
  );
};
