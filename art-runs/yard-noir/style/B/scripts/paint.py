"""Procedural gouache for style B: painted fills, ragged edges, stipple, and the interface parts built from them.

Every UI part is drawn as a shape mask, roughened, then filled with three flat value planes lit from the upper left
(Act 1) or from below (Act 3), with directional stroke texture. Act 3 swaps the palette and models shadow with stipple.
"""
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage

FUT = '/System/Library/Fonts/Supplemental/Futura.ttc'
ROCK = '/System/Library/Fonts/Supplemental/Rockwell.ttc'
TYPE = '/System/Library/Fonts/Supplemental/AmericanTypewriter.ttc'

PAL = {  # style.md
    'yellow': '#F5C02C', 'orange': '#E8741E', 'red': '#C8281E', 'oxblood': '#7A1E1A', 'flesh': '#E9A77A',
    'tan': '#B8894A', 'raw_umber': '#6B4A2B', 'umber': '#3A2416', 'ultramarine': '#2B3A8C', 'prussian': '#1B2547',
    'violet': '#2A1838', 'teal': '#1F6E6A', 'cream': '#F2E4C4',
    'chartreuse': '#C8D46A', 'seafoam': '#93D1B8', 'lilac': '#CDBFE0', 'mauve': '#A97FA6', 'pink': '#E6B3AE',
    'bone': '#ECE4CC', 'plum': '#4B2C4E', 'stipple': '#2A1F38', 'ochre': '#B89A4A',
}
# Per-act roles for the interface
ROLE = {
    1: dict(light='yellow', shade='ultramarine', dark='violet', paper='cream', ink='umber', hot='red', burst='yellow',
            ribbon='red', ribbon_ink='yellow', ring='red', thread='red', band='prussian', mast='red', mast_ink='yellow',
            hp='red', shield='ultramarine', title_shadow='violet'),
    3: dict(light='chartreuse', shade='plum', dark='stipple', paper='bone', ink='plum', hot='mauve', burst='chartreuse',
            ribbon='mauve', ribbon_ink='stipple', ring='mauve', thread='mauve', band='plum', mast='mauve', mast_ink='bone',
            hp='pink', shield='seafoam', title_shadow='stipple'),
}


def rgb(name):
    h = PAL.get(name, name)
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def font(path, size, index=0):
    return ImageFont.truetype(path, size, index=index)


TITLE = lambda s: font(FUT, s, 4)     # Futura Condensed ExtraBold
NUM = lambda s: font(ROCK, s, 2)      # Rockwell Bold
BODY = lambda s: font(TYPE, s, 3)     # American Typewriter Semibold


def smooth(h, w, sigma, seed):
    n = ndimage.gaussian_filter(np.random.default_rng(seed).standard_normal((h, w)), sigma)
    return n / (n.std() + 1e-9)


def streaks(h, w, angle, seed, length=7.0, width=0.7):
    d = int(math.ceil(math.hypot(h, w))) + 4
    n = ndimage.gaussian_filter(np.random.default_rng(seed).standard_normal((d, d)), (width, length))
    n = ndimage.rotate(n, angle, reshape=False, order=1, mode='reflect')
    y0, x0 = (d - h) // 2, (d - w) // 2
    n = n[y0:y0 + h, x0:x0 + w]
    return n / (n.std() + 1e-9)


def shape(w, h, draw, ss=3):
    """Float mask from a PIL drawing function at ss-times supersampling. draw(d, s) gets the scale."""
    im = Image.new('L', (w * ss, h * ss), 0)
    draw(ImageDraw.Draw(im), ss)
    return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(float) / 255


