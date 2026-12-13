"""Style draft-1: the run between fights, the zine's double page for Act 1 (story 6.1, B5.27-run-page), drawn in code.

The zine is a worn paper thing held in a cold light, drawn in many inks by many skaters, with Scuff's own pen on top:

  where she is      a small drawing of Scuff on her board, in her lemon pen, at the stop she is on
  the way taken     her pen line, solid, lemon over ink, behind her
  the ways open     the old skaters' dotted pencil, every road and every stop of the act on the page from the start
  the ways shut     a road she can no longer take is scribbled over; a road a party closed has BUST across it; a spot
                    the lord lifted is a square hole in the page with a chain drawn up from it
  each stop         by its kind: a fight by its spot's shape and its party's face, a hard fight the same, bigger and
                    ringed twice, a stash an X, a rest a sleeping bag with DON'T on the wall, a shop a wheel, the boss
                    drawn big at the far edge
  the key           along the bottom margin, in the game's plain words

Every stop, road and name is a stand-in drawn from the story's Act 1 page (synthesis 7.1); the map's real shape is
the engine's. The rows run left to right, 0 (the shop) to 12 (the boss).
"""
import math
import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from kit import (HAZE, HAZE_DEEP, INK_BLUE, LEMON, PAPER, PAPER_SHADE, PENCIL, crop_alpha, final, font, glow, mix, scaled,
                 text, vgrad)

# id: (row, lane 0..1, kind, party, spot, name)
STOPS = {
    "start": (0, .5, "start", None, None, "Wheels's shop"),
    "f1a": (1, .2, "fight", "levy", "stairs", "Boots on the Stair"),
    "f1b": (1, .5, "fight", "wrights", "stairs", "Wrights at the Bottom"),
    "f1c": (1, .8, "fight", "sisters", "stairs", "The Morning Bell"),
    "home": (1.6, .5, "home", None, None, "The Stash"),
    "p2a": (2.6, .18, "fight", "levy", "ledges", "Pressed Men"),
    "p2b": (2.6, .5, "fight", "sisters", "stairs", "The Holy Stair"),
    "p2c": (2.6, .82, "fight", "wrights", "rail", "The Wrights' Shrine"),
    "p3a": (3.6, .3, "fight", "provosts", "ramp", "Wanted"),
    "p3b": (3.6, .62, "fight", "sisters", "stairs", "Sisters on the Stair"),
    "p3c": (3.6, .88, "rest", None, None, "Rest"),
    "p4a": (4.6, .18, "fight", "levy", "ramp", "The Bell Tower"),
    "p4b": (4.6, .5, "hard", "provosts", "ledges", "The Provost"),
    "p4c": (4.6, .82, "shop", None, None, "Shop"),
    "p5a": (5.6, .3, "hard", "wrights", "rail", "The Walking Cathedral"),
    "p5b": (5.6, .7, "hard", "unbending", "stairs", "The Unbending"),
    "mid": (6.6, .5, "lift", None, None, "The Lift"),
    "p7a": (7.6, .22, "fight", "levy", "rail", "Pressed Men Again"),
    "p7b": (7.6, .55, "fight", "attendants", "floor", "The Nave"),
    "p7c": (7.6, .85, "rest", None, None, "Rest"),
    "p8a": (8.6, .35, "lifted", "attendants", "rail", "Spoken For"),
    "p8b": (8.6, .72, "fight", "unbending", "gap", "The Closed Bridge"),
    "p9a": (9.4, .3, "stash", None, None, "Stash"),
    "p9b": (9.4, .7, "shop", None, None, "Shop"),
    "late": (10.2, .5, "gate", None, None, "The Gate"),
    "r11a": (11.0, .25, "rest", None, None, "Rest"),
    "r11b": (11.0, .5, "rest", None, None, "Rest"),
    "r11c": (11.0, .75, "rest", None, None, "Rest"),
    "boss": (12.2, .5, "boss", None, None, "The Pay Wagon"),
}
ROADS = [
    ("start", "f1a"), ("start", "f1b"), ("start", "f1c"), ("f1a", "home"), ("f1b", "home"), ("f1c", "home"),
    ("home", "p2a"), ("home", "p2b"), ("home", "p2c"),
    ("p2a", "p3a"), ("p2b", "p3a"), ("p2b", "p3b"), ("p2c", "p3b"), ("p2c", "p3c"),
    ("p3a", "p4a"), ("p3a", "p4b"), ("p3b", "p4b"), ("p3c", "p4c"),
    ("p4a", "p5a"), ("p4b", "p5a"), ("p4b", "p5b"), ("p4c", "p5b"),
    ("p5a", "mid"), ("p5b", "mid"),
    ("mid", "p7a"), ("mid", "p7b"), ("mid", "p7c"),
    ("p7a", "p8a"), ("p7b", "p8a"), ("p7b", "p8b"), ("p7c", "p8b"),
    ("p8a", "p9a"), ("p8b", "p9a"), ("p8b", "p9b"),
    ("p9a", "late"), ("p9b", "late"),
    ("late", "r11a"), ("late", "r11b"), ("late", "r11c"), ("r11a", "boss"), ("r11b", "boss"), ("r11c", "boss"),
]
TAKEN = ["start", "f1a", "home", "p2a", "p3a"]          # her pen line, behind her
HERE_AT = "p3a"
BUST = {("p5b", "mid")}                                   # a road the Unbending have closed


