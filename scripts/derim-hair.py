"""
Targeted fix: remove the faint whitish rim along the TOP HAIRLINE only.

Starts from the CURRENT character-about-clean.png (keeps the fixed arm/torso gap).
Touches ONLY the top-of-head outer edge band: light rim pixels there are faded to
transparent by lightness (dark hair stays fully opaque, so hair shape + a natural
soft edge are preserved) and any residual edge colour is decontaminated toward the
neighbouring hair so no light tint remains. Nothing below the hair zone is altered.
"""
import numpy as np
from PIL import Image, ImageFilter

CLEAN = "public/assets/character-about-clean.png"
CHECK = "public/assets/character-about-on-teal-check.png"
TEAL = (46, 90, 82)

im = Image.open(CLEAN).convert("RGBA")
A = np.array(im).astype(np.float32)
rgb = A[:, :, :3]
alpha = A[:, :, 3]
H, W = alpha.shape

op = alpha > 16
trans = ~op
rows = op.sum(1)
top = int(np.argmax(rows > 20))            # first row of head

# Region = the HAIR zone only: a band from just above the head down ~200px.
# Anything lower (forehead/face/skin, shoulders, arm-torso gap, body) is excluded.
region = np.zeros((H, W), bool)
region[max(top - 6, 0): top + 200, :] = True

# Near the OUTER edge only (within 8px of transparent) so interior hair is untouched.
near = np.zeros((H, W), bool)
for dy in range(-8, 9):
    for dx in range(-8, 9):
        near |= np.roll(np.roll(trans, dy, 0), dx, 1)

luma = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]

# Rim = light pixels in the top-of-head edge band. Hair is dark (~60), rim ~170+.
rim = region & near & (luma > 150)

# Fade factor by lightness: luma 150 -> keep (1.0), luma >=192 -> drop (0.0).
factor = np.clip((192.0 - luma) / (192.0 - 150.0), 0.0, 1.0)
new_alpha = alpha.copy()
new_alpha[rim] = alpha[rim] * factor[rim]

# --- decontaminate: push dark hair colour outward into the rim band so any
#     surviving partial-alpha pixel carries hair colour, not white ---
hair_core = region & op & (luma < 110)     # confident dark hair
filled = hair_core.copy()
color = rgb.copy()
band = region & near                       # only repaint the edge band
for _ in range(5):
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
    newly = band & ~filled & (cnt > 0) & (luma > 150)   # only repaint light rim
    color[newly] = acc[newly] / cnt[newly][:, None]
    filled |= newly
rgb = color

out = np.dstack([rgb, new_alpha]).clip(0, 255).astype("uint8")
Image.fromarray(out).save(CLEAN)

bg = Image.new("RGBA", im.size, TEAL + (255,))
bg.alpha_composite(Image.fromarray(out))
bg.convert("RGB").save(CHECK)

# report
print("head top row", top)
print("rim pixels faded:", int(rim.sum()))
na = new_alpha
print("opaque frac before/after:", round((alpha >= 250).mean(), 4), round((na >= 250).mean(), 4))
# light rim remaining in upper-head edge band
rem = region & near & (na > 0) & (na < 250) & (luma > 150)
print("light partial rim px before/after:", int((region & near & (alpha > 0) & (alpha < 250) & (luma > 150)).sum()), int(rem.sum()))