def rough(m, seed, amp=0.35, scale=1.2, dry=0.0, angle=-30):
    """Ragged painted edge: blur, add noise, re-threshold softly; dry-brush gaps along the edge band."""
    h, w = m.shape
    b = ndimage.gaussian_filter(m, 0.9)
    a = np.clip((b + amp * 0.25 * smooth(h, w, scale, seed) - 0.5) * 3.2 + 0.5, 0, 1)
    if dry:
        band = (b > 0.08) & (b < 0.75)
        s = streaks(h, w, angle, seed + 7, length=5)
        a = np.where(band & (s > 1.6 - dry), a * 0.25, a)
    return a


def gouache(m, base, seed, act=1, angle=-32, planes=(0.36, 0.7), tex=0.09, light=None, shade=None, flat=False):
    """RGBA uint8 array: base colour in three flat value planes with stroke texture. m is the alpha mask (0..1)."""
    h, w = m.shape
    r = ROLE[act]
    base, lc, sc = rgb(base), rgb(light or r['light']), rgb(shade or r['shade'])
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    g = (0.55 * xx / max(w, 1) + 0.45 * yy / max(h, 1)) if act == 1 else (1 - yy / max(h, 1))
    g = (g - g.min()) / (np.ptp(g) + 1e-9)
    g = g + 0.16 * smooth(h, w, max(h, w) / 9, seed) + 0.07 * streaks(h, w, angle, seed + 1, length=9)
    col = np.broadcast_to(base, (h, w, 3)).copy()
    if not flat:
        lit, sh = g < planes[0], g > planes[1]
        col[lit] = np.minimum(base * 0.62 + lc * 0.38 + 14, 255)
        col[sh] = (base * 0.56 + sc * 0.44) * 0.8
    col *= 1 + tex * streaks(h, w, angle, seed + 2)[..., None]
    if act == 3 and not flat:  # stippled shadow
        dens = np.clip((g - planes[0]) / (1 - planes[0]), 0, 1) ** 1.6 * 0.35
        dots = np.random.default_rng(seed + 3).random((h, w)) < dens * 0.5
        dots = ndimage.binary_dilation(dots, np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]])) & (np.random.default_rng(seed + 4).random((h, w)) < 0.8)
        col[dots] = col[dots] * 0.35 + rgb('stipple') * 0.65
    return np.dstack([np.clip(col, 0, 255), np.clip(m, 0, 1) * 255]).astype(np.uint8)


def img(a):
    return Image.fromarray(a, 'RGBA')


def over(canvas, im, x, y):
    """Alpha-composite im onto canvas at (x, y), clipped to the canvas."""
    x, y = int(round(x)), int(round(y))
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(canvas.width, x + im.width), min(canvas.height, y + im.height)
    if x1 <= x0 or y1 <= y0:
        return
    region = canvas.crop((x0, y0, x1, y1))
    region.alpha_composite(im.crop((x0 - x, y0 - y, x1 - x, y1 - y)))
    canvas.paste(region, (x0, y0))


def text_mask(text, f, pad=8):
    l, t, r, b = f.getbbox(text)
    im = Image.new('L', (r - l + 2 * pad, b - t + 2 * pad), 0)
    ImageDraw.Draw(im).text((pad - l, pad - t), text, font=f, fill=255)
    return np.asarray(im).astype(float) / 255


def pulp_text(text, f, fill, shadow, outline=None, off=(3, 3), ow=2, seed=0, act=1):
    """Masthead lettering: painted fill, offset drop shadow, optional outline."""
    m = text_mask(text, f, pad=8 + max(off) + ow)
    h, w = m.shape
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    if shadow:
        sm = np.roll(np.roll(m, off[1], 0), off[0], 1)
        if outline:
            sm = ndimage.grey_dilation(sm, size=(2 * ow + 1, 2 * ow + 1))
        layer.alpha_composite(img(gouache(sm, shadow, seed + 11, act, flat=True, tex=0.05)))
    if outline:
        om = ndimage.grey_dilation(m, size=(2 * ow + 1, 2 * ow + 1))
        layer.alpha_composite(img(gouache(om, outline, seed + 12, act, flat=True, tex=0.05)))
    layer.alpha_composite(img(gouache(m, fill, seed + 13, act, planes=(0.45, 0.85), tex=0.07)))
    return layer


