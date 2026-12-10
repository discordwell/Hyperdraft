"""The video frame of style draft-1 (*On Air*), drawn in code: every screen is his video as it is watched.

LN18 (owner, 2026-12-10, example, built first as given): "You could make it look like a video and your protagonist is
the beast of [the video site]." LN17 (owner, 2026-12-10, example, built first as given): "You could make the next turn
button look like a [video site] play, with references to like and subscribe." The platform's name is in brackets, as
the bible keeps it: the names check would rightly stop it. Both within LN24 (maintainer, 2026-12-10): the
dress is a made-up video site's own, which has no name; no real site's name, logo, mark, layout or type.

- The video's own bar (story section 9, "Top bar"): the host, health, prize money, trophies, the hard fights loose
  ahead, the act, the thumbs-up, the view count, the deck, the plan. The thumbs-up is his own furry hand, and the
  bell sits by his name: dress, never a resource or a control.
- The Route bar under it: his chalk line in three parts, one an act. No knob, no time, no red, and it cannot be dragged.
- The picture in a player frame: a rounded window on the site's own paper. Not a viewfinder: no corners, no dot, no
  battery, no feed grid.
- The play disc: the end-turn control, a pink chalk triangle on a paper disc, labelled End turn.
- Energy as his chalk tallies on a paper disc.
- Captions: who speaks and the line, on paper under the picture's top edge. Used by scenes, never over a fight.
"""
import math
import random

from PIL import Image, ImageDraw, ImageFilter

from kit import *  # noqa: F403

BAR = 56  # the video's own bar, in units
ROUTE = 26  # the Route bar under it
TOP = BAR + ROUTE
INSET = 10  # the player frame's margin on the site's page
RADIUS = 22


# ---- hand-made strokes ----------------------------------------------------------------------------------------------

