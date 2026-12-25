/* SEQUENCE_UNKNOWN, 2041
   An exquisite corpse drawn from the archive, then handed to a classifier
   that can only answer with categories. Whatever it can't classify is
   kept, and named by the person who made it. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

const F = [
  ["speculative_ears", "Observation Journals", "Books grown with ears. A listening archive: the society's minutes are read aloud to them every month."],
  ["mouth_books", "Volumes That Speak Back", "Mouths set into old ledgers. A member found them in an attic and swears they were already like that."],
  ["eyes_body_color", "Le Corps Surveillé", "A body charted at every scale at once, standing in a forest that charts it back."],
  ["chromosone_figure", "Chromosome, Unfolding", "From double helix to metaphase chromosome in one sheet, drawn as a textbook would, if the textbook dreamed."],
  ["surveillance_optics", "Field Optics (Direct View)", "Binoculars with eyes already in them. You look through someone else's looking."],
  ["micro_cell", "Photosynthetic Circuitry", "A chloroplast cut open to show circuit boards where the thylakoids should be."],
  ["neutral_map", "Neural Weight Matrix", "A speculative drawing of a model's weights as a crystal of cubes. Labelled by hand, so it's wrong in human ways."],
  ["eye_microscopes", "Eye Microscopes", "A bench of microscopes whose lenses are irises. The instrument and the subject are the same thing."],
  ["color_full", "Medical Chromatics", "Scans in false colour: heart, skull, pelvis, gut. Beautiful in a way their makers never intended."],
  ["tv_colorful", "Broadcast Bodies", "A wall of televisions playing the inside of people."],
  ["hand_trio", "Processor Offering", "Three bronze hands holding out three chips, like saints holding their relics."],
  ["dna_spiral", "The Rewired Helix", "Wires where hydrogen bonds should be. A drawing, not a protocol. Nothing in this archive is a protocol."],
  ["canal_bus", "Spinal Connector", "Canal afférent, canal efférent. A diagram of nerves translated into a bus."],
  ["microcontroller_diagram", "Retinal Circuit", "Photodiodes to optic nerve, by way of a microprocessor."],
  ["neuron_figure", "Figure 11-3", "A page from a textbook that doesn't exist, on how a neuron becomes a layer."],
  ["cartography", "Ocean Currents", "Sea temperature mapped as if the ocean had a fever chart."],
  ["crispr_map", "Atmospheric Turbulence", "Weather drawn as a grid of tiny arrows, each one slightly disobedient."],
  ["cells_up_close", "Nucleosome Landscape", "Chromatin as terrain. You could get lost in it, and members have."],
  ["mri_scan", "Sagittal Dream", "An MRI in colours the machine doesn't produce. A member repainted it by hand over a weekend."],
  ["ear_keys", "Ear Key Matrix", "A ring of keys whose bows are ears. Every frequency a lock."],
  ["eyes_trees", "Eyes in the Trees", "A birch forest that watches. The bark's eyes are a real thing birches do. These are just more literal."],
  ["eyes_trees_colorful", "Arboreal Chromatics", "The same forest in a different spectrum. The eyes stayed where they were."],
  ["cell", "Cell Surface", "A mitochondrion rendered like a glass toy. The membrane decides what is self."],
  ["cell_interior", "Cell Interior", "Everything the membrane was hiding. Organelles in permanent negotiation."]
];
const MEMBERS = ["nanami.exe", "Dr. Okafor", "the night custodian", "Breton's cat (honorary)", "lab tech Pim", "Ilse from Tuesdays"];
const img = i => `img/${F[i][0]}.webp`;

/* =========================================================
   CADAVRE EXQUIS
========================================================= */
const folds = $$(".fold");
const stepLabel = $("#stepLabel");
const fragName = $("#fragName");
const foldBtn = $("#foldBtn");
let parts, step, cursor, member;

function setStrip(n, i) { folds[n].querySelector(".strip").style.backgroundImage = `url(${img(i)})`; }

