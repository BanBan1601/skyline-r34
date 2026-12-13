import {storyType} from "./type-motion.js";
import "./type-motion.css";
import { samples } from "./camera/samples.js";
import { createPurchase, paintPreview } from "./purchase.js";
const get = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const press = (button, value) =>
  button.setAttribute("aria-pressed", String(value));
const count = (n) => String(n).padStart(2, "0");
let english = false;
try {
  english = localStorage.getItem("skyline-lang") === "en";
} catch {}
const t = (zh, en) => (english ? en : zh);
const photos = [
  [
    "front",
    "海灣藍 · 車頭四分之三視角",
    "Bayside Blue · Front three-quarter view",
  ],
  ["rear", "四圓尾燈與尾翼", "The four round tail lamps and rear wing"],
  ["profile", "沿海公路上的 R34", "The R34 in profile on a coastal road"],
  [
    "engine",
    "RB26DETT · 雙渦輪直列六缸引擎",
    "RB26DETT · Twin-turbo straight-six",
  ],
  [
    "cockpit",
    "右軚座艙與六速手動波箱",
    "Right-hand-drive cockpit and six-speed manual",
  ],
  ["seats", "前座兩側的承托", "Front seat bolsters"],
  ["shifter", "六速手動波棍", "Six-speed gear lever"],
  ["roof", "由車頂俯瞰 R34", "R34 from above"],
];
const roadPhotos = [
  ["expressway", "海灣藍 R34 · 車頭", "Bayside Blue R34 · Front"],
  ["side-motion", "海灣藍 R34 · 車側", "Bayside Blue R34 · Side"],
  ["rear-motion", "海灣藍 R34 · 車尾", "Bayside Blue R34 · Rear"],
];
photos.push(...roadPhotos, ["midnight", "夜幕下的海灣藍", "Bayside Blue at night"]);
const specData = [
  [
    ["引擎與輸出", "Engine and output"],
    [
      ["引擎型號", "Engine code", "RB26DETT"],
      [
        "汽缸排列",
        "Configuration",
        ["直列六缸，雙渦輪增壓", "Inline-six, twin turbochargers"],
      ],
      [
        "氣門機構",
        "Valvetrain",
        ["雙頂置凸輪軸，每缸四氣門", "DOHC, four valves per cylinder"],
      ],
      ["排氣量", "Displacement", "2,568 cc"],
      ["最大馬力", "Max. power", "206 kW (280 PS) @ 6,800 rpm"],
      ["峰值扭力", "Peak torque", "392 N·m @ 4,400 rpm"],
    ],
  ],
  [
    ["傳動與底盤", "Drivetrain and chassis"],
    [
      [
        "驅動方式",
        "Drive",
        ["ATTESA E-TS Pro 四輪驅動", "ATTESA E-TS Pro all-wheel drive"],
      ],
      ["波箱", "Transmission", ["六速手動", "Six-speed manual"]],
      ["前後懸掛", "Front and rear suspension", ["多連桿式", "Multi-link"]],
      ["前後煞車", "Front and rear brakes", ["通風碟式", "Ventilated discs"]],
      ["輪胎", "Tyres", "245/40 ZR18"],
    ],
  ],
  [
    ["車身尺寸與重量", "Dimensions and weight"],
    [
      ["車長", "Length", "4,600 mm"],
      ["車闊", "Width", "1,780 mm"],
      ["車高", "Height", "1,360 mm"],
      ["軸距", "Wheelbase", "2,665 mm"],
      ["前 / 後輪距", "Track, front / rear", "1,480 / 1,490 mm"],
      ["車重", "Kerb weight", "1,560 kg"],
    ],
  ],
];
function renderSpecs() {
  const sections = get(".spec-groups");
  const open = all("details", sections).map((item) => item.open);
  sections.innerHTML = specData
    .map(
      ([name, rows], i) =>
        `<details ${(open[i] ?? i === 0) ? "open" : ""}><summary>${t(...name)}</summary><dl>${rows.map(([zh, en, value]) => `<div><dt>${t(zh, en)}</dt><dd>${Array.isArray(value) ? t(...value) : value}</dd></div>`).join("")}</dl></details>`,
    )
    .join("");
}
const header = get("header"),
  nav = get(".top-nav"),
  menu = get("#mobile-menu"),
  toggle = get("#nav-toggle");
