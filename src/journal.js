// The cabin follows the V·spec II photo series. Studio exteriors use the Z-tune model.
const ideas = [
  [
    "profile",
    "四輪着地",
    "Four wheels at work",
    "出彎加速時，ATTESA E-TS Pro 隨抓地情況調整前後軸的扭力分配。後軸的主動式限滑差速器，再照顧兩邊後輪。",
    "As the car accelerates out of a bend, ATTESA E-TS Pro varies how much torque reaches the front axle. An active limited-slip differential manages the rear wheels.",
  ],
  [
    "roof",
    "收緊比例",
    "A tighter silhouette",
    "長引擎蓋下，六個汽缸排成一直線。走到車側，短促的車尾和隆起的後輪拱，令視線落在後輪之上。",
    "Six cylinders sit in line beneath the long bonnet. A short tail and rising shoulders draw the eye back to the rear wheels.",
  ],
  [
    "rear",
    "四圓印記",
    "Four circles at dusk",
    "夜幕降臨，海灣藍漸漸融入背景。兩大兩小的尾燈亮起，留下一眼就能認出的 Skyline 輪廓。",
    "As the light falls, Bayside Blue recedes into the background. Two large circles and two smaller ones carry the Skyline signature into the dark.",
  ],
];
const outside = [
  [
    "roof",
    "碳纖維引擎蓋",
    "Carbon-fibre bonnet",
    "V·spec II 的引擎蓋採用碳纖維。細看表面，那道向內凹的 NACA 進氣口，讓空氣流入引擎艙，同時保持低平的外形。",
    "The V·spec II wears a carbon-fibre bonnet. The recessed NACA inlet draws air into the engine bay while keeping the surface low and smooth.",
  ],
  [
    "beam",
    "橫向頭燈",
    "A horizontal gaze",
    "兩邊頭燈由沙板延伸至中央鬼面罩，排成一道窄長的水平線。下方留出大面積開口，讓氣流通往冷卻器。",
    "Slim lamps stretch from the front wings to the grille. Below them, a much deeper opening directs air towards the cooling system.",
  ],
  [
    "alloy",
    "輪圈與制動",
    "Behind the spokes",
    "透過輪輻，可以望見煞車卡鉗和通風碟。空氣穿過碟內的通道，帶走制動時產生的熱量。圖中為 Z-tune 輪圈。",
    "Look through the spokes to the caliper and ventilated disc. Internal channels carry air through the disc to help dissipate heat. Z-tune wheel shown.",
  ],
  [
    "spoiler",
    "尾翼的迎角",
    "A wing in the airflow",
    "從側面看，翼面與行李廂蓋之間留有一道空隙。氣流經過翼面上下方，形成壓力差，為後軸帶來下壓力。",
    "In profile, a gap separates the wing from the boot lid. Air passes above and below the wing, creating a pressure difference that adds load at the rear.",
  ],
  [
    "rounds",
    "四圓尾燈",
    "Four round tail lights",
    "外側燈組較大，內側較小。入夜後，兩對紅色圓燈和中間的 GT-R 徽章，成為車尾最鮮明的記號。",
    "The outer lights are larger than the inner pair. After dark, the two pairs of red circles frame the GT-R badge.",
  ],
];
const inside = [
  [
    "cockpit",
    "三幅式方向盤",
    "Three-spoke wheel",
    "坐在右側駕駛席，雙手握住軚環，兩條橫輻之間留出視野，可以直接讀到錶板上的轉速和車速。軚環內側，紅色縫線沿着皮革走了一圈。",
    "From the right-hand seat, look through the gap above the horizontal spokes to read engine and road speed. A line of red stitching traces the inner edge of the leather rim.",
    [71, 41, 2.25],
    [71, 41],
  ],
  [
    "cockpit",
    "指針式儀錶",
    "Analogue instruments",
    "轉速錶在左，車速錶在右。同一車速下，轉入較高波段，左邊指針便會回落。再加速時，留意它如何走過峰值扭力的 4,400 rpm。",
    "Engine speed sits to the left of road speed. Shift up at a steady speed and the left needle falls. As the car accelerates again it passes peak torque at 4,400 rpm.",
    [72, 26, 3.45],
    [66.5, 22],
  ],
  [
    "cockpit",
    "中控多功能顯示屏",
    "Multi-function display",
    "冷氣出風口上方的小屏幕，可以顯示渦輪增壓、機油溫度和冷卻水溫。增壓值隨油門和負荷迅速變化，溫度讀數則反映較長時間累積的熱量。",
    "The display above the vents shows turbo boost, oil temperature and coolant temperature. Boost responds quickly to changes in load. Temperatures reveal how heat builds over a longer run.",
    [43, 18, 3.75],
    [43.5, 17],
  ],
  [
    "shifter",
    "六速手動波棍",
    "Six-speed manual",
    "左手由方向盤移到中央通道，就是皮革包裹的波棍。推入下一個波段時，波箱內的同步器先將兩邊轉速拉近，齒套才可以接合。",
    "A short reach to the left finds the leather gear lever. Inside the gearbox, a synchroniser brings the rotating parts up to matching speeds before the sleeve engages.",
    [50, 50, 1],
    [37, 65],
  ],
  [
    "cockpit",
    "鋁合金踏板",
    "Aluminium pedals",
    "由左至右是極力子、煞車及油門。最左邊另有固定的左腳休息板。V·spec II 採用鋁合金踏板，三塊踏板的寬度和形狀各有不同。",
    "Clutch, brake and accelerator run from left to right. Further left, a fixed footrest supports the driver between shifts. The V·spec II introduced aluminium pedals, each with its own shape.",
    [75, 74, 3.04],
    [77, 74],
  ],
  [
    "seats",
    "前座側翼",
    "Front seat bolsters",
    "彎中，身體會傾向座椅外側。座墊和椅背兩旁隆起的側翼，分別承托大腿和上身，讓雙手專心控制方向。",
    "In a bend, raised bolsters on the cushion support the thighs while those on the backrest support the torso. The driver can steer without bracing against the wheel.",
    [50, 50, 1],
    [16, 87],
  ],
];
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const two = (n) => String(n).padStart(2, "0");
const filmRevision = "?v=2";
const image = (key, revision = "") =>
  '<img loading="lazy" alt="" src="./images/' + key + ".webp" + revision + '">';
