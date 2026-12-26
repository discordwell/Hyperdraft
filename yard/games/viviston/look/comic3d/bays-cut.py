# Cuts the sheets of orders.py into the game's pictures: NAME.ink.webp, as large as NAME.webp. python3 cut.py [sheet ...]
import json, sys; from PIL import Image
from PIL import ImageFilter
def rimmed(o, r=4): a = o.getchannel('A').filter(ImageFilter.MaxFilter(2*r+1)).filter(ImageFilter.GaussianBlur(.8)); q = Image.new('RGBA', o.size, (38, 34, 45, 255)); q.putalpha(a); q.alpha_composite(o); return q
A = '../../look/yard/games/viviston/look/art/'; AT = json.load(open('at.json'))
for s in sys.argv[1:] or AT:
    im = Image.open(s+'-cut.png').convert('RGBa'); lay = Image.open(s+'-lay.png'); kx, ky = im.width/lay.width, im.height/lay.height
    for n, (x, y, w, h) in AT[s].items():
        o = Image.open(A+n+'.webp').size; q = im.crop((round(x*kx), round(y*ky), round((x+w)*kx), round((y+h)*ky))).resize(o, Image.LANCZOS).convert('RGBA'); q = rimmed(q) if n.startswith('seat-') else q; q.save(A+n+'.ink.webp', quality=88, method=6, alpha_quality=95)
    print(s, len(AT[s]))
