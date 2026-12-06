"""Compose encounter screens from the pulp pilot's images with the B3 probe's compose script, without writing
into style/ (the probe's folders stay as they are): it imports compose.py, points its plates, sprites, cast and
hand at the pilot's files, and writes to review/B/<run>/.

usage: python3 -B compose_pilot.py RUN SCREEN=PLATE:SPRITE,SPRITE,SPRITE[:rain] ...
  RUN     the review folder under review/B (e.g. pilot1)
  PLATE   a raw/B plate file stem (bg.case.the_roofs)
  SPRITE  a matte/B sprite stem without "char." (augie.idle, ragman.attack1); the first stands at the detective's slot
  rain    lay the probe's code rain over the plate (a raining scene)
The hand shows the pilot's haymaker, shot of rye, jab, haymaker and rough up cards.
"""
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
RUNS = HERE.parent.parent  # art-runs/yard-noir
sys.path.insert(0, str(RUNS / 'style' / 'B3' / 'scripts'))
import compose as C  # noqa: E402

from PIL import Image  # noqa: E402

RAW, MATTE = RUNS / 'raw' / 'B', RUNS / 'matte' / 'B'
# finals.ts HEIGHTS (share of the detective's idle), on the probe screens' 430 px detective
SHARE = {'augie': 1, 'goon': 1, 'mugger': 1, 'nightbird': 1, 'pickpocket': 1, 'mack': 1, 'ragman': 1, 'chorister': 1,
         'yard_bull': 1, 'ragpicker': 1, 'professor': 1, 'butler': 1.05, 'big_sal': 1.2, 'peacoat': 1.5,
         'jungle_buzzard': 0.75, 'sewer_rat': 0.4}


def who(stem):
    return stem.split('.')[0]


def main(argv):
    run, specs = argv[0], argv[1:]
    out = RUNS / 'review' / 'B' / run
    spr = out / 'compose_sprites'
    spr.mkdir(parents=True, exist_ok=True)
    cards = {'hay': RAW / 'card.haymaker.png', 'rye': RAW / 'card.shot_of_rye.png', 'jab': RAW / 'card.jab.png',
             'hunch': RAW / 'card.rough_up.png'}
    C.SETS['pulp'] = dict(sprites=spr, **cards)
    C.HAND[4] = ('Rough Up', 2, 'ATTACK', 'Deal 9 damage. Apply 1 Exposed.', 'hunch', (0.5, 0.45, 1.0))
    C.HAND[1] = ('Shot of Rye', 0, 'SKILL', 'Gain 1 energy. Take a drink.', 'rye', (0.5, 0.5, 1.0))
    C.HAND[2] = ('Jab', 1, 'ATTACK', 'Deal 6 damage.', 'jab', (0.5, 0.45, 1.0))
    xs = [330, 1505, 1760]

    def sized_cast(spec, cast):
        """One scale per character from its idle pose when the screen has one, else from the pose shown."""
        out_ = []
        for name, cx in cast:
            sp = C.load_sprite(spec['sprites'], name)
            stem = name.replace('__', '.')
            ch = who(stem)
            idle = spec['sprites'] / f'{ch}__idle.png'
            ref = C.load_sprite(spec['sprites'], f'{ch}__idle') if idle.exists() else sp
            s = 430 * SHARE.get(ch, 1) / ref.height
            out_.append((name, cx, sp.resize((round(sp.width * s), round(sp.height * s)), Image.LANCZOS)))
        return out_
    C.sized_cast = sized_cast

    C.BGS, C.CAST, C.RAINING = {}, {}, set()
    for s in specs:
        key, rest = s.split('=', 1)
        parts = rest.split(':')
        C.BGS[key] = RAW / f'{parts[0]}.png'
        names = []
        for stem in parts[1].split(','):
            name = stem.replace('.', '__')
            shutil.copyfile(MATTE / f'char.{stem}.png', spr / f'{name}.png')
            names.append(name)
            ch = who(stem)
            idle = MATTE / f'char.{ch}.idle.png'
            if idle.exists():
                shutil.copyfile(idle, spr / f'{ch}__idle.png')
        C.CAST[key] = list(zip(names, xs))
        if len(parts) > 2 and parts[2] == 'rain':
            C.RAINING.add(key)
    for key in C.CAST:
        im, _ = C.screen(key)
        im.save(out / f'battle_{key}.png')
        print('wrote', out / f'battle_{key}.png')


if __name__ == '__main__':
    main(sys.argv[1:])
