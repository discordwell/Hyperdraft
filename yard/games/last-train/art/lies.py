"""Measures how each foe lies on the ground once it is felled (client/rail/lies.json, read by scene.tsx).

A row is a foe's struck painting (its painting at rest, where it has no other) turned over about its middle: the turn
in degrees, clockwise, as the stage draws one that faces left; then, as shares of that painting's height, how far under
its middle the line it lies on is, and where its shadow begins and ends beside it; how high that painting is beside the
foe as it stands; then, only where it is not nothing, how much of it lies nearer than that line. What the blow took off it
is no part of it as it lies (art/loose.py). The turn and the last are chosen by eye, here; the rest is measured. Run after
the painting changes, for those it changed for or for all:

    python3 art/lies.py [foe ...]
"""
from pathlib import Path
import json
import sys
import numpy as np
from PIL import Image, ImageDraw

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / 'art-runs/yard-last-train/final/night-line'
FOES = json.loads((GAME / 'client/rail/foes.json').read_text())
LOOSE = json.loads((GAME / 'client/rail/loose.json').read_text())

# On its side, but for what runs on wheels or on air, which lies on its roof, and a horse or a dog that rears, which lies on its back.
# One whose only painting is of a run or a long low lunge is turned further to lie on its back. One painted down already lies as it is painted:
# the Fence Rider's horse is flat on her belly there and he gives himself up. Turned over she stood on her tail, stiff (the look at the won fight, 2026-12-24).
SIDE, ROOF = 84, 177
BACK = 135
TURN = {
    'heeler': 0, 'cow_tipper': 60, 'auditor': 76, 'yard_bull': -104, 'sawyer': -70, 'slag_ladle': ROOF, 'turntable': 190, 'model_two': 165, 'town_model': 150, 'fence': ROOF, 'hound': 117,
    'coyote': 172, 'rustler': 160, 'devil': BACK, 'devil_rider': BACK, 'night_rider': 100, 'fence_rider': 0, 'repo_man': 96,
    'night_herd': ROOF, 'rail_gang': ROOF, 'outrider': 0, 'outrider_white': 0, 'outrider_yellow': 0, 'ramrod': 0,
}
# The ground is seen from above, so one lying on it has an arm, a knee or a wheel nearer than the middle of it. Set down on its
# lowest part it hangs over its own shadow by a boot or a hat (the look at the wagon, 2026-12-23: the Yard Bull).
NEARER = {
    'yard_bull': .26, 'bailiff': .2, 'brand_inspector': .16, 'bronc_rider': .2, 'night_rider': .25, 'night_herd': .26,
    'sawyer': .22, 'repo_man': .16, 'mail_engine': .15, 'mail_van': .2, 'fence': .27,
    'model_two': .2, 'town_model': .3,
}


def lies(foe):
    row = FOES[foe]
    roof = row.get('gait') in ('wheels', 'air') and foe not in ('hangmans_widow', 'chair')
    turn, nearer = TURN.get(foe, ROOF if roof else SIDE), NEARER.get(foe, 0)
    struck = ART / f'char.{foe}.hit.webp'
    im = Image.open(struck if struck.exists() else ART / f'char.{foe}.idle.webp').convert('RGBA')
    if row.get('round'):
        im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    w, h = im.size
    a = im.getchannel('A')
    if foe in LOOSE:
        out = LOOSE[foe]['out']
        ImageDraw.Draw(a).polygon(list(zip(out[::2], out[1::2])), fill=0)
    a = np.array(a.rotate(-turn, Image.Resampling.BICUBIC, expand=True)) > 128
    # A hair of it that hangs lower than the rest is no foot to lie on.
    rows, cols = a.sum(1), a.sum(0)
    foot = np.flatnonzero(rows > .06 * h)[-1] + 1
    across = np.flatnonzero(cols > .04 * h)
    mid = [n / 2 for n in a.shape]
    stands = np.flatnonzero((np.array(Image.open(ART / f'char.{foe}.idle.webp').convert('RGBA').getchannel('A')) > 128).any(1))
    at = [turn, *(round(float(x) / h, 3) for x in (foot - mid[0] - nearer * h, across[0] - mid[1], across[-1] + 1 - mid[1])), round(h / float(stands[-1] + 1 - stands[0]), 3)]
    return [*at, nearer] if nearer else at


rows = json.loads((GAME / 'client/rail/lies.json').read_text())
rows |= {foe: lies(foe) for foe in sys.argv[1:] or sorted(FOES) if 'gait' in FOES[foe] and (ART / f'char.{foe}.idle.webp').exists()}
(GAME / 'client/rail/lies.json').write_text('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(rows[k])}' for k in sorted(rows)) + '\n}\n')
