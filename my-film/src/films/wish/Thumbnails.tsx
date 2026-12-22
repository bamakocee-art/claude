// Three YouTube thumbnails for "I Found a Wish Machine in My Room… Then the Neighbours Started Losing
// Things" (1280x720 stills) for Test & Compare. Growth rules: the machine / the pile is HUGE, the boy is
// smaller, text is never the title, a new colour scheme (neon green + purple), no arrows.
import React from "react";
import { useT } from "../../styles/StyleContext";
import { Character } from "../../components/Character";
import { Defs, Glow, Pup, WishMachine } from "../../components/Scenery";
import { FrontFace, HookText, Thumb } from "../../components/Thumb";
import { Pile } from "./Wish";

const INK = "#1E1E1E";
const BG = "linear-gradient(160deg, #1A0B33 0%, #3B1670 55%, #5B2A9E 100%)";

// A — a giant glowing wish machine, the boy small at its foot, reaching for the lever
export const ThumbWishA: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Glow id="twa" cx={1250} cy={520} r={800} color="#7BE38A" intensity={0.75} />
        <rect x={0} y={960} width={1920} height={120} fill="#24104A" />
        <g filter="url(#sticker)">
          <WishMachine x={1180} floor={1010} t={t} s={1.85} glow={1} sparks={1} screen="WISH?" pull={0.15} />
        </g>
        <g filter="url(#sticker)">
          <Character x={420} y={1000} t={t} scale={1.1} facing={1} brow={-0.6} mouth={0.9} mouthOpen={0.3} hands={[[330, 640], [560, 600]]} />
        </g>
      </svg>
      <HookText top="ANY WISH" bottom="1 RULE" size={190} />
    </Thumb>
  );
};

// B — the boy grinning on a mountain of stuff; through the window a girl cries with an empty lead
export const ThumbWishB: React.FC = () => {
  const t = useT();
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Glow id="twb" cx={1000} cy={760} r={800} color="#7BE38A" intensity={0.5} />
        <g transform="translate(-180 160) scale(1.12)">
          <Pile t={t} level={1} />
        </g>
        <g transform="translate(-260 -10) scale(1.12)">
          <Pile t={t} level={0.7} />
        </g>
        <g transform="translate(-60 300) scale(1.0)">
          <Pile t={t} level={1} />
        </g>
        {/* the window, with Ivy crying outside */}
        <g filter="url(#sticker)">
          <rect x={1420} y={140} width={420} height={380} fill="#1F2A52" stroke={INK} strokeWidth={8} />
          <Character x={1630} y={560} t={t} scale={0.95} facing={-1} tint="#9ED9C4" hair brow={1} mouth={-0.8} mouthOpen={0.5} hands={[[1560, 420], [1700, 360]]} />
          <path d="M 1560 420 q 30 60 10 110" stroke="#D6455D" strokeWidth={8} fill="none" />
          <line x1={1630} y1={140} x2={1630} y2={520} stroke={INK} strokeWidth={8} />
          <line x1={1420} y1={330} x2={1840} y2={330} stroke={INK} strokeWidth={8} />
        </g>
        <circle cx={1630} cy={330} r={230} fill="none" stroke="#FFE14D" strokeWidth={10} strokeDasharray="26 18" />
        <g filter="url(#sticker)">
          <Character x={1000} y={775} t={t} scale={1.35} facing={1} item="crown" brow={-0.5} mouth={1} mouthOpen={0.3} hands={[[820, 485], [1180, 455]]} />
        </g>
      </svg>
      <HookText top="WHERE'S IT" bottom="FROM?" size={170} />
    </Thumb>
  );
};

// C — shocked close-up of the boy reading the tiny label, the label circled
export const ThumbWishC: React.FC = () => {
  const t = useT();
  const cx = 1340;
  const cy = 520;
  const s = 2.3;
  return (
    <Thumb>
      <div style={{ position: "absolute", inset: 0, background: BG }} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs t={t} />
        <Glow id="twc" cx={520} cy={760} r={520} color="#7BE38A" intensity={0.7} />
        <g filter="url(#sticker)">
          <Character x={cx} y={cy + 212 * s} t={t} scale={s} facing={-1} item="crown" hands={[[cx - 420, cy + 330], [cx + 260, cy + 120]]} />
        </g>
        <FrontFace cx={cx} cy={cy} s={s} mode="shock" />
        {/* the label, held up */}
        <g filter="url(#sticker)" transform="rotate(-8 520 760)">
          <rect x={240} y={640} width={560} height={240} fill="#F3EEE3" stroke={INK} strokeWidth={8} />
          <text x={520} y={735} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={66} fill={INK}>
            EVERY WISH MUST
          </text>
          <text x={520} y={820} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={66} fill="#D6455D">
            COME FROM...
          </text>
        </g>
        <ellipse cx={520} cy={760} rx={340} ry={190} fill="none" stroke="#FFE14D" strokeWidth={12} strokeDasharray="30 20" transform="rotate(-8 520 760)" />
        <g filter="url(#sticker)">
          <Pup x={1720} floor={1060} t={t} s={1.1} facing={-1} wag={0} lookUp={0.6} />
        </g>
      </svg>
      <HookText top="READ THE" bottom="LABEL" size={180} />
    </Thumb>
  );
};
