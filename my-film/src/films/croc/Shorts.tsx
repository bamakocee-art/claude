// Vertical Shorts cut from "I Was Raised by Crocodiles…". Text-free (the user's choice from this film on):
// a narrated one-line setup over a frozen teaser frame, the film clip, and a narrated cliffhanger.
import React from "react";
import { ShortFromFilm, ShortSpec, shortFrames } from "../../components/Short";
import { VoiceManifest } from "../../components/Voiceover";
import { CrocFilm } from "./Croc";
import manifestJson from "./voiceover.generated.json";
import shortsVoice from "../croc-shorts/voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SV = shortsVoice as VoiceManifest;
const TITLE = "I Was Raised by Crocodiles";
const line = (id: string) => {
  const sc = SV.scenes.find((x) => x.id === id)!;
  return { text: sc.chunks[0].text, frames: sc.durationInFrames };
};

// (1) the hook: the flood + the jaws everyone saw, (2) the cliffhanger: Scar + the drought, (3) the real fact
export const CROC_SHORTS: Record<string, ShortSpec> = {
  jaws: { from: 395, to: 1392, intro: { ...line("jaws-intro"), still: 150 }, outro: line("jaws-outro"), textless: true, focus: 900 },
  scar: { from: 3711, to: 4652, intro: { ...line("scar-intro"), still: 3870 }, outro: line("scar-outro"), textless: true, focus: 900 },
  mother: { from: 1392, to: 2164, intro: { ...line("mother-intro"), still: 1800 }, outro: line("mother-outro"), textless: true, focus: 860 },
};

const make = (key: string): React.FC => {
  const C: React.FC = () => <ShortFromFilm spec={CROC_SHORTS[key]} manifest={VO} Film={CrocFilm} filmTitle={TITLE} />;
  return C;
};
export const ShortCrocJaws = make("jaws");
export const ShortCrocScar = make("scar");
export const ShortCrocMother = make("mother");
export const crocShortFrames = (key: string) => shortFrames(CROC_SHORTS[key]);
