"""Compose draft-2's screens (Sea-glass and Stone) from the generated pictures and the drawn parts.

  python3 compose.py            writes ../screens/<screen>.<W>x<H>.png for 1440x900 and 1024x768,
                                and ../screens/placements.json (each figure's box, for the outline reading)

Screens: fight.fell, fight.salt, fight.hall (a fight in each act's place), run.fell (the run's cross-section) and
home (the Hanging House). The world is drawn in code; only figures, card pictures and keepsakes are generated.
"""
import json
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
import paint as P  # noqa: E402
from paint import SS, fill, mix, rgb, shade, stone, text  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SPR = ROOT / "sprites"
RAW = ROOT / "raw"
OUT = ROOT / "screens"
SIZES = [(1440, 900), (1024, 768)]


def sprite(name):
    p = ROOT / "finals" / f"{name}.png"  # the graded figure (scripts/grade.py) when there is one
    if not p.exists():
        p = SPR / f"{name}.png"
    if not p.exists():  # a stand-in until the picture lands; the final screens are composed with every picture
        p = SPR / "char.stone.idle.png"
    return Image.open(p).convert("RGBA")


def picture(name):
    p = RAW / f"{name}.png"
    return Image.open(p).convert("RGBA") if p.exists() else "lampstone"  # a drawn stand-in until the picture lands


# ---- the places: each act's colours, from the story's 5.2 and 5.3 ---------------------------------------------------

PLACES = {
    "fell": {
        "name": "The Fell", "act": "Act One", "sky": ("#25387A", "#4F78B8"),
        "tiles": ["#E6EFF3", "#D2E6F0", "#C6DAEC", "#EEF5F5", "#B4CAE4"], "side": "slate", "grout": "#7290BA",
        "dark": "night", "dark_a": 0.62, "front": ["frost", "slate_l", "slate", "slate_d"],
    },
    "salt": {
        "name": "The Salt", "act": "Act Two", "sky": ("#2C566E", "#A9CFD6"),
        "tiles": ["#7FCDBB", "#5FBFAE", "#A9E0D3", "#9F97BD", "#B9B1CC"], "side": "seaglass_d", "grout": "lilac_d",
        "dark": "#24506A", "dark_a": 0.5, "front": ["chalk", "seaglass_l", "lilac", "lilac_d"],
    },
    "hall": {
        "name": "The Noon Hall", "act": "Act Three", "sky": ("#FBFAFF", "#C9BDF0"),
        "tiles": ["#AD96E8", "#A28BE3", "#B9A6EE", "#C3B3F2", "#B19CEA"], "side": "violet", "grout": "#9A84DC",
        "dark": None, "dark_a": 0.0, "front": ["violet_l", "violet", "violet_d", "indigo"],
    },
}


class Frame:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.W, self.H = w * SS, h * SS
        self.u = min(w / 1440, h / 900) * SS  # one design pixel at 1440 x 900

    def x(self, f):
        return f * self.W

    def y(self, f):
        return f * self.H


# ---- backdrops ----------------------------------------------------------------------------------------------------

def ridge(im, F, y, amp, colour, cap=None, seed=0, r=None):
    rnd = random.Random(seed)
    pts = [(0, F.H)]
    n = 9
    for i in range(n + 1):
        x = F.W * i / n
        pts.append((x, y - amp * (0.5 + 0.5 * math.sin(i * 1.7 + seed) * rnd.uniform(.6, 1))))
    pts.append((F.W, F.H))
    m = P.poly_mask(im.size, pts, r or 30 * F.u)
    fill(im, m, colour)
    if cap:
        inner = ImageChops.offset(m, 0, int(10 * F.u))
        fill(im, ImageChops.subtract(m, inner).filter(ImageFilter.GaussianBlur(2 * F.u)), cap)
    return m


def backdrop_fell(im, F, horizon):
    im.paste(P.vgrad((F.W, int(horizon)), *PLACES["fell"]["sky"]), (0, 0))
    rnd = random.Random(4)
    d = ImageDraw.Draw(im)
    for _ in range(60):  # stars
        x, y, r = rnd.uniform(0, F.W), rnd.uniform(0, horizon * .55), rnd.uniform(.6, 1.6) * F.u
        d.ellipse((x - r, y - r, x + r, y + r), fill=rgb("frost", rnd.randint(90, 200)))
    # the sky's green curtains
    for k, (cx, col, a) in enumerate(((.2, "#6FE3A8", .9), (.46, "#7FE6F0", .62), (.72, "#6FE3A8", .8))):
        m = Image.new("L", im.size, 0)
        dm = ImageDraw.Draw(m)
        for i in range(26):
            x = F.W * cx + (i - 13) * 9 * F.u + math.sin(i * .7 + k) * 30 * F.u
            top = horizon * (.08 + .1 * math.sin(i * .5 + k * 2))
            dm.rectangle((x, top, x + 11 * F.u, top + horizon * (.42 + .12 * math.cos(i * .9))), fill=255)
        shade(im, m, col, a, blur=10 * F.u)
    moon = Image.new("L", im.size, 0)
    mx, my, mr = F.W * .84, horizon * .22, 34 * F.u
    ImageDraw.Draw(moon).ellipse((mx - mr * 2.4, my - mr * 2.4, mx + mr * 2.4, my + mr * 2.4), fill=255)
    shade(im, moon, "frost", .18, blur=30 * F.u)
    P.stone(im, P.ellipse_pts(mx, my, mr, mr, 48), 0, "#F1F5F2", "#F1F5F2", rim="white", shadow=None)
    ridge(im, F, horizon - 80 * F.u, 70 * F.u, "#4A6AA8", cap="#C9DCF0", seed=2, r=60 * F.u)
    # the standing stones on the ridge, turned to face the splinter
    for sx in (.08, .14, .57, .63, .9):
        bx, by = F.W * sx, horizon - 64 * F.u - 20 * F.u * math.sin(sx * 9)
        stone(im, [(bx - 13 * F.u, by + 6 * F.u), (bx - 10 * F.u, by - 46 * F.u), (bx + 8 * F.u, by - 52 * F.u),
                   (bx + 13 * F.u, by + 6 * F.u)], 3 * F.u, "#3F5D99", "#33497F", r=7 * F.u, shadow=None)
    ridge(im, F, horizon - 18 * F.u, 44 * F.u, "#7097CC", cap="#E2EDF6", seed=5, r=50 * F.u)
    # Wintergill: small carved cottages with moss-lit windows
    for cx in (.3, .335, .37):
        bx, by = F.W * cx, horizon - 22 * F.u
        stone(im, [(bx - 14 * F.u, by), (bx - 14 * F.u, by - 16 * F.u), (bx + 14 * F.u, by - 16 * F.u),
                   (bx + 14 * F.u, by)], 3 * F.u, "#C9D6E4", "#8EA3BC", r=2 * F.u, shadow=None)
        stone(im, [(bx - 17 * F.u, by - 15 * F.u), (bx, by - 30 * F.u), (bx + 17 * F.u, by - 15 * F.u)], 3 * F.u,
              "#4E6890", "#3B5180", r=2 * F.u, shadow=None)
        d.rounded_rectangle((bx - 4 * F.u, by - 11 * F.u, bx + 3 * F.u, by - 4 * F.u), radius=F.u, fill=rgb("moss"))


