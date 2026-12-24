"""A solid, jointed body for each painted pose in src/stage/cast/<id>.json: public/bodies/<file>.bin (its mesh) and .webp (its sheet).

How to make a person, step by step: src/stage/cast/README.md.

The painting's own pixels stay on the front. The painting is cut into parts (head, arms, hands, what he holds, a coat's two
halves, and the body, which is what is left); each part becomes one closed mesh: its front as deep as relief.py read it,
carried on under whatever lies over it with cloth like its own (paintin.py), and a rounded back in the colours of its own
outline. The parts hang on sixteen joints. The stage (src/stage/body.ts) loads a body and moves its joints.

The cuts are SAM 2.1's (hiera small, Meta, Apache 2.0, as ONNX: vision_encoder.onnx and prompt_encoder_mask_decoder.onnx).

    venv/bin/pip install onnxruntime numpy pillow scipy opencv-python-headless
    venv/bin/python bodies.py <paintings> <readings of relief.py> <SAM folder> <public/bodies> [<id> | char.<id>.<pose> ...]
    venv/bin/python bodies.py --acts <public/bodies> <id | char.<id>.<pose>> ...
    venv/bin/python bodies.py --cuts <folder> <paintings> <readings> <SAM folder> <id | char.<id>.<pose>> ...
"""
import glob
import json
import os
import struct
import sys
import zlib

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import Delaunay

from paintin import paint_in
from relief import relief

HERE = os.path.dirname(os.path.abspath(__file__))
CAST = os.environ.get("CAST") or os.path.join(HERE, "../../src/stage/cast")
# body.ts JOINTS, in its order.
BONES = ["root", "hips", "chest", "head", "upA", "loA", "handA", "upB", "loB", "handB", "coatA", "coatB", "legA", "shinA", "legB", "shinB"]
BONE = {n: i for i, n in enumerate(BONES)}
# How round a part is behind its outline (a share of its own half width), the most that may be, and how far it runs in under
# its neighbours, in pixels.
SHAPE = {
    "head": (1.05, 75, 26), "armA": (1.0, 60, 34), "armB": (1.0, 60, 34), "handA": (1.0, 40, 16), "handB": (1.0, 40, 16),
    "propA": (0.9, 14, 40), "propB": (0.9, 14, 40), "coatA": (0.35, 30, 26), "coatB": (0.35, 30, 26), "legA": (1.0, 60, 90), "legB": (1.0, 60, 90), "body": (0.72, 125, 34),
    "pack": (0.6, 90, 40),
}
# A head or a hand is no deeper than this share of its width, however far the reading has a finger come forward.
FLAT = (("head", 0.42), ("handA", 0.34), ("handB", 0.34))
BACK = 0.25  # how large a part's back lies on the sheet beside its front
SHADE = 5  # the painting's pixels in one of his shadow's


