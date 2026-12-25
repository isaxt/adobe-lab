/* Data Woven · guild newsletter
   the circle blanket, one row a day, the inspection table, letters
   everything the visitor adds is kept in this browser only */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// the guild lives in archive time, fifteen years ahead of the visitor
const NOW = new Date(); NOW.setFullYear(NOW.getFullYear() + 15);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const TODAY = iso(NOW);
$("#issueDate").textContent = TODAY;
$("#issueNo").textContent = 212 + Math.floor((NOW - new Date(NOW.getFullYear(), 0, 1)) / 6048e5) % 40;

/* =========================================================
   CROSS-STITCH TITLE
========================================================= */
const GLYPH = {
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"]
};
(function title() {
  const c = $("#title"), x = c.getContext("2d"), W = c.width, H = c.height;
  const text = "DATA WOVEN", s = 18, cols = text.length * 6 - 1;
  const ox = Math.round((W - cols * s) / 2), oy = Math.round((H - 7 * s) / 2);
  const r = rng(7);
  // aida cloth: a grid of holes
  x.fillStyle = "#f3f5f8"; x.fillRect(0, 0, W, H);
  x.fillStyle = "rgba(90,70,40,.18)";
  for (let gx = 0; gx < W; gx += s / 2) for (let gy = 0; gy < H; gy += s / 2) x.fillRect(gx - .8, gy - .8, 1.6, 1.6);
  // running stitch border in lichen green
  x.strokeStyle = "#4f8f35"; x.lineWidth = 3; x.setLineDash([12, 9]); x.lineCap = "round";
  x.strokeRect(10, 10, W - 20, H - 20); x.setLineDash([]);
  const X = (cx, cy, col) => {
    const j = () => (r() - .5) * 2.2, h = s / 2 - 2;
    [[[-h, -h], [h, h]], [[h, -h], [-h, h]]].forEach(([a, b], k) => {
      x.strokeStyle = col; x.lineWidth = 5.5;
      x.beginPath(); x.moveTo(cx + a[0] + j(), cy + a[1] + j()); x.lineTo(cx + b[0] + j(), cy + b[1] + j()); x.stroke();
      x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(cx + a[0] * .8, cy + a[1] * .8 - 1); x.lineTo(cx + b[0] * .8, cy + b[1] * .8 - 1); x.stroke();
    });
  };
  let n = 0;
  [...text].forEach((ch, i) => GLYPH[ch].forEach((row, ry) => [...row].forEach((b, rx) => {
    if (b !== "1") return;
    n++;
    // one stitch in the wrong thread. mistakes stay in.
    X(ox + (i * 6 + rx) * s + s / 2, oy + ry * s + s / 2, n === 41 ? "#4f8f35" : "#5b2bc9");
  })));
})();

/* =========================================================
   YARNS
========================================================= */
const YARNS = [
  { k: "madder", c: "#b3473a", m: "a hard day" },
  { k: "weld", c: "#d9b13b", m: "a bright day" },
  { k: "woad", c: "#3d5a9a", m: "a quiet day" },
  { k: "walnut", c: "#6b4a32", m: "tired" },
  { k: "lichen", c: "#7fa05b", m: "spent outside" },
  { k: "logwood", c: "#5b2bc9", m: "strange, dreamy" },
  { k: "undyed", c: "#e3dac6", m: "nothing happened" }
];
const yarn = k => YARNS.find(y => y.k === k) || YARNS[6];
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const ch = s => clamp(Math.round(((n >> s) & 255) * f), 0, 255); return `rgb(${ch(16)},${ch(8)},${ch(0)})`; };
$("#legend").innerHTML = YARNS.map(y => `<span><i style="background:${y.c}"></i>${y.k} · ${y.m}</span>`).join("") + `<span>· open edge = nobody saw it knit</span>`;

