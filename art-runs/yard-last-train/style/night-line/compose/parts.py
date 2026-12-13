"""The kept style's parts drawn in code: intent tokens, status chips, plates, item icons, card frames with their rarity
mark, the energy gauge, the end-turn whistle, the run bar and the Devil's brand. Every part takes `k`, its scale: 1 at
the shell's 1024 by 768 box.

Glyphs are drawn, never generated (T6: "item icons, frames, intent tokens and status chips drawn in code"). Each is a
few flat shapes in one colour with a plum line, read at 16 px.
"""
import math

from PIL import Image, ImageDraw

from kit import *  # noqa: F401,F403
from kit import BLUE_FIRE, BONE, DANGER, INK_ON_PANEL, JADE, JADE_DEEP, LEMON, LEMON_WHITE, LILAC, PANEL, PANEL_LINE, PLUM_LINE, RASPBERRY, RASPBERRY_PALE, ROLE, ROSE, SLATE, SLATE_MID, STEEL, font, flat_panel, mix, text


def _poly(d, pts, cx, cy, s, fill, line=PLUM_LINE, w=1.5):
    p = [(cx + x * s, cy + y * s) for x, y in pts]
    d.polygon(p, fill=fill, outline=line, width=max(1, round(w * s / 10)))


def glyph(d, name, cx, cy, s):
    """One glyph in a box s wide, centred on (cx, cy)."""
    h = s / 2
    w = max(1, round(s / 11))
    if name == "hit":  # a blow: an eight-pointed burst
        pts = []
        for i in range(16):
            r = .5 if i % 2 == 0 else .2
            a = math.radians(i * 22.5 - 90)
            pts.append((math.cos(a) * r, math.sin(a) * r))
        _poly(d, pts, cx, cy, s, LEMON)
    elif name == "brand":  # the Devil's brand: a bar with a horn rising at each end
        brand_mark(d, cx, cy + .2 * s, s * .8, BLUE_FIRE, round(.13 * s))
    elif name == "guard":  # a cowcatcher seen side-on, as a shield
        _poly(d, [(-.42, -.42), (.42, -.42), (.42, .05), (0, .5), (-.42, .05)], cx, cy, s, STEEL)
        for x in (-.2, 0, .2):
            d.line([(cx + x * s, cy - .3 * s), (cx + x * s, cy + (.3 - abs(x)) * s)], fill=SLATE, width=w)
    elif name == "board":  # a ladder: climbing aboard
        for x in (-.25, .25):
            d.line([(cx + x * s, cy - .48 * s), (cx + x * s, cy + .48 * s)], fill=RASPBERRY_PALE, width=round(.11 * s))
        for y in (-.3, 0, .3):
            d.line([(cx - .25 * s, cy + y * s), (cx + .25 * s, cy + y * s)], fill=RASPBERRY_PALE, width=round(.09 * s))
    elif name == "track":  # a broken rail
        _poly(d, [(-.5, .05), (-.05, .05), (.02, -.08), (-.05, .2), (-.5, .2)], cx, cy, s, STEEL)
        _poly(d, [(.08, -.02), (.5, -.02), (.5, .13), (.05, .13), (.12, .03)], cx, cy, s, STEEL)
        for x in (-.38, -.18, .25, .42):
            d.rectangle([cx + (x - .05) * s, cy + .2 * s, cx + (x + .05) * s, cy + .42 * s], fill=SLATE_MID)
    elif name == "heat":  # a flame: Heat
        _poly(d, [(0, -.5), (.3, -.1), (.34, .2), (.16, .44), (-.16, .44), (-.34, .2), (-.26, -.06), (-.1, .06)], cx, cy, s, LEMON)
        _poly(d, [(0, -.05), (.14, .18), (.08, .36), (-.08, .36), (-.14, .18)], cx, cy, s, LEMON_WHITE, w=0.8)
    elif name == "car":  # a carriage: what an intent aims at
        d.rounded_rectangle([cx - .46 * s, cy - .3 * s, cx + .46 * s, cy + .18 * s], radius=.06 * s, fill=JADE, outline=PLUM_LINE, width=w)
        for x in (-.26, .26):
            d.ellipse([cx + (x - .13) * s, cy + .12 * s, cx + (x + .13) * s, cy + .38 * s], fill=STEEL, outline=PLUM_LINE, width=w)
    elif name == "energy":  # a small pressure gauge: energy
        d.ellipse([cx - .46 * s, cy - .46 * s, cx + .46 * s, cy + .46 * s], fill=BONE, outline=PLUM_LINE, width=w)
        d.line([(cx, cy + .05 * s), (cx + .26 * s, cy - .24 * s)], fill=PLUM_LINE, width=max(1, round(.1 * s)))
        d.arc([cx - .32 * s, cy - .32 * s, cx + .32 * s, cy + .32 * s], 160, 380, fill=JADE, width=max(1, round(.09 * s)))
    elif name == "up":  # a rise: stronger
        for y in (-.18, .14):
            d.line([(cx - .34 * s, cy + (y + .2) * s), (cx, cy + (y - .16) * s), (cx + .34 * s, cy + (y + .2) * s)], fill=JADE, width=round(.13 * s), joint="curve")
    elif name == "health":  # a heart
        r = .25 * s
        d.ellipse([cx - 2 * r, cy - .36 * s, cx, cy - .36 * s + 2 * r], fill=JADE)
        d.ellipse([cx, cy - .36 * s, cx + 2 * r, cy - .36 * s + 2 * r], fill=JADE)
        d.polygon([(cx - .48 * s, cy - .05 * s), (cx + .48 * s, cy - .05 * s), (cx, cy + .46 * s)], fill=JADE)
    elif name == "scrip":  # the Devil's paper money: a folded note
        d.polygon([(cx - .46 * s, cy - .28 * s), (cx + .46 * s, cy - .34 * s), (cx + .46 * s, cy + .28 * s), (cx - .46 * s, cy + .34 * s)], fill=JADE, outline=PLUM_LINE, width=w)
        d.ellipse([cx - .14 * s, cy - .14 * s, cx + .14 * s, cy + .14 * s], outline=LEMON_WHITE, width=w)
    elif name == "herd":  # a cow's head from the front: the herd aboard
        d.ellipse([cx - .5 * s, cy - .34 * s, cx - .14 * s, cy - .14 * s], fill=BONE)
        d.ellipse([cx + .14 * s, cy - .34 * s, cx + .5 * s, cy - .14 * s], fill=BONE)
        d.rounded_rectangle([cx - .24 * s, cy - .42 * s, cx + .24 * s, cy + .36 * s], radius=.2 * s, fill=BONE)
        d.rounded_rectangle([cx - .2 * s, cy + .1 * s, cx + .2 * s, cy + .44 * s], radius=.12 * s, fill=ROSE)
        d.ellipse([cx - .17 * s, cy - .2 * s, cx - .05 * s, cy - .08 * s], fill=PLUM_LINE)
        d.ellipse([cx + .05 * s, cy - .2 * s, cx + .17 * s, cy - .08 * s], fill=PLUM_LINE)
    elif name == "deck":  # a stack of cards
        for i, c in enumerate((SLATE_MID, LILAC, BONE)):
            o = (i - 1) * .1 * s
            d.rounded_rectangle([cx - .3 * s + o, cy - .42 * s - o, cx + .3 * s + o, cy + .42 * s - o], radius=.06 * s, fill=c, outline=PLUM_LINE, width=w)
    elif name == "hook":  # a crane's hook: a carriage taken
        d.line([(cx, cy - .5 * s), (cx, cy - .05 * s)], fill=RASPBERRY_PALE, width=round(.12 * s))
        d.arc([cx - .3 * s, cy - .2 * s, cx + .3 * s, cy + .45 * s], 0, 200, fill=RASPBERRY_PALE, width=round(.14 * s))
    elif name == "couple":  # two links: a card that can be installed in a carriage
        for x in (-.2, .2):
            d.rounded_rectangle([cx + (x - .3) * s, cy - .2 * s, cx + (x + .3) * s, cy + .2 * s], radius=.2 * s, outline=STEEL, width=max(1, round(.1 * s)))
    else:
        raise SystemExit(f"no glyph {name}")


