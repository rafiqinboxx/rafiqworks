"""
Precise cutout of the About portrait using rembg (AI segmentation + alpha matting).

Starts from the ORIGINAL flat RGB source (character-about.png in repo root) so we
do not compound the previous erosion artefacts. rembg's segmentation opens the
interior arm/torso negative space (which colour-key + erosion could not), and
alpha matting keeps fine hair while removing the light fringe.

Writes:
  public/assets/character-about-clean.png          (RGBA cutout)
  public/assets/character-about-on-teal-check.png  (composited on #2E5A52)
"""
import io
import numpy as np
from PIL import Image
from rembg import remove, new_session

SRC = "character-about.png"  # original flat RGB, repo root
DST = "public/assets/character-about-clean.png"
CHECK = "public/assets/character-about-on-teal-check.png"
TEAL = (46, 90, 82)

src = Image.open(SRC).convert("RGB")

# isnet-general-use gives crisper interior separation than u2net on this art.
session = new_session("isnet-general-use")

out = remove(
    src,
    session=session,
    alpha_matting=True,
    # Higher fg threshold => only very-confident pixels are locked as solid
    # foreground; lower bg threshold => more of the gap is locked as background.
    alpha_matting_foreground_threshold=240,
    alpha_matting_background_threshold=15,
    # Small erode keeps hair detail (a large erode would eat the hairline).
    alpha_matting_erode_size=3,
    post_process_mask=True,
)
if isinstance(out, (bytes, bytearray)):
    out = Image.open(io.BytesIO(out))
out = out.convert("RGBA")

arr = np.array(out)
alpha = arr[:, :, 3]
print("size", out.size)
print("alpha opaque frac (>=250):", round((alpha >= 250).mean(), 3))
print("alpha transparent frac (==0):", round((alpha == 0).mean(), 3))

out.save(DST)

# composite check on solid teal
bg = Image.new("RGBA", out.size, TEAL + (255,))
bg.alpha_composite(out)
bg.convert("RGB").save(CHECK)
print("wrote", DST, "and", CHECK)
