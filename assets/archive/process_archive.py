"""Post-process the scene images into the two registers of the archive.

synthetic: purple-green gradient map, glow, chromatic split, scanlines, recovered-file damage
handmade:  two-colour riso/xerox print on paper, halftone dither, misregistered second drum

usage: python3 -I process_archive.py <project_root>
"""
import sys, os, glob, hashlib
import numpy as np
import cv2
from PIL import Image

ROOT = sys.argv[1]
OUT = os.path.join(ROOT, "assets", "archive")
os.makedirs(os.path.join(OUT, "scenes"), exist_ok=True)
os.makedirs(os.path.join(OUT, "frag"), exist_ok=True)
EXP = os.path.join(ROOT, "website_experiments")

SCENES = {
    "harajuku":   ("assets/experiments/harajuku_gore_main.webp", "harajuku_gore", ["dress", "bow_1", "shoes"]),
    "altar":      ("assets/experiments/hologram_shrine.webp", "hologram_digital_shrine", ["tech_altar2", "data_shrine", "relic_hologram"]),
    "garden":     ("assets/experiments/oldweb_sdv_main.webp", "oldweb_sdv", ["sdv_background_2", "woven_web", "popup_1"]),
    "loom":       ("assets/experiments/textile_main.webp", "textile_data", ["woodnotes", "emotional_density", "sleep_pattern"]),
    "brutal":     ("assets/experiments/brutalism_main.webp", "brutalism_electronics", ["chaos_bay", "system_core", "schema"]),
    "museum":     ("assets/experiments/indie_sculpture.webp", "indie_sculpture", ["room4", "room9", "panel_3"]),
    "biolab":     ("assets/experiments/surreal_biodesign_main.webp", "crispr_surreal", ["speculative_ears", "eye_microscopes", "mouth_books"]),
    "dreams":     ("assets/experiments/surrealism_main.webp", "surreal_website", ["checker_room", "hippo", "sun_stairs"]),
    "zendo":      ("assets/experiments/glitch_zen_main.webp", "glitch_zen", ["zen_koan3", "zen_koan5", "zen_symbol"]),
    "press":      ("assets/experiments/graphic_main.webp", "experimental_graphic", ["poster_1", "spirl_1", "orbs"]),
}

def hexrgb(h):
    h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)

# gradient map stops: deep violet shadows, electric purple, acid green light
SYN_STOPS = [(0.0, "#100318"), (0.30, "#4a1597"), (0.55, "#9b45e8"), (0.78, "#b8e98c"), (1.0, "#f4ffe0")]
lut = np.zeros((256, 3), np.float32)
for i in range(256):
    t = i / 255
    for (a, ca), (b, cb) in zip(SYN_STOPS, SYN_STOPS[1:]):
        if a <= t <= b:
            f = (t - a) / (b - a); lut[i] = hexrgb(ca) * (1 - f) + hexrgb(cb) * f; break
LUT = np.clip(lut, 0, 255).astype(np.uint8)

def load(path, maxw, bg):
    im = Image.open(path).convert("RGBA")
    im.thumbnail((maxw, maxw * 2), Image.LANCZOS)
    base = Image.new("RGBA", im.size, bg + (255,))
    base.alpha_composite(im)
    return np.asarray(base.convert("RGB"))

def rng_for(key):
    return np.random.default_rng(int(hashlib.md5(key.encode()).hexdigest()[:8], 16))

