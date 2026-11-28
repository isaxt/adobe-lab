/* SIROCCO riso press, 2041
   Live preview uses CSS blending to fake two spot inks. Printing renders
   each drum to its own layer, tints it, and lays it down with a random
   misregistration, so no two prints match. The "perfect PDF" skips all
   of that and comes out identical every time. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};

/* real risograph ink names */
const INKS = [
  ["Fluorescent Pink", "#ff48b0"], ["Medium Blue", "#3255a4"], ["Yellow", "#ffe800"], ["Teal", "#00838a"],
  ["Bright Red", "#f15060"], ["Green", "#00a95c"], ["Purple", "#765ba7"], ["Orange", "#ff6c2f"], ["Black", "#111111"]
];
const SHAPES = ["spirl_1", "blob", "starish", "swirl", "orbs", "abstract", "abstract_3", "abstract_4", "blob_2", "duo_swirl", "spirl_2", "spirl_3", "swirl_color", "swirl_color_2", "fan", "accordian"];

const sheet = $("#sheet");
const cols = $("#cols");
let poster = store.get("sir_poster", null) || {
  inkA: 0, inkB: 1, cols: [1, 1, 1, 1, 1, 1],
  els: [
    { kind: "img", src: "spirl_1", x: .05, y: .06, w: .62, drum: "A" },
    { kind: "img", src: "starish", x: .52, y: .38, w: .42, drum: "B" },
    { kind: "img", src: "orbs", x: .08, y: .58, w: .38, drum: "B" },
    { kind: "type", text: "ADHESION", x: .06, y: .80, fs: .13, drum: "A" },
    { kind: "type", text: "FRUITS 果実", x: .06, y: .905, fs: .055, drum: "B" }
  ]
};
let selected = -1;
const save = () => store.set("sir_poster", poster);
const inkOf = d => INKS[d === "A" ? poster.inkA : poster.inkB][1];

/* ---------- tray + inks ---------- */
const tray = $("#tray");
SHAPES.forEach(s => {
  const b = document.createElement("button");
  b.type = "button";
  b.innerHTML = `<img src="img/${s}.webp" alt="">`;
  b.setAttribute("aria-label", "place " + s.replace("_", " "));
  b.addEventListener("click", () => {
    poster.els.push({ kind: "img", src: s, x: .2 + Math.random() * .3, y: .2 + Math.random() * .4, w: .35, drum: poster.els.length % 2 ? "B" : "A" });
    selected = poster.els.length - 1;
    render(); save();
  });
  tray.appendChild(b);
});
$("#addType").addEventListener("click", () => {
  const t = $("#headline").value.trim().toUpperCase() || "SIROCCO";
  poster.els.push({ kind: "type", text: t, x: .06, y: .45, fs: .12, drum: "A" });
  selected = poster.els.length - 1;
  render(); save();
});
[["#inkA", "inkA"], ["#inkB", "inkB"]].forEach(([id, key]) => {
  const sel = $(id);
  INKS.forEach(([n], i) => { const o = document.createElement("option"); o.value = i; o.textContent = n; sel.appendChild(o); });
  sel.value = poster[key];
  sel.addEventListener("change", () => { poster[key] = +sel.value; render(); save(); });
});

/* ---------- the grid ---------- */
function renderCols() {
  cols.style.gridTemplateColumns = poster.cols.map(f => f + "fr").join(" ");
  if (cols.children.length !== poster.cols.length) cols.innerHTML = poster.cols.map(() => "<i></i>").join("");
}
function colEdges() {
  const sum = poster.cols.reduce((a, b) => a + b, 0);
  let acc = 0;
  return [0, ...poster.cols.map(f => (acc += f) / sum)].map(e => .04 + e * .92);
}
$("#breakGrid").addEventListener("click", () => { poster.cols = poster.cols.map(() => +(0.35 + Math.random() * 2).toFixed(2)); renderCols(); save(); });
$("#calmGrid").addEventListener("click", () => { poster.cols = poster.cols.map(() => 1); renderCols(); save(); });

