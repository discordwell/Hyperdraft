import sys
from PIL import Image
out, w, *names = sys.argv[1:]
w = int(w); ims = [Image.open(n).convert('RGB') for n in names]; ims = [i.resize((w, round(i.height * w / i.width))) for i in ims]
s = Image.new('RGB', (sum(i.width + 4 for i in ims), max(i.height for i in ims)), 'white'); x = 0
for i in ims: s.paste(i, (x, 0)); x += i.width + 4
s.save(out, quality=88)
