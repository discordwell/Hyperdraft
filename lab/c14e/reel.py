import sys, glob, os, json
from PIL import Image, ImageChops, ImageDraw
# reel.py <game> <film> [from] [to] [every] [cols] [width] [x0,y0,x1,y1]: a sheet of a film's pictures that differ, with the sounds under them
a = sys.argv[1:]; g, n = a[:2]; fr = int(a[2]) if len(a) > 2 else 0; to = int(a[3]) if len(a) > 3 else 10**9; ev = int(a[4]) if len(a) > 4 else 400; cols = int(a[5]) if len(a) > 5 else 4; w = int(a[6]) if len(a) > 6 else 430
box = tuple(map(int, a[7].split(','))) if len(a) > 7 else None
d = f'/tmp/c14e/{g}/{n}'; fs = sorted(glob.glob(d + '/*.jpg')); keep = []; last = None; lt = -10**9
for f in fs:
    t = int(os.path.basename(f)[:6])
    if t < fr or t > to or t - lt < ev: continue
    im = Image.open(f).convert('RGB'); s = im.resize((216, 117)).convert('L')
    if last is not None and sum(ImageChops.difference(s, last).point(lambda p: 255 if p > 22 else 0).histogram()[255:]) < 40: continue
    last = s; lt = t; keep.append((t, im.crop(box) if box else im))
keep = keep[:cols * 7]
if not keep: print('nothing'); sys.exit()
J = json.load(open(d + '/film.json')); h = round(keep[0][1].height * w / keep[0][1].width); S = Image.new('RGB', (cols * w, -(-len(keep) // cols) * (h + 15)), 'white'); D = ImageDraw.Draw(S)
for i, (t, im) in enumerate(keep):
    x, y = i % cols * w, i // cols * (h + 15); S.paste(im.resize((w, h)), (x, y)); nx = keep[i + 1][0] if i + 1 < len(keep) else t + 1500
    D.text((x + 3, y + h + 1), f"{t}  " + ' '.join(s['name'].split('.')[0] for s in J['sounds'] if t <= s['ms'] < nx)[:60], fill='black')
o = f'~/lab/critic14/{g}/{n}.reel.jpg'; S.save(o, quality=80); print(o, S.size, f'{len(keep)} of {len(fs)}')
