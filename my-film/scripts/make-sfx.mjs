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

// ---------- WAVES: sea surface wash (6s) ----------
{
  const f = svf();
  writeWav(
    "waves",
    make(6, (t, i, n) => {
      const fade = Math.min(1, t / 0.8, (n - i) / SR / 0.8);
      const swell = 0.35 + 0.65 * Math.max(0, sine(t * 0.33)) ** 2;
      return f(noise(), 500 + 900 * swell, 0.6).low * swell * fade;
    }),
    0.4,
  );
}

// ---------- GULL: a seagull cry ----------
{
  let ph = 0;
  writeWav(
    "gull",
    make(0.9, (t) => {
      const call = (local) => {
        if (local < 0 || local > 0.32) return 0;
        const q = local / 0.32;
        const freq = 1500 + 700 * Math.sin(q * Math.PI) - 500 * q;
        ph += freq / SR;
        return (sine(ph) + 0.4 * sine(ph * 2.01) + 0.2 * noise()) * Math.sin(q * Math.PI) ** 0.6;
      };
      return call(t) + call(t - 0.45) * 0.8;
    }),
    0.3,
  );
}

// ---------- TWANG: steel cable snapping ----------
{
  const f = svf();
  writeWav(
    "twang",
    make(1.2, (t) => {
      const snap = f(noise(), 3000, 0.4).high * Math.exp(-t * 60);
      const ring = (sine(t * (180 - 60 * t)) + 0.6 * sine(t * (365 - 100 * t)) + 0.3 * sine(t * 720)) * Math.exp(-t * 3.5);
      return Math.tanh((snap * 2 + ring) * 1.5);
    }),
    0.7,
  );
}

// ---------- SPLASH: something heavy hits the water ----------
{
  const f = svf();
  const g = svf();
  writeWav(
    "splash",
    make(1.4, (t) => {
      const hitEnv = Math.min(1, t * 200) * Math.exp(-t * 4);
      const body = f(noise(), 900, 0.5).low * hitEnv;
      const spray = g(noise(), 4000, 0.6).band * Math.exp(-t * 2.5) * 0.6;
      const plop = sine(t * (90 - 40 * t)) * Math.exp(-t * 12) * 0.8;
      return body + spray + plop;
    }),
    0.75,
  );
}

// ---------- BUBBLES: deep-water ambience with bubble pops (6s) ----------
{
  const f = svf();
  let bubbleT = -1;
  let bubbleF = 0;
  writeWav(
    "bubbles",
    make(6, (t, i, n) => {
      const fade = Math.min(1, t / 0.8, (n - i) / SR / 0.8);
      const rumble = f(noise(), 160, 0.5).low * 1.2;
      if (rand() < 6 / SR) {
        bubbleT = t;
        bubbleF = 400 + rand() * 900;
      }
      const bt = t - bubbleT;
      const bubble = bubbleT >= 0 && bt < 0.06 ? sine(bt * (bubbleF + bt * 9000)) * Math.exp(-bt * 60) * 0.4 : 0;
      return (rumble + bubble) * fade;
    }),
    0.4,
  );
}

// ---------- GROAN: metal hull under pressure ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "groan",
    make(1.6, (t, i, n) => {
      const p = i / n;
      const env = Math.sin(Math.PI * p) ** 1.2;
      const freq = 70 + 25 * Math.sin(p * 5) + 8 * sine(t * 13);
      ph += freq / SR;
      const saw = (ph % 1) * 2 - 1;
      return f(saw + noise() * 0.2, 400 + 200 * p, 0.3).band * env;
    }),
    0.55,
  );
}

// ---------- DRIP: a single drop of water ----------
writeWav(
  "drip",
  make(0.35, (t) => {
    const freq = 900 + 1400 * Math.exp(-t * 30);
    return sine(t * freq) * Math.min(1, t * 400) * Math.exp(-t * 18);
  }),
  0.35,
);

// ---------- THUD: muffled landing on the sea floor ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "thud",
    make(1.3, (t) => {
      const freq = 38 + 50 * Math.exp(-t * 10);
      ph += freq / SR;
      const body = sine(ph) * Math.exp(-t * 3.5);
      const mud = f(noise(), 220, 0.5).low * Math.exp(-t * 5) * 1.5;
      return Math.tanh((body + mud) * 1.6);
    }),
    0.8,
  );
}

// ---------- HORN: a ship's horn far away ----------
{
  const f = svf();
  writeWav(
    "horn",
    make(2.4, (t, i, n) => {
      const env = Math.min(1, t / 0.15) * Math.min(1, (n - i) / SR / 0.5);
      const saw = (fr) => ((t * fr) % 1) * 2 - 1;
      const tone = saw(110) + saw(138.6) * 0.8 + saw(165) * 0.5;
      return f(tone, 700, 0.6).low * env;
    }),
    0.45,
  );
}

// ---------- CLOCKTICK: a quiet wall clock ----------
{
  const f = svf();
  writeWav(
    "clocktick",
    make(0.06, (t) => f(noise(), 2500, 0.4).band * Math.exp(-t * 160) + sine(t * 3200) * Math.exp(-t * 200) * 0.3),
    0.3,
  );
}

// ---------- SLURP: a sip of coffee ----------
{
  const f = svf();
  writeWav(
    "slurp",
    make(0.55, (t, i, n) => {
      const p = i / n;
      const env = Math.sin(Math.PI * p) ** 0.8;
      const gurgle = 0.6 + 0.4 * sine(t * 28);
      return f(noise(), 700 + 900 * p, 0.2).band * env * gurgle;
    }),
    0.4,
  );
}

// ---------- YAWN: a long, wide yawn (breath + low hum) ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "yawn",
    make(1.6, (t, i, n) => {
      const p = i / n;
      const env = Math.sin(Math.PI * p) ** 1.2;
      const pitch = 210 + 90 * Math.sin(p * Math.PI) - 80 * p;
      ph += pitch / SR;
      const voice = (sine(ph) + 0.4 * sine(ph * 2) + 0.2 * sine(ph * 3)) * 0.35;
      const breath = f(noise(), 900, 0.6).band * 0.8;
      return (voice + breath) * env;
    }),
    0.4,
  );
}

// ---------- BOING: cartoon bonk into something ----------
{
  let ph = 0;
  writeWav(
    "boing",
    make(0.7, (t) => {
      const freq = 160 + 120 * Math.exp(-t * 4) * (1 + 0.4 * sine(t * 14));
      ph += freq / SR;
      return sine(ph) * Math.min(1, t * 300) * Math.exp(-t * 4.5);
    }),
    0.5,
  );
}

// ---------- BLEEP: a little video-game sound ----------
{
  let ph = 0;
  writeWav(
    "bleep",
    make(0.18, (t) => {
      const freq = t < 0.07 ? 660 : 990;
      ph += freq / SR;
      return Math.sign(sine(ph)) * 0.5 * Math.exp(-t * 10);
    }),
    0.25,
  );
}

// ---------- SNORE: one soft snore (in + out) ----------
{
  const f = svf();
  writeWav(
    "snore",
    make(2.2, (t) => {
      const inhale = t < 1.1 ? Math.sin((t / 1.1) * Math.PI) : 0;
      const exhale = t >= 1.1 ? Math.sin(((t - 1.1) / 1.1) * Math.PI) * 0.6 : 0;
      const rattle = 0.5 + 0.5 * Math.max(0, sine(t * 32));
      return f(noise(), 300 + 200 * inhale, 0.4).band * (inhale * rattle + exhale);
    }),
    0.4,
  );
}

// ---------- GASP: a sharp breath in (waking from a micro-sleep) ----------
{
  const f = svf();
  writeWav(
    "gasp",
    make(0.4, (t, i, n) => {
      const p = i / n;
      const env = Math.min(1, t * 60) * Math.exp(-t * 7);
      return f(noise(), 1200 + 2400 * p, 0.5).band * env;
    }),
    0.45,
  );
}

