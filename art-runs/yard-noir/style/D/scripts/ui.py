#!/usr/bin/env python3
"""Procedural style-D interface parts: cut-paper icons, card frame, medallions, tags, bars.

Every part is drawn at 3x and shrunk with LANCZOS. Icons are masks: 255 is paper, 0 is a cut, so a
cut always shows whatever sits behind the icon, the way a hole in a shadow puppet shows the screen.
"""
import math

from PIL import Image, ImageDraw, ImageFont

BLACK, CREAM = (13, 11, 10), (241, 230, 204)
AMBER, RED, GREEN = (227, 162, 59), (166, 42, 36), (168, 198, 74)
RAMP1 = [(246, 220, 164), (224, 166, 90), (168, 104, 46), (90, 53, 24)]
RAMP3 = [(228, 237, 180), (180, 204, 98), (110, 138, 52), (47, 63, 26)]
SS = 3
FONTS = "/System/Library/Fonts/Supplemental/"


def font(kind, px):
    if kind == "title":
        return ImageFont.truetype(FONTS + "Bodoni 72 Smallcaps Book.ttf", px)
    if kind == "num":
        return ImageFont.truetype(FONTS + "Futura.ttc", px, index=4)
    if kind == "body":
        return ImageFont.truetype(FONTS + "Bodoni 72.ttc", px, index=0)
    raise KeyError(kind)


def bez(p0, p1, p2, p3, n=40):
    return [((1 - t) ** 3 * p0[0] + 3 * (1 - t) ** 2 * t * p1[0] + 3 * (1 - t) * t * t * p2[0] + t ** 3 * p3[0],
             (1 - t) ** 3 * p0[1] + 3 * (1 - t) ** 2 * t * p1[1] + 3 * (1 - t) * t * t * p2[1] + t ** 3 * p3[1])
            for t in (i / n for i in range(n + 1))]


def shrink(im, size):
    return im.resize(size, Image.LANCZOS)


def disc(d, c, r, fill):
    d.ellipse((c[0] - r, c[1] - r, c[0] + r, c[1] + r), fill=fill)


def thick(d, pts, w, fill):
    d.line(pts, fill=fill, width=w, joint="curve")
    for p in (pts[0], pts[-1]):
        disc(d, p, w / 2, fill)


# ---- icons: 512x512 masks -------------------------------------------------------------

def icon_boot():
    m = Image.new("L", (512, 512), 0)
    d = ImageDraw.Draw(m)
    outline = [(168, 52), (318, 52), (322, 250)]
    outline += bez((322, 250), (360, 280), (430, 286), (462, 330))
    outline += bez((462, 330), (480, 360), (478, 400), (470, 418))
    outline += [(470, 448), (120, 448), (120, 392)]
    outline += bez((120, 392), (128, 340), (150, 300), (158, 250))
    d.polygon(outline, fill=255)
    d.rounded_rectangle((150, 30, 210, 80), 14, fill=255)  # pull tab
    d.rectangle((110, 404, 480, 416), fill=0)  # welt cut between upper and sole
    d.rectangle((228, 430, 330, 470), fill=0)  # arch gap
    for i, y in enumerate(range(92, 260, 38)):  # eyelets and lace crossings
        disc(d, (296 + i * 4, y), 11, 0)
        thick(d, [(296 + i * 4, y), (262 + i * 4, y + 18)], 7, 0)
    thick(d, bez((330, 262), (372, 282), (420, 296), (446, 330), 20), 7, 0)  # toe-cap seam
    return m


