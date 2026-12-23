"""Measures how each foe lies on the ground once it is felled (client/rail/lies.json, read by scene.tsx).

A row is a foe's struck painting (its painting at rest, where it has no other) turned over about its middle: the turn
in degrees, clockwise, as the stage draws one that faces left; then, as shares of that painting's height, how far under
its middle its lowest part is, and where its shadow begins and ends beside it; how high that painting is beside the foe
as it stands; and last how much of the painting's top is left out, where something that struck it is painted there. The
turn and the cut are chosen by eye, here; the rest is measured. Run after the painting changes:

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
    'heeler': 0, 'cow_tipper': 60, 'auditor': 76, 'yard_bull': -84, 'sawyer': -50, 'slag_ladle': ROOF, 'turntable': 130, 'hound': 117,
    'coyote': 172, 'rustler': 160, 'devil': BACK, 'devil_rider': BACK, 'night_rider': BACK,
    'night_herd': ROOF, 'rail_gang': ROOF, 'outrider': 0, 'ramrod': 0,
}
CUT = {'heeler': .385}


def lies(foe):
    row = FOES[foe]
    roof = row['gait'] in ('wheels', 'air') and foe not in ('hangmans_widow', 'turntable', 'chair')
    turn, cut = TURN.get(foe, ROOF if roof else SIDE), CUT.get(foe, 0)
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
    out = [turn, *(round(float(x) / h, 3) for x in (foot - mid[0], across[0] - mid[1], across[-1] + 1 - mid[1])), round(h / float(stands[-1] + 1 - stands[0]), 3)]
    return [*out, cut] if cut else out


rows = {foe: lies(foe) for foe in sorted(FOES) if (ART / f'char.{foe}.idle.webp').exists()}
(GAME / 'client/rail/lies.json').write_text('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in rows.items()) + '\n}\n')
