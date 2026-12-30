// Vertical YouTube Shorts (1080x1920) cut from a finished 1920x1080 film.
// Text-free mode (spec.textless, the default for new films): see CleanShort.
// Older mode: the film is played inside a cropped window with a slow push-in, a big hook
// line on top, word-by-word captions underneath (from the voiceover manifest),
// a progress bar, and an end card pointing to the full video.
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { VoiceManifest } from "./Voiceover";
import { FONT } from "./theme";
import { TextlessProvider } from "./Textless";

export const SHORT_W = 1080;
export const SHORT_H = 1920;
export const END_CARD = 75; // frames

const INK = "#0B0B14";
const YELLOW = "#FFE14D";

export type ShortSpec = {
  from: number; // film frame where the Short starts
  to: number; // film frame where it ends (before the end card)
  hook?: [string, string]; // two lines, white then yellow (not used when textless)
  focus?: number | [number, number][]; // film x to centre on, or [[shortFrame, x], ...] keyframes
  zoom?: [number, number]; // scale at start and end of the clip
  bg?: string;
  endLine?: string;
  // narrated setup before the clip, so a stranger gets the premise in 5 seconds.
  // still = the film frame shown (frozen, slowly pushing in) under it
  intro?: { text: string; frames: number; still: number };
  // narrated cliffhanger over the end card
  outro?: { text: string; frames: number };
  // one line that stays on screen the whole time (the premise in a few words)
  context?: string;
  // text-free Short (the user's choice from Croc on): no hook, captions, pills, progress bar or end-card
  // words, and the film's own labels hide too. The narration carries the story; the film fills a square
  // window over a blurred copy of itself; the outro plays over the last frame, slowly pushing in.
  textless?: boolean;
};

const introFrames = (s: ShortSpec) => s.intro?.frames ?? 0;
const endFrames = (s: ShortSpec) => Math.max(END_CARD, s.outro?.frames ?? 0);
export const shortFrames = (s: ShortSpec) => introFrames(s) + s.to - s.from + endFrames(s);

type Word = { w: string; start: number; end: number };

// spread each voice chunk's words over its duration, weighted by length
const wordsFrom = (m: VoiceManifest): Word[] => {
  const out: Word[] = [];
  for (const sc of m.scenes) {
    for (const c of sc.chunks) {
      const words = c.text.split(/\s+/).filter(Boolean);
      const weights = words.map((w) => w.replace(/[^\w]/g, "").length + 2);
      const total = weights.reduce((a, b) => a + b, 0);
      const dur = c.seconds * m.fps;
      let t = sc.from + c.fromFrame;
      words.forEach((w, i) => {
        const d = (weights[i] / total) * dur;
        out.push({ w, start: t, end: t + d });
        t += d;
      });
    }
  }
  return out;
};

const wordsOver = (text: string, start: number, frames: number): Word[] => {
  const words = text.split(/\s+/).filter(Boolean);
  const weights = words.map((w) => w.replace(/[^\w]/g, "").length + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  let t = start;
  return words.map((w, i) => {
    const d = (weights[i] / total) * frames;
    const out = { w, start: t, end: t + d };
    t += d;
    return out;
  });
};

// group words into short caption lines (max 3 words, break after punctuation)
const groupsFrom = (words: Word[]) => {
  const groups: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 3 || /[.,!?…:;]$/.test(w.w)) {
      groups.push(cur);
      cur = [];
    }
  }
  if (cur.length) groups.push(cur);
  return groups;
};