def icon_glass():
    m = Image.new("L", (512, 512), 0)
    d = ImageDraw.Draw(m)
    c, ro, ri = (192, 192), 150, 110
    disc(d, c, ro, 255)
    disc(d, c, ri, 0)
    a = math.radians(45)
    ux, uy = math.cos(a), math.sin(a)
    px, py = -uy, ux

    def quad(t0, t1, w):
        return [(c[0] + ux * t + px * s * w, c[1] + uy * t + py * s * w) for t, s in ((t0, -1), (t1, -1), (t1, 1), (t0, 1))]

    d.polygon(quad(ro - 10, ro + 52, 36), fill=255)  # collar
    d.polygon(quad(ro + 40, ro + 214, 28), fill=255)  # handle
    disc(d, (c[0] + ux * (ro + 214), c[1] + uy * (ro + 214)), 28, 255)
    d.polygon(quad(ro + 62, ro + 70, 30), fill=0)  # handle ring cut
    d.arc((c[0] - 92, c[1] - 92, c[0] + 92, c[1] + 92), 200, 260, fill=255, width=16)  # lens glint, paper
    return m


def icon_lips():
    m = Image.new("L", (512, 512), 0)
    d = ImageDraw.Draw(m)
    L, R, y = (40, 262), (472, 262), 262
    upper = bez(L, (110, 220), (160, 140), (208, 150)) + bez((208, 150), (236, 154), (246, 186), (256, 188))
    upper += bez((256, 188), (266, 186), (276, 154), (304, 150)) + bez((304, 150), (352, 140), (402, 220), R)
    lower = bez(R, (420, 330), (340, 382), (256, 384)) + bez((256, 384), (172, 382), (92, 330), L)
    d.polygon(upper + lower, fill=255)
    gap = bez(L, (150, 272), (210, 286), (256, 280)) + bez((256, 280), (302, 286), (362, 272), R)
    gap2 = bez(R, (362, 252), (302, 258), (256, 254)) + bez((256, 254), (210, 258), (150, 252), L)
    d.polygon(gap + gap2, fill=0)  # mouth line
    thick(d, bez((300, 326), (330, 322), (360, 310), (378, 296), 20), 12, 0)  # lower-lip gleam
    return m


def icon_key():
    m = Image.new("L", (512, 512), 0)
    d = ImageDraw.Draw(m)
    disc(d, (126, 256), 104, 255)
    for ang in (90, 210, 330):  # trefoil bow cuts
        a = math.radians(ang)
        disc(d, (126 + 44 * math.cos(a), 256 - 44 * math.sin(a)), 30, 0)
    disc(d, (126, 256), 14, 0)
    d.rectangle((214, 232, 470, 280), fill=255)  # shaft
    d.rounded_rectangle((214, 214, 248, 298), 8, fill=255)  # collar
    d.rectangle((380, 280, 466, 380), fill=255)  # bit
    d.rectangle((404, 330, 422, 380), fill=0)  # wards
    d.rectangle((436, 300, 448, 352), fill=0)
    disc(d, (470, 256), 22, 255)
    return m


def icon_brain():
    m = Image.new("L", (512, 512), 0)
    d = ImageDraw.Draw(m)
    cx, cy, rx, ry = 248, 222, 196, 148
    d.ellipse((cx - rx + 30, cy - ry + 30, cx + rx - 30, cy + ry - 20), fill=255)
    for k in range(16):  # lobed rim
        a = math.pi * 2 * k / 16
        disc(d, (cx + (rx - 42) * math.cos(a), cy + (ry - 38) * math.sin(a)), 50, 255)
    d.ellipse((300, 300, 450, 400), fill=255)  # cerebellum
    d.polygon([(300, 330), (350, 340), (360, 470), (318, 470)], fill=255)  # stem
    cuts = [
        bez((96, 300), (170, 250), (260, 300), (340, 236)),  # lateral fissure
        bez((268, 84), (240, 140), (282, 180), (248, 250)),  # central sulcus
        bez((120, 160), (160, 130), (190, 190), (220, 150)),
        bez((300, 120), (340, 150), (330, 200), (380, 196)),
        bez((140, 220), (170, 210), (180, 240), (210, 232)),
        bez((310, 250), (350, 230), (380, 270), (420, 240)),
        bez((340, 336), (370, 330), (400, 344), (432, 338)),
        bez((336, 362), (366, 358), (396, 372), (426, 366)),
    ]
    for c in cuts:
        thick(d, c, 14, 0)
    return m


