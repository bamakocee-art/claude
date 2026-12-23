// Vertical Shorts cut from "I Sank to the Bottom of the Mariana Trench…". Each opens with a narrated
// one-line setup over a frozen teaser frame, keeps the premise on screen, and ends on a narrated cliffhanger.
import React from "react";
import { ShortFromFilm, ShortSpec, shortFrames } from "../../components/Short";
import { VoiceManifest } from "../../components/Voiceover";
import { AbyssFilm } from "./Abyss";
import manifestJson from "./voiceover.generated.json";
import shortsVoice from "../abyss-shorts/voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SV = shortsVoice as VoiceManifest;
const TITLE = "I Sank to the Bottom of the Mariana Trench";
const line = (id: string) => {
  const sc = SV.scenes.find((x) => x.id === id)!;
  return { text: sc.chunks[0].text, frames: sc.durationInFrames };
};

// (1) the scariest moment, (2) the cliffhanger before the twist, (3) the wildest real-science fact
export const ABYSS_SHORTS: Record<string, ShortSpec> = {
  angler: {
    from: 2558, to: 3379, hook: ["A LIGHT IN THE DARK", "…IT'S A TRAP"],
    intro: { ...line("angler-intro"), still: 2720 }, outro: line("angler-outro"),
    context: "Alone in a glass sub, 8 km down", endLine: "WHAT HAPPENS AT THE BOTTOM?",
  },
  power: {
    from: 3379, to: 4378, hook: ["11 KM DOWN", "AND THE POWER DIES"],
    intro: { ...line("power-intro"), still: 3760 }, outro: line("power-outro"),
    context: "6 hours of air. No rescue sub.", endLine: "CAN A STICKER SAVE HIM?",
  },
  pressure: {
    from: 1610, to: 2558, hook: ["A CAR ON EVERY", "FINGERNAIL?!"],
    intro: { ...line("pressure-intro"), still: 1950 }, outro: line("pressure-outro"),
    context: "Sinking to the deepest place on Earth", endLine: "WILL THE GLASS HOLD?",
  },
};

const make = (key: string): React.FC => {
  const C: React.FC = () => <ShortFromFilm spec={ABYSS_SHORTS[key]} manifest={VO} Film={AbyssFilm} filmTitle={TITLE} />;
  return C;
};
export const ShortAbyssAngler = make("angler");
export const ShortAbyssPower = make("power");
export const ShortAbyssPressure = make("pressure");
export const abyssShortFrames = (key: string) => shortFrames(ABYSS_SHORTS[key]);
