#!/usr/bin/env python3
"""The pixel half of `pnpm yard art check` (tools/art/check/*.ts): it measures and decides nothing.

  measure.py measure JOBS.json [-j N]   one line of JSON per job, in order
  measure.py likeness FACES.json        one JSON object: the face found in each painting, and every pair's likeness

measure: each job is {"path", "kind", "crop"?, "key"?}. Whatever the kind, an RGBA image's colour is measured inside its
alpha only (alpha > 127). kind is one of
  picture   a whole picture (a card, a cover, a panel, a matted relic)
  plate     a background, also measured for edges as the player sees it (cover-cropped to 1920 x 1080)
  figure    a matted figure (RGBA): measured inside its alpha only, plus its matte's faults; a raw figure (RGB) is
            measured as a sheet is
  sheet     a model sheet on a flat key ground: the ground is dropped first ("key": "auto" is implied)
crop is [top, bottom, left, right] as shares of the height and width (a cover's art zone).

Colour (the method of the first game's art run, art-runs/yard-noir/style/B3/scripts/hue.py, unchanged: the numbers
it wrote for the 40 references are the numbers this writes). 8-bit sRGB to CIELAB D65; every image is first
box-filtered so its long side is 512 px:
  near-black   L* < 20;   near-white  L* > 88 and C* < 15;   neutral  C* < 12;   muted  12 <= C* < 20
  saturated    C* >= 20 and L* >= 20 (hue.py's "strongly coloured"), put into one of 12 hue bands by HSV hue, 30
               degrees wide, centred on red 0, orange 30, yellow 60, lime 90, green 120, emerald 150, cyan 180,
               azure 210, blue 240, violet 270, magenta 300, rose 330. Brown and tan are dark or dull orange.
  band share   the share of all measured pixels that are saturated and in that band
  chroma       mean C* over all measured pixels
Edges (B3/scripts/measure.py, unchanged): Sobel on luma (unnormalised 3 x 3 kernels), a pixel is an edge above 80.
  plate        edge share of the whole 1920 x 1080 frame, and of the band where figures stand (rows 430 to 880)
  figure       edge share inside the silhouette (eroded 4 px) at 400 px tall
  picture      edge share at 300 px wide
Matte (figures): the alpha's pieces (connected parts over alpha 127 holding at least 0.5% of the figure) and which
canvas edges the alpha box touches (a figure the generator cut).

likeness: FACES.json is [{"id", "path", "head"?}]. A face is looked for in each painting (the largest skin-coloured
part high in the figure, cut down to a box 1.35 times its top width, painted skin being L* 38 to 93, C* 8 to 60,
CIELAB hue 20 to 85 degrees); with "head", in a full figure's top 30%, brought to portrait size first. Each face is
resized to 56 x 70, and its L* map and its gradient map are compared with every other
face's at 5 scales, 7 x 7 shifts of 2 px and both mirror sides; a pair's likeness is the best mean normalised
correlation, taken both ways. 1 is the same picture. A painting with no face found is listed, not compared.
"""
import argparse
import json
import math
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

BANDS = ["red", "orange", "yellow", "lime", "green", "emerald", "cyan", "azure", "blue", "violet", "magenta", "rose"]
SIDE = 512
W, H = 1920, 1080
BAND_ROWS = (430, 880)
SOBEL_T = 80


def lab(rgb):
    c = rgb / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T
    xyz /= np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def hsv_hue(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = np.maximum(mx - mn, 1e-9)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h % 360


def band_of(h):
    return ((h + 15) % 360 // 30).astype(int)


def luma(rgb):
    return rgb[..., :3] @ np.array([0.299, 0.587, 0.114])


def edges(y):
    return np.hypot(ndimage.sobel(y, 1), ndimage.sobel(y, 0)) > SOBEL_T


def open_image(path):
    im = Image.open(path)
    im.load()
    alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    return im.convert("RGBA" if alpha else "RGB"), alpha


def colour_pixels(im, alpha, crop, key):
    """hue.py's load(): crop, box-filter to 512 px on the long side, the mask of pixels to measure."""
    w, h = im.size
    t, b, l, r = crop
    im = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
    s = SIDE / max(im.size)
    if s < 1:
        im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.BOX)
    a = np.asarray(im).astype(float)
    rgb = a[..., :3]
    mask = a[..., 3] > 127 if alpha else np.ones(rgb.shape[:2], bool)
    if key:
        border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
        k = np.median(border, 0)
        near = np.abs(rgb - k).max(-1) <= 14
        lbl, _ = ndimage.label(near)
        edge_ids = np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))
        mask &= ~np.isin(lbl, edge_ids[edge_ids > 0])
    return rgb[mask]