def backdrop_salt(im, F, horizon):
    im.paste(P.vgrad((F.W, int(horizon)), *PLACES["salt"]["sky"]), (0, 0))
    # salt shelves on the far wall, each a long rounded band
    for i, (y, col, crust) in enumerate(((.25, "#8FB8C8", "#7FCDBB"), (.45, "#B7C9DA", "#8FD3BE"),
                                         (.66, "#D9DCEA", "#A9E0D3"), (.84, "#ECEBF2", "#BFE8DC"))):
        yy = horizon * y
        pts = [(0, F.H)] + [(F.W * k / 8, yy - 14 * F.u * math.sin(k * 1.3 + i)) for k in range(9)] + [(F.W, F.H)]
        m = P.poly_mask(im.size, pts, 18 * F.u)
        fill(im, m, col)
        rim = ImageChops.subtract(m, ImageChops.offset(m, 0, int(6 * F.u)))
        fill(im, rim.filter(ImageFilter.GaussianBlur(F.u)), crust)
    # brine pools glow cold cyan on the wall
    for gx, gy, gr in ((.18, .72, 140), (.55, .9, 180), (.86, .68, 120)):
        g = Image.new("L", im.size, 0)
        ImageDraw.Draw(g).ellipse((F.W * gx - gr * F.u, horizon * gy - gr * .5 * F.u, F.W * gx + gr * F.u,
                                   horizon * gy + gr * .5 * F.u), fill=255)
        shade(im, g, "brine", .45, blur=40 * F.u)
    # salt hanging from the roof
    rnd = random.Random(7)
    for i in range(16):
        x = F.W * (i + rnd.uniform(.1, .9)) / 16
        L = rnd.uniform(.12, .3) * horizon
        w = rnd.uniform(10, 22) * F.u
        stone(im, [(x - w, -10), (x + w, -10), (x + w * .25, L), (x - w * .1, L)], 0, "#E3E6EE", "#B9B1CC",
              r=6 * F.u, shadow="indigo", shadow_a=.15)
    # far down the wall, one pail of daylight: Maren, waiting on the stair
    sx, sy = F.W * .72, horizon * .58
    for k in range(5):
        stone(im, [(sx + k * 16 * F.u, sy + k * 9 * F.u), (sx + (k + 1) * 16 * F.u, sy + k * 9 * F.u),
                   (sx + (k + 1) * 16 * F.u, sy + (k + 1) * 9 * F.u), (sx + k * 16 * F.u, sy + (k + 1) * 9 * F.u)],
              3 * F.u, "#C9CEE0", "#9F97BD", r=F.u, shadow=None)
    g = Image.new("L", im.size, 0)
    ImageDraw.Draw(g).ellipse((sx + 74 * F.u, sy + 30 * F.u, sx + 92 * F.u, sy + 48 * F.u), fill=255)
    shade(im, g, "white", .9, blur=6 * F.u)


def backdrop_hall(im, F, horizon):
    im.paste(P.vgrad((F.W, int(horizon)), *PLACES["hall"]["sky"]), (0, 0))
    # the cage, far back: bars round a small white sun
    cx, cy, R = F.W * .5, horizon * .5, 150 * F.u
    g = Image.new("L", im.size, 0)
    ImageDraw.Draw(g).ellipse((cx - R * 1.6, cy - R * 1.6, cx + R * 1.6, cy + R * 1.6), fill=255)
    shade(im, g, "white", .8, blur=50 * F.u)
    P.stone(im, P.ellipse_pts(cx, cy, 26 * F.u, 26 * F.u, 40), 0, "sun", "sun", rim="white", shadow=None)
    d = ImageDraw.Draw(im)
    for k in range(-5, 6):
        x = cx + k * R * .17
        top = cy - math.sqrt(max(0, R ** 2 - (x - cx) ** 2)) * 1.05
        d.line((x, top, x, cy + R * .95), fill=rgb("#7B62C2", 255), width=int(5 * F.u))
    d.arc((cx - R, cy - R * 1.05, cx + R, cy + R * 1.05), 180, 360, fill=rgb("#4E4396"), width=int(7 * F.u))
    stone(im, [(cx - R * 1.1, cy + R * .9), (cx + R * 1.1, cy + R * .9), (cx + R * 1.1, cy + R * 1.05),
               (cx - R * 1.1, cy + R * 1.05)], 6 * F.u, "#9483D2", "#4E4396", r=4 * F.u, shadow=None)
    # crystal columns at both sides: six-sided prisms of violet and indigo
    for x, w, top, colr in ((.04, 70, .02, "#6A55B5"), (.14, 52, .2, "#8B76D0"), (.86, 54, .16, "#8B76D0"),
                            (.96, 74, .0, "#6A55B5"), (.27, 30, .42, "#A493DE"), (.73, 34, .38, "#A493DE")):
        X, Wd = F.W * x, w * F.u
        T = horizon * top
        stone(im, [(X - Wd, horizon + 40 * F.u), (X - Wd, T + Wd * .6), (X, T), (X + Wd, T + Wd * .6),
                   (X + Wd, horizon + 40 * F.u)], 0, colr, "#4E4396", rim="#E4DCFA", r=5 * F.u, shadow=None)
        facet = P.poly_mask(im.size, [(X, T), (X + Wd, T + Wd * .6), (X + Wd, horizon + 40 * F.u),
                                      (X, horizon + 40 * F.u)], 4 * F.u)
        shade(im, facet, "#4E4396", .35)
    # light broken into violet and green by the crystal
    for x0, col in ((.2, "gem_green"), (.62, "violet_l"), (.38, "gem_green")):
        m = P.poly_mask(im.size, [(F.W * x0, 0), (F.W * (x0 + .06), 0), (F.W * (x0 + .16), horizon),
                                  (F.W * (x0 + .1), horizon)], 0)
        shade(im, m, col, .22, blur=20 * F.u)


BACKDROPS = {"fell": backdrop_fell, "salt": backdrop_salt, "hall": backdrop_hall}


# ---- the board: the act's ground as a slab of painted stones ------------------------------------------------------

