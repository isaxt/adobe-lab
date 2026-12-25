/* BRUTALISM_ELECTRONICS // NODE_04
   A small Web Audio modular synth. Nothing sounds until you patch it.
   Each cable is a GainNode between a source and a destination, so pulling
   a cable is just disconnecting that one gain. Consumer mode builds a
   good patch for you and puts a lid over it. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* =========================================================
   AUDIO GRAPH
========================================================= */
let ac = null, M = null;

function buildAudio() {
  ac = new (window.AudioContext || window.webkitAudioContext)();
  const vco = ac.createOscillator();
  vco.type = "sawtooth"; vco.frequency.value = +$("#vcoFreq").value;
  const lfo = ac.createOscillator();
  lfo.type = "sine"; lfo.frequency.value = +$("#lfoRate").value;

  const noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const noise = ac.createBufferSource(); noise.buffer = noiseBuf; noise.loop = true;
  const noiseOut = ac.createGain(); noiseOut.gain.value = 0.5; noise.connect(noiseOut);

  const vcf = ac.createBiquadFilter(); vcf.type = "lowpass";
  vcf.frequency.value = +$("#vcfCut").value; vcf.Q.value = +$("#vcfRes").value;

  const vca = ac.createGain(); vca.gain.value = +$("#vcaLvl").value;

  const dlyIn = ac.createGain();
  const dly = ac.createDelay(1.5); dly.delayTime.value = +$("#dlyTime").value;
  const fb = ac.createGain(); fb.gain.value = +$("#dlyFb").value;
  const dlyOut = ac.createGain();
  dlyIn.connect(dlyOut); dlyIn.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(dlyOut);

  const outIn = ac.createGain();
  const vol = ac.createGain(); vol.gain.value = +$("#outVol").value * 0.35;
  const comp = ac.createDynamicsCompressor();     // keeps experiments from getting painful
  comp.threshold.value = -18; comp.ratio.value = 8;
  const analyser = ac.createAnalyser(); analyser.fftSize = 2048;
  outIn.connect(vol); vol.connect(comp); comp.connect(analyser); analyser.connect(ac.destination);

  vco.start(); lfo.start(); noise.start();

  M = { vco, lfo, noiseOut, vcf, vca, dlyIn, dlyOut, fb, dly, outIn, vol, analyser };
}

// jack id -> what it connects to. `depth` scales CV so a ±1 signal does something useful.
const JACKS = {
  "vco.out":   { out: () => M.vco },
  "noise.out": { out: () => M.noiseOut },
  "lfo.out":   { out: () => M.lfo },
  "vcf.out":   { out: () => M.vcf },
  "vca.out":   { out: () => M.vca },
  "dly.out":   { out: () => M.dlyOut },
  "vco.fm":    { in: () => M.vco.frequency, depth: 60, cv: true },
  "vcf.in":    { in: () => M.vcf },
  "vcf.cv":    { in: () => M.vcf.frequency, depth: 1200, cv: true },
  "vca.in":    { in: () => M.vca },
  "vca.cv":    { in: () => M.vca.gain, depth: 0.5, cv: true },
  "dly.in":    { in: () => M.dlyIn },
  "out.in":    { in: () => M.outIn }
};
const NAMES = { "vco.out": "VCO", "noise.out": "NOISE", "lfo.out": "LFO", "vcf.out": "VCF", "vca.out": "VCA", "dly.out": "DELAY",
  "vco.fm": "VCO FM", "vcf.in": "VCF IN", "vcf.cv": "VCF CUTOFF", "vca.in": "VCA IN", "vca.cv": "VCA LEVEL", "dly.in": "DELAY IN", "out.in": "OUT" };

/* =========================================================
   CABLES
========================================================= */
const rack = $("#rack");
const svg = $("#cables");
const readout = $("#readout");
const COLORS = ["#cc1100", "#ede9e1", "#ff6a00", "#111111", "#c9c6bf", "#ff2200"];
let cables = [];     // {from, to, gain, color, path}
let ghost = null, dragFrom = null;
let powered = false;
let sealed = false;

function jackEl(id) { return $(`.jack[data-jack="${id}"]`); }
function center(el) {
  const r = el.getBoundingClientRect(), rr = rack.getBoundingClientRect();
  return { x: r.left - rr.left + r.width / 2, y: r.top - rr.top + r.height / 2 };
}
function sagPath(a, b) {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const sag = Math.min(140, 30 + dist * 0.35);
  return `M${a.x},${a.y} C${a.x},${a.y + sag} ${b.x},${b.y + sag} ${b.x},${b.y}`;
}
function svgEl(tag, attrs) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  return e;
}

