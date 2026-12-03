// YouTube thumbnails for "What If You Were Trapped in a Grocery Store Forever?" (1280x720 stills).
// Built for click-through: a big readable face, one clear idea, 1–3 words.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Cart, Defs, FlourFriend, Sweat } from "../../components/Scenery";
import { GROUND } from "../../components/theme";
import { Arrow, BigText, Burst, INK, Panel, RED, Thumb } from "../../components/Thumb";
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

// =====================================================================
// EXTREME versions: giant sticker-outlined faces, bursts, arrows, harsh contrast
// =====================================================================
const Overlay: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <Defs t={t} />
    {children}
  </svg>
);
const Darken: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(0,0,0,${k * 0.2}) 30%, rgba(0,0,0,${k}) 100%)` }} />
);
const ShockLines: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    {[-150, -120, -90, -60, -30].map((deg, i) => {
      const a = (deg * Math.PI) / 180;
      return <line key={i} x1={cx + Math.cos(a) * r} y1={cy + Math.sin(a) * r} x2={cx + Math.cos(a) * (r + 70)} y2={cy + Math.sin(a) * (r + 70)} stroke={INK} strokeWidth={12} strokeLinecap="round" />;
    })}
  </g>
);

// ---------- A+. LOCKED IN!: screaming close-up, shutter slamming behind ----------
export const ThumbLockedInExtreme: React.FC = () => {
  const t = useT();
  const abs = S1.from + 250;
  const hx = 1180;
  const s = 3.1;
  const headY = 500;
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={1.7} ox={330} oy={620}>
        <Frame t={t} abs={abs} shutter={0.9} />
      </Panel>
      <Darken k={0.35} />
      <Overlay t={t}>
        <Burst cx={hx} cy={headY} color={YELLOW} opacity={0.6} />
        <g filter="url(#sticker)">
          <Character x={hx} y={headY + 212 * s} t={t} scale={s} facing={-1} brow={1} mouthOpen={1} squash={1.05} hands={[[hx + 450, 340], [hx - 420, 320]]} />
        </g>
        <ShockLines cx={hx} cy={headY} r={260} />
        <g filter="url(#sticker)">
          <g transform={`translate(${hx + 500} 380) scale(2.2)`}>
            <ChipBag p={[0, 0]} tilt={35} />
          </g>
          <g transform={`translate(${hx - 470} 360) scale(2.2)`}>
            <ChipBag p={[0, 0]} tilt={-40} />
          </g>
        </g>
        <Arrow from={[520, 330]} to={[330, 700]} />
      </Overlay>
      <BigText text="LOCKED IN!" x={40} y={30} size={230} color={RED} rotate={-5} />
    </Thumb>
  );
};

// ---------- B+. 9 CANS LEFT: terrified face, last can, the Shadow right behind ----------
export const ThumbCansLeftExtreme: React.FC = () => {
  const t = useT();
  const abs = S9.from + 100;
  const hx = 760;
  const s = 2.9;
  const headY = 560;
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={1.4} ox={1100} oy={600}>
        <Frame t={t} abs={abs} stock={0.1} rot={1} mold={1} bulge={1} dust={1} />
      </Panel>
      <Darken k={0.55} />
      <Overlay t={t}>
        <Burst cx={hx} cy={headY} color={YELLOW} opacity={0.3} />
        <Character shadow x={1430} y={470 + 212 * 3.2 * 1.2} t={t} scale={3.2} facing={-1} rot={-8} />
        <g filter="url(#sticker)">
          <Character x={hx} y={headY + 212 * s} t={t} scale={s} facing={1} brow={1} mouthOpen={0.7} hands={[[hx + 40, 900], [hx + 140, 905]]} />
          <g transform={`translate(${hx + 30} 760) scale(2.6)`}>
            <rect x={0} y={0} width={34} height={46} rx={5} fill={PAPER} stroke={INK} strokeWidth={2.5} />
            <line x1={0} y1={16} x2={34} y2={16} stroke={INK} strokeWidth={2} />
          </g>
        </g>
        <Sweat x={hx - 40} y={330} t={6} amount={1} />
        <Sweat x={hx + 120} y={300} t={14} amount={1} />
        <ellipse cx={hx + 74} cy={820} rx={150} ry={130} fill="none" stroke={RED} strokeWidth={14} transform={`rotate(-10 ${hx + 74} 820)`} />
      </Overlay>
      <BigText text="9 CANS LEFT" x={40} y={30} size={220} color={YELLOW} rotate={-4} align="right" />
    </Thumb>
  );
};

// ---------- C+. DAY 1 → DAY 1,000: party vs jungle, giant faces ----------
export const ThumbDay1000Extreme: React.FC = () => {
  const t = useT();
  const abs1 = S2.from + 60;
  const abs2 = S11.from + 400;
  const s = 2.2;
  return (
    <Thumb>
      <Panel x={0} w={960} zoom={1.35} ox={1050} oy={560}>
        <Frame t={t} abs={abs1} />
      </Panel>
      <Panel x={960} w={960} zoom={2.1} ox={1150} oy={560}>
        <Frame t={t} abs={abs2} stock={0.1} rot={1} mold={1} bulge={1} dust={0.3} seedsLeft={4} soilBags={1} garden={1} />
      </Panel>
      <Overlay t={t}>
        <Burst cx={480} cy={560} color={YELLOW} opacity={0.45} />
        <g filter="url(#sticker)">
          <g transform="translate(480 1000) scale(1.5) translate(-480 -840)">
            <Cart x={480} t={t} />
          </g>
          <Character x={470} y={830} t={t} scale={2.05} pose="jump" brow={-0.5} mouth={1} mouthOpen={0.5} hands={[[230, 250], [720, 240]]} />
        </g>
        <g filter="url(#sticker)">
          <Character x={1440} y={460 + 212 * s} t={t} scale={s} facing={-1} brow={-0.4} mouth={1} item="apron" hands={[[1250, 420], null]} />
          <circle cx={1225} cy={390} r={70} fill={RED} stroke={INK} strokeWidth={5} />
          <path d="M 1205 325 l 20 14 l 20 -14 M 1225 339 l 0 -20" stroke={INK} strokeWidth={5} fill="none" />
          <ellipse cx={1200} cy={370} rx={18} ry={10} fill="#fff" opacity={0.7} />
        </g>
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
        <Arrow from={[760, 930]} to={[1150, 880]} width={30} />
      </Overlay>
      <BigText text="DAY 1" x={40} y={30} size={200} />
      <BigText text="DAY 1,000" x={30} y={30} size={180} color={RED} align="right" rotate={3} />
    </Thumb>
  );
};
