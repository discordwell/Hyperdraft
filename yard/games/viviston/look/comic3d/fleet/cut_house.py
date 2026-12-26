# Appeal for the fight: its painted left and right part laid together. python3 cut_house.py LEFT RIGHT ART [dots a unit]; its measures are HOUSE in last.py
import sys; from PIL import Image, ImageDraw
l, r, art, *q = sys.argv[1:]; Q = float(q[0]) if q else 2.0; W, H = round(1440*Q), round(330*Q); S = Image.new('RGBA', (W, H), (0, 0, 0, 0)); K = 1672/800
def part(f, mid, x0, x1): im = Image.open(f).convert('RGBA'); s = im.width/1672; X = lambda x: round((836+(x-mid)*K)*s); Y = lambda y: round((470.5+(y-165)*K)*s); return im.crop((X(x0), Y(0), X(x1), Y(330))).resize((round((x1-x0)*Q), H), Image.LANCZOS)
S.paste(part(l, 60, -300, 392), (0, 0)); S.paste(part(r, 780, 392, 1140), (round(692*Q), 0)); S.save(f'{art}/appeal-ink.webp', quality=88, method=6); print('appeal-ink', S.size)
p = S.resize((1200, round(1200*H/W)), Image.LANCZOS); p.save(f'{art}/appeal-ink-page.webp', quality=88, method=6); print('appeal-ink-page', p.size); h = S.crop((0, 0, round(300*Q), H)); h.save(f'{art}/appeal-ink-head.webp', quality=88, method=6); print('appeal-ink-head', h.size)