ICONS = {"boot": icon_boot, "glass": icon_glass, "lips": icon_lips, "key": icon_key, "brain": icon_brain}


def icon(name, px, colour=BLACK):
    """RGBA icon of px size: paper in colour, cuts transparent."""
    m = shrink(ICONS[name](), (px, px))
    out = Image.new("RGBA", (px, px), colour + (0,))
    out.putalpha(m)
    return out


# ---- shapes ---------------------------------------------------------------------------

def rosette(r, bumps, bump_r, fill=BLACK):
    """A disc with a scalloped rim, as cut from paper."""
    s = (r + bump_r) * 2 * SS + 4
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = (s / 2, s / 2)
    disc(d, c, r * SS, fill)
    for k in range(bumps):
        a = math.pi * 2 * k / bumps
        disc(d, (c[0] + r * SS * math.cos(a), c[1] + r * SS * math.sin(a)), bump_r * SS, fill)
    return shrink(im, (s // SS, s // SS))


def ticket(d, box, notch, fill, under=None):
    """Rectangle with concave quarter-circle corners, the ticket-stub shape. under fills the notches
    (the colour beneath) instead of clearing them."""
    x0, y0, x1, y1 = box
    d.rectangle(box, fill=fill)
    clear = under if under is not None else 0 if isinstance(fill, int) else (0, 0, 0, 0)
    for cx, cy in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
        disc(d, (cx, cy), notch, clear)


def text_c(d, xy, s, f, fill):
    d.text(xy, s, font=f, fill=fill, anchor="mm")


# ---- card -----------------------------------------------------------------------------

def card(art_path, name, cost, kind, rules, symbols, w=232, h=325):
    S = SS
    W, H = w * S, h * S
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    ticket(d, (0, 0, W - 1, H - 1), 15 * S, BLACK + (255,))
    inset = 10 * S
    panel = (inset, inset, W - inset, H - inset)
    ticket(d, panel, 12 * S, CREAM + (255,), under=BLACK + (255,))
    # scalloped lace along the inside of the black frame
    step = 13 * S
    for x in range(panel[0] + 16 * S, panel[2] - 12 * S, step):
        disc(d, (x, panel[1]), 3.4 * S, BLACK)
        disc(d, (x, panel[3]), 3.4 * S, BLACK)
    for y in range(panel[1] + 16 * S, panel[3] - 12 * S, step):
        disc(d, (panel[0], y), 3.4 * S, BLACK)
        disc(d, (panel[2], y), 3.4 * S, BLACK)
    # art window with a black mat
    aw = W - 2 * 22 * S
    ah = round(aw / 1.5)
    ax, ay = 22 * S, 30 * S
    mat = Image.new("RGBA", (aw + 8 * S, ah + 8 * S), (0, 0, 0, 0))
    ticket(ImageDraw.Draw(mat), (0, 0, mat.width - 1, mat.height - 1), 9 * S, BLACK + (255,))
    im.alpha_composite(mat, (ax - 4 * S, ay - 4 * S))
    art = Image.open(art_path).convert("RGBA").resize((aw, ah), Image.LANCZOS)
    mask = Image.new("L", (aw, ah), 0)
    ticket(ImageDraw.Draw(mask), (0, 0, aw - 1, ah - 1), 7 * S, 255)
    im.paste(art, (ax, ay), mask)
    # title ribbon with swallowtails
    ry0, ry1 = ay + ah - 6 * S, ay + ah + 26 * S
    rx0, rx1 = 8 * S, W - 8 * S
    tail = 12 * S
    d.polygon([(rx0 - 4 * S, ry0 + 6 * S), (rx0 + tail, ry0 + 6 * S), (rx0 + tail, ry1 + 6 * S),
               (rx0 - 4 * S, ry1 + 6 * S), (rx0 + 6 * S, (ry0 + ry1) / 2 + 6 * S)], fill=BLACK)
    d.polygon([(rx1 + 4 * S, ry0 + 6 * S), (rx1 - tail, ry0 + 6 * S), (rx1 - tail, ry1 + 6 * S),
               (rx1 + 4 * S, ry1 + 6 * S), (rx1 - 6 * S, (ry0 + ry1) / 2 + 6 * S)], fill=BLACK)
    d.rectangle((rx0 + 6 * S, ry0, rx1 - 6 * S, ry1), fill=BLACK)
    text_c(d, (W / 2, (ry0 + ry1) / 2 + 1 * S), name, font("title", 21 * S), CREAM)
    # type line
    ty = ry1 + 15 * S
    text_c(d, (W / 2, ty), kind, font("title", 12 * S), BLACK)
    tw = d.textlength(kind, font=font("title", 12 * S))
    for sx in (-1, 1):
        x = W / 2 + sx * (tw / 2 + 12 * S)
        d.polygon([(x - 4 * S, ty), (x, ty - 4 * S), (x + 4 * S, ty), (x, ty + 4 * S)], fill=BLACK)
    # rules text
    f = font("body", 20 * S)
    y = ty + 30 * S
    for line in rules:
        text_c(d, (W / 2, y), line, f, BLACK)
        y += 24 * S
    out = shrink(im, (w, h))
    # cost rosette, overlapping the corner
    ros = rosette(19, 14, 4)
    inner = Image.new("RGBA", (34 * S, 34 * S), (0, 0, 0, 0))
    di = ImageDraw.Draw(inner)
    disc(di, (17 * S, 17 * S), 15 * S, AMBER)
    text_c(di, (17 * S, 18 * S), str(cost), font("num", 22 * S), BLACK)
    ros.alpha_composite(shrink(inner, (34, 34)), ((ros.width - 34) // 2, (ros.height - 34) // 2))
    canvas = Image.new("RGBA", (w + 16, h + 16), (0, 0, 0, 0))
    canvas.alpha_composite(out, (12, 12))
    canvas.alpha_composite(ros, (0, 0))
    # filing symbols: cream discs with black icons down the left edge under the cost, the part of a card a
    # left-to-right fan leaves uncovered
    for i, sym in enumerate(symbols):
        tok = Image.new("RGBA", (40 * S, 40 * S), (0, 0, 0, 0))
        dt = ImageDraw.Draw(tok)
        disc(dt, (20 * S, 20 * S), 19 * S, BLACK)
        disc(dt, (20 * S, 20 * S), 16 * S, CREAM)
        tok.alpha_composite(icon(sym, 24 * S, BLACK), (8 * S, 8 * S))
        canvas.alpha_composite(shrink(tok, (40, 40)), (2, 50 + i * 38))
    return canvas


def drop(im, off=(6, 6), alpha=110):
    """Hard offset shadow, flat colour, no blur: stacked paper."""
    sh = Image.new("RGBA", (im.width + abs(off[0]), im.height + abs(off[1])), (0, 0, 0, 0))
    a = im.getchannel("A").point(lambda v: v * alpha // 255)
    flat = Image.new("RGBA", im.size, BLACK + (0,))
    flat.putalpha(a)
    sh.alpha_composite(flat, (max(0, off[0]), max(0, off[1])))
    sh.alpha_composite(im, (max(0, -off[0]), max(0, -off[1])))
    return sh


# ---- bars, tags, medallions -----------------------------------------------------------

def health_bar(cur, mx, w=176, h=24):
    S = SS
    im = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    W, H = w * S, h * S
    n = 6 * S
    d.polygon([(n, 0), (W - n, 0), (W, H / 2), (W - n, H), (n, H), (0, H / 2)], fill=BLACK)
    fx0, fx1 = 9 * S, W - 9 * S
    fw = (fx1 - fx0) * cur / mx
    d.rectangle((fx0, 6 * S, fx0 + fw, H - 6 * S), fill=RED)
    for k in range(1, 10):  # notches every tenth
        x = fx0 + (fx1 - fx0) * k / 10
        d.rectangle((x - 1 * S, H - 9 * S, x + 1 * S, H - 6 * S), fill=BLACK)
    text_c(d, (W / 2, H / 2 + 1 * S), f"{cur}/{mx}", font("num", 17 * S), CREAM)
    return shrink(im, (w, h))


def intent_tag(kind, value, accent=AMBER):
    S = SS
    w, h = 74, 84
    im = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    W, H = w * S, h * S
    d.polygon([(0, 8 * S), (8 * S, 0), (W - 8 * S, 0), (W, 8 * S), (W, H - 18 * S), (W / 2, H), (0, H - 18 * S)],
              fill=BLACK)
    disc(d, (W / 2, 9 * S), 4 * S, (0, 0, 0, 0))  # string hole
    if kind == "attack":  # cream starburst with the number on it
        pts = []
        for k in range(20):
            r = (25 if k % 2 == 0 else 15) * S
            a = math.pi * 2 * k / 20 - math.pi / 2
            pts.append((W / 2 + r * math.cos(a), 44 * S + r * math.sin(a)))
        d.polygon(pts, fill=accent)
        text_c(d, (W / 2, 45 * S), str(value), font("num", 24 * S), BLACK)
    elif kind == "block":
        sh = [(W / 2 - 18 * S, 24 * S), (W / 2 + 18 * S, 24 * S), (W / 2 + 18 * S, 46 * S)]
        sh += bez((W / 2 + 18 * S, 46 * S), (W / 2 + 16 * S, 60 * S), (W / 2 + 6 * S, 66 * S), (W / 2, 70 * S))
        sh += bez((W / 2, 70 * S), (W / 2 - 6 * S, 66 * S), (W / 2 - 16 * S, 60 * S), (W / 2 - 18 * S, 46 * S))
        d.polygon(sh, fill=CREAM)
        text_c(d, (W / 2, 45 * S), str(value), font("num", 22 * S), BLACK)
    elif kind == "curse":  # an eye cut in the act's colour
        eye = bez((W / 2 - 26 * S, 44 * S), (W / 2 - 10 * S, 26 * S), (W / 2 + 10 * S, 26 * S), (W / 2 + 26 * S, 44 * S))
        eye += bez((W / 2 + 26 * S, 44 * S), (W / 2 + 10 * S, 62 * S), (W / 2 - 10 * S, 62 * S), (W / 2 - 26 * S, 44 * S))
        d.polygon(eye, fill=accent)
        disc(d, (W / 2, 44 * S), 11 * S, BLACK)
        text_c(d, (W / 2, 45 * S), str(value), font("num", 15 * S), CREAM)
    return shrink(im, (w, h))


def energy_medallion(cur, mx, accent=AMBER):
    ros = rosette(62, 22, 9)
    S = SS
    inner = Image.new("RGBA", (112 * S, 112 * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(inner)
    disc(d, (56 * S, 56 * S), 50 * S, accent)
    disc(d, (56 * S, 56 * S), 41 * S, BLACK)
    text_c(d, (56 * S, 58 * S), f"{cur}/{mx}", font("num", 38 * S), accent)
    ros.alpha_composite(shrink(inner, (112, 112)), ((ros.width - 112) // 2, (ros.height - 112) // 2))
    return ros


def pile(count, label, w=92, h=118):
    S = SS
    im = Image.new("RGBA", ((w + 24) * S, (h + 40) * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for k in (2, 1, 0):
        o = k * 6 * S
        ticket(d, (o, o, o + w * S, o + h * S), 8 * S, BLACK + (255,))
        if k == 0:
            ticket(d, (o + 6 * S, o + 6 * S, o + (w - 6) * S, o + (h - 6) * S), 6 * S, (90, 53, 24, 255), BLACK + (255,))
            ticket(d, (o + 10 * S, o + 10 * S, o + (w - 10) * S, o + (h - 10) * S), 5 * S, BLACK + (255,), BLACK + (255,))
    ic = icon("key", 40 * S, (90, 53, 24))
    im.alpha_composite(ic, ((w // 2 - 20) * S, (h // 2 - 28) * S))
    disc(d, (w * S, h * S), 20 * S, CREAM)
    text_c(d, (w * S, h * S + 1 * S), str(count), font("num", 24 * S), BLACK)
    text_c(d, (w * S / 2, (h + 28) * S), label, font("title", 15 * S), CREAM)
    return shrink(im, (w + 24, h + 40))


def end_turn(w=200, h=64, accent=AMBER):
    S = SS
    im = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    ticket(d, (0, 0, w * S - 1, h * S - 1), 12 * S, BLACK + (255,))
    ticket(d, (6 * S, 6 * S, (w - 6) * S, (h - 6) * S), 9 * S, accent + (255,), BLACK + (255,))
    ticket(d, (10 * S, 10 * S, (w - 10) * S, (h - 10) * S), 7 * S, BLACK + (255,), BLACK + (255,))
    text_c(d, (w * S / 2, h * S / 2 + 2 * S), "End Turn", font("title", 28 * S), CREAM)
    return shrink(im, (w, h))


# ---- case track valance ---------------------------------------------------------------

def valance(width, steps, case_name, accent=AMBER, dim=RAMP1[3]):
    """Black pelmet across the top with a scalloped hem, carrying the case track.

    steps: list of (icon, need, have, state) with state in done/active/open."""
    S = SS
    H = 118
    im = Image.new("RGBA", (width * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    band = 92
    d.rectangle((0, 0, width * S, band * S), fill=BLACK)
    for x in range(0, width + 30, 30):  # scalloped hem
        disc(d, (x * S, band * S), 15 * S, BLACK)
    for x in range(15, width, 30):  # pinked holes along the hem
        disc(d, (x * S, (band - 6) * S), 3 * S, (0, 0, 0, 0))
    d.rectangle((0, 7 * S, width * S, 9 * S), fill=accent)
    text_c(d, (150 * S, 34 * S), "The Case", font("title", 18 * S), accent)
    text_c(d, (150 * S, 62 * S), case_name, font("title", 28 * S), CREAM)
    x0, x1 = 360, width - 250
    xs = [x0 + (x1 - x0) * i / (len(steps) - 1) for i in range(len(steps))]
    cy = 50
    for i in range(len(xs) - 1):  # thread with knots between steps
        a, b = xs[i] + 44, xs[i + 1] - 44
        for x in range(int(a), int(b), 14):
            d.rectangle((x * S, (cy - 1) * S, (x + 8) * S, (cy + 1) * S), fill=CREAM)
        d.polygon([(b * S, cy * S), ((b - 10) * S, (cy - 7) * S), ((b - 10) * S, (cy + 7) * S)], fill=CREAM)
    for (name, need, have, state), x in zip(steps, xs):
        if state == "active":
            disc(d, (x * S, cy * S), 40 * S, accent)
            disc(d, (x * S, cy * S), 35 * S, BLACK)
        r = 31
        if state == "done":  # paid: the medallion is filled with the act's colour
            disc(d, (x * S, cy * S), r * S, accent)
            ic = icon(name, 44 * S, BLACK)
        elif state == "active":
            disc(d, (x * S, cy * S), r * S, CREAM)
            ic = icon(name, 44 * S, BLACK)
        else:
            disc(d, (x * S, cy * S), r * S, CREAM)
            disc(d, (x * S, cy * S), (r - 3) * S, BLACK)
            ic = icon(name, 44 * S, CREAM)
        im.alpha_composite(ic, (round((x - 22) * S), round((cy - 22) * S)))
        for k in range(need):  # pips under the medallion, hanging into the hem
            px = x + (k - (need - 1) / 2) * 16
            py = cy + 46
            fill = accent if k < have else None
            dm = [(px * S, (py - 6) * S), ((px + 6) * S, py * S), (px * S, (py + 6) * S), ((px - 6) * S, py * S)]
            d.polygon(dm, fill=fill or CREAM)
            if not fill:
                dm2 = [(px * S, (py - 3) * S), ((px + 3) * S, py * S), (px * S, (py + 3) * S), ((px - 3) * S, py * S)]
                d.polygon(dm2, fill=BLACK)
    return shrink(im, (width, H))
