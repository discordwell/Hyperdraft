#!/usr/bin/env python3
"""Art-hub: the map's measured spots as hubspots.ts takes them: the districts traced by hub_districts.py, the
landmarks, buildings, Act 1's gate and pins read on grid crops (looks/hub/measure/grid_*.png), each pin and building
checked inside its own district and no other. usage: python3 -B hub_mapspots.py RAW_MAP DISTRICTS.json DESIGN.json OUT.json"""
import hashlib, json, sys
from matplotlib.path import Path as MP

raw, dpath, design_path, out = sys.argv[1:5]
districts = json.load(open(dpath))
design = json.load(open(design_path))
# Read on the grid crops of the painted map (shares of the 16:10 picture).
landmarks = {
    "kessler_viaduct": {"at": [0.18, 0.325], "line": [[0.0, 0.371], [0.099, 0.342], [0.18, 0.325], [0.417, 0.312]]},
    "water_tower": {"at": [0.073, 0.21]},
    "jungle": {"at": [0.165, 0.37]},
    "gasholder": {"at": [0.323, 0.179]},
    "ragman_loft": {"at": [0.206, 0.283]},
    "pier_nine": {"at": [0.275, 0.82], "line": [[0.275, 0.72], [0.27, 0.9]]},
    "anchor": {"at": [0.24, 0.72]},
    "fish_market": {"at": [0.4, 0.73]},
    "morgue": {"at": [0.055, 0.735]},
    "bell_sign": {"at": [0.5, 0.49]},
    "ledger_building": {"at": [0.51, 0.17]},
    "bank": {"at": [0.525, 0.33]},
    "library": {"at": [0.4125, 0.61]},
    "crown_line": {"at": [0.6375, 0.65], "line": [[0.564, 0.86], [0.6375, 0.65], [0.717, 0.477], [0.78, 0.386]]},
    "union_hall": {"at": [0.585, 0.68]},
    "sluice_gate": {"at": [0.57, 0.865]},
    "tunnel_mouth": {"at": [0.782, 0.377]},
    "clock_tower": {"at": [0.79, 0.09]},
    "athenaeum": {"at": [0.927, 0.208]},
    "ashworth_house": {"at": [0.585, 0.125]},
    "hill_trolley": {"at": [0.87, 0.6]},
}
box = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
buildings = {
    "office": box(0.277, 0.525, 0.323, 0.575),  # the design's, a Cable Street tenement block (no sign painted at map size)
    "pawnshop": box(0.188, 0.475, 0.232, 0.525),  # the design's, likewise
    "morgue": box(0.012, 0.68, 0.095, 0.79),
    "gilded_bell": box(0.48, 0.45, 0.53, 0.53),
    "library": box(0.38, 0.55, 0.445, 0.67),
    "athenaeum": box(0.878, 0.15, 0.979, 0.26),
}
partial = {"act1_crown_hill_gate": [[0.56, 0.085], [0.665, 0.085], [0.665, 0.205], [0.58, 0.215]]}
moved = {
    "chalk_on_the_water_tower": [0.073, 0.21], "the_jungle_under_the_viaduct": [0.165, 0.37],
    "the_roofs": [0.206, 0.283], "sorkins_vault": [0.206, 0.283], "the_ledger_cage": [0.206, 0.283],
    "a_clean_pair_of_hands": [0.055, 0.735], "ashworth_study": [0.585, 0.13], "wine_cellar": [0.62, 0.175],
}
where = {}
for case, w in design["where/act1"].items():
    where[case] = {"district": w["district"], "spot": moved.get(case, w["spot"])}
paths = {d: MP(p) for d, p in districts.items()}
def inside(pt):
    return [d for d, p in paths.items() if p.contains_point(pt)]
bad = []
for case, w in where.items():
    got = inside(w["spot"])
    if got != [w["district"]]:
        bad.append((case, w, got))
    if w["district"] == "crown_hill" and not MP(partial["act1_crown_hill_gate"]).contains_point(w["spot"]):
        bad.append((case, "outside the Act 1 gate"))
for b, p in buildings.items():
    cx = sum(x for x, _ in p) / 4; cy = sum(y for _, y in p) / 4
    print(f"building {b}: {inside([cx, cy])}")
for name, l in landmarks.items():
    print(f"landmark {name}: {inside(l['at'])}")
for x, y in partial["act1_crown_hill_gate"]:
    if inside([x, y]) != ["crown_hill"]:
        bad.append(("gate corner", [x, y], inside([x, y])))
sha = hashlib.sha256(open(raw, "rb").read()).hexdigest()[:12]
json.dump({"raw": sha, "districts": districts, "partial": partial, "buildings": buildings, "landmarks": landmarks, "where": where}, open(out, "w"), indent=1)
print("faults:", bad)