function redrawCables() {
  svg.setAttribute("viewBox", `0 0 ${rack.clientWidth} ${rack.clientHeight}`);
  cables.forEach(c => {
    const a = center(jackEl(c.from)), b = center(jackEl(c.to));
    c.path.setAttribute("d", sagPath(a, b));
    c.plugs.forEach((p, i) => { const q = i ? b : a; p.setAttribute("cx", q.x); p.setAttribute("cy", q.y); });
  });
}

function connect(from, to, color) {
  if (cables.some(c => c.from === from && c.to === to)) return;
  const color2 = color || COLORS[cables.length % COLORS.length];
  const path = svgEl("path", { stroke: color2 });
  const plugs = [svgEl("circle", { r: 7, fill: color2, stroke: "#000", "stroke-width": 2 }), svgEl("circle", { r: 7, fill: color2, stroke: "#000", "stroke-width": 2 })];
  svg.append(path, ...plugs);
  const c = { from, to, color: color2, path, plugs, gain: null };
  path.addEventListener("click", () => unplug(c));
  path.addEventListener("pointerdown", e => e.stopPropagation());
  cables.push(c);
  wire(c);
  redrawCables();
  updateSheet();
  return c;
}

function wire(c) {
  if (!M || c.gain) return;
  const src = JACKS[c.from].out(), dst = JACKS[c.to];
  c.gain = ac.createGain();
  c.gain.gain.value = dst.cv ? dst.depth : 1;
  src.connect(c.gain);
  c.gain.connect(dst.in());
}

function unplug(c) {
  if (c.gain) { try { c.gain.disconnect(); } catch {} }
  c.path.remove(); c.plugs.forEach(p => p.remove());
  cables = cables.filter(x => x !== c);
  updateSheet();
}

function updateSheet() {
  const ol = $("#patchList");
  ol.replaceChildren();
  if (!cables.length) ol.innerHTML = '<li class="muted">no cables yet</li>';
  if (sealed) {
    ol.innerHTML = '<li class="muted">PROPRIETARY PATCH. CONTENTS NOT DISCLOSED.</li>';
    $("#cableCount").textContent = "?? cables";
    return;
  }
  cables.forEach(c => {
    const li = document.createElement("li");
    li.textContent = `${NAMES[c.from]} → ${NAMES[c.to]}`;
    li.style.borderLeft = `6px solid ${c.color}`;
    li.style.paddingLeft = "6px";
    ol.appendChild(li);
  });
  $("#cableCount").textContent = `${cables.length} cable${cables.length === 1 ? "" : "s"}`;
  explain();
}

// tell the player what their patch is doing, in plain words
function explain() {
  if (sealed) return;
  if (!powered) { readout.textContent = "POWER IS OFF. FLIP THE ROCKER, THEN PATCH."; return; }
  const reaches = new Set(["out.in"]);
  let grew = true;
  const feeds = { "vcf.out": ["vcf.in"], "vca.out": ["vca.in"], "dly.out": ["dly.in"] };
  // walk backwards from OUT to see which sources actually reach the speaker
  const audible = new Set();
  while (grew) {
    grew = false;
    cables.forEach(c => {
      if (reaches.has(c.to) && !audible.has(c.from)) {
        audible.add(c.from); grew = true;
        (feeds[c.from] || []).forEach(j => reaches.add(j));
      }
    });
  }
  const srcs = ["vco.out", "noise.out", "lfo.out"].filter(s => audible.has(s));
  if (!cables.length) readout.textContent = "POWERED. SILENT. NOTHING IS CONNECTED, SO NOTHING HAPPENS. DRAG FROM VCO OUT TO OUT IN.";
  else if (!srcs.length) readout.textContent = "CABLES IN, BUT NO SOUND SOURCE REACHES THE OUT JACK YET. FOLLOW THE SIGNAL.";
  else {
    const mods = cables.filter(c => JACKS[c.to].cv).map(c => `${NAMES[c.from]} moving ${NAMES[c.to]}`);
    readout.textContent = `YOU'RE HEARING ${srcs.map(s => NAMES[s]).join(" + ")}${audible.has("vcf.out") ? " THROUGH THE FILTER" : ""}${audible.has("dly.out") ? " WITH ECHO" : ""}.` + (mods.length ? ` ${mods.join(", ")}.` : " TRY PATCHING THE LFO INTO A CV JACK.");
  }
}

