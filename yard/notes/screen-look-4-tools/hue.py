# Hue share of pictures by ui-v2 section 10's buckets (saturated = HSV s >= 0.35 and v >= 0.25; near-black v < 0.2),
# over each picture's opaque pixels; groups: the new and changed pictures of art top-ups 2 and 3 against the rest of
# the set, by kind. Usage: python3 hue.py <frozen dir> <old frozen dir>
import os, sys, hashlib, json, colorsys
from PIL import Image
a, old = sys.argv[1], sys.argv[2]
def h(p): return hashlib.sha1(open(p, 'rb').read()).hexdigest()
fo = {f: h(f"{old}/{f}") for f in os.listdir(old) if f.endswith(".webp")}
def bucket(hd):
    if hd >= 345 or hd < 15: return "red"
    if hd < 45: return "orange"
    if hd < 70: return "yellow"
    if 170 <= hd < 260: return "blue"
    return "other"
def measure(p):
    im = Image.open(p).convert("RGBA"); im.thumbnail((400, 400))
    px = list(im.getdata()); n = 0; nb = 0; sat = 0; by = dict(red=0, orange=0, yellow=0, blue=0, other=0)
    for r, g, b, al in px:
        if al < 128: continue
        n += 1
        hh, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if v < 0.2: nb += 1
        if s < 0.35 or v < 0.25: continue
        sat += 1; by[bucket(hh * 360)] += 1
    return n, nb, sat, by
groups = {}
for f in sorted(os.listdir(a)):
    if not f.endswith(".webp"): continue
    kind = f.split(".")[0]
    if kind == "char" and f.startswith("char.augie"): kind = "augie"
    elif kind == "char": kind = "enemy"
    new = f not in fo or fo[f] != h(f"{a}/{f}")
    key = (kind, "new" if new else "set")
    n, nb, sat, by = measure(f"{a}/{f}")
    g = groups.setdefault(key, dict(files=0, n=0, nb=0, sat=0, **{k: 0 for k in by}))
    g["files"] += 1; g["n"] += n; g["nb"] += nb; g["sat"] += sat
    for k, v in by.items(): g[k] += v
rows = []
for (kind, which), g in sorted(groups.items()):
    s = max(1, g["sat"])
    rows.append(dict(kind=kind, which=which, files=g["files"], nearBlack=round(100 * g["nb"] / g["n"], 1), saturated=round(100 * g["sat"] / g["n"], 1), blue=round(100 * g["blue"] / s, 1), red=round(100 * g["red"] / s, 1), orange=round(100 * g["orange"] / s, 1), yellow=round(100 * g["yellow"] / s, 1), other=round(100 * g["other"] / s, 1), redOrange=round(100 * (g["red"] + g["orange"]) / s, 1)))
for r in rows: print(r)
json.dump(rows, open("out/hue-pictures.json", "w"), indent=1)
