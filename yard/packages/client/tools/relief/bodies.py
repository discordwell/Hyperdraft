"""A solid, jointed body for each painted pose in bodies.json: public/bodies/<file>.bin (its mesh) and .webp (its sheet).

The painting's own pixels stay on the front. The painting is cut into parts (head, arms, hands, a coat's two halves, and the
body, which is what is left); each part becomes one closed mesh: its front as deep as relief.py read it, carried on under
whatever lies over it, and a rounded back in the colours of its own outline. The parts hang on twelve joints. The stage
(src/stage/body.ts) loads a body and moves its joints; scripts/person-sheet.ts draws a person's sheet to judge it by.

To add a pose, give it an entry in bodies.json, all in the painting's own pixels:
    parts   front to back: a few clicks inside each part ("in") and outside it ("out"), more clicks for a piece of it apart
            ("more"), or its outline by hand ("poly", "polys") where the clicks do not find it. `--cuts` draws them to look at.
    joints  hip, chest, neck; A and B, his arms: shoulder, elbow, wrist, and the end of what he holds (A is the arm nearer the
            left edge); coatA and coatB, where a hung coat turns; and, for a part that moves as one piece, "<part>": "<joint>".
Then name it in body.ts BODIES. A fighter needs every pose he has a painting of.

The cuts are SAM 2.1's (hiera small, Meta, Apache 2.0, as ONNX: vision_encoder.onnx and prompt_encoder_mask_decoder.onnx).

    venv/bin/pip install onnxruntime numpy pillow scipy opencv-python-headless
    venv/bin/python bodies.py <paintings> <readings of relief.py> <SAM folder> <public/bodies> [name ...]
    venv/bin/python bodies.py --cuts <picture.png> <paintings> <readings> <SAM folder> name ...
"""
import json
import os
import struct
import sys

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import Delaunay

from relief import relief

HERE = os.path.dirname(os.path.abspath(__file__))
# body.ts JOINTS, in its order.
BONES = ["root", "hips", "chest", "head", "upA", "loA", "handA", "upB", "loB", "handB", "coatA", "coatB"]
BONE = {n: i for i, n in enumerate(BONES)}
# How round a part is behind its outline (a share of its own half width), the most that may be, and how far it runs in under
# its neighbours, in pixels.
SHAPE = {
    "head": (1.05, 75, 26), "armA": (1.0, 60, 34), "armB": (1.0, 60, 34), "handA": (1.0, 40, 16), "handB": (1.0, 40, 16),
    "coatA": (0.35, 30, 26), "coatB": (0.35, 30, 26), "body": (0.72, 125, 30),
}
# A head or a hand is no deeper than this share of its width, however far the reading has a finger come forward.
FLAT = (("head", 0.42), ("handA", 0.34), ("handB", 0.34))
SHEET = 1024  # the sheet's width; its parts lie on it at half size