// ---------- SHUTTER: metal roll-down shutter (rattle, then clang) ----------
{
  const f = svf();
  writeWav(
    "shutter",
    make(2.2, (t) => {
      const rolling = t < 1.7 ? 1 : 0;
      const clatter = f(noise(), 1800, 0.4).band * (0.6 + 0.4 * Math.max(0, sine(t * 38))) * rolling;
      const tc = t - 1.7;
      const clang = tc > 0 ? (sine(tc * 180) + sine(tc * 397) * 0.6 + sine(tc * 611) * 0.4) * Math.exp(-tc * 6) : 0;
      return clatter * 0.6 + clang;
    }),
    0.6,
  );
}

// ---------- CART: shopping-cart wheels rattling (2s) ----------
{
  const f = svf();
  writeWav(
    "cart",
    make(2, (t, i, n) => {
      const fade = Math.min(1, t / 0.1, (n - i) / SR / 0.2);
      const rattle = f(noise(), 2400, 0.5).band * (0.5 + 0.5 * Math.max(0, sine(t * 26)));
      const rumble = sine(t * 70) * 0.2;
      return (rattle + rumble) * fade;
    }),
    0.4,
  );
}

// ---------- POWERDOWN: lights buzzing off, motors winding down ----------
{
  let ph = 0;
  writeWav(
    "powerdown",
    make(2.4, (t) => {
      const freq = 120 * Math.exp(-t * 1.2) + 20;
      ph += freq / SR;
      const hum = (sine(ph) + 0.5 * sine(ph * 2)) * Math.exp(-t * 0.9);
      const buzz = Math.sign(sine(t * 120)) * 0.15 * Math.exp(-t * 3) * (Math.sin(t * 40) > 0 ? 1 : 0.2);
      return hum * 0.6 + buzz;
    }),
    0.5,
  );
}

// ---------- FLIES: a buzzing cloud of fruit flies (2s) ----------
writeWav(
  "flies",
  make(2, (t, i, n) => {
    const fade = Math.min(1, t / 0.3, (n - i) / SR / 0.3);
    return [220, 233, 247, 262].reduce((s, fr, k) => s + Math.sign(sine(t * fr + k * 0.3 + 0.2 * sine(t * (3 + k)))) * 0.25, 0) * fade * 0.5;
  }),
  0.25,
);

// ---------- RIP: tearing open a bag ----------
{
  const f = svf();
  writeWav(
    "rip",
    make(0.45, (t, i, n) => {
      const p = i / n;
      const env = Math.min(1, t * 80) * (1 - p);
      const tear = f(noise(), 2500 + 2500 * p, 0.3).band * (rand() > 0.3 ? 1 : 0.2);
      return tear * env;
    }),
    0.45,
  );
}

// ---------- POUR: water pouring onto soil ----------
{
  const f = svf();
  writeWav(
    "pour",
    make(1.4, (t, i, n) => {
      const p = i / n;
      const env = Math.sin(Math.PI * p) ** 0.6;
      return f(noise(), 900 + 300 * sine(t * 7), 0.25).band * env;
    }),
    0.35,
  );
}

// ---------- SIZZLE: hot metal searing (loud, crackling) ----------
{
  const f = svf();
  writeWav(
    "sizzle",
    make(1.6, (t, i, n) => {
      const env = Math.min(1, t * 60) * Math.min(1, (n - i) / SR / 0.6);
      const hiss = f(noise(), 6000, 0.5).high;
      const crackle = rand() > 0.985 ? noise() * 3 : 0;
      return (hiss * (0.7 + 0.3 * sine(t * 9)) + crackle) * env;
    }),
    0.7,
  );
}

// ---------- BONECRACK: a sharp snap with a dull thud ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "bonecrack",
    make(0.45, (t) => {
      const snap = f(noise(), 2800, 0.3).band * Math.exp(-t * 90) * 2;
      const snap2 = t > 0.03 ? f(noise(), 1500, 0.3).band * Math.exp(-(t - 0.03) * 70) : 0;
      ph += (110 - t * 120) / SR;
      const thud = sine(ph) * Math.exp(-t * 18) * 0.7;
      return Math.tanh((snap + snap2 + thud) * 1.6);
    }),
    0.8,
  );
}

// ---------- HEARTBEAT: one lub-dub ----------
{
  let ph = 0;
  writeWav(
    "heartbeat",
    make(0.7, (t) => {
      const beat = (t0, amp) => {
        const lt = t - t0;
        return lt > 0 ? Math.exp(-lt * 22) * amp : 0;
      };
      ph += (55 + 25 * Math.exp(-t * 8)) / SR;
      return sine(ph) * (beat(0, 1) + beat(0.22, 0.7));
    }),
    0.8,
  );
}

// ---------- BEEP: hospital monitor / warning beep ----------
writeWav(
  "beep",
  make(0.22, (t) => sine(t * 1046) * Math.min(1, t * 400) * Math.min(1, (0.22 - t) * 60)),
  0.35,
);

// ---------- SMOKEALARM: harsh repeating alarm (1.5s) ----------
writeWav(
  "smokealarm",
  make(1.5, (t) => {
    const on = (t % 0.3) < 0.18 ? 1 : 0;
    return Math.sign(sine(t * 3150)) * 0.35 * on + sine(t * 3150) * 0.3 * on;
  }),
  0.35,
);

// ---------- DRILL: dentist drill whine ----------
writeWav(
  "drill",
  make(1.2, (t, i, n) => {
    const env = Math.min(1, t * 20) * Math.min(1, (n - i) / SR / 0.15);
    const fr = 1800 + 300 * Math.min(1, t * 3) + 40 * sine(t * 23);
    return (sine(t * fr) * 0.6 + sine(t * fr * 2.01) * 0.25 + noise() * 0.08) * env;
  }),
  0.3,
);

// ---------- BOIL: bubbling pot (2s) ----------
{
  let bt = -1;
  let bf = 0;
  writeWav(
    "boil",
    make(2, (t, i, n) => {
      const fade = Math.min(1, t / 0.2, (n - i) / SR / 0.2);
      if (rand() < 25 / SR) {
        bt = t;
        bf = 250 + rand() * 500;
      }
      const lt = t - bt;
      const pop = bt >= 0 && lt < 0.05 ? sine(lt * (bf + lt * 6000)) * Math.exp(-lt * 70) : 0;
      return pop * fade;
    }),
    0.4,
  );
}

// ---------- CHOMP: a hard bite ----------
{
  const f = svf();
  writeWav(
    "chomp",
    make(0.18, (t) => (f(noise(), 1200, 0.4).band * 1.5 + sine(t * 180) * 0.6) * Math.exp(-t * 35)),
    0.55,
  );
}

// ---------- ZIP: a quick downward "shrink" zip ----------
{
  let ph = 0;
  writeWav(
    "zip",
    make(0.28, (t, i, n) => {
      const p = i / n;
      ph += (1400 - 1100 * p) / SR;
      return (sine(ph) * 0.6 + Math.sign(sine(ph * 0.5)) * 0.2) * Math.sin(Math.PI * p);
    }),
    0.4,
  );
}

// ---------- SQUEAK2: a tiny high-pitched "voice" babble ----------
{
  let ph = 0;
  writeWav(
    "squeakvoice",
    make(0.7, (t) => {
      const syl = Math.max(0, sine(t * 9));
      ph += (900 + 400 * sine(t * 13) + 200 * sine(t * 3)) / SR;
      return (sine(ph) + 0.3 * sine(ph * 2)) * syl * Math.min(1, t * 30) * Math.min(1, (0.7 - t) * 10);
    }),
    0.35,
  );
}

