#!/usr/bin/env python3
"""The pixel half of the art check's built part (tools/art/check/rules.ts `built`): it measures and decides nothing.

  built.py read FINALS_DIR     one JSON object: every pose against its idle, and every pair of figures' idles

It reads a finals folder the way the client does: manifest.json's characters, each pose a picture on its character's
one canvas with the feet on the baseline (finals.ts), `char.<id>.<pose>.webp` or `.png`. A character that wears
another's art (`shows`) is left out: it is the other's picture on purpose.

poses: each pose's figure (alpha over 127) against its idle's on the same canvas, read at a quarter of the canvas's
size: `changed` is the share of the idle's figure pixels that differ (in one and not the other), so 0 is the idle
again and a pose that moves its arms and legs changes a large share.

twins: each pair of characters' idles, each cut to its alpha box and both brought to one 48 x 48 grid (the second also
mirrored, keeping the better): `iou` is how much of the two silhouettes is the same, `aspect` the ratio of the two
boxes' shapes (wider over narrower), and `nmi` how far the two pictures share one layout of colours: each picture's
colours are cut to its own eight, and nmi is the normalised mutual information of the two maps over the pixels inside
both. One model with its colours swapped keeps its silhouette (iou near 1) and its layout (nmi high) and changes only
which colour is where; two figures built apart differ in one or both.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

GRID = 48
QUARTER = 4


def final(out_dir, name):
    for ext in ("webp", "png"):
        p = Path(out_dir) / f"{name}.{ext}"
        if p.exists():
            return p
    return None


def rgba(path):
    with Image.open(path) as im:
        return im.convert("RGBA")


def mask_at(im, size):
    a = np.asarray(im.resize(size, Image.BOX).getchannel("A"))
    return a > 127


def poses(out_dir, man):
    out = []
    for who, c in man["characters"].items():
        if "shows" in c or "idle" not in c.get("poses", []):
            continue
        idle_p = final(out_dir, f"char.{who}.idle")
        if idle_p is None:
            continue
        idle = rgba(idle_p)
        size = (max(1, idle.width // QUARTER), max(1, idle.height // QUARTER))
        a = mask_at(idle, size)
        for pose in c["poses"]:
            if pose == "idle":
                continue
            p = final(out_dir, f"char.{who}.{pose}")
            if p is None:
                continue
            im = rgba(p)
            if im.size != idle.size:
                out.append({"id": who, "pose": pose, "changed": None, "why": f"{im.size[0]}x{im.size[1]}, not its idle's canvas {idle.size[0]}x{idle.size[1]}"})
                continue
            b = mask_at(im, size)
            out.append({"id": who, "pose": pose, "changed": round(float((a ^ b).sum()) / max(1, int(a.sum())), 4)})
    return out


def crop(im):
    box = im.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()
    return None if box is None else im.crop(box)


def labels(im):
    """Each pixel's colour as one of the picture's own eight, on the grid; -1 outside the figure."""
    g = im.resize((GRID, GRID), Image.BOX)
    m = np.asarray(g.getchannel("A")) > 127
    q = np.asarray(g.convert("RGB").quantize(colors=8, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)).astype(int)
    return np.where(m, q, -1)


def nmi(x, y):
    keep = (x >= 0) & (y >= 0)
    if keep.sum() < 16:
        return 0.0
    x, y = x[keep], y[keep]
    joint = np.zeros((8, 8))
    np.add.at(joint, (x, y), 1)
    p = joint / joint.sum()
    px, py = p.sum(1), p.sum(0)
    h = lambda v: float(-(v[v > 0] * np.log(v[v > 0])).sum())
    hx, hy = h(px), h(py)
    mi = hx + hy - h(p.ravel())
    return 0.0 if hx == 0 or hy == 0 else mi / np.sqrt(hx * hy)


def twins(out_dir, man):
    figs = {}
    for who, c in man["characters"].items():
        if "shows" in c:
            continue
        p = final(out_dir, f"char.{who}.idle")
        if p is None:
            continue
        im = crop(rgba(p))
        if im is not None:
            figs[who] = im
    out = []
    ids = sorted(figs)
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            A, B = figs[a], figs[b]
            ra, rb = A.width / A.height, B.width / B.height
            la = labels(A)
            best = None
            for mirrored in (False, True):
                Bm = B.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if mirrored else B
                lb = labels(Bm)
                ma, mb = la >= 0, lb >= 0
                iou = float((ma & mb).sum()) / max(1, int((ma | mb).sum()))
                row = {"a": a, "b": b, "iou": round(iou, 4), "nmi": round(nmi(la, lb), 4), "aspect": round(max(ra, rb) / min(ra, rb), 4), "mirrored": mirrored}
                if best is None or row["iou"] > best["iou"]:
                    best = row
            out.append(best)
    return out


def read(out_dir):
    man = json.loads((Path(out_dir) / "manifest.json").read_text())
    return {"poses": poses(out_dir, man), "twins": twins(out_dir, man)}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=("read",))
    ap.add_argument("dir", help="a finals folder with its manifest.json")
    a = ap.parse_args(argv)
    print(json.dumps(read(a.dir)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
