"""Draft-2's drawn parts (Sea-glass and Stone): the palette, painted stones, tokens, chips, frames and item icons.

Everything is drawn at SS times the target size and scaled down once, so edges are soft without a blur pass.
Shapes are rounded by blurring their mask and thresholding it again, which turns every corner into a carved one.
"""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

SS = 2
FONT = "/System/Library/Fonts/SFNSRounded.ttf"
SERIF = "/System/Library/Fonts/NewYork.ttf"

# The palette. Every colour the drawn parts use is one of these; the darkest is above L* 20 (never near-black).
P = {
    "chalk": "#F3F2EE", "frost": "#E6EFF3", "paper": "#E9E7E2",
    "seaglass": "#5FBFAE", "seaglass_d": "#3E9A90", "seaglass_l": "#A9E0D3",
    "cyan": "#4FC8D6", "brine": "#86E6EE",
    "lilac": "#B9B1CC", "lilac_d": "#8C83A8", "lilac_l": "#DAD5E6",
    "slate": "#647D9C", "slate_d": "#465C7D", "slate_l": "#93A8C0",
    "indigo": "#343A63", "night": "#2B3B6E",
    "sage": "#9EBC9B", "sage_d": "#6F9479",
    "coral": "#EC8E8B", "lemon": "#F3E486",
    "violet": "#7B62C2", "violet_d": "#4E4396", "violet_l": "#B7A6E8",
    "gem_green": "#86D9A6", "lamp": "#DDF6E6", "moss": "#8FDF8C",
    "white": "#FFFFFF", "sun": "#FFF6C8",
}


def rgb(h, a=255):
    if isinstance(h, tuple):
        return tuple(h[:3]) + (a,)
    h = P.get(h, h).lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def mix(a, b, t, alpha=255):
    a, b = rgb(a), rgb(b)
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (alpha,)


def hexof(c):
    return "#%02X%02X%02X" % tuple(c[:3])


def font(size, serif=False):
    return ImageFont.truetype(SERIF if serif else FONT, max(6, int(size)))


def canvas(w, h, colour="paper"):
    return Image.new("RGBA", (w * SS, h * SS), rgb(colour))


def finish(im, w, h):
    return im.resize((w, h), Image.LANCZOS).convert("RGB")


# ---- masks -------------------------------------------------------------------------------------------------------

def poly_mask(size, pts, r=0):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon([tuple(map(float, p)) for p in pts], fill=255)
    return carve(m, r)


def carve(m, r):
    """Round every corner of a mask by r px: blur it and threshold it again with a soft ramp."""
    if r <= 0:
        return m
    return m.filter(ImageFilter.GaussianBlur(r)).point(lambda v: max(0, min(255, (v - 120) * 10)))


def fill(im, mask, colour, box=(0, 0)):
    layer = Image.new("RGBA", mask.size, colour if isinstance(colour, tuple) else rgb(colour))
    im.paste(layer, box, mask)


def vgrad(size, top, bottom):
    w, h = size
    t = np.linspace(0, 1, h)[:, None, None]
    a, b = np.array(rgb(top), float), np.array(rgb(bottom), float)
    arr = (a + (b - a) * t) * np.ones((1, w, 1))
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def radial(size, centre, radius, inner, outer, power=1.6):
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.clip(np.hypot((xx - centre[0]) / radius[0], (yy - centre[1]) / radius[1]), 0, 1) ** power
    a, b = np.array(rgb(inner), float), np.array(rgb(outer), float)
    arr = a + (b - a) * d[..., None]
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def shade(im, mask, colour, alpha, blur=0, box=(0, 0)):
    """Lay a colour over im through mask at alpha (0..1), the mask softened by blur px."""
    m = mask.filter(ImageFilter.GaussianBlur(blur)) if blur else mask
    m = m.point(lambda v: int(v * alpha))
    fill(im, m, colour, box)