/* ---------- elements on the sheet ---------- */
function render() {
  document.documentElement.style.setProperty("--inkA", inkOf("A"));
  document.documentElement.style.setProperty("--inkB", inkOf("B"));
  $$(".el", sheet).forEach(e => e.remove());
  const W = sheet.clientWidth;
  poster.els.forEach((p, i) => {
    const el = document.createElement("div");
    el.className = "el" + (p.kind === "type" ? " type" : "") + (i === selected ? " sel" : "");
    el.style.left = p.x * 100 + "%";
    el.style.top = p.y * 100 + "%";
    el.style.setProperty("--c", inkOf(p.drum));
    el.dataset.i = i;
    if (p.kind === "img") {
      el.style.width = p.w * 100 + "%";
      el.innerHTML = `<div class="tint"><img src="img/${p.src}.webp" alt=""></div>`;
      // mask the ink to the shape's own silhouette, then let the greyscale detail show through
      const t = el.firstChild;
      t.style.webkitMaskImage = t.style.maskImage = `url(img/${p.src}.webp)`;
    } else {
      el.style.fontSize = p.fs * W + "px";
      el.textContent = p.text;
    }
    sheet.appendChild(el);
  });
  $("#selTools").hidden = selected < 0;
  renderCols();
}

let drag = null;
sheet.addEventListener("pointerdown", e => {
  const el = e.target.closest(".el");
  if (!el) { selected = -1; render(); return; }
  e.preventDefault();
  selected = +el.dataset.i;
  render();
  const node = $(`.el[data-i="${selected}"]`, sheet);
  node.classList.add("dragging");
  const r = sheet.getBoundingClientRect();
  const p = poster.els[selected];
  drag = { id: e.pointerId, ox: e.clientX - p.x * r.width, oy: e.clientY - p.y * r.height, node };
  sheet.setPointerCapture(e.pointerId);
});
sheet.addEventListener("pointermove", e => {
  if (!drag) return;
  const r = sheet.getBoundingClientRect();
  const p = poster.els[selected];
  let x = (e.clientX - drag.ox) / r.width;
  const y = (e.clientY - drag.oy) / r.height;
  // snap the left edge to a column line when close, so the grid is felt
  const near = colEdges().find(c => Math.abs(c - x) < .018);
  if (near !== undefined) x = near;
  p.x = Math.max(-.3, Math.min(1, x)); p.y = Math.max(-.2, Math.min(1, y));
  drag.node.style.left = p.x * 100 + "%";
  drag.node.style.top = p.y * 100 + "%";
});
sheet.addEventListener("pointerup", () => { if (drag) { drag.node.classList.remove("dragging"); drag = null; save(); } });

$("#swapDrum").addEventListener("click", () => { const p = poster.els[selected]; if (!p) return; p.drum = p.drum === "A" ? "B" : "A"; render(); save(); });
$("#bigger").addEventListener("click", () => { const p = poster.els[selected]; if (!p) return; p.kind === "img" ? p.w = Math.min(1.4, p.w * 1.15) : p.fs = Math.min(.4, p.fs * 1.15); render(); save(); });
$("#smaller").addEventListener("click", () => { const p = poster.els[selected]; if (!p) return; p.kind === "img" ? p.w = Math.max(.06, p.w / 1.15) : p.fs = Math.max(.02, p.fs / 1.15); render(); save(); });
$("#remove").addEventListener("click", () => { if (selected < 0) return; poster.els.splice(selected, 1); selected = -1; render(); save(); });
addEventListener("resize", render);

/* =========================================================
   PRINTING
========================================================= */
const cache = {};
function loadImg(src) {
  if (cache[src]) return cache[src];
  return (cache[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = `img/${src}.webp`; }));
}
const proof = $("#proof");
const PW = proof.width, PH = proof.height;
const MM = 297 / PW;   // A3 width in mm per pixel

