"""The floor's plan, drawn in code: the run between fights (story 6.1 to 6.3; LN21, LN22, LN23; B5.27-run-page).

LN23 (owner, 2026-12-10): "This should look like an in-universe map of the SCP facility that you're plotting your
course out on." So the run page is the Site's own paper: the plan of one floor off the wall of its guard post, printed
in slate blue on cream, every room and corridor seen from above. The guards marked every room in grease pencil before
they ran; the Beast chalks his route on it in his pink.

LN22 (owner, 2026-12-10): every path and the kind of every stop is seen before choosing. Every room on the sheet
carries its guards' mark, and the key on the right says each mark in plain words (story 6.1's seven).

What one glance says (B5.27): the way taken is his solid chalk, with a tally on every door he shut; the ways open are
the corridors out of the room he stands in, lit pale and drawn clear; the ways shut are the rooms and corridors below
him he did not take, washed grey with their doors barred in chalk; the course he has plotted ahead is his chalk in
dashes. A Hard fight he left behind keeps its mark and gets a chalk arrow up the sheet (story 6.2).

The rows are story 6.3's: 0 the guard post, 1 the cold open, 2 to 5 branching, 6 the middle room, 7 to 9 branching,
10 the last guard post, 11 the Rest row, 12 the stair and the boss's page. Which room holds what is a stand-in: A1
deals the plan.
"""
import math

from PIL import Image, ImageDraw

from kit import *  # noqa: F403
from frame import chalk, grease, hardmark, ring

# row -> [(column of 7, kind)]: Act 1's floor as a stand-in. Kinds: post, fight, hard, unknown, stores, rest, shop, boss.
FLOOR = {
    0: [(3, "post")],
    1: [(3, "fight")],
    2: [(1, "fight"), (3, "unknown"), (5, "fight")],
    3: [(0, "unknown"), (2, "fight"), (4, "stores"), (6, "fight")],
    4: [(1, "hard"), (3, "fight"), (5, "unknown")],
    5: [(0, "fight"), (2, "shop"), (4, "hard"), (6, "rest")],
    6: [(3, "middle")],
    7: [(1, "fight"), (3, "rest"), (5, "unknown")],
    8: [(0, "stores"), (2, "fight"), (4, "hard"), (6, "fight")],
    9: [(1, "unknown"), (3, "shop"), (5, "fight")],
    10: [(3, "post")],
    11: [(2, "rest"), (4, "rest")],
    12: [(3, "boss")],
}
# corridors: (row, col) -> cols of the row above
LINKS = {
    (0, 3): [3], (1, 3): [1, 3, 5],
    (2, 1): [0, 2], (2, 3): [2, 4], (2, 5): [4, 6],
    (3, 0): [1], (3, 2): [1, 3], (3, 4): [3, 5], (3, 6): [5],
    (4, 1): [0, 2], (4, 3): [2, 4], (4, 5): [4, 6],
    (5, 0): [3], (5, 2): [3], (5, 4): [3], (5, 6): [3],
    (6, 3): [1, 3, 5],
    (7, 1): [0, 2], (7, 3): [2, 4], (7, 5): [4, 6],
    (8, 0): [1], (8, 2): [1, 3], (8, 4): [3, 5], (8, 6): [5],
    (9, 1): [3], (9, 3): [3], (9, 5): [3],
    (10, 3): [2, 4], (11, 2): [3], (11, 4): [3],
}
TAKEN = [(0, 3), (1, 3), (2, 1), (3, 2), (4, 3), (5, 2), (6, 3), (7, 1)]  # his way so far; he stands in the last
PLOTTED = [(7, 1), (8, 2), (9, 3), (10, 3), (11, 2), (12, 3)]  # the course he has chalked ahead, in dashes

KEY = (("fight", "Fight"), ("hard", "Hard fight"), ("unknown", "Unknown"), ("stores", "Stores"), ("rest", "Rest"), ("shop", "Shop"), ("boss", "Boss"))


