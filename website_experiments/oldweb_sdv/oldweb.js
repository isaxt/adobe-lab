/* SV-FARM, 2041
   A garden that grows in real time, but only while the soil is wet.
   Growth is stored with timestamps, so it keeps going between visits
   as long as you watered it before you left. Weeds come back when
   nobody visits. Tending is the content. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const now = () => Date.now();
const MIN = 60000, DAY = 86400000;

/* ---------- visits + time away ---------- */
const firstVisit = store.get("svf_first", now());
store.set("svf_first", firstVisit);
const lastVisit = store.get("svf_last", null);
store.set("svf_last", now());
const visits = store.get("svf_visits", 31336) + 1;
store.set("svf_visits", visits);
$("#visitors").textContent = String(visits).padStart(7, "0");
const awayDays = lastVisit ? Math.floor((now() - lastVisit) / DAY) : 0;
$("#awayDays").textContent = lastVisit ? awayDays : "first visit!!";

/* =========================================================
   PIXEL SPRITES
   10x10 maps drawn once to tiny canvases. Hand-placed pixels,
   on purpose.
========================================================= */
const PAL = { g: "#5fbf3a", d: "#2e7d22", b: "#5a3a1c", h: "#ffffff", y: "#ffd83d", o: "#f0a020", k: "#1d3d14" };
const MAPS = {
  seed:   ["..........","..........","..........","..........","..........","..........","...b..b...",".....b....","..b....b..",".........."],
  sprout: ["..........","..........","..........","..........","..........","....g.....","...gdg....","....d.....","....d.....",".........."],
  leaf:   ["..........","..........","..........","...g..g...","..gdg.gdg.","...gdgd...","....dd....","....d.....","....d.....",".........."],
  flower: ["..........","....c.....","...chc....","...gcg.g..","..gdgdgdg.","...gdgd...","....dd....","....d.....","....d.....",".........."],
  parsnip:["...g.g....","..gdgdg...","...gdg....","....g.....","...ccc....","...chc....","...ccc....","....cc....","....c.....",".........."],
  strawberry:["..g...g...",".gdg.gdg..","..gdgdg...",".cc.d.cc..","chcc.chcc.",".ccc..ccc.","..c....c..","....d.....","....d.....",".........."],
  blueberry:["..gg.gg...",".gdggdgg..",".cc.gd.cc.","chc.dgchc.",".cc.d..cc.","..gdcc.g..","..gchc.d..","...cc.d...","....dd....",".........."],
  starfruit:["....c.....","....c.....","...chc....","cccchcccc.",".cchhhcc..","..ccccc...","..cc.cc...",".cc...cc..","....d.....","....d....."],
  ancient:["...gdg....","..g.d.g...",".cc.d.cc..","chcc.chcc.","cccc.cccc.",".cc.c.cc..","...chc....","...ccc....","....c.....",".........."],
  weed:   ["..........","...g......","..gdg..g..","...dg.gdg.","..g.dgd...",".gdg.d.g..","..dgdddg..","...ddkd...","..kk.k.k..",".........."]
};
const CROPS = {
  parsnip:    { name: "parsnip",       color: "#f2e6c0", ms: 2 * MIN,  gold: 35 },
  strawberry: { name: "strawberry",    color: "#e8333a", ms: 5 * MIN,  gold: 120 },
  blueberry:  { name: "blueberry",     color: "#3a5fe8", ms: 8 * MIN,  gold: 150 },
  starfruit:  { name: "starfruit",     color: "#ffd83d", ms: 15 * MIN, gold: 750 },
  ancient:    { name: "ancient fruit", color: "#3fc7c0", ms: DAY,      gold: 1650 }
};
const spriteCache = {};
function sprite(mapName, cropColor) {
  const key = mapName + (cropColor || "");
  if (spriteCache[key]) return spriteCache[key];
  const c = document.createElement("canvas");
  c.width = c.height = 10;
  const x = c.getContext("2d");
  MAPS[mapName].forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === ".") return;
    x.fillStyle = ch === "c" ? cropColor : PAL[ch];
    x.fillRect(i, j, 1, 1);
  }));
  return (spriteCache[key] = c.toDataURL());
}

