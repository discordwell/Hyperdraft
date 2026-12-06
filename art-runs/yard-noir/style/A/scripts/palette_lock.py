"""Project an image onto style A's inks and report how far the raw art drifted.

  python3 palette_lock.py IN.png OUT.png --inks ink,paper,amber [--to green]

Each pixel moves to the nearest point on a segment between two of the asset's inks.
Inside flat regions (3x3 luminance range under EDGE) the point snaps to the nearer
ink, so a mid-tone becomes ink or paper. On edges it keeps its blend, so anti-aliasing
survives as a true ink-to-paper ramp. --to swaps the spot ink after locking: the
same pixels, recoloured for another act.
"""
import argparse
import itertools
import json

import numpy as np
from PIL import Image, ImageFilter

INKS = {"ink": (15, 13, 12), "paper": (239, 228, 203), "amber": (232, 147, 28),
        "red": (163, 22, 26), "green": (143, 196, 58)}
EDGE = 48       # 3x3 luminance range that marks an edge pixel
OFF = 32        # residual distance that counts as off-palette


def lock(im, names, to=None):
    im = im.convert("RGBA")
    rgba = np.asarray(im).astype(np.float32)
    rgb, alpha = rgba[..., :3], rgba[..., 3]
    h, w = alpha.shape
    p = rgb.reshape(-1, 3)
    cols = np.array([INKS[n] for n in names], np.float32)
    best_d = np.full(len(p), np.inf, np.float32)
    best_i = np.zeros(len(p), np.int16)
    best_j = np.zeros(len(p), np.int16)
    best_t = np.zeros(len(p), np.float32)
    for i, j in itertools.combinations(range(len(cols)), 2):
        a, b = cols[i], cols[j]
        ab = b - a
        t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
        d = np.linalg.norm(p - (a + t[:, None] * ab), axis=1)
        better = d < best_d
        best_d[better], best_i[better], best_j[better], best_t[better] = d[better], i, j, t[better]
    lum = Image.fromarray(rgb.astype(np.uint8)).convert("L")
    rng = (np.asarray(lum.filter(ImageFilter.MaxFilter(3)), np.int16)
           - np.asarray(lum.filter(ImageFilter.MinFilter(3)), np.int16)).reshape(-1)
    edge = rng >= EDGE
    flat_mid = (~edge) & (best_t > 0.2) & (best_t < 0.8)
    t = np.where(edge, best_t, np.round(best_t))
    if to:  # recolour the spot ink for another act
        cols = np.array([INKS[to] if n in ("amber", "red", "green") else INKS[n] for n in names], np.float32)
    out = cols[best_i] + t[:, None] * (cols[best_j] - cols[best_i])
    opaque = alpha.reshape(-1) >= 250
    n = max(int(opaque.sum()), 1)
    spot = [k for k, nm in enumerate(names) if nm in ("amber", "red", "green")]
    ends = np.where(t < 0.5, best_i, best_j)
    report = {
        "inks": names, "opaque_px": n,
        "off_palette_share": round(float((best_d[opaque] > OFF).sum() / n), 4),
        "mean_residual": round(float(best_d[opaque].mean()), 1),
        "flat_midtone_share": round(float(flat_mid[opaque].sum() / n), 4),
        "edge_share": round(float(edge[opaque].sum() / n), 4),
        "ink_shares": {nm: round(float((ends[opaque] == k).sum() / n), 4) for k, nm in enumerate(names)},
    }
    if spot:
        report["spot_share"] = report["ink_shares"][names[spot[0]]]
    res = np.dstack([out.reshape(h, w, 3), alpha]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(res, "RGBA"), report


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--inks", required=True)
    ap.add_argument("--to")
    a = ap.parse_args()
    img, rep = lock(Image.open(a.src), a.inks.split(","), a.to)
    img.save(a.dst)
    rep.update(src=a.src, dst=a.dst)
    print(json.dumps(rep))
