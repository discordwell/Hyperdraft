#!/usr/bin/env python3
"""Top-up 4: the hue spread of this run's pictures against the set, as hue_topup3.py measures (the probe's hue.py,
style/B3): per image the share of pixels saturated red and orange (L* >= 20, C* >= 20), the same at any lightness, and
the near-black share (L* < 20); the mean over each item's pictures and over the whole finals folder.

usage: python3 -B hue_topup4.py FINALS KEYS OUT.json
"""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'style' / 'B3' / 'scripts'))
import hue as H  # noqa: E402

d, keys, out = Path(sys.argv[1]), [l.strip() for l in open(sys.argv[2]) if l.strip()], Path(sys.argv[3])
def stem(k):
    return k.replace('/', '.')
def one(p):
    m = H.measure(str(p)); rgb, mask = H.load(str(p)); px = rgb[mask]; L = H.lab(px); C = np.hypot(L[:, 1], L[:, 2])
    bands = H.band_of(H.hsv_hue(px[C >= 20])); anyl = float(np.isin(bands, [0, 1]).sum()) / len(px)
    return {'red+orange': round(100 * (m['bands']['red'] + m['bands']['orange']), 1), 'red+orange anyL': round(100 * anyl, 1), 'black': round(100 * m['black'], 1)}
def item(k):
    if k.startswith('char/') and (k.endswith('/contact') or k in ('char/augie/guard', 'char/augie/stagger', 'char/big_sal/defeat', 'char/peacoat/defeat')) and not k.startswith('char/deep_shift'):
        return '1 poses'
    if k.split('/')[1] in ('runner', 'debtor', 'hales_shadow', 'old_sandhog', 'trapped_sandhog'):
        return '2 own skins'
    if k.startswith('card/'):
        return '3 cards'
    if k.startswith('bg/district/'):
        return '4 districts'
    return '5 story v2'
per, groups = {}, {}
for k in keys:
    f = next((d / (stem(k) + e) for e in ('.webp', '.png') if (d / (stem(k) + e)).exists()), None)
    if f is None:
        continue
    per[k] = one(f); groups.setdefault(item(k), []).append(per[k])
allf = sorted(p for p in d.iterdir() if p.suffix in ('.webp', '.png'))
whole = [one(p) for p in allf]
mean = lambda xs, f: round(sum(x[f] for x in xs) / len(xs), 1)
res = {'per_image': per,
       'items': {g: {'n': len(v), 'red+orange': mean(v, 'red+orange'), 'red+orange anyL': mean(v, 'red+orange anyL'), 'black': mean(v, 'black')} for g, v in sorted(groups.items())},
       'whole_set': {'n': len(whole), 'red+orange': mean(whole, 'red+orange'), 'black': mean(whole, 'black')}}
out.write_text(json.dumps(res, indent=1) + '\n'); print(json.dumps({k: v for k, v in res.items() if k != 'per_image'}, indent=1))
