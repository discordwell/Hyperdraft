# The containers pressed in and torn, in the six colours, and the crates that were in them: client/art/box/*.ink.webp. python3 wrecks.py
import json; import numpy as np; from PIL import Image
from cut import rimmed
B = '../../look/yard/games/viviston/client/art/box/'; A = '../../look/yard/games/viviston/look/art/'; AT = json.load(open('at.json'))['wrecked']; im = Image.open('wrecked-cut.png').convert('RGBA'); base = np.array([232, 219, 203.])
part = lambda n: im.crop((AT[n][0], AT[n][1], AT[n][0]+AT[n][2], AT[n][1]+AT[n][3]))
part('parcels').convert('RGBa').resize(Image.open(B+'parcels.webp').size, Image.LANCZOS).convert('RGBA').save(B+'parcels.ink.webp', quality=90, method=6)
for i in range(6):
    c = np.asarray(Image.open(A+f'box-{i}.ink.webp').convert('RGBA')).astype(float); q = c[30:130, 30:350]; q = q[q[..., 3] > 250][:, :3]; col = np.percentile(q, 68, axis=0)
    for n in ('crushed', 'burst'):
        p = np.asarray(part(n+'-5')).astype(float).copy(); t = p[..., :3]*(col/base); sat = p[..., :3].max(-1)-p[..., :3].min(-1); keep = np.clip((sat-52)/30, 0, 1)      # rust stays rust
        if n == 'burst': x, y = AT['burst-5'][:2]; keep[max(0, 634-y):754-y, 516-x:656-x] = 1; 
        p[..., :3] = t*(1-keep[..., None])+p[..., :3]*keep[..., None]; o = Image.fromarray(np.clip(p, 0, 255).astype(np.uint8), 'RGBA'); o.convert('RGBa').resize(Image.open(B+f'{n}-{i}.webp').size, Image.LANCZOS).convert('RGBA').save(B+f'{n}-{i}.ink.webp', quality=90, method=6)
print('ok')
