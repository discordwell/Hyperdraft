#!/usr/bin/env python3
"""Art-hub: one picture's hue measure, as hue_topup3.py measures each (the probe's hue.py): the share of pixels
saturated red and orange (L* >= 20, C* >= 20), the same at any lightness, and the near-black share (L* < 20), plus
every hue band's share. usage: python3 -B hue_one.py IMG..."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'style' / 'B3' / 'scripts'))
import hue as H  # noqa: E402

for f in sys.argv[1:]:
    m = H.measure(f)
    rgb, mask = H.load(f)
    px = rgb[mask]; L = H.lab(px); C = np.hypot(L[:, 1], L[:, 2]); strong = C >= 20
    bands = H.band_of(H.hsv_hue(px[strong]))
    anyl = float(np.isin(bands, [0, 1]).sum()) / len(px)
    print(f"{Path(f).name:40s} red+orange {100*(m['bands']['red']+m['bands']['orange']):5.1f}  anyL {100*anyl:5.1f}  black {100*m['black']:5.1f}  bands " + " ".join(f"{k} {100*v:.0f}" for k, v in m['bands'].items()))
