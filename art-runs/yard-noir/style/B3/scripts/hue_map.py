"""Paint what hue.py counts, pixel by pixel, beside the image: black, white, grey (neutral), light grey (muted),
or the pure colour of the pixel's hue band. usage: python3 -I hue_map.py <image> <out.png> [--crop T,B,L,R]"""
import colorsys
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hue as Hh  # noqa: E402

src, out = sys.argv[1], sys.argv[2]
crop = tuple(float(x) for x in sys.argv[4].split(',')) if len(sys.argv) > 4 else (0, 1, 0, 1)
rgb, mask = Hh.load(src, crop)
L = Hh.lab(rgb)
C = np.hypot(L[..., 1], L[..., 2])
black, white = L[..., 0] < 20, (L[..., 0] > 88) & (C < 15)
neutral = (C < 12) & ~black & ~white
muted = (C >= 12) & (C < 20) & ~black & ~white
band = Hh.band_of(Hh.hsv_hue(rgb))
pure = np.array([[int(v * 255) for v in colorsys.hsv_to_rgb(b * 30 / 360, 1, 1)] for b in range(12)])
m = pure[band].astype(float)
m[neutral], m[muted], m[black], m[white] = 110, 185, 0, 255
m[~mask] = (40, 40, 40)
im = np.concatenate([rgb, np.full((rgb.shape[0], 8, 3), 40.0), m], 1)
Image.fromarray(im.astype(np.uint8)).save(out)
print(out)
