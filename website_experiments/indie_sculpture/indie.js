/* LIMINAL, 2041
   Every wall label is a credits roll. The generated wing's rolls are empty.
   At the exit the exhibition's own credits roll, with the visitor in them. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- a seeded crowd of fictional collaborators ---------- */
function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; }
const FIRST = ["Ada", "Tomás", "Mei", "Kwame", "Ilse", "Rafa", "Noor", "Jun", "Priya", "Oskar", "Lena", "Dami", "Yuki", "Sol", "Ana", "Bram", "Hiba", "Teo", "Ines", "Kai", "Ruth", "Emeka", "Sana", "Pim", "Luz", "Arjun", "Wren", "Maja", "Kofi", "Hana"];
const LAST = ["Okafor", "Lindqvist", "Tran", "Moreau", "Haddad", "Silva", "Kowalski", "Nakamura", "Osei", "Brennan", "Reyes", "Varga", "Patel", "Ito", "Mensah", "Novak", "Quispe", "Bauer", "Castillo", "Adeyemi", "Sato", "Fischer", "Mwangi", "Duarte", "Kim", "Halvorsen", "Rossi", "Abiodun"];
// specific job titles inside each group, the way real credits read
const SUB = {
  "Design": ["game design", "level design", "systems design"], "Programming": ["engine", "gameplay", "tools", "save system"],
  "Art": ["3D modelling", "textures", "pixel art", "animation", "UI"], "Music and sound": ["score", "sound design", "foley"],
  "Writing": ["script", "item descriptions"], "Fabrication": ["welding", "resin casting", "electrics", "rigging", "paint"],
  "Playtesting": ["playtester"], "Translation": ["Japanese", "Portuguese", "Yoruba", "Polish"], "Thanks": ["moral support", "lent a van", "fed us"],
  "Curators": ["chief curator", "assistant curator"], "Exhibition design": ["spatial design", "graphics", "wall text"],
  "Lighting": ["lighting design", "electrician"], "Conservation": ["conservator", "CRT technician"], "Guards": ["gallery attendant"],
  "Cleaning": ["night cleaning"], "Front desk": ["visitor services"]
};
const sub = (R, g) => { const s = SUB[g] || [g.toLowerCase()]; return s[Math.floor(R() * s.length)]; };
const name = R => `${FIRST[Math.floor(R() * FIRST.length)]} ${LAST[Math.floor(R() * LAST.length)]}`;
const crowd = (R, n) => Array.from({ length: n }, () => name(R));

