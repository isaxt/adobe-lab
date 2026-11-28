/* bl00dy princess, 2041
   A coord maker whose output has to survive a community's rules.
   The point: the board can't tell a generated coord by looking at it.
   It tells by the rundown, which only exists if somebody did the work. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pick = a => a[Math.floor(Math.random() * a.length)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

/* ---------- old web furniture ---------- */
$$(".wc").forEach((el, i) => el.style.animationDelay = (i * 0.1) + "s");

const bg = $("#bgImg");
window.addEventListener("scroll", () => {
  bg.style.transform = "translateY(" + (-window.scrollY * 0.12) + "px)";
}, { passive: true });

// fake blood drops on click, but not while dragging pieces around
document.addEventListener("click", e => {
  if (e.target.closest(".tray, button, input, a")) return;
  for (let i = 0; i < 5; i++) {
    const d = document.createElement("div");
    d.className = "bdrop";
    d.style.left = (e.clientX + (Math.random() - 0.5) * 24) + "px";
    d.style.top = e.clientY + "px";
    d.style.animationDelay = (i * 0.07) + "s";
    d.style.width = (4 + Math.random() * 7) + "px";
    d.style.height = (7 + Math.random() * 11) + "px";
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 2200);
  }
});

// a counter that actually counts this browser's visits
const visits = store.get("bp_visits", 6660) + 1;
store.set("bp_visits", visits);
$("#ctr").textContent = String(visits).padStart(6, "0");

/* ---------- the closet ----------
   Each piece has a rundown line, the way lolitas list brand, source
   and who made what. The rundown is the provenance. */
const PIECES = [
  { id: "dress", name: "OP (one piece)", src: "img/dress.webp", w: 46,
    note: "sweet coat OP + bag. secondhand, 3rd owner. bought at the 2039 swap meet for 4,000 yen. re-hemmed by me." },
  { id: "wig", name: "wig", src: "img/wig.webp", w: 34,
    note: "copper curls, pink tips. restyled it myself, about 6 hrs w/ a steamer. the cap was mika's." },
  { id: "bow1", name: "headbow", src: "img/bow_1.webp", w: 26,
    note: "satin headbow, handsewn from the OP's offcuts so the pink matches exactly." },
  { id: "bow2", name: "star bow", src: "img/bow_2.webp", w: 24,
    note: "starfall bow. a gift from usagi_bandage at the tea party. she painted the stars." },
  { id: "clip", name: "clip trio", src: "img/clip.webp", w: 24,
    note: "star, heart, halo clips. 100 yen shop + resin, glued at 2am." },
  { id: "shoes", name: "shoes", src: "img/shoes.webp", w: 26,
    note: "platform tea party shoes. scuffed. walked to every meet since 2037." }
];

