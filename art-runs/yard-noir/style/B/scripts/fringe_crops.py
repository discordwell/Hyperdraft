"""3x crops of sprites composited at game scale (460 px tall) over both backgrounds, for an eye check of fringes."""
import sys
from pathlib import Path
from PIL import Image
B = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1]) if len(sys.argv) > 1 else B / 'sprites'
names = sys.argv[2:] or ['detective_idle', 'hoodlum_attack', 'cultist_idle']
tiles = []
for n in names:
    sp = Image.open(src / f'{n}.png').convert('RGBA'); sp = sp.crop(sp.getchannel('A').getbbox())
    sp = sp.resize((round(sp.width * 460 / sp.height), 460), Image.LANCZOS)
    for bgp, (bx, by) in ((B / 'raw/bg_alley.png', (560, 560)), (B / 'raw/bg_lodge.png', (900, 560))):
        bg = Image.open(bgp).convert('RGB').resize((1920, 1080), Image.LANCZOS).convert('RGBA')
        bg.alpha_composite(sp, (bx, by))
        # head-and-shoulder crop, top-left of the figure
        c = bg.crop((bx + sp.width // 2 - 80, by - 5, bx + sp.width // 2 + 80, by + 155))
        tiles.append(c.resize((480, 480), Image.NEAREST))
out = Image.new('RGB', (480 * 2, 480 * len(names)))
for i, t in enumerate(tiles):
    out.paste(t, ((i % 2) * 480, (i // 2) * 480))
out.save(B / 'measure/crops' / f'fringe_{src.name}.png'); print(out.size)
