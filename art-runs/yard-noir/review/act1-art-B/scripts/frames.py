#!/usr/bin/env python3
"""Four battle screens in the B3 probe's layout (style/B3/scripts/compose.py, imported, never written to) from
style B pulp's finals: plates, sprites and card pictures from final/B, each figure drawn from its final canvas
the way the stage draws it (scaled by the plate's height on screen over the manifest's spritePxPerUnit, its
anchor on its slot, its baseline on the plate's 82% line), the hand five real cards with their rules text.

usage: python3 -B frames.py   writes ../battle_<screen>.png
"""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True  # leave style/ as it is: no __pycache__ there
HERE = Path(__file__).resolve().parent
OUT = HERE.parent
RUNS = OUT.parent.parent
FINAL = RUNS / 'final' / 'B'
sys.path.insert(0, str(RUNS / 'style' / 'B3' / 'scripts'))
import compose as C  # noqa: E402
import mock as M  # noqa: E402  (compose's own import; its place() reads M.BASE_Y)

from PIL import Image  # noqa: E402

MAN = json.loads((FINAL / 'manifest.json').read_text())
CONTENT = json.loads((HERE / 'content.json').read_text())

# screen: (plate, [(character, pose) at the probe's x 330, 1505, 1760], hand of five card ids)
SCREENS = {
    'court': ('bg.case.night_court', [('augie', 'idle'), ('nightbird', 'idle'), ('pickpocket', 'idle')],
              ['jab', 'sweet_talk', 'shot_of_rye', 'snoop', 'gumshoe']),
    'roofs_rain': ('bg.case.the_roofs', [('augie', 'idle'), ('debtor', 'attack'), ('ragman', 'idle')],
                   ['haymaker', 'duck', 'rough_up', 'case_file', 'dutch_courage']),
    'dawn': ('bg.case.fulton_street_at_dawn', [('augie', 'boot'), ('pickpocket', 'hit'), ('mugger', 'idle')],
             ['jab', 'rough_up', 'duck', 'iron_jaw', 'black_coffee']),
    'back_office': ('bg.case.big_sals_back_office', [('augie', 'idle'), ('big_sal', 'idle'), ('goon', 'idle')],
                    ['haymaker', 'low_blow', 'bluff', 'walk_it_off', 'snoop']),
}
RAINING = {k for k, (plate, _, _) in SCREENS.items() if MAN['backgrounds'][plate.replace('.', '/')]['raining']}
XS = [330, 1505, 1760]


def final(stem):
    for ext in ('webp', 'png'):
        p = FINAL / f'{stem}.{ext}'
        if p.exists():
            return p
    raise SystemExit(f'no final for {stem}')


def unit_px(plate):
    """The plate's height on the 1920x1080 screen after compose.cover() (scaled to cover, then cropped)."""
    with Image.open(final(plate)) as im:
        w, h = im.size
    return h * max(C.W / w, C.H / h), (h * max(C.W / w, C.H / h) - C.H) // 2


def screen(key):
    plate, cast, hand = SCREENS[key]
    unit, y0 = unit_px(plate)
    feet = round(MAN['stage']['feet'] * unit - y0)
    C.BASE_Y = M.BASE_Y = feet  # the plate's 82% line, as the stage stands figures (the probe used 880)
    k = unit / MAN['stage']['spritePxPerUnit']

    def sized_cast(spec, names):
        out = []
        for name, cx in names:
            who, pose = name.split('__')
            c = MAN['characters'][who]
            with Image.open(final(f"char.{c.get('shows', who)}.{pose}")) as im:
                sp = im.convert('RGBA').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            box = sp.getchannel('A').getbbox()
            crop = sp.crop(box)
            left = cx - c['anchor'] * k + box[0]  # the canvas's anchor on the slot, cropped to the figure
            out.append((name, left + crop.width / 2, crop))
        return out

    C.sized_cast = sized_cast
    C.BGS = {key: final(plate)}
    C.CAST = {key: [(f'{w}__{p}', x) for (w, p), x in zip(cast, XS)]}
    C.RAINING = RAINING
    arts = dict(zip(['hay', 'rye', 'jab', 'hunch', 'extra'], hand))
    C.SETS['pulp'] = {'sprites': FINAL, **{k_: final(f'card.{cid}') for k_, cid in arts.items()}}

    def hand_fn(canvas, spec):
        cards = []
        for cid in hand:
            c = CONTENT['cards'][cid]
            with Image.open(final(f'card.{cid}')) as im:
                art = im.convert('RGB')
            cards.append((c['name'], c['cost'], c['type'].upper(), c['text'], art, (0.5, 0.5, 1.0)))
        n = len(cards)
        for i, sp in enumerate(cards):
            j = i - (n - 1) / 2
            cd = C.card(*sp)
            cd = cd.resize((cd.width // 2, cd.height // 2), Image.LANCZOS).rotate(-j * 3.5, resample=Image.BICUBIC, expand=True)
            cx, top = 948 + j * 192, 768 + abs(j) * 10 + j * j * 4
            C.P.over(canvas, cd, cx - cd.width / 2, top)

    C.hand = hand_fn
    im, placed = C.screen(key)
    im.save(OUT / f'battle_{key}.png')
    return {'screen': key, 'plate': plate, 'raining': key in RAINING, 'feet_y': feet, 'sprite_scale': round(k, 4),
            'sprites': [{'name': p['name'], 'x': p['x'], 'y': p['y'], 'w': p['w'], 'h': p['h']} for p in placed], 'hand': hand}


if __name__ == '__main__':
    out = [screen(key) for key in sys.argv[1:] or list(SCREENS)]
    (OUT / 'battle_frames.json').write_text(json.dumps(out, indent=1) + '\n')
    for o in out:
        print('wrote', OUT / f"battle_{o['screen']}.png", 'raining' if o['raining'] else 'dry', o['feet_y'], o['sprite_scale'])
