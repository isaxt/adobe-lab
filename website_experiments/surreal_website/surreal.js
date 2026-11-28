/* dreams in compression artifacts, 2041
   Objects degrade while you stare at them and recover when you look away.
   The journal follows Breton's rules: write fast, never correct.
   Kept dreams are stored as deliberately low-resolution collages. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================
   OBJECTS THAT FADE WHEN WATCHED
========================================================= */
const IMGS = {};
const objs = $$(".obj").map(fig => {
  const canvas = $("canvas", fig);
  const src = canvas.dataset.src;
  const im = new Image();
  im.src = `img/${src}.webp`;
  IMGS[fig.dataset.key] = im;
  const o = { fig, canvas, im, key: fig.dataset.key, block: 1, watching: false, last: -1 };
  im.addEventListener("load", () => {
    const scale = Math.min(1, 420 / im.naturalWidth);
    canvas.width = Math.round(im.naturalWidth * scale);
    canvas.height = Math.round(im.naturalHeight * scale);
    draw(o);
  });
  fig.addEventListener("pointerenter", () => o.watching = true);
  fig.addEventListener("pointerleave", () => o.watching = false);
  return o;
});

const scratch = document.createElement("canvas");
function draw(o) {
  if (!o.im.naturalWidth) return;
  const b = Math.max(1, Math.round(o.block));
  if (b === o.last) return;
  o.last = b;
  const c = o.canvas.getContext("2d");
  c.clearRect(0, 0, o.canvas.width, o.canvas.height);
  if (b <= 1) { c.imageSmoothingEnabled = true; c.drawImage(o.im, 0, 0, o.canvas.width, o.canvas.height); return; }
  const w = Math.max(2, Math.round(o.canvas.width / b)), h = Math.max(2, Math.round(o.canvas.height / b));
  scratch.width = w; scratch.height = h;
  const s = scratch.getContext("2d");
  s.clearRect(0, 0, w, h);
  s.drawImage(o.im, 0, 0, w, h);
  c.imageSmoothingEnabled = false;
  c.drawImage(scratch, 0, 0, w, h, 0, 0, o.canvas.width, o.canvas.height);
}

setInterval(() => {
  objs.forEach(o => {
    // staring makes it fall apart; looking away lets it come back, slowly
    if (o.watching) o.block = Math.min(42, o.block * 1.07 + 0.25);
    else o.block = Math.max(1, o.block - 0.35);
    draw(o);
  });
}, 90);

/* gentle drift with the pointer, like the original collage */
const scene = $("#scene");
scene.addEventListener("pointermove", e => {
  if (reduced) return;
  const r = scene.getBoundingClientRect();
  const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
  objs.forEach((o, i) => {
    const s = 8 + (i % 4) * 6;
    o.fig.style.translate = `${dx * s}px ${-dy * s}px`;
  });
});

/* drifting quotes */
const QUOTES = [
  "“What is important is to spread confusion, not eliminate it.” Salvador Dalí",
  "“The dream remembered me first.” a chatbot, 2026",
  "Softness is a kind of gravity.",
  "Nothing here is entirely still.",
  "You were almost real.",
  "you can't render a dream you didn't have",
  "the stairs were longer on the way down"
];
const qbox = $("#quotes");
let sceneVisible = true;
new IntersectionObserver(([e]) => sceneVisible = e.isIntersecting).observe(scene);
setInterval(() => {
  if (!sceneVisible || document.hidden || qbox.children.length > 3) return;
  const d = document.createElement("div");
  d.className = "quote";
  d.textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  d.style.left = (5 + Math.random() * 70) + "%";
  d.style.top = (10 + Math.random() * 70) + "%";
  qbox.appendChild(d);
  setTimeout(() => d.remove(), 6200);
}, 3200);

/* =========================================================
   AUTOMATIC WRITING
========================================================= */
const KEYS = {
  room: ["room", "window", "floor", "checker", "tile", "space", "stars", "house", "building", "hallway", "hall", "school", "house"],
  orb: ["clock", "ball", "sphere", "planet", "world", "orb", "earth", "globe", "time"],
  face: ["moon", "sun", "face", "angel", "sky", "light", "god", "mother", "mom"],
  animal: ["hippo", "animal", "wings", "flying", "fly", "flew", "dog", "cat", "bird", "horse", "creature"],
  statue: ["statue", "head", "split", "two", "twin", "mirror", "stone", "marble", "half", "father", "dad"],
  door: ["door", "gate", "exit", "entrance", "church", "arch", "locked", "key"],
  stairs: ["stair", "stairs", "steps", "climb", "up", "ladder", "elevator", "tower"],
  spiral: ["spiral", "falling", "fell", "down", "circle", "around", "loop", "again", "empty"]
};
const ta = $("#dream");
const timerEl = $("#timer");
const recallEl = $("#recall");
const LIMIT = 90000;
let startedAt = 0, timerId = 0, locked = false;

function caretToEnd() { const n = ta.value.length; ta.setSelectionRange(n, n); }

