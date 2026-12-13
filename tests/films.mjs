import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
import { statSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2] || "public";
for (const [name, duration, width, height, audio] of [
  ["cabin", 10, 1920, 816, true],
  ["dials", 6, 1280, 544, false],
  ["afterglow", 32, 1920, 816, true],
]) {
  const file = join(root, "film", name + ".mp4");
  const meta = JSON.parse(execFileSync("ffprobe", [
    "-v", "error", "-show_streams", "-of", "json", file,
  ]));
  const [video, score] = meta.streams;
  assert.equal(video.codec_name, "h264");
  assert.equal(video.pix_fmt, "yuv420p");
  assert.equal(video.width, width);
  assert.equal(video.height, height);
  assert.equal(video.avg_frame_rate, "24/1");
  assert.equal(Number(video.duration), duration);
  assert.equal(Number(video.nb_frames), duration * 24);
  assert.equal(Boolean(score), audio);
  if (audio) {
    assert.equal(score.codec_name, "aac");
    assert.equal(Number(score.duration), duration);
  }
  const data = readFileSync(file);
  assert.ok(data.indexOf("moov") > 0 && data.indexOf("moov") < data.indexOf("mdat"));
  console.log(name, width + "×" + height, video.nb_frames, "frames");
}
for (const key of [
  "film-frame", "cabin-frame", "dials-frame",
  "afterglow-1.65", "afterglow-12.52", "afterglow-15.65", "afterglow-27.4",
  "cabin-0.36", "cabin-4", "cabin-6", "cabin-8.6",
]) {
  assert.ok(statSync(join(root, "images", key + ".webp")).size > 0);
}