def damage(img, rng, strength=1.0):
    """recovered-file damage: shifted row bands, repeated blocks, a dropped stripe"""
    h, w = img.shape[:2]
    out = img.copy()
    for _ in range(int(rng.integers(2, 5) * strength)):
        y = int(rng.integers(0, h - 8)); bh = int(rng.integers(3, max(4, h // 28)))
        dx = int(rng.integers(-w // 9, w // 9))
        out[y:y + bh] = np.roll(out[y:y + bh], dx, axis=1)
    for _ in range(int(rng.integers(1, 3) * strength)):   # a smear of repeated 16px blocks, like a broken jpeg
        y = int(rng.integers(0, h - 16)) // 16 * 16; x0 = int(rng.integers(0, w // 2)) // 16 * 16
        run = int(rng.integers(4, 14))
        block = out[y:y + 16, x0:x0 + 16].copy()
        for k in range(run):
            x = x0 + k * 16
            if x + 16 <= w: out[y:y + 16, x:x + 16] = block
    if rng.random() < 0.6:   # a stripe that didn't come back
        y = int(rng.integers(h // 4, h - 6)); out[y:y + int(rng.integers(2, 5))] = (16, 3, 24)
    return out

def synthetic(rgb, rng):
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    gray = cv2.equalizeHist(gray) // 2 + gray // 2
    mapped = LUT[gray]
    out = cv2.addWeighted(mapped, 0.86, rgb, 0.14, 0)
    # glow from the bright parts, done small and scaled back up
    h, w = out.shape[:2]
    bright = np.where(gray[..., None] > 150, out, 0).astype(np.uint8)
    small = cv2.resize(bright, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), 6)
    glow = cv2.resize(small, (w, h), interpolation=cv2.INTER_LINEAR)
    out = 255 - cv2.multiply(255 - out, 255 - glow, scale=1 / 255)   # screen
    # chromatic split
    r, g, b = cv2.split(out)
    M1 = np.float32([[1, 0, 3], [0, 1, 0]]); M2 = np.float32([[1, 0, -3], [0, 1, 0]])
    r = cv2.warpAffine(r, M1, (w, h), borderMode=cv2.BORDER_REFLECT)
    b = cv2.warpAffine(b, M2, (w, h), borderMode=cv2.BORDER_REFLECT)
    out = cv2.merge([r, g, b])
    out = damage(out, rng)
    out[::3] = (out[::3].astype(np.uint16) * 92 // 100).astype(np.uint8)   # scanlines
    noise = np.repeat(rng.integers(0, 14, out.shape[:2], dtype=np.uint8)[..., None], 3, axis=2)
    return cv2.add(np.ascontiguousarray(out), noise)

BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32) / 16
PAPER = hexrgb("#efe9dd"); INK_A = hexrgb("#5b2bc9"); INK_B = hexrgb("#6fc24a")

def halftone(gray, cell):
    h, w = gray.shape
    small = cv2.resize(gray, (max(1, w // cell), max(1, h // cell)), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    sh, sw = small.shape
    thr = np.tile(BAYER, (sh // 4 + 1, sw // 4 + 1))[:sh, :sw]
    dots = (small < thr).astype(np.uint8) * 255
    return cv2.resize(dots, (w, h), interpolation=cv2.INTER_NEAREST)

def handmade(rgb, rng):
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    gray = cv2.convertScaleAbs(gray, alpha=1.35, beta=-30)
    h, w = gray.shape
    a = halftone(gray, 2).astype(np.float32) / 255                       # drum A: everything, purple
    mids = cv2.GaussianBlur(gray, (0, 0), 2)
    b = ((mids > 70) & (mids < 170)).astype(np.float32) * 0.85           # drum B: midtones, green
    dx, dy = int(rng.integers(-5, 6)), int(rng.integers(-4, 5))
    b = cv2.warpAffine(b, np.float32([[1, 0, dx], [0, 1, dy]]), (w, h), borderValue=0)
    paper = np.ones((h, w, 3), np.float32) * PAPER
    paper -= rng.normal(0, 6, (h, w, 1)).astype(np.float32)
    def lay(base, mask, ink, dens):
        tint = 1 - mask[..., None] * dens * (1 - ink / 255)
        return base * tint
    out = lay(paper, b, INK_B, 0.75 + rng.random() * 0.2)
    out = lay(out, a, INK_A, 0.88)
    speck = rng.random((h, w)) < 0.004                                   # ink dropout
    out[speck] = PAPER
    out = np.clip(out, 0, 255).astype(np.uint8)
    return damage(out, rng, 0.5)

def save(arr, path, q=78):
    Image.fromarray(arr).save(path, "WEBP", quality=q, method=4)

for key, (main, folder, frags) in SCENES.items():
    rng = rng_for(key)
    rgb = load(os.path.join(ROOT, main), 1000, (16, 3, 24))
    save(synthetic(rgb, rng), f"{OUT}/scenes/{key}_syn.webp")
    rgb2 = load(os.path.join(ROOT, main), 1000, (239, 233, 221))
    save(handmade(rgb2, rng), f"{OUT}/scenes/{key}_hand.webp")
    for i, name in enumerate(frags):
        p = os.path.join(EXP, folder, "img", name + ".webp")
        if not os.path.exists(p):
            cand = sorted(glob.glob(os.path.join(EXP, folder, "img", "*.webp")))
            p = cand[i % len(cand)]
        r2 = rng_for(key + str(i))
        save(synthetic(load(p, 520, (16, 3, 24)), r2), f"{OUT}/frag/{key}_{i}_syn.webp", 74)
        save(handmade(load(p, 520, (239, 233, 221)), r2), f"{OUT}/frag/{key}_{i}_hand.webp", 74)
    print("done", key)

# static for the scenes that didn't come back
for i in range(4):
    r = np.random.default_rng(100 + i)
    n = r.integers(0, 256, (150, 200), dtype=np.uint8)
    n = cv2.resize(n, (400, 300), interpolation=cv2.INTER_NEAREST)
    rows = r.integers(0, 300, 12)
    for y in rows: n[y:y + 3] = 255 - n[y:y + 3]
    save(synthetic(cv2.cvtColor(n, cv2.COLOR_GRAY2RGB), r), f"{OUT}/static_{i}.webp", 60)
print("static done")
