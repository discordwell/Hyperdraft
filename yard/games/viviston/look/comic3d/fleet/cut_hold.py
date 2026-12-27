# The hand that has hold of a find, and its thumb alone (look/holds.ts), out of her open hand in ink turned upright; places as in the old pictures. cut_hold.py ART
import sys; import numpy as np; from PIL import Image, ImageDraw, ImageFilter
ART = sys.argv[1]; K = 1.15; im = Image.open(f'{ART}/grip-ink-plain-bare.webp').convert('RGBA')
up = im.rotate(90, expand=True); up = up.resize((round(up.width*K), round(up.height*K)), Image.LANCZOS)
def lay(a): o = Image.new('RGBA', (416, 558)); o.paste(a, (round(141-269*K), round(556-520*K))); return o
hand = lay(up); hand.save(f'{ART}/hold-up.ink.webp', quality=90, method=6)
m = Image.new('L', hand.size, 0); ImageDraw.Draw(m).polygon([(262, 392), (292, 360), (330, 290), (416, 290), (416, 430), (300, 480), (262, 440)], fill=255); m = m.filter(ImageFilter.GaussianBlur(3)); t = np.array(hand); t[..., 3] = (t[..., 3]*(np.asarray(m)/255)).astype(np.uint8); Image.fromarray(t).save(f'{ART}/hold-up-front.ink.webp', quality=90, method=6)
