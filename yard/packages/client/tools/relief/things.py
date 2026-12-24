"""What the detective strikes with, as a small solid of its own: public/things/<name>.bin (its mesh) and .webp (its sheet), in the
bodies' own format (bodies.py `write`), for src/stage/things.ts to put into his hand.

A thing is cut out of a painting by an outline drawn by hand (things.json: `from`, `cut`, and `holes` in it), or painted
here where no painting shows it whole (`draws`). It is turned so that it points to the right from where he grips it, made as
`long` as it is beside him in the pixels of his own paintings, and rounded front and back by its outline.

    venv/bin/python things.py <paintings> <public/things> [<name> ...]
"""
import json
import os
import sys
import zlib

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from bodies import BONES, inside, lay, mesh, outline, pack, write

HERE = os.path.dirname(os.path.abspath(__file__))
WOOD = np.array([[58, 26, 14], [104, 50, 24], [146, 78, 38], [196, 124, 66]], np.float32)


def stroke(im, a, b, wa, wb, tones, over=0.0):
    """A turned or sawn piece of wood from `a` to `b`, `wa` wide at one end and `wb` at the other: dark along its lower side, lit along its upper."""
    a, b = np.array(a, float), np.array(b, float)
    t = (b - a) / np.hypot(*(b - a))
    n = np.array([t[1], -t[0]])
    n = n if n @ np.array([-0.5, -1]) > 0 else -n
    a, b = a - t * over, b + t * over
    for lo, hi, c in ((-1, 1, tones[0]), (-0.62, 1, tones[1]), (0.02, 0.92, tones[2]), (0.42, 0.74, tones[3])):
        q = np.array([a + n * wa / 2 * lo, b + n * wb / 2 * lo, b + n * wb / 2 * hi, a + n * wa / 2 * hi])
        cv2.fillPoly(im, [np.rint(q * 16).astype(np.int32)], (*map(float, c), 255.0), cv2.LINE_AA, 4)


def brushed(im, seed):
    """The painter's hand: long soft streaks and a little unevenness, so no surface is one flat colour."""
    r = np.random.default_rng(seed)
    streaks = cv2.GaussianBlur(r.normal(0, 1, im.shape[:2]).astype(np.float32), (0, 0), sigmaX=9, sigmaY=1.6)
    blots = cv2.GaussianBlur(r.normal(0, 1, im.shape[:2]).astype(np.float32), (0, 0), 14)
    k = 1 + 0.09 * streaks / streaks.std() + 0.05 * blots / blots.std()
    return np.dstack([np.clip(im[..., :3] * k[..., None], 0, 255), im[..., 3]])


def chair():
    """A bar's bentwood chair, from before and a little to its left. He has it by the top of its back."""
    im = np.zeros((760, 480, 4), np.float32)
    im[..., :3] = WOOD[1]
    dark = WOOD * 0.72
    post = lambda *a, **k: stroke(im, *a, WOOD, **k)
    far = lambda *a, **k: stroke(im, *a, dark, **k)
    far((318, 372), (330, 640), 26, 18)
    far((122, 420), (92, 700), 26, 18)
    far((330, 540), (106, 566), 13, 13)
    for i, x in enumerate((158, 200, 242, 284)):
        post((x - 6, 70 - i * 6), (x + 8, 380 - i * 6), 13, 13)
    post((108, 60), (124, 400), 26, 28, over=6)
    post((324, 34), (320, 372), 26, 28, over=6)
    post((92, 78), (340, 42), 58, 58, over=8)
    post((112, 226), (324, 200), 18, 18)
    seat = np.array([[96, 392], [318, 354], [432, 408], [206, 462]], float)
    for down, c in ((30, WOOD[0]), (20, WOOD[1])):
        q = np.r_[seat[[0, 3, 2]], seat[[2, 3, 0]] + [0, down]]
        cv2.fillPoly(im, [np.rint(q * 16).astype(np.int32)], (*map(float, c), 255.0), cv2.LINE_AA, 4)
    cv2.fillPoly(im, [np.rint(seat * 16).astype(np.int32)], (*map(float, WOOD[2]), 255.0), cv2.LINE_AA, 4)
    mid = seat.mean(0)
    cv2.fillPoly(im, [np.rint((mid + (seat - mid) * [0.74, 0.62] + [-8, -5]) * 16).astype(np.int32)], (*map(float, WOOD[3]), 255.0), cv2.LINE_AA, 4)
    post((210, 474), (196, 744), 28, 19)
    post((416, 424), (436, 684), 28, 19)
    post((203, 610), (428, 566), 14, 14)
    far((106, 640), (198, 668), 13, 13)
    return brushed(im, 3)