def board(im, F, place, yf, yn, wf, wn, cols=9, rows=5, seed=1):
    pl = PLACES[place]
    cx = F.W / 2
    thick = 46 * F.u

    def proj(u, v):  # u across 0..1, v from far 0 to near 1
        vv = v ** 1.15
        y = yf + (yn - yf) * vv
        hw = wf + (wn - wf) * vv
        return cx + (u - .5) * 2 * hw, y

    slab = [proj(0, 0), proj(1, 0), proj(1, 1), proj(0, 1)]
    # the slab's front face shows the place in section: painted strata
    front = [proj(0, 1), proj(1, 1), (proj(1, 1)[0], proj(1, 1)[1] + thick), (proj(0, 1)[0], proj(0, 1)[1] + thick)]
    sh = P.poly_mask(im.size, [(x + 20 * F.u, y + 30 * F.u) for x, y in slab + front[2:]], 0)
    shade(im, sh, "indigo", .3, blur=24 * F.u)
    fm = P.poly_mask(im.size, front, 8 * F.u)
    for i, col in enumerate(pl["front"]):
        band = P.poly_mask(im.size, [(front[0][0] - 40, front[0][1] + thick * i / 4),
                                     (front[1][0] + 40, front[1][1] + thick * i / 4),
                                     (front[1][0] + 40, front[1][1] + thick * (i + 1) / 4 + 2),
                                     (front[0][0] - 40, front[0][1] + thick * (i + 1) / 4 + 2)], 0)
        fill(im, ImageChops.multiply(band, fm), col)
    fill(im, P.poly_mask(im.size, slab, 8 * F.u), pl["grout"])
    rnd = random.Random(seed)
    # flagstones: a grid whose corners are shared and jittered, each stone shrunk a little toward its middle
    cols, rows = 8, 5
    V = [[(c / cols + (rnd.uniform(-.32, .32) / cols if 0 < c < cols else 0),
           r / rows + (rnd.uniform(-.3, .3) / rows if 0 < r < rows else 0)) for c in range(cols + 1)]
         for r in range(rows + 1)]
    for r in range(rows):
        for c in range(cols):
            quad = [V[r][c], V[r][c + 1], V[r + 1][c + 1], V[r + 1][c]]
            mu, mv = sum(q[0] for q in quad) / 4, sum(q[1] for q in quad) / 4
            k = .93
            pts = [proj(mu + (u - mu) * k, mv + (v - mv) * k) for u, v in quad]
            col = rnd.choice(pl["tiles"])
            h = (5 + 9 * (r + 1) / rows) * F.u * rnd.uniform(.6, 1.25)
            if place == "salt" and (r, c) in ((1, 2), (3, 8), (2, 10), (4, 4)):
                # a brine pool: recessed, glowing cold cyan
                stone(im, pts, 2 * F.u, "#5FD6E2", "#3E9A90", rim="brine", shadow=None)
                g = P.poly_mask(im.size, pts, 6 * F.u)
                shade(im, g, "brine", .6, blur=16 * F.u)
                continue
            stone(im, pts, h, col, mix(col, pl["side"], .6), shadow=pl["grout"], shadow_a=.25,
                  grain=None)
    if place == "hall":  # crystal clusters along the far edge
        for k in range(5):
            u = .1 + k * .2 + rnd.uniform(-.03, .03)
            bx, by = proj(u, .03)
            for dx, hgt in ((-1, 36), (0, 58), (1, 30)):
                x = bx + dx * 12 * F.u
                stone(im, [(x - 7 * F.u, by), (x - 7 * F.u, by - hgt * F.u), (x, by - hgt * F.u - 10 * F.u),
                           (x + 7 * F.u, by - hgt * F.u), (x + 7 * F.u, by)], 2 * F.u,
                      rnd.choice(["#8B76D0", "#A493DE", "#86D9A6"]), "#4E4396", r=2 * F.u, shadow=None)
    if place == "fell":  # frost turf tufts and quartz along the far edge
        for k in range(14):
            bx, by = proj(rnd.uniform(0, 1), rnd.uniform(0, .25))
            stone(im, P.ellipse_pts(bx, by, 16 * F.u, 7 * F.u, 16, .2, seed=k), 5 * F.u, "#F3F6F8", "#B8C8D8",
                  shadow=None)
    return proj


def light_pool(im, F, place, centre, radius):
    pl = PLACES[place]
    if pl["dark"]:
        mask = P.radial(im.size, centre, radius, "#000000", "#FFFFFF", power=2.0).getchannel("R")
        mask = mask.point(lambda v: int(v * pl["dark_a"]))
        fill(im, mask, pl["dark"])
        # the light itself: lampstone's pale green-white near the middle
        glow = P.radial(im.size, centre, (radius[0] * .55, radius[1] * .55), "#FFFFFF", "#000000", 1.5)
        fill(im, glow.getchannel("R").point(lambda v: int(v * .16)), "lamp")
    else:  # the noon: glare from everywhere, no dark at all
        glare = Image.new("L", im.size, 0)
        ImageDraw.Draw(glare).rectangle((0, 0, F.W, F.H * .35), fill=255)
        shade(im, glare, "white", .35, blur=90 * F.u)


def tilt_shift(im, F, sharp_top, sharp_bottom):
    """Blur graded from the band where figures stand toward the top and bottom of the frame."""
    out = im
    for r, k in ((2.2, .45), (5.5, 1.0)):
        b = im.filter(ImageFilter.GaussianBlur(r * F.u))
        m = Image.new("L", im.size, 0)
        d = ImageDraw.Draw(m)
        for y in range(0, F.H, 2):
            if y < sharp_top:
                t = (sharp_top - y) / max(1, sharp_top)
            elif y > sharp_bottom:
                t = (y - sharp_bottom) / max(1, F.H - sharp_bottom)
            else:
                t = 0
            d.rectangle((0, y, F.W, y + 2), fill=int(255 * min(1, t * 1.6) * k))
        out = Image.composite(b, out, m)
    return out


# ---- cards --------------------------------------------------------------------------------------------------------

RARITY = {  # the rarity convention: the frame's paint, plus 1 to 3 pips on the top edge so it reads without colour
    "common": ("chalk", "#C9C6D2", 1),
    "uncommon": ("seaglass", "seaglass_d", 2),
    "rare": ("violet_l", "violet", 3),
}


def card(F, name, art, rarity, cost, effect, n, scale=1.0):
    u = F.u * scale
    w, h = int(150 * u), int(212 * u)
    pad = int(14 * u)
    im = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    top, side, pips = RARITY[rarity]
    stone(im, [(pad, pad), (pad + w, pad), (pad + w, pad + h), (pad, pad + h)], 7 * u, top, mix(top, side, .7),
          r=12 * u, shadow="indigo", shadow_a=.35)
    # the picture window
    ix0, iy0, ix1, iy1 = pad + 10 * u, pad + 24 * u, pad + w - 10 * u, pad + h * .66
    win = Image.new("L", im.size, 0)
    ImageDraw.Draw(win).rounded_rectangle((ix0, iy0, ix1, iy1), radius=9 * u, fill=255)
    if isinstance(art, str):
        icon_bg = P.vgrad((im.width, im.height), "#DCE6EE", "#B9C9DA")
        im.paste(icon_bg, (0, 0), win)
        P.icon(im, art, (ix0 + ix1) / 2, (iy0 + iy1) / 2, (ix1 - ix0) * .7)
    else:
        a = art.copy()
        s = max((ix1 - ix0) / a.width, (iy1 - iy0) / a.height)
        a = a.resize((math.ceil(a.width * s), math.ceil(a.height * s)), Image.LANCZOS)
        ox, oy = (a.width - (ix1 - ix0)) / 2, (a.height - (iy1 - iy0)) / 2
        a = a.crop((int(ox), int(oy), int(ox + ix1 - ix0), int(oy + iy1 - iy0)))
        layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
        layer.paste(a, (int(ix0), int(iy0)))
        im.paste(layer, (0, 0), ImageChops.multiply(win, layer.getchannel("A")))
    ring = ImageChops.subtract(win.filter(ImageFilter.MaxFilter(5)), win)
    fill(im, ring, mix(top, side, .5))
    # rarity pips on the top edge
    for k in range(pips):
        x = pad + w / 2 + (k - (pips - 1) / 2) * 13 * u
        P.disc(im, x, pad + 12 * u, 4.2 * u, 3.4 * u, 1.6 * u, "lemon" if rarity == "rare" else "white",
               "lilac_d")
    # the cost, a painted disc on the corner
    P.disc(im, pad + 6 * u, pad + 8 * u, 15 * u, 14 * u, 4 * u, "slate", "slate_d")
    text(im, (pad + 6 * u, pad + 7 * u), str(cost), 17 * u, "chalk")
    text(im, (pad + w / 2, pad + h * .745), name, 14.5 * u, "indigo")
    P.glyph(im, effect, pad + w / 2 - 16 * u, pad + h * .87, 20 * u, "slate_d")
    text(im, (pad + w / 2 + 12 * u, pad + h * .87), str(n), 21 * u, "slate_d")
    return im


