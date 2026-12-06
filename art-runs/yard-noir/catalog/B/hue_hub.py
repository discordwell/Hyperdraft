#!/usr/bin/env python3
"""Art-hub (2026-12-06): the hue spread of the screens between cases against the set, as hue_acts.py measures it (the
probe's hue.py): per image the share of pixels saturated red and orange (L* >= 20, C* >= 20), the same at any
lightness, and the near-black share (L* < 20), then the mean over each group. The set before is final/B's files
before this run (hub_before.stems, from looks/hub/final_B_before.sha). The lights layers are left out: they are
lights on a clear layer, not a picture.

usage: python3 -B hue_hub.py FINALS OUT.json
"""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'style' / 'B3' / 'scripts'))
import hue as H  # noqa: E402

d, out = Path(sys.argv[1]), Path(sys.argv[2])
BEFORE = set((Path(__file__).resolve().parent / 'hub_before.stems').read_text().split())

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

new = lambda s: s not in BEFORE and not s.startswith('map.lights.')
res = {
    'the map': group(files(lambda s: s == 'map.harrow')),
    'the office': group(files(lambda s: s == 'office.base')),
    'window views': group(files(lambda s: s.startswith('office.window.'))),
    'arrival props': group(files(lambda s: s.startswith('office.prop.'))),
    'door-glass visitors': group(files(lambda s: s.startswith('office.glass.'))),
    'intro panels': group(files(lambda s: s.startswith('panel.intro.'))),
    'shops': group(files(lambda s: s.startswith('shop.'))),
    'library': group(files(lambda s: s == 'dayoff.library')),
    'new people and bust': group(files(lambda s: new(s) and (s.startswith('person.') or s.startswith('bust.')))),
    'set plates before': group(files(lambda s: s.startswith('bg.') and s in BEFORE)),
    'set panels before': group(files(lambda s: s.startswith('panel.') and s in BEFORE)),
    'set people before': group(files(lambda s: s.startswith('person.') and s in BEFORE)),
    'whole set before': group(files(lambda s: s in BEFORE and s != 'manifest')),
    'whole set after': group(files(lambda s: not s.startswith('map.lights.') and s != 'manifest')),
}
out.write_text(json.dumps(res, indent=1) + '\n')
for k, v in res.items():
    print(f"{k:22s} " + "  ".join(f"{kk} {vv}" for kk, vv in v.items()))
