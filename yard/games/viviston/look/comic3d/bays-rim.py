# Every sign on her side, seen at 15 by 20 pixels on a phone: a heavy line of ink, and round that a rim of paper, as every number of the game has; and iron, which is as dark as her slate, made lighter.
import numpy as np; from PIL import Image, ImageFilter
def grown(a, r): return a.filter(ImageFilter.MaxFilter(2*r+1)).filter(ImageFilter.GaussianBlur(1.0))
def lifted(o, much=.20):
    a = np.asarray(o).astype(float).copy(); rgb = a[..., :3]; g = rgb@[.3, .59, .11]; k = (np.clip(g/255, 0, 1)**(1-much)*255+1)/(g+1); m = rgb*k[..., None]; mid = m@[.3, .59, .11]; a[..., :3] = np.clip(mid[..., None]+(m-mid[..., None])*1.12, 0, 255); return Image.fromarray(a.astype(np.uint8), 'RGBA')
def rimmed(o, ink=5, paper=7):
    W, H = o.size; k = 1-2*(ink+paper)/W; s = o.convert('RGBa').resize((round(W*k), round(H*k)), Image.LANCZOS).convert('RGBA'); q = Image.new('RGBA', o.size, (0, 0, 0, 0)); q.paste(s, ((W-s.width)//2, H-s.height-ink-paper)); al = q.getchannel('A')
    out = Image.new('RGBA', o.size, (250, 240, 218, 255)); out.putalpha(grown(al, ink+paper)); line = Image.new('RGBA', o.size, (38, 34, 45, 255)); line.putalpha(grown(al, ink)); out.alpha_composite(line); out.alpha_composite(q); return out