def card_back(F, scale=1.0):
    u = F.u * scale
    w, h = int(150 * u), int(212 * u)
    pad = int(14 * u)
    im = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    stone(im, [(pad, pad), (pad + w, pad), (pad + w, pad + h), (pad, pad + h)], 7 * u, "chalk", "lilac_d",
          r=12 * u, shadow="indigo", shadow_a=.3)
    cx, cy = pad + w / 2, pad + h / 2
    d = ImageDraw.Draw(im)
    d.ellipse((cx - 36 * u, cy - 36 * u, cx + 36 * u, cy + 36 * u), outline=rgb("seaglass"), width=int(5 * u))
    d.polygon([(cx, cy - 22 * u), (cx + 8 * u, cy), (cx, cy + 22 * u), (cx - 8 * u, cy)], fill=rgb("white"))
    return im


HAND = [
    ("Pick", "pick", "common", 1, "strike", 6),
    ("Drystone Wall", "card.wall", "common", 1, "guard", 8),
    ("Lampstone", "card.lampstone", "uncommon", 1, "lit", 2),
    ("Knockers' Vein", "card.knocker", "uncommon", 0, "strike", 3),
    ("Coloured Light", "card.colour.r2", "rare", 2, "lit", 3),
]


def hand(im, F, centre_y):
    n = len(HAND)
    scale = 1.0 if F.w / F.h > 1.45 else 0.92
    spread = 128 * F.u * scale
    for i, (name, art, rar, cost, eff, num) in enumerate(HAND):
        c = card(F, name, art if art == "pick" else picture(art), rar, cost, eff, num, scale)
        k = i - (n - 1) / 2
        ang = -k * 4.5
        c = c.rotate(ang, resample=Image.BICUBIC, expand=True)
        x = F.W / 2 + k * spread
        y = centre_y + abs(k) ** 1.6 * 7 * F.u
        im.alpha_composite(c, (int(x - c.width / 2), int(y - c.height / 2)))


def piles(im, F, y, scale):
    for x, label, cnt in ((F.x(.06), "draw", 14), (F.x(.94), "spent", 3)):
        for k in range(3):
            b = card_back(F, scale * .5)
            im.alpha_composite(b, (int(x - b.width / 2 + k * 2 * F.u), int(y - b.height / 2 - k * 4 * F.u)))
        P.disc(im, x + 34 * F.u * scale, y + 50 * F.u * scale, 17 * F.u, 15 * F.u, 4 * F.u, "chalk", "lilac_d")
        text(im, (x + 34 * F.u * scale, y + 49 * F.u * scale), str(cnt), 17 * F.u, "indigo")


def bell(im, F, cx, cy, s, label="Ring"):
    """Amos's bell on a post: the turn ends when it is rung."""
    stone(im, [(cx - s * .06, cy - s * .7), (cx + s * .06, cy - s * .7), (cx + s * .06, cy + s * .7),
               (cx - s * .06, cy + s * .7)], 3 * F.u, "slate", "slate_d", r=2 * F.u)
    stone(im, [(cx - s * .06, cy - s * .7), (cx + s * .5, cy - s * .7), (cx + s * .5, cy - s * .6),
               (cx - s * .06, cy - s * .6)], 3 * F.u, "slate", "slate_d", r=2 * F.u)
    bx, by = cx + s * .44, cy - s * .58
    prof = [(.05, 0), (.1, .03), (.15, .1), (.17, .2), (.19, .3), (.23, .38), (.3, .44)]
    pts = [(bx - x * s, by + y * s) for x, y in prof[::-1]] + [(bx + x * s, by + y * s) for x, y in prof]
    stone(im, pts, 4 * F.u, "slate_l", "slate", r=3 * F.u)
    P.disc(im, bx, by + s * .47, s * .05, s * .05, 2 * F.u, "slate_d", "indigo")
    P.disc(im, cx, cy + s * .72, s * .34, s * .12, 4 * F.u, "lilac_l", "lilac_d")
    P.plaque(im, bx, by + s * .72, s * .62, s * .22, label, "lemon", size=s * .13)


def top_rail(im, F, place):
    pl = PLACES[place]
    P.plaque(im, F.x(.5), 30 * F.u, 300 * F.u, 40 * F.u, f"{pl['name']}  ·  {pl['act']}", "chalk", size=19 * F.u)
    x = 40 * F.u
    for name in ("relic.bell", "relic.lamp"):
        r = sprite(name)
        P.place_figure(im, r, (x, 52 * F.u), 40 * F.u, shadow=False)
        x += 46 * F.u
    P.icon(im, "coin", F.W - 130 * F.u, 30 * F.u, 34 * F.u)
    text(im, (F.W - 104 * F.u, 30 * F.u), "14", 19 * F.u, "chalk" if place != "hall" else "indigo", anchor="lm",
         stroke=0)
    P.icon(im, "bread", F.W - 60 * F.u, 32 * F.u, 34 * F.u)
    text(im, (F.W - 36 * F.u, 30 * F.u), "2", 19 * F.u, "chalk" if place != "hall" else "indigo", anchor="lm")


# ---- the fight ----------------------------------------------------------------------------------------------------

FIGHTS = {
    "fell": [("char.wren.idle", .27, .655, .34, False, "player", 34, 40, [("guard", 3, "seaglass", "seaglass_d")]),
             ("char.stone.idle", .6, .6, .36, False, ("strike", 7), 22, 26, [("frost", 2, "frost", "slate_l")]),
             ("char.stone.idle", .81, .49, .26, True, ("unknown", None), 26, 26, [])],
    "salt": [("char.wren.idle", .27, .655, .34, False, "player", 29, 40, [("lit", 2, "lamp", "gem_green")]),
             ("char.eel.idle", .6, .6, .32, False, ("strike", 5), 15, 18, [("sleep", 1, "lilac_l", "lilac_d")]),
             ("char.eel.idle", .8, .51, .26, False, ("guard", 6), 18, 18, [])],
    "hall": [("char.wren.idle", .27, .655, .34, False, "player", 31, 40, [("guard", 2, "seaglass", "seaglass_d")]),
             ("char.tender.idle", .57, .59, .3, False, ("mend", 6), 20, 24, []),
             ("char.stowe.idle", .79, .55, .42, False, ("unknown", None), 88, 96, [("lit", 1, "lamp", "gem_green")])],
}


PLATES = {}


