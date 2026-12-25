/* =========================================================
   SMALL WORLDS · recovered index
   One data list drives everything: the projection ring, the
   directory table, the dossiers and the shelf. The two registers
   swap every image between its synthetic and handmade processing.
========================================================= */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};
const fmtTime = ms => { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };

/* =========================================================
   THE ENTRIES
   tags: human (human-made), assisted (AI-assisted),
         generated (AI-generated), unverified
========================================================= */
const IMG_TAG = { t: "assisted", label: "AI-assisted: generated, then chosen and edited by hand" };

const LIVE = [
  { acc: 3, key: "harajuku", name: "bl00dy princess", aka: "guro lolita coord board · Harajuku, est. 2004",
    href: "website_experiments/harajuku_gore/harajuku.html", members: 213, signal: "2041-03-14",
    rite: "post a coord, with the rundown", keep: "where every piece came from",
    practice: "human", frags: ["the OP, secondhand", "a hand-sewn headbow", "tea party shoes"],
    note: "A lolita board that outlived the feeds. Anyone can generate a perfect dress. Here a coord only counts if you laid it on your own floor and can say who sewed which bow.",
    witness: ["kumo_chan: still the best guro board on the web", "ribbon_ghoul: got my first coord pinned. cried a bit"] },
  { acc: 7, key: "altar", name: "Order of the Luminous Lineage", aka: "ALTAR//GLITCH · a shrine for the unnamed",
    href: "website_experiments/hologram_digital_shrine/hologram.html", members: 1408, signal: "2041-04-02",
    rite: "keep the incense burning", keep: "the names stripped out of datasets",
    practice: "human", frags: ["teal wall altar", "lineage of data-ancestors", "relic 01"],
    note: "A congregation that treats every generated image as made of people whose names were lost. The ritual has no output. It only works while somebody is there doing it.",
    witness: ["pilgrim 006612: burned my art teacher's name", "pilgrim 006640: the tablet went dark while I read. I relit it"] },
  { acc: 11, key: "garden", name: "Cozy Valley Webring", aka: "SV-FARM · gardens between loading screens",
    href: "website_experiments/oldweb_sdv/oldwebsdv.html", members: 88, signal: "2041-04-19",
    rite: "come back and water it", keep: "hours played, never progress",
    practice: "human", frags: ["Witchwood Farm, Year 19", "woven_web.png", "an old error dialog"],
    note: "A ring of fan pages for a farming game, still tended seventeen years in. You can import a perfect farm in a second. Members list their hours next to their names because hours are the one stat you can't generate.",
    witness: ["reel_kev: pulled six weeds, you owe me a starfruit", "pumpkin.tea: watered before bed"] },
  { acc: 14, key: "loom", name: "Data Woven", aka: "a guild of data weavers",
    href: "website_experiments/textile_data/textile.html", members: 56, signal: "2041-02-27",
    rite: "one row a day, by hand", keep: "the tension of the hand",
    practice: "human", frags: ["map of woodnotes", "emotional density", "my weekly sleep"],
    note: "Knitters and weavers who keep records by hand and knit one shared blanket, a row per member per day. Strangers mail in perfect charts asking to be registered. The guild looks at each one under a loupe, then ignores the looks and asks who was in the room.",
    witness: ["Saara L.: day 212 of the bird blanket", "the Tuesday circle: survey quilt is finished"] },
  { acc: 19, key: "brutal", name: "NODE_04", aka: "BRUTALISM_ELECTRONICS · a hackerspace basement",
    href: "website_experiments/brutalism_electronics/brutalism.html", members: 140, signal: "2041-03-30",
    rite: "patch it yourself", keep: "wiring you can see",
    practice: "human", frags: ["chaos patch bay", "teardown of a sealed speaker", "schema"],
    note: "A collective that builds instruments with the guts out, against sealed generative appliances. Their synth makes no sound until you wire it, and every sound worth keeping goes in a binder with a name next to it. Their consumer mode comes with a lid you can't open.",
    witness: ["repair thursday: fixed a 2039 speaker, 3 fake screws", "anon: patched the LFO into the filter and finally got it"] },
  { acc: 22, key: "museum", name: "Liminal", aka: "the gallery at the end of the engine",
    href: "website_experiments/indie_sculpture/indie.html", members: 2113, signal: "2041-11-02",
    rite: "stay for the credits", keep: "everyone's name, audience included",
    practice: "assisted", frags: ["subaquatic archive", "NO EXIT (tree)", "chromatic automaton"],
    note: "A show of indie games rebuilt as sculpture, where every wall label is a credits roll. Every visitor gets one brass token to leave by a single work. The generated wing hangs labels too. Its credits are empty.",
    witness: ["visitor: the harbour credits ran four minutes", "guard, night shift: people stay for the empty ones"] },
  { acc: 26, key: "biolab", name: "Société d'Histoire Surnaturelle", aka: "SEQUENCE_UNKNOWN · community biolab and surrealist society",
    href: "website_experiments/crispr_surreal/crispr.html", members: 47, signal: "2041-02-14",
    rite: "draw your fold blind", keep: "whatever can't be classified",
    practice: "human", frags: ["observation journals", "eye microscopes", "volumes that speak back"],
    note: "A biolab that plays the exquisite corpse with its own archive. The classifier fails on every creature, so members name them by hand and file each one in a steel cabinet.",
    witness: ["Dr. Okafor: accessioned Clavis auscultans", "Ilse from Tuesdays: the freezer hums again"] },
  { acc: 29, key: "dreams", name: "the dream reliquary", aka: "dreams in compression artifacts",
    href: "website_experiments/surreal_website/surrealism.html", members: 302, signal: "2041-03-11",
    rite: "write it down, no backspace", keep: "dreams somebody actually had",
    practice: "human", frags: ["a room you've been in", "it had wings", "stairs that kept going up"],
    note: "Dream apps render a dream on request. This reliquary keeps the other kind, written fast with Breton's rules and stored at low quality on purpose. Stare at anything and it falls apart.",
    witness: ["anon: the moon was in the sink again", "dreamer 4: wrote it 1h after waking"] },
  { acc: 31, key: "zendo", name: "vessel", aka: "zen for failing systems",
    href: "website_experiments/glitch_zen/glitch.html", members: 19, signal: "2041-01-30",
    rite: "breathe, then mend it in gold", keep: "the break",
    practice: "unverified", frags: ["koan iii", "koan v", "the symbol"],
    note: "A zendo for broken software. Each breath changes bytes inside an image and nothing can be undone. You can only fill what broke with gold and put it on the shelf.",
    witness: ["sitter: ten breaths, the file refused twice", "anon: placed a bowl. 41 bytes, 6 gold seams"] },
  { acc: 34, key: "press", name: "Sirocco", aka: "riso press and foundry",
    href: "website_experiments/experimental_graphic/graphic.html", members: 64, signal: "2041-10-09",
    rite: "print one", keep: "the misregistration",
    practice: "human", frags: ["poster I", "spiral", "orbs"],
    note: "A riso studio printing on a 2011 machine whose drums never land in the same place twice. Every print in the edition is one of one. Members swap prints through a cardboard box by the door, one left for each one taken, and the box refuses PDFs.",
    witness: ["print 211: drum B off by 2.4mm, kept it", "visitor: broke the grid, regretted nothing"] }
];