/* drag to patch: from any jack to a compatible one */
rack.addEventListener("pointerdown", e => {
  const j = e.target.closest(".jack");
  if (!j || sealed) return;
  e.preventDefault();
  dragFrom = j.dataset.jack;
  j.classList.add("armed");
  const isOut = !!JACKS[dragFrom].out;
  $$(".jack").forEach(x => { if (!!JACKS[x.dataset.jack].out !== isOut) x.classList.add("compatible"); });
  ghost = svgEl("path", { class: "ghost", stroke: "#ff2200" });
  svg.appendChild(ghost);
  rack.setPointerCapture(e.pointerId);
});
rack.addEventListener("pointermove", e => {
  if (!ghost) return;
  const rr = rack.getBoundingClientRect();
  ghost.setAttribute("d", sagPath(center(jackEl(dragFrom)), { x: e.clientX - rr.left, y: e.clientY - rr.top }));
});
rack.addEventListener("pointerup", e => {
  if (!ghost) return;
  ghost.remove(); ghost = null;
  $$(".jack").forEach(x => x.classList.remove("armed", "compatible"));
  const target = document.elementFromPoint(e.clientX, e.clientY)?.closest(".jack");
  if (target && target.dataset.jack !== dragFrom) {
    const a = dragFrom, b = target.dataset.jack;
    const from = JACKS[a].out ? a : b, to = JACKS[a].out ? b : a;
    if (JACKS[from].out && JACKS[to].in) connect(from, to);
    else readout.textContent = "OUTPUT TO INPUT ONLY. RED JACKS SEND, WHITE JACKS RECEIVE.";
  }
  dragFrom = null;
});
addEventListener("resize", redrawCables);

/* =========================================================
   CONTROLS
========================================================= */
$("#power").addEventListener("click", async () => {
  powered = !powered;
  $("#power").setAttribute("aria-pressed", powered);
  $("#powerLed").classList.toggle("on", powered);
  if (powered) {
    if (!ac) { buildAudio(); cables.forEach(wire); }
    await ac.resume();
  } else if (ac) {
    await ac.suspend();
  }
  explain();
});

const knob = (id, fn) => $(id).addEventListener("input", e => { if (M) fn(+e.target.value); });
knob("#vcoFreq", v => M.vco.frequency.setTargetAtTime(v, ac.currentTime, 0.02));
knob("#lfoRate", v => M.lfo.frequency.setTargetAtTime(v, ac.currentTime, 0.05));
knob("#vcfCut", v => M.vcf.frequency.setTargetAtTime(v, ac.currentTime, 0.02));
knob("#vcfRes", v => M.vcf.Q.setTargetAtTime(v, ac.currentTime, 0.02));
knob("#vcaLvl", v => M.vca.gain.setTargetAtTime(v, ac.currentTime, 0.02));
knob("#dlyTime", v => M.dly.delayTime.setTargetAtTime(v, ac.currentTime, 0.05));
knob("#dlyFb", v => M.fb.gain.setTargetAtTime(v, ac.currentTime, 0.05));
knob("#outVol", v => M.vol.gain.setTargetAtTime(v * 0.35, ac.currentTime, 0.02));
$("#lfoRate").addEventListener("input", e => $("#lfoLed").style.animationDuration = (1 / e.target.value) + "s");
$$(".wave-sel button").forEach(b => b.addEventListener("click", () => {
  $$(".wave-sel button").forEach(x => x.classList.toggle("on", x === b));
  if (M) M.vco.type = b.dataset.w;
}));

$("#clearBtn").addEventListener("click", () => { [...cables].forEach(unplug); });

/* consumer mode: same sound, no access */
const lid = $("#lid");
const sealBtn = $("#sealBtn");
sealBtn.addEventListener("click", async () => {
  sealed = !sealed;
  if (sealed) {
    [...cables].forEach(unplug);
    if (!powered) $("#power").click();
    [["vco.out", "vcf.in"], ["vcf.out", "vca.in"], ["vca.out", "dly.in"], ["dly.out", "out.in"], ["lfo.out", "vcf.cv"]].forEach(([a, b]) => connect(a, b, "#d8dade"));
    lid.classList.add("on");
    updateSheet();
    sealBtn.textContent = "VOID WARRANTY (OPEN IT)";
    readout.textContent = "CONSUMER MODE. IT SOUNDS GOOD. YOU CAN'T SEE WHY AND YOU CAN'T CHANGE IT.";
  } else {
    lid.classList.remove("on");
    updateSheet();
    sealBtn.textContent = "CONSUMER MODE (SEALED)";
    readout.textContent = "LID OFF. THERE'S THE PATCH THAT WAS UNDER IT. PULL A CABLE AND HEAR WHAT IT WAS DOING.";
  }
});