// first aid kit: the guro layer, drawn in SVG so it can sit on anything
const KIT = [
  { id: "bandage", name: "plaster", w: 18, note: "pastel plaster. the classic.",
    svg: '<svg viewBox="0 0 120 44"><rect x="2" y="6" width="116" height="32" rx="16" fill="#ffd9c7" stroke="#e8a78f" stroke-width="2"/><rect x="40" y="10" width="40" height="24" rx="4" fill="#fff1ea" stroke="#e8a78f"/><g fill="#e8a78f"><circle cx="50" cy="17" r="1.6"/><circle cx="60" cy="17" r="1.6"/><circle cx="70" cy="17" r="1.6"/><circle cx="50" cy="27" r="1.6"/><circle cx="60" cy="27" r="1.6"/><circle cx="70" cy="27" r="1.6"/></g><path d="M58 15c2 4 6 6 4 12" stroke="#cc0000" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>' },
  { id: "eyepatch", name: "eyepatch", w: 14, note: "heart eyepatch, lace edge. sewn from a hanky.",
    svg: '<svg viewBox="0 0 100 100"><path d="M50 88C18 64 6 46 6 30 6 16 17 6 30 6c9 0 16 5 20 12 4-7 11-12 20-12 13 0 24 10 24 24 0 16-12 34-44 58z" fill="#fff" stroke="#ffadd6" stroke-width="6" stroke-dasharray="2 4"/><path d="M50 74C26 56 18 44 18 32c0-8 6-14 13-14 8 0 14 6 19 14 5-8 11-14 19-14 7 0 13 6 13 14 0 12-8 24-32 42z" fill="#ffe3f1"/><path d="M6 32 0 30M94 32l6-2" stroke="#ffadd6" stroke-width="3"/></svg>' },
  { id: "drip", name: "fake blood", w: 12, note: "fake blood, corn syrup + food dye. washes out (mostly).",
    svg: '<svg viewBox="0 0 60 120"><path d="M4 8c10-6 42-6 52 0-4 6-8 6-10 16-2 12 2 30-4 44-3 7-9 8-11 1-3-10 0-22-4-30-3-6-7 18-9 32-1 8-8 9-9 1-2-12 4-36 0-50C8 14 6 12 4 8z" fill="#c4001d"/><ellipse cx="35" cy="96" rx="5" ry="8" fill="#c4001d"/><path d="M14 10c8-2 22-2 30 0" stroke="#ff5470" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>' },
  { id: "stitch", name: "stitches", w: 20, note: "drawn-on stitches. eyeliner pencil, very sad brown.",
    svg: '<svg viewBox="0 0 160 50"><path d="M6 26C40 18 110 34 154 22" stroke="#6b0f2a" stroke-width="3" fill="none"/><g stroke="#2a0010" stroke-width="3" stroke-linecap="round"><path d="M20 12l4 26"/><path d="M42 12l4 26"/><path d="M64 14l4 26"/><path d="M86 14l4 26"/><path d="M108 12l4 26"/><path d="M130 10l4 26"/></g></svg>' },
  { id: "pill", name: "pill", w: 12, note: "a pastel capsule charm. yami kawaii leftover from 2016.",
    svg: '<svg viewBox="0 0 100 50"><rect x="4" y="6" width="92" height="38" rx="19" fill="#bfe9ff" stroke="#7fb8d9" stroke-width="3"/><path d="M50 6h27a19 19 0 0 1 0 38H50z" fill="#ffadd6" stroke="#e07ab0" stroke-width="3"/><rect x="14" y="13" width="26" height="6" rx="3" fill="#fff" opacity=".7"/></svg>' },
  { id: "bow3", name: "gauze bow", w: 18, note: "gauze bandage tied into a bow. the guro headbow.",
    svg: '<svg viewBox="0 0 140 80"><path d="M70 40C50 10 14 4 8 18c-6 16 14 34 62 22zM70 40c20-30 56-36 62-22 6 16-14 34-62 22z" fill="#fbfbf6" stroke="#d8d4c8" stroke-width="3"/><g stroke="#e4e0d4" stroke-width="2"><path d="M20 16l18 18M28 12l20 20M110 12l-20 20M120 16l-18 18"/></g><rect x="62" y="30" width="16" height="20" rx="4" fill="#fbfbf6" stroke="#d8d4c8" stroke-width="3"/><path d="M60 50c-6 14-10 22-16 26M80 50c6 14 10 22 16 26" stroke="#d8d4c8" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="96" cy="26" r="5" fill="#c4001d" opacity=".75"/></svg>' }
];

const ALL = Object.fromEntries([...PIECES, ...KIT].map(p => [p.id, p]));

function pieceVisual(p) {
  if (p.svg) return p.svg;
  return `<img src="${p.src}" alt="">`;
}

function fillGrid(grid, list) {
  list.forEach(p => {
    const b = document.createElement("button");
    b.type = "button";
    b.title = "add " + p.name;
    b.innerHTML = pieceVisual(p) + `<span>${p.name}</span>`;
    b.addEventListener("click", () => addPiece(p.id));
    grid.appendChild(b);
  });
}
fillGrid($("#closetGrid"), PIECES);
fillGrid($("#kitGrid"), KIT);

/* ---------- the tray ---------- */
const tray = $("#tray");
const trayEmpty = $("#trayEmpty");
const state = { adjustments: 0, styleMs: 0, generated: false, started: 0, z: 1 };

