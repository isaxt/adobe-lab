  /* Oracle toggle */
  const oracle = document.getElementById('oracle');
  const oracleResponse = document.getElementById('oracle-response');
  const redacted = document.getElementById('redacted-word');

  oracle.addEventListener('click', () => {
    const isOpen = oracle.classList.toggle('open');
    oracle.setAttribute('aria-expanded', isOpen);
    if (isOpen) {
      redacted.classList.add('revealed');
    }
  });
  oracle.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      oracle.click();
    }
  });

  /* Date reveal */
  const dateEl = document.getElementById('date-redacted');
  dateEl.addEventListener('click', () => {
    dateEl.classList.toggle('revealed');
  });

  /* All redacted spans */
  document.querySelectorAll('.redacted').forEach(el => {
    el.addEventListener('click', () => el.classList.toggle('revealed'));
  });

  /* Occasional random glitch flash on body */
  function scheduleGlitch() {
    const delay = 4000 + Math.random() * 10000;
    setTimeout(() => {
      const els = document.querySelectorAll('.img-fragment img, .overflow-cell img');
      if (els.length) {
        const target = els[Math.floor(Math.random() * els.length)];
        target.style.animation = 'glitch-img 0.4s steps(3)';
        setTimeout(() => { target.style.animation = ''; }, 420);
      }
      scheduleGlitch();
    }, delay);
  }
  scheduleGlitch();

  /* Subtle title flicker additional timing */
  const t1 = document.querySelector('.title-layer-1');
  function scheduleTitle() {
    setTimeout(() => {
      t1.style.transform = `skewX(${(Math.random()-0.5)*1.5}deg)`;
      setTimeout(() => { t1.style.transform = ''; }, 100);
      scheduleTitle();
    }, 5000 + Math.random() * 15000);
  }
  scheduleTitle();

/* ═════════════════════════════════════════════════════════
   2041 · ZAZEN × DATABENDING
   Each breath changes real bytes inside a JPEG. There is no undo.
   Kintsugi lets you paint gold into what broke.
═════════════════════════════════════════════════════════ */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};

const SOURCES = ["zen_koan3", "zen_koan", "zen_koan5", "zen_koan6", "zenkoan_7", "glitch_2", "zen_symbol", "zen_koan2"];
const KOANS = [
  "A monk asked Jōshū, does a dog have Buddha nature? Jōshū said: Mu.",
  "Two hands clap and there is a sound. What is the sound of one hand?",
  "if the loop terminates, was it ever running?",
  "the decoder did its best. so did you.",
  "you cannot open the same file twice.",
  "what renders before the first pixel?",
  "the break was in the file before you breathed. you only let it show."
];

const img = $("#bentImg");
const bowl = $("#bowl");
const refused = $("#refused");
const stateEl = $("#breathState");
const logEl = $("#byteLog");
const countEl = $("#breathCount");
const btn = $("#breathBtn");
const after = $("#koanAfter");

let bytes = null, scanStart = 0, url = null, fallback = false, srcName = "";
let changed = 0, breaths = 0, count = 1;
let fallbackShifts = [];
let srcImage = null;

/* ---------- choosing an image ---------- */
const picker = $("#picker");
SOURCES.forEach((s, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.innerHTML = `<img src="img/${s}.webp" alt="">`;
  b.setAttribute("aria-label", "sit with image " + (i + 1));
  b.addEventListener("click", () => choose(s, b));
  picker.appendChild(b);
});

function choose(name, button) {
  $$("button", picker).forEach(x => x.classList.toggle("on", x === button));
  srcName = name;
  changed = 0; breaths = 0; count = 1; countEl.textContent = "1";
  refused.hidden = true; after.textContent = "";
  clearGold();
  const im = new Image();
  im.onload = () => {
    srcImage = im;
    const c = document.createElement("canvas");
    const s = Math.min(1, 900 / im.naturalWidth);
    c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    try {
      c.toBlob(async b => {
        if (!b) return useFallback(im);
        bytes = new Uint8Array(await b.arrayBuffer());
        scanStart = findScan(bytes);
        fallback = false;
        show();
        stateEl.textContent = "sitting. hold space to inhale.";
      }, "image/jpeg", 0.82);
    } catch {
      useFallback(im);   // opened from disk: the browser won't hand over the bytes
    }
  };
  im.src = `img/${name}.webp`;
  logEl.textContent = "0 bytes changed · 0 breaths";
}

