// YouTube thumbnail for "What If Every Animal Declared War on Humans?" (1280x720 still).
// Single-scene style: the boy zoomed in and shocked, a whole animal army behind him,
// and one dog with a red bandana circled in the crowd (the twist).
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Bear, Defs, Elephant, Glow, Hippo, InsectCloud, Mosquito, Pigeon, Rat, Wolf } from "../../components/Scenery";
import { Burst, FrontFace, HookText, Thumb } from "../../components/Thumb";

export const ThumbAnimalWarSingle: React.FC = () => {
  const t = useT();
  const s = 2.8;
  const cx = 780;
  const cy = 600;
  const dogX = 1500;
  const dogFloor = 1090;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 45% 45%, #FFB347 0%, #D9482B 35%, #5A1414 68%, #150608 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Burst cx={cx} cy={cy} color="#FFE14D" opacity={0.18} />
        <InsectCloud cx={1500} cy={170} rx={520} ry={150} t={t} n={260} color="#150608" />
        {[1180, 1320, 1470, 1640, 1800].map((x, i) => (
          <Pigeon key={i} crow fly x={x} y={330 + (i % 2) * 70} t={t + i * 3} s={1.3} facing={-1} phase={i} eyesGlow />
        ))}
        <Glow id="th-aw" cx={1500} cy={640} r={520} color="#FF3B1F" intensity={0.55} />
        {/* elephant charging in from the back, trunk raised */}
        <g filter="url(#sticker)">
          <Elephant x={1360} floor={880} t={t} s={0.85} facing={-1} trunkUp={1} />
        </g>
        {/* a giant mosquito diving in */}
        <g filter="url(#sticker)">
          <Mosquito x={1020} y={430} t={t} s={1.6} facing={-1} />
        </g>
        <g filter="url(#sticker)">
          <Bear x={1770} floor={1200} t={t} s={1.7} facing={-1} stand roar={1} eyesGlow />
        </g>
        <g filter="url(#sticker)">
          <Wolf x={1220} floor={1130} t={t} s={1.5} facing={-1} snarl fill="#B8BCC6" eyesGlow />
        </g>
        {/* hippo roaring at him from the left */}
        <g filter="url(#sticker)">
          <Hippo x={280} floor={1170} t={t} s={1.15} facing={1} roar={1} />
        </g>
        {/* the boy */}
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={1} hands={[[cx - 280, cy - 40], [cx + 270, cy - 20]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
        {/* Biscuit in the crowd */}
        <g filter="url(#sticker)">
          <Wolf x={dogX} floor={dogFloor} t={t} s={1.15} facing={-1} floppy bandana fill="#E0B47A" />
        </g>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} filter="url(#sticker)">
            <Rat x={1060 + i * 150} y={1075 - (i % 2) * 14} t={t} s={1.5} facing={-1} phase={i * 2} />
          </g>
        ))}
        <circle cx={dogX - 100} cy={dogFloor - 150} r={95} fill="none" stroke="#FFE14D" strokeWidth={9} strokeDasharray="20 12" />
      </svg>
      <HookText top="ANIMALS" bottom="VS HUMANS" size={190} />
    </Thumb>
  );
};