def chip(d, x, y, glyph_name, n, k, times=1, fill=PANEL, colour=INK_ON_PANEL, line=PANEL_LINE):
    """An intent or status chip: a flat rounded square with a glyph, and its number beside it. Returns its right edge."""
    s = 26 * k
    label = "" if n is None else (f"{times}×{n}" if times > 1 else str(n))
    f = font(19 * k, "bold")
    tw = d.textlength(label, font=f) if label else 0
    w = s + (tw + 8 * k if label else 0) + 6 * k
    flat_panel(d, [x, y, x + w, y + s + 4 * k], r=6 * k, fill=fill, line=line, width=(2.5 if line != PANEL_LINE else 1.5) * k)
    glyph(d, glyph_name, x + 3 * k + s / 2, y + 2 * k + s / 2, s * .78)
    if label:
        text(d, (x + s + 6 * k, y + (s + 4 * k) / 2), label, f, colour, anchor="lm")
    return x + w


def plate(d, cx, top, w, hp, mx, k, ink, block=0, statuses=()):
    """The plate under a figure: Block's shield, health as numbers and a bar in its owner's ink, statuses under it."""
    h = 22 * k
    x0 = cx - w / 2
    flat_panel(d, [x0, top, x0 + w, top + h], r=6 * k, width=1.5 * k)
    x = x0 + 5 * k
    if block:
        glyph(d, "guard", x + 9 * k, top + h / 2, 17 * k)
        fb = font(15 * k, "bold")
        text(d, (x + 20 * k, top + h / 2), str(block), fb, INK_ON_PANEL, anchor="lm")
        x += 20 * k + d.textlength(str(block), font=fb) + 10 * k
    f = font(15 * k, "bold")
    label = f"{hp}/{mx}"
    text(d, (x, top + h / 2), label, f, INK_ON_PANEL, anchor="lm")
    x += d.textlength(label, font=f) + 6 * k
    bx1 = x0 + w - 6 * k
    d.rounded_rectangle([x, top + 7 * k, bx1, top + h - 7 * k], radius=3 * k, fill=mix(PANEL, (0, 0, 0), .35))
    d.rounded_rectangle([x, top + 7 * k, x + (bx1 - x) * hp / mx, top + h - 7 * k], radius=3 * k, fill=ink)
    sx = x0
    for g, n in statuses:
        sx = chip(d, sx, top + h + 4 * k, g, n, k * .8) + 4 * k
    return top + h


