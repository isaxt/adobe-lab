/* bl00dy_princess · community journal
   order of a post: floor flat lay, proof card, rundown, mod check, coords this week
   everything is saved in this browser only */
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
const toastEl = $("#toast");
let toastT;
function toast(m) { toastEl.textContent = m; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 3200); }
// the comm lives in archive time, fifteen years ahead of the visitor's clock
const today = new Date(); today.setFullYear(today.getFullYear() + 15);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* ---------- this week's proof word ---------- */
const WORDS = ["teacup", "suture", "macaron", "gauze", "strawberry", "lace", "plaster", "bonnet", "syrup", "stitch", "cherry", "ribbon", "bandage", "parasol", "jam", "thimble", "sugar", "petticoat", "iodine", "doily"];
const monday = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const weekN = Math.floor(monday(today).getTime() / 6048e5);
const WORD = WORDS[weekN % WORDS.length];
const LAST = WORDS[(weekN - 1) % WORDS.length];
$("#proofWord").textContent = WORD;
$("#lastWord").textContent = LAST;
$("#wordWhen").textContent = iso(monday(today)) + " · 00:04";

/* ---------- the pieces ---------- */
const svg = s => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
const HURT_SVG = {
  bandage: svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 64"><defs><pattern id="g" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v6" stroke="#d9d0bf" stroke-width="1.2"/></pattern></defs><rect x="4" y="6" width="212" height="52" rx="6" fill="#f8f4ea" stroke="#d6ccb8" stroke-width="2"/><rect x="4" y="6" width="212" height="52" rx="6" fill="url(#g)"/><path d="M4 22h212M4 42h212" stroke="#e8e0cf" stroke-width="2"/><ellipse cx="128" cy="32" rx="30" ry="15" fill="#a3122b" opacity=".55"/><ellipse cx="124" cy="31" rx="16" ry="9" fill="#7a0a1d" opacity=".7"/></svg>`),
  eyepatch: svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110"><path d="M2 40 Q80 20 158 40" fill="none" stroke="#f2c4d2" stroke-width="6"/><ellipse cx="80" cy="58" rx="44" ry="38" fill="#fdfcf8" stroke="#d9d3c4" stroke-width="3"/><ellipse cx="80" cy="58" rx="34" ry="28" fill="none" stroke="#ece6d8" stroke-width="2" stroke-dasharray="4 4"/><path d="M80 52 c-6 -10 -20 -2 -10 8 l10 9 10 -9 c10 -10 -4 -18 -10 -8z" fill="#f48fb1"/><circle cx="104" cy="80" r="5" fill="#9e0b22"/><path d="M104 84 q2 10 0 14" stroke="#9e0b22" stroke-width="4" stroke-linecap="round"/></svg>`),
  blood: svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140"><path d="M20 20 C40 4 80 4 100 22 C112 34 104 50 92 52 C90 70 96 96 88 104 C80 112 74 96 74 80 C74 66 66 60 60 66 C56 76 62 120 50 128 C38 136 36 110 40 90 C42 74 30 62 18 56 C4 48 6 30 20 20Z" fill="#8d0a1d"/><path d="M30 26 C46 16 66 14 82 22" stroke="#d43355" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/></svg>`),
  stitches: svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 50"><path d="M6 26 Q110 14 214 28" stroke="#e57b98" stroke-width="7" fill="none" stroke-linecap="round"/><g stroke="#2a0a10" stroke-width="3" stroke-linecap="round">${Array.from({ length: 9 }, (_, i) => { const x = 22 + i * 22; return `<path d="M${x - 7} ${12} L${x + 7} ${38}M${x + 7} ${12} L${x - 7} ${38}"/>`; }).join("")}</g></svg>`),
  plaster: svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 60"><rect x="3" y="6" width="174" height="48" rx="24" fill="#f7b3c8" stroke="#e48fa9" stroke-width="2"/><rect x="62" y="10" width="56" height="40" rx="6" fill="#fde3ea"/><g fill="#e48fa9">${[20, 36, 140, 156].map(x => `<circle cx="${x}" cy="22" r="2.5"/><circle cx="${x}" cy="38" r="2.5"/>`).join("")}</g><path d="M90 24 c-4 -7 -14 -1 -7 6 l7 6 7 -6 c7 -7 -3 -13 -7 -6z" fill="#e0245e"/></svg>`)
};
const PIECES = {
  dress: { name: "OP (main piece)", src: "img/dress.webp", w: 46, group: "wear" },
  bow_1: { name: "headbow", src: "img/bow_1.webp", w: 20, group: "wear" },
  bow_2: { name: "back bow", src: "img/bow_2.webp", w: 26, group: "wear" },
  wig: { name: "wig + beret", src: "img/wig.webp", w: 28, group: "wear" },
  clip: { name: "clips", src: "img/clip.webp", w: 24, group: "wear" },
  shoes: { name: "tea party shoes", src: "img/shoes.webp", w: 26, group: "wear" },
  bandage: { name: "bandage", src: HURT_SVG.bandage, w: 26, group: "hurt", multi: 2 },
  eyepatch: { name: "eyepatch", src: HURT_SVG.eyepatch, w: 16, group: "hurt" },
  blood: { name: "fake blood", src: HURT_SVG.blood, w: 9, group: "hurt", multi: 3 },
  stitches: { name: "stitches", src: HURT_SVG.stitches, w: 22, group: "hurt", multi: 2 },
  plaster: { name: "plaster", src: HURT_SVG.plaster, w: 13, group: "hurt", multi: 3 }
};
const HEAD = ["bow_1", "wig", "clip"];

