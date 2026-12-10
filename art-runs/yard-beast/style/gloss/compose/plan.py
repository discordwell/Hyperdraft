"""The plan of a floor, drawn in code: the run between fights (story 6.1 to 6.3; LN21, LN22, LN23; B5.27).

The Site's own drawing of the floor, seen from above, off the wall of the guard post at the foot of its stair: slate-blue
print on pale paper, rooms and the corridors between them, the two rooms every route crosses printed with their names,
a title block and the sheet's grid. Over the print, what people added by hand:

- the guards' grease pencil: the kind of every room, as they saw it before they ran (a cross; a cross ringed in red,
  their Keter mark; a question mark; a crate; two bunks; the tray lift's hatch; the stair);
- his chalk: the way he has walked (solid, with one tally on the door of every room he cleared), the way he means to
  take (dashed: the player's own plotting), a bar across the door of every room he can no longer reach, and an arrow
  up beside each hard room he left behind (its thing is climbing ahead of him, to the gate);
- his face, pinned on the room he is in.

A glance says where he is and what is being chosen (B5.27): the way taken is chalk, the ways open are the rooms under
a lemon highlighter's wash, and the ways shut are washed grey and barred. Every room's kind and every corridor is on
the sheet before he chooses (LN22's golden rule). A room has a door of its own for each corridor, so the drawing joins
only what the graph joins, and each path is one line.

The rows are the bible's days: 0 the guard post, 1 the cold open, 6 the middle room and 10 the last guard post (every
route crosses both), 11 the Rest rooms, 12 the stair with the boss's page pinned beside it.

`beyond=True` draws one step past the asked map (L138; LN23, "a little extra style"): the sheet as a thing the night
happened to. Its folds, a torn corner under tape, the guards' second, frightened marks beside the hard rooms, and his
own doodles in chalk: a cage drawn round the stair, and a tally for every room he has shut.
"""
import math
import random

from PIL import Image, ImageDraw

from frame import *  # noqa: F403

COLS = 7
HIGHLIGHT = (246, 236, 120)  # a lemon wash over the rooms he can enter next
ROWS = 13

# (row, col) -> kind; a "wide" room spans three columns. The spine rooms carry the plan's own printed name.
ROOMS = {
    (0, 3): ("post", "GUARD POST"),
    (1, 3): ("fight", "BLOCK D"),
    (2, 1): ("fight", "LAUNDRY"), (2, 3): ("unknown", "SHOWERS"), (2, 5): ("fight", "STORE"),
    (3, 0): ("unknown", "DRYING RM"), (3, 2): ("fight", "BLOCK C"), (3, 4): ("stores", "LINEN"), (3, 6): ("fight", "BLOCK E"),
    (4, 1): ("shop", "TRAY LIFT"), (4, 3): ("fight", "BOILER RM"), (4, 5): ("unknown", "PUMP RM"),
    (5, 0): ("fight", "BLOCK B"), (5, 2): ("hard", "ISOLATION"), (5, 4): ("rest", "BUNK RM"), (5, 6): ("hard", "OLD WING"),
    (6, 3): ("middle", "DAY ROOM"),
    (7, 1): ("fight", "GYM"), (7, 3): ("hard", "DEEP STORE"), (7, 5): ("unknown", "CHAPEL"),
    (8, 0): ("stores", "LOCKERS"), (8, 2): ("fight", "BLOCK A"), (8, 4): ("shop", "TRAY LIFT"), (8, 6): ("fight", "KENNEL"),
    (9, 1): ("unknown", "RECORDS"), (9, 3): ("fight", "SECURE"), (9, 5): ("hard", "OBSERVATION"),
    (10, 3): ("post", "GUARD POST"),
    (11, 2): ("rest", "BUNK RM"), (11, 4): ("rest", "BUNK RM"),
    (12, 3): ("boss", "STAIR"),
}
WIDE = {(0, 3), (6, 3), (10, 3)}


def _edges():
    """Every corridor from a room to a room above it. No two cross: each runs to its own column or a neighbour's."""
    out = set()
    by_row = {}
    for (r, c) in ROOMS:
        by_row.setdefault(r, []).append(c)
    for r in range(ROWS - 1):
        lower, upper = sorted(by_row[r]), sorted(by_row[r + 1])
        for c in lower:
            for c2 in upper:
                if (r, c) in WIDE or (r + 1, c2) in WIDE or (r, c) == (1, 3) or abs(c - c2) == 1:
                    out.add(((r, c), (r + 1, c2)))
                elif r + 1 in (11, 12) and abs(c - c2) <= 1:
                    out.add(((r, c), (r + 1, c2)))
    return sorted(out)