def mark(im, d, kind, x, y, s, u, seed=0):
    """A guard's grease-pencil mark for a room's kind, in a box of side s at (x, y)."""
    h = s / 2
    w = max(2, s * .12)
    if kind == "fight":
        grease(d, [(x - h * .5, y - h * .5), (x + h * .5, y + h * .5)], w, seed=seed)
        grease(d, [(x + h * .5, y - h * .5), (x - h * .5, y + h * .5)], w, seed=seed + 1)
    elif kind == "hard":
        hardmark(d, x, y, s, u, seed=seed)
    elif kind in ("unknown", "middle"):
        pts = [(x - h * .4, y - h * .3), (x - h * .3, y - h * .62), (x, y - h * .72), (x + h * .32, y - h * .6), (x + h * .38, y - h * .3), (x + h * .12, y - h * .08), (x, y + h * .2)]
        grease(d, pts, w, seed=seed)
        d.ellipse((x - w * .75, y + h * .5 - w * .75, x + w * .75, y + h * .5 + w * .75), fill=GREASE)
    elif kind == "stores":
        box = [(x - h * .55, y - h * .45), (x + h * .55, y - h * .45), (x + h * .55, y + h * .5), (x - h * .55, y + h * .5)]
        grease(d, box, w, seed=seed, closed=True)
        grease(d, [(x - h * .55, y - h * .45), (x + h * .55, y + h * .5)], w * .8, seed=seed + 3)
        grease(d, [(x + h * .55, y - h * .45), (x - h * .55, y + h * .5)], w * .8, seed=seed + 4)
    elif kind == "rest":  # two bunks
        for k, dy in enumerate((-.32, .32)):
            yy = y + h * dy
            grease(d, [(x - h * .62, yy + h * .14), (x + h * .62, yy + h * .14)], w, seed=seed + k)
            grease(d, [(x - h * .62, yy - h * .2), (x - h * .62, yy + h * .26)], w * .8, seed=seed + k + 5)
            d.ellipse((x - h * .5, yy - h * .14, x - h * .2, yy + h * .1), fill=GREASE)
    elif kind == "shop":  # the hatch of the tray lift: a square hatch with a tray in it
        box = [(x - h * .55, y - h * .55), (x + h * .55, y - h * .55), (x + h * .55, y + h * .55), (x - h * .55, y + h * .55)]
        grease(d, box, w, seed=seed, closed=True)
        grease(d, [(x - h * .38, y + h * .18), (x + h * .38, y + h * .18)], w, seed=seed + 2)
        d.chord((x - h * .26, y - h * .28, x + h * .26, y + h * .26), 180, 360, fill=GREASE)
    elif kind == "boss":  # the stair up
        for k in range(5):
            yy = y + h * (.6 - k * .3)
            grease(d, [(x - h * .6, yy), (x + h * .6, yy)], w * .8, seed=seed + k)
        grease(d, [(x, y + h * .55), (x, y - h * .75)], w * .8, seed=seed + 9)
        grease(d, [(x - h * .22, y - h * .45), (x, y - h * .78), (x + h * .22, y - h * .45)], w * .8, seed=seed + 10)
    elif kind == "post":  # a guard post: a desk in a booth
        grease(d, [(x - h * .5, y + h * .1), (x + h * .5, y + h * .1)], w, seed=seed)
        d.ellipse((x - h * .18, y - h * .42, x + h * .18, y - h * .06), fill=GREASE)


