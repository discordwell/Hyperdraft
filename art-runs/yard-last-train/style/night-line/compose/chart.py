"""The run between fights (B5.27-run-page): the Devil's own chart of his line, pinned up in the cab (story 6.1), drawn
in code.

A printed railroad chart of the act's country, one sheet an act, in plum ink on bone paper with violet washes for the
ground. The line climbs the sheet from the yards at the bottom right, where the act opens, to the boss drawn and named
at the top left: the way out of Cow Hell is up, and the train heads left here as it does in every fight. Every stop
shows its kind before it is chosen, by the railroad's sign for it; every fight carries its trouble mark (Ahead,
Alongside, Aboard). The way taken is blacked with soot; the ways open are lit lamp-lemon; every switch passed shows a
raspberry disc on each line not taken, which is washed out. The engine stands where she is. The key in the corner says
each sign in the game's plain words (story 6.1's key words). The station names are story section 9's, each on its own
slip of paper clear of the line.

The act's chart here is a stand-in shaped by story 6.2 (rows 0 to 12, junctions at 6 and 10, water on row 11): A1
builds the real one.
"""
import math
import random

from PIL import Image, ImageDraw, ImageFilter

from kit import *  # noqa: F401,F403
from kit import BLUE_FIRE, ROSE_PALE, BONE, DANGER, JADE, JADE_DEEP, LEMON, LEMON_WHITE, LILAC, PANEL, PLUM_LINE, RASPBERRY, ROSE, SLATE, SLATE_MID, STEEL, VIOLET, VIOLET_DEEP, crop_alpha, final, font, glow, mix, text, vgrad
import parts

PAPER = mix(BONE, LILAC, .1)
INK = PLUM_LINE
WASH = mix(PAPER, VIOLET, .32)
WASH2 = mix(PAPER, (126, 168, 110), .6)  # the low ground, in dead-grass green
SOOT = (36, 28, 44)
SHUT = mix(PAPER, LILAC, .55)

# The stand-in act: (row, lane) -> (kind, mark). Lanes are 0 (top) to 2 (bottom); 1 is the middle.
STOPS = {
    (0, 1): ("start", None), (1, 1): ("fight", "ahead"), (2, 1): ("pickup", None),
    (3, 0): ("fight", "aboard"), (3, 1): ("unknown", None), (3, 2): ("pickup", None),
    (4, 0): ("find", None), (4, 1): ("fight", "alongside"), (4, 2): ("fight", "ahead"),
    (5, 0): ("water", None), (5, 1): ("hard", "aboard"), (5, 2): ("shop", None),
    (6, 1): ("junction", None),
    (7, 0): ("hard", "alongside"), (7, 1): ("pickup", None), (7, 2): ("unknown", None),
    (8, 0): ("fight", "aboard"), (8, 1): ("water", None), (8, 2): ("find", None),
    (9, 0): ("shop", None), (9, 1): ("fight", "ahead"), (9, 2): ("fight", "alongside"),
    (10, 1): ("junction", None), (11, 1): ("water", None), (12, 1): ("boss", None),
}
EDGES = [((0, 1), (1, 1)), ((1, 1), (2, 1)), ((2, 1), (3, 0)), ((2, 1), (3, 1)), ((2, 1), (3, 2)),
         ((3, 0), (4, 0)), ((3, 0), (4, 1)), ((3, 1), (4, 0)), ((3, 1), (4, 1)), ((3, 1), (4, 2)), ((3, 2), (4, 1)), ((3, 2), (4, 2)),
         ((4, 0), (5, 0)), ((4, 1), (5, 0)), ((4, 1), (5, 1)), ((4, 2), (5, 1)), ((4, 2), (5, 2)),
         ((5, 0), (6, 1)), ((5, 1), (6, 1)), ((5, 2), (6, 1)),
         ((6, 1), (7, 0)), ((6, 1), (7, 1)), ((6, 1), (7, 2)),
         ((7, 0), (8, 0)), ((7, 1), (8, 0)), ((7, 1), (8, 1)), ((7, 2), (8, 1)), ((7, 2), (8, 2)),
         ((8, 0), (9, 0)), ((8, 1), (9, 1)), ((8, 1), (9, 0)), ((8, 2), (9, 2)), ((8, 2), (9, 1)),
         ((9, 0), (10, 1)), ((9, 1), (10, 1)), ((9, 2), (10, 1)), ((10, 1), (11, 1)), ((11, 1), (12, 1))]
