# The One Before You: our own ship as she is painted with her holds open, dead: her eye is shut, two of her roofs are torn off, a mast is broken. python3 dead.py <open-cut.png>  Writes look/art/dead.webp; the scene makes her cold and grey.
import sys, math; from pathlib import Path; import numpy as np; from PIL import Image, ImageDraw, ImageFilter
im = Image.open(sys.argv[1]).convert('RGBA'); a = np.asarray(im).copy(); Y, X = np.mgrid[:a.shape[0], :a.shape[1]]
for x0, post, top in ((1105, 1134, 197), (672, 700, 217)):           # the roofs of the second and of the fourth hold, from her bow
    a[(Y < 241) & (X > post) & (X < x0+118)] = 0; a[(Y < top) & (X >= x0-22) & (X <= post)] = 0
a[(Y < 121) & (X > 1595) & (X < 1656)] = 0                           # and the upper half of her tall mast
im = Image.fromarray(a, 'RGBA'); k = 4; cx, cy, r = 1692, 470, 40; e = im.crop((cx-60, cy-60, cx+60, cy+60)).resize((480, 480), Image.LANCZOS); d = ImageDraw.Draw(e); c = 240
rng = np.random.default_rng(3); lid = np.zeros((480, 480, 4)); yy, xx = np.mgrid[:480, :480]; s = np.clip((yy-c)/(r*k), -1, 1); lid[..., :3] = np.array([122, 134, 160.])*(1-.22*np.clip(s, 0, 1)[..., None])+rng.normal(size=(480, 480, 1))*5; lid[..., 3] = 255*(np.hypot(xx-c, yy-c) < r*k-3)
L = Image.fromarray(np.clip(lid, 0, 255).astype(np.uint8), 'RGBA'); m = L.getchannel('A').filter(ImageFilter.GaussianBlur(1.5)); L.putalpha(m); e.alpha_composite(L); d = ImageDraw.Draw(e)
line = [(c+x, c+58+.0016*(150**2-x*x)-14) for x in range(-146, 147, 4)]; d.line(line, fill=(32, 30, 40, 255), width=9, joint='curve')
for i in range(9): x = -110+i*27; d.line([(c+x, c+44+.0016*(150**2-x*x)-26), (c+x+5, c+44+.0016*(150**2-x*x)-6)], fill=(60, 64, 84, 255), width=3)
im.paste(e.resize((120, 120), Image.LANCZOS), (cx-60, cy-60)); im.save(Path(__file__).resolve().parent.parent/'art'/'dead.webp', quality=88, method=6, alpha_quality=95); print(im.size)
