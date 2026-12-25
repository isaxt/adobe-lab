# Small Worlds, recovered index

The homepage is a recovered archive of subcultures found on a mirror server dated 2041. Ten entries came back whole; 24 survive only as names and rites.

- `index.html`, `styles.css`, `script.js`: the archive (projection ring, directory listing, dossiers, shelf of three, appendix with the essay's instruments).
- Two registers, toggled at the top: **synthetic** (purple to green) and **handmade** (paper and two riso inks). The choice persists and the scene tab follows it.
- `assets/archive/scenes`, `assets/archive/frag`: every scene image processed twice. `scripts`-side source: `process_archive.py`.
- `assets/archive/bar.js`: the small accession tab on each scene page, with a link back to the index.
- Shelf, witness marks and register are stored in this browser only (localStorage).
- Images are AI-generated, then chosen, edited and processed by hand. Change the tags in `script.js` if any of them are yours.
- `DESIGN.md`: palette, type and layout for the index and each scene, plus the few deliberate exceptions to `NO-AI-SLOP.md`.

---

# What will art look like?

Copy everything in this folder into the root of the project, next to `website_experiments/`. Replace files when asked, and merge folders when asked.

```
index.html
styles.css
script.js
assets/
  experiments/   web-sized .webp copies of the ten gallery images (1.7 MB total)
  mean/          ten pre-averaged frames for "The average of every choice"
  make_mean_frames.py
website_experiments/   the ten rebuilt experiment pages, each with its own img/ folder
experiment_assets/     (yours, unchanged; used as a fallback)
```

When it's in place, the root should hold `index.html`, `styles.css` and `script.js` side by side. If VS Code shows `script.js` or `styles.css` marked **D** (deleted), they aren't in the folder and the page will load without its styles and scripts.

## Images

The gallery loads from `assets/experiments/`. If a file there is missing, each image falls back to the original PNG in `experiment_assets/`, so the gallery shouldn't show alt text again either way. File names are case-sensitive on most web hosts, so keep them lowercase as shipped.

## Rebuilding the averaged frames

If you swap or add experiment images:

```
python3 assets/make_mean_frames.py path/to/folder_with_the_original_pngs .
```

That needs Pillow and NumPy. The frame order is listed in `SOURCES` in `script.js`.

## The experiments

Each folder in `website_experiments/` keeps its original page name, so the links from the main page still work. Every page now loads its pictures from its own `img/` folder (web-sized .webp copies, about 25 MB in total instead of roughly 520 MB). Once the new folders are in, the old `*_assets` folders inside each experiment aren't used any more. Keep them as originals or delete them.

Several experiments remember things between visits (the garden, the blanket, guestbooks, the shrine's names, the riso edition). That's stored in the browser with localStorage, so it's per browser and nothing leaves the visitor's computer.

Two of them work best on a local server (Live Server is fine) rather than opened straight from disk:
- glitch_zen: changing real JPEG bytes needs the server. Opened from disk it falls back to sliding strips of the image.
- experimental_graphic: prints still work from disk, but they won't be remembered after a reload.
