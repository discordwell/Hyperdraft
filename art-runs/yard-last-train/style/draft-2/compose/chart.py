"""The run between fights (story 6.1, B5.27-run-page): the Devil's own chart of his line, a printed railroad sheet of
the act's country, pinned in the cab beside the firebox door, with Clinker's soot marks on it. Drawn in code.

What a glance says: where the train is (Clinker's soot ring and a small engine), the way taken (the line blacked with
soot), the ways shut (a red disc on every line not taken at a switch passed), the ways open (the printed line ahead),
and what each stop is, by the railroad's sign for it, with the key in plain words in the corner. The boss is drawn at
the end of the line. Every fight carries Clinker's mark for where its trouble comes from: Ahead, Alongside or Aboard.

Rows are the act's rows (story 6.2): 0 the opening, 1 the cold open, 2 the first switch, 6 the junction every line
crosses, 10 the last junction, 11 water towers, 12 the boss. The layout here is a stand-in for A1's chart.
"""
import math
import random

from PIL import Image, ImageDraw

from frame import BONE, BONE_D, BOTTLE, INK, LIME, ROSE, SOOT, STEEL, STEEL_D, boot, cow_head, mark, mix, text, text_w

PAPER = (228, 226, 202)
PRINT = (40, 84, 62)  # the chart's printed ink: deep green
PRINT_L = (176, 192, 160)  # the country, printed faint

# Stops: (row, lane, kind, trouble). Lanes are -1.5 to 1.5 across the sheet; rows go left to right.
STOPS = [
    (1, 0, "fight", "ahead"),
    (2, -1, "pickup", None), (2, 1, "fight", "alongside"),
    (3, -1.5, "unknown", None), (3, -0.5, "fight", "aboard"), (3, 1, "find", None),
    (4, -1, "shop", None), (4, 0.5, "fight", "ahead"), (4, 1.5, "pickup", None),
    (5, -1, "water", None), (5, 0.5, "hard", "alongside"),
    (6, 0, "junction", None),
    (7, -1, "fight", "aboard"), (7, 1, "unknown", None),
    (8, -1.5, "pickup", None), (8, -0.5, "hard", "ahead"), (8, 1, "shop", None),
    (9, -1, "fight", "alongside"), (9, 1, "find", None),
    (10, 0, "junction", None),
    (11, -1, "water", None), (11, 1, "water", None),
    (12, 0, "boss", None),
]
LINKS = [
    ((1, 0), (2, -1)), ((1, 0), (2, 1)),
    ((2, -1), (3, -1.5)), ((2, -1), (3, -0.5)), ((2, 1), (3, -0.5)), ((2, 1), (3, 1)),
    ((3, -1.5), (4, -1)), ((3, -0.5), (4, -1)), ((3, -0.5), (4, 0.5)), ((3, 1), (4, 0.5)), ((3, 1), (4, 1.5)),
    ((4, -1), (5, -1)), ((4, 0.5), (5, 0.5)), ((4, 1.5), (5, 0.5)),
    ((5, -1), (6, 0)), ((5, 0.5), (6, 0)),
    ((6, 0), (7, -1)), ((6, 0), (7, 1)),
    ((7, -1), (8, -1.5)), ((7, -1), (8, -0.5)), ((7, 1), (8, -0.5)), ((7, 1), (8, 1)),
    ((8, -1.5), (9, -1)), ((8, -0.5), (9, -1)), ((8, 1), (9, 1)),
    ((9, -1), (10, 0)), ((9, 1), (10, 0)),
    ((10, 0), (11, -1)), ((10, 0), (11, 1)),
    ((11, -1), (12, 0)), ((11, 1), (12, 0)),
]
# The way taken so far, and where the train stands now: row 3, choosing between the Shop and a fight from Ahead.
TAKEN = [(0, 0), (1, 0), (2, -1), (3, -0.5)]
HERE = (3, -0.5)
KEY = [
    ("fight", "Fight"), ("hard", "Hard fight"), ("pickup", "Pick-up"), ("unknown", "Unknown"),
    ("find", "Find"), ("water", "Water"), ("shop", "Shop"), ("boss", "Boss"),
]
TROUBLE_KEY = [("ahead", "Ahead"), ("alongside", "Alongside"), ("aboard", "Aboard")]