def intents(d, cx, bottom, items, k):
    """A figure's intent over its head: chips side by side, centred, their bottom at `bottom`."""
    widths = []
    probe = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    for g, n, times in items:
        widths.append(chip(probe, 0, 0, g, n, k, times))
    total = sum(widths) + 6 * k * (len(items) - 1)
    x = cx - total / 2
    for (g, n, times), w in zip(items, widths):
        chip(d, x, bottom - 30 * k, g, n, k, times)
        x += w + 6 * k


RARITY = {"common": STEEL, "uncommon": JADE, "rare": LEMON}


CARD = (134, 186)  # a card in hand at the shell's 1024 by 768 box: the client template's hand row is 186 tall


def _wrap(d, line, f, width, most):
    words, row, rows = line.split(), "", []
    for wd in words:
        t = (row + " " + wd).strip()
        if d.textlength(t, font=f) > width and row:
            rows.append(row)
            row = wd
        else:
            row = t
    rows.append(row)
    if len(rows) > most:
        raise SystemExit(f"a card's line does not fit its box in {most} rows: {line!r}")
    return rows


def card(pic, name, cost, play, install, rarity, k, role=None):
    """A card in hand, whole: the cost as a small gauge, the name, the picture with its carriage's paint as a stripe
    under it, then both uses in words (played, installed), and a coupling mark at its foot: it can go in a carriage.
    Rarity is the frame's line and two rivets. A line that does not fit its box stops the script: no word is cut."""
    W, H = round(CARD[0] * k), round(CARD[1] * k)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rc = RARITY[rarity]
    d.rounded_rectangle([0, 0, W - 1, H - 1], radius=10 * k, fill=PANEL, outline=rc, width=max(2, round(2.5 * k)))
    # the picture
    px0, py0, px1, py1 = round(8 * k), round(27 * k), W - round(8 * k), round(84 * k)
    p = pic.convert("RGB")
    ratio = (px1 - px0) / (py1 - py0)
    pw, ph = p.size
    if pw / ph > ratio:
        nw = round(ph * ratio)
        p = p.crop(((pw - nw) // 2, 0, (pw - nw) // 2 + nw, ph))
    else:
        nh = round(pw / ratio)
        p = p.crop((0, (ph - nh) // 2, pw, (ph - nh) // 2 + nh))
    im.paste(p.resize((px1 - px0, py1 - py0), Image.LANCZOS), (px0, py0))
    if role is not None:  # the paint of its carriage, so a card in hand and its car on the train read as one
        d.rectangle([px0, py1 - 5 * k, px1, py1], fill=ROLE[role])
    d.rectangle([px0, py0, px1, py1], outline=PLUM_LINE, width=max(1, round(1.5 * k)))
    # the name
    size = 13 * k
    while d.textlength(name, font=font(size, "title")) > W - 40 * k and size > 9 * k:
        size -= .5 * k
    text(d, (30 * k + (W - 38 * k) / 2, 14 * k), name, font(size, "title"), INK_ON_PANEL, anchor="mm")
    # the cost: a small pressure gauge
    r = 13 * k
    gx, gy = r - 1 * k, r - 1 * k
    d.ellipse([gx - r, gy - r, gx + r, gy + r], fill=BONE, outline=PLUM_LINE, width=max(1, round(2 * k)))
    for i in range(7):  # a gauge's ticks round the number: a cost is pressure, as energy is
        a = math.radians(150 + i * 40)
        d.line([(gx + math.cos(a) * r * .72, gy + math.sin(a) * r * .72), (gx + math.cos(a) * r * .9, gy + math.sin(a) * r * .9)], fill=PLUM_LINE, width=max(1, round(1.2 * k)))
    text(d, (gx, gy + 1 * k), str(cost), font(15 * k, "bold"), PLUM_LINE, anchor="mm")
    # both uses, in words
    fb = font(11 * k, "body")
    y = 90 * k
    for g, line, most in (("hit", play, 2), ("car", install, 3)):
        glyph(d, g, 15 * k, y + 8 * k, 13 * k)
        for i, rr in enumerate(_wrap(d, line, fb, W - 34 * k, most)):
            text(d, (26 * k, y + 1 * k + i * 12.5 * k), rr, fb, INK_ON_PANEL)
        y += (4 + most * 12.5) * k + 4 * k
        if g == "hit":
            d.line([(10 * k, y - 3 * k), (W - 10 * k, y - 3 * k)], fill=PANEL_LINE, width=max(1, round(k)))
    # the foot: a coupling mark, and the rarity's rivets
    glyph(d, "couple", W / 2, H - 10 * k, 15 * k)
    for x in (12 * k, W - 12 * k):
        d.ellipse([x - 3.5 * k, H - 13.5 * k, x + 3.5 * k, H - 6.5 * k], fill=rc, outline=PLUM_LINE)
    return im


def order_number(d, cx, cy, n, k, lit=False):
    """A car's place in the firing order, under it: 1 is nearest the locomotive. The next to fire is lit."""
    r = 10 * k
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=LEMON if lit else BONE, outline=PLUM_LINE, width=max(1, round(1.5 * k)))
    text(d, (cx, cy + .5 * k), str(n), font(13 * k, "bold"), PLUM_LINE, anchor="mm")


def gauge(d, cx, cy, r, n, mx, k):
    """Energy (L61): the boiler's pressure gauge, its needle at what is left, the number on its face."""
    d.ellipse([cx - r - 5 * k, cy - r - 5 * k, cx + r + 5 * k, cy + r + 5 * k], fill=STEEL, outline=PLUM_LINE, width=max(2, round(2.5 * k)))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=BONE, outline=PLUM_LINE, width=max(1, round(1.5 * k)))
    d.arc([cx - r * .8, cy - r * .8, cx + r * .8, cy + r * .8], 150, 390, fill=JADE, width=max(2, round(6 * k)))
    d.arc([cx - r * .8, cy - r * .8, cx + r * .8, cy + r * .8], 350, 390, fill=RASPBERRY, width=max(2, round(6 * k)))
    for i in range(9):
        a = math.radians(150 + i * 30)
        d.line([(cx + math.cos(a) * r * .62, cy + math.sin(a) * r * .62), (cx + math.cos(a) * r * .72, cy + math.sin(a) * r * .72)], fill=PLUM_LINE, width=max(1, round(1.5 * k)))
    a = math.radians(150 + 240 * n / max(1, mx))
    d.line([(cx, cy), (cx + math.cos(a) * r * .66, cy + math.sin(a) * r * .66)], fill=PLUM_LINE, width=max(2, round(3 * k)))
    d.ellipse([cx - 4 * k, cy - 4 * k, cx + 4 * k, cy + 4 * k], fill=PLUM_LINE)
    text(d, (cx, cy + r * .48), f"{n}/{mx}", font(r * .42, "bold"), PLUM_LINE, anchor="mm")


def whistle_button(d, cx, cy, k, label="End turn"):
    """End turn (L61): the engine's whistle on a flat disc, the plain words under it."""
    r = 40 * k
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=PANEL, outline=LEMON, width=max(2, round(3 * k)))
    # the whistle: a bell-mouthed steel tube on a valve, with a lever and a cord
    d.rounded_rectangle([cx - 9 * k, cy - 26 * k, cx + 9 * k, cy + 6 * k], radius=4 * k, fill=STEEL, outline=PLUM_LINE, width=max(1, round(1.5 * k)))
    d.rectangle([cx - 13 * k, cy - 30 * k, cx + 13 * k, cy - 24 * k], fill=STEEL, outline=PLUM_LINE, width=max(1, round(1.5 * k)))
    d.rectangle([cx - 6 * k, cy - 8 * k, cx + 6 * k, cy - 2 * k], fill=SLATE, outline=None)
    d.rounded_rectangle([cx - 14 * k, cy + 6 * k, cx + 14 * k, cy + 13 * k], radius=2 * k, fill=STEEL, outline=PLUM_LINE, width=max(1, round(1.5 * k)))
    d.line([(cx + 12 * k, cy + 9 * k), (cx + 25 * k, cy - 2 * k)], fill=STEEL, width=max(2, round(3 * k)))
    d.line([(cx + 25 * k, cy - 2 * k), (cx + 25 * k, cy + 18 * k)], fill=LEMON, width=max(1, round(2 * k)))
    puff = [(cx - 4 * k, cy - 38 * k, 9 * k), (cx + 6 * k, cy - 44 * k, 7 * k), (cx - 12 * k, cy - 46 * k, 6 * k)]
    for px, py, pr in puff:
        d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=BONE)
    text(d, (cx, cy + r + 14 * k), label, font(17 * k, "title"), INK_ON_PANEL, anchor="mm", shadow=PLUM_LINE)


