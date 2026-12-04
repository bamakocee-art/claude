// The channel narrator: plays the Kokoro voiceover made by `npm run voice -- <film>`
// and gives every scene its locked start frame and length.
import React from "react";
import { Audio } from "@remotion/media";
import { staticFile } from "remotion";

export type VoiceChunk = { file: string; text: string; tokens: number; seconds: number; fromFrame: number };
export type VoiceScene = { id: string; from: number; durationInFrames: number; voiceSeconds: number; chunks: VoiceChunk[] };
export type VoiceManifest = { film: string; voice: string; speed: number; fps: number; beatSeconds: number; totalFrames: number; scenes: VoiceScene[] };

// Look up a scene's locked timing by id: { from, dur }.
export const voiceScenes = (m: VoiceManifest) => {
  const map: Record<string, { from: number; dur: number }> = {};
  for (const s of m.scenes) map[s.id] = { from: s.from, dur: s.durationInFrames };
  return map;
};

// All narrator lines, each at its exact frame. Keep the voice at full volume; mix SFX under it.
export const VoiceTrack: React.FC<{ manifest: VoiceManifest; volume?: number }> = ({ manifest, volume = 1 }) => (
  <>
    {manifest.scenes.flatMap((s) =>
      s.chunks.map((c, i) => (
        <Audio key={`${s.id}-${i}`} name={`VO ${s.id}-${i}`} from={s.from + c.fromFrame} src={staticFile(c.file)} volume={volume} />
      )),
    )}
  </>
);
