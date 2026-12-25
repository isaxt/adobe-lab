# Design system

This file records the palette, typefaces and layout idea for each page, as `NO-AI-SLOP.md` asks. Copy on every page follows `human-writing-conventions` (the attachment that came with it). Anything not listed here should not appear in the CSS.

## Rules applied to every page

- Body text at 16px or more, interface text at 12px or more, body line height 1.4 or more.
- No glows, coloured box-shadows, text-shadows, hard offset shadows, gradient text or side stripes on cards and quotes.
- No marquees, blinking text or pulsing dots. Motion is kept only where it does a job: the credits roll, incense burning, a breath guide, pets walking on the fan page.
- No section numbers ("01", "002 //"), no kickers above headings, no headings in all caps. Proper names keep their own spelling (NODE_04, SV-FARM).
- No emoji or decorative symbols (arrows, check marks, crosses) in interface text. A Windows close box is the one exception, because it is a control.
- Text contrast passes WCAG AA, checked with axe-core on every page.
- Radius scale: 2, 4 and 8px. Pill shapes only on small toggles.

## Index (Small Worlds)

- Layout idea: a projection room of screens, then an Apache-style directory listing. Everything else (dossier, shelf, appendix) hangs off the listing.
- Type: Big Shoulders Display 700/800 for headings (it reads like stencilled archive box labels), Atkinson Hyperlegible for body, Martian Mono for accession numbers, paths and data.
- Synthetic register: `#0d0216` ground, `#170527` second ground, `#efe6ff` text, `#b9a6d6` secondary text, `#c6f28a` accent, `#9b45e8` purple.
- Handmade register: `#ede7dc` ground, `#2a1660` text, `#5a4c78` secondary text, `#3e7d27` accent, `#5b2bc9` ink.
- The purple-to-green sky behind the ring is the only gradient on the site. It is there because the brief asked for the reference image's palette. No other gradient may be added.

## Scenes

Each scene is an in-world website, so it keeps the look of the community it shows. These are the deliberate choices, with the reason for each.

| Scene | Type | Palette | Allowed because |
| --- | --- | --- | --- |
| bl00dy_princess (Harajuku) | Zen Maru Gothic, Noto Serif JP, Reenie Beanie for handwriting | white, hospital pink `#f4b6c8`, blood `#9e0b22` | An old journal community layout. Floor textures in the composer show the floor you picked. |
| Altar//Glitch | Share Tech Mono, VT323, Noto Serif TC | near-black `#02020a`, cyan, gold, lacquer red | A devotional fan site. Incense and ember motion is the ritual itself. |
| SV-FARM (garden) | VT323, Press Start 2P | Windows 95 grey on navy | A fan page built from the game's own interface. Pixel fonts are the subject, so they run large (17 to 18px) to stay readable. |
| Data Woven (textile) | Commissioner, Courier Prime | woad indigo `#1f2c55` page, cotton `#f3f5f8` sheets, the dye-lot colours | A guild newsletter. The title is a cross-stitch image, so its capitals are stitches, not a heading. |
| NODE_04 (brutalism) | Barlow Condensed, IBM Plex Mono | black, off-white, signal red | A hackerspace page. The rack rails and ruled patch sheets are drawings of real objects. |
| Liminal (indie gallery) | Cormorant Garamond, Space Mono | gallery black, wall white `#ecebe6` | Labels are taped photocopies. Work titles keep the capitalisation their makers gave them. |
| Société (CRISPR surreal) | Cormorant Garamond, Space Mono, Reenie Beanie | lab black, bio green, specimen pink | Species names are set in italics because that is how binomial names are written. |
| dreams in compression artifacts | Courier Prime, Micro 5 | dusk purple collage | The floating dream fragments drift, which is the piece's main effect. |
| vessel (glitch zen) | Share Tech Mono, Cormorant Garamond | near-black, pale lilac, mint | Code blocks are fake program output and keep code formatting. |
| Sirocco (riso press) | Archivo Black, Archivo, Space Mono, Unbounded | paper `#f0ece4`, riso pink `#e5007e`, riso blue | The overprinted, misregistered title shows what the press does. Poster headlines print in capitals because that is the poster. |

## Copy

- Sentence case for headings, buttons and labels.
- Buttons say what happens: "Load into the rack", "Download your card (PNG)", "Sign the log".
- No invented sources. The appendix cites only the works listed in `sources.bib`, and quotes nothing that can't be checked there.
