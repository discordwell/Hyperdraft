"""Bakes Kindling's paper figures from its paintings: each creature cut out with a cream rim, its shadow for the wall,
and its smoke. It wants the alpha of each painting's figure first, uncropped: ``<alphas>/<model>/<card id>.png``, made with
rembg's ``birefnet-general-lite`` (or the model that ``cuts.json`` names for it).

    python scripts/kindling/figures.py <paintings> <alphas> [card id ...]

Writes ``frontend/src/table/games/kindling/figures/<id>.webp``, ``<id>.shadow.webp``, ``<id>.ghost.webp`` and ``figures.json``.
A figure that was painted whole and is cut out already lies in ``whole/<card id>.webp`` and needs neither painting nor alpha: nothing of it is made up.
After it runs ``feet.py``, for those whose painting ends before they do, and then ``edges.py``.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from src.cards.kindling import BOOK  # noqa: E402

OUT = ROOT / "frontend/src/table/games/kindling/figures"
WHOLE = Path(__file__).parent / "whole"
N = 1254
FAR = 300
TALL = {1: 500, 2: 660, 3: 940}
RIM = (255, 244, 218)

# Which cut to take where the first one failed, and how hard its edge is.
FROM: dict[str, tuple[str, float, float]] = json.loads((Path(__file__).parent / "cuts.json").read_text())
# By hand: what does not belong to the figure, and what the painting cuts off and its shadow should have.
# Each face in the painting, in tenths of it (across, down, how far round), and the way the figure looks if it looks to a side.
FACES = json.loads((Path(__file__).parent / "faces.json").read_text())
HAND = json.loads((Path(__file__).parent / "by_hand.json").read_text())


def poly(points, pad=0, blur=3.0):
    im = Image.new("L", (N + 2 * pad, N + 2 * pad), 0)
    ImageDraw.Draw(im).polygon([(x + pad, y + pad) for x, y in points], fill=255)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(blur)), float) / 255


def ramp(a, lo, hi):
    t = np.clip((a - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def biggest(a, keep):
    n, label, stats, _ = cv2.connectedComponentsWithStats((a > 0.3).astype(np.uint8))
    if n < 2:
        return a
    order = np.argsort(-stats[1:, 4])[:keep] + 1
    return a * cv2.dilate(np.isin(label, order).astype(np.uint8), np.ones((7, 7)))


def smooth(points):
    """A drawn outline: rounded everywhere but at the points marked as tips."""
    pts = [(p[0], p[1], len(p) > 2) for p in points]
    for _ in range(3):
        out = []
        for i, (x, y, tip) in enumerate(pts):
            (px, py, _), (nx, ny, _) = pts[i - 1], pts[(i + 1) % len(pts)]
            out += [(x, y, True)] if tip else [(x * .75 + px * .25, y * .75 + py * .25, False), (x * .75 + nx * .25, y * .75 + ny * .25, False)]
        pts = out
    return [(x, y) for x, y, _ in pts]


def bulges(a):
    """Where the painting's border cuts the figure (not at its foot), a round piece of paper instead of a straight line."""
    out = []
    for line, at in ((a[:, :6].max(1), lambda t, d: (-d, t)), (a[:, -6:].max(1), lambda t, d: (N + d, t)), (a[:6].max(0), lambda t, d: (t, -d))):
        n, label, stats, _ = cv2.connectedComponentsWithStats((line > 0.5).astype(np.uint8)[None])
        for x, _, w, _, _ in stats[1:n]:
            if w > 24:
                t = np.linspace(0, np.pi, 24)
                out.append([at(x + w / 2 - np.cos(v) * w / 2, np.sin(v) * min(0.2 * w, 90)) for v in t] + [at(x + w * f, -14) for f in (0.9, 0.5, 0.1)])
    return out


def way(points):
    x, y = np.mean(points[:24], axis=0)
    return (-1, 0) if x < 0 else (1, 0) if x > N - 1 else (0, -1)