/* ---------- floor state ---------- */
const floor = $("#floor");
let state = store.get("bp_draft", null) || { floor: "tatami", items: [], card: null };
let sel = null, uid = state.items.reduce((m, i) => Math.max(m, i.id), 0) + 1;
const save = () => store.set("bp_draft", state);

function trayButtons() {
  ["wear", "hurt"].forEach(g => {
    const box = $(g === "wear" ? "#trayWear" : "#trayHurt");
    box.replaceChildren();
    Object.entries(PIECES).filter(([, p]) => p.group === g).forEach(([k, p]) => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.k = k; b.title = "add " + p.name;
      b.innerHTML = `<img alt="" src="${p.src}"><span></span>`;
      b.querySelector("span").textContent = p.name;
      b.setAttribute("aria-label", "add " + p.name);
      b.addEventListener("click", () => addPiece(k));
      box.appendChild(b);
    });
  });
  updateTray();
}
function count(k) { return state.items.filter(i => i.k === k).length; }
function updateTray() {
  $$(".tray-grid button").forEach(b => { const p = PIECES[b.dataset.k]; b.classList.toggle("used", count(b.dataset.k) >= (p.multi || 1)); });
}
function addPiece(k) {
  const p = PIECES[k];
  if (count(k) >= (p.multi || 1)) { toast(p.multi ? `${p.multi} is plenty of ${p.name}.` : `the ${p.name} is already on the floor.`); return; }
  const it = { id: uid++, k, x: 30 + Math.random() * 40, y: 30 + Math.random() * 40, w: p.w, rot: Math.round((Math.random() - .5) * 16), z: uid, src: "", who: "" };
  state.items.push(it); save(); drawFloor(); select(it.id); renderRundown();
}
$("#placeCard").addEventListener("click", () => {
  const u = $("#cardUser").value.trim(), w = $("#cardWord").value.trim();
  if (!u || !w) { toast("write your username and the proof word first."); return; }
  state.card = { u, word: w, date: iso(today), x: 74, y: 82, w: 24, rot: -6, z: uid++ };
  store.set("bp_user", u);
  $("#whoami").textContent = u;
  save(); drawFloor(); select("card");
});

