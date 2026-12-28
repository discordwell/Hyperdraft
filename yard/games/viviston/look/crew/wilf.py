"""Wilf Okafor's skin came out two shades too light: dark brown, as he is."""
import numpy as np
from PIL import Image
a = np.asarray(Image.open("sheets/s3-first.png").convert("RGB")).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
f = lambda v, lo, wide: np.clip((v - lo) / wide, 0, 1)
w = f(r, 118, 34) * f(r - g, 26, 14) * f(r - b, 46, 22); w[:, :1080] = 0; w[720:] = 0
# The cardigan is brown too, but duller: only what is as strong a colour as skin.
w *= f((r - b) / np.maximum(r, 1), 0.34, 0.08)
m = 1 - w[..., None] * (1 - np.array([0.66, 0.58, 0.56]))
Image.fromarray((a * m).round().astype(np.uint8)).save("sheets/s3.png")
