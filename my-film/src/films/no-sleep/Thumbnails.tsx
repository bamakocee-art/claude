// YouTube thumbnails for "What If You Didn't Sleep for 11 Days?" (1280x720 stills).
// Built for click-through: one huge face or one clear contrast, very short text.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Sweat } from "../../components/Scenery";
import { BigText, INK, Panel, RED, Thumb } from "../../components/Thumb";
import { Apartment, FLOOR_FEET, FLOOR_X, FLOOR_Y, Hero, MUG_SIP, S7, S9, Shadow, sx, sy } from "./NoSleep";

const YELLOW = "#F2C14E";
const PAPER = "#F3EEE3";

// ---------- A. 264 HOURS AWAKE: his wrecked face fills the frame ----------
export const ThumbHours: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={3.1} ox={sx(905)} oy={sy(560)}>
        <Apartment
          t={t}
          abs={S9.from + 60}
          hourOverride={23}
          screen="text"
          front={
            <>
              <Hero t={t} abs={S9.from} sit tired={1} twitch={0} brow={0.7} mouth={-0.7} hands={[null, [MUG_SIP[0] - 20, MUG_SIP[1] + 20]]} />
              <Sweat x={905} y={470} t={6} amount={1} />
            </>
          }
        />
      </Panel>
      <BigText text="264" x={60} y={40} size={330} color={YELLOW} rotate={-5} align="right" />
      <BigText text="HOURS AWAKE" x={50} y={380} size={150} color={PAPER} rotate={-4} align="right" />
    </Thumb>
  );
};

// ---------- B. DAY 1 / DAY 11: fresh and grinning vs wrecked with the Shadow ----------
export const ThumbDay1Day11: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <Panel x={0} w={960} zoom={1.9} ox={sx(880)} oy={sy(560)}>
        <Apartment t={t} abs={20} hourOverride={23} screen="game" front={<Hero t={t} abs={0} sit tired={0} brow={-0.5} mouth={1} hands={[null, [800, 628]]} />} />
      </Panel>
      <Panel x={960} w={960} zoom={1.6} ox={sx(1010)} oy={sy(600)}>
        <Apartment
          t={t}
          abs={S9.from + 60}
          hourOverride={23}
          screen="dim"
          front={
            <>
              <Shadow t={t} x={1170} s={1.22} rot={-10} />
              <Hero t={t} abs={S9.from} x={FLOOR_X} y={FLOOR_Y} pose="sit" facing={1} feet={FLOOR_FEET} tired={1} twitch={0} brow={1} mouth={-0.7} headRot={-6} hands={[null, [930, 760]]} />
            </>
          }
        />
      </Panel>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {[INK, PAPER].map((c, i) => (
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
      <BigText text="DAY 1" x={50} y={40} size={200} />
      <BigText text="DAY 11" x={50} y={40} size={200} color={RED} align="right" rotate={3} />
    </Thumb>
  );
};

// ---------- C. WHO IS THAT?: the coat rack has come alive and is waving at him ----------
export const ThumbWhoIsThat: React.FC = () => {
  const t = useT();
  const rack = { x: 1100, y: 470 };
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={2.1} ox={sx(1030)} oy={sy(590)}>
        <Apartment
          t={t}
          abs={S7.from + 90}
          hourOverride={19.6}
          screen="dim"
          morph={1}
          front={
            <>
              <ellipse cx={rack.x - 20} cy={rack.y + 20} rx={120} ry={150} fill="none" stroke={RED} strokeWidth={8} transform={`rotate(-8 ${rack.x} ${rack.y})`} />
              <Hero t={t} abs={S7.from + 90} x={930} facing={1} tired={0.85} twitch={0} brow={1} mouth={-0.8} headRot={-8} hands={[null, [990, 700]]} />
              <Sweat x={930} y={480} t={6} amount={1} />
            </>
          }
        />
      </Panel>
      <BigText text="WHO IS THAT?" x={50} y={40} size={190} color={YELLOW} rotate={-4} />
    </Thumb>
  );
};