/* ---------- the works ---------- */
const W = {
  hallA: [
    { img: "room1", artist: "Studio Fernweh", life: "Lisbon, est. 2029", title: "Digital Threshold", year: 2033,
      medium: "Beige computer, foam roll, satellite dish, resin, CRT running the original build", credit: "Made at a 48-hour game jam. Gift of the jam organisers.",
      text: "The game was a desk you could never leave. The sculpture lets you walk around it, which the players always wanted.", seed: 11, size: 14 },
    { img: "room4", artist: "after Lucas Pope", life: "Return of the Obra Dinn, 2018", title: "Subaquatic Archive", year: 2036,
      medium: "Projection, brass pocket watch, dithered 1-bit wall paint", credit: "Homage made by a fan collective of 31. Lent by the collective.",
      text: "The original was made almost entirely by one person over four years. The homage took thirty-one people, and they wanted that on the wall.", seed: 22, size: 31 },
    { img: "room2", artist: "Mira Okonkwo-Hall", life: "b. 2004, Manchester", title: "Spectral Arcade (NO EXIT)", year: 2038,
      medium: "Neon, cast bone, arcade cabinets, ladder", credit: "Commissioned with support from a crowdfund of 2,113 backers.",
      text: "Built from the prop library of a horror game that sold 4,000 copies and has a cult following of about that many.", seed: 33, size: 22 },
    { img: "room3", artist: "Tape Loop Collective", life: "Osaka and Glasgow", title: "Chromatic Noise", year: 2035,
      medium: "112 CRT monitors, scaffold, salvaged cable", credit: "Every monitor donated by a different player.",
      text: "Each screen plays one player's save file. The names of all 112 donors are in the credits, which is the point.", seed: 44, size: 40 }
  ],
  sculpture: [
    { img: "panel_1", artist: "Hana Ito", life: "b. 2009", title: "Vertical Witness", year: 2040, medium: "Bronze crab, enamel flowers, LCD", credit: "Lent by the artist.", text: "The crab was the game's only NPC. It never moved. Players visited it anyway.", seed: 55, size: 6 },
    { img: "panel_2", artist: "Joon & Dele", life: "two-person studio", title: "Accumulated Evidence", year: 2039, medium: "Steel cage, salvaged signage, screens", credit: "Gift of the artists.", text: "Every sign is a UI element from their unfinished game, which they say they'll finish.", seed: 66, size: 9 },
    { img: "panel_3", artist: "Ruth Mensah", life: "b. 2001", title: "Chromatic Automaton", year: 2037, medium: "Painted resin, pigment drip", credit: "Bought with the door money from 2040.", text: "The player character, frozen mid-melt. Modelled by hand, then printed and repainted 40 times.", seed: 77, size: 8 },
    { img: "panel_4", artist: "Garden Variety Games", life: "est. 2031", title: "Soft Systems", year: 2041, medium: "Cast plants, gear wheels, checkered sphere", credit: "Lent by the studio.", text: "Grown from the procedural plants in their gardening game. The procedural part was 200 lines of code one of them wrote on a train.", seed: 88, size: 12 }
  ],
  hallB: [
    { img: "room11", artist: "Port of Lost Ships", life: "jam team, 2026 to now", title: "Gamers Palace Harbour", year: 2041,
      medium: "Wooden hull, neon, coral, scaffold, 6 screens", credit: "Built over 14 jams by a changing team. Gift of all of them.",
      text: "Fourteen game jams, one ship. Each jam added a piece. The credits list every jammer who touched it.", seed: 99, size: 140 },
    { img: "room12", artist: "Port of Lost Ships", life: "jam team, 2026 to now", title: "Harbour, second view", year: 2041,
      medium: "As above", credit: "As above.", text: "The same installation from the other side of the room. Same people. Same credits. Different light.", seed: 99, size: 140 },
    { img: "room8", artist: "after Lucas Pope", life: "Return of the Obra Dinn, 2018", title: "Return (Ship in Two Halves)", year: 2034,
      medium: "Wire mesh, cast coral, sand, cyan light", credit: "Lent by the fan collective.", text: "The ship split in two, as in the game. The collective spent a month arguing about the dithering pattern on the floor.", seed: 23, size: 31 },
    { img: "room9", artist: "Mira Okonkwo-Hall", life: "b. 2004, Manchester", title: "NO EXIT (Tree)", year: 2038, medium: "Cast resin, figurines, moon, neon", credit: "Commissioned. Backer names in credits.", text: "Each figurine on the tree is a player who found the secret ending. There are nineteen.", seed: 34, size: 19 },
    { img: "room6", artist: "Tape Loop Collective", life: "Osaka and Glasgow", title: "Entanglement", year: 2036, medium: "Aluminium scaffold, hammocks, monitors, rope", credit: "Every knot tied by a visitor at the 2036 opening.", text: "Climbable on Thursdays. The credits include everyone who tied a knot.", seed: 45, size: 64 }
  ],
  wing: [
    { img: "room5", artist: "(generated)", life: "engine build 41.2", title: "Untitled (Corridor)", year: 2041, medium: "Generated environment, printed and installed", credit: "Commissioned by the sponsor. Generation time: 11 seconds.", text: "A yellow line on the floor, filing cabinets, papers. It recalls a famous game about following instructions. Nobody chose that. It averaged its way there.", gen: true },
    { img: "room7", artist: "(generated)", life: "engine build 41.2", title: "Untitled (Arcade)", year: 2041, medium: "Generated environment, printed and installed", credit: "Commissioned by the sponsor. Generation time: 11 seconds.", text: "The sign says GAMRRS PALACE. The engine got the letters almost right.", gen: true },
    { img: "room10", artist: "(generated)", life: "engine build 41.2", title: "Untitled (Arcade, variation)", year: 2041, medium: "Generated environment, printed and installed", credit: "Commissioned by the sponsor. Generation time: 11 seconds.", text: "Same prompt, second run. Hung side by side so you can see the sameness.", gen: true }
  ]
};