function addPiece(id, x, y, rot) {
  const p = ALL[id];
  const el = document.createElement("div");
  el.className = "piece";
  el.dataset.id = id;
  el.style.width = p.w + "%";
  el.style.left = (x ?? 30 + Math.random() * 30) + "%";
  el.style.top = (y ?? 20 + Math.random() * 40) + "%";
  el.style.rotate = (rot ?? (Math.random() - 0.5) * 16) + "deg";
  el.style.zIndex = state.z++;
  el.innerHTML = pieceVisual(p);
  el.title = p.name + " (double click to remove)";
  tray.appendChild(el);
  enableDrag(el);
  if (!state.started) state.started = performance.now();
  if (x === undefined) { state.generated = false; state.adjustments++; }
  refresh();
  return el;
}

function enableDrag(el) {
  let sx, sy, ox, oy, moved = false, t0 = 0;
  el.addEventListener("pointerdown", e => {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    el.classList.add("dragging");
    el.style.zIndex = state.z++;
    const r = tray.getBoundingClientRect();
    sx = e.clientX; sy = e.clientY;
    ox = parseFloat(el.style.left) / 100 * r.width;
    oy = parseFloat(el.style.top) / 100 * r.height;
    moved = false; t0 = performance.now();
  });
  el.addEventListener("pointermove", e => {
    if (!el.hasPointerCapture(e.pointerId)) return;
    const r = tray.getBoundingClientRect();
    const nx = ox + e.clientX - sx, ny = oy + e.clientY - sy;
    el.style.left = Math.max(-10, Math.min(95, nx / r.width * 100)) + "%";
    el.style.top = Math.max(-10, Math.min(95, ny / r.height * 100)) + "%";
    moved = true;
  });
  el.addEventListener("pointerup", () => {
    el.classList.remove("dragging");
    if (moved) {
      state.adjustments++;
      state.styleMs += performance.now() - t0;
      state.generated = false;   // touching it by hand makes it yours again
      refresh();
    }
  });
  el.addEventListener("dblclick", () => { el.remove(); state.adjustments++; refresh(); });
}

$("#clearBtn").addEventListener("click", () => {
  $$(".piece", tray).forEach(p => p.remove());
  Object.assign(state, { adjustments: 0, styleMs: 0, generated: false, started: 0 });
  refresh();
});

// the shortcut: a complete, tidy coord in no time at all
const GEN_LAYOUT = [
  ["dress", 27, 22, 0], ["wig", 3, 4, -6], ["bow1", 6, 2, 8], ["shoes", 68, 70, 10],
  ["clip", 70, 10, -4], ["bow2", 70, 30, 6], ["bandage", 40, 70, -12], ["eyepatch", 10, 66, 10]
];
$("#genBtn").addEventListener("click", () => {
  $$(".piece", tray).forEach(p => p.remove());
  GEN_LAYOUT.forEach(([id, x, y, r]) => addPiece(id, x, y, r));
  Object.assign(state, { adjustments: 0, styleMs: 0, generated: true, started: performance.now() });
  refresh();
});

/* ---------- rundown + stats ---------- */
const rundown = $("#rundown");
const trayStats = $("#trayStats");
const fmt = ms => { const s = Math.round(ms / 1000); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };

function onTray() { return $$(".piece", tray).map(el => el.dataset.id); }

function refresh() {
  const ids = onTray();
  trayEmpty.hidden = ids.length > 0;
  rundown.innerHTML = "";
  if (!ids.length) {
    rundown.innerHTML = '<li class="muted">nothing yet. every piece u add gets a line here.</li>';
  }
  const seen = new Set();
  ids.forEach(id => {
    if (seen.has(id)) return; seen.add(id);
    const p = ALL[id];
    const li = document.createElement("li");
    const b = document.createElement("b");
    b.textContent = p.name;
    li.appendChild(b);
    if (state.generated) {
      li.classList.add("unknown");
      li.appendChild(document.createTextNode("source: ??? (came with the auto-coord)"));
    } else {
      li.appendChild(document.createTextNode(p.note));
    }
    rundown.appendChild(li);
  });
  trayStats.textContent = `${ids.length} piece${ids.length === 1 ? "" : "s"} · ${state.adjustments} adjustments · ${fmt(state.styleMs)} styling`;
}
refresh();