def colour(px):
    L = lab(px)
    C = np.hypot(L[:, 1], L[:, 2])
    black = L[:, 0] < 20
    white = (L[:, 0] > 88) & (C < 15)
    neutral = (C < 12) & ~black & ~white
    muted = (C >= 12) & (C < 20) & ~black & ~white
    sat = (C >= 20) & ~black & ~white
    bands = np.bincount(band_of(hsv_hue(px[sat])), minlength=12) / max(1, len(px))
    r = lambda v: round(float(v), 4)  # noqa: E731
    return {
        "pixels": int(len(px)),
        "bands": {b: r(v) for b, v in zip(BANDS, bands)},
        "saturated": r(sat.mean()), "muted": r(muted.mean()), "neutral": r(neutral.mean()),
        "black": r(black.mean()), "white": r(white.mean()),
        "chroma": round(float(C.mean()), 2), "L_mean": round(float(L[:, 0].mean()), 2),
        "top_band": BANDS[int(np.argmax(bands))], "top_band_share": r(bands.max()),
    }


def cover(im):
    s = max(W / im.width, H / im.height)
    im = im.convert("RGB").resize((math.ceil(im.width * s), math.ceil(im.height * s)), Image.LANCZOS)
    x0, y0 = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((x0, y0, x0 + W, y0 + H))


def plate_edges(im):
    e = edges(luma(np.asarray(cover(im)).astype(float)))
    return {"edge_share": round(float(e.mean()), 4), "edge_share_band": round(float(e[slice(*BAND_ROWS)].mean()), 4)}


def figure_edges(im, h=400):
    box = im.getchannel("A").getbbox()
    if box is None:
        return {"edge_share": None}
    sp = im.crop(box)
    sp = sp.resize((max(1, round(sp.width * h / sp.height)), h), Image.LANCZOS)
    a = np.asarray(sp).astype(float)
    inside = ndimage.binary_erosion(a[..., 3] > 127, iterations=4)
    e = edges(luma(a))
    return {"edge_share": round(float(e[inside].mean()), 4) if inside.any() else None}


def picture_edges(im, w=300):
    im = im.convert("RGB")
    im = im.resize((w, max(1, round(im.height * w / im.width))), Image.LANCZOS)
    return {"edge_share": round(float(edges(luma(np.asarray(im).astype(float))).mean()), 4)}


SPECK = 64  # px: the matte's own speck size (codex_image.matte drops smaller parts)


def matte(im):
    """pieces: parts holding at least 0.5% of the figure (a hit pose's flying hat or papers are pieces too).
    stray: parts of SPECK px or more, apart from the largest, that touch the canvas's edge, as the generator's opaque
    block in a corner did (pilot 1, 2026-12-03). cut: the canvas edges the largest part touches."""
    a = np.asarray(im.getchannel("A")) > 127
    if not a.any():
        return {"pieces": 0, "stray": 0, "cut": [], "box": None}
    lbl, n = ndimage.label(a)
    sizes = ndimage.sum(a, lbl, range(1, n + 1))
    order = [j + 1 for j in np.argsort(-sizes)]
    pieces = sum(1 for j in order if sizes[j - 1] >= 0.005 * a.sum())
    edge = set(int(x) for x in np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))) - {0}
    stray = sum(1 for j in order[1:] if j in edge and sizes[j - 1] >= SPECK)
    ys, xs = np.nonzero(lbl == order[0])
    h, w = a.shape
    box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    cut = [side for side, hit in (("left", box[0] == 0), ("top", box[1] == 0), ("right", box[2] == w), ("bottom", box[3] == h)) if hit]
    return {"pieces": pieces, "stray": stray, "cut": cut, "box": box}


def measure(job):
    path = Path(job["path"])
    kind = job["kind"]
    try:
        im, alpha = open_image(path)
    except Exception as e:  # an unreadable file is a fault for the TS side to report
        return {"path": str(path), "error": f"{type(e).__name__}: {e}"}
    crop = tuple(job.get("crop") or (0, 1, 0, 1))
    # A figure the matte has not reached yet stands on the generator's flat key ground, as a sheet does.
    key = kind == "sheet" or (kind == "figure" and not alpha) or job.get("key") == "auto"
    out = {"path": str(path), "size": list(im.size), "alpha": alpha, "colour": colour(colour_pixels(im, alpha, crop, key))}
    if kind == "plate":
        out["edges"] = plate_edges(im)
    elif kind == "figure" and alpha:
        out["edges"] = figure_edges(im)
        out["matte"] = matte(im)
    elif kind == "picture":
        out["edges"] = picture_edges(im)
    return out


# ---- likeness --------------------------------------------------------------------------------------------------

FACE = (56, 70)  # width, height of a face as compared
WIN = (40, 50)  # the window of one face held against the other's shifted, scaled and mirrored windows
SCALES = (0.88, 0.94, 1.0, 1.06, 1.12)
SHIFTS = range(-6, 7, 2)


def skin_of(L):
    C = np.hypot(L[..., 1], L[..., 2])
    h = np.degrees(np.arctan2(L[..., 2], L[..., 1])) % 360
    return (L[..., 0] > 38) & (L[..., 0] < 93) & (C > 8) & (C < 60) & (h > 20) & (h < 85)


HEAD = 0.3  # a standing figure's head and shoulders: the top of its alpha box