// ---------- MEOW: a cat's meow ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "meow",
    make(0.9, (t, i, n) => {
      const p = i / n;
      const pitch = 420 + 260 * Math.sin(Math.PI * Math.min(1, p * 1.4)) - 120 * p;
      ph += pitch / SR;
      const saw = (ph % 1) * 2 - 1;
      const formant = 700 + 1300 * Math.sin(Math.PI * p);
      return f(saw, formant, 0.25).band * Math.sin(Math.PI * p) ** 0.6;
    }),
    0.45,
  );
}

// ---------- HISS: an angry cat hiss ----------
{
  const f = svf();
  writeWav(
    "hiss",
    make(0.8, (t, i, n) => f(noise(), 5000, 0.4).high * Math.min(1, t * 30) * Math.min(1, (n - i) / SR / 0.2)),
    0.4,
  );
}

// ---------- PLOP: popping free of a water drop ----------
{
  let ph = 0;
  writeWav(
    "plop",
    make(0.3, (t) => {
      ph += (300 + 1600 * t) / SR;
      return sine(ph) * Math.min(1, t * 200) * Math.exp(-t * 14);
    }),
    0.5,
  );
}

// ---------- WIND: a soft breeze (4s) ----------
{
  const f = svf();
  writeWav(
    "wind",
    make(4, (t, i, n) => {
      const fade = Math.min(1, t / 0.8, (n - i) / SR / 0.8);
      const gust = 0.5 + 0.5 * sine(t * 0.4) * sine(t * 0.13);
      return f(noise(), 400 + 500 * gust, 0.3).band * (0.4 + 0.6 * gust) * fade;
    }),
    0.4,
  );
}

// ---------- BONK: head hitting a door frame ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "bonk",
    make(0.35, (t) => {
      ph += (520 - 300 * Math.min(1, t * 6)) / SR;
      return (sine(ph) * 0.8 + f(noise(), 900, 0.5).band * 0.6 * Math.exp(-t * 60)) * Math.exp(-t * 11);
    }),
    0.5,
  );
}

// ---------- PING: a shirt button popping off ----------
{
  let ph = 0;
  writeWav(
    "ping",
    make(0.5, (t) => {
      ph += 2600 / SR;
      return (sine(ph) + 0.4 * sine(ph * 2.7)) * Math.min(1, t * 400) * Math.exp(-t * 9);
    }),
    0.35,
  );
}

// ---------- BOOM: a giant's footstep (low thump + floor rumble) ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "boom",
    make(1.1, (t) => {
      ph += (70 - 35 * Math.min(1, t * 3)) / SR;
      return (sine(ph) * 1.0 + f(noise(), 160, 0.6).low * 2.5) * Math.min(1, t * 300) * Math.exp(-t * 4.5);
    }),
    0.6,
  );
}

// ---------- RATTLE: windows shaking ----------
{
  const f = svf();
  writeWav(
    "rattle",
    make(0.9, (t, i, n) => {
      const buzz = Math.max(0, sine(t * 28)) ** 6;
      return f(noise(), 3200, 0.3).band * buzz * Math.min(1, t * 40) * Math.min(1, (n - i) / SR / 0.3);
    }),
    0.4,
  );
}

// ---------- RUMBLEVOICE: a giant's deep "hello" ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "rumblevoice",
    make(1.0, (t, i, n) => {
      const p = i / n;
      ph += (62 + 10 * sine(t * 2)) / SR;
      const saw = (ph % 1) * 2 - 1;
      const syl = Math.sin(Math.PI * Math.min(1, p * 2)) * (p < 0.5 ? 1 : 0) + Math.sin(Math.PI * Math.max(0, p * 2 - 1)) * (p >= 0.5 ? 1 : 0);
      return f(saw, 300 + 250 * p, 0.3).band * syl;
    }),
    0.55,
  );
}

// ---------- WHALE: a long, gentle whale call ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "whale",
    make(3.2, (t, i, n) => {
      const p = i / n;
      ph += (180 + 220 * Math.sin(Math.PI * p) - 60 * p) / SR;
      const tone = sine(ph) + 0.35 * sine(ph * 2.01) + 0.15 * sine(ph * 3.02);
      return f(tone, 900, 0.4).low * Math.sin(Math.PI * p) ** 0.8;
    }),
    0.45,
  );
}

// ---------- ALARM: an old bell alarm clock ringing ----------
{
  let ph = 0;
  writeWav(
    "alarm",
    make(1.4, (t, i, n) => {
      ph += 2100 / SR;
      const strike = Math.max(0, sine(t * 22)) ** 4;
      return (sine(ph) + 0.5 * sine(ph * 2.76) + 0.3 * sine(ph * 5.4)) * (0.35 + 0.65 * strike) * Math.min(1, (n - i) / SR / 0.1);
    }),
    0.4,
  );
}

// ---------- FLUTTER: pages flipping fast ----------
{
  const f = svf();
  writeWav(
    "flutter",
    make(0.9, (t, i, n) => {
      const flick = Math.max(0, sine(t * 26)) ** 8;
      return f(noise(), 2600, 0.5).band * (0.2 + flick) * Math.sin((Math.PI * i) / n);
    }),
    0.4,
  );
}

// ---------- SCRIBBLE: a pencil scribbling ----------
{
  const f = svf();
  writeWav(
    "scribble",
    make(0.8, (t, i, n) => {
      const stroke = 0.4 + 0.6 * Math.abs(sine(t * 9 + sine(t * 3) * 0.4));
      return f(noise(), 4200, 0.6).band * stroke * Math.min(1, t * 40, (n - i) / SR / 0.08);
    }),
    0.3,
  );
}

// ---------- STRETCHVOICE: a friend's "heyyyy" slowed right down ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "stretchvoice",
    make(2.6, (t, i, n) => {
      const p = i / n;
      ph += (150 + 30 * sine(t * 0.6) - 25 * p) / SR;
      const saw = (ph % 1) * 2 - 1;
      const formant = 500 + 900 * Math.min(1, p * 3);
      return f(saw, formant, 0.3).band * Math.min(1, t * 6) * Math.min(1, (n - i) / SR / 0.4);
    }),
    0.4,
  );
}

// ---------- FREEZE: time stopping (a rising glassy shimmer) ----------
{
  let ph1 = 0;
  let ph2 = 0;
  writeWav(
    "freeze",
    make(1.8, (t, i, n) => {
      const p = i / n;
      ph1 += (600 + 1400 * p) / SR;
      ph2 += (906 + 2100 * p) / SR;
      const sparkle = 0.6 + 0.4 * sine(t * 17);
      return (sine(ph1) + 0.6 * sine(ph2)) * sparkle * Math.min(1, t * 4) * Math.min(1, (n - i) / SR / 0.6);
    }),
    0.3,
  );
}


// ======================= WOLVES FILM =======================
// ---------- HOWL: a wolf howl (rising, held, falling pitch with breathy vibrato) ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "howl",
    make(3.2, (t, i, n) => {
      const p = i / n;
      const pitch = p < 0.25 ? 380 + 340 * (p / 0.25) : p < 0.75 ? 720 + 20 * sine(t * 5) : 720 - 300 * ((p - 0.75) / 0.25);
      ph += pitch / SR;
      const tone = sine(ph) + 0.25 * sine(ph * 2) + 0.08 * sine(ph * 3);
      const breath = f(noise(), pitch * 1.5, 0.4).band * 0.25;
      const env = Math.min(1, t * 3) * Math.min(1, (n - i) / SR / 0.8);
      return (tone * 0.8 + breath) * env;
    }),
    0.45,
  );
}

// ---------- WIND: an Arctic gale (filtered noise with slow gusts) ----------
{
  const f = svf();
  writeWav(
    "wind",
    make(6, (t, i, n) => {
      const gust = 0.55 + 0.3 * sine(t * 0.23) + 0.15 * sine(t * 0.71 + 1);
      const cut = 300 + 500 * gust;
      const env = Math.min(1, t * 1.5) * Math.min(1, (n - i) / SR / 1.5);
      return f(noise(), cut, 0.15).band * gust * env;
    }),
    0.5,
  );
}

