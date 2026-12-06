"""Procedural ink: shapes drawn at 3x, edges roughened by a noise threshold, then downsampled.

Everything here uses only style A's inks, so the frame, icons and interface sit in the
same three flat colours as the generated art.
"""
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

INK = (15, 13, 12)
PAPER = (239, 228, 203)
SPOT = {"amber": (232, 147, 28), "red": (163, 22, 26), "green": (143, 196, 58)}
SS = 3

FONT_DIR = "/System/Library/Fonts/Supplemental/"


def font(kind, size):
    if kind == "title":
        return ImageFont.truetype(FONT_DIR + "Futura.ttc", size, index=4)   # Condensed ExtraBold
    if kind == "type":
        return ImageFont.truetype(FONT_DIR + "AmericanTypewriter.ttc", size, index=5)  # Condensed Bold
    return ImageFont.truetype(FONT_DIR + "AmericanTypewriter.ttc", size, index=4)      # Condensed


def roughen(mask, amp=46, grain=7, blur=1.2, seed=0):
    """Organic brush edge: blur the hard mask, add low-frequency noise, threshold."""
    rng = np.random.default_rng(seed)
    w, h = mask.size
    nw, nh = max(2, w // (grain * SS)), max(2, h // (grain * SS))
    noise = Image.fromarray((rng.random((nh, nw)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    m = np.asarray(mask.filter(ImageFilter.GaussianBlur(blur * SS)), np.float32)
    n = (np.asarray(noise, np.float32) - 128) / 128 * amp
    return Image.fromarray((((m + n) > 127) * 255).astype(np.uint8))


def layer(size, draw_fn, rough=True, seed=0, amp=46, grain=7):
    """Draw white-on-black at SS scale with draw_fn(draw, s), return a 1x L mask."""
    w, h = size
    m = Image.new("L", (w * SS, h * SS), 0)
    draw_fn(ImageDraw.Draw(m), SS)
    if rough:
        m = roughen(m, amp=amp, grain=grain, seed=seed)
    return m.resize((w, h), Image.LANCZOS)


def paint(canvas, xy, mask, color):
    solid = Image.new("RGBA", mask.size, color + (255,))
    canvas.alpha_composite(Image.merge("RGBA", (*solid.split()[:3], mask)), xy)


def text_mask(size, text, fnt, anchor_xy, anchor="mm", rough=True, seed=0, stroke=0):
    def fn(d, s):
        f = ImageFont.truetype(fnt.path, fnt.size * s, index=fnt.index if hasattr(fnt, "index") else 0)
        d.text((anchor_xy[0] * s, anchor_xy[1] * s), text, font=f, fill=255, anchor=anchor,
               stroke_width=stroke * s, stroke_fill=255)
    return layer(size, fn, rough=rough, seed=seed, amp=22, grain=3)


# ---- icons: drawn in a 100x100 unit box -------------------------------------

def _P(pts, s, k, ox=0, oy=0):
    return [(ox + x * k * s, oy + y * k * s) for x, y in pts]


def icon_boot(d, s, k, fill=255, cut=0):
    P = lambda pts: _P(pts, s, k)
    d.polygon(P([(30, 6), (60, 6), (62, 54), (78, 58), (93, 68), (96, 84), (28, 86)]), fill=fill)
    d.polygon(P([(24, 84), (98, 84), (98, 92), (24, 94)]), fill=fill)
    d.polygon(P([(24, 90), (44, 90), (44, 98), (24, 98)]), fill=fill)
    w = max(1, int(3.2 * k * s))
    d.line(P([(30, 15), (60, 15)]), fill=cut, width=w)
    for y in (26, 36, 46):
        d.line(P([(46, y), (60, y + 3)]), fill=cut, width=w)
    d.line(P([(30, 82), (95, 81)]), fill=cut, width=w)


def icon_glass(d, s, k, fill=255, cut=0):
    P = lambda pts: _P(pts, s, k)
    d.line(P([(56, 56), (90, 90)]), fill=fill, width=int(15 * k * s))
    d.ellipse(P([(82, 82), (97, 97)]), fill=fill)
    d.ellipse(P([(6, 6), (68, 68)]), fill=fill)
    d.ellipse(P([(17, 17), (57, 57)]), fill=cut)
    d.arc(P([(23, 23), (51, 51)]), 195, 255, fill=fill, width=max(1, int(5 * k * s)))


def icon_lips(d, s, k, fill=255, cut=0):
    P = lambda pts: _P(pts, s, k)
    d.polygon(P([(4, 52), (16, 42), (32, 31), (44, 34), (50, 39), (56, 34), (68, 31), (84, 42), (96, 52),
                 (74, 51), (50, 53), (26, 51)]), fill=fill)
    d.polygon(P([(4, 52), (26, 55), (50, 57), (74, 55), (96, 52), (84, 64), (68, 73), (50, 76), (32, 73),
                 (16, 64)]), fill=fill)
    d.line(P([(8, 52), (28, 54), (50, 56), (72, 54), (92, 52)]), fill=cut, width=max(1, int(3.5 * k * s)))
    d.line(P([(36, 64), (48, 67)]), fill=cut, width=max(1, int(3 * k * s)))


def icon_key(d, s, k, fill=255, cut=0):
    P = lambda pts: _P(pts, s, k)
    d.ellipse(P([(4, 28), (42, 66)]), fill=fill)
    d.ellipse(P([(14, 38), (32, 56)]), fill=cut)
    d.polygon(P([(38, 42), (96, 42), (96, 53), (38, 53)]), fill=fill)
    d.polygon(P([(44, 36), (51, 36), (51, 59), (44, 59)]), fill=fill)
    d.polygon(P([(68, 52), (77, 52), (77, 68), (68, 68)]), fill=fill)
    d.polygon(P([(83, 52), (92, 52), (92, 63), (83, 63)]), fill=fill)


def icon_brain(d, s, k, fill=255, cut=0):
    P = lambda pts: _P(pts, s, k)
    for (x0, y0, x1, y1) in [(4, 24, 52, 74), (22, 8, 66, 50), (46, 10, 92, 56), (52, 32, 98, 76), (20, 40, 78, 82)]:
        d.ellipse(P([(x0, y0), (x1, y1)]), fill=fill)
    d.polygon(P([(48, 72), (62, 72), (60, 97), (48, 97)]), fill=fill)
    w = max(1, int(5.5 * k * s))
    d.line(P([(18, 62), (42, 54), (62, 50), (84, 50)]), fill=cut, width=w, joint="curve")
    d.line(P([(48, 14), (44, 26), (52, 36), (48, 46)]), fill=cut, width=w, joint="curve")
    d.line(P([(24, 36), (34, 42), (30, 50)]), fill=cut, width=w, joint="curve")
    d.line(P([(74, 22), (68, 32), (76, 40)]), fill=cut, width=w, joint="curve")
    d.line(P([(40, 70), (52, 64), (64, 70)]), fill=cut, width=w, joint="curve")


def icon_pipe(d, s, k, fill=255, cut=0):
    P = lambda pts: _P(pts, s, k)
    d.line(P([(14, 86), (70, 30)]), fill=fill, width=int(14 * k * s))
    d.line(P([(70, 30), (86, 30), (86, 10)]), fill=fill, width=int(14 * k * s), joint="curve")
    d.line(P([(20, 74), (26, 80)]), fill=cut, width=max(1, int(3 * k * s)))


def icon_claw(d, s, k, fill=255, cut=0):
    P = lambda pts: _P(pts, s, k)
    for dx in (0, 24, 48):
        d.polygon(P([(14 + dx, 92), (22 + dx, 60), (36 + dx, 30), (52 + dx, 6), (44 + dx, 34), (32 + dx, 64),
                     (20 + dx, 96)]), fill=fill)


def icon_eye(d, s, k, fill=255, cut=0):
    P = lambda pts: _P(pts, s, k)
    d.polygon(P([(2, 50), (20, 32), (50, 22), (80, 32), (98, 50), (80, 68), (50, 78), (20, 68)]), fill=fill)
    d.ellipse(P([(30, 30), (70, 70)]), fill=cut)
    d.ellipse(P([(40, 40), (60, 60)]), fill=fill)
    d.ellipse(P([(44, 26), (56, 34)]), fill=cut)


def icon_tumbler(d, s, k, fill=255, cut=0, level=0.5):
    P = lambda pts: _P(pts, s, k)
    d.polygon(P([(14, 10), (86, 10), (78, 94), (22, 94)]), fill=fill)
    d.polygon(P([(24, 18), (76, 18), (70, 84), (30, 84)]), fill=cut)


ICONS = {"boot": icon_boot, "glass": icon_glass, "lips": icon_lips, "key": icon_key, "brain": icon_brain,
         "pipe": icon_pipe, "eye": icon_eye, "claw": icon_claw}


def icon_mask(name, px, seed=0, rough=True):
    return layer((px, px), lambda d, s: ICONS[name](d, s, px / 100), rough=rough, seed=seed, amp=34, grain=3)


def disc_mask(px, inset=0, seed=0, amp=46):
    return layer((px, px), lambda d, s: d.ellipse([inset * s, inset * s, (px - inset) * s, (px - inset) * s],
                                                  fill=255), seed=seed, amp=amp, grain=5)


def octagon(w, h, c, s, inset=0):
    i = inset * s
    W, H, C = w * s, h * s, c * s
    return [(i + C, i), (W - i - C, i), (W - i, i + C), (W - i, H - i - C), (W - i - C, H - i), (i + C, H - i),
            (i, H - i - C), (i, i + C)]


def rot_point(x, y, cx, cy, ang):
    a = math.radians(ang)
    return cx + (x - cx) * math.cos(a) - (y - cy) * math.sin(a), cy + (x - cx) * math.sin(a) + (y - cy) * math.cos(a)
