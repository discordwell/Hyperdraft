"""Cuts a wrecked AI out of a painting on plain ground, brings it into the hall's light as bake.py does, and says how it lies over the whole one.

    PICTURES=<folder with the whole paintings> python scripts/art/clankers/plain.py NAME WHOLE.png BROKEN.webp ...     from the repository's root

NAME is the cut of the whole one (`forge_delta`). Writes cuts/NAME_broken.webp and, into broken.json, where it lies: left, top, width and height in parts of the box
of the whole one. Both paintings show the same machine: what is alike in them (rivets, seams) says how one lies on the other. Needs opencv and Pillow, and no model.
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

HOME = "frontend/src/table/games/clankers"
PAD = 4  # as bake.py leaves round every figure


def ss(a, b, v):
    v = np.clip((v - a) / (b - a), 0, 1)
    return v * v * (3 - 2 * v)


def light(im):
    """bake.py's: the painting in this hall's morning light, brighter, warm from above, cool violet from below."""
    x = np.clip(im.astype(np.float32) / 255 * 1.55, 0, 1)
    t = np.linspace(0, 1, im.shape[0])[:, None, None]
    top, mid, low = (np.array(c) / 255.0 for c in ([255, 244, 214], [255, 240, 214], [70, 66, 104]))
    c = np.where(t < 0.5, top + (mid - top) * t * 2, mid + (low - mid) * (t - 0.5) * 2)
    al = np.where(t < 0.5, 0.75 + (0.12 - 0.75) * t * 2, 0.12 + (0.45 - 0.12) * (t - 0.5) * 2)
    d = np.where(x <= 0.25, ((16 * x - 12) * x + 4) * x, np.sqrt(x))
    s = np.where(c <= 0.5, x - (1 - 2 * c) * x * (1 - x), x + (2 * c - 1) * (d - x))
    return np.clip(x * (1 - al) + s * al, 0, 1)


def alike(a, b):
    """The scale and the shift that lay picture `a` on picture `b`: [k, 0, x; 0, k, y]."""
    find = cv2.SIFT_create(6000)
    (ka, da), (kb, db) = (find.detectAndCompute(cv2.cvtColor(im, cv2.COLOR_RGB2GRAY), None) for im in (a, b))
    pairs = [m for m, n in cv2.BFMatcher().knnMatch(da, db, k=2) if m.distance < 0.78 * n.distance]
    way, good = cv2.estimateAffinePartial2D(np.float32([ka[m.queryIdx].pt for m in pairs]), np.float32([kb[m.trainIdx].pt for m in pairs]), ransacReprojThreshold=6, maxIters=20000)
    return way, int(good.sum()), len(pairs)


def figure(im, shade=4):
    """How much of each point is the machine: all that is not joined to the ground at the edge, nor a piece of the ground seen through it. `shade`: how much darker
    than the open ground that may be, between cables; 0 for a machine that has something of the ground's own colour on it (the paper tape of Ethos)."""
    lab = cv2.cvtColor(im, cv2.COLOR_RGB2LAB).astype(np.float32)
    ground = np.median(np.concatenate([lab[:12].reshape(-1, 3), lab[:, :12].reshape(-1, 3), lab[:, -12:].reshape(-1, 3)]), axis=0)
    far = np.linalg.norm(lab - ground, axis=2)
    plain = (far < 11 + shade).astype(np.uint8)
    _, parts, stats, _ = cv2.connectedComponentsWithStats(plain, connectivity=4)
    edge = set(np.unique(np.concatenate([parts[0], parts[-1], parts[:, 0], parts[:, -1]]))) - {0}
    away = np.isin(parts, [i for i in range(1, len(stats)) if i in edge or (stats[i, 4] > (24 if shade else 40) and far[parts == i].mean() < 6 + shade)])
    solid = (~away).astype(np.uint8)
    _, parts, stats, _ = cv2.connectedComponentsWithStats(solid)
    solid = (parts == 1 + np.argmax(stats[1:, 4])).astype(np.uint8)
    solid = cv2.erode(solid, np.ones((3, 3), np.uint8))  # the brush leaves a pale seam where it meets the ground
    return ss(0.35, 0.8, cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 1.3))


def over(col, al, c2, a2):
    out = a2 + al * (1 - a2)
    return (c2 * a2[..., None] + col * (al * (1 - a2))[..., None]) / np.maximum(out, 1e-4)[..., None], out


def finished(t, im):
    lit, T = light(im), np.pad(t, PAD)
    L = np.pad(lit, ((PAD, PAD), (PAD, PAD), (0, 0)), mode="edge")
    moved = lambda dx, dy: cv2.warpAffine(T, np.float32([[1, 0, dx], [0, 1, dy]]), (T.shape[1], T.shape[0]))
    al, rim = np.clip(moved(1.1, 2), 0, 1), moved(-1.2, -1.8) * 0.62
    col = np.ones_like(L) * np.array([33, 29, 36]) / 255.0
    col, al = over(col, al, np.ones_like(L) * np.array([255, 241, 203]) / 255.0, rim)
    col, al = over(col, al, L, T)
    return Image.fromarray((np.dstack([np.clip(col, 0, 1), np.clip(al, 0, 1)]) * 255).round().astype(np.uint8), "RGBA")


def main(name, whole, broken):
    read = lambda p: np.asarray(Image.open(p).convert("RGB"))
    W, B, cut = read(whole), read(broken), Image.open(f"{HOME}/cuts/{name}.webp").convert("RGBA")
    flat = Image.new("RGBA", cut.size, (90, 86, 84, 255))
    flat.alpha_composite(cut)
    on_whole, n1, of1 = alike(np.asarray(flat.convert("RGB")), W)  # the cut of the whole one, on its painting
    fits, n2, of2 = alike(B, W)  # the wreck, on the painting of the whole one
    k = np.hypot(on_whole[0, 0], on_whole[1, 0])
    x0, y0, box_w, box_h = on_whole[0, 2], on_whole[1, 2], cut.width * k, cut.height * k
    turn = np.degrees(np.arctan2(fits[1, 0], fits[0, 0]))
    big = np.hypot(fits[0, 0], fits[1, 0])
    t = figure(B, 0 if name == "ethos_7" else 4)
    ys, xs = np.where(t > 0.02)
    l, r, u, d = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    scale = big / k  # a point of the wreck's painting, in points of the cut
    w, h = round((r - l) * scale), round((d - u) * scale)
    small = lambda a: cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)
    out = finished(small(t[u:d, l:r]), small(B[u:d, l:r]))
    out.save(f"{HOME}/cuts/{name}_broken.webp", "WEBP", quality=80, alpha_quality=80, method=6)
    lies = [((l * big + fits[0, 2] - x0) / k - PAD) / cut.width, ((u * big + fits[1, 2] - y0) / k - PAD) / cut.height, out.width / cut.width, out.height / cut.height]
    file = f"{HOME}/broken.json"
    all_ = json.load(open(file)) if os.path.exists(file) else {}
    all_[name] = [round(float(v), 4) for v in lies]
    json.dump(dict(sorted(all_.items())), open(file, "w"), indent=1)
    print(f"{name}: the cut is {k:.3f} of its painting at {x0:.0f},{y0:.0f} ({n1} of {of1} alike); the wreck {big:.3f} as large, turned {turn:.1f} degrees ({n2} of {of2} alike); lies at {all_[name]}; {out.size}, {os.path.getsize(f'{HOME}/cuts/{name}_broken.webp') // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) < 4 or (len(sys.argv) - 1) % 3:
        sys.exit(__doc__)
    for i in range(1, len(sys.argv), 3):
        main(*sys.argv[i : i + 3])
