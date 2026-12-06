#!/usr/bin/env python3
"""Top-up 2: the hue spread of the new and changed pictures against the set, with the probe's hue.py (style/B3):
per image, the share of pixels that are saturated red and orange (L* >= 20, C* >= 20), the same at any lightness,
and the near-black share (L* < 20), then the mean over each group. Writes JSON to the path given.

usage: python3 -B hue_topup2.py BEFORE_FINALS AFTER_FINALS OUT.json
"""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'style' / 'B3' / 'scripts'))
import hue as H  # noqa: E402

before, after, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
RUNS = Path(__file__).resolve().parents[2]

def files(d, pred):
    return sorted(p for p in d.iterdir() if p.suffix in ('.webp', '.png') and pred(p.stem))

def one(p):
    m = H.measure(str(p))
    rgb, mask = H.load(str(p))
    px = rgb[mask]; L = H.lab(px); C = np.hypot(L[:, 1], L[:, 2]); strong = C >= 20
    bands = H.band_of(H.hsv_hue(px[strong]))
    anyl = float(np.isin(bands, [0, 1]).sum()) / len(px)
    return {'red+orange': m['bands']['red'] + m['bands']['orange'], 'red+orange anyL': anyl, 'black': m['black']}

def group(ps):
    rows = [one(p) for p in ps]
    return {'n': len(rows), **{k: round(100 * float(np.mean([r[k] for r in rows])), 1) for k in rows[0]}} if rows else {'n': 0}

NEW_BUSTS = ['landlady', 'drifter', 'desk_sergeant', 'brakeman', 'motorman', 'super', 'housekeeper']
NEW_PEOPLE = ['driver', 'drifter', 'desk_sergeant', 'brakeman', 'motorman', 'super', 'housekeeper']
LEFT = ['lips.left', 'force.left', 'boot.left']
PLATES = ['bg.case.somebodys_been_in_her_room', 'bg.case.a_truck_off_pier_nine_act1', 'bg.district.flats']
res = {
    'new busts': group([after / f'bust.{n}.webp' for n in NEW_BUSTS]),
    'set busts': group(files(before, lambda s: s.startswith('bust.'))),
    'new people': group([p for n in NEW_PEOPLE for p in files(after, lambda s, n=n: s == f'person.{n}')]),
    'top-up 1 people': group(files(before, lambda s: s.startswith('person.'))),
    'Augie facing left': group([p for n in LEFT for p in files(after, lambda s, n=n: s == f'char.augie.{n}')]),
    'Augie, his nine': group(files(before, lambda s: s.startswith('char.augie.'))),
    'card Sneaky Pete': group(files(after, lambda s: s == 'card.sneaky_pete')),
    'set cards': group(files(before, lambda s: s.startswith('card.'))),
    'repainted plates': group([p for n in PLATES for p in files(after, lambda s, n=n: s == n)]),
    'their earlier pictures': group([RUNS / 'rejected' / 'B' / f'{n}.a1.png' for n in PLATES]),
    'set plates': group(files(before, lambda s: s.startswith('bg.'))),
    'whole set before': group(files(before, lambda s: True)),
    'whole set after': group(files(after, lambda s: True)),
}
out.write_text(json.dumps(res, indent=1) + '\n')
for k, v in res.items():
    print(f"{k:26s} " + "  ".join(f"{kk} {vv}" for kk, vv in v.items()))
