# knuckles.py LOOK SHEET.jpg: whether all the painted hands of `parts.ts` are of one size. `knuckles` of a row is as wide as its hand is over the four knuckles, or 4 times its index finger where it is turned, in dots of its picture, and every picture is drawn at 44 / knuckles (asked for so, 2026-12-23).
# Beside it is measured, from the picture alone, the largest circle that lies within the hand: who is far from the others there may be marked wrongly, and is named. All of them stand on SHEET as large as on a page, to be looked at.
# Known to be far: a thing hides the palm of the magnet, the ram-head and the hull-iron; the long lance, the flaying edge, the quick spur and the late bud are open or seen from their side.
import re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt as edt
L, S = sys.argv[1:3]; PAGE = 44; out = []
rows = re.findall(r"^  '([a-z-]+)': \{ w: \d+, h: \d+, knuckles: (\d+), wrist: \{ x: \d+, y: \d+ \}, half: (\d+), heel: (\d+)", open(f'{L}/parts.ts').read(), re.M)
for n, wide, half, heel in ((n, *map(int, r)) for n, *r in rows):
    im = Image.open(f"{L}/art/{n if n.startswith('arm-') else 'part-' + n}.webp").convert('RGBA'); a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    skin = (a[..., 3] > 200) & (r - b > 40) & (r > 110) & (g > .42 * r); skin[heel:] = False; out.append((n, im, wide, 2 * edt(np.pad(skin, 1)).max() / wide, 2 * half * PAGE / wide))
mid = float(np.median([o[3] for o in out])); K, W, H, C = 1.5, 300, 330, 10; font = ImageFont.load_default(14); sheet = Image.new('RGB', (W * C, H * -(-len(out) // C)), (24, 10, 28)); g = ImageDraw.Draw(sheet)
for i, (n, im, wide, palm, wrist) in enumerate(out):
    k = K * PAGE / wide; t = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); x0, y0 = i % C * W, i // C * H; c = Image.new('RGBA', (W - 6, H - 40)); c.paste(t, ((W - t.width) // 2, max(0, H - 44 - t.height) if t.height < H - 40 else 0), t); sheet.paste(c, (x0 + 3, y0 + 36), c); odd = not .6 < palm / mid < 1.5
    g.text((x0 + 6, y0 + 4), f'{n} {wide}', fill='white', font=font); g.text((x0 + 6, y0 + 19), f'palm {palm:.2f}  wrist {wrist:.0f}', fill=(255, 120, 120) if odd else (170, 170, 170), font=font)
    if odd: print(f'{n}: the largest circle in it is {palm:.2f} of its knuckles, the middle one of all is {mid:.2f}')
sheet.save(S, quality=88); print(len(out), 'hands')
