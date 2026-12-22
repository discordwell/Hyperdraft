import sys
from PIL import Image
out, w, *names = sys.argv[1:]
ims = [Image.open(n + '.png') for n in names]; w = int(w)
ims = [i.resize((w, int(i.height * w / i.width))) for i in ims]
s = Image.new('RGB', (sum(i.width + 8 for i in ims), max(i.height for i in ims)), 'white'); x = 0
for i in ims: s.paste(i, (x, 0)); x += i.width + 8
s.save('/tmp/record/' + out)
