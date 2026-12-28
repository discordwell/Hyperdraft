# The Fair Exchange out of her painting: python3 exchange.py <other-cut.png>
# The back wall of the hold without a roof had two lines of the model on it: it gets the wall of the hold below it. Writes look/art/exchange.webp.
import sys; from pathlib import Path; import numpy as np; from PIL import Image; from scipy import ndimage as nd
im = Image.open(sys.argv[1]).convert('RGBA'); a = np.asarray(im).astype(float).copy(); x0, y0, x1, y1 = 790, 196, 1030, 346
wall = im.crop((540, 494, 722, 590)).resize((x1-x0, y1-y0), Image.LANCZOS); w = np.asarray(wall).astype(float); r = a[y0:y1, x0:x1]
# all of it that is seen: from post to post, down to the edge of its floor, and not the strut that stands before it on the right
Y, X = np.mgrid[y0:y1, x0:x1]; floor = 337-3*((X-908)/115)**2; big = (X > 797) & (X < 1019) & (Y > 199) & (Y < floor-2) & ~((X > 1003) & (Y > 258)) & ~((X < 807) & (Y > 258))
m = nd.gaussian_filter(big.astype(float), .8)[..., None]; r[..., :3] = r[..., :3]*(1-m)+w[..., :3]*m
o = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'); o.save(Path(__file__).resolve().parent.parent/'art'/'exchange.webp', quality=88, method=6, alpha_quality=95); print(o.size, int(big.sum()))