EDGES = _edges()

# One run's state on Act 1's plan: where he has been, where he is, the way he means to take.
WALKED = [(0, 3), (1, 3), (2, 1), (3, 0), (4, 1), (5, 0), (6, 3), (7, 1)]
PLANNED = [(7, 1), (8, 2), (9, 3), (10, 3), (11, 2), (12, 3)]
LEFT_BEHIND = [(5, 2), (5, 6)]  # hard rooms he is past: their things climb ahead of him



GREY = (206, 210, 208)  # a room he can no longer reach: washed out, as chalk dust wipes a sheet


def reachable(frm):
    """Every room he can still get to from room `frm`, along the corridors, going up."""
    seen, todo = set(), [frm]
    while todo:
        a = todo.pop()
        for x, b in EDGES:
            if x == a and b not in seen:
                seen.add(b)
                todo.append(b)
    return seen


def draw_plan(im, box, u, face=None, seed=7, beyond=False):
    """Draw the floor's plan on its sheet inside box. Returns each room's centre on the image and the cell's size."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    # the sheet: pale paper, held to the wall by four drawing pins, with a soft shadow under it
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).rectangle((x0 + 8 * u, y0 + 10 * u, x1 + 8 * u, y1 + 10 * u), fill=255)
    glow(im, sh, mix(INK, WALL, .5), .35, 6 * u)
    d = ImageDraw.Draw(im)
    d.rectangle(box, fill=SHEET, outline=mix(PRINT, SHEET, .4), width=max(1, int(2 * u)))
    if beyond:  # the sheet was folded in four to fit a guard's pocket: two soft creases
        for a, b in (((x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)), (((x0 + x1) / 2, y0), ((x0 + x1) / 2, y1))):
            d.line((a, b), fill=mix(PRINT_L, SHEET, .55), width=max(1, int(3 * u)))
    m = 46 * u  # the sheet's margin, where the grid's numbers are printed
    gx0, gy0, gx1, gy1 = x0 + m, y0 + m * .8, x1 - m * .6, y1 - m * .8
    d.rectangle((gx0, gy0, gx1, gy1), outline=PRINT, width=max(1, int(2 * u)))
    cw, rh = (gx1 - gx0) / COLS, (gy1 - gy0) / ROWS
    for r in range(ROWS):  # the grid's numbers in the margin: the rows are the bible's days
        text(d, (gx0 - 14 * u, gy1 - (r + .5) * rh), str(r), 17 * u, PRINT, anchor="mm")
    for c in range(COLS):
        text(d, (gx0 + (c + .5) * cw, gy0 - 14 * u), "ABCDEFG"[c], 17 * u, PRINT, anchor="mm")

    def centre(rc):
        r, c = rc
        return gx0 + (c + .5) * cw, gy1 - (r + .5) * rh

    def room_box(rc):
        cx, cy = centre(rc)
        hw = (cw * 1.6 if rc in WIDE else cw * .37)
        hh = rh * .23
        return (cx - hw, cy - hh, cx + hw, cy + hh)

    def door_x(rc, other):
        """Where a corridor to `other` leaves or enters room rc: a door of its own for each corridor."""
        bx = room_box(rc)
        if rc in WIDE:
            return min(max(centre(other)[0], bx[0] + cw * .2), bx[2] - cw * .2)
        side = (other[1] > rc[1]) - (other[1] < rc[1])
        return centre(rc)[0] + side * cw * .22

    def legs(a, b):
        """The corridor from room a up to room b: up from a's door, along, and up into b's door."""
        ax, bx = door_x(a, b), door_x(b, a)
        ay, by = room_box(a)[1], room_box(b)[3]
        if abs(ax - bx) < 1:
            return [(ax, ay), (bx, by)]
        yt = (ay + by) / 2
        return [(ax, ay), (ax, yt), (bx, yt), (bx, by)]

    here = WALKED[-1]
    ahead = reachable(here)
    reach = {b for a, b in EDGES if a == here}
    walked = set(WALKED)
    shut = set(ROOMS) - ahead - walked  # the ways shut: every room he can no longer get to
    live = lambda a, b: (a in walked and b in walked) or ((a == here or a in ahead) and b in ahead)  # noqa: E731

    # corridors: the circulation tinted pale blue, as a plan tints it, with no wall lines; a shut way is washed grey
    hall = max(3, int(rh * .15))
    for a, b in EDGES:
        if not live(a, b):
            d.line(legs(a, b), fill=mix(GREY, SHEET, .45), width=hall, joint="curve")
    for a, b in EDGES:
        if live(a, b):
            d.line(legs(a, b), fill=mix(PRINT, SHEET, .62), width=hall, joint="curve")
    for rc in ROOMS:
        bx = room_box(rc)
        if rc in shut:
            d.rectangle(bx, fill=mix(GREY, SHEET, .35), outline=mix(PRINT, GREY, .7), width=max(1, int(2 * u)))
        else:  # the rooms in reach: his highlighter's wash (the player's choice)
            d.rectangle(bx, fill=HIGHLIGHT if rc in reach else SHEET, outline=PRINT, width=max(1, int(4 * u if rc in reach else 3 * u)))
    # the plan's own print: the names of the rooms every route crosses (a small room keeps its mark alone)
    for rc, (kind, name) in ROOMS.items():
        if rc in WIDE:
            bx = room_box(rc)
            text(d, ((bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2 + 1 * u), name, 18 * u, PRINT, anchor="mm")
    # the title block, printed in the sheet's corner
    tb = (gx1 - cw * 2.1, gy1 - rh * 1.85, gx1 - 6 * u, gy1 - 6 * u)
    d.rectangle(tb, fill=SHEET, outline=PRINT, width=max(1, int(2 * u)))
    th = (tb[3] - tb[1])
    text(d, (tb[0] + 10 * u, tb[1] + th * .24), "THE DEEP CELLS", 24 * u, PRINT)
    text(d, (tb[0] + 10 * u, tb[1] + th * .52), "LOWER FLOOR  ·  PLAN", 15 * u, PRINT)
    text(d, (tb[0] + 10 * u, tb[1] + th * .78), "SHEET 1 OF 3", 15 * u, PRINT)

    # the guards' grease pencil: every room's kind, faded where the way is shut but still read
    s = min(cw * .42, rh * .4)
    for i, (rc, (kind, name)) in enumerate(ROOMS.items()):
        cx, cy = centre(rc)
        if kind in KINDS:
            if rc in shut:
                layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
                mark(ImageDraw.Draw(layer), kind, cx, cy - rh * .04, s, seed=seed + i * 7)
                layer.putalpha(layer.getchannel("A").point(lambda v: int(v * .38)))
                im.paste(Image.alpha_composite(im.convert("RGBA"), layer).convert("RGB"))
                d = ImageDraw.Draw(im)
            else:
                mark(d, kind, cx, cy - rh * .04, s, seed=seed + i * 7)
            if beyond and kind == "hard":  # a guard's second thought beside a Keter: a frightened stroke and a dot
                bx = room_box(rc)
                grease(d, [(bx[0] - 16 * u, bx[1] - 2 * u), (bx[0] - 16 * u, bx[1] + rh * .26)], max(2, 5 * u), GREASE_RED, seed + i)
                grease(d, [(bx[0] - 16 * u, bx[1] + rh * .37), (bx[0] - 16 * u, bx[1] + rh * .41)], max(2, 6 * u), GREASE_RED, seed + i + 1)

    # his chalk: the way walked, the way meant, his tallies, the doors barred behind him, the hard rooms left behind
    def path(cells):
        out = []
        for a, b in zip(cells, cells[1:]):
            ca, cb = centre(a), centre(b)
            lg = legs(a, b)
            out.append([(lg[0][0], ca[1])] + lg + [(lg[-1][0], cb[1])])
        return out

    cw_ = max(3, 8 * u)
    for k_, seg in enumerate(path(WALKED)):
        chalk(d, seg, cw_, seed=seed + k_)
    for k_, seg in enumerate(path(PLANNED)):
        chalk(d, seg, cw_ * .95, seed=seed + 50 + k_, dashed=True)
    for rc in WALKED[1:-1]:
        bx = room_box(rc)
        chalk_tally(d, bx[2] - 18 * u, bx[1] + 6 * u, min(22 * u, rh * .4), 1, max(2, 4 * u), seed=seed + rc[0])
    for rc in sorted(shut):  # a short bar of chalk across the foot of a room he passed: that door is shut behind him
        if rc[0] <= here[0]:
            bx = room_box(rc)
            chalk(d, [(bx[0] + 6 * u, bx[3] + 5 * u), (bx[2] - 6 * u, bx[3] + 5 * u)], max(2, 4 * u), seed=seed + 70 + rc[0] + rc[1])
    for rc in LEFT_BEHIND:
        bx = room_box(rc)
        ax = bx[2] + 12 * u
        chalk(d, [(ax, bx[3]), (ax, bx[1] - 6 * u)], 5 * u, seed=seed + 90)
        chalk(d, [(ax - 9 * u, bx[1] + 6 * u), (ax, bx[1] - 8 * u), (ax + 9 * u, bx[1] + 6 * u)], 5 * u, seed=seed + 91)
    if beyond:  # his own doodles: a cage drawn round the stair, and his count of rooms shut in the sheet's corner
        bx = room_box((12, 3))
        cg = (bx[0] - 12 * u, bx[1] - 10 * u, bx[2] + 12 * u, bx[3] + 10 * u)
        chalk(d, [(cg[0], cg[1]), (cg[2], cg[1]), (cg[2], cg[3]), (cg[0], cg[3]), (cg[0], cg[1])], max(2, 4 * u), seed=seed + 120)
        for t in (.25, .5, .75):
            bxx = cg[0] + (cg[2] - cg[0]) * t
            chalk(d, [(bxx, cg[1]), (bxx, cg[3])], max(2, 3 * u), seed=seed + 121 + int(t * 8))
        chalk_tally(d, gx0 + 22 * u, gy0 + 16 * u, 34 * u, len(WALKED) - 1, max(2, 5 * u), seed=seed + 130)  # one a room shut
    # where he is: his face, pinned on the room
    hx, hy = centre(here)
    if face is not None:
        avatar(im, hx, hy, min(cw * .3, rh * .46), u, face)
        d = ImageDraw.Draw(im)
        d.ellipse((hx - 5 * u, hy - min(cw * .3, rh * .46) - 7 * u, hx + 5 * u, hy - min(cw * .3, rh * .46) + 3 * u), fill=PINK, outline=INK, width=max(1, int(1.5 * u)))  # the pin

    # drawing pins at the sheet's corners; one corner torn and taped in the step beyond
    for n_, (px, py) in enumerate(((x0 + 16 * u, y0 + 16 * u), (x1 - 16 * u, y0 + 16 * u), (x0 + 16 * u, y1 - 16 * u), (x1 - 16 * u, y1 - 16 * u))):
        if beyond and n_ == 1:
            d.polygon([(x1 - 58 * u, y0 - 2 * u), (x1 + 2 * u, y0 - 2 * u), (x1 + 2 * u, y0 + 50 * u)], fill=CREAM)  # the wall shows through the tear
            d.polygon([(x1 - 86 * u, y0 + 6 * u), (x1 - 22 * u, y0 - 16 * u), (x1 - 10 * u, y0 + 16 * u), (x1 - 74 * u, y0 + 38 * u)], fill=(236, 236, 214), outline=mix(STEEL, PAPER, .3))
            continue
        d.ellipse((px - 8 * u, py - 8 * u, px + 8 * u, py + 8 * u), fill=TILE, outline=INK, width=max(1, int(2 * u)))
    return {rc: centre(rc) for rc in ROOMS}, (cw, rh)


STATES = (("open", "Open now"), ("shut", "Door shut"), ("planned", "Your route"))


def key_card(im, box, u, seed=3):
    """The key: an index card the guards taped up beside the plan, each kind in the game's plain words (story 6.1),
    and under a rule the three states his marks give a room (B5.27): open now, door shut, the route he has plotted."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).rectangle((x0 + 6 * u, y0 + 8 * u, x1 + 6 * u, y1 + 8 * u), fill=255)
    glow(im, sh, mix(INK, WALL, .5), .3, 5 * u)
    d = ImageDraw.Draw(im)
    d.rectangle(box, fill=PAPER, outline=mix(INK, PAPER, .5), width=max(1, int(2 * u)))
    d.rectangle(((x0 + x1) / 2 - 40 * u, y0 - 12 * u, (x0 + x1) / 2 + 40 * u, y0 + 14 * u), fill=(236, 236, 214), outline=mix(STEEL, PAPER, .3))  # tape
    text(d, (x0 + 18 * u, y0 + (y1 - y0) * .07), "KEY", 26 * u, GREASE)
    n = len(KINDS) + len(STATES)
    step = (y1 - y0) * .88 / (n + .4)
    for i, kind in enumerate(KINDS):
        cy = y0 + (y1 - y0) * .12 + (i + .5) * step
        mark(d, kind, x0 + 44 * u, cy, min(step * .78, 44 * u), seed=seed + i * 3)
        text(d, (x0 + 84 * u, cy + 2 * u), KIND_WORD[kind], 26 * u, INK)
    ry = y0 + (y1 - y0) * .12 + len(KINDS) * step + step * .2
    d.line((x0 + 16 * u, ry, x1 - 16 * u, ry), fill=mix(INK, PAPER, .6), width=max(1, int(2 * u)))
    for i, (state, word) in enumerate(STATES):
        cy = ry + step * .2 + (i + .5) * step
        sw = (x0 + 22 * u, cy - step * .28, x0 + 66 * u, cy + step * .28)
        if state == "open":
            d.rectangle(sw, fill=HIGHLIGHT, outline=PRINT, width=max(1, int(3 * u)))
        elif state == "shut":
            d.rectangle(sw, fill=mix(GREY, SHEET, .35), outline=mix(PRINT, GREY, .7), width=max(1, int(2 * u)))
            chalk(d, [(sw[0] + 3 * u, sw[3] + 4 * u), (sw[2] - 3 * u, sw[3] + 4 * u)], max(2, 4 * u), seed=seed + 40)
        else:
            chalk(d, [(sw[0], cy), (sw[2] + 4 * u, cy)], max(3, 7 * u), seed=seed + 41, dashed=True)
        text(d, (x0 + 84 * u, cy + 2 * u), word, 24 * u, INK)