/* =========================================================
   SCOPE
========================================================= */
const scope = $("#scope"), sc = scope.getContext("2d");
const buf = new Uint8Array(2048);
function drawScope() {
  const W = scope.width, H = scope.height;
  sc.fillStyle = "#050a05"; sc.fillRect(0, 0, W, H);
  sc.strokeStyle = "rgba(60,255,106,.12)"; sc.lineWidth = 1;
  for (let x = 0; x <= W; x += W / 10) { sc.beginPath(); sc.moveTo(x, 0); sc.lineTo(x, H); sc.stroke(); }
  for (let y = 0; y <= H; y += H / 6) { sc.beginPath(); sc.moveTo(0, y); sc.lineTo(W, y); sc.stroke(); }
  sc.strokeStyle = "#3cff6a"; sc.lineWidth = 2; sc.shadowColor = "#3cff6a"; sc.shadowBlur = 6;
  sc.beginPath();
  if (M && powered) {
    M.analyser.getByteTimeDomainData(buf);
    // crude trigger: start at a rising zero crossing so the trace holds still
    let start = 0;
    for (let i = 1; i < 1024; i++) if (buf[i - 1] < 128 && buf[i] >= 128) { start = i; break; }
    for (let i = 0; i < W; i++) {
      const v = buf[start + Math.floor(i * 1000 / W)] / 128 - 1;
      const y = H / 2 - v * H * 0.42;
      i ? sc.lineTo(i, y) : sc.moveTo(i, y);
    }
  } else { sc.moveTo(0, H / 2); sc.lineTo(W, H / 2); }
  sc.stroke(); sc.shadowBlur = 0;
  requestAnimationFrame(drawScope);
}
requestAnimationFrame(drawScope);

/* =========================================================
   THE PATCH BOOK
   a sheet stores its cables and its knob positions, and who made it
========================================================= */
const KNOBS = ["vcoFreq", "lfoRate", "vcfCut", "vcfRes", "vcaLvl", "dlyTime", "dlyFb"];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SEED_SHEETS = [
  { id: "s1", name: "FIRST LIGHT", who: "ozzy", date: "2038-02-11", why: "the patch we teach. one oscillator, one door.", wave: "sawtooth",
    cables: [["vco.out", "vca.in"], ["vca.out", "out.in"]], k: { vcoFreq: 110, vcaLvl: .7 } },
  { id: "s2", name: "WET CONCRETE", who: "R. Adeyemi", date: "2039-10-03", why: "rain on the skylight, slowed down", wave: "sawtooth",
    cables: [["noise.out", "vcf.in"], ["vcf.out", "vca.in"], ["vca.out", "dly.in"], ["dly.out", "out.in"], ["lfo.out", "vcf.cv"]], k: { vcfCut: 600, vcfRes: 14, lfoRate: .4, dlyTime: .62, dlyFb: .7, vcaLvl: .6 } },
  { id: "s3", name: "WASHER SPIN CYCLE", who: "nell", date: "2040-06-19", why: "the laundromat upstairs, minute 34", wave: "square",
    cables: [["vco.out", "vcf.in"], ["lfo.out", "vco.fm"], ["vcf.out", "vca.in"], ["vca.out", "out.in"]], k: { vcoFreq: 70, lfoRate: 6.5, vcfCut: 1400, vcfRes: 4 } },
  { id: "s4", name: "TEARDOWN 0412", who: "kit", date: "2041-04-12", why: "what the sealed speaker would sound like if it confessed", wave: "triangle",
    cables: [["vco.out", "dly.in"], ["dly.out", "vcf.in"], ["vcf.out", "vca.in"], ["lfo.out", "vca.cv"], ["vca.out", "out.in"]], k: { vcoFreq: 330, dlyTime: .18, dlyFb: .8, vcfCut: 2200, lfoRate: 2.2 } },
  { id: "s5", name: "GROUND LOOP", who: "anon (signed it anyway)", date: "2041-01-08", why: "a mistake we liked. the hum is the point", wave: "sine",
    cables: [["vco.out", "vca.in"], ["noise.out", "vca.cv"], ["vca.out", "out.in"]], k: { vcoFreq: 60, vcaLvl: .4 } }
];
let book = store.get("ne_book", null) || SEED_SHEETS.map(x => x.id);
const mySheets = () => store.get("ne_mine", []);
const sheetById = id => SEED_SHEETS.find(x => x.id === id) || mySheets().find(x => x.id === id);
const LIMIT = 12;
let pendingFile = null;