TAKEN = [(0, 1), (1, 1), (2, 1), (3, 1), (4, 1)]
HERE_AT = (4, 1)
NAMES = {(0, 1): "Pen Ultimate", (3, 1): "Brand Crossing", (6, 1): "Cud Junction", (8, 1): "Lowing Bend", (8, 2): "Hornswoggle Siding", (10, 1): "Tally Point"}
KEY = [("fight", "Fight"), ("hard", "Hard fight"), ("pickup", "Pick-up"), ("unknown", "Unknown"), ("find", "Find"), ("water", "Water"), ("shop", "Shop"), ("boss", "Boss")]
MARKS = [("ahead", "Ahead"), ("alongside", "Alongside"), ("aboard", "Aboard")]
BOSS = "The Hangman Express"
MARK = mix(RASPBERRY, PAPER, .15)


def taken_edges():
    return set(zip(TAKEN, TAKEN[1:]))


def reachable():
    """Every stop the line can still reach from where she is."""
    seen, todo = {HERE_AT}, [HERE_AT]
    while todo:
        a = todo.pop()
        for e in EDGES:
            if e[0] == a and e[1] not in seen:
                seen.add(e[1])
                todo.append(e[1])
    return seen


def state_of(edge):
    """taken, open (leaves where she is), shut (leaves a passed switch on a line not taken) or ahead (not reached)."""
    a, b = edge
    if edge in taken_edges():
        return "taken"
    if a == HERE_AT:
        return "open"
    if a in TAKEN or a not in reachable() or b not in reachable():
        return "shut"
    return "ahead"