function drawFloor() {
  floor.dataset.floor = state.floor;
  floor.replaceChildren();
  const all = [...state.items];
  if (state.card) all.push({ ...state.card, id: "card", k: "card" });
  all.sort((a, b) => a.z - b.z).forEach(it => {
    const el = document.createElement("div");
    el.className = "piece" + (it.k === "card" ? " card" : "");
    el.dataset.id = it.id;
    el.style.left = it.x + "%"; el.style.top = it.y + "%";
    el.style.width = it.w + "%";
    el.style.transform = `translate(-50%, -50%) rotate(${it.rot}deg)`;
    if (it.k === "card") {
      el.innerHTML = `<b></b><span></span><br><span class="d"></span>`;
      el.querySelector("b").textContent = it.u;
      el.querySelector("span").textContent = it.word;
      el.querySelector(".d").textContent = it.date;
      el.style.fontSize = `calc(${it.w / 24} * clamp(12px, 2.6vw, 20px))`;
      el.setAttribute("aria-label", "proof card");
    } else {
      el.innerHTML = `<img alt="" src="${PIECES[it.k].src}">`;
      el.setAttribute("aria-label", PIECES[it.k].name);
    }
    el.tabIndex = 0;
    if (sel === (it.k === "card" ? "card" : it.id)) el.classList.add("sel");
    floor.appendChild(el);
  });
  updateTray();
}
const getItem = id => id === "card" ? state.card : state.items.find(i => i.id === id);
function select(id) {
  sel = id;
  $$(".piece", floor).forEach(p => p.classList.toggle("sel", String(p.dataset.id) === String(id)));
  const tools = $("#pieceTools");
  if (id == null) { tools.hidden = true; return; }
  tools.hidden = false;
  $("#toolName").textContent = id === "card" ? "proof card" : PIECES[getItem(id).k].name;
}
let drag = null;
floor.addEventListener("pointerdown", e => {
  const el = e.target.closest(".piece");
  if (!el) { select(null); return; }
  const id = el.dataset.id === "card" ? "card" : +el.dataset.id;
  select(id);
  const it = getItem(id), r = floor.getBoundingClientRect();
  drag = { it, el, sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y, r };
  el.classList.add("dragging");
  floor.setPointerCapture(e.pointerId);
});
floor.addEventListener("pointermove", e => {
  if (!drag) return;
  const { it, el, r } = drag;
  it.x = clamp(drag.ox + (e.clientX - drag.sx) / r.width * 100, -5, 105);
  it.y = clamp(drag.oy + (e.clientY - drag.sy) / r.height * 100, -5, 105);
  el.style.left = it.x + "%"; el.style.top = it.y + "%";
});
const endDrag = () => { if (!drag) return; drag.el.classList.remove("dragging"); drag = null; save(); };
floor.addEventListener("pointerup", endDrag);
floor.addEventListener("pointercancel", endDrag);
floor.addEventListener("keydown", e => {
  const el = e.target.closest(".piece"); if (!el) return;
  const id = el.dataset.id === "card" ? "card" : +el.dataset.id, it = getItem(id);
  const step = e.shiftKey ? 5 : 1;
  const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (mv) { e.preventDefault(); it.x += mv[0]; it.y += mv[1]; save(); drawFloor(); select(id); $(`.piece[data-id="${id}"]`, floor)?.focus(); }
  if (e.key === "Enter") select(id);
});
$("#pieceTools").addEventListener("click", e => {
  const act = e.target.dataset.act; if (!act || sel == null) return;
  const it = getItem(sel);
  if (act === "rotL") it.rot -= 12;
  if (act === "rotR") it.rot += 12;
  if (act === "big") it.w = Math.min(it.w * 1.12, 80);
  if (act === "small") it.w = Math.max(it.w / 1.12, 5);
  if (act === "front") it.z = uid++;
  if (act === "del") {
    if (sel === "card") state.card = null; else state.items = state.items.filter(i => i.id !== sel);
    sel = null; save(); drawFloor(); select(null); renderRundown(); return;
  }
  save(); drawFloor(); select(sel);
});
$$("#floors button").forEach(b => b.addEventListener("click", () => {
  state.floor = b.dataset.f; $$("#floors button").forEach(x => x.classList.toggle("on", x === b)); save(); drawFloor();
}));