// ---------- CRUNCH: a footstep in deep snow ----------
{
  const f = svf();
  writeWav(
    "crunch",
    make(0.28, (t, i, n) => {
      const grain = rand() < 0.35 ? noise() : 0;
      return f(grain, 2200, 0.5).band * Math.exp(-t * 14) * Math.min(1, t * 120);
    }),
    0.5,
  );
}

// ---------- GROWL: a low wolf growl ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "growl",
    make(1.4, (t, i, n) => {
      ph += (95 + 12 * sine(t * 7)) / SR;
      const buzz = ((ph % 1) * 2 - 1) * (0.6 + 0.4 * sine(t * 31));
      const env = Math.min(1, t * 8) * Math.min(1, (n - i) / SR / 0.3);
      return f(buzz + 0.3 * noise(), 420, 0.5).low * env;
    }),
    0.5,
  );
}

// ---------- HELI: helicopter rotor thump ----------
{
  const f = svf();
  writeWav(
    "heli",
    make(5, (t, i, n) => {
      const beat = (t * 11) % 1;
      const thump = Math.exp(-beat * 12);
      const body = f(noise(), 180, 0.3).low * thump * 2.2;
      const whine = 0.05 * sine(t * 1450);
      const env = Math.min(1, t * 0.8) * Math.min(1, (n - i) / SR / 1);
      return (body + whine) * env;
    }),
    0.45,
  );
}

// ---------- CRASH: plane crash (engine dive, impact, scattered debris) ----------
{
  const f = svf();
  const g = svf();
  let ph = 0;
  writeWav(
    "crash",
    make(3.2, (t, i, n) => {
      let v = 0;
      if (t < 1.1) {
        ph += (260 - 120 * t) / SR;
        v += (((ph % 1) * 2 - 1) * 0.35 + f(noise(), 900, 0.4).band * 0.4) * Math.min(1, t * 3);
      } else {
        const k = t - 1.1;
        v += g(noise(), 250 + 1200 * Math.exp(-k * 4), 0.2).low * Math.exp(-k * 1.6) * 1.6;
        if (rand() < 0.004 * Math.exp(-k)) v += noise() * 0.6;
      }
      return v * Math.min(1, (n - i) / SR / 0.5);
    }),
    0.8,
  );
}

// ======================= VIDEO GAME FILM =======================
const square = (ph) => ((ph % 1) < 0.5 ? 1 : -1);
const noteHz = (n) => 440 * 2 ** ((n - 69) / 12);
// ---------- COIN: two quick square-wave blips ----------
{
  let ph = 0;
  writeWav(
    "coin",
    make(0.35, (t) => {
      ph += (t < 0.07 ? noteHz(83) : noteHz(88)) / SR;
      return square(ph) * 0.5 * Math.exp(-Math.max(0, t - 0.07) * 9);
    }),
    0.35,
  );
}
// ---------- POWERUP: rising 8-bit arpeggio ----------
{
  let ph = 0;
  const seq = [60, 64, 67, 72, 64, 67, 72, 76, 67, 72, 76, 79];
  writeWav(
    "powerup",
    make(0.9, (t, i, n) => {
      const k = Math.min(seq.length - 1, Math.floor(t / 0.06));
      ph += noteHz(seq[k] + 12) / SR;
      return square(ph) * 0.5 * Math.min(1, (n - i) / SR / 0.2);
    }),
    0.35,
  );
}
// ---------- HURT: falling blip ----------
{
  let ph = 0;
  writeWav(
    "hurt",
    make(0.4, (t) => {
      ph += (900 - 1800 * t) / SR;
      return square(ph) * 0.5 * (1 - t / 0.4);
    }),
    0.35,
  );
}
// ---------- GAMEOVER: slow sad descending jingle ----------
{
  let ph = 0;
  const seq = [67, 66, 65, 64, 60];
  writeWav(
    "gameover",
    make(2.2, (t, i, n) => {
      const k = Math.min(seq.length - 1, Math.floor(t / 0.32));
      ph += noteHz(seq[k]) / SR;
      const env = k === seq.length - 1 ? Math.exp(-(t - 1.28) * 2) : 1 - ((t % 0.32) / 0.32) * 0.4;
      return (square(ph) * 0.4 + 0.2 * Math.sin(2 * Math.PI * ph)) * env;
    }),
    0.35,
  );
}
// ---------- GLITCH: digital crackle and stutter ----------
{
  let held = 0;
  let ph = 0;
  writeWav(
    "glitch",
    make(1.2, (t, i, n) => {
      if (i % 400 === 0) held = noise();
      ph += (200 + 1800 * Math.abs(held)) / SR;
      const gate = Math.sin(t * 90) > -0.2 ? 1 : 0;
      return (square(ph) * 0.5 + held * 0.3) * gate * Math.min(1, (n - i) / SR / 0.2);
    }),
    0.3,
  );
}
// ---------- LASER: big charging beam ----------
{
  let ph = 0;
  const f = svf();
  writeWav(
    "laser",
    make(1.6, (t, i, n) => {
      const charge = t < 0.5;
      ph += (charge ? 200 + 1200 * (t / 0.5) : 1400 - 600 * (t - 0.5)) / SR;
      const tone = square(ph) * 0.4 + f(noise(), 2000, 0.3).band * (charge ? 0.1 : 0.5);
      return tone * Math.min(1, t * 6) * Math.min(1, (n - i) / SR / 0.4);
    }),
    0.35,
  );
}
// ---------- CHIPTUNE: a cheerful 8-bar loop (8 s), square lead + triangle bass ----------
{
  let ph1 = 0;
  let ph2 = 0;
  const lead = [72, 76, 79, 76, 77, 76, 74, 72, 74, 77, 81, 77, 79, 77, 76, 74, 72, 76, 79, 84, 83, 79, 77, 76, 74, 76, 77, 74, 72, 72, 67, 72];
  const bass = [48, 48, 53, 53, 55, 55, 48, 48];
  const beat = 0.25;
  writeWav(
    "chiptune",
    make(8, (t) => {
      const k = Math.floor(t / beat) % lead.length;
      const b = Math.floor(t / 1) % bass.length;
      ph1 += noteHz(lead[k]) / SR;
      ph2 += noteHz(bass[b]) / SR;
      const within = (t % beat) / beat;
      const env = within < 0.8 ? 1 - within * 0.5 : (1 - within) * 3;
      const tri = 1 - 4 * Math.abs((ph2 % 1) - 0.5);
      return square(ph1) * 0.25 * env + tri * 0.35;
    }),
    0.3,
  );
}


// ======================= APES FILM =======================
// ---------- CHESTBEAT: a gorilla drumming its chest (hollow, fast low thumps) ----------
{
  const f = svf();
  const hits = [0, 0.11, 0.2, 0.3, 0.38, 0.47, 0.55, 0.64, 0.72, 0.8];
  writeWav(
    "chestbeat",
    make(1.3, (t) => {
      let v = 0;
      for (const h of hits) {
        const d = t - h;
        if (d >= 0 && d < 0.18) v += (sine(d * 110) + 0.5 * sine(d * 170)) * Math.exp(-d * 30);
      }
      return f(v + noise() * 0.02, 400, 0.4).low;
    }),
    0.6,
  );
}

// ---------- ROAR: a big gorilla roar (low growly bark, falling pitch) ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "roar",
    make(1.4, (t, i, n) => {
      const pitch = 150 - 60 * (i / n) + 8 * sine(t * 23);
      ph += pitch / SR;
      const tone = sine(ph) + 0.6 * sine(ph * 2) + 0.4 * sine(ph * 3) + 0.2 * sine(ph * 5);
      const rasp = f(noise(), 700, 0.5).band * 0.9;
      const env = Math.min(1, t * 12) * Math.min(1, (n - i) / SR / 0.6);
      return (tone * 0.5 + rasp) * env * (0.7 + 0.3 * sine(t * 31));
    }),
    0.55,
  );
}

