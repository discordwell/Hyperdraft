# The chain a hook hangs on, one tile of it, and the Capstan's Chain by itself, in the clear line. python3 chain.py
from pathlib import Path; import numpy as np; from PIL import Image, ImageDraw
A = Path(__file__).resolve().parents[2]/'art'; INK, LIGHT, SHADE = (24, 21, 29, 255), (150, 130, 119, 255), (112, 96, 90, 255); K = 4; P = 73
def links(n, first=0):
    """n links of a chain that goes level, each through the next: 73 from one to the next, 74 high"""
    im = Image.new('RGBA', ((n+2)*P*K, 74*K), (0, 0, 0, 0)); rx, ry, thick, line = 49, 23, 14, 4
    def ring(i, a0, a1):
        cx, cy = (first+i)*P*K, 36*K; w = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(w); box = lambda e: [cx-(rx+e)*K, cy-(ry+e)*K, cx+(rx+e)*K, cy+(ry+e)*K]
        d.arc(box(thick/2+line/2), a0, a1, fill=INK, width=round((thick+line)*K)); d.arc(box(thick/2-line/2), a0-2, a1+2, fill=LIGHT, width=round((thick-line)*K)); d.arc(box(-1), a0-2, a1+2, fill=SHADE, width=round(4*K)); im.alpha_composite(w)
    for i in range(n): ring(i, 0, 360)
    for i in range(n): ring(i, 268, 374)                       # its upper right goes over the next, its lower right under it
    return im
c = links(9); tile = c.crop((4*P*K, 0, 5*P*K, 74*K)).resize((73, 74), Image.LANCZOS); tile.save(A/'links-ink.a.webp', quality=94, method=6, alpha_quality=98)
F = A.parents[1]/'art'/'foe'; W, H = Image.open(F/'cable.webp').size; q = links(8, 1).rotate(22, expand=True, resample=Image.BICUBIC); q = q.crop(q.getbbox()); k = min(.92*W/q.width, .92*H/q.height); q = q.convert('RGBa').resize((round(q.width*k), round(q.height*k)), Image.LANCZOS).convert('RGBA'); o = Image.new('RGBA', (W, H), (0, 0, 0, 0)); o.paste(q, ((W-q.width)//2, (H-q.height)//2)); o.save(F/'cable.a.webp', quality=92, method=6, alpha_quality=96); print(W, H)