def cue():
    """A billiard cue: he has it by its thin half and the butt comes round."""
    im = np.zeros((120, 1400, 4), np.float32)
    ash = np.array([[120, 78, 40], [176, 126, 70], [214, 170, 106], [240, 208, 150]], np.float32)
    im[..., :3] = ash[1]
    stroke(im, (40, 60), (860, 60), 20, 31, ash)
    stroke(im, (850, 60), (1360, 60), 32, 44, WOOD)
    stroke(im, (846, 60), (862, 60), 34, 34, np.array([[90, 84, 74], [170, 160, 140], [225, 216, 196], [250, 246, 232]], np.float32))
    stroke(im, (1000, 60), (1180, 60), 38, 41, np.array([[16, 20, 34], [30, 36, 58], [44, 54, 84], [92, 104, 140]], np.float32))
    stroke(im, (24, 60), (42, 60), 19, 20, np.array([[30, 60, 110], [50, 96, 160], [84, 136, 200], [150, 190, 230]], np.float32))
    return brushed(im, 5)


def stick():
    """A stick of powder with its fuse lit."""
    im = np.zeros((240, 760, 4), np.float32)
    red = np.array([[96, 16, 18], [168, 34, 30], [206, 58, 44], [238, 116, 86]], np.float32)
    im[..., :3] = red[1]
    cord = np.array([[70, 58, 44], [128, 108, 80], [176, 154, 116], [214, 194, 156]], np.float32)
    for a, b in (((470, 120), (540, 108)), ((536, 108), (590, 84)), ((586, 86), (630, 90))):
        stroke(im, a, b, 13, 13, cord)
    stroke(im, (40, 120), (480, 120), 84, 84, red)
    stroke(im, (120, 120), (136, 120), 88, 88, np.array([[70, 58, 44], [150, 132, 100], [206, 188, 150], [236, 222, 190]], np.float32))
    stroke(im, (372, 120), (388, 120), 88, 88, np.array([[70, 58, 44], [150, 132, 100], [206, 188, 150], [236, 222, 190]], np.float32))
    for n, (r, c) in enumerate(((44, (240, 150, 40)), (26, (255, 214, 90)), (12, (255, 250, 220)))):
        q = [(648 + (r if i % 2 else 0.45 * r) * np.cos(i * np.pi / 7 + n), 92 + (r if i % 2 else 0.45 * r) * np.sin(i * np.pi / 7 + n)) for i in range(14)]
        cv2.fillPoly(im, [np.rint(np.array(q) * 16).astype(np.int32)], (*map(float, c), 255.0), cv2.LINE_AA, 4)
    return brushed(im, 7)


def leg():
    """The turned leg of a table, torn out with the square end that held it. He has it by the foot."""
    im = np.zeros((200, 900, 4), np.float32)
    im[..., :3] = WOOD[1]
    post = lambda x0, x1, wa, wb: stroke(im, (x0, 100), (x1, 100), wa, wb, WOOD)
    post(20, 60, 40, 52)
    post(58, 330, 40, 62)
    for x, w in ((330, 84), (356, 70), (520, 96), (548, 78)):
        post(x, x + 32, w, w)
    post(374, 524, 66, 92)
    post(566, 860, 104, 104)
    # The pin that held the frame is still in it, and the end is broken wood.
    stroke(im, (640, 70), (652, 70), 12, 12, WOOD * 0.6)
    stroke(im, (760, 70), (772, 70), 12, 12, WOOD * 0.6)
    pale = np.array([[150, 96, 52], [196, 140, 84], [226, 176, 116], [244, 206, 150]], np.float32)
    for y, far in ((58, 884), (78, 872), (98, 896), (118, 876), (138, 888)):
        stroke(im, (852, y), (far, y), 20, 6, pale)
    return brushed(im, 11)


DRAWS = {"chair": chair, "cue": cue, "stick": stick, "leg": leg}


def picture(spec, art):
    """The thing alone, with nothing round it."""
    if "draws" in spec:
        return DRAWS[spec["draws"]]()
    im = np.asarray(Image.open(os.path.join(art, spec["from"] + ".webp")).convert("RGBA")).astype(np.float32).copy()
    H, W = im.shape[:2]
    if "cut" in spec:
        big = np.zeros((H * 4, W * 4), np.uint8)
        for loops, v in ((spec["cut"], 255), (spec.get("holes", []), 0)):
            for q in loops:
                cv2.fillPoly(big, [np.rint(np.array(q, float) * 64).astype(np.int32)], v, shift=4)
        im[..., 3] = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)
    if "hue" in spec:
        # Another binding for the same book: only what is coloured like its covers changes.
        hsv = cv2.cvtColor((im[..., :3] / 255).astype(np.float32), cv2.COLOR_RGB2HSV)
        of, to, rich, bright = spec["hue"]
        near = np.clip(1.6 - np.abs((hsv[..., 0] - of + 180) % 360 - 180) / 30, 0, 1)[..., None]
        new = np.dstack([np.full((H, W), to, np.float32), np.clip(hsv[..., 1] * rich, 0, 1), hsv[..., 2] * bright])
        im[..., :3] = im[..., :3] * (1 - near) + 255 * cv2.cvtColor(new.astype(np.float32), cv2.COLOR_HSV2RGB) * near
    return im