def reach(rgb, a, beyond):
    """The painting with ``FAR`` round it, and the figure as far into it as its drawn outlines say. What the painter did not
    paint goes on in the direction given, as the figure's own colours the other way round."""
    big = N + 2 * FAR
    far_a = np.zeros((big, big))
    far_a[FAR:FAR + N, FAR:FAR + N] = a
    far = np.zeros((big, big, 3), np.uint8)
    far[FAR:FAR + N, FAR:FAR + N] = rgb
    yy, xx = np.mgrid[0:big, 0:big].astype(np.float32)
    xx, yy = xx - FAR, yy - FAR
    outside = (xx < 0) | (yy < 0) | (xx > N - 1)
    full = rgb
    if beyond:  # Where the painting shows what is behind the figure, the figure's nearest colour stands instead.
        near = ndimage.distance_transform_edt(cv2.erode((a > 0.9).astype(np.uint8), np.ones((9, 9))) == 0, return_distances=False, return_indices=True)
        full = rgb[near[0], near[1]]
    for piece in beyond:
        points, (dx, dy) = piece["points"], piece.get("along", (0, 0))
        m = poly(points if piece.get("round") else smooth(points), FAR, 1.4) * outside
        # Over the top edge of a wing that spreads sideways it goes on upwards, and only then along the wing.
        y0 = np.where((yy < 0) & (abs(dy) < 0.5), -yy, yy)
        with np.errstate(divide="ignore", invalid="ignore"):
            t = np.maximum.reduce([np.where(xx < 0, xx / dx if dx < 0 else -xx, 0), np.where(xx > N - 1, (xx - N + 1) / dx if dx > 0 else xx - N + 1, 0),
                                   np.where(y0 < 0, y0 / dy if dy < 0 else -y0, 0)])
        colour = cv2.remap(full, (xx - 2 * t * dx).astype(np.float32), (y0 - 2 * t * dy).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
        take = m > far_a
        far[take] = colour[take]
        far_a = np.maximum(far_a, m)
    return far, far_a


def resized(rgb, a, h):
    """Premultiplied, so that the edge stays clean."""
    k = h / a.shape[0]
    x = np.dstack([rgb.astype(np.float32) / 255 * a[..., None], a]).astype(np.float32)
    x = cv2.resize(x, (round(a.shape[1] * k), h), interpolation=cv2.INTER_AREA)
    al = x[..., 3:]
    return np.where(al > 1e-3, x[..., :3] / np.maximum(al, 1e-3), 0), np.clip(al[..., 0], 0, 1)


def rgba(rgb, a):
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 1) * 255, np.clip(a, 0, 1) * 255]).round().astype(np.uint8), "RGBA")


def figure(rgb, a):
    pad = max(8, round(a.shape[0] * 0.022))
    rgb = cv2.copyMakeBorder(rgb, pad, pad, pad, pad, cv2.BORDER_CONSTANT)
    a = cv2.copyMakeBorder(a, pad, pad, pad, pad, cv2.BORDER_CONSTANT)
    r = max(2, round(a.shape[0] * 0.0085))
    solid = (cv2.GaussianBlur(a, (0, 0), 1.2) > 0.42).astype(np.float32)
    rim = cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    rim = cv2.GaussianBlur(rim, (0, 0), 0.9)
    glow = cv2.GaussianBlur(rim, (0, 0), pad * 0.32) * 0.34
    base = np.maximum(rim, glow)
    out = a + base * (1 - a)
    cream = np.array(RIM, float) / 255
    colour = (rgb * a[..., None] + cream * (base * (1 - a))[..., None]) / np.maximum(out, 1e-3)[..., None]
    return rgba(colour, out), pad