// first byte after the Start Of Scan header: everything after it is image data
function findScan(b) {
  for (let i = 2; i < b.length - 4; i++) {
    if (b[i] === 0xFF && b[i + 1] === 0xDA) return i + 2 + ((b[i + 2] << 8) | b[i + 3]);
  }
  return Math.floor(b.length * 0.2);
}

function show() {
  if (fallback) return drawFallback();
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(new Blob([bytes], { type: "image/jpeg" }));
  img.src = url;
}

/* ---------- breathing ---------- */
let inhaleAt = 0;
function inhale() {
  if (!srcName || inhaleAt) return;
  inhaleAt = performance.now();
  btn.classList.add("in");
  stateEl.textContent = "inhale...";
}
function exhale() {
  if (!inhaleAt) return;
  const held = performance.now() - inhaleAt;
  inhaleAt = 0;
  btn.classList.remove("in");
  if (held < 600) { stateEl.textContent = "too quick. a breath takes longer than that."; return; }
  const n = Math.max(1, Math.min(9, Math.round(held / 700)));
  bend(n);
  breaths++;
  stateEl.textContent = `exhale. ${n} byte${n === 1 ? "" : "s"} changed.`;
  if (count === 10) {
    after.textContent = KOANS[Math.floor(Math.random() * KOANS.length)];
    count = 1;
  } else count++;
  countEl.textContent = count;
}
btn.addEventListener("pointerdown", e => { e.preventDefault(); inhale(); });
["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, exhale));
addEventListener("keydown", e => {
  if (e.code !== "Space" || e.repeat || e.target.matches("input, textarea")) return;
  const r = $("#zazen").getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;   // only while the zendo is in view
  e.preventDefault(); inhale();
});
addEventListener("keyup", e => { if (e.code === "Space") exhale(); });

function bend(n) {
  if (!srcName) { stateEl.textContent = "choose an image to sit with first."; return; }
  if (fallback) {
    for (let k = 0; k < n; k++) fallbackShifts.push({ y: Math.random(), h: 0.01 + Math.random() * 0.06, dx: (Math.random() - .5) * 0.25 });
    changed += n;
    logEl.textContent = `${changed} slices moved · ${breaths + 1} breaths (open with a local server to bend real bytes)`;
    return drawFallback();
  }
  const before = bytes.slice();
  for (let k = 0; k < n; k++) {
    let p, tries = 0;
    do { p = scanStart + Math.floor(Math.random() * (bytes.length - scanStart - 2)); }
    while ((bytes[p] === 0xFF || bytes[p - 1] === 0xFF) && ++tries < 50);
    let v; do { v = Math.floor(Math.random() * 255); } while (v === 0xFF);
    bytes[p] = v;
  }
  changed += n;
  logEl.textContent = `${changed} bytes changed of ${bytes.length.toLocaleString("en-US")} · ${breaths + 1} breaths`;
  const test = new Image();
  test.onload = () => { refused.hidden = true; show(); };
  test.onerror = () => {
    // the decoder gave up. keep the last version that still opened.
    bytes = before;
    refused.hidden = false;
    clearTimeout(bend.t);
    bend.t = setTimeout(() => refused.hidden = true, 2200);
  };
  test.src = URL.createObjectURL(new Blob([bytes], { type: "image/jpeg" }));
}

/* fallback for pages opened straight from disk: slice-shift glitch, drawn not decoded */
const fbCanvas = document.createElement("canvas");
function useFallback(im) {
  fallback = true; bytes = null; fallbackShifts = [];
  stateEl.textContent = "sitting. hold space to inhale. (served from disk: slices will move instead of bytes)";
  drawFallback();
}
function drawFallback() {
  if (!srcImage) return;
  const W = 900, H = Math.round(900 * srcImage.naturalHeight / srcImage.naturalWidth);
  fbCanvas.width = W; fbCanvas.height = H;
  const c = fbCanvas.getContext("2d");
  c.drawImage(srcImage, 0, 0, W, H);
  fallbackShifts.forEach(s => {
    const y = Math.floor(s.y * H), h = Math.max(2, Math.floor(s.h * H));
    c.drawImage(srcImage, 0, y * srcImage.naturalHeight / H, srcImage.naturalWidth, h * srcImage.naturalHeight / H, s.dx * W, y, W, h);
  });
  try { img.src = fbCanvas.toDataURL("image/jpeg", .8); } catch { /* tainted: leave as is */ }
}

/* ---------- kintsugi ---------- */
const gold = $("#gold");
const g = gold.getContext("2d");
let strokes = [], repairing = false, drawing = null;
function sizeGold() {
  const r = bowl.getBoundingClientRect();
  gold.width = Math.round(r.width); gold.height = Math.round(r.height);
  paintGold();
}
function paintGold() {
  g.clearRect(0, 0, gold.width, gold.height);
  strokes.forEach(s => {
    g.lineCap = "round"; g.lineJoin = "round";
    g.shadowColor = "rgba(255,215,90,.8)"; g.shadowBlur = 8;
    const grad = g.createLinearGradient(0, 0, gold.width, gold.height);
    grad.addColorStop(0, "#f7e08a"); grad.addColorStop(.5, "#d4af37"); grad.addColorStop(1, "#b8860b");
    g.strokeStyle = grad;
    g.beginPath();
    s.forEach(([x, y, w], i) => {
      g.lineWidth = w;
      i ? g.lineTo(x * gold.width, y * gold.height) : g.moveTo(x * gold.width, y * gold.height);
    });
    g.stroke();
  });
  g.shadowBlur = 0;
}
function clearGold() { strokes = []; paintGold(); }
addEventListener("resize", sizeGold);
sizeGold();

$("#kintsugiBtn").addEventListener("click", e => {
  repairing = !repairing;
  bowl.classList.toggle("repair", repairing);
  e.currentTarget.classList.toggle("on", repairing);
  stateEl.textContent = repairing ? "repairing. drag along the breaks to fill them with gold." : "sitting. hold space to inhale.";
});
gold.addEventListener("pointerdown", e => {
  if (!repairing) return;
  gold.setPointerCapture(e.pointerId);
  const r = gold.getBoundingClientRect();
  drawing = [[(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 3]];
  strokes.push(drawing);
});
gold.addEventListener("pointermove", e => {
  if (!drawing) return;
  const r = gold.getBoundingClientRect();
  // a crack is thicker where you move slowly, like a real seam of lacquer
  drawing.push([(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 2 + Math.random() * 2.5]);
  paintGold();
});
gold.addEventListener("pointerup", () => drawing = null);

/* ---------- the shelf ---------- */
function renderShelf() {
  const grid = $("#shelfGrid");
  grid.replaceChildren();
  const list = store.get("vz_shelf", []);
  if (!list.length) { grid.innerHTML = '<p class="shelf-empty">the shelf is empty. sit first.</p>'; return; }
  list.forEach(b => {
    const f = document.createElement("figure");
    const i = document.createElement("img"); i.src = b.data; i.alt = "a corrupted image mended with gold lines";
    const cap = document.createElement("figcaption");
    cap.textContent = `${b.date} · ${b.breaths} breaths · ${b.changed} bytes · ${b.seams} gold seams`;
    f.append(i, cap); grid.appendChild(f);
  });
}
$("#offerBtn").addEventListener("click", () => {
  if (!srcName || !img.naturalWidth) { stateEl.textContent = "there is nothing to place on the shelf yet."; return; }
  const W = 480, H = 360;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
  const s = Math.min(W / img.naturalWidth, H / img.naturalHeight);
  x.drawImage(img, (W - img.naturalWidth * s) / 2, (H - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
  x.drawImage(gold, 0, 0, W, H);
  let data;
  try { data = c.toDataURL("image/jpeg", 0.7); }
  catch { stateEl.textContent = "the shelf only accepts bowls when the zendo runs on a local server."; return; }
  const list = store.get("vz_shelf", []);
  list.unshift({ data, date: new Date().toISOString().slice(0, 10), breaths, changed, seams: strokes.length });
  while (list.length && !store.set("vz_shelf", list.slice(0, 8))) list.pop();
  renderShelf();
  stateEl.textContent = "placed on the shelf. it can't be made again.";
});
renderShelf();
choose(SOURCES[0], $("button", picker));
})();