const ROLES = [["Design", 1], ["Programming", 2], ["Art", 3], ["Music and sound", 1], ["Writing", 1], ["Fabrication", 3], ["Playtesting", 6], ["Translation", 2], ["Thanks", 4]];
function creditsFor(w) {
  if (w.gen) return null;
  const R = rng(w.seed * 7919);
  const groups = [];
  let left = w.size;
  ROLES.forEach(([role, base], i) => {
    if (left <= 0) return;
    const n = i === ROLES.length - 1 ? left : Math.min(left, Math.max(1, Math.round(base * w.size / 23)));
    left -= n;
    groups.push([role, crowd(R, n)]);
  });
  // the small specific credits that only people who were there would write
  groups.push(["Special thanks", ["whoever fixed the save bug at 4am", "the jam venue's night janitor", "everyone's moms (catering)"]]);
  return groups;
}

/* ---------- render the walls ---------- */
const seenTime = {};
function labelHTML(w) {
  return `
    <span class="count">${w.gen ? "0 people" : (w.size + " people")}</span>
    <div class="artist"></div><div class="life"></div>
    <div class="title"></div>
    <div class="medium"></div>
    <div class="text"></div>
    <div class="credit"></div>
    <button type="button" class="roll-btn">Read the credits</button>
    <div class="jar"><span class="tok"></span><button type="button" class="tok-btn"></button></div>`;
}
function fillLabel(el, w) {
  el.innerHTML = labelHTML(w);
  el.querySelector(".artist").textContent = w.artist;
  el.querySelector(".life").textContent = w.life;
  el.querySelector(".title").textContent = `${w.title}, ${w.year}`;
  el.querySelector(".medium").textContent = w.medium;
  el.querySelector(".text").textContent = w.text;
  el.querySelector(".credit").textContent = w.credit;
  el.querySelector(".roll-btn").addEventListener("click", () => rollWork(w));
  el.querySelector(".tok-btn").addEventListener("click", () => {
    token = token === w.title ? null : w.title;
    try { localStorage.setItem("lim_token", JSON.stringify(token)); } catch {}
    paintJars();
  });
  jars.push([el, w]);
}
/* one brass token per visitor */
let token = null;
try { token = JSON.parse(localStorage.getItem("lim_token")); } catch {}
const jars = [];
const baseTokens = w => w.gen ? 3 + (w.title.length % 4) : 40 + (w.seed * 7 + w.size * 3) % 160;
function paintJars() {
  jars.forEach(([el, w]) => {
    const mine = token === w.title;
    const n = baseTokens(w) + (mine ? 1 : 0);
    el.querySelector(".tok").textContent = `${n} token${n === 1 ? "" : "s"} in the jar${w.gen ? " (mostly kids who liked the colours)" : ""}`;
    const b = el.querySelector(".tok-btn");
    b.textContent = mine ? "your token is here · take it back" : token ? "your token is elsewhere · move it here" : "drop your token here";
    el.classList.toggle("has-token", mine);
  });
}
$$("[data-works]").forEach(box => {
  W[box.dataset.works].forEach(w => {
    const isPlinth = box.classList.contains("plinths");
    const wrap = document.createElement("article");
    wrap.className = isPlinth ? "plinth" : "work";
    const fig = document.createElement("figure");
    fig.className = "work-img";
    fig.innerHTML = `<img src="img/${w.img}.webp" alt="">`;
    fig.querySelector("img").alt = `${w.title} installation view`;
    const label = document.createElement("aside");
    label.className = "label";
    fillLabel(label, w);
    wrap.append(fig, label);
    box.appendChild(wrap);
  });
});

/* ---------- credits roll ---------- */
const roll = $("#roll"), track = $("#rollTrack");
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function runRoll(nodes, seconds) {
  track.replaceChildren(...nodes);
  track.classList.remove("running");
  roll.hidden = false;
  void track.offsetWidth;
  track.style.setProperty("--dur", seconds + "s");
  track.classList.add("running");
  $("#rollClose").focus();
}
function closeRoll() { roll.hidden = true; track.classList.remove("running"); rolling = null; }
$("#rollClose").addEventListener("click", closeRoll);
let rolling = null;
const stayed = new Set();
track.addEventListener("animationend", () => { if (rolling) stayed.add(rolling); rolling = null; setTimeout(closeRoll, 800); });
addEventListener("keydown", e => { if (e.key === "Escape" && !roll.hidden) closeRoll(); });

