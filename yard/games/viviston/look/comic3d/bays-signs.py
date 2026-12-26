# The signs of the parts taken from ships, for the band on her side: people's painted hand of that part, turned over so that it stands on its wrist. python3 signs.py
import re, sys; from pathlib import Path; import numpy as np; from PIL import Image
from PIL import ImageFilter
def rimmed(o, r=4):
    """a heavier outline of ink, for it is seen no larger than a finger nail"""
    a = o.getchannel('A').filter(ImageFilter.MaxFilter(2*r+1)).filter(ImageFilter.GaussianBlur(.8)); q = Image.new('RGBA', o.size, (38, 34, 45, 255)); q.putalpha(a); q.alpha_composite(o); return q
A = Path('../../look/yard/games/viviston/look/art'); OUT = Path('../../people/hands/out'); n = 0
T = dict(re.findall(r"(\w+): '(\w+)'", open('../../look/yard/games/viviston/look/ink-hands.ts').read().split('const PICTURE')[1].split('/** What goes into')[0]))
for i, name in T.items():
    if not (OUT/f'{name}.png').exists(): continue
    im = Image.open(OUT/f'{name}.png').convert('RGBA').crop((0, 70, 1080, 1040)).rotate(180); a = np.asarray(im)[..., 3] > 60; ys, xs = np.where(a); b = (xs.min(), ys.min(), xs.max()+1, ys.max()+1); im = im.crop(b).convert('RGBa'); k = min(166/im.width, 230/im.height); im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS).convert('RGBA')
    o = Image.new('RGBA', (180, 240), (0, 0, 0, 0)); o.paste(im, ((180-im.width)//2, 240-im.height)); o = rimmed(o); o.save(A/f'seat-{i}.ink.webp', quality=88, method=6, alpha_quality=95); n += 1
print(n, 'signs')