/* =========================================================
   THE CIRCLE BLANKET
========================================================= */
const MEMBERS = ["Saara L.", "June", "Okafor", "the Tuesday Miriam", "Bex", "Teodor", "Hana", "Wren", "Agnieszka", "Pip", "Lou", "Marisol"];
const LINES = ["rain all day", "the bus didn't come", "my mother called", "finished the survey quilt", "sat in the park until dark", "nothing to report", "fixed the radiator myself", "funeral", "first warm day", "overtime again", "the library was closed", "slept badly", "new job, first day", "garden needed everything", "long walk, no phone", "dropped a stitch on purpose to see", "argued, then made up", "snowed, stayed in", "the kid's birthday", "cancelled plans, glad"];
const WEIGHTS = [2, 3, 3, 3, 2, 1, 2];
const SEED_ROWS = (() => {
  const r = rng(212), rows = [];
  const tension = Object.fromEntries(MEMBERS.map((m, i) => [m, .25 + rng(i + 3)() * .5]));
  for (let i = 0; i < 60; i++) {
    const d = new Date(NOW); d.setDate(d.getDate() - Math.floor((60 - i) / 3) - 1);
    const who = MEMBERS[Math.floor(r() * MEMBERS.length)];
    let t = r() * WEIGHTS.reduce((a, b) => a + b), yi = 0; while ((t -= WEIGHTS[yi]) > 0) yi++;
    const base = tension[who] + (yi === 0 ? .2 : 0);
    const holds = Array.from({ length: 48 }, () => 350 + clamp(base + (r() - .5) * .3, 0, 1) * 900);
    const wit = r() < .78 ? MEMBERS[Math.floor(r() * MEMBERS.length)] : "";
    rows.push({ date: iso(d), who, yarn: YARNS[yi].k, line: LINES[Math.floor(r() * LINES.length)], holds, mins: Math.round(22 + r() * 50), witness: wit === who ? "" : wit, drops: Math.floor(r() * r() * 5) });
  }
  return rows;
})();
const mine = () => store.get("dw_rows", []);
const allRows = () => [...SEED_ROWS, ...mine().map(x => ({ ...x, who: "you", you: true }))];

const SW = 14, SH = 9, PAD_L = 22, PAD_R = 30;
function drawStitches(x, row, y0, cw, sh) {
  const col = yarn(row.yarn).c, dark = shade(col, .72), light = shade(col, 1.18);
  const r = rng(row.date.length * 31 + row.holds.length + Math.round(row.holds[0]));
  // a tight row pulls in at the edges; a loose one spreads. hands don't knit straight.
  const ts = row.holds.map(h => clamp((h - 350) / 900, 0, 1));
  const mean = ts.reduce((a, b) => a + b, 0) / (ts.length || 1);
  const cwr = cw * (1.03 - mean * .2), shift = (48 * (cw - cwr)) / 2 + (r() - .5) * cw * .8;
  let xpos = PAD_L + shift;
  row.holds.forEach((h, i) => {
    const tight = ts[i];
    const step = cwr * (1.08 - tight * .16);
    const w = step * 1.02, cx = xpos + step / 2, cy = y0 + sh / 2 + (r() - .5) * 1.8;
    xpos += step;
    [-1, 1].forEach(side => {
      x.save(); x.translate(cx + side * w * .22, cy); x.rotate(side * -.5);
      x.fillStyle = col; x.strokeStyle = dark; x.lineWidth = 1;
      x.beginPath(); x.ellipse(0, 0, w * .2, sh * .62, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      x.strokeStyle = light; x.lineWidth = .8; x.beginPath(); x.moveTo(-w * .05, -sh * .4); x.lineTo(-w * .05, sh * .2); x.stroke();
      x.restore();
    });
  });
}
function drawTail(x, row, y0, cw, sh) {
  const col = yarn(row.yarn).c, end = PAD_L + 48 * cw;
  x.strokeStyle = shade(col, .85); x.lineWidth = 2.2; x.lineCap = "round";
  x.beginPath(); x.moveTo(end - 2, y0 + sh / 2);
  x.bezierCurveTo(end + 10, y0 + sh / 2 - 6, end + 14, y0 + sh + 4, end + 24, y0 + sh / 2 + 2); x.stroke();
}
const bcv = $("#blanketCv");
function drawBlanket() {
  const rows = allRows();
  bcv.width = PAD_L + 48 * SW + PAD_R; bcv.height = rows.length * SH + 16;
  const x = bcv.getContext("2d");
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, bcv.width, bcv.height);
  rows.forEach((row, i) => {
    const y0 = 8 + i * SH;
    drawStitches(x, row, y0, SW, SH);
    if (!row.witness) drawTail(x, row, y0, SW, SH);
    if (row.you) { x.fillStyle = "#5b2bc9"; x.beginPath(); x.arc(9, y0 + SH / 2, 3.5, 0, Math.PI * 2); x.fill(); }
  });
  $("#rowCount").textContent = rows.length;
  const mins = rows.reduce((a, r) => a + (r.mins || 0), 0);
  $("#hours").textContent = `${(2380 + Math.round(mins / 60)).toLocaleString("en-US")} h, guild total since 2031`;
  $("#yourRows").textContent = mine().length;
}
const tip = $("#rowTip");
bcv.addEventListener("pointermove", e => {
  const rc = bcv.getBoundingClientRect(), sy = bcv.height / rc.height;
  const i = Math.floor(((e.clientY - rc.top) * sy - 8) / SH), rows = allRows(), row = rows[i];
  if (!row) { tip.hidden = true; return; }
  const y = yarn(row.yarn);
  tip.innerHTML = `<b>row ${i + 1}</b> · ${esc(row.date)} · <b>${esc(row.who)}</b><br><span class="sw" style="background:${y.c}"></span>${y.k}, ${esc(y.m)}<br>“${esc(row.line || "")}”<br>${row.mins} min · ${row.drops || 0} slipped · ${row.witness ? "witnessed by " + esc(row.witness) : "nobody saw it knit"}`;
  tip.hidden = false;
  const top = (e.clientY - rc.top) + 18;
  tip.style.top = Math.min(top, rc.height - 110) + "px";
  tip.style.left = clamp(e.clientX - rc.left + 14, 0, rc.width - 300) + "px";
});
bcv.addEventListener("pointerleave", () => tip.hidden = true);

