# PLEX — finished videos

Every finished film is added to the bottom of this log (see `my-film/CLAUDE.md`).
Render any of them from the `my-film` folder with `npx remotion render <composition> out/<file>.mp4`.

| # | Title | Word | Length | Composition | Output file | Narrator | Finished |
|---|-------|------|--------|-------------|-------------|----------|----------|
| 1 | What If You Stayed in Bed for a Year? | RISE | 2:28 | `YearInBed` | `out/year-in-bed.mp4` | none (text + SFX) | 2026-11-30 |
| 2 | What If You Were Trapped in an Elevator for 30 Days? | PRESS | 2:28 | `Elevator` | `out/elevator.mp4` | none (text + SFX) | 2026-11-30 |
| 3 | What If You Fell Into the Mariana Trench? | LIGHTER | 2:28 | `Trench` | `out/trench.mp4` | none (text + SFX) | 2026-12-01 |
| 4 | What If You Didn't Sleep for 11 Days? | REST | 2:28 | `NoSleep` | `out/no-sleep.mp4` | none (text + SFX) | 2026-12-02 |
| 5 | What If You Were Trapped in a Grocery Store Forever? | GROW | 2:28 | `Grocery` | `out/grocery.mp4` | none (text + SFX) | 2026-12-02 |
| 6 | What If You Could Never Feel Pain? | ALARM | 4:57 | `NeverFeelPain` | `out/never-feel-pain.mp4` | Kokoro `am_michael` 1.05x | 2026-12-04 |
| 7 | What If You Shrunk 1 Inch Every Single Day? | SMALL | 4:49 | `Shrinking` | `out/shrinking.mp4` | Kokoro `am_michael` 1.05x | 2026-12-05 |
| 8 | What If You Never Stopped Growing? | ROOM | 4:50 | `Growing` | `out/growing.mp4` | Kokoro `am_michael` 1.05x | 2026-12-06 |
| 9 | What If Your IQ Doubled Every Minute? | ENOUGH | 4:45 | `IQDoubling` | `out/iq-doubling.mp4` | Kokoro `am_michael` 1.05x | 2026-12-07 |
| 10 | What If You Were Raised by Wolves in the Arctic? | PACK | 5:03 | `RaisedByWolves` | `out/raised-by-wolves.mp4` | Kokoro `am_michael` 1.05x | 2026-12-08 |
| 11 | What If You Were Trapped Inside a Video Game for 100 Days? | CONTINUE | 4:44 | `TrappedInGame` | `out/trapped-in-a-video-game.mp4` | Kokoro `am_michael` 1.05x | 2026-12-10 |

## Notes

1. **Year in Bed** — bedroom set, muscle-loss "muscle" setting, red nightcap. Thumbnails: `YearInBed-Thumbnails`.
2. **Elevator** — elevator car set, press counter to x10,000, red marker tally marks. Thumbnails: `Elevator-Thumbnails`.
3. **Trench** — deep-sea pod, depth/pressure counters, ballast ending, red headlamp. Thumbnails: `Trench-Thumbnails`.
4. **No Sleep** — apartment set, hallucination wobble, hours-awake counter, red mug, on-screen safety note. Thumbnails: `NoSleep-Thumbnails`.
5. **Grocery** — store set, spoiling food, cans-left counter, growing garden, red apron; narrator captions moved to the bottom of the frame for readability. Thumbnails: `Grocery-Thumbnails` (including "-Extreme" versions).
6. **Never Feel Pain** — first narrated film (31 voiceover clips, scenes locked to voice + 0.25 s). Hour 1 → Day 3 → Week 2 → Month 3 → Year 1 stages, injury counter to x47, red medical bracelet, nerve/eye/belly diagrams, Shadow reveal in Year 1. Voice clips are levelled automatically by `npm run voice`.
7. **Shrinking** — 23 narrated scenes (voice-locked), day + height counters with size comparisons (10-year-old → toddler → cat → mouse → beetle), square-cube law explainer, baggy-clothes look, red tape measure, macro sets (carpet jungle, cat, water drop, windowsill world), dandelion-seed ending. Thumbnail: `Thumb-ShrinkSplit` (channel split-screen standard).
8. **Growing** — mirror of Shrinking: one inch a day upward, 23 voice-locked scenes, height counter with comparisons (tallest human ever → giraffe → house → 3-story building), growth-plate and square-cube explainers, too-small clothes (`tight`), red cap that ends up perched on his head (`capSmall`), indoor 5.39 px/in and outdoor 2 px/in scales, new props HouseFront/SmallCar/PowerPole/BlueWhale, ocean ending with a blue whale. Thumbnail: `Thumb-GrowSplit`.
9. **IQ Doubling** — 23 voice-locked scenes, MINUTE / IQ / "1 min feels like" counters (doubling maths), idea bulb that brightens each doubling, red glasses (new `glasses` item), his friend (new `tint` + `hair` props), bell-curve, brain-energy and neuron speed-limit explainers, frozen-time world (cool wash), warm sunbeam ending. New shared prop `Dog`. Thumbnail: `Thumb-IQSplit`.
10. **Raised by Wolves** — 24 voice-locked scenes, AGE counter (0 → 16) with the boy growing scene by scene, cold-open hook ("you'll know the insane reason why") and a planted twist: the grey she-wolf's faded red collar (shown from scene 4) reveals she is Luna, the family's husky-wolf from the crashed plane, and the helicopter scientist is his mother. Red blanket → red scarf item, hide cape from age 10 (`parts` back/front), bone spear. New shared props `Wolf` (run/walk/howl/lie/sniff, ears flat, tail up, collar, glowing eyes), `MuskOx`, `Caribou`, `Hare`, `Helicopter`, `CrashedPlane`, `Tundra` (night, aurora, snow, blizzard, scroll), `RockDen`; new sounds howl, wind, crunch, growl, heli, crash; new single-scene thumbnail kit in `Thumb.tsx` (`HookText`, `FrontFace`, `ThumbBolt`). Thumbnail: `Thumb-WolvesSingle`.
11. **Trapped in a Video Game** — 22 voice-locked scenes, DAY counter (1 → 100) plus a 3-heart LIVES row that breaks and refills, red headband power-up (new `headband` item). Our own pencil-sketch platformer (no real game copied): new shared props `GameWorld` (blocky hills, smiling frozen sun, gaps), `GameBlock`, `Platform`, `GameCoin`, `SpikeRow`, `SpikeBlob` (with hitbox), `RobotBoss`, `Checkpoint`, `SkyController`, `SpeechBubble`, `CodeLayer`. Real game facts: 60 fps frames, coyote time, small enemy hitboxes, 255 overflow kill screen. Twist: Player One (blue, cap, "P1" tag) drops in on day 40, so he was a background character with free will all along; he secretly helps the kid, takes the boss laser on day 99, and the kid presses CONTINUE. Credits name a "SECRET HELPER". New sounds coin, powerup, hurt, gameover, glitch, laser, chiptune (quiet game tune loop). Thumbnail: `Thumb-GameSingle`.
