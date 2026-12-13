// Absolute time and a spherical camera rig keep the dolly outside the body.
// Each key is [seconds, azimuth, elevation, distance, focus X, Y, Z].
const track = [
  [0, 28, 6, 1, 0, 0.64, 0.08],
  [3, 42, 9, 0.92, 0, 0.64, 0.16],
  [6.5, 43, 7, 0.32, 0.49, 0.58, 1.96],
  [9.5, 79, 4, 0.34, 0.81, 0.42, 1.34],
  [13, 92, 5, 1, 0, 0.64, 0.04],
  [16.5, 125, 13, 0.82, 0.08, 0.68, -0.45],
  [20, 156, 5, 0.282, 0.52, 0.71, -2.05],
  [23.5, 177, 4, 0.68, 0, 0.63, -0.37],
  [27, 145, 7, 1, 0, 0.64, 0],
];
export const duration = track.at(-1)[0];
export function sampleTrack(time) {
  let i = 0;
  while (i < track.length - 2 && time > track[i + 1][0]) i++;
  const a = track[Math.max(0, i - 1)],
    b = track[i],
    c = track[i + 1],
    d = track[Math.min(track.length - 1, i + 2)];
  // Scale slopes by the actual time between keys, including the two
  // shorter opening shots. Start and finish with a stationary camera.
  const interval = c[0] - b[0];
  const enter = a === b ? 0 : interval / (c[0] - a[0]);
  const leave = c === d ? 0 : interval / (d[0] - b[0]);
  const t = (time - b[0]) / interval,
    t2 = t * t,
    t3 = t2 * t;
  return b.map(
    (v, k) =>
      v +
      (c[k] - v) * (3 * t2 - 2 * t3) +
      (c[k] - a[k]) * enter * (t3 - 2 * t2 + t) +
      (d[k] - v) * leave * (t3 - t2),
  );
}