/* ---------- snap board ----------
   Replies follow the board rules. Nobody judges the picture, they
   judge the rundown and the effort, which is O'Brien and Ianni's
   point: distinction moves from the object to how you engage. */
const feed = $("#feed");
const MEMBERS = ["usagi_bandage", "kumo_chan", "lacemonster77", "syrup_heart", "nanami.exe", "ribbon_ghoul", "tea_party_ruri"];
const MODS = ["mod_kumo", "mod_hime"];

function makePost({ who, when, text, snap, replies, removed }) {
  const post = document.createElement("article");
  post.className = "post";
  const s = document.createElement("div");
  s.className = "post-snap";
  if (snap) s.appendChild(snap);
  if (removed) {
    const r = document.createElement("div");
    r.className = "removed"; r.textContent = "[ removed ]";
    s.appendChild(r);
  }
  const body = document.createElement("div");
  body.className = "post-body";
  const head = document.createElement("div");
  head.className = "post-head";
  head.innerHTML = `<span class="who"></span> · <span class="when"></span>`;
  head.querySelector(".who").textContent = who;
  head.querySelector(".when").textContent = when;
  const t = document.createElement("p");
  t.className = "post-text"; t.textContent = text;
  const ul = document.createElement("ul");
  ul.className = "replies";
  body.append(head, t, ul);
  post.append(s, body);
  (replies || []).forEach(r => addReply(ul, r));
  return { post, ul, snapBox: s };
}

function addReply(ul, [who, text, mod]) {
  const li = document.createElement("li");
  if (mod) li.classList.add("mod");
  const b = document.createElement("b");
  b.textContent = who + ": ";
  li.append(b, document.createTextNode(text));
  ul.appendChild(li);
}

// seed the board with older posts so it feels lived in
const seedImg = src => { const i = document.createElement("img"); i.src = src; i.alt = ""; i.className = "snap-img"; return i; };
[
  { who: "usagi_bandage", when: "3 days ago", text: "tea party coord!! gauze bow + the strawberry OP. rundown in comments bc i ran out of characters", snap: seedImg("img/bow_2.webp"),
    replies: [["kumo_chan", "the painted stars!!! did u do those freehand"], ["usagi_bandage", "yes and i will never do it again (i will)"]] },
  { who: "promptqueen_ai", when: "5 days ago", text: "new lolita look ✨ ultra detailed pastel gothic princess", snap: seedImg("img/dress.webp"), removed: true,
    replies: [["mod_hime", "removed, rule 2. no rundown, and the bag has three handles.", true], ["lacemonster77", "the petticoat was floating lol"]] },
  { who: "ribbon_ghoul", when: "1 week ago", text: "first guro coord, be nice (rule 5). the eyepatch is from my grandma's hanky", snap: seedImg("img/shoes.webp"),
    replies: [["tea_party_ruri", "grandma hanky eyepatch is the most guro thing i've ever heard. welcome"], ["syrup_heart", "socks would help!! but the shoes carry"]] }
].forEach(p => feed.appendChild(makePost(p).post));

const postBtn = $("#postBtn");
postBtn.addEventListener("click", () => {
  const ids = onTray();
  if (!ids.length) { postBtn.textContent = "tray is empty !!"; setTimeout(() => postBtn.textContent = "post 2 snap board ♥", 1400); return; }

  // snapshot: a frozen copy of the tray
  const snap = tray.cloneNode(true);
  snap.removeAttribute("id");
  $$(".tray-empty", snap).forEach(n => n.remove());
  const me = store.get("bp_name", "") || "u";
  const elapsed = state.started ? performance.now() - state.started : 0;
  const text = state.generated
    ? "new coord ✨ pastel guro princess look"
    : `my coord!! ${ids.length} pieces, rundown below. took me ${fmt(elapsed)} to lay out`;
  const { post, ul, snapBox } = makePost({ who: me, when: "just now", text, snap });
  feed.prepend(post);
  post.scrollIntoView({ behavior: "smooth", block: "center" });

  const replies = judge(ids, elapsed);
  let delay = 900;
  replies.forEach(r => {
    const typing = document.createElement("li");
    setTimeout(() => {
      typing.className = "typing"; typing.textContent = r[0] + " is typing...";
      ul.appendChild(typing);
    }, delay - 700);
    setTimeout(() => {
      typing.remove();
      addReply(ul, r);
      if (r[3] === "remove") {
        const rm = document.createElement("div");
        rm.className = "removed"; rm.textContent = "[ removed ]";
        snapBox.appendChild(rm);
      }
    }, delay);
    delay += 1200 + Math.random() * 1400;
  });
});

