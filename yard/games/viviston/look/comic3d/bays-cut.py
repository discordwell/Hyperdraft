# Cuts the sheets of orders.py into the game's pictures: NAME.ink.webp, as large as NAME.webp. python3 cut.py [sheet ...]
import json, sys; from PIL import Image
from PIL import ImageFilter
def rimmed(o, r=4): a = o.getchannel('A').filter(ImageFilter.MaxFilter(2*r+1)).filter(ImageFilter.GaussianBlur(.8)); q = Image.new('RGBA', o.size, (38, 34, 45, 255)); q.putalpha(a); q.alpha_composite(o); return q
import numpy as np
QUIET = {'melk': .30, 'own': .72, 'bitaxi': .70, 'court': .75}     # so much of its colour a machine keeps: in her holds the containers are the only strong colours (asked for so, 2026-12-26)
def quiet(q, k):
    a = np.asarray(q).astype(float); g = a[..., :3]@[.3, .59, .11]; warm = np.stack([g*1.05, g*.985, g*.93], -1); a[..., :3] = warm+(a[..., :3]-warm)*k; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
A = '../../look/yard/games/viviston/look/art/'; AT = json.load(open('at.json'))
for s in (sys.argv[1:] or AT) if __name__ == '__main__' else ():
    im = Image.open(s+'-cut.png').convert('RGBa'); lay = Image.open(s+'-lay.png'); kx, ky = im.width/lay.width, im.height/lay.height
    for n, (x, y, w, h) in AT[s].items():
        o = Image.open(A+n+'.webp').size; q = im.crop((round(x*kx), round(y*ky), round((x+w)*kx), round((y+h)*ky))).resize(o, Image.LANCZOS).convert('RGBA'); q = quiet(q, QUIET[s]) if s in QUIET else q; q = rimmed(q) if n.startswith('seat-') else q; q.save(A+n+'.ink.webp', quality=88, method=6, alpha_quality=95)
    print(s, len(AT[s]))
