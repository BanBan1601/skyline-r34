import { follow } from "./camera/motion.js";

const $ = (selector) => document.querySelector(selector);
const query = new URL(location.href);
let lang = query.searchParams.get("lang");
if (!["zh", "en"].includes(lang)) {
  try { lang = localStorage.getItem("skyline-lang"); } catch {}
}
function translate(en) {
  document.documentElement.lang = en ? "en" : "zh-HK";
  for (const el of document.querySelectorAll("[data-en]")) {
    el.dataset.zh ??= el.textContent;
    el.textContent = en ? el.dataset.en : el.dataset.zh;
  }
  for (const el of document.querySelectorAll("[data-label]")) {
    el.dataset.original ??= el.getAttribute("aria-label");
    el.setAttribute("aria-label", en ? el.dataset.label : el.dataset.original);
  }
}
translate(lang === "en");
$("#language").addEventListener("click", () => {
  const en = document.documentElement.lang !== "en";
  translate(en);
  const lang = en ? "en" : "zh";
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  try { localStorage.setItem("skyline-lang", lang); } catch {}
});

for (const range of document.querySelectorAll(".comparison input")) {
  function update() {
    range.parentElement.style.setProperty("--pos", range.value + "%");
  }
  range.addEventListener("input", update);
  update();
}
const [after,before] = document.querySelectorAll(".cinema img");
const shots = document.querySelectorAll("[data-shot]");
for (const button of shots) {
  button.addEventListener("click", () => {
    const key = button.dataset.shot;
    for (const other of shots) other.setAttribute("aria-pressed", String(other === button));
    before.src = "./process/before-" + key + ".webp";
    after.src = "./process/after-" + key + ".webp";
  });
}

// Drive the graph from the production integrator at a simulated 120 Hz.
const state = { x: 0, velocity: 0 };
const points = ["M0 200"];
for (let i = 1; i <= 240; i++) {
  const x = i / 240 * 900;
  const target = x <= 90 ? 0 : x <= 405 ? 1 : x <= 675 ? 2/9 : .75;
  follow(state, target, 1/120);
  points.push("L" + x + " " + (200 - state.x * 180).toFixed(3));
}
const trace = $("#trace");
trace.setAttribute("d", points.join(" "));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let animation;
function replay() {
  animation?.cancel();
  if (!reduced.matches) {
    animation = trace.animate([{strokeDashoffset:"1"},{strokeDashoffset:"0"}], {duration:2000});
  }
}
function syncMotion() {
  $("#replay").hidden = reduced.matches;
  if (reduced.matches) animation?.cancel();
}
syncMotion();
reduced.addEventListener("change", syncMotion);
$("#replay").addEventListener("click", replay);
const observer = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) {
    replay();
    observer.disconnect();
  }
}, { threshold: .45 });
observer.observe(trace.ownerSVGElement);
