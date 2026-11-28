/* Data Woven, 2041
   A loom you weave by hand. Four answers become four rows of weft,
   and the speed of your shuttle becomes the tension of each row.
   One band per day, kept in this browser, like a temperature blanket. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const today = new Date().toISOString().slice(0, 10);

/* ---------- dye baths ---------- */
const MOODS = [
  { name: "heavy", color: "#5b4a6b" },
  { name: "restless", color: "#b5471b" },
  { name: "steady", color: "#5c7a5e" },
  { name: "soft", color: "#d4826a" },
  { name: "bright", color: "#d4a853" }
];
let mood = 2;
const sw = $("#q1");
MOODS.forEach((m, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "swatch" + (i === mood ? " on" : "");
  b.style.background = `radial-gradient(circle at 35% 30%, rgba(255,255,255,.35), transparent 45%), ${m.color}`;
  b.setAttribute("aria-label", m.name);
  b.innerHTML = `<span>${m.name}</span>`;
  b.addEventListener("click", () => { mood = i; $$(".swatch").forEach((s, j) => s.classList.toggle("on", j === i)); updateThread(); });
  sw.appendChild(b);
});

const q = i => +$("#q" + i).value;
const outs = [
  () => $("#q0out").textContent = `${q(0)} hours`,
  null,
  () => $("#q2out").textContent = `${q(2)} hour${q(2) === 1 ? "" : "s"}`,
  () => $("#q3out").textContent = `${q(3)} ${q(3) === 1 ? "person" : "people"}`
];
[0, 2, 3].forEach(i => $("#q" + i).addEventListener("input", () => { outs[i](); updateThread(); }));

// the row each answer becomes
function rowSpec(step) {
  if (step === 0) {
    const L = 78 - (q(0) - 2) / 9 * 56;     // more sleep, deeper indigo
    return { kind: "sleep", color: `hsl(222, 42%, ${L.toFixed(0)}%)`, thick: 18, knots: 0, label: `slept ${q(0)} h` };
  }
  if (step === 1) return { kind: "mood", color: MOODS[mood].color, thick: 18, knots: 0, label: `felt ${MOODS[mood].name}` };
  if (step === 2) return { kind: "outside", color: "#cdb98e", thick: 10 + q(2) * 2.4, knots: 0, label: `${q(2)} h outside` };
  return { kind: "people", color: "#efe5cf", thick: 18, knots: q(3), label: `talked to ${q(3)}` };
}

/* ---------- state ---------- */
let bands = store.get("dw_bands", []);
let current = bands.find(b => b.date === today);
if (!current) { current = { date: today, rows: [] }; }
let step = current.rows.length;

function saveBands() {
  const others = bands.filter(b => b.date !== today);
  bands = current.rows.length ? [...others, current] : others;
  store.set("dw_bands", bands);
}

/* =========================================================
   LOOM DRAWING
========================================================= */
const canvas = $("#loomCanvas");
const ctx = canvas.getContext("2d");
const WARPS = 36;
const WARP_COLOR = "#d9cdb6";
let W = 0, H = 0;

function fit() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  W = r.width; H = r.height;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw();
}

function allRows() {
  const rows = [];
  [...bands.filter(b => b.date !== today), current].forEach(b => b.rows.forEach((r, i) => rows.push({ ...r, date: b.date, first: i === 0 })));
  return rows;
}

