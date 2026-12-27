"""sheet.py NAME [columns] [width]  the pictures shots/NAME-*.jpg side by side in shots/NAME.jpg"""
import glob, sys
from PIL import Image
n, c, w = sys.argv[1], int((sys.argv + ['3'])[2]), int((sys.argv + ['3', '640'])[3]) if len(sys.argv) > 3 else 640
im = [Image.open(x) for x in sorted(glob.glob(f'~/lab/h-scp/shots/{n}-*.jpg'))]
h = round(w * im[0].height / im[0].width); s = Image.new('RGB', (w * c, h * ((len(im) + c - 1) // c)))
for i, x in enumerate(im): s.paste(x.resize((w, h)), (i % c * w, i // c * h))
s.save(f'~/lab/h-scp/shots/{n}.jpg', quality=85)
