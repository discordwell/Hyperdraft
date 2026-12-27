# Two of her parts are far larger in the picture she was handed them in than the hand that has them: in a fight that lay across her. Here each is made smaller in its hand, and the hand stays as it was painted: `grip-<name>.webp`, turned so that the arm comes from the left, and its row for OWN in `grips.ts` (asked for so, 2026-12-23).
# python shorter.py ART
import math, sys
from PIL import Image, ImageDraw, ImageFilter
art = sys.argv[1]
def masked(im, polygon):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(polygon, fill=255); m = m.filter(ImageFilter.GaussianBlur(0.7)); out = im.copy(); out.putalpha(Image.composite(im.getchannel('A'), Image.new('L', im.size, 0), m)); return out
# name: its tool, its hand, where the tool ends in the hand, where that is held, how much of its size stays, what is left of it at the hand and goes; the knuckles, the wrist (middle, half), the heel, the row of the picture where the forearm is whole
ALL = {
    'long-lance': dict(tool=[(0, 0), (100, 24), (200, 51), (300, 93), (372, 126), (400, 148), (414, 188), (432, 200), (396, 281), (380, 274), (345, 281), (318, 270), (200, 195), (100, 105)],
        hand=[(718, 392), (735, 380), (804, 380), (804, 589), (700, 589), (720, 430)], ends=(412, 238), held=(757, 429), k=0.36, stub=[(700, 380), (738, 390), (761, 414), (758, 437), (735, 431), (700, 420)], tip=(2, 2), knuckles=70, wrist=(757, 20), heel=490, whole=520, cut=560, how='point', into=40),
    'stoop': dict(tool=[(0, 0), (399, 0), (399, 100), (150, 645), (70, 645), (60, 400)], hand=[(0, 636), (399, 636), (399, 877), (0, 877)], ends=(100, 642), held=(106, 668), k=0.46, stub=[(82, 630), (134, 630), (134, 664), (112, 660), (84, 650)], tip=(396, 33), knuckles=120, wrist=(108, 44), heel=770, whole=800, cut=850, how='flat', into=10),
}
for name, q in ALL.items():
    im = Image.open(f'{art}/part-{name}.webp').convert('RGBA'); w, h = im.size; k = q['k']; hand = masked(im, q['hand']); stub = Image.new('L', im.size, 255); ImageDraw.Draw(stub).polygon(q['stub'], fill=0); hand.putalpha(Image.composite(hand.getchannel('A'), Image.new('L', im.size, 0), stub.filter(ImageFilter.GaussianBlur(0.8)))); tool = masked(im, q['tool'])
    small = tool.resize((round(w * k), round(h * k)), Image.LANCZOS); at = lambda p: (q['held'][0] + k * (p[0] - q['ends'][0]), q['held'][1] + k * (p[1] - q['ends'][1]))
    out = Image.new('RGBA', (w, h)); out.alpha_composite(small, tuple(round(v) for v in at((0, 0)))); out.alpha_composite(hand)
    # the forearm fades out where it is cut
    a = out.getchannel('A'); fade = Image.new('L', (w, h), 255); d = ImageDraw.Draw(fade)
    for y in range(q['whole'], h): d.line([(0, y), (w, y)], fill=max(0, round(255 * (q['cut'] - y) / (q['cut'] - q['whole']))))
    out.putalpha(Image.composite(a, Image.new('L', (w, h), 0), fade)); box = out.getbbox(); out = out.crop(box).transpose(Image.ROTATE_270); out.save(f'{art}/grip-{name}.webp', quality=90, method=6)
    turned = lambda p: (round(box[3] - p[1], 1), round(p[0] - box[0], 1)); tip, heel = turned(at(q['tip'])), turned((q['wrist'][0], q['heel'])); long = math.dist(tip, heel); lean = math.atan2(tip[1] - heel[1], tip[0] - heel[0])
    wrist, whole = turned((q['wrist'][0], q['cut'])), turned((q['wrist'][0], q['whole'])); half = q['wrist'][1]
    print(f"  '{name}': {{ wrist: [{max(wrist[0], 0)}, {wrist[1]}, {half}], whole: [{whole[0]}, {whole[1]}, {half}], heel: [{heel[0]}, {heel[1]}], tip: [{tip[0]}, {tip[1]}], lean: {lean:.2f}, long: {long:.0f}, s: {2 / q['knuckles']:.4f}, how: '{q['how']}', into: {q['into']} }},", out.size, f"{long * 32 / q['knuckles']:.0f} long on a page")