def curve(a, b, n=18):
    """The line between two stops as a railroad lays it: straight when level, else a gentle S through a switch."""
    (ax, ay), (bx, by) = a, b
    if abs(ay - by) < 1e-6:
        return [a, b]
    dx = bx - ax
    pts = []
    for i in range(n + 1):
        t = i / n
        c1, c2 = (ax + dx * 0.5, ay), (bx - dx * 0.5, by)
        x = (1 - t) ** 3 * ax + 3 * (1 - t) ** 2 * t * c1[0] + 3 * (1 - t) * t ** 2 * c2[0] + t ** 3 * bx
        y = (1 - t) ** 3 * ay + 3 * (1 - t) ** 2 * t * c1[1] + 3 * (1 - t) * t ** 2 * c2[1] + t ** 3 * by
        pts.append((x, y))
    return pts


def wobble(d, pts, w, col, seed, amp=1.4):
    """Clinker's soot: a soft, wobbly line, laid twice."""
    rnd = random.Random(seed)
    for k in range(2):
        out = []
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(1, int(math.hypot(x1 - x0, y1 - y0) / (w * 2)))
            for i in range(n):
                t = i / n
                out.append((x0 + (x1 - x0) * t + rnd.uniform(-amp, amp), y0 + (y1 - y0) * t + rnd.uniform(-amp, amp)))
        out.append(pts[-1])
        d.line(out, fill=col, width=max(1, int(w * (1 if k == 0 else 0.6))), joint="curve")


def soot_cross(d, cx, cy, r, w, seed):
    wobble(d, [(cx - r, cy - r), (cx + r, cy + r)], w, SOOT, seed)
    wobble(d, [(cx - r, cy + r), (cx + r, cy - r)], w, SOOT, seed + 1)


def trouble(d, kind, cx, cy, r, u):
    """Clinker's mark for where a fight's trouble comes from, drawn small under its cross."""
    if kind == "ahead":  # a chevron on the line, pointing on
        d.polygon([(cx - r * 0.6, cy - r * 0.7), (cx + r * 0.7, cy), (cx - r * 0.6, cy + r * 0.7), (cx - r * 0.2, cy)], fill=SOOT)
    elif kind == "alongside":  # two rails side by side
        for dy in (-0.35, 0.35):
            d.line([(cx - r * 0.8, cy + r * dy), (cx + r * 0.8, cy + r * dy)], fill=SOOT, width=max(1, int(3 * u)))
    elif kind == "aboard":
        boot(d, cx, cy, r * 0.8, SOOT)


