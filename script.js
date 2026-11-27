/* =========================================================
   WHAT WILL ART LOOK LIKE?
   Each block below is one "instrument". They share a few
   helpers at the top and otherwise stay independent, so any
   one of them can be removed without breaking the others.
========================================================= */
(() => {
"use strict";

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const cssVar = (name) => getComputedStyle(document.body).getPropertyValue(name).trim();

/* Size a canvas to its CSS box at device pixel ratio. Returns the 2d context. */
function fitCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width * dpr));
  const h = Math.max(1, Math.round(r.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: r.width, h: r.height };
}

/* Run a callback every frame only while an element is on screen. */
function whileVisible(el, frame) {
  let raf = 0, on = false;
  const loop = (t) => { frame(t); if (on) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (on) raf = requestAnimationFrame(loop);
  }, { rootMargin: "100px" }).observe(el);
}

const fmtTime = (ms) => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/* =========================================================
   1. LENS (mode) SYSTEM
   "Auto" follows each section's data-mode as you scroll.
   Picking a lens locks it until you pick Auto again.
========================================================= */
const toggles = $$(".mode-toggle");
const indicator = $(".pill-indicator");
let lockedMode = null;            // null = auto
let sectionMode = "machine";

function moveIndicator(btn) {
  indicator.style.left = btn.offsetLeft + "px";
  indicator.style.width = btn.offsetWidth + "px";
}

function applyMode(mode) {
  if (document.body.classList.contains(mode)) return;
  document.body.classList.remove("machine", "human", "collision");
  document.body.classList.add(mode);
  document.dispatchEvent(new CustomEvent("lens", { detail: mode }));
}

toggles.forEach(btn => {
  btn.addEventListener("click", () => {
    toggles.forEach(b => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");
    moveIndicator(btn);
    lockedMode = btn.dataset.mode === "auto" ? null : btn.dataset.mode;
    applyMode(lockedMode || sectionMode);
  });
});

const sections = $$("main section");

// The section crossing the middle of the viewport sets the auto lens.
const modeObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    sectionMode = e.target.dataset.mode || "machine";
    if (!lockedMode) applyMode(sectionMode);
  });
}, { rootMargin: "-50% 0px -50% 0px" });
sections.forEach(s => modeObserver.observe(s));

window.addEventListener("load", () => moveIndicator($(".mode-toggle.active")));
window.addEventListener("resize", () => moveIndicator($(".mode-toggle.active")));
if (document.fonts) document.fonts.ready.then(() => moveIndicator($(".mode-toggle.active")));

/* =========================================================
   2. NAV ACTIVE STATE + READING PROGRESS
========================================================= */
const navLinks = $$(".nav-links a");
const progressBar = $("#progressBar");

function onScrollNav() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";

  let current = "";
  sections.forEach(s => { if (y >= s.offsetTop - innerHeight * 0.4) current = s.id; });
  // map sub-sections onto the nearest nav item
  const alias = { hero: "", cited: "presence" };
  if (current in alias) current = alias[current];
  navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
}
window.addEventListener("scroll", onScrollNav, { passive: true });
onScrollNav();

/* =========================================================
   3. HERO: the question rephrases itself on click
========================================================= */
const hero = $("#heroText");
const variants = [
  "What will art look like?",
  "What will making art look like?",
  "What will making look like?",
  "Who will art look like?"
];
let vi = 0;
hero.addEventListener("click", () => {
  vi = (vi + 1) % variants.length;
  hero.textContent = variants[vi];
  hero.dataset.text = variants[vi];
});

/* =========================================================
   4. THE TRACE
   Records where the visitor's pointer goes, in page
   coordinates, for the whole visit. It feeds the live trail,
   the corner log, and the provenance card at the end.
========================================================= */
const trace = {
  start: Date.now(),
  points: [],          // {x, y, t}
  pauses: [],          // {x, y, ms}
  distance: 0,         // CSS px
  activeMs: 0,
  seen: new Set(),
  last: null,
  lastMove: performance.now(),
  client: { x: innerWidth / 2, y: innerHeight / 2 }
};
const MAX_POINTS = 24000;
const PAUSE_MS = 1200;