/* =========================================================
   GARDEN
========================================================= */
const N = 32;
const WET_MS = 10 * MIN;      // one watering keeps the soil dark for ten minutes
const plotEl = $("#plot");
const statusEl = $("#gardenStatus");
let tool = "water";
let garden = store.get("svf_garden", null) || Array.from({ length: N }, () => null);
const stats = store.get("svf_stats", { planted: 0, harvested: 0, gold: 0, waterings: 0, inv: {} });

// catch up growth since the last tick: only the minutes the soil was wet count
function advance(t) {
  garden.forEach(p => {
    if (!p || !p.crop) return;
    const from = p.last ?? t;
    const wetEnd = Math.min(t, p.wetUntil || 0);
    if (wetEnd > from) p.grown += wetEnd - from;
    p.last = t;
  });
}
advance(now());

const tiles = [];
for (let i = 0; i < N; i++) {
  const b = document.createElement("button");
  b.className = "tile";
  b.type = "button";
  b.addEventListener("click", () => useTool(i));
  plotEl.appendChild(b);
  tiles.push(b);
}

function stageOf(p) {
  const c = CROPS[p.crop];
  const prog = Math.min(1, p.grown / c.ms);
  if (prog >= 1) return { map: p.crop, prog, ripe: true };
  return { map: ["seed", "sprout", "leaf", "flower"][Math.min(3, Math.floor(prog * 4))], prog, ripe: false };
}

function fmtLeft(ms) {
  if (ms > 2 * 3600000) return Math.ceil(ms / 3600000) + "h";
  if (ms > MIN) return Math.ceil(ms / MIN) + "m";
  return Math.ceil(ms / 1000) + "s";
}

function renderTile(i) {
  const p = garden[i], el = tiles[i], t = now();
  el.className = "tile";
  el.replaceChildren();
  if (!p) { el.title = "dirt"; el.setAttribute("aria-label", "empty dirt"); return; }
  el.classList.add("tilled");
  const wet = (p.wetUntil || 0) > t;
  if (wet) el.classList.add("wet");
  if (!p.crop) { el.title = "tilled soil"; el.setAttribute("aria-label", "tilled soil"); return; }
  const s = stageOf(p), c = CROPS[p.crop];
  const img = document.createElement("img");
  img.src = sprite(s.map, c.color);
  img.alt = "";
  img.style.cssText = "width:100%;height:100%;image-rendering:pixelated;display:block";
  el.appendChild(img);
  if (s.ripe) {
    el.classList.add("ripe");
    el.title = c.name + " is ready!! click to harvest";
  } else {
    const bar = document.createElement("span");
    bar.className = "bar";
    bar.innerHTML = `<i style="width:${(s.prog * 100).toFixed(1)}%"></i>`;
    el.appendChild(bar);
    el.title = `${c.name} · ${fmtLeft(c.ms - p.grown)} of watered time left${wet ? "" : " · DRY, not growing"}`;
  }
  el.setAttribute("aria-label", el.title);
}
function renderAll() { tiles.forEach((_, i) => renderTile(i)); }

function useTool(i) {
  const t = now();
  advance(t);
  const p = garden[i];
  if (p && p.crop && stageOf(p).ripe) {
    const c = CROPS[p.crop];
    stats.harvested++; stats.gold += c.gold;
    stats.inv[c.name] = (stats.inv[c.name] || 0) + 1;
    garden[i] = { crop: null, grown: 0, wetUntil: p.wetUntil, last: t };
    say(`harvested a ${c.name}!! +${c.gold}g. it took ${fmtLeft(c.ms)} of watered time.`);
  } else if (tool === "water") {
    if (!garden[i]) garden[i] = { crop: null, grown: 0, last: t };
    garden[i].wetUntil = t + WET_MS;
    stats.waterings++;
    say(garden[i].crop ? `watered the ${CROPS[garden[i].crop].name}. it'll grow for the next 10 min.` : "watered. nothing planted here yet.");
  } else if (!p || !p.crop) {
    garden[i] = { crop: tool, grown: 0, wetUntil: p ? p.wetUntil : 0, last: t, planted: t };
    stats.planted++;
    say(`planted ${CROPS[tool].name}!! now water it, it won't grow dry.`);
  } else {
    say(`there's already a ${CROPS[p.crop].name} growing here.`);
  }
  save(); renderTile(i); renderInventory();
}

