"""Style draft-1: the parts of a screen drawn in code: plates, intent tokens, status chips, card frames with their rarity
marks, the energy wheel, the End turn deck, the run bar, cans and relic chips.

Every part takes `k`, the design box's scale (kit.design_box), and is drawn at its design size times k. Panels are
flat (L61). The two controls a player touches most are drawn in the game's own character and keep their plain words
(L61): energy is a skate wheel seen face-on with the count on its hub and the word Energy under it; End turn is a
skateboard deck seen from above, its grip tape stencilled END TURN.
"""
import math

from PIL import Image, ImageDraw, ImageFilter

from kit import (DARK_GLOW, DARK_LIGHT, ICE, INK, INK_MUTED, LEMON, LEMON_PALE, PANEL, PANEL_DEEP,
                 PANEL_LINE, RARITY, STEEL, cover, flat_panel, font, mix, text)

GRIP = (44, 58, 82)       # grip tape: a deep slate, never black
WHEEL_SHADE = (205, 178, 30)
HP_HERO = LEMON
HP_FOE = ICE


# --- glyphs: each drawn in a box of side s with its top left at (x, y) ---------------------------------------------

def glyph(d, kind, x, y, s, fill, line=None):
    """An intent's or a status's symbol. kinds: strike, guard, grab, sweep, speed, owes, wobble, rooted, plaster, coin."""
    w = max(1, round(s * .1))
    c = (x + s / 2, y + s / 2)
    if kind == "strike":  # a hammer-blow: a heavy jagged wedge falling to the left
        pts = [(x + s * .78, y + s * .05), (x + s * .95, y + s * .22), (x + s * .52, y + s * .52), (x + s * .66, y + s * .62),
               (x + s * .1, y + s * .95), (x + s * .36, y + s * .52), (x + s * .22, y + s * .44)]
        d.polygon(pts, fill=fill, outline=line)
    elif kind == "guard":  # a shield
        pts = [(x + s * .5, y + s * .04), (x + s * .92, y + s * .18), (x + s * .86, y + s * .6), (x + s * .5, y + s * .96),
               (x + s * .14, y + s * .6), (x + s * .08, y + s * .18)]
        d.polygon(pts, fill=fill, outline=line)
    elif kind == "grab":  # an open sack, held by its neck: the Levy want her loot
        d.ellipse([x + s * .12, y + s * .32, x + s * .88, y + s * .98], fill=fill, outline=line)
        d.polygon([(x + s * .32, y + s * .36), (x + s * .68, y + s * .36), (x + s * .78, y + s * .06), (x + s * .22, y + s * .06)], fill=fill, outline=line)
        d.line([(x + s * .3, y + s * .34), (x + s * .7, y + s * .34)], fill=line or PANEL_DEEP, width=w)
    elif kind == "sweep":  # a broom's head and handle: the Attendants take her footing
        d.line([(x + s * .85, y + s * .05), (x + s * .38, y + s * .6)], fill=fill, width=max(2, w + 1))
        d.polygon([(x + s * .28, y + s * .5), (x + s * .5, y + s * .7), (x + s * .3, y + s * .98), (x + s * .02, y + s * .76)], fill=fill, outline=line)
    elif kind == "speed":  # two chevrons
        for i in (0, 1):
            ox = x + s * (.1 + .38 * i)
            d.line([(ox, y + s * .15), (ox + s * .4, y + s * .5), (ox, y + s * .85)], fill=fill, width=max(2, w + 1))
    elif kind == "owes":  # a crack of dark light
        pts = [(x + s * .2, y + s * .05), (x + s * .5, y + s * .38), (x + s * .3, y + s * .52), (x + s * .72, y + s * .95)]
        d.line(pts, fill=DARK_GLOW, width=max(3, w + 3), joint="curve")
        d.line(pts, fill=DARK_LIGHT, width=max(1, w), joint="curve")
    elif kind == "wobble":  # a wave
        pts = [(x + s * t, y + s * (.5 + .28 * math.sin(t * math.tau * 1.5))) for t in [i / 16 for i in range(17)]]
        d.line(pts, fill=fill, width=max(2, w + 1), joint="curve")
    elif kind == "rooted":  # an upright bar on a base: the Unbending's stand-still
        d.rectangle([x + s * .42, y + s * .05, x + s * .58, y + s * .8], fill=fill)
        d.rectangle([x + s * .15, y + s * .8, x + s * .85, y + s * .95], fill=fill)
    elif kind == "plaster":  # Scuff's skin: a sticking plaster
        d.rounded_rectangle([x + s * .05, y + s * .32, x + s * .95, y + s * .68], radius=s * .18, fill=fill, outline=line)
        d.rectangle([x + s * .36, y + s * .36, x + s * .64, y + s * .64], fill=mix(fill, (255, 255, 255), .45))
    elif kind == "coin":
        d.ellipse([x + s * .1, y + s * .1, x + s * .9, y + s * .9], fill=fill, outline=line, width=w)
        d.ellipse([x + s * .3, y + s * .3, x + s * .7, y + s * .7], outline=mix(fill, PANEL_DEEP, .45), width=w)
    else:
        raise ValueError(kind)