async function drumLayer(drum, perfect) {
  const L = document.createElement("canvas");
  L.width = PW; L.height = PH;
  const c = L.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, PW, PH);
  for (const p of poster.els.filter(e => e.drum === drum)) {
    if (p.kind === "img") {
      const im = await loadImg(p.src);
      if (!im) continue;
      const w = p.w * PW, h = w * im.naturalHeight / im.naturalWidth;
      c.filter = "grayscale(1) contrast(1.15)";
      c.drawImage(im, p.x * PW, p.y * PH, w, h);
      c.filter = "none";
    } else {
      c.fillStyle = "#000";
      c.textBaseline = "top";
      c.font = `${Math.round(p.fs * PW)}px 'Archivo Black', 'Arial Black', sans-serif`;
      c.fillText(p.text, p.x * PW, p.y * PH);
    }
  }
  // tint: black becomes the ink, white stays paper
  c.globalCompositeOperation = "screen";
  c.fillStyle = inkOf(drum);
  c.fillRect(0, 0, PW, PH);
  c.globalCompositeOperation = "source-over";
  if (!perfect) {
    // ink dropout specks and a drum that runs a little dry on one side
    c.fillStyle = "#fff";
    for (let k = 0; k < 1400; k++) c.fillRect(Math.random() * PW, Math.random() * PH, Math.random() * 1.6, Math.random() * 1.6);
    const side = Math.random() < .5;
    const g = c.createLinearGradient(side ? 0 : PW, 0, side ? PW : 0, 0);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${(.08 + Math.random() * .14).toFixed(2)})`);
    c.fillStyle = g; c.fillRect(0, 0, PW, PH);
  }
  return L;
}

async function printTo(ctx, perfect) {
  const tone = perfect ? 0 : Math.floor(Math.random() * 6);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = `rgb(${251 - tone}, ${248 - tone}, ${242 - tone * 1.5})`;
  ctx.fillRect(0, 0, PW, PH);
  const meta = {};
  for (const drum of ["A", "B"]) {
    const L = await drumLayer(drum, perfect);
    const dx = perfect ? 0 : (Math.random() - .5) * 12;
    const dy = perfect ? 0 : (Math.random() - .5) * 12;
    const rot = perfect ? 0 : (Math.random() - .5) * 1.1;
    const dens = perfect ? 1 : .82 + Math.random() * .18;
    meta[drum] = { dx, dy, rot, dens };
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = dens;
    ctx.translate(PW / 2 + dx, PH / 2 + dy);
    ctx.rotate(rot * Math.PI / 180);
    ctx.drawImage(L, -PW / 2, -PH / 2);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  return meta;
}

let printNo = store.get("sir_count", 0);
const rack = $("#rack");
const pc = proof.getContext("2d");

function addToRack(source, caption, pdf) {
  rack.querySelector(".ed-empty")?.remove();
  const f = document.createElement("figure");
  if (pdf) f.classList.add("pdf");
  const c = document.createElement("canvas");
  c.width = 240; c.height = Math.round(240 * PH / PW);
  c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
  const cap = document.createElement("figcaption");
  cap.textContent = caption;
  f.append(c, cap);
  rack.prepend(f);
  $("#edCount").textContent = `${rack.querySelectorAll("figure").length} prints`;
  return c;
}

const fmt = m => `${m.dx >= 0 ? "+" : ""}${(m.dx * MM).toFixed(1)}mm, ${m.dy >= 0 ? "+" : ""}${(m.dy * MM).toFixed(1)}mm, ${m.rot.toFixed(2)}°`;

$("#printBtn").addEventListener("click", async () => {
  const btn = $("#printBtn");
  btn.disabled = true; btn.textContent = "PRINTING…";
  const meta = await printTo(pc, false);
  proof.classList.remove("feeding"); void proof.offsetWidth; proof.classList.add("feeding");
  printNo++;
  store.set("sir_count", printNo);
  const caption = `${printNo}/∞ · drum A ${fmt(meta.A)} · drum B ${fmt(meta.B)}`;
  $("#outNote").textContent = `print ${printNo}. drum B landed ${(Math.hypot(meta.B.dx - meta.A.dx, meta.B.dy - meta.A.dy) * MM).toFixed(1)}mm away from drum A. this one will never happen again.`;
  const small = addToRack(proof, caption, false);
  try {
    const saved = store.get("sir_prints", []);
    saved.unshift({ data: small.toDataURL("image/jpeg", .75), caption });
    store.set("sir_prints", saved.slice(0, 10));
  } catch { /* opened from disk: keep prints for this visit only */ }
  btn.disabled = false; btn.textContent = "PRINT ONE";
});

$("#pdfBtn").addEventListener("click", async () => {
  const c = document.createElement("canvas"); c.width = PW; c.height = PH;
  await printTo(c.getContext("2d"), true);
  for (let k = 1; k <= 3; k++) addToRack(c, `perfect PDF · copy ${k} of 3 · identical to the other two`, true);
  $("#outNote").textContent = "three perfect copies. you can't tell them apart, which is the problem.";
});

// prints from earlier visits
(function restore() {
  const saved = store.get("sir_prints", []);
  if (!saved.length) { rack.innerHTML = '<p class="ed-empty">no prints yet. the first one is always a little off.</p>'; return; }
  saved.slice().reverse().forEach(p => {
    const f = document.createElement("figure");
    const i = document.createElement("img"); i.src = p.data; i.alt = "an earlier riso print";
    const cap = document.createElement("figcaption"); cap.textContent = p.caption;
    f.append(i, cap); rack.prepend(f);
  });
  $("#edCount").textContent = `${saved.length} prints`;
})();

/* =========================================================
   LIBRARY
========================================================= */
const LIB = [
  ["poster_1", "Sirocco poster I", 1], ["poster_3", "Infrastructure, test proof 05", 1], ["poster_2", "The Fruits-Siracco asset library", 1],
  ["poster_4", "Sirocco poster IV", 0], ["asset_sheet", "Asset sheet, vol. I", 1], ["accordian", "Folding screen study", 0],
  ["fan", "Fan, engraved", 0], ["abstract", "Abstract I", 0], ["abstract_2", "Abstract II", 0], ["abstract_3", "Abstract III", 0],
  ["abstract_4", "Abstract IV", 0], ["blob_2", "Blob II", 0], ["duo_swirl", "Duo swirl", 0], ["spirl_2", "Spiral II", 0],
  ["spirl_3", "Spiral III", 0], ["swirl", "Swirl", 0], ["swirl_color", "Swirl, colour", 0], ["swirl_color_2", "Swirl, colour II", 0], ["rainbow_grid", "Ink swatch strip", 0]
];
const lib = $("#libGrid");
LIB.forEach(([f, t, wide]) => {
  const b = document.createElement("button");
  b.type = "button";
  if (wide) b.classList.add("wide");
  b.innerHTML = `<img src="img/${f}.webp" alt="" loading="lazy">`;
  b.querySelector("img").alt = t;
  b.addEventListener("click", () => {
    $("#lbImg").src = `img/${f}.webp`; $("#lbImg").alt = t;
    $("#lbCap").textContent = t;
    $("#lightbox").hidden = false; $("#lbClose").focus();
  });
  lib.appendChild(b);
});
const close = () => $("#lightbox").hidden = true;
$("#lbClose").addEventListener("click", close);
$("#lightbox").addEventListener("click", e => { if (e.target.id === "lightbox") close(); });
addEventListener("keydown", e => { if (e.key === "Escape") close(); });

render();
if (document.fonts) document.fonts.ready.then(render);
})();