function judge(ids, elapsed) {
  const has = id => ids.includes(id);
  const kit = ids.filter(id => KIT.some(k => k.id === id)).length;
  const head = has("wig") || has("bow1") || has("bow2") || has("bow3");
  const r = [];

  if (state.generated) {
    r.push([pick(MEMBERS), "wait the rundown is all question marks??"]);
    r.push([pick(MEMBERS), "it's pretty but it looks like it was never on a floor. everything is so... centered"]);
    r.push([pick(MODS), "removed, rule 2. if u want to post, move the pieces urself and tell us where they came from ♡", true, "remove"]);
    return r;
  }
  if (!has("dress")) r.push([pick(MEMBERS), "cute pieces but where's the OP?? guro starts from a real coord"]);
  if (!head) r.push(["syrup_heart", "no headwear :( a headbow would pull it together (said with love, rule 5)"]);
  if (has("dress") && head) r.push([pick(MEMBERS), "the base coord is so solid. sweet first, then hurt. textbook"]);
  if (kit === 0) r.push(["ribbon_ghoul", "this is a lovely sweet coord!! but this is the guro board, where's the first aid"]);
  else if (kit >= 5) r.push(["lacemonster77", "SO much gauze. lace monster energy. i respect it"]);
  else r.push([pick(MEMBERS), "the " + ALL[ids.find(id => KIT.some(k => k.id === id))].name + " placement is perfect, cute and a little wrong"]);
  if (has("bow2")) r.push(["usagi_bandage", "is that my starfall bow!!! u credited me 😭"]);
  if (has("bow1") && has("dress")) r.push(["tea_party_ruri", "matching the headbow to the OP offcuts is such a seamstress move"]);
  if (state.adjustments > 12 || elapsed > 60000) r.push([pick(MODS), `pinned. ${state.adjustments} adjustments, u can tell. see u at the tea party ♥`, true]);
  else r.push([pick(MEMBERS), "saving this for my next meet coord"]);
  return r.slice(0, 5);
}

/* ---------- guestbook ---------- */
const gbList = $("#gbList");
const SEED_GB = [
  { n: "kumo_chan", m: "still the best guro board on the web. 2009 me would be so proud", d: "2041-03-02" },
  { n: "ribbon_ghoul", m: "found this through a webring!! webrings are back??", d: "2040-11-19" },
  { n: "syrup_heart", m: "signed in 2006, signing again. hi to everyone still here", d: "2040-06-07" }
];
function renderGB() {
  gbList.innerHTML = "";
  [...store.get("bp_gb", []), ...SEED_GB].forEach(e => {
    const li = document.createElement("li");
    const b = document.createElement("b"); b.textContent = e.n;
    const t = document.createElement("time"); t.textContent = e.d;
    li.append(b, t, document.createElement("br"), document.createTextNode(e.m));
    gbList.appendChild(li);
  });
}
$("#gbForm").addEventListener("submit", e => {
  e.preventDefault();
  const n = $("#gbName").value.trim(), m = $("#gbMsg").value.trim();
  if (!n || !m) return;
  store.set("bp_name", n);
  const entries = store.get("bp_gb", []);
  entries.unshift({ n, m, d: new Date().toISOString().slice(0, 10) });
  store.set("bp_gb", entries.slice(0, 30));
  e.target.reset();
  renderGB();
});
renderGB();
})();
