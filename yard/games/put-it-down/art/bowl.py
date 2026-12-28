#!/usr/bin/env python3
"""The water of the goldfish bowl, apart from its glass: art/relic.bowl.water.webp, out of art/relic.bowl.webp (take_in.py cuts that).

  python3 games/put-it-down/art/bowl.py

The lid (fight/lid.tsx) lays it over the glass and turns it the other way as the piano leans, so that the water stands level and the fish swims level
in it. It fills the whole square: what lies behind the glass's edge, or behind its neck, is the colour of the water, or of the air, at that height.
"""
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
glass = np.asarray(Image.open(HERE / "relic.bowl.webp").convert("RGBA")).astype(float)
h, w = glass.shape[:2]
y, x = np.mgrid[:h, :w]
rgb = glass[..., :3]
# The body of the glass is round, about half its width in radius, and its middle is a little over the middle of the picture.
cx, cy, r = w * 0.5, h * 0.516, w * 0.5
far = np.hypot(x - cx, y - cy) / r
blue = (rgb[..., 2] > rgb[..., 0] + 25) & (far < 0.86) & (y > h * 0.13) & (y < h * 0.86)
rows = np.array([np.median(rgb[i][blue[i]], 0) if blue[i].sum() > 3 else np.full(3, np.nan) for i in range(h)])
known = np.flatnonzero(~np.isnan(rows[:, 0]))
rows = np.stack([np.interp(np.arange(h), known, rows[known, c]) for c in range(3)], 1)
plain = np.repeat(rows[:, None], w, 1)
ease = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1)[..., None]
near = ease(-far, -0.88, -0.8) * ease(y / h, 0.12, 0.17) * ease(-y / h, -0.88, -0.84)
out = plain * (1 - near) + rgb * near
Image.fromarray(out.round().clip(0, 255).astype("uint8")).save(HERE / "relic.bowl.water.webp", quality=90, method=6)
print("relic.bowl.water", (w, h))