def sign(d, kind, cx, cy, r, u, seed=0):
    """The railroad's sign for a stop, printed, and Clinker's soot where he marked it."""
    w = max(1, int(3 * u))
    if kind == "fight":
        soot_cross(d, cx, cy, r * 0.55, 5 * u, seed)
    elif kind == "hard":  # the cross inside a red danger flag, what it pays drawn small beside it
        d.line([(cx - r * 0.7, cy + r), (cx - r * 0.7, cy - r)], fill=PRINT, width=w)
        d.polygon([(cx - r * 0.7, cy - r), (cx + r * 0.9, cy - r * 0.45), (cx - r * 0.7, cy + r * 0.1)], fill=ROSE)
        soot_cross(d, cx - r * 0.05, cy - r * 0.45, r * 0.3, 4 * u, seed)
        bx, by = cx + r * 0.9, cy + r * 0.55  # a fitting: a bolt
        pts = [(bx + r * 0.3 * math.cos(math.pi / 3 * i), by + r * 0.3 * math.sin(math.pi / 3 * i)) for i in range(6)]
        d.polygon(pts, outline=PRINT, width=max(1, int(2 * u)))
    elif kind == "pickup":  # a whistle-stop board on its post, a cow's head on it
        d.line([(cx, cy + r), (cx, cy - r * 0.2)], fill=PRINT, width=w)
        d.rectangle((cx - r * 0.75, cy - r * 0.95, cx + r * 0.75, cy - r * 0.1), fill=PAPER, outline=PRINT, width=w)
        cow_head(d, cx, cy - r * 0.52, r * 0.42, PRINT)
    elif kind == "unknown":  # a halt, and Clinker's question mark
        d.polygon([(cx - r * 0.8, cy + r * 0.8), (cx - r * 0.8, cy - r * 0.1), (cx, cy - r * 0.7), (cx + r * 0.8, cy - r * 0.1), (cx + r * 0.8, cy + r * 0.8)], outline=PRINT, fill=PAPER, width=w)
        text(d, (cx, cy + r * 0.25), "?", r * 1.1, SOOT, anchor="mm")
    elif kind == "find":  # a siding with a car left on it
        d.line([(cx - r, cy + r * 0.55), (cx + r, cy + r * 0.55)], fill=PRINT, width=w)
        d.rectangle((cx - r * 0.65, cy - r * 0.35, cx + r * 0.65, cy + r * 0.35), outline=PRINT, width=w)
        for x in (-0.4, 0.4):
            d.ellipse((cx + r * x - r * 0.16, cy + r * 0.32, cx + r * x + r * 0.16, cy + r * 0.62), fill=PRINT)
    elif kind == "water":  # a water tower
        d.rectangle((cx - r * 0.6, cy - r * 0.9, cx + r * 0.6, cy - r * 0.1), outline=PRINT, fill=PAPER, width=w)
        for x in (-0.5, 0.5):
            d.line([(cx + r * x, cy - r * 0.1), (cx + r * x * 1.3, cy + r)], fill=PRINT, width=w)
        d.line([(cx + r * 0.6, cy - r * 0.5), (cx + r * 1.0, cy - r * 0.2)], fill=PRINT, width=w)
    elif kind == "shop":  # a handcar on the next track
        d.line([(cx - r, cy + r * 0.6), (cx + r, cy + r * 0.6)], fill=PRINT, width=w)
        d.rectangle((cx - r * 0.7, cy + r * 0.05, cx + r * 0.7, cy + r * 0.35), fill=PRINT)
        d.line([(cx - r * 0.5, cy - r * 0.55), (cx + r * 0.5, cy - r * 0.3)], fill=PRINT, width=w)
        d.line([(cx, cy - r * 0.42), (cx, cy + r * 0.05)], fill=PRINT, width=w)
    elif kind == "junction":
        d.ellipse((cx - r * 0.35, cy - r * 0.35, cx + r * 0.35, cy + r * 0.35), fill=PRINT)


def hangman(d, cx, cy, r, col):
    """The boss drawn at the end of the line, printed: the Hangman Express, a black engine with a crane and its hook."""
    d.rectangle((cx - r * 1.3, cy - r * 0.35, cx + r * 0.6, cy + r * 0.35), fill=col)  # boiler and cab
    d.rectangle((cx - r * 1.3, cy - r * 0.8, cx - r * 0.75, cy - r * 0.35), fill=col)
    d.polygon([(cx + r * 0.25, cy - r * 0.35), (cx + r * 0.4, cy - r * 0.85), (cx + r * 0.55, cy - r * 0.35)], fill=col)  # stack
    d.line([(cx - r * 0.2, cy - r * 0.35), (cx + r * 1.1, cy - r * 1.3)], fill=col, width=max(1, int(r * 0.16)))  # the crane
    d.line([(cx + r * 1.1, cy - r * 1.3), (cx + r * 1.1, cy - r * 0.6)], fill=col, width=max(1, int(r * 0.07)))
    d.arc((cx + r * 0.85, cy - r * 0.75, cx + r * 1.3, cy - r * 0.3), 0, 200, fill=col, width=max(1, int(r * 0.12)))  # the hook
    for x in (-0.95, -0.4, 0.15):
        d.ellipse((cx + r * x - r * 0.24, cy + r * 0.2, cx + r * x + r * 0.24, cy + r * 0.68), fill=col)


