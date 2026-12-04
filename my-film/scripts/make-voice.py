#!/usr/bin/env python3
"""Generate the channel narrator's voiceover for one film, then lock scene timings to it.

The channel voice is Kokoro TTS (open-source, Apache-2.0), voice "am_michael" at 1.05x.
It runs locally; nothing is sent to an online service.

Usage (from the my-film folder):
    npm run voice -- <film-folder>          e.g.  npm run voice -- never-feel-pain

Input:   src/films/<film>/voiceover.json
    {
      "scenes": [
        { "id": "hook", "chunks": ["Imagine snapping your own bone... and feeling nothing at all."] },
        { "id": "hour1", "chunks": ["...", "..."] }
      ]
    }
    Optional top-level "voice", "speed", "lang" override the channel defaults (don't, unless asked).

Output:
    public/voice/<film>/<scene>-<n>.wav            one file per chunk (silence trimmed)
    src/films/<film>/voiceover.generated.json      exact lengths + locked scene frames

Every scene lasts exactly: its voiceover + a 0.25 s beat (rounded up to whole frames).
Chunks inside a scene play back-to-back with a tiny breath gap. No dead pauses.
"""
import hashlib
import json
import math
import sys
import urllib.request
from pathlib import Path

VOICE = "am_michael"
SPEED = 1.05
LANG = "en-us"
FPS = 30
BEAT = 0.25  # seconds of breathing room after each scene's voiceover
CHUNK_GAP = 0.12  # seconds between chunks inside one scene
TOKENS_MIN, TOKENS_MAX = 100, 200  # best pacing per chunk (short hooks may go under)
TARGET_RMS = 0.1  # every clip is levelled to the same loudness (about -20 dBFS)...
PEAK_MAX = 0.7  # ...with peaks kept under -3 dBFS so the mix never clips

ROOT = Path(__file__).resolve().parent.parent
MODELS = ROOT / ".voice-models"  # git-ignored; downloaded on first run
FILES = {
    "kokoro-v1.0.onnx": "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}
BASE_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def ensure_models() -> None:
    MODELS.mkdir(exist_ok=True)
    for name, digest in FILES.items():
        path = MODELS / name
        if not path.exists() or sha256(path) != digest:
            print(f"Downloading {name} ...")
            urllib.request.urlretrieve(BASE_URL + name, path)
            if sha256(path) != digest:
                path.unlink()
                sys.exit(f"Checksum mismatch for {name}; refusing to use it.")


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("usage: npm run voice -- <film-folder>")
    film = sys.argv[1]
    film_dir = ROOT / "src" / "films" / film
    spec = json.loads((film_dir / "voiceover.json").read_text())
    voice = spec.get("voice", VOICE)
    speed = spec.get("speed", SPEED)
    lang = spec.get("lang", LANG)

    ensure_models()
    import soundfile as sf
    from kokoro_onnx import Kokoro

    kokoro = Kokoro(str(MODELS / "kokoro-v1.0.onnx"), str(MODELS / "voices-v1.0.bin"))
    out_dir = ROOT / "public" / "voice" / film
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob("*.wav"):
        old.unlink()

    scenes = []
    frame = 0
    for scene in spec["scenes"]:
        chunks = []
        t = 0.0
        for i, text in enumerate(scene["chunks"]):
            tokens = len(kokoro.tokenizer.tokenize(kokoro.tokenizer.phonemize(text, lang=lang)))
            if not TOKENS_MIN <= tokens <= TOKENS_MAX:
                print(f"  note: {scene['id']}-{i} has {tokens} tokens (aim for {TOKENS_MIN}-{TOKENS_MAX})")
            audio, sr = kokoro.create(text, voice=voice, speed=speed, lang=lang, trim=True)
            rms = float((audio**2).mean() ** 0.5) or 1.0
            gain = min(TARGET_RMS / rms, PEAK_MAX / (float(abs(audio).max()) or 1.0))
            audio = audio * gain
            name = f"{scene['id']}-{i}.wav"
            sf.write(out_dir / name, audio, sr, subtype="PCM_16")
            seconds = len(audio) / sr
            chunks.append(
                {
                    "file": f"voice/{film}/{name}",
                    "text": text,
                    "tokens": tokens,
                    "seconds": round(seconds, 4),
                    "fromFrame": math.floor(t * FPS),
                }
            )
            t += seconds + (CHUNK_GAP if i < len(scene["chunks"]) - 1 else 0)
        dur = math.ceil((t + BEAT) * FPS)
        scenes.append({"id": scene["id"], "from": frame, "durationInFrames": dur, "voiceSeconds": round(t, 4), "chunks": chunks})
        print(f"{scene['id']:>14}: {t:6.2f}s voice -> {dur} frames")
        frame += dur

    manifest = {"film": film, "voice": voice, "speed": speed, "fps": FPS, "beatSeconds": BEAT, "totalFrames": frame, "scenes": scenes}
    (film_dir / "voiceover.generated.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"Total: {frame} frames ({frame / FPS:.1f}s). Wrote {film_dir / 'voiceover.generated.json'}")


if __name__ == "__main__":
    main()