/* =========================================================
   YOUR ROW
========================================================= */
let pick = null;
const yb = $("#yarns");
YARNS.forEach(y => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "yarn"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
  b.innerHTML = `<i style="background-color:${y.c}"></i><span><b>${y.k}</b>${y.m}</span>`;
  b.addEventListener("click", () => { pick = y.k; $$(".yarn").forEach(x => x.setAttribute("aria-checked", x === b)); drawRow(); });
  yb.appendChild(b);
});
const knit = { holds: [], drops: 0, start: 0, down: 0, raf: 0, timer: 0 };
const steps = n => ["#rs1", "#rs2", "#rs3", "#rs4"].forEach((s, i) => $(s).hidden = i !== n - 1);
const rowCv = $("#rowCv"), rx = rowCv.getContext("2d");
function drawRow(rowOverride) {
  rx.fillStyle = "#ffffff"; rx.fillRect(0, 0, rowCv.width, rowCv.height);
  const cw = (rowCv.width - PAD_L - PAD_R) / 48, sh = 40;
  // the needle
  rx.strokeStyle = "#a89c80"; rx.lineWidth = 5; rx.lineCap = "round";
  rx.beginPath(); rx.moveTo(6, 14); rx.lineTo(rowCv.width - 6, 14); rx.stroke();
  const row = rowOverride || { yarn: pick || "undyed", holds: knit.holds, date: TODAY };
  if (row.holds.length) drawStitches(rx, row, 20, cw, sh);
  // ghost loops still to knit
  rx.strokeStyle = "rgba(42,35,80,.18)"; rx.lineWidth = 1;
  for (let i = row.holds.length; i < 48; i++) { rx.beginPath(); rx.arc(PAD_L + i * cw + cw / 2, 14, cw * .28, 0, Math.PI); rx.stroke(); }
}
function tensionWord(holds) {
  if (!holds.length) return "·";
  const m = holds.reduce((a, b) => a + b, 0) / holds.length;
  const sd = Math.sqrt(holds.reduce((a, b) => a + (b - m) ** 2, 0) / holds.length);
  return `${m < 550 ? "loose" : m < 900 ? "even" : "tight"}, ${sd < 120 ? "steady" : sd < 300 ? "a little uneven" : "all over the place"} (avg ${Math.round(m)} ms a loop)`;
}
$("#castOn").addEventListener("click", () => {
  if (!pick) { $("#yarns").animate?.([{ transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "none" }], 240); return; }
  knit.holds = []; knit.drops = 0; knit.start = 0;
  steps(2); updateCount(); drawRow(); $("#pull").focus();
});
const pull = $("#pull"), ring = $("#pullRing"), NEED = 350;
function updateCount() {
  $("#stCount").textContent = knit.holds.length;
  $("#dropCount").textContent = `${knit.drops} slipped`;
  $("#tension").textContent = tensionWord(knit.holds);
}
function press() {
  if (knit.down || $("#rs2").hidden) return;
  knit.down = performance.now();
  if (!knit.start) { knit.start = Date.now(); knit.timer = setInterval(() => { const s = Math.floor((Date.now() - knit.start) / 1000); $("#rowTime").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }, 500); }
  const tick = () => {
    if (!knit.down) return;
    const p = clamp((performance.now() - knit.down) / NEED, 0, 1);
    ring.style.strokeDashoffset = 276.5 * (1 - p);
    pull.classList.toggle("ready", p >= 1);
    knit.raf = requestAnimationFrame(tick);
  };
  tick();
}
function release() {
  if (!knit.down) return;
  const held = performance.now() - knit.down;
  knit.down = 0; cancelAnimationFrame(knit.raf);
  ring.style.strokeDashoffset = 276.5; pull.classList.remove("ready");
  if (held >= NEED) knit.holds.push(Math.min(held, 2000));
  else knit.drops++;
  updateCount(); drawRow();
  if (knit.holds.length >= 48) { clearInterval(knit.timer); steps(3); $("#witness").focus(); }
}
pull.addEventListener("pointerdown", e => { e.preventDefault(); pull.setPointerCapture(e.pointerId); press(); });
pull.addEventListener("pointerup", release);
pull.addEventListener("pointercancel", release);
pull.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(); } });
pull.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); release(); } });
$("#castOff").addEventListener("click", () => {
  const rows = mine().filter(r => r.date !== TODAY);
  rows.push({ date: TODAY, yarn: pick, line: $("#dayLine").value.trim() || "no words today", holds: knit.holds.map(Math.round), drops: knit.drops,
    mins: Math.max(1, Math.round((Date.now() - knit.start) / 60000)), witness: $("#witness").value.trim() });
  store.set("dw_rows", rows);
  drawBlanket(); showDone();
  setTimeout(() => $("#blanket").scrollIntoView({ behavior: reduced ? "auto" : "smooth" }), 400);
});
function showDone() {
  const r = mine().find(x => x.date === TODAY);
  if (!r) return false;
  steps(4);
  $("#doneLine").textContent = `${yarn(r.yarn).k}, “${r.line}”, ${r.holds.length} stitches, ${r.drops} slipped, ${r.witness ? "witnessed by " + r.witness : "nobody saw it"}. It's the last row on the blanket, marked with a dot.`;
  $("#tension").textContent = tensionWord(r.holds);
  drawRow({ ...r });
  return true;
}
$("#frog").addEventListener("click", () => {
  store.set("dw_rows", mine().filter(r => r.date !== TODAY));
  knit.holds = []; knit.drops = 0; pick = null; $$(".yarn").forEach(x => x.setAttribute("aria-checked", "false"));
  $("#rowTime").textContent = "0:00"; drawBlanket(); drawRow(); steps(1);
});

