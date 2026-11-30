// YouTube thumbnails for "What If You Stayed in Bed for a Year?" (1280x720 stills).
// Each one is drawn in the film's 1920x1080 space and scaled down to 1280x720.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { GROUND } from "../../components/theme";
import { Sweat } from "../../components/Scenery";
import { BigText, INK, PAPER, Panel, RED, Thumb, VIOLET } from "../../components/Thumb";
import { HeroInBed, Room, S, ShadowOnBed } from "./YearInBed";
// ---------- 1. BEFORE / AFTER ----------
export const ThumbBeforeAfter: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <Panel x={0} w={960} zoom={2} ox={1290} oy={610}>
        <Room t={t} seasonT={0} sunUp={1} lamp={0} beam={{ target: [1300, 600], intensity: 0.8 }}>
          <Character x={1300} y={GROUND} t={t} scale={S} muscle={1} flex={1} brow={-0.6} mouth={0.9} />
        </Room>
      </Panel>
      <Panel x={960} w={960} zoom={1.6} ox={820} oy={470}>
        <Room
          t={t}
          seasonT={3.2}
          night={1}
          sunUp={0}
          lamp={1}
          dark={0.7}
          plates={14}
          remote
          sink={18}
          sinkX={1060}
          shadow={<ShadowOnBed t={t} s={2.3} hipX={1060} rot={-20} />}
        >
          <HeroInBed t={t} muscle={0.05} brow={1} mouth={-0.65} />
        </Room>
      </Panel>
      {/* torn-paper divider */}
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <path
          d={Array.from({ length: 23 }, (_, i) => `${i === 0 ? "M" : "L"} ${960 + (i % 2 ? 14 : -14)} ${i * 50 - 10}`).join(" ")}
          stroke={INK}
          strokeWidth={30}
          fill="none"
          strokeLinejoin="round"
        />
        <path
          d={Array.from({ length: 23 }, (_, i) => `${i === 0 ? "M" : "L"} ${960 + (i % 2 ? 14 : -14)} ${i * 50 - 10}`).join(" ")}
          stroke={PAPER}
          strokeWidth={18}
          fill="none"
          strokeLinejoin="round"
        />
      </svg>
      <BigText text="BEFORE" x={50} y={40} size={190} />
      <BigText text="AFTER" x={50} y={40} size={190} color={RED} align="right" rotate={3} />
    </Thumb>
  );
};

// ---------- 2. WHY GET UP? ----------
export const ThumbWhyGetUp: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={1.4} ox={1010} oy={520}>
        <Room
          t={t}
          seasonT={3.2}
          night={1}
          sunUp={0}
          lamp={1}
          dark={0.72}
          plates={14}
          remote
          sink={18}
          sinkX={1060}
          shadow={<ShadowOnBed t={t} s={2.3} hipX={1060} rot={-24} />}
        >
          <HeroInBed t={t} muscle={0.08} brow={1} mouth={-0.6} headRot={20} />
        </Room>
      </Panel>
      <BigText text="WHY GET" x={70} y={70} size={210} color={VIOLET} rotate={-4} align="right" />
      <BigText text="UP?" x={150} y={290} size={240} color={VIOLET} rotate={-4} align="right" />
    </Thumb>
  );
};

// ---------- 3. 1 YEAR LATER ----------
export const ThumbYearLater: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <Panel x={0} w={1920} zoom={1.95} ox={1240} oy={610}>
        <Room
          t={t}
          seasonT={4}
          sunUp={1}
          lamp={0}
          dark={0.05}
          beam={{ target: [1400, 600], intensity: 1 }}
          plates={14}
          remote
          shadow={<ShadowOnBed t={t} s={0.55} hipX={980} facing={1} opacity={0.85} />}
        >
          <Character
            x={1390}
            y={GROUND}
            t={t + 7}
            pose="wobble"
            wobble={1}
            scale={S}
            muscle={0.12}
            rot={4}
            item="nightcap"
            brow={0.15}
            mouth={0.8}
            headRot={-12}
          />
          <Sweat x={1400} y={570} t={8} amount={1} />
        </Room>
      </Panel>
      <BigText text="1 YEAR LATER" x={50} y={50} size={180} rotate={-4} />
    </Thumb>
  );
};
