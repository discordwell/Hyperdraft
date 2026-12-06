"""Compose B2's battle screens in the layout of B's mock (B/scripts/mock.py) under a calm, flat interface.

usage: python3 compose.py   writes ../mock/battle_<set>.png and ../mock/placements.json

Screens:
  B_shown      B's own mock, copied unchanged (what the owner saw)
  B_calm       B's assets, calm interface, no code rain, no rippled reflection
  quiet        quiet assets, same calm composition
  poster       poster assets, same calm composition
  B_calm_rain  measured only: B's assets, calm interface, B's code rain and wet reflections kept,
               so the numbers can split the interface from the mock's code-drawn atmosphere
  cleared      cleared assets (B's paint, each picture cleared out), same calm composition
  cleared_office, cleared_rooftop
               cleared's other two backgrounds, each with the nightbird as one of the two enemies

Every set uses mock.py's canvas, feet baseline, sprite heights, positions, card list and card placement.
The calm interface: flat solid fills from B's palette (prussian and ultramarine panels, pulp cream paper),
level shapes, clean Futura Condensed lettering, a starburst only on the energy counter.
"""
import json
import math
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

B2 = Path(__file__).resolve().parent.parent
BDIR = B2.parent / 'B'
sys.path.insert(0, str(BDIR / 'scripts'))
import mock as M  # noqa: E402  B's composition: W, H, BASE_Y, TARGET_H, place(), rain(), CARDS
import paint as P  # noqa: E402  B's palette, fonts and icon masks (the masks only; no gouache fills here)

W, H, BASE_Y = M.W, M.H, M.BASE_Y
SS = 3  # supersampling for clean anti-aliased shapes

SETS = {
    'B': dict(bg=BDIR / 'raw/bg_alley.png', sprites=BDIR / 'sprites', hay=BDIR / 'raw/card_haymaker.png',
              rye=BDIR / 'raw/card_rye.png'),
    'quiet': dict(bg=B2 / 'quiet/raw/bg_alley.png', sprites=B2 / 'quiet/sprites',
                  hay=B2 / 'quiet/raw/card_haymaker.png', rye=B2 / 'quiet/raw/card_rye.png'),
    'poster': dict(bg=B2 / 'poster/raw/bg_alley.png', sprites=B2 / 'poster/sprites',
                   hay=B2 / 'poster/raw/card_haymaker.png', rye=B2 / 'poster/raw/card_rye.png'),
    'cleared': dict(bg=B2 / 'cleared/raw/bg_alley.png', sprites=B2 / 'cleared/sprites',
                    hay=B2 / 'cleared/raw/card_haymaker.png', rye=B2 / 'cleared/raw/card_rye.png'),
}
# (sprite, centre x) exactly as mock.act1()
CAST = [('detective_idle', 330), ('hoodlum_idle', 1505), ('hoodlum_attack', 1760)]
# cleared's two extra stages: the second enemy in both, so each background is seen with both enemies
CAST_OFFICE = [('detective_idle', 330), ('nightbird_idle', 1505), ('hoodlum_attack', 1760)]
CAST_ROOFTOP = [('detective_idle', 330), ('hoodlum_idle', 1505), ('nightbird_idle', 1760)]
TARGET_H = {**M.TARGET_H, 'nightbird': 425}  # a tall woman in heels, a little under the hoodlum's 445


def c(name, a=255):
    return tuple(int(v) for v in P.rgb(name)) + (a,)


def font(kind, size):
    return {'title': P.TITLE, 'num': P.NUM, 'body': P.BODY}[kind](size)


# ---- assets ---------------------------------------------------------------------------------------

def cover(path):
    bg = Image.open(path).convert('RGB')
    s = max(W / bg.width, H / bg.height)
    bg = bg.resize((math.ceil(bg.width * s), math.ceil(bg.height * s)), Image.LANCZOS)
    x0, y0 = (bg.width - W) // 2, (bg.height - H) // 2
    return bg.crop((x0, y0, x0 + W, y0 + H)).convert('RGBA')


def load_sprite(d, name):
    im = Image.open(d / f'{name}.png').convert('RGBA')
    return im.crop(im.getchannel('A').getbbox())


