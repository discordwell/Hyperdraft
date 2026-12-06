"""Identity grids: one row per arm, poses in a fixed column order; also face/torso crops."""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

P = Path('/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/art-runs/yard-noir/probe/identity')
OUT = Path(__file__).parent / 'tmp'
COLS = ['idle_1', 'idle_2', 'punch_1', 'punch_2', 'recoil_1', 'investigate_1']
cw, ch = 330, 480
g = Image.new('RGB', (cw * len(COLS), ch * 3 + 30 * 3), (90, 90, 90))
d = ImageDraw.Draw(g)
for r, arm in enumerate(('R', 'T', 'RT')):
    for c, col in enumerate(COLS):
        f = P / f'{arm}_{col}.png'
        if not f.exists():
            continue
        im = Image.open(f).convert('RGB')
        im.thumbnail((cw - 6, ch - 6))
        g.paste(im, (c * cw + 3, r * (ch + 30) + 30))
        d.text((c * cw + 6, r * (ch + 30) + 8), f'{arm}_{col}', fill=(255, 255, 255))
g.save(OUT / 'identity_grid.png')

# upper-body crops at higher resolution, one image per arm
for arm in ('R', 'T', 'RT'):
    tiles = []
    for col in COLS:
        f = P / f'{arm}_{col}.png'
        im = Image.open(f).convert('RGB')
        w, h = im.size
        tiles.append(im.crop((0, 0, w, int(h * 0.45))))
    tw = 360
    row = Image.new('RGB', (tw * len(tiles), 360), (90, 90, 90))
    for i, t in enumerate(tiles):
        t.thumbnail((tw - 4, 356))
        row.paste(t, (i * tw + 2, 2))
    row.save(OUT / f'upper_{arm}.png')