/* =========================================================
   THE INSPECTION TABLE
   tells: x, y as fractions of the image, r as a fraction of its width
========================================================= */
const SUBS = [
  { key: "sleep", img: "img/sleep_pattern.webp", title: "My weekly sleep pattern", from: "Ines K., by post", claim: "quilted and appliquéd, 41 hours, a week of my own sleep",
    tells: [
      { x: .13, y: .57, r: .07, t: "The axis label says QUALITY twice. You stitch a word letter by letter. You'd notice." },
      { x: .40, y: .46, r: .12, t: "The threads cross the bars but never land on a value. Nothing anchors them." },
      { x: .83, y: .62, r: .10, t: "Two series of beads, but the legend's thread colours don't match the beads." }
    ],
    circle: "6 generated · 3 printed · 4 can't tell",
    verdict: "in", reg: "Entered, tagged AI-assisted. Ines came to circle with the sketchbook. The layout was traced from a generated mockup and she said so before anyone asked. Then she stitched a row of the next week in front of us. June witnessed it." },
  { key: "plant", img: "img/plant_growth.webp", title: "Plant growth & stress chart", from: "a member's cousin, by email", claim: "pieced denim and linen, hand quilted, 60 hours",
    tells: [
      { x: .09, y: .53, r: .08, t: "The label reads \"PERFORMANCE INEX\". The D is missing from a word someone supposedly embroidered." },
      { x: .52, y: .64, r: .12, t: "The wavy couching passes over every bar with no tacking stitch where it crosses a seam." },
      { x: .53, y: .81, r: .07, t: "The axis says stress and gives no scale, no units, nothing to read off." },
      { x: .45, y: .87, r: .09, t: "A performance scale of beads with no values. Decoration shaped like data." }
    ],
    circle: "11 generated · 1 printed · 2 can't tell",
    verdict: "out", reg: "Not entered. The cousin was invited to circle twice and didn't come. No witness, no entry. We'd still like to meet them." },
  { key: "micro", img: "img/microplastic.webp", title: "Microplastic accumulation", from: "river-walk group, dropped off", claim: "beads and melted plastic on organza, made from our own river samples",
    tells: [
      { x: .26, y: .77, r: .08, t: "Heuvy glass beads. And the key lists Cower and Deests, which aren't anything." },
      { x: .84, y: .77, r: .09, t: "Plastic source is listed twice with two different thread colours." },
      { x: .22, y: .72, r: .09, t: "The title repeats inside the legend, as if the layout forgot it already had one." },
      { x: .27, y: .30, r: .13, t: "No sample log, no dates, no sites. A sampling project would have those." }
    ],
    circle: "8 generated · 4 printed · 1 can't tell",
    verdict: "out", reg: "Not entered. The river-walk group exists and their samples are real. This piece isn't made from them. They're bringing the jars to circle next month and starting over." },
  { key: "global", img: "img/global_textile.webp", title: "Global CO₂ emissions", from: "unsigned, by post", claim: "scrap fabric, cord and ceramic beads, 1850 to 2020",
    tells: [
      { x: .12, y: .12, r: .08, t: "\"THE FIRST AID\" is stitched around a ring and means nothing here." },
      { x: .86, y: .76, r: .11, t: "The key-code lists elurope, naim and eurcority." },
      { x: .21, y: .40, r: .08, t: "The printed chart underneath has an axis label in letters that don't form words." },
      { x: .60, y: .34, r: .13, t: "Nine key codes and no bead carries any of them. Bead size follows nothing." }
    ],
    circle: "12 generated · 0 printed · 1 can't tell",
    verdict: "out", reg: "Not entered. Unsigned, so there's nobody to ask. It's pinned to the corkboard by the door as a teaching piece. People keep finding new things on it." }
];
const votes = store.get("dw_votes", {});
let cur = SUBS[0];
const subsEl = $("#subs");
function renderSubs() {
  subsEl.replaceChildren();
  SUBS.forEach(s => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; if (s === cur) b.setAttribute("aria-current", "true");
    const v = votes[s.key];
    b.innerHTML = `<img alt="" src="${s.img}"><span>${esc(s.title)}<span class="st ${v?.vote ? s.verdict : ""}">${v?.vote ? (s.verdict === "in" ? "entered" : "not entered") : "awaiting your look"}</span></span>`;
    b.addEventListener("click", () => { cur = s; renderSubs(); renderBench(); });
    li.appendChild(b); subsEl.appendChild(li);
  });
}
const piece = $("#piece"), pimg = $("#pieceImg"), pins = $("#pins"), loupe = $("#loupe");
const ZOOM = 2.6;
function renderBench() {
  const v = votes[cur.key] || { pins: [], vote: null };
  pimg.src = cur.img; pimg.alt = `${cur.title}, submitted to the register`;
  loupe.style.backgroundImage = `url(${cur.img})`;
  $("#claim").innerHTML = `<b>${esc(cur.title)}</b>from: ${esc(cur.from)}<br>claimed: ${esc(cur.claim)}`;
  pins.replaceChildren();
  piece.classList.toggle("revealed", !!v.vote);
  const asp = () => pimg.naturalHeight / pimg.naturalWidth || 1;
  v.pins.forEach((p, i) => {
    const d = document.createElement("span"); d.className = "pin"; d.textContent = i + 1;
    d.style.left = p.x * 100 + "%"; d.style.top = p.y * 100 + "%";
    if (v.vote && cur.tells.some(t => Math.hypot(p.x - t.x, (p.y - t.y) * asp()) < t.r * 1.25)) d.classList.add("hit");
    pins.appendChild(d);
  });
  $$("#vote button").forEach(b => { b.disabled = !!v.vote; b.setAttribute("aria-pressed", b.dataset.v === v.vote); });
  const f = $("#finding");
  if (!v.vote) { f.innerHTML = `<p class="small">${v.pins.length ? `${v.pins.length} pinned. ` : ""}click the piece to pin what looks off (up to five), click a pin to take it out.</p>`; return; }
  cur.tells.forEach((t, i) => {
    const c = document.createElement("span"); c.className = "tell";
    c.style.left = t.x * 100 + "%"; c.style.top = t.y * 100 + "%";
    c.style.width = t.r * 200 + "%"; c.style.aspectRatio = "1";
    c.innerHTML = `<span>${String.fromCharCode(97 + i)}</span>`;
    pins.appendChild(c);
  });
  const hits = cur.tells.filter(t => v.pins.some(p => Math.hypot(p.x - t.x, (p.y - t.y) * asp()) < t.r * 1.25)).length;
  const VL = { hand: "stitched by hand", print: "printed on cloth", gen: "generated", unsure: "can't tell" };
  f.innerHTML = `<p class="score">you voted <b>${VL[v.vote]}</b> · you pinned ${hits} of the ${cur.tells.length} things the committee circled · circle vote: ${esc(cur.circle)}</p>
    <ol type="a">${cur.tells.map(t => `<li>${esc(t.t)}</li>`).join("")}</ol>
    <div class="reg ${cur.verdict}"><b>${cur.verdict === "in" ? "register: entered" : "register: not entered"}</b>${esc(cur.reg)}</div>`;
}
piece.addEventListener("pointermove", e => {
  const r = piece.getBoundingClientRect(), ir = pimg.getBoundingClientRect();
  const fx = (e.clientX - ir.left) / ir.width, fy = (e.clientY - ir.top) / ir.height;
  const L = loupe.offsetWidth;
  loupe.style.left = (e.clientX - r.left - L / 2) + "px"; loupe.style.top = (e.clientY - r.top - L / 2) + "px";
  loupe.style.backgroundSize = `${ir.width * ZOOM}px ${ir.height * ZOOM}px`;
  loupe.style.backgroundPosition = `${-(fx * ir.width * ZOOM - L / 2)}px ${-(fy * ir.height * ZOOM - L / 2)}px`;
});
piece.addEventListener("click", e => {
  const v = votes[cur.key] || (votes[cur.key] = { pins: [], vote: null });
  if (v.vote) return;
  const ir = pimg.getBoundingClientRect();
  const pin = e.target.closest(".pin");
  if (pin) { v.pins.splice(+pin.textContent - 1, 1); }
  else {
    if (v.pins.length >= 5) { $("#finding").innerHTML = `<p class="small">five pins is the limit. take one out first.</p>`; return; }
    v.pins.push({ x: clamp((e.clientX - ir.left) / ir.width, 0, 1), y: clamp((e.clientY - ir.top) / ir.height, 0, 1) });
  }
  store.set("dw_votes", votes); renderBench();
});
$$("#vote button").forEach(b => b.addEventListener("click", () => {
  const v = votes[cur.key] || (votes[cur.key] = { pins: [], vote: null });
  v.vote = b.dataset.v; store.set("dw_votes", votes); renderSubs(); renderBench();
}));
pimg.addEventListener("load", () => { if (votes[cur.key]?.vote) renderBench(); });