INTENT_COLOUR = {"strike": INK, "guard": STEEL, "grab": ICE, "sweep": ICE}


def intent(d, cx, bottom, kind, n, k):
    """An intent over a foe's head: its symbol and its number on one flat token. Returns the token's box."""
    s = 30 * k
    f = font(30 * k, "title")
    tw = d.textlength(str(n), font=f)
    w, h = s + tw + 22 * k, 44 * k
    x0, y0 = cx - w / 2, bottom - h
    flat_panel(d, (x0, y0, x0 + w, y0 + h), h / 2, fill=PANEL_DEEP, line=PANEL_LINE, width=2 * k)
    glyph(d, kind, x0 + 8 * k, y0 + (h - s) / 2, s, INTENT_COLOUR[kind])
    text(d, (x0 + 14 * k + s, y0 + h / 2 + 2 * k), str(n), f, INK, "lm")
    return (x0, y0, x0 + w, y0 + h)


def chip(d, x, y, kind, n, k):
    """A status chip: its symbol and its count. Returns its width."""
    s = 16 * k
    f = font(17 * k, "bold")
    tw = d.textlength(str(n), font=f)
    w, h = s + tw + 14 * k, 24 * k
    fill = PANEL_DEEP if kind != "owes" else mix(DARK_LIGHT, PANEL_DEEP, .3)
    line = PANEL_LINE if kind != "owes" else DARK_GLOW
    flat_panel(d, (x, y, x + w, y + h), h / 2, fill=fill, line=line, width=1.5 * k)
    glyph(d, kind, x + 5 * k, y + (h - s) / 2, s, INK if kind != "speed" else LEMON)
    text(d, (x + 9 * k + s, y + h / 2), str(n), f, INK, "lm")
    return w


def plate(d, cx, top, name, hp, hp_max, k, hero=False, block=0, statuses=()):
    """The shell's plate under a figure's feet: its name, its health as a bar and a number, its block, its statuses."""
    w, h = 176 * k, 50 * k
    x0 = cx - w / 2
    flat_panel(d, (x0, top, x0 + w, top + h), 8 * k, fill=PANEL, line=PANEL_LINE, width=2 * k)
    text(d, (x0 + 10 * k, top + 15 * k), name.upper(), font(19 * k, "title"), INK if not hero else LEMON_PALE, "lm")
    bx0, by0, bx1, by1 = x0 + 10 * k, top + 28 * k, x0 + w - 10 * k, top + 42 * k
    d.rounded_rectangle((bx0, by0, bx1, by1), radius=3 * k, fill=PANEL_DEEP, outline=PANEL_LINE, width=max(1, round(k)))
    fill_w = (bx1 - bx0 - 2 * k) * hp / hp_max
    d.rounded_rectangle((bx0 + k, by0 + k, bx0 + k + fill_w, by1 - k), radius=2 * k, fill=HP_HERO if hero else HP_FOE)
    d.text(((bx0 + bx1) / 2, (by0 + by1) / 2), f"{hp}/{hp_max}", font=font(14 * k, "bold"), fill=INK, anchor="mm",
           stroke_width=max(1, round(2 * k)), stroke_fill=PANEL_DEEP)
    if block:
        s = 34 * k
        gx, gy = x0 - s * .55, top + (h - s) / 2
        glyph(d, "guard", gx, gy, s, STEEL, PANEL_LINE)
        text(d, (gx + s / 2, gy + s * .48), str(block), font(18 * k, "title"), PANEL_DEEP, "mm")
    x = x0
    for kind, n in statuses:
        x += chip(d, x, top + h + 5 * k, kind, n, k) + 5 * k
    return (x0, top, x0 + w, top + h)


