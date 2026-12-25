"""Cuts out what a blow takes off a foe, as it is painted beside it in its struck drawing (client/rail/loose.json).

The boot in the Heeler's face, the Fence Rider's post, the Gandy Dancer's rose and an Outrider's hat are each painted in
the air. One that lies on the ground lies there without it, and it comes down after him as a thing of its own
(client/rail/down.ts). `of` is its outline; `out` is what his drawing leaves out for it, a little more than that and
nothing of him, with the glints painted round it. Both in px of that drawing as it faces left (`round`: it is painted the other
way about). Run after the painting changes, then art/lies.py for the same foes:

    ~/.cache/pics-venv/bin/python art/loose.py
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image
from scipy import ndimage
from skimage import measure

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / 'art-runs/yard-last-train/final/night-line'
FOES = json.loads((GAME / 'client/rail/foes.json').read_text())
# A point on each thing as it is painted, and on each glint that goes with it.
LOOSE = {
    'heeler': [(535, 120), (675, 162), (597, 232), (667, 230)],
    'fence_rider': [(619, 189)],
    'gandy_dancer': [(465, 248)],
    'outrider': [(1366, 66)], 'outrider_white': [(1375, 66)], 'outrider_yellow': [(1393, 67)],
}
RING = 34
PAD = 60


def outline(mask, within, pad=0):
    """The one outline of `mask`, no farther than `within` px from it; `pad` px of it on every side are past the picture."""
    rings = measure.find_contours(np.pad(mask, 1).astype(float), 0.5)
    ring = max(rings, key=len) - 1
    ring = measure.approximate_polygon(ring, within)[:-1]
    h, w = mask.shape
    return [n for y, x in ring for n in (int(np.clip(round(x), 0, w)) - pad, int(np.clip(round(y), 0, h)) - pad)]


def round_of(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def loose(foe):
    a = np.array(Image.open(ART / f'char.{foe}.hit.webp').convert('RGBA').getchannel('A')) > 8
    parts, _ = ndimage.label(a, np.ones((3, 3)))
    sizes = np.bincount(parts.ravel())
    ids = [parts[y, x] for x, y in LOOSE[foe]]
    assert 0 not in ids, f'{foe}: nothing there'
    body = np.argmax(np.where(np.arange(len(sizes)) == 0, 0, sizes))
    assert body not in ids, f'{foe}: that is the foe'
    thing = parts == ids[0]
    # Regression (films, 2026-12-24): the rim that the stage draws round a drawing is as wide on a phone, where he is drawn
    # small, and there it stood by itself in the shape of the boot over the dog; and at the top edge of the picture, which the
    # boot comes up to, a sliver of it on the desk. What is nearer to him than to the thing is his.
    near = ndimage.distance_transform_edt(~np.pad(np.isin(parts, ids), PAD)) < ndimage.distance_transform_edt(~np.pad(parts == body, PAD))
    out = ndimage.binary_closing(np.pad(np.isin(parts, ids), PAD), round_of(30))
    out = ndimage.binary_dilation(out, round_of(RING)) & near
    within = out[PAD:-PAD, PAD:-PAD]
    rest = a & ~within & (parts != body)
    print(foe, 'left over beside him, px:', int(rest.sum()), 'cut off him:', int((within & (parts == body)).sum()))
    about = FOES[foe].get('round', False)
    thing = ndimage.binary_dilation(thing, round_of(1))
    of, out = (outline(m[:, ::-1] if about else m, *how) for m, how in ((thing, (1.2,)), (out, (1, PAD))))
    return {'w': a.shape[1], 'h': a.shape[0], **({'round': True} if about else {}), 'of': of, 'out': out}


(GAME / 'client/rail/loose.json').write_text('{\n' + ',\n'.join(f'  {json.dumps(foe)}: {json.dumps(loose(foe))}' for foe in sorted(LOOSE)) + '\n}\n')
