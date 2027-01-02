// Vertical, text-free Shorts cut from "The 7 Levels of Corruption": narrated setup over a frozen teaser frame,
// the film clip, and a narrated cliffhanger that points to the full video.
import React from "react";
import { ShortFromFilm, ShortSpec, shortFrames } from "../../components/Short";
import { VoiceManifest } from "../../components/Voiceover";
import { CorruptionFilm } from "./Corruption";
import manifestJson from "./voiceover.generated.json";
import shortsVoice from "../corruption-shorts/voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SV = shortsVoice as VoiceManifest;
const TITLE = "The 7 Levels of Corruption";
const line = (id: string) => {
  const sc = SV.scenes.find((x) => x.id === id)!;
  return { text: sc.chunks[0].text, frames: sc.durationInFrames };
};

// (1) level 7, (2) the bribe cliffhanger (ends before his choice), (3) the wallet experiment
export const CORRUPTION_SHORTS: Record<string, ShortSpec> = {
  seven: { from: 4985, to: 5835, intro: { ...line("seven-intro"), still: 5100 }, outro: line("seven-outro"), textless: true, focus: 960 },
  bribe: { from: 3435, to: 4177, intro: { ...line("bribe-intro"), still: 4000 }, outro: line("bribe-outro"), textless: true, focus: 900 },
  wallet: { from: 518, to: 1441, intro: { ...line("wallet-intro"), still: 1000 }, outro: line("wallet-outro"), textless: true, focus: 1000 },
};

const make = (key: string): React.FC => {
  const C: React.FC = () => <ShortFromFilm spec={CORRUPTION_SHORTS[key]} manifest={VO} Film={CorruptionFilm} filmTitle={TITLE} />;
  return C;
};
export const ShortCorruptionSeven = make("seven");
export const ShortCorruptionBribe = make("bribe");
export const ShortCorruptionWallet = make("wallet");
export const corruptionShortFrames = (key: string) => shortFrames(CORRUPTION_SHORTS[key]);
