/* SMALL WORLDS · recovered-entry tab
   A small tab that frames each scene as an entry recovered into the
   index, with its accession number and a way back. Shadow DOM keeps it
   from touching the scene's own styles. */
(() => {
  const ENTRIES = {
    harajuku_gore: ["SW-003", "bl00dy princess"],
    hologram_digital_shrine: ["SW-007", "Order of the Luminous Lineage"],
    oldweb_sdv: ["SW-011", "Cozy Valley Webring"],
    textile_data: ["SW-014", "Data Woven"],
    brutalism_electronics: ["SW-019", "NODE_04"],
    indie_sculpture: ["SW-022", "Liminal"],
    crispr_surreal: ["SW-026", "Société d'Histoire Surnaturelle"],
    surreal_website: ["SW-029", "the dream reliquary"],
    glitch_zen: ["SW-031", "vessel"],
    experimental_graphic: ["SW-034", "Sirocco"]
  };
  const folder = location.pathname.split("/").slice(-2, -1)[0];
  const e = ENTRIES[folder];
  if (!e) return;
  let reg = "synthetic";
  try { reg = JSON.parse(localStorage.getItem("sw_reg")) || reg; } catch {}
  const hand = reg === "handmade";
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:2147483000;";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
  <style>
    :host { all: initial; }
    a, button { all: unset; cursor: pointer; }
    .tab { display: flex; align-items: center; gap: 10px; font: 400 12px/1.4 'Martian Mono', ui-monospace, Menlo, monospace;
      padding: 7px 10px; border-radius: 2px; border: 1px solid ${hand ? "rgba(91,43,201,.45)" : "rgba(198,242,138,.45)"};
      background: ${hand ? "#ede7dc" : "#0d0216"}; color: ${hand ? "#2a1660" : "#efe6ff"};
      }
    .acc { color: ${hand ? "#5b2bc9" : "#c6f28a"}; }
    .name { max-width: 34vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dim { color: ${hand ? "#5a4c78" : "#b9a6d6"}; }
    a:hover { text-decoration: underline; }
    button { text-decoration: underline; padding: 0 2px; }
    .tab.min .name, .tab.min .dim, .tab.min .back { display: none; }
    a:focus-visible, button:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }
  </style>
  <div class="tab" role="navigation" aria-label="Small Worlds archive">
    <span class="acc"></span><span class="name"></span><span class="dim">recovered entry</span>
    <a class="back" href="../../index.html#index">Back to the index</a>
    <button type="button">Hide</button>
  </div>`;
  root.querySelector(".acc").textContent = e[0];
  root.querySelector(".name").textContent = e[1];
  const tab = root.querySelector(".tab"), btn = root.querySelector("button");
  let min = false;
  try { min = sessionStorage.getItem("sw_tab_min") === "1"; } catch {}
  const apply = () => { tab.classList.toggle("min", min); btn.textContent = min ? "Show" : "Hide"; };
  btn.addEventListener("click", () => { min = !min; try { sessionStorage.setItem("sw_tab_min", min ? "1" : "0"); } catch {} apply(); });
  apply();
  const add = () => document.body.appendChild(host);
  document.body ? add() : addEventListener("DOMContentLoaded", add);
})();