function say(msg) { statusEl.textContent = msg; }
function save() { store.set("svf_garden", garden); store.set("svf_stats", stats); }

$$(".tool").forEach(b => b.addEventListener("click", () => {
  $$(".tool").forEach(x => x.classList.toggle("active", x === b));
  tool = b.dataset.tool;
  say(tool === "water" ? "watering can. click soil to water it (lasts 10 min)." : `${CROPS[tool].name} seeds. click empty dirt to plant.`);
}));

setInterval(() => { advance(now()); renderAll(); save(); renderTerminal(); }, 1000);
renderAll();

/* ---------- inventory + terminal ---------- */
function renderInventory() {
  const ul = $("#inventory");
  ul.replaceChildren();
  const entries = Object.entries(stats.inv);
  if (!entries.length) { ul.innerHTML = "<li>empty :(</li>"; return; }
  entries.forEach(([k, v]) => {
    const li = document.createElement("li");
    li.innerHTML = `<span></span><span>x${v}</span>`;
    li.firstChild.textContent = k;
    ul.appendChild(li);
  });
}
renderInventory();

const pageAgeDays = Math.floor((now() - Date.UTC(2024, 2, 1)) / DAY);
function renderTerminal() {
  const growing = garden.filter(p => p && p.crop && !stageOf(p).ripe).length;
  const wet = garden.filter(p => p && (p.wetUntil || 0) > now()).length;
  const ripe = garden.filter(p => p && p.crop && stageOf(p).ripe).length;
  const season = ["SPRING", "SUMMER", "FALL", "WINTER"][Math.floor(pageAgeDays / 28) % 4];
  $("#terminal").innerHTML =
    `SV-FARM &gt; <span class="w">status.bat</span><br>` +
    `Season: ${season} | Day: ${pageAgeDays % 28 + 1} | Year: 19<br>` +
    `Gold: ${stats.gold.toLocaleString("en-US")}g | Harvests: ${stats.harvested} | Planted: ${stats.planted}<br>` +
    `Growing: ${growing} | Wet tiles: ${wet} | Ripe: ${ripe}<br>` +
    `Waterings by hand: ${stats.waterings} | Imports: 0<br>` +
    `&gt; <span class="cursor-blink">_</span>`;
}
renderTerminal();

/* =========================================================
   WEEDS
   They grow back across the page while nobody visits.
========================================================= */
const wrapper = $(".site-wrapper");
let weedCount = store.get("svf_weeds", 6);
if (lastVisit) weedCount = Math.min(24, weedCount + awayDays * 3);
store.set("svf_weeds", weedCount);
function plantWeeds() {
  $$(".weed").forEach(w => w.remove());
  const H = wrapper.scrollHeight, W = wrapper.clientWidth;
  for (let i = 0; i < weedCount; i++) {
    const w = document.createElement("button");
    w.className = "weed";
    w.type = "button";
    w.title = "pull weed";
    w.setAttribute("aria-label", "pull weed");
    w.innerHTML = `<img src="${sprite("weed")}" alt="" style="width:100%;height:100%;image-rendering:pixelated">`;
    // keep weeds off the controls people need to click
    const wr = wrapper.getBoundingClientRect();
    const avoid = ["#garden", "#gbForm", ".diary-grid", ".desktop-bar", "#webring"].map(s => $(s)).filter(Boolean).map(el => {
      const r = el.getBoundingClientRect();
      return { l: r.left - wr.left - 30, r: r.right - wr.left, t: r.top - wr.top - 30, b: r.bottom - wr.top };
    });
    let x, y, tries = 0;
    do {
      x = 10 + Math.random() * (W - 40);
      y = 200 + Math.random() * (H - 260);
    } while (avoid.some(a => x > a.l && x < a.r && y > a.t && y < a.b) && ++tries < 30);
    w.style.left = x + "px";
    w.style.top = y + "px";
    w.addEventListener("click", () => {
      w.remove();
      weedCount = Math.max(0, weedCount - 1);
      store.set("svf_weeds", weedCount);
      updateWeeds();
    });
    wrapper.appendChild(w);
  }
  updateWeeds();
}
function updateWeeds() {
  $("#weedCount").textContent = weedCount;
  $("#construction").textContent = weedCount ? `🚧 ${weedCount} WEEDS ON THIS PAGE 🚧` : "✅ ALL WEEDED, THANK U ✅";
}
addEventListener("load", plantWeeds);