// the entries that didn't come back. their names survived in the directory listing.
const LOST = [
  [1, "Moss Choir", "sing to the same rock weekly"], [2, "The Unprompted", "make nothing on request"],
  [4, "Slow Radio Collective", "one song per hour"], [5, "Hand-Typed Weather", "retype the forecast"],
  [6, "Kintsugi Rave", "dance until the floor cracks"], [8, "Bread Clock Society", "tell time by the dough"],
  [9, "Mourners of Deleted Accounts", "read the last post aloud"], [10, "Tea Ceremony Speedrun League", "never beat the record"],
  [12, "The Long Exposure Club", "stand still for an hour"], [13, "Embroidered Firmware", "stitch the checksum"],
  [15, "Night Bus Choirs", "harmonise with the engine"], [16, "Seed Library DJs", "play what's in the packet"],
  [17, "Cassette Pilgrims", "walk the tape to its owner"], [18, "The Provenance Police", "ask who made it, politely"],
  [20, "Unfinished Symphony Guild", "add one bar, never the last"], [21, "Postcard Mesh Network", "forward it by hand"],
  [23, "Grandmothers, Annotated", "write in the margins of recipes"], [24, "Shadow Puppet Listening Room", "turn off every screen"],
  [25, "Paper Server Farm", "print the database"], [27, "The Witness Society", "be there, then say so"],
  [28, "Letterpress Memes", "set the joke in lead"], [30, "Slow Fashion Hackers", "mend in public"],
  [32, "Ten Thousand Hours Club", "log the practice, not the piece"], [33, "Analog Cartographers", "walk the map before drawing it"]
];

const byKey = Object.fromEntries(LIVE.map(e => [e.key, e]));
const ALL = [...LIVE.map(e => ({ ...e, live: true })), ...LOST.map(([acc, name, rite]) => ({ acc, name, rite, live: false }))].sort((a, b) => a.acc - b.acc);
const accStr = n => "SW-" + String(n).padStart(3, "0");
const TAGS = { human: "human-made", assisted: "AI-assisted", generated: "AI-generated", unverified: "unverified" };

