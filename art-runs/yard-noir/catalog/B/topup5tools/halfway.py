#!/usr/bin/env python3
"""Where a recover pose sits between its hit painting and rest: the centre of the upper body (the alpha's centroid above
the middle of the idle's height) and the head (the centroid of the alpha's top 12% of the idle's height), each as a
share of the way from the hit pose (0) to the idle (1), on the manifest's one canvas, feet on its baseline. A share near
0.5 halves the cut the stage makes; near 1 the recover is only rest again. Also the head's jump in px at game size (1440
wide: canvas px x 810 / spritePxPerUnit) for hit to idle, hit to recover and recover to idle.

  halfway.py FINAL_DIR ID[:HIT] [...]      HIT defaults to hit (the detective's is hurt)
"""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image

GAME_H = 1440 * 941 / 1672


def load(final, f):
    for ext in (".webp", ".png"):
        q = Path(final) / (f + ext)
        if q.exists():
            return np.asarray(Image.open(q).convert("RGBA"))[..., 3] > 128
    raise SystemExit(f"no final {f}")


def centroid(a, y0, y1):
    ys, xs = np.nonzero(a[y0:y1])
    return np.array([xs.mean(), ys.mean() + y0])


def main():
    final, specs = sys.argv[1], sys.argv[2:]
    man = json.loads((Path(final) / "manifest.json").read_text())
    s = GAME_H / man["stage"]["spritePxPerUnit"]
    for spec in specs:
        cid, hit = (spec.split(":") + ["hit"])[:2]
        base = man["characters"][cid]["baseline"]
        m = {p: load(final, f"char.{cid}.{p}") for p in (hit, "recover", "idle")}
        top = np.nonzero(m["idle"].any(1))[0][0]
        h = base - top
        out = {"id": cid}
        for name, (y0f, y1f) in (("upper", (None, 0.5)), ("head", (None, 0.12))):
            pts = {}
            for p, a in m.items():
                t = np.nonzero(a.any(1))[0][0]
                y0 = t if y0f is None else int(base - y0f * h)
                pts[p] = centroid(a, y0, int(t + y1f * h)) if name == "head" else centroid(a, t, int(base - y1f * h))
            v = pts["idle"] - pts[hit]
            share = float(np.dot(pts["recover"] - pts[hit], v) / max(1e-6, np.dot(v, v)))
            out[f"{name}_share"] = round(share, 2)
            if name == "head":
                out["head_px_hit_idle"] = round(float(np.linalg.norm(v)) * s, 1)
                out["head_px_hit_recover"] = round(float(np.linalg.norm(pts["recover"] - pts[hit])) * s, 1)
                out["head_px_recover_idle"] = round(float(np.linalg.norm(pts["idle"] - pts["recover"])) * s, 1)
        print(json.dumps(out))


main()