/* ---------- rundown ---------- */
const SOURCES = [
  ["", "where's it from?"],
  ["brand", "brand"],
  ["offbrand", "offbrand / taobao"],
  ["second", "secondhand"],
  ["me", "handmade, by me"],
  ["friend", "handmade, by someone"],
  ["gen", "generated"]
];
const DETAIL = { "": "", brand: "which brand, which print", offbrand: "shop or seller (optional)", second: "bought from who", me: "how long it took (optional)", friend: "who made it", gen: "" };
const NEEDS = { brand: true, second: true, friend: true };
function renderRundown() {
  const ol = $("#rundown"); ol.replaceChildren();
  if (!state.items.length) { ol.innerHTML = `<li class="empty">nothing on the floor yet</li>`; return; }
  state.items.forEach(it => {
    const li = document.createElement("li");
    li.dataset.id = it.id;
    li.innerHTML = `<b></b><select aria-label="source"></select><input aria-label="details" maxlength="60">`;
    li.querySelector("b").textContent = PIECES[it.k].name;
    const s = li.querySelector("select"), inp = li.querySelector("input");
    SOURCES.forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; s.appendChild(o); });
    s.value = it.src || ""; inp.value = it.who || ""; inp.placeholder = DETAIL[s.value];
    s.addEventListener("change", () => { it.src = s.value; inp.placeholder = DETAIL[s.value]; li.classList.remove("bad"); save(); if (s.value === "gen") toast("read rule 4 before you post that."); });
    inp.addEventListener("input", () => { it.who = inp.value; li.classList.remove("bad"); save(); });
    ol.appendChild(li);
  });
}

/* ---------- mod check ---------- */
function inside(c) { return c && c.x > 4 && c.x < 96 && c.y > 4 && c.y < 96; }
$("#postCoord").addEventListener("click", () => {
  const out = $("#modCheck");
  const checks = [], items = state.items, c = state.card;
  const has = k => items.some(i => i.k === k);
  checks.push([items.length > 0, "something on the floor"]);
  checks.push([has("dress"), "a main piece (OP, JSK or skirt)"]);
  checks.push([has("shoes"), "shoes in the frame"]);
  checks.push([HEAD.some(has), "something on your head (bow, wig, clips)"]);
  checks.push([!!c, "a proof card"]);
  checks.push([inside(c), "the card is inside the frame"]);
  const word = c ? c.word.trim().toLowerCase() : "";
  const reshoot = word === LAST;
  checks.push([word === WORD || reshoot, reshoot ? "proof word is last week's (reshoot, noted)" : "this week's proof word"]);
  const missing = items.filter(i => !i.src || (NEEDS[i.src] && !i.who.trim()));
  checks.push([missing.length === 0, missing.length ? `rundown for: ${missing.map(i => PIECES[i.k].name).join(", ")}` : "a line in the rundown for every piece"]);
  $$("#rundown li").forEach(li => li.classList.toggle("bad", missing.some(m => String(m.id) === li.dataset.id)));
  const gen = items.filter(i => i.src === "gen");
  const ok = checks.every(x => x[0]) && !gen.length;
  let html = `<ul>${checks.map(([p, t]) => `<li class="${p ? "ok" : "no"}">${p ? "done:" : "missing:"} ${esc(t)}</li>`).join("")}</ul>`;
  if (gen.length) html += `<p class="verdict no">${esc(gen.map(i => PIECES[i.k].name).join(", "))} marked generated. Rule 4. A mod would remove this post and probably you.</p>`;
  else if (!ok) html += `<p class="verdict no">Not approved yet. Fix the red lines and try again. Nobody's in a hurry here.</p>`;
  else {
    const mine = store.get("bp_coords", []);
    const entry = { id: Date.now(), user: c.u, date: iso(today), note: $("#coordNote").value.trim(), reshoot, floor: state.floor,
      items: items.map(i => ({ ...i })), card: { ...c } };
    entry.comments = concrit(entry);
    mine.unshift(entry); store.set("bp_coords", mine.slice(0, 6));
    html += `<p class="verdict ok">Approved by ribbon_ghoul. It's at the top of coords this week.</p>`;
    renderCoords(); markCal();
    setTimeout(() => $("#p-coords").scrollIntoView({ behavior: "smooth" }), 600);
  }
  out.innerHTML = html;
});

