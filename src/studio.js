import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { loadVehicleScene } from "./vehicle-asset.js";
import { studioLight, floorMirror, lenses } from "./lighting.js";

import { sampleTrack, duration } from "./camera/tour.js";

const rad = T.MathUtils.degToRad;
const targets = { front: [41, 8], profile: [90, 4], rear: [143, 7] };
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

export async function createStudio(host, onMove, onLost, onFilm) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene();
  const lamps = { value: 1 };
  const [car, light, floor] = await Promise.all([
    loadVehicleScene(lamps),
    studioLight(renderer),
    floorMirror(renderer, lamps),
  ]).catch((error) => {
    renderer.dispose();
    throw error;
  });
  const colour = new Set();
  car.traverse((obj) => {
    if (obj.isMesh && obj.material.name.includes("PaintTNR"))
      colour.add(obj.material);
  });
  scene.add(car, floor);
  const lens = lenses(scene);
  scene.environment = light.texture;
  scene.environmentIntensity = 1.09;
  const key = new T.DirectionalLight(0xfffaf7, 0.64);
  key.position.set(2, 5, 3);
  const rim = new T.DirectionalLight(0xc7dcff, 0.82);
  rim.position.set(-4, 2, -3);
  scene.add(key, rim);
  renderer.setClearColor(0, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  canvas.tabIndex = 0;
  canvas.setAttribute(
    "aria-label",
    document.documentElement.lang === "en"
      ? "R34 model. Arrow keys to rotate, plus and minus to zoom"
      : "立體 R34，方向鍵旋轉，加減鍵縮放",
  );
  host.prepend(canvas);
  const camera = new T.PerspectiveCamera(23, 1, 0.045, 180);
  // Keep normal page scrolling until the visitor engages the viewer.
  canvas.addEventListener(
    "wheel",
    (event) => {
      if (document.activeElement !== canvas && !event.ctrlKey)
        event.stopImmediatePropagation();
    },
    { passive: true },
  );
  canvas.addEventListener("pointerdown", () =>
    canvas.focus({ preventScroll: true }),
  );
  canvas.addEventListener("keydown", (e) => {
    if (e.key === "Escape") canvas.blur();
  });
  const orbit = new OrbitControls(camera, canvas);
  canvas.style.touchAction = "pan-y";
  orbit.enablePan = false;
  orbit.dampingFactor = 0.18;
  orbit.minPolarAngle = 0.39;
  orbit.maxPolarAngle = Math.PI * 0.493;
  orbit.rotateSpeed = 0.67;
  orbit.zoomSpeed = 0.74;
  const centre = new T.Vector3(0, 0.64, 0.04);
  orbit.target.copy(centre);
  camera.position.set(7, 2, 8);
  const events = new AbortController();
  const opts = { signal: events.signal };
  let visible = false,
    dirty = 0,
    disposed = false,
    lead = null,
    transition = null,
    base = 0;
  let time = 0,
    playing = false,
    last = 0,
    onTrack = false,
    focusScale = 1;
  const pose = () =>
    new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
  function position(s, target) {
    // Consume any remaining drag momentum before a scripted pose.
    if (orbit.enableDamping) {
      orbit.enableDamping = false;
      orbit.update();
    }
    orbit.target.copy(target);
    camera.position.setFromSpherical(s).add(target);
    orbit.update();
  }
  function filmPose() {
    const [, yaw, pitch, distance, x, y, z] = sampleTrack(time);
    const focus = new T.Vector3(x, y, z);
    const factor =
      distance < 0.7 ? T.MathUtils.smoothstep(distance, 0.34, 0.7) : 1;
    const close = T.MathUtils.lerp(focusScale, 1, factor);
    const point = new T.Spherical(distance * base * close, rad(90 - pitch), rad(yaw));
    if (lead) {
      const k = T.MathUtils.smoothstep(time, 0, lead.seconds);
      const start = lead.pose;
      const delta = point.theta - start.theta;
      point.theta = start.theta + k * Math.atan2(Math.sin(delta), Math.cos(delta));
      point.phi = T.MathUtils.lerp(start.phi, point.phi, k);
      point.radius = T.MathUtils.lerp(start.radius, point.radius, k);
      focus.lerpVectors(lead.target, focus, k);
      if (k === 1) lead = null;
    }
    position(point, focus);
    onFilm(time, duration, playing, true);
  }
  function pause() {
    playing = false;
    last = 0;
    onFilm(time, duration, playing, onTrack);
    invalidate();
  }
  function manual() {
    lead = null;
    transition = null;
    onTrack = false;
    pause();
    onMove();
  }
  function play(active) {
    if (!active) {
      pause();
      return;
    }
    if (time >= duration || !onTrack) {
      time = 0;
      const start = pose();
      const angle = Math.acos(Math.cos(start.theta - rad(28)));
      lead = reduced.matches ? null : {
        pose: start, target: orbit.target.clone(), seconds: .8 + angle * .48,
      };
    }
    transition = null;
    onTrack = true;
    last = 0;
    playing = true;
    onMove();
    filmPose();
    invalidate();
  }
  function seek(seconds) {
    onMove();
    lead = null;
    transition = null;
    onTrack = true;
    time = T.MathUtils.clamp(seconds, 0, duration);
    last = 0;
    filmPose();
    invalidate();
  }
  let fullQuality = 1,
    motionQuality = 1.35,
    previousFrame = 0;
  function frame(now) {
    if (disposed || !visible) {
      dirty = 0;
      return;
    }
    let coasting = false;
    if (playing) {
      if (last)
        time = Math.min(duration, time + T.MathUtils.clamp((now - last) / 1000, 0, .05));
      last = now;
      if (time >= duration) playing = false;
      filmPose();
    } else if (transition) {
      const t = T.MathUtils.clamp((now - transition.time) / 850, 0, 1);
      const k = t * t * (3 - 2 * t);
      const { start, end, from } = transition;
      const s = new T.Spherical(
        T.MathUtils.lerp(start.radius, end.radius, k),
        T.MathUtils.lerp(start.phi, end.phi, k),
        T.MathUtils.lerp(start.theta, end.theta, k),
      );
      position(s, from.clone().lerp(centre, k));
      if (t === 1) transition = null;
    } else if (orbit.enableDamping) {
      coasting = orbit.update();
    }
    const moving = playing || !!transition || coasting;
    if (moving && previousFrame && now - previousFrame > 70)
      motionQuality = Math.max(0.56, motionQuality * 0.78);
    const quality = moving ? Math.min(motionQuality, fullQuality) : fullQuality;
    previousFrame = moving ? now : 0;
    if (renderer.getPixelRatio() !== quality) renderer.setPixelRatio(quality);
    lens.update(camera, lamps.value);
    renderer.render(scene, camera);
    dirty = 0;
    if (moving) invalidate();
  }
  function invalidate() {
    if (!dirty && visible && !disposed) dirty = requestAnimationFrame(frame);
  }
  let viewportWidth = 0, viewportHeight = 0;
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h || (w === viewportWidth && h === viewportHeight)) return;
    viewportWidth = w;
    viewportHeight = h;
    const zoom = base ? orbit.getDistance() / base : 1;
    fullQuality = Math.min(devicePixelRatio, 1.9, Math.sqrt(2250000 / (w * h)));
    renderer.setPixelRatio(fullQuality);
    renderer.setSize(w, h, false);
    const narrow = w < 701 || w / window.innerHeight <= 0.8;
    camera.setViewOffset(w, h, 0, h * (narrow ? 0.025 : 0.063), w, h);
    base = Math.max(
      narrow ? 7.95 : 9.5,
      (narrow ? 2.53 : 3.07) / camera.aspect / Math.tan(rad(camera.fov / 2)) +
        0.45,
    );
    focusScale = Math.max(0.71, Math.min(1, 10 / base));
    orbit.minDistance = Math.max(2.55, base * 0.15);
    orbit.maxDistance = base * 1.48;
    transition = null;
    if (onTrack) filmPose();
    else
      position(
        new T.Spherical(base * zoom, pose().phi, pose().theta),
        orbit.target,
      );
    invalidate();
  }
  function aim(view, immediate = false) {
    if (!targets[view]) return;
    lead = null;
    onTrack = false;
    pause();
    const start = pose();
    const [yaw, el] = targets[view];
    const end = new T.Spherical(base, rad(90 - el), rad(yaw));
    const delta = end.theta - start.theta;
    end.theta = start.theta + Math.atan2(Math.sin(delta), Math.cos(delta));
    if (immediate || reduced.matches) {
      transition = null;
      position(end, centre);
    } else
      transition = {
        start,
        end,
        from: orbit.target.clone(),
        time: performance.now(),
      };
    invalidate();
  }
  orbit.addEventListener("start", () => {
    manual();
    orbit.enableDamping = !reduced.matches;
    // Orbit around the whole car after a close-up. Preserve the camera ray.
    const ray = camera.position.clone().sub(orbit.target).normalize();
    const shift = orbit.target.clone().sub(centre).dot(ray);
    if (shift > 0) orbit.target.addScaledVector(ray, -shift);
    orbit.update();
  });
  orbit.addEventListener("change", invalidate);
  canvas.addEventListener("webglcontextlost", onLost, opts);
  canvas.addEventListener(
    "keydown",
    (e) => {
      const next = pose();
      switch (e.key) {
        case "ArrowLeft":
          next.theta -= 0.2;
          break;
        case "ArrowRight":
          next.theta += 0.2;
          break;
        case "ArrowUp":
          next.phi -= 0.08;
          break;
        case "ArrowDown":
          next.phi += 0.08;
          break;
        case "=":
        case "+":
          next.radius *= 0.9;
          break;
        case "-":
          next.radius *= 1.1;
          break;
        default:
          return;
      }
      e.preventDefault();
      manual();
      position(next, orbit.target);
      invalidate();
    },
    opts,
  );
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) invalidate();
    else if (playing && last) pause();
  });
  visibility.observe(host);
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden && playing) pause();
    },
    opts,
  );
  resize();
  return {
    aim,
    play,
    seek,
    illuminate(enabled) {
      lamps.value = enabled ? 1 : 0;
      invalidate();
    },
    paint(value) {
      for (const mat of colour) mat.color.set(value);
      invalidate();
    },
    dispose() {
      disposed = true;
      events.abort();
      cancelAnimationFrame(dirty);
      visibility.disconnect();
      observer.disconnect();
      orbit.dispose();
      scene.remove(floor);
      floor.dispose();
      floor.geometry.dispose();
      lens.dispose();
      light.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