/* =========================================================
   ADOPTABLES
   Click a sprite to adopt it. It lives on the page and wanders.
========================================================= */
const ADOPT = [
  ["chicken", "void chicken", ["bawk", "i laid a void egg", "who's ur favorite chicken (me)"]],
  ["scarecrow_sprite", "rarecrow", ["the crows respect me", "i've been standing here since 2024"]],
  ["sdv_web_sprite", "floppy junimo", ["*squeak*", "the bundle is almost done!!"]],
  ["misc_sprite", "mystery bag", ["don't open me", "ok fine i'm full of seeds"]],
  ["misc_sprite_2", "prismatic shard", ["✨", "i am very rare"]],
  ["calc_sprite", "calculator", ["597 parsnips", "0 imports. i checked."]],
  ["cup_sprite", "watering can", ["did u water the starfruit", "10 minutes. go."]],
  ["paper_sprite", "seed packet", ["plant me", "i take 2 minutes, i'm easy"]]
];
const bar = $("#adoptBar");
let adopted = store.get("svf_pets", []);
ADOPT.forEach(([file, name]) => {
  const b = document.createElement("button");
  b.type = "button";
  b.title = "adopt the " + name;
  b.dataset.file = file;
  b.innerHTML = `<img src="img/${file}.webp" alt="${name}">`;
  b.addEventListener("click", () => adopt(file));
  bar.insertBefore(b, bar.querySelector(".adopt-label"));
});
function adopt(file) {
  if (adopted.includes(file)) { $("#adoptNote").textContent = "u already adopted that one!! double click a pet to release it."; return; }
  if (adopted.length >= 5) { $("#adoptNote").textContent = "5 pets max!! ur page can't hold more (it's 2041, the page can, i just think it's enough)"; return; }
  adopted.push(file);
  store.set("svf_pets", adopted);
  spawnPet(file);
  syncBar();
}
function syncBar() { $$("button", bar).forEach(b => b.classList.toggle("taken", adopted.includes(b.dataset.file))); }
const pets = $("#pets");
function spawnPet(file) {
  const [, name, lines] = ADOPT.find(a => a[0] === file);
  const img = document.createElement("img");
  img.src = `img/${file}.webp`;
  img.alt = name;
  img.className = "pet";
  img.title = name + " (click to pet, double click to release)";
  let x = 40 + Math.random() * (innerWidth - 120);
  img.style.left = x + "px";
  pets.appendChild(img);
  const wander = () => {
    if (!img.isConnected) return;
    const nx = Math.max(10, Math.min(innerWidth - 60, x + (Math.random() - 0.5) * 300));
    img.classList.toggle("flip", nx < x);
    x = nx; img.style.left = x + "px";
    setTimeout(wander, 2500 + Math.random() * 3000);
  };
  setTimeout(wander, 800);
  img.addEventListener("click", () => {
    const s = document.createElement("div");
    s.className = "pet-say";
    s.textContent = lines[Math.floor(Math.random() * lines.length)];
    const r = img.getBoundingClientRect();
    s.style.left = r.left + "px"; s.style.bottom = (innerHeight - r.top + 4) + "px";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 2200);
  });
  img.addEventListener("dblclick", () => {
    img.remove();
    adopted = adopted.filter(f => f !== file);
    store.set("svf_pets", adopted);
    syncBar();
  });
}
adopted.forEach(spawnPet);
syncBar();

