#!/usr/bin/env python3
"""Where a screen's edges are, as the art check counts them (measure.py's Sobel on the 1920x1080 cover), with the
figure band's rows marked: edges.py SCREEN OUT.png"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location("m", Path(__file__).resolve().parents[5] / "yard/tools/art/check/measure.py")
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)
im = Image.open(sys.argv[1]).convert("RGB")
e = M.edges(M.luma(np.asarray(M.cover(im)).astype(float)))
out = np.zeros(e.shape + (3,), np.uint8)
out[e] = (255, 255, 255)
a, b = M.BAND_ROWS
out[a - 2:a] = (255, 0, 120)
out[b:b + 2] = (255, 0, 120)
Image.fromarray(out).resize((960, 540)).save(sys.argv[2])
print(f"band {e[a:b].mean():.1%}; by fifth of the band's width:", " ".join(f"{e[a:b, i * 384:(i + 1) * 384].mean():.1%}" for i in range(5)))