function start() {
  parts = [null, null, null];
  step = 0;
  cursor = Math.floor(Math.random() * F.length);
  member = MEMBERS[Math.floor(Math.random() * MEMBERS.length)];
  folds.forEach((f, n) => {
    f.classList.remove("open", "current");
    f.querySelector(".flap span").textContent = `FOLDED · ${["HEAD", "THORAX", "LIMBS"][n]}`;
  });
  $("#classifier").hidden = true;
  $("#accession").hidden = true;
  $("#paper").classList.remove("unfolded");
  foldBtn.disabled = false;
  foldBtn.textContent = "FOLD AND PASS ON";
  show();
}

function show() {
  if (step === 0 || step === 2) {
    const f = folds[step];
    f.classList.add("open", "current");
    setStrip(step, cursor);
    fragName.textContent = F[cursor][1];
    stepLabel.textContent = step === 0 ? "FOLD 1 OF 3 · YOU DRAW THE HEAD" : "FOLD 3 OF 3 · YOU DRAW THE LIMBS";
    $("#prev").disabled = $("#next").disabled = false;
  }
}

function pick(d) {
  if (step !== 0 && step !== 2) return;
  cursor = (cursor + d + F.length) % F.length;
  setStrip(step, cursor);
  fragName.textContent = F[cursor][1];
}
$("#prev").addEventListener("click", () => pick(-1));
$("#next").addEventListener("click", () => pick(1));
addEventListener("keydown", e => {
  if (e.target.matches("input")) return;
  if (e.key === "ArrowLeft") pick(-1);
  if (e.key === "ArrowRight") pick(1);
});

foldBtn.addEventListener("click", () => {
  if (step === 0 || step === 2) {
    parts[step] = cursor;
    const f = folds[step];
    f.classList.remove("open", "current");
    f.querySelector(".flap span").textContent = `FOLDED · ${step === 0 ? "HEAD" : "LIMBS"} · BY YOU`;
    if (step === 0) {
      // the sheet goes to a member, who draws the middle without seeing the head
      step = 1;
      foldBtn.disabled = true;
      $("#prev").disabled = $("#next").disabled = true;
      stepLabel.textContent = `FOLD 2 OF 3 · ${member.toUpperCase()} IS DRAWING THE THORAX`;
      fragName.textContent = "you can't look";
      folds[1].classList.add("current");
      setTimeout(() => {
        let m; do { m = Math.floor(Math.random() * F.length); } while (m === parts[0]);
        parts[1] = m;
        setStrip(1, m);
        folds[1].classList.remove("current");
        folds[1].querySelector(".flap span").textContent = `FOLDED · THORAX · BY ${member.toUpperCase()}`;
        step = 2;
        cursor = Math.floor(Math.random() * F.length);
        foldBtn.disabled = false;
        show();
      }, 1800);
    } else {
      step = 3;
      stepLabel.textContent = "ALL THREE FOLDS DRAWN";
      fragName.textContent = "nobody has seen it yet";
      $("#prev").disabled = $("#next").disabled = true;
      foldBtn.textContent = "UNFOLD THE SHEET";
    }
  } else if (step === 3) {
    step = 4;
    $("#paper").classList.add("unfolded");
    folds.forEach((f, n) => setTimeout(() => f.classList.add("open"), n * 350));
    stepLabel.textContent = "THE CREATURE";
    fragName.textContent = parts.map(p => F[p][1].split(" ")[0]).join(" / ");
    foldBtn.disabled = true;
    setTimeout(classify, 1400);
  }
});
$("#restartBtn").addEventListener("click", start);

