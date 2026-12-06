"""Lay B2's assets out at the size a player sees them, B beside cleared, quiet and poster.

usage: python3 preview.py   writes ../measure/view_{sprites_400,cards_300,relics_64}.png and
                            ../cleared/measure/client_stage_<bg>.png
  sprites 400 px tall; card pictures 300 px wide (whole picture, then the 174 x 107 window the mock's hand shows);
  the hip flask at 64 px, with a 4x nearest-neighbour blow-up so the pixels can be judged;
  each cleared background as the game's stage would show it: cover-fitted and centred into 1440 x 424
  (client stage/app.ts fitPlate), the detective's feet at x 300, y 344 and 280 px tall
  (shared/layout/encounter.ts), enemies at x 733, 1000 and 1267 on the same feet line.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

B2 = Path(__file__).resolve().parent.parent
BDIR = B2.parent / 'B'
SETS = {'B': (BDIR / 'sprites', BDIR / 'raw'), 'cleared': (B2 / 'cleared/sprites', B2 / 'cleared/raw'),
        'quiet': (B2 / 'quiet/sprites', B2 / 'quiet/raw'), 'poster': (B2 / 'poster/sprites', B2 / 'poster/raw')}
GROUND = (30, 30, 34)  # dark neutral, as on the review page
LAB = ImageFont.truetype('/System/Library/Fonts/Supplemental/Futura.ttc', 22, index=4)


def trimmed(p):
    im = Image.open(p).convert('RGBA')
    return im.crop(im.getchannel('A').getbbox())


def label(d, xy, s):
    d.text(xy, s, font=LAB, fill=(220, 220, 220))


def sprites():
    names = ('detective_idle', 'hoodlum_idle', 'hoodlum_attack', 'nightbird_idle')
    out = Image.new('RGB', (90 + 4 * 380, len(SETS) * 440 + 20), GROUND)
    d = ImageDraw.Draw(out)
    for r, (s, (sd, _)) in enumerate(SETS.items()):
        label(d, (10, 10 + r * 440), s)
        for i, n in enumerate(names):
            if not (sd / f'{n}.png').exists():
                continue
            sp = trimmed(sd / f'{n}.png')
            sp = sp.resize((round(sp.width * 400 / sp.height), 400), Image.LANCZOS)
            out.paste(sp, (90 + i * 380, 30 + r * 440), sp)
    out.save(B2 / 'measure/view_sprites_400.png')


def cards():
    out = Image.new('RGB', (90 + 2 * 520, len(SETS) * 260 + 20), GROUND)
    d = ImageDraw.Draw(out)
    for r, (s, (_, rd)) in enumerate(SETS.items()):
        label(d, (10, 10 + r * 260), s)
        for i, n in enumerate(('haymaker', 'rye')):
            im = Image.open(rd / f'card_{n}.png').convert('RGB')
            whole = im.resize((300, round(im.height * 300 / im.width)), Image.LANCZOS)
            out.paste(whole, (90 + i * 520, 30 + r * 260))
            # the mock hand's window: 348 x 214 at 2x, shown at half size
            aw, ah = 174, 107
            sw = min(im.width, im.height * aw / ah)
            sh = sw * ah / aw
            win = im.crop((int((im.width - sw) / 2), int((im.height - sh) / 2), int((im.width + sw) / 2),
                           int((im.height + sh) / 2))).resize((aw, ah), Image.LANCZOS)
            out.paste(win, (90 + i * 520 + 310, 30 + r * 260))
    out.save(B2 / 'measure/view_cards_300.png')


def relics():
    names = ('cleared', 'quiet', 'poster')
    out = Image.new('RGB', (len(names) * 420 + 40, 330), GROUND)
    d = ImageDraw.Draw(out)
    for i, s in enumerate(names):
        im = trimmed(SETS[s][0] / 'relic_flask.png')
        im.thumbnail((64, 64), Image.LANCZOS)
        label(d, (20 + i * 420, 10), s)
        out.paste(im, (20 + i * 420, 60), im)
        big = im.resize((im.width * 4, im.height * 4), Image.NEAREST)
        out.paste(big, (110 + i * 420, 50), big)
    out.save(B2 / 'measure/view_relics_64.png')


def client_stage(bg_name, cast):
    sw, sh, feet = 1440, 424, 344
    plate = Image.open(B2 / 'cleared/raw' / f'{bg_name}.png').convert('RGB')
    k = max(sw / plate.width, sh / plate.height)
    plate = plate.resize((math.ceil(plate.width * k), math.ceil(plate.height * k)), Image.LANCZOS)
    x0, y0 = (plate.width - sw) // 2, (plate.height - sh) // 2
    st = plate.crop((x0, y0, x0 + sw, y0 + sh)).convert('RGBA')
    heights = {'detective': 280, 'hoodlum': 290, 'nightbird': 277}  # mock ratios 430 : 445 : 425 at the client's 280
    sd = SETS['cleared'][0]
    for name, cx in cast:
        who = name.split('_')[0]
        idle_h = trimmed(sd / f'{who}_idle.png').height
        sp = trimmed(sd / f'{name}.png')
        s = heights[who] / idle_h
        sp = sp.resize((round(sp.width * s), round(sp.height * s)), Image.LANCZOS)
        st.alpha_composite(sp, (int(cx - sp.width / 2), feet - sp.height))
    st.convert('RGB').save(B2 / 'cleared/measure' / f'client_stage_{bg_name}.png')


if __name__ == '__main__':
    sprites()
    cards()
    relics()
    for bg, cast in (('bg_alley', [('detective_idle', 300), ('hoodlum_idle', 733), ('hoodlum_attack', 1000)]),
                     ('bg_office', [('detective_idle', 300), ('nightbird_idle', 733), ('hoodlum_attack', 1000)]),
                     ('bg_rooftop', [('detective_idle', 300), ('hoodlum_idle', 733), ('nightbird_idle', 1000)])):
        client_stage(bg, cast)
    print('wrote previews')