def reachable(frm):
    seen, todo = {frm}, [frm]
    while todo:
        a = todo.pop()
        for x, y in ROADS:
            if x == a and y not in seen:
                seen.add(y)
                todo.append(y)
    return seen


# Every road out of a stop she can no longer reach is shut, and scribbled over; the rest are open.
SHUT = {(a, b) for a, b in ROADS if a not in reachable(HERE_AT)} - set(zip(TAKEN, TAKEN[1:]))


class Page:
    def __init__(self, im, box, k):
        self.im, self.k = im, k
        self.d = ImageDraw.Draw(im)
        bx, by, bw, bh = box
        self.x0, self.y0 = bx + .035 * bw, by + .115 * bh
        self.x1, self.y1 = bx + .965 * bw, by + .975 * bh
        self.mx0, self.mx1 = self.x0 + .05 * (self.x1 - self.x0), self.x1 - .045 * (self.x1 - self.x0)
        self.my0, self.my1 = self.y0 + .14 * (self.y1 - self.y0), self.y1 - .16 * (self.y1 - self.y0)

    def at(self, sid):
        row, lane = STOPS[sid][:2]
        return (self.mx0 + (self.mx1 - self.mx0) * row / 13.0, self.my0 + (self.my1 - self.my0) * lane)

    @property
    def w(self):
        return max(1, round(2.2 * self.k))


def paper(im, pg):
    """The open double page: pale paper in a cold light from the upper left, a darker gutter, worn edges."""
    d = ImageDraw.Draw(im)
    k = pg.k
    x0, y0, x1, y1 = pg.x0, pg.y0, pg.x1, pg.y1
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).rounded_rectangle([x0 + 10 * k, y0 + 14 * k, x1 + 10 * k, y1 + 14 * k], radius=10 * k, fill=255)
    glow(im, sh, HAZE_DEEP, .8, 14 * k)
    W, H = round(x1 - x0), round(y1 - y0)
    sheet = vgrad((W, H), [(0, mix(PAPER, (255, 255, 255), .25)), (1, mix(PAPER, PAPER_SHADE, .35))])
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, W - 1, H - 1], radius=round(10 * k), fill=255)
    im.paste(sheet, (round(x0), round(y0)), m)
    page = Image.new("L", im.size, 0)
    page.paste(m, (round(x0), round(y0)))
    gx = (x0 + x1) / 2
    gm = Image.new("L", im.size, 0)
    ImageDraw.Draw(gm).rectangle([gx - 26 * k, y0, gx + 26 * k, y1], fill=255)
    gm = ImageChops.multiply(gm.filter(ImageFilter.GaussianBlur(16 * k)), page)
    glow(im, gm, PAPER_SHADE, .9, 0)
    d.line([(gx, y0 + 4 * k), (gx, y1 - 4 * k)], fill=mix(PAPER_SHADE, INK_BLUE, .25), width=max(1, round(1.5 * k)))
    # the cold light's pool, upper left
    lm = Image.new("L", im.size, 0)
    ImageDraw.Draw(lm).ellipse([x0 - .1 * W, y0 - .4 * H, x0 + .55 * W, y0 + .55 * H], fill=255)
    lm = ImageChops.multiply(lm.filter(ImageFilter.GaussianBlur(80 * k)), page)
    glow(im, lm, (246, 251, 255), .35, 0)