/* =========================================================
   LETTERS
========================================================= */
const LETTERS = [
  ["To whoever left the half-finished temperature blanket in the lost and found: it's March 2038 to August 2039 and then it stops. We've kept it on the shelf. If you want to finish it, the yarn is in the bag with it. If you can't, that's all right too.", "the Tuesday circle"],
  ["I tried one of the apps that knits a chart for you on a machine and mails it. It arrived in four days and it was perfect. I put it in a drawer. I don't know why I'm telling you, except that I came back.", "Bex"],
  ["Bird blanket, day 212. A row for every morning I heard the wren. There are gaps where I was away. I'm leaving the gaps in.", "Saara L."],
  ["Reminder that circle is not a class. Nobody has to be good at this. Bring tea.", "June, for the committee"]
];
function renderLetters() {
  const box = $("#lettersBox"); box.replaceChildren();
  [...store.get("dw_letters", []).map(l => [...l, true]), ...LETTERS].forEach(([t, s, m]) => {
    const d = document.createElement("div"); d.className = "letter" + (m ? " mine" : "");
    d.innerHTML = `<p></p><p class="sig"></p>`;
    d.querySelector("p").textContent = t; d.querySelector(".sig").textContent = s;
    box.appendChild(d);
  });
}
$("#letterForm").addEventListener("submit", e => {
  e.preventDefault();
  const l = store.get("dw_letters", []);
  l.unshift([$("#letterText").value.trim(), $("#letterSig").value.trim()]);
  store.set("dw_letters", l.slice(0, 10)); e.target.reset(); renderLetters();
});

/* ---------- start ---------- */
drawBlanket(); drawRow(); renderSubs(); renderBench(); renderLetters();
if (!showDone()) steps(1);
})();