menu.insertAdjacentHTML("afterbegin", nav.innerHTML);
function showMenu(open) {
  menu.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  header.classList.toggle("open", open);
}
toggle.addEventListener("click", () => showMenu(menu.hidden));
document.addEventListener("click", (e) => {
  if (!menu.hidden && !toggle.contains(e.target)) showMenu(false);
});
const layout = matchMedia("(min-width:911px)");
layout.addEventListener("change", () => showMenu(false));
const links = all("a", nav);
const sections = links.map((link) => get(link.hash));
let activeSection = -1;
function updateHeader() {
  header.classList.toggle("solid", scrollY > 32);
  const index = sections.findLastIndex(
    (x) =>
      x.getBoundingClientRect().top <=
      header.offsetHeight + Math.min(innerHeight * 0.24, 165),
  );
  const shown =
    window.scrollY + innerHeight >= document.documentElement.scrollHeight - 6
      ? sections.length - 1
      : Math.max(0, index);
  if (activeSection === shown) return;
  activeSection = shown;
  for (const link of all("nav a", header)) {
    if (link.hash === links[shown].hash)
      link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("resize", updateHeader);
let opened = 0;
function swipe(element, onStep) {
  let start;
  element.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  element.addEventListener(
    "touchend",
    (e) => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX,
        dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6)
        onStep(dx < 0 ? 1 : -1);
      start = null;
    },
    { passive: true },
  );
}
const gallery = get("#gallery"),
  thumbs = get("#thumbs");

function attachPager(element, step) {
  get(".prev", element).onclick = () => step(-1);
  get(".next", element).onclick = () => step(1);
  swipe(element, step);
}

attachPager(gallery, (step) => showPhoto(opened + step));
function showPhoto(index) {
  opened = (index + photos.length) % photos.length;
  const [name, zh, en] = photos[opened],
    image = get(".viewer-image img");
  image.src = "./images/" + name + ".webp";
  image.alt = t(zh, en);
  get(".photo-caption").textContent = image.alt;
  get(".photo-count").textContent =
    count(opened + 1) + " / " + count(photos.length);
  all("button", thumbs).forEach((btn, i) => press(btn, i === opened));
  requestAnimationFrame(() => {
    const selected = thumbs.children[opened];
    thumbs.scrollLeft = selected.offsetLeft - (thumbs.clientWidth - selected.offsetWidth) / 2;
  });
}
for (const [index, [name, zh, en]] of photos.entries()) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.innerHTML = `<img alt="" loading="lazy" src="./images/${name}.webp">`;
  btn.setAttribute("aria-label", zh);
  btn.dataset.label = en;
  btn.addEventListener("click", () => showPhoto(index));
  thumbs.append(btn);
}
for (const btn of all("[data-gallery]")) {
  btn.addEventListener("click", () => {
    showPhoto(Number(btn.dataset.gallery));
    if (playback[2]) model?.play(false);
    gallery.showModal();
  });
}
get(".close", gallery).onclick = () => gallery.close();
document.addEventListener("keydown", (e) => {
  if (get("#cinema").open || get("#enquiry").open || e.target.closest?.(".detail-rail,.principle-tabs"))
    return;
  if (e.key === "Escape" && !menu.hidden) {
    showMenu(false);
    toggle.focus();
    return;
  }
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  const step = e.key === "ArrowLeft" ? -1 : 1;
  if (gallery.open) {
    e.preventDefault();
    showPhoto(opened + step);
  }
});

const studio = get("#studio"),
  stage = get("#car"),
  status = get("#studio-status");
const finishes = [
  ["Bayside Blue", "#1849a8", "#1042a2"],
  ["Silica Breath", "#a99980", "#a59682"],
  ["Midnight Purple", "#48315d", "#483259"],
  ["Pearl White", "#eff0ec", "#ecece8"],
  ["Black Pearl", "#1c2029", "#13161c"],
];
let model = null,
  finish = 0,
  angle = "front",
  loadState = "idle";