/* =========================================================
   POPUPS: draggable, closable, and occasionally new ones
========================================================= */
function makeDraggable(p) {
  const bar = $(".popup-titlebar", p);
  let ox = 0, oy = 0, drag = false;
  bar.addEventListener("pointerdown", e => {
    if (e.target.closest("button")) return;
    drag = true; bar.setPointerCapture(e.pointerId);
    const r = p.getBoundingClientRect();
    ox = e.clientX - r.left; oy = e.clientY - r.top;
    p.style.zIndex = 10000 + Math.floor(performance.now() / 1000);
  });
  bar.addEventListener("pointermove", e => {
    if (!drag) return;
    Object.assign(p.style, { left: (e.clientX - ox) + "px", top: (e.clientY - oy) + "px", right: "auto", bottom: "auto", transform: "none" });
  });
  bar.addEventListener("pointerup", () => { drag = false; });
  $$(".close", p).forEach(b => b.addEventListener("click", () => p.classList.add("hidden")));
}
$$(".popup").forEach(makeDraggable);

$("#importBtn").addEventListener("click", () => {
  $("#popup-welcome").classList.add("hidden");
  $("#popup-perfect").classList.remove("hidden");
});
$("#deletePerfect").addEventListener("click", () => {
  $("#popup-perfect").classList.add("hidden");
  say("perfect_farm.sav deleted. ur garden is still here. go water it.");
  $("#garden").scrollIntoView({ behavior: "smooth" });
});

$$(".desktop-icon").forEach(b => b.addEventListener("click", () => {
  if (b.dataset.open) $("#" + b.dataset.open).classList.remove("hidden");
  if (b.dataset.jump) $("#" + b.dataset.jump).scrollIntoView({ behavior: "smooth" });
}));

// the old popup screenshots drift in now and then, like 1999
const POPUP_IMGS = ["popup_1", "popup_2", "popup_3", "popup_4", "popup_5"];
let floating = 0;
setInterval(() => {
  if (document.hidden || floating >= 3) return;
  const img = document.createElement("img");
  img.src = `img/${POPUP_IMGS[Math.floor(Math.random() * POPUP_IMGS.length)]}.webp`;
  img.alt = "an old error dialog. click to close";
  img.title = "click to close";
  img.style.cssText = `position:fixed;z-index:9500;width:min(320px,70vw);cursor:pointer;left:${Math.random() * (innerWidth - 340)}px;top:${60 + Math.random() * (innerHeight - 240)}px;box-shadow:2px 2px 0 #000`;
  img.addEventListener("click", () => { img.remove(); floating--; });
  document.body.appendChild(img);
  floating++;
}, 25000);

/* =========================================================
   WEBRING
========================================================= */
const RING = [
  ["Moss & Parsnip", "moss_n_parsnip", 6120],
  ["Witchwood Farm", "you are here", 9412, "here"],
  ["the slime hutch archive", "slimequeen", 3307],
  ["PERFECT VALLEY (imported)", "removed from ring", 0, "gen"],
  ["Ginger Isle Fishing Log", "reel_kev", 11870],
  ["cozy farm diaries ♡", "pumpkin.tea", 2240],
  ["Night Market Mermaid Fans", "bubblegirl", 980],
  ["junimo hut webmaster", "jjj", 15004]
];
const ringEl = $("#ring");
let ringI = 1;
function renderRing() {
  ringEl.replaceChildren();
  RING.forEach(([site, who, hrs, cls], i) => {
    const li = document.createElement("li");
    if (cls) li.classList.add(cls);
    if (i === ringI && cls !== "here") li.style.outline = "2px dotted #800080";
    li.innerHTML = `<span></span><b></b>`;
    li.firstChild.textContent = site;
    li.lastChild.textContent = hrs ? hrs.toLocaleString("en-US") + " hrs" : "0 hrs";
    li.title = who;
    ringEl.appendChild(li);
  });
  const [site, who, hrs] = RING[ringI];
  $("#ringNote").textContent = ringI === 1 ? "hours played = how we know ur real :)" :
    hrs ? `${site} by ${who}: ${hrs.toLocaleString("en-US")} hrs. go say hi!!` : "this one got kicked. 0 hours, 999 years of progress.";
}
$("#ringPrev").addEventListener("click", e => { e.preventDefault(); ringI = (ringI + RING.length - 1) % RING.length; renderRing(); });
$("#ringNext").addEventListener("click", e => { e.preventDefault(); ringI = (ringI + 1) % RING.length; renderRing(); });
$("#ringRand").addEventListener("click", e => { e.preventDefault(); ringI = Math.floor(Math.random() * RING.length); renderRing(); });
renderRing();