def dotted(d, a, b, k, colour=PENCIL):
    n = max(2, int(math.dist(a, b) / (11 * k)))
    for i in range(n):
        t0, t1 = i / n, (i + .45) / n
        d.line([(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0), (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)],
               fill=colour, width=max(1, round(2 * k)))


def scribble(d, a, b, k, rnd):
    """A road scribbled over: a tight zigzag of ink along it."""
    n = max(4, int(math.dist(a, b) / (9 * k)))
    nx, ny = (b[1] - a[1]), -(b[0] - a[0])
    ln = math.hypot(nx, ny) or 1
    nx, ny = nx / ln, ny / ln
    pts = []
    for i in range(n + 1):
        t = i / n
        o = (3.5 if i % 2 else -3.5) * k * (0.7 + 0.6 * rnd.random())
        pts.append((a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o))
    d.line(pts, fill=mix(PENCIL, PAPER, .2), width=max(1, round(1.5 * k)))


def spot(d, kind, x, y, s, k):
    """A spot's shape, in ink: stairs, rail, ledges, bowl, ramp, gap, floor."""
    w = max(2, round(2.6 * k))
    c = INK_BLUE
    if kind == "stairs":
        pts = [(x - s, y + s * .7)]
        for i in range(4):
            px, py = pts[-1]
            pts += [(px, py - s * .35), (px + s * .5, py - s * .35)]
        d.line(pts, fill=c, width=w, joint="curve")
    elif kind == "rail":
        d.line([(x - s, y - s * .1), (x + s, y - s * .6)], fill=c, width=w)
        for t in (.15, .85):
            px, py = x - s + 2 * s * t, y - s * .1 - s * .5 * t
            d.line([(px, py), (px, y + s * .6)], fill=c, width=w)
    elif kind == "ledges":
        d.rectangle([x - s, y - s * .1, x + s * .2, y + s * .6], outline=c, width=w)
        d.rectangle([x + s * .2, y - s * .5, x + s, y + s * .6], outline=c, width=w)
    elif kind == "bowl":
        d.arc([x - s, y - s * 1.2, x + s, y + s * .6], 0, 180, fill=c, width=w)
    elif kind == "ramp":
        d.arc([x - s * 1.6, y - s * 1.6, x + s * .4, y + s * .6], 0, 90, fill=c, width=w)
        d.line([(x - s, y + s * .6), (x + s * .4, y + s * .6)], fill=c, width=w)
    elif kind == "gap":
        d.rectangle([x - s, y - s * .2, x - s * .3, y + s * .6], outline=c, width=w)
        d.rectangle([x + s * .3, y - s * .2, x + s, y + s * .6], outline=c, width=w)
        d.line([(x - s * .2, y - s * .45), (x + s * .2, y - s * .65)], fill=c, width=w)
    elif kind == "floor":
        d.line([(x - s, y + s * .4), (x + s, y + s * .4)], fill=c, width=w)
        for t in (-.5, 0, .5):
            d.line([(x + s * t - s * .12, y + s * .1), (x + s * t + s * .12, y - s * .2)], fill=c, width=max(1, w - 1))