def boss_page(im, box, u, photo):
    """The boss's page from the book, pinned beside the stair: a photograph clipped to it and its one flat rule."""
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).rectangle((x0 + 5 * u, y0 + 7 * u, x1 + 5 * u, y1 + 7 * u), fill=255)
    glow(im, sh, mix(INK, SHEET, .5), .3, 4 * u)
    d = ImageDraw.Draw(im)
    d.rectangle(box, fill=PAPER, outline=mix(INK, PAPER, .45), width=max(1, int(2 * u)))
    for k in range(3):  # the binder's punched holes
        hy = y0 + (y1 - y0) * (.2 + .3 * k)
        d.ellipse((x0 + 7 * u, hy - 5 * u, x0 + 17 * u, hy + 5 * u), fill=mix(STEEL, PAPER, .3))
    pw = (x1 - x0) * .7
    ph = pw * .8
    px0, py0 = x0 + (x1 - x0 - pw) / 2 + 6 * u, y0 + 14 * u
    if photo is not None:
        p = photo.convert("RGBA")
        bg = Image.new("RGB", (int(pw), int(ph)), mix(WALL, PAPER, .3))
        k = min(pw * .95 / p.width, ph * .95 / p.height)
        q = p.resize((max(1, int(p.width * k)), max(1, int(p.height * k))), Image.LANCZOS)
        bg.paste(q, (int((pw - q.width) / 2), int(ph - q.height)), q)
        im.paste(bg, (int(px0), int(py0)))
        d = ImageDraw.Draw(im)
    d.rectangle((px0, py0, px0 + pw, py0 + ph), outline=INK, width=max(1, int(2 * u)))
    d.line((px0 + pw * .75, py0 - 8 * u, px0 + pw * .75, py0 + 22 * u), fill=STEEL_D, width=int(4 * u))  # the clip
    text(d, ((x0 + x1) / 2 + 6 * u, py0 + ph + 22 * u), "THE COUNTING MAN", 16 * u, INK, anchor="mm")
    text(d, ((x0 + x1) / 2 + 6 * u, py0 + ph + 46 * u), "Do not hide from it.", 17 * u, GREASE, anchor="mm")
