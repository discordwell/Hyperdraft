#!/usr/bin/env python3
"""The title's before-and-after picture (client/title-line.tsx): client/skin/title/*.webp and the site's card, cover.webp,
out of the paintings in art-runs/yard-beast/raw/title (orders.json has the words each was ordered by).

  python3 games/beast/art/title-line.py [beast] [host] [cage] [bag] [hall] [cover]      from yard/; nothing named: all
  python3 games/beast/art/title-line.py measure      how far the two lie from each other where the line may stand, in points of the canvas

He was painted whole and from the front (beast), and once more with his arm stretched out (beast-arm); then the young man
he was, over that painting: his face and money (host) and the same arm (host-arm); then both with their eyes shut. The
second painting of each gives only its arm: marks found in both lay it on the first. The young man is then drawn, by hand-set marks (FACE), onto
the Beast's eyes, grin, collar and hands, so that wherever the line stands one goes on in the other.

All lies on one canvas, 1685 by 1348, whose point (60, 40) is the first painting's corner. The numbers here and in client/title-lies.ts
are the same. Needs numpy, scipy, scikit-image, Pillow and cwebp.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter, label, map_coordinates
from skimage.feature import SIFT, match_descriptors
from skimage.measure import ransac
from skimage.transform import SimilarityTransform

ROOT = Path(__file__).resolve().parents[4]
RAW = ROOT / "art-runs/yard-beast/raw/title"
OUT = ROOT / "yard/games/beast/client/skin/title"
COVER = ROOT / "yard/games/beast/cover.webp"

W, H = 1685, 1348
ORIGIN = np.array([-60.0, -40.0])
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# client/title-lies.ts: x, y, width, height on the canvas
PIECES = {"beast": (70, 20, 1420, 1328), "host": (90, 20, 1400, 1328), "cage": (1147, 524, 426, 574), "bag": (1121, 514, 436, 448)}
SHEET = (1150, 20, 340, 200)
LIDS = ((1170, 40), (590, 172, 194, 76))
IRISES = [((1170, 140), (628, 199, 36, 36)), ((1230, 140), (700, 199, 36, 36))]
REST = 671
MIDDLE = 687

# The middles of his eyes' rounds, and of the eyes themselves.
ROUNDS = [((646.2, 217.2), 639.5), ((718.2, 217.2), 727.5)]
EYE_Y = 212
# Both hands hold here, in the first painting's points, and what hangs from them: how large, and where in its own picture it is held.
FIST = np.array([1298.0, 452.0])
HANGS = {"cage": (0.466, (623, 12), (0, 38)), "bag": (0.36, (625, 12), (-20, 28))}
SOLES = {"beast": [(265, 562), (662, 957)], "host": [(330, 520), (722, 922)]}
GROUND = 1239

# The arm in the second paintings: its marks, where it begins and where its hand is, and how much its hand is drawn across.
ARMS = {
    "beast": ([(900, 385), (890, 540), (960, 383), (960, 540), (1040, 382), (1040, 522), (1100, 380), (1080, 520), (1150, 392), (1150, 470), (1150, 555), (1200, 410), (1240, 480), (1215, 550), (1240, 380), (1240, 600), (1090, 590)], (880, 460), (1150, 470), 1.08),
    "host": ([(800, 372), (790, 505), (850, 400), (845, 470), (960, 405), (960, 460), (1050, 400), (1050, 437), (1120, 392), (1130, 450), (1120, 500), (1190, 440), (1185, 490), (1230, 380), (1230, 560), (1060, 560)], (850, 435), (1130, 450), 1.0),
}
# Where the second painting begins, by height, and over which heights it ends again.
SEAMS = {"beast": ([-40, 300, 345, 520, 600, 1308], [935, 935, 800, 810, 905, 905], 14, (885, 935)), "host": ([-40, 330, 378, 440, 520, 1308], [830, 830, 772, 772, 765, 765], 9, (520, 560))}

# Marks of the young man, and where each goes to lie on the Beast's, in the first painting's points.
FACE = [
    # eyes, grin, teeth, lower lip, nose, brows
    ((588, 176), (586, 177)), ((658, 176), (658, 177)), ((557, 175), (552, 176)), ((609, 172), (607, 173)), ((641, 172), (640, 173)), ((693, 175), (695, 176)), ((583, 151), (581, 151)), ((666, 151), (666, 151)), ((583, 192), (581, 193)), ((666, 192), (666, 193)),
    ((533, 230), (520, 231)), ((719, 226), (735, 226)), ((560, 241), (550, 246)), ((580, 246), (576, 254)), ((625, 250), (626, 259)), ((672, 246), (678, 253)), ((696, 238), (704, 244)),
    ((625, 268), (626, 279)), ((590, 262), (589, 273)), ((660, 264), (661, 274)),
    ((550, 280), (541, 288)), ((572, 312), (566, 325)), ((600, 330), (599, 350)), ((626, 336), (627, 357)), ((654, 331), (657, 350)), ((684, 309), (692, 325)), ((706, 276), (715, 286)),
    ((625, 205), (625, 206)), ((545, 140), (536, 143)), ((610, 112), (608, 112)), ((637, 112), (637, 113)), ((706, 140), (713, 143)),
    # ears, jaw, hair
    ((480, 215), (468, 216)), ((772, 215), (784, 216)), ((500, 300), (488, 304)), ((752, 300), (764, 304)), ((560, 360), (552, 372)), ((690, 360), (698, 372)), ((626, 388), (626, 404)),
    ((626, 8), (626, 8)), ((490, 60), (484, 60)), ((760, 60), (766, 60)), ((478, 150), (470, 150)), ((775, 150), (783, 150)),
    # microphone, collar, cords, shoulders, pocket, hem
    ((635, 423), (644, 460)), ((635, 447), (645, 482)), ((576, 412), (568, 446)), ((695, 412), (708, 446)), ((505, 345), (498, 372)), ((750, 345), (757, 372)), ((480, 372), (470, 398)), ((782, 372), (790, 398)), ((582, 556), (577, 582)), ((694, 556), (700, 582)),
    ((490, 420), (484, 440)), ((768, 420), (772, 438)), ((500, 520), (498, 530)), ((760, 520), (764, 528)), ((870, 372), (872, 368)), ((870, 500), (872, 502)),
    ((545, 598), (543, 612)), ((722, 598), (724, 612)), ((470, 740), (468, 748)), ((792, 740), (794, 748)), ((630, 757), (630, 765)),
    # the money, and what stays where it is
    ((60, 310), (60, 310)), ((280, 310), (278, 311)), ((60, 440), (60, 440)), ((280, 440), (278, 441)), ((420, 560), (420, 562)),
    *(((x, y), (x, y)) for x, y in [(340, 460), (330, 560), (160, 480), (20, 250), (20, 520), (1000, 400), (1000, 470), (1300, 360), (1300, 540), (1450, 440), (460, 900), (790, 900), (430, 1100), (820, 1100), (330, 1240), (920, 1240), (-60, 1300), (1600, 1300), (-60, -40), (1600, -40), (200, 800), (1100, 800), (250, 50), (1000, 50)]),
]


# ---- pictures as numbers: straight alpha, 0 to 1 ----


def pre(a):
    return np.concatenate([a[..., :3] * a[..., 3:4], a[..., 3:4]], -1)


def un(b):
    a = b.copy()
    a[..., :3] = np.clip(b[..., :3] / np.maximum(b[..., 3:4], 1e-4), 0, 1)
    a[b[..., 3] <= 1 / 512] = 0
    return a


def over(top, under):
    return un(pre(top) + pre(under) * (1 - top[..., 3:4]))


def mix(a, b, m):
    return un(pre(a) * m[..., None] + pre(b) * (1 - m[..., None]))


def soft(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def painting(name):
    """A painting without the specks of near nothing that hang about it."""
    a = np.asarray(Image.open(RAW / f"{name}.webp").convert("RGBA")).astype(np.float32) / 255
    al = np.where(a[..., 3] < 12 / 255, 0, a[..., 3])
    lab, n = label(al > 0.05)
    if n > 1:
        size = np.bincount(lab.ravel())
        size[0] = 0
        al[~np.isin(lab, np.where(size > max(400, 0.002 * size.max()))[0])] = 0
    a[..., 3] = al
    return a


def warp(a, back, shape=(H, W)):
    """`back`: the points of the new picture, to where each is in `a`."""
    h, w = shape
    step = 8
    gx, gy = np.arange(0, w + step, step), np.arange(0, h + step, step)
    s = back(np.stack(np.meshgrid(gx, gy), -1).reshape(-1, 2).astype(float)).reshape(len(gy), len(gx), 2)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32) / step
    at = [map_coordinates(s[..., k], [y, x], order=1) for k in (1, 0)]
    p = np.clip(np.stack([map_coordinates(pre(a)[..., k], at, order=3, mode="constant") for k in range(4)], -1), 0, 1)
    p[..., :3] = np.minimum(p[..., :3], p[..., 3:4])
    return un(p)


def through(to, of, smooth=0.0):
    f = RBFInterpolator(np.asarray(to, float), np.asarray(of, float), kernel="thin_plate_spline", smoothing=smooth)
    return lambda q: np.concatenate([f(q[i : i + 20000]) for i in range(0, len(q), 20000)])


def marks(a, b, off):
    """What two paintings of one figure have in common: its points in each, and how the one lies on the other."""
    found = []
    for p in (a, b):
        s = SIFT(upsampling=1, c_dog=0.008)
        s.detect_and_extract(pre(p)[..., :3] @ [0.3, 0.59, 0.11] + (1 - p[..., 3]) * 0.25)
        found.append((s.keypoints[:, ::-1].astype(float), s.descriptors))
    m = match_descriptors(found[0][1], found[1][1], max_ratio=0.8, cross_check=True)
    p, q = found[0][0][m[:, 0]], found[1][0][m[:, 1]]
    lies, inside = ransac((p, q), SimilarityTransform, min_samples=3, residual_threshold=off, max_trials=3000, rng=1)
    return p[inside], q[inside], lies


def apart(p, q, most=140, least=28):
    keep = []
    for k in np.random.default_rng(2).permutation(len(p)):
        if len(keep) < most and all(np.hypot(*(q[k] - q[j])) > least for j in keep):
            keep.append(k)
    return p[keep], q[keep]


# ---- the two of him ----


def with_arm(who, one, two):
    """The first painting with the second's arm."""
    p, q, lies = marks(two, one, 14)
    p, q = apart(p, q)
    stays = ~((q[:, 0] > 880) & (q[:, 1] < 620)) if who == "beast" else ~(q[:, 0] > 800)
    at, near, hand, wide = ARMS[who]
    at = np.array(at, float)
    m = lies.params
    on = lambda v: np.asarray(v, float) @ m[:2, :2].T + m[:2, 2]
    to, n, f = on(at), on(near), on(hand)
    t = (to[:, 0] - n[0]) / (f[0] - n[0])
    drawn = to.copy()
    drawn[:, 0] = np.where(t < 0, to[:, 0], np.where(t < 1, n[0] + (to[:, 0] - n[0]) * (FIST[0] - n[0]) / (f[0] - n[0]), FIST[0] + (to[:, 0] - f[0]) * wide))
    drawn[:, 1] += soft(t) * (FIST[1] - f[1])
    back = through(np.r_[q[stays], drawn], np.r_[p[stays], at], 6)
    ys, xs, edge, (end, gone) = SEAMS[who]
    x, y = xx + ORIGIN[0], yy + ORIGIN[1]
    seam = np.interp(y[:, 0], ys, xs)[:, None]
    m = soft((x - seam + edge) / (2 * edge)) * (1 - soft((y - end) / (gone - end)))
    return mix(warp(two, lambda g: back(g + ORIGIN)), warp(one, lambda g: g + ORIGIN), m)