def face(d, party, x, y, r, k):
    """A party's face in a small inked ring, as a skater would draw it in the margin."""
    w = max(1, round(2 * k))
    c = INK_BLUE
    d.ellipse([x - r, y - r, x + r, y + r], fill=PAPER, outline=c, width=w)
    if party == "levy":  # a too-big helmet over two eyes
        d.chord([x - r * .8, y - r * .75, x + r * .8, y + r * .45], 180, 360, fill=c)
        d.line([(x - r * .9, y - r * .15), (x + r * .9, y - r * .15)], fill=c, width=w)
        for ex in (-.3, .3):
            d.ellipse([x + r * ex - r * .1, y + r * .15, x + r * ex + r * .1, y + r * .35], fill=c)
    elif party == "wrights":  # a hood with a wheel on its brow
        d.polygon([(x, y - r * .85), (x + r * .7, y + r * .6), (x - r * .7, y + r * .6)], outline=c, width=w)
        d.ellipse([x - r * .22, y - r * .2, x + r * .22, y + r * .24], outline=c, width=w)
    elif party == "sisters":  # a tall starched headdress
        d.polygon([(x - r * .25, y + r * .1), (x - r * .75, y - r * .8), (x + r * .75, y - r * .8), (x + r * .25, y + r * .1)], outline=c, width=w)
        d.ellipse([x - r * .25, y + r * .05, x + r * .25, y + r * .55], outline=c, width=w)
    elif party == "provosts":  # a peaked cap
        d.chord([x - r * .65, y - r * .7, x + r * .65, y + r * .1], 180, 360, fill=c)
        d.line([(x - r * .2, y - r * .3), (x + r * .85, y - r * .2)], fill=c, width=w + 1)
        d.ellipse([x - r * .3, y, x + r * .3, y + r * .6], outline=c, width=w)
    elif party == "unbending":  # a door-shaped helm with one slit
        d.rounded_rectangle([x - r * .45, y - r * .8, x + r * .45, y + r * .75], radius=r * .45, outline=c, width=w)
        d.line([(x - r * .3, y - r * .05), (x + r * .3, y - r * .05)], fill=c, width=w + 1)
    elif party == "attendants":  # a long skull in a peaked cap
        d.ellipse([x - r * .38, y - r * .45, x + r * .38, y + r * .8], outline=c, width=w)
        d.chord([x - r * .55, y - r * .9, x + r * .55, y - r * .1], 180, 360, fill=c)
        for ex in (-.16, .16):
            d.ellipse([x + r * ex - r * .1, y + r * .05, x + r * ex + r * .1, y + r * .3], fill=c)


def sleeping_bag(d, x, y, s, k, rnd):
    w = max(2, round(2.4 * k))
    d.rounded_rectangle([x - s, y - s * .35, x + s, y + s * .35], radius=s * .35, outline=INK_BLUE, width=w)
    d.ellipse([x - s * .95, y - s * .25, x - s * .45, y + s * .25], outline=INK_BLUE, width=w)
    dont(d, x + s * .2, y - s * 1.05, s * .55, k, rnd, blot=False)


def dont(d, x, y, size, k, rnd, blot=True):
    """The zine's warning: a blot of ink with DON'T written over it, in a different hand each time."""
    face_ = rnd.choice(["hand", "title", "bold"])
    f = font(size * (1.0 if face_ == "hand" else 1.1), face_)
    if blot:
        rx = max(size * 1.3, d.textlength("DON'T", font=f) * .64)
        pts = []
        for i in range(14):
            a = i / 14 * math.tau
            r = 0.85 + 0.3 * rnd.random()
            pts.append((x + math.cos(a) * r * rx, y + math.sin(a) * r * size * .85))
        d.polygon(pts, fill=mix(INK_BLUE, (40, 40, 60), .3))
        for _ in range(3):
            a, r = rnd.random() * math.tau, size * (1.4 + .5 * rnd.random())
            rr = size * .12
            d.ellipse([x + math.cos(a) * r - rr, y + math.sin(a) * r * .7 - rr, x + math.cos(a) * r + rr, y + math.sin(a) * r * .7 + rr], fill=INK_BLUE)
    text(d, (x, y), "DON'T", f, PAPER if blot else INK_BLUE, "mm")


