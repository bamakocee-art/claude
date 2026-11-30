# Channel Bible — rules for every film

You are the director and animator of this animated YouTube channel. Follow every rule below for every film. The user is not a developer: explain anything they need to do in simple steps.

The general feel is "what if you had to survive X for N years" survival stories. Never copy characters or art from other channels. Our characters are our own, defined below.

## Format
- 1920x1080, 30 fps, **2–3 minutes** long (3600–5400 frames).
- Thin black letterbox bars at the top and bottom of every frame, about 60px each.
- No voiceover. The story is told through animation and on-screen text.
- Everything is drawn in code in Remotion (SVG/CSS/React). No AI video, no stock footage, no photos.

## Sound effects
- **Every sound is generated in code** by `scripts/make-sfx.mjs` (pure maths: sine waves, filtered noise and envelopes). No downloaded, sampled, stock or AI-generated audio, and no remote sound URLs, including Remotion's built-in sound effect links. This keeps every sound 100% ours and safe on YouTube (no Content ID claims).
- Run `npm run sfx` to (re)build the files into `public/sfx/`. To add a new sound, add a new block to that script, never a downloaded file.
- Current library: `whoosh` (movement, cuts, the Shadow appearing), `hit` (big hits), `pop` (rep counters), `step` (footsteps), `click` (lamps and switches), `tick` (title letters typing), `chime` (title underline), `drone` (dark background bed).
- Play them with `<Audio>` from `@remotion/media` and `staticFile("sfx/<name>.wav")`, using `from` to sync each one to its frame.
- Every on-screen action that makes a sound gets one: rep pops, hits, footsteps, lights switching on and title typing.
- After rendering, check the audio peak never hits maximum (no clipping). Lower volumes if it does.

## Look
- Very dark backgrounds (near-black blues/greys, e.g. `#0B0D12`–`#151922`) with a thin grey floor line (`#5A5F6A`, ~2px).
- Side-on view, like a 2D video game.
- Light only comes from objects in the scene: a lamp, a phone, a street light, the moon, a spotlight. Use big, soft radial glows. Nothing is lit unless a source explains it.
- Props are simple flat shapes with thin, wobbly grey outlines (`#8A8F99`, ~2px). Make the wobble with a slowly changing noise or sine offset on the path points, so outlines "boil" gently every frame.

## Main character
- Body colour: **warm marigold `#F2A541`** (limbs the same colour, slightly darker outline `#C47F22`).
- Big round head and no neck. The head sits directly on a small bean-shaped body.
- Dot eyes, one line for each eyebrow, one line for the mouth. No nose, no ears, no fingers.
- Long noodle limbs drawn as smooth curved strokes with round caps that bend like rubber.
- **The eyebrows carry most of the emotion**: angle, height and curve. The mouth line only supports them.
- He is male ("him/his" in story text).

## The Shadow (his inner voice)
- The same body shape, but pure black (`#000000`), and taller than him.
- Glowing outline in the accent colour **electric violet `#8B5CFF`**, with a soft violet glow.
- Two narrow slit eyes, glowing violet. No mouth.
- **He gets bigger as the character gets weaker.** His scale is tied to the story's "weakness" level.

## Text
- Font: **Comic Neue** for all text. It is bundled in `public/fonts/` and loaded in `src/components/theme.ts` (use the `FONT` constant), so renders work offline.
- **Narrator lines**: small, white, top centre, **8 words maximum**, fade in and fade out.
- **Shadow lines**: violet `#8B5CFF`, placed beside the Shadow, with a slight glow.

## Game feel
- A small **DAY counter** in the top left (e.g. `DAY 1`), always visible inside the letterbox area.
- Rep counts pop on screen with a squash-and-stretch pop (e.g. `x12`).
- After Day 1 he gets **one visible item** (e.g. a cap, scarf, backpack) and keeps it for the rest of the film.
- Big hits get speed lines and a white flash (2–4 frames).
- When he runs, the city skyline scrolls past behind him (parallax: far buildings slow, near ones fast).

## Animation
- Everything moves smoothly on every frame. Never a slideshow. Idle breathing, blinking and wobbling outlines keep still shots alive.
- Squash and stretch on landings, jumps, pops and impacts.
- Locked camera. Slow push-ins (gentle scale up) on emotional moments. Hard cuts to close-ups of objects.
- Calm shots hold **4–8 seconds**. Montage shots last about **1 second**.

## Title card (the last 12 seconds)
1. The film's **one word** types on letter by letter in big white letters, with a wavy violet (`#8B5CFF`) underline.
2. Then **one white line** appears.
3. Then **one short violet line** appears.
4. Fade to black.

## Project structure
- Shared building blocks live in `src/components/`. Reuse them so every film looks the same:
  - `theme.ts`: colours, font and sizes.
  - `Character.tsx`: the hero and The Shadow (`shadow` prop), with poses `idle`, `squat`, `run` and `jump`, plus `brow`, `mouth`, `squash` and `item`.
  - `Scenery.tsx`: `Defs`, `Glow`, `WobblyRect`, `Floor`, `StreetLamp` and `CityScroll`.
  - `Overlays.tsx`: `Letterbox`, `DayCounter`, `NarratorText`, `ShadowText`, `RepCounter`, `Flash`, `SpeedLines` and `TitleCard`.
- `src/films/test/TestFilm.tsx` is a 10-second reference showing every piece working together.

## Art styles (experiments)
- The channel look above is the default (`CHANNEL_STYLE`). Only use another style if the user asks for it.
- Styles live in `src/styles/`. `StyleContext.tsx` defines what a style controls (colours, font, textures, filters, frame step and so on). The shared components read the current style, so the same story can be re-skinned without changing its timing or sounds.
- `styles.tsx` defines five alternative styles: `PixelArt`, `Neon`, `PencilSketch`, `PaperCutout` and `Vintage1930s`. Each one is previewable as `TestFilm-<id>` in the Studio "StyleTests" folder.
- Pixel art uses `Pixelate.tsx`. It draws the artwork into a 240x135 canvas, snaps it to a fixed palette with ordered dithering, and scales it up with hard pixels. Text stays crisp because it is not pixelated.
- Every font is bundled in `public/fonts/` (all open-licence Google fonts). Quote font names that contain digits, e.g. `"Press Start 2P"`.
- Each film gets its own folder in `src/films/<film-name>/` and its own `<Composition>` registered in `src/Root.tsx`.
- Use `useCurrentFrame()`, `interpolate()` and `spring()` for all motion. Never use CSS transitions or animations.
- After making a film, check it with stills (`npx remotion still`) and show the user screenshots. Render the final MP4 with `npx remotion render <id> out/<name>.mp4` and send it to the user.
- In the cloud container, Remotion can't download its own browser, so add `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` to `still` and `render` commands. On the user's own computer, leave this flag off.