const swatches = get(".swatches");
function setPaint(index) {
  finish = index;
  all("button", swatches).forEach((b, i) => press(b, i === index));
  get("#paint-name").textContent = finishes[index][0];
  model?.paint(finishes[index][2]);
  purchase.refresh();
  if (road || loadState === "fallback") renderStill();
}
finishes.forEach(([name, colour], i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.title = name;
  b.setAttribute("aria-label", name);
  b.style.setProperty("--paint", colour);
  b.onclick = () => setPaint(i);
  swatches.append(b);
});
const poster = get(".poster");
const sceneButton = get(".change-scene");
const viewNames = ["front", "profile", "rear"];
const positions = [0, 15, 30];
const frameCount=120;
let road=false, turn=0, turntable=null, spin=0, shownFinish=-1;
function rotateTo(goal) {
  cancelAnimationFrame(spin);
  const start=turn, delta=(goal-start+180)%120-60;
  if(matchMedia("(prefers-reduced-motion:reduce)").matches || !delta) {
    turn=goal;renderStill();return;
  }
  const then=performance.now();
  function tick(now) {
    const t=Math.max(0,Math.min(1,(now-then)/(350+Math.abs(delta)*18)));
    const i=(start+Math.round(delta*t*t*(3-2*t))+120)%120;
    if(i!==turn){turn=i;renderStill();}
    if(t<1)spin=requestAnimationFrame(tick);
  }
  spin=requestAnimationFrame(tick);
}
function renderStill() {
  const i = Math.max(0, viewNames.indexOf(angle));
  const name = finishes[finish][0];
  poster.tabIndex = road ? -1 : 0;
  if (road) {
    turntable?.release();
    poster.width = 1200;
    poster.height = 675;
    poster.setAttribute("aria-label", name + " · " + t(...roadPhotos[i].slice(1)).split(" · ").at(-1));
    paintPreview(poster, finish, i);
    return;
  }
  if (poster.width !== 1056) { poster.width=1056; poster.height=594; }
  poster.setAttribute("aria-label", name + " · " + t("左右方向鍵旋轉車身", "Use left and right keys to rotate"));
  if(!turntable) {
    turntable=samples("rotate",image=>{
      if(!road && !model)paintPreview(poster,finish,0,image);
    });
  }
  turntable.show(turn,shownFinish!==finish);
  shownFinish=finish;
}
function highlightView(next) {
  angle = next;
  for (const b of all("[data-angle]")) press(b, b.dataset.angle === next);
}
function setAngle(next) {
  highlightView(next);
  if (!next) return;
  if (model && !road) model.aim(next);
  if (loadState === "fallback" || road) {
    const end = positions[viewNames.indexOf(next)];
    if(road) {turn=end;renderStill();}
    else rotateTo(end);
  }
}
function rotateFrame(n) {
  const i = (n % frameCount + frameCount) % frameCount;
  if (turn === i) return;
  turn = i;
  highlightView(viewNames[positions.indexOf(turn)] || null);
  renderStill();
}
let drag;
poster.onpointerdown = (e) => {
  if (road || !e.isPrimary || e.button !== 0) return;
  cancelAnimationFrame(spin);
  poster.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, frame: turn };
};
poster.onlostpointercapture = () => { drag = null; };
poster.onpointermove = (e) => {
  if (drag && !road && e.isPrimary) {
    const delta = (e.clientX - drag.x) / Math.min(8,poster.clientWidth/105);
    rotateFrame(drag.frame - Math.round(delta));
  }
};
poster.onkeydown = (e) => {
  if (!road && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    e.stopPropagation();
    cancelAnimationFrame(spin);
    rotateFrame(turn + (e.key === "ArrowRight" ? 5 : -5));
  }
};
function changeScene(outdoors) {
  cancelAnimationFrame(spin);
  road = outdoors;
  if (playback[2]) model?.play(false);
  studio.classList.toggle("outdoors", road);
  studio.classList.toggle("ready", !road && !!model);
  studio.classList.toggle("fallback", road || !model);
  press(sceneButton, road);
  setAngle(angle || "front");
  studioStatus();
}
sceneButton.onclick = () => changeScene(!road);
all("[data-angle]").forEach(
  (btn) => (btn.onclick = () => setAngle(btn.dataset.angle)),
);
get(".reset").onclick = () => setAngle("front");

