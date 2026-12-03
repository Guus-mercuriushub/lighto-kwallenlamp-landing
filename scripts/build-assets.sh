#!/usr/bin/env bash
# Haalt productfoto's van meerdanlicht.nl en de AI-frames op en knipt de AI-clip in een WebP-framereeks.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p assets/img assets/frames tmp
for key in $(jq -r '.images | keys[]' scripts/assets.json); do
  url=$(jq -r ".images[\"$key\"]" scripts/assets.json)
  curl -fsSL -A "Mozilla/5.0" -o "tmp/$key" "$url"
  # PNG met transparantie blijft transparant (WebP met alfa)
  convert "tmp/$key" -resize '1800x1800>' "tmp/$key.png"
  cwebp -quiet -q 80 -alpha_q 90 "tmp/$key.png" -o "assets/img/$key.webp"
done
video=$(jq -r '.video' scripts/assets.json)
if [ -n "$video" ]; then
  rm -f assets/frames/*.webp
  curl -fsSL -o tmp/clip.mp4 "$video"
  fps=$(jq -r '.fps // 24' scripts/assets.json)
  ffmpeg -loglevel error -i tmp/clip.mp4 -vf "fps=$fps,scale=1600:-2" -c:v libwebp -quality 76 assets/frames/f_%04d.webp
  ls assets/frames/*.webp | wc -l | tr -d ' ' > assets/frames/count.txt
fi
du -sh assets/* || true
rm -rf tmp