def on_floor(who, a):
    """He stands on a polished floor: his shoes again under him, and the dark where they touch."""
    x, y = xx + ORIGIN[0], yy + ORIGIN[1]
    k = round(GROUND - ORIGIN[1])
    deep = H - k
    again = np.stack([gaussian_filter(pre(a)[k - deep : k][::-1][..., i], (3, 1.2)) for i in range(4)], -1)
    mirror = np.zeros_like(a)
    mirror[k:] = again * ((1 - np.arange(deep) / deep) ** 1.5 * 0.30)[:, None, None]
    lit = np.ones((H, W), np.float32)
    for x0, x1 in SOLES[who]:
        for wide, high, dark in ((1.16, 26, 0.55), (1.02, 9, 0.75)):
            lit *= 1 - dark * np.exp(-1.3 * (((x - (x0 + x1) / 2) / ((x1 - x0) / 2 * wide)) ** 2 + ((y - GROUND + 4) / high) ** 2))
    x0, x1 = SOLES[who][0][0], SOLES[who][-1][1]
    lit *= 1 - 0.42 * np.exp(-1.1 * (((x - (x0 + x1) / 2) / ((x1 - x0) / 2 * 1.25)) ** 2 + ((y - GROUND - 2) / 40) ** 2))
    shade = np.zeros_like(a)
    shade[..., :3] = np.array([4, 8, 18]) / 255
    shade[..., 3] = 1 - lit
    return over(a, over(un(mirror), shade))