def shadow(a, more, box):
    """Its shadow on the wall: sharp at the feet, soft at the crown. Only an alpha; the page gives it its colour."""
    pad = 620 if more else 130
    m = cv2.copyMakeBorder(a, pad, pad, pad, pad, cv2.BORDER_CONSTANT)
    for points in more:
        m = np.maximum(m, poly(points, pad + FAR, 5))
    u = 3.4
    m = cv2.resize(m.astype(np.float32), None, fx=1 / u, fy=1 / u, interpolation=cv2.INTER_AREA)
    ys, xs = np.where(m > 0.2)
    top, foot = ys.min(), ys.max()
    t = np.clip((np.arange(m.shape[0]) - top) / max(1, foot - top), 0, 1)[:, None]
    g = [cv2.GaussianBlur(m, (0, 0), s) for s in (1.6, 3.6, 7.5)]
    low, high = np.clip((t - 0.35) / 0.65, 0, 1), np.clip((0.45 - t) / 0.45, 0, 1) * 0.8
    mid = np.clip(1 - low - high, 0, 1)
    s = (g[0] * low + g[1] * mid + g[2] * high) / (low + mid + high)
    e = 18
    x0, x1, y0, y1 = max(0, xs.min() - e), min(m.shape[1], xs.max() + e), max(0, top - e), min(m.shape[0], foot + e // 2)
    s = s[y0:y1, x0:x1]
    bx0, by0, bx1, by1 = [(v + pad) / u for v in box]
    where = {"x": (bx0 - x0) / (x1 - x0), "y": (by0 - y0) / (y1 - y0), "w": (bx1 - bx0) / (x1 - x0), "h": (by1 - by0) / (y1 - y0)}
    return rgba(np.zeros(s.shape + (3,)), s), {k: round(float(v), 4) for k, v in where.items()} | {"r": round((x1 - x0) / (y1 - y0), 4)}


def ghost(rgb, a):
    h = 250
    k = h / a.shape[0]
    size = (round(a.shape[1] * k), h)
    a = cv2.resize(a.astype(np.float32), size, interpolation=cv2.INTER_AREA)
    rgb = cv2.resize(rgb.astype(np.float32), size, interpolation=cv2.INTER_AREA)
    pad, foot = 34, 70
    a = cv2.copyMakeBorder(a, pad, foot, pad, pad, cv2.BORDER_CONSTANT)
    rgb = cv2.copyMakeBorder(rgb, pad, foot, pad, pad, cv2.BORDER_CONSTANT)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(np.float32)
    d = np.clip((yy - pad) / h, 0, 1.3)
    dx = (5 + 17 * d ** 2) * np.sin(yy / 23 + xx / 75) + (2.5 + 6.5 * d) * np.sin(yy / 9 + 1.3)
    a = cv2.remap(a, xx + dx, yy + 3.4 * np.sin(xx / 19), cv2.INTER_LINEAR)
    rgb = cv2.remap(rgb, xx + dx, yy + 3.4 * np.sin(xx / 19), cv2.INTER_LINEAR)
    lum = rgb @ np.array([0.3, 0.55, 0.15], np.float32)
    inside = lum[a > 0.5]
    lo, hi = (np.percentile(inside, 5), np.percentile(inside, 95)) if inside.size else (0, 1)
    lum = np.clip((lum - lo) / max(0.12, hi - lo), 0, 1)
    edge = cv2.GaussianBlur(cv2.Canny((np.clip(lum * a, 0, 1) * 255).astype(np.uint8), 60, 140) / 255.0, (0, 0), 1.0)
    body = cv2.GaussianBlur(a * (0.60 + 0.32 * lum) + edge * 0.2 * a, (0, 0), 0.9)
    halo = cv2.GaussianBlur(a, (0, 0), 11) * 0.28
    fade = 1 - np.clip((yy - pad - h * 0.62) / (h * 0.62), 0, 1) ** 1.4 * 0.85
    al = np.clip(np.maximum(body, halo) * fade, 0, 0.93)
    t = np.clip(cv2.GaussianBlur(lum, (0, 0), 1.1) * 1.15 - 0.04 + edge * 0.25, 0, 1)[..., None]
    c = np.array([104, 122, 164]) * (1 - t) + np.array([248, 250, 254]) * t
    c = np.where(a[..., None] > 0.25, c, np.array([226, 232, 243])) / 255
    return rgba(c, al)


def cut(card, paintings: Path, alphas: Path):
    """The figure out of its painting, with ``FAR`` round it: its colours, its alpha, the alpha its shadow has, and what else that shadow has by hand."""
    rgb = np.asarray(Image.open(paintings / card.art.removeprefix("card/")).convert("RGB").resize((N, N)))
    model, lo, hi = FROM.get(card.id, ("birefnet-general-lite", 0.3, 0.8))
    a = np.zeros((N, N))
    for m in model.split("+"):
        a = np.maximum(a, np.asarray(Image.open(alphas / m / f"{card.id}.png").resize((N, N)), float) / 255)
    a = ramp(a, lo, hi)
    hand = HAND.get(card.id, {})
    for points in hand.get("is", []):
        a = np.maximum(a, poly(points, blur=1.6))
    whole = a
    for points in hand.get("not", []):
        a = a * (1 - poly(points))
    a = biggest(a, hand.get("keep", 1))
    if hand.get("shadow_of_all"):
        whole = np.maximum(whole, a)
    else:
        whole = a
    beyond = hand.get("beyond", [])
    rgb, a = reach(rgb, a, beyond if beyond else [{"points": p, "round": True, "along": way(p)} for p in bulges(a)])
    return rgb, a, np.maximum(cv2.copyMakeBorder(whole, FAR, FAR, FAR, FAR, cv2.BORDER_CONSTANT), a), hand.get("more", [])


def bake(card, paintings: Path, alphas: Path) -> dict:
    if (own := WHOLE / f"{card.id}.webp").exists():
        im = np.asarray(Image.open(own).convert("RGBA"))
        rgb, a, more, far = im[..., :3], im[..., 3] / 255, [], 0
        whole, (high, wide) = a, a.shape
    else:
        rgb, a, whole, more = cut(card, paintings, alphas)
        far, high, wide = FAR, N, N
    ys, xs = np.where(a > 0.2)
    box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    x0, y0, x1, y1 = box
    small_rgb, small_a = resized(rgb[y0:y1, x0:x1], a[y0:y1, x0:x1], TALL[card.size])
    out, pad = figure(small_rgb.astype(np.float32), small_a.astype(np.float32))
    out.save(OUT / f"{card.id}.webp", quality=80, method=6, alpha_quality=90)
    info = {"r": round(out.width / out.height, 4), "pad": round(pad / out.height, 4), "box": box}
    if card.size > 1:
        s, info["shadow"] = shadow(whole, more, box)
        s.save(OUT / f"{card.id}.shadow.webp", quality=60, method=6, alpha_quality=70)
    g = ghost(small_rgb, small_a)
    g.save(OUT / f"{card.id}.ghost.webp", quality=66, method=6, alpha_quality=80)
    info["ghost"] = round(g.width / g.height, 4)
    x, y, r, *looks = FACES.get(card.id, (0, 0, 0))
    if r:
        info["face"] = [round((x * wide / 10 + far - x0) / (x1 - x0), 3), round((y * high / 10 + far - y0) / (y1 - y0), 3), round(r * high / 10 / (y1 - y0), 3)]
    if looks:
        info["looks"] = looks[0]
    del info["box"]
    return info


def main() -> None:
    paintings, alphas, only = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "figures.json"
    known = json.loads(path.read_text()) if path.exists() else {}
    for card in BOOK.cards.values():
        if card.kind != "kin" or only and card.id not in only:
            continue
        known[card.id] = bake(card, paintings, alphas)
        print(card.id, known[card.id]["r"], (OUT / f"{card.id}.webp").stat().st_size // 1024, "KB", flush=True)
    path.write_text(json.dumps(dict(sorted(known.items())), separators=(",", ":")).replace("},\"", "},\n\"") + "\n")


if __name__ == "__main__":
    main()
