"""
Remove the baked-in checkerboard 'fake transparency' from the character art
and replace it with a real alpha channel.

Strategy: BFS flood-fill inward from every border pixel. A pixel counts as
background only if it is (a) low-saturation / grayish and (b) bright, which
matches the white+light-gray checkerboard but not the teal shirt, skin tones,
hair, or glasses. Flood-fill connectivity means light pixels INSIDE the
character (caught only if connected to the border) are preserved.

A short feather pass softens the silhouette so there is no hard halo on the
oatmeal site background.
"""
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

SRC = sys.argv[1]
DST = sys.argv[2]
# Optional thresholds: max channel spread + min brightness for "background-like".
# Defaults match the original checkerboard art; warmer beige bgs need ~50/175.
MAX_SPREAD = int(sys.argv[3]) if len(sys.argv) > 3 else 30
MIN_BRIGHT = int(sys.argv[4]) if len(sys.argv) > 4 else 165
# "global" as argv[5] keys out ALL bg-like pixels, not just border-connected
# ones. For art with enclosed holes showing the checkerboard (e.g. a network
# diagram), where flood-fill can't reach the interior.
GLOBAL = len(sys.argv) > 5 and sys.argv[5] == "global"

img = Image.open(SRC).convert("RGB")
arr = np.asarray(img).astype(np.int16)
h, w, _ = arr.shape

r = arr[:, :, 0]
g = arr[:, :, 1]
b = arr[:, :, 2]
mx = np.maximum(np.maximum(r, g), b)
mn = np.minimum(np.minimum(r, g), b)

# Background-like: low channel spread AND bright (checkerboard or pale beige).
grayish = (mx - mn) <= MAX_SPREAD
bright = mn >= MIN_BRIGHT
bg_like = grayish & bright

# BFS flood fill from the borders, restricted to bg_like pixels.
visited = np.zeros((h, w), dtype=bool)
q = deque()


def push(y, x):
    if 0 <= y < h and 0 <= x < w and not visited[y, x] and bg_like[y, x]:
        visited[y, x] = True
        q.append((y, x))


for x in range(w):
    push(0, x)
    push(h - 1, x)
for y in range(h):
    push(y, 0)
    push(y, w - 1)

while q:
    y, x = q.popleft()
    push(y + 1, x)
    push(y - 1, x)
    push(y, x + 1)
    push(y, x - 1)

# visited == the connected exterior checkerboard (or every bg-like pixel in
# global mode, for art with enclosed checkerboard holes).
mask = bg_like if GLOBAL else visited
alpha = np.where(mask, 0, 255).astype(np.uint8)
alpha_img = Image.fromarray(alpha, mode="L")

# Feather: blur the alpha slightly, then erode by keeping the min so the
# silhouette pulls IN a hair, eating the light fringe instead of leaving a halo.
blurred = alpha_img.filter(ImageFilter.GaussianBlur(1.2))
eroded = alpha_img.filter(ImageFilter.MinFilter(3))
feathered = np.minimum(np.asarray(blurred), np.asarray(eroded)).astype(np.uint8)

out = np.dstack([np.asarray(img), feathered])
Image.fromarray(out, mode="RGBA").save(DST)

removed = int(mask.sum())
print(f"{SRC} -> {DST}: removed {removed} px ({removed / (h * w) * 100:.1f}% background)")
