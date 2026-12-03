#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
assets="$(mktemp -d)"
mode="${REVORA_VIDEO_MODE:-fork}"
capture_dir="${REVORA_VIDEO_CAPTURES:-evidence/screenshots}"
studio="${REVORA_VIDEO_STUDIO:-$HOME/hackathon-video-studio}"
if [[ ! -e video/node_modules ]]; then ln -s "$studio/node_modules" video/node_modules; fi
mkdir -p evidence/video
cp public/brand/mark-light.svg public/fonts/{instrument-serif.ttf,manrope.woff2} "$assets/"
node -e 'for (const scene of require("./video/scenes.json")) if (scene.capture) console.log(scene.capture)' |
  while read -r name; do cp "$capture_dir/$name" "$assets/$name"; done

python3 - "$assets" <<'PY'
import json
import subprocess
import sys
from pathlib import Path

assets = Path(sys.argv[1])
scenes = json.loads(Path("video/scenes.json").read_text())
segments = []
for scene in scenes:
    for line in scene["caption"]:
        index = len(segments)
        text = assets / f"voice-{index}.txt"
        text.write_text(line)
        raw = assets / f"voice-{index}-raw.wav"
        output = assets / f"voice-{index}.wav"
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i",
                        f"flite=textfile={text}:voice=slt", "-y", str(raw)], check=True)
        duration = float(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
             "default=noprint_wrappers=1:nokey=1", str(raw)], text=True))
        slot = scene["seconds"] / 2
        speed = max(1, duration / (slot - .7))
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(raw),
                        "-af", f"atempo={speed},adelay=200,apad,atrim=duration={slot}",
                        "-ar", "48000", "-ac", "1", "-y", str(output)], check=True)
        segments.append(output)
(assets / "playlist.txt").write_text("".join(f"file '{item}'\n" for item in segments))
PY

remotion="$studio/node_modules/.bin/remotion"
props="{\"mode\":\"$mode\",\"sceneIndex\":0}"
"$remotion" still video/index.tsx RevoraScene1 "$assets/proof.png" --public-dir="$assets" --props="$props"
cp "$assets/proof.png" evidence/video/first-frame.png
"$remotion" render video/index.tsx Revora "$assets/picture.mp4" --public-dir="$assets" \
  --props="$props" --codec=h264 --concurrency="${REVORA_RENDER_CONCURRENCY:-4}" --log=error
ffmpeg -hide_banner -loglevel error -i "$assets/picture.mp4" -f concat -safe 0 -i "$assets/playlist.txt" \
  -map 0:v -map 1:a -c:v copy -af loudnorm=I=-17:TP=-2:LRA=8,apad -c:a aac -ar 48000 -b:a 160k \
  -shortest -movflags +faststart -y "evidence/video/revora-demo-$mode.mp4"
ffprobe -v error -show_streams -show_format -of json "evidence/video/revora-demo-$mode.mp4" > "evidence/video/ffprobe-$mode.json"