def star(cx, cy, r_out, r_in, n, rot=0.0, jitter=0.0, seed=0):
    rnd = np.random.default_rng(seed)
    pts = []
    for i in range(2 * n):
        r = (r_out if i % 2 == 0 else r_in) * (1 + jitter * (rnd.random() - 0.5))
        a = rot + math.pi * i / n
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def bezier(p0, p1, p2, p3, n=24):
    out = []
    for i in range(n + 1):
        t = i / n
        out.append(tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d
                         for a, b, c, d in zip(p0, p1, p2, p3)))
    return out


# ---- icons (drawn on a 200 x 200 design grid) ----------------------------------------------------

def _scale(pts, s):
    return [(x * s, y * s) for x, y in pts]


def icon_masks(name, size):
    """Return (main mask, detail mask) for one case-track symbol. Detail strokes are painted in the light colour."""
    k = size / 200

    def boot(d, s):
        s *= k
        d.polygon(_scale([(66, 26), (118, 26), (120, 112), (150, 122), (174, 136), (182, 156), (176, 170), (58, 170),
                          (56, 146), (62, 112)], s), fill=255)
        d.rectangle(_scale([(56, 170), (92, 184)], s)[0] + _scale([(92, 184)], s)[0], fill=255)
        d.rectangle([56 * s, 170 * s, 182 * s, 180 * s], fill=255)

    def boot_d(d, s):
        s *= k
        for y in (60, 80, 100):
            d.line([(104 * s, y * s), (122 * s, (y + 6) * s)], fill=255, width=int(7 * s))
        d.line([(60 * s, 160 * s), (178 * s, 160 * s)], fill=255, width=int(5 * s))

    def glass(d, s):
        s *= k
        d.ellipse([28 * s, 22 * s, 140 * s, 134 * s], fill=255)
        d.line([(120 * s, 116 * s), (178 * s, 174 * s)], fill=255, width=int(30 * s))
        d.ellipse([162 * s, 158 * s, 192 * s, 188 * s], fill=255)

    def glass_d(d, s):
        s *= k
        d.ellipse([44 * s, 38 * s, 124 * s, 118 * s], fill=255)

    def lips(d, s):
        s *= k
        up = bezier((24, 104), (50, 70), (80, 58), (100, 80), 20) + bezier((100, 80), (120, 58), (150, 70), (176, 104), 20)
        mid = bezier((176, 104), (140, 112), (60, 112), (24, 104), 20)
        d.polygon(_scale(up + mid, s), fill=255)
        low = bezier((24, 106), (60, 116), (140, 116), (176, 106), 20) + bezier((176, 106), (150, 160), (50, 160), (24, 106), 20)
        d.polygon(_scale(low, s), fill=255)

    def lips_d(d, s):
        s *= k
        d.line(_scale(bezier((30, 106), (70, 118), (130, 118), (170, 106), 16), s), fill=255, width=int(6 * s))
        d.line(_scale(bezier((60, 128), (80, 140), (110, 140), (128, 130), 12), s), fill=255, width=int(7 * s))

    def key(d, s):
        s *= k
        d.ellipse([18 * s, 58 * s, 100 * s, 140 * s], fill=255)
        d.rectangle([90 * s, 88 * s, 186 * s, 110 * s], fill=255)
        d.rectangle([150 * s, 108 * s, 164 * s, 138 * s], fill=255)
        d.rectangle([170 * s, 108 * s, 184 * s, 128 * s], fill=255)
        d.ellipse([42 * s, 82 * s, 76 * s, 116 * s], fill=0)

    def key_d(d, s):
        s *= k
        d.arc([26 * s, 66 * s, 92 * s, 132 * s], 190, 260, fill=255, width=int(7 * s))

    def brain(d, s):
        s *= k
        d.ellipse([22 * s, 34 * s, 178 * s, 146 * s], fill=255)
        d.ellipse([112 * s, 116 * s, 172 * s, 160 * s], fill=255)
        d.polygon(_scale([(108, 130), (126, 130), (124, 182), (110, 182)], s), fill=255)

    def brain_d(d, s):
        s *= k
        w = int(6 * s)
        for pts in [bezier((40, 90), (60, 60), (80, 110), (100, 70)), bezier((100, 70), (120, 40), (140, 100), (160, 72)),
                    bezier((50, 120), (70, 100), (90, 135), (112, 108)), bezier((70, 54), (86, 72), (110, 48), (128, 58)),
                    bezier((120, 118), (136, 100), (150, 124), (166, 104)), bezier((124, 140), (136, 134), (150, 146), (160, 138))]:
            d.line(_scale(pts, s), fill=255, width=w)

    def eye(d, s):
        s *= k
        d.polygon(_scale(bezier((14, 100), (60, 40), (140, 40), (186, 100), 24) + bezier((186, 100), (140, 160), (60, 160), (14, 100), 24), s), fill=255)

    def eye_d(d, s):
        s *= k
        d.ellipse([70 * s, 66 * s, 130 * s, 126 * s], fill=255)

    table = {'eye': (eye, eye_d), 'boot': (boot, boot_d), 'glass': (glass, glass_d), 'lips': (lips, lips_d), 'key': (key, key_d),
             'brain': (brain, brain_d)}
    a, b = table[name]
    return shape(size, size, a), shape(size, size, b)


