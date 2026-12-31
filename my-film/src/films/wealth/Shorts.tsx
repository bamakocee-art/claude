// Vertical, text-free Shorts cut from "The 7 Levels of Wealth": narrated setup over a frozen teaser frame,
// the film clip, and a narrated cliffhanger that points to the full video.
import React from "react";
import { ShortFromFilm, ShortSpec, shortFrames } from "../../components/Short";
import { VoiceManifest } from "../../components/Voiceover";
import { WealthFilm } from "./Wealth";
import manifestJson from "./voiceover.generated.json";
import shortsVoice from "../wealth-shorts/voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SV = shortsVoice as VoiceManifest;
const TITLE = "The 7 Levels of Wealth";
const line = (id: string) => {
  const sc = SV.scenes.find((x) => x.id === id)!;
  return { text: sc.chunks[0].text, frames: sc.durationInFrames };
};

// (1) the penny trick, (2) the crash cliffhanger (ends before the recovery), (3) how big a billion is
export const WEALTH_SHORTS: Record<string, ShortSpec> = {
  penny: { from: 2839, to: 3540, intro: { ...line("penny-intro"), still: 3420 }, outro: line("penny-outro"), textless: true, focus: 960 },
  crash: { from: 4503, to: 5435, intro: { ...line("crash-intro"), still: 5230 }, outro: line("crash-outro"), textless: true, focus: 960 },
  billion: { from: 6818, to: 7754, intro: { ...line("billion-intro"), still: 7120 }, outro: line("billion-outro"), textless: true, focus: 720 },
};

const make = (key: string): React.FC => {
  const C: React.FC = () => <ShortFromFilm spec={WEALTH_SHORTS[key]} manifest={VO} Film={WealthFilm} filmTitle={TITLE} />;
  return C;
};
export const ShortWealthPenny = make("penny");
export const ShortWealthCrash = make("crash");
export const ShortWealthBillion = make("billion");
export const wealthShortFrames = (key: string) => shortFrames(WEALTH_SHORTS[key]);
