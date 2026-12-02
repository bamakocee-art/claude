// YouTube thumbnails for "What If You Were Trapped in a Grocery Store Forever?" (1280x720 stills).
// Built for click-through: a big readable face, one clear idea, 1–3 words.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Cart, FlourFriend, Sweat } from "../../components/Scenery";
import { GROUND } from "../../components/theme";
import { BigText, INK, Panel, RED, Thumb } from "../../components/Thumb";
import { Basket, ChipBag, floorY, Frame, Hero, S1, S11, S2, S9, Shadow, sitFeet } from "./Grocery";

const YELLOW = "#F2C14E";
const PAPER = "#F3EEE3";

// ---------- A. LOCKED IN!: the shutter slams down behind his shocked face ----------
export const ThumbLockedIn: React.FC = () => {
  const t = useT();
  const abs = S1.from + 250;
  const x = 520;
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={2.35} ox={470} oy={560}>
        <Frame
          t={t}
          abs={abs}
          shutter={0.86}
          front={
            <>
              <Hero t={t} abs={abs} x={x} facing={-1} brow={1} mouth={-0.9} hands={[[x + 110, 470], [x - 110, 460]]} squash={1.04} />
              <ChipBag p={[x + 115, 490]} tilt={22} />
              <ChipBag p={[x - 115, 480]} tilt={-26} />
              <Sweat x={x + 10} y={470} t={6} amount={1} />
            </>
          }
        />
      </Panel>
      <BigText text="LOCKED IN!" x={50} y={50} size={200} color={RED} rotate={-4} align="right" />
    </Thumb>
  );
};

// ---------- B. 9 CANS LEFT: the last cans, in the dark, with the Shadow over him ----------
export const ThumbCansLeft: React.FC = () => {
  const t = useT();
  const abs = S9.from + 100;
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={1.7} ox={1180} oy={620}>
        <Frame
          t={t}
          abs={abs}
          stock={0.1}
          rot={1}
          mold={1}
          bulge={1}
          dust={1}
          front={
            <>
              <Shadow t={t} x={1430} s={1.55} rot={-12} />
              <FlourFriend x={1310} t={t} tipped={1} />
              {[0, 1, 2].map((k) => (
                <rect key={k} x={980 + k * 34} y={GROUND - 40} width={30} height={40} rx={4} fill={PAPER} stroke={INK} strokeWidth={2} />
              ))}
              <Hero t={t} abs={abs} x={1160} y={floorY} pose="sit" facing={-1} feet={sitFeet(1160, -1, false)} brow={1} mouth={-0.8} headRot={6} hands={[[1110, 770], [1090, 764]]} />
              <rect x={1082} y={742} width={34} height={44} rx={5} fill={PAPER} stroke={INK} strokeWidth={2.5} />
              <Sweat x={1150} y={520} t={6} amount={1} />
            </>
          }
        />
      </Panel>
      <BigText text="9 CANS LEFT" x={40} y={40} size={190} color={YELLOW} rotate={-4} />
    </Thumb>
  );
};

// ---------- C. DAY 1 / DAY 1,000: a party in a full store vs a jungle in an empty one ----------
export const ThumbDay1000: React.FC = () => {
  const t = useT();
  const abs1 = S2.from + 60;
  const abs2 = S11.from + 400;
  return (
    <Thumb>
      <Panel x={0} w={960} zoom={1.45} ox={1000} oy={600}>
        <Frame t={t} abs={abs1}>
          <Cart x={1000} t={t} />
          <Hero t={t} abs={abs1} x={990} y={GROUND - 110} pose="jump" brow={-0.4} mouth={1} hands={[[870, GROUND - 390], [1110, GROUND - 400]]} />
        </Frame>
      </Panel>
      <Panel x={960} w={960} zoom={1.45} ox={1150} oy={600}>
        <Frame t={t} abs={abs2} stock={0.1} rot={1} mold={1} bulge={1} dust={0.3} seedsLeft={4} soilBags={1} garden={1} front={<Basket p={[1210, 700]} />}>
          <Cart x={1450} t={0} soil={1} sprouts={1} />
          <Hero t={t} abs={abs2} x={1150} facing={1} brow={-0.3} mouth={1} apron />
        </Frame>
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
      <BigText text="DAY 1" x={50} y={40} size={190} />
      <BigText text="DAY 1,000" x={40} y={40} size={170} color={RED} align="right" rotate={3} />
    </Thumb>
  );
};