/* concrit: what members would say. specific first, gentle second. */
function concrit(e) {
  const it = e.items, k = new Set(it.map(i => i.k));
  const hurt = it.filter(i => PIECES[i.k].group === "hurt").length;
  const src = new Set(it.map(i => i.src));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const c = [];
  if (src.has("me")) c.push(["pastel_bones", pick(["wait you MADE the " + PIECES[it.find(i => i.src === "me").k].name + "?? need a tutorial", "the handmade piece is the best thing on the floor and I mean that"])]);
  if (src.has("friend")) { const f = it.find(i => i.src === "friend"); c.push(["mintgrave", `tell ${f.who || "them"} the ${PIECES[f.k].name} is perfect`]); }
  if (src.has("second")) c.push(["kumo_chan", pick(["secondhand win, that print hardly shows up anymore", "lucky find. did it come with the matching socks?"])]);
  if (hurt === 0) c.push(["ribbon_ghoul", "this is a lovely sweet coord but where's the guro? tag it #sweet so nobody gets confused"]);
  else if (hurt > 5) c.push(["kumo_chan", "gentle concrit: this is tipping into costume. pick two hurt pieces and let the dress breathe"]);
  else c.push(["hollow.lamb", pick(["the hurt is balanced so well. cute first, wound second", "eyepatch + headbow is my favourite combo forever"])]);
  if (k.has("bow_1") && k.has("wig")) c.push(["mintgrave", "headbow on top of the beret is a lot of head. maybe one or the other?"]);
  if (!k.has("bow_2") && k.has("dress")) c.push(["pastel_bones", "a back bow would finish the silhouette"]);
  if (e.floor === "carpet") c.push(["hollow.lamb", "pink carpet?? your room is a coord too"]);
  if (e.reshoot) c.push(["ribbon_ghoul", "reshoot noted, thanks for saying so"]);
  return c.slice(0, 4);
}