def draw_chart(im, box, u, act="Act One: The Low Country", band=None):
    """The chart itself, printed on its sheet inside box, pinned at its corners; the line between the heights of band
    (top, bottom), clear of the key in the corner."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    # the sheet, a little shadow, four pins
    d.rectangle((x0 + 10 * u, y0 + 12 * u, x1 + 10 * u, y1 + 12 * u), fill=mix(BOTTLE, (0, 0, 0), .2))
    d.rectangle(box, fill=PAPER)
    d.rectangle((x0 + 14 * u, y0 + 14 * u, x1 - 14 * u, y1 - 14 * u), outline=PRINT, width=max(1, int(3 * u)))
    d.rectangle((x0 + 22 * u, y0 + 22 * u, x1 - 22 * u, y1 - 22 * u), outline=PRINT, width=max(1, int(1 * u)))
    for px, py in ((x0 + 10 * u, y0 + 10 * u), (x1 - 10 * u, y0 + 10 * u), (x0 + 10 * u, y1 - 10 * u), (x1 - 10 * u, y1 - 10 * u)):
        d.ellipse((px - 9 * u, py - 9 * u, px + 9 * u, py + 9 * u), fill=STEEL, outline=STEEL_D, width=max(1, int(2 * u)))
    # the title, printed
    text(d, ((x0 + x1) / 2, y0 + 58 * u), act, 40 * u, PRINT, anchor="mm")
    # the country, printed faint: blocks of pens, the range's rises as contour lines, a dry creek
    gx0, gx1 = x0 + 90 * u, x1 - 170 * u
    gy0, gy1 = y0 + 120 * u, y1 - 60 * u
    lw = max(1, int(1.5 * u))
    for bx_, by_ in ((0.02, 0.02), (0.30, 0.86), (0.62, 0.04)):
        px0, py0 = gx0 + (gx1 - gx0) * bx_, gy0 + (gy1 - gy0) * by_
        for i in range(4):
            for j in range(2):
                d.rectangle((px0 + i * 30 * u, py0 + j * 20 * u, px0 + i * 30 * u + 26 * u, py0 + j * 20 * u + 16 * u), outline=PRINT_L, width=lw)
    for cx_, cy_, rr_ in ((0.47, 0.1, 1.0), (0.85, 0.92, 0.8)):
        for k in range(3):
            r_ = (60 + k * 34) * u * rr_
            cx2, cy2 = gx0 + (gx1 - gx0) * cx_, gy0 + (gy1 - gy0) * cy_
            d.ellipse((cx2 - r_ * 1.8, cy2 - r_ * 0.6, cx2 + r_ * 1.8, cy2 + r_ * 0.6), outline=PRINT_L, width=lw)
    creek = [(gx0, gy1 - 10 * u)] + [(gx0 + (gx1 - gx0) * t, gy1 - 10 * u - (gy1 - gy0) * (0.05 + 0.04 * math.sin(t * 9))) for t in [i / 24 for i in range(1, 25)]]
    d.line(creek, fill=PRINT_L, width=max(1, int(3 * u)), joint="curve")
    # the printer's furniture, lower right: a compass with its N, a scale bar, and the Devil's mark as the printer's
    cx_, cy_ = x1 - 260 * u, y1 - 250 * u
    rr_ = 90 * u
    for k in range(8):
        a = math.pi / 4 * k - math.pi / 2
        ln = rr_ if k % 2 == 0 else rr_ * 0.5
        d.polygon([(cx_ + ln * math.cos(a), cy_ + ln * math.sin(a)), (cx_ + 12 * u * math.cos(a + math.pi / 2), cy_ + 12 * u * math.sin(a + math.pi / 2)), (cx_ + 12 * u * math.cos(a - math.pi / 2), cy_ + 12 * u * math.sin(a - math.pi / 2))], fill=PRINT if k % 2 == 0 else PRINT_L)
    d.ellipse((cx_ - rr_ * 0.7, cy_ - rr_ * 0.7, cx_ + rr_ * 0.7, cy_ + rr_ * 0.7), outline=PRINT, width=max(1, int(2 * u)))
    text(d, (cx_, cy_ - rr_ - 22 * u), "N", 30 * u, PRINT, anchor="mm")
    sx0, sy0 = x1 - 620 * u, y1 - 90 * u
    for i in range(4):
        d.rectangle((sx0 + i * 70 * u, sy0, sx0 + (i + 1) * 70 * u, sy0 + 14 * u), fill=PRINT if i % 2 == 0 else PAPER, outline=PRINT, width=max(1, int(2 * u)))
    mark(d, x1 - 110 * u, y1 - 90 * u, 22 * u, ROSE, 5 * u)
    # where each stop stands
    def at(row, lane):
        top, bot = band if band is not None else (gy0, gy1)
        return gx0 + (gx1 - gx0) * row / 12, (top + bot) / 2 + lane * min((bot - top) / 3.6, (gx1 - gx0) / 12 * 1.0)

    r = min(26 * u, (gx1 - gx0) / 12 * 0.27)
    taken = set(zip(TAKEN, TAKEN[1:]))
    # the printed line: every link
    for a, b in [((0, 0), (1, 0))] + LINKS:
        pts = curve(at(*a), at(*b))
        d.line(pts, fill=PRINT, width=max(1, int(4 * u)), joint="curve")
        for t in (0.25, 0.5, 0.75):  # ties along it
            tx, ty = pts[round(t * (len(pts) - 1))]
            d.line([(tx, ty - 6 * u), (tx, ty + 6 * u)], fill=PRINT, width=max(1, int(2 * u)))
    # the way taken, blacked with soot; and at each switch passed, a red disc on the line not taken
    for i, (a, b) in enumerate(zip(TAKEN, TAKEN[1:])):
        wobble(d, curve(at(*a), at(*b)), 11 * u, SOOT, 30 + i)
        for c, e in LINKS:
            if c == a and e != b:
                pts = curve(at(*c), at(*e))
                dx, dy = pts[len(pts) // 3]
                d.ellipse((dx - 13 * u, dy - 13 * u, dx + 13 * u, dy + 13 * u), fill=ROSE, outline=PAPER, width=max(1, int(3 * u)))
    # the ways open from where the train is: the headlamp's light on the next stops
    for c, e in LINKS:
        if c == HERE:
            ex, ey = at(*e)
            d.ellipse((ex - r * 1.55, ey - r * 1.55, ex + r * 1.55, ey + r * 1.55), fill=mix(PAPER, LIME, .55))
    # the signs
    for i, (row, lane, kind, tr) in enumerate(STOPS):
        x, y = at(row, lane)
        if kind == "boss":
            continue
        if kind not in ("junction",):
            d.ellipse((x - r * 1.15, y - r * 1.15, x + r * 1.15, y + r * 1.15), fill=PAPER)
        sign(d, kind, x, y, r, u, seed=i)
        if tr is not None:
            trouble(d, tr, x, y + r * 1.25, r * 0.42, u)
    # the start and the boss at the end of the line
    sx, sy = at(0, 0)
    d.rectangle((sx - 14 * u, sy - 14 * u, sx + 14 * u, sy + 14 * u), fill=PRINT)
    bx, by = at(12, 0)
    d.ellipse((bx - r * 2.2, by - r * 2.2, bx + r * 2.2, by + r * 2.2), fill=PAPER, outline=PRINT, width=max(1, int(3 * u)))
    hangman(d, bx - r * 0.2, by + r * 0.4, r * 1.15, PRINT)
    text(d, (bx, by + r * 2.9), "The Hangman Express", r * 0.75, PRINT, anchor="mm")
    # where the train is: Clinker's soot ring and a small engine
    hx, hy = at(*HERE)
    wobble(d, [(hx + 44 * u * math.cos(a / 20 * math.tau * 1.05), hy + 40 * u * math.sin(a / 20 * math.tau * 1.05)) for a in range(21)], 6 * u, SOOT, 77)
    return at


def key_card(im, box, u):
    """The key in the chart's corner: each sign with its plain word, and the three trouble marks."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    d.rectangle(box, fill=mix(PAPER, BONE_D, .3), outline=PRINT, width=max(1, int(2 * u)))
    text(d, (x0 + 18 * u, y0 + 30 * u), "Key", 26 * u, PRINT, anchor="lm")
    y = y0 + 70 * u
    for kind, word in KEY:
        if kind == "boss":
            hangman(d, x0 + 38 * u, y + 6 * u, 14 * u, PRINT)
        else:
            sign(d, kind, x0 + 38 * u, y, 15 * u, u * 0.6)
        text(d, (x0 + 72 * u, y), word, 22 * u, INK, kind="body", anchor="lm")
        y += 40 * u
    y += 6 * u
    for kind, word in TROUBLE_KEY:
        trouble(d, kind, x0 + 38 * u, y, 13 * u, u)
        text(d, (x0 + 72 * u, y), word, 22 * u, INK, kind="body", anchor="lm")
        y += 36 * u
    y += 4 * u
    wobble(d, [(x0 + 22 * u, y), (x0 + 56 * u, y)], 9 * u, SOOT, 90)
    text(d, (x0 + 72 * u, y), "The way taken", 22 * u, INK, kind="body", anchor="lm")
    y += 36 * u
    d.ellipse((x0 + 27 * u, y - 11 * u, x0 + 49 * u, y + 11 * u), fill=ROSE)
    text(d, (x0 + 72 * u, y), "A way shut", 22 * u, INK, kind="body", anchor="lm")
