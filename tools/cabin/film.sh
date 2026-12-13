#!/usr/bin/env bash
set -euo pipefail
export LP_NUM_THREADS=6
src=public/film
dest=out
mkdir -p "$dest"
function shot() {
  ./render "$1" 1920 816 1 movie "$2"
}
function encode() {
  local size="$1" crf="$2" cuts="$3" filename="$4"
  shift 4
  ffmpeg -nostdin -loglevel error -y -f rawvideo -pix_fmt rgb24 -s:v "$size" -r 24 -i - "$@" \
    -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=0' -colorspace bt709 \
    -c:v libx264 -profile:v high -level 4.0 -preset fast -threads 3 -crf "$crf" -g 24 \
    -force_key_frames "$cuts" -video_track_timescale 12288 -movflags +faststart "$filename"
}

# Keep the 24 fps timing of the original musical cues.
{ shot 0 60; shot 1 60; shot 2 60; shot 3 60; } |
  encode 1920x816 15 0,2.5,5,7.5 "$dest/cabin.mp4" -i "$src/cabin.mp4" -map 0:v -map 1:a -c:a copy \
    -maxrate 7600k -bufsize 10240k -metadata title="Skyline GT-R R34 — Driver’s Seat"
echo 'Cockpit short rendered'
./render 8 1280 544 1 movie 144 |
  encode 1280x544 17 0 "$dest/dials.mp4" -an -maxrate 2400k -bufsize 3800k
echo 'Instrument loop rendered'

# Replace only frames 336 to 479 in Afterglow. Split on existing keyframes
# and preserve the encoded exterior frames and the entire audio stream.
{ shot 5 48; shot 6 24; shot 4 30; shot 7 42; } |
  encode 1920x816 18 0,2,3,4.25 insert.mp4 -an -maxrate 4250k -bufsize 7400k
ffmpeg -v error -y -i "$src/afterglow.mp4" -map 0:v -c:v copy -an -f segment -segment_times 14,20 \
  -reset_timestamps 1 -segment_format mpegts -bsf:v h264_mp4toannexb part%d.ts
ffmpeg -v error -y -i insert.mp4 -map 0:v -an -c:v copy -bsf:v h264_mp4toannexb -f mpegts segment.ts
printf 'file part0.ts\nduration 14\nfile segment.ts\nduration 6\nfile part2.ts\nduration 12\n' > cuts.txt
ffmpeg -v error -y -f concat -safe 0 -i cuts.txt -i "$src/afterglow.mp4" -map 0:v -map 1:a \
  -map_metadata 1 -c copy -video_track_timescale 12288 -movflags +faststart "$dest/afterglow.mp4"
echo 'Afterglow rendered'
