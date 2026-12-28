#!/usr/bin/env python3
"""The lift of the landing, built out of shapes in the landing's own colours and laid over with the grain of its paint (bg.fight.webp), so that
it stands in that picture and not on it: python3 games/put-it-down/art/lift.py [PART]

  lift.shaft   one length of the iron tower it runs in, repeated upwards      lift.cabin   its inside, lit, behind the people
  lift.front   its frame, its sign and what it hangs from, before them        lift.gate    one half of its doors, the left one
  lift.step    the course of stone that comes up under her end, one for a rung    foe.lift   all of it, for the rules

Each is kept at twice the size it has on the board (../fight/lift.tsx, ../fight/moves.ts CABIN)."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
W, H, SIGN, ROOF = 252, 244, 74, 34
IRON, IRON_LIT, IRON_DARK = "#2f4566", "#5f7ba0", "#1b2942"
RED, RED_LIT, RED_DARK = "#7a2c26", "#a5463a", "#45161a"
GOLD, GOLD_LIT, GOLD_DARK = "#dd9d38", "#f6cf7a", "#a4661f"
CREAM, ENAMEL, BRASS, BRASS_DARK = "#f0dcb4", "#17161b", "#cf9b3a", "#7e5a1e"
S, KEPT = 4, 2


def grain(size):
    """How the painted wall goes lighter and darker under the brush, 1 where it is even, mirrored on to any size."""
    wall = Image.open(HERE / "bg.fight.webp").convert("RGB").crop((770, 480, 1200, 700))
    a = np.asarray(wall.convert("L")).astype(float)
    even = np.asarray(wall.convert("L").filter(ImageFilter.GaussianBlur(14))).astype(float)
    a = a / even
    a = np.vstack([np.hstack([a, a[:, ::-1]]), np.hstack([a, a[:, ::-1]])[::-1]])
    w, h = size
    a = np.tile(a, (h // a.shape[0] + 1, w // a.shape[1] + 1))[:h, :w]
    return 1 + (a - 1) * 0.55


def wobble(size, seed, far=1.1):
    """How far an edge is off the ruler's, in px each way: no painted line is a ruled one."""
    w, h = size
    r = np.random.default_rng(seed)
    return [np.asarray(Image.fromarray(r.uniform(-1, 1, (h // 22 + 2, w // 22 + 2)).astype("float32")).resize((w, h), Image.BICUBIC)) * far for _ in (0, 1)]


class Sheet:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0))

    def lay(self, draws, ink, alpha=1.0, blur=0.0, inside=False):
        """A shape in one colour. `inside`: only where something is painted already."""
        m = Image.new("L", self.im.size, 0)
        draws(ImageDraw.Draw(m))
        if blur:
            m = m.filter(ImageFilter.GaussianBlur(blur * S))
        m = m.point(lambda v: round(v * alpha))
        if inside:
            m = ImageChops.multiply(m, self.im.getchannel("A"))
        top = Image.new("RGBA", self.im.size, ink)
        top.putalpha(m)
        self.im = Image.alpha_composite(self.im, top)

    def box(self, x, y, w, h, ink, r=0, **k):
        self.lay(lambda d: d.rounded_rectangle((x * S, y * S, (x + w) * S - 1, (y + h) * S - 1), r * S, fill=255), ink, **k)

    def poly(self, pts, ink, **k):
        self.lay(lambda d: d.polygon([(x * S, y * S) for x, y in pts], fill=255), ink, **k)

    def line(self, pts, w, ink, **k):
        self.lay(lambda d: d.line([(x * S, y * S) for x, y in pts], fill=255, width=round(w * S), joint="curve"), ink, **k)

    def disc(self, x, y, r, ink, **k):
        self.lay(lambda d: d.ellipse(((x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S), fill=255), ink, **k)

    def cut(self, x, y, w, h, r=0):
        m = Image.new("L", self.im.size, 255)
        ImageDraw.Draw(m).rounded_rectangle((x * S, y * S, (x + w) * S - 1, (y + h) * S - 1), r * S, fill=0)
        self.im.putalpha(ImageChops.multiply(self.im.getchannel("A"), m))

    def keep(self, name, seed=1, tiles=False):
        im = self.im.resize((self.w * KEPT, self.h * KEPT), Image.LANCZOS)
        a = np.asarray(im).astype(float)
        if not tiles:
            dx, dy = wobble(im.size, seed)
            y, x = np.mgrid[0 : a.shape[0], 0 : a.shape[1]]
            a = a[np.clip(np.rint(y + dy), 0, a.shape[0] - 1).astype(int), np.clip(np.rint(x + dx), 0, a.shape[1] - 1).astype(int)]
        a[..., :3] *= grain(im.size)[..., None]
        Image.fromarray(np.clip(a, 0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.45)).save(HERE / f"{name}.webp", quality=88, method=6)
        print(name, im.size)


def bar(s, x, y, w, h, ink=IRON, lit=IRON_LIT, dark=IRON_DARK):
    """A flat iron bar, the sun on its left or upper edge."""
    s.box(x, y, w, h, ink)
    if h > w:
        s.box(x, y, max(1.4, w * 0.22), h, lit)
        s.box(x + w * 0.74, y, w * 0.26, h, dark, alpha=0.7)
    else:
        s.box(x, y, w, max(1.4, h * 0.22), lit)
        s.box(x, y + h * 0.7, w, h * 0.3, dark, alpha=0.7)


def shaft():
    w, h = W + 24, 180
    s = Sheet(w, h)
    # The dusk inside it, and the braces of its far side.
    s.box(0, 0, w, h, "#24344f", alpha=0.6)
    for a, b in (((18, 0), (w - 18, h)), ((w - 18, 0), (18, h))):
        s.line([a, b], 4, "#1f2e49", alpha=0.75)
    s.box(0, h / 2 - 3, w, 6, "#1f2e49", alpha=0.75)
    # Its rails, and its four posts: two of them before the cabin's edges.
    for x in (30, w - 36):
        bar(s, x, 0, 6, h, "#53688a", "#8fa5c2", "#2b3b58")
    for x in (0, w - 12):
        bar(s, x, 0, 12, h)
    bar(s, 0, h - 11, w, 11)
    for x in (6, w - 6):
        s.disc(x, h - 5.5, 2.6, IRON_LIT)
    s.keep("lift.shaft", tiles=True)


def cabin():
    s = Sheet(W, H)
    e = 26
    s.box(0, 0, W, H, GOLD)
    # Side walls, ceiling and floor go back to a smaller wall: the left one in the shade of the lamp.
    s.poly([(0, 0), (e, e), (e, H - 22), (0, H)], GOLD_DARK)
    s.poly([(W, 0), (W - e, e), (W - e, H - 22), (W, H)], "#c4832b")
    s.poly([(0, 0), (W, 0), (W - e, e), (e, e)], "#8a5222")
    # The back wall: wood above, a dado in the landing's green below, a brass rail.
    s.box(e, e, W - 2 * e, H - 22 - e, GOLD)
    for i in range(1, 5):
        s.box(e + i * (W - 2 * e) / 5, e, 1.6, 104, GOLD_DARK, alpha=0.55)
    s.box(e, 142, W - 2 * e, H - 22 - 142, "#2c6152")
    s.box(e, 138, W - 2 * e, 7, "#8fc0b2")
    for i in range(1, 10):
        s.box(e + i * (W - 2 * e) / 10, 138, 1.2, 7, "#4c8576")
    s.poly([(0, 150), (e, 142), (e, H - 22), (0, H)], "#1c4338")
    s.poly([(W, 150), (W - e, 142), (W - e, H - 22), (W, H)], "#245347")
    s.poly([(0, 150), (e, 142), (e, 138), (0, 144)], "#6d9f92")
    s.poly([(W, 150), (W - e, 142), (W - e, 138), (W, 144)], "#7eb0a2")
    s.box(e + 8, 118, W - 2 * e - 16, 5, BRASS_DARK)
    s.box(e + 8, 117, W - 2 * e - 16, 3, "#f3cf79")
    # A mirror, and in it only the light.
    s.box(W / 2 - 34, 44, 68, 62, BRASS_DARK, r=3)
    s.box(W / 2 - 31, 47, 62, 56, "#a9c7c4", r=2)
    s.poly([(W / 2 - 31, 90), (W / 2 + 12, 47), (W / 2 + 26, 47), (W / 2 - 25, 103), (W / 2 - 31, 103)], "#dcebe2", alpha=0.8)
    # The floor, in tiles.
    s.poly([(0, H), (e, H - 22), (W - e, H - 22), (W, H)], "#d9c9a6")
    for i in range(8):
        a, b = e + i * (W - 2 * e) / 8, e + (i + 1) * (W - 2 * e) / 8
        A, B = i * W / 8, (i + 1) * W / 8
        m = lambda p, q: p + (q - p) * 0.42
        s.poly([(a, H - 22), (b, H - 22), (m(b, B), H - 12.7), (m(a, A), H - 12.7)] if i % 2 else [(m(a, A), H - 12.7), (m(b, B), H - 12.7), (B, H), (A, H)], "#7d5a4a")
    # The lamp and what it lights.
    s.disc(W / 2, 12, 92, "#ffe9a8", alpha=0.5, blur=26, inside=True)
    s.poly([(W / 2 - 24, 6), (W / 2 + 24, 6), (W / 2 + 34, 20), (W / 2 - 34, 20)], "#fff3cd")
    s.box(W / 2 - 34, 19, 68, 3, BRASS_DARK)
    # Shade in the corners.
    for x in (0, W):
        s.disc(x, H, 74, "#3a1f14", alpha=0.35, blur=24, inside=True)
    s.keep("lift.cabin", 3)


def front():
    h = ROOF + SIGN + H
    s = Sheet(W, h)
    y = ROOF
    # What it hangs from: the wheel, its yoke, and the plate they stand on.
    s.poly([(W / 2 - 40, y), (W / 2 - 15, 8), (W / 2 + 15, 8), (W / 2 + 40, y)], IRON)
    s.poly([(W / 2 - 40, y), (W / 2 - 15, 8), (W / 2 - 10, 8), (W / 2 - 33, y)], IRON_LIT)
    s.disc(W / 2, 16, 14, IRON_DARK)
    s.disc(W / 2, 16, 11, BRASS)
    s.disc(W / 2 - 1.5, 14.5, 8, "#eec163")
    s.disc(W / 2, 16, 4, IRON_DARK)
    # The frame, in the red of the landing's doors, and its sign in black enamel with a brass edge.
    s.box(0, y, W, SIGN + H, RED, r=8)
    s.box(0, y + 30, W, SIGN + H - 30, RED)
    s.box(0, y + 6, 3, h - y - 6, RED_LIT)
    s.box(6, y, W - 12, 3, RED_LIT)
    s.box(W - 3.5, y + 8, 3.5, h - y - 8, RED_DARK)
    s.box(6, y + 6, W - 12, SIGN - 12, BRASS_DARK, r=6)
    s.box(6, y + 6, W - 13, SIGN - 13.5, "#e9bd60", r=6)
    s.box(8.5, y + 8.5, W - 17, SIGN - 17, ENAMEL, r=4)
    s.poly([(10, y + 34), (10, y + 10), (120, y + 10), (74, y + 34)], "#ffffff", alpha=0.055)
    for x in (13.5, W - 13.5):
        for v in (13.5, SIGN - 13.5):
            s.disc(x, y + v, 2, "#d7a748")
    # The way in: a brass bead round it.
    s.box(7, y + SIGN - 2, W - 14, H + 8, BRASS_DARK)
    s.box(7, y + SIGN - 2, W - 14, 1.6, "#f3cf79")
    s.box(7, y + SIGN - 2, 1.6, H + 8, "#f3cf79")
    s.cut(10, y + SIGN + 1, W - 20, H + 8)
    s.keep("lift.front", 5)


def gate():
    w = W // 2
    s = Sheet(w, H)
    s.box(0, 0, w, H, RED)
    s.box(0, 0, 3, H, RED_LIT)
    # A pane of ribbed glass with the light behind it, and the lattice that is drawn together before all of it.
    s.box(16, 20, w - 32, 104, RED_DARK)
    s.box(19, 23, w - 38, 98, GOLD_LIT)
    s.disc(w * 0.62, 40, 34, "#fff3cd", alpha=0.9, blur=12, inside=True)
    for i in range(1, 9):
        s.box(19 + i * (w - 38) / 9, 23, 1.2, 98, GOLD_DARK, alpha=0.4)
    s.box(16, 142, w - 32, 80, RED_DARK, alpha=0.55)
    s.box(18, 144, w - 34, 78, RED)
    s.box(18, 144, w - 34, 2, RED_LIT)
    n, step = 4, 34
    for k in range(-1, H // step + 1):
        for i in range(n):
            x0, x1 = i * w / n, (i + 1) * w / n
            y0 = k * step
            for a, b in (((x0, y0), (x1, y0 + step)), ((x1, y0), (x0, y0 + step))):
                s.line([(a[0] + 1.2, a[1] + 1.6), (b[0] + 1.2, b[1] + 1.6)], 3.6, "#1a0b0c", alpha=0.35)
                s.line([a, b], 3.4, IRON)
                s.line([(a[0] - 0.7, a[1] - 0.7), (b[0] - 0.7, b[1] - 0.7)], 1, IRON_LIT)
    for i in range(1, n):
        for k in range(H // step + 1):
            s.disc(i * w / n, k * step, 2.2, BRASS)
    bar(s, w - 9, 0, 9, H)
    s.box(w - 7, 118, 5, 30, BRASS)
    s.box(0, H - 8, w, 8, IRON_DARK)
    s.keep("lift.gate", 7)


def step():
    w, h = 320, 40
    s = Sheet(w, h)
    s.box(0, 0, w, h, "#97929a")
    for x, ww, ink in ((0, 74, "#8b8690"), (74, 92, "#9d98a0"), (166, 66, "#918c96"), (232, 88, "#a19ca3")):
        s.box(x, 0, ww, h, ink)
        s.box(x, 0, 2, h, "#6d6877")
    s.box(0, 0, w, 3.5, "#c8bdb6")
    s.box(0, h - 4, w, 4, "#645f70")
    s.keep("lift.step", tiles=True)


def whole():
    """As it is shown where the rules tell of it: on its floor, one door ajar."""
    inside, front_, half = (Image.open(HERE / f"lift.{n}.webp").convert("RGBA") for n in ("cabin", "front", "gate"))
    im = Image.new("RGBA", front_.size, (0, 0, 0, 0))
    y = front_.height - inside.height
    im.alpha_composite(inside, (0, y))
    im.alpha_composite(half.crop((half.width * 2 // 5, 0, half.width, half.height)), (0, y))
    im.alpha_composite(half.transpose(Image.FLIP_LEFT_RIGHT).crop((0, 0, half.width // 2, half.height)), (inside.width - half.width // 2, y))
    im.alpha_composite(front_)
    im.save(HERE / "foe.lift.webp", quality=88, method=6)
    print("foe.lift", im.size)


if __name__ == "__main__":
    for f in (shaft, cabin, front, gate, step, whole):
        if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]:
            f()
