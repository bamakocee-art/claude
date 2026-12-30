// Thumbnails for "I Was Raised by Crocodiles for 10 Years… Everyone Thought I Was Eaten" (1280x720 stills).
// New colour scheme: murky swamp green. A/B/C for Test & Compare + D in the split "DAY 1 vs YEAR 10" style.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Crocodile, CrocEyes, crocMouth, Defs, Glow } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";
import { FeralKid, NervousKid, SPLIT, SplitRoom, SplitThumb } from "../../components/SplitThumb";

const BG = "radial-gradient(circle at 60% 40%, #9DBF6A 0%, #4E7A44 30%, #1F3A2A 65%, #0C1A12 100%)";
const NIGHT = "radial-gradient(circle at 50% 30%, #2E4E3E 0%, #142A20 45%, #060E0A 100%)";
const WATER = "#2F4A3A";
const Reeds: React.FC<{ y?: number; dark?: boolean }> = ({ y = 1080, dark = false }) => (
  <g>
    {Array.from({ length: 40 }, (_, i) => {
      const x = (i * 97) % 1960 - 20;
      const h = 140 + ((i * 53) % 160);
      return <path key={i} d={`M ${x} ${y} Q ${x + 10} ${y - h * 0.6} ${x + ((i % 2) ? 30 : -20)} ${y - h}`} stroke={dark ? "#0E2016" : "#25402C"} strokeWidth={10} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

// A — giant mother croc, jaws open, the boy's head resting between her teeth, calm half-smile
export const ThumbCrocA: React.FC = () => {
  const t = 0;
  useT();
  // rear her head up toward the middle of the frame
  const ROT = -22;
  const [mx0, my0] = crocMouth(-150, 1080, 3.1, 1);
  const a = (ROT * Math.PI) / 180;
  const mx = -150 + (mx0 + 150) * Math.cos(a) - (my0 - 1080) * Math.sin(a);
  const my = 1080 + (mx0 + 150) * Math.sin(a) + (my0 - 1080) * Math.cos(a);
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <rect x={0} y={900} width={1920} height={180} fill={WATER} />
        <g filter="url(#sticker)">
          <g transform={`rotate(${ROT} -150 1080)`}>
            <Crocodile x={-150} floor={1080} t={t} s={3.1} jaw={0.85} eyeGlow="#FFD23A" />
          </g>
        </g>
        <FrontFace cx={mx - 300} cy={my + 120} s={1.25} mode="grin" />
      </svg>
      <HookText top="HEAD IN" bottom="HER JAWS" size={170} x={900} />
    </Thumb>
  );
};

// B — a newspaper "BABY TAKEN BY CROCODILE" held up; the boy, alive, pops out from behind it pointing at himself
export const ThumbCrocB: React.FC = () => {
  const t = 0;
  useT();
  const cx = 1400;
  const cy = 560;
  const s = 1.7;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <g filter="url(#sticker)">
          <g transform="rotate(-6 560 640)">
            <rect x={120} y={330} width={880} height={640} fill="#EFE6CE" stroke="#1E1E1E" strokeWidth={10} />
            <text x={560} y={440} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={84} fill="#1E1E1E">BABY TAKEN</text>
            <text x={560} y={520} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={84} fill="#1E1E1E">BY CROCODILE</text>
            <rect x={170} y={560} width={420} height={360} fill="#5F7A68" stroke="#1E1E1E" strokeWidth={6} />
            <g transform="translate(120 860) scale(0.85)">
              <Crocodile x={0} floor={0} t={t} s={1} jaw={0.6} />
            </g>
            {Array.from({ length: 8 }, (_, i) => <line key={i} x1={620} y1={590 + i * 40} x2={950 - (i % 3) * 40} y2={590 + i * 40} stroke="#8F846E" strokeWidth={8} />)}
          </g>
        </g>
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={-1} item="bracelet" hands={[[cx - 20, cy + 120], [cx + 260, cy - 60]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="grin" />
        <circle cx={560} cy={480} r={0} />
      </svg>
      <HookText top="I'M NOT" bottom="DEAD" size={190} x={1060} />
    </Thumb>
  );
};

// C — night swamp, dozens of glowing eyes; the boy tiny on a log in the middle
export const ThumbCrocC: React.FC = () => {
  const t = 0;
  useT();
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: NIGHT }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <circle cx={1600} cy={180} r={80} fill="#E8F0E0" />
        <Glow id="moonC" cx={1600} cy={180} r={360} color="#BFE0C8" intensity={0.4} />
        <rect x={0} y={640} width={1920} height={440} fill="#0F2018" />
        {Array.from({ length: 34 }, (_, i) => {
          const x = 120 + ((i * 263) % 1700);
          const y = 680 + ((i * 131) % 360);
          return <CrocEyes key={i} x={x} y={y} t={i * 3} s={1.0 + (y - 680) / 200} glow="#FF3B2A" />;
        })}
        <g filter="url(#sticker)">
          <g transform="rotate(18 2300 1160)">
            <Crocodile x={2300} floor={1160} t={t} s={2.0} facing={-1} jaw={0.6} fill="#3C5A34" eyeGlow="#FF3B2A" />
          </g>
        </g>
        <g filter="url(#sticker)">
          <rect x={780} y={800} width={360} height={46} rx={22} fill="#6B5240" stroke="#1E1E1E" strokeWidth={7} />
          <Character x={960} y={805} t={t} scale={0.55} item="bracelet" brow={1} mouth={-0.4} mouthOpen={0.5} hands={[[900, 660], [1020, 660]]} />
        </g>
        <Reeds dark />
      </svg>
      <HookText top="100 EYES" bottom="WATCHING" size={170} />
    </Thumb>
  );
};

// D — split style. Right side background: a dark mangrove swamp at night.
const SplitSwamp: React.FC = () => (
  <g>
    <rect x={850} y={0} width={1070} height={1080} fill={SPLIT.sky} />
    <circle cx={1500} cy={110} r={60} fill="#DCE8FF" stroke={SPLIT.ink} strokeWidth={6} />
    <circle cx={1500} cy={110} r={130} fill={SPLIT.moon} opacity={0.18} />
    {[980, 1300, 1760].map((x, i) => (
      <g key={i}>
        {[-60, -25, 15, 55].map((rx) => <path key={rx} d={`M ${x + rx} 780 Q ${x + rx * 0.5} 700 ${x} 640`} stroke={SPLIT.ink} strokeWidth={9} fill="none" />)}
        <rect x={x - 16} y={380} width={32} height={270} fill="#2A2733" stroke={SPLIT.ink} strokeWidth={6} />
        <ellipse cx={x} cy={330} rx={190} ry={120} fill="#1D2A2E" stroke={SPLIT.ink} strokeWidth={7} />
      </g>
    ))}
    <ellipse cx={1180} cy={300} rx={160} ry={110} fill={SPLIT.neon} opacity={0.14} />
    <rect x={850} y={780} width={1070} height={300} fill="#17242A" stroke={SPLIT.ink} strokeWidth={8} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${900 + i * 130} ${850 + (i % 3) * 60} q 40 -12 80 0`} stroke={SPLIT.moon} strokeWidth={5} fill="none" opacity={0.5} />)}
  </g>
);
export const ThumbCrocD: React.FC = () => {
  const t = 0;
  useT();
  return (
    <SplitThumb
      leftLabel="DAY 1"
      rightLabel="YEAR 10"
      left={
        <g>
          <SplitRoom />
          <g filter="url(#warm)">
            <NervousKid cx={330} cy={560} s={1.05} />
            <Crocodile x={520} floor={1000} t={t} s={0.62} baby jaw={0.35} fill="#6FA04E" belly="#E6E2B0" />
          </g>
        </g>
      }
      right={
        <g>
          <SplitSwamp />
          <g filter="url(#rim)">
            <g transform="rotate(30 2250 1200)">
              <Crocodile x={2250} floor={1200} t={t} s={2.1} facing={-1} jaw={0.95} fill="#4E6A3A" eyeGlow={SPLIT.beastEye} />
            </g>
            <FeralKid cx={1080} cy={590} s={0.92} />
          </g>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={1530 - i * 14} cy={760 + i * 30} r={7 - i} fill="#CFEFFF" stroke={SPLIT.ink} strokeWidth={2} />
          ))}
        </g>
      }
    />
  );
};

// E — daytime jungle river: the boy sits on a mudbank, crocodiles all around him (whole bodies visible)
const Jungle: React.FC = () => (
  <g>
    {[[80, 1.1], [420, 0.9], [760, 1.2], [1180, 1.0], [1520, 1.15], [1860, 0.95]].map(([x, s], i) => (
      <g key={i} transform={`translate(${x} 640) scale(${s})`}>
        {[-70, -30, 10, 50].map((rx) => <path key={rx} d={`M ${rx} 60 Q ${rx * 0.5} 0 0 -60`} stroke="#1E1E1E" strokeWidth={7} fill="none" />)}
        <rect x={-14} y={-330} width={28} height={280} fill="#6B5240" stroke="#1E1E1E" strokeWidth={6} />
        <ellipse cx={0} cy={-390} rx={190} ry={120} fill={i % 2 ? "#3F7A3A" : "#4E8C44"} stroke="#1E1E1E" strokeWidth={7} />
        <ellipse cx={-80} cy={-350} rx={100} ry={60} fill="#35682F" stroke="#1E1E1E" strokeWidth={5} />
      </g>
    ))}
  </g>
);
export const ThumbCrocE: React.FC = () => {
  const t = 0;
  useT();
  const cx = 960;
  const cy = 520;
  const s = 1.05;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#BFE3C8 0%, #8CC08A 45%, #4E7A44 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Glow id="sunE" cx={1500} cy={120} r={500} color="#FFE7A0" intensity={0.6} />
        <Jungle />
        <rect x={0} y={700} width={1920} height={380} fill="#4F7A64" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${(i * 173) % 1900} ${760 + (i * 61) % 280} q 40 -12 80 0`} stroke="#D8EDE0" strokeWidth={5} fill="none" opacity={0.6} />)}
        <g filter="url(#sticker)">
          <ellipse cx={cx} cy={790} rx={330} ry={70} fill="#9C7E58" stroke="#1E1E1E" strokeWidth={8} />
          <Crocodile x={1650} floor={712} t={t} s={0.5} facing={-1} pose="swim" />
          <Crocodile x={-40} floor={820} t={t} s={0.8} jaw={0.35} />
          <Crocodile x={1960} floor={840} t={t} s={0.8} facing={-1} jaw={0.5} />
          <Crocodile x={330} floor={1040} t={t} s={0.95} pose="swim" jaw={0.2} />
          <Crocodile x={1290} floor={1060} t={t} s={0.85} facing={-1} pose="swim" />
          <Crocodile x={660} floor={792} t={t} s={0.24} baby />
          <Crocodile x={1260} floor={795} t={t} s={0.24} baby facing={-1} />
          <Crocodile x={980} floor={830} t={t} s={0.2} baby jaw={0.6} />
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} pose="squat" item="bracelet" hands={[[cx - 170, cy + 150], [cx + 170, cy + 150]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="grin" />
      </svg>
      <HookText top="MY" bottom="FAMILY" size={190} />
    </Thumb>
  );
};
