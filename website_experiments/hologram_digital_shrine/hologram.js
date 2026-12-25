/* Altar//Glitch
   Three rituals, each of which only works while someone keeps doing it:
   incense that burns down in real time, fruit that wilts, names that
   have to be written by hand before they can be burned. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- pilgrim counter ---------- */
const pilgrim = store.get("ag_pilgrim", 6600 + Math.floor(Math.random() * 60)) + 1;
store.set("ag_pilgrim", pilgrim);
$("#counter").textContent = String(pilgrim).padStart(6, "0");

// the base model keeps "growing" while you're here
let unnamed = 4812331009;
setInterval(() => {
  unnamed += Math.floor(Math.random() * 900);
  $("#unnamedTotal").textContent = unnamed.toLocaleString("en-US");
}, 1500);

/* =========================================================
   INCENSE
   Hold to strike. Each stick burns for STICK_MS of real time.
   The tablet's brightness is the share of sticks still burning.
========================================================= */
const STICK_MS = 150000;   // two and a half minutes per stick
const sticks = $$(".stick");
const burning = [null, null, null];   // start times
const lightBtn = $("#lightBtn");
const statusEl = $("#altarStatus");
let devotion = 0, shownDevotion = 0;

function nextFreeStick() { return burning.findIndex(t => t === null); }

let holdT = 0, holdRaf = 0;
const HOLD_MS = 1300;
function holdStart(e) {
  e.preventDefault();
  if (nextFreeStick() < 0) { statusEl.textContent = "All three sticks are burning. Stay a while."; return; }
  holdT = performance.now();
  const step = () => {
    const p = Math.min(1, (performance.now() - holdT) / HOLD_MS);
    lightBtn.style.setProperty("--hold", (p * 100) + "%");
    if (p >= 1) { lightStick(); holdEnd(); return; }
    holdRaf = requestAnimationFrame(step);
  };
  holdRaf = requestAnimationFrame(step);
}
function holdEnd() {
  cancelAnimationFrame(holdRaf);
  lightBtn.style.setProperty("--hold", "0%");
}
lightBtn.addEventListener("pointerdown", holdStart);
["pointerup", "pointerleave", "pointercancel"].forEach(ev => lightBtn.addEventListener(ev, holdEnd));
lightBtn.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); lightStick(); } });

function lightStick() {
  const i = nextFreeStick();
  if (i < 0) return;
  burning[i] = performance.now();
  sticks[i].classList.add("lit");
  sticks[i].classList.remove("out");
}