/* =========================================================
   CLASSIFIER
   It can only answer with a row in its table.
========================================================= */
const CLASSES = ["Mammalia", "Aves", "Insecta", "Plantae", "Fungi", "Machina (device)", "Documentum (text)", "Pathologia (medical)"];
function classify() {
  const box = $("#classifier");
  const ul = $("#clBars");
  box.hidden = false;
  ul.replaceChildren();
  $("#clResult").textContent = "";
  // scores spread thin across every class: nothing wins
  const raw = CLASSES.map(() => Math.random() + .2);
  const sum = raw.reduce((a, b) => a + b, 0);
  const scores = raw.map(v => v / sum * (0.9 + Math.random() * 0.4));
  CLASSES.forEach((c, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span></span><span class="bar"><i></i><b class="thr"></b></span><span></span>`;
    li.children[0].textContent = c;
    li.children[2].textContent = scores[i].toFixed(2);
    ul.appendChild(li);
    setTimeout(() => li.querySelector("i").style.width = Math.min(100, scores[i] * 100) + "%", 80 + i * 120);
  });
  setTimeout(() => {
    const best = Math.max(...scores);
    $("#clResult").textContent = `NO CLASS ABOVE THRESHOLD 0.70 (BEST: ${best.toFixed(2)}). SPECIMEN FALLS OUTSIDE THE TAXONOMY. THE SOCIETY KEEPS IT. GIVE IT A NAME.`;
    $(".cl-title", box).textContent = "AUTO_TAXONOMY v9 // failed";
    $("#accession").hidden = false;
    $("#genus").focus();
  }, 2200);
}

/* =========================================================
   THE OUTSIDE
========================================================= */
const SEED = [
  { parts: [19, 8, 20], genus: "Clavis", species: "auscultans", note: "unlocks only when hummed at", by: "Dr. Okafor", date: "2041-02-14", no: 211 },
  { parts: [4, 22, 10], genus: "Specula", species: "devota", note: "watches the fume hood all night", by: "lab tech Pim", date: "2040-12-03", no: 187 },
  { parts: [0, 17, 7], genus: "Auricula", species: "bibliophila", note: "eats only footnotes", by: "Ilse from Tuesdays", date: "2040-09-21", no: 164 }
];
function renderOutside() {
  const grid = $("#outsideGrid");
  grid.replaceChildren();
  [...store.get("su_outside", []), ...SEED].forEach(s => {
    const card = document.createElement("article");
    card.className = "specimen";
    const mini = document.createElement("div");
    mini.className = "mini";
    s.parts.forEach(p => { const d = document.createElement("div"); d.style.backgroundImage = `url(${img(p)})`; mini.appendChild(d); });
    const h = document.createElement("h4"); h.textContent = `${s.genus} ${s.species}`;
    const n = document.createElement("p"); n.textContent = s.note || "no field note";
    const a = document.createElement("p"); a.className = "acc";
    a.textContent = `ACC. ${String(s.no).padStart(4, "0")} · drawn by ${s.by} · ${s.date} · class: none`;
    card.append(mini, h, n, a);
    grid.appendChild(card);
  });
}
$("#accession").addEventListener("submit", e => {
  e.preventDefault();
  const cap = v => v.trim().charAt(0).toUpperCase() + v.trim().slice(1).toLowerCase();
  const list = store.get("su_outside", []);
  const no = 212 + list.length;
  list.unshift({
    parts: [...parts], genus: cap($("#genus").value), species: $("#species").value.trim().toLowerCase(),
    note: $("#note").value.trim(), by: `you + ${member}`, date: (() => { const d = new Date(); d.setFullYear(d.getFullYear() + 15); return d.toISOString().slice(0, 10); })(), no
  });
  store.set("su_outside", list.slice(0, 24));
  renderOutside();
  e.target.reset();
  $("#accession").hidden = true;
  stepLabel.textContent = `ACCESSIONED AS NO. ${no}. NEW SHEET?`;
  $("#outside").scrollIntoView({ behavior: "smooth" });
});

/* =========================================================
   THE CABINET: one drawer open at a time
========================================================= */
const LABELS = ["ledgers w/ ears", "ledgers w/ mouths", "body, charted", "chromosome", "binoculars (occupied)", "leaf circuit", "weights, crystal", "iris lenses",
  "false colour scans", "TVs of insides", "3 hands, 3 chips", "helix (wired)", "spine bus", "retina chip", "fig. 11-3", "ocean fever",
  "small arrows", "chromatin terrain", "MRI repainted", "ear keys", "birches (watching)", "birches, other light", "mitochondrion", "cell, inside"];
const looked = new Set(store.get("su_looked", []));
let open = -1;
const cab = $("#cabinet"), view = $("#drawerView");
F.forEach(([file, title, desc], i) => {
  const d = document.createElement("button");
  d.type = "button"; d.className = "drawer"; d.setAttribute("role", "listitem");
  d.innerHTML = `<span class="lbl"></span><span class="pull" aria-hidden="true"></span><span class="no"></span>`;
  d.querySelector(".lbl").textContent = LABELS[i] || title;
  d.querySelector(".no").textContent = `S_${String(i + 1).padStart(3, "0")}`;
  d.setAttribute("aria-label", `drawer ${i + 1}, labelled ${LABELS[i]}`);
  if (looked.has(i)) d.classList.add("seen");
  d.addEventListener("click", () => openDrawer(i));
  cab.appendChild(d);
});
function openDrawer(i) {
  const drawers = $$(".drawer", cab);
  if (open === i) { drawers[i].classList.remove("open"); open = -1; view.innerHTML = '<p class="dv-empty">all drawers shut. pick a label.</p>'; return; }
  if (open >= 0) {
    view.innerHTML = `<p class="dv-empty">drawer ${open + 1} is still open and Pim has the magnifier. close it first.</p>`;
    drawers[open].animate?.([{ transform: "translateY(0)" }, { transform: "translateY(-3px)" }, { transform: "translateY(0)" }], 220);
    setTimeout(() => { if (open >= 0) showDrawer(open); }, 1400);
    return;
  }
  open = i; drawers[i].classList.add("open", "seen");
  looked.add(i); store.set("su_looked", [...looked]);
  showDrawer(i);
}
function showDrawer(i) {
  const [file, title, desc] = F[i];
  const by = MEMBERS[(i * 5 + 1) % MEMBERS.length];
  view.innerHTML = `<figure><img alt=""><figcaption></figcaption></figure><p class="dv-code"></p><h3></h3><p class="dv-desc"></p><p class="dv-by"></p><button type="button" class="btn ghost">CLOSE THE DRAWER</button>`;
  view.querySelector("img").src = `img/${file}.webp`; view.querySelector("img").alt = title;
  view.querySelector("figcaption").textContent = `label, in ${by}'s hand: “${LABELS[i]}”`;
  view.querySelector(".dv-code").textContent = `S_${String(i + 1).padStart(3, "0")} · class: none`;
  view.querySelector("h3").textContent = title;
  view.querySelector(".dv-desc").textContent = desc;
  view.querySelector(".dv-by").textContent = `drawn by ${by} · used in ${7 + (i * 13) % 40} corpses so far`;
  view.querySelector("button").addEventListener("click", () => openDrawer(i));
  $("#looked").textContent = `you've opened ${looked.size} of ${F.length} drawers. nobody has opened all of them in one sitting. the magnifier gets warm.`;
}
$("#looked").textContent = looked.size ? `you've opened ${looked.size} of ${F.length} drawers.` : "";

$("#motionForm").addEventListener("submit", e => {
  e.preventDefault();
  const m = store.get("su_motions", []); m.push($("#motion").value.trim()); store.set("su_motions", m.slice(-5));
  e.target.reset(); renderMotions();
});
function renderMotions() {
  $$("#mins li.mine").forEach(x => x.remove());
  store.get("su_motions", []).forEach((t, k) => {
    const li = document.createElement("li"); li.className = "mine";
    li.innerHTML = `<b>${6 + k}.</b> <span></span> <i>(tabled by a visitor, to be read aloud Tuesday)</i>`;
    li.querySelector("span").textContent = `Motion: ${t}.`;
    $("#mins").appendChild(li);
  });
}
renderMotions();

renderOutside();
start();
})();
