// YouTube thumbnails for "What If You Fell Into the Mariana Trench?" (1280x720 stills).
// Built for click-through: one focal point, a big scared face, hard light-vs-dark
// contrast, and 1–3 words of text that open a question.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character, headlampPoint } from "../../components/Character";
import { Anglerfish, anglerLure, Defs, DomeGlow, HeadlampBeam, LureGlow, MarineSnow, Pod, SeaSurface, Ship, Sweat, Waves } from "../../components/Scenery";
import { BigText, Panel, RED, Thumb } from "../../components/Thumb";
import { CRACK_PT, Deep, HeroState, PORT, S, S5, S9 } from "./Trench";

const YELLOW = "#F2C14E";
const SCARED: HeroState = { mode: "sit", brow: 1, mouth: -1, lamp: true, headRot: -6 };

// ---------- A. 10,935 m: sunny surface at the top, a tiny lit pod in the black far below ----------
export const ThumbDepth: React.FC = () => {
  const t = useT();
  const podX = 1300;
  const podY = 760;
  const k = 0.72; // pod drawn smaller than in the film
  const heroX = 960;
  const heroY = 744 + 78 * S;
  const lamp = headlampPoint(heroX, heroY, S, 1, 10);
  const toScreen = (p: [number, number]): [number, number] => [podX + (p[0] - 960) * k, podY + (p[1] - 560) * k];
  return (
    <Thumb>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <defs>
          <linearGradient id="abyss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1C1C1C" stopOpacity={0} />
            <stop offset="45%" stopColor="#1C1C1C" stopOpacity={0.85} />
            <stop offset="100%" stopColor="#111" stopOpacity={1} />
          </linearGradient>
        </defs>
        <SeaSurface t={t} y={230} sunX={1560} sunY={180} />
        <g transform="translate(230 30) scale(0.32)">
          <Ship t={t} />
        </g>
        <Waves t={t} y={230} />
        <rect x={0} y={232} width={1920} height={848} fill="url(#abyss)" />
        <MarineSnow t={t} scroll={0} visible={0.8} />
        {/* the Shadow, lurking in the dark */}
        <Character shadow x={330} y={1620} t={t} scale={2.6} facing={1} />
        {/* dashed path of the fall */}
        <path d={`M 560 250 C 700 450 1000 520 ${podX} ${podY - 170}`} stroke="#F3EEE3" strokeWidth={6} strokeDasharray="18 16" fill="none" opacity={0.7} />
        <HeadlampBeam from={toScreen(lamp)} angle={10} on={1} len={900} />
        <g transform={`translate(${podX} ${podY}) scale(${k}) translate(-960 -560)`}>
          <Pod t={t} cx={960} cy={560} crack={1.6} frost={1} gauge={1}>
            <Character x={heroX} y={heroY} t={t} pose="sit" scale={S} brow={1} mouth={-1} item="headlamp" headRot={10} feet={[[1035, 806], [1060, 806]]} />
          </Pod>
          <DomeGlow cx={960} cy={560} on={1} />
        </g>
      </svg>
      <BigText text="10,935 m" x={40} y={300} size={240} color={YELLOW} rotate={-4} />
    </Thumb>
  );
};

// ---------- B. IT'S CRACKING: his terrified face and the cracked glass, circled in red ----------
export const ThumbCracking: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={2.5} ox={1100} oy={560}>
        <Deep
          t={t}
          abs={S9.from + 100}
          hero={{ ...SCARED, mode: "stand", x: 1080, headRot: -4, hands: [[1010, 610], [1140, 600]] }}
          lampOn={1}
          crack={2}
          drip={0.55}
          frost={1}
          dome={1}
          front={
            <>
              <Sweat x={1100} y={470} t={6} amount={1} />
              {/* water spraying in through the crack */}
              {[0, 1, 2, 3].map((i) => (
                <path
                  key={i}
                  d={`M ${CRACK_PT[0]} ${CRACK_PT[1]} q ${-40 - i * 10} ${-10 + i * 12} ${-90 - i * 20} ${30 + i * 22}`}
                  stroke="#F3EEE3"
                  strokeWidth={5 - i}
                  fill="none"
                  strokeLinecap="round"
                />
              ))}
              {[0, 1, 2].map((i) => (
                <circle key={`d${i}`} cx={CRACK_PT[0] - 70 - i * 26} cy={CRACK_PT[1] + 40 + i * 30} r={5} fill="#F3EEE3" stroke="#2A2A2A" strokeWidth={1.5} />
              ))}
              <ellipse cx={PORT[0] - 4} cy={PORT[1] - 6} rx={98} ry={84} fill="none" stroke={RED} strokeWidth={9} transform={`rotate(-12 ${PORT[0]} ${PORT[1]})`} />
            </>
          }
        />
      </Panel>
      <BigText text="IT'S CRACKING" x={40} y={40} size={175} color={RED} rotate={-3} />
    </Thumb>
  );
};

// ---------- C. NOT ALONE: a giant anglerfish lit up at the porthole ----------
export const ThumbNotAlone: React.FC = () => {
  const t = useT();
  const ax = 1560;
  const ay = 560;
  const as = 2.6;
  const lure = anglerLure(ax, ay, as, -1, t);
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={1.45} ox={1230} oy={540}>
        <Deep
          t={t}
          abs={S5.from + 200}
          hero={{ ...SCARED, x: 930, headRot: -4 }}
          lampOn={1}
          dome={1}
          creatures={<Anglerfish x={ax} y={ay} s={as} facing={-1} t={t} jaw={1} />}
          spots={[
            { x: lure[0], y: lure[1], r: 180, k: 1 },
            { x: ax, y: ay, r: 320, k: 0.8 },
          ]}
          glows={<LureGlow p={lure} k={1} />}
          front={<Sweat x={955} y={510} t={6} amount={1} />}
        />
      </Panel>
      <BigText text="NOT ALONE" x={50} y={50} size={200} color={YELLOW} rotate={-4} />
    </Thumb>
  );
};