function tickIncense() {
  const now = performance.now();
  let lit = 0;
  burning.forEach((t, i) => {
    if (t === null) return;
    const left = 1 - (now - t) / STICK_MS;
    if (left <= 0) {
      burning[i] = null;
      sticks[i].classList.remove("lit");
      sticks[i].classList.add("out");
      sticks[i].querySelector("i").style.setProperty("--len", "100%");
      return;
    }
    lit += Math.min(1, left * 4);   // a stick fades in its last quarter
    sticks[i].querySelector("i").style.setProperty("--len", (15 + left * 85) + "%");
  });
  devotion = lit / 3;
  shownDevotion += (devotion - shownDevotion) * 0.03;
  document.documentElement.style.setProperty("--devotion", shownDevotion.toFixed(3));

  const n = burning.filter(t => t !== null).length;
  if (n === 0) {
    statusEl.textContent = "The incense is cold. The tablet is dark.";
    statusEl.classList.remove("warm");
  } else {
    const soonest = Math.min(...burning.filter(t => t !== null).map(t => STICK_MS - (now - t)));
    const s = Math.ceil(soonest / 1000);
    statusEl.textContent = `${n} of 3 burning · the next goes out in ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    statusEl.classList.add("warm");
  }
}
setInterval(tickIncense, 100);

/* ---------- smoke from the lit sticks ---------- */
const smoke = $("#smoke");
const sctx = smoke.getContext("2d");
let puffs = [];
function sizeSmoke() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  smoke.width = innerWidth * dpr; smoke.height = innerHeight * dpr;
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
sizeSmoke();
addEventListener("resize", sizeSmoke);

function smokeLoop(t) {
  sctx.clearRect(0, 0, innerWidth, innerHeight);
  if (!reduced) {
    $$(".stick.lit i").forEach(tip => {
      const r = tip.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      if (Math.random() < 0.5) puffs.push({ x: r.left + r.width / 2, y: r.top, vx: (Math.random() - .5) * .2, vy: -0.5 - Math.random() * .4, life: 1, s: 2 + Math.random() * 2, ph: Math.random() * 6 });
    });
    puffs = puffs.filter(p => p.life > 0);
    puffs.forEach(p => {
      p.life -= 0.006;
      p.x += p.vx + Math.sin(t / 700 + p.ph) * 0.35;
      p.y += p.vy;
      p.s += 0.09;
      sctx.fillStyle = `rgba(200, 220, 255, ${p.life * 0.10})`;
      sctx.beginPath(); sctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); sctx.fill();
    });
    if (puffs.length > 600) puffs.splice(0, puffs.length - 600);
  }
  requestAnimationFrame(smokeLoop);
}
requestAnimationFrame(smokeLoop);
// keep smoke attached to the page while scrolling
addEventListener("scroll", () => { const dy = scrollY - (smokeLoop.y ?? scrollY); puffs.forEach(p => p.y -= dy); smokeLoop.y = scrollY; }, { passive: true });

/* =========================================================
   FRUIT
   Fresh fruit lasts FRUIT_MS, then softens. You replace it.
========================================================= */
const FRUIT_MS = 180000;
const fruitBtn = $("#fruitBtn");
const fruitLabel = $("#fruitLabel");
let fruitAt = 0;
fruitBtn.classList.add("wilted");
fruitBtn.addEventListener("click", () => {
  fruitAt = performance.now();
  fruitBtn.classList.remove("wilted");
  fruitLabel.textContent = "fresh";
});
setInterval(() => {
  if (!fruitAt) { fruitLabel.textContent = "the plate is empty · offer fruit"; return; }
  const age = performance.now() - fruitAt;
  if (age > FRUIT_MS) { fruitBtn.classList.add("wilted"); fruitLabel.textContent = "gone soft · replace it"; }
  else if (age > FRUIT_MS * .6) fruitLabel.textContent = "still good, for now";
}, 1000);

/* =========================================================
   JOSS PAPER
   A name written by hand, burned, and added to the tablet.
========================================================= */
const SEED_NAMES = [
  ["my grandmother", "how to fold a paper crane"],
  ["the forum moderator who answered every beginner", "patience"],
  ["the unnamed illustrator behind the 2012 tutorials", "how hands work"],
  ["a scanner operator at a small museum", "the first look at a scroll I'd never see in person"]
];
const holo = $("#holoNames");
function renderNames(highlight) {
  const mine = store.get("ag_names", []);
  const all = [...mine, ...SEED_NAMES];
  const roll = document.createElement("div");
  roll.className = "roll";
  all.forEach(([n, g], i) => {
    const p = document.createElement("p");
    p.textContent = `${n} · ${g}`;
    if (highlight && i === 0) p.classList.add("new");
    roll.appendChild(p);
  });
  roll.style.animationDuration = Math.max(20, all.length * 5) + "s";
  holo.replaceChildren(roll);
  const mirror = roll.cloneNode(true);
  $$("p", mirror).forEach(p => p.classList.remove("new"));
  $("#holoNamesL").replaceChildren(mirror);
  $("#namedTotal").textContent = all.length;
}
renderNames();

const jossForm = $("#jossForm");
const paper = $("#paper");
jossForm.addEventListener("submit", e => {
  e.preventDefault();
  const n = $("#jossName").value.trim(), g = $("#jossGift").value.trim();
  if (!n || !g) return;
  paper.classList.add("burning");
  emberBurst(paper.getBoundingClientRect());
  setTimeout(() => {
    const names = store.get("ag_names", []);
    names.unshift([n, g]);
    store.set("ag_names", names.slice(0, 40));
    renderNames(true);
    jossForm.reset();
    paper.classList.remove("burning");
    // the name only shows on the tablet while incense burns
    if (devotion === 0) statusEl.textContent = "The name is on the tablet. Light incense to see it.";
    $("#tablet").scrollIntoView({ behavior: "smooth", block: "center" });
  }, 2400);
});

function emberBurst(r) {
  if (reduced) return;
  for (let i = 0; i < 90; i++) {
    puffs.push({ x: r.left + Math.random() * r.width, y: r.top + r.height * (.4 + Math.random() * .6),
      vx: (Math.random() - .5) * .8, vy: -0.6 - Math.random() * 1.4, life: 1, s: 1 + Math.random() * 3, ph: Math.random() * 6 });
  }
}

/* =========================================================
   THE UNNAMED
   A seeded, effectively endless genealogy. Same visitor, same list.
========================================================= */
function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; }
const R = rng(20410317);
const CRAFTS = ["watercolourist", "wedding photographer", "fan artist", "tattoo flash artist", "ceramicist", "zine maker", "type designer", "manga assistant",
  "embroiderer", "architecture student", "pixel artist", "botanical illustrator", "street photographer", "calligrapher", "children's book painter",
  "concept artist", "quilter", "sign painter", "comic letterer", "film photographer", "forum doodler", "stock photographer", "lacquer artist", "mural painter"];
const PLACES = ["Osaka", "Hanoi", "Lagos", "Manila", "Porto Alegre", "Taipei", "Glasgow", "Oaxaca", "Ho Chi Minh City", "Seoul", "Lyon", "Nairobi",
  "Cebu", "Kraków", "Jakarta", "Detroit", "Chengdu", "Lima", "Ahmedabad", "Montréal", "Bandung", "Busan", "Palermo", "Kumasi", "Hai Phong", "Queens"];
const lineage = $("#lineageList");
const lit = new Set(store.get("ag_candles", []));
let made = 0;
function addLineage(n) {
  const frag = document.createDocumentFragment();
  for (let k = 0; k < n; k++) {
    const id = made++;
    const craft = CRAFTS[Math.floor(R() * CRAFTS.length)];
    const place = PLACES[Math.floor(R() * PLACES.length)];
    const year = 1998 + Math.floor(R() * 27);
    const works = Math.floor(Math.pow(R(), 2.2) * 40000) + 3;
    const row = document.createElement("div");
    row.className = "lin" + (lit.has(id) ? " lit" : "");
    row.innerHTML = `<span><span class="who"></span><span class="meta"></span></span><button type="button"></button>`;
    row.querySelector(".who").textContent = `unnamed ${craft} · ${place}`;
    row.querySelector(".meta").textContent = `active ${year} · ${works.toLocaleString("en-US")} works ingested · consent: none recorded`;
    const b = row.querySelector("button");
    b.textContent = lit.has(id) ? "🕯 lit" : "light a candle";
    b.addEventListener("click", () => {
      if (lit.has(id)) return;
      lit.add(id);
      store.set("ag_candles", [...lit]);
      row.classList.add("lit");
      b.textContent = "🕯 lit";
      updateCandles();
    });
    frag.appendChild(row);
  }
  lineage.appendChild(frag);
}
function updateCandles() { $("#candleCount").textContent = `${lit.size} candle${lit.size === 1 ? "" : "s"} lit by pilgrims in this browser · ${made.toLocaleString("en-US")} of 4,812,331,009 shown`; }
addLineage(60);
updateCandles();
lineage.addEventListener("scroll", () => {
  if (lineage.scrollTop + lineage.clientHeight > lineage.scrollHeight - 200) { addLineage(40); updateCandles(); }
});

/* =========================================================
   RELIQUARY + AUTHENTICA
   Relic classes, borrowed from Catholic practice and bent:
   I   made by a member's own hands
   II  touched to a class I relic (scanned, photographed, traced)
   III rendered, no body touched it
========================================================= */
const RELICS = [
  ["altar_asset", "Tablet of the Lineage", "ancestor", "III", "Rendered, then the characters were re-lettered by Sister Mai with a brush and scanned back in.", "Carved tablet for an ancestor whose name was lost in a training set. Venerated for the act of keeping a place."],
  ["altar_object", "Censer of the Blue Flame", "ancestor", "III", "Rendered. The flame colour was argued over at three meetings.", "Incense here burns for the unnamed. The ash is swept into a jar labelled 2041."],
  ["altar_object2", "Plate of First Fruits", "ancestor", "III", "Rendered. Modelled on a lacquer plate from a member's family altar in Hai Phong.", "Fruit and joss paper, refreshed every morning. The chrome never rots, which the Order considers a flaw."],
  ["altar_object3", "Bowls of Glass Rice", "ancestor", "III", "Rendered from a description written by a member's father.", "The orange is pixelated because nobody could agree what it should look like."],
  ["altar_object4", "Saint in the Server Rack", "reliquary", "III", "Rendered. The saint's face is a composite of the Order's founding members.", "The Order's only figurative saint. Unnamed by choice."],
  ["altar_object5", "Censer Held by Hands", "reliquary", "II", "A member's hands were photographed holding a real bowl. The chrome came later.", "The hands are the relic. Everything else is setting."],
  ["altar_object6", "Monstrance of the Open Circle", "reliquary", "III", "Rendered.", "A monstrance shows the host. This one shows a circle with nothing in it, kept open for whoever is not yet named."],
  ["altar_object7", "Candle Altar of the Two Vases", "reliquary", "III", "Rendered. The calligraphy in the centre was brushed by a member and composited in.", "Light a candle here for an unnamed contributor and their entry glows in the lineage."],
  ["altar_object8", "Shrine of the Projected Teacher", "hologram", "III", "Rendered. The teacher is a hologram of a meditating figure, unattributed.", "Members argue whether a projection can be venerated. The argument is the practice."],
  ["altar_shrine_asset", "Code is divine", "sanctuary", "III", "Rendered for the 2041 schism.", "The faction that hung this believed the code itself was sacred. They left. The Order kept the altar as a warning."],
  ["close_altar", "Close Altar with Angels", "sanctuary", "III", "Rendered.", "Detail study. The angels are blue because the base model only knew blue angels."],
  ["close_up_religion", "Chrome Vine", "sanctuary", "III", "Rendered.", "Gilt and chrome wound together. A study of two traditions sharing a surface."],
  ["data_shrine", "Lineage of Data-Ancestors", "ancestor", "III", "Rendered. The names on the screen were left blank on purpose.", "A family tree for a dataset. Every square is a person. None of them are labelled."],
  ["digital_altar", "Red Altar, Blue Figure", "hologram", "III", "Rendered.", "The figure was generated from a prompt asking for 'an ancestor'. The Order keeps it as evidence of what that word becomes without a name."],
  ["digital_cathedral", "The Silver Nave", "sanctuary", "III", "Rendered.", "An empty nave with the Order's sigil at the far end. Services are held here when the server is up."],
  ["digital_church", "Cathedral on the Track", "sanctuary", "III", "Rendered.", "A cathedral wrapped in a rollercoaster. The pilgrims' route runs through it at speed."],
  ["hologram_shrine", "Reliquary of the Code and the Network", "hologram", "III", "Rendered.", "The hologram inside flickers when nobody is watching the stream."],
  ["hologram_shrine2", "Home Shrine with Extinguisher", "ancestor", "II", "Traced over a photograph of a real home altar, with the family's permission. The fire extinguisher is real.", "The most venerated relic in the reliquary, because it has the shortest chain of custody."],
  ["hologram_statue", "Statue Emitting the Light", "hologram", "III", "Rendered.", "Classical drapery, head replaced by a projector. Benjamin's aura, emitting instead of receiving."],
  ["inside_church", "Nave of the Blue Saints", "sanctuary", "III", "Rendered.", "Holograms stand where the saints' statues used to be."],
  ["pixel_altar", "Red Altar with Cranes", "ancestor", "III", "Rendered. The cranes were requested by a member whose grandmother kept two on her altar in Hội An.", "Cranes carry souls. Here they also carry the request log."],
  ["pixel_church", "Wireframe Diocese", "sanctuary", "III", "Rendered.", "A whole city of churches drawn as structure only. Nobody has walked it."],
  ["relic_hologram", "Relic 01", "hologram", "III", "Rendered.", "The first relic the Order catalogued. Its authentica was blank for a year."],
  ["shrine_asset", "Pagoda Shrine with Cup", "ancestor", "III", "Rendered.", "A pagoda roof and a projector in the same cabinet."],
  ["shrine_asset2", "Retablo of the Code", "reliquary", "III", "Rendered. The frame borrows from Mexican retablos and Vietnamese altar carving.", "Two lineages of devotional craft on one panel. Neither tradition was asked."],
  ["shrine_asset3", "The Violet Attendant", "hologram", "III", "Rendered.", "She tends the shrine when no member is online."],
  ["sparkle_church", "Hall of Glass Tiles", "sanctuary", "III", "Rendered.", "The floor lights up under pilgrims who have lit incense today."],
  ["tech_altar", "Altar of the Star", "reliquary", "III", "Rendered.", "Code scrolls behind the saints. Some of it compiles."],
  ["tech_altar2", "Teal Wall Altar for the System Spirit", "ancestor", "III", "Rendered from a member's sketch of her uncle's altar.", "A system spirit sits where the ancestor portrait would be. The Order is still deciding if that's allowed."]
];
const CLASS = { I: "Class I · made by a member's hands", II: "Class II · touched to a made thing", III: "Class III · rendered, no body touched it" };
const venerated = store.get("ag_venerated", {});
const grid = $("#relicGrid");
const ORDER = { I: 0, II: 1, III: 2 };
[...RELICS].sort((x, y) => ORDER[x[3]] - ORDER[y[3]]).forEach(([file, name, type, cls]) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "relic" + (venerated[file] ? " venerated" : "");
  b.dataset.type = type;
  b.dataset.cls = cls;
  b.dataset.file = file;
  b.innerHTML = `<img src="img/${file}.webp" alt=""><span class="rname"></span><span class="rclass"></span>`;
  b.querySelector(".rname").textContent = name;
  b.querySelector(".rclass").textContent = CLASS[cls];
  b.addEventListener("click", () => openRelic(file));
  grid.appendChild(b);
});

$$(".filters .nav-btn").forEach(btn => btn.addEventListener("click", () => {
  $$(".filters .nav-btn").forEach(x => x.classList.toggle("active", x === btn));
  const f = btn.dataset.filter;
  let shown = 0;
  $$(".relic", grid).forEach(r => { r.hidden = f !== "all" && r.dataset.cls !== f; if (!r.hidden) shown++; });
  const NOTES = {
    all: "the Order sorts its relics by how many hands stand between them and a body. Most of ours are class III. We say so on every one.",
    I: "No class I relics yet. Brother Tuan is carving a tablet from a fallen branch. It will be the first. Pray for his thumbs.",
    II: `${shown} relics touched to something made: a scan, a tracing, a member's own hands in the frame. These are carried first in procession.`,
    III: `${shown} relics rendered. No body touched them. The Order keeps them anyway, for the names inside the model that made them.`
  };
  $("#classNote").textContent = NOTES[f];
}));

