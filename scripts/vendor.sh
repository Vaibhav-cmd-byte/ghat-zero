#!/usr/bin/env bash
# Copies the two fonts (Latin + Devanagari) into www/assets/fonts so the game needs no internet.
set -euo pipefail
rm -rf www/assets/fonts && mkdir -p www/assets/fonts
: > www/assets/fonts/fonts.css
for spec in "Teko teko 500" "Teko teko 600" "Teko teko 700" "Mukta mukta 400" "Mukta mukta 700"; do
  read -r fam pkg w <<< "$spec"
  for sub in devanagari latin; do
    f="$pkg-$sub-$w-normal.woff2"
    cp "node_modules/@fontsource/$pkg/files/$f" www/assets/fonts/
    range=$([ "$sub" = latin ] && echo "U+0000-00FF,U+2013-2014,U+2018-201D,U+2022,U+2026,U+20B9" || echo "U+0900-097F,U+200C-200D,U+20B9,U+25CC")
    echo "@font-face{font-family:$fam;font-weight:$w;font-display:swap;src:url($f) format('woff2');unicode-range:$range}" >> www/assets/fonts/fonts.css
  done
done
ls -la www/assets/fonts
