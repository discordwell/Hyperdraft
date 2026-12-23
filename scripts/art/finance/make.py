"""Every picture of the Finance board, from the models beside this file: balloons with more and more air in them.

    python make.py <work folder> <out folder> [name ...]     needs g++, numpy and Pillow; about half an hour on eight threads

A Trader is drawn at several fillings (its Debt), anything else once. Each picture is cut to its outline; `sprites.json` keeps, in the
units of the model, how wide and high it is and where its middle lies in it, so that every filling of one animal stands on one spot.
"""
import json
import pathlib
import subprocess
import sys

import numpy as np
from PIL import Image

import compose

HERE = pathlib.Path(__file__).resolve().parent
AIR = (0, .4, .8, 1.2)
TRADERS = {
    'day-trader': 'daytrader', 'hedgehog': 'hedgehog', 'night-owl': 'owl', 'groundhog': 'groundhog', 'bull-calf': 'calf', 'golden-calf': 'golden',
    'dove': 'dove', 'stag': 'stag', 'charging-bull': 'bull', 'unicorn': 'unicorn', 'bear-cub': 'cub', 'weasel': 'weasel', 'bloodhound': 'bloodhound',
    'grizzly': 'grizzly', 'black-swan': 'swan', 'squirrel': 'squirrel', 'cash-cow': 'cow', 'golden-goose': 'goose', 'fat-cat': 'fatcat', 'hawk': 'hawk',
    'landlord': 'landlord', 'elephant': 'elephant', 'baby-roach': 'babyroach', 'lemming': 'lemming', 'cockroach': 'cockroach', 'vulture': 'vulture',
    'hyena': 'hyena', 'magpie': 'magpie', 'zombie-company': 'zombie', 'phoenix': 'phoenix', 'hare': 'hare', 'hummingbird': 'hummingbird', 'fox': 'fox',
    'lone-wolf': 'wolf', 'cheetah': 'cheetah', 'grasshopper': 'grasshopper', 'loan-shark': 'shark', 'pilot-fish': 'pilotfish', 'anglerfish': 'anglerfish',
    'jellyfish': 'jellyfish', 'crocodile': 'crocodile', 'pike': 'pike', 'whale': 'whale',
}
THINGS = {
    'foreclose': 'house', 'short-sale': 'scissors', 'forced-sale': 'gavel', 'umbrella': 'umbrella', 'audit': 'glass', 'crash': 'crash', 'to-the-moon': 'moon',
    'rocket-boots': 'boots', 'golden-parachute': 'parachute', 'bailout': 'ring', 'too-big-to-fail': 'bank', 'buyout': 'magnet', 'merger': 'rings',
    'toxic-loan': 'barrel', 'margin-call': 'phone', 'downgrade': 'thumb', 'compound-interest': 'compressor', 'bear-market': 'stall', 'rate-hike': 'storm',
    'piggy-bank': 'piggy', 'trust-fund': 'vault', 'dividend': 'pie', 'monopoly': 'crown', 'lemmings': 'lemmings', 'dead-cat-bounce': 'deadcat',
    'default': 'bomb', 'estate-sale': 'grave', 'chapter-eleven': 'book', 'hot-tip': 'bulb', 'after-hours': 'alarm', 'pump-and-dump': 'dumptruck',
    'stock-split': 'lolly', 'bluff': 'mask', 'overdraft': 'tank', 'ticker': 'ticker', 'dark-pool': 'darkpool', 'piranhas': 'piranhas', 'riptide': 'wave',
    'tripwire': 'trap', 'undertow': 'tentacle', 'poison-pill': 'pill', 'face-down': 'letter',
    'pump': 'pump', 'handle': 'pump:1', 'bell': 'bell', 'clapper': 'bell:1', 'spool': 'spool', 'coin': 'coin', 'pin': 'pin', 'balloon': 'ball',
}
SIZE = {'charging-bull': 560, 'unicorn': 660, 'whale': 600, 'elephant': 560, 'black-swan': 620, 'grizzly': 560, 'coin': 230, 'pin': 260, 'balloon': 230}


def main(work: pathlib.Path, out: pathlib.Path, only: list[str]) -> None:
    work.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)
    subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-o', work / 'balloons', HERE / 'balloons.cpp', '-lpthread'], check=True)
    index = out / 'sprites.json'
    for n in range(6):                                  # every picture at its first filling, then every one at its second
        for name, model in {**TRADERS, **THINGS}.items():
            if only and name not in only:
                continue
            model, _, at = model.partition(':')
            stages = (0, .25, .5, .75, 1, 1.25) if name == 'unicorn' else AIR if name in TRADERS else (float(at or 0),)
            if n >= len(stages):
                continue
            air = stages[n]
            picture = out / f'{name}.{n}.webp'
            if picture.exists() and not only:
                continue
            raw = work / f'{name}.{n}.raw'
            room = 1.12 + .42 * air if name in TRADERS else 1.12
            said = subprocess.run(['nice', work / 'balloons', model, str(air), str(int(SIZE.get(name, 440) * room)), '9' if n == 0 else '4', raw, '6', str(room)],
                                  check=True, capture_output=True, text=True).stdout
            seen = json.loads(said.split(' ', 1)[1])
            full = compose.pics(str(raw))[0]
            raw.unlink()
            x0, y0, x1, y1 = Image.fromarray(((np.asarray(full)[..., 3] > 8) * 255).astype('uint8')).getbbox()
            unit = full.height / (2 * seen['half'])           # pixels in one unit of the model
            left = seen['cx'] - full.width / 2 / unit
            top = seen['cy'] + seen['half']
            full.crop((x0, y0, x1, y1)).save(picture, quality=84, method=6, alpha_quality=90)
            sprites = json.loads(index.read_text()) if index.exists() else {}
            sprites.setdefault(name, {})[str(n)] = [round(v, 3) for v in ((x1 - x0) / unit, (y1 - y0) / unit, -(left + x0 / unit), top - y0 / unit)]
            index.write_text(json.dumps(sprites, sort_keys=True))
            print(name, n, picture.stat().st_size, flush=True)


if __name__ == '__main__':
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3:])