def wheel_mark(d, x, y, s, k):
    w = max(2, round(2.4 * k))
    d.ellipse([x - s, y - s, x + s, y + s], outline=INK_BLUE, width=w)
    d.ellipse([x - s * .4, y - s * .4, x + s * .4, y + s * .4], outline=INK_BLUE, width=w)


def gate(d, x, y, s, k):
    w = max(2, round(2.6 * k))
    d.rectangle([x - s, y - s * .9, x - s * .55, y + s * .8], outline=INK_BLUE, width=w)
    d.rectangle([x + s * .55, y - s * .9, x + s, y + s * .8], outline=INK_BLUE, width=w)
    d.arc([x - s * .55, y - s * .9, x + s * .55, y + s * .2], 180, 360, fill=INK_BLUE, width=w)
    for t in (-.3, 0, .3):  # helmets in it
        d.chord([x + s * t - s * .14, y + s * .3, x + s * t + s * .14, y + s * .6], 180, 360, fill=INK_BLUE)


def pay_wagon(d, x, y, s, k):
    """The boss drawn big: a strongbox on tracks with a cannon on top, as whoever saw it drew it."""
    w = max(2, round(3 * k))
    d.rounded_rectangle([x - s * 1.2, y + s * .35, x + s * 1.2, y + s * .85], radius=s * .25, outline=INK_BLUE, width=w)
    for t in (-.85, -.3, .3, .85):
        d.ellipse([x + s * t - s * .17, y + s * .43, x + s * t + s * .17, y + s * .77], outline=INK_BLUE, width=w)
    d.rectangle([x - s, y - s * .45, x + s, y + s * .35], outline=INK_BLUE, width=w)
    d.rectangle([x - s * .25, y - s * .2, x + s * .25, y + s * .12], outline=INK_BLUE, width=w)
    d.ellipse([x - s * .08, y - s * .1, x + s * .08, y + s * .04], fill=INK_BLUE)
    d.rectangle([x - s * .45, y - s * .78, x + s * .25, y - s * .45], outline=INK_BLUE, width=w)
    d.line([(x + s * .2, y - s * .62), (x + s * 1.25, y - s * .9)], fill=INK_BLUE, width=w * 2)


def scuff_mark(im, x, y, h, k):
    """Scuff where she is: her idle drawn small in her own lemon pen, an ink line round it."""
    sp = crop_alpha(final("char.player.idle"))
    sp = scaled(sp, h / sp.height)
    a = sp.getchannel("A").point(lambda v: 255 if v > 120 else 0)
    out = a.filter(ImageFilter.MaxFilter(max(3, round(3 * k) | 1)))
    ink = Image.new("RGB", sp.size, INK_BLUE)
    fill = Image.new("RGB", sp.size, LEMON)
    px, py = round(x - sp.width / 2), round(y - sp.height)
    im.paste(ink, (px, py), out)
    im.paste(fill, (px, py), a.filter(ImageFilter.MinFilter(3)))
    # a few ink strokes for her coat's edge and her board, so she is a drawing and not a blot
    d = ImageDraw.Draw(im)
    d.line([(px + sp.width * .1, py + sp.height * .97), (px + sp.width * .9, py + sp.height * .97)], fill=INK_BLUE, width=max(2, round(2.5 * k)))


