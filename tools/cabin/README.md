# Rebuilding the R34 cockpit sequence

The browser plays ordinary MP4s. The offline renderer uses the existing cockpit, shifter and seat images as textures on modelled surfaces. The gauge faces are vector artwork. The pointer meshes, focus distance and moving highlights are animated independently. The tachometer and boost animation illustrate a stationary throttle blip.

Run from the repository root on Linux with Bash, Node, g++17, Inkscape, DejaVu fonts, FFmpeg with libx264 and libwebp, Mesa EGL with surfaceless OpenGL ES 3 and libwebp.so.7. Use a temporary working directory for render passes and review the results before copying them into the site.

```sh
work=$(mktemp -d)
cp tools/cabin/* "$work/"
ln -s "$PWD/public" "$work/public"
(
  cd "$work" &&
  bash build &&
  bash makemarks &&
  bash film.sh &&
  bash stills.sh &&
  node verify.mjs
)
echo "$work/out"
```

For a preview after building and generating dial marks, run `./render 1 1280 544 1 0 50 100` in the temporary directory. Arguments give the shot ID, dimensions, supersampling factor and percent positions. The previews are WebPs.

The short uses shots 0–3, the instrument loop uses 8 and the Afterglow insert uses 5, 6, 4 and 7. The loop excludes its duplicate endpoint. Keep the score and exterior shots in the input films. The script uses the 14 s and 20 s keyframes to replace only the six seconds in between. It also copies the score from the short. The verification script checks both audio streams and every decoded frame of Afterglow.

After review, copy the MP4s from the output directory to `public/film` and the WebPs to `public/images`. Update the revision query in the journal and the inline loop together if the assets change.