async function loadSheet(sh) {
  if (sealed) sealBtn.click();
  if (!powered) $("#power").click();
  [...cables].forEach(unplug);
  $$(".wave-sel button").forEach(b => { if (b.dataset.w === sh.wave) b.click(); });
  Object.entries(sh.k || {}).forEach(([id, v]) => { const el = $("#" + id); el.value = v; el.dispatchEvent(new Event("input")); });
  sh.cables.forEach(([a, b]) => connect(a, b));
  updateSheet();
  readout.textContent = `LOADED "${sh.name}" BY ${sh.who.toUpperCase()}. IT'S YOURS NOW. PULL SOMETHING OUT.`;
  $("#synth").scrollIntoView({ behavior: "smooth" });
}
function renderBook() {
  const ol = $("#sheets"); ol.replaceChildren();
  book.map(sheetById).filter(Boolean).forEach((sh, i) => {
    const li = document.createElement("li");
    li.className = "psheet" + (sh.mine ? " mine" : "");
    li.innerHTML = `<div class="ps-top"><span>SHEET ${String(i + 1).padStart(2, "0")}</span><span>${esc(sh.date)}</span></div>
      <h3>${esc(sh.name)}</h3><p class="ps-who">patched by ${esc(sh.who)}</p><p class="ps-why">“${esc(sh.why)}”</p>
      <ul>${sh.cables.map(([a, b]) => `<li>${esc(NAMES[a])} → ${esc(NAMES[b])}</li>`).join("")}</ul>
      <div class="ps-btns"><button type="button" class="btn" data-load>LOAD INTO RACK</button></div>`;
    li.querySelector("[data-load]").addEventListener("click", () => loadSheet(sh));
    if (pendingFile) {
      const pull = document.createElement("button"); pull.type = "button"; pull.className = "btn red"; pull.textContent = "PULL THIS ONE OUT";
      pull.addEventListener("click", () => {
        const reason = $("#pullWhy").value;
        if (!reason.trim()) { $("#ffOut").textContent = "WRITE WHY IT COMES OUT FIRST. IT GOES IN THE BOX UNDER THE BENCH WITH YOUR REASON."; $("#pullWhy").focus(); return; }
        const pulled = store.get("ne_pulled", []); pulled.unshift({ name: sh.name, who: sh.who, reason: reason.trim() }); store.set("ne_pulled", pulled.slice(0, 20));
        book = book.filter(id => id !== sh.id); const f = pendingFile; pendingFile = null; $("#pullLbl").hidden = true; $("#pullWhy").value = ""; fileNow(f);
      });
      li.querySelector(".ps-btns").appendChild(pull);
    }
    ol.appendChild(li);
  });
  const pulled = store.get("ne_pulled", []);
  if (pulled.length) {
    const li = document.createElement("li"); li.className = "psheet box";
    li.innerHTML = `<div class="ps-top"><span>THE BOX UNDER THE BENCH</span></div><ul>${pulled.map(p => `<li>${esc(p.name)} (${esc(p.who)}): ${esc(p.reason)}</li>`).join("")}</ul>`;
    ol.appendChild(li);
  }
}
function fileNow(sh) {
  const mine = mySheets(); mine.push(sh); store.set("ne_mine", mine);
  book.push(sh.id); store.set("ne_book", book);
  $("#ffOut").textContent = `FILED AS SHEET ${String(book.length).padStart(2, "0")}. SOMEONE WILL LOAD IT ON THURSDAY AND RUIN IT. THAT'S THE IDEA.`;
  $("#fileForm").reset(); renderBook();
}
$("#fileForm").addEventListener("submit", e => {
  e.preventDefault();
  const out = $("#ffOut");
  if (sealed) { out.textContent = "THE LID IS ON. YOU CAN'T FILE A PATCH YOU CAN'T SEE."; return; }
  if (cables.length < 2) { out.textContent = "THAT'S NOT A PATCH YET. AT LEAST TWO CABLES, AND SOMETHING HAS TO REACH OUT."; return; }
  if (!cables.some(c => c.to === "out.in")) { out.textContent = "NOTHING REACHES THE OUTPUT. FILE IT WHEN IT MAKES A SOUND."; return; }
  const k = {}; KNOBS.forEach(id => k[id] = +$("#" + id).value);
  const sh = { id: "m" + Date.now(), mine: true, name: $("#pName").value.trim().toUpperCase(), who: $("#pWho").value.trim(), why: $("#pWhy").value.trim(),
    date: (() => { const d = new Date(); d.setFullYear(d.getFullYear() + 15); return d.toISOString().slice(0, 10); })(),
    wave: $(".wave-sel button.on").dataset.w, cables: cables.map(c => [c.from, c.to]), k };
  if (book.length >= LIMIT) {
    pendingFile = sh;
    out.textContent = "THE BINDER IS FULL. SAY WHY SOMETHING SHOULD COME OUT, THEN PULL THAT SHEET.";
    $("#pullLbl").hidden = false;
    renderBook(); $("#sheets").scrollIntoView({ behavior: "smooth" }); return;
  }
  fileNow(sh);
});