// ---------- GRUNT: a soft gorilla "hmm" (contact call) ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "grunt",
    make(0.5, (t, i, n) => {
      ph += (110 - 20 * (i / n)) / SR;
      const tone = sine(ph) + 0.4 * sine(ph * 2);
      const env = Math.sin(Math.PI * (i / n));
      return f(tone + noise() * 0.1, 500, 0.6).low * env;
    }),
    0.45,
  );
}

// ---------- JUNGLE: a calm jungle bed (insects + distant bird whistles), 8 s loop ----------
{
  const f = svf();
  const g = svf();
  writeWav(
    "jungle",
    make(8, (t, i, n) => {
      const insects = g(noise(), 5200, 0.2).band * (0.5 + 0.5 * sine(t * 9)) * 0.35;
      let birds = 0;
      const calls = [0.6, 2.1, 3.4, 5.2, 6.7];
      for (const c of calls) {
        const d = t - c;
        if (d > 0 && d < 0.45) birds += sine(d * (1800 + 900 * sine(d * 6))) * Math.sin((Math.PI * d) / 0.45) * 0.5;
      }
      const hum = f(noise(), 300, 0.3).band * 0.3;
      const edge = Math.min(1, t * 2) * Math.min(1, (n - i) / SR / 0.5);
      return (insects + birds + hum) * edge;
    }),
    0.4,
  );
}

// ---------- RAIN: heavy tropical rain (bright noise with random drops), 6 s ----------
{
  const f = svf();
  writeWav(
    "rain",
    make(6, (t, i, n) => {
      const hiss = f(noise(), 3000, 0.3).band;
      const drop = rand() < 0.002 ? noise() * 3 : 0;
      const edge = Math.min(1, t * 2) * Math.min(1, (n - i) / SR / 0.5);
      return (hiss * 0.6 + drop) * edge;
    }),
    0.45,
  );
}

// ---------- RUSTLE: leaves and branches being moved ----------
{
  const f = svf();
  writeWav(
    "rustle",
    make(0.7, (t, i, n) => {
      const crack = rand() < 0.08 ? noise() : noise() * 0.2;
      const env = Math.sin(Math.PI * (i / n)) * (0.6 + 0.4 * sine(t * 17));
      return f(crack, 2600, 0.6).band * env;
    }),
    0.5,
  );
}

// ---------- SNARL: a leopard's rasping snarl ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "snarl",
    make(1.1, (t, i, n) => {
      ph += (90 + 30 * sine(t * 3)) / SR;
      const saw = 2 * (ph % 1) - 1;
      const rasp = f(noise() + saw * 0.5, 1100, 0.6).band;
      const pulse = 0.5 + 0.5 * Math.max(0, sine(t * 14));
      return rasp * pulse * Math.min(1, t * 20) * Math.min(1, (n - i) / SR / 0.3);
    }),
    0.5,
  );
}


// ======================= LIONS FILM =======================
// ---------- LIONROAR: a lion's long roar, then a few falling grunts ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "lionroar",
    make(3.4, (t) => {
      // main roar 0..1.6 s, then grunts at 1.9, 2.4, 2.85
      let amp = 0;
      let pitch = 70;
      if (t < 1.6) {
        amp = Math.min(1, t * 4) * Math.min(1, (1.6 - t) * 2.5);
        pitch = 95 + 45 * Math.sin(Math.PI * Math.min(1, t / 1.2));
      } else {
        for (const g of [1.9, 2.4, 2.85]) {
          const d = t - g;
          if (d > 0 && d < 0.35) {
            amp = Math.sin((Math.PI * d) / 0.35) * 0.7;
            pitch = 85 - d * 60;
          }
        }
      }
      ph += pitch / SR;
      const tone = sine(ph) + 0.7 * sine(ph * 2) + 0.45 * sine(ph * 3) + 0.25 * sine(ph * 4);
      const rasp = f(noise(), pitch * 6, 0.4).band * 1.2;
      return (tone * 0.45 + rasp) * amp * (0.75 + 0.25 * sine(t * 28));
    }),
    0.6,
  );
}

// ---------- HYENA: a rising "whoo-oop" call ----------
{
  let ph = 0;
  writeWav(
    "hyena",
    make(1.2, (t, i, n) => {
      const p = i / n;
      const pitch = 260 + 700 * p * p;
      ph += pitch / SR;
      const env = Math.sin(Math.PI * p) ** 0.6;
      return (sine(ph) + 0.2 * sine(ph * 2)) * env;
    }),
    0.4,
  );
}

// ---------- CACKLE: hyenas giggling (fast pitched bursts) ----------
{
  let ph = 0;
  writeWav(
    "cackle",
    make(1.4, (t, i, n) => {
      const k = (t * 9) % 1;
      const burst = k < 0.55 ? Math.sin((Math.PI * k) / 0.55) : 0;
      const pitch = 520 + 160 * sine(t * 3) + 120 * k;
      ph += pitch / SR;
      const edge = Math.min(1, (n - i) / SR / 0.2);
      return (sine(ph) + 0.4 * sine(ph * 3) + noise() * 0.15) * burst * edge;
    }),
    0.35,
  );
}

// ---------- FIRE: a crackling fire / burning branch, 4 s ----------
{
  const f = svf();
  writeWav(
    "fire",
    make(4, (t, i, n) => {
      const roar = f(noise(), 500, 0.3).band * 0.5;
      const crack = rand() < 0.0015 ? noise() * 4 : 0;
      const edge = Math.min(1, t * 3) * Math.min(1, (n - i) / SR / 0.5);
      return (roar + crack) * edge;
    }),
    0.45,
  );
}

// ---------- SAVANNA: dry wind + cicadas, 8 s loop ----------
{
  const f = svf();
  const g = svf();
  writeWav(
    "savanna",
    make(8, (t, i, n) => {
      const wind = f(noise(), 250 + 120 * sine(t * 0.2), 0.2).band * 0.6;
      const cicada = g(noise(), 6800, 0.15).band * (0.5 + 0.5 * Math.max(0, sine(t * 23))) * (0.5 + 0.5 * sine(t * 0.4)) * 0.35;
      const edge = Math.min(1, t * 2) * Math.min(1, (n - i) / SR / 0.5);
      return (wind + cicada) * edge;
    }),
    0.4,
  );
}


// ======================= ANIMAL WAR FILM =======================
// ---------- FLOCK: a flock of wings taking off ----------
{
  const f = svf();
  writeWav(
    "flock",
    make(1.6, (t, i, n) => {
      const p = i / n;
      const flap = 0.5 + 0.5 * sine(t * (14 + 6 * rand()));
      const env = Math.min(1, t * 8) * (1 - p) ** 1.5;
      return f(noise(), 900 + 600 * flap, 0.6).band * flap * env * 1.6;
    }),
    0.45,
  );
}
// ---------- CAW: two crow calls ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "caw",
    make(1.0, (t) => {
      let amp = 0;
      for (const g of [0, 0.45]) {
        const d = t - g;
        if (d > 0 && d < 0.32) amp = Math.sin((Math.PI * d) / 0.32) ** 0.5;
      }
      const pitch = 420 - 120 * ((t % 0.45) / 0.45);
      ph += pitch / SR;
      const tone = sine(ph) + 0.6 * sine(ph * 2) + 0.4 * sine(ph * 3);
      return (tone * 0.4 + f(noise(), 1400, 0.5).band * 1.3) * amp;
    }),
    0.5,
  );
}
// ---------- BARK: two dog barks ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "bark",
    make(0.8, (t) => {
      let amp = 0;
      let d0 = 0;
      for (const g of [0, 0.36]) {
        const d = t - g;
        if (d > 0 && d < 0.18) {
          amp = Math.min(1, d * 60) * (1 - d / 0.18) ** 1.2;
          d0 = d;
        }
      }
      const pitch = 380 + 220 * Math.exp(-d0 * 25);
      ph += pitch / SR;
      return (sine(ph) * 0.5 + 0.35 * sine(ph * 2) + f(noise(), 900, 0.4).band * 1.4) * amp;
    }),
    0.6,
  );
}
// ---------- SWARM: insect hum, wobbling (loopable bed, 4 s) ----------
{
  const ph = [0, 0, 0, 0, 0];
  const base = [520, 547, 590, 610, 655];
  writeWav(
    "swarm",
    make(4, (t, i, n) => {
      let v = 0;
      base.forEach((b, k) => {
        ph[k] += (b + 18 * sine(t * (1.3 + k * 0.4))) / SR;
        v += sine(ph[k]) + 0.4 * sine(ph[k] * 2);
      });
      const edge = Math.min(1, t * 4, (n - i) / SR * 4);
      return v * 0.2 * edge;
    }),
    0.4,
  );
}
// ---------- SIREN: rising and falling wail ----------
{
  let ph = 0;
  writeWav(
    "siren",
    make(3, (t, i, n) => {
      const pitch = 650 + 300 * sine(t * 0.5 - 0.25);
      ph += pitch / SR;
      const edge = Math.min(1, t * 3, (n - i) / SR * 3);
      return (sine(ph) + 0.25 * sine(ph * 3)) * edge;
    }),
    0.35,
  );
}