def draw(W, H, box, k, top_furniture):
    im = Image.new("RGB", (W, H))
    im.paste(vgrad((W, H), [(0, HAZE), (1, HAZE_DEEP)]), (0, 0))
    pg = Page(im, box, k)
    paper(im, pg)
    d = ImageDraw.Draw(im)
    rnd = random.Random(7)
    # the page's title and the act, in two hands
    text(d, (pg.x0 + 34 * k, pg.y0 + 30 * k), "HOLY GROUND", font(40 * k, "title"), INK_BLUE, "lm")
    # the roads: open in dotted pencil, shut scribbled, busted, taken in her pen
    taken = set(zip(TAKEN, TAKEN[1:]))
    busts = []
    for a, b in ROADS:
        pa, pb = pg.at(a), pg.at(b)
        if (a, b) in taken:
            continue
        if (a, b) in SHUT:
            dotted(d, pa, pb, k, mix(PENCIL, PAPER, .45))
            scribble(d, pa, pb, k, rnd)
        else:
            dotted(d, pa, pb, k)
        if (a, b) in BUST:
            busts.append((pa, pb))
    for a, b in taken:
        pa, pb = pg.at(a), pg.at(b)
        d.line([pa, pb], fill=LEMON, width=max(4, round(9 * k)))
        d.line([pa, pb], fill=INK_BLUE, width=max(1, round(2 * k)))
    # the stops
    s = 15 * k
    for sid, (row, lane, kind, party, spt, name) in STOPS.items():
        x, y = pg.at(sid)
        if kind in ("fight", "hard"):
            big = 1.25 if kind == "hard" else 1.0
            spot(d, spt, x, y, s * big, k)
            face(d, party, x + s * 1.25 * big, y - s * 1.05 * big, s * .62 * big, k)
            if kind == "hard":
                for r in (1.75, 2.02):
                    d.ellipse([x - s * r, y - s * r, x + s * r, y + s * r], outline=INK_BLUE, width=max(1, round(2 * k)))
        elif kind == "lifted":  # a square hole in the page, a chain drawn up from it
            hs = s * 1.3
            d.rectangle([x - hs, y - hs, x + hs, y + hs], fill=mix(HAZE_DEEP, HAZE, .3))
            d.line([(x - hs, y + hs), (x + hs, y + hs)], fill=mix(PAPER_SHADE, INK_BLUE, .5), width=max(1, round(3 * k)))
            for i in range(5):
                cy = y - hs - (i + .5) * 9 * k
                d.ellipse([x - 4 * k, cy - 5 * k, x + 4 * k, cy + 5 * k], outline=INK_BLUE, width=max(1, round(2 * k)))
        elif kind == "lift":  # the midpoint: the square going up on its chains
            hs = s * 1.2
            d.rectangle([x - hs, y - hs * .3, x + hs, y + hs * .5], outline=INK_BLUE, width=max(2, round(2.6 * k)))
            for cx in (x - hs * .8, x + hs * .8):
                d.line([(cx, y - hs * .3), (cx + (x - cx) * .3, y - hs * 2.2)], fill=INK_BLUE, width=max(1, round(2 * k)))
        elif kind == "stash":
            d.line([(x - s * .8, y - s * .8), (x + s * .8, y + s * .8)], fill=INK_BLUE, width=max(3, round(4 * k)))
            d.line([(x - s * .8, y + s * .8), (x + s * .8, y - s * .8)], fill=INK_BLUE, width=max(3, round(4 * k)))
        elif kind == "home":  # the stash under the rail: the rail over an X
            d.line([(x - s * 1.3, y - s * 1.1), (x + s * 1.3, y - s * .5)], fill=INK_BLUE, width=max(2, round(3 * k)))
            d.line([(x - s * .6, y - s * .2), (x + s * .6, y + s * .9)], fill=INK_BLUE, width=max(3, round(4 * k)))
            d.line([(x - s * .6, y + s * .9), (x + s * .6, y - s * .2)], fill=INK_BLUE, width=max(3, round(4 * k)))
        elif kind == "rest":
            sleeping_bag(d, x, y, s * 1.05, k, rnd)
        elif kind == "shop":
            wheel_mark(d, x, y, s * .85, k)
        elif kind == "gate":
            gate(d, x, y, s * 1.3, k)
        elif kind == "start":
            d.rectangle([x - s, y - s * .5, x + s, y + s * .7], outline=INK_BLUE, width=max(2, round(2.6 * k)))
            d.polygon([(x - s * 1.2, y - s * .5), (x, y - s * 1.3), (x + s * 1.2, y - s * .5)], outline=INK_BLUE, width=max(2, round(2.6 * k)))
            wheel_mark(d, x, y + s * .15, s * .35, k)
        elif kind == "boss":
            pay_wagon(d, x, y, s * 2.4, k)
    # names: the stops she chooses between next, and the boss
    nxt = [b for a, b in ROADS if a == HERE_AT]
    for sid in nxt + ["boss"]:
        x, y = pg.at(sid)
        f = font(22 * k, "hand")
        ty = y + s * (2.9 if sid == "boss" else 2.75) + 8 * k
        tw = d.textlength(STOPS[sid][5], font=f)
        d.rounded_rectangle([x - tw / 2 - 6 * k, ty - 14 * k, x + tw / 2 + 6 * k, ty + 14 * k], radius=6 * k, fill=PAPER)
        text(d, (x, ty), STOPS[sid][5], f, INK_BLUE, "mm")
    # a road a party closed: BUST across it, stamped last
    for pa, pb in busts:
        mx, my = pa[0] + (pb[0] - pa[0]) * .72, pa[1] + (pb[1] - pa[1]) * .72
        ang = math.degrees(math.atan2(-(pb[1] - pa[1]), pb[0] - pa[0]))
        lab = Image.new("RGBA", (round(90 * k), round(36 * k)), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lab)
        ld.rectangle([2, 2, lab.width - 3, lab.height - 3], fill=PAPER, outline=INK_BLUE, width=max(2, round(2.5 * k)))
        text(ld, (lab.width / 2, lab.height / 2 + k), "BUST", font(26 * k, "title"), INK_BLUE, "mm")
        lab = lab.rotate(ang, expand=True, resample=Image.BICUBIC)
        im.paste(lab, (round(mx - lab.width / 2), round(my - lab.height / 2)), lab)
    # where she is
    hx, hy = pg.at(HERE_AT)
    scuff_mark(im, hx - 2 * k, hy - s * 1.3, 58 * k, k)
    # the gods' warnings in the margins, each in another hand
    for (fx, fy, sz) in ((.3, .07, 19), (.6, .08, 17), (.88, .07, 18)):
        dont(d, pg.x0 + (pg.x1 - pg.x0) * fx, pg.y0 + (pg.y1 - pg.y0) * fy, sz * k, k, rnd)
    # the key, along the bottom margin, in the game's plain words
    ky = pg.y1 - .075 * (pg.y1 - pg.y0)
    x = pg.x0 + .05 * (pg.x1 - pg.x0)
    f = font(21 * k, "hand")
    ks = 11 * k
    items = [("Fight", "fight"), ("Hard fight", "hard"), ("Stash", "stash"), ("Rest", "rest"), ("Shop", "shop"), ("Boss", "boss")]
    for word, kind in items:
        r = 2.25 * ks if kind == "hard" else 1.3 * ks
        x += r
        if kind in ("fight", "hard"):
            spot(d, "stairs", x, ky, ks, k)
            if kind == "hard":
                for rr in (1.9, 2.25):
                    d.ellipse([x - ks * rr, ky - ks * rr, x + ks * rr, ky + ks * rr], outline=INK_BLUE, width=max(1, round(1.6 * k)))
        elif kind == "stash":
            d.line([(x - ks, ky - ks), (x + ks, ky + ks)], fill=INK_BLUE, width=max(2, round(3 * k)))
            d.line([(x - ks, ky + ks), (x + ks, ky - ks)], fill=INK_BLUE, width=max(2, round(3 * k)))
        elif kind == "rest":
            d.rounded_rectangle([x - ks * 1.1, ky - ks * .4, x + ks * 1.1, ky + ks * .4], radius=ks * .4, outline=INK_BLUE, width=max(2, round(2 * k)))
        elif kind == "shop":
            wheel_mark(d, x, ky, ks * .9, k)
        elif kind == "boss":
            d.rectangle([x - ks, ky - ks * .6, x + ks, ky + ks * .6], outline=INK_BLUE, width=max(2, round(2.4 * k)))
            d.line([(x, ky - ks * .6), (x + ks * 1.3, ky - ks * 1.2)], fill=INK_BLUE, width=max(2, round(3 * k)))
        x += r + 10 * k
        text(d, (x, ky + 2 * k), word, f, INK_BLUE, "lm")
        x += d.textlength(word, font=f) + 44 * k
    top_furniture(im, d)
    return im
