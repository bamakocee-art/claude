// Three YouTube thumbnails for "I Was Raised by Street Dogs… But They Weren't Raising Me" (1280x720 stills)
// for Test & Compare. New colour scheme: snowy night under orange streetlight.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow, StreetDog } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";
import { FeralKid, NervousKid, SPLIT, SplitAlley, SplitRoom, SplitThumb } from "../../components/SplitThumb";

const BG = "radial-gradient(circle at 55% 35%, #F2A04A 0%, #8E4F3A 28%, #2A2238 62%, #120F1C 100%)";
const SNOWY = "#EEF2F5";
const Flakes: React.FC = () => (
  <g>
    {Array.from({ length: 60 }, (_, i) => (
      <circle key={i} cx={(Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1) * 1920} cy={(Math.abs(Math.sin(i * 78.233) * 12345.6) % 1) * 1080} r={3 + (i % 3) * 2} fill="#FFFFFF" opacity={0.85} />
    ))}
  </g>
);

// A — a huge snarling pack fills the frame; the boy, small, shields them from a police torch
export const ThumbDogsA: React.FC = () => {
  const t = 0;
  useT();
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <path d="M 1920 260 L 1050 760 L 1050 980 L 1920 760 Z" fill="#FFF6C8" opacity={0.3} />
        <rect x={0} y={960} width={1920} height={120} fill={SNOWY} />
        <g filter="url(#sticker)">
          <StreetDog x={560} floor={1000} t={t} s={2.6} snarl={1} fill="#3E3A36" />
          <StreetDog x={1420} floor={990} t={t} s={2.5} snarl={1} fill="#E3D3B0" facing={-1} />
          <StreetDog x={240} floor={1240} t={t} s={4.2} snarl={1} fill="#7A5A3A" ears="floppy" />
          <StreetDog x={1700} floor={1260} t={t} s={4.4} snarl={1} fill="#9DA3A8" notch facing={-1} />
        </g>
        <g filter="url(#sticker)">
          <Character x={980} y={960} t={t} scale={1.0} facing={1} item="mitten" brow={0.9} mouth={-0.5} mouthOpen={0.5} hands={[[800, 700], [1160, 700]]} />
        </g>
        <Flakes />
      </svg>
      <HookText top="-30°C" bottom="2 YEARS" size={200} />
    </Thumb>
  );
};

// B — close-up: the boy crouched in the snow, eating bread between two dogs, wide-eyed
export const ThumbDogsB: React.FC = () => {
  const t = 0;
  useT();
  const cx = 1100;
  const cy = 620;
  const s = 2.0;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Glow id="tdb" cx={cx} cy={cy} r={600} color="#F2B33D" intensity={0.5} />
        <rect x={0} y={930} width={1920} height={150} fill={SNOWY} />
        <g filter="url(#sticker)">
          <StreetDog x={330} floor={1180} t={t} s={3.8} fill="#C98F55" spot="#F3EEE3" ears="floppy" headTilt={22} />
          <StreetDog x={1800} floor={1200} t={t} s={3.9} fill="#9DA3A8" notch facing={-1} headTilt={22} />
        </g>
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={1} item="mitten" hands={[[cx - 120, cy + 230], [cx + 90, cy + 220]]} />
          <ellipse cx={cx - 20} cy={cy + 230} rx={110} ry={46} fill="#E0A55A" stroke="#1E1E1E" strokeWidth={7} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
        <Flakes />
      </svg>
      <HookText top="NO HUMANS" bottom="730 DAYS" size={150} />
    </Thumb>
  );
};

// C — the boy on a crate, palm out; six big dogs sit at his feet; the leader dog circled, head bowed
export const ThumbDogsC: React.FC = () => {
  const t = 0;
  useT();
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Glow id="tdc" cx={1250} cy={420} r={520} color="#F2B33D" intensity={0.7} />
        <rect x={0} y={960} width={1920} height={120} fill={SNOWY} />
        <g filter="url(#sticker)">
          <rect x={1260} y={800} width={360} height={200} fill="#B98A5A" stroke="#1E1E1E" strokeWidth={8} />
          <line x1={1260} y1={900} x2={1620} y2={900} stroke="#1E1E1E" strokeWidth={6} />
          <Character x={1440} y={800} t={t} scale={1.55} facing={-1} item="mitten" brow={-0.6} mouth={0.7} hands={[null, [1130, 420]]} />
        </g>
        <g filter="url(#sticker)">
          <StreetDog x={150} floor={1110} t={t} s={2.3} pose="sit" fill="#3E3A36" headTilt={14} />
          <StreetDog x={520} floor={1090} t={t} s={2.2} pose="sit" fill="#E3D3B0" headTilt={14} />
          <StreetDog x={900} floor={1110} t={t} s={2.7} pose="sit" fill="#9DA3A8" notch headTilt={26} />
          <StreetDog x={1810} floor={1110} t={t} s={2.2} pose="sit" fill="#C98F55" ears="floppy" facing={-1} headTilt={14} />
        </g>
        <circle cx={1020} cy={720} r={200} fill="none" stroke="#FFE14D" strokeWidth={12} strokeDasharray="30 18" />
        <Flakes />
      </svg>
      <HookText top="WHO'S THE" bottom="BOSS?" size={170} />
    </Thumb>
  );
};

// D — "DAY 1 vs YEAR 2" split screen: a nervous kid and a cute puppy in a sunny room,
// then the feral kid and a giant red-eyed street dog in a night alley.
export const ThumbDogsD: React.FC = () => {
  const t = 0;
  useT();
  return (
    <SplitThumb
      leftLabel="DAY 1"
      rightLabel="YEAR 2"
      left={
        <g>
          <SplitRoom />
          <g filter="url(#warm)">
            <NervousKid cx={330} cy={560} s={1.05} />
            <StreetDog x={720} floor={1000} t={t} s={2.1} pose="sit" fill="#C9955A" spot="#F3E2C2" ears="floppy" puppy={1} headTilt={-14} facing={-1} />
          </g>
        </g>
      }
      right={
        <g>
          <SplitAlley />
          <g filter="url(#rim)">
            <StreetDog x={1700} floor={1010} t={t} s={3.4} snarl={1} fill="#7A6A58" spot="#9C8B74" eyeGlow={SPLIT.beastEye} facing={-1} tail="up" />
            <FeralKid cx={1120} cy={590} s={0.92} />
          </g>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={1400 - i * 16} cy={640 + i * 34} r={7 - i} fill="#CFEFFF" stroke={SPLIT.ink} strokeWidth={2} />
          ))}
        </g>
      }
    />
  );
};