ICON_COLOUR = {1: {'boot': 'raw_umber', 'glass': 'ochre', 'lips': 'red', 'key': 'ochre', 'brain': 'flesh'},
               3: {'boot': 'plum', 'glass': 'ochre', 'lips': 'mauve', 'key': 'ochre', 'brain': 'pink'}}


def icon(name, size, act, seed, dim=False):
    main, det = icon_masks(name, size)
    r = ROLE[act]
    base = ICON_COLOUR[act][name]
    layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    sh = np.roll(np.roll(rough(main, seed), 4, 0), 4, 1)  # printed offset shadow
    layer.alpha_composite(img(gouache(sh, r['dark'], seed + 1, act, flat=True)))
    layer.alpha_composite(img(gouache(rough(main, seed + 2, dry=0.4), base, seed + 3, act)))
    if name == 'glass':
        layer.alpha_composite(img(gouache(rough(det, seed + 4), 'seafoam' if act == 1 else 'lilac', seed + 5, act)))
    else:
        dc = r['dark'] if name in ('brain', 'lips') else r['light']
        layer.alpha_composite(img(gouache(rough(det, seed + 4) * 0.9, dc, seed + 5, act, flat=True)))
    if dim:
        a = np.asarray(layer).astype(float)
        grey = a[..., :3].mean(2, keepdims=True)
        a[..., :3] = (a[..., :3] * 0.45 + grey * 0.55) * 0.85
        layer = img(a.astype(np.uint8))
    return layer