function drawRow(r, y, idx, upTo = 1, dir = 1) {
  const cw = W / WARPS;
  const th = r.thick;
  for (let i = 0; i < WARPS; i++) {
    const frac = dir > 0 ? (i + 1) / WARPS : (WARPS - i) / WARPS;
    if (frac > upTo + 1e-6) continue;
    const j = r.jit ? r.jit[i] : 0;
    const x = i * cw;
    const yy = y - th + j;
    const over = (i + idx) % 2 === 0;
    // weft
    const g = ctx.createLinearGradient(0, yy, 0, yy + th);
    g.addColorStop(0, shade(r.color, 18));
    g.addColorStop(.5, r.color);
    g.addColorStop(1, shade(r.color, -22));
    ctx.fillStyle = g;
    roundRect(x - 1, yy, cw + 2, th, th / 2);
    // warp crossing over the weft
    if (!over) {
      ctx.fillStyle = WARP_COLOR;
      roundRect(x + cw * .3, yy - 1, cw * .4, th + 2, 2);
      ctx.fillStyle = "rgba(0,0,0,.08)";
      ctx.fillRect(x + cw * .3, yy - 1, 1, th + 2);
    }
  }
  // khipu-style knots
  if (r.knots && upTo >= 1) {
    for (let k = 0; k < r.knots; k++) {
      const i = Math.round((k + 1) * WARPS / (r.knots + 1));
      const x = (i + .5) * (W / WARPS);
      const yy = y - th / 2 + (r.jit ? r.jit[Math.min(i, WARPS - 1)] : 0);
      ctx.fillStyle = "#3a2a1c";
      ctx.beginPath(); ctx.arc(x, yy, th * .42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.25)";
      ctx.beginPath(); ctx.arc(x - 1, yy - 1, th * .15, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, h, Math.min(r, h / 2, w / 2)) : ctx.rect(x, y, w, h);
  ctx.fill();
}
const shadeCache = new Map();
const parser = document.createElement("canvas").getContext("2d");
function shade(c, amt) {
  const key = c + amt;
  if (shadeCache.has(key)) return shadeCache.get(key);
  // works for hex and hsl strings: let the canvas normalise the colour
  const t = parser;
  t.fillStyle = c; const hex = t.fillStyle;
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, v + amt));
  const out = `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
  shadeCache.set(key, out);
  return out;
}

let live = null;   // {spec, jit, upTo, dir}

function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#e9e1d2";
  ctx.fillRect(0, 0, W, H);
  // warp threads
  const cw = W / WARPS;
  for (let i = 0; i < WARPS; i++) {
    ctx.fillStyle = WARP_COLOR;
    ctx.fillRect(i * cw + cw * .3, 0, cw * .4, H);
    ctx.fillStyle = "rgba(0,0,0,.05)";
    ctx.fillRect(i * cw + cw * .3, 0, 1, H);
  }
  // rows from the bottom up; if there are too many, show the most recent
  const rows = allRows();
  let total = rows.reduce((s, r) => s + r.thick + 1, 0) + (live ? live.spec.thick + 1 : 0);
  let y = H - 6 + Math.max(0, total - (H - 40));
  rows.forEach((r, idx) => {
    if (r.first && idx > 0) {     // a thin dark line between days, and the date in the margin
      ctx.fillStyle = "rgba(58,42,28,.35)";
      ctx.fillRect(0, y - .5, W, 1);
    }
    drawRow(r, y, idx);
    if (r.first) {
      ctx.fillStyle = "rgba(26,22,18,.55)";
      ctx.font = "16px Caveat, cursive";
      ctx.textAlign = "right";
      ctx.fillText(r.date.slice(5), W - 6, y - 2);
    }
    y -= r.thick + 1;
  });
  if (live) drawRow({ ...live.spec, jit: live.jit }, y, rows.length, live.upTo, live.dir);
  // reed / fell line
  ctx.fillStyle = "rgba(26,22,18,.12)";
  ctx.fillRect(0, Math.max(4, y - (live ? live.spec.thick : 0) - 6), W, 2);
}

/* =========================================================
   SHUTTLE
   Drag from the start side to the far side to pass a row.
   Local speed becomes local tension.
========================================================= */
const track = $("#track");
const shuttle = $("#shuttle");
const status = $("#loomStatus");
let dragging = false, samples = [];

function dirFor(n) { return n % 2 === 0 ? 1 : -1; }   // alternate like a real weaver

function placeShuttle(frac) {
  shuttle.style.left = (frac * 100) + "%";
  shuttle.setAttribute("aria-valuenow", Math.round(frac * 100));
}

function resetShuttle() {
  const d = dirFor(allRows().length);
  placeShuttle(d > 0 ? 0 : 1);
  updateThread();
  highlightQuestion();
}

function updateThread() {
  if (step < 4) shuttle.style.setProperty("--thread", rowSpec(step).color);
}

function highlightQuestion() {
  $$("#questions li").forEach((li, i) => {
    li.classList.toggle("current", i === step);
    li.classList.toggle("done", i < step);
  });
  if (step >= 4) {
    status.textContent = `today's band is woven. ${bands.length} day${bands.length === 1 ? "" : "s"} on your blanket. come back tomorrow for the next one.`;
    shuttle.style.opacity = .35;
  } else {
    const d = dirFor(allRows().length);
    status.textContent = `row ${step + 1} of 4: ${rowSpec(step).label}. drag the shuttle ${d > 0 ? "left to right" : "right to left"}.`;
    shuttle.style.opacity = 1;
  }
  renderLegend();
}