def thing(name, spec, art, out):
    im = picture(spec, art)
    grip, end = np.array(spec["grip"], float), np.array(spec["end"], float)
    # Turned about his grip until it points to the right, and as long as it is beside him.
    way = end - grip
    k = spec["long"] / np.hypot(*way)
    c, s = way / np.hypot(*way) * k
    # `wide` makes a board narrower than it is painted; under nothing the thing is turned over, so the light still falls from above.
    wide = spec.get("wide", 1)
    M = np.diag([1, wide, 1.0]) @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1.0]])
    ys, xs = np.where(im[..., 3] > 20)
    at = (M @ np.c_[xs, ys, np.ones(len(xs))].T)[:2]
    lo, hi = at.min(1) - 8, at.max(1) + 8
    M[:2, 2] -= lo
    W, H = (int(np.ceil(v)) for v in hi - lo)
    # Small first and then turned, or the paint shimmers.
    soft = max(0.01, 0.42 / k)
    pre = np.dstack([im[..., :3] * im[..., 3:] / 255, im[..., 3]])
    pre = cv2.GaussianBlur(pre, (0, 0), soft) if k < 0.8 else pre
    im = cv2.warpAffine(pre, M[:2], (W, H), flags=cv2.INTER_LINEAR)
    alpha = im[..., 3]
    m = alpha > 128
    own = alpha > 200
    near = ndi.distance_transform_edt(~own, return_distances=False, return_indices=True)
    rgb = (im[..., :3] / np.maximum(alpha, 1)[..., None] * 255)[near[0], near[1]]
    # As round as it is thick: a sheet of nothing seen edge on would be no club.
    d, deep = inside(m), spec["deep"]
    round_ = np.sqrt(np.clip(1 - (1 - np.clip(d / deep, 0, 1)) ** 2, 0, 1)) * deep
    loops = outline(m)
    points, side, faces, base = [], [], [], 0
    for back in (0, 1):
        P, T, rim = mesh(loops, m, 14 if back else 9)
        z = ndi.map_coordinates(round_, [P[:, 1], P[:, 0]], order=1, mode="nearest") * (-1 if back else 1)
        z[:rim] = 0
        points.append(np.c_[P, z])
        side.append(np.full(len(P), back))
        faces.append((T[:, [0, 2, 1]] if back else T) + base)
        base += len(P)
    P, back, F = (np.concatenate(q) for q in (points, side, faces))
    sheet, places, spot = lay([(0, 0, rgb, cv2.blur(rgb, (5, 5)))], np.zeros((2, 2), np.float32))
    g = (M @ [*grip, 1])[:2]
    far = [float(P[:, 0].max()), float(g[1]), 0.0]
    here = [round(float(g[0]), 1), round(float(g[1]), 1), 0.0]
    head = {"w": W, "h": H, "tall": H, "n": len(P), "t": len(F), "joints": [here] * len(BONES), "tips": [far[:2]] * 3, "holds": "", "ankles": [None, None], "arms": "", "soles": [],
            "sheet": [sheet.shape[1], sheet.shape[0]], "tiles": places, "shade": [*spot, 1, 0]}
    zero = np.zeros((len(P), 3), np.int64)
    whole = zero + [50, 0, 0]
    write(os.path.join(out, name + ".bin"), head, zlib.compress(pack(P, back, np.zeros(len(P)), np.zeros(len(P), int), zero, whole, F), 9))
    Image.fromarray(sheet).save(os.path.join(out, name + ".webp"), quality=84, method=6)
    print(name, f"{W}x{H}", len(P), "corners", *[os.path.getsize(os.path.join(out, name + e)) for e in (".bin", ".webp")], "bytes, reaches", round(far[0] - here[0]))


if __name__ == "__main__":
    art, out, *only = sys.argv[1:]
    with open(os.path.join(HERE, "things.json")) as f:
        for name, spec in json.load(f).items():
            if not only or name in only:
                thing(name, spec, art, out)