const Captions: React.FC<{ words: Word[] }> = ({ words }) => {
  const f = useCurrentFrame();
  const groups = React.useMemo(() => groupsFrom(words), [words]);
  const g = groups.find((gr, i) => {
    const next = groups[i + 1];
    const end = next ? Math.min(next[0].start, gr[gr.length - 1].end + 12) : gr[gr.length - 1].end + 12;
    return f >= gr[0].start && f < end;
  });
  if (!g) return null;
  const pop = interpolate(f - g[0].start, [0, 4], [0.86, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1250,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        rowGap: 6,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 100,
        lineHeight: 1.05,
        textTransform: "uppercase",
        WebkitTextStroke: `16px ${INK}`,
        paintOrder: "stroke fill",
        transform: `scale(${pop})`,
      }}
    >
      {g.map((w, i) => (
        <span key={i} style={{ color: f >= w.start && f < w.end + 2 ? YELLOW : "#FFFFFF", margin: "0 14px" }}>
          {w.w.replace(/[",]/g, "")}
        </span>
      ))}
    </div>
  );
};

const focusAt = (focus: ShortSpec["focus"], t: number) => {
  if (focus === undefined) return 960;
  if (typeof focus === "number") return focus;
  const xs = focus.map(([fr]) => fr);
  const vs = focus.map(([, v]) => v);
  if (focus.length === 1) return vs[0];
  return interpolate(t, xs, vs, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
};

export const ShortFromFilm: React.FC<{ spec: ShortSpec; manifest: VoiceManifest; Film: React.FC; filmTitle: string }> = (props) =>
  props.spec.textless ? <CleanShort {...props} /> : <TextShort {...props} />;

// text-free version: same timing (intro still, clip, outro), nothing written on screen
const CleanShort: React.FC<{ spec: ShortSpec; manifest: VoiceManifest; Film: React.FC; filmTitle: string }> = ({ spec, Film }) => {
  const f = useCurrentFrame();
  const I = introFrames(spec);
  const len = spec.to - spec.from;
  const total = shortFrames(spec);
  const c = f - I;
  const [z0, z1] = spec.zoom ?? [1.0, 1.08];
  const zoom = f < I ? interpolate(f, [0, I], [1.0, 1.1]) : c < len ? interpolate(c, [0, len], [z0, z1]) : interpolate(c, [len, total - I], [z1, z1 * 1.12], { extrapolateRight: "clamp" });
  const sc = zoom; // film height 1080 -> a 1080x1080 window shows the middle 56% of the width
  const cx = f < I ? 960 : focusAt(spec.focus, Math.min(c, len - 1));
  const winTop = (SHORT_H - SHORT_W) / 2;
  const left = Math.max(SHORT_W - 1920 * sc, Math.min(0, SHORT_W / 2 - cx * sc));
  const top = SHORT_W / 2 - 540 * sc;
  // which film frame is on screen: the frozen teaser, the clip, or the clip's last frame
  const film = (
    <TextlessProvider>
      {spec.intro && f < I ? (
        <Sequence from={f - spec.intro.still} layout="none">
          <Film />
        </Sequence>
      ) : c < len ? (
        <Sequence from={I - spec.from} durationInFrames={spec.to} layout="none">
          <Film />
        </Sequence>
      ) : (
        <Sequence from={f - (spec.to - 1)} layout="none">
          <Film />
        </Sequence>
      )}
    </TextlessProvider>
  );
  const bgSc = SHORT_H / 1080;
  const fade = interpolate(f, [total - 12, total], [0, 1], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ background: spec.bg ?? "#12101C", overflow: "hidden" }}>
      {/* blurred copy fills the top and bottom */}
      <div style={{ position: "absolute", left: SHORT_W / 2 - 960 * bgSc, top: 0, width: 1920, height: 1080, transform: `scale(${bgSc})`, transformOrigin: "0 0", filter: "blur(28px) brightness(0.45) saturate(1.2)" }}>{film}</div>
      <div style={{ position: "absolute", left: 0, top: winTop, width: SHORT_W, height: SHORT_W, overflow: "hidden", boxShadow: "0 0 60px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", left, top, width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: "0 0" }}>{film}</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

const TextShort: React.FC<{ spec: ShortSpec; manifest: VoiceManifest; Film: React.FC; filmTitle: string }> = ({ spec: sp, manifest, Film, filmTitle }) => {
  const spec = { ...sp, hook: sp.hook ?? (["", ""] as [string, string]) };
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const I = introFrames(spec);
  const len = spec.to - spec.from;
  const total = shortFrames(spec);
  const c = f - I; // frame inside the film clip
  const [z0, z1] = spec.zoom ?? [1.0, 1.1];
  const zoom = f < I ? interpolate(f, [0, I], [1.0, 1.12]) : interpolate(c, [0, len], [z0, z1], { extrapolateRight: "clamp" });
  const base = 0.74; // shows about 77% of the film's width
  const sc = base * zoom;
  const cx = f < I ? 960 : focusAt(spec.focus, c);
  const winTop = 480;
  const winH = Math.round(960 * base);
  const left = Math.max(SHORT_W - 1920 * sc, Math.min(0, SHORT_W / 2 - cx * sc));
  const top = winTop + winH / 2 - 540 * sc - 20 * zoom;
  const hookIn = spring({ frame: f, fps, config: { damping: 11, stiffness: 200 } });
  const endIn = spring({ frame: c - len, fps, config: { damping: 12, stiffness: 160 } });
  const words = React.useMemo(() => {
    const film = wordsFrom(manifest)
      .filter((w) => w.start >= spec.from && w.start < spec.to)
      .map((w) => ({ w: w.w, start: w.start - spec.from + I, end: Math.min(w.end, spec.to) - spec.from + I }));
    const intro = spec.intro ? wordsOver(spec.intro.text, 0, spec.intro.frames - 8) : [];
    const outro = spec.outro ? wordsOver(spec.outro.text, I + len, spec.outro.frames - 8) : [];
    return [...intro, ...film, ...outro];
  }, [manifest, spec, I, len]);
  const pill = { fontFamily: FONT, fontWeight: 700, color: "#FFFFFF", background: "#6A3FD1", border: `6px solid ${INK}`, borderRadius: 26, padding: "14px 30px" } as const;
  return (
    <AbsoluteFill style={{ background: spec.bg ?? "#12101C", overflow: "hidden" }}>
      {/* the film, cropped (frozen on a teaser frame during the intro) */}
      <div style={{ position: "absolute", left: 0, top: winTop, width: SHORT_W, height: winH, overflow: "hidden" }}>
        <div style={{ position: "absolute", left, top: top - winTop, width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: "0 0" }}>
          {spec.intro && f < I ? (
            // a Sequence that moves with the playhead holds the film on one frame (Freeze would clamp
            // the frame to this Short's own length)
            <Sequence from={f - spec.intro.still} layout="none">
              <Film />
            </Sequence>
          ) : (
            <Sequence from={I - spec.from} durationInFrames={spec.to} layout="none">
              <Film />
            </Sequence>
          )}
        </div>
        {spec.intro && f < I ? (
          <div style={{ position: "absolute", left: 30, top: 24, ...pill, background: "#D6455D", fontSize: 44, opacity: interpolate(f, [I - 6, I], [1, 0], { extrapolateLeft: "clamp" }) }}>WHAT IF…?</div>
        ) : null}
      </div>
      {/* hook */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 150,
          textAlign: "center",
          fontFamily: "Caveat",
          fontWeight: 700,
          fontSize: Math.min(150, Math.round(960 / (0.5 * Math.max(spec.hook[0].length, spec.hook[1].length)))),
          whiteSpace: "nowrap",
          lineHeight: 0.95,
          WebkitTextStroke: `16px ${INK}`,
          paintOrder: "stroke fill",
          textShadow: `0 8px 0 ${INK}`,
          transform: `scale(${0.92 + 0.08 * hookIn}) rotate(-2deg)`,
          opacity: interpolate(c, [len - 6, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <div style={{ color: "#FFFFFF" }}>{spec.hook[0]}</div>
        <div style={{ color: YELLOW }}>{spec.hook[1]}</div>
      </div>
      <Captions words={words} />
      {/* the premise, always on screen */}
      {spec.context && c < len ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1640, display: "flex", justifyContent: "center" }}>
          <div style={{ ...pill, fontSize: 50, textAlign: "center", maxWidth: 940, transform: `rotate(-1.5deg) scale(${interpolate(f, [0, 8], [0.6, 1], { extrapolateRight: "clamp" })})` }}>{spec.context}</div>
        </div>
      ) : null}
      {/* progress bar over the whole Short */}
      <div style={{ position: "absolute", left: 0, top: winTop + winH, height: 12, width: SHORT_W * Math.min(1, f / total), background: YELLOW }} />
      {/* end card */}
      {c >= len ? (
        <AbsoluteFill style={{ background: `rgba(11,11,20,${0.85 * endIn})`, alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: `scale(${endIn})`, textAlign: "center", fontFamily: FONT, fontWeight: 700, color: "#fff", padding: 60, marginTop: spec.outro ? -380 : 0 }}>
            <div style={{ fontSize: 76, color: YELLOW, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{spec.endLine ?? "WATCH WHAT HAPPENS NEXT"}</div>
            <div style={{ fontSize: 58, marginTop: 40, lineHeight: 1.2 }}>Full video on the channel:</div>
            <div style={{ fontFamily: "Caveat", fontSize: 96, marginTop: 20, lineHeight: 1 }}>{filmTitle}</div>
            <div style={{ fontSize: 120, marginTop: 30 }}>▶</div>
          </div>
        </AbsoluteFill>
      ) : null}
      {spec.outro && c >= len ? <Captions words={words} /> : null}
    </AbsoluteFill>
  );
};