def pile(d, cx, cy, n, label, k):
    """A draw or discard pile: the deck glyph and its count."""
    flat_panel(d, [cx - 26 * k, cy - 22 * k, cx + 26 * k, cy + 22 * k], r=8 * k, width=1.5 * k)
    glyph(d, "deck", cx - 9 * k, cy, 26 * k)
    text(d, (cx + 13 * k, cy), str(n), font(16 * k, "bold"), INK_ON_PANEL, anchor="mm")
    text(d, (cx, cy - 34 * k), label, font(13 * k, "body"), INK_ON_PANEL, anchor="mm", shadow=PLUM_LINE)


def run_bar(im, x0, x1, k, act, place, hp, mx, scrip, herd, deck, fittings):
    """The run bar across the top of every screen: where, health, scrip, the herd aboard, fittings, the deck."""
    d = ImageDraw.Draw(im)
    h = 40 * k
    d.rectangle([x0, 0, x1, h], fill=PANEL)
    d.line([(x0, h), (x1, h)], fill=PANEL_LINE, width=max(1, round(2 * k)))
    x = x0 + 14 * k
    text(d, (x, h / 2), act, font(13 * k, "body"), LILAC, anchor="lm")
    x += d.textlength(act, font=font(13 * k, "body")) + 8 * k
    text(d, (x, h / 2), place, font(18 * k, "title"), INK_ON_PANEL, anchor="lm")
    x += d.textlength(place, font=font(18 * k, "title")) + 28 * k
    for g, label in (("health", f"{hp}/{mx}"), ("scrip", str(scrip)), ("herd", str(herd))):
        glyph(d, g, x + 11 * k, h / 2, 22 * k)
        text(d, (x + 26 * k, h / 2), label, font(17 * k, "bold"), INK_ON_PANEL, anchor="lm")
        x += 26 * k + d.textlength(label, font=font(17 * k, "bold")) + 22 * k
    for f in fittings:
        t = f.copy()
        t.thumbnail((round(30 * k), round(30 * k)))
        im.paste(t, (round(x), round(h / 2 - t.height / 2)), t)
        x += 34 * k
    glyph(d, "deck", x1 - 60 * k, h / 2, 24 * k)
    text(d, (x1 - 44 * k, h / 2), str(deck), font(17 * k, "bold"), INK_ON_PANEL, anchor="lm")
    return h


def brand_mark(d, cx, cy, s, colour, width):
    """The Devil's brand, his own mark (story 13): a bar with a horn curving up at each end."""
    d.line([(cx - .45 * s, cy), (cx + .45 * s, cy)], fill=colour, width=width)
    for sx in (-1, 1):
        x0 = cx + sx * .45 * s
        d.line([(x0, cy), (x0 + sx * .1 * s, cy - .25 * s), (x0 - sx * .02 * s, cy - .5 * s)], fill=colour, width=width, joint="curve")
