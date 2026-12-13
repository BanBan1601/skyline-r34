// Shared paint preview for the studio turntable, the road and the enquiry draft.
const jobs = new WeakMap();
const photos = ["expressway", "side-motion", "rear-motion"].map((key) => {
  const img = new Image();
  img.dataset.road = "./images/" + key + ".webp";
  return img;
});
const colours = [null, [192, 169, 135], [91, 46, 139], [231, 233, 236], [24, 28, 34]];
// The silhouette follows each of the three tracking shots in its native viewbox.
// Restrict the tint to the panels so the road, mountains and windows stay neutral.
const masks = [
  "M292 724L293 573L315 551L319 511L348 493L444 462L610 441L615 421L646 419L735 362L780 344L900 330L1080 329L1125 337L1217 396L1373 383L1375 416L1334 417L1324 449L1370 455L1398 534L1394 672L879 738L300 728Z",
  "M228 691L229 559L249 540L261 503L300 492L475 473L542 467L684 400L769 373L959 366L1025 377L1256 432L1406 395L1418 476L1429 554L1441 574L1438 678L1366 697L280 698Z",
  "M334 713L351 554L474 448L467 429L500 408L526 412L662 338L731 322L912 326L965 310L1405 353L1405 411L1372 421L1371 458L1422 466L1457 589L1443 725L786 763L339 715Z",
];
const clamp = (x) => Math.min(1, Math.max(0, x));

const gains = [153,177].map(scale=>
  Float32Array.from({length:256},(_,diff)=>Math.pow(diff/scale,.76)));
export async function paintPreview(canvas, index, view, studioFrame) {
  const image = studioFrame || photos[view], job = {};
  jobs.set(canvas, job);
  if (!studioFrame && !image.src) image.src = image.dataset.road;
  try { if (image.decode && !image.complete) await image.decode(); } catch { return jobs.get(canvas) !== job; }
  if (jobs.get(canvas) !== job) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const {width, height} = canvas;
  ctx.drawImage(image, 0, 0, width, height);
  if (index === 0) return true;

  // Separate the highly saturated body paint from sky, glass and grey road.
  // Preserve reflected light and specular highlights above the paint layer.
  const frame = ctx.getImageData(0, 0, width, height);
  let stencil;
  if (!studioFrame) {
    ctx.save();
    ctx.scale(width / 1672, height / 941);
    ctx.fillStyle = "#fff";
    ctx.clearRect(0, 0, 1672, 941);
    ctx.fill(new Path2D(masks[view]));
    ctx.restore();
    stencil = ctx.getImageData(0, 0, width, height).data;
  }
  const data = frame.data;
  const colour = colours[index], gain = gains[studioFrame ? 0 : 1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4;
      if (stencil && stencil[p+3] === 0) continue;
      const r = data[p], g = data[p+1], b = data[p+2];
      if (b<=g+6 || b<=r+18) continue;
      const mask = clamp((b - g - 6) / 32) * clamp((b - r - 18) / 35)
        * clamp((b - g - .18 * b) / 18);
      if (mask === 0) continue;
      const light = gain[b-r];
      const reflection = r + Math.max(0, g - r - (b-r)*.38) * .78;
      for (let j = 0; j < 3; j++) {
        const channel = reflection + (colour[j] - 10) * light;
        data[p+j] += (channel - data[p+j]) * mask;
      }
    }
  }
  ctx.putImageData(frame, 0, 0);
  return true;
}

