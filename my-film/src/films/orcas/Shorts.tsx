import React from "react";
import { ShortFromFilm, ShortSpec, shortFrames } from "../../components/Short";
import { VoiceManifest } from "../../components/Voiceover";
import { RaisedByOrcas } from "./Orcas";
import manifestJson from "./voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const TITLE = "Raised by Orcas";

// (1) the action hook, (2) the cliffhanger before the twist, (3) the wildest real fact
export const ORCA_SHORTS: Record<string, ShortSpec> = {
  charge: { from: 0, to: 855, hook: ["A KILLER WHALE", "CHARGED AT ME"], endLine: "SO WHY THE FISH?" },
  gone: { from: 4220, to: 5314, hook: ["THE GRANDMOTHER", "NEVER CAME BACK"], endLine: "HOW DOES HE SAVE THEM?" },
  offer: { from: 2122, to: 3316, hook: ["WILD ORCAS", "OFFER US FOOD?!"], endLine: "FIND OUT WHY THEY DO IT" },
};

const make = (key: string): React.FC => {
  const C: React.FC = () => <ShortFromFilm spec={ORCA_SHORTS[key]} manifest={VO} Film={RaisedByOrcas} filmTitle={TITLE} />;
  return C;
};
export const ShortOrcasCharge = make("charge");
export const ShortOrcasGone = make("gone");
export const ShortOrcasOffer = make("offer");
export const orcaShortFrames = (key: string) => shortFrames(ORCA_SHORTS[key]);