// ======================= BLACK HOLE FILM =======================
// ---------- WARP: deep gravity hum that bends downward in pitch (loopable-ish, 4 s) ----------
{
  const f = svf();
  let ph = 0;
  let ph2 = 0;
  writeWav(
    "warp",
    make(4, (t, i, n) => {
      const bend = 1 + 0.25 * sine(t * 0.35);
      ph += (48 * bend) / SR;
      ph2 += (72 * bend) / SR;
      const edge = Math.min(1, t * 3, ((n - i) / SR) * 3);
      return (sine(ph) * 0.6 + sine(ph2) * 0.3 + f(noise(), 160 * bend, 0.3).low * 0.5) * edge;
    }),
    0.5,
  );
}
// ---------- REWIND: VHS tape rewinding (fast chirpy squeals rising) ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "rewind",
    make(1.2, (t, i, n) => {
      const p = i / n;
      const pitch = 300 + 2400 * p + 300 * sine(t * 23);
      ph += pitch / SR;
      const env = Math.min(1, t * 10) * Math.min(1, (1 - p) * 8);
      return (sine(ph) * 0.35 + f(noise(), pitch, 0.6).band * 0.9) * env;
    }),
    0.4,
  );
}
// ---------- HICCUP: a short throaty "hic" ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "hiccup",
    make(0.35, (t) => {
      const env = Math.min(1, t * 200) * Math.exp(-t * 18);
      const pitch = 260 + 300 * Math.exp(-t * 30);
      ph += pitch / SR;
      return (sine(ph) * 0.6 + f(noise(), 1200, 0.5).band * 1.2) * env;
    }),
    0.5,
  );
}


// ======================= ANTIMATTER FILM =======================
// ---------- ANNIHILATE: a bright sharp zap-pop (matter meets antimatter) ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "annihilate",
    make(0.6, (t) => {
      const env = Math.min(1, t * 400) * Math.exp(-t * 9);
      const pitch = 2400 * Math.exp(-t * 6) + 180;
      ph += pitch / SR;
      return (sine(ph) * 0.5 + f(noise(), 3000, 0.4).high * 0.8 + f(noise(), 200, 0.5).low * 0.6) * env;
    }),
    0.6,
  );
}


// ======================= LAVA FILM =======================
// ---------- KETTLE: a rising breathy whistle ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "kettle",
    make(1.8, (t) => {
      const env = Math.min(1, t * 2) * Math.min(1, (1.8 - t) * 6);
      const pitch = 1500 + 700 * Math.min(1, t / 1.2) + 20 * Math.sin(t * 40);
      ph += pitch / SR;
      return (sine(ph) * 0.35 + f(noise(), pitch, 0.08).band * 0.5) * env;
    }),
    0.5,
  );
}
// ---------- GLOP: a thick lava bubble popping ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "glop",
    make(0.5, (t) => {
      const env = Math.min(1, t * 60) * Math.exp(-t * 8);
      const pitch = 90 + 260 * Math.min(1, t * 5);
      ph += pitch / SR;
      return (sine(ph) * 0.7 + f(noise(), 300, 0.5).low * 0.5) * env;
    }),
    0.6,
  );
}
// ---------- TREMOR: a deep slow rumble that pulses like a heartbeat ----------
{
  const f = svf();
  const g = svf();
  writeWav(
    "tremor",
    make(4, (t) => {
      const env = Math.min(1, t * 1.5) * Math.min(1, (4 - t) * 1.5);
      const pulse = 0.55 + 0.45 * Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.1)), 3);
      return (g(f(noise(), 90, 0.4).low, 60, 0.6).low * 3.2) * env * pulse;
    }),
    0.6,
  );
}


// ======================= LIES FILM =======================
// ---------- SHIMMER: reality rewriting itself, a rising glittery sweep ----------
{
  const f = svf();
  const ph = [0, 0, 0, 0, 0];
  writeWav(
    "shimmer",
    make(1.4, (t) => {
      const env = Math.min(1, t * 8) * Math.exp(-t * 2.2);
      let v = 0;
      for (let k = 0; k < 5; k++) {
        const pitch = (700 + k * 330) * (1 + t * 0.8);
        ph[k] += pitch / SR;
        v += sine(ph[k]) * (0.5 + 0.5 * Math.sin(t * (30 + k * 7))) * 0.16;
      }
      return (v + f(noise(), 6000, 0.3).high * 0.15) * env;
    }),
    0.5,
  );
}
// ---------- CHEER: a crowd roar (many filtered noise voices with a swelling envelope) ----------
{
  const f = svf();
  const g = svf();
  writeWav(
    "cheer",
    make(2.5, (t) => {
      const env = Math.min(1, t * 3) * Math.min(1, (2.5 - t) * 1.5);
      const wob = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 13.3);
      const n = noise();
      return (f(n, 900, 0.6).band * 1.2 + g(n, 2200, 0.8).band * 0.5) * env * wob;
    }),
    0.55,
  );
}


// ======================= POLAR FILM =======================
// ---------- ICECRACK: a sharp splintering snap with a deep groan under it ----------
{
  const f = svf();
  const g = svf();
  let ph = 0;
  writeWav(
    "icecrack",
    make(1.2, (t) => {
      const snap = Math.exp(-t * 30) * f(noise(), 3500, 0.4).high * 1.2;
      const crackles = (rand() < 0.02 * Math.exp(-t * 4) ? noise() * 1.5 : 0) * Math.exp(-t * 3);
      ph += (70 - 30 * t) / SR;
      const groan = sine(ph) * 0.5 * Math.min(1, t * 10) * Math.exp(-t * 3);
      return snap + crackles + groan + g(noise(), 180, 0.5).low * 0.4 * Math.exp(-t * 4);
    }),
    0.6,
  );
}
// ---------- PADDLE: a soft dip-and-pull through water ----------
{
  const f = svf();
  writeWav(
    "paddle",
    make(0.7, (t) => {
      const env = Math.min(1, t * 30) * Math.exp(-t * 5);
      const pull = Math.sin(Math.PI * Math.min(1, t / 0.7));
      return f(noise(), 700 + 400 * pull, 0.5).band * (env * 1.3 + 0.3 * pull * Math.exp(-t * 2));
    }),
    0.5,
  );
}

