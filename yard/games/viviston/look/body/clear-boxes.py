# The containers in the clear line, drawn by program out of the colours of the painted ones: a frame, its four castings and few ribs, for in a hold one is as small as a stamp. python3 look/body/clear-boxes.py <sheet of the six, on clear ground> <places.json>
import json, sys; from pathlib import Path; from collections import Counter; import numpy as np; from PIL import Image, ImageDraw
V = Path(__file__).resolve().parent.parent.parent; sheet = Image.open(sys.argv[1]).convert('RGBA'); at = json.loads(Path(sys.argv[2]).read_text())['boxes']; INK = (24, 21, 29, 255); K = 4
def colour(n):
    x, y, w, h = at[n]['at']; a = np.asarray(sheet.crop((x, y, x+w, y+h))); v = a[a[..., 3] > 250][:, :3]; v = v[v.mean(1) > 70]; c = Counter(map(tuple, (v//6*6).tolist())).most_common(1)[0][0]; return np.array(c)+3
def box(c, w, h, post, line, fine, ribs):
    """post: how broad its corner posts are; ribs: at these places, from its left, in dots, each so broad"""
    im = Image.new('RGBA', (w*K, h*K), (0, 0, 0, 0)); d = ImageDraw.Draw(im); q = lambda *v: [round(x*K) for x in v]; light = tuple(int(x) for x in c)+(255,); dark = tuple(int(x*.78) for x in c)+(255,); rail = .085*h
    d.rectangle(q(1, 1, w-1, h-1), fill=INK); d.rectangle(q(1+line, 1+line, w-1-line, h-1-line), fill=light); top, foot = 1+line+rail, h-1-line-rail
    for x, b in ribs: d.rectangle(q(x-fine/2, top, x+b+fine/2, foot), fill=INK); d.rectangle(q(x+fine/2, top, x+b-fine/2, foot), fill=dark)
    for y in (top, foot): d.rectangle(q(1, y-fine/2, w-1, y+fine/2), fill=INK)
    for x in (post, w-post): d.rectangle(q(x-fine/2, 1, x+fine/2, h-1), fill=INK)
    s = 1.05*post
    for x in (1, w-1-s):
        for y in (1, h-1-s): d.rectangle(q(x, y, x+s, y+s), fill=INK); d.rectangle(q(x+line*.8, y+line*.8, x+s-line*.8, y+s-line*.8), fill=light); d.rectangle(q(x+s*.38, y+s*.38, x+s*.62, y+s*.62), fill=INK)
    return im.resize((w, h), Image.LANCZOS)
if __name__ == '__main__':
    for i in range(6):
        c = colour(f'box-{i}'); print(i, c)
        for path, (w, h) in ((V/'look'/'art'/f'box-{i}.a.webp', (378, 165)), (V/'client'/'art'/'box'/f'look-{i}.a.webp', (320, 140))):
            post = 21*w/378; pitch = (w-2*post)/8; box(c, w, h, post, 7*w/378, 4.4*w/378, [(post+pitch*(n+.27), pitch*.46) for n in range(8)]).save(path, quality=92, method=6, alpha_quality=96)
