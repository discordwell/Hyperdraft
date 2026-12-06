"""Compose style B's two mock battle screens at 1920x1080 from the kept assets plus procedural UI (paint.py).

usage: python3 mock.py   writes ../mock/battle_act1.png and ../mock/battle_act3.png
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
import paint as P  # noqa: E402

B = Path(__file__).resolve().parent.parent
W, H = 1920, 1080
BASE_Y = 880  # feet baseline

# One scale per character, from its idle pose (PROBE.md recipe rule 7): idle figure height -> on-screen height
TARGET_H = {'detective': 430, 'hoodlum': 445, 'cultist': 470}


def load_sprite(name):
    im = Image.open(B / 'sprites' / f'{name}.png').convert('RGBA')
    return im.crop(im.getchannel('A').getbbox())


SCALE = {who: TARGET_H[who] / load_sprite(f'{who}_idle').height for who in TARGET_H}


def sized(name):
    who = name.split('_')[0]
    sp = load_sprite(name)
    s = SCALE[who]
    return sp.resize((round(sp.width * s), round(sp.height * s)), Image.LANCZOS)


def background(name):
    bg = Image.open(B / 'raw' / f'bg_{name}.png').convert('RGB')
    s = max(W / bg.width, H / bg.height)
    bg = bg.resize((math.ceil(bg.width * s), math.ceil(bg.height * s)), Image.LANCZOS)
    x0, y0 = (bg.width - W) // 2, (bg.height - H) // 2
    return bg.crop((x0, y0, x0 + W, y0 + H)).convert('RGBA')


def place(canvas, sp, cx, act, wet):
    """Contact shadow, a broken reflection on a wet or polished floor, then the sprite with its feet on BASE_Y."""
    x, y = int(cx - sp.width / 2), BASE_Y - sp.height
    sw = max(int(sp.width * 0.9), 150)
    sh = Image.new('RGBA', (sw + 60, 90), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([30, 30, sw + 30, 60], fill=tuple(int(v) for v in P.rgb('violet' if act == 1 else 'stipple')) + (170,))
    sh = sh.filter(ImageFilter.GaussianBlur(9))
    P.over(canvas, sh, cx - sh.width / 2, BASE_Y - 45)
    if wet:
        ref = sp.transpose(Image.FLIP_TOP_BOTTOM)
        a = np.asarray(ref).astype(float)
        hh, ww = a.shape[:2]
        fade = np.clip(1 - np.arange(hh) / (hh * 0.45), 0, 1)[:, None] * wet
        rows = np.arange(hh)
        shift = (np.sin(rows / 3.1) * 3 + np.sin(rows / 11.0) * 4).astype(int)
        for r_ in range(hh):  # ripple: shift each row sideways
            a[r_] = np.roll(a[r_], shift[r_], 0)
        a[..., 3] *= fade
        tint = P.rgb('prussian' if act == 1 else 'plum')
        a[..., :3] = a[..., :3] * 0.6 + tint * 0.4
        P.over(canvas, Image.fromarray(a.astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(1.5)), x, BASE_Y - 4)
    P.over(canvas, sp, x, y)
    return x, y


def rain(canvas, seed=5):
    layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    rnd = np.random.default_rng(seed)
    for _ in range(420):
        x, y = rnd.uniform(-100, W), rnd.uniform(-60, 900)
        ln = rnd.uniform(28, 70)
        d.line([(x, y), (x + ln * 0.22, y + ln)], fill=(205, 212, 255, int(rnd.uniform(35, 80))), width=int(rnd.choice([1, 1, 2])))
    P.over(canvas, layer.filter(ImageFilter.GaussianBlur(0.6)), 0, 0)


def hand_shade(canvas):
    """A painted dark strip behind the hand, ragged on top, so cards read against a busy floor."""
    h = 300
    m = np.zeros((h, W))
    top = 60 + 18 * P.smooth(1, W, 30, 2)[0]
    yy = np.arange(h)[:, None]
    m = np.clip((yy - top[None, :]) / 140, 0, 1) * 0.55
    layer = P.img(P.gouache(m, 'violet', 3, 1, flat=True, tex=0.05))
    P.over(canvas, layer, 0, H - h)


def case_track(canvas, act, states):
    r = P.ROLE[act]
    bw, bh, bx, by = 1080, 122, 420, 10
    band = P.shape(bw, bh, lambda d, s: d.polygon([(0, 8 * s), (bw * s, 0), (bw * s * 0.985, bh * s), (bw * s * 0.01, (bh - 6) * s)], fill=255))
    P.over(canvas, P.img(P.gouache(np.roll(np.roll(P.rough(band, 41, dry=0.5), 6, 0), 6, 1), r['dark'], 42, act, flat=True)), bx, by)
    P.over(canvas, P.img(P.gouache(P.rough(band, 43, dry=0.7), r['band'], 44, act, light='ultramarine' if act == 1 else 'mauve', tex=0.06)), bx, by)
    l1 = P.pulp_text('THE', P.TITLE(30), r['paper'], None, seed=45, act=act)
    l2 = P.pulp_text('CASE', P.TITLE(56), r['mast_ink'] if act == 1 else 'chartreuse', r['hot'] if act == 1 else 'stipple', outline=r['dark'], off=(4, 4), seed=46, act=act)
    P.over(canvas, l1, bx + 30, by + 14)
    P.over(canvas, l2, bx + 22, by + 40)
    xs = [bx + 270 + i * 175 for i in range(5)]
    cy = by + bh // 2
    # thread between medallions
    th = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(th)
    col = tuple(int(v) for v in P.rgb(r['thread'])) + (255,)
    for a, b in zip(xs, xs[1:]):
        pts = [(a + (b - a) * t, cy + 14 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 30)]
        d.line(pts, fill=col, width=5)
    P.over(canvas, th, 0, 0)
    for i, (name, st) in enumerate(zip(['boot', 'glass', 'lips', 'key', 'brain'], states)):
        m = P.medallion(name, 92, act, 50 + 10 * i, st)
        P.over(canvas, m, xs[i] - m.width / 2, cy - m.height / 2)


def intent(canvas, cx, top, kind, value, act, seed):
    r = P.ROLE[act]
    if kind == 'attack':
        g = P.burst(46, 11, r['hot'] if act == 1 else 'mauve', act, seed, ring=r['burst'])
        pipe = P.shape(g.width, g.height, lambda d, s: d.line([(20 * s, (g.height - 24) * s), ((g.width - 22) * s, 22 * s)], fill=255, width=int(13 * s)))
        g.alpha_composite(P.img(P.gouache(P.rough(pipe, seed + 1), 'lilac' if act == 3 else 'seafoam', seed + 2, act)))
    elif kind == 'defend':
        g = P.shield(84, r['shield'], act, seed)
    else:  # curse: an open eye in a burst
        g = P.burst(46, 13, 'chartreuse', act, seed, ring='plum')
        eye, iris = P.icon_masks('eye', 64)
        g.alpha_composite(P.img(P.gouache(P.rough(eye, seed + 3), 'bone', seed + 4, act)), (g.width // 2 - 32, g.height // 2 - 32))
        g.alpha_composite(P.img(P.gouache(P.rough(iris, seed + 6), 'plum', seed + 7, act, flat=True)), (g.width // 2 - 32, g.height // 2 - 32))
    n = P.pulp_text(str(value), P.TITLE(54), r['paper'], r['dark'], outline=r['dark'], off=(3, 3), seed=seed + 5, act=act)
    tot = g.width + n.width - 10
    P.over(canvas, g, cx - tot / 2, top)
    P.over(canvas, n, cx - tot / 2 + g.width - 10, top + g.height / 2 - n.height / 2)


def hand(canvas, act, cards):
    n = len(cards)
    for i, spec in enumerate(cards):
        k = i - (n - 1) / 2
        c = P.card(*spec, act=act, seed=200 + 17 * i)
        c = c.resize((c.width // 2, c.height // 2), Image.LANCZOS)
        c = c.rotate(-k * 3.5, resample=Image.BICUBIC, expand=True)
        cx, top = 948 + k * 192, 768 + abs(k) * 10 + k * k * 4
        P.over(canvas, c, cx - c.width / 2, top)


def energy(canvas, act, label):
    r = P.ROLE[act]
    b = P.burst(78, 16, r['burst'], act, 300, ring=r['hot'] if act == 1 else 'plum', inner=0.78)
    t = P.pulp_text(label, P.TITLE(66), r['hot'] if act == 1 else 'plum', r['dark'], outline=r['paper'], off=(3, 3), ow=2, seed=301, act=act)
    b.alpha_composite(t, (b.width // 2 - t.width // 2, b.height // 2 - t.height // 2))
    P.over(canvas, b, 34, 790)


def piles(canvas, act):
    r = P.ROLE[act]
    for (x, y, count, rot) in ((30, 975, 11, -6), (1800, 960, 4, 6)):
        for j in range(3):
            cb = P.card_back(70, 96, act, 400 + j + x).rotate(rot + j * 3, expand=True, resample=Image.BICUBIC)
            P.over(canvas, cb, x + j * 4, y - j * 4)
        t = P.pulp_text(str(count), P.TITLE(40), r['paper'], r['dark'], outline=r['dark'], off=(2, 2), seed=410 + x, act=act)
        P.over(canvas, t, x + 52, y + 34)
    rb = P.ribbon(230, 62, r['ribbon'], act, 420)
    t = P.pulp_text('END TURN', P.TITLE(40), r['ribbon_ink'], r['dark'] if act == 1 else 'bone', off=(3, 3), seed=421, act=act)
    rb.alpha_composite(t, (rb.width // 2 - t.width // 2 - 2, rb.height // 2 - t.height // 2 - 2))
    P.over(canvas, rb, 1560, 990)


HAY = Image.open(B / 'raw' / 'card_haymaker.png').convert('RGB')
RYE = Image.open(B / 'raw' / 'card_rye.png').convert('RGB')
# (title, cost, kind, rules, art, (focus x, focus y, zoom))
CARDS = [
    ('Haymaker', 2, 'ATTACK', 'Deal 14 damage. +6 if you were hit this turn.', HAY, (0.5, 0.45, 1.0)),
    ('Rye, Neat', 0, 'SKILL', 'Heal 4. Gain 1 Nerve. Draw 1 fewer card next turn.', RYE, (0.35, 0.45, 1.15)),
    ('Jab', 1, 'ATTACK', 'Deal 6 damage. Draw a card.', HAY, (0.68, 0.38, 1.9)),
    ('Haymaker', 2, 'ATTACK', 'Deal 14 damage. +6 if you were hit this turn.', HAY, (0.5, 0.45, 1.0)),
    ('Hunch', 1, 'SKILL', 'Look at the top 3 clues. Take one.', RYE, (0.62, 0.72, 1.9)),
]


def act1():
    c = background('alley')
    det = sized('detective_idle')
    place(c, det, 330, 1, wet=0.42)
    h1 = sized('hoodlum_idle')
    h2 = sized('hoodlum_attack')
    _, t1 = place(c, h1, 1505, 1, wet=0.42)
    _, t2 = place(c, h2, 1760, 1, wet=0.42)
    rain(c)
    hand_shade(c)
    for cx, frac, lab in ((330, 54 / 70, '54/70'), (1505, 22 / 30, '22/30'), (1760, 1.0, '30/30')):
        P.over(c, P.bar(200, 30, frac, 1, 500 + cx, lab), cx - 104, BASE_Y + 14)
    intent(c, 1505, t1 - 100, 'attack', 9, 1, 600)
    intent(c, 1760, t2 - 100, 'defend', 6, 1, 610)
    case_track(c, 1, ['solved', 'solved', 'current', 'locked', 'locked'])
    energy(c, 1, '3/3')
    piles(c, 1)
    hand(c, 1, CARDS)
    return c


def act3():
    c = background('lodge')
    det = P.grade_act3(sized('detective_idle'), seed=7)
    place(c, det, 330, 3, wet=0.22)
    cu = sized('cultist_idle')
    _, t = place(c, cu, 1600, 3, wet=0.22)
    hand_shade3(c)
    for cx, frac, lab in ((330, 31 / 70, '31/70'), (1600, 88 / 120, '88/120')):
        P.over(c, P.bar(220, 30, frac, 3, 700 + cx, lab), cx - 114, BASE_Y + 14)
    intent(c, 1600, t - 100, 'curse', 12, 3, 800)
    case_track(c, 3, ['solved', 'solved', 'solved', 'solved', 'current'])
    energy(c, 3, '2/3')
    piles(c, 3)
    hand(c, 3, CARDS)
    return c


def hand_shade3(canvas):
    h = 300
    top = 60 + 18 * P.smooth(1, W, 30, 9)[0]
    yy = np.arange(h)[:, None]
    m = np.clip((yy - top[None, :]) / 140, 0, 1) * 0.5
    P.over(canvas, P.img(P.gouache(m, 'stipple', 9, 3, flat=True, tex=0.05)), 0, H - h)


if __name__ == '__main__':
    (B / 'mock').mkdir(exist_ok=True)
    act1().convert('RGB').save(B / 'mock' / 'battle_act1.png')
    act3().convert('RGB').save(B / 'mock' / 'battle_act3.png')
    (B / 'measure' / 'mock_scales.json').write_text(json.dumps({k: round(v, 4) for k, v in SCALE.items()}) + '\n')
    print('ok', {k: round(v, 4) for k, v in SCALE.items()})
