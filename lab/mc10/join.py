"""join.py <out.jpg> <width of each> <pic> ...: side by side, two rows when more than 3"""
import sys
from PIL import Image
out, w, *p = sys.argv[1:]; w = int(w); ims = [Image.open(x).convert("RGB") for x in p]; ims = [i.resize((w, i.height * w // i.width)) for i in ims]
c = min(len(ims), 1900 // w); r = -(-len(ims) // c); h = max(i.height for i in ims); s = Image.new("RGB", (c * w, r * h))
[s.paste(i, (k % c * w, k // c * h)) for k, i in enumerate(ims)]; s.save(out, quality=88)