def find_face(path, head=False):
    """The face's box in a painting scaled to 512 px, and its pixels at FACE size; None when no face is found.
    head: a full figure, whose face is looked for in the top HEAD of its alpha box, brought to portrait size first."""
    im, alpha = open_image(path)
    if head and alpha:
        box = im.getchannel("A").getbbox()
        if box is None:
            return None
        im = im.crop((box[0], box[1], box[2], box[1] + max(1, round((box[3] - box[1]) * HEAD))))
    s = SIDE / max(im.size)
    if s < 1:
        im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.BOX)
    elif s > 1:
        im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    a = np.asarray(im.convert("RGBA")).astype(float)
    rgb = a[..., :3]
    inside = a[..., 3] > 127 if alpha else np.ones(rgb.shape[:2], bool)
    L = lab(rgb)
    skin = ndimage.binary_opening(inside & skin_of(L), iterations=2)
    ys, _ = np.nonzero(inside)
    if len(ys) == 0:
        return None
    top, bottom = ys.min(), ys.max()
    lbl, n = ndimage.label(skin)
    best, score = None, -1.0
    least = max(60, int(0.0015 * inside.sum()))
    for j in range(1, n + 1):
        m = lbl == j
        cnt = int(m.sum())
        if cnt < least:
            continue
        yy = np.nonzero(m)[0]
        sc = cnt * (1.6 - (yy.min() - top) / (bottom - top + 1))
        if sc > score:
            best, score = m, sc
    if best is None:
        return None
    y0 = int(np.nonzero(best)[0].min())
    top_w = int(best.sum(1)[y0:y0 + max(8, best.shape[0] // 8)].max())
    y1 = min(best.shape[0], y0 + int(top_w * 1.35))
    m = best.copy()
    m[y1:] = False
    xs = np.nonzero(m.any(0))[0]
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    if x1 - x0 < 12 or y1 - y0 < 12:
        return None
    crop = Image.fromarray(rgb.astype(np.uint8)).crop((x0, y0, x1, y1)).resize(FACE, Image.LANCZOS)
    return {"box": [x0, y0, x1, y1], "scale": round(s, 4), "pixels": np.asarray(crop).astype(float)}


def face_maps(px):
    L = lab(px)[..., 0]
    g = np.hypot(*np.gradient(L))
    return np.stack([L, g], -1)


def unit(p):
    p = p - p.mean((0, 1))
    return p / (np.sqrt((p ** 2).sum((0, 1))) + 1e-9)


def windows(maps):
    """Every shifted, scaled and mirrored window of one face, as unit vectors per channel: (K, WIN area, 2)."""
    out = []
    ww, wh = WIN
    for flip in (False, True):
        m = maps[:, ::-1] if flip else maps
        for s in SCALES:
            z = ndimage.zoom(m, (s, s, 1), order=1)
            h, w = z.shape[:2]
            cy, cx = (h - wh) // 2, (w - ww) // 2
            for dy in SHIFTS:
                for dx in SHIFTS:
                    y, x = cy + dy, cx + dx
                    if 0 <= y and 0 <= x and y + wh <= h and x + ww <= w:
                        out.append(unit(z[y:y + wh, x:x + ww]))
    return np.stack(out).reshape(len(out), ww * wh, 2)


def centre(maps):
    fw, fh = FACE
    ww, wh = WIN
    y, x = (fh - wh) // 2, (fw - ww) // 2
    return unit(maps[y:y + wh, x:x + ww]).reshape(ww * wh, 2)


def likeness(items):
    found, maps = {}, {}
    for it in items:
        f = find_face(it["path"], it.get("head", False))
        found[it["id"]] = None if f is None else {"box": f["box"], "scale": f["scale"]}
        if f is not None:
            maps[it["id"]] = face_maps(f["pixels"])
    ids = sorted(maps)
    if len(ids) < 2:
        return {"faces": found, "pairs": []}
    C = np.stack([centre(maps[i]) for i in ids])  # (n, A, 2)
    Wn = [windows(maps[i]) for i in ids]
    k = Wn[0].shape[0]
    Ws = np.stack(Wn)  # (n, k, A, 2)
    # s[i, j, w]: face i's centre window against face j's window w, the mean of the two channels' correlations
    best = (np.einsum("iac,jkac->ijk", C, Ws) / 2).max(-1)
    sym = np.maximum(best, best.T)
    pairs = [[ids[i], ids[j], round(float(sym[i, j]), 4)] for i in range(len(ids)) for j in range(i + 1, len(ids))]
    pairs.sort(key=lambda p: -p[2])
    return {"faces": found, "pairs": pairs, "windows": int(k)}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=("measure", "likeness"))
    ap.add_argument("jobs", help="the jobs file")
    ap.add_argument("-j", type=int, default=2, help="processes at once (default 2)")
    a = ap.parse_args(argv)
    jobs = json.loads(Path(a.jobs).read_text())
    if a.cmd == "likeness":
        print(json.dumps(likeness(jobs)))
        return 0
    if a.j <= 1 or len(jobs) <= 1:
        for r in map(measure, jobs):
            print(json.dumps(r), flush=True)
        return 0
    with ProcessPoolExecutor(min(a.j, os.cpu_count() or 1)) as ex:
        for r in ex.map(measure, jobs, chunksize=4):
            print(json.dumps(r), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