def draw_plan(im, box, u, face, boss_pic=None):
    """The sheet in box (x0, y0, x1, y1): paper, grid, building, rooms, corridors, marks, his chalk, the title block."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    # the sheet, with a soft shadow on the wall and tape at its corners
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).rectangle((x0 + 8 * u, y0 + 10 * u, x1 + 8 * u, y1 + 10 * u), fill=255)
    glow(im, sh, mix(INK, TILE, .5), .35, 6 * u)
    d = ImageDraw.Draw(im)
    d.rectangle(box, fill=PLAN)
    step = 44 * u
    gx = x0 + step
    while gx < x1:
        d.line((gx, y0, gx, y1), fill=GRIDLINE, width=max(1, int(u)))
        gx += step
    gy = y0 + step
    while gy < y1:
        d.line((x0, gy, x1, gy), fill=GRIDLINE, width=max(1, int(u)))
        gy += step
    d.rectangle(box, outline=mix(PRINT, PLAN, .3), width=int(2 * u))
    for cx, cy in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
        d.polygon([(cx - 26 * u, cy - 9 * u), (cx + 12 * u, cy - 22 * u), (cx + 26 * u, cy + 9 * u), (cx - 12 * u, cy + 22 * u)], fill=(232, 236, 212))
    # the title block, bottom right: printed boxes, the floor's name
    tb = (x1 - 300 * u, y1 - 66 * u, x1 - 16 * u, y1 - 12 * u)
    d.rectangle(tb, fill=PLAN, outline=PRINT, width=int(2 * u))
    d.line((tb[0], tb[1] + 27 * u, tb[2], tb[1] + 27 * u), fill=PRINT, width=int(1.5 * u))
    d.line((tb[0] + 170 * u, tb[1] + 27 * u, tb[0] + 170 * u, tb[3]), fill=PRINT, width=int(1.5 * u))
    text(d, (tb[0] + 10 * u, tb[1] + 15 * u), "LOWER FLOOR  ·  THE DEEP CELLS", 17 * u, PRINT)
    text(d, (tb[0] + 10 * u, tb[1] + 42 * u), "KEEP ON THE WALL", 15 * u, PRINT)
    text(d, (tb[0] + 180 * u, tb[1] + 42 * u), "SHEET 1 OF 3", 15 * u, PRINT)

    # where each room is: 7 columns, 13 rows bottom to top, a little irregular as a building is
    left, right = x0 + 70 * u, x1 - 70 * u
    top, bot = y0 + 58 * u, y1 - 112 * u
    cw = (right - left) / 7
    rh = (bot - top) / 12.6
    nudge = {0: 0, 1: .06, 2: -.05, 3: 0, 4: .05, 5: -.06, 6: .03}

    def at(r, c):
        return (left + (c + .5 + nudge[c] * (1 if r % 2 else -1)) * cw, bot - r * rh)

    rs = min(cw * .6, rh * .8)  # a room's side
    taken = set(TAKEN)
    here = TAKEN[-1]
    past_rows = here[0]
    gone = {(r, c) for r in FLOOR for c, _ in FLOOR[r] if r <= past_rows and (r, c) not in taken}

    # the building's outer wall round every room
    d.rounded_rectangle((left - 30 * u, top - rs * .7 - 12 * u, right + 30 * u, bot + rs * .7 + 12 * u), radius=10 * u, outline=PRINT, width=int(5 * u))

    # corridors: a pale lane between two printed walls; the ones he cannot take now are washed and barred
    lane = rs * .3
    for (r, c), ups in LINKS.items():
        for cu in ups:
            a, b = at(r, c), at(r + 1, cu)
            dead = (r, c) in gone or ((r, c) in taken and (r + 1, cu) not in taken and r + 1 <= past_rows)
            ang = math.atan2(b[1] - a[1], b[0] - a[0])
            ox, oy = -math.sin(ang) * lane / 2, math.cos(ang) * lane / 2
            # a corridor is a printed lane of flat tint, with no wall lines: the plan reads calm where figures stand
            fill = WASH if dead else mix(PRINT, PLAN, .74)
            d.polygon([(a[0] + ox, a[1] + oy), (b[0] + ox, b[1] + oy), (b[0] - ox, b[1] - oy), (a[0] - ox, a[1] - oy)], fill=fill)
    # the ways open from where he stands: lit pale cyan
    for cu in LINKS[here]:
        a, b = at(*here), at(here[0] + 1, cu)
        ang = math.atan2(b[1] - a[1], b[0] - a[0])
        ox, oy = -math.sin(ang) * lane / 2, math.cos(ang) * lane / 2
        d.polygon([(a[0] + ox, a[1] + oy), (b[0] + ox, b[1] + oy), (b[0] - ox, b[1] - oy), (a[0] - ox, a[1] - oy)], fill=TILE)

    # rooms, each with its door on the corridor side, and the guards' mark in it
    for r, row in FLOOR.items():
        for c, kind in row:
            x, y = at(r, c)
            big = kind in ("middle", "post", "boss")
            w2 = rs * (1.5 if big else 1) / 2
            h2 = rs / 2
            dead = (r, c) in gone
            fill = WASH if dead else (CREAM_L if (r, c) in taken else PLAN)
            if (r - 1, c) in [(here[0], cu) for cu in []]:
                pass
            if r == here[0] + 1 and c in LINKS[here]:
                fill = TILE
            d.rectangle((x - w2, y - h2, x + w2, y + h2), fill=fill, outline=mix(PRINT, PLAN, .45) if dead else PRINT, width=int(3 * u))
            if kind == "boss":
                for k in range(1, 6):  # the printed stair
                    yy = y - h2 + 2 * h2 * k / 6
                    d.line((x - w2 + 4 * u, yy, x + w2 - 4 * u, yy), fill=mix(PRINT, PLAN, .5), width=int(1.5 * u))
            if not dead:
                mark(im, d, kind, x, y, rs * .74, u, seed=r * 10 + c)
            else:  # out of reach: its mark faint under the wash
                sub = Image.new("RGB", im.size, WASH)
                mark(im, ImageDraw.Draw(sub), kind, x, y, rs * .74, u, seed=r * 10 + c)
                m = Image.new("L", im.size, 0)
                ImageDraw.Draw(m).rectangle((x - w2 + 3 * u, y - h2 + 3 * u, x + w2 - 3 * u, y + h2 - 3 * u), fill=110)
                im.paste(sub, (0, 0), m)
                d = ImageDraw.Draw(im)
            if kind == "hard" and r <= past_rows and (r, c) not in taken:  # left behind: it has gone up ahead of him
                chalk(im, [(x + w2 + 6 * u, y + h2 * .2), (x + w2 + 6 * u, y - h2 - 22 * u)], 6 * u, seed=r * 7 + c)
                chalk(im, [(x + w2 - 6 * u, y - h2 - 8 * u), (x + w2 + 6 * u, y - h2 - 24 * u), (x + w2 + 18 * u, y - h2 - 8 * u)], 6 * u, seed=r * 7 + c + 1)
                d = ImageDraw.Draw(im)

    # the ways shut: every door below him he did not take, barred in his chalk on the corridor's mouth
    for (r, c), ups in LINKS.items():
        if (r, c) in taken and r < past_rows:
            for cu in ups:
                if (r + 1, cu) not in taken:
                    a, b = at(r, c), at(r + 1, cu)
                    t = (rs * .78) / max(math.dist(a, b), 1)
                    mx_, my_ = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
                    ang = math.atan2(b[1] - a[1], b[0] - a[0])
                    ox, oy = -math.sin(ang) * lane * 1.1, math.cos(ang) * lane * 1.1
                    chalk(im, [(mx_ + ox, my_ + oy), (mx_ - ox, my_ - oy)], 7 * u, seed=r * 13 + cu)
    # the way taken: solid chalk through the middle of each room, and a tally on every door he shut
    pts = [at(*p) for p in TAKEN]
    chalk(im, pts, 9 * u, seed=77)
    for r, c in TAKEN[1:-1]:
        x, y = at(r, c)
        tally(ImageDraw.Draw(im), x - rs * .48, y - rs * .5, rs * .24, 1, PINK, max(2, int(3 * u)))
    # the course he has plotted ahead: chalk in dashes
    chalk(im, [at(*p) for p in PLOTTED], 7 * u, seed=88, dash=(1, 1))
    d = ImageDraw.Draw(im)
    # where he is: his own face, pinned
    hx, hy = at(*here)
    r = rs * .58
    from frame import avatar
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).ellipse((hx - r + 5 * u, hy - r + 7 * u, hx + r + 5 * u, hy + r + 7 * u), fill=255)
    glow(im, sh, mix(INK, PLAN, .4), .4, 3 * u)
    avatar(im, hx, hy, r, u * 1.2, face)
    return at, rs


def key_card(im, box, u):
    """The key the guards' plan carries: each mark and its plain word (story 6.1)."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).rectangle((x0 + 6 * u, y0 + 8 * u, x1 + 6 * u, y1 + 8 * u), fill=255)
    glow(im, sh, mix(INK, TILE, .5), .3, 5 * u)
    d = ImageDraw.Draw(im)
    d.rectangle(box, fill=PLAN, outline=PRINT, width=int(3 * u))
    text(d, ((x0 + x1) / 2, y0 + 30 * u), "KEY", 30 * u, PRINT, anchor="mm")
    d.line((x0 + 16 * u, y0 + 52 * u, x1 - 16 * u, y0 + 52 * u), fill=PRINT, width=int(2 * u))
    n = len(KEY)
    rowh = (y1 - y0 - 70 * u) / n
    s = min(rowh * .7, 54 * u)
    for i, (kind, word) in enumerate(KEY):
        cy = y0 + 64 * u + rowh * (i + .5)
        mark(im, d, kind, x0 + 22 * u + s / 2, cy, s, u, seed=200 + i)
        text(d, (x0 + 36 * u + s, cy + 2 * u), word, min(32 * u, rowh * .5), INK)
    return box