// ======================= DINOSAUR FILM =======================
// ---------- STOMP: a giant footstep, deep thump plus a ground rattle ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "stomp",
    make(1.0, (t) => {
      ph += (48 - 20 * t) / SR;
      const thump = sine(ph) * Math.min(1, t * 200) * Math.exp(-t * 6);
      const dirt = f(noise(), 400, 0.6).low * Math.exp(-t * 9) * 0.7;
      return thump * 1.2 + dirt;
    }),
    0.75,
  );
}
// ---------- SCREECH: a bird-like dinosaur shriek, falling and rasping ----------
{
  const f = svf();
  let ph = 0;
  writeWav(
    "screech",
    make(0.9, (t) => {
      const fr = 1700 - 900 * t + 120 * Math.sin(t * 70);
      ph += fr / SR;
      const env = Math.min(1, t * 40) * Math.exp(-t * 2.5) * (t < 0.8 ? 1 : (0.9 - t) * 10);
      const tone = (sine(ph) * 0.6 + sine(ph * 2.01) * 0.25 + sine(ph * 3) * 0.12) * (0.7 + 0.3 * Math.sin(t * 190));
      return (tone + f(noise(), fr, 0.3).band * 0.5) * env;
    }),
    0.55,
  );
}
// ---------- HATCH: little eggshell cracks and a peep ----------
{
  let ph = 0;
  writeWav(
    "hatch",
    make(1.0, (t) => {
      const cracks = [0.05, 0.22, 0.38, 0.47].reduce((a, c) => a + (t > c ? noise() * Math.exp(-(t - c) * 120) : 0), 0);
      const peep = t > 0.65 ? (ph += (2600 + 400 * Math.sin((t - 0.65) * 30)) / SR, sine(ph) * Math.sin(Math.PI * Math.min(1, (t - 0.65) / 0.25)) * 0.4) : 0;
      return cracks * 0.8 + peep;
    }),
    0.55,
  );
}