def sign(d, kind, cx, cy, s, lit=False, faded=False):
    """A stop's railroad sign in a bone disc: s is the disc's radius."""
    ink = SHUT if faded else INK
    fill = mix(PAPER, LEMON, .55) if lit else PAPER
    if kind not in ("junction", "start", "boss"):
        d.ellipse([cx - s, cy - s, cx + s, cy + s], fill=fill, outline=ink, width=max(1, round(s * .12)))
    w = max(1, round(s * .16))
    if kind in ("fight", "hard"):
        col = SHUT if faded else SOOT
        if kind == "hard":  # the red danger flag, the cross inside it
            red = SHUT if faded else DANGER
            d.line([(cx - .55 * s, cy + .7 * s), (cx - .55 * s, cy - .75 * s)], fill=ink, width=w)
            d.polygon([(cx - .5 * s, cy - .75 * s), (cx + .75 * s, cy - .35 * s), (cx - .5 * s, cy + .1 * s)], fill=red)
            q = .22 * s
            ox, oy = cx - .05 * s, cy - .33 * s
            d.line([(ox - q, oy - q), (ox + q, oy + q)], fill=PAPER, width=max(1, round(w * .8)))
            d.line([(ox - q, oy + q), (ox + q, oy - q)], fill=PAPER, width=max(1, round(w * .8)))
        else:
            q = .45 * s
            d.line([(cx - q, cy - q), (cx + q, cy + q)], fill=col, width=round(w * 1.6))
            d.line([(cx - q, cy + q), (cx + q, cy - q)], fill=col, width=round(w * 1.6))
    elif kind == "pickup":  # a whistle-stop board on its post
        d.line([(cx, cy - .1 * s), (cx, cy + .7 * s)], fill=ink, width=w)
        d.rectangle([cx - .6 * s, cy - .55 * s, cx + .6 * s, cy - .05 * s], fill=mix(PAPER, JADE, .5) if not faded else PAPER, outline=ink, width=w)
    elif kind == "unknown":  # a halt with Clinker's question mark
        d.polygon([(cx - .6 * s, cy - .05 * s), (cx, cy - .6 * s), (cx + .6 * s, cy - .05 * s)], outline=ink, fill=None, width=w)
        d.rectangle([cx - .45 * s, cy - .05 * s, cx + .45 * s, cy + .6 * s], outline=ink, width=w)
        text(d, (cx, cy + .3 * s), "?", font(s * .8, "bold"), SHUT if faded else SOOT, anchor="mm")
    elif kind == "find":  # a siding with a car left on it
        d.line([(cx - .7 * s, cy + .45 * s), (cx + .7 * s, cy + .45 * s)], fill=ink, width=w)
        d.line([(cx - .2 * s, cy + .45 * s), (cx + .5 * s, cy + .1 * s)], fill=ink, width=w)
        d.rectangle([cx - .45 * s, cy - .4 * s, cx + .35 * s, cy + .2 * s], outline=ink, width=w, fill=mix(PAPER, LILAC, .4) if not faded else PAPER)
    elif kind == "water":  # a water tower
        d.rounded_rectangle([cx - .45 * s, cy - .65 * s, cx + .45 * s, cy], radius=.2 * s, outline=ink, width=w, fill=mix(PAPER, (110, 165, 235), .7) if not faded else PAPER)
        for x in (-.35, .35):
            d.line([(cx + x * s, cy), (cx + x * 1.3 * s, cy + .7 * s)], fill=ink, width=w)
        d.line([(cx + .45 * s, cy - .25 * s), (cx + .8 * s, cy - .05 * s)], fill=ink, width=w)
    elif kind == "shop":  # a handcar: a platform on wheels with its pump bar
        d.rectangle([cx - .6 * s, cy + .05 * s, cx + .6 * s, cy + .25 * s], fill=ink)
        for x in (-.35, .35):
            d.ellipse([cx + (x - .18) * s, cy + .2 * s, cx + (x + .18) * s, cy + .56 * s], outline=ink, width=w)
        d.line([(cx, cy + .05 * s), (cx, cy - .35 * s)], fill=ink, width=w)
        d.line([(cx - .55 * s, cy - .55 * s), (cx + .55 * s, cy - .2 * s)], fill=ink, width=w)
    elif kind == "junction":  # a junction every line crosses: a ring
        d.ellipse([cx - .55 * s, cy - .55 * s, cx + .55 * s, cy + .55 * s], fill=PAPER, outline=ink, width=round(w * 1.4))
        d.ellipse([cx - .2 * s, cy - .2 * s, cx + .2 * s, cy + .2 * s], fill=ink)
    elif kind == "start":
        d.rectangle([cx - .5 * s, cy - .5 * s, cx + .5 * s, cy + .5 * s], fill=PAPER, outline=ink, width=w)
        parts.brand_mark(d, cx, cy + .2 * s, .8 * s, ink, w)


def mark(d, m, cx, cy, s):
    """A fight's trouble mark, beside its sign."""
    w = max(1, round(s * .14))
    if m == "ahead":  # trouble on the line itself: a gate swung across the rail
        d.line([(cx - .5 * s, cy + .3 * s), (cx + .5 * s, cy + .3 * s)], fill=MARK, width=w)
        d.line([(cx + .2 * s, cy + .35 * s), (cx + .2 * s, cy - .45 * s)], fill=MARK, width=round(w * 1.3))
        d.line([(cx - .45 * s, cy - .1 * s), (cx + .45 * s, cy - .1 * s)], fill=MARK, width=round(w * 1.3))
        d.line([(cx - .45 * s, cy - .1 * s), (cx + .2 * s, cy + .3 * s)], fill=MARK, width=w)
    elif m == "alongside":  # two lines side by side, as a rider beside a train
        for y in (-.18, .18):
            d.line([(cx - .45 * s, cy + y * s), (cx + .3 * s, cy + y * s)], fill=MARK, width=w)
            d.polygon([(cx + .3 * s, cy + (y - .14) * s), (cx + .5 * s, cy + y * s), (cx + .3 * s, cy + (y + .14) * s)], fill=MARK)
    elif m == "aboard":
        parts.glyph(d, "board", cx, cy, s)