/* ---------- coords this week ---------- */
const SEED = [
  { user: "hollow.lamb", date: "2041-03-10", note: "for the hospital-garden tea, wore it with grey tights", floor: "boards",
    items: [{ k: "dress", x: 46, y: 48, w: 48, rot: -3, src: "second", who: "lacemarket seller mintmortuary" }, { k: "bow_1", x: 47, y: 13, w: 20, rot: 8, src: "brand", who: "Sugar Infirmary, Syringe Garden print" }, { k: "shoes", x: 77, y: 82, w: 26, rot: 14, src: "offbrand", who: "" }, { k: "bandage", x: 20, y: 70, w: 26, rot: -30, src: "me", who: "" }, { k: "eyepatch", x: 80, y: 20, w: 16, rot: 10, src: "me", who: "" }, { k: "blood", x: 30, y: 30, w: 8, rot: 0, src: "me", who: "corn syrup + food dye" }],
    card: { u: "hollow.lamb", word: "lace", date: "2041-03-10", x: 18, y: 88, w: 24, rot: 4 },
    comments: [["kumo_chan", "the bandage across the corner of the frame is a good idea"], ["mintgrave", "grey tights with this is so correct"]] },
  { user: "mintgrave", date: "2041-03-11", note: "first full coord. my aunt did the bow", floor: "tatami",
    items: [{ k: "dress", x: 52, y: 50, w: 44, rot: 2, src: "brand", who: "Ward 6, Candy Ward OP" }, { k: "bow_2", x: 22, y: 24, w: 26, rot: -12, src: "friend", who: "my aunt Miho" }, { k: "wig", x: 82, y: 30, w: 24, rot: 6, src: "second", who: "ribbon_ghoul" }, { k: "shoes", x: 80, y: 80, w: 24, rot: -8, src: "brand", who: "Cherry Morgue" }, { k: "plaster", x: 24, y: 70, w: 13, rot: 20, src: "offbrand", who: "" }, { k: "plaster", x: 30, y: 78, w: 13, rot: -14, src: "offbrand", who: "" }],
    card: { u: "mintgrave", word: "lace", date: "2041-03-11", x: 22, y: 90, w: 24, rot: -5 },
    comments: [["hollow.lamb", "first coord and it already has a story. tell your aunt she's invited to tea"], ["ribbon_ghoul", "my old wig looks better on your floor than it ever did on mine"]] },
  { user: "pastel_bones", date: "2041-03-12", note: "yami kawaii day, mostly handmade", floor: "carpet",
    items: [{ k: "dress", x: 48, y: 46, w: 46, rot: -6, src: "me", who: "3 weekends" }, { k: "clip", x: 50, y: 10, w: 24, rot: 0, src: "offbrand", who: "" }, { k: "shoes", x: 24, y: 82, w: 26, rot: -10, src: "second", who: "kumo_chan" }, { k: "stitches", x: 74, y: 74, w: 22, rot: -20, src: "me", who: "" }, { k: "eyepatch", x: 78, y: 22, w: 16, rot: -8, src: "me", who: "" }],
    card: { u: "pastel_bones", word: "lace", date: "2041-03-12", x: 80, y: 90, w: 22, rot: 3 },
    comments: [["mintgrave", "three weekends!! the gathers are so even"], ["kumo_chan", "seeing my old shoes again makes me happy"]] }
];
const imgCache = {};
const loadImg = src => imgCache[src] || (imgCache[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
function paintFloor(x, type, S) {
  if (type === "boards") {
    const g = x.createLinearGradient(0, 0, S, 0); g.addColorStop(0, "#a77750"); g.addColorStop(.5, "#9a6c46"); g.addColorStop(1, "#ad7e58");
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.strokeStyle = "rgba(60,30,10,.35)"; for (let i = 0; i < S; i += S / 7) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, S); x.stroke(); }
  } else if (type === "carpet") {
    x.fillStyle = "#c9a3ad"; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .06})`; x.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
  } else {
    x.fillStyle = "#d4cd98"; x.fillRect(0, 0, S, S);
    x.strokeStyle = "rgba(90,100,40,.14)"; for (let i = 0; i < S; i += 5) { x.beginPath(); x.moveTo(0, i); x.lineTo(S, i); x.stroke(); }
    x.fillStyle = "rgba(60,70,20,.3)"; x.fillRect(S / 2 - 3, 0, 6, S);
  }
  const v = x.createRadialGradient(S * .4, S * .2, 0, S * .5, S * .5, S * .8);
  v.addColorStop(0, "rgba(255,240,200,.18)"); v.addColorStop(1, "rgba(0,0,0,.22)");
  x.fillStyle = v; x.fillRect(0, 0, S, S);
}
async function paintCoord(cv, e) {
  const S = cv.width, x = cv.getContext("2d");
  paintFloor(x, e.floor, S);
  const all = [...e.items.map((i, n) => ({ ...i, z: i.z ?? n })), { ...e.card, k: "card", z: e.card.z ?? 999 }].sort((a, b) => a.z - b.z);
  for (const it of all) {
    x.save();
    x.translate(it.x / 100 * S, it.y / 100 * S); x.rotate(it.rot * Math.PI / 180);
    x.shadowColor = "rgba(0,0,0,.3)"; x.shadowBlur = 6; x.shadowOffsetX = 2; x.shadowOffsetY = 4;
    if (it.k === "card") {
      const w = it.w / 100 * S, h = w * .62;
      x.fillStyle = "#fffef6"; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = "transparent";
      x.fillStyle = "#1a1a8a"; x.font = `${Math.round(h * .3)}px 'Reenie Beanie', cursive`;
      x.fillText(it.u, -w / 2 + 8, -h / 2 + h * .34);
      x.fillStyle = "#222"; x.font = `${Math.round(h * .26)}px 'Reenie Beanie', cursive`;
      x.fillText(it.word, -w / 2 + 8, -h / 2 + h * .62); x.fillText(it.date, -w / 2 + 8, -h / 2 + h * .88);
    } else {
      const im = await loadImg(PIECES[it.k].src);
      if (im) { const w = it.w / 100 * S, h = w * (im.naturalHeight / im.naturalWidth || .5); x.drawImage(im, -w / 2, -h / 2, w, h); }
    }
    x.restore();
  }
}
const SRC_LABEL = { brand: "", offbrand: "offbrand", second: "secondhand from", me: "handmade by me", friend: "handmade by", gen: "generated" };
function rundownText(i) {
  const n = PIECES[i.k].name, w = (i.who || "").trim();
  if (i.src === "brand") return `${n}: ${w}`;
  if (i.src === "second") return `${n}: secondhand from ${w}`;
  if (i.src === "friend") return `${n}: handmade by ${w}`;
  if (i.src === "me") return `${n}: handmade by me${w ? ` (${w})` : ""}`;
  return `${n}: ${SRC_LABEL[i.src] || "?"}${w ? `, ${w}` : ""}`;
}
function renderCoords() {
  const box = $("#coords"); box.replaceChildren();
  const mine = store.get("bp_coords", []).map(e => ({ ...e, mine: true }));
  [...mine, ...SEED].forEach(e => {
    const d = document.createElement("article");
    d.className = "coord" + (e.mine ? " mine" : "");
    const cv = document.createElement("canvas"); cv.width = cv.height = 520;
    cv.setAttribute("role", "img"); cv.setAttribute("aria-label", `flat lay by ${e.user}`);
    const b = document.createElement("div"); b.className = "coord-b";
    b.innerHTML = `<h3>${esc(e.user)} · ${esc(e.date)}${e.mine ? " · you" : ""}</h3>${e.note ? `<p class="note">${esc(e.note)}</p>` : ""}<ul>${e.items.map(i => `<li>${esc(rundownText(i))}</li>`).join("")}</ul>` +
      e.comments.map(([u, t]) => `<div class="cmt"><span><b>${esc(u)}</b>: ${esc(t)}</span></div>`).join("");
    if (e.mine) {
      const rm = document.createElement("button"); rm.className = "btn"; rm.type = "button"; rm.textContent = "delete entry"; rm.style.marginTop = "6px";
      rm.addEventListener("click", () => { store.set("bp_coords", store.get("bp_coords", []).filter(x => x.id !== e.id)); renderCoords(); markCal(); });
      b.appendChild(rm);
    }
    d.append(cv, b); box.appendChild(d);
    paintCoord(cv, e);
  });
}

/* ---------- calendar ---------- */
function markCal() {
  const y = today.getFullYear(), m = today.getMonth();
  $("#calTitle").textContent = today.toLocaleString("en-US", { month: "long", year: "numeric" });
  const g = $("#calGrid"); g.replaceChildren();
  "MTWTFSS".split("").forEach(c => { const s = document.createElement("span"); s.textContent = c; g.appendChild(s); });
  const first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const posted = new Set(store.get("bp_coords", []).map(e => e.date));
  for (let i = 0; i < first; i++) g.appendChild(document.createElement("span"));
  for (let d = 1; d <= days; d++) {
    const s = document.createElement("span"); s.textContent = d;
    const ds = iso(new Date(y, m, d));
    if ((d * 7 + m) % 5 === 0 || posted.has(ds)) s.classList.add("has");
    if (d === today.getDate()) s.classList.add("today");
    g.appendChild(s);
  }
}

/* ---------- tea party ---------- */
const sat = new Date(today); sat.setDate(today.getDate() + ((6 - today.getDay() + 7) % 7 || 7));
$("#teaWhen").textContent = `${iso(monday(today))} · for saturday ${iso(sat)}`;
const GUESTS = [
  ["ribbon_ghoul", "black-and-pink JSK, arm sling made from a sash"],
  ["kumo_chan", "the old Syringe Garden OP, finally hemmed"],
  ["hollow.lamb", "same as my last post but with the good socks"],
  ["mintgrave", "my aunt's bow and nothing else decided yet"],
  ["pastel_bones", "the handmade one. bandaged fingers, real this time (sewing)"],
  ["lace_coffin", "first meetup!! mint everything"],
  ["saint.sundae", "bringing scones, wearing whatever's clean"]
];
function renderGuests() {
  const me = store.get("bp_rsvp", null);
  const ol = $("#guests"); ol.replaceChildren();
  [...GUESTS, ...(me ? [[me.name, me.wear, true]] : [])].forEach(([n, w, you]) => {
    const li = document.createElement("li"); if (you) li.className = "you";
    li.innerHTML = `<b></b><em></em>`; li.querySelector("b").textContent = n; li.querySelector("em").textContent = w;
    ol.appendChild(li);
  });
  $("#teaCount").textContent = `${GUESTS.length + (me ? 1 : 0)} going · 0 photos`;
  const after = $("#afterParty");
  if (me) {
    after.hidden = false;
    after.innerHTML = `<b>See you at 3.</b> Phone in the basket by the door. This list is the only record the comm keeps of the afternoon. In a year, if someone asks what you wore, the answer will be the sentence you just wrote, and whoever was sitting across from you.`;
    $("#rsvpForm").hidden = true;
  }
}
$("#rsvpForm").addEventListener("submit", e => {
  e.preventDefault();
  store.set("bp_rsvp", { name: $("#rsvpName").value.trim(), wear: $("#rsvpWear").value.trim() });
  renderGuests();
});
const lastCoord = store.get("bp_coords", [])[0];
if (lastCoord) $("#rsvpWear").value = lastCoord.items.filter(i => PIECES[i.k].group === "wear").map(i => PIECES[i.k].name).join(", ").slice(0, 90);
const u0 = store.get("bp_user", "");
if (u0) { $("#whoami").textContent = u0; $("#cardUser").value = u0; $("#rsvpName").value = u0; }

/* ---------- comments on the feed post ---------- */
const FEED_CMTS = [
  ["saint.sundae", "the bows are too even. nobody's bow is that even. mine leans left and I love her", false],
  ["lace_coffin", "I thought it was a real brand release and went looking for the print. there's no print. it doesn't exist", false],
  ["hollow.lamb", "it looks like every coord averaged together", false],
  ["kumo_chan", "post removed in 7 days. screenshotting it is fine, reposting it isn't", true]
];
$$(".comments[data-thread=feed]").forEach(c => c.innerHTML = FEED_CMTS.map(([u, t, mod]) => `<div class="cmt${mod ? " mod" : ""}"><i>${mod ? "雲" : esc(u.slice(0, 2))}</i><span><b>${esc(u)}</b>: ${esc(t)}</span></div>`).join(""));

/* ---------- start ---------- */
$$("#floors button").forEach(b => b.classList.toggle("on", b.dataset.f === state.floor));
trayButtons(); drawFloor(); renderRundown(); renderCoords(); renderGuests(); markCal();
if (document.fonts) document.fonts.ready.then(renderCoords);
})();