def without_rounds(a):
    """His eyes white, for their rounds move: where one was, the white of the same distance from the eye's rim elsewhere."""
    for (cx, cy), ex in ROUNDS:
        s = np.s_[int(cy - 34) : int(cy + 34), int(cx - 34) : int(cx + 34)]
        q = a[s][..., :3]
        r = np.sqrt(((xx[s] - ex) / 27.8) ** 2 + ((yy[s] - EYE_Y) / 21.2) ** 2)
        d = np.hypot(xx[s] - cx, yy[s] - cy)
        ts, white = np.linspace(0, 1, 11), np.empty_like(q)
        for k in range(3):
            seen = [(t, np.median(q[..., k][near])) for t in ts if (near := (d > 18.5) & (r < 1) & (np.abs(r - t) < 0.09)).sum() > 6]
            white[..., k] = np.interp(r, *zip(*seen))
        m = (np.clip((17.6 - d) / 2, 0, 1) * np.clip((1 - r) / 0.05, 0, 1))[..., None]
        a[s][..., :3] = q * (1 - m) + white * m
    return a


def lids(shut, one, face):
    """The lids of the painting with the eyes shut, as they lie over the open ones."""
    lies = marks(shut, one, 6)[2].inverse
    x, y, w, h = LIDS[1]
    s = np.s_[y : y + h, x : x + w]
    p = warp(shut, lambda g: lies(g + ORIGIN))[s].copy()
    d = np.minimum(*(((xx[s] - ex) / 40) ** 2 + ((yy[s] - EYE_Y) / 33) ** 2 for _, ex in ROUNDS))
    ring = (d > 0.8) & (d < 1.15)
    for k in range(3):
        p[..., k] = np.clip(p[..., k] * face[s][..., k][ring].mean() / p[..., k][ring].mean(), 0, 1)
    p[..., 3] = soft(1 - (d - 0.72) / 0.28)
    return p