def disc(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def grow(mask, r):
    return cv2.dilate(mask.astype(np.uint8), disc(r)) > 0


def shrink(mask, r):
    return cv2.erode(mask.astype(np.uint8), disc(r)) > 0


def is_limb(part):
    return part[:3] == "arm" or part[:4] == "hand"


# ---- the cuts


class Cutter:
    """SAM's mask for a few clicks on a painting."""

    def __init__(self, art, models):
        self.art, self.models, self.seen, self.net = art, models, {}, None

    def look(self, name):
        if name not in self.seen:
            if self.net is None:
                o = ort.SessionOptions()
                o.intra_op_num_threads = 6
                self.net = [ort.InferenceSession(os.path.join(self.models, f), o) for f in ("vision_encoder.onnx", "prompt_encoder_mask_decoder.onnx")]
            im = np.asarray(Image.open(os.path.join(self.art, name + ".webp")).convert("RGBA")).astype(np.float32) / 255
            rgb = cv2.resize(im[..., :3] * im[..., 3:] + 0.5 * (1 - im[..., 3:]), (1024, 1024), interpolation=cv2.INTER_AREA)
            x = ((rgb - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
            self.seen[name] = self.net[0].run(None, {"pixel_values": x})
        return self.seen[name]

    def mask(self, name, size, inside, outside):
        W, H = size
        e = self.look(name)
        points = np.array(list(inside) + list(outside), np.float32).reshape(-1, 2) * np.array([1024 / W, 1024 / H], np.float32)
        labels = np.array([1] * len(inside) + [0] * len(outside), np.int64)
        iou, m, _ = self.net[1].run(None, {
            "input_points": points[None, None], "input_labels": labels[None, None], "input_boxes": np.zeros((1, 0, 4), np.float32),
            "image_embeddings.0": e[0], "image_embeddings.1": e[1], "image_embeddings.2": e[2],
        })
        return cv2.resize(m[0, 0, int(np.argmax(iou[0, 0]))], (W, H), interpolation=cv2.INTER_LINEAR) > 0


def tidy(m, clicks):
    """A mask without its crumbs and pinholes: only the pieces that were clicked."""
    H, W = m.shape
    m = cv2.medianBlur(m.astype(np.uint8), 9)
    _, lab = cv2.connectedComponents(m)
    keep = {int(lab[min(H - 1, y), min(W - 1, x)]) for x, y in clicks} - {0}
    m = np.isin(lab, list(keep)) if keep else m > 9
    n, lab, st, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8))
    return ~np.isin(lab, [i for i in range(1, n) if st[i, 4] > 260])


def cut(cutter, name, spec):
    """The painting and its parts as masks, front to back, "body" last."""
    im = np.asarray(Image.open(os.path.join(cutter.art, name + ".webp")).convert("RGBA"))
    H, W = im.shape[:2]
    solid = im[..., 3] > 120
    parts = {}
    for part, c in spec.items():
        m = np.zeros((H, W), bool)
        for q in [c, *c.get("more", [])]:
            if q["in"]:
                m |= tidy(cutter.mask(name, (W, H), q["in"], q.get("out", [])) & solid, q["in"])
        for outline in [c["poly"]] if "poly" in c else c.get("polys", []):
            q = np.zeros((H, W), np.uint8)
            cv2.fillPoly(q, [np.array(outline, np.int32)], 1)
            m |= q > 0
        m &= solid
        for o in parts.values():
            m &= ~o
        parts[part] = m
    # A fingertip, a ring or a link the cut left out, in a notch of what it belongs to.
    free = solid & ~(sum(parts.values(), np.zeros((H, W), int)) > 0)
    for part in parts:
        if is_limb(part):
            g = (cv2.morphologyEx(parts[part].astype(np.uint8), cv2.MORPH_CLOSE, disc(6)) > 0) & free
            parts[part] |= g
            free &= ~g
    rest = solid.copy()
    for m in parts.values():
        rest &= ~m
    # A small piece that stands apart from the body goes to the part it touches most.
    n, lab, st, _ = cv2.connectedComponentsWithStats(rest.astype(np.uint8))
    big = 1 + int(np.argmax(st[1:, 4])) if n > 1 else 0
    for i in range(1, n):
        if i == big or st[i, 4] > 4000:
            continue
        piece = lab == i
        ring = cv2.dilate(piece.astype(np.uint8), np.ones((7, 7))) > 0
        touch = {k: int((m & ring).sum()) for k, m in parts.items()}
        k = max(touch, key=touch.get)
        if touch[k] > 0 and touch[k] >= ((lab == big) & ring).sum():
            parts[k] |= piece
            rest &= ~piece
    parts["body"] = rest
    return im, parts


# ---- the shape


def fill(v, known, mask):
    """Values over `mask`, smooth between the known ones (Laplace, coarse to fine)."""
    v = v.astype(np.float32)
    flat = v.ndim == 2
    if flat:
        v = v[..., None]

    def solve(v, k):
        h, w = k.shape
        if min(h, w) > 12:
            H, W = (h + 1) // 2, (w + 1) // 2
            pad = lambda q: np.pad(q, ((0, 2 * H - h), (0, 2 * W - w)) + ((0, 0),) * (q.ndim - 2), mode="edge")
            kk = pad(k).reshape(H, 2, W, 2).transpose(0, 2, 1, 3).reshape(H, W, 4)
            vv = pad(v).reshape(H, 2, W, 2, -1).transpose(0, 2, 1, 3, 4).reshape(H, W, 4, -1)
            n = kk.sum(-1)
            coarse = solve((vv * kk[..., None]).sum(2) / np.maximum(n, 1)[..., None], n > 0)
            g = cv2.resize(coarse, (W * 2, H * 2), interpolation=cv2.INTER_LINEAR).reshape(H * 2, W * 2, -1)[:h, :w]
            g = np.where(k[..., None], v, g)
        else:
            g = v.copy()
            g[~k] = v[k].mean(0) if k.any() else 0
        for _ in range(24):
            g = np.where(k[..., None], v, cv2.blur(g, (3, 3)).reshape(g.shape))
        return g

    r = solve(v, known)
    return r[..., 0] if flat else r


def mesh(mask, cell, step):
    """Points and triangles over a mask: its outline every `step` pixels, a grid of `cell` inside. The outline's come first."""
    H, W = mask.shape
    loops, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    P = []
    for c in loops:
        c = c[:, 0, :].astype(np.float64)
        if len(c) < 14:
            continue
        c = ndi.gaussian_filter1d(c, 1.2, axis=0, mode="wrap")
        run = np.r_[0, np.cumsum(np.hypot(*np.diff(np.r_[c, c[:1]], axis=0).T))]
        n = max(6, int(run[-1] / step))
        P += list(np.stack([np.interp(np.linspace(0, run[-1], n, endpoint=False), run, np.r_[c[:, i], c[:1, i]]) for i in (0, 1)], 1))
    edge = len(P)
    d = ndi.distance_transform_edt(np.pad(mask, 1))[1:-1, 1:-1]
    rows = np.arange(cell / 2, H, cell * 0.87)
    grid = [(x + (cell / 2 if i % 2 else 0), y) for i, y in enumerate(rows) for x in np.arange(0, W, cell)]
    P = np.array(P + [p for p in grid if int(p[0]) < W and d[int(p[1]), int(p[0])] > step * 0.62])
    T = Delaunay(P).simplices

    def on(m, q):
        return m[np.clip(np.rint(q[:, 1]).astype(int), 0, H - 1), np.clip(np.rint(q[:, 0]).astype(int), 0, W - 1)]

    ok = on(mask, P[T].mean(1))
    # A side that leaves the mask (across a hook's mouth, between fingers) takes its triangle with it.
    near = cv2.dilate(mask.astype(np.uint8), np.ones((3, 3))) > 0
    for a, b in ((0, 1), (1, 2), (2, 0)):
        ok &= on(near, (P[T[:, a]] + P[T[:, b]]) / 2)
    T = T[ok]
    a, b, c = (P[T[:, i]] for i in range(3))
    p, q = b - a, c - a
    flip = p[:, 0] * q[:, 1] - p[:, 1] * q[:, 0] > 0
    T[flip] = T[flip][:, [0, 2, 1]]
    return P, T, edge


def ramp(a, b, x):
    u = np.clip((x - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def along(P, chain):
    """For each point the nearest stretch of a chain of joints, and how far along it."""
    chain = np.array(chain, float)
    best, seg, t = np.full(len(P), 1e9), np.zeros(len(P), int), np.zeros(len(P))
    for i in range(len(chain) - 1):
        v = chain[i + 1] - chain[i]
        u = ((P - chain[i]) @ v) / max(1e-6, v @ v)
        e = np.hypot(*(P - chain[i] - np.clip(u, 0, 1)[:, None] * v).T)
        n = e < best
        best[n], seg[n], t[n] = e[n], i, u[n] * np.hypot(*v)
    return seg, t, [np.hypot(*(chain[i + 1] - chain[i])) for i in range(len(chain) - 1)]


def weigh(part, P, j, tall, foot):
    """How much each joint carries each point of a part."""

    def trunk():
        o = np.zeros((len(P), len(BONES)))
        t = ramp(0, 1, (P[:, 1] - j["hip"][1]) / (j["chest"][1] - j["hip"][1]))
        leg = ramp(foot - 0.03 * tall, j["hip"][1], P[:, 1])
        o[:, BONE["chest"]], o[:, BONE["hips"]], o[:, BONE["root"]] = t, (1 - t) * leg, (1 - t) * (1 - leg)
        return o

    w = np.zeros((len(P), len(BONES)))
    if isinstance(j.get(part), str):
        w[:, BONE[j[part]]] = 1
        return w
    if part == "body":
        return trunk()
    if part == "head":
        t = ramp(j["neck"][1] + 0.012 * tall, j["neck"][1] - 0.03 * tall, P[:, 1])
        w = trunk() * (1 - t[:, None])
        w[:, BONE["head"]] += t
        return w
    if part[:4] == "coat":
        t = ramp(0, 0.16 * tall, np.hypot(*(P - np.array(j[part])).T))
        w = trunk() * (1 - t[:, None])
        w[:, BONE[part]] += t
        return w
    side = part[-1]
    seg, t, long = along(P, j[side])
    r = 0.028 * tall
    b = [BONE["up" + side], BONE["lo" + side], BONE["hand" + side]]
    for i in range(3):
        idx = np.where(seg == i)[0]
        a = ramp(-r, r, t[idx]) if i else np.ones(len(idx))
        e = ramp(-r, r, t[idx] - long[i]) if i < 2 else np.zeros(len(idx))
        w[idx, b[i]] += a * (1 - e)
        if i:
            w[idx, b[i - 1]] += 1 - a
        if i < 2:
            w[idx, b[i + 1]] += e * a
    if part[:3] == "arm":
        # A sleeve's root stays with the shoulder it comes out of.
        k = ramp(0.05 * tall, 0, np.hypot(*(P - np.array(j[side][0], float)).T)) * 0.7
        w = w * (1 - k[:, None])
        w[:, BONE["chest"]] += k
    return w


def reaches(part, parts, m, z, over, j, tall):
    """Where a part runs in under what lies over it, and nowhere else: a hand on a waistcoat ends at its own edge.

    The depth says what lies over it: a neighbour nearer than this part would be if it went on, or, where the two are level,
    one cut before it. Under cloth and by a shoulder it runs in a whole band; under a hand or a sleeve out in the air only
    where its own outline closes behind them.
    """
    H, W = m.shape
    yy, xx = np.mgrid[:H, :W]
    solid = sum(parts.values(), np.zeros((H, W), int)) > 0
    band = SHAPE[part][2]
    grown = grow(m, band)
    shut = cv2.morphologyEx(np.pad(m, 80).astype(np.uint8), cv2.MORPH_CLOSE, disc(60))[80:-80, 80:-80] > 0
    reach = (grown | (shut if part == "body" else False)) & solid
    heart = shrink(m, 3)
    heart = heart if heart.sum() > 40 else m
    beside = reach & ~m
    gap = (z - fill(np.where(heart, z, 0), heart, reach | m)) * beside
    gap = cv2.GaussianBlur(gap.astype(np.float32), (0, 0), 9) / np.maximum(cv2.GaussianBlur(beside.astype(np.float32), (0, 0), 9), 0.02)
    # Where two are level both run in a little, so no slit opens between them.
    above = beside & ((gap > (25 if is_limb(part) else 5)) | ((gap > -14) & (over | grow(m, 7))))
    cloth = sum((q for p, q in parts.items() if p == "body" or p[:4] == "coat"), np.zeros((H, W), bool)) > 0
    shoulder = np.zeros((H, W), bool)
    for side in "AB":
        shoulder |= np.hypot(yy - j[side][0][1], xx - j[side][0][0]) < 0.13 * tall
    under = above & (cloth | (shoulder & grow(m, 14)) | shut | grow(m, 6))
    if part == "head":
        # The neck goes on down inside the collar, no wider than it shows.
        q = np.where((m & (yy > j["neck"][1] - 0.05 * tall)).any(0))[0]
        if len(q) > 8:
            under |= grown & solid & (yy > j["neck"][1] - 0.02 * tall) & (xx > q[0] + 3) & (xx < q[-1] - 3)
    return under


def inside(mask):
    return ndi.distance_transform_edt(np.pad(mask, 1))[1:-1, 1:-1]


def solid_part(part, full, m, clear, z, low, rgb, visible):
    """One part's depth in front and behind over its box, its colours there, and how far inside its own paint each pixel is."""
    rnd, most, _ = SHAPE[part]
    core = shrink(m, 3)
    core = core if core.sum() > 40 else m
    # The front: as read where it shows, carried in under its neighbours where it does not, and always beneath them there.
    on = fill(np.where(core, z, 0), core, full)
    front = np.where(m, np.where(core, z, on), np.minimum(on, low - 5 - 0.55 * ndi.distance_transform_edt(~m)))
    front = np.where(full, front, on)
    d = inside(full)
    rim = full & (d <= 2.5)
    share = np.maximum(ndi.uniform_filter(full.astype(np.float32), 5), 0.04)
    edge = fill(np.where(rim, ndi.uniform_filter(front * full, 5) / share, 0), rim, full)
    # The back: the outline's own depth, rounded out behind it.
    R = np.clip(ndi.maximum_filter(d, size=61), 4, most / rnd)
    back = edge - rnd * R * np.sqrt(np.clip(1 - (1 - np.clip(d / R, 0, 1)) ** 2, 0, 1))
    back = np.minimum(cv2.GaussianBlur(back.astype(np.float32), (0, 0), 3), front - np.minimum(3, d))
    # Its colours: under its neighbours carried on from its own; behind, from its own outline with its own folds.
    ink = shrink(m, 4)
    ink = ink if ink.sum() > 40 else m
    under = np.where(ink[..., None], rgb, fill(np.where(ink[..., None], rgb, 0), ink, full))
    own = clear | ~visible
    mine = np.clip(0.5 + (ndi.distance_transform_edt(np.pad(own, 1)) - ndi.distance_transform_edt(np.pad(~own, 1, constant_values=True)))[1:-1, 1:-1] / 16, 0, 1)
    outline = ink & (inside(visible) < 9)
    outline = outline if outline.sum() > 30 else ink
    behind = fill(np.where(outline[..., None], cv2.blur(rgb, (5, 5)), 0), outline, full)
    light = under.mean(-1)
    wide = cv2.GaussianBlur(light, (0, 0), 16)
    fold = np.clip(1 + 0.55 * (cv2.GaussianBlur(light, (0, 0), 2) - wide) / np.maximum(40, wide), 0.72, 1.3)
    return front, back, edge, under, np.clip(behind * fold[..., None], 0, 255), mine


def build(name, spec, cutter, readings, out):
    im, parts = cut(cutter, name, spec["parts"])
    j = spec["joints"]
    read, _, tall = relief(os.path.join(cutter.art, name + ".webp"), os.path.join(readings, name + ".npz"))
    H, W = read.shape
    visible = im[..., 3] > 120
    foot = np.where(visible.any(1))[0][-1]
    rgb = im[..., :3].astype(np.float32)
    z = cv2.GaussianBlur(read, (0, 0), 1.6)
    for part, share in FLAT:
        q = parts.get(part)
        if q is not None and q.sum() > 60:
            most, mid = share * np.sqrt(q.sum()), np.median(z[q])
            z = np.where(q, mid + most * np.tanh((z - mid) / most), z)
    low = ndi.minimum_filter(z, size=15)

    points, sides, others, weights, whose, triangles, tiles = [], [], [], [], [], [], []
    base, over = 0, np.zeros((H, W), bool)
    for part, m in parts.items():
        if m.sum() < 60:
            continue
        under = reaches(part, parts, m, z, over, j, tall)
        over = over | m
        clear = m & ~grow(under & ~m, 2)
        # A baton is thinner than a mesh can be: it gets a wider strip, and the painting's own edge cuts it out.
        thin = m & ~(cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, disc(3)) > 0)
        full = (cv2.morphologyEx((m | under).astype(np.uint8), cv2.MORPH_OPEN, disc(1)) > 0) | (grow(thin, 3) & (m | ~visible))
        ys, xs = np.where(full)
        y0, y1, x0, x1 = max(0, ys.min() - 6), min(H, ys.max() + 7), max(0, xs.min() - 6), min(W, xs.max() + 7)
        c = (slice(y0, y1), slice(x0, x1))
        full, m = full[c], m[c]
        front, back, edge, paint, hind, mine = solid_part(part, full, m, clear[c], z[c], low[c], rgb[c], visible[c])
        # The sheet's alpha, from half up: how far inside his own paint a place is (standing.ts cuts at three quarters).
        tiles.append((x0, y0, np.dstack([paint, 128 + 127 * mine]), np.dstack([hind, np.full(m.shape, 128.0)])))

        fine = part in ("head", "handA", "handB")
        P, T, rim = mesh(full, 6.5 if fine else 12, 5 if fine else 7)
        at = lambda q, p: ndi.map_coordinates(q, [p[:, 1], p[:, 0]], order=1, mode="nearest")
        zf = at(front, P)
        zf[:rim] = at(edge, P[:rim])
        hidden = 1 - (at(shrink(m, 2).astype(np.float32), P) > 0.99).astype(float)
        hidden[:rim] = 0
        # The back shares the outline's points with the front.
        Q = P[rim:]
        n = len(P)
        G = np.r_[P, Q] + [x0, y0]
        points.append(np.c_[G, np.r_[zf, at(back, Q)]])
        sides.append(np.r_[np.where(np.arange(n) < rim, 0.5, 0), np.ones(len(Q))])
        others.append(np.r_[hidden, np.ones(len(Q))])
        weights.append(weigh(part, G, j, tall, foot))
        whose.append(np.full(len(G), len(tiles) - 1))
        turned = np.where(T < rim, T, T + (n - rim))[:, [0, 2, 1]]
        turned = turned[~(T < rim).all(1)]  # one whose corners all lie on the outline is the same in front and behind
        triangles.append(np.r_[T, turned] + base)
        base += len(G)
    P, side, other, w, who, F = (np.concatenate(q) for q in (points, sides, others, weights, whose, triangles))

    sheet, uv = lay(tiles, P, side, who)
    # Outward normals.
    X = np.c_[P[:, 0], -P[:, 1], P[:, 2]]
    a, b, c = (X[F[:, i]] for i in range(3))
    normal = np.zeros_like(X)
    for i in range(3):
        np.add.at(normal, F[:, i], np.cross(b - a, c - a))
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-9
    three = np.argsort(-w, axis=1)[:, :3]
    w = np.take_along_axis(w, three, 1)
    w /= w.sum(1, keepdims=True)

    calm = cv2.GaussianBlur(read, (0, 0), 6)

    def joint(p, deep):
        """A joint in its painting, as deep in him as a share of his height."""
        return [float(p[0]), float(p[1]), float(calm[int(np.clip(p[1], 0, H - 1)), int(np.clip(p[0], 0, W - 1))]) - deep * tall]

    head = {
        "w": W, "h": H, "tall": int(tall), "n": len(P), "t": len(F),
        "joints": [
            [float(j["hip"][0]), float(foot), 0.0], joint(j["hip"], 0.07), joint(j["chest"], 0.08), joint(j["neck"], 0.04),
            *[joint(p, 0.03) for p in j["A"][:3]], *[joint(p, 0.03) for p in j["B"][:3]],
            joint(j.get("coatA", j["neck"]), 0.02), joint(j.get("coatB", j["neck"]), 0.02),
        ],
    }
    # A corner, 24 bytes (body.ts STRIDE): its place in eighths of a pixel, its side (0 front, 1 back), whether another part
    # lay over it, its place on the sheet, its normal, and three joints with their weights.
    v = np.zeros(len(P), dtype=[("p", "<i2", 3), ("side", "i1"), ("other", "u1"), ("uv", "<u2", 2), ("n", "i1", 3), ("_", "u1"), ("bone", "u1", 3), ("w", "u1", 3), ("__", "u1", 2)])
    v["p"], v["side"], v["other"], v["uv"] = np.rint(P * 8), np.rint(side * 127), np.rint(other * 255), np.rint(uv * 65535)
    v["n"], v["bone"], v["w"] = np.rint(normal * 127), three, np.rint(w * 255)
    text = json.dumps(head).encode()
    text += b" " * ((4 - len(text) % 4) % 4)
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, name + ".bin"), "wb") as f:
        f.write(struct.pack("<I", len(text)) + text + v.tobytes() + F.astype("<u2").tobytes())
    Image.fromarray(sheet).save(os.path.join(out, name + ".webp"), quality=84, method=6, exact=True)
    print(name, len(P), "corners", len(F), "triangles", os.path.getsize(os.path.join(out, name + ".bin")) // 1024, "KB", flush=True)


def lay(tiles, P, side, who):
    """The parts' fronts and backs on one sheet at half size, and where each corner lies on it."""
    s = 0.5
    boxes = [
        (i, k, cv2.resize(q, (max(4, round(q.shape[1] * s)), max(4, round(q.shape[0] * s))), interpolation=cv2.INTER_AREA))
        for i, (_, _, front, back) in enumerate(tiles) for k, q in ((0, front), (1, back))
    ]
    boxes.sort(key=lambda b: -b[2].shape[0])
    x = y = row = 0
    at = {}
    for i, k, t in boxes:
        h, w = t.shape[:2]
        if x + w + 2 > SHEET:
            x, y, row = 0, y + row + 2, 0
        at[i, k] = (x, y, t)
        x, row = x + w + 2, max(row, h)
    high = y + row
    sheet = np.full((high, SHEET, 4), 128, np.uint8)
    for x, y, t in at.values():
        sheet[y:y + t.shape[0], x:x + t.shape[1]] = np.clip(t, 0, 255)
    uv = np.zeros((len(P), 2))
    for i, (x0, y0, _, _) in enumerate(tiles):
        for k in (0, 1):
            m = (who == i) & ((side > 0.75) if k else (side <= 0.75))
            x, y, t = at[i, k]
            uv[m] = (np.clip((P[m, :2] - [x0, y0] + 0.5) * s, 1, [t.shape[1] - 1, t.shape[0] - 1]) + [x, y]) / [SHEET, high]
    return sheet, uv


def show_cuts(to, cutter, specs, names):
    """The paintings side by side with their parts tinted, to look at."""
    tints = [(255, 80, 80), (80, 255, 80), (80, 140, 255), (255, 230, 60), (255, 80, 255), (60, 255, 255)]
    row = []
    for name in names:
        im, parts = cut(cutter, name, specs[name]["parts"])
        a = im[..., 3:] / 255.0
        v = im[..., :3] * a + 110 * (1 - a)
        for i, (part, m) in enumerate(parts.items()):
            if part != "body":
                v[m] = v[m] * 0.45 + np.array(tints[i % 6]) * 0.55
        row.append(v.astype(np.uint8))
    high = max(o.shape[0] for o in row)
    Image.fromarray(np.hstack([np.pad(o, ((0, high - o.shape[0]), (0, 4), (0, 0))) for o in row])).save(to)


def main():
    args = sys.argv[1:]
    specs = json.load(open(os.path.join(HERE, "bodies.json")))
    if args[:1] == ["--cuts"]:
        to, art, _, models, *names = args[1:]
        show_cuts(to, Cutter(art, models), specs, names)
        return
    art, readings, models, out, *names = args
    cutter = Cutter(art, models)
    for name in names or specs:
        build(name, specs[name], cutter, readings, out)


if __name__ == "__main__":
    main()