# --- the hand ------------------------------------------------------------------------------------------------------

CARD_W, CARD_H = 140, 200


def wheel(d, cx, cy, r, n_text, k, label=None):
    """A skate wheel seen face-on: lemon urethane, a steel hub and its bearing; the count on the hub."""
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=LEMON, outline=WHEEL_SHADE, width=max(2, round(3 * k)))
    d.ellipse((cx - r * .78, cy - r * .78, cx + r * .78, cy + r * .78), outline=mix(LEMON, WHEEL_SHADE, .6), width=max(1, round(1.5 * k)))
    d.ellipse((cx - r * .55, cy - r * .55, cx + r * .55, cy + r * .55), fill=STEEL, outline=PANEL_LINE, width=max(1, round(2 * k)))
    text(d, (cx, cy + r * .06), n_text, font(r * .78, "title"), PANEL_DEEP, "mm")
    if label:
        label_chip(d, cx, cy + r + 15 * k, label, 17 * k, k)


def card(base, x, y, k, pic, name, cost, rules, rarity, angle=0.0):
    """One card of the hand: a flat slate frame, its picture, its cost on a small wheel, its name, its rules, and its
    rarity as one, two or three notches cut in the frame's top edge in steel, mint or lemon."""
    W, H = round(CARD_W * k), round(CARD_H * k)
    im = Image.new("RGBA", (W + 4, H + 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    notches, rc = RARITY[rarity]
    flat_panel(d, (2, 2, W, H), 9 * k, fill=PANEL, line=rc if rarity != "common" else PANEL_LINE, width=2.5 * k)
    pw, ph = W - round(16 * k), round(H * .5)
    art = cover(pic.convert("RGB"), pw, ph)
    m = Image.new("L", (pw, ph), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, pw - 1, ph - 1), radius=round(5 * k), fill=255)
    im.paste(art, (round(8 * k), round(8 * k)), m)
    # rarity notches along the top edge, right of the middle
    for i in range(notches):
        nx = W - (22 + 15 * i) * k
        d.polygon([(nx - 6 * k, 2), (nx + 6 * k, 2), (nx, 12 * k)], fill=rc)
    wheel(d, 17 * k, 17 * k, 15 * k, str(cost), k)
    text(d, (W / 2 + 1, 8 * k + ph + 16 * k), name.upper(), font(21 * k, "title"), INK, "mm")
    f = font(15 * k, "body")
    yy = 8 * k + ph + 34 * k
    for line in rules:
        text(d, (W / 2 + 1, yy), line, f, INK_MUTED, "mm")
        yy += 18 * k
    if angle:
        im = im.rotate(angle, resample=Image.BICUBIC, expand=True)
    base.paste(im, (round(x - im.width / 2), round(y)), im)
    return im


def end_turn(d, cx, cy, k):
    """End turn: a skateboard deck seen from above, kicked up at both ends, its grip tape stencilled END TURN."""
    w, h = 170 * k, 56 * k
    x0, y0 = cx - w / 2, cy - h / 2
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), radius=h / 2, fill=GRIP, outline=STEEL, width=max(2, round(3 * k)))
    for bx in (x0 + h * .62, x0 + w - h * .62):  # the truck bolts, four at each end
        for oy in (-.18, .18):
            for ox in (-.1, .1):
                r = 2.4 * k
                d.ellipse((bx + ox * h - r, cy + oy * h - r, bx + ox * h + r, cy + oy * h + r), fill=STEEL)
    text(d, (cx, cy + 2 * k), "END TURN", font(25 * k, "title"), LEMON, "mm")


def pile(d, x, y, n, label, k):
    """A pile of cards: a small stack with its count, and its word under it."""
    w, h = 40 * k, 54 * k
    for i in (2, 1, 0):
        o = i * 3 * k
        flat_panel(d, (x + o, y - o, x + w + o, y + h - o), 5 * k, fill=PANEL, line=PANEL_LINE, width=1.5 * k)
    text(d, (x + w / 2, y + h / 2), str(n), font(22 * k, "title"), INK, "mm")
    label_chip(d, x + w / 2 + 3 * k, y + h + 13 * k, label, 14 * k, k)


