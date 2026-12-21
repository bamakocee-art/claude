// Vertical YouTube Shorts (1080x1920) cut from a finished 1920x1080 film.
// The film is played inside a cropped window with a slow push-in, a big hook
// line on top, word-by-word captions underneath (from the voiceover manifest),
// a progress bar, and an end card pointing to the full video.
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { VoiceManifest } from "./Voiceover";
import { FONT } from "./theme";

export const SHORT_W = 1080;
export const SHORT_H = 1920;
export const END_CARD = 75; // frames

const INK = "#0B0B14";
const YELLOW = "#FFE14D";

export type ShortSpec = {
  from: number; // film frame where the Short starts
  to: number; // film frame where it ends (before the end card)
  hook: [string, string]; // two lines, white then yellow
  focus?: number | [number, number][]; // film x to centre on, or [[shortFrame, x], ...] keyframes
  zoom?: [number, number]; // scale at start and end of the clip
  bg?: string;
  endLine?: string;
};

export const shortFrames = (s: ShortSpec) => s.to - s.from + END_CARD;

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

const Captions: React.FC<{ manifest: VoiceManifest; offset: number; until: number }> = ({ manifest, offset, until }) => {
  const f = useCurrentFrame() + offset;
  const groups = React.useMemo(() => groupsFrom(wordsFrom(manifest)), [manifest]);
  if (f >= until) return null;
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

export const ShortFromFilm: React.FC<{ spec: ShortSpec; manifest: VoiceManifest; Film: React.FC; filmTitle: string }> = ({ spec, manifest, Film, filmTitle }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = spec.to - spec.from;
  const [z0, z1] = spec.zoom ?? [1.0, 1.1];
  const zoom = interpolate(f, [0, len], [z0, z1], { extrapolateRight: "clamp" });
  // film frame is shown at height 960 (scale 0.889 * zoom); the letterbox bars are cropped off
  const base = 0.74; // shows about 77% of the film's width
  const sc = base * zoom;
  const cx = focusAt(spec.focus, f);
  const winTop = 480;
  const winH = Math.round(960 * base);
  const left = Math.max(SHORT_W - 1920 * sc, Math.min(0, SHORT_W / 2 - cx * sc));
  const top = winTop + winH / 2 - 540 * sc - 20 * zoom;
  const hookIn = spring({ frame: f, fps, config: { damping: 11, stiffness: 200 } });
  const endIn = spring({ frame: f - len, fps, config: { damping: 12, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ background: spec.bg ?? "#12101C", overflow: "hidden" }}>
      {/* the film, cropped */}
      <div style={{ position: "absolute", left: 0, top: winTop, width: SHORT_W, height: winH, overflow: "hidden" }}>
        <div style={{ position: "absolute", left, top: top - winTop, width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: "0 0" }}>
          <Sequence from={-spec.from} durationInFrames={spec.to} layout="none">
            <Film />
          </Sequence>
        </div>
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
          opacity: interpolate(f, [len - 6, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <div style={{ color: "#FFFFFF" }}>{spec.hook[0]}</div>
        <div style={{ color: YELLOW }}>{spec.hook[1]}</div>
      </div>
      <Captions manifest={manifest} offset={spec.from} until={spec.to} />
      {/* progress bar */}
      <div style={{ position: "absolute", left: 0, top: winTop + winH, height: 12, width: SHORT_W * Math.min(1, f / len), background: YELLOW }} />
      {/* end card */}
      {f >= len ? (
        <AbsoluteFill style={{ background: `rgba(11,11,20,${0.85 * endIn})`, alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: `scale(${endIn})`, textAlign: "center", fontFamily: FONT, fontWeight: 700, color: "#fff", padding: 60 }}>
            <div style={{ fontSize: 76, color: YELLOW, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{spec.endLine ?? "WATCH WHAT HAPPENS NEXT"}</div>
            <div style={{ fontSize: 58, marginTop: 40, lineHeight: 1.2 }}>Full video on the channel:</div>
            <div style={{ fontFamily: "Caveat", fontSize: 96, marginTop: 20, lineHeight: 1 }}>{filmTitle}</div>
            <div style={{ fontSize: 120, marginTop: 30 }}>▶</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
