#!/usr/bin/env python3
"""How flat a plate is below its painted top, by strip: the share of edge pixels (Sobel magnitude over 24 on the
grey image, 4x downsampled) in horizontal strips of 0.1 of the height, and the sharpest row-to-row jump of the mean
colour (the seam), its y and size in ΔRGB.

  flatness.py IMG [IMG ...]
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

for f in sys.argv[1:]:
    im = Image.open(f).convert("RGB")
    im = im.resize((im.width // 4, im.height // 4))
    g = np.asarray(im.convert("L").filter(ImageFilter.FIND_EDGES), dtype=float)
    h = g.shape[0]
    strips = []
    for i in range(10):
        s = g[int(i * h / 10):int((i + 1) * h / 10)]
        strips.append(100 * (s > 24).mean())
    rgb = np.asarray(im, dtype=float)
    rows = rgb.mean(axis=1)
    jump = np.abs(np.diff(rows, axis=0)).sum(axis=1)
    j = int(jump[int(0.3 * h):int(0.9 * h)].argmax() + int(0.3 * h))
    print(f"{f.split('/')[-1]:44s} edges% by tenth: " + " ".join(f"{v:4.1f}" for v in strips) + f"   seam at y {j / h:.2f}: {jump[j]:.0f}")
