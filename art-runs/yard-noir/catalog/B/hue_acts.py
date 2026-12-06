#!/usr/bin/env python3
"""Art-acts (2026-12-05): the hue spread of Acts 2 and 3's pictures against the set, measured as top-up 3's
hue_topup3.py does (the probe's hue.py, style/B3): per image the share of pixels saturated red and orange (L* >= 20,
C* >= 20), the same at any lightness, and the near-black share (L* < 20), then the mean over each group. The run's new
stems are acts.stems beside this script (the 103 keys jobs.json gained over jobs.before-acts.json).

usage: python3 -B hue_acts.py FINALS OUT.json
"""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'style' / 'B3' / 'scripts'))
import hue as H  # noqa: E402

d, out = Path(sys.argv[1]), Path(sys.argv[2])
NEW = set((Path(__file__).resolve().parent / 'acts.stems').read_text().split())
FIG2 = 'bootlegger torpedo sandhog picket_captain flatfoot precinct_dick bouncer bookkeeper coyle gus benny dunne'.split()
FIG3 = 'lamplighter masked_guest usher hollow_man guest_from_below pale_crawler ashworth vail penhallow hale'.split()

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

char = lambda ids: (lambda s: s.startswith('char.') and s.split('.')[1] in ids)
res = {
    'Act 2 figures': group(files(char(FIG2))),
    'Act 3 figures': group(files(char(FIG3))),
    'set enemies before': group(files(lambda s: s.startswith('char.') and not s.startswith('char.augie.') and s not in NEW)),
    'Act 2 plates': group(files(lambda s: s in NEW and s.startswith('bg.case.') and s.split('.')[2] in {'last_call_at_the_gilded_bell','rosa_hears_things','union_hall_thursday_night','sluice_gate_nine','the_hill_account','the_deacons_furnace','pour_night','glass_plates','section_four'})),
    'Act 3 plates': group(files(lambda s: s in NEW and s.startswith('bg.') and s.split('.')[2] in {'the_civic_improvement_ball','the_reading_room','stop_press','the_athenaeum_choir','every_death_in_harrow','under_crown_hill'})),
    'set plates before': group(files(lambda s: s.startswith('bg.') and s not in NEW)),
    'new people': group(files(lambda s: s in NEW and s.startswith('person.'))),
    'new busts': group(files(lambda s: s in NEW and s.startswith('bust.'))),
    'set busts before': group(files(lambda s: s.startswith('bust.') and s not in NEW)),
    'new panels': group(files(lambda s: s in NEW and s.startswith('panel.'))),
    'overlays': group(files(lambda s: s in NEW and (s.startswith('fx.') or s.startswith('scene.')))),
    'whole set before': group(files(lambda s: s not in NEW)),
    'whole set after': group(files(lambda s: True)),
}
out.write_text(json.dumps(res, indent=1) + '\n')
for k, v in res.items():
    print(f"{k:22s} " + "  ".join(f"{kk} {vv}" for kk, vv in v.items()))