/* =========================================================
   DIARY
========================================================= */
const entries = [
  { date: "Spring 14, Year 19 (2041)", text: "The Perfect Valley update came out. Everybody can import a farm with every bundle done now. My sister imported one and played it for twenty minutes and then went back to her old save. She said it felt like walking around someone else's house." },
  { date: "Winter 28, Year 18 (2040)", text: "Seventeen years of this page. I counted: 1,203 guestbook signatures. 9 of them are my mom. Re-did the weeds on the page so they grow back if nobody visits. It feels right. A garden that keeps itself isn't a garden." },
  { date: "Fall 3, Year 12 (2034)", text: "The webring lost three members this year. Two quit, one got replaced by a bot that posts perfect farms every hour. We voted to add 'hours played' next to every site. It's the only stat you can't generate." },
  { date: "Spring 14, Year 3 (2026)", text: "Finally unlocked the greenhouse!! I spent ALL of spring getting those bundles done. Now I can grow strawberries all year round. Also the void chickens laid some eggs today which means MORE void mayo which means MORE gold. Perfection is within reach..." },
  { date: "Winter 28, Year 2 (2025)", text: "Last day of the year!! Did a total farm reset, okay not RESET but I reorganized everything. The pentagram crop design in the field took 3 in-game days to plan. Worth it. 100% worth it." }
];
const dl = $("#diaryList"), dt = $("#diaryText");
function showEntry(i) {
  $$("li", dl).forEach((li, j) => li.classList.toggle("active", i === j));
  dt.innerHTML = `<div class="diary-date"></div><div></div>`;
  dt.firstChild.textContent = entries[i].date + ":";
  dt.lastChild.textContent = entries[i].text;
}
entries.forEach((e, i) => {
  const li = document.createElement("li");
  li.textContent = e.date.split(" (")[0];
  li.tabIndex = 0;
  li.addEventListener("click", () => showEntry(i));
  li.addEventListener("keydown", ev => { if (ev.key === "Enter") showEntry(i); });
  dl.appendChild(li);
});
showEntry(0);

/* =========================================================
   GUESTBOOK
========================================================= */
const SEED_GB = [
  { n: "pumpkin.tea", f: "Pumpkin Patch", m: "ur garden widget made me water my real plants lol", d: "2041-04-02" },
  { n: "slimequeen", f: "Slime Hutch", m: "17 years!!! still the best purple farm on the web", d: "2041-01-11" },
  { n: "reel_kev", f: "Ginger Isle", m: "pulled 6 weeds on ur page, u owe me a starfruit", d: "2040-09-30" }
];
function renderGB() {
  const ul = $("#gbList"); ul.replaceChildren();
  [...store.get("svf_gb", []), ...SEED_GB].forEach(e => {
    const li = document.createElement("li");
    const b = document.createElement("b"); b.textContent = e.n;
    const i = document.createElement("i"); i.textContent = ` (${e.f || "no farm listed"}) · ${e.d}`;
    li.append(b, i, document.createElement("br"), document.createTextNode(e.m));
    ul.appendChild(li);
  });
}
$("#gbForm").addEventListener("submit", e => {
  e.preventDefault();
  const n = $("#gbName").value.trim(), m = $("#gbMsg").value.trim(), f = $("#gbFarm").value.trim();
  if (!n || !m) return;
  const list = store.get("svf_gb", []);
  list.unshift({ n, f, m, d: new Date().toISOString().slice(0, 10) });
  store.set("svf_gb", list.slice(0, 30));
  e.target.reset();
  renderGB();
});
renderGB();
})();
