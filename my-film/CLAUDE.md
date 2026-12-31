# Channel Bible: rules for every film

You are the director and animator of this animated YouTube channel. Follow every rule below for every film, whatever the story is about. The user is not a developer: explain anything they need to do in simple steps.

The channel's look is **NEON** (the user's choice from 2026-12-31 on): glowing synthwave line art on a dark night background. Films 1–26 were pencil sketch and stay that way (`SketchStyle`); every new film is neon. Never copy characters, art or stories from other channels. Our characters are our own, defined below.

## Format
- 1920x1080, 30 fps. The length comes from the voiceover (see below); aim for whatever the user asks, usually 2–5 minutes.
- Thin black letterbox bars at the top and bottom of every frame, about 60px each.
- **Every film is narrated** by the channel's permanent narrator voice (see "Narrator voice"). The story is told through narration, animation, on-screen text and sound effects.
- Everything is drawn in code in Remotion (SVG/CSS/React). No AI video, no stock footage, no photos.

## Story shape (works for any premise)
- Every film follows one character through a challenge over time, e.g. "What if you lived 10 years in a lighthouse?" or "What if you trained every day for a year?"
- Split the film into **stages** of time (days, weeks, years, hours, whatever suits the story), shown by the progress counter.
- Arc: a calm, uneasy start → things get harder → the Shadow grows → a low point → he pushes back → an ending. The ending can be a win, a loss or bittersweet.
- Pick **one word** that sums up the film. It's used on the title card.
- **Hook in the first 3 seconds**: frame 1 already has motion and sound, and the narrator's opening line lands straight away. No slow fade-ins.

## Scripting: OPEN-LOOP CHAINING (every video, long-form AND Shorts)
The user's retention method. It applies to every narration line, every film and every Short, and it overrides any older rule below that asks for calm, slow or summary narration.

**1. Never close a loop without opening a new one.**
- Every single line or beat does two jobs: it answers the viewer's last question AND immediately opens a weirder, bigger or more urgent question.
- Shape of every script: `[LINE 1 -> QUESTION 1] -> [LINE 2 answers Q1 -> opens QUESTION 2] -> [LINE 3 answers Q2 -> opens QUESTION 3] -> ...`
- No flat summary sentences, no slow transitions, no calm backstory. If a line doesn't make the viewer think "Wait, what?!", rewrite it.

**2. Fast example style (match this energy).**
- Beat 1: reveal a concrete, alarming fact (opens Q1).
- Beat 2: answer Q1 with a twist that makes the situation worse (opens Q2).
- Beat 3: escalate with a higher stake, a deadline or an unexpected detail (opens Q3).
- Repeat every 5–10 seconds (about 15–35 words of narration per beat) until the final 5 seconds of the story, where the biggest loop finally closes. The story's last 5 seconds land just before the title card, which stays as it is.

**3. Length and density.**
- **Shorts (30–45 s):** stack 5–7 rapid open loops back to back with zero filler. The Short's narrated intro and outro count as loops too: the intro opens Q1, the outro leaves the biggest loop open and points to the full video.
- **Long-form (4–5 min):** keep a chain of micro-loops inside every milestone/act (every stage of the counter), so retention never flattens in the middle. Real-science facts are delivered as loop answers that open the next question, never as a lecture.
- Emotional beats can still slow the picture down (push-ins, held shots), but the narration over them must still open a question.

**4. Show the beat table before animating.**
Before animating any new script, show the user the whole script beat by beat in this table and wait for "go":

| BEAT | SPOKEN LINE | QUESTION OPENED |
|---|---|---|
| 1 | "…" | "…?" |

Check every row: does it answer the previous row's question? Does it open a new, bigger one? The last row closes the biggest loop.

## Narrator voice (permanent channel default)
- The narrator is **Kokoro TTS**, voice **`am_michael`**, at **1.05x** speed, American English. Use it for every film unless the user explicitly asks otherwise. Kokoro is an open-source model (Apache-2.0 licence, fine for monetised YouTube) and runs locally in this project: no online voice service, no API key.
- Workflow, always in this order:
  1. Write the narration per scene in `src/films/<film>/voiceover.json` (`{"scenes":[{"id":"hook","chunks":["..."]}]}`). Keep each chunk about **100–200 Kokoro tokens** (roughly 25–45 words, one to three sentences) for the best pacing. Very short hook lines are fine.
  2. Run `npm run voice -- <film>`. It generates one WAV per chunk in `public/voice/<film>/`, trims silence, measures each file's exact length and writes `src/films/<film>/voiceover.generated.json`.
  3. **Lock every scene's length to its voiceover + a 0.25 s beat** (the script already computes this as `durationInFrames`). Build the film's timeline from that manifest with `voiceScenes()` from `src/components/Voiceover.tsx`, and play the narration with `<VoiceTrack manifest={...} />`. Never hand-type scene lengths in a narrated film: zero dead pauses.
  4. If the script changes, rerun step 2 and the timeline updates itself.