ta.addEventListener("beforeinput", e => {
  if (locked) { e.preventDefault(); return; }
  // no deleting, no pasting, no going back to fix things
  if (e.inputType.startsWith("delete") || e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop" || e.inputType === "historyUndo") {
    e.preventDefault();
    flashRule();
    return;
  }
  if (ta.selectionStart !== ta.value.length || ta.selectionEnd !== ta.value.length) caretToEnd();
  if (!startedAt) startTimer();
});
ta.addEventListener("keydown", e => {
  if (["Backspace", "Delete"].includes(e.key) || ((e.metaKey || e.ctrlKey) && ["z", "x", "v"].includes(e.key.toLowerCase()))) { e.preventDefault(); flashRule(); }
  if (e.key.startsWith("Arrow") || e.key === "Home" || e.key === "End") { e.preventDefault(); }
});
ta.addEventListener("click", caretToEnd);
ta.addEventListener("input", recall);

function flashRule() {
  const r = $("#rules");
  r.style.color = "#c0306a";
  setTimeout(() => r.style.color = "", 500);
}

function startTimer() {
  startedAt = performance.now();
  timerId = setInterval(() => {
    const left = Math.max(0, LIMIT - (performance.now() - startedAt));
    const s = Math.ceil(left / 1000);
    timerEl.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    timerEl.classList.toggle("urgent", s <= 10);
    if (left <= 0) { clearInterval(timerId); locked = true; ta.readOnly = true; timerEl.textContent = "time"; }
  }, 200);
}

function matched() {
  const words = ta.value.toLowerCase().match(/[a-z']+/g) || [];
  return Object.keys(KEYS).filter(k => KEYS[k].some(w => words.some(x => x === w || x.startsWith(w) && w.length > 3)));
}
function recall() {
  const m = matched();
  objs.forEach(o => o.fig.classList.toggle("lit", m.includes(o.key)));
  recallEl.textContent = `${m.length} of ${objs.length} objects remembered`;
}

/* =========================================================
   THE RELIQUARY
========================================================= */
const SEED = [
  { text: "I was in my grandmother's kitchen but the floor was a chessboard and every time I stepped on a black square the window got further away. the moon was in the sink.", keys: ["room", "face"], hours: 1, date: "2041-03-11" },
  { text: "climbing stairs to get to a door that said 13th and behind it was the same staircase, empty, and a hippo with wings asleep on the landing. nobody thought this was strange.", keys: ["stairs", "door", "spiral", "animal"], hours: 4, date: "2041-01-02" }
];

// a low-quality collage of whatever the dream remembered
function collage(keys, canvas) {
  const W = 240, H = 160;
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext("2d");
  const bg = new Image(); bg.src = "img/colorful_background.webp";
  const paint = () => {
    const small = document.createElement("canvas");
    small.width = W / 4; small.height = H / 4;
    const s = small.getContext("2d");
    if (bg.complete && bg.naturalWidth) s.drawImage(bg, 0, 0, small.width, small.height);
    else { s.fillStyle = "#e9d7f2"; s.fillRect(0, 0, small.width, small.height); }
    keys.forEach((k, i) => {
      const im = IMGS[k];
      if (!im || !im.naturalWidth) return;
      const w = small.width * (0.35 + (i % 3) * 0.08);
      const h = w * im.naturalHeight / im.naturalWidth;
      const x = (i * 17 + 4) % (small.width - w * 0.6);
      const y = (i * 11 + 3) % Math.max(1, small.height - h * 0.7);
      s.drawImage(im, x, y, w, h);
    });
    c.imageSmoothingEnabled = false;
    c.drawImage(small, 0, 0, W, H);
  };
  const ready = [bg, ...keys.map(k => IMGS[k]).filter(Boolean)];
  let n = 0;
  ready.forEach(im => { if (im.complete) n++; else im.addEventListener("load", () => { if (++n === ready.length) paint(); }, { once: true }); });
  if (n === ready.length) paint();
}

function renderReliquary() {
  const grid = $("#relGrid");
  grid.replaceChildren();
  [...store.get("dca_dreams", []), ...SEED].forEach(d => {
    const card = document.createElement("article");
    card.className = "dream";
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-label", "a low resolution collage of the objects in this dream");
    const p = document.createElement("p"); p.textContent = d.text;
    const m = document.createElement("p"); m.className = "meta";
    m.textContent = `${d.date} · written ${d.hours}h after waking · quality 12%`;
    card.append(cv, p, m);
    grid.appendChild(card);
    collage(d.keys, cv);
  });
}

$("#seal").addEventListener("click", () => {
  const text = ta.value.trim();
  if (text.length < 12) { ta.focus(); flashRule(); return; }
  const list = store.get("dca_dreams", []);
  list.unshift({ text, keys: matched(), hours: Math.max(0, +$("#hours").value || 0), date: new Date().toISOString().slice(0, 10) });
  store.set("dca_dreams", list.slice(0, 20));
  // the page forgets the draft; only the low-quality copy is kept
  clearInterval(timerId);
  ta.value = ""; ta.readOnly = false; locked = false; startedAt = 0;
  timerEl.textContent = "01:30"; timerEl.classList.remove("urgent");
  recall();
  renderReliquary();
  $("#reliquary").scrollIntoView({ behavior: "smooth" });
});

renderReliquary();
addEventListener("load", renderReliquary);
})();
