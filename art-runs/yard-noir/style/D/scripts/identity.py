#!/usr/bin/env python3
"""Scale and colour drift across a character's poses, measured on the matted sprites after the
per-character constant scale (same constants as normalise.py).

For each pose: the hat (or cap) marker's width, the spot-colour area and the cream area, in px at mock
scale, plus the median colours of black, cream and spot before snapping. Spread is (max-min)/idle.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
REP = json.loads((ROOT / "norm/report.json").read_text())
BLACK, CREAM, AMBER, GREEN = (13, 11, 10), (241, 230, 204), (227, 162, 59), (168, 198, 74)


def classify(rgb, palette):
    pal = np.array(palette, np.int32)
    rgb = rgb.astype(np.int32)
    idx = ((rgb[:, :, None, :] - pal) ** 2).sum(-1).argmin(-1)
    neutral = (rgb.max(-1) - rgb.min(-1)) < 32  # same rule as normalise.snap
    idx[neutral & (rgb.mean(-1) < 190)] = 0
    idx[neutral & (rgb.mean(-1) >= 190)] = 1
    return idx


def measure(name, palette, marker):
    rgba = np.array(Image.open(ROOT / "sprites" / f"{name}.png").convert("RGBA"))
    a = rgba[:, :, 3]
    ys, xs = np.where(a > 0)
    rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    body = rgba[:, :, 3] > 200
    cls = classify(rgba[:, :, :3], palette)
    s = REP[name]["scale"]
    out = {"scale": s}
    h = rgba.shape[0]
    if marker:  # largest cream piece in the top 30%: the hatband
        top = (cls == 1) & body
        top[int(h * 0.3):] = False
        lab, n = ndimage.label(top)
        if n:
            sizes = ndimage.sum(top, lab, range(1, n + 1))
            k = int(np.argmax(sizes)) + 1
            yy, xx = np.where(lab == k)
            out["marker_w"] = round((xx.max() - xx.min() + 1) * s, 1)
            out["marker_h"] = round((yy.max() - yy.min() + 1) * s, 1)
    for i, label in enumerate(["black", "cream", "spot"][:len(palette)]):
        m = (cls == i) & body
        out[f"{label}_area"] = round(float(m.sum()) * s * s)
        if m.sum():
            out[f"{label}_median"] = [int(v) for v in np.median(rgba[:, :, :3][m], axis=0)]
    return out


def main():
    res = {}
    for char, palette, marker in (("det", [BLACK, CREAM, AMBER], True), ("hood", [BLACK, CREAM], False)):
        poses = sorted(p.stem for p in (ROOT / "sprites").glob(f"{char}_*.png"))
        per = {p: measure(p, palette, marker) for p in poses}
        idle = per[f"{char}_idle"]
        res[char] = dict(per)
        for key in ("marker_w", "spot_area", "cream_area"):
            vals = [v[key] for v in per.values() if key in v]
            if vals and idle.get(key):
                res[char][f"spread_{key}"] = round(float(max(vals) - min(vals)) / float(idle[key]), 3)
    (ROOT / "norm/identity.json").write_text(json.dumps(res, indent=1) + "\n")
    print(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