function addPoint(px, py) {
  const now = performance.now();
  const last = trace.last;
  if (last) {
    const d = Math.hypot(px - last.x, py - last.y);
    if (d < 2) return;
    trace.distance += d;
    const gap = now - trace.lastMove;
    if (gap > PAUSE_MS) trace.pauses.push({ x: last.x, y: last.y, ms: gap });
  }
  const p = { x: px, y: py, t: now };
  trace.points.push(p);
  trace.last = p;
  trace.lastMove = now;

  // keep memory bounded on very long visits: thin the oldest half
  if (trace.points.length > MAX_POINTS) {
    const half = trace.points.length >> 1;
    trace.points = trace.points.filter((_, i) => i >= half || i % 2 === 0);
  }
}

window.addEventListener("pointermove", e => {
  trace.client.x = e.clientX;
  trace.client.y = e.clientY;
  addPoint(e.pageX, e.pageY);
}, { passive: true });

// scrolling with a still cursor still moves you down the page
window.addEventListener("scroll", () => {
  addPoint(trace.client.x + scrollX, trace.client.y + scrollY);
}, { passive: true });

// active reading time only counts while the tab is visible
let lastTick = performance.now();
setInterval(() => {
  const now = performance.now();
  if (document.visibilityState === "visible") trace.activeMs += now - lastTick;
  lastTick = now;
}, 250);

// which sections were actually read
const seenObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) trace.seen.add(e.target.id); });
}, { rootMargin: "-45% 0px -45% 0px" });
sections.forEach(s => seenObserver.observe(s));

// bottom bar: live trace numbers and a clock
const logText = $("#tracelogText");
const clock = $("#clock");
const metres = () => (trace.distance * 0.0002646).toFixed(1); // 1 css px = 0.2646 mm
function tickBar() {
  logText.textContent = `trace ${fmtTime(trace.activeMs)} · ${metres()} m · ${trace.pauses.length} pauses`;
  const d = new Date();
  clock.dateTime = d.toISOString();
  clock.textContent = d.toLocaleString("en-US", { month: "short", day: "numeric" }) + "  " +
    d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" });
}
tickBar();
setInterval(tickBar, 1000);

/* ---------- cursor trail ----------
   A stack of squares that falls behind the pointer and
   collapses back into it when you stop. Squares are laid
   down at even spacing along the recent path, so a fast
   flick leaves a long stack and a slow one a short stack. */
const trail = $("#trail");
let trailCtx = null;
const recent = [];               // client-space samples {x, y, t}
function sizeTrail() { trailCtx = fitCanvas(trail).ctx; }
sizeTrail();
window.addEventListener("resize", sizeTrail);
window.addEventListener("pointermove", e => {
  if (e.pointerType === "touch") return;
  recent.push({ x: e.clientX, y: e.clientY, t: performance.now() });
  if (recent.length > 80) recent.shift();
}, { passive: true });
document.addEventListener("pointerleave", () => { recent.length = 0; });

const TRAIL_LIFE = 520;          // ms a sample stays in the stack
const STEP = 5;                  // px between squares
const HEAD = 26;                 // px, size of the newest square
const MAX_SQ = 42;

