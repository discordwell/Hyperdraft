"""Share of each hue band among strongly coloured pixels (C* >= 20) at any lightness, the probe's hue.py bands, to
check whether a plate is led by orange or only looks so because its deep band counts as near-black (hue.py puts any
pixel under L* 20 in black, never in a hue).
usage: python3 -B hue_any_l.py IMAGE ... [--crop T,B]  (rows as fractions of the height)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'style' / 'B3' / 'scripts'))
import hue as H  # noqa: E402

args = [a for a in sys.argv[1:] if not a.startswith('--')]
crop = (0.0, 1.0)
if '--crop' in sys.argv:
    crop = tuple(float(v) for v in sys.argv[sys.argv.index('--crop') + 1].split(','))
    args = [a for a in args if a != sys.argv[sys.argv.index('--crop') + 1]]
for p in args:
    im = Image.open(p).convert('RGB')
    im.thumbnail((512, 512), Image.BOX)
    a = np.asarray(im, dtype=np.float64)
    a = a[int(crop[0] * a.shape[0]):int(crop[1] * a.shape[0])]
    rgb = a.reshape(-1, 3)
    L = H.lab(rgb)
    C = np.hypot(L[:, 1], L[:, 2])
    strong = C >= 20
    bands = H.band_of(H.hsv_hue(rgb[strong]))
    out = {b: round(float((bands == i).mean()), 3) for i, b in enumerate(H.BANDS) if (bands == i).any()}
    top = sorted(out.items(), key=lambda kv: -kv[1])[:4]
    print(f"{Path(p).name:36s} strong {strong.mean():.2f}  " + "  ".join(f"{k} {v:.2f}" for k, v in top))
