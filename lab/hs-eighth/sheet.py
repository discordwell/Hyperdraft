"""sheet.py out.jpg height name... : pictures side by side"""
import sys, glob
from PIL import Image
out, h, *names = sys.argv[1:]; h = int(h); fs = [f for n in names for f in (sorted(glob.glob(n)) or [])]
ims = [Image.open(f).convert('RGB') for f in fs]; ims = [i.resize((round(i.width * h / i.height), h)) for i in ims]
o = Image.new('RGB', (sum(i.width + 8 for i in ims), h), 'red'); x = 0
for i in ims: o.paste(i, (x, 0)); x += i.width + 8
o.save(out, quality=88); print(len(ims), o.size)