- First run only: `pip install -r scripts/requirements-voice.txt`. The script downloads the two model files into `.voice-models/` (git-ignored) and checks their SHA-256 before using them.
- Mix: `npm run voice` levels every clip to the same loudness with peaks under -3 dBFS. Play the voice at full volume; sound effects and the drone sit under it so every word is clear. Stacked impact sounds (crack + hit + sizzle) under a voice line are the usual cause of clipping, so keep those around 0.2–0.45.
- Pace check: at 1.05x the narrator speaks about 3.3 words per second, so 1 minute of film is about 200 words of narration.

## Look: neon line art (the house style, `NEON` in `src/styles/styles.tsx`)
- **Background**: deep night, a vertical gradient `#07021A` → `#1A0533` → `#07021A`, with a starfield and thin horizontal **scanlines** over every frame (the style's Overlay does this).
- **Lines glow**: every outline is bright **cyan `#22E4FF`**, about 3–4px, run through the `neon` filter (two blurs merged under the line) so it glows. Use the style's `outline`/`propFilter` values from `useArtStyle()` instead of hard-coding colours.
- **Shapes are dark**: fills are near-black (`rgba(4,2,16,0.85)`, buildings `#05010F`, far buildings `#0B0322`), so the glowing lines carry the picture. No hatching, no paper.
- **Floor**: a glowing **magenta `#FF3DF2` perspective grid** (synthwave floor), side-on view like a 2D game.
- **Colour palette**: cyan `#22E4FF` (outlines, the hero), magenta `#FF3DF2` (accent, the floor, the Shadow), warm yellow `#FFE66D` (windows, lamps, the hero's item), sunset orange `#FF9A3C` (the moon/sun). Add one extra neon colour per film for its subject (e.g. lime `#7CFF4F`, red `#FF3B4E`) so films don't all look the same.
- **Light** comes from glowing objects in the scene (screens, lamps, fire, the moon). Show it as a soft coloured glow (`Glow`) in that object's neon colour.
- Props and scenery are simple shapes, boxes, circles and lines, drawn as glowing outlines over dark fills.
- Counters, labels and captions use the style font **Orbitron** (bundled), bright text `#E9F8FF` with a glow.

## Main character
- Neon version of the same design: **dark body `#04030C` outlined in glowing cyan `#22E4FF`** (line 4px, limbs 12px wide), glowing cyan eyes and brows.
- Big round head and no neck. The head sits directly on a small bean-shaped body.
- Dot eyes, one line for each eyebrow, one line for the mouth. No nose, no ears, no fingers.
- Long noodle limbs drawn as curved strokes with round ends that bend like rubber.
- **The eyebrows carry most of the emotion**: angle, height and curve. The mouth line only supports them.
- He is male ("him/his" in story text).
- **His item**: after the first stage he gains **one visible item** that suits the story (a scarf, cap, backpack, headphones...) and keeps it for the rest of the film. In neon it glows **yellow `#FFE66D`** by default (the style's `scarf` colour).
- `Character.tsx` reads these colours from the style automatically: don't pass a `tint` for the hero.

## The Shadow (his inner voice)
- The same body shape, solid black, taller than him, outlined in glowing **magenta `#FF3DF2`**.
- Two narrow glowing magenta slit eyes. No mouth.
- **He gets bigger as the hero gets weaker** and shrinks when the hero fights back. Tie his scale to the story's low points.
- He appears with a whoosh and only ever speaks in short, doubting lines.

## Text
- Font: **Orbitron** (bundled in `public/fonts/`, set by the style) for counters, labels and captions. Bright `#E9F8FF` text with a dark outline and a soft glow, so it reads on the dark background.
- **Narrator captions** (optional now that the narrator speaks): short key phrases only, **8 words maximum**, fade in and fade out. Keep them off busy glowing shapes.
- **Counters** are bold and readable: bright text, dark outline, glow.
- **Shadow lines**: magenta `#FF3DF2`, placed beside the Shadow above his head, never covering him.
- Keep all text inside the frame, even during push-ins.

## Game feel
- A small **progress counter** in the top left that matches the story's time unit, e.g. `DAY 3`, `YEAR 7` or `HOUR 12`. It's always visible.
- Whenever he counts or repeats something (reps, steps, attempts, money, items), the count **pops** on screen with squash and stretch, e.g. `x12`.
- Big impacts get speed lines, a short white flash (2–4 frames) and the `hit` sound.
- When he travels (running, cycling, driving, walking), the background scrolls behind him with parallax: far things move slowly, near things move fast.

## Animation
- Everything moves smoothly on every frame. Never a slideshow. Idle breathing, blinking and a gentle glow flicker keep still shots alive.
- Squash and stretch on landings, jumps, pops and impacts.
- Locked camera. Slow push-ins on emotional moments. Hard cuts to close-ups of important objects.
- Calm shots hold **4–8 seconds**. Montage shots last about **1 second**.

## Sound effects
- **Every sound effect is generated in code** by `scripts/make-sfx.mjs`, from pure maths: sine waves, filtered noise and envelopes. No downloaded, sampled, stock or AI-generated sound effects or music, and no remote sound URLs, including Remotion's built-in sound-effect links. This keeps every sound effect 100% ours and safe on YouTube, with no Content ID claims. The narrator voice (Kokoro, above) is the one exception.
- Run `npm run sfx` to rebuild the files in `public/sfx/`. When a story needs a new sound (rain, a door, a phone buzz...), add a new block to that script. Never download a file.
- Current library (see the script for the full list): `whoosh`, `hit`, `pop`, `step`, `click`, `tick`, `chime`, `drone`, `creak`, `chirp`, `flicker`, `slosh`, `warm` (hopeful chord), `hum`, `ding`, `bell`, `clunk`, `squeak`, `bulbpop`, `waves`, `gull`, `twang`, `splash`, `bubbles`, `groan`, `drip`, `thud`, `horn`, `clocktick`, `slurp`, `yawn`, `boing`, `bleep`, `snore`, `gasp`, `shutter`, `cart`, `powerdown`, `flies`, `rip`, `pour`.
- Play them with `<Audio>` from `@remotion/media` and `staticFile("sfx/<name>.wav")`, using `from` to sync each one to its frame.
- Every visible action that would make a noise gets a sound.
- After rendering, check that the audio never hits maximum volume (no clipping). Lower volumes if it does.

## Title card (the last 12 seconds)
The narrator may read the grey line over the title card; otherwise it stays silent apart from the typing ticks and chime.

1. Dark neon background (`titleBg` `#07021A`). The film's **one word** writes on letter by letter in big glowing letters, with a wavy magenta (`#FF3DF2`) underline drawn under it.
2. Then **one bright line** appears.
3. Then **one short magenta line** appears.
(`TitleCard` takes these colours from the style.)
4. Fade out.

## Growth rules (apply to EVERY new film — the channel was stuck at 0–21 views)
These fix what the channel review found. Check each one before calling a film done.

**Packaging (title + thumbnail) is decided before the story.**
- Write the **title as a hook, not just the premise**: a number, a stake or a twist teaser ("A Dinosaur Raised Me for 10 Years Before the Asteroid", "The Moon Is Falling. Here's What Actually Happens"). Give the user 3 title options and say which is best.
- Search-friendly premise words stay in the title ("Raised by…", "What If…"), but the thumbnail must **not repeat the title**.

**Thumbnails (single-scene style, 3 variants per film for YouTube Test & Compare).**
- 1280x720 one-frame Remotion stills in `src/films/<film>/Thumbnails.tsx`, built with the film's own `Character`, scenery and `Thumb.tsx` pieces (`FrontFace`, `HookText`, glows, sticker filter). Never AI art.
- **The threat/subject is HUGE** (about 60% of the frame). The hero is smaller, in danger or reacting.
- **Never the same hero pose twice in a row.** Rotate: running away, hiding, crying, grinning, pointing, tiny-in-the-distance, close-up face. No more "centred, arms up, screaming" every time.
- **Text: 2–4 words that are NOT in the title** (a number, a stake or a question: "-50°C", "1,000 DAYS", "HE WASN'T LOST"). Top area, white + yellow, readable on a phone.
- **Rotate the colour scheme** between films (night blue, toxic green, fire orange, ice white, jungle green…) so the channel page doesn't look like one video repeated.
- One curiosity element is allowed (a circle or glow on something strange). **No red arrows** (the user removed them).
- Keep the bottom-right corner clear for the duration badge. Check: no text over faces or text.
- Make **3 variants** (different pose / text / colour): `Thumb-<X>A`, `Thumb-<X>B`, `Thumb-<X>C`, and tell the user to upload all 3 with **Test & Compare** in YouTube Studio.

**Split-screen thumbnail style ("DAY 1 vs YEAR N"): the user's preferred thumbnail look.**
- Built with `src/components/SplitThumb.tsx` (`SplitThumb`, `SplitRoom`, `SplitAlley`, `NervousKid`, `FeralKid`, colours in `SPLIT`). Make one of these for every film, alongside or as one of the 3 Test & Compare variants. First used: `Thumb-DogsD`.
- Layout: 1280x720, split down the middle by a clean, slightly tilted thick black line (`#111111`). **No lightning bolt** (the user removed it). Labels at the top only; the bottom-right corner stays clear for the timestamp.
- Left "DAY 1", warm safe daylight: cream walls `#E8D5B7`, tan wood floor `#C89D66`, golden window light `#FFF3C4`. Innocent, bright, everyday. Smooth orange stickman `#FF8C1A` with thick black outline, nervous and sweating, beside a small, cute version of the threat/animal.
- Right "YEAR N", dark wild survival: navy night sky `#101B33`, brick/slate alley walls `#3A2E3B` and `#1F2937`, purple neon rim light `#B84DFF` and blue moonlight `#60A5FA` for edge separation. The feral stickman (messy hair, ragged clothes, scratches, glowing pale-yellow eyes `#FFF7A8`) beside a giant, fierce version of the animal with glowing red eyes `#FF2A2A`. Change the backgrounds to suit the story (jungle, ice, sea…) but keep the warm-vs-dark contrast.
- Type: bold tilted comic font (Luckiest Guy, bundled in `public/fonts/`). "DAY 1" solid yellow `#FFE01A`; "YEAR N" a vertical gradient yellow `#FFE01A` → orange `#FF6600`; both with a thick `#111111` stroke and a hard drop shadow. Use the film's real time span in the label (the dogs film is 2 years, so "YEAR 2").
- Thick, clean comic outlines on characters and props, cel shading, sweat/saliva/spark highlights.

**Thumbnails in the neon era**: thumbnails should now look like the film: dark night background, glowing neon outlines (cyan hero, the film's subject in its own neon colour), big bright text with a dark outline and glow. The split-screen and bold-cartoon layouts can still be used, re-coloured in neon (DAY 1 side in cooler, calmer neon; YEAR N side in hot magenta/red glow).

**The first 30 seconds.**
- Frame 1 is the most intense image of the film (mid-action, not a calm intro), with camera motion and sound.
- The first narration line states the stake in under 3 seconds; by 0:10 promise the payoff ("By the end of this video…").
- In the first 30 s: no shot holds longer than ~3 s. Use camera pushes/pans, cuts and moving characters. Calm 4–8 s holds are only for later emotional beats.
- A pattern break every ~20–30 s for the rest of the film (new location, reveal, counter jump, Shadow).

**Make it feel made by a person, not a template** (YouTube's "inauthentic content" rule, July 2025).
- Every film gets **new props, new locations and at least one new pose or animation**, not just re-coloured old scenes.
- Vary the structure (not every film opens on "This boy is…", not every twist is "the mum/dad was there all along").
- Remind the user (once per film, in the hand-off) to set the **Audience** setting honestly in YouTube Studio, and that a human voice is an option if they want to stand out.

**Shorts for every film (the biggest lever for a new channel).**
- After the long film, make **2–3 vertical Shorts** (1080x1920) with `ShortFromFilm` in `src/components/Short.tsx`: `src/films/<film>/Shorts.tsx` with a `ShortSpec` per Short (`from`/`to` film frames on scene boundaries, a 2-line hook, an end line), registered in a `<Folder name="<Film>-Shorts">`.
- **Shorts are TEXT-FREE** (the user's rule from the Croc film on): set `textless: true` in every `ShortSpec`. No hook text, captions, premise pill, progress bar or end-card words, and the film's own labels/counters hide too (film helpers must check `useTextless()` from `src/components/Textless.tsx`). The narration alone tells the story. Keep it simple and consistent: narrated intro over a frozen teaser frame, the clip in a square window over a blurred copy of itself, narrated outro over the last frame, fade to black.
- Each Short: 30–55 s, starts on the strongest moment (never the calm setup). (Older films' Shorts used a hook, captions, a progress bar and an end card; don't use those any more.)
- **Make every Short understandable to a stranger** (the user asked for this): a viewer swiping by knows nothing about the film.
  - `intro`: a narrated one-sentence setup (~5 s) over a frozen teaser frame, e.g. "This kid found a machine that grants any wish. Then things around town started to disappear."
  - `outro`: a narrated cliffhanger over the last frame that makes people tap through ("Does he pull the lever? Find out in the full video.").
  - Write the intro/outro lines in `src/films/<film>-shorts/voiceover.json` and run `npm run voice -- <film>-shorts`; feed their text and `durationInFrames` into the `ShortSpec`.
- Pick: (1) the scariest/most action-packed moment, (2) the cliffhanger before the twist (end there!), (3) the wildest real-science fact.
- **Sound:** the film's audio does not survive inside the Short reliably, so render with `--muted` and add the sound with `python3 scripts/mux-short.py <film> <key> raw.mp4 out/<film-mp4> out/shorts/<film>-short-<key>.mp4`. It reads `src/films/<film>/shorts.audio.json` (`{key: {from, to, introFrames, endFrames, introWav, outroWav}}`) and joins intro voice + film audio + outro voice.
- Render to `out/shorts/<film>-short-<name>.mp4`, send them, and give each a title (with #shorts), a 1-line description linking the full video, and tags. Tell the user to post one Short per day and link the full video under each (YouTube Studio "Related video").

**Uploads:** 2–3 long films a week plus daily Shorts beats a long film every day. Hand-off for every film = video + 3 thumbnails + 3 titles + description with chapters + tags (under 500 characters) + 2–3 Shorts.

## How the code is organised
- **The house style** is `NEON` in `src/styles/styles.tsx`, exported as `HOUSE_STYLE`. Wrap every new film in `<HouseStyle>`. The old pencil films use `<SketchStyle>`; leave them as they are. All shared components read their colours, font, textures and filters from it, so the look comes for free.
- Shared building blocks are in `src/components/`. Reuse them:
  - `Character.tsx`: the hero and the Shadow (`shadow` prop). It has poses `idle`, `squat`, `run` and `jump`, plus `brow`, `mouth`, `squash`, `scale` and `item`. Add new poses here when a story needs them (sitting, lying down, climbing...).
  - `Scenery.tsx`: `Defs` (put one in every scene's `<svg>`), `Glow`, `WobblyRect`, `Floor`, `Stars`, `Moon`, `StreetLamp` and `CityScroll`. Add new props here, built from the same pieces, so they pick up the house look (glowing neon outlines).
  - `Overlays.tsx`: `Letterbox`, `DayCounter` (pass any label), `NarratorText`, `ShadowText`, `RepCounter`, `Flash`, `SpeedLines` and `TitleCard`.
  - `Voiceover.tsx`: `voiceScenes()` (locked scene timings from the voiceover manifest) and `VoiceTrack` (plays the narration).
  - `Thumb.tsx`: thumbnail building blocks (`Thumb`, `FrontFace`, `HookText`, `ThumbBolt`, the `THUMB_*` colours and the `sticker`, `glowRed` and `glowWhite` filters; older split-screen pieces too).
  - `Short.tsx`: `ShortFromFilm` turns a finished film into vertical Shorts (see Growth rules).
- Each film gets its own folder, `src/films/<film-name>/`, and its own `<Composition>` in `src/Root.tsx`.
- `src/films/test/TestFilm.tsx` is a 10-second example showing every piece working together. Copy its structure: scenes as `<Sequence>`s, then a `SoundTrack` component.
- Use `useCurrentFrame()` (or `useT()`), `interpolate()` and `spring()` for all motion. Never use CSS transitions or animations.
- Other styles (pencil sketch, the original dark look, pixel art, paper cut-out and 1930s film) are still in `src/styles/` and in the Studio "StyleTests" folder. Use them only if the user asks.

## Checking and delivering
- While working, render stills (`npx remotion still <id> out.png --frame=N`) at key moments and look at them before rendering the whole film.
- Render the final MP4 with `npx remotion render <id> out/<name>.mp4` and send it to the user, with a short description of what happens.
- In this cloud container, Remotion can't download its own browser. Add `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` to `still` and `render` commands. On the user's own computer, leave this flag off.
- Commit and push the project after each piece of work.
- **Every finished film gets a new entry at the bottom of `VIDEOS.md`** (in the repo root): title, one word, length, composition id, output file, date, voice, and anything notable. Add it in the same commit as the final render.

## Working with the user
- For a new film, first write the whole story as a list of scenes and show it to the user, with the narration as the **Open-Loop beat table** (`BEAT | SPOKEN LINE | QUESTION OPENED`, see "Scripting: OPEN-LOOP CHAINING"). Do the same for every Short's beats. Don't animate anything until they say go.
