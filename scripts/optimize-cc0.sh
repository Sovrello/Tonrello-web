#!/usr/bin/env bash
set -euo pipefail

# Converts raw CC0 nature recordings in raw-audio/ into seamless -18 LUFS
# .webm (Opus) and .mp3 fallbacks inside public/audio/ for Tonrello Bus B.
# Usage: ./scripts/optimize-cc0.sh [raw-audio-dir]

SRC_DIR="${1:-raw-audio}"
OUT_DIR="public/audio"
FADE_SEC="3.0"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Error: ffmpeg is required." >&2
  exit 1
fi

mkdir -p "$OUT_DIR"

shopt -s nullglob
files=("$SRC_DIR"/*.wav "$SRC_DIR"/*.flac "$SRC_DIR"/*.mp3 "$SRC_DIR"/*.ogg "$SRC_DIR"/*.m4a)
if [ ${#files[@]} -eq 0 ]; then
  echo "No audio files found in $SRC_DIR (expected rain, hearth, wind, coast)."
  exit 0
fi

for input in "${files[@]}"; do
  base="$(basename "${input%.*}" | tr '[:upper:]' '[:lower:]' | tr ' ' '-')"
  tmp_wav="$(mktemp -t "tonrello-${base}-XXXXXX.wav")"

  echo "Processing: $input -> $OUT_DIR/${base}.{webm,mp3}"

  # Two-step seamless crossfade + EBU R128 loudness normalization (-18 LUFS / -1.5 dBTP)
  dur="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$input" | awk '{printf "%.3f", $1}')"
  keep="$(awk -v d="$dur" -v f="$FADE_SEC" 'BEGIN { k = d - f; if (k < 4) k = d * 0.7; printf "%.3f", k }')"

  ffmpeg -y -i "$input" -filter_complex \
    "[0:a]atrim=0:${FADE_SEC},asetpts=PTS-STARTPTS[head];[0:a]atrim=${FADE_SEC}:${dur},asetpts=PTS-STARTPTS[body];[body][head]acrossfade=d=${FADE_SEC}:c1=tri:c2=tri,loudnorm=I=-18:TP=-1.5:LRA=7,atrim=0:${keep}[out]" \
    -map "[out]" -ar 48000 -ac 2 "$tmp_wav" >/dev/null 2>&1

  ffmpeg -y -i "$tmp_wav" -c:a libopus -b:a 96k -vbr on -application audio "$OUT_DIR/${base}.webm" >/dev/null 2>&1
  ffmpeg -y -i "$tmp_wav" -c:a libmp3lame -b:a 128k "$OUT_DIR/${base}.mp3" >/dev/null 2>&1

  rm -f "$tmp_wav"
done

echo "Optimized CC0 assets written to $OUT_DIR."