def fight(place, w, h, placements):
    F = Frame(w, h)
    im = P.canvas(w, h, "lilac")
    yf, yn = F.y(.36), F.y(.74)
    BACKDROPS[place](im, F, yf + 40 * F.u)
    # the table round the slab
    table = P.vgrad((F.W, int(F.H - yn)), "#5FBFAE", "#3E9A90")
    im.paste(table, (0, int(yn + 20 * F.u)))
    proj = board(im, F, place, yf, yn, F.W * .4, F.W * .58, seed={"fell": 3, "salt": 5, "hall": 8}[place])
    light_pool(im, F, place, (F.x(.42), F.y(.6)), (F.W * .5, F.H * .32))
    im = tilt_shift(im, F, F.y(.26), F.y(.8))
    PLATES[f"plate.{place}.{w}x{h}"] = P.finish(im.copy(), w, h)  # the world alone, as the busyness check reads it
    boxes = []
    for name, fx, fy, fh, dim, intent, hp, hpmax, chips in FIGHTS[place]:
        spr = sprite(name)
        foot = (F.x(fx), F.y(fy))
        box = P.place_figure(im, spr, foot, F.y(fh), flip=(name == "char.keld.idle"), dim=.5 if dim else 0,
                             dim_to=PLACES[place]["dark"] or "white", shadow=(place != "hall"))
        boxes.append({"name": name, "box": [round(v / SS) for v in box], "dim": dim})
        pw = 92 * F.u
        P.plaque(im, foot[0], foot[1] + 24 * F.u, pw, 30 * F.u, f"{hp} / {hpmax}", "chalk",
                 bar=(hp / hpmax, "coral" if intent == "player" else "lilac_d"), size=13 * F.u)
        for k, (kind, n, top, side) in enumerate(chips):
            P.chip_stack(im, foot[0] - 70 * F.u, foot[1] + 6 * F.u, 40 * F.u, kind, n, top, side)
        if intent != "player":
            kind, n = intent
            P.intent_token(im, foot[0], box[1] - 64 * F.u, 54 * F.u, kind, n, lit=not dim)
    hand(im, F, F.H - 142 * F.u)
    piles(im, F, F.H - 110 * F.u, 1.0)
    bell(im, F, F.x(.9), F.y(.6), 120 * F.u)
    top_rail(im, F, place)
    placements[f"fight.{place}.{w}x{h}"] = boxes
    return P.finish(im, w, h)


# ---- the run's cross-section: Act One's layer ----------------------------------------------------------------------

# Act One's floors, top to bottom: frost turf, then blue-grey slate going deeper and bluer (story 5.2).
STRATA = [("#E6EFF3", "#C3D3E2"), ("#A9BFDA", "#8CA6C8"), ("#8CA6C8", "#7290BA"), ("#7290BA", "#5F7FAE"),
          ("#5F7FAE", "#4F6EA0"), ("#4F6EA0", "#445F91"), ("#445F91", "#3B5384")]


def house(im, F, cx, top, s, raised=("larder",)):
    """The Hanging House seen from outside: painted boards on the well chain, a slate roof, what was raised on it.
    s is the house's height; cx its middle; top the roof's peak."""
    d = ImageDraw.Draw(im)
    w = s * 1.15
    eave = top + s * .36
    # boards, alternating two sea-glass paints
    body = [(cx - w / 2, eave), (cx + w / 2, eave), (cx + w / 2, top + s), (cx - w / 2, top + s)]
    stone(im, body, s * .05, "seaglass_l", "seaglass_d", r=s * .04)
    nb = 7
    for k in range(nb):
        x0 = cx - w / 2 + k * w / nb
        g = P.poly_mask(im.size, [(x0 + s * .01, eave + s * .02), (x0 + w / nb - s * .01, eave + s * .02),
                                  (x0 + w / nb - s * .01, top + s - s * .02), (x0 + s * .01, top + s - s * .02)],
                        s * .01)
        fill(im, g, "#8FD6C6" if k % 2 else "#A9E0D3")
    # a door and two windows lit white by the splinter
    stone(im, [(cx - s * .09, top + s * .62), (cx + s * .09, top + s * .62), (cx + s * .09, top + s * .99),
               (cx - s * .09, top + s * .99)], s * .02, "slate", "slate_d", r=s * .05, shadow=None)
    for wx in (-.3, .3):
        g = P.poly_mask(im.size, [(cx + wx * w - s * .09, top + s * .5), (cx + wx * w + s * .09, top + s * .5),
                                  (cx + wx * w + s * .09, top + s * .7), (cx + wx * w - s * .09, top + s * .7)],
                        s * .03)
        shade(im, g, "white", .55, blur=s * .08)
        fill(im, g, "#F4F8EC")
    # the roof: rows of rounded slates over an eave
    roof = [(cx - w * .62, eave + s * .04), (cx, top), (cx + w * .62, eave + s * .04)]
    stone(im, roof, s * .06, "slate", "slate_d", r=s * .03)
    for row in range(3):
        y = top + s * (.12 + row * .09)
        half = (y - top) / (eave - top) * w * .62
        n = max(2, int(half * 2 / (s * .12)))
        for k in range(n):
            x = cx - half + (k + .5) * half * 2 / n
            d.ellipse((x - s * .05, y - s * .03, x + s * .05, y + s * .04), fill=rgb("#55729E"))
    # the chain's eye on the ridge
    d.ellipse((cx - s * .04, top - s * .08, cx + s * .04, top), outline=rgb("slate_l"), width=max(1, int(s * .02)))
    if "larder" in raised:  # a slate-lined cold store hung on the left wall
        stone(im, [(cx - w / 2 - s * .26, top + s * .5), (cx - w / 2, top + s * .5), (cx - w / 2, top + s * .92),
                   (cx - w / 2 - s * .26, top + s * .92)], s * .04, "slate_l", "slate", r=s * .04)
        for k in range(2):
            y = top + s * (.64 + k * .14)
            d.line((cx - w / 2 - s * .24, y, cx - w / 2 - s * .02, y), fill=rgb("slate"), width=max(1, int(s * .015)))
    if "lantern" in raised:
        d.line((cx, top + s, cx, top + s * 1.18), fill=rgb("slate_d"), width=max(1, int(s * .02)))
        P.icon(im, "lampstone", cx, top + s * 1.25, s * .2)


def chain(im, F, x, y0, y1, s):
    d = ImageDraw.Draw(im)
    step = s * 1.4
    k = 0
    y = y0
    while y < y1:
        if k % 2:
            d.ellipse((x - s * .5, y, x + s * .5, y + step), outline=rgb("slate_l"), width=max(1, int(s * .3)))
        else:
            d.line((x, y, x, y + step), fill=rgb("slate_l"), width=max(1, int(s * .45)))
        y += step * .8
        k += 1