const translated = (tag, zh, en) => {
  const el = document.createElement(tag);
  el.textContent = zh;
  el.dataset.en = en;
  return el;
};
export function mountJournal({ t, pauseStudio }) {
  const dialog = $("#cinema"),
    video = $("#feature-film"),
    start = $("#start-sound");
  const toggle = $(".loop-toggle");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let automatic = !reduced.matches && !navigator.connection?.saveData;
  const inView = new Set();
  const loops = $$("video[data-loop]");
  function updateLoops() {
    for (const clip of loops) {
      const show = automatic && !document.hidden && !document.querySelector("dialog[open]") && inView.has(clip);
      if (show && clip.paused) {
        if (!clip.hasAttribute("src")) clip.src = clip.dataset.loop;
        clip.muted = true;
        clip.play().catch(() => {
          if (clip.id === "teaser" && clip.paused && inView.has(clip) && !document.querySelector("dialog[open]")) {
            automatic = false;
            toggleLabel();
          }
        });
      } else if (!show) clip.pause();
    }
  }
  const observer = new IntersectionObserver((changes) => {
    for (const entry of changes) {
      if (entry.isIntersecting) inView.add(entry.target);
      else inView.delete(entry.target);
    }
    updateLoops();
  });
  loops.forEach((v) => observer.observe(v));
  const modals = new MutationObserver(updateLoops);
  $$("dialog").forEach((d) => modals.observe(d, {attributes: true, attributeFilter: ["open"]}));
  document.addEventListener("visibilitychange", updateLoops);
  function toggleLabel() {
    toggle.classList.toggle("stopped", !automatic);
    toggle.setAttribute(
      "aria-label",
      automatic
        ? t("暫停預覽", "Pause preview")
        : t("播放預覽", "Play preview"),
    );
  }
  toggle.onclick = () => {
    automatic = !automatic;
    toggleLabel();
    updateLoops();
  };
  reduced.addEventListener("change", (e) => {
    automatic = !e.matches;
    toggleLabel();
    updateLoops();
  });
  const titles = {
    film: ["夜幕下的 R34", "R34 after dark", "afterglow", "film-frame"],
    cabin: [
      "駕駛席上的十秒",
      "Ten seconds in the driver’s seat",
      "cabin",
      "cabin-frame",
    ],
  };
  const chapters = {
    film: [
      [0, 1.65, "序幕", "Opening"],
      [12, 12.52, "引擎", "Engine"],
      [14, 15.65, "座艙", "Cockpit"],
      [24, 27.4, "車尾", "Rear"],
    ],
    cabin: [
      [0, 0.36, "全景", "Interior"],
      [2.5, 4, "儀錶", "Dials"],
      [5, 6, "波棍", "Shifter"],
      [7.5, 8.6, "軚盤", "Wheel"],
    ],
  };
  const cuts = $(".film-cuts");
  const buffer = $("#film-buffer");
  const meter = $("progress", buffer);
  let item = "film",
    pending = null,
    localVideo = null,
    cue = 0;
  const file = () => "./film/" + titles[item][2] + ".mp4" + filmRevision;
  function dispose() {
    pending?.abort();
    pending = null;
    buffer.hidden = true;
    video.pause();
    video.controls = false;
    video.removeAttribute("src");
    video.load();
    if (localVideo) URL.revokeObjectURL(localVideo);
    localVideo = null;
  }
  // Some static hosts send a complete file even for a byte-range request.
  // A local Blob then gives native video controls a seekable source.
  async function seekableSource(url, signal) {
    const res = await fetch(url, { headers: { Range: "bytes=0-1" }, signal });
    if (res.status === 206) {
      await res.body?.cancel();
      return url;
    }
    if (!res.ok) throw new Error("Could not load film");
    const length = Number(res.headers.get("content-length"));
    const reader = res.body?.getReader();
    const parts = [];
    if (!reader) parts.push(await res.blob());
    else {
      let size = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        parts.push(value);
        size += value.length;
        if (length > 0) meter.value = Math.min(1, size / length);
      }
    }
    signal.throwIfAborted();
    localVideo = URL.createObjectURL(new Blob(parts, { type: "video/mp4" }));
    return localVideo;
  }
  function highlight(seconds) {
    const active = chapters[item].findLastIndex(([point]) => point <= seconds);
    Array.from(cuts.children).forEach((btn, i) =>
      btn.setAttribute("aria-pressed", String(i === active)),
    );
  }
  function hidePrompt() {
    start.hidden = true;
  }
  async function play(from) {
    if (typeof from === "number") cue = from;
    else if (video.ended) cue = 0;
    hidePrompt();
    highlight(cue);
    if (pending) return;
    if (!video.hasAttribute("src")) {
      const loader = new AbortController();
      pending = loader;
      meter.removeAttribute("value");
      $("span", buffer).textContent = t("載入影片…", "Loading film…");
      buffer.hidden = false;
      let source = file();
      try {
        source = await seekableSource(file(), loader.signal);
      } catch {
        // A native media URL is also usable when a fetch probe is unavailable.
      }
      if (loader.signal.aborted) return;
      pending = null;
      video.src = source;
      video.controls = true;
      buffer.hidden = true;
      video.muted = false;
    }
    video.currentTime = cue;
    try {
      await video.play();
    } catch {
      if (dialog.open && video.paused && !pending) start.hidden = false;
    }
  }
  function openFilm(which, clicked) {
    if (dialog.open) dispose();
    item = which;
    pauseStudio();
    const meta = titles[item];
    $("#film-title").textContent = t(meta[0], meta[1]);
    $(".watch-link").href = file();
    video.setAttribute("aria-label", t(meta[0], meta[1]));
    video.poster = "./images/" + meta[3] + ".webp" + filmRevision;
    cue = 0;
    cuts.replaceChildren(
      ...chapters[item].map(([seconds, frame, zh, en]) => {
        const button = document.createElement("button");
        button.innerHTML = image(meta[2] + "-" + frame, filmRevision);
        const label = document.createElement("span");
        label.textContent = t(zh, en);
        button.append(label);
        button.onclick = () => play(seconds);
        return button;
      }),
    );
    highlight(0);
    if (!dialog.open) dialog.showModal();
    updateLoops();
    start.hidden = clicked;
    if (clicked) play(0);
  }
  start.onclick = () => play();
  video.onplay = hidePrompt;
  video.ontimeupdate = () => {
    if (!pending && dialog.open) highlight(video.currentTime);
  };
  video.onended = () => {
    start.hidden = false;
  };
  $(".exit-film").onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    dispose();
    if (["#film", "#tour", "#cabin"].includes(location.hash))
      history.replaceState(null, "", location.pathname + location.search);
    updateLoops();
  });
  $$("[data-play]").forEach((b) =>
    b.addEventListener("click", () => openFilm(b.dataset.play, true)),
  );
  document.addEventListener("keydown", (e) => {
    if (
      !dialog.open ||
      e.target !== document.activeElement ||
      e.target === video ||
      e.target.closest?.("button, a")
    )
      return;
    if (e.key === " ") {
      e.preventDefault();
      if (video.paused) play(video.currentTime);
      else video.pause();
    }
  });
  function deepLink() {
    if (["#tour", "#film", "#cabin"].includes(location.hash))
      openFilm(location.hash === "#cabin" ? "cabin" : "film", false);
    else if (dialog.open) dialog.close();
  }
  window.addEventListener("hashchange", deepLink);
  deepLink();
  const panel = $(".principle-view"),
    tabs = $(".principle-tabs");
  const ideaTabs = ideas.map(([key, zh, en, body, bodyEn], i) => {
    const slide = document.createElement("figure");
    slide.innerHTML = image(key);
    panel.append(slide);
    const tab = document.createElement("button");
    tab.append(translated("strong", zh, en), translated("span", body, bodyEn));
    tab.addEventListener("click", () => setIdea(i));
    tabs.append(tab);
    return { tab, slide };
  });
  function setIdea(i) {
    ideaTabs.forEach(({ tab, slide }, j) => {
      tab.setAttribute("aria-pressed", String(j === i));
      slide.classList.toggle("chosen", j === i);
    });
  }
  setIdea(2);
  tabs.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const i = ideaTabs.findIndex(({ tab }) => tab === e.target);
    const next = (i + (e.key === "ArrowRight" ? 1 : 2)) % 3;
    setIdea(next);
    ideaTabs[next].tab.focus();
  };
  function buildRail(id, rows) {
    const rail = $(id),
      root = rail.closest("section"),
      back = $(".back", root),
      next = $(".forward", root),
      dots = [];
    let index = 0;
    const items = rows.map(([key, title, en, body, bodyEn, crop, pin], i) => {
      const card = document.createElement("article");
      const fig = document.createElement("figure");
      fig.innerHTML = image(key);
      if (crop) {
        const [x, y, scale] = crop;
        const im = $("img", fig);
        im.style.setProperty("--x", x + "%");
        im.style.setProperty("--y", y + "%");
        im.style.setProperty("--scale", scale);
      }
      const top = document.createElement("div");
      top.className = "detail-text";
      top.append(translated("h4", title, en), translated("p", body, bodyEn));
      card.append(fig, top);
      if (pin) {
        const dot = document.createElement("button");
        dot.className = "pin";
        dot.style.left = pin[0] + "%";
        dot.style.top = pin[1] + "%";
        dot.setAttribute("aria-label", title);
        dot.dataset.label = en;
        dot.setAttribute("aria-controls", "instrument");
        dot.textContent = two(i + 1);
        dot.onclick = () => move(i);
        $("#markers").append(dot);
        dots.push(dot);
      }
      rail.append(card);
      return card;
    });
    function select(i) {
      index = i;
      $(".rail-count", root).textContent =
        two(index + 1) + " / " + two(rows.length);
      dots.forEach((dot, j) =>
        dot.setAttribute("aria-pressed", String(j === i)),
      );
      if (dots.length) {
        const monitor=$("#instrument");
        const [key,title,en,body,bodyEn]=rows[i];
        const name=translated("h3",title,en), copy=translated("p",body,bodyEn);
        name.dataset.zh=title;
        copy.dataset.zh=body;
        name.textContent=t(title,en);
        copy.textContent=t(body,bodyEn);
        monitor.replaceChildren(name,copy);
      }
      items.forEach((el, j) => el.classList.toggle("selected", j === i));
      back.disabled = index === 0;
      next.disabled = index === rows.length - 1;
    }
    const offset = (i) => items[i].offsetLeft - items[0].offsetLeft;
    let scrolling;
    function move(i) {
      i = Math.max(0, Math.min(i, items.length - 1));
      select(i);
      rail.scrollTo({
        left: offset(i),
        behavior: reduced.matches ? "instant" : "smooth",
      });
    }
    rail.addEventListener(
      "scroll",
      () => {
        clearTimeout(scrolling);
        scrolling = setTimeout(() => {
          let closest = 0;
          for (let j = 1; j < items.length; j++)
            if (
              Math.abs(rail.scrollLeft - offset(j)) <
              Math.abs(rail.scrollLeft - offset(closest))
            )
              closest = j;
          if(Math.abs(rail.scrollLeft - offset(index)) > 1 && Math.abs(rail.scrollLeft - Math.min(offset(index),rail.scrollWidth-rail.clientWidth))>1) select(closest);
        }, 125);
      },
      { passive: true },
    );
    rail.addEventListener("keydown", (e) => {
      if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        move(
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? items.length - 1
              : index + (e.key === "ArrowLeft" ? -1 : 1),
        );
      }
    });
    back.onclick = () => move(index - 1);
    next.onclick = () => move(index + 1);
    select(0);
  }
  buildRail("#outside", outside);
  buildRail("#inside", inside);
  return toggleLabel;
}
