"""show.py out scale name[:x0,y0,x1,y1] ... : pictures of out/shots side by side (crop in parts of the picture)"""
import sys
from PIL import Image
o, k, *xs = sys.argv[1:]; a = []
for x in xs:
    n, _, c = x.partition(':'); i = Image.open(f'~/lab/m12/out/shots/{n}.png').convert('RGB')
    if c: b = [float(v) for v in c.split(',')]; i = i.crop((int(b[0]*i.width), int(b[1]*i.height), int(b[2]*i.width), int(b[3]*i.height)))
    a.append(i.resize((int(i.width*float(k)), int(i.height*float(k))), Image.LANCZOS))
W = 0; rows = [[]]
for i in a:
    if W + i.width > 1900 and rows[-1]: rows.append([]); W = 0
    rows[-1].append(i); W += i.width
S = Image.new('RGB', (max(sum(i.width for i in r) for r in rows), sum(max(i.height for i in r) for r in rows))); y = 0
for r in rows:
    x = 0
    for i in r: S.paste(i, (x, y)); x += i.width
    y += max(i.height for i in r)
S.save(f'~/lab/m12/out/{o}.jpg', quality=88); print(S.size)