def chalk(im, pts, width, col=PINK, seed=1, dash=None):
    """A line of his chalk: a few passes of a broken stroke, so it reads as chalk and not as print."""
    rnd = random.Random(seed)
    layer = Image.new("L", im.size, 0)
    ld = ImageDraw.Draw(layer)
    segs = []
    for a, b in zip(pts, pts[1:]):
        n = max(2, int(math.dist(a, b) / max(width * 1.2, 1)))
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n
            segs.append(((a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0), (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)))
    for k, (p, q) in enumerate(segs):
        if dash and (k // dash[0]) % 2 == 1:
            continue
        for _ in range(2):
            j = width * .18
            p2 = (p[0] + rnd.uniform(-j, j), p[1] + rnd.uniform(-j, j))
            q2 = (q[0] + rnd.uniform(-j, j), q[1] + rnd.uniform(-j, j))
            ld.line((p2, q2), fill=rnd.randint(170, 255), width=int(max(1, width * rnd.uniform(.7, 1.0))))
    # the grain: a scatter of tiny gaps
    px = layer.load()
    w, h = layer.size
    for _ in range(int(len(segs) * width * .9)):
        p, q = segs[rnd.randrange(len(segs))]
        t = rnd.random()
        x = int(p[0] + (q[0] - p[0]) * t + rnd.uniform(-width / 2, width / 2))
        y = int(p[1] + (q[1] - p[1]) * t + rnd.uniform(-width / 2, width / 2))
        if 0 <= x < w and 0 <= y < h:
            px[x, y] = int(px[x, y] * .35)
    im.paste(Image.new("RGB", im.size, col), (0, 0), layer)


def grease(d, pts, width, col=GREASE, seed=2, closed=False):
    """A guard's grease-pencil mark: a quick, slightly wobbly wax stroke with round ends."""
    rnd = random.Random(seed)
    pts = list(pts) + ([pts[0]] if closed else [])
    out = []
    for a, b in zip(pts, pts[1:]):
        n = max(2, int(math.dist(a, b) / (width * 2)))
        for i in range(n):
            t = i / n
            out.append((a[0] + (b[0] - a[0]) * t + rnd.uniform(-1, 1) * width * .12, a[1] + (b[1] - a[1]) * t + rnd.uniform(-1, 1) * width * .12))
    out.append(pts[-1])
    d.line(out, fill=col, width=int(width), joint="curve")
    r = width / 2
    for p in (out[0], out[-1]):
        d.ellipse((p[0] - r, p[1] - r, p[0] + r, p[1] + r), fill=col)


def ring(cx, cy, rx, ry, n=28, turns=1.08, start=-1.9):
    return [(cx + rx * math.cos(start + 2 * math.pi * turns * i / n), cy + ry * math.sin(start + 2 * math.pi * turns * i / n)) for i in range(n + 1)]


# ---- the bar's own glyphs -------------------------------------------------------------------------------------------

def thumb(d, x, y, s, u):
    """His thumbs-up: a furry plum fist seen from the side, knuckles to the right, the thumb straight up with his chalk
    on its tip, and a cuff of fur at the wrist. Dress only."""
    h = s / 2
    w = max(2, int(2.2 * u))
    # the cuff of fur at the wrist, on the left
    d.rectangle((x - h * .95, y - h * .05, x - h * .45, y + h * .95), fill=PLUM_L, outline=INK, width=w)
    for k in range(3):
        fy = y + h * (.08 + k * .3)
        d.polygon([(x - h * .95, fy), (x - h * 1.18, fy + h * .13), (x - h * .95, fy + h * .26)], fill=PLUM_L, outline=INK)
    # the thumb, up
    d.rounded_rectangle((x - h * .5, y - h * 1.05, x - h * .02, y + h * .25), radius=h * .24, fill=PLUM, outline=INK, width=w)
    d.rounded_rectangle((x - h * .46, y - h * 1.02, x - h * .06, y - h * .74), radius=h * .2, fill=PINK)
    # the fist, and four knuckles stacked on its right
    d.rounded_rectangle((x - h * .5, y - h * .1, x + h * .45, y + h * .95), radius=h * .25, fill=PLUM, outline=INK, width=w)
    for k in range(4):
        fy = y - h * .1 + k * h * .262
        d.rounded_rectangle((x + h * .05, fy, x + h * .78, fy + h * .3), radius=h * .14, fill=PLUM, outline=INK, width=max(1, w * 3 // 4))


def bell(d, x, y, s, col=INK, u=1):
    """The bell by his name: the Site's own alarm bell, a round gong on a wall plate, ringing (LN25: the dress may
    joke). Dress only."""
    h = s / 2
    w = max(1, int(2 * u))
    d.rectangle((x - h * .18, y + h * .55, x + h * .18, y + h * .95), fill=col)
    d.ellipse((x - h * .72, y - h * .72, x + h * .72, y + h * .72), fill=PAPER, outline=col, width=w * 2)
    d.ellipse((x - h * .22, y - h * .22, x + h * .22, y + h * .22), fill=col)
    for side in (-1, 1):  # it is ringing
        d.arc((x - h * 1.15, y - h * 1.15, x + h * 1.15, y + h * 1.15), 200 if side < 0 else -20, 240 if side < 0 else 20, fill=col, width=w)


def hardmark(d, x, y, s, u, seed=5):
    """The guards' mark for a Hard fight: a grease cross, ringed in red."""
    h = s / 2
    w = max(2, s * .13)
    grease(d, [(x - h * .45, y - h * .45), (x + h * .45, y + h * .45)], w, seed=seed)
    grease(d, [(x + h * .45, y - h * .45), (x - h * .45, y + h * .45)], w, seed=seed + 1)
    grease(d, ring(x, y, h * .92, h * .86), w * .8, RED_GREASE, seed=seed + 2)


def play_triangle(d, x, y, s, fill, outline=INK, w=3):
    h = s / 2
    d.polygon([(x - h * .62, y - h * .78), (x + h * .82, y), (x - h * .62, y + h * .78)], fill=fill, outline=outline, width=int(w))


# ---- the video's own bar and its Route bar --------------------------------------------------------------------------

def head_of(sprite):
    """The Beast's face for the host's avatar: the top of his idle, cropped round."""
    a = sprite.getchannel("A").getbbox()
    sp = sprite.crop(a)
    side = int(sp.width * .62)
    x0 = int(sp.width * .2)
    return sp.crop((x0, 0, x0 + side, side))


def avatar(im, x, y, r, u, face):
    d = ImageDraw.Draw(im)
    d.ellipse((x - r, y - r, x + r, y + r), fill=TILE_L)
    f = face.resize((int(r * 2), int(r * 2)), Image.LANCZOS)
    m = Image.new("L", f.size, 0)
    ImageDraw.Draw(m).ellipse((0, 0, f.width - 1, f.height - 1), fill=255)
    m = Image.composite(f.getchannel("A"), Image.new("L", f.size, 0), m)
    im.paste(f, (int(x - r), int(y - r)), m)
    d.ellipse((x - r, y - r, x + r, y + r), outline=PINK, width=int(3 * u))


def videobar(im, W, u, *, act, place, hp, mx, money, relics, loose, route, face, likes=99, watching=212, deck=14):
    """The video's own bar and the Route bar under it. route = (act index 0..2, rows done 0..12). Returns the y under it."""
    d = ImageDraw.Draw(im)
    h = BAR * u
    narrow = W / u < 1700
    d.rectangle((0, 0, W, h), fill=PAPER)
    x = 16 * u
    avatar(im, x + 20 * u, h / 2, 20 * u, u, face)
    d = ImageDraw.Draw(im)
    x += 48 * u
    if not narrow:
        text(d, (x, h / 2 + 2 * u), "The Beast", 26 * u, INK)
        x += d.textlength("The Beast", font=font(26 * u)) + 10 * u
    bell(d, x + 10 * u, h / 2 - 1 * u, 20 * u, STEEL_D)
    x += 34 * u
    d.line((x, h * .25, x, h * .75), fill=STEEL, width=int(2 * u))
    x += 16 * u
    glyph(d, "cross", x + 10 * u, h / 2, 22 * u, GREEN)
    text(d, (x + 26 * u, h / 2 + 2 * u), f"{hp}/{mx}", 27 * u, INK)
    x += 26 * u + d.textlength(f"{hp}/{mx}", font=font(27 * u)) + 18 * u
    glyph(d, "coins", x + 10 * u, h / 2, 22 * u, STEEL_D)
    text(d, (x + 26 * u, h / 2 + 2 * u), str(money), 27 * u, INK)
    x += 26 * u + d.textlength(str(money), font=font(27 * u)) + 16 * u
    for r in relics:
        sp = r.copy()
        sp.thumbnail((int(36 * u), int(36 * u)), Image.LANCZOS)
        im.paste(sp, (int(x), int(h / 2 - sp.height / 2)), sp)
        x += 40 * u
    d = ImageDraw.Draw(im)
    if loose:  # the hard fights left behind, gone up ahead of him: the guards' mark with his chalk arrow, and the count
        x += 6 * u
        hardmark(d, x + 13 * u, h / 2 + 2 * u, 26 * u, u)
        chalk(im, [(x + 30 * u, h / 2 + 12 * u), (x + 30 * u, h / 2 - 12 * u)], 4 * u, seed=31)
        chalk(im, [(x + 23 * u, h / 2 - 4 * u), (x + 30 * u, h / 2 - 13 * u), (x + 37 * u, h / 2 - 4 * u)], 4 * u, seed=32)
        d = ImageDraw.Draw(im)
        text(d, (x + 44 * u, h / 2 + 2 * u), str(loose), 27 * u, INK)
    text(d, (W / 2 + (40 * u if narrow else 0), h / 2 + 2 * u), f"{act}  ·  {place}", 26 * u, INK, anchor="mm")
    # the right: the menu, the plan, the deck, then the dress
    xr = W - 28 * u
    glyph(d, "menu", xr, h / 2, 20 * u, INK)
    xr -= 44 * u
    glyph(d, "plan", xr, h / 2, 22 * u, INK)
    xr -= 34 * u
    text(d, (xr, h / 2 + 2 * u), str(deck), 27 * u, INK, anchor="rm")
    xr -= d.textlength(str(deck), font=font(27 * u)) + 18 * u
    glyph(d, "card", xr, h / 2, 22 * u, INK)
    xr -= 28 * u
    d.line((xr, h * .25, xr, h * .75), fill=STEEL, width=int(2 * u))
    xr -= 14 * u
    seen = f"{watching:,} watching from the shelters" if not narrow else f"{watching:,} watching"
    text(d, (xr, h / 2 + 2 * u), seen, 24 * u, STEEL_D, anchor="rm")
    xr -= d.textlength(seen, font=font(24 * u)) + 20 * u
    glyph(d, "eye", xr, h / 2, 22 * u, STEEL_D)
    xr -= 26 * u
    text(d, (xr, h / 2 + 2 * u), str(likes), 24 * u, STEEL_D, anchor="rm")
    xr -= d.textlength(str(likes), font=font(24 * u)) + 22 * u
    thumb(d, xr - 6 * u, h / 2 + 1 * u, 30 * u, u)
    # the Route bar
    y0, y1 = h, h + ROUTE * u
    d.rectangle((0, y0, W, y1), fill=CREAM_L)
    d.line((0, y1, W, y1), fill=INK, width=int(3 * u))
    d.line((0, y0, W, y0), fill=mix(INK, PAPER, .6), width=int(1.5 * u))
    text(d, (16 * u, (y0 + y1) / 2 + 2 * u), "ROUTE", 19 * u, INK)
    tx0, tx1 = 84 * u, W - 18 * u
    gap = 14 * u
    part = (tx1 - tx0 - 2 * gap) / 3
    ty = (y0 + y1) / 2
    ai, rows = route
    for k in range(3):
        px0 = tx0 + k * (part + gap)
        rr(d, (px0, ty - 5 * u, px0 + part, ty + 5 * u), 5 * u, fill=mix(STEEL, PAPER, .55), outline=mix(INK, PAPER, .35), width=1.5 * u)
        for r in range(1, 12):  # a tick a row of the floor's plan
            tx = px0 + part * r / 12
            d.line((tx, ty - 3 * u, tx, ty + 3 * u), fill=mix(INK, PAPER, .55), width=int(1.2 * u))
    for k in range(ai + 1):
        px0 = tx0 + k * (part + gap)
        done = part if k < ai else part * rows / 12
        if done > 0:
            chalk(im, [(px0 + 3 * u, ty), (px0 + done, ty)], 8 * u, seed=40 + k)
    return y1


def player_frame(im, top, u, W, H):
    """The picture's window on the site's page: everything outside it is the page's paper, and a thin ink line holds it."""
    m = Image.new("L", im.size, 255)
    ImageDraw.Draw(m).rounded_rectangle((INSET * u, top + INSET * .6 * u, W - INSET * u, H - INSET * u), radius=RADIUS * u, fill=0)
    im.paste(Image.new("RGB", im.size, PAPER), (0, 0), m)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((INSET * u, top + INSET * .6 * u, W - INSET * u, H - INSET * u), radius=RADIUS * u, outline=INK, width=int(3 * u))


def play_disc(im, cx, cy, r, u, label="End turn", aside=None, aside_right=False):
    """The end-turn control: a pink chalk play triangle on a paper disc, and its words under it. LN17 (owner,
    2026-12-10, example, built first as given): "make the next turn button look like a [video site] play, with
    references to like and subscribe." The label says what it does; the aside is his chalk under it, the joke the screen is in on
    (LN25)."""
    d = ImageDraw.Draw(im)
    sh = Image.new("L", im.size, 0)
    ImageDraw.Draw(sh).ellipse((cx - r, cy - r + 6 * u, cx + r, cy + r + 6 * u), fill=255)
    glow(im, sh, mix(INK, FLOOR, .3), .35, 3 * u)
    d = ImageDraw.Draw(im)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=PAPER, outline=INK, width=int(5 * u))
    d.ellipse((cx - r * .84, cy - r * .84, cx + r * .84, cy + r * .84), outline=mix(INK, PAPER, .75), width=int(2 * u))
    play_triangle(d, cx + r * .1, cy, r * 1.05, PINK, INK, 4 * u)
    tw = d.textlength(label, font=font(28 * u))
    rr(d, (cx - tw / 2 - 12 * u, cy + r + 8 * u, cx + tw / 2 + 12 * u, cy + r + 44 * u), 16 * u, fill=PAPER, outline=INK, width=2.5 * u)
    text(d, (cx, cy + r + 27 * u), label, 28 * u, INK, anchor="mm")
    if aside:
        aw = d.textlength(aside, font=font(19 * u, "round"))
        ax, ay = (cx + r + 20 * u + aw / 2, cy) if aside_right else (cx, cy - r - 25 * u)
        rr(d, (ax - aw / 2 - 10 * u, ay - 15 * u, ax + aw / 2 + 10 * u, ay + 15 * u), 12 * u, fill=PAPER, outline=mix(INK, PAPER, .5), width=1.5 * u)
        d.text((ax, ay), aside, font=font(19 * u, "round"), fill=PINK, anchor="mm")


def energy(im, cx, cy, r, u, n, of):
    """Energy: his chalk tallies on a paper disc, the count under them."""
    d = ImageDraw.Draw(im)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=PAPER, outline=INK, width=int(4 * u))
    gap = r * .3
    x0 = cx - gap * (of - 1) / 2
    for i in range(of):
        x = x0 + i * gap
        col = PINK if i < n else mix(STEEL, PAPER, .3)
        chalk(im, [(x + r * .06, cy - r * .5), (x - r * .06, cy + r * .2)], 7 * u, col, seed=60 + i)
    d = ImageDraw.Draw(im)
    text(d, (cx, cy + r * .55), f"{n}/{of}", 24 * u, INK, anchor="mm")


def caption(im, x, y, u, who, line, maxw):
    """A caption: who speaks, then the line, on a paper chip. Returns the y under it."""
    d = ImageDraw.Draw(im)
    px = 27 * u
    words, rows, cur = line.split(), [], ""
    lead = f"{who}: " if who else ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(lead + t if not rows else t, font=font(px, "round")) > maxw - 40 * u and cur:
            rows.append(cur)
            cur = wd
        else:
            cur = t
    rows.append(cur)
    lh = px * 1.35
    w = max(d.textlength(lead + rows[0], font=font(px, "round")), *(d.textlength(r, font=font(px, "round")) for r in rows[1:])) if len(rows) > 1 else d.textlength(lead + rows[0], font=font(px, "round"))
    box = (x, y, x + w + 36 * u, y + lh * len(rows) + 22 * u)
    rr(d, box, 14 * u, fill=PAPER, outline=INK, width=2.5 * u)
    yy = y + 11 * u + lh / 2
    for i, r in enumerate(rows):
        xx = x + 18 * u
        if i == 0 and who:
            d.text((xx, yy), lead, font=font(px, "round"), fill=TEAL, anchor="lm")
            xx += d.textlength(lead, font=font(px, "round"))
        d.text((xx, yy), r, font=font(px, "round"), fill=INK, anchor="lm")
        yy += lh
    return box[3]
