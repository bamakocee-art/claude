// YouTube thumbnails for "What If You Were Trapped in an Elevator for 30 Days?" (1280x720 stills).
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { GROUND } from "../../components/theme";
import { Sweat } from "../../components/Scenery";
import { BigText, INK, Panel, RED, Thumb } from "../../components/Thumb";
import { btnPt, ElevatorSet, HOME, HS, restFront, S11, S9, ShadowCorner, SitHero } from "./Elevator";


const YELLOW = "#F2C14E";

// The Shadow standing wherever the thumbnail needs him (clipped to the car).
const Looming: React.FC<{ t: number; x: number; s: number; rot?: number }> = ({ t, x, s, rot = 0 }) => (
  <g clipPath="url(#car-inside)">
    <Character shadow x={x} y={GROUND} t={t} scale={s} facing={-1} rot={rot} />
  </g>
);
const PAPER_LINE = "#F3EEE3";

// ---------- 1. x10,000: pressing the button, eyes locked on it ----------
export const ThumbTenThousand: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={1.6} ox={640} oy={610}>
        <ElevatorSet t={t} abs={S11.from + 125} pressed="7" worn={1} shadow={<ShadowCorner t={t} s={0.9} />}>
          <Character
            x={HOME}
            y={GROUND}
            t={t}
            scale={HS}
            facing={-1}
            brow={-1}
            mouth={-0.5}
            item="marker"
            muscle={0.8}
            hands={[null, btnPt("7")]}
          />
          <Sweat x={HOME - 10} y={480} t={6} amount={1} />
        </ElevatorSet>
      </Panel>
      <BigText text="x10,000" x={40} y={70} size={250} color={YELLOW} rotate={-4} align="right" />
    </Thumb>
  );
};

// ---------- 2. TRAPPED 30 DAYS: the Shadow crammed in, hero in the corner ----------
export const ThumbTrapped: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={1.4} ox={820} oy={600}>
        <ElevatorSet t={t} abs={S9.from} bulb={0.45} dark={0.9} front={<Looming t={t} x={1000} s={1.55} rot={-22} />}>
          <SitHero t={t} x={660} brow={1} mouth={-0.7} />
          <Sweat x={680} y={540} t={6} amount={1} />
        </ElevatorSet>
      </Panel>
      <BigText text="TRAPPED" x={50} y={40} size={210} color={RED} rotate={-4} />
      <BigText text="30 DAYS" x={70} y={250} size={170} color={PAPER_LINE} rotate={-3} />
    </Thumb>
  );
};

// ---------- 3. DAY 1 vs DAY 22 ----------
export const ThumbDay1Day22: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <Panel x={0} w={960} zoom={1.4} ox={600} oy={560}>
        <ElevatorSet t={t} abs={0} pressed="7">
          <Character x={HOME} y={GROUND} t={t} scale={HS} facing={-1} brow={-0.3} mouth={1} muscle={0.9} hands={[null, restFront(HOME)]} />
        </ElevatorSet>
      </Panel>
      <Panel x={960} w={960} zoom={1.35} ox={760} oy={600}>
        <ElevatorSet t={t} abs={S9.from} bulb={0.12} dark={0.92} panelGlow={0.5} uid="b" front={<Looming t={t} x={930} s={1.55} rot={-20} />}>
          <SitHero t={t} x={660} brow={1} mouth={-0.65} headRot={10} />
        </ElevatorSet>
      </Panel>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {[INK, PAPER_LINE].map((c, i) => (
          <path
            key={c}
            d={Array.from({ length: 23 }, (_, k) => `${k === 0 ? "M" : "L"} ${960 + (k % 2 ? 14 : -14)} ${k * 50 - 10}`).join(" ")}
            stroke={c}
            strokeWidth={i === 0 ? 30 : 18}
            fill="none"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <BigText text="DAY 1" x={60} y={50} size={200} />
      <BigText text="DAY 22" x={60} y={50} size={200} color={RED} align="right" rotate={3} />
    </Thumb>
  );
};