# ---- a painted stone: a rounded top face, a side face below it, a lit rim and a soft shadow ------------------------

def stone(im, pts, thick, top, side, rim=None, r=None, shadow="indigo", shadow_a=0.28, grain=None):
    pts = [(float(x), float(y)) for x, y in pts]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    r = r if r is not None else max(2, min(max(xs) - min(xs), max(ys) - min(ys)) * 0.16)
    pad = int(r * 3 + thick + 30)
    x0, y0 = int(min(xs)) - pad, int(min(ys)) - pad
    size = (int(max(xs)) - x0 + pad, int(max(ys) + thick) - y0 + pad)
    local = [(x - x0, y - y0) for x, y in pts]
    tmask = poly_mask(size, local, r)
    body = tmask.copy()
    for i in range(1, int(thick) + 1, max(1, int(thick) // 12 or 1)):
        body = ImageChops.lighter(body, ImageChops.offset(tmask, 0, i))
    body = ImageChops.lighter(body, ImageChops.offset(tmask, 0, int(thick)))
    if shadow:
        sh = ImageChops.offset(body, int(thick * 0.5 + 3 * SS), int(thick * 0.6 + 4 * SS))
        shade(im, sh, shadow, shadow_a, blur=6 * SS, box=(x0, y0))
    fill(im, body, side, (x0, y0))
    # the top face: lit from the upper left, a touch darker toward the lower right
    tw, th = size
    g = Image.new("RGBA", size)
    yy, xx = np.mgrid[0:th, 0:tw]
    cx, cy = np.mean([p[0] for p in local]), np.mean([p[1] for p in local])
    span = max(1.0, max(xs) - min(xs) + max(ys) - min(ys))
    t = np.clip(((xx - cx) + (yy - cy)) / span + 0.5, 0, 1)
    a, b = np.array(rgb(top), float), np.array(rgb(mix(top, side, 0.45)), float)
    g = Image.fromarray((a + (b - a) * t[..., None] * 0.55).astype(np.uint8), "RGBA")
    im.paste(g, (x0, y0), tmask)
    if grain:
        rnd = random.Random(int(cx * 7 + cy * 13))
        d = ImageDraw.Draw(im)
        for _ in range(grain[1]):
            px, py = rnd.uniform(min(xs), max(xs)), rnd.uniform(min(ys), max(ys))
            if tmask.getpixel((int(px - x0), int(py - y0))) > 200:
                rr = rnd.uniform(1.0, 2.4) * SS
                d.ellipse((px - rr, py - rr * 0.6, px + rr, py + rr * 0.6), fill=rgb(grain[0], 150))
    # the lit rim on the upper-left edge
    rim = rim or mix(top, "white", 0.55)
    inner = ImageChops.offset(tmask, int(2 * SS), int(2 * SS))
    edge = ImageChops.subtract(tmask, inner).filter(ImageFilter.GaussianBlur(SS * 0.8))
    fill(im, edge.point(lambda v: int(v * 0.85)), rim, (x0, y0))
    return tmask, (x0, y0)


def ellipse_pts(cx, cy, rx, ry, n=28, wobble=0.0, seed=0):
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n
        k = 1 + rnd.uniform(-wobble, wobble)
        out.append((cx + math.cos(a) * rx * k, cy + math.sin(a) * ry * k))
    return out


# ---- figures ------------------------------------------------------------------------------------------------------

def place_figure(im, sprite, foot, height, flip=False, dim=0.0, dim_to="indigo", shadow=True):
    """Stand a matted sprite with its feet at foot (x, y) and its alpha box height px tall."""
    box = sprite.getchannel("A").getbbox()
    sp = sprite.crop(box)
    s = height / sp.height
    sp = sp.resize((max(1, round(sp.width * s)), max(1, round(sp.height * s))), Image.LANCZOS)
    if flip:
        sp = sp.transpose(Image.FLIP_LEFT_RIGHT)
    if dim:
        a = sp.getchannel("A")
        tint = Image.new("RGBA", sp.size, rgb(dim_to))
        sp = Image.blend(sp, tint, dim)
        sp.putalpha(a)
        # what stands past the light keeps its outline: moonlight catches its edge (drawn here, never in a sprite)
        inner = a.filter(ImageFilter.MinFilter(3 * SS + 1))
        rim = ImageChops.subtract(a, inner).filter(ImageFilter.GaussianBlur(SS * .6))
        fill(sp, rim, "frost")
    x, y = foot
    if shadow:
        sh = Image.new("L", im.size, 0)
        rx, ry = sp.width * 0.42, max(6 * SS, sp.width * 0.09)
        ImageDraw.Draw(sh).ellipse((x - rx, y - ry, x + rx, y + ry), fill=255)
        shade(im, sh, "indigo", 0.32, blur=5 * SS)
    im.alpha_composite(sp, (int(x - sp.width / 2), int(y - sp.height)))
    return (int(x - sp.width / 2), int(y - sp.height), int(x + sp.width / 2), int(y))


# ---- tokens, chips, plaques ---------------------------------------------------------------------------------------

def disc(im, cx, cy, rx, ry, thick, top, side, rim=None):
    stone(im, ellipse_pts(cx, cy, rx, ry, 40), thick, top, side, rim=rim, r=SS, shadow="indigo", shadow_a=0.22)


def text(im, xy, s, size, colour="indigo", anchor="mm", serif=False, stroke=0, stroke_colour="chalk"):
    d = ImageDraw.Draw(im)
    d.text(xy, s, font=font(size, serif), fill=rgb(colour), anchor=anchor,
           stroke_width=int(stroke), stroke_fill=rgb(stroke_colour))


def glyph(im, kind, cx, cy, size, colour="indigo"):
    """The intent and status glyphs, drawn as filled shapes."""
    d = ImageDraw.Draw(im)
    s = size
    c = rgb(colour)
    if kind == "strike":  # a pick head: the treatment's own attack mark
        d.polygon([(cx - s * .55, cy - s * .15), (cx + s * .1, cy - s * .38), (cx + s * .6, cy + s * .05),
                   (cx + s * .1, cy - s * .12)], fill=c)
        d.rounded_rectangle((cx - s * .1, cy - s * .2, cx + s * .06, cy + s * .55), radius=s * .05, fill=c)
    elif kind == "guard":  # a short drystone wall
        for row, n in ((0, 3), (1, 2)):
            for i in range(n):
                w = s * 1.1 / 3
                x = cx - s * .55 + i * w + (w / 2 if row else 0)
                y = cy + s * .05 - row * s * .32
                d.rounded_rectangle((x + s * .03, y, x + w - s * .03, y + s * .28), radius=s * .07, fill=c)
    elif kind == "unknown":
        ImageDraw.Draw(im).text((cx, cy), "?", font=font(s * 1.2), fill=c, anchor="mm")
    elif kind == "arrive":  # a figure stepping in from the dark edge
        d.ellipse((cx - s * .16, cy - s * .55, cx + s * .16, cy - s * .23), fill=c)
        d.polygon([(cx - s * .3, cy + s * .5), (cx, cy - s * .22), (cx + s * .3, cy + s * .5)], fill=c)
    elif kind == "frost":  # a six-armed frost star
        for k in range(3):
            a = math.pi * k / 3
            dx, dy = math.cos(a) * s * .5, math.sin(a) * s * .5
            d.line((cx - dx, cy - dy, cx + dx, cy + dy), fill=c, width=max(2, int(s * .13)))
    elif kind == "lit":  # a lampstone: a light that shows what is coming
        d.polygon([(cx, cy - s * .5), (cx + s * .38, cy), (cx, cy + s * .5), (cx - s * .38, cy)], fill=c)
    elif kind == "sleep":
        for k, (dx, dy, z) in enumerate(((-.2, .2, .5), (.15, -.15, .38))):
            ImageDraw.Draw(im).text((cx + dx * s, cy + dy * s), "z", font=font(s * z * 1.6), fill=c, anchor="mm")
    elif kind == "mend":
        w = s * .16
        d.rounded_rectangle((cx - w, cy - s * .45, cx + w, cy + s * .45), radius=w * .6, fill=c)
        d.rounded_rectangle((cx - s * .45, cy - w, cx + s * .45, cy + w), radius=w * .6, fill=c)


def intent_token(im, cx, cy, s, kind, n=None, lit=True, face="chalk"):
    """A painted token on a peg stand over an enemy: the glyph and its number."""
    peg = poly_mask(im.size, [(cx - s * .07, cy + s * .3), (cx + s * .07, cy + s * .3),
                              (cx + s * .07, cy + s * 1.05), (cx - s * .07, cy + s * 1.05)], SS)
    fill(im, peg, "lilac_d")
    disc(im, cx, cy + s * 1.05, s * .28, s * .1, s * .08, "lilac_l", "lilac_d")
    if lit:
        stone(im, ellipse_pts(cx, cy, s * .62, s * .62, 48), s * .14, face, "lilac", r=SS * 2, shadow_a=0.2)
        if n is None:
            glyph(im, kind, cx, cy, s * .7, "indigo")
        else:
            glyph(im, kind, cx - s * .2, cy, s * .58, "indigo")
            text(im, (cx + s * .24, cy + s * .02), str(n), s * .62, "indigo")
    else:  # the token is turned away: what stands at the edge of the light cannot be read
        stone(im, ellipse_pts(cx, cy, s * .62, s * .62, 48), s * .14, "slate", "slate_d", r=SS * 2, shadow_a=0.2)
        glyph(im, "unknown", cx, cy, s * .7, "slate_l")


def chip_stack(im, cx, base_y, s, kind, n, top, side, glyph_colour="indigo"):
    """A status: a short stack of painted discs beside a figure's feet, its height the count."""
    for i in range(n):
        y = base_y - i * s * .22
        disc(im, cx, y, s * .42, s * .17, s * .16, top, side)
    glyph(im, kind, cx, base_y - (n - 1) * s * .22, s * .3, glyph_colour)


def plaque(im, cx, cy, w, h, label, colour="chalk", ink="indigo", bar=None, size=None):
    """A painted plaque: a figure's health, a place's name."""
    stone(im, [(cx - w / 2, cy - h / 2), (cx + w / 2, cy - h / 2), (cx + w / 2, cy + h / 2), (cx - w / 2, cy + h / 2)],
          h * .18, colour, mix(colour, "lilac_d", .55), r=h * .32, shadow_a=0.22)
    if bar is not None:
        frac, bc = bar
        x0, x1 = cx - w / 2 + h * .35, cx + w / 2 - h * .35
        y0, y1 = cy + h * .12, cy + h * .3
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((x0, y0, x1, y1), radius=(y1 - y0) / 2, fill=rgb("lilac_l"))
        d.rounded_rectangle((x0, y0, x0 + (x1 - x0) * frac, y1), radius=(y1 - y0) / 2, fill=rgb(bc))
        text(im, (cx, cy - h * .12), label, size or h * .42, ink)
    else:
        text(im, (cx, cy), label, size or h * .5, ink)


# ---- item icons: the dug materials and what Keld makes -------------------------------------------------------------

def icon(im, kind, cx, cy, s):
    if kind == "slate":
        stone(im, [(cx - s * .5, cy - s * .1), (cx + s * .3, cy - s * .3), (cx + s * .5, cy + s * .05),
                   (cx - s * .2, cy + s * .25)], s * .14, "slate", "slate_d", r=s * .05)
    elif kind == "quartz":
        for dx, h in ((-.2, .55), (.05, .75), (.28, .5)):
            stone(im, [(cx + (dx - .1) * s, cy + s * .3), (cx + (dx - .1) * s, cy + (.3 - h) * s),
                       (cx + dx * s, cy + (.3 - h - .15) * s), (cx + (dx + .1) * s, cy + (.3 - h) * s),
                       (cx + (dx + .1) * s, cy + s * .3)], s * .05, "chalk", "lilac", r=s * .02, shadow_a=.15)
    elif kind == "lampstone":
        g = Image.new("L", im.size, 0)
        ImageDraw.Draw(g).ellipse((cx - s * .7, cy - s * .7, cx + s * .7, cy + s * .7), fill=255)
        shade(im, g, "lamp", 0.55, blur=s * .25)
        stone(im, ellipse_pts(cx, cy, s * .38, s * .3, 9, .25, seed=int(cx)), s * .1, "lamp", "gem_green",
              r=s * .05, shadow_a=.12)
    elif kind == "bluesilver":
        stone(im, ellipse_pts(cx, cy + s * .08, s * .48, s * .3, 10, .2, seed=3), s * .12, "slate_l", "slate",
              r=s * .06)
        for dx, dy in ((-.15, -.05), (.12, .02), (.02, .14)):
            ImageDraw.Draw(im).ellipse((cx + (dx - .07) * s, cy + (dy - .05) * s, cx + (dx + .07) * s,
                                        cy + (dy + .05) * s), fill=rgb("frost"))
    elif kind == "pick":
        d = ImageDraw.Draw(im)
        d.line((cx - s * .35, cy + s * .45, cx + s * .2, cy - s * .2), fill=rgb("slate_d"), width=int(s * .12))
        stone(im, [(cx - s * .25, cy - s * .38), (cx + s * .1, cy - s * .3), (cx + s * .5, cy + s * .05),
                   (cx + s * .08, cy - s * .12), (cx - s * .2, cy - s * .2)], s * .06, "slate_l", "slate",
              r=s * .03, shadow_a=.15)
    elif kind == "wall":
        for row, n in ((0, 3), (1, 2)):
            for i in range(n):
                w = s * .36
                x = cx - s * .55 + i * w + (w / 2 if row else 0)
                y = cy + s * .1 - row * s * .26
                stone(im, [(x, y), (x + w * .92, y), (x + w * .92, y + s * .2), (x, y + s * .2)], s * .07,
                      "slate_l" if (i + row) % 2 else "slate", "slate_d", r=s * .04, shadow_a=.12)
    elif kind == "bread":
        stone(im, ellipse_pts(cx, cy, s * .45, s * .28, 32), s * .14, "lemon", mix("lemon", "lilac_d", .5),
              r=s * .05)
    elif kind == "coin":
        disc(im, cx, cy, s * .32, s * .26, s * .08, "slate_l", "slate")
        ImageDraw.Draw(im).ellipse((cx - s * .14, cy - s * .12, cx + s * .14, cy + s * .12), outline=rgb("slate_d"),
                                   width=max(1, int(s * .04)))
    elif kind == "pail":
        g = Image.new("L", im.size, 0)
        ImageDraw.Draw(g).ellipse((cx - s * .5, cy - s * .75, cx + s * .5, cy - s * .05), fill=255)
        shade(im, g, "white", .7, blur=s * .15)
        stone(im, [(cx - s * .32, cy - s * .3), (cx + s * .32, cy - s * .3), (cx + s * .24, cy + s * .35),
                   (cx - s * .24, cy + s * .35)], s * .06, "lemon", mix("lemon", "lilac", .5), r=s * .04)
    elif kind == "whetstone":
        stone(im, [(cx - s * .5, cy), (cx + s * .1, cy - s * .2), (cx + s * .5, cy - s * .05), (cx - s * .1, cy + s * .2)],
              s * .14, "sage", "sage_d", r=s * .05)