def him(who, one, two, shut, onto=None):
    a = with_arm(who, one, two)
    if onto is not None:
        of, to = zip(*onto)
        back = through(to, of)
        a = warp(a, lambda g: back(g + ORIGIN) - ORIGIN)
    return on_floor(who, a), lambda face: lids(shut, one, face)


# ---- what is written ----


def webp(a, to, scale, quality, alpha):
    size = (round(a.shape[1] * scale), round(a.shape[0] * scale))
    b = np.stack([np.asarray(Image.fromarray(pre(a)[..., k]).resize(size, Image.LANCZOS)) for k in range(4)], -1)
    picture = Image.fromarray((un(np.clip(b, 0, 1)) * 255 + 0.5).astype(np.uint8))
    if not to.stem.endswith("-small"):
        # A desk with two points to a px draws them larger than they are painted: a little crisper, they stand that well.
        crisp = picture.convert("RGB").filter(ImageFilter.UnsharpMask(1.1, 45, 2)).convert("RGBA")
        crisp.putalpha(picture.getchannel("A"))
        picture = crisp
    write(picture, to, quality, alpha)


def write(picture, to, quality, alpha=100):
    with tempfile.NamedTemporaryFile(suffix=".png") as f:
        picture.save(f.name)
        subprocess.run(["cwebp", "-quiet", "-m", "6", "-pass", "6", "-sharp_yuv", "-q", str(quality), "-alpha_q", str(alpha), f.name, "-o", str(to)], check=True)
    print(f"{to.name}: {picture.width} by {picture.height}, {to.stat().st_size / 1000:.0f} KB")