function fracFromEvent(e) {
  const r = track.getBoundingClientRect();
  return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
}

shuttle.addEventListener("pointerdown", e => {
  if (step >= 4) return;
  e.preventDefault();
  shuttle.setPointerCapture(e.pointerId);
  dragging = true;
  shuttle.classList.add("dragging");
  samples = [{ f: fracFromEvent(e), t: performance.now() }];
  live = { spec: rowSpec(step), jit: new Array(WARPS).fill(0), upTo: 0, dir: dirFor(allRows().length) };
});

shuttle.addEventListener("pointermove", e => {
  if (!dragging) return;
  const f = fracFromEvent(e), t = performance.now();
  const d = live.dir;
  const progress = d > 0 ? f : 1 - f;
  // the shuttle can't go backwards through the shed
  if (progress < live.upTo) return;
  const prev = samples[samples.length - 1];
  const speed = Math.abs(f - prev.f) * W / Math.max(1, t - prev.t);   // px per ms
  samples.push({ f, t });
  // warps crossed since the last sample get tension from this speed
  const from = Math.floor(live.upTo * WARPS), to = Math.floor(progress * WARPS);
  for (let k = from; k < to && k < WARPS; k++) {
    const i = d > 0 ? k : WARPS - 1 - k;
    const amp = Math.min(5, Math.max(0, (speed - 0.25) * 3.2));
    live.jit[i] = (Math.random() * 2 - 1) * amp;
  }
  live.upTo = progress;
  placeShuttle(f);
  draw();
  if (progress >= 0.995) commitRow();
});

["pointerup", "pointercancel"].forEach(ev => shuttle.addEventListener(ev, () => {
  if (!dragging) return;
  dragging = false;
  shuttle.classList.remove("dragging");
  if (live && live.upTo < 0.995) status.textContent = "keep going, the shuttle has to reach the other side.";
}));