def boss_sign(im, cx, cy, s):
    """The boss drawn at the end of the line: the Hangman Express, a black engine with a crane and its iron hook,
    its hook toward the line she comes up."""
    d = ImageDraw.Draw(im)
    w = max(1, round(s * .05))
    cx -= .25 * s
    d.rectangle([cx - 1.1 * s, cy - .25 * s, cx + .3 * s, cy + .35 * s], fill=SOOT)
    d.rectangle([cx - 1.1 * s, cy - .7 * s, cx - .55 * s, cy - .25 * s], fill=SOOT)
    d.rectangle([cx + .1 * s, cy - .6 * s, cx + .25 * s, cy - .25 * s], fill=SOOT)
    d.polygon([(cx + .3 * s, cy + .35 * s), (cx + .3 * s, cy - .05 * s), (cx + .6 * s, cy + .35 * s)], fill=SOOT)
    for x in (-.85, -.45, -.05):
        d.ellipse([cx + (x - .17) * s, cy + .2 * s, cx + (x + .17) * s, cy + .54 * s], fill=SLATE_MID, outline=SOOT, width=w)
    # the crane on its front car, and the hook
    d.line([(cx - .3 * s, cy - .25 * s), (cx + .5 * s, cy - 1.05 * s)], fill=SOOT, width=round(w * 2.2))
    d.line([(cx + .5 * s, cy - 1.05 * s), (cx + .5 * s, cy - .62 * s)], fill=SOOT, width=w)
    d.arc([cx + .32 * s, cy - .72 * s, cx + .62 * s, cy - .42 * s], 0, 200, fill=SOOT, width=round(w * 1.6))


def soot(im, xy, r, seed):
    m = Image.new("L", im.size, 0)
    md = ImageDraw.Draw(m)
    rnd = random.Random(seed)
    for _ in range(5):
        dx, dy = rnd.uniform(-r, r), rnd.uniform(-r * .5, r * .5)
        rr = rnd.uniform(.3, .7) * r
        md.ellipse([xy[0] + dx - rr, xy[1] + dy - rr, xy[0] + dx + rr, xy[1] + dy + rr], fill=150)
    glow(im, m, SOOT, .35, r * .35)


