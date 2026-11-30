import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Comic Neue is bundled in public/fonts (open font licence), so renders work offline.
export const FONT = "Comic Neue";
loadFont({ family: FONT, url: staticFile("fonts/ComicNeue-Regular.woff2"), weight: "400" });
loadFont({ family: FONT, url: staticFile("fonts/ComicNeue-Bold.woff2"), weight: "700" });

export const C = {
  bg: "#0B0D12",
  bg2: "#151922",
  floor: "#5A5F6A",
  outline: "#8A8F99",
  hero: "#F2A541",
  heroLine: "#C47F22",
  accent: "#8B5CFF",
  white: "#F4F4F4",
  lampLight: "#FFD48A",
  moonLight: "#BFD4FF",
  scarf: "#D6455D",
};

export const W = 1920;
export const H = 1080;
export const BAR = 60; // letterbox bar height
export const GROUND = 840; // y of the floor line