function rollWork(w) {
  setTimeout(() => rolling = w.title, 0);
  const nodes = [el("h3", null, w.title.toUpperCase()), el("p", "sub", `${w.artist} · ${w.year}`)];
  const groups = creditsFor(w);
  if (!groups) {
    nodes.push(el("p", "empty", "NO CREDITS AVAILABLE"));
    nodes.push(el("p", "sub", "engine build 41.2 · trained on an estimated 3.1 billion images · contributors not recorded"));
    runRoll(nodes, 9);
    return;
  }
  let count = 0;
  groups.forEach(([role, people]) => {
    nodes.push(el("div", "grp", role));
    const RR = rng(w.seed * 31 + role.length);
    people.forEach(p => { const l = el("div", "line"); l.append(el("span", null, role === "Special thanks" ? "" : sub(RR, role)), el("span", null, p)); nodes.push(l); count++; });
  });
  nodes.push(el("p", "fin", "Thank you for playing."));
  runRoll(nodes, Math.min(90, 10 + count * 0.9));
}

/* ---------- time in each room ---------- */
const rooms = $$(".room");
let currentRoom = "Entrance", lastT = performance.now();
const startT = performance.now();
const roomObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) currentRoom = e.target.dataset.room; });
}, { rootMargin: "-45% 0px -45% 0px" });
rooms.forEach(r => roomObs.observe(r));
const fmt = ms => { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
setInterval(() => {
  const t = performance.now();
  if (document.visibilityState === "visible") seenTime[currentRoom] = (seenTime[currentRoom] || 0) + (t - lastT);
  lastT = t;
  $("#hudRoom").textContent = "ROOM: " + currentRoom.toUpperCase();
  $("#hudTime").textContent = "IN BUILDING: " + fmt(t - startT);
  $$(".map-room").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + (rooms.find(r => r.dataset.room === currentRoom)?.id)));
}, 500);

// works brighten once you've actually looked at them
const workObs = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) setTimeout(() => e.target.classList.add("seen"), 1200);
}), { threshold: 0.6 });
$$(".work, .plinth").forEach(w => workObs.observe(w));
paintJars();

/* ---------- exit: the exhibition's own credits ---------- */
$("#creditForm").addEventListener("submit", e => {
  e.preventDefault();
  const who = $("#visName").value.trim() || "anonymous visitor";
  const role = $("#visRole").value.trim() || "visitor";
  const nodes = [el("h3", null, "LIMINAL"), el("p", "sub", "the gallery at the end of the engine · 2041")];
  const R = rng(4041);
  [["Hung by", 4], ["Exhibition design", 3], ["Fabrication", 6], ["Lighting", 2], ["Conservation", 2], ["Guards", 5], ["Cleaning", 3], ["Front desk", 3]].forEach(([g, n]) => {
    nodes.push(el("div", "grp", g));
    crowd(R, n).forEach(p => { const l = el("div", "line"); l.append(el("span", null, sub(R, g)), el("span", null, p)); nodes.push(l); });
  });
  nodes.push(el("div", "grp", "Lenders and makers"));
  const makers = new Set(Object.values(W).flat().filter(w => !w.gen).map(w => w.artist));
  makers.forEach(m => { const l = el("div", "line"); l.append(el("span", null, "work by"), el("span", null, m)); nodes.push(l); });
  const gl = el("div", "line"); gl.append(el("span", null, "generated wing"), el("span", null, "no one")); nodes.push(gl);

  nodes.push(el("div", "grp", "Audience"));
  const you = el("div", "line you"); you.append(el("span", null, role), el("span", null, who)); nodes.push(you);
  Object.entries(seenTime).filter(([, ms]) => ms > 1000).forEach(([room, ms]) => {
    const l = el("div", "line you"); l.append(el("span", null, room.toLowerCase()), el("span", null, fmt(ms))); nodes.push(l);
  });
  const tl = el("div", "line you"); tl.append(el("span", null, "token left with"), el("span", null, token || "kept it in a pocket")); nodes.push(tl);
  if (stayed.size) [...stayed].forEach(t => { const l = el("div", "line you"); l.append(el("span", null, "stayed for the credits of"), el("span", null, t)); nodes.push(l); });
  else { const l = el("div", "line you"); l.append(el("span", null, "stayed for the credits of"), el("span", null, "nothing yet. it's not too late")); nodes.push(l); }
  nodes.push(el("p", "fin", "An artwork is a joint product. Thank you for being part of this one."));
  runRoll(nodes, 45);
});
})();