def boss_page(im, box, u, pic, name, rule):
    """The boss's page from the book, pinned beside the stair: a picture, its name and its rule, the client's type."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).rectangle((x0 + 6 * u, y0 + 8 * u, x1 + 6 * u, y1 + 8 * u), fill=255)
    glow(im, sh, mix(INK, TILE, .5), .3, 5 * u)
    d = ImageDraw.Draw(im)
    d.rectangle(box, fill=PAPER, outline=mix(INK, PAPER, .4), width=int(2 * u))
    for k in range(3):  # the binder's holes
        hy = y0 + (y1 - y0) * (.2 + .3 * k)
        d.ellipse((x0 + 7 * u, hy - 5 * u, x0 + 17 * u, hy + 5 * u), fill=mix(TILE, INK, .2))
    pw = (x0 + 26 * u, y0 + 14 * u, x1 - 12 * u, y0 + 14 * u + (x1 - x0 - 38 * u) * .62)
    if pic is not None:
        p = pic.convert("RGB")
        tw, th = int(pw[2] - pw[0]), int(pw[3] - pw[1])
        sc = max(tw / p.width, th / p.height)
        p = p.resize((int(p.width * sc) + 1, int(p.height * sc) + 1), Image.LANCZOS)
        ox, oy = (p.width - tw) // 2, (p.height - th) // 2
        im.paste(p.crop((ox, oy, ox + tw, oy + th)), (int(pw[0]), int(pw[1])))
    d.rectangle(pw, outline=INK, width=int(2 * u))
    text(d, (pw[0], pw[3] + 22 * u), name, 24 * u, INK)
    text(d, (pw[0], pw[3] + 50 * u), rule, 19 * u, TEAL)
    # the pin
    d.ellipse(((x0 + x1) / 2 - 9 * u, y0 - 6 * u, (x0 + x1) / 2 + 9 * u, y0 + 12 * u), fill=PINK, outline=INK, width=int(2 * u))