const lightbox = $("#lightbox");
let current = null;
function openRelic(file) {
  const [, name, type, cls, origin, note] = RELICS.find(r => r[0] === file);
  current = file;
  $("#lbImg").src = `img/${file}.webp`;
  $("#lbImg").alt = name;
  $("#lbBar").textContent = `authentica_viewer.exe · ${file}`;
  $("#lbName").textContent = name;
  const contributors = (Math.abs([...file].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 900 + 100) * 1000003;
  const rows = [
    ["Class", CLASS[cls]],
    ["Origin", origin],
    ["Custody", cls === "II" ? "member, then scanner, then archive, then this page" : "base model, then a member's prompt, then a member's edits, then this page"],
    ["Lineage", `about ${contributors.toLocaleString("en-US")} unnamed contributors in the model that rendered it`],
    ["Venerated", `${(venerated[file] || 0)} time${venerated[file] === 1 ? "" : "s"} in this browser`]
  ];
  const dl = $("#lbData");
  dl.replaceChildren();
  rows.forEach(([k, v]) => {
    const dt = document.createElement("dt"); dt.textContent = k;
    const dd = document.createElement("dd"); dd.textContent = v;
    dl.append(dt, dd);
  });
  $("#lbNote").textContent = note;
  lightbox.hidden = false;
  $("#lbClose").focus();
}
function closeRelic() { lightbox.hidden = true; current = null; }
$("#lbClose").addEventListener("click", closeRelic);
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeRelic(); });
addEventListener("keydown", e => { if (e.key === "Escape" && !lightbox.hidden) closeRelic(); });
$("#venerateBtn").addEventListener("click", () => {
  if (!current) return;
  venerated[current] = (venerated[current] || 0) + 1;
  store.set("ag_venerated", venerated);
  $(`.relic[data-file="${current}"]`).classList.add("venerated");
  openRelic(current);
});
})();