def sized_cast(spec, cast=CAST):
    """One scale per character, taken from its idle pose (PROBE.md recipe 7), with mock.py's target heights."""
    who_all = {name.split('_')[0] for name, _ in cast}
    scale = {who: TARGET_H[who] / load_sprite(spec['sprites'], f'{who}_idle').height for who in who_all}
    out = []
    for name, cx in cast:
        sp = load_sprite(spec['sprites'], name)
        s = scale[name.split('_')[0]]
        out.append((name, cx, sp.resize((round(sp.width * s), round(sp.height * s)), Image.LANCZOS)))
    return out


# ---- flat drawing ---------------------------------------------------------------------------------

def layer(w, h, draw):
    """An RGBA layer drawn at SS-times size with draw(d, s), then reduced: clean edges, no texture."""
    im = Image.new('RGBA', (w * SS, h * SS), (0, 0, 0, 0))
    draw(ImageDraw.Draw(im), SS)
    return im.resize((w, h), Image.LANCZOS)


def text(s, kind, size, fill, stroke=None, sw=0):
    f = font(kind, size * SS)
    l, t, r, b = f.getbbox(s, stroke_width=sw * SS)
    im = Image.new('RGBA', (r - l + 4 * SS, b - t + 4 * SS), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((2 * SS - l, 2 * SS - t), s, font=f, fill=c(fill),
                            stroke_width=sw * SS, stroke_fill=c(stroke) if stroke else None)
    return im.resize((max(1, im.width // SS), max(1, im.height // SS)), Image.LANCZOS)


def centre(canvas, im, cx, cy):
    P.over(canvas, im, cx - im.width / 2, cy - im.height / 2)


def icon(name, size, colour, cut):
    main, det = P.icon_masks(name, size * SS)
    a = np.dstack([np.broadcast_to(P.rgb(colour), main.shape + (3,)), main * 255])
    d = np.clip(det, 0, 1)[..., None]
    a[..., :3] = a[..., :3] * (1 - d) + P.rgb(cut) * d
    im = Image.fromarray(a.astype(np.uint8), 'RGBA')
    return im.resize((size, size), Image.LANCZOS)


# ---- interface parts ------------------------------------------------------------------------------

def case_track(canvas, states):
    bx, by, bw, bh = 420, 10, 1080, 112
    panel = layer(bw, bh, lambda d, s: (d.rounded_rectangle([0, 0, bw * s - 1, bh * s - 1], 10 * s, fill=c('prussian')),
                                         d.rounded_rectangle([6 * s, 6 * s, (bw - 6) * s - 1, (bh - 6) * s - 1], 6 * s,
                                                             outline=c('cream', 150), width=2 * s)))
    P.over(canvas, panel, bx, by)
    P.over(canvas, text('THE', 'title', 28, 'cream'), bx + 32, by + 16)
    P.over(canvas, text('CASE', 'title', 54, 'yellow'), bx + 28, by + 42)
    xs = [bx + 270 + i * 175 for i in range(5)]
    cy = by + bh // 2
    line = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(line)
    for i, (a, b) in enumerate(zip(xs, xs[1:])):
        d.line([(a, cy), (b, cy)], fill=c('yellow' if states[i + 1] != 'locked' else 'ultramarine'), width=5)
    P.over(canvas, line, 0, 0)
    for x, name, st in zip(xs, ['boot', 'glass', 'lips', 'key', 'brain'], states):
        dia = 84
        face, ring, ink = {'solved': ('yellow', 'yellow', 'prussian'), 'current': ('cream', 'red', 'red'),
                           'locked': ('ultramarine', 'ultramarine', 'prussian')}[st]
        r = dia // 2

        def disc(dr, s, face=face, ring=ring, st=st):
            if st == 'current':
                dr.ellipse([0, 0, (dia + 16) * s - 1, (dia + 16) * s - 1], fill=c('yellow'))
            o = 8 * s
            dr.ellipse([o, o, o + dia * s - 1, o + dia * s - 1], fill=c(ring))
            o2 = o + 7 * s
            dr.ellipse([o2, o2, o2 + (dia - 14) * s - 1, o2 + (dia - 14) * s - 1], fill=c(face))
        centre(canvas, layer(dia + 16, dia + 16, disc), x, cy)
        centre(canvas, icon(name, int(r * 1.35), ink, face), x, cy)


def bar(cx, frac, label):
    w, h = 200, 30
    lay = layer(w, h, lambda d, s: (d.rounded_rectangle([0, 0, w * s - 1, h * s - 1], h * s // 2, fill=c('prussian'),
                                                        outline=c('cream'), width=2 * s),
                                    d.rounded_rectangle([5 * s, 5 * s, max(int(w * frac) - 5, h - 5) * s - 1, (h - 5) * s - 1],
                                                        (h - 10) * s // 2, fill=c('red'))))
    t = text(label, 'title', 28, 'cream', 'prussian', 2)
    lay.alpha_composite(t, (w // 2 - t.width // 2, h // 2 - t.height // 2))
    return lay


def intent(canvas, cx, top, kind, value):
    size = 84
    if kind == 'attack':  # a dagger, tilted, outlined in prussian so it reads over any background
        def dagger(d, s, outline=0):
            o = outline * s
            col = (lambda n: c('prussian')) if outline else c
            d.polygon([(42 * s, 4 * s - o), (51 * s + o, 50 * s), (33 * s - o, 50 * s)], fill=col('cream'))
            if not outline:
                d.polygon([(42 * s, 4 * s), (51 * s, 50 * s), (42 * s, 50 * s)], fill=c('ultramarine'))
            d.rectangle([22 * s - o, 50 * s - o, 62 * s + o, 59 * s + o], fill=col('yellow'))
            d.rectangle([37 * s - o, 59 * s, 47 * s + o, 74 * s + o], fill=col('red'))
            d.ellipse([35 * s - o, 72 * s - o, 49 * s + o, 86 * s + o], fill=col('yellow'))
        g = layer(size, size + 6, lambda d, s: (dagger(d, s, outline=4), dagger(d, s))).rotate(40, Image.BICUBIC, expand=True)
    else:
        pts = [(.5, .04), (.92, .18), (.86, .58), (.5, .96), (.14, .58), (.08, .18)]
        g = layer(size, size, lambda d, s: (d.polygon([(x * size * s, y * size * s) for x, y in pts], fill=c('cream')),
                                            d.polygon([(.5 * size * s + (x - .5) * (size - 10) * s, .5 * size * s + (y - .5) * (size - 10) * s)
                                                       for x, y in pts], fill=c('ultramarine'))))
    n = text(str(value), 'title', 54, 'cream', 'prussian', 3)
    tot = g.width + n.width + 6
    P.over(canvas, g, cx - tot / 2, top)
    P.over(canvas, n, cx - tot / 2 + g.width + 6, top + g.height / 2 - n.height / 2)


def energy(canvas, label):
    r = 78
    size = 2 * r + 12

    def star(d, s):
        d.polygon([(x * s, y * s) for x, y in P.star(size / 2, size / 2, r, r * 0.78, 16)], fill=c('red'))
        d.polygon([(x * s, y * s) for x, y in P.star(size / 2, size / 2, r - 9, r * 0.78 - 8, 16)], fill=c('yellow'))
    b = layer(size, size, star)
    t = text(label, 'title', 62, 'prussian')
    b.alpha_composite(t, (b.width // 2 - t.width // 2, b.height // 2 - t.height // 2))
    P.over(canvas, b, 34, 790)


def card_back(w, h):
    return layer(w, h, lambda d, s: (d.rounded_rectangle([0, 0, w * s - 1, h * s - 1], 10 * s, fill=c('oxblood'),
                                                         outline=c('cream'), width=3 * s),
                                     d.polygon([(w / 2 * s, (h / 2 - 16) * s), ((w / 2 + 12) * s, h / 2 * s),
                                                (w / 2 * s, (h / 2 + 16) * s), ((w / 2 - 12) * s, h / 2 * s)], fill=c('yellow'))))


def piles(canvas):
    for x, y, count in ((30, 975, 11), (1800, 960, 4)):
        for j in range(3):
            P.over(canvas, card_back(70, 96), x + j * 4, y - j * 4)
        P.over(canvas, text(str(count), 'title', 40, 'cream', 'prussian', 2), x + 52, y + 34)
    bw, bh = 230, 62
    btn = layer(bw, bh, lambda d, s: (d.rounded_rectangle([0, 0, bw * s - 1, bh * s - 1], 8 * s, fill=c('red')),
                                      d.rounded_rectangle([5 * s, 5 * s, (bw - 5) * s - 1, (bh - 5) * s - 1], 5 * s,
                                                          outline=c('cream'), width=2 * s)))
    t = text('END TURN', 'title', 40, 'yellow')
    btn.alpha_composite(t, (bw // 2 - t.width // 2, bh // 2 - t.height // 2))
    P.over(canvas, btn, 1560, 990)


def card(title, cost, kind, body, art, focus, Wc=400, Hc=564):
    """A flat card at 2x: deep-blue frame, cream face, red title band, cost disc, art window, level type tag."""
    cd = Image.new('RGBA', (Wc + 12, Hc + 12), (0, 0, 0, 0))
    cd.alpha_composite(layer(Wc, Hc, lambda d, s: d.rounded_rectangle([0, 0, Wc * s - 1, Hc * s - 1], 24 * s, fill=c('violet', 130))), (10, 10))
    cd.alpha_composite(layer(Wc, Hc, lambda d, s: (d.rounded_rectangle([0, 0, Wc * s - 1, Hc * s - 1], 24 * s, fill=c('prussian')),
                                                   d.rounded_rectangle([10 * s, 10 * s, (Wc - 10) * s - 1, (Hc - 10) * s - 1], 16 * s, fill=c('cream')),
                                                   d.rectangle([20 * s, 22 * s, (Wc - 20) * s - 1, 94 * s - 1], fill=c('red')))))
    room = Wc - 24 - 104
    size = 52
    while font('title', size).getlength(title.upper()) > room - 16:
        size -= 2
    t = text(title.upper(), 'title', size, 'cream')
    cd.alpha_composite(t, (104 + (room - t.width) // 2, 58 - t.height // 2))
    ax, ay, aw, ah = 26, 110, Wc - 52, 214
    fx, fy, zoom = focus
    sw = min(art.width, art.height * aw / ah) / zoom
    sh = sw * ah / aw
    cx = min(max(fx * art.width, sw / 2), art.width - sw / 2)
    cy = min(max(fy * art.height, sh / 2), art.height - sh / 2)
    crop = art.crop((int(cx - sw / 2), int(cy - sh / 2), int(cx + sw / 2), int(cy + sh / 2))).resize((aw, ah), Image.LANCZOS)
    cd.alpha_composite(layer(aw + 10, ah + 10, lambda d, s: d.rectangle([0, 0, (aw + 10) * s - 1, (ah + 10) * s - 1], fill=c('prussian'))), (ax - 5, ay - 5))
    cd.alpha_composite(crop.convert('RGBA'), (ax, ay))
    tw, th = 150, 38
    tag = layer(tw, th, lambda d, s: d.rectangle([0, 0, tw * s - 1, th * s - 1], fill=c('red' if kind == 'ATTACK' else 'ultramarine')))
    tt = text(kind, 'title', 28, 'cream')
    tag.alpha_composite(tt, (tw // 2 - tt.width // 2, th // 2 - tt.height // 2))
    cd.alpha_composite(tag, (Wc // 2 - tw // 2, ay + ah - 4))
    bf = P.BODY(27)
    lines = P.wrap(body, bf, Wc - 64)
    y = ay + ah + 54 + max(0, 3 - len(lines)) * 17
    dr = ImageDraw.Draw(cd)
    for ln in lines:
        dr.text((Wc // 2 - bf.getlength(ln) / 2, y), ln, font=bf, fill=c('umber'))
        y += 35
    disc = layer(84, 84, lambda d, s: (d.ellipse([0, 0, 84 * s - 1, 84 * s - 1], fill=c('prussian')),
                                       d.ellipse([7 * s, 7 * s, 77 * s - 1, 77 * s - 1], fill=c('yellow'))))
    n = text(str(cost), 'num', 48, 'prussian')
    disc.alpha_composite(n, (42 - n.width // 2, 42 - n.height // 2))
    cd.alpha_composite(disc, (4, 4))
    return cd


def hand(canvas, spec):
    arts = {'hay': Image.open(spec['hay']).convert('RGB'), 'rye': Image.open(spec['rye']).convert('RGB')}
    cards = [(t, cost, kind, body, arts['hay'] if art is M.HAY else arts['rye'], focus)
             for (t, cost, kind, body, art, focus) in M.CARDS]
    n = len(cards)
    for i, sp in enumerate(cards):
        k = i - (n - 1) / 2
        cd = card(*sp)
        cd = cd.resize((cd.width // 2, cd.height // 2), Image.LANCZOS)
        cd = cd.rotate(-k * 3.5, resample=Image.BICUBIC, expand=True)
        cx, top = 948 + k * 192, 768 + abs(k) * 10 + k * k * 4
        P.over(canvas, cd, cx - cd.width / 2, top)


def hand_shade(canvas):
    h = 300
    a = np.clip((np.arange(h) - 40) / 200, 0, 1) * 0.55 * 255
    lay = np.zeros((h, W, 4), np.uint8)
    lay[..., :3] = P.rgb('violet').astype(np.uint8)
    lay[..., 3] = a[:, None].astype(np.uint8)
    P.over(canvas, Image.fromarray(lay, 'RGBA'), 0, H - h)


# ---- screens --------------------------------------------------------------------------------------

def screen(set_name, code_atmosphere=False, bg=None, cast=CAST):
    spec = SETS[set_name]
    cv = cover(bg or spec['bg'])
    cast_sized = sized_cast(spec, cast)
    placed = []
    for name, cx, sp in cast_sized:
        x, y = M.place(cv, sp, cx, 1, wet=0.42 if code_atmosphere else 0)
        placed.append({'sprite': str(spec['sprites'] / f'{name}.png'), 'name': name, 'x': x, 'y': y,
                       'w': sp.width, 'h': sp.height})
    if code_atmosphere:
        M.rain(cv)
    hand_shade(cv)
    for (name, cx, _), (frac, lab) in zip(cast_sized, ((54 / 70, '54/70'), (22 / 30, '22/30'), (1.0, '30/30'))):
        P.over(cv, bar(cx, frac, lab), cx - 100, BASE_Y + 14)
    intent(cv, 1505, placed[1]['y'] - 100, 'attack', 9)
    intent(cv, 1760, placed[2]['y'] - 100, 'defend', 6)
    case_track(cv, ['solved', 'solved', 'current', 'locked', 'locked'])
    energy(cv, '3/3')
    piles(cv)
    hand(cv, spec)
    return cv.convert('RGB'), placed


def b_shown_placements():
    """B's mock placed its sprites with mock.sized() at the same centres; rebuild the boxes for the measures."""
    out = []
    for name, cx in CAST:
        sp = M.sized(name)
        out.append({'sprite': str(BDIR / 'sprites' / f'{name}.png'), 'name': name, 'x': int(cx - sp.width / 2),
                    'y': BASE_Y - sp.height, 'w': sp.width, 'h': sp.height})
    return out


if __name__ == '__main__':
    mock = B2 / 'mock'
    mock.mkdir(exist_ok=True)
    shutil.copy(BDIR / 'mock' / 'battle_act1.png', mock / 'battle_B_shown.png')
    placements = {'B_shown': {'bg': str(SETS['B']['bg']), 'sprites': b_shown_placements()}}
    cl = B2 / 'cleared/raw'
    for key, set_name, atmo, bg, cast in (
            ('B_calm', 'B', False, None, CAST), ('B_calm_rain', 'B', True, None, CAST),
            ('quiet', 'quiet', False, None, CAST), ('poster', 'poster', False, None, CAST),
            ('cleared', 'cleared', False, None, CAST),
            ('cleared_office', 'cleared', False, cl / 'bg_office.png', CAST_OFFICE),
            ('cleared_rooftop', 'cleared', False, cl / 'bg_rooftop.png', CAST_ROOFTOP)):
        im, placed = screen(set_name, atmo, bg, cast)
        im.save(mock / f'battle_{key}.png')
        placements[key] = {'bg': str(bg or SETS[set_name]['bg']), 'sprites': placed}
        print('wrote', mock / f'battle_{key}.png')
    (mock / 'placements.json').write_text(json.dumps(placements, indent=1) + '\n')
