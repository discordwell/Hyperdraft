"""Measures how each foe lies on the ground once it is felled (client/rail/lies.json, read by scene.tsx).

A row is a foe's struck painting (its painting at rest, where it has no other) turned over about its middle: the turn
in degrees, clockwise, as the stage draws one that faces left; then, as shares of that painting's height, how far under
its middle the line it lies on is, and where its shadow begins and ends beside it; how high that painting is beside the
foe as it stands; then, only where they are not nothing, how much of the painting's top is left out, where something that
struck it is painted there, and how much of it lies nearer than that line. The turn, the cut and the last are chosen by
eye, here; the rest is measured. Run after the painting changes:

    python3 art/lies.py
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / 'art-runs/yard-last-train/final/night-line'
FOES = json.loads((GAME / 'client/rail/foes.json').read_text())

# On its side, but for what runs on wheels or on air, which lies on its roof, and a horse or a dog that rears, which lies on its back.
# One whose only painting is of a run or a long low lunge is turned further to lie on its back.
SIDE, ROOF = 84, 177
BACK = 135
TURN = {
    'heeler': 0, 'cow_tipper': 60, 'auditor': 76, 'yard_bull': -104, 'sawyer': -70, 'slag_ladle': ROOF, 'turntable': 190, 'model_two': 165, 'town_model': 150, 'fence': ROOF, 'hound': 117,
    'coyote': 172, 'rustler': 160, 'devil': BACK, 'devil_rider': BACK, 'night_rider': 100, 'fence_rider': 78, 'repo_man': 96,
    'night_herd': ROOF, 'rail_gang': ROOF, 'outrider': 0, 'outrider_white': 0, 'outrider_yellow': 0, 'ramrod': 0,
}
CUT = {'heeler': .41}
# The ground is seen from above, so one lying on it has an arm, a knee or a wheel nearer than the middle of it. Set down on its
# lowest part it hangs over its own shadow by a boot or a hat (the look at the wagon, 2026-12-23: the Yard Bull, the Fence Rider).
NEARER = {
    'yard_bull': .26, 'fence_rider': .28, 'bailiff': .2, 'brand_inspector': .16, 'bronc_rider': .2, 'night_rider': .25, 'night_herd': .26,
    'sawyer': .22, 'repo_man': .16, 'mail_engine': .15, 'mail_van': .2, 'fence': .27,
    'model_two': .2, 'town_model': .3,
}


def lies(foe):
    row = FOES[foe]
    roof = row.get('gait') in ('wheels', 'air') and foe not in ('hangmans_widow', 'chair')
    turn, cut, nearer = TURN.get(foe, ROOF if roof else SIDE), CUT.get(foe, 0), NEARER.get(foe, 0)
    struck = ART / f'char.{foe}.hit.webp'
    im = Image.open(struck if struck.exists() else ART / f'char.{foe}.idle.webp').convert('RGBA')
    if row.get('round'):
        im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    w, h = im.size
    a = im.getchannel('A')
    a.paste(0, (0, 0, w, round(cut * h)))
    a = np.array(a.rotate(-turn, Image.Resampling.BICUBIC, expand=True)) > 128
    # A hair of it that hangs lower than the rest is no foot to lie on.
    rows, cols = a.sum(1), a.sum(0)
    foot = np.flatnonzero(rows > .06 * h)[-1] + 1
    across = np.flatnonzero(cols > .04 * h)
    mid = [n / 2 for n in a.shape]
    stands = np.flatnonzero((np.array(Image.open(ART / f'char.{foe}.idle.webp').convert('RGBA').getchannel('A')) > 128).any(1))
    out = [turn, *(round(float(x) / h, 3) for x in (foot - mid[0] - nearer * h, across[0] - mid[1], across[-1] + 1 - mid[1])), round(h / float(stands[-1] + 1 - stands[0]), 3)]
    return [*out, cut, nearer] if nearer else [*out, cut] if cut else out


rows = {foe: lies(foe) for foe in sorted(FOES) if 'gait' in FOES[foe] and (ART / f'char.{foe}.idle.webp').exists()}
(GAME / 'client/rail/lies.json').write_text('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in rows.items()) + '\n}\n')
