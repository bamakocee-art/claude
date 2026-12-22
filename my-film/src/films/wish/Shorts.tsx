// Vertical Shorts cut from "I Found a Wish Machine in My Room…". Each one opens with a narrated
// one-line setup (so a stranger gets the premise in 5 s), keeps the premise on screen, and ends on a
// narrated cliffhanger that points to the full video.
import React from "react";
import { ShortFromFilm, ShortSpec, shortFrames } from "../../components/Short";
import { VoiceManifest } from "../../components/Voiceover";
import { WishMachineFilm } from "./Wish";
import manifestJson from "./voiceover.generated.json";
import shortsVoice from "../wish-shorts/voiceover.generated.json";

const VO = manifestJson as VoiceManifest;
const SV = shortsVoice as VoiceManifest;
const TITLE = "I Found a Wish Machine";
const line = (id: string) => {
  const sc = SV.scenes.find((x) => x.id === id)!;
  return { text: sc.chunks[0].text, frames: sc.durationInFrames };
};

// (1) the wildest real fact, (2) the mystery, (3) the cliffhanger before his choice
export const WISH_SHORTS: Record<string, ShortSpec> = {
  pizza: {
    from: 1014, to: 1942, hook: ["A PIZZA FROM NOTHING", "= A NUCLEAR BOMB?!"],
    intro: { ...line("pizza-intro"), still: 780 }, outro: line("pizza-outro"),
    context: "He found a machine that grants ANY wish", endLine: "WHERE DID IT COME FROM?",
  },
  missing: {
    from: 2861, to: 3544, hook: ["EVERY WISH", "STEALS SOMETHING"],
    intro: { ...line("missing-intro"), still: 40 }, outro: line("missing-outro"),
    context: "Wish machine rule: it never MAKES anything", endLine: "WHOSE DOG IS IT?",
  },
  pepper: {
    from: 3544, to: 4299, hook: ["HE WISHED FOR", "A DOG… UH OH"],
    intro: { ...line("pepper-intro"), still: 3900 }, outro: line("pepper-outro"),
    context: "Every wish is STOLEN from someone", endLine: "DOES HE PULL THE LEVER?",
  },
};

const make = (key: string): React.FC => {
  const C: React.FC = () => <ShortFromFilm spec={WISH_SHORTS[key]} manifest={VO} Film={WishMachineFilm} filmTitle={TITLE} />;
  return C;
};
export const ShortWishPizza = make("pizza");
export const ShortWishMissing = make("missing");
export const ShortWishPepper = make("pepper");
export const wishShortFrames = (key: string) => shortFrames(WISH_SHORTS[key]);
