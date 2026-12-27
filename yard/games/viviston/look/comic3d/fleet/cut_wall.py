# Absolute for the fight: the painted middle and the painted wing laid together to one wall, shut, and once more with its five lids open. python3 cut_wall.py MIDDLE MIDDLE-OPEN WING WING-OPEN ART [dots a unit]
# Its measures are those of client/ink/walls.ts: one lid to the next is 192 units of a page 1728 wide; the pictures come from last.py wall_middle and wall_wing.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pieces import *
m, mo, w, wo, art, *q = sys.argv[1:]; Q = float(q[0]) if q else 1.8; P = 192*Q; SRC = 1672/3.52; TOP = 348/192; W, H = round(2*4.72*P), round(TOP*P)+round(.02*P)
def part(f, mid, x0, x1):
    im = cold(Image.open(f).convert('RGBA')); s = im.width/1672; L = lambda x: (836+(x-mid)*SRC)*s; T = (470.5-(TOP-.82)*SRC)*s; B = (470.5+(.82+.02)*SRC)*s; return im.transform((round((x1-x0)*P), H), Image.EXTENT, (L(x0), T, L(x1), B), Image.BICUBIC) if abs(SRC*s-P) < 1 else im.crop((round(L(x0)), max(0, round(T)), round(L(x1)), round(B))).resize((round((x1-x0)*P), H), Image.LANCZOS)
def wall(mid, wing):
    S = Image.new('RGBA', (W, H), (0, 0, 0, 0)); a = part(wing, 3.06, 1.5, 4.72); c = part(mid, 0, -1.5, 1.5); S.paste(c, (round(3.22*P), 0)); S.paste(a, (W-a.width, 0)); b = a.transpose(Image.FLIP_LEFT_RIGHT); t = np.asarray(b).astype(float); t[..., :3] *= np.array([.965, .972, .985]); S.paste(Image.fromarray(t.clip(0, 255).astype(np.uint8), 'RGBA'), (0, 0))
    d = ImageDraw.Draw(S); [d.line([(x, 0), (x, H-8)], fill=(38, 33, 44, 255), width=3) for x in (round(3.22*P), round(6.22*P))]; return S                         # its two corners, ruled
for n, x, y in (('absolute-ink', m, w), ('absolute-ink-open', mo, wo)): im = wall(x, y); im.save(f'{art}/{n}.webp', quality=88, method=6); print(n, im.size)
# small, for a page and the chart; and one lid by itself, for whoever has taken it out
im = wall(m, w); p = im.resize((1200, round(1200*im.height/im.width)), Image.LANCZOS); p.save(f'{art}/absolute-ink-page.webp', quality=88, method=6); print('absolute-ink-page', p.size)
lid = part(m, 0, -.29, .29); T = round((TOP-1.20)*P); B = round((TOP-.44)*P); lid = lid.crop((0, T, lid.width, B)); lid = lid.resize((336, round(336*lid.height/lid.width)), Image.LANCZOS); from PIL import ImageDraw
d = ImageDraw.Draw(lid); d.rectangle([1, 1, lid.width-2, lid.height-2], outline=(38, 33, 44, 255), width=5); lid.save(f'{art}/absolute-ink-lid.webp', quality=88); print('absolute-ink-lid', lid.size)