export function createPurchase({ t, finishes, getPaint, pauseStudio }) {
  const $ = (s) => document.querySelector(s);
  const modal = $("#enquiry"), message = $("#request-text"), copy = $("#copy-request");
  const status = $(".copy-status"), email = $("#email-request");
  const savedButton = $(".save-config"), notice = $("#save-notice");
  const options = Array.from(modal.querySelectorAll('input[type="checkbox"]'));
  const key = "skyline-r34-finish";
  let saved = -1;
  try {
    const name = localStorage.getItem(key);
    saved = finishes.findIndex(([colour]) => colour === name);
  } catch {}
  let timer;
  function refresh() {
    const chosen = saved === getPaint();
    savedButton.setAttribute("aria-pressed", String(chosen));
    savedButton.querySelector("span").textContent = chosen
      ? t("已儲存", "Saved") : t("儲存配置", "Save build");
    savedButton.title = chosen ? t("移除已儲存的配置", "Remove saved build") : t("儲存至此裝置", "Save on this device");
    notice.hidden = true;
  }
  savedButton.addEventListener("click", () => {
    const next = saved === getPaint() ? -1 : getPaint();
    try {
      if (next < 0) localStorage.removeItem(key);
      else localStorage.setItem(key, finishes[next][0]);
      saved = next;
      refresh();
      notice.textContent = saved === -1 ? t("已移除已儲存的配置。", "Saved build removed.")
        : t("已儲存至此裝置，下次到訪會載入這個車色。", "Saved on this device. Your colour will be restored on your next visit.");
    } catch {
      notice.textContent = t("瀏覽器未允許本機儲存。", "Device storage is unavailable in this browser.");
    }
    notice.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => notice.hidden = true, 3500);
  });

  function syncMessage() {
    const text = message.value.trim();
    const subject = t("Nissan Skyline GT-R R34 購車查詢", "Nissan Skyline GT-R R34 enquiry");
    copy.disabled = !text;
    if (text) email.href = "mailto:?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
    else email.removeAttribute("href");
    status.textContent = "";
  }
  const topics = {
    price: ["請問有現車嗎？售價是多少？", "Is one available, and what is the asking price?"],
    history: ["可否提供行車里數和保養紀錄？", "Could you share the mileage and service history?"],
    visit: ["我想預約睇車，請問有甚麼時段可以安排？", "When could I arrange a viewing?"],
  };
  let previous = null;
  function draft() {
    const name = finishes[getPaint()][0];
    const intro = t("你好，我想找一架 Nissan Skyline GT-R R34 V·spec II，首選車色是 " + name + "。", "Hello, I’m looking for a Nissan Skyline GT-R R34 V·spec II, preferably in " + name + ".");
    const questions = options.filter(x => x.checked).map(x => t(...topics[x.value]));
    message.value = [intro, ...questions, t("謝謝！", "Thank you.")].join("\n");
    syncMessage();
  }
  for (const option of options) option.addEventListener("change", () => {
    const line = t(...topics[option.value]);
    let parts = message.value.split("\n");
    if (!option.checked) parts = parts.filter(x => x !== line);
    else if (!parts.includes(line)) {
      const pos = parts.at(-1) === t("謝謝！", "Thank you.") ? parts.length-1 : parts.length;
      parts.splice(pos, 0, line);
    }
    message.value = parts.join("\n");
    syncMessage();
  });
  message.addEventListener("input", syncMessage);
  document.querySelectorAll("[data-enquiry]").forEach((button) => {
    button.setAttribute("aria-haspopup","dialog");
    button.onclick = () => {
      pauseStudio();
      const index = getPaint();
      const [name, hex] = finishes[index];
      $(".selected-finish i").style.backgroundColor = hex;
      $(".selected-finish span").textContent = name;
      $(".paint-preview").setAttribute("aria-label", "Skyline GT-R · " + name);
      paintPreview($(".paint-preview"), index, 1);
      const context = document.documentElement.lang + index;
      if (previous !== context) draft();
      previous = context;
      status.textContent = "";
      modal.showModal();
      modal.scrollTop = 0;
    };
  });
  $(".close-enquiry").onclick = () => modal.close();
  $("#change-paint").onclick = (event) => {
    event.preventDefault();
    modal.close();
    if (location.hash !== "#studio") location.hash = "studio";
    else $("#studio").scrollIntoView();
  };
  modal.onclick = (event) => {
    if (event.target === modal && event.clientX < modal.getBoundingClientRect().left) modal.close();
  };
  copy.onclick = async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(message.value);
      copied = true;
    } catch {
      message.focus();
      message.select();
      try { copied = document.execCommand("copy"); } catch {}
    }
    status.textContent = copied
      ? t("已複製，可貼到訊息或電郵交給車行。", "Copied. Paste it into a message to your seller.")
      : t("已選取內容，請使用裝置的複製功能。", "Message selected. Use your device’s Copy action.");
  };
  return { refresh, initial: Math.max(saved, 0) };
}