const transport = get(".transport");
const lightButton = get(".headlights");
const tourButton = get(".tour-toggle");
const timeline = get(".film-time");
const chapters = [
  [0, "海灣之光", "First light"],
  [4.8, "氙氣頭燈", "Xenon headlamps"],
  [8, "鍛造輪圈", "Forged wheels"],
  [11.5, "車身輪廓", "Silhouette"],
  [17.9, "四圓尾燈", "Four tail lamps"],
  [22.5, "尾翼與肩線", "Wing and shoulders"],
];
let lights = true;
let playback = [0, 27, false, false];
function onFilm(time, length, playing, tracking) {
  playback = [time, length, playing, tracking];
  const chapter = chapters.findLast(([start]) => start <= time);
  const label = tracking ? t(chapter[1], chapter[2]) : t("3D 導賞", "3D tour");
  const text = get(".chapter");
  if (text.textContent !== label) text.textContent = label;
  transport.classList.toggle("running", playing);
  tourButton.setAttribute(
    "aria-label",
    playing ? t("暫停導賞", "Pause tour") : t("播放 3D 導賞", "Play 3D tour"),
  );
  const position = tracking ? time : 0;
  timeline.value = position;
  timeline.style.setProperty("--played", (100 * position) / length + "%");
  const code = get(".timecode b");
  const stamp = "00:" + count(Math.floor(position));
  if (code.textContent !== stamp) code.textContent = stamp;
}
tourButton.addEventListener("click", () => model?.play(!playback[2]));
timeline.addEventListener("input", () => {
  const target = Number(timeline.value);
  model?.play(false);
  model?.seek(target);
});
lightButton.addEventListener("click", () => {
  lights = !lights;
  press(lightButton, lights);
  model?.illuminate(lights);
});
function studioStatus() {
  status.textContent =
    loadState === "loading" ? t("載入 3D 車身…", "Loading 3D model…") : "";
  const label = road ? t("360° 環繞", "360° view") : t("公路預覽", "Road view");
  get("span", sceneButton).textContent = label;
  sceneButton.setAttribute("aria-label", label);
  sceneButton.title = label;
  const gesture = get("#gesture");
  gesture.textContent = road
    ? t("選擇車頭、側面或車尾，預覽不同角度的車色。", "Select front, side or rear to see the paint from another angle.")
    : model
      ? t("拖曳旋轉，雙指縮放。用滑鼠可點選車身後滾動縮放。", "Drag to rotate. Pinch or click the car and scroll to zoom.")
      : t("左右拖曳車身，360° 環繞賞車。", "Drag horizontally for a 360° view.");
  get("#model-note").textContent = road
    ? t("公路影像及車色均為模擬效果。", "Road images and colours are illustrative.")
    : t("車模以 NISMO Z-tune 為藍本，車色為模擬效果。", "Model based on the NISMO Z-tune. Paint colours are previews.");
}
function showFallback() {
  loadState = "fallback";
  model?.dispose();
  model = null;
  changeScene(false);

}
async function startStudio() {
  if (loadState !== "idle") return;
  loadState = "loading";
  studioStatus();
  try {
    const { createStudio } = await import("./studio.js");
    model = await createStudio(
      stage,
      () => setAngle(null),
      showFallback,
      onFilm,
    );
    if (!model) {
      showFallback();
      return;
    }
    loadState = "ready";
    model.paint(finishes[finish][2]);
    model.aim(angle || "front", true);
    studio.classList.add("ready");
    model.illuminate(lights);

    studioStatus();
  } catch {
    showFallback();
  }
}
const observeStudio = new IntersectionObserver(
  (entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      observeStudio.disconnect();
      startStudio();
    }
  },
  { rootMargin: "300px 0px" },
);
observeStudio.observe(studio);
get("#view-model").addEventListener("click", () => {
  if (road) changeScene(false);
  else if (model || loadState === "fallback") setAngle("front");
  else startStudio();
});
function renderLanguage() {
  document.documentElement.lang = english ? "en" : "zh-HK";
  for (const el of all("[data-en]")) {
    el.dataset.zh ??= el.textContent;
    el.textContent = t(el.dataset.zh, el.dataset.en);
  }
  for (const el of all("[data-label]")) {
    el.dataset.zhLabel ??= el.getAttribute("aria-label");
    el.setAttribute("aria-label", t(el.dataset.zhLabel, el.dataset.label));
  }
  menu.setAttribute("aria-label", t("車型導覽", "Model navigation"));
  const canvas = get("canvas:not(.poster)", stage);
  if (canvas)
    canvas.setAttribute(
      "aria-label",
      t(
        "立體 R34，方向鍵旋轉，加減鍵縮放",
        "R34 model. Arrow keys to rotate, plus and minus to zoom",
      ),
    );
  renderSpecs();
  refreshType();
  journalLanguage();
  launchLanguage();
  purchase.refresh();
  onFilm(...playback);
  studioStatus();

  updateHeader();
  if (road || loadState === "fallback") renderStill();
}
get(".language").addEventListener("click", () => {
  english = !english;
  try {
    localStorage.setItem("skyline-lang", english ? "en" : "zh");
  } catch {}
  renderLanguage();
});
import { mountJournal } from "./journal.js";
const journalLanguage = mountJournal({
  t,
  pauseStudio: () => {
    if (playback[2]) model?.play(false);
  },
});
const purchase = createPurchase({
  t,
  finishes,
  getPaint: () => finish,
  pauseStudio: () => { if (playback[2]) model?.play(false); },
});
import { launch } from "./launch.js";
const launchLanguage = launch(t);
const refreshType = storyType();
setPaint(purchase.initial);
renderLanguage();
