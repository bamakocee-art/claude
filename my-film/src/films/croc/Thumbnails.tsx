// Thumbnails for "I Was Raised by Crocodiles for 10 Years… Everyone Thought I Was Eaten" (1280x720 stills).
// New colour scheme: murky swamp green. A/B/C for Test & Compare + D in the split "DAY 1 vs YEAR 10" style.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Crocodile, CrocEyes, crocMouth, Defs, Glow } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";
import { FeralKid, NervousKid, SPLIT, SplitRoom, SplitThumb } from "../../components/SplitThumb"; // also loads the Luckiest Guy font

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

// F — comic "cartoon" version (the split-style look): two giant crocodiles burst out of the swamp on both
// sides, jaws wide, drool flying; the terrified boy stands on a tiny mudbank between them, red strap on.
const KK = "#111111";
const G1 = "#4F8F3A"; // croc green
const G2 = "#3A6E2A"; // shade
const G3 = "#B9CF73"; // belly
const MOUTH = "#8E2A35";
const comicLimb = (d: string, w = 26, fill = "#FF9A2E") => (
  <g>
    <path d={d} stroke={KK} strokeWidth={w + 16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d={d} stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>
);
const Teeth: React.FC<{ from: [number, number]; to: [number, number]; n: number; dir: 1 | -1; size?: number }> = ({ from, to, n, dir, size = 34 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const k = (i + 0.5) / n;
      const x = from[0] + (to[0] - from[0]) * k;
      const y = from[1] + (to[1] - from[1]) * k;
      const w = size * (0.75 + 0.35 * Math.sin(i * 2.1));
      return <path key={i} d={`M ${x - w * 0.45} ${y} L ${x} ${y + dir * w * 1.25} L ${x + w * 0.45} ${y} Z`} fill="#FFF8E6" stroke={KK} strokeWidth={5} strokeLinejoin="round" />;
    })}
  </g>
);
const Drool: React.FC<{ x: number; y: number; len: number }> = ({ x, y, len }) => (
  <g>
    <path d={`M ${x - 7} ${y} Q ${x - 9} ${y + len * 0.6} ${x} ${y + len} Q ${x + 9} ${y + len * 0.6} ${x + 7} ${y} Z`} fill="#CFEFFF" stroke={KK} strokeWidth={4} />
    <circle cx={x} cy={y + len + 22} r={9} fill="#CFEFFF" stroke={KK} strokeWidth={4} />
  </g>
);
// one giant crocodile, mouth to the right, wide open
const ComicCroc: React.FC = () => (
  <g strokeLinejoin="round">
    {/* body/neck rising out of the water */}
    <path d="M -620 560 Q -520 120 -120 40 L 60 250 Q -160 360 -260 600 Z" fill={G1} stroke={KK} strokeWidth={12} />
    <path d="M -560 520 Q -480 220 -200 120 L -160 200 Q -380 280 -440 560 Z" fill={G2} opacity={0.55} />
    {/* back scutes */}
    {[[-470, 230], [-400, 160], [-320, 110], [-240, 75]].map(([x, y], i) => (
      <path key={i} d={`M ${x - 32} ${y + 18} L ${x} ${y - 40} L ${x + 32} ${y + 14} Z`} fill={G2} stroke={KK} strokeWidth={8} />
    ))}
    {/* mouth inside */}
    <path d="M 0 10 Q 260 -150 520 -225 L 500 150 Q 230 120 0 70 Z" fill={MOUTH} stroke={KK} strokeWidth={10} />
    <path d="M 60 80 Q 250 40 440 120 Q 300 150 80 105 Z" fill="#E8798A" stroke={KK} strokeWidth={6} />
    <path d="M 40 30 Q 200 -20 330 -60" stroke="#5E1720" strokeWidth={14} fill="none" opacity={0.6} strokeLinecap="round" />
    {/* lower jaw */}
    <path d="M -80 40 Q 200 130 490 140 Q 545 150 520 190 Q 240 260 -60 220 Z" fill={G3} stroke={KK} strokeWidth={12} />
    <path d="M -60 160 Q 200 210 480 175" stroke={G2} strokeWidth={8} fill="none" opacity={0.5} />
    <Teeth from={[20, 72]} to={[480, 142]} n={9} dir={-1} />
    {/* upper jaw */}
    <path d="M -110 30 L -80 -110 Q 200 -280 510 -270 Q 575 -262 548 -212 Q 270 -150 10 14 Z" fill={G1} stroke={KK} strokeWidth={12} />
    <path d="M -40 -110 Q 200 -240 480 -250" stroke="#7DBA5A" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.8} />
    {[[170, -175], [290, -205], [400, -228]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={16} ry={9} fill={G2} />)}
    <Teeth from={[25, 6]} to={[520, -214]} n={10} dir={1} size={38} />
    {/* nostrils */}
    <ellipse cx={500} cy={-258} rx={26} ry={18} fill={G1} stroke={KK} strokeWidth={8} />
    <circle cx={504} cy={-262} r={6} fill={KK} />
    {/* eye bump + angry glowing eye */}
    <path d="M -150 -40 Q -140 -200 -20 -190 Q 70 -170 40 -80 Z" fill={G1} stroke={KK} strokeWidth={12} />
    <ellipse cx={-40} cy={-128} rx={42} ry={34} fill="#FFD23A" stroke={KK} strokeWidth={8} />
    <ellipse cx={-36} cy={-128} rx={9} ry={28} fill={KK} />
    <circle cx={-52} cy={-142} r={7} fill="#FFFFFF" />
    <path d="M -110 -168 L 30 -140" stroke={KK} strokeWidth={16} strokeLinecap="round" />
    {/* drool */}
    <Drool x={230} y={-60} len={110} />
    <Drool x={410} y={-150} len={150} />
    <Drool x={120} y={100} len={60} />
  </g>
);
const Splash: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1, flip = false }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {[[-180, -60, 50], [-120, -150, 34], [-40, -110, 44], [40, -170, 30], [120, -90, 46], [200, -140, 28], [260, -50, 40]].map(([dx, dy, r], i) => (
      <g key={i}>
        <path d={`M ${dx} 0 Q ${dx * 0.8} ${dy * 0.6} ${dx + 10} ${dy}`} stroke={KK} strokeWidth={30} fill="none" strokeLinecap="round" />
        <path d={`M ${dx} 0 Q ${dx * 0.8} ${dy * 0.6} ${dx + 10} ${dy}`} stroke="#E8F7FF" strokeWidth={18} fill="none" strokeLinecap="round" />
        <circle cx={dx + 20} cy={dy - r} r={r * 0.35} fill="#E8F7FF" stroke={KK} strokeWidth={5} />
      </g>
    ))}
    {[-200, -110, -20, 70, 160, 250].map((dx, i) => <circle key={i} cx={dx} cy={8 + (i % 2) * 10} r={34 + (i % 3) * 8} fill="#E8F7FF" stroke={KK} strokeWidth={6} />)}
  </g>
);
// the terrified boy: stumbling back, arms flailing, red strap on his wrist
const ScaredBoy: React.FC<{ cx: number; cy: number; s?: number }> = ({ cx, cy, s = 1 }) => {
  const SKIN = "#FF9A2E";
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      {/* motion wobble lines */}
      {[-1, 1].map((d) => (
        <g key={d}>
          <path d={`M ${d * 250} 60 q ${d * 30} 20 ${d * 10} 60`} stroke={KK} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M ${d * 290} 30 q ${d * 30} 30 ${d * 10} 80`} stroke={KK} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* legs */}
      {comicLimb("M -20 250 Q -60 340 -110 430", 30, SKIN)}
      {comicLimb("M 20 250 Q 90 320 70 380 Q 120 400 170 380", 30, SKIN)}
      {/* body */}
      <path d="M -70 120 Q -90 260 -10 280 Q 80 290 70 130 Z" fill={SKIN} stroke={KK} strokeWidth={10} />
      {/* arms flailing */}
      {comicLimb("M -60 150 Q -170 140 -230 70", 26, SKIN)}
      {comicLimb("M 60 150 Q 180 110 230 20", 26, SKIN)}
      <circle cx={-236} cy={64} r={24} fill={SKIN} stroke={KK} strokeWidth={8} />
      <circle cx={236} cy={14} r={24} fill={SKIN} stroke={KK} strokeWidth={8} />
      {/* the red strap */}
      <path d="M 196 58 L 226 82" stroke={KK} strokeWidth={30} strokeLinecap="round" />
      <path d="M 196 58 L 226 82" stroke="#E8283C" strokeWidth={18} strokeLinecap="round" />
      {/* head */}
      <circle cx={0} cy={0} r={125} fill={SKIN} stroke={KK} strokeWidth={11} />
      <path d="M -85 -70 Q -40 -112 20 -108" stroke="#FFC27A" strokeWidth={15} strokeLinecap="round" fill="none" />
      {/* huge terrified eyes, pupils darting toward the right croc */}
      {[-46, 46].map((ex, i) => (
        <g key={ex}>
          <ellipse cx={ex} cy={-18} rx={40} ry={50} fill="#FFFFFF" stroke={KK} strokeWidth={8} />
          <circle cx={ex + (i ? 10 : -10)} cy={-10} r={10} fill={KK} />
        </g>
      ))}
      <path d="M -96 -70 Q -60 -82 -22 -112 M 96 -70 Q 60 -82 22 -112" stroke={KK} strokeWidth={11} strokeLinecap="round" fill="none" />
      {/* screaming mouth */}
      <path d="M -40 70 Q -36 40 0 38 Q 36 40 40 70 Q 44 118 0 118 Q -44 118 -40 70 Z" fill="#6E1622" stroke={KK} strokeWidth={8} />
      <path d="M -22 104 Q 0 88 22 104 Q 12 114 0 114 Q -12 114 -22 104 Z" fill="#F07A8A" />
      {/* sweat flying */}
      {[[-150, -80, -20], [150, -110, 25], [-120, -150, -35], [175, -40, 35], [110, -40, 0]].map(([x, y, r], i) => (
        <path key={i} d="M 0 -26 Q 13 -6 13 4 A 13 13 0 1 1 -13 4 Q -13 -6 0 -26 Z" transform={`translate(${x} ${y}) rotate(${r})`} fill="#7FD3FF" stroke={KK} strokeWidth={5} />
      ))}
    </g>
  );
};
const BigLabel: React.FC<{ x: number; y: number; text: string; fill: string; size: number; rot?: number }> = ({ x, y, text, fill, size, rot = 0 }) => (
  <g transform={`rotate(${rot} ${x} ${y})`} fontFamily="Luckiest Guy" fontSize={size}>
    <text x={x + 12} y={y + 12} fill={KK} stroke={KK} strokeWidth={28} strokeLinejoin="round">{text}</text>
    <text x={x} y={y} fill={fill} stroke={KK} strokeWidth={24} strokeLinejoin="round" paintOrder="stroke">{text}</text>
  </g>
);
export const ThumbCrocF: React.FC = () => {
  useT();
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #DDE8B0 0%, #9DB874 35%, #4F7046 70%, #2C4430 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* far misty trees */}
        {[160, 480, 820, 1120, 1440, 1760].map((x, i) => (
          <g key={i} opacity={0.45}>
            <rect x={x - 18} y={260} width={36} height={420} fill="#5E7A52" />
            <ellipse cx={x} cy={240} rx={170} ry={110} fill="#6F8F5E" />
          </g>
        ))}
        {/* near trunks at the edges */}
        <path d="M -40 0 L 120 0 Q 90 300 150 700 L -40 700 Z" fill="#5A4030" stroke={KK} strokeWidth={10} />
        <path d="M 1960 0 L 1800 0 Q 1830 300 1770 700 L 1960 700 Z" fill="#5A4030" stroke={KK} strokeWidth={10} />
        {/* canopy + hanging vines with moss */}
        <path d="M 0 0 L 1920 0 L 1920 70 Q 1600 140 1300 60 Q 960 150 620 60 Q 300 140 0 70 Z" fill="#355C2C" stroke={KK} strokeWidth={10} />
        <path d="M 150 60 Q 700 230 1250 50 Q 1500 160 1780 60" stroke="#5A4030" strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d="M 150 60 Q 700 230 1250 50 Q 1500 160 1780 60" stroke={KK} strokeWidth={6} fill="none" opacity={0.6} />
        {[[420, 150, 170], [760, 190, 120], [1080, 120, 200], [1420, 110, 150], [1650, 90, 110]].map(([x, y, len], i) => (
          <g key={i}>
            <path d={`M ${x} ${y} Q ${x + 12} ${y + len * 0.5} ${x - 6} ${y + len}`} stroke={KK} strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d={`M ${x} ${y} Q ${x + 12} ${y + len * 0.5} ${x - 6} ${y + len}`} stroke="#6E9A4A" strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d={`M ${x - 16} ${y + len * 0.4} q 16 30 0 60 q 18 -10 30 -50 Z`} fill="#7FA552" stroke={KK} strokeWidth={4} />
          </g>
        ))}
        {/* water */}
        <rect x={0} y={660} width={1920} height={420} fill="#4E7A62" />
        <path d="M 0 660 L 1920 660" stroke={KK} strokeWidth={8} />
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M ${(i * 211) % 1900} ${720 + ((i * 97) % 320)} q 40 -14 80 0 q 40 14 80 0`} stroke="#CFE8D8" strokeWidth={6} fill="none" opacity={0.7} />
        ))}
        {[[1500, 1020], [380, 1040]].map(([x, y], i) => (
          <path key={i} d={`M ${x} ${y} a 60 22 0 1 1 1 0 Z`} fill="#6FA552" stroke={KK} strokeWidth={6} />
        ))}
        {/* mudbank */}
        <path d="M 700 940 Q 760 860 960 855 Q 1170 860 1230 940 Q 1080 990 960 985 Q 820 990 700 940 Z" fill="#8A6A44" stroke={KK} strokeWidth={10} />
        <path d="M 760 905 q 10 -30 20 0 M 1150 905 q 10 -34 20 0 M 900 870 q 8 -24 16 0" stroke="#3F6E2E" strokeWidth={8} fill="none" strokeLinecap="round" />
        {/* the crocodiles */}
        <g transform="translate(260 680) rotate(-8) scale(1.05)">
          <ComicCroc />
        </g>
        <g transform="translate(1660 660) scale(-1.05 1.05) rotate(-8)">
          <ComicCroc />
        </g>
        <Splash x={200} y={900} s={1.1} />
        <Splash x={1720} y={890} s={1.1} flip />
        {/* the boy */}
        <ScaredBoy cx={960} cy={455} s={1.0} />
        <BigLabel x={60} y={250} text="MY" fill="#FFF7E0" size={210} rot={-4} />
        <BigLabel x={60} y={460} text="FAMILY" fill="#FFC21A" size={210} rot={-4} />
      </svg>
    </Thumb>
  );
};
