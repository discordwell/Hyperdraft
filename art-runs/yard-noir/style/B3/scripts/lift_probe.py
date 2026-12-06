"""A code-only test, no images spent: would a lighter band pass the gates and free the figures?

Three rounds of wording moved the band's median L* from 11 (r1) to 17-18 (r2, r3) and no further, while the kept
layout sentences still say "in shadow", "low and dark" and "dark where the characters stand". This lifts the band in
code, as a client colour grade could, and re-runs the same measures. It changes the mock only.

The lift: inside rows 38% to 82% of the plate (feathered over 3% at each edge), L*' = L* + 20 (1 - L*/100)^2 in
CIELAB, a and b unchanged, so a band at L* 17 goes to about 31 and a lit face at L* 70 moves by 2.

usage: python3 -I lift_probe.py     writes ../mock/lift/battle_<key>.png and ../mock/lift/numbers.json
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import compose as C  # noqa: E402
import gates as G  # noqa: E402
import hue as Hh  # noqa: E402
import measure as Mm  # noqa: E402

B3 = Path(__file__).resolve().parent.parent
OUT = B3 / 'mock' / 'lift'
LIFT = 20


def lift(im):
    a = np.asarray(im.convert('RGB')).astype(float)
    h = a.shape[0]
    y = np.arange(h) / h
    w = np.clip(np.minimum((y - 0.35) / 0.03, (0.85 - y) / 0.03), 0, 1)[:, None]
    L = Hh.lab(a)
    L[..., 0] = L[..., 0] + w * LIFT * (1 - L[..., 0] / 100) ** 2
    return Image.fromarray(np.clip(Hh.lab_to_rgb(L), 0, 255).astype(np.uint8)).convert('RGBA')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    plain_cover = C.cover
    C.cover = lambda path: lift(plain_cover(path))
    rg = G.ranges()
    res = {'method': __doc__, 'screens': {}}
    for key in C.CAST:
        im, placed = C.screen(key)
        im.save(OUT / f'battle_{key}.png')
        rgb = Mm.arr(im)
        r = Hh.measure(OUT / f'battle_{key}.png')
        res['screens'][key] = {
            'hue_failed': [k for k, v in G.hue_gates(r, rg).items() if not v['pass']],
            'hue': {k: r[k] for k in G.RANGE_KEYS},
            'edge': Mm.frame_numbers(rgb),
            'figures': {p['name']: Mm.figure_ground(rgb, Mm.placed_mask(p))['lost_edge_share'] for p in placed},
        }
        bg = Mm.arr(lift(Image.open(C.BGS[key]).convert('RGB')).convert('RGB').resize((1920, 1080)))
        res['screens'][key]['band_L'] = round(float(np.median(Mm.lab(bg)[430:880, :, 0])), 1)
        print(key, res['screens'][key]['band_L'], res['screens'][key]['hue_failed'], res['screens'][key]['figures'],
              res['screens'][key]['edge']['edge_share'], res['screens'][key]['edge']['edge_share_band'])
    (OUT / 'numbers.json').write_text(json.dumps(res, indent=1) + '\n')
