#!/usr/bin/env python3
"""Add sound to a Short rendered with --muted.

  python3 scripts/mux-short.py <film> <short-key> <raw.mp4> <film.mp4> <out.mp4>

Reads the Short's numbers from src/films/<film>/shorts.audio.json
({key: {from, to, introFrames, endFrames, introWav, outroWav}}). Audio = intro voice line, then the film's
own audio from `from` to `to`, then the outro voice line, each padded to its exact length.
"""
import json, subprocess, sys

film, key, raw, film_mp4, out = sys.argv[1:6]
spec = json.load(open(f"src/films/{film}/shorts.audio.json"))[key]
fps = 30
I = spec.get("introFrames", 0) / fps
L = (spec["to"] - spec["from"]) / fps
E = spec["endFrames"] / fps
ins = ["-i", raw, "-ss", f"{spec['from'] / fps:.3f}", "-t", f"{L:.3f}", "-i", film_mp4]
fmt = "aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo"
parts, n = [], 2
if spec.get("introWav"):
    ins += ["-i", spec["introWav"]]
    parts.append(f"[{n}:a]{fmt},apad,atrim=0:{I:.3f}[a0]")
    n += 1
parts.append(f"[1:a]{fmt},afade=t=in:d=0.08,afade=t=out:st={max(0, L - 0.4):.3f}:d=0.4,apad,atrim=0:{L:.3f}[a1]")
if spec.get("outroWav"):
    ins += ["-i", spec["outroWav"]]
    parts.append(f"[{n}:a]{fmt},apad,atrim=0:{E:.3f}[a2]")
else:
    parts.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{E:.3f}[a2]")
labels = ("[a0]" if spec.get("introWav") else "") + "[a1][a2]"
k = labels.count("[")
fc = ";".join(parts) + f";{labels}concat=n={k}:v=0:a=1[a]"
cmd = ["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", out]
subprocess.run(cmd, check=True)
print("ok", out)