def figures(which):
    beast, shut = him("beast", painting("beast"), painting("beast-arm"), painting("beast-shut"))
    rounds = []
    for ((cx, cy), _), (_, (x, y, w, h)) in zip(ROUNDS, IRISES):
        s = np.s_[y : y + h, x : x + w]
        p = beast[s].copy()
        p[..., 3] = np.clip((15.6 - np.hypot(xx[s] - cx, yy[s] - cy)) / 1.2, 0, 1)
        rounds.append(p)
    both = {"beast": (beast, shut)}
    if "host" in which:
        both["host"] = him("host", painting("host"), painting("host-arm"), painting("host-shut"), FACE)
    for who in which:
        a, shut = both[who]
        a = without_rounds(a.copy())
        closed = shut(a)
        x, y, w, h = SHEET
        a[y : y + h, x : x + w] = 0
        for ((x, y), (_, _, w, h)), p in zip([LIDS, *IRISES], [closed, *rounds]):
            a[y : y + h, x : x + w] = p
        x, y, w, h = PIECES[who]
        a = a[y : y + h, x : x + w]
        webp(a, OUT / f"{who}.webp", 1, 72, 60)
        webp(a, OUT / f"{who}-small.webp", 0.6, 66, 60)


def hanging(name):
    size, held, off = HANGS[name]
    x, y, w, h = PIECES[name]
    k = 1.35
    corner = FIST - ORIGIN + off - np.array(held) * size
    a = warp(painting(name), lambda g: (g / k + [x, y] - corner) / size, (round(h * k), round(w * k)))
    webp(a, OUT / f"{name}.webp", 1, 72, 60)
    webp(a, OUT / f"{name}-small.webp", 0.6 / k, 70, 60)


def hall():
    """A little out of focus, the more the nearer; its left dark for the words, its right less bright than he is."""
    g = np.asarray(Image.open(RAW / "hall.webp").convert("RGB")).astype(np.float32) / 255
    h, w = g.shape[:2]
    u, v = np.linspace(0, 1, w)[None, :], np.linspace(0, 1, h)[:, None]
    near = (np.clip(np.abs(u - 0.52) / 0.48, 0, 1) ** 1.2 * np.ones((h, 1)))[..., None]
    blur = lambda s: np.stack([gaussian_filter(g[..., k], s) for k in range(3)], -1)
    a = blur(1.6) * (1 - near) + blur(4.2) * near
    part = lambda t: np.clip(t, 0, 1)
    dim = (1 - 0.62 * part((0.42 - u) / 0.42) ** 0.8) * (1 - 0.34 * part((u - 0.60) / 0.40) ** 0.7) * (1 - 0.35 * part((v - 0.62) / 0.38) ** 1.2) * (1 - 0.18 * part((0.2 - v) / 0.2))
    a = np.clip(a * dim[..., None], 0, 1) * 0.94 + np.array([8, 20, 46]) / 255 * 0.06
    write(Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)), OUT / "hall.webp", 62)