def medallion(name, d, act, seed, state):
    """A painted roundel for the case track: state is 'solved', 'current' or 'locked'."""
    r = ROLE[act]
    pad = 26
    size = d + 2 * pad
    layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    if state == 'current':
        burst = shape(size, size, lambda dr, s: dr.polygon([(x * s, y * s) for x, y in star(size / 2, size / 2, size / 2 - 1, d / 2 - 4, 14, seed=seed, jitter=0.25)], fill=255))
        layer.alpha_composite(img(gouache(rough(burst, seed), r['hot'] if act == 3 else 'orange', seed + 1, act)))
    disc = shape(size, size, lambda dr, s: dr.ellipse([pad * s, pad * s, (pad + d) * s, (pad + d) * s], fill=255))
    layer.alpha_composite(img(gouache(np.roll(np.roll(rough(disc, seed + 2), 5, 0), 5, 1), r['dark'], seed + 3, act, flat=True)))
    layer.alpha_composite(img(gouache(rough(disc, seed + 4, dry=0.3), r['ring'] if state != 'locked' else r['dark'], seed + 5, act)))
    inner = shape(size, size, lambda dr, s: dr.ellipse([(pad + 9) * s, (pad + 9) * s, (pad + d - 9) * s, (pad + d - 9) * s], fill=255))
    face = r['paper'] if state != 'locked' else ('raw_umber' if act == 1 else 'mauve')
    if state == 'solved':
        face = r['burst']
    layer.alpha_composite(img(gouache(rough(inner, seed + 6), face, seed + 7, act, tex=0.06)))
    ic = icon(name, int(d * 0.74), act, seed + 8, dim=(state == 'locked'))
    layer.alpha_composite(ic, (size // 2 - ic.width // 2, size // 2 - ic.height // 2))
    return layer


def burst(radius, n, colour, act, seed, ring=None, inner=0.72):
    size = 2 * radius + 12
    layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    m = shape(size, size, lambda d, s: d.polygon([(x * s, y * s) for x, y in star(size / 2, size / 2, radius, radius * inner, n, seed=seed, jitter=0.18)], fill=255))
    layer.alpha_composite(img(gouache(np.roll(np.roll(rough(m, seed), 5, 0), 5, 1), ROLE[act]['dark'], seed + 1, act, flat=True)))
    if ring:
        layer.alpha_composite(img(gouache(rough(m, seed + 2), ring, seed + 3, act)))
        m2 = shape(size, size, lambda d, s: d.polygon([(x * s, y * s) for x, y in star(size / 2, size / 2, radius - 8, radius * inner - 7, n, seed=seed, jitter=0.18)], fill=255))
        layer.alpha_composite(img(gouache(rough(m2, seed + 4), colour, seed + 5, act)))
    else:
        layer.alpha_composite(img(gouache(rough(m, seed + 2, dry=0.4), colour, seed + 3, act)))
    return layer


def ribbon(w, h, colour, act, seed, notch=18):
    m = shape(w, h, lambda d, s: d.polygon([(x * s, y * s) for x, y in [(0, 0), (w, 0), (w - notch, h / 2), (w, h), (0, h), (notch, h / 2)]], fill=255))
    layer = Image.new('RGBA', (w + 6, h + 6), (0, 0, 0, 0))
    layer.alpha_composite(img(gouache(rough(m, seed), ROLE[act]['dark'], seed + 1, act, flat=True)), (5, 5))
    layer.alpha_composite(img(gouache(rough(m, seed + 2, dry=0.5), colour, seed + 3, act)), (0, 0))
    return layer


def bar(w, h, frac, act, seed, label):
    """Health bar: dark painted trough, red painted fill, lettering."""
    r = ROLE[act]
    layer = Image.new('RGBA', (w + 8, h + 8), (0, 0, 0, 0))
    trough = shape(w, h, lambda d, s: d.rounded_rectangle([0, 0, w * s - 1, h * s - 1], radius=h * s // 2, fill=255))
    layer.alpha_composite(img(gouache(rough(trough, seed), r['dark'], seed + 1, act, flat=True)), (4, 4))
    fw = max(int(w * frac), h)
    fill = shape(fw - 8, h - 8, lambda d, s: d.rounded_rectangle([0, 0, (fw - 8) * s - 1, (h - 8) * s - 1], radius=(h - 8) * s // 2, fill=255))
    layer.alpha_composite(img(gouache(rough(fill, seed + 2, dry=0.5), r['hp'], seed + 3, act)), (8, 8))
    t = pulp_text(label, TITLE(int(h * 1.05)), r['paper'], r['title_shadow'], outline=r['dark'], off=(2, 2), ow=2, seed=seed, act=act)
    layer.alpha_composite(t, (layer.width // 2 - t.width // 2, layer.height // 2 - t.height // 2))
    return layer


def shield(size, colour, act, seed):
    m = shape(size, size, lambda d, s: d.polygon([(x * s, y * s) for x, y in
                                                   [(size * .5, size * .04), (size * .92, size * .18), (size * .86, size * .58),
                                                    (size * .5, size * .96), (size * .14, size * .58), (size * .08, size * .18)]], fill=255))
    layer = Image.new('RGBA', (size + 6, size + 6), (0, 0, 0, 0))
    layer.alpha_composite(img(gouache(rough(m, seed), ROLE[act]['dark'], seed + 1, act, flat=True)), (5, 5))
    layer.alpha_composite(img(gouache(rough(m, seed + 2, dry=0.4), colour, seed + 3, act)))
    return layer


def wrap(text, f, width):
    words, lines, cur = text.split(), [], ''
    for wd in words:
        t = (cur + ' ' + wd).strip()
        if f.getlength(t) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = wd
    return lines + [cur] if cur else lines


def card(title, cost, kind, body, art, focus, act, seed, W=400, H=564):
    """A pulp-cover card at 2x: masthead band, cost burst, art window, type ribbon, typewriter rules text."""
    r = ROLE[act]
    c = Image.new('RGBA', (W + 10, H + 10), (0, 0, 0, 0))
    outer = shape(W, H, lambda d, s: d.rounded_rectangle([0, 0, W * s - 1, H * s - 1], radius=24 * s, fill=255))
    c.alpha_composite(img(gouache(rough(outer, seed), r['dark'], seed + 1, act, flat=True)), (8, 8))  # drop shadow
    c.alpha_composite(img(gouache(rough(outer, seed + 2), r['dark'] if act == 3 else 'umber', seed + 3, act, tex=0.12)))
    paper = shape(W - 18, H - 18, lambda d, s: d.rounded_rectangle([0, 0, (W - 18) * s - 1, (H - 18) * s - 1], radius=16 * s, fill=255))
    c.alpha_composite(img(gouache(rough(paper, seed + 4, dry=0.3), r['paper'], seed + 5, act, planes=(0.2, 0.9), tex=0.05)), (9, 9))
    # masthead band
    bw = W - 32
    band = shape(bw, 80, lambda d, s: d.polygon([(0, 6 * s), (bw * s, 0), (bw * s, 74 * s), (0, 80 * s)], fill=255))
    c.alpha_composite(img(gouache(rough(band, seed + 6, dry=0.6), r['mast'], seed + 7, act)), (16, 18))
    room = W - 24 - 104
    f = TITLE(54)
    while f.getlength(title.upper()) > room - 16:
        f = TITLE(f.size - 2)
    t = pulp_text(title.upper(), f, r['mast_ink'], r['title_shadow'], outline=r['dark'], off=(3, 3), ow=2, seed=seed + 8, act=act)
    c.alpha_composite(t, (104 + (room - t.width) // 2, 58 - t.height // 2))
    # art window: crop the illustration to the window's aspect around a focus point, then zoom
    ax, ay, aw, ah = 26, 110, W - 52, 214
    fx, fy, zoom = focus
    sw = min(art.width, art.height * aw / ah) / zoom
    sh = sw * ah / aw
    cx = min(max(fx * art.width, sw / 2), art.width - sw / 2)
    cy = min(max(fy * art.height, sh / 2), art.height - sh / 2)
    crop = art.crop((int(cx - sw / 2), int(cy - sh / 2), int(cx + sw / 2), int(cy + sh / 2))).resize((aw, ah), Image.LANCZOS)
    win = Image.new('RGBA', (aw + 12, ah + 12), (0, 0, 0, 0))
    frame = shape(aw + 12, ah + 12, lambda d, s: d.rectangle([0, 0, (aw + 12) * s, (ah + 12) * s], fill=255))
    win.alpha_composite(img(gouache(rough(frame, seed + 9), r['dark'], seed + 10, act, flat=True)))
    win.alpha_composite(crop.convert('RGBA'), (6, 6))
    c.alpha_composite(win, (ax - 6, ay - 6))
    # type ribbon
    rb = ribbon(170, 40, r['burst'] if kind == 'SKILL' else r['ribbon'], act, seed + 11)
    rt = pulp_text(kind, TITLE(30), r['ink'] if kind == 'SKILL' else r['ribbon_ink'], None, seed=seed + 12, act=act)
    rb.alpha_composite(rt, (rb.width // 2 - rt.width // 2 - 2, rb.height // 2 - rt.height // 2 - 2))
    c.alpha_composite(rb, (W // 2 - rb.width // 2, ay + ah - 6))
    # rules text
    bf = BODY(27)
    lines = wrap(body, bf, W - 64)
    y = ay + ah + 50 + max(0, 3 - len(lines)) * 17
    tl = Image.new('RGBA', c.size, (0, 0, 0, 0))
    dr = ImageDraw.Draw(tl)
    ink = tuple(int(v) for v in rgb(r['ink'])) + (255,)
    for ln in lines:
        dr.text((W // 2 - bf.getlength(ln) / 2 + 4, y), ln, font=bf, fill=ink)
        y += 35
    c.alpha_composite(tl)
    # cost burst over the top-left corner
    b = burst(52, 12, r['burst'], act, seed + 13, ring=r['hot'] if act == 1 else 'plum')
    n = pulp_text(str(cost), NUM(56), r['hot'] if act == 1 else 'plum', r['dark'] if act == 1 else None, off=(3, 3), seed=seed + 14, act=act)
    b.alpha_composite(n, (b.width // 2 - n.width // 2, b.height // 2 - n.height // 2))
    c.alpha_composite(b, (-6, -6))
    return c


def card_back(w, h, act, seed):
    r = ROLE[act]
    m = shape(w, h, lambda d, s: d.rounded_rectangle([0, 0, w * s - 1, h * s - 1], radius=12 * s, fill=255))
    layer = Image.new('RGBA', (w + 6, h + 6), (0, 0, 0, 0))
    layer.alpha_composite(img(gouache(rough(m, seed), r['dark'], seed + 1, act, flat=True)), (4, 4))
    layer.alpha_composite(img(gouache(rough(m, seed + 2), 'oxblood' if act == 1 else 'plum', seed + 3, act)))
    b = burst(int(w * 0.3), 10, r['burst'], act, seed + 4)
    layer.alpha_composite(b, (w // 2 - b.width // 2, h // 2 - b.height // 2))
    return layer


def grade_act3(sprite, seed=0):
    """Act 3 grade for a reused Act 1 sprite: a gradient map toward the weird palette, blended 50%, plus stipple in
    the shadows and a sick chartreuse up-light. A stand-in for the client's lookup table."""
    a = np.asarray(sprite.convert('RGBA')).astype(float)
    rgbv, al = a[..., :3], a[..., 3]
    L = (rgbv @ np.array([0.299, 0.587, 0.114])) / 255
    stops = np.array([0, 0.3, 0.6, 1.0])
    cols = np.stack([rgb('stipple'), rgb('plum'), rgb('mauve'), rgb('bone')])
    gm = np.stack([np.interp(L, stops, cols[:, i]) for i in range(3)], -1)
    out = rgbv * 0.42 + gm * 0.58
    h, w = L.shape
    yy = np.mgrid[0:h, 0:w][0] / h
    up = np.clip((yy - 0.55) / 0.45, 0, 1)[..., None] * 0.22
    out = out * (1 - up) + rgb('chartreuse') * up
    dens = np.clip((0.42 - L) / 0.42, 0, 1) * 0.3
    dots = np.random.default_rng(seed).random((h, w)) < dens
    dots = ndimage.binary_dilation(dots, np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]]))
    out[dots] = out[dots] * 0.4 + rgb('stipple') * 0.6
    return img(np.dstack([np.clip(out, 0, 255), al]).astype(np.uint8))
