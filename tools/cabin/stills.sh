#!/usr/bin/env bash
set -eu
function still() {
  ffmpeg -v error -y -ss "$2" -i "out/$1.mp4" -vf "scale=$3:-2:flags=lanczos" -frames:v 1 -c:v libwebp -quality 91 "out/$4.webp"
}
still cabin 0 1920 cabin-frame
still dials 0 1280 dials-frame
for t in 0.36 4 6 8.6; do
  still cabin "$t" 480 "cabin-$t"
done
still afterglow 15.65 480 afterglow-15.65
