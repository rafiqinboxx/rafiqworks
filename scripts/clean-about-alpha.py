"""
One-off: clean the alpha edges of character-about.png for the palette test.

The source has a near-binary alpha but its edge/transparent pixels carry a
near-white RGB, which composites as a light halo on colored (teal) backgrounds.
This:
  1. Decontaminates edge color  - pushes the figure's own colour outward into the
     thin edge band so feathered pixels blend figure->bg, never white->bg.
  2. Trims 1px off the outer alpha ring - bites off the outermost contaminated ring.
  3. Removes isolated specks via morphological reconstruction - preserves the FULL
     silhouette (only components that vanish under erosion are dropped; thin parts
     connected to the body are rebuilt).
  4. Feathers the alpha ~0.8px for a clean anti-aliased edge.

Writes character-about-clean.png. Never overwrites the original.
"""
import numpy as np
from PIL import Image, ImageFilter

SRC = "public/assets/character-about.png"
DST = "public/assets/character-about-clean.png"

im = Image.open(SRC).convert("RGBA")
arr = np.array(im).astype(np.float32)
rgb = arr[:, :, :3].copy()
alpha = arr[:, :, 3].copy()

H, W = alpha.shape
figure = alpha > 16                     # everything that is part of the cutout
core = alpha >= 250                     # solid interior to source colours from

# --- 1. colour decontamination: flood core colours outward a few px ---
filled = core.copy()
color = rgb.copy()
for _ in range(4):
    cnt = np.zeros((H, W), np.float32)
    acc = np.zeros((H, W, 3), np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy == 0 and dx == 0:
                continue
            sf = np.roll(np.roll(filled, dy, 0), dx, 1)
            sc = np.roll(np.roll(color, dy, 0), dx, 1)
            cnt += sf
            acc += sc * sf[:, :, None]
    newly = figure & ~filled & (cnt > 0)
    color[newly] = acc[newly] / cnt[newly][:, None]
    filled |= newly
rgb = color

# --- 3. speck removal via morphological reconstruction (silhouette-safe) ---
mask = Image.fromarray((figure * 255).astype("uint8"))
marker = mask.filter(ImageFilter.MinFilter(9))          # erode away thin specks
prev = None
for _ in range(60):                                     # geodesic dilation in mask
    grown = marker.filter(ImageFilter.MaxFilter(25))
    grown = Image.fromarray(np.minimum(np.array(grown), np.array(mask)))
    a = np.array(grown)
    if prev is not None and np.array_equal(a, prev):
        break
    prev = a
    marker = grown
body = np.array(marker) > 0                              # full body, specks gone

# --- 2. trim 1px outer ring + 4. feather ---
a_img = Image.fromarray(alpha.astype("uint8"))
a_eroded = a_img.filter(ImageFilter.MinFilter(3))        # 1px ring off
a_clean = np.array(a_eroded).astype(np.float32)
a_clean[~body] = 0                                       # drop specks from alpha
a_clean = np.array(
    Image.fromarray(a_clean.astype("uint8")).filter(ImageFilter.GaussianBlur(0.8))
).astype(np.float32)
a_clean[~body] = 0                                       # keep specks gone after blur

out = np.dstack([rgb, a_clean]).clip(0, 255).astype("uint8")
Image.fromarray(out, "RGBA").save(DST)

# report
al = a_clean
print("saved", DST, im.size)
print("opaque frac before/after:", round((alpha >= 250).mean(), 3), round((al >= 250).mean(), 3))
light_edge_before = int(((alpha > 0) & (alpha < 255) &
                         (arr[:, :, 0] > 200) & (arr[:, :, 1] > 195) & (arr[:, :, 2] > 170)).sum())
light_edge_after = int(((al > 0) & (al < 255) &
                        (out[:, :, 0] > 200) & (out[:, :, 1] > 195) & (out[:, :, 2] > 170)).sum())
print("light fringe px before/after:", light_edge_before, light_edge_after)