/* =========================================================
   REPAIR THURSDAY
========================================================= */
const WALL = [
  ["system_core", "2039 generative speaker. 14 screws, 3 of them fake."],
  ["component_deconstruction", "Sealed appliance, after the lid came off."],
  ["phase_1", "Voltage check before opening anything with a battery."],
  ["chaos_bay", "The patch bay before the first gig."],
  ["system_back", "Back of the rack. The front is for the audience."],
  ["schema", "The building with its wiring drawn over it."]
];
const wall = $("#wall");
WALL.forEach(([f, cap], i) => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "photo"; b.style.setProperty("--r", `${[-3, 2, -1.5, 3, -2.5, 1][i]}deg`);
  b.innerHTML = `<img src="img/${f}.webp" alt=""><span></span>`;
  b.querySelector("img").alt = cap; b.querySelector("span").textContent = cap;
  b.addEventListener("click", () => {
    $("#lbImg").src = `img/${f}.webp`; $("#lbImg").alt = cap; $("#lbCap").textContent = cap;
    $("#lightbox").hidden = false; $("#lbClose").focus();
  });
  wall.appendChild(b);
});
const LOG = [
  ["2041-04-10", "SONA one speaker", "glue, no screws. a second board that phones home every 40s. cut the trace.", "kit"],
  ["2041-04-10", "school's music tablet", "battery swollen. replaced with a 2-cell pack from the bin.", "R. Adeyemi"],
  ["2041-04-03", "generative baby monitor", "would not play recorded audio, only 'calming generated ambience'. reflashed.", "nell"],
  ["2041-03-27", "1998 cassette deck", "belt. it's always the belt.", "ozzy"],
  ["2041-03-27", "smart lamp", "lid opened, nothing inside but a radio and a promise. gave it a switch.", "anon"],
  ["2041-03-20", "someone's grandfather's organ", "two dead keys, one cold joint. he played it for us after.", "kit"]
];
$("#logBody").innerHTML = LOG.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("");
const thu = new Date(); thu.setFullYear(thu.getFullYear() + 15); thu.setDate(thu.getDate() + ((4 - thu.getDay() + 7) % 7));
$("#thu").textContent = thu.toISOString().slice(0, 10);
const SIGNED = [["ozzy", "solder, the good flux"], ["nell", "a tape loop that won't stop"], ["Wei", "my dad's radio, first time here"]];
function renderSign() {
  const me = store.get("ne_sign", null);
  $("#signList").innerHTML = [...SIGNED, ...(me ? [[me.n, me.w, 1]] : [])].map(([n, w, m]) => `<li${m ? ' class="you"' : ""}><b>${esc(n)}</b> ${esc(w)}</li>`).join("");
  if (me) $("#signin").hidden = true;
}
$("#signin").addEventListener("submit", e => { e.preventDefault(); store.set("ne_sign", { n: $("#sName").value.trim(), w: $("#sWhat").value.trim() }); renderSign(); });

const close = () => $("#lightbox").hidden = true;
$("#lbClose").addEventListener("click", close);
$("#lightbox").addEventListener("click", e => { if (e.target.id === "lightbox") close(); });
addEventListener("keydown", e => { if (e.key === "Escape") close(); });

renderBook(); renderSign();
updateSheet();
})();