def label_chip(d, cx, cy, label, size, k):
    """A word under a control, on a small flat chip so it reads on any ground."""
    f = font(size, "bold")
    tw = d.textlength(label, font=f)
    flat_panel(d, (cx - tw / 2 - 7 * k, cy - size * .72, cx + tw / 2 + 7 * k, cy + size * .72), size * .7, fill=PANEL_DEEP, line=PANEL_LINE, width=k)
    text(d, (cx, cy), label, f, INK, "mm")


def can(d, x, y, k, colour):
    """A can from Wheels's cart (the run's potions): a small spray can."""
    w, h = 16 * k, 28 * k
    d.rounded_rectangle((x, y + 6 * k, x + w, y + h), radius=3 * k, fill=colour, outline=PANEL_LINE, width=max(1, round(k)))
    d.rectangle((x + w * .3, y, x + w * .7, y + 6 * k), fill=STEEL)
    d.rectangle((x, y + h * .55, x + w, y + h * .68), fill=mix(colour, (255, 255, 255), .5))


def run_bar(base, d, box, k, act, hp, hp_max, coin, relics, cans):
    """The run bar along the top of the box: her skin, her coin, her board parts, her cans, the act, and the zine."""
    bx, by, bw, bh = box
    h = 46 * k
    flat_panel(d, (bx + 8 * k, by + 8 * k, bx + bw - 8 * k, by + 8 * k + h), 10 * k, fill=PANEL, line=PANEL_LINE, width=2 * k)
    cy = by + 8 * k + h / 2
    x = bx + 22 * k
    glyph(d, "plaster", x, cy - 14 * k, 28 * k, (231, 214, 186), PANEL_LINE)
    text(d, (x + 36 * k, cy), f"{hp}/{hp_max}", font(24 * k, "title"), INK, "lm")
    x += 120 * k
    glyph(d, "coin", x, cy - 12 * k, 24 * k, LEMON_PALE, PANEL_LINE)
    text(d, (x + 32 * k, cy), str(coin), font(24 * k, "title"), INK, "lm")
    x += 78 * k
    for r in relics:
        ic = r.copy()
        ic.thumbnail((round(38 * k), round(38 * k)), Image.LANCZOS)
        base.paste(ic, (round(x), round(cy - ic.height / 2)), ic)
        x += 44 * k
    x += 14 * k
    for c in cans:
        can(d, x, cy - 14 * k, k, c)
        x += 26 * k
    text(d, (bx + bw / 2 + 120 * k, cy), act, font(24 * k, "title"), INK_MUTED, "mm")
    # the zine, which opens from any screen
    zx = bx + bw - 120 * k
    flat_panel(d, (zx, cy - 15 * k, zx + 96 * k, cy + 15 * k), 6 * k, fill=PANEL_DEEP, line=PANEL_LINE, width=1.5 * k)
    d.polygon([(zx + 10 * k, cy - 9 * k), (zx + 24 * k, cy - 6 * k), (zx + 38 * k, cy - 9 * k), (zx + 38 * k, cy + 9 * k),
               (zx + 24 * k, cy + 12 * k), (zx + 10 * k, cy + 9 * k)], fill=(214, 220, 226), outline=PANEL_LINE)
    d.line([(zx + 24 * k, cy - 6 * k), (zx + 24 * k, cy + 12 * k)], fill=PANEL_LINE, width=max(1, round(k)))
    text(d, (zx + 46 * k, cy + 1 * k), "ZINE", font(20 * k, "title"), INK, "lm")


def crack(base, pts, k):
    """A crack of dark light (what she owes the gods), drawn over a picture: a dark core in a violet glow."""
    m = Image.new("L", base.size, 0)
    ImageDraw.Draw(m).line(pts, fill=255, width=max(3, round(7 * k)), joint="curve")
    m = m.filter(ImageFilter.GaussianBlur(4 * k))
    base.paste(Image.new("RGB", base.size, DARK_GLOW), (0, 0), m)
    ImageDraw.Draw(base).line(pts, fill=DARK_LIGHT, width=max(1, round(2.5 * k)), joint="curve")
