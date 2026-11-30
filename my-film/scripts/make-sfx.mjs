// Generates every sound effect for the channel from pure maths.
// No samples, no downloads: everything is synthesized here, so the
// sounds are 100% ours and safe to use on YouTube.
//
// Run with:  npm run sfx
// Output:    public/sfx/*.wav  (44.1 kHz, 16-bit, mono)

import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const OUT = path.join(process.cwd(), "public", "sfx");
fs.mkdirSync(OUT, { recursive: true });

// Deterministic random numbers, so the sounds are identical every run.
let seed = 12345;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rand() * 2 - 1;

// State-variable filter (gives low-pass / band-pass / high-pass).
const svf = () => {
  let low = 0;
  let band = 0;
  return (input, cutoff, q = 0.7) => {
    const f = 2 * Math.sin((Math.PI * Math.min(cutoff, SR / 6)) / SR);
    const high = input - low - q * band;
    band += f * high;
    low += f * band;
    return { low, band, high };
  };
};

const make = (seconds, fn) => {
  const n = Math.floor(seconds * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / SR, i, n);
  return out;
};

const writeWav = (name, samples, peak = 0.8) => {
  let max = 0;
  for (const s of samples) max = Math.max(max, Math.abs(s));
  const gain = max > 0 ? peak / max : 1;
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => {
    const v = Math.max(-1, Math.min(1, s * gain));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  });
  fs.writeFileSync(path.join(OUT, `${name}.wav`), buf);
  console.log(`  ✓ ${name}.wav (${(samples.length / SR).toFixed(2)}s)`);
};

const sine = (phase) => Math.sin(2 * Math.PI * phase);

// ---------- WHOOSH: swept, filtered air ----------
{
  const f = svf();
  writeWav(
    "whoosh",
    make(0.7, (t, i, n) => {
      const p = i / n;
      const env = Math.sin(Math.PI * p) ** 2;
      const cutoff = 300 + 2400 * Math.sin(Math.PI * p);
      return f(noise(), cutoff, 0.4).band * env;
    }),
  );
}

// ---------- HIT: heavy low thump + crunch ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "hit",
    make(0.6, (t) => {
      const freq = 40 + 110 * Math.exp(-t * 14);
      ph += freq / SR;
      const body = sine(ph) * Math.exp(-t * 7);
      const crunch = f(noise(), 1800, 0.8).low * Math.exp(-t * 35) * 1.2;
      return Math.tanh((body + crunch) * 2.2);
    }),
    0.9,
  );
}

// ---------- POP: bubbly blip for rep counters ----------
{
  let ph = 0;
  writeWav(
    "pop",
    make(0.14, (t) => {
      const freq = 380 + 700 * (1 - Math.exp(-t * 40));
      ph += freq / SR;
      const env = Math.min(1, t * 400) * Math.exp(-t * 32);
      return sine(ph) * env;
    }),
    0.6,
  );
}

// ---------- STEP: soft footstep ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "step",
    make(0.1, (t) => {
      ph += (95 - t * 300) / SR;
      const thump = sine(ph) * Math.exp(-t * 45);
      const scuff = f(noise(), 900, 0.9).low * Math.exp(-t * 60);
      return thump * 0.8 + scuff;
    }),
    0.45,
  );
}

// ---------- CLICK: lamp / switch ----------
{
  const f = svf();
  writeWav(
    "click",
    make(0.08, (t) => {
      const snap = f(noise(), 4000, 0.5).high * Math.exp(-t * 180);
      const tone = sine(t * 2200) * Math.exp(-t * 90) * 0.4;
      return snap + tone;
    }),
    0.55,
  );
}

// ---------- TICK: typewriter letter ----------
{
  const f = svf();
  writeWav(
    "tick",
    make(0.05, (t) => {
      const snap = f(noise(), 3000, 0.6).band * Math.exp(-t * 220);
      const tone = sine(t * 1500) * Math.exp(-t * 140) * 0.5;
      return snap + tone;
    }),
    0.4,
  );
}

// ---------- CHIME: soft glassy bell for the title ----------
writeWav(
  "chime",
  make(2.2, (t) => {
    const partials = [
      [659.25, 1.0, 2.2],
      [987.77, 0.6, 3.0],
      [1318.5, 0.35, 4.0],
      [1975.5, 0.15, 6.0],
    ];
    const attack = Math.min(1, t * 200);
    return (
      attack *
      partials.reduce((s, [fr, a, d]) => s + sine(t * fr) * a * Math.exp(-t * d), 0)
    );
  }),
  0.5,
);

// ---------- DRONE: dark, uneasy background bed (12s) ----------
{
  const f = svf();
  writeWav(
    "drone",
    make(12, (t, i, n) => {
      const fade = Math.min(1, t / 1.5, (n - i) / SR / 1.5);
      const lfo = 0.6 + 0.4 * sine(t * 0.15);
      const tones =
        sine(t * 55) * 0.5 +
        sine(t * 55.4) * 0.4 +
        sine(t * 82.4) * 0.25 * lfo +
        sine(t * 110.3) * 0.1;
      const wind = f(noise(), 300 + 150 * sine(t * 0.2), 0.5).band * 0.6;
      return (tones + wind) * fade;
    }),
    0.5,
  );
}

// ---------- CREAK: bed springs / wooden frame ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "creak",
    make(0.55, (t, i, n) => {
      const p = i / n;
      const env = Math.sin(Math.PI * p) ** 1.5;
      const freq = 210 + 90 * Math.sin(p * Math.PI * 1.3) + 12 * sine(t * 23);
      ph += freq / SR;
      // a rough, buzzy saw-ish tone run through a resonant band-pass
      const saw = (ph % 1) * 2 - 1;
      const rasp = f(saw + noise() * 0.3, 900 + 500 * p, 0.25).band;
      return rasp * env;
    }),
    0.5,
  );
}