def cover():
    """The site's card, of the page's own files: nearer to him, so that his face is large on a small card. The game's icon is cut out of it (game.json)."""
    w, h, unit, top, middle = 1200, 750, 880, 2, 508
    s = unit / H
    left = middle - MIDDLE * s
    g = Image.open(OUT / "hall.webp").convert("RGB")
    k = 1.12 * h / g.height
    g = g.resize((round(g.width * k), round(g.height * k)), Image.LANCZOS)
    x, y = round(g.width * 0.52 - middle - 60), round((g.height - h) * 0.35)
    page = g.crop((x, y, x + w, y + h)).convert("RGBA")

    def whole(who, name):
        canvas = Image.new("RGBA", (W, H))
        (x, y, pw, ph), hangs = PIECES[who], PIECES[name]
        f = Image.open(OUT / f"{who}.webp").convert("RGBA").resize((pw, ph), Image.LANCZOS)
        rounds = [(f.crop((a - x, b - y, a - x + at[2], b - y + at[3])), at) for (a, b), at in IRISES]
        f.paste((0, 0, 0, 0), (SHEET[0] - x, 0, pw, SHEET[1] - y + SHEET[3]))
        canvas.alpha_composite(Image.open(OUT / f"{name}.webp").convert("RGBA").resize(hangs[2:], Image.LANCZOS), hangs[:2])
        canvas.alpha_composite(f, (x, y))
        for p, at in rounds:
            canvas.alpha_composite(p, at[:2])
        return canvas

    both = whole("beast", "cage")
    both.paste(whole("host", "bag").crop((0, 0, REST, H)), (0, 0))
    q = both.convert("RGBa").resize((round(W * s), round(H * s)), Image.LANCZOS).convert("RGBA")
    x = round(left)
    page.alpha_composite(q.crop((max(0, -x), 0, min(q.width, w - x), h - top)), (max(0, x), top))
    line = left + REST * s
    glow = Image.new("RGBA", (w, h))
    ImageDraw.Draw(glow).rectangle((line - 5, 0, line + 5, h), fill=(190, 232, 255, 150))
    page.alpha_composite(glow.filter(ImageFilter.GaussianBlur(9)))
    ImageDraw.Draw(page).rectangle((round(line) - 2, 0, round(line) + 1, h), fill=(255, 255, 255, 255))
    write(page.convert("RGB"), COVER, 86)


def measure():
    """In each upright row of points that the line may cut his face at: by how much the one has to be moved up or down to go on best in the other."""
    both, cloth = {}, {}
    for who in ("beast", "host"):
        x, y, w, h = PIECES[who]
        a = np.asarray(Image.open(OUT / f"{who}.webp").convert("RGB")).astype(int)[:, REST - 20 - x : REST + 20 - x]
        cloth[who] = np.argmax((np.minimum(a[..., 1], a[..., 2]) > a[..., 0] + 35)[400:], axis=0)
        light = np.zeros((H, W), np.float32)
        light[y : y + h, x : x + w] = pre(np.asarray(Image.open(OUT / f"{who}.webp").convert("RGBA")).astype(np.float32) / 255)[..., :3] @ [0.3, 0.59, 0.11]
        both[who] = np.gradient(gaussian_filter(light, 1.2), axis=0)
    for name, (x0, x1, y0, y1) in {"left eye": (616, 664, 186, 240), "right eye": (704, 752, 186, 240), "grin": (584, 790, 262, 408), "money": (125, 335, 335, 440)}.items():
        off = []
        for x in range(x0, x1):
            of = both["beast"][y0:y1, x]
            fits = [np.square(of - both["host"][y0 + d : y1 + d, x]).sum() for d in range(-24, 25)]
            off.append(abs(int(np.argmin(fits)) - 24))
        print(f"{name}: {np.mean(off):.1f} on the whole, {np.percentile(off, 90):.0f} in nine of ten rows, {max(off)} at most")
    print(f"collar beside the line's rest: {np.abs(cloth['beast'] - cloth['host']).mean():.1f}")


if __name__ == "__main__":
    if sys.argv[1:] == ["measure"]:
        sys.exit(measure())
    asked = sys.argv[1:] or ["beast", "host", "cage", "bag", "hall", "cover"]
    if two := [n for n in ("beast", "host") if n in asked]:
        figures(two)
    for name in ("cage", "bag"):
        if name in asked:
            hanging(name)
    if "hall" in asked:
        hall()
    if "cover" in asked:
        cover()
