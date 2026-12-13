// Text stays in the document and readable without JS, and during reduced motion.
// Animated runs are only needed on titles that actually wrap or have two clauses.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const active = new Map();
const stop = el => active.get(el)?.();

function animate(el, frames, duration, delay = 0) {
  return el.animate(frames, {
    duration, delay, fill: "backwards", easing: "cubic-bezier(.2,.72,.2,1)",
  });
}

const rise = [
  { opacity: 0, transform: "translateY(88%)", clipPath: "inset(-20% -12% 88%)" },
  { opacity: 1, transform: "translateY(0)", clipPath: "inset(-20% -12% -20%)" },
];
const prose = [
  { opacity: 0, transform: "translateY(22px)" },
  { opacity: 1, transform: "translateY(0)" },
];
const label = [
  { opacity: 0, transform: "translateX(-17px)" },
  { opacity: 1, transform: "translateX(0)" },
];
const row = [
  { opacity: 0, transform: "translateY(12px)" },
  { opacity: 1, transform: "translateY(0)" },
];

// Read native line breaks, including balanced English headings and CJK punctuation.
// Never measure during the scroll loop. Only short editorial titles are split.
function linesOf(el) {
  const node = el.firstChild;
  const text = el.textContent;
  const height = parseFloat(getComputedStyle(el).lineHeight);
  if (el.offsetHeight < 1.5 * height) return [text];
  const lines = [];
  const range = document.createRange();
  let y, start = 0;
  for (let i = 0; i < text.length; i++) {
    if (/\s/.test(text[i])) continue;
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const top = range.getBoundingClientRect().top;
    if (y !== undefined && top - y > height * .5) {
      lines.push(text.slice(start, i));
      start = i;
    }
    y = top;
  }
  lines.push(text.slice(start));
  return lines;
}

function headline(el, delay, quick) {
  const text = el.textContent;
  const lines = quick || el.childElementCount ? [text] : linesOf(el);
  const pieces = lines.map(line => {
    const split = line.search(/[，。](?=\S)|[.!?](?= \S)/) + 1;
    return split ? [line.slice(0, split), line.slice(split)] : [line];
  });
  if (quick || el.childElementCount || (lines.length === 1 && pieces[0].length === 1)) {
    return { effects: [animate(el, rise, quick ? 460 : 690, delay)] };
  }
  const runs = [];
  const rows = pieces.map(parts => {
    const line = document.createElement("span");
    line.className = "type-line";
    for (const part of parts) {
      const span = document.createElement("span");
      // Leave word spaces in the line box. An inline block would trim them.
      span.textContent = part.trim();
      runs.push(span);
      line.append(part.match(/^\s*/)[0], span, part.match(/\s*$/)[0]);
    }
    return line;
  });
  el.replaceChildren(...rows);
  return {
    effects: runs.map((run,i) => animate(run, rise, 660, delay + i * 90)),
    restore() {
      // A language switch may already have installed the new heading.
      if (el.firstChild === rows[0]) el.textContent = text;
    },
  };
}

function enter(el, kind, delay = 0) {
  stop(el);
  if (reduced.matches || !el.animate || el.matches(":focus-within")) return;
  let effects, restore;
  if (kind === "title" || kind === "caption") {
    ({effects, restore} = headline(el, delay, kind === "caption"));
  } else if (kind === "label") {
    el.classList.add("draw-accent");
    effects = [animate(el, label, 560, delay)];
    restore = () => el.classList.remove("draw-accent");
  } else if (kind === "value") {
    effects = [animate(el, rise, 540, delay)];
  } else {
    effects = [animate(el, kind === "copy" ? prose : row, kind === "copy" ? 640 : 440, delay)];
  }
  function clear() {
    if (active.get(el) !== clear) return;
    active.delete(el);
    for (const effect of effects) effect.cancel();
    restore?.();
  }
  active.set(el, clear);
  effects.at(-1).onfinish = clear;
}

