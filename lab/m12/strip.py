"""strip.py out cols width x0,y0,x1,y1 dir from to step : pictures of one film, cut out"""
import sys, glob
from PIL import Image, ImageDraw
o, c, w, box, d, a, b, s = sys.argv[1:9]; c, w, a, b, s = map(int, (c, w, a, b, s)); x0, y0, x1, y1 = map(float, box.split(','))
f = sorted(glob.glob(f'~/lab/m12/out/shots/{d}/*'))[a:b:s]; p = []
for i, n in enumerate(f):
    q = Image.open(n).convert('RGB'); q = q.crop((int(x0*q.width), int(y0*q.height), int(x1*q.width), int(y1*q.height))); q = q.resize((w, int(w*q.height/q.width)), Image.LANCZOS); ImageDraw.Draw(q).text((4, 4), str(a+i*s), fill='white'); p.append(q)
S = Image.new('RGB', (c*w, -(-len(p)//c)*p[0].height))
for i, q in enumerate(p): S.paste(q, ((i%c)*w, (i//c)*q.height))
S.save(f'~/lab/m12/out/{o}.jpg', quality=88); print(S.size)