def run_layer(w, h, placements):
    F = Frame(w, h)
    im = P.canvas(w, h, "lilac")
    side = F.W * (.21 if w / h > 1.45 else .24)
    cols, rows = 9, 6
    gx0, gx1 = side + 24 * F.u, F.W - 24 * F.u
    gy0, gy1 = F.H * .27, F.H - 22 * F.u
    cw, ch = (gx1 - gx0) / cols, (gy1 - gy0) / rows
    well_c = 2
    # the surface: the Fell's night over the layer, the village and the well head
    sky = Image.new("RGBA", (int(F.W - side), int(gy0 + 30 * F.u)))
    sub = Frame(w, h)
    sub.W = sky.width
    backdrop_fell(sky, sub, gy0 + 10 * F.u)
    im.paste(sky, (int(side), 0))
    # the ground in section: each floor a continuous band, with wavy boundaries
    rnd = random.Random(11)
    for r in range(rows + 1):
        top_c, side_c = STRATA[r]
        y = gy0 + r * ch - (8 * F.u if r else 14 * F.u)
        pts = [(gx0 - 30 * F.u, F.H + 40)] + [(gx0 - 30 * F.u + k * (gx1 - gx0 + 60 * F.u) / 10,
                                               y + 6 * F.u * math.sin(k * 1.3 + r)) for k in range(11)]
        pts += [(gx1 + 30 * F.u, F.H + 40)]
        fill(im, P.poly_mask(im.size, pts, 12 * F.u), side_c)
    dug = {(0, 3), (1, 3), (1, 4), (2, 4), (3, 4), (3, 5), (0, 1), (1, 1), (1, 0)}
    lit = {(0, 4): "vein", (0, 0): "find", (2, 3): "fight", (2, 5): "person", (4, 4): "fight", (4, 5): "cave",
           (2, 1): "vein", (0, 5): "plain", (1, 5): "plain", (3, 3): "plain", (2, 0): "cave", (3, 6): "plain",
           (1, 2): "plain", (0, 2): "plain", (2, 6): "plain", (4, 3): "plain"}
    for r in range(rows):
        top_c, side_c = STRATA[r + 1] if r else STRATA[0]
        for c in range(cols):
            if c == well_c or (r, c) in dug:
                continue
            x0, y0 = gx0 + c * cw, gy0 + r * ch
            j = lambda: rnd.uniform(-5, 5) * F.u  # noqa: E731
            pts = [(x0 + 6 * F.u + j(), y0 + 6 * F.u + j()), (x0 + cw - 6 * F.u + j(), y0 + 6 * F.u + j()),
                   (x0 + cw - 6 * F.u + j(), y0 + ch - 14 * F.u + j()), (x0 + 6 * F.u + j(), y0 + ch - 14 * F.u + j())]
            kind = lit.get((r, c))
            if kind is None:  # past the light: only its stone shows, in the dark
                stone(im, pts, 8 * F.u, mix(top_c, "night", .5), mix(side_c, "night", .55), shadow=None,
                      grain=("white", 2), r=16 * F.u)
                continue
            stone(im, pts, 8 * F.u, top_c, side_c, shadow="indigo", shadow_a=.25, grain=("white", 4), r=16 * F.u)
            if r in (1, 3) and c % 3 == 1:  # a quartz seam
                ImageDraw.Draw(im).line((x0 + 14 * F.u, y0 + ch * .6, x0 + cw - 20 * F.u, y0 + ch * .3),
                                        fill=rgb("chalk", 200), width=int(3 * F.u))
            cx_, cy_ = x0 + cw / 2, y0 + ch / 2 - 4 * F.u
            s = min(cw, ch) * .62
            if kind == "plain":
                continue
            P.disc(im, cx_, cy_ + s * .1, s * .44, s * .36, 4 * F.u, "chalk", "lilac_d")
            if kind == "vein":
                P.icon(im, "bluesilver", cx_, cy_ + s * .05, s * .7)
            elif kind == "fight":
                stone(im, [(cx_ - s * .16, cy_ + s * .3), (cx_ - s * .15, cy_ - s * .18), (cx_, cy_ - s * .3),
                           (cx_ + s * .15, cy_ - s * .18), (cx_ + s * .16, cy_ + s * .3)], 3 * F.u, "#5F7FAE",
                      "#3B5384", r=s * .06, shadow=None)
                P.glyph(im, "strike", cx_ + s * .26, cy_ - s * .18, s * .3, "coral")
            elif kind == "find":
                P.icon(im, "coin", cx_, cy_ + s * .05, s * .7)
            elif kind == "person":
                P.glyph(im, "arrive", cx_, cy_ + s * .08, s * .62, "coral")
            elif kind == "cave":
                g = P.poly_mask(im.size, P.ellipse_pts(cx_, cy_ + s * .12, s * .3, s * .2, 30), 4 * F.u)
                fill(im, g, "#3B4C76")
                shade(im, g, "brine", .35, blur=4 * F.u)
    # the tunnels Wren has dug: one carved hollow, its cells joined
    hollow = Image.new("L", im.size, 0)
    dh = ImageDraw.Draw(hollow)
    joined = dug | {(r, well_c) for r in range(rows)}
    for r, c in dug:
        x0, y0 = gx0 + c * cw, gy0 + r * ch
        dh.rectangle((x0 + 12 * F.u, y0 + 10 * F.u, x0 + cw - 12 * F.u, y0 + ch - 12 * F.u), fill=255)
        for dr, dc in ((0, 1), (1, 0), (0, -1)):
            if (r + dr, c + dc) in joined:
                xa, ya = x0 + cw / 2 + dc * cw / 2, y0 + ch / 2 + dr * ch / 2
                dh.rectangle((min(x0 + cw / 2, xa) - (cw * .3 if dr else 0), min(y0 + ch / 2, ya) - (0 if dr else ch * .28),
                              max(x0 + cw / 2, xa) + (cw * .3 if dr else 0), max(y0 + ch / 2, ya) + (0 if dr else ch * .28)),
                             fill=255)
    hollow = P.carve(hollow, 16 * F.u)
    fill(im, hollow, "#33437A")
    shade(im, hollow, "lamp", .38, blur=26 * F.u)
    floor = ImageChops.subtract(hollow, ImageChops.offset(hollow, 0, -int(7 * F.u)))
    fill(im, floor, "#8CA6C8")
    # the well: a straight burnt bore with chalk-white walls, from the surface to the throat
    wx0, wx1 = gx0 + well_c * cw + 10 * F.u, gx0 + (well_c + 1) * cw - 10 * F.u
    bore = P.poly_mask(im.size, [(wx0, gy0 - 40 * F.u), (wx1, gy0 - 40 * F.u), (wx1, gy1 + 30), (wx0, gy1 + 30)], 0)
    im.paste(P.vgrad(im.size, "#3A4C86", "#2F3F70"), (0, 0), bore)
    for ex in (wx0, wx1 - 6 * F.u):
        fill(im, P.poly_mask(im.size, [(ex, gy0 - 40 * F.u), (ex + 6 * F.u, gy0 - 40 * F.u), (ex + 6 * F.u, gy1 + 30),
                                       (ex, gy1 + 30)], 0), "#E9EEF2")
    # the well head on the surface: a winding frame
    hx = (wx0 + wx1) / 2
    for dx in (-1, 1):
        stone(im, [(hx + dx * cw * .45 - 4 * F.u, gy0 - 40 * F.u), (hx + dx * cw * .45 + 4 * F.u, gy0 - 40 * F.u),
                   (hx + dx * cw * .45 + 4 * F.u, gy0 - 100 * F.u), (hx + dx * cw * .45 - 4 * F.u, gy0 - 100 * F.u)],
              3 * F.u, "chalk", "lilac", r=2 * F.u)
    stone(im, [(hx - cw * .5, gy0 - 104 * F.u), (hx + cw * .5, gy0 - 104 * F.u), (hx + cw * .5, gy0 - 96 * F.u),
               (hx - cw * .5, gy0 - 96 * F.u)], 3 * F.u, "chalk", "lilac", r=2 * F.u)
    hs = ch * 1.05
    htop = gy0 + ch * .05
    chain(im, F, hx, gy0 - 96 * F.u, htop, 4 * F.u)
    house(im, F, hx, htop, hs)
    # the throat: the Great Tor's hand of stone filling the bottom row's middle cell
    tx, ty = gx0 + 4 * cw + cw / 2, gy0 + 5 * ch + ch * .55
    hand_pts = [(tx - cw * .55, ty + ch * .45), (tx - cw * .5, ty - ch * .05), (tx - cw * .34, ty - ch * .3),
                (tx - cw * .1, ty - ch * .42), (tx + cw * .22, ty - ch * .36), (tx + cw * .48, ty - ch * .1),
                (tx + cw * .55, ty + ch * .45)]
    stone(im, hand_pts, 6 * F.u, "#4F6EA0", "#33497F", r=18 * F.u, shadow="indigo", shadow_a=.3)
    for k in range(4):
        fx = tx - cw * .3 + k * cw * .2
        stone(im, P.ellipse_pts(fx, ty - ch * .32, cw * .09, ch * .12, 20), 3 * F.u, "#5F7FAE", "#33497F",
              shadow=None)
    P.plaque(im, tx, ty + ch * .3, cw * 1.05, 24 * F.u, "The Throat", "lilac_l", size=12 * F.u)
    # depth bands at the right edge: where the spine's scenes play
    for r, label in ((0, "the top"), (2, "midpoint"), (4, "late"), (5, "the throat")):
        P.plaque(im, gx1 - 52 * F.u, gy0 + r * ch + 16 * F.u, 88 * F.u, 22 * F.u, label, "chalk", size=11 * F.u)
    # Wren, at the end of her tunnel
    spr = sprite("char.wren.idle")
    box = P.place_figure(im, spr, (gx0 + 5 * cw + cw / 2, gy0 + 3 * ch + ch - 14 * F.u), ch * .78)
    placements[f"run.fell.{w}x{h}"] = [{"name": "char.wren.idle", "box": [round(v / SS) for v in box]}]
    # the kit, on a chalk panel
    im.paste(P.vgrad((int(side), F.H), "#E4E0EE", "#CFC9DE"), (0, 0))
    x = side / 2
    P.plaque(im, x, 40 * F.u, side * .84, 40 * F.u, "Act One  ·  The Fell", "chalk", size=16 * F.u)
    P.plaque(im, x, 100 * F.u, side * .76, 40 * F.u, "Wren  34 / 40", "chalk", bar=(34 / 40, "coral"), size=14 * F.u)
    text(im, (x, 150 * F.u), "the pack", 15 * F.u, "slate_d")
    items = [("slate", 4), ("quartz", 2), ("lampstone", 1), ("bluesilver", 3), ("bread", 2), ("coin", 14)]
    for i, (k, n) in enumerate(items):
        ix = side * (.25 + .5 * (i % 2))
        iy = 190 * F.u + (i // 2) * 62 * F.u
        P.icon(im, k, ix - 12 * F.u, iy, 40 * F.u)
        text(im, (ix + 22 * F.u, iy), str(n), 18 * F.u, "indigo", anchor="lm")
    text(im, (x, 395 * F.u), "keepsakes", 15 * F.u, "slate_d")
    for i, name in enumerate(("relic.bell", "relic.lamp")):
        P.place_figure(im, sprite(name), (side * (.3 + .4 * i), 470 * F.u), 60 * F.u, shadow=True)
    text(im, (x, 520 * F.u), "deck  12", 15 * F.u, "slate_d")
    b = card_back(F, .5)
    im.alpha_composite(b, (int(x - b.width / 2), int(540 * F.u)))
    return P.finish(im, w, h)


# ---- the home -----------------------------------------------------------------------------------------------------

def well_wall(im, F, x0, x1, seed):
    """One side of the well's bore in section: every floor a band of rounded stones."""
    rnd = random.Random(seed)
    for k, (top_c, side_c) in enumerate(STRATA):
        y0, y1 = F.H * k / 7, F.H * (k + 1) / 7
        n = 3
        for i in range(n):
            a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
            j = lambda: rnd.uniform(-6, 6) * F.u  # noqa: E731
            stone(im, [(a + 4 * F.u + j(), y0 + 4 * F.u + j()), (b - 4 * F.u + j(), y0 + 4 * F.u + j()),
                       (b - 4 * F.u + j(), y1 - 10 * F.u), (a + 4 * F.u + j(), y1 - 10 * F.u)], 8 * F.u, top_c, side_c,
                  r=14 * F.u, shadow="indigo", shadow_a=.2, grain=("white", 3))


def home(w, h, placements):
    F = Frame(w, h)
    im = P.canvas(w, h, "night")
    wall = F.W * (.2 if w / h > 1.45 else .17)
    # the bore's back wall, and the well's mouth far up with the green-lit sky in it
    im.paste(P.vgrad((F.W, F.H), "#3D5394", "#2F4274"), (0, 0))
    for k in range(7):
        y = F.H * (k + .5) / 7
        ImageDraw.Draw(im).line((wall, y, F.W - wall, y + 6 * F.u), fill=rgb("#4A62A0"), width=int(3 * F.u))
    mouth = Image.new("L", im.size, 0)
    ImageDraw.Draw(mouth).ellipse((F.W * .38, -F.H * .08, F.W * .62, F.H * .07), fill=255)
    fill(im, mouth, "#4F78B8")
    shade(im, mouth, "#6FE3A8", .55, blur=14 * F.u)
    well_wall(im, F, -10, wall, 3)
    well_wall(im, F, F.W - wall, F.W + 10, 5)
    for edge in (wall, F.W - wall):
        fill(im, P.poly_mask(im.size, [(edge - 4 * F.u, 0), (edge + 4 * F.u, 0), (edge + 4 * F.u, F.H),
                                       (edge - 4 * F.u, F.H)], 0), "#E9EEF2")
    # the house, its front opened like a carved toy house
    cx, top = F.W * .5, F.H * .1
    s = F.H * .66
    wd = min(s * 1.2, (F.W - 2 * wall) * .84)
    chain(im, F, cx, 0, top + s * .02, 5 * F.u)
    eave = top + s * .3
    roof = [(cx - wd * .6, eave + s * .03), (cx, top), (cx + wd * .6, eave + s * .03)]
    stone(im, roof, s * .05, "slate", "slate_d", r=8 * F.u)
    d = ImageDraw.Draw(im)
    for row in range(4):
        y = top + s * (.08 + row * .055)
        half = (y - top) / (eave - top) * wd * .6
        n = max(2, int(half * 2 / (s * .07)))
        for k in range(n):
            xx = cx - half + (k + .5) * half * 2 / n
            d.chord((xx - s * .034, y - s * .03, xx + s * .034, y + s * .03), 0, 180, fill=rgb("#5B76A0"))
    shell = [(cx - wd / 2, eave), (cx + wd / 2, eave), (cx + wd / 2, top + s * .98), (cx - wd / 2, top + s * .98)]
    stone(im, shell, s * .04, "seaglass", "seaglass_d", r=8 * F.u)
    inner = [(cx - wd / 2 + 16 * F.u, eave + 14 * F.u), (cx + wd / 2 - 16 * F.u, eave + 14 * F.u),
             (cx + wd / 2 - 16 * F.u, top + s * .9), (cx - wd / 2 + 16 * F.u, top + s * .9)]
    im.paste(P.vgrad((F.W, F.H), "#EAF3F0", "#C6DED7"), (0, 0), P.poly_mask(im.size, inner, 6 * F.u))
    nb = 11
    for k in range(1, nb):  # boards on the back wall
        x = inner[0][0] + k * (inner[1][0] - inner[0][0]) / nb
        d.line((x, inner[0][1] + 2 * F.u, x, inner[2][1]), fill=rgb("#BFD9D1"), width=int(2 * F.u))
    fy = top + s * .86
    stone(im, [(inner[0][0], fy), (inner[1][0], fy), (inner[1][0], top + s * .9), (inner[0][0], top + s * .9)], 6 * F.u,
          "lilac_l", "lilac_d", r=3 * F.u, shadow=None)
    # the bunk, left, with a window above it lit by the splinter
    bx0, bx1 = inner[0][0] + 14 * F.u, inner[0][0] + wd * .25
    stone(im, [(bx0, fy - s * .1), (bx1, fy - s * .1), (bx1, fy - s * .03), (bx0, fy - s * .03)], 10 * F.u, "lilac",
          "lilac_d", r=6 * F.u)
    stone(im, [(bx0 + 4 * F.u, fy - s * .13), (bx0 + wd * .06, fy - s * .13), (bx0 + wd * .06, fy - s * .095),
               (bx0 + 4 * F.u, fy - s * .095)], 5 * F.u, "chalk", "lilac", r=6 * F.u, shadow=None)
    win = P.poly_mask(im.size, [(bx0 + wd * .04, eave + s * .1), (bx1 - wd * .02, eave + s * .1),
                                (bx1 - wd * .02, eave + s * .28), (bx0 + wd * .04, eave + s * .28)], 8 * F.u)
    fill(im, win, "#4F78B8")
    shade(im, win, "#6FE3A8", .3, blur=6 * F.u)
    # Keld's forge: a slate hearth whose arch holds the splinter's white heat (no flame), and an anvil
    hx = cx + wd * .02
    arch = [(hx - s * .12, fy), (hx - s * .12, fy - s * .3), (hx + s * .12, fy - s * .3), (hx + s * .12, fy)]
    stone(im, arch, 8 * F.u, "slate", "slate_d", r=10 * F.u)
    g = Image.new("L", im.size, 0)
    ImageDraw.Draw(g).rounded_rectangle((hx - s * .07, fy - s * .22, hx + s * .07, fy - s * .02), radius=s * .06,
                                        fill=255)
    fill(im, g, "#FDFBF0")
    glow = g.filter(ImageFilter.MaxFilter(int(9 * F.u) | 1))
    shade(im, glow, "sun", .55, blur=22 * F.u)
    fill(im, g.point(lambda v: v // 2), "white")
    ax = hx + s * .19
    stone(im, [(ax - s * .08, fy - s * .1), (ax + s * .1, fy - s * .1), (ax + s * .06, fy - s * .07),
               (ax + s * .03, fy - s * .07), (ax + s * .03, fy), (ax - s * .03, fy), (ax - s * .03, fy - s * .07),
               (ax - s * .06, fy - s * .07)], 5 * F.u, "slate_l", "slate_d", r=3 * F.u)
    # the larder (raised this act): a slate-lined cold store on the right wall, bread on its shelf
    lx0, lx1 = inner[1][0] - wd * .17, inner[1][0] - 10 * F.u
    stone(im, [(lx0, fy - s * .4), (lx1, fy - s * .4), (lx1, fy - 4 * F.u), (lx0, fy - 4 * F.u)], 8 * F.u, "slate_l",
          "slate", r=6 * F.u)
    for k in range(3):
        y = fy - s * (.3 - k * .1)
        d.line((lx0 + 4 * F.u, y, lx1 - 4 * F.u, y), fill=rgb("slate"), width=int(3 * F.u))
    P.icon(im, "bread", (lx0 + lx1) / 2, fy - s * .34, 28 * F.u)
    P.icon(im, "bread", (lx0 + lx1) / 2, fy - s * .24, 28 * F.u)
    # Keld at her forge, Wren home from the tunnels
    P.place_figure(im, sprite("char.keld.idle"), (hx + s * .36, fy + 2 * F.u), s * .4, flip=True)
    box_w = P.place_figure(im, sprite("char.wren.idle"), (cx - wd * .2, fy + 2 * F.u), s * .38)
    placements[f"home.{w}x{h}"] = [{"name": "char.wren.idle", "box": [round(v / SS) for v in box_w]}]
    # the services: painted tokens along the bottom
    services = [("Rest", "bread"), ("Forge", "pick"), ("Raise", "lampstone"), ("Trade", "coin"), ("Deck", None)]
    n = len(services)
    for i, (label, ic) in enumerate(services):
        x = F.W / 2 + (i - (n - 1) / 2) * 132 * F.u
        y = F.H - 64 * F.u
        stone(im, P.ellipse_pts(x, y - 8 * F.u, 50 * F.u, 38 * F.u, 40), 9 * F.u, "chalk", "lilac_d", r=4 * F.u)
        if ic:
            P.icon(im, ic, x, y - 18 * F.u, 32 * F.u)
        else:
            b = card_back(F, .2)
            im.alpha_composite(b, (int(x - b.width / 2), int(y - 18 * F.u - b.height / 2)))
        text(im, (x, y + 15 * F.u), label, 15 * F.u, "indigo")
    # left: what can be raised on the house, one already standing; right: Wren, and the bell to go down
    P.plaque(im, wall / 2, 40 * F.u, wall * .9, 36 * F.u, "The Hanging House", "chalk", size=14 * F.u)
    panel = [(wall * .1, 80 * F.u), (wall * .9, 80 * F.u), (wall * .9, 400 * F.u), (wall * .1, 400 * F.u)]
    stone(im, panel, 6 * F.u, "#E4E0EE", "lilac_d", r=12 * F.u)
    text(im, (wall / 2, 100 * F.u), "raise one thing", 13 * F.u, "slate_d")
    for i, (label, ic, done) in enumerate((("larder", "bread", True), ("lantern", "lampstone", False),
                                           ("workbench", "whetstone", False), ("shelves", "coin", False))):
        y = 150 * F.u + i * 66 * F.u
        stone(im, P.ellipse_pts(wall * .3, y, 26 * F.u, 22 * F.u, 32), 5 * F.u, "seaglass_l" if done else "chalk",
              "seaglass_d" if done else "lilac_d", r=3 * F.u)
        P.icon(im, ic, wall * .3, y - 2 * F.u, 24 * F.u)
        text(im, (wall * .48, y), label + (" ✓" if done else ""), 13 * F.u, "indigo", anchor="lm")
    P.plaque(im, F.W - wall / 2, 40 * F.u, wall * .84, 36 * F.u, "Wren  34 / 40", "chalk", bar=(34 / 40, "coral"),
             size=12 * F.u)
    bell(im, F, F.W - wall * .62, 170 * F.u, 100 * F.u, label="Down")
    return P.finish(im, w, h)


def main():
    OUT.mkdir(exist_ok=True)
    placements = {}
    only = set(sys.argv[1:])
    for w, h in SIZES:
        jobs = [(f"fight.{p}", lambda p=p: fight(p, w, h, placements)) for p in ("fell", "salt", "hall")]
        jobs += [("run.fell", lambda: run_layer(w, h, placements)), ("home", lambda: home(w, h, placements))]
        for name, fn in jobs:
            if only and name not in only:
                continue
            fn().save(OUT / f"{name}.{w}x{h}.png")
            print(name, w, h, flush=True)
    for name, im in PLATES.items():
        im.save(OUT / f"{name}.png")
    (OUT / "placements.json").write_text(json.dumps(placements, indent=1) + "\n")


if __name__ == "__main__":
    main()