// The lead camera remains pinned. Trigger its captions by shot, not viewport entry.
export function cameraType(walk, seat) {
  const headline = walk.querySelector("h2");
  const eyebrow = walk.querySelector(".eyebrow");
  const values = walk.querySelectorAll(".numbers div");
  const seatLabel = seat.querySelector(".eyebrow");
  const seatHeading = seat.querySelector("h2");
  let previous = -1, cabin = false;
  return (p, index) => {
    const shot = p > .098 && p < .785 ? index : -1;
    if (shot !== previous) {
      if (shot !== -1) {
        if (previous === -1) {
          enter(eyebrow, "label");
          values.forEach((el, i) => enter(el, "value", 80 + i * 75));
        }
        enter(headline, "caption", previous === -1 ? 65 : 0);
      }
      previous = shot;
    }
    if (p > .865 && !cabin) {
      cabin = true;
      enter(seatLabel, "label");
      enter(seatHeading, "caption", 85);
      enter(seat.querySelector("#instrument"), "copy", 175);
    } else if (p < .8) cabin = false;
  };
}

const targets = [
  [".eyebrow", "label"],
  ["h2", "title", 65],
  [".power-text h3", "row", 105],
  [".rail-heading h3, .detail-text h4, .principle-tabs strong", "row"],
  ["p:not(.eyebrow, #studio-status, #save-notice), .principle-tabs button > span", "copy", 155],
  [".rev-info > span, .metrics > span, .digital-revs, .spec-groups summary, .spec-groups dl > div", "row"],
];

export function storyType() {
  const roots = document.querySelectorAll("main > section:not(#overview)");
  const watched = new Map();
  const ready = new Set();
  let initial = true;
  function reset() {
    for (const cancel of [...active.values()]) cancel();
  }
  // Leave a margin outside the viewport before rearming. Small changes of
  // direction and the mobile address bar should never replay half a section.
  const rearm = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting || !e.rootBounds || !watched.has(e.target)) continue;
      if (e.boundingClientRect.top >= e.rootBounds.bottom) {
        stop(e.target);
        ready.add(e.target);
      }
    }
  }, {rootMargin: "0px 0px 100px 0px"});
  const arrive = new IntersectionObserver(entries => {
    const groups = new Map();
    for (const e of entries) {
      const el = e.target;
      if (!e.isIntersecting || !ready.delete(el)) continue;
      // Never hide existing text on a language change, jump or history restore.
      if (initial || !e.rootBounds || e.boundingClientRect.top < e.rootBounds.height * .36) continue;
      const [kind, delay] = watched.get(el);
      const group = el.closest(".detail-rail, .principle-tabs, dl, .rev-info, .metrics");
      const order = group ? (groups.get(group) || 0) : 0;
      if (group) groups.set(group, order + 1);
      // Allow a little more text to enter the frame during a slow swipe.
      const lead = e.boundingClientRect.top > e.rootBounds.height * .94 ? 95 : 0;
      enter(el, kind, delay + lead + Math.min(180, order * 42));
    }
    initial = false;
  });

  function refresh() {
    reset();
    initial = true;
    arrive.disconnect();
    rearm.disconnect();
    ready.clear();
    watched.clear();
    if (reduced.matches) return;
    for (const root of roots) {
      for (const [selector, kind, delay = 0] of targets) {
        for (const el of root.querySelectorAll(selector)) {
          watched.set(el, [kind, delay]);
          ready.add(el);
          rearm.observe(el);
          arrive.observe(el);
        }
      }
    }
  }
  document.addEventListener("focusin", e => {
    for (const el of active.keys()) if (e.target.contains(el) || el.contains(e.target)) stop(el);
  });
  let width = innerWidth;
  window.addEventListener("resize", () => {
    if (innerWidth !== width) reset();
    width = innerWidth;
  }, {passive:true});
  reduced.addEventListener("change", refresh);
  return refresh;
}
