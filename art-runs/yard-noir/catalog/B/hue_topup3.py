#!/usr/bin/env python3
"""Top-up 3: the hue spread of the new pictures against the set, with the probe's hue.py (style/B3), as top-up 2's
hue_topup2.py measures it: per image the share of pixels saturated red and orange (L* >= 20, C* >= 20), the same at
any lightness, and the near-black share (L* < 20), then the mean over each group. The set before is the finals folder
without this run's new files. Writes JSON to the path given.

usage: python3 -B hue_topup3.py FINALS OUT.json
"""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'style' / 'B3' / 'scripts'))
import hue as H  # noqa: E402

d, out = Path(sys.argv[1]), Path(sys.argv[2])
RUNS = Path(__file__).resolve().parents[2]
NEW_AUGIE = {f'char.augie.{p}' for p in ('book.left', 'lens.left', 'look', 'look.left')}
def is_new(s):
    return s in NEW_AUGIE or s.startswith('char.debtor_') or s == 'duty.study'

def files(pred):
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

res = {
    'Augie new four': group(files(lambda s: s in NEW_AUGIE)),
    'Augie, his twelve': group(files(lambda s: s.startswith('char.augie.') and s not in NEW_AUGIE)),
    'Debtor figures': group(files(lambda s: s.startswith('char.debtor_'))),
    'the Mugger (the Debtor till now)': group(files(lambda s: s.startswith('char.mugger.'))),
    'set enemies': group(files(lambda s: s.startswith('char.') and not s.startswith('char.augie.') and not s.startswith('char.debtor_'))),
    'Study tile': group(files(lambda s: s == 'duty.study')),
    'Study a1 (rejected)': group([RUNS / 'rejected' / 'B' / 'duty.study.a1.png']),
    'set busts': group(files(lambda s: s.startswith('bust.'))),
    'whole set before': group(files(lambda s: not is_new(s))),
    'whole set after': group(files(lambda s: True)),
}
out.write_text(json.dumps(res, indent=1) + '\n')
for k, v in res.items():
    print(f"{k:34s} " + "  ".join(f"{kk} {vv}" for kk, vv in v.items()))
