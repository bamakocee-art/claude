import React from "react";
import { ShortFromFilm, ShortSpec, shortFrames } from "../../components/Short";
import { VoiceManifest } from "../../components/Voiceover";
import { RaisedByDinosaurs } from "./Dinos";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const TITLE = "Raised by Dinosaurs";

export const DINO_SHORTS: Record<string, ShortSpec> = {
  trex: { from: 1231, to: 2656, hook: ["A T. REX", "CHASED ME"], endLine: "WHAT HAPPENS TO HIM NEXT?" },
  asteroid: { from: 5135, to: 6700, hook: ["THE ASTEROID", "HITS IN 2 DAYS"], endLine: "CAN DAD SAVE HIM IN TIME?" },
  birds: { from: 7217, to: 8304, focus: 880, hook: ["DINOSAURS", "NEVER DIED?!"], endLine: "SEE HOW HE GOT HOME" },
};

const make = (key: string): React.FC => {
  const C: React.FC = () => <ShortFromFilm spec={DINO_SHORTS[key]} manifest={VO} Film={RaisedByDinosaurs} filmTitle={TITLE} />;
  return C;
};
export const ShortDinosTRex = make("trex");
export const ShortDinosAsteroid = make("asteroid");
export const ShortDinosBirds = make("birds");
export const dinoShortFrames = (key: string) => shortFrames(DINO_SHORTS[key]);
