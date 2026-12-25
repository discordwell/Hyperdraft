"""What lies round the snow of the map, cut free of it, and the three snowmen: python3 yard/games/santa/art/horizon.py [CUT], from the repository's root.

The three painted grounds (client/town/<area>/ground.webp as they were at 42dfd2cba6) had roads that led nowhere. Of each only the strip at the top and
what stands at its sides is kept, on nothing, as client/town/<area>/horizon.webp; the snow and every street on it is drawn (client/snow.tsx, streets.ts).
(the owner, 2026-12-25: "the roads are confusing")
CUT is a folder with the painted snowmen cut out, village.png, suburb.png and city.png: each goes to client/town/<area>/snowman.webp, twice as high as it stands.
"""
import io, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[4]
TOWN = "yard/games/santa/client/town"
# How far in from the sides, in px of the picture, something painted may stand, at the top of the snow and at its foot; past that all is snow.
SIDE = {"village": (74, 60), "suburb": (74, 66), "city": (176, 34)}
# From here down (a share of the height) there is no strip at the top any more.
STRIP = {"village": 0.215, "suburb": 0.17, "city": 0.1675}
# Ends of the old roads and walls that hung on at the sides, x0, y0, x1, y1 as shares.
GONE = {
    "village": [(0.028, 0.262, 0.05, 0.302), (0, 0.48, 0.05, 0.51), (0.955, 0.262, 0.969, 0.302), (0.955, 0.47, 0.972, 0.5), (0.962, 0.69, 1, 0.73), (0, 0.73, 0.06, 1)],
    "suburb": [(0, 0.347, 0.06, 1), (0.955, 0.43, 1, 1)],
    "city": [(0.038, 0.29, 0.085, 0.33), (0.0148, 0.505, 0.05, 0.55), (0.0148, 0.7, 0.05, 1), (0.9, 0.29, 0.9755, 0.33), (0.95, 0.505, 0.978, 0.55)],
}

for area in ("village", "suburb", "city"):
    raw = subprocess.run(["git", "show", f"42dfd2cba6:{TOWN}/{area}/ground.webp"], cwd=ROOT, capture_output=True, check=True).stdout
    im = np.asarray(Image.open(io.BytesIO(raw)).convert("RGB")).astype(int)
    h, w, _ = im.shape
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    snow = (b > 200) & (r > 70) & (b - r > 55) & (r < 200)
    if area == "city": snow |= (b > 150) & (b - r > 60) & (r > 60)
    y, x = np.mgrid[0:h, 0:w]
    top, foot = SIDE[area]
    edge = top + (foot - top) * np.clip((y / h - 0.15) / 0.5, 0, 1)
    middle = (x > edge) & (x < w - edge) & (y > STRIP[area] * h)
    # The snow is what hangs together with the middle.
    lab, _ = nd.label(snow | middle)
    free = lab == lab[int(h * 0.5), w // 2]
    free = nd.binary_closing(free, iterations=3) | free
    free = nd.binary_opening(free, iterations=2) | middle
    # Small islands left of the roads' own lines go too.
    keep, n = nd.label(~free)
    size = np.bincount(keep.ravel())
    keep = (keep > 0) & (size[keep] > 9000)
    for x0, y0, x1, y1 in GONE[area]: keep[(x >= x0 * w) & (x <= x1 * w) & (y >= y0 * h) & (y <= y1 * h)] = False
    keep = nd.binary_opening(keep, iterations=1)
    a = nd.gaussian_filter(keep.astype(float), 0.7)
    out = np.dstack([im, np.round(a * 255)]).astype(np.uint8)
    Image.fromarray(out, "RGBA").save(ROOT / TOWN / area / "horizon.webp", quality=86, method=6)
    print(area, (ROOT / TOWN / area / "horizon.webp").stat().st_size // 1024, "KB")
    if len(sys.argv) > 1:
        man = Image.open(Path(sys.argv[1]) / f"{area}.png").convert("RGBA")
        man = man.crop(man.getbbox())
        man.resize((round(man.width * 150 / man.height), 150), Image.LANCZOS).save(ROOT / TOWN / area / "snowman.webp", quality=90, method=6)