// keyboard: arrow keys pass the shuttle a warp at a time
shuttle.addEventListener("keydown", e => {
  if (step >= 4 || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  if (!live) live = { spec: rowSpec(step), jit: new Array(WARPS).fill(0), upTo: 0, dir: dirFor(allRows().length) };
  const want = live.dir > 0 ? "ArrowRight" : "ArrowLeft";
  if (e.key !== want) return;
  const k = Math.floor(live.upTo * WARPS);
  live.jit[live.dir > 0 ? k : WARPS - 1 - k] = (Math.random() * 2 - 1) * .6;
  live.upTo = Math.min(1, (k + 1) / WARPS);
  placeShuttle(live.dir > 0 ? live.upTo : 1 - live.upTo);
  draw();
  if (live.upTo >= 1) commitRow();
});

function commitRow() {
  dragging = false;
  shuttle.classList.remove("dragging");
  const spread = Math.sqrt(live.jit.reduce((s, v) => s + v * v, 0) / WARPS);
  current.rows.push({ ...live.spec, jit: live.jit.map(v => +v.toFixed(2)), tension: +spread.toFixed(2) });
  live = null;
  step = current.rows.length;
  saveBands();
  draw();
  resetShuttle();
}

/* ---------- hand-drawn legend ---------- */
function renderLegend() {
  const el = $("#legend");
  if (!current.rows.length) { el.replaceChildren(); return; }
  const h = document.createElement("h4");
  h.textContent = `key for ${today}`;
  const ul = document.createElement("ul");
  current.rows.forEach(r => {
    const li = document.createElement("li");
    const i = document.createElement("i");
    i.style.background = r.color;
    i.style.height = Math.max(4, r.thick * .8) + "px";
    li.append(i, document.createTextNode(`${r.label} · tension ±${r.tension}`));
    ul.appendChild(li);
  });
  el.replaceChildren(h, ul);
}

/* ---------- the dashboard version ---------- */
$("#dashBtn").addEventListener("click", () => {
  const box = $("#dash");
  box.hidden = !box.hidden;
  if (box.hidden) return;
  const t0 = performance.now();
  const c = $("#dashCanvas"), x = c.getContext("2d");
  const vals = [
    ["sleep", q(0) / 11], ["mood", (mood + 1) / 5], ["outside", q(2) / 8], ["people", q(3) / 12]
  ];
  x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
  x.font = "12px 'DM Mono', monospace";
  vals.forEach(([k, v], i) => {
    const y = 26 + i * 46;
    x.fillStyle = "#888"; x.fillText(k, 10, y + 16);
    x.fillStyle = "#eee"; x.fillRect(90, y, 400, 22);
    x.fillStyle = "#3b82f6"; x.fillRect(90, y, 400 * v, 22);
  });
  const ms = performance.now() - t0;
  $("#dashNote").textContent = `rendered in ${ms.toFixed(2)} ms. same numbers. no tension, no knots, no tuesday in it.`;
});

$("#saveBtn").addEventListener("click", () => {
  canvas.toBlob(b => {
    if (!b) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = `data-woven-${today}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
});

addEventListener("resize", fit);
fit();
resetShuttle();

/* =========================================================
   GUILD COLLECTION
========================================================= */
const PIECES = [
  ["global_textile", "Global CO₂, 1850 to 2020", "Buttons and lace, one button per gigatonne.", "Ines A., Porto", "9 months", "wide"],
  ["acoustic_linguistic", "Acoustic Tides", "A sensory tide map. Felt circles for every sound heard on a morning walk.", "Kofi B., Accra", "6 weeks"],
  ["woodnotes", "Map of Woodnotes", "Birdsong in a forest, by species, stitched onto blackout cloth.", "Saara L., Joensuu", "1 year", "wide"],
  ["three_posters", "Air, Resources, Mobility", "Three embroidered posters about a city's air quality, power use and buses.", "the Tuesday circle", "4 months", "wide"],
  ["woodnotes_textiles", "Woodnotes, wall version", "The bird map again, woven this time, for the library where the walks start.", "Saara L. and students", "5 months", "wide"],
  ["emotional_density", "Emotional Density", "Beads accumulate over a year of journal entries. The ochre line is time spent in the garden.", "Mara D., Leeds", "1 year", "tall"],
  ["variable_a", "Variable A", "A network of everything one person worried about in a week, with the threads pulled tight.", "anonymous member", "7 days"],
  ["community_well_being", "Community Well-being Survey", "Bars woven from a neighbourhood survey that people filled in on paper at the laundromat.", "the Tuesday circle", "3 months", "wide"],
  ["sleep_pattern", "My Weekly Sleep", "A week of sleep quality in appliqué, with caffeine in red thread.", "June P., Busan", "2 weeks"],
  ["textile_data", "Exoplanet Discoveries", "One bead per confirmed planet, in columns by detection method.", "Ravi K., Pune", "4 months", "tall"],
  ["urban_noise", "Urban Noise by District", "Rings of embroidery thread, thicker where the street was louder.", "Lucía M., Oaxaca", "8 weeks"],
  ["microbiome", "Soil Microbiome Diversity", "Seed beads for soil samples taken from two allotments.", "the allotment guild", "1 season"],
  ["plant_growth", "Plant Growth and Stress", "A quilt that charts a tomato plant against the heat.", "Ama O., Kumasi", "1 summer", "tall"],
  ["circular_memory", "Circular Memory", "A wheel of memory, phases and spaces, with keys sewn on where things were lost.", "Hana S., Kyoto", "2 years"],
  ["microplastic", "Microplastic Accumulation", "Melted glass and beads mapping plastic found along one river bend.", "river cleanup crew", "3 months"]
];
const grid = $("#galleryGrid");
PIECES.forEach(([file, title, desc, who, time, shape], i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "g-item";
  if (shape === "wide") b.style.gridColumn = "span 2";
  if (shape === "tall") b.style.gridRow = "span 2";
  b.innerHTML = `<img src="img/${file}.webp" alt="" loading="lazy"><span class="lbl"></span><span class="pin">${i + 1}</span>`;
  b.querySelector("img").alt = title;
  b.querySelector(".lbl").textContent = title;
  b.addEventListener("click", () => {
    $("#lbImg").src = `img/${file}.webp`;
    $("#lbImg").alt = title;
    $("#lbTitle").textContent = title;
    $("#lbDesc").textContent = desc;
    const dl = $("#lbMeta"); dl.replaceChildren();
    [["made by", who], ["on the loom", time], ["data source", "collected by hand"], ["generated", "no"]].forEach(([k, v]) => {
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = v;
      dl.append(dt, dd);
    });
    $("#lightbox").hidden = false;
    $("#lbClose").focus();
  });
  grid.appendChild(b);
});
const close = () => { $("#lightbox").hidden = true; };
$("#lbClose").addEventListener("click", close);
$("#lightbox").addEventListener("click", e => { if (e.target.id === "lightbox") close(); });
addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();