// ======================= MOON FILM =======================
// ---------- TIDE: a big wave rushing in and hissing back ----------
{
  const f = svf();
  writeWav(
    "tide",
    make(3.0, (t) => {
      const swell = Math.sin(Math.PI * Math.min(1, t / 3)) ** 1.5;
      const cut = 300 + 1800 * swell;
      return f(noise(), cut, 0.4).low * swell * 0.9 + f(noise(), 3000, 0.6).high * swell * 0.15;
    }),
    0.6,
  );
}
// ---------- ALERT: an emergency broadcast two-tone ----------
{
  let ph = 0;
  writeWav(
    "alert",
    make(1.6, (t) => {
      const fr = Math.floor(t * 4) % 2 ? 853 : 960;
      ph += fr / SR;
      const env = Math.min(1, t * 40) * Math.min(1, (1.6 - t) * 20);
      return (sine(ph) * 0.6 + sine(ph * 2) * 0.15) * env;
    }),
    0.45,
  );
}
// ---------- SHATTER: a huge rock splitting, crack then rumbling crumble ----------
{
  const f = svf();
  const g = svf();
  let ph = 0;
  writeWav(
    "shatter",
    make(3.0, (t) => {
      const crack = Math.exp(-t * 18) * f(noise(), 2500, 0.5).high * 1.4;
      const crumble = (rand() < 0.05 * Math.exp(-t * 1.2) ? noise() * 1.2 : 0) * Math.exp(-t * 0.8);
      ph += (40 + 20 * Math.exp(-t)) / SR;
      const boom = sine(ph) * Math.min(1, t * 30) * Math.exp(-t * 1.1);
      return crack + crumble * 0.6 + boom * 0.9 + g(noise(), 200, 0.6).low * Math.exp(-t * 1.5) * 0.6;
    }),
    0.75,
  );
// ======================= ORCA FILM =======================
// ---------- ORCACALL: a rising-falling squealing whale call with harmonics ----------
{
  let ph = 0;
  const f = svf();
  writeWav(
    "orcacall",
    make(1.8, (t) => {
      const u = t / 1.8;
      const fr = 900 + 1400 * Math.sin(Math.PI * u) - 500 * u + 60 * Math.sin(2 * Math.PI * 7 * t);
      ph += fr / SR;
      const env = Math.min(1, t * 12) * Math.min(1, (1.8 - t) * 6);
      const tone = sine(ph) * 0.6 + sine(ph * 2) * 0.25 + sine(ph * 3) * 0.12;
      return (tone + f(noise(), 2500, 0.5).band * 0.05) * env;
    }),
    0.5,
  );
}
// ---------- CLICKS: echolocation click train speeding up ----------
{
  const f = svf();
  let next = 0;
  let last = -1;
  writeWav(
    "clicks",
    make(1.6, (t) => {
      if (t >= next) {
        last = t;
        next = t + 0.09 * Math.exp(-t * 1.4) + 0.008;
      }
      const d = t - last;
      return f(noise(), 4500, 0.4).band * Math.exp(-d * 900) * 2;
    }),
    0.5,
  );
}
// ---------- WHISTLEBLAST: a pea whistle blown hard ----------
{
  let ph = 0;
  writeWav(
    "whistleblast",
    make(0.9, (t) => {
      const trill = 1 + 0.04 * Math.sign(Math.sin(2 * Math.PI * 38 * t));
      ph += 2900 * trill / SR;
      const env = Math.min(1, t * 40) * Math.min(1, (0.9 - t) * 10);
      return (sine(ph) * 0.8 + noise() * 0.06) * env;
    }),
    0.45,
  );
}
// ---------- UNDERWATER: a muffled deep rumble with soft bubbles ----------
{
  const f = svf();
  writeWav(
    "underwater",
    make(4.0, (t) => {
      const env = Math.min(1, t * 2) * Math.min(1, (4 - t) * 2);
      const bub = rand() < 0.0015 ? 1 : 0;
      return (f(noise(), 160, 0.5).low * 1.2 + bub * 0.3) * env;
    }),
    0.5,
  );
}

// ======================= WISH FILM =======================
// ---------- KNOCK: three firm knocks on a wooden door ----------
{
  const f = svf();
  writeWav(
    "knock",
    make(1.1, (t) => {
      let out = 0;
      for (const k of [0.05, 0.33, 0.61]) {
        const d = t - k;
        if (d >= 0) out += Math.exp(-d * 45) * (Math.sin(2 * Math.PI * 110 * d) * 0.8 + f(noise(), 900, 0.6).band * 0.6);
      }
      return out;
    }),
    0.6,
  );
}
// ---------- WISHFLASH: a rising magic sweep ending in a sparkle burst ----------
{
  let ph = 0;
  const f = svf();
  writeWav(
    "wishflash",
    make(1.3, (t) => {
      const u = Math.min(1, t / 0.8);
      ph += (300 + 1500 * u * u) / SR;
      const sweep = (sine(ph) * 0.4 + sine(ph * 1.5) * 0.2) * u * (t < 0.8 ? 1 : Math.exp(-(t - 0.8) * 8));
      const sparkle = t > 0.78 ? f(noise(), 6000, 0.3).high * Math.exp(-(t - 0.78) * 5) * (rand() < 0.3 ? 1 : 0.2) : 0;
      return sweep + sparkle * 0.9;
    }),
    0.5,
  );
}
// ---------- WHIR: a machine spinning up and printing ----------
{
  let ph = 0;
  writeWav(
    "whir",
    make(2.0, (t) => {
      const fr = 80 + 120 * Math.min(1, t / 0.6);
      ph += fr / SR;
      const env = Math.min(1, t * 6) * Math.min(1, (2 - t) * 4);
      const chatter = Math.sign(Math.sin(2 * Math.PI * 22 * t)) * 0.15 * (t > 0.8 ? 1 : 0);
      return (sine(ph) * 0.5 + sine(ph * 2.01) * 0.25 + chatter * noise()) * env;
    }),
    0.45,
  );
}

// ======================= TRENCH FILM =======================
// ---------- SONAR: a long underwater ping with two fading echoes ----------
{
  writeWav(
    "sonar",
    make(3.0, (t) => {
      let out = 0;
      for (const [k, g] of [[0, 1], [0.9, 0.35], [1.8, 0.12]]) {
        const d = t - k;
        if (d >= 0) out += g * Math.sin(2 * Math.PI * 1180 * d) * Math.exp(-d * 3.2) * Math.min(1, d * 200);
      }
      return out;
    }),
    0.45,
  );
}
// ---------- HULLCREAK: deep metal groaning under pressure ----------
{
  let ph = 0;
  const f = svf();
  writeWav(
    "hullcreak",
    make(2.2, (t) => {
      const fr = 55 + 25 * Math.sin(t * 3.1) + 10 * Math.sin(t * 17);
      ph += fr / SR;
      const env = Math.sin(Math.PI * Math.min(1, t / 2.2)) ** 0.7;
      const grit = f(noise(), 300 + 200 * Math.sin(t * 5), 0.2).band;
      return (Math.sign(Math.sin(2 * Math.PI * ph)) * 0.25 + Math.sin(2 * Math.PI * ph * 2.03) * 0.3 + grit * 0.6) * env;
    }),
    0.5,
  );
}
// ======================= DOGS FILM =======================
// ---------- WHIMPER: a dog's high, wavering whine ----------
{
  let ph = 0;
  writeWav(
    "whimper",
    make(1.3, (t) => {
      const fr = 900 + 260 * Math.sin(t * 9) - 200 * t;
      ph += fr / SR;
      const env = Math.sin(Math.PI * Math.min(1, t / 1.3)) ** 1.5 * (0.7 + 0.3 * Math.sin(t * 22));
      return (Math.sin(2 * Math.PI * ph) + 0.25 * Math.sin(4 * Math.PI * ph)) * env;
    }),
    0.35,
  );
}
// ---------- TRAIN: a metro train rumbling in, brakes squealing, then a two-note door chime ----------
{
  const f = svf();
  const g = svf();
  let ph = 0;
  writeWav(
    "train",
    make(4.0, (t) => {
      const arrive = Math.min(1, t / 1.6);
      const rumble = f(noise(), 90 + 60 * arrive, 0.3).low * (0.4 + 0.6 * arrive) * (t < 3.0 ? 1 : Math.max(0, 1 - (t - 3.0) * 3));
      const clack = Math.exp(-((t * 4.3) % 1) * 18) * g(noise(), 1800, 0.5).band * 0.6 * (t < 2.4 ? 1 : 0);
      ph += (2400 + 200 * Math.sin(t * 5)) / SR;
      const squeal = t > 1.8 && t < 2.9 ? Math.sin(2 * Math.PI * ph) * 0.12 * Math.sin(Math.PI * (t - 1.8) / 1.1) : 0;
      const d1 = t - 3.1;
      const d2 = t - 3.45;
      const chime = (d1 > 0 ? Math.sin(2 * Math.PI * 784 * d1) * Math.exp(-d1 * 5) : 0) + (d2 > 0 ? Math.sin(2 * Math.PI * 622 * d2) * Math.exp(-d2 * 5) : 0);
      return rumble * 1.4 + clack + squeal + chime * 0.35;
    }),
    0.5,
  );
}
// ======================= CROCODILE FILM =======================
// ---------- JAWSNAP: a huge jaw slamming shut (wet slap + deep thud) ----------
{
  const f = svf();
  writeWav(
    "jawsnap",
    make(0.7, (t) => {
      const slap = f(noise(), 1400, 0.6).band * Math.exp(-t * 40);
      const thud = Math.sin(2 * Math.PI * (70 - 30 * t) * t) * Math.exp(-t * 9);
      return slap * 0.9 + thud;
    }),
    0.5,
  );
}
// ---------- BELLOW: a crocodile's low rumbling growl that makes the water shiver ----------
{
  const f = svf();
  writeWav(
    "bellow",
    make(2.4, (t) => {
      const env = Math.sin(Math.PI * Math.min(1, t / 2.4)) ** 0.8;
      const purr = 0.6 + 0.4 * Math.sin(2 * Math.PI * 23 * t);
      const tone = Math.sin(2 * Math.PI * 48 * t) + 0.5 * Math.sin(2 * Math.PI * 96 * t);
      const grit = f(noise(), 260, 0.4).low;
      return (tone * 0.7 + grit * 1.2) * purr * env;
    }),
    0.5,
  );
}
// ======================= WEALTH FILM =======================
// ---------- COINS: a handful of coins clinking ----------
{
  const hits = Array.from({ length: 9 }, (_, k) => ({ at: 0.03 + k * 0.055 + rand() * 0.03, f: 2600 + rand() * 2400 }));
  writeWav("coins", make(0.85, (t) => hits.reduce((s, h) => {
    const u = t - h.at;
    if (u < 0) return s;
    const e = Math.exp(-u * 28);
    return s + e * (Math.sin(2 * Math.PI * h.f * u) + 0.6 * Math.sin(2 * Math.PI * h.f * 1.52 * u) + 0.3 * Math.sin(2 * Math.PI * h.f * 2.71 * u));
  }, 0)), 0.6);
}
// ---------- LEVELUP: rising neon arpeggio ----------
{
  const notes = [523.25, 659.25, 783.99, 1046.5];
  writeWav("levelup", make(0.75, (t) => {
    const k = Math.min(3, Math.floor(t / 0.09));
    const u = t - k * 0.09;
    const f = notes[k];
    const e = Math.exp(-u * (k === 3 ? 4 : 14));
    const sq = Math.sign(Math.sin(2 * Math.PI * f * t)) * 0.35 + Math.sin(2 * Math.PI * f * t);
    return sq * e;
  }), 0.55);
}
// ---------- REGISTER: cash register "cha-ching" ----------
{
  const f = svf();
  writeWav("register", make(0.9, (t) => {
    const clack = t < 0.06 ? f(noise(), 3000, 0.4).band * Math.exp(-t * 60) * 1.5 : 0;
    const u = t - 0.08;
    const bell = u > 0 ? Math.exp(-u * 5) * (Math.sin(2 * Math.PI * 1760 * u) + 0.7 * Math.sin(2 * Math.PI * 2637 * u) + 0.4 * Math.sin(2 * Math.PI * 3520 * u)) : 0;
    return clack + bell * 0.8;
  }), 0.6);
}
// ---------- CRASHDOWN: market crash, a falling tone into a low boom ----------
{
  const f = svf();
  let ph = 0;
  writeWav("crashdown", make(1.6, (t) => {
    const fr = 900 * Math.exp(-t * 2.4) + 50;
    ph += (2 * Math.PI * fr) / SR;
    const tone = Math.sin(ph) * Math.exp(-t * 1.2) * 0.7;
    const u = t - 0.9;
    const boom = u > 0 ? (Math.sin(2 * Math.PI * 45 * u) + f(noise(), 200).low * 1.5) * Math.exp(-u * 4) : 0;
    return tone + boom;
  }), 0.7);
}
// ======================= CORRUPTION FILM =======================
// ---------- GAVEL: two sharp wooden knocks ----------
{
  const f = svf();
  writeWav("gavel", make(0.7, (t) => {
    const k = (u) => (u > 0 ? Math.exp(-u * 45) * (Math.sin(2 * Math.PI * 520 * u) * 0.8 + f(noise(), 1800, 0.5).band * 1.2) : 0);
    return k(t - 0.01) + k(t - 0.28) * 0.9;
  }), 0.7);
}
// ---------- STAMP: a rubber stamp slamming on paper ----------
{
  const f = svf();
  writeWav("stamp", make(0.4, (t) => {
    const thump = Math.sin(2 * Math.PI * (110 - t * 120) * t) * Math.exp(-t * 22);
    const slap = f(noise(), 1200, 0.6).band * Math.exp(-t * 60) * 1.4;
    return thump + slap;
  }), 0.7);
}
}

console.log("All sound effects generated in public/sfx/");