function drawTrail() {
  const ctx = trailCtx;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  const now = performance.now();
  while (recent.length && now - recent[0].t > TRAIL_LIFE) recent.shift();

  if (recent.length > 1) {
    // walk backwards from the newest sample, dropping a square every STEP px
    const squares = [];
    let carry = 0;
    for (let i = recent.length - 1; i > 0 && squares.length < MAX_SQ; i--) {
      const a = recent[i], b = recent[i - 1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const seg = Math.hypot(dx, dy);
      if (!seg) continue;
      const ang = Math.atan2(dy, dx);
      let d = carry;
      while (d <= seg && squares.length < MAX_SQ) {
        const f = d / seg;
        squares.push({ x: a.x + dx * f, y: a.y + dy * f, ang, age: (now - lerp(a.t, b.t, f)) / TRAIL_LIFE });
        d += STEP;
      }
      carry = d - seg;
    }
    const fg = cssVar("--fg");
    const bg = cssVar("--bg");
    // draw oldest first so the head sits on top
    for (let k = squares.length - 1; k >= 0; k--) {
      const sq = squares[k];
      const life = clamp(1 - sq.age, 0, 1);
      const pos = 1 - k / MAX_SQ;                 // 1 at the head
      const w = HEAD * (0.35 + 0.65 * pos) * (0.4 + 0.6 * life);
      const h = w * (0.45 + 0.55 * pos);          // older squares flatten into slabs
      ctx.save();
      ctx.translate(sq.x, sq.y);
      ctx.rotate(sq.ang * (1 - pos) * 0.6);       // the tail twists, the head stays square
      ctx.fillStyle = fg;
      ctx.strokeStyle = bg;
      ctx.lineWidth = 1.5;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
  }
  requestAnimationFrame(drawTrail);
}
if (!reducedMotion) requestAnimationFrame(drawTrail);

/* =========================================================
   5. CATEGORY COLLAPSE
   Two definitions of "creativity" slide into one blurred
   word as the block scrolls through the viewport.
========================================================= */
const collapse = $("#collapse");
if (collapse) {
  const [wa, wb] = $$(".collapse-word", collapse);
  const narrow = () => innerWidth <= 900;
  const update = () => {
    const r = collapse.getBoundingClientRect();
    // 0 when the block enters from the bottom, 1 when it reaches upper third
    const t = clamp((innerHeight - r.top) / (innerHeight * 0.75), 0, 1);
    const e = t * t * (3 - 2 * t);
    const w = collapse.clientWidth;
    if (narrow()) {
      const dy = (r.height * 0.2) * e;
      wa.style.transform = `translateY(calc(-50% + ${dy}px))`;
      wb.style.transform = `translateY(calc(-50% - ${dy}px))`;
    } else {
      const shift = (w / 2 - wa.offsetWidth / 2) * e;
      wa.style.transform = `translate(${shift}px, -50%)`;
      wb.style.transform = `translate(${-shift}px, -50%)`;
    }
    const blur = e > 0.6 ? (e - 0.6) * 6 : 0;
    [wa, wb].forEach(el => {
      el.style.filter = `blur(${blur}px)`;
      el.querySelector(".def").style.opacity = String(1 - e);
    });
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* =========================================================
   6. EXPRESSION AND DISCHARGE
   A: a prompt that returns instantly.
   B: a brush with lag, speed-dependent width, and a finite
      ink supply that refills only when you stop.
========================================================= */
const MEAN_FRAMES = Array.from({ length: 10 }, (_, i) => `assets/mean/mean_${String(i + 1).padStart(2, "0")}.jpg`);
const preload = MEAN_FRAMES.map(src => { const im = new Image(); im.src = src; return im; });

// --- A: prompt
const promptForm = $("#promptForm");
const genImg = $("#genImg");
const genMeta = $("#genMeta");
let generations = 0;
promptForm.addEventListener("submit", e => {
  e.preventDefault();
  const t0 = performance.now();
  const frame = 3 + Math.floor(Math.random() * 8);   // somewhere in the blur
  genImg.src = MEAN_FRAMES[frame - 1];
  genImg.alt = `Generated output for the prompt: ${$("#promptInput").value}`;
  genImg.hidden = false;
  const dt = performance.now() - t0;
  generations++;
  genMeta.textContent = `${dt.toFixed(2)} ms · nothing pushed back · #${generations}`;
});

// --- B: resisting brush
const makeCanvas = $("#makeCanvas");
const inkLevel = $("#inkLevel");
const makeMeta = $("#makeMeta");
const strokeMeta = $("#strokeMeta");
let mk = fitCanvas(makeCanvas);
const brush = {
  down: false, target: { x: 0, y: 0 }, p: { x: 0, y: 0 }, v: { x: 0, y: 0 },
  ink: 1, strokes: 0, contactMs: 0, lastT: 0
};

function paperColour() { return cssVar("--fg") || "#1f3bff"; }

function resizeMake() {
  // keep the drawing across resizes by copying it through a temp canvas
  const tmp = document.createElement("canvas");
  tmp.width = makeCanvas.width; tmp.height = makeCanvas.height;
  tmp.getContext("2d").drawImage(makeCanvas, 0, 0);
  mk = fitCanvas(makeCanvas);
  mk.ctx.drawImage(tmp, 0, 0, tmp.width, tmp.height, 0, 0, mk.w, mk.h);
}
window.addEventListener("resize", resizeMake);

function localPos(e) {
  const r = makeCanvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

makeCanvas.addEventListener("pointerdown", e => {
  makeCanvas.setPointerCapture(e.pointerId);
  const p = localPos(e);
  brush.down = true;
  brush.target = { ...p };
  brush.p = { ...p };
  brush.v = { x: 0, y: 0 };
  brush.strokes++;
  makeCanvas.parentElement.classList.add("used");
  strokeMeta.textContent = `${brush.strokes} stroke${brush.strokes === 1 ? "" : "s"}`;
});
makeCanvas.addEventListener("pointermove", e => { if (brush.down) brush.target = localPos(e); });
["pointerup", "pointercancel", "lostpointercapture"].forEach(ev =>
  makeCanvas.addEventListener(ev, () => { brush.down = false; }));

$("#clearMake").addEventListener("click", () => {
  mk.ctx.clearRect(0, 0, mk.w, mk.h);
  brush.strokes = 0;
  brush.contactMs = 0;
  makeCanvas.parentElement.classList.remove("used");
  strokeMeta.textContent = "0 strokes";
  makeMeta.textContent = "00:00 against the medium";
});

whileVisible(makeCanvas, t => {
  const dt = brush.lastT ? Math.min(50, t - brush.lastT) : 16;
  brush.lastT = t;
  const f = dt / 16.67;

  if (brush.down) {
    brush.contactMs += dt;
    // the brush sits exactly under your hand; the resistance is in the ink
    const nx = brush.target.x;
    const ny = brush.target.y;
    const speed = Math.hypot(nx - brush.p.x, ny - brush.p.y) / f;

    if (brush.ink > 0.02 && speed > 0.05) {
      const ctx = mk.ctx;
      const width = Math.max(0.6, (10 / (1 + speed * 0.35)) * Math.sqrt(brush.ink));
      // perpendicular to the stroke, for spreading the bristles
      const len = Math.hypot(nx - brush.p.x, ny - brush.p.y) || 1;
      const px = -(ny - brush.p.y) / len, py = (nx - brush.p.x) / len;
      ctx.strokeStyle = paperColour();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // five bristles; as the ink runs low, more of them skip (dry brush)
      for (let b = -2; b <= 2; b++) {
        if (Math.random() > 0.25 + brush.ink * 0.9) continue;
        const off = b * width * 0.22;
        ctx.globalAlpha = (0.25 + brush.ink * 0.55) * (0.6 + Math.random() * 0.4);
        ctx.lineWidth = Math.max(0.4, width * 0.38);
        ctx.beginPath();
        ctx.moveTo(brush.p.x + px * off, brush.p.y + py * off);
        ctx.lineTo(nx + px * off, ny + py * off);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      brush.ink = Math.max(0, brush.ink - speed * 0.0016);
    }
    // a brush held still pools a little ink
    if (speed < 0.3) brush.ink = Math.min(1, brush.ink + 0.003 * f);
    brush.p.x = nx; brush.p.y = ny;
    makeMeta.textContent = `${fmtTime(brush.contactMs)} against the medium`;
  } else {
    brush.ink = Math.min(1, brush.ink + 0.012 * f);   // reload while lifted
  }
  inkLevel.style.height = (brush.ink * 100).toFixed(1) + "%";
});

/* =========================================================
   7. THE AVERAGE OF EVERY CHOICE
   Frames are pre-computed cumulative means of the ten
   experiment images (see assets/mean). Order matters: it
   starts with the most particular image.
========================================================= */
const SOURCES = [
  "harajuku_gore_main", "glitch_zen_main", "brutalism_main", "textile_main", "hologram_shrine",
  "surreal_biodesign_main", "oldweb_sdv_main", "graphic_main", "surrealism_main", "indie_sculpture"
];
const avgRange = $("#avgRange");
const avgImg = $("#avgImg");
const avgCount = $("#avgCount");
const avgCaption = $("#avgCaption");
const avgStrip = $("#avgStrip");

SOURCES.forEach(name => {
  const li = document.createElement("li");
  li.style.backgroundImage = `url(assets/experiments/${name}.webp)`;
  avgStrip.appendChild(li);
});

function avgLine(n) {
  if (n === 1) return "One maker's choices. Every odd detail is still there.";
  if (n <= 3) return "The edges start to cancel out. Two styles argue and neither wins.";
  if (n <= 6) return "Specific decisions blur into texture. You can tell something was here.";
  if (n <= 9) return "What survives is whatever most of the sources agreed on.";
  return "The mean of every scene on this site. Competent, legible, and about nobody.";
}

function setAverage(n) {
  avgImg.src = MEAN_FRAMES[n - 1];
  avgCount.textContent = n;
  $("#avgFile").textContent = `mean_of_${n}.jpg`;
  avgCaption.textContent = avgLine(n);
  $$("li", avgStrip).forEach((li, i) => li.classList.toggle("on", i < n));
}
avgRange.addEventListener("input", () => setAverage(+avgRange.value));
setAverage(1);

/* =========================================================
   8. CROSS-EXAMINATION
   The machine's answer appears all at once. The human
   answer arrives word by word with uneven timing.
========================================================= */
$$(".a.human p").forEach(p => {
  const words = p.textContent.split(/(\s+)/);
  p.textContent = "";
  words.forEach(w => {
    if (/^\s+$/.test(w)) { p.appendChild(document.createTextNode(w)); return; }
    const s = document.createElement("span");
    s.className = "wd";
    s.textContent = w;
    p.appendChild(s);
  });
});

$$(".q").forEach(q => {
  const btn = $(".q-btn", q);
  const body = $(".q-body", q);
  const human = $(".a.human", q);
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    body.hidden = open;
    if (open) { human.classList.remove("arrived"); return; }

    // irregular rhythm: longer pauses after punctuation, small random hesitations
    let delay = 260;
    $$(".wd", human).forEach(w => {
      w.style.transitionDelay = reducedMotion ? "0ms" : `${Math.round(delay)}ms`;
      delay += 55 + Math.random() * 70 + (/[.,:;]$/.test(w.textContent) ? 220 + Math.random() * 200 : 0);
    });
    requestAnimationFrame(() => requestAnimationFrame(() => human.classList.add("arrived")));
  });
});

/* =========================================================
   9. THE MIDDLE HOLLOWS OUT
   x axis: distance from convention (centre = conventional,
   edges = unconventional). Human makers start in a bell
   curve. As generated work fills the middle, each maker is
   pushed outward and pulled toward a nearby "scene".
========================================================= */
const simCanvas = $("#simCanvas");
const simRange = $("#simRange");
const simPct = $("#simPct");
const simCaption = $("#simCaption");
let sim = fitCanvas(simCanvas);
window.addEventListener("resize", () => { sim = fitCanvas(simCanvas); });

function gauss() { // Box-Muller
  let u = 0, v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const HUMANS = 150, MACHINES = 320;
const SCENES = [-0.93, -0.74, 0.76, 0.92];   // where small art worlds form
const makers = Array.from({ length: HUMANS }, () => {
  const home = clamp(gauss() * 0.36, -0.98, 0.98);
  return {
    home, u: home,
    y: Math.random(),
    phase: Math.random() * Math.PI * 2,
    freq: 0.4 + Math.random() * 1.2,
    size: 2 + Math.random() * 2.2,
    scene: SCENES.reduce((best, s) => (Math.sign(s) === Math.sign(home || 1) && Math.abs(s - home) < Math.abs(best - home)) ? s : best, home < 0 ? -0.85 : 0.85)
  };
});
const generated = Array.from({ length: MACHINES }, (_, i) => ({
  u: clamp(gauss() * 0.24, -0.9, 0.9),
  y: (i * 0.618034) % 1,          // evenly spread, no individuality
  order: Math.random()
}));

let saturation = 0;
let shownSat = 0;

function simLine(s) {
  if (s < 0.08) return "A normal art world. Most makers work near the conventions, a few drift toward the edges.";
  if (s < 0.35) return "Generated work starts to fill the most conventional space. Makers there feel it first.";
  if (s < 0.65) return "The competent middle is mostly generated now. Human makers move outward.";
  if (s < 0.9) return "Small scenes form at the edges, each with its own rules. Becker's unconventional trouble.";
  return "The middle is fully generated and moves as one block. Everything human has become a margin, and the margins are busy.";
}

simRange.addEventListener("input", () => {
  saturation = simRange.value / 100;
  simPct.textContent = simRange.value + "%";
  simCaption.textContent = simLine(saturation);
});

whileVisible(simCanvas, t => {
  const { ctx, w, h } = sim;
  const sec = t / 1000;
  shownSat = lerp(shownSat, saturation, 0.06);
  const s = shownSat;
  const fg = cssVar("--fg");
  const bg = cssVar("--bg");

  ctx.clearRect(0, 0, w, h);
  const padX = 24, top = 36, bottom = h - 40;
  const X = u => padX + (u + 1) / 2 * (w - padX * 2);
  const Y = y => top + y * (bottom - top);

  // bell curve of the conventional space
  ctx.strokeStyle = fg;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const u = -1 + i / 60;
    const g = Math.exp(-(u * u) / (2 * 0.36 * 0.36));
    const px = X(u), py = bottom - g * (bottom - top) * 0.92;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(padX, bottom); ctx.lineTo(w - padX, bottom); ctx.stroke();

  // labels
  ctx.fillStyle = fg;
  ctx.font = "11px 'IBM Plex Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText("conventional", X(0), h - 16);
  ctx.textAlign = "left";
  ctx.fillText("unconventional", padX, h - 16);
  ctx.textAlign = "right";
  ctx.fillText("unconventional", w - padX, h - 16);

  // generated work: identical squares, synchronised motion
  const hollow = s * 0.72;
  const nGen = Math.round(MACHINES * s);
  const drift = Math.sin(sec * 1.3) * 3;
  ctx.strokeStyle = fg;
  ctx.lineWidth = 1;
  for (let i = 0; i < nGen; i++) {
    const g = generated[i];
    const u = g.u * (hollow / 0.9 + 0.05);
    ctx.strokeRect(Math.round(X(u)) - 2.5, Math.round(Y(g.y) + drift) - 2.5, 5, 5);
  }

  // human makers: each with its own rhythm
  ctx.fillStyle = fg;
  makers.forEach(m => {
    const a = Math.abs(m.home), sign = Math.sign(m.home) || 1;
    let target = sign * (hollow + a * (1 - hollow));          // push out of the hollow
    target = lerp(target, m.scene, clamp((s - 0.45) * 1.4, 0, 0.75)); // gather into scenes
    m.u = lerp(m.u, target, 0.04);
    const jx = Math.sin(sec * m.freq + m.phase) * 0.012;
    const jy = Math.cos(sec * m.freq * 0.8 + m.phase) * 0.02;
    ctx.beginPath();
    ctx.arc(X(m.u + jx), Y(clamp(m.y + jy, 0, 1)), m.size, 0, Math.PI * 2);
    ctx.fill();
  });

  // scene labels appear once scenes have formed
  if (s > 0.6) {
    ctx.globalAlpha = clamp((s - 0.6) * 3, 0, 1);
    ctx.fillStyle = fg;
    ctx.font = "italic 14px 'IBM Plex Serif', serif";
    ctx.textAlign = "left";
    ctx.fillText("scenes form here", padX, top - 14);
    ctx.textAlign = "right";
    ctx.fillText("and here", w - padX, top - 14);
    ctx.globalAlpha = 1;
  }
});

/* =========================================================
   10. COMPRESSION (Sterne)
   Downscale then upscale with smoothing off. Uses drawImage
   only, so it also works when the page is opened from disk.
========================================================= */
const cCanvas = $("#compressCanvas");
const cRange = $("#compressRange");
const cPct = $("#compressPct");
const cImg = new Image();
cImg.src = "assets/experiments/textile_main.webp";
cImg.onerror = () => { if (!cImg.dataset.tried) { cImg.dataset.tried = 1; cImg.src = "experiment_assets/textile_main.png"; } };
const scratch = document.createElement("canvas");

function drawCompressed() {
  if (!cImg.complete || !cImg.naturalWidth) return;
  const { ctx, w, h } = fitCanvas(cCanvas);
  const discard = +cRange.value / 100;
  const keep = Math.max(0.004, 1 - discard);           // fraction of pixels kept
  const lin = Math.sqrt(keep);                          // per-axis scale
  const sw = Math.max(2, Math.round(cCanvas.width * lin));
  const sh = Math.max(2, Math.round(cCanvas.height * lin));
  scratch.width = sw; scratch.height = sh;
  const sctx = scratch.getContext("2d");
  sctx.imageSmoothingEnabled = true;
  sctx.drawImage(cImg, 0, 0, sw, sh);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(scratch, 0, 0, sw, sh, 0, 0, w, h);
  cPct.textContent = Math.round(discard * 100) + "%";
  const kbps = Math.max(8, Math.round(1411 * keep));
  $("#compressFile").textContent = discard === 0 ? "data_woven_lossless.png" : `data_woven_${kbps}kbps.jpg`;
}
cImg.addEventListener("load", drawCompressed);
cRange.addEventListener("input", drawCompressed);
window.addEventListener("resize", drawCompressed);

/* =========================================================
   11. GALLERY FILTER
========================================================= */
const chips = $$(".chip");
const cards = $$(".card");
const filterNote = $("#filterNote");
const notes = {
  all: "Showing all ten scenes.",
  embodied: "Embodied process: the studio and the workshop get valued because the body's trace is newly legible.",
  community: "Communities of practice: small, intense art worlds organized around shared values more than shared markets.",
  provenance: "Provenance: a new critical vocabulary for asking who made this, and under what conditions.",
  horizon: "Widening the horizon: work that expands what is legible, where classification narrows it.",
  idiosyncrasy: "Productive idiosyncrasy: rough edges and deliberate deviations that signal a person was here."
};
chips.forEach(chip => chip.addEventListener("click", () => {
  const f = chip.dataset.filter;
  chips.forEach(c => { c.classList.toggle("active", c === chip); c.setAttribute("aria-pressed", String(c === chip)); });
  cards.forEach(card => { card.hidden = f !== "all" && card.dataset.tendency !== f; });
  filterNote.textContent = notes[f];
}));

/* =========================================================
   12. PROVENANCE CARD
   Renders the whole recorded trace as a 1-of-1 print.
   Vertical position is the page; horizontal is the cursor.
========================================================= */
const card = $("#traceCard");
const cardCtx = card.getContext("2d");
const startedAt = new Date(trace.start);

function hashTrace() {
  let h = 2166136261;
  const step = Math.max(1, Math.floor(trace.points.length / 400));
  for (let i = 0; i < trace.points.length; i += step) {
    const p = trace.points[i];
    h ^= (p.x * 31 + p.y * 17 + p.t) | 0;
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0").toUpperCase();
}

function renderCard() {
  const W = card.width, H = card.height;
  const bg = "#e6e6e6";
  const ink = "#1f3bff";
  const muted = "#1f3bff";
  const red = "#1f3bff";
  const ctx = cardCtx;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // header
  ctx.fillStyle = muted;
  ctx.font = "500 18px 'IBM Plex Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText("TRACE NO. " + hashTrace(), 56, 70);
  ctx.textAlign = "right";
  ctx.fillText("EDITION 1 OF 1", W - 56, 70);
  ctx.strokeStyle = "rgba(31,59,255,.2)";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(56, 92); ctx.lineTo(W - 56, 92); ctx.stroke();

  // drawing area
  const box = { x: 56, y: 120, w: W - 112, h: 760 };
  const docW = Math.max(document.documentElement.scrollWidth, 1);
  const docH = Math.max(document.documentElement.scrollHeight, 1);
  const PX = x => box.x + (x / docW) * box.w;
  const PY = y => box.y + (y / docH) * box.h;

  // section bands, labelled, so the drawing doubles as a reading map
  ctx.font = "16px 'IBM Plex Mono', monospace";
  ctx.textAlign = "right";
  sections.forEach((s, i) => {
    const y = PY(s.offsetTop);
    ctx.strokeStyle = "rgba(31,59,255,.08)";
    ctx.beginPath(); ctx.moveTo(box.x, y); ctx.lineTo(box.x + box.w, y); ctx.stroke();
    ctx.fillStyle = trace.seen.has(s.id) ? "rgba(31,59,255,.45)" : "rgba(31,59,255,.18)";
    ctx.fillText(String(i).padStart(2, "0") + " " + (s.dataset.label || s.id).toLowerCase(), box.x + box.w, y + 16);
  });

  // the path: thicker where slower, like ink
  const pts = trace.points;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const dt = Math.max(1, b.t - a.t);
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (dt > 4000 && d > 400) continue;   // a jump (e.g. link click), not a stroke
    const speed = d / dt;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = clamp(2.6 - speed * 0.9, 0.5, 2.6);
    ctx.beginPath();
    ctx.moveTo(PX(a.x), PY(a.y));
    ctx.lineTo(PX(b.x), PY(b.y));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // hesitations
  ctx.strokeStyle = red;
  ctx.fillStyle = "rgba(31,59,255,.1)";
  trace.pauses.forEach(p => {
    const r = clamp(Math.sqrt(p.ms / 1000) * 3.2, 3, 26);
    ctx.beginPath();
    ctx.arc(PX(p.x), PY(p.y), r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  if (pts.length < 2) {
    ctx.fillStyle = muted;
    ctx.textAlign = "center";
    ctx.font = "italic 26px 'IBM Plex Serif', serif";
    ctx.fillText("Move your cursor or scroll to make a mark.", W / 2, box.y + box.h / 2);
  }

  // metadata
  const rows = [
    ["Made by", "you, in this browser"],
    ["Begun", startedAt.toLocaleString([], { dateStyle: "medium", timeStyle: "short" })],
    ["Attention", fmtTime(trace.activeMs)],
    ["Movement", metres() + " m"],
    ["Hesitations", String(trace.pauses.length)],
    ["Sections read", `${trace.seen.size} of ${sections.length}`]
  ];
  ctx.beginPath(); ctx.strokeStyle = "rgba(31,59,255,.2)";
  ctx.moveTo(56, 908); ctx.lineTo(W - 56, 908); ctx.stroke();
  rows.forEach(([k, v], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 56 + col * ((W - 112) / 2);
    const y = 950 + row * 64;
    ctx.textAlign = "left";
    ctx.fillStyle = muted;
    ctx.font = "16px 'IBM Plex Mono', monospace";
    ctx.fillText(k.toUpperCase(), x, y);
    ctx.fillStyle = ink;
    ctx.font = "28px 'IBM Plex Serif', Georgia, serif";
    ctx.fillText(v, x, y + 32);
  });

  ctx.fillStyle = muted;
  ctx.font = "italic 17px 'IBM Plex Serif', serif";
  ctx.textAlign = "center";
  ctx.fillText("What will art look like?  ·  Isabella Tedesco", W / 2, H - 34);
}

// redraw every couple of seconds while the card is on screen
let cardTimer = 0;
new IntersectionObserver(([e]) => {
  clearInterval(cardTimer);
  if (e.isIntersecting) { renderCard(); cardTimer = setInterval(renderCard, 2000); }
}).observe(card);
document.addEventListener("lens", () => renderCard());
renderCard();

$("#downloadTrace").addEventListener("click", () => {
  renderCard();
  card.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement("a");
    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}`;
    a.href = URL.createObjectURL(blob);
    a.download = `trace-${stamp}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
});


/* =========================================================
   13. IMAGE FALLBACK
   Gallery images load from assets/experiments. If that
   folder is missing, fall back to the original PNGs in
   experiment_assets so the gallery never shows alt text.
========================================================= */
$$("img[data-fallback]").forEach(img => {
  const swap = () => {
    if (img.dataset.swapped) return;
    img.dataset.swapped = "1";
    img.src = img.dataset.fallback;
  };
  img.addEventListener("error", swap);
  if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) swap();
});

/* =========================================================
   14. THE ROOM TALKS BACK
   While the margins section is on screen, a response
   appears every two seconds and the pile grows. The pile
   is capped: past MAX, the oldest one fades out, so it can
   run all day without slowing the page down.
========================================================= */
const whispers = $("#whispers");
const responses = {
  human: [
    "I wrote this.", "This feels intentional.", "There was a decision here.",
    "Someone stayed up late on this.", "I can see where the hand slipped.",
    "Made for about forty people, and that's fine.", "This took a year."
  ],
  machine: [
    "This may have been generated.", "Pattern recognized.", "Statistically probable output.",
    "Similar images: 2,413,906.", "Confidence: 0.87 synthetic.", "Style matched to 14 artists.",
    "Regenerate?"
  ],
  hybrid: [
    "Co-authored.", "Prompted into existence.", "Neither fully human nor machine.",
    "Edited by hand after generation.", "The prompt was the craft.", "Who made this, and under what conditions?"
  ]
};
const MAX_WHISPERS = 36;
let whisperTimer = 0;

function addWhisper() {
  if (document.visibilityState !== "visible") return;
  const kinds = Object.keys(responses);
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  const pool = responses[kind];
  const el = document.createElement("div");
  el.className = "whisper " + kind;
  el.textContent = pool[Math.floor(Math.random() * pool.length)];
  // keep inside the section, away from the very edges
  el.style.left = (2 + Math.random() * 78) + "%";
  el.style.top = (6 + Math.random() * 88) + "%";
  el.style.rotate = `${(Math.random() - 0.5) * 4}deg`;
  whispers.appendChild(el);

  const live = $$(".whisper:not(.leaving)", whispers);
  if (live.length > MAX_WHISPERS) {
    const old = live[0];
    old.classList.add("leaving");
    old.addEventListener("animationend", () => old.remove(), { once: true });
    setTimeout(() => old.remove(), 1200);   // in case animations are off
  }
}

if (whispers) {
  new IntersectionObserver(([e]) => {
    clearInterval(whisperTimer);
    if (e.isIntersecting) whisperTimer = setInterval(addWhisper, 2000);
  }).observe($("#margins"));
}

})();
