#!/usr/bin/env python3
"""Each screen's hues and figure band by the art check's own measure (measure.py's colour and plate edges), to see what
leads a screen and where its edges are: hues.py FILE..."""
import importlib.util
import math
import sys
from pathlib import Path

from PIL import Image

spec = importlib.util.spec_from_file_location("m", Path(__file__).resolve().parents[5] / "yard/tools/art/check/measure.py")
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)
for f in sys.argv[1:]:
    im, alpha = M.open_image(f)
    c = M.colour(M.colour_pixels(im, alpha, (0, 1, 0, 1), False))
    sat = c["saturated"]
    shares = {b: c["bands"][b] / sat for b in M.BANDS if sat and c["bands"][b] > 0.004}
    h = math.exp(-sum(p * math.log(p) for p in (c["bands"][b] / sat for b in M.BANDS) if p > 0))
    e = M.plate_edges(Image.open(f).convert("RGB"))["edge_share_band"]
    print(f"{Path(f).name}: {h:.2f} hues, band {e:.1%}, saturated {sat:.0%}, near-black {c['black']:.1%}, chroma {c['chroma']}:", ", ".join(f"{b} {v:.0%}" for b, v in sorted(shares.items(), key=lambda x: -x[1])))