def chart(W, H, k, box):
    """The run page at W by H: the cab wall, the sheet pinned on it, the line, its signs, the key, the engine."""
    bx, by, bw, bh = box
    im = vgrad((W, H), [(0, mix(SLATE, VIOLET_DEEP, .85)), (1, mix(SLATE, (70, 76, 92), .7))])  # the cab wall: violet in the lamp's light, plain slate below
    d = ImageDraw.Draw(im)
    # the cab wall: iron plates with jade lining and rivets, lit violet from the window
    for x in range(0, W, round(220 * k)):
        d.line([(x, 0), (x, H)], fill=mix(SLATE, PLUM_LINE, .4), width=max(1, round(3 * k)))
        for y in range(round(60 * k), H, round(46 * k)):
            d.ellipse([x + 8 * k, y, x + 14 * k, y + 6 * k], fill=SLATE_MID)
    top = by + 58 * k
    sheet = [bx + 26 * k, top, bx + bw - 26 * k, by + bh - 22 * k]
    d.rectangle([sheet[0] - 10 * k, sheet[1] - 10 * k, sheet[2] + 10 * k, sheet[3] + 10 * k], outline=RASPBERRY, width=max(1, round(2 * k)))
    shadow = Image.new("L", im.size, 0)
    ImageDraw.Draw(shadow).rectangle([sheet[0] + 6 * k, sheet[1] + 10 * k, sheet[2] + 6 * k, sheet[3] + 12 * k], fill=255)
    glow(im, shadow, PLUM_LINE, .5, 8 * k)
    d = ImageDraw.Draw(im)
    d.rectangle(sheet, fill=PAPER)
    sx0, sy0, sx1, sy1 = sheet
    sw, sh = sx1 - sx0, sy1 - sy0
    # the country in violet washes: the range along the top, the pens' rows and a dry creek
    rnd = random.Random(7)
    pts = [(sx0, sy0 + sh * .2)]
    for i in range(1, 16):
        pts.append((sx0 + sw * i / 15, sy0 + sh * (.1 + .1 * rnd.random())))
    pts += [(sx1, sy0), (sx0, sy0)]
    d.polygon(pts, fill=WASH)
    pts = [(sx0, sy1 - sh * .14)]
    for i in range(1, 16):
        pts.append((sx0 + sw * i / 15, sy1 - sh * (.08 + .08 * rnd.random())))
    pts += [(sx1, sy1), (sx0, sy1)]
    d.polygon(pts, fill=WASH2)
    creek = [(sx0 + sw * t, sy0 + sh * (.84 + .05 * math.sin(t * 9))) for t in [i / 40 for i in range(41)]]
    d.line(creek, fill=mix(PAPER, BLUE_FIRE, .8), width=max(1, round(4 * k)))
    # title, and the Devil's brand stamped on his chart
    text(d, (sx1 - 22 * k, sy0 + 34 * k), "The Low Country", font(30 * k, "title"), INK, anchor="rm")
    parts.brand_mark(d, sx1 - 60 * k, sy0 + 96 * k, 54 * k, mix(PAPER, DANGER, .25), max(2, round(5 * k)))
    # positions: row 0 at the bottom right, row 12 at the top left; a lane is a step up or down the sheet
    left, right = sx0 + sw * .1, sx0 + sw * .92
    low, high = sy0 + sh * .74, sy0 + sh * .3
    lane_gap = sh * .15

    def pos(rl):
        r, l = rl
        return (right - (right - left) * r / 12, low - (low - high) * r / 12 + (l - 1) * lane_gap)

    # the lines: ahead (plain chart rail), shut (washed, a red disc), open (lit), taken (soot)
    s = 19 * k
    order = {"ahead": 0, "shut": 1, "open": 2, "taken": 3}
    lit = Image.new("L", im.size, 0)
    ld = ImageDraw.Draw(lit)
    for e in sorted(EDGES, key=lambda e: order[state_of(e)]):
        a, b = pos(e[0]), pos(e[1])
        st = state_of(e)
        if st == "taken":
            d.line([a, b], fill=SOOT, width=round(9 * k))
        elif st == "open":
            ld.line([a, b], fill=255, width=round(22 * k))
            d.line([a, b], fill=INK, width=round(5 * k))
        elif st == "shut":
            d.line([a, b], fill=SHUT, width=round(3 * k))
        else:
            d.line([a, b], fill=INK, width=round(3 * k))
            n = max(2, int(math.dist(a, b) / (14 * k)))
            for i in range(1, n):
                t = i / n
                x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
                ang = math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi / 2
                d.line([(x - math.cos(ang) * 4 * k, y - math.sin(ang) * 4 * k), (x + math.cos(ang) * 4 * k, y + math.sin(ang) * 4 * k)], fill=INK, width=max(1, round(1.2 * k)))
    glow(im, lit, LEMON, .85, 6 * k)
    d = ImageDraw.Draw(im)
    for e in EDGES:
        if state_of(e) == "open":
            a, b = pos(e[0]), pos(e[1])
            d.line([a, b], fill=INK, width=round(5 * k))
        if state_of(e) == "shut" and e[0] in TAKEN:  # the red disc on the line not taken, just past the switch
            a, b = pos(e[0]), pos(e[1])
            t = .32
            x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            r = 7 * k
            d.ellipse([x - r, y - r, x + r, y + r], fill=DANGER, outline=INK, width=max(1, round(1.5 * k)))
    # a lamp's glow where she is, under the signs
    hx, hy = pos(HERE_AT)
    halo = Image.new("L", im.size, 0)
    ImageDraw.Draw(halo).ellipse([hx - 60 * k, hy - 80 * k, hx + 60 * k, hy + 24 * k], fill=255)
    glow(im, halo, LEMON_WHITE, .45, 16 * k)
    d = ImageDraw.Draw(im)
    # the signs
    nxt = {e[1] for e in EDGES if state_of(e) == "open"}
    for rl, (kind, m) in STOPS.items():
        x, y = pos(rl)
        faded = rl not in TAKEN and rl not in reachable()
        if kind == "boss":
            boss_sign(im, x + 8 * k, y, 40 * k)
            d = ImageDraw.Draw(im)
            continue
        sign(d, kind, x, y, s, lit=rl in nxt, faded=faded)
        if m:
            mark(d, m, x + s * 1.05, y - s * 1.05, s * .9)
    # Clinker's soot marks
    for i, rl in enumerate([(1, 1), (3, 1), (5, 1), (7, 0)]):
        x, y = pos(rl)
        soot(im, (x - s * 1.2, y + s * 1.3), 10 * k, i)
    # the station names, each on its own slip of paper, clear of the line
    fn = font(13 * k, "body")
    for rl, name in NAMES.items():
        x, y = pos(rl)
        w = d.textlength(name, font=fn)
        nx, ny = x + s * .2, y + s + 17 * k
        d.rectangle([nx - w / 2 - 5 * k, ny - 9 * k, nx + w / 2 + 5 * k, ny + 9 * k], fill=PAPER, outline=mix(PAPER, INK, .35), width=max(1, round(k)))
        text(d, (nx, ny), name, fn, INK, anchor="mm")
    # the boss, named in print
    x, y = pos((12, 1))
    fb = font(17 * k, "title")
    w = d.textlength(BOSS, font=fb)
    bx0 = max(sx0 + 14 * k, x - w / 2 - 8 * k)
    d.rectangle([bx0, y - 96 * k, bx0 + w + 16 * k, y - 68 * k], fill=PAPER, outline=INK, width=max(1, round(1.5 * k)))
    text(d, (bx0 + 8 * k + w / 2, y - 82 * k), BOSS, fb, INK, anchor="mm")
    # the engine, where she is
    x, y = pos(HERE_AT)
    eng = crop_alpha(final("char.engine.idle"))
    eng = eng.resize((round(104 * k), round(104 * k * eng.height / eng.width)), Image.LANCZOS)
    im.paste(eng, (round(x - eng.width * .3), round(y - s - eng.height - 4 * k)), eng)
    d = ImageDraw.Draw(im)
    # the key
    kx, ky = sx0 + 26 * k, sy1 - 150 * k
    kw = 4 * 120 * k
    d.rectangle([kx - 8 * k, ky - 14 * k, kx + kw + 8 * k, ky + 128 * k], fill=PAPER, outline=INK, width=max(1, round(1.5 * k)))
    for i, (kind, word) in enumerate(KEY):
        cx, cy = kx + 16 * k + (i % 4) * 120 * k, ky + 14 * k + (i // 4) * 40 * k
        if kind == "boss":
            boss_sign(im, cx + 4 * k, cy, 13 * k)
            d = ImageDraw.Draw(im)
        else:
            sign(d, kind, cx, cy, 13 * k)
        text(d, (cx + 20 * k, cy), word, font(14 * k, "body"), INK, anchor="lm")
    for i, (m, word) in enumerate(MARKS):
        cx, cy = kx + 16 * k + i * 150 * k, ky + 98 * k
        mark(d, m, cx, cy, 20 * k)
        text(d, (cx + 18 * k, cy), word, font(14 * k, "body"), INK, anchor="lm")
    # tacks at the corners
    for x, y in ((sx0 + 10 * k, sy0 + 10 * k), (sx1 - 10 * k, sy0 + 10 * k), (sx0 + 10 * k, sy1 - 10 * k), (sx1 - 10 * k, sy1 - 10 * k)):
        d.ellipse([x - 7 * k, y - 7 * k, x + 7 * k, y + 7 * k], fill=STEEL, outline=INK, width=max(1, round(1.5 * k)))
    return im