// ---------- CHIRP: a small bird ----------
{
  let ph = 0;
  writeWav(
    "chirp",
    make(0.42, (t) => {
      // two quick upward whistles
      const local = t < 0.16 ? t : t - 0.22;
      if (local < 0 || local > 0.16) return 0;
      const q = local / 0.16;
      const freq = 2600 + 1600 * q + 300 * sine(local * 60);
      ph += freq / SR;
      const env = Math.sin(Math.PI * q) ** 2;
      return sine(ph) * env;
    }),
    0.4,
  );
}

// ---------- FLICKER: buzzing, sputtering bulb ----------
{
  const f = svf();
  writeWav(
    "flicker",
    make(0.6, (t) => {
      const gate = Math.sin(t * 90) > 0.2 || Math.sin(t * 37) > 0.7 ? 1 : 0.15;
      const hum = sine(t * 100) * 0.5 + sine(t * 200) * 0.3;
      const crackle = f(noise(), 3500, 0.5).high * (rand() > 0.97 ? 3 : 0.4);
      const env = Math.min(1, t * 40) * Math.exp(-t * 2.5);
      return (hum * gate + crackle) * env;
    }),
    0.4,
  );
}

// ---------- SLOSH: water moving in a glass ----------
{
  const f = svf();
  writeWav(
    "slosh",
    make(0.5, (t, i, n) => {
      const p = i / n;
      const env = Math.sin(Math.PI * p);
      const cutoff = 500 + 400 * sine(t * 9);
      return f(noise(), cutoff, 0.15).band * env;
    }),
    0.45,
  );
}

// ---------- WARM: hopeful major chord that swells in (8s) ----------
writeWav(
  "warm",
  make(8, (t) => {
    const env = Math.min(1, t / 3) * Math.min(1, (8 - t) / 2);
    const notes = [220, 277.18, 329.63, 440, 554.37];
    const shimmer = 0.85 + 0.15 * sine(t * 0.5);
    return (
      env *
      notes.reduce((s, fr, k) => s + (sine(t * fr) + 0.3 * sine(t * fr * 2.001)) * (k === 0 ? 0.6 : 0.35) * shimmer, 0)
    );
  }),
  0.4,
);

// ---------- HUM: elevator motor (6s, loopable feel) ----------
{
  const f = svf();
  writeWav(
    "hum",
    make(6, (t, i, n) => {
      const fade = Math.min(1, t / 0.4, (n - i) / SR / 0.6);
      const motor = sine(t * 60) * 0.5 + sine(t * 120.5) * 0.3 + sine(t * 181) * 0.12;
      const whir = f(noise(), 220 + 40 * sine(t * 0.7), 0.4).band * 0.5;
      return (motor * (0.8 + 0.2 * sine(t * 3.1)) + whir) * fade;
    }),
    0.45,
  );
}

// ---------- DING: elevator arrival chime ----------
writeWav(
  "ding",
  make(1.8, (t) => {
    const a = Math.min(1, t * 300);
    const first = (sine(t * 880) + 0.4 * sine(t * 1760.5)) * Math.exp(-t * 3);
    const t2 = t - 0.28;
    const second = t2 > 0 ? (sine(t2 * 698.5) + 0.4 * sine(t2 * 1397)) * Math.exp(-t2 * 2.5) : 0;
    return a * (first * 0.6 + second * 0.7);
  }),
  0.5,
);

// ---------- BELL: emergency alarm bell ----------
writeWav(
  "bell",
  make(1.3, (t, i, n) => {
    const env = Math.min(1, t * 80) * Math.min(1, (n - i) / SR / 0.15);
    const clapper = 0.55 + 0.45 * Math.sign(sine(t * 22));
    return (sine(t * 1250) + 0.6 * sine(t * 2710) + 0.3 * sine(t * 3900)) * clapper * env * 0.5;
  }),
  0.45,
);

// ---------- CLUNK: elevator jams ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "clunk",
    make(1.1, (t) => {
      const freq = 55 + 60 * Math.exp(-t * 20);
      ph += freq / SR;
      const body = sine(ph) * Math.exp(-t * 5);
      const clang = (sine(t * 311) + sine(t * 467) * 0.7 + sine(t * 733) * 0.4) * Math.exp(-t * 6) * 0.35;
      const crunch = f(noise(), 1200, 0.7).low * Math.exp(-t * 25);
      return Math.tanh((body + clang + crunch) * 1.8);
    }),
    0.85,
  );
}

// ---------- SQUEAK: marker on the wall ----------
{
  let ph = 0;
  writeWav(
    "squeak",
    make(0.32, (t, i, n) => {
      const p = i / n;
      const freq = 1900 + 500 * Math.sin(p * Math.PI) + 120 * sine(t * 70);
      ph += freq / SR;
      const env = Math.sin(Math.PI * p) ** 0.7;
      return (sine(ph) * 0.6 + noise() * 0.25) * env;
    }),
    0.3,
  );
}

// ---------- BULBPOP: a light bulb dies ----------
{
  const f = svf();
  writeWav(
    "bulbpop",
    make(0.5, (t) => {
      const burst = f(noise(), 2500, 0.5).band * Math.exp(-t * 40);
      const tink = (sine(t * 3200) + sine(t * 4700) * 0.5) * Math.exp(-t * 18) * 0.4;
      return burst + tink;
    }),
    0.55,
  );
}

console.log("All sound effects generated in public/sfx/");
