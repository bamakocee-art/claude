// Vertical Shorts cut from "I Was Raised by Street Dogs…". Each opens with a narrated one-line setup over a
// frozen teaser frame, keeps the premise on screen, and ends on a narrated cliffhanger (Open-Loop Chaining).
import React from "react";
import { ShortFromFilm, ShortSpec, shortFrames } from "../../components/Short";
import { VoiceManifest } from "../../components/Voiceover";
import { DogsFilm } from "./Dogs";
import manifestJson from "./voiceover.generated.json";
import shortsVoice from "../dogs-shorts/voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SV = shortsVoice as VoiceManifest;
const TITLE = "I Was Raised by Street Dogs";
const line = (id: string) => {
  const sc = SV.scenes.find((x) => x.id === id)!;
  return { text: sc.chunks[0].text, frames: sc.durationInFrames };
};

// (1) the scariest moment, (2) the cliffhanger before the rescue, (3) the wildest real fact
export const DOGS_SHORTS: Record<string, ShortSpec> = {
  standoff: {
    from: 5213, to: 6066, hook: ["6 STREET DOGS", "VS THE POLICE"],
    intro: { ...line("standoff-intro"), still: 5880 }, outro: line("standoff-outro"),
    context: "He's lived with a dog pack for 2 years", endLine: "WHY DO THEY OBEY HIM?",
  },
  winter: {
    from: 4843, to: 5457, hook: ["-30°C AND THE", "HEAT GOES OFF"],
    intro: { ...line("winter-intro"), still: 5100 }, outro: line("winter-outro"),
    context: "A boy and 6 street dogs, one winter", endLine: "DOES ANYONE FOLLOW?",
  },
  metro: {
    from: 3117, to: 3851, hook: ["STREET DOGS", "RIDE THE METRO?!"],
    intro: { ...line("metro-intro"), still: 3350 }, outro: line("metro-outro"),
    context: "Raised by a pack of street dogs", endLine: "ARE THEY USING HIM?",
  },
};

const make = (key: string): React.FC => {
  const C: React.FC = () => <ShortFromFilm spec={DOGS_SHORTS[key]} manifest={VO} Film={DogsFilm} filmTitle={TITLE} />;
  return C;
};
export const ShortDogsStandoff = make("standoff");
export const ShortDogsWinter = make("winter");
export const ShortDogsMetro = make("metro");
export const dogsShortFrames = (key: string) => shortFrames(DOGS_SHORTS[key]);