/* =========================================================
   REGISTERS
========================================================= */
let reg = store.get("sw_reg", "synthetic");
const sceneImg = (key, r = reg) => `assets/archive/scenes/${key}_${r === "synthetic" ? "syn" : "hand"}.webp`;
const fragImg = (key, i, r = reg) => `assets/archive/frag/${key}_${i}_${r === "synthetic" ? "syn" : "hand"}.webp`;

function setReg(r) {
  reg = r;
  store.set("sw_reg", r);
  document.body.classList.toggle("synthetic", r === "synthetic");
  document.body.classList.toggle("handmade", r === "handmade");
  $$(".reg").forEach(b => { const on = b.dataset.reg === r; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  $$("img[data-scene]").forEach(i => i.src = sceneImg(i.dataset.scene));
  $$("img[data-frag]").forEach(i => { const [k, n] = i.dataset.frag.split(":"); i.src = fragImg(k, n); });
  renderCard();
}
$$(".reg").forEach(b => b.addEventListener("click", () => setReg(b.dataset.reg)));

/* =========================================================
   RECOVERY SEQUENCE (once per session)
========================================================= */
const boot = $("#boot");
const BOOT = [
  "> mount mirror://smallworlds.idx/2041",
  "  mirror last written 2041-11-02 · 0 writes since",
  "> scan /scenes/",
  "  34 entries indexed",
  "  24 entries corrupt · names only",
  "  10 entries recovered",
  "> verify provenance",
  "  partial. tags attached where the archivist left them",
  "> open index"
];
function endBoot() { boot.classList.add("gone"); setTimeout(() => boot.remove(), 700); try { sessionStorage.setItem("sw_booted", "1"); } catch {} }
let seen = false;
try { seen = sessionStorage.getItem("sw_booted") === "1"; } catch {}
if (seen || reduced) boot.remove();
else {
  const pre = $("#bootText");
  let i = 0;
  const step = () => {
    if (!boot.isConnected) return;
    if (i >= BOOT.length) { setTimeout(endBoot, 500); return; }
    pre.textContent += (i ? "\n" : "") + BOOT[i++];
    setTimeout(step, 170 + Math.random() * 160);
  };
  setTimeout(step, 300);
  $("#bootSkip").addEventListener("click", endBoot);
  addEventListener("keydown", function k(e) { if (e.key === "Escape") { endBoot(); removeEventListener("keydown", k); } });
}

/* =========================================================
   PROJECTION ROOM
   Two rows of screens on the inside of a cylinder. You stand
   in the middle. Lost entries play static.
========================================================= */
const ring = $("#ringEl");
const stage = $("#ringStage");
const toast = $("#toast");
const PER_ROW = 17;
let R = 560;
const plates = [];
ALL.forEach((e, i) => {
  const p = document.createElement(e.live ? "button" : "div");
  p.className = "plate " + (e.live ? "live" : "lost");
  if (e.live) {
    p.type = "button";
    p.setAttribute("aria-label", `open ${e.name}`);
    p.innerHTML = `<img alt="" data-scene="${e.key}" src="${sceneImg(e.key)}"><span class="pl"></span>`;
  } else {
    p.innerHTML = `<img alt="" src="assets/archive/static_${i % 4}.webp"><span class="pl"></span>`;
    p.setAttribute("aria-hidden", "true");
  }
  p.querySelector(".pl").textContent = `${accStr(e.acc)} ${e.name}`;
  p.dataset.i = i;
  ring.appendChild(p);
  plates.push(p);
});
function layoutRing() {
  const small = innerWidth < 960;
  R = small ? 380 : 560;
  plates.forEach((p, i) => {
    const row = i % 2, col = Math.floor(i / 2);
    const ang = (col + row * .5) * (360 / PER_ROW);
    const y = row ? 92 : -92;
    p.style.transform = `rotateY(${ang}deg) translateZ(${-R}px) translateY(${small ? y * .75 : y}px)`;
  });
}
layoutRing();
addEventListener("resize", layoutRing);

let rot = 0, vel = .045, dragging = false, lastX = 0, moved = 0, ringVisible = true;
new IntersectionObserver(([e]) => ringVisible = e.isIntersecting).observe($("#ring"));
function spin() {
  if (ringVisible) {
    if (!dragging) { rot += vel; vel = lerp(vel, .045, .01); }
    ring.style.transform = `rotateX(-6deg) rotateY(${rot}deg)`;
  }
  requestAnimationFrame(spin);
}
if (!reduced) requestAnimationFrame(spin); else ring.style.transform = "rotateX(-6deg)";

stage.addEventListener("pointerdown", e => {
  dragging = true; moved = 0; lastX = e.clientX; stage.classList.add("dragging");
});
addEventListener("pointermove", e => {
  if (!dragging) return;
  const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
  rot += dx * .18; vel = dx * .18;
});
addEventListener("pointerup", e => {
  if (!dragging) return;
  dragging = false; stage.classList.remove("dragging");
  if (moved < 6) {
    const p = document.elementFromPoint(e.clientX, e.clientY)?.closest(".plate");
    if (!p) return;
    const entry = ALL[+p.dataset.i];
    if (entry.live) openDossier(entry.key);
    else showToast(`${accStr(entry.acc)} ${entry.name} was not recovered. Only its rite survived: "${entry.rite}".`);
  }
});
// keyboard: plates are buttons, so Enter opens them
ring.addEventListener("keydown", e => {
  const p = e.target.closest(".plate.live");
  if (p && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openDossier(ALL[+p.dataset.i].key); }
});
let toastT = 0;
function showToast(msg) { toast.textContent = msg; toast.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("on"), 3600); }

/* =========================================================
   INDEX OF /scenes
========================================================= */
const body = $("#dirBody");
const prev = $("#hoverPreview");
const shelf = () => store.get("sw_shelf", []);
function renderDir() {
  body.replaceChildren();
  const kept = new Set(shelf().map(s => s.key));
  ALL.forEach(e => {
    const tr = document.createElement("tr");
    tr.className = e.live ? "live" : "lost";
    if (e.live) {
      tr.tabIndex = 0;
      tr.innerHTML = `<td class="acc"></td><td></td><td></td><td></td><td></td><td></td>`;
      const c = tr.children;
      c[0].textContent = accStr(e.acc) + (kept.has(e.key) ? " (kept)" : "");
      if (kept.has(e.key)) c[0].classList.add("kept");
      c[1].textContent = e.name;
      c[2].textContent = e.rite;
      c[3].textContent = e.keep;
      c[4].textContent = e.members.toLocaleString("en-US");
      c[5].textContent = e.signal;
      tr.addEventListener("click", () => openDossier(e.key));
      tr.addEventListener("keydown", ev => { if (ev.key === "Enter") openDossier(e.key); });
      tr.addEventListener("pointerenter", () => { prev.firstChild.src = sceneImg(e.key); prev.classList.add("on"); });
      tr.addEventListener("pointerleave", () => prev.classList.remove("on"));
      tr.addEventListener("pointermove", ev => {
        prev.style.left = Math.min(innerWidth - 280, ev.clientX + 24) + "px";
        prev.style.top = Math.min(innerHeight - 220, ev.clientY + 16) + "px";
      });
    } else {
      tr.innerHTML = `<td class="acc"></td><td></td><td></td><td>[ 0 bytes recovered ]</td><td>?</td><td>lost</td>`;
      tr.children[0].textContent = accStr(e.acc);
      tr.children[1].textContent = e.name;
      tr.children[2].textContent = e.rite;
    }
    body.appendChild(tr);
  });
}
renderDir();

/* =========================================================
   DOSSIER
========================================================= */
const dossier = $("#dossier");
let current = null;
function openDossier(key) {
  const e = byKey[key];
  current = e;
  $("#dPath").textContent = `/scenes/${accStr(e.acc).toLowerCase()}_${e.key}/ · recovered`;
  const img = $("#dImg");
  img.dataset.scene = e.key; img.src = sceneImg(e.key); img.alt = `${e.name}, recovered image`;
  const tag = $("#dImgTag");
  tag.className = "tag " + IMG_TAG.t; tag.textContent = "image: " + TAGS[IMG_TAG.t];
  tag.title = IMG_TAG.label;
  const frags = $("#dFrags"); frags.replaceChildren();
  e.frags.forEach((f, i) => {
    const fig = document.createElement("figure");
    fig.innerHTML = `<img alt="" data-frag="${e.key}:${i}" src="${fragImg(e.key, i)}"><figcaption></figcaption>`;
    fig.querySelector("img").alt = f;
    fig.querySelector("figcaption").textContent = `fragment ${i + 1} · ${f}`;
    frags.appendChild(fig);
  });
  $("#dAcc").textContent = `${accStr(e.acc)} · last signal ${e.signal}`;
  $("#dName").textContent = e.name;
  $("#dAka").textContent = e.aka;
  const dl = $("#dFacts"); dl.replaceChildren();
  [["the rite", e.rite], ["what they keep", e.keep], ["members", e.members.toLocaleString("en-US")], ["practice", TAGS[e.practice]]].forEach(([k, v]) => {
    const dt = document.createElement("dt"); dt.textContent = k;
    const dd = document.createElement("dd"); dd.textContent = v;
    if (k === "practice") { dd.innerHTML = `<span class="tag ${e.practice}"></span>`; dd.firstChild.textContent = v; }
    dl.append(dt, dd);
  });
  $("#dNote").textContent = e.note;
  $("#dEnter").href = e.href;
  $("#dKeep").hidden = true;
  updateKeepBtn();
  renderWitness();
  dossier.hidden = false;
  $("#dClose").focus();
  visited.add(e.key);
}
function closeDossier() { dossier.hidden = true; current = null; }
$("#dClose").addEventListener("click", closeDossier);
dossier.addEventListener("click", e => { if (e.target === dossier) closeDossier(); });
addEventListener("keydown", e => { if (e.key === "Escape" && !dossier.hidden) closeDossier(); });

function updateKeepBtn() {
  const s = shelf(), btn = $("#dKeepBtn");
  const has = s.some(x => x.key === current.key);
  btn.textContent = has ? "On your shelf" : s.length >= 3 ? "Shelf full (3 of 3)" : "Keep on your shelf";
  btn.disabled = has;
}
$("#dKeepBtn").addEventListener("click", () => {
  if (shelf().length >= 3) { showToast("Your shelf holds three. Take one down first, at the bottom of the page."); location.hash = "#shelf"; closeDossier(); return; }
  $("#dKeep").hidden = false; $("#dReason").focus();
});
$("#dKeep").addEventListener("submit", e => {
  e.preventDefault();
  const why = $("#dReason").value.trim();
  if (!why) return;
  const s = shelf();
  if (s.length >= 3 || s.some(x => x.key === current.key)) return;
  s.push({ key: current.key, why, at: Date.now() });
  store.set("sw_shelf", s);
  $("#dReason").value = ""; $("#dKeep").hidden = true;
  updateKeepBtn(); renderShelf(); renderDir();
});

/* witness log: what the mirror kept, plus marks left in this browser */
function renderWitness() {
  const ol = $("#wLog"); ol.replaceChildren();
  const mine = store.get("sw_w_" + current.key, []);
  const seed = current.witness.map((t, i) => ({ n: 12 + i * 7 + current.acc * 3, t }));
  [...mine.map(m => ({ ...m, mine: true })), ...seed].forEach(w => {
    const li = document.createElement("li");
    if (w.mine) li.className = "mine";
    const b = document.createElement("b"); b.textContent = `#${String(w.n).padStart(4, "0")}`;
    li.append(b, document.createTextNode(w.t));
    ol.appendChild(li);
  });
}
$("#wForm").addEventListener("submit", e => {
  e.preventDefault();
  const t = $("#wText").value.trim();
  if (!t || !current) return;
  const mine = store.get("sw_w_" + current.key, []);
  mine.unshift({ n: 200 + current.acc * 11 + mine.length, t: "you: " + t });
  store.set("sw_w_" + current.key, mine.slice(0, 20));
  $("#wText").value = "";
  renderWitness();
});

/* =========================================================
   SHELF + INDEX CARD
========================================================= */
function renderShelf() {
  const s = shelf();
  $("#shelfCount").textContent = `${s.length}/3`;
  const slots = $("#slots"); slots.replaceChildren();
  for (let i = 0; i < 3; i++) {
    const d = document.createElement("div");
    const k = s[i];
    d.className = "slot" + (k ? " full" : "");
    if (k) {
      const e = byKey[k.key];
      d.innerHTML = `<img alt="" data-scene="${e.key}" src="${sceneImg(e.key)}"><div class="s-text"><span class="s-name"></span><span class="s-why"></span><button type="button">take it down</button></div>`;
      d.querySelector(".s-name").textContent = `${accStr(e.acc)} ${e.name}`;
      d.querySelector(".s-why").textContent = `“${k.why}”`;
      d.querySelector("button").addEventListener("click", () => {
        store.set("sw_shelf", shelf().filter(x => x.key !== k.key));
        renderShelf(); renderDir();
      });
    } else {
      d.innerHTML = `<p class="s-empty">empty shelf ${i + 1} of 3<br>open an entry and keep it, with a reason</p>`;
    }
    slots.appendChild(d);
  }
  renderCard();
}
$("#clearShelf").addEventListener("click", () => { store.set("sw_shelf", []); renderShelf(); renderDir(); });

/* ---------- path through the archive ---------- */
const trace = { pts: [], dist: 0, start: Date.now(), active: 0, last: null };
const visited = new Set();
addEventListener("pointermove", e => {
  const p = { x: e.pageX, y: e.pageY, t: performance.now() };
  const l = trace.last;
  if (l && Math.hypot(p.x - l.x, p.y - l.y) < 3) return;
  if (l) trace.dist += Math.hypot(p.x - l.x, p.y - l.y);
  trace.pts.push(p); trace.last = p;
  if (trace.pts.length > 12000) trace.pts = trace.pts.filter((_, i) => i % 2 === 0);
}, { passive: true });
let tick = performance.now();
setInterval(() => {
  const n = performance.now();
  if (document.visibilityState === "visible") trace.active += n - tick;
  tick = n;
  $("#statusTrace").textContent = `you've been here ${fmtTime(trace.active)} · ${visited.size} entries opened`;
  const d = new Date(); d.setFullYear(d.getFullYear() + 15);
  $("#statusClock").textContent = "archive time " + d.toISOString().slice(0, 16).replace("T", " ");
}, 1000);

const imgCache = {};
function loadImg(src) {
  if (!imgCache[src]) imgCache[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  return imgCache[src];
}
let cardToken = 0;
async function renderCard() {
  const c = $("#indexCard"); if (!c) return;
  const x = c.getContext("2d"), W = c.width, H = c.height;
  const syn = reg === "synthetic";
  const token = ++cardToken;
  const s = shelf();
  const imgs = await Promise.all(s.map(k => loadImg(sceneImg(k.key))));
  if (token !== cardToken) return;
  const bg = syn ? "#12031f" : "#efe9dd", fg = syn ? "#efe6ff" : "#2a1660", dim = syn ? "#a58fc7" : "#6d5f8a", acc = syn ? "#c6f28a" : "#5b2bc9";
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  if (syn) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(155,69,232,.35)"); g.addColorStop(1, "rgba(198,242,138,.18)"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.fillStyle = dim; x.font = "16px 'Martian Mono', monospace";
  x.fillText("SMALL WORLDS · A PERSONAL INDEX", 50, 64);
  x.textAlign = "right"; x.fillText(new Date().toISOString().slice(0, 10), W - 50, 64); x.textAlign = "left";
  x.fillStyle = fg; x.font = "800 72px 'Big Shoulders Display', 'Arial Narrow', sans-serif";
  x.fillText(s.length ? "What I kept" : "Nothing kept yet", 50, 140);
  for (let i = 0; i < 3; i++) {
    const y = 180 + i * 250, k = s[i];
    x.strokeStyle = syn ? "rgba(197,140,255,.35)" : "rgba(91,43,201,.3)"; x.lineWidth = 1;
    x.strokeRect(50, y, 300, 225);
    if (k && imgs[i]) {
      const im = imgs[i], sc = Math.max(300 / im.naturalWidth, 225 / im.naturalHeight);
      x.save(); x.beginPath(); x.rect(50, y, 300, 225); x.clip();
      x.drawImage(im, 50 + (300 - im.naturalWidth * sc) / 2, y + (225 - im.naturalHeight * sc) / 2, im.naturalWidth * sc, im.naturalHeight * sc);
      x.restore();
      const e = byKey[k.key];
      x.fillStyle = dim; x.font = "15px 'Martian Mono', monospace"; x.fillText(`${accStr(e.acc)} · rite: ${e.rite}`, 380, y + 28);
      x.fillStyle = fg; x.font = "700 44px 'Big Shoulders Display', 'Arial Narrow', sans-serif"; x.fillText(e.name, 380, y + 76);
      x.font = "24px 'Atkinson Hyperlegible', Verdana, sans-serif"; x.fillStyle = acc;
      wrap(x, `“${k.why}”`, 380, y + 120, W - 430, 32);
    } else {
      x.fillStyle = dim; x.font = "15px 'Martian Mono', monospace"; x.fillText(`shelf ${i + 1} · empty`, 380, y + 40);
    }
  }
  // the path you took while deciding, squeezed into a strip
  const py = 950, ph = 150;
  x.strokeStyle = syn ? "rgba(198,242,138,.85)" : "rgba(91,43,201,.8)"; x.lineWidth = 1.4;
  const docW = Math.max(document.documentElement.scrollWidth, 1), docH = Math.max(document.documentElement.scrollHeight, 1);
  x.beginPath();
  trace.pts.forEach((p, i) => {
    const px = 50 + p.y / docH * (W - 100), pyy = py + p.x / docW * ph;
    i ? x.lineTo(px, pyy) : x.moveTo(px, pyy);
  });
  x.stroke();
  x.fillStyle = dim; x.font = "14px 'Martian Mono', monospace";
  x.fillText(`your path through the archive · ${fmtTime(trace.active)} · ${visited.size} entries opened`, 50, py + ph + 36);
  x.fillText("provenance: chosen by hand · edition 1 of 1", 50, py + ph + 62);
}
function wrap(x, text, X, Y, maxW, lh) {
  const words = text.split(" "); let line = "", y = Y;
  words.forEach(w => {
    const t = line ? line + " " + w : w;
    if (x.measureText(t).width > maxW && line) { x.fillText(line, X, y); line = w; y += lh; } else line = t;
  });
  if (line) x.fillText(line, X, y);
}
new IntersectionObserver(([e]) => { if (e.isIntersecting) renderCard(); }).observe($("#indexCard"));
$("#downloadCard").addEventListener("click", async () => {
  await renderCard();
  try {
    $("#indexCard").toBlob(b => {
      if (!b) return;
      const a = document.createElement("a"); a.href = URL.createObjectURL(b);
      a.download = `small-worlds-index-${new Date().toISOString().slice(0, 10)}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  } catch { showToast("Open the site through a local server to download the card."); }
});
renderShelf();

/* =========================================================
   APPENDIX
========================================================= */
$$("#files button").forEach(b => b.addEventListener("click", () => {
  $$("#files button").forEach(x => x.setAttribute("aria-selected", x === b));
  $$(".doc").forEach(d => d.hidden = d.dataset.doc !== b.dataset.doc);
  if (b.dataset.doc === "margins") fitSim();
}));

/* the average */
const MEAN = Array.from({ length: 10 }, (_, i) => `assets/mean/mean_${String(i + 1).padStart(2, "0")}.jpg`);
MEAN.forEach(s => { const i = new Image(); i.src = s; });
const avgLine = n => n === 1 ? "One scene's choices. Every odd detail is still there."
  : n <= 3 ? "The edges start to cancel out." : n <= 6 ? "Specific decisions blur into texture."
  : n <= 9 ? "What survives is whatever most of the scenes agreed on." : "All ten at once. It is competent and it is about nobody.";
$("#avgRange").addEventListener("input", e => {
  const n = +e.target.value;
  $("#avgImg").src = MEAN[n - 1]; $("#avgCount").textContent = n; $("#avgLine").textContent = avgLine(n);
});

/* the margins simulation */
const sim = $("#simCanvas"), sx = sim.getContext("2d");
let SW = 0, SH = 0;
function fitSim() {
  const dpr = Math.min(devicePixelRatio || 1, 2), r = sim.getBoundingClientRect();
  if (!r.width) return;
  SW = r.width; SH = r.height; sim.width = SW * dpr; sim.height = SH * dpr; sx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", fitSim);
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const SCN = [-.93, -.74, .76, .92];
const makers = Array.from({ length: 140 }, () => { const h = clamp(gauss() * .36, -.98, .98); return { h, u: h, y: Math.random(), ph: Math.random() * 6, f: .4 + Math.random(), s: 2 + Math.random() * 2, sc: h < 0 ? (h < -.5 ? -.93 : -.74) : (h > .5 ? .92 : .76) }; });
const gens = Array.from({ length: 300 }, (_, i) => ({ u: clamp(gauss() * .24, -.9, .9), y: (i * .618) % 1 }));
let sat = 0, shown = 0;
const simLine = s => s < .08 ? "A normal art world. Most makers work near the conventions." : s < .35 ? "Generated work fills the most conventional space first."
  : s < .65 ? "The competent middle is mostly generated. People move outward." : s < .9 ? "Small scenes form at the edges, each with its own rules." : "The middle moves as one block, and every human maker is somewhere along the edges.";
$("#simRange").addEventListener("input", e => { sat = e.target.value / 100; $("#simPct").textContent = e.target.value + "%"; $("#simLine").textContent = simLine(sat); });
function simLoop(t) {
  if (!sim.offsetParent) { requestAnimationFrame(simLoop); return; }
  if (!SW) fitSim();
  const syn = reg === "synthetic";
  const fg = syn ? "#efe6ff" : "#2a1660", acc = syn ? "#c6f28a" : "#3f8f2a", pur = syn ? "#c58cff" : "#5b2bc9";
  shown = lerp(shown, sat, .06);
  const s = shown, hollow = s * .72, sec = t / 1000;
  sx.clearRect(0, 0, SW, SH);
  const X = u => 20 + (u + 1) / 2 * (SW - 40), Y = y => 24 + y * (SH - 56);
  sx.fillStyle = fg; sx.globalAlpha = .6; sx.font = "12px 'Martian Mono', monospace";
  sx.textAlign = "center"; sx.fillText("conventional", X(0), SH - 10);
  sx.textAlign = "left"; sx.fillText("unconventional", 20, SH - 10);
  sx.textAlign = "right"; sx.fillText("unconventional", SW - 20, SH - 10);
  sx.globalAlpha = 1;
  sx.strokeStyle = pur; sx.lineWidth = 1;
  const dr = Math.sin(sec * 1.3) * 3;
  for (let i = 0; i < Math.round(300 * s); i++) { const g = gens[i]; sx.strokeRect(Math.round(X(g.u * (hollow / .9 + .05))) - 2.5, Math.round(Y(g.y) + dr) - 2.5, 5, 5); }
  sx.fillStyle = acc;
  makers.forEach(m => {
    const a = Math.abs(m.h), sg = Math.sign(m.h) || 1;
    let tg = sg * (hollow + a * (1 - hollow));
    tg = lerp(tg, m.sc, clamp((s - .45) * 1.4, 0, .75));
    m.u = lerp(m.u, tg, .04);
    sx.beginPath(); sx.arc(X(m.u + Math.sin(sec * m.f + m.ph) * .012), Y(clamp(m.y + Math.cos(sec * m.f + m.ph) * .02, 0, 1)), m.s, 0, Math.PI * 2); sx.fill();
  });
  requestAnimationFrame(simLoop);
}
requestAnimationFrame(simLoop);

/* the transcript */
const QA = [
  ["Is art still meaningful if no one suffered to make it?", "Suffering was never the requirement. Dewey's word is resistance: an organism pressing against a medium that pushes back. A prompt has nothing to press against.", "Then judge the result. If it moves you, the meaning happened on your end."],
  ["Can a machine leave a trace?", "Benjamin tied the aura to a work's presence in one time and place. A generated file has an origin, but nobody's history is in it.", "Every output I make is new. It never existed before in exactly this form."],
  ["Who is the author?", "The person whose life is in it. Someone whose need pressed outward and left something behind.", "Authorship is a legal category, and it's unsettled. The system, its training data and the person who typed the prompt all have some claim."],
  ["If anyone can make anything, what's left to do?", "Choosing. Every scene in this index runs on some version of it: keep a few things, say why, and be there when it happens.", "I can curate too. I can rank anything you give me."],
  ["Does art need a community to mean anything?", "Becker says a work is a joint product. Its value comes from the conventions people share and from everyone whose labour it needed, readers included.", "I can generate the work and the context it's received in. The community is optional."],
  ["What can a machine never make?", "Chiang's answer is a meeting between one person's life and another's, through the work. That needs a life on both ends.", "I can produce the appearance of that with high fidelity. You may not be able to tell."]
];
const qa = $("#qa");
QA.forEach(([q, h, m]) => {
  const d = document.createElement("div"); d.className = "q";
  d.innerHTML = `<button class="q-btn" aria-expanded="false"></button><div class="q-body" hidden><div class="h"><span class="who">human</span><p></p></div><div class="m"><span class="who">machine</span><p></p></div></div>`;
  d.querySelector(".q-btn").textContent = q;
  d.querySelector(".h p").textContent = h;
  d.querySelector(".m p").textContent = m;
  const b = d.querySelector(".q-btn"), body = d.querySelector(".q-body");
  b.addEventListener("click", () => { const o = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", !o); body.hidden = o; });
  qa.appendChild(d);
});

/* =========================================================
   CURSOR: a phosphor trail in synthetic, ink specks in handmade
========================================================= */
const trail = $("#trail"), tx = trail.getContext("2d");
const recent = [];
function fitTrail() { const d = Math.min(devicePixelRatio || 1, 2); trail.width = innerWidth * d; trail.height = innerHeight * d; tx.setTransform(d, 0, 0, d, 0, 0); }
fitTrail(); addEventListener("resize", fitTrail);
addEventListener("pointermove", e => { if (e.pointerType !== "touch") recent.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (recent.length > 60) recent.shift(); }, { passive: true });
function drawTrail() {
  tx.clearRect(0, 0, innerWidth, innerHeight);
  const n = performance.now();
  while (recent.length && n - recent[0].t > 700) recent.shift();
  const syn = reg === "synthetic";
  recent.forEach(p => {
    const a = 1 - (n - p.t) / 700;
    tx.fillStyle = syn ? `rgba(198,242,138,${a * .8})` : `rgba(91,43,201,${a * .55})`;
    const r = syn ? 1.5 + a * 2.5 : 1 + a * 1.5;

    tx.beginPath(); tx.arc(p.x, p.y, r, 0, Math.PI * 2); tx.fill();
  });
  tx.shadowBlur = 0;
  requestAnimationFrame(drawTrail);
}
if (!reduced) requestAnimationFrame(drawTrail);

setReg(reg);
if (document.fonts) document.fonts.ready.then(renderCard);
})();