def disc(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def grow(mask, r):
    return cv2.dilate(mask.astype(np.uint8), disc(r)) > 0


def shrink(mask, r):
    return cv2.erode(mask.astype(np.uint8), disc(r)) > 0


def is_limb(part):
    return part[:3] in ("arm", "leg") or part[:4] in ("hand", "prop")


# ---- the cuts


class Cutter:
    """SAM's mask for a few clicks on a painting."""

    def __init__(self, art, models):
        self.art, self.models, self.seen, self.net = art, models, {}, {}

    def run(self, file, given):
        if file not in self.net:
            o = ort.SessionOptions()
            o.intra_op_num_threads = 4
            self.net[file] = ort.InferenceSession(os.path.join(self.models, file), o)
        return self.net[file].run(None, given)

    def look(self, name):
        """What SAM makes of a painting. It takes seconds and 1 GB, so it is kept beside the models until the painting changes."""
        if name not in self.seen:
            file = os.path.join(self.art, name + ".webp")
            with open(file, "rb") as f:
                kept = os.path.join(self.models, "../seen", f"{name}.{zlib.crc32(f.read()):08x}.npz")
            if os.path.exists(kept):
                with np.load(kept) as z:
                    self.seen[name] = [z[k].astype(np.float32) for k in ("a", "b", "c")]
                return self.seen[name]
            im = np.asarray(Image.open(file).convert("RGBA")).astype(np.float32) / 255
            rgb = cv2.resize(im[..., :3] * im[..., 3:] + 0.5 * (1 - im[..., 3:]), (1024, 1024), interpolation=cv2.INTER_AREA)
            x = ((rgb - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
            self.seen[name] = self.run("vision_encoder.onnx", {"pixel_values": x})
            os.makedirs(os.path.dirname(kept), exist_ok=True)
            half = f"{kept[:-4]}.{os.getpid()}.npz"
            np.savez(half, **{k: v.astype(np.float16) for k, v in zip("abc", self.seen[name])})
            os.replace(half, kept)
        return self.seen[name]

    def mask(self, name, size, inside, outside):
        W, H = size
        e = self.look(name)
        points = np.array(list(inside) + list(outside), np.float32).reshape(-1, 2) * np.array([1024 / W, 1024 / H], np.float32)
        labels = np.array([1] * len(inside) + [0] * len(outside), np.int64)
        iou, m, _ = self.run("prompt_encoder_mask_decoder.onnx", {
            "input_points": points[None, None], "input_labels": labels[None, None], "input_boxes": np.zeros((1, 0, 4), np.float32),
            "image_embeddings.0": e[0], "image_embeddings.1": e[1], "image_embeddings.2": e[2],
        })
        return cv2.resize(m[0, 0, int(np.argmax(iou[0, 0]))], (W, H), interpolation=cv2.INTER_LINEAR) > 0


def reach_of(chain, H, W):
    """For every pixel the nearest stretch of a chain of joints, how far along it, and how far from it."""
    yy, xx = np.mgrid[:H, :W]
    P = np.c_[xx.ravel(), yy.ravel()].astype(float)
    best, seg, t = np.full(len(P), 1e9), np.zeros(len(P), int), np.zeros(len(P))
    for i in range(len(chain) - 1):
        a, v = np.array(chain[i], float), np.array(chain[i + 1], float) - chain[i]
        u = np.clip(((P - a) @ v) / max(1e-6, v @ v), 0, 1)
        e = np.hypot(*(P - a - u[:, None] * v).T)
        n = e < best
        best[n], seg[n], t[n] = e[n], i, u[n]
    return seg.reshape(H, W), t.reshape(H, W), best.reshape(H, W)


def tidy(m, clicks):
    """A mask without its crumbs and pinholes: only the pieces that were clicked."""
    H, W = m.shape
    m = cv2.medianBlur(m.astype(np.uint8), 9)
    _, lab = cv2.connectedComponents(m)
    keep = {int(lab[min(H - 1, y), min(W - 1, x)]) for x, y in clicks} - {0}
    m = np.isin(lab, list(keep)) if keep else m > 9
    n, lab, st, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8))
    return ~np.isin(lab, [i for i in range(1, n) if st[i, 4] > 260])


def snap(m, rgb, solid, r=5):
    """A cut's edge moved onto the painted edge beside it (He's guided filter: the mask follows the colours)."""
    ys, xs = np.where(m)
    if len(ys) == 0:
        return m
    H, W = m.shape
    c = slice(max(0, ys.min() - 20), min(H, ys.max() + 21)), slice(max(0, xs.min() - 20), min(W, xs.max() + 21))
    I, p, s = rgb[c].astype(np.float64) / 255, m[c].astype(np.float64), solid[c].astype(np.float64)
    box = lambda q: cv2.blur(q, (2 * r + 1, 2 * r + 1))
    n = np.maximum(box(s), 1e-3)
    mean = lambda q: box(q * (s[..., None] if q.ndim == 3 else s)) / (n[..., None] if q.ndim == 3 else n)
    mI, mp = mean(I), mean(p)
    cov = mean(I * p[..., None]) - mI * mp[..., None]
    S = np.stack([mean(I * I[..., i : i + 1]) - mI * mI[..., i : i + 1] for i in range(3)], -1) + 2e-4 * np.eye(3)
    a = np.linalg.solve(S, cov[..., None])[..., 0]
    q = (mean(a) * I).sum(-1) + mean(mp - (a * mI).sum(-1))
    out = m.copy()
    # Only a narrow band about the cut may change hands.
    band = grow(m, 4)[c] & ~shrink(m, 4)[c]
    out[c] = np.where(band, q > 0.5, m[c]) & (s > 0)
    return cv2.medianBlur(out.astype(np.uint8), 5) > 0


def drawn(line, H, W):
    """A hand-drawn outline as a mask."""
    q = np.zeros((H, W), np.uint8)
    cv2.fillPoly(q, [np.array(line, np.int32)], 1)
    return q > 0


def folded(side, j):
    """Whether his forearm is a piece of its own (cast/README.md): the arm is then only what is above the elbow."""
    return j.get("hand" + side) == "lo" + side


def chain_of(part, j):
    """The line of joints a part lies along: an arm's or a hand's own, the neck and up through the head."""
    if part == "head":
        return [j["neck"], j.get("crown", [j["neck"][0], j["neck"][1] - 100])]
    if part[:3] == "leg":
        return j[part]
    side = part[-1]
    if part[:3] == "arm" and folded(side, j):
        return j[side][:2]
    return j[side][:2] + j[side][1:] if part[:3] == "arm" else j[side][2:]


def cut(cutter, name, spec):
    """The painting and its parts as masks, front to back; "body" is what is left of him."""
    im = np.asarray(Image.open(os.path.join(cutter.art, name + ".webp")).convert("RGBA"))
    H, W = im.shape[:2]
    solid = im[..., 3] > 120
    parts = {}
    for part, c in spec["parts"].items():
        if part == "body":
            continue
        m = np.zeros((H, W), bool)
        for q in [c, *c.get("more", [])]:
            if q.get("in"):
                got = cutter.mask(name, (W, H), q["in"], q.get("out", [])) & solid
                if "within" in q:
                    got &= drawn(q["within"], H, W)
                m |= tidy(got, q["in"])
        for line in [*([c["poly"]] if "poly" in c else []), *c.get("polys", [])]:
            m |= drawn(line, H, W)
        m &= solid
        if "near" in c:
            _, _, far = reach_of(chain_of(part, spec["joints"]), H, W)
            m &= far < c["near"]
        if c.get("snap") or any(q.get("in") for q in [c, *c.get("more", [])]):
            m = snap(m, im[..., :3], solid)
        for o in parts.values():
            m &= ~o
        parts[part] = m
    # What stays his though a limb closes round it: a flap of his jacket under his hand.
    his = np.zeros((H, W), bool)
    for line in spec["parts"].get("body", {}).get("polys", []):
        his |= drawn(line, H, W)
    # A fingertip, a ring, a link or a fold the cut left out, in a notch of what it belongs to.
    free = solid & ~his & ~(sum(parts.values(), np.zeros((H, W), int)) > 0)
    for part in parts:
        if is_limb(part):
            g = (cv2.morphologyEx(parts[part].astype(np.uint8), cv2.MORPH_CLOSE, disc(14 if part[:3] == "leg" else 6)) > 0) & free
            parts[part] |= g
            free &= ~g
    rest = solid.copy()
    for m in parts.values():
        rest &= ~m
    # Slivers of him between fingers or along a sleeve go with that hand or sleeve: left on him they are crumbs when it lifts.
    limbs = sum((m for p, m in parts.items() if is_limb(p)), np.zeros((H, W), bool)) > 0
    thin = rest & ~his & ~(cv2.morphologyEx(rest.astype(np.uint8), cv2.MORPH_OPEN, disc(4)) > 0) & grow(limbs, 9)
    _, lab, st, _ = cv2.connectedComponentsWithStats(thin.astype(np.uint8))
    for i in range(1, len(st)):
        if st[i, 4] < 12:
            continue
        x, y, w, h = st[i, :4]
        c = slice(max(0, y - 3), y + h + 3), slice(max(0, x - 3), x + w + 3)
        ring = grow(lab[c] == i, 2)
        touch = {k: int((m[c] & ring).sum()) for k, m in parts.items() if is_limb(k)}
        k = max(touch, key=touch.get)
        # A strand or a hem that only ends at the sleeve stays his.
        if touch[k] > 0.3 * ring.sum():
            parts[k][c] |= lab[c] == i
            rest[c] &= lab[c] != i
    # A small piece that stands apart from the body goes to the part it touches most.
    n, lab, st, _ = cv2.connectedComponentsWithStats(rest.astype(np.uint8))
    big = 1 + int(np.argmax(st[1:, 4])) if n > 1 else 0
    for i in range(1, n):
        if i == big or st[i, 4] > 4000 or any(lab[y, x] == i for x, y in spec["parts"].get("body", {}).get("in", [])):
            continue
        piece = lab == i
        if (piece & his).sum() > 0.5 * st[i, 4]:
            continue
        ring = cv2.dilate(piece.astype(np.uint8), np.ones((7, 7))) > 0
        touch = {k: int((m & ring).sum()) for k, m in parts.items()}
        k = max(touch, key=touch.get)
        if touch[k] > 0 and touch[k] >= ((lab == big) & ring).sum():
            parts[k] |= piece
            rest &= ~piece
    # In their order, him among them: what is named after "body" hangs behind him.
    parts["body"] = rest
    names = list(spec["parts"]) + ([] if "body" in spec["parts"] else ["body"])
    return im, {p: parts[p] for p in names}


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


def outline(mask):
    """The mask's outlines as smooth closed curves, drawn with no more corners than they need."""
    loops, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    for c in loops:
        c = c[:, 0, :].astype(np.float64)
        if len(c) < 14:
            continue
        # Even steps first, so the smoothing is even; then half a pixel out again, which the pixels' middles cost.
        run = np.r_[0, np.cumsum(np.hypot(*np.diff(np.r_[c, c[:1]], axis=0).T))]
        n = int(run[-1])
        c = np.stack([np.interp(np.linspace(0, run[-1], n, endpoint=False), run, np.r_[c[:, i], c[:1, i]]) for i in (0, 1)], 1)
        c = ndi.gaussian_filter1d(c, 1.9, axis=0, mode="wrap")
        t = np.roll(c, -2, 0) - np.roll(c, 2, 0)
        c += 0.35 * np.c_[t[:, 1], -t[:, 0]] / (np.hypot(*t.T)[:, None] + 1e-9)
        q = cv2.approxPolyDP(c.astype(np.float32)[:, None], 0.3, True)[:, 0].astype(np.float64)
        if len(q) < 3:
            continue
        run = np.hypot(*(np.roll(q, -1, 0) - q).T)
        out.append(np.concatenate([a + (b - a) * np.arange(k)[:, None] / k for a, b, k in zip(q, np.roll(q, -1, 0), np.maximum(1, np.ceil(run / 16)).astype(int))]))
    return out


def seam(m, full):
    """Points on both sides of the line where a part goes in under another, a pixel off it: the mesh parts there."""
    d = inside(full)
    out = []
    for c in outline(m):
        t = np.roll(c, -1, 0) - np.roll(c, 1, 0)
        n = np.c_[t[:, 1], -t[:, 0]] / (np.hypot(*t.T)[:, None] + 1e-9)
        for off in (-1.2, 1.2):
            q = c + n * off
            ok = (q > 1).all(1) & (q[:, 0] < m.shape[1] - 2) & (q[:, 1] < m.shape[0] - 2)
            q = q[ok]
            out.append(q[d[np.rint(q[:, 1]).astype(int), np.rint(q[:, 0]).astype(int)] > 3])
    return np.concatenate(out) if out else np.zeros((0, 2))


def mesh(loops, mask, cell, more=np.zeros((0, 2))):
    """Points and triangles inside some outlines, with a grid of `cell` between them and `more` points where they are
    wanted. The outlines' points come first."""
    H, W = mask.shape
    d = ndi.distance_transform_edt(np.pad(mask, 1))[1:-1, 1:-1]
    rows = np.arange(cell / 2, H, cell * 0.87)
    grid = np.array([(x + (cell / 2 if i % 2 else 0), y) for i, y in enumerate(rows) for x in np.arange(0, W, cell)])
    grid = grid[grid[:, 0] < W]
    grid = grid[d[grid[:, 1].astype(int), grid[:, 0].astype(int)] > max(2.5, cell * 0.36)]
    if len(more):
        spot = np.ones((H, W), bool)
        spot[np.rint(more[:, 1]).astype(int), np.rint(more[:, 0]).astype(int)] = False
        grid = grid[ndi.distance_transform_edt(spot)[grid[:, 1].astype(int), grid[:, 0].astype(int)] > 3]
        grid = np.r_[more, grid]
    loops = [list(map(tuple, q)) for q in loops]
    # A side of the outline the triangles jump over is halved until none is.
    for _ in range(7):
        P = np.array([p for q in loops for p in q])
        T = Delaunay(np.r_[P, grid]).simplices
        N = len(P) + len(grid)
        have = np.unique(np.concatenate([np.sort(T[:, [a, b]], 1) @ [N, 1] for a, b in ((0, 1), (1, 2), (2, 0))]))
        new, at, missed = [], 0, 0
        for q in loops:
            n = len(q)
            i = at + np.arange(n)
            e = np.sort(np.c_[i, at + (np.arange(n) + 1) % n], 1) @ [N, 1]
            out = np.isin(e, have, invert=True)
            r = []
            for k in range(n):
                r.append(q[k])
                if out[k]:
                    r.append(tuple((np.array(q[k]) + np.array(q[(k + 1) % n])) / 2))
            missed += int(out.sum())
            new.append(r)
            at += n
        if missed == 0:
            break
        loops = new
    P = np.r_[P, grid]
    # Inside: by the outlines themselves, drawn eight times as fine.
    big = np.zeros((H * 4, W * 4), np.uint8)
    cv2.fillPoly(big, [np.rint((np.array(q) + 0.5) * 4 * 16).astype(np.int32) for q in loops], 1, shift=4)
    c = P[T].mean(1)
    T = T[big[np.clip(((c[:, 1] + 0.5) * 4).astype(int), 0, H * 4 - 1), np.clip(((c[:, 0] + 0.5) * 4).astype(int), 0, W * 4 - 1)] > 0]
    a, b, c = (P[T[:, i]] for i in range(3))
    p, q = b - a, c - a
    turn = p[:, 0] * q[:, 1] - p[:, 1] * q[:, 0]
    T, turn = T[np.abs(turn) > 0.02], turn[np.abs(turn) > 0.02]
    T[turn > 0] = T[turn > 0][:, [0, 2, 1]]
    return P, T, sum(map(len, loops))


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


def lying(j):
    """One whose back runs more across than up (a beast, a man on his hands)."""
    return abs(j["chest"][0] - j["hip"][0]) > abs(j["chest"][1] - j["hip"][1])


def weigh(part, P, j, tall, foot, skirt=False, nods=False):
    """How much each joint carries each point of a part. `skirt`: his legs are cut free, so what hangs over them goes with
    them. `nods`: his head is not cut free, so it is moved as one piece with him."""
    hip, chest = np.array(j["hip"], float), np.array(j["chest"], float)
    # He is bent along his back, whichever way it runs.
    lies = lying(j)

    def trunk():
        o = np.zeros((len(P), len(BONES)))
        t = ramp(0, 1, (P - hip) @ (chest - hip) / ((chest - hip) @ (chest - hip)) if lies else (P[:, 1] - hip[1]) / (chest[1] - hip[1]))
        leg = ramp(foot - 0.03 * tall, j["hip"][1], P[:, 1])
        o[:, BONE["chest"]], o[:, BONE["hips"]], o[:, BONE["root"]] = t, (1 - t) * leg, (1 - t) * (1 - leg)
        return o

    w = np.zeros((len(P), len(BONES)))
    if isinstance(j.get(part), str):
        w[:, BONE[j[part]]] = 1
        return w
    if part[:4] == "prop" or part == "pack":
        w[:, BONE["chest" if part == "pack" else "hand" + part[-1]]] = 1
        return w

    def leg(side, seated=True):
        """Hip, knee, ankle: his seat stays with him (`seated`), his shin and shoe go together."""
        o = np.zeros((len(P), len(BONES)))
        hip, knee, ankle = (np.array(q, float) for q in j["leg" + side])
        # Down his thigh from the hip: all that is level with the joint goes with his seat, or a wide thigh's corner swings out of his coat.
        up = np.maximum(0, (P - hip) @ (knee - hip) / np.hypot(*(knee - hip)))
        bend = ramp(-0.03 * tall, 0.03 * tall, (P - knee) @ (ankle - hip) / np.hypot(*(ankle - hip)))
        top = ramp(0.09 * tall, 0.02 * tall, up) * seated
        o[:, BONE["hips"]], o[:, BONE["leg" + side]], o[:, BONE["shin" + side]] = top, (1 - top) * (1 - bend), (1 - top) * bend
        return o

    if part == "body":
        w = trunk()
        if skirt and not lies:
            # A coat's skirts, a robe or a gown go with the legs under them: each side with its own, and the cloth between
            # them stretches from one to the other. So nobody's knee comes through his coat, and a long coat walks. It gives
            # way slowly down from his hips, or its edge has a kink in it whenever he stands with his knees a little bent.
            at = [np.interp(P[:, 1], [q[1] for q in j[k]], [q[0] for q in j[k]]) for k in ("legA", "legB")]
            b = ramp(0, 1, (P[:, 0] - at[0]) / np.maximum(at[1] - at[0], 0.04 * tall))[:, None]
            low = max(j["legA"][0][1], j["legB"][0][1])
            t = 0.94 * ramp(low - 0.05 * tall, low + 0.1 * tall, P[:, 1])[:, None]
            w = w * (1 - t) + t * ((1 - b) * leg("A", False) + b * leg("B", False))
        if nods:
            up = np.array(j["crown"], float) - j["neck"]
            t = ramp(0, 0.6 * np.hypot(*up), (P - j["neck"]) @ up / np.hypot(*up))
            w *= 1 - t[:, None]
            w[:, BONE["head"]] += t
        return w
    if part == "head":
        t = ramp(j["neck"][1] + 0.012 * tall, j["neck"][1] - 0.03 * tall, P[:, 1])
        if lies:
            t = ramp(-0.012 * tall, 0.03 * tall, (P - j["neck"]) @ (j["neck"] - chest) / np.hypot(*(j["neck"] - chest)))
        w = trunk() * (1 - t[:, None])
        w[:, BONE["head"]] += t
        return w
    if part[:4] == "coat":
        t = ramp(0, 0.16 * tall, np.hypot(*(P - np.array(j[part])).T))
        w = trunk() * (1 - t[:, None])
        w[:, BONE[part]] += t
        return w
    side = part[-1]
    if part[:3] == "leg":
        return leg(side)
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
    if part[:3] == "arm" and folded(side, j):
        w[:] = 0
        w[:, b[0]] = 1
    if part[:3] == "arm":
        # A sleeve's root stays with the shoulder it comes out of.
        k = ramp(0.05 * tall, 0, np.hypot(*(P - np.array(j[side][0], float)).T)) * 0.7
        w = w * (1 - k[:, None])
        w[:, BONE["chest"]] += k
    return w


def reaches(part, parts, m, z, over, j, tall):
    """Where a part runs in under what lies over it, and nowhere else: a hand on a waistcoat ends at its own edge.

    The order of the cuts says what lies over it, and the depth where that is plainly otherwise. Under cloth and by a shoulder it runs in a whole band; under a hand or a sleeve out in the air only
    where its own outline closes behind them.
    """
    H, W = m.shape
    yy, xx = np.mgrid[:H, :W]
    solid = sum(parts.values(), np.zeros((H, W), int)) > 0
    band = SHAPE[part][2]
    grown = grow(m, band)
    # He goes on whole behind an arm and all it holds, so a wide opening is shut (at a third of the size: it is slow).
    wide = round((0.17 if part == "body" else 0.08) * tall / 3)
    third = cv2.resize(m.astype(np.uint8), (W // 3, H // 3), interpolation=cv2.INTER_AREA)
    third = cv2.morphologyEx(np.pad(third, wide + 2), cv2.MORPH_CLOSE, disc(wide))[wide + 2 : -wide - 2, wide + 2 : -wide - 2]
    shut = cv2.GaussianBlur(cv2.resize(third.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR), (0, 0), 4) > 0.5
    shoulder = np.zeros((H, W), bool)
    for side in "AB":
        shoulder |= np.hypot(yy - j[side][0][1], xx - j[side][0][0]) < 0.13 * tall
    if part == "body":
        # Along his own line where an arm lies over it; wider by the shoulder and under a coat, which swings; not up behind
        # the face.
        face = parts.get("head", ~solid)
        shut &= ~face
        wide = sum((q for p, q in parts.items() if p[:4] == "coat"), shoulder | face)
        reach = (grow(shut, 2) | (grown & wide)) & solid
    else:
        reach = grown & solid
    if part[:4] == "prop" and np.argwhere(m).size:
        # A book or a gun is as whole behind the fingers as its corners say; a staff with a hook is not.
        q = np.zeros((H, W), np.uint8)
        cv2.fillConvexPoly(q, cv2.convexHull(np.argwhere(m)[:, ::-1].astype(np.int32)), 1)
        if m.sum() > 0.55 * q.sum():
            shut = q > 0
            reach |= shut & solid
    heart = shrink(m, 3)
    heart = heart if heart.sum() > 40 else m
    beside = reach & ~m
    gap = (z - fill(np.where(heart, z, 0), heart, reach | m)) * beside
    gap = cv2.GaussianBlur(gap.astype(np.float32), (0, 0), 9) / np.maximum(cv2.GaussianBlur(beside.astype(np.float32), (0, 0), 9), 0.02)
    # What was cut before it lies over it, unless it stands clearly behind; what was cut after it only where clearly nearer.
    # One of two neighbours runs in, never both: the upper one ends on its own smooth line.
    above = beside & np.where(over, (gap > -40) | (shut if part == "body" else False), gap > 25)
    cloth = sum((q for p, q in parts.items() if p == "body" or p[:4] == "coat"), np.zeros((H, W), bool)) > 0
    under = above & (cloth | (shoulder & grow(m, 14)) | shut | grow(m, 6))
    if part == "head":
        # A face goes on behind a hand laid over it, never out behind the sleeve or the collar beside it.
        under &= over
    if part[:3] == "leg":
        # A leg goes on up behind the coat it comes out of, whatever the depth says, as thick as it shows above the shoe.
        _, _, far = reach_of(j[part], H, W)
        low = far[m & (yy < j[part][2][1])]
        arms = sum((q for p, q in parts.items() if p[:3] == "arm" or p[:4] == "hand"), np.zeros((H, W), bool)) > 0
        beside = under & grow(m, 6)
        under = (under | (grown & (cloth | arms) & ~m)) & (yy > j[part][0][1]) & (far < (max(0.03 * tall, 1.1 * np.percentile(low, 90)) if low.size else 0.055 * tall))
        # Not at the coat's very edge, or it looks out beside the coat as he walks; and the two never part along their seam while he stands.
        under &= inside(solid) > max(14, 0.02 * tall)
        under |= beside
    if part[:3] == "arm" and m.any():
        # An arm runs in no thicker than it shows: the bend of an elbow is not webbed with skin.
        _, _, far = reach_of(chain_of(part, j), H, W)
        under &= far < np.percentile(far[m], 90)
    if part == "body":
        # The collar goes on round behind the neck, so a head that turns opens nothing.
        under |= reach & (np.hypot(yy - j["neck"][1], xx - j["neck"][0]) < 0.06 * tall)
        under |= seat(parts, j, tall)
    if part[:4] == "prop":
        # It is whole behind the hand, the head or the shoulder it passes, and runs in under nothing else.
        under = (under & over) | (shut & solid & ~m & over)
        rod = rod_of(m) if m.any() else None
        if rod is not None:
            # A pole goes on straight behind the hands and sleeves on it, and nowhere else.
            off, on, half = rod
            arms = sum((q for p, q in parts.items() if p[:3] == "arm" or p[:4] == "hand"), np.zeros((H, W), bool)) > 0
            under = on & (off < half + 1) & arms & ~m
        under |= joined(m, parts, part)
    if part == "head":
        # The neck goes on down inside the collar, no wider than it shows.
        q = np.where((m & (yy > j["neck"][1] - 0.05 * tall)).any(0))[0]
        if len(q) > 8:
            under |= grown & solid & (yy > j["neck"][1] - 0.02 * tall) & (xx > q[0] + 3) & (xx < q[-1] - 3)
    return under


def joined(m, parts, part):
    """What a thing hides behind each part that breaks it in two: straight across, from one broken edge to the other."""
    _, bits = cv2.connectedComponents(m.astype(np.uint8))
    near = grow(m, 4)
    breaks = []
    for p, q in parts.items():
        if p == part or not (q & near).any():
            continue
        ends = m & grow(q, 5)
        ids = np.unique(bits[ends])
        if len(ids) < 2:
            continue
        hull = np.zeros(m.shape, np.uint8)
        cv2.fillConvexPoly(hull, cv2.convexHull(np.argwhere(ends)[:, ::-1].astype(np.int32)), 1)
        breaks.append((int(((hull > 0) & ~m).sum()), p, ids, hull > 0))
    # The smallest first, and once two pieces are joined nothing else joins them: a shovel is broken by the fist on it, not by
    # the shawl it lies on from end to end.
    out, piece = np.zeros_like(m), {i: i for i in range(1, bits.max() + 1)}
    for _, _, ids, hull in sorted(breaks, key=lambda b: b[:2]):
        if len({piece[i] for i in ids}) < 2:
            continue
        old, new = {piece[i] for i in ids}, piece[ids[0]]
        piece = {i: new if k in old else k for i, k in piece.items()}
        out |= hull & ~m
    return out & (sum(parts.values(), np.zeros(m.shape, int)) > 0)


def rod_of(m):
    """How far each pixel lies from the line of a staff or a pole, how far along it, and half how thick it is; None for anything broader."""
    ys, xs = np.where(m)
    P = np.c_[xs, ys].astype(float)
    ok = np.ones(len(P), bool)
    for _ in range(4):
        mid = P[ok].mean(0)
        ax = np.linalg.svd(P[ok][:: max(1, ok.sum() // 4000)] - mid, full_matrices=False)[2][0]
        off = np.abs((P - mid) @ [-ax[1], ax[0]])
        ok = off <= np.percentile(off, 75)
    half, t = off[ok].max(), (P - mid) @ ax
    if np.ptp(t) < 14 * half:
        return None
    yy, xx = np.mgrid[: m.shape[0], : m.shape[1]]
    along_ = (xx - mid[0]) * ax[0] + (yy - mid[1]) * ax[1]
    return np.abs((yy - mid[1]) * ax[0] - (xx - mid[0]) * ax[1]), (along_ > t.min()) & (along_ < t.max()), half


def seat(parts, j, tall):
    """His seat, behind the tops of his legs down to where they part: a stride opens nothing at his hips."""
    legs = [p for p in ("legA", "legB") if p in parts and p in j]
    if len(legs) < 2:
        return np.zeros_like(parts["body"])
    H, W = parts["body"].shape
    yy, xx = np.mgrid[:H, :W]
    both = parts["legA"] | parts["legB"]
    # Where they part: the first row under the hips with a gap between them, and a tenth of him down at most: wide trousers
    # that meet at the knee would hang a cloth between his thighs as he walks.
    top = min(j[p][0][1] for p in legs)
    a, b = (int(j[p][0][0]) for p in legs)
    solid = sum(parts.values(), np.zeros((H, W), int)) > 0
    gaps = [y for y in range(int(top), int(min(top + 0.25 * tall, H - 1))) if not solid[y, min(a, b) : max(a, b)].all()]
    fork = min([*gaps[:1], top + 0.11 * tall, H - 1])
    # Round below, so it never looks out beside a thigh.
    mid, half = (a + b) / 2, abs(a - b) / 2 + 0.03 * tall
    down = np.clip((yy - top) / max(1, fork - top), 0, 1)
    return both & (yy < fork - 4) & (np.abs(xx - mid) < half * np.sqrt(1 - down))


def inside(mask):
    return ndi.distance_transform_edt(np.pad(mask, 1))[1:-1, 1:-1]


def stiff(front, m, full):
    """A thing that does not bend: a rod is laid along one straight line, anything broader on one plane."""
    ys, xs = np.where(m)
    P = np.c_[xs, ys].astype(float)
    mid = P.mean(0)
    _, sd, ax = np.linalg.svd(P - mid, full_matrices=False)
    long, wide = sd / np.sqrt(len(P)) * 3.46
    yy, xx = np.mgrid[: m.shape[0], : m.shape[1]]
    at = np.stack([(xx - mid[0]) * ax[0, 0] + (yy - mid[1]) * ax[0, 1], (xx - mid[0]) * ax[1, 0] + (yy - mid[1]) * ax[1, 1]], -1)
    rod = long > 5 * wide
    A = np.c_[at[m][:, : 1 if rod else 2], np.ones(len(P))]
    v = front[m]
    c = np.linalg.lstsq(A, v, rcond=None)[0]
    for _ in range(5):
        off = np.abs(v - A @ c)
        ok = off <= np.percentile(off, 70)
        c = np.linalg.lstsq(A[ok], v[ok], rcond=None)[0]
    c[:-1] = np.clip(c[:-1], -0.35, 0.35)
    plane = (at[..., : 1 if rod else 2] * c[:-1]).sum(-1) + c[-1]
    d = inside(full)
    if rod:
        half = np.maximum(ndi.maximum_filter(d, size=41), 1.5)
        return plane + half * np.sqrt(np.clip(1 - (1 - np.clip(d / half, 0, 1)) ** 2, 0, 1))
    return plane + 5 * np.tanh((front - plane) / 5)


def solid_part(part, full, m, z, low, rgb, whole, same, unlike, only=None):
    """One part's depth in front, behind and along its outline over its box, and its colours in front and behind.
    `same`: where what lies over the part is the same cloth, so it is painted there as that is. `unlike`: what no hidden cloth is made like.
    `only`: where the hand is that holds it, for a thing that keeps one line from end to end: it leans back from there behind what lies over it, so it swings free unbent."""
    rnd, most, _ = SHAPE[part]
    core = shrink(m, 3)
    core = core if core.sum() > 40 else m
    # The front: as read where it shows, carried in under its neighbours where it does not, and always beneath them there.
    on = fill(np.where(core, z, 0), core, full)
    front = np.where(m, np.where(core, z, on), np.minimum(on, low - 3 - 0.12 * ndi.distance_transform_edt(~m)))
    front = np.where(full, front, on)
    if part[:4] == "prop":
        front = stiff(np.where(core, z, on), m, full)
        if only is not None and (full & ~m).any():
            yy, xx = np.mgrid[: m.shape[0], : m.shape[1]]
            away = np.hypot(xx - only[0], yy - only[1])
            hid, near = full & ~m, away < 45
            lift = lambda q: max(0.0, float(np.percentile((front - low + 3)[q], 90))) if q.any() else 0.0
            front = front - lift(hid & near)
            far = hid & ~near
            if far.any():
                # Only on the side of the hand where it goes in behind him: the end that sticks out past his fist stays there.
                to = np.array([xx[far].mean() - only[0], yy[far].mean() - only[1]])
                t = np.maximum(0, ((xx - only[0]) * to[0] + (yy - only[1]) * to[1]) / (to @ to))
                front = front - lift(far) * t
        else:
            front = np.where(m, front, np.minimum(front, low - 3))
    d = inside(full)
    rim = full & (d <= 2.5)
    share = np.maximum(ndi.uniform_filter(full.astype(np.float32), 5), 0.04)
    edge = fill(np.where(rim, ndi.uniform_filter(front * full, 5) / share, 0), rim, full)
    # The back: the outline's own depth, rounded out behind it.
    R = np.clip(ndi.maximum_filter(d, size=61), 4, most / rnd)
    back = edge - rnd * R * np.sqrt(np.clip(1 - (1 - np.clip(d / R, 0, 1)) ** 2, 0, 1))
    back = np.minimum(cv2.GaussianBlur(back.astype(np.float32), (0, 0), 3), front - np.minimum(3, d))

    # Its colours in front: its own paint up to its edge (the last pixel is mixed with what is beside it), cloth like its
    # own where another part lies over it, and a smooth carrying on past its outline.
    own = shrink(m, 1) & whole
    own = own if own.sum() > 40 else m
    ink = shrink(own, 2)
    ink = ink if ink.sum() > 40 else own
    ink = ink & ~unlike if (ink & ~unlike).sum() > 400 else ink
    ground = np.ones(m.shape, bool)
    soft = fill(np.where(ink[..., None], rgb, 0), ink, ground)
    near = ndi.distance_transform_edt(~own, return_distances=False, return_indices=True)
    paint = np.where((m | ~full)[..., None] & (ndi.distance_transform_edt(~own) < 4)[..., None], rgb[near[0], near[1]], soft)
    hidden = full & ~m
    if hidden.sum() > 150:
        H, W = m.shape
        half = lambda q: cv2.resize(q.astype(np.float32), (max(8, W // 2), max(8, H // 2)), interpolation=cv2.INTER_AREA)
        # Of the cloth about it: a shirt under an arm is not mended with trousers.
        about = ink & (ndi.distance_transform_edt(~hidden) < 45)
        about = about if about.sum() > 0.5 * hidden.sum() else ink
        made = paint_in(half(np.where(own[..., None], rgb, soft)), half(about) > 0.99, half(grow(hidden, 2)) > 0.01, half(soft))
        made = cv2.resize(made, (W, H), interpolation=cv2.INTER_CUBIC)
        t = np.clip(ndi.distance_transform_edt(hidden) / 3, 0, 1)[..., None]
        paint = np.where(hidden[..., None], paint * (1 - t) + made * t, paint)
        paint = np.where((same & ~m)[..., None], rgb, paint)
    outline = ink & (inside(whole) < 10)
    outline = outline if outline.sum() > 30 else ink
    behind = fill(np.where(outline[..., None], cv2.blur(rgb, (5, 5)), 0), outline, ground)
    light = soft.mean(-1)
    wide = cv2.GaussianBlur(light, (0, 0), 16)
    fold = np.clip(1 + 0.55 * (cv2.GaussianBlur(light, (0, 0), 2) - wide) / np.maximum(40, wide), 0.72, 1.3)
    return front, back, edge, np.clip(paint, 0, 255), np.clip(behind * fold[..., None], 0, 255)


def soles(visible, tall):
    """Where he stands on the floor: the left and right of each foot, and how low it comes."""
    foot = np.where(visible.any(1))[0][-1]
    low = visible.shape[0] - 1 - visible[::-1].argmax(0)
    on = visible.any(0) & (low > foot - 0.045 * tall)
    lab, n = ndi.label(ndi.binary_closing(np.pad(on, 9), iterations=8)[9:-9])
    out = []
    for i in range(1, n + 1):
        x = np.where((lab == i) & on)[0]
        if len(x) > 0.015 * tall:
            out.append([int(x[0]), int(x[-1]), int(np.percentile(low[x], 80))])
    return out


def shade(alpha, tall):
    """The shadow he throws, small: his outline, softer the further from his feet."""
    H, W = alpha.shape
    pad = round(0.12 * tall)
    a = np.pad(alpha.astype(np.float32), pad)
    h, w = round(a.shape[0] / SHADE), round(a.shape[1] / SHADE)
    a = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)
    foot = np.where(alpha.any(1))[0][-1]
    far = np.clip((foot + pad - np.arange(h) * SHADE) / tall, 0, 1)
    soft = np.array([cv2.GaussianBlur(a, (0, 0), s) for s in (0.6, 2, 4, 7)])
    k = np.interp(far, [0, 0.2, 0.55, 1], [0, 1, 2, 3])
    lo = np.minimum(k.astype(int), 2)
    t = (k - lo)[:, None]
    r = np.arange(h)
    return soft[lo, r] * (1 - t) + soft[lo + 1, r] * t, pad


def build(name, spec, cutter, readings, out):
    im, parts = cut(cutter, name, spec)
    j = spec["joints"]
    read, _, tall = relief(os.path.join(cutter.art, name + ".webp"), os.path.join(readings, name + ".npz"))
    H, W = read.shape
    visible, whole = im[..., 3] > 120, im[..., 3] > 225
    foot = np.where(visible.any(1))[0][-1]
    rgb = im[..., :3].astype(np.float32)
    z = cv2.GaussianBlur(read, (0, 0), 1.6)
    yy, xx = np.mgrid[:H, :W]
    for part, share in FLAT:
        q = parts.get(part)
        if q is not None and q.sum() > 60:
            most, mid = share * np.sqrt(q.sum()), np.median(z[q])
            z = np.where(q, mid + most * np.tanh((z - mid) / most), z)
    for side in "AB":
        # A hand at the end of its sleeve is no deeper than a hand either: a turn would thin its fingers to claws.
        arm = parts.get("arm" + side)
        if arm is not None and not isinstance(j.get("arm" + side), str):
            q = arm & (np.hypot(xx - (j[side][2][0] + j[side][3][0]) / 2, yy - (j[side][2][1] + j[side][3][1]) / 2) < 0.075 * tall)
            if q.sum() > 60:
                most, mid = 0.02 * tall, np.median(z[q])
                k = cv2.GaussianBlur(q.astype(np.float32), (0, 0), 5)
                z = np.where(arm, z * (1 - k) + k * (mid + most * np.tanh((z - mid) / most)), z)
    low = ndi.minimum_filter(z, size=15)
    # A leg under a coat swings, so it lies behind all of the coat that is near it.
    deep = ndi.minimum_filter(np.where(visible, z, z[visible].max()), size=max(15, round(0.07 * tall)))

    points, back_, other_, weights, whose, triangles, tiles = [], [], [], [], [], [], []
    base, over = 0, np.zeros((H, W), bool)
    for part, m in parts.items():
        if m.sum() < 60:
            continue
        if part[:4] == "prop" and inside(m).max() < 4:
            # A thin stick is drawn a pixel wider all round, or it is lost at the size he stands in a fight.
            m = grow(m, 1)
            # Too thin to read a depth from: it goes on from the hand it is in.
            hand = parts.get("hand" + part[-1], parts.get("arm" + part[-1]))
            if hand is not None and hand.any():
                far = np.where(hand, ndi.distance_transform_edt(~m), 1e9)
                z = np.where(m, np.median(z[far < far.min() + 12]), z)
        # What stands on the floor beside him (a barrel, a cage's wire) ends where it shows.
        # With `only`, a part goes on where its `under` is drawn and nowhere else.
        only = spec["parts"].get(part, {}).get("only", False)
        under = np.zeros((H, W), bool) if j.get(part) == "root" or only else reaches(part, parts, m, z, over, j, tall)
        for line in spec["parts"].get(part, {}).get("under", []):
            under |= drawn(line, H, W) & visible & ~m
        over = over | m
        # What runs in under others has no hairs; what shows keeps every one.
        full = m | (cv2.morphologyEx((m | under).astype(np.uint8), cv2.MORPH_OPEN, disc(9 if part == "body" else 3)) > 0)
        # Nor has it rags: where a sleeve swings out from behind him, its hidden edge is a hem.
        full = m | (cv2.GaussianBlur(full.astype(np.float32), (0, 0), 5) > 0.5)
        # Nor does any of it stand alone: cloth that joins nothing that shows would float when the arm over it lifts.
        _, lab = cv2.connectedComponents(full.astype(np.uint8))
        full &= np.isin(lab, np.unique(lab[m]))
        ys, xs = np.where(full)
        y0, y1, x0, x1 = max(0, ys.min() - 6), min(H, ys.max() + 7), max(0, xs.min() - 6), min(W, xs.max() + 7)
        c = (slice(y0, y1), slice(x0, x1))
        full, m = full[c], m[c]
        # A little past the seat's own edge too, or its rim is a thread of coat between his thighs.
        same = grow(seat(parts, j, tall), 10) & (parts["legA"] | parts["legB"]) if part == "body" and "legA" in parts and "legB" in parts else np.zeros((H, W), bool)
        unlike = sum((drawn(q, H, W) for q in spec["parts"].get(part, {}).get("unlike", [])), np.zeros((H, W), bool)) > 0
        front, back, edge, paint, hind = solid_part(part, full, m, z[c], (deep if part[:3] == "leg" else low)[c], rgb[c], whole[c], same[c], unlike[c], np.array(j[part[-1]][2]) - (x0, y0) if only and part[:4] == "prop" else None)
        tiles.append((x0, y0, paint, hind))

        loops = outline(full)
        if not loops:
            tiles.pop()
            continue
        line = seam(m, full) if (full & ~m).any() else np.zeros((0, 2))
        P, T, rim = mesh(loops, full, 7 if part in ("head", "handA", "handB") else 13, line)
        # The back is smooth: it shares the outline's points with the front and has few of its own.
        P2, T2, rim2 = mesh(loops, full, 14 if part in ("head", "handA", "handB") else 26)
        at = lambda q, p: ndi.map_coordinates(q, [p[:, 1], p[:, 0]], order=1, mode="nearest")
        zf = at(front, P)
        zf[:rim] = at(edge, P[:rim])
        hid = (at(m.astype(np.float32), P) < 0.5).astype(float)
        hid[:rim] = np.where(at(grow(m, 2).astype(np.float32), P[:rim]) > 0.5, 0, 1)
        # The outlines may have been halved differently in the two: the back keeps its own copy of its rim.
        n = len(P)
        G = np.r_[P, P2] + [x0, y0]
        zb = at(back, P2)
        zb[:rim2] = at(edge, P2[:rim2])
        points.append(np.c_[G, np.r_[zf, zb]])
        back_.append(np.r_[np.zeros(n), np.ones(len(P2))])
        other_.append(np.r_[hid, np.zeros(len(P2))])
        weights.append(weigh(part, G, j, tall, foot, "legA" in parts and "legB" in parts, "head" not in parts))
        whose.append(np.full(len(G), len(tiles) - 1))
        triangles.append(np.r_[T, T2[:, [0, 2, 1]] + n] + base)
        base += len(G)
    P, back, other, w, who, F = (np.concatenate(q) for q in (points, back_, other_, weights, whose, triangles))

    shadow, pad = shade(im[..., 3] / 255.0, tall)
    sheet, places, spot = lay(tiles, shadow)
    # A corner hangs on three joints. Each gives up what the fourth would have had, so none drops out from one corner to the
    # next: that shears a gown across at the knee and tears a coat's hem.
    four = np.argsort(-w, axis=1, kind="stable")[:, :4]
    three, w = four[:, :3], np.take_along_axis(w, four, 1)
    w = np.where(w[:, :1] - w[:, 3:] > 1e-3, w - w[:, 3:], w)[:, :3]
    w = np.rint(w / w.sum(1, keepdims=True) * 50)
    three[w == 0] = 0

    calm = cv2.GaussianBlur(read, (0, 0), 6)

    def joint(p, deep):
        """A joint in its painting, as deep in him as a share of his height."""
        return [round(float(q), 1) for q in (p[0], p[1], calm[int(np.clip(p[1], 0, H - 1)), int(np.clip(p[0], 0, W - 1))] - deep * tall)]

    ys, xs = np.where(parts["head"]) if "head" in parts else ([j["neck"][1] - 0.1 * tall], [j["neck"][0]])
    head = {
        "w": W, "h": H, "tall": int(tall), "n": len(P), "t": len(F),
        "joints": [
            [float(j["hip"][0]), float(foot), 0.0], joint(j["hip"], 0.07), joint(j["chest"], 0.08), joint(j["neck"], 0.04),
            *[joint(p, 0.03) for p in j["A"][:3]], *[joint(p, 0.03) for p in j["B"][:3]],
            joint(j.get("coatA", j["neck"]), 0.02), joint(j.get("coatB", j["neck"]), 0.02),
            *[joint(p, 0.04) for leg in ("legA", "legB") for p in j.get(leg, [j["hip"]] * 2)[:2]],
        ],
        # Where each hand (with what it holds) and the head point, and which hand holds his weapon.
        "tips": [[float(q) for q in j["A"][3]], [float(q) for q in j["B"][3]], [round(float(np.mean(xs)), 1), round(float(np.mean(ys)), 1)]],
        **moves(spec),
        # Where each leg cut free of him has its ankle, or null.
        "ankles": [[float(q) for q in j["leg" + side][2]] if parts.get("leg" + side) is not None and parts["leg" + side].any() else None for side in "AB"],
        # The arms that were cut free of him, and so can be moved.
        "arms": "".join(side for side in "AB" if parts.get("arm" + side) is not None and parts["arm" + side].any()),
        "soles": soles(visible, tall),
        "sheet": [sheet.shape[1], sheet.shape[0]], "tiles": places, "shade": [*spot, SHADE, pad],
    }
    os.makedirs(out, exist_ok=True)
    write(os.path.join(out, name + ".bin"), head, zlib.compress(pack(P, back, other, who, three, w, F), 9))
    Image.fromarray(sheet).save(os.path.join(out, name + ".webp"), quality=80, method=6)
    size = [os.path.getsize(os.path.join(out, name + e)) // 1024 for e in (".bin", ".webp")]
    print(name, len(P), "corners", len(F), "triangles", *size, "KB", flush=True)


MOVES = ("strike", "acts", "clasp", "rest", "stirs", "runs", "falls")


def moves(spec):
    """What the cast's file says of how he moves, which the stage reads as it stands there."""
    return {"holds": spec.get("holds", ""), **{k: spec[k] for k in MOVES if k in spec}}


def write(path, head, raw):
    text = json.dumps(head, separators=(",", ":"), default=float).encode()
    text += b" " * ((4 - len(text) % 4) % 4)
    with open(path, "wb") as f:
        f.write(struct.pack("<I", len(text)) + text + raw)


def move(name, spec, out):
    """Writes how he moves into a body baked before, and leaves its mesh."""
    path = os.path.join(out, name + ".bin")
    with open(path, "rb") as f:
        b = f.read()
    size = struct.unpack("<I", b[:4])[0]
    head = {k: v for k, v in json.loads(b[4 : 4 + size]).items() if k not in MOVES}
    write(path, {**head, **moves(spec)}, b[4 + size :])


def pack(P, back, other, who, bones, w, F):
    """The mesh in few bytes (body.ts `unpack` reads it): corners in the order the triangles meet them, each number as its
    step from the one before, low bytes and high bytes apart, so that it presses small."""
    c = P[F].mean(1)
    F = F[np.lexsort((c[:, 0], np.rint(c[:, 1] / 13), back[F[:, 0]], who[F[:, 0]]))]
    seen, first = np.unique(F.ravel(), return_index=True)
    order = seen[np.argsort(first)]
    to = np.full(len(P), 0)
    to[order] = np.arange(len(order))
    F = to[F]
    lone = np.setdiff1d(np.arange(len(P)), order)
    order = np.r_[order, lone]
    zig = lambda v: np.where(v < 0, -2 * v - 1, 2 * v).astype(np.int64)
    step = lambda v: zig(np.diff(v, prepend=0))
    wide = lambda v: (v & 255).astype(np.uint8).tobytes() + (v >> 8).astype(np.uint8).tobytes()
    q = np.rint(P[order] * 4).astype(np.int64)
    out = b"".join(wide(step(q[:, i])) for i in range(3))
    small = np.c_[who * 2 + back, np.rint(other * 15), bones, w][order].astype(np.int64)
    out += b"".join(step(small[:, i]).astype(np.uint8).tobytes() for i in range(small.shape[1]))
    flat = F.ravel()
    high = np.maximum.accumulate(np.r_[-1, flat])[:-1] + 1
    return out + wide(high - flat)


def lay(tiles, shadow):
    """The parts' fronts (full size), their backs (a quarter) and his shadow on one sheet, and where each lies on it."""
    grey = np.repeat(np.rint(shadow * 255)[..., None], 3, 2)
    boxes = [(i, 0, q) for i, (_, _, q, _) in enumerate(tiles)] + [(-1, 0, grey)]
    for i, (_, _, _, q) in enumerate(tiles):
        boxes.append((i, 1, cv2.resize(q, (max(2, round(q.shape[1] * BACK)), max(2, round(q.shape[0] * BACK))), interpolation=cv2.INTER_AREA)))
    boxes.sort(key=lambda b: -b[2].shape[0])

    def shelves(width):
        """Each picture in the first gap that takes it: on a shelf, or above a lower one on the same shelf."""
        free, at, high = [], {}, 0
        for i, k, t in boxes:
            h, w = t.shape[0] + 4, t.shape[1] + 4
            fits = [f for f in free if f[2] >= w and f[3] >= h]
            if fits:
                f = min(fits, key=lambda f: f[3] - h)
                free.remove(f)
            else:
                f = (0, high, width, h)
                high += h
            x, y, fw, fh = f
            at[i, k] = (x + 2, y + 2)
            free += [(x + w, y, fw - w, h), (x, y + h, fw, fh - h)]
        return at, high

    widest = max(b[2].shape[1] for b in boxes) + 4
    width = min(range(widest, max(widest, 1700) + 1, 32), key=lambda q: (q * shelves(q)[1], abs(q - 1024)))
    at, high = shelves(width)
    sheet = np.full((high, width, 3), 90, np.uint8)
    for i, k, t in boxes:
        x, y = at[i, k]
        big = np.pad(np.clip(t, 0, 255), ((2, 2), (2, 2), (0, 0)), mode="edge")
        sheet[y - 2 : y + t.shape[0] + 2, x - 2 : x + t.shape[1] + 2] = np.rint(big)
    places = [[x0, y0, *at[i, 0], *at[i, 1]] for i, (x0, y0, _, _) in enumerate(tiles)]
    return sheet, places, [*at[-1, 0], grey.shape[1], grey.shape[0]]


def show_cuts(folder, cutter, specs, names):
    """Each painting beside itself with its parts tinted and its joints drawn, on a grid of hundreds: <folder>/<name>.png."""
    tints = {"head": (255, 90, 90), "armA": (90, 255, 90), "armB": (90, 150, 255), "handA": (30, 200, 30), "handB": (40, 90, 255), "propA": (255, 230, 60), "propB": (255, 160, 40), "coatA": (255, 90, 255), "coatB": (90, 255, 255), "legA": (160, 255, 200), "legB": (170, 170, 255), "pack": (255, 200, 200)}
    os.makedirs(folder, exist_ok=True)
    for name in names:
        im = np.asarray(Image.open(os.path.join(cutter.art, name + ".webp")).convert("RGBA"))
        a = im[..., 3:] / 255.0
        plain = im[..., :3] * a + 110 * (1 - a)
        for x in range(0, im.shape[1], 100):
            plain[:, x] = plain[:, x] * 0.5 + 127
        for y in range(0, im.shape[0], 100):
            plain[y] = plain[y] * 0.5 + 127
        shown = [plain.astype(np.uint8).copy()]
        if name in specs:
            _, parts = cut(cutter, name, specs[name])
            v = plain.copy()
            for part, m in parts.items():
                if part != "body":
                    v[m] = v[m] * 0.45 + np.array(tints.get(part, (255, 255, 255))) * 0.55
            v = v.astype(np.uint8).copy()
            j = specs[name]["joints"]
            for line, c in ((j["A"], (0, 120, 0)), (j["B"], (0, 0, 160)), ([j["hip"], j["chest"], j["neck"]], (160, 0, 0)), *((j[q], (90, 0, 90)) for q in ("legA", "legB") if q in j)):
                cv2.polylines(v, [np.array(line, np.int32)], False, c, 3)
                for p in line:
                    cv2.circle(v, tuple(int(q) for q in p), 6, c, -1)
            shown.append(v)
        for q in shown:
            for x in range(100, im.shape[1], 100):
                cv2.putText(q, str(x), (x + 2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (255, 255, 0), 1)
            for y in range(100, im.shape[0], 100):
                cv2.putText(q, str(y), (2, y - 3), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (255, 255, 0), 1)
        Image.fromarray(np.hstack(shown)).save(os.path.join(folder, name + ".png"))


def people(only=()):
    """Everyone's cuts, by their paintings' names: src/stage/cast/<id>.json holds one person's, by pose."""
    out = {}
    for f in sorted(glob.glob(os.path.join(CAST, "*.json"))):
        who = os.path.basename(f)[:-5]
        for pose, spec in json.load(open(f)).items():
            name = f"{'person' if pose == 'stands' else 'char'}.{who}" + ("" if pose == "stands" else f".{pose}")
            if not only or who in only or name in only:
                out[name] = spec
    return out


def main():
    args = sys.argv[1:]
    if args[:1] == ["--cuts"]:
        to, art, _, models, *names = args[1:]
        specs = people(names)
        show_cuts(to, Cutter(art, models), specs, list(specs) or names)
        return
    if args[:1] == ["--acts"]:
        for name, spec in people(args[2:]).items():
            move(name, spec, args[1])
        return
    art, readings, models, out, *names = args
    cutter = Cutter(art, models)
    for name, spec in people(names).items():
        build(name, spec, cutter, readings, out)


if __name__ == "__main__":
    main()
