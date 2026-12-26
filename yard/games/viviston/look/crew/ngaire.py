"""Ngaire Tautari came out with six fingers on her open hand: the seventh is one of her own, mirrored, between the last two."""
from PIL import Image, ImageDraw, ImageFilter
B = (0, 580, 220, 800); K = 4
sheet = Image.open("sheets/s9-six-fingers.png").convert("RGB"); z = sheet.crop(B).resize((880, 880), Image.LANCZOS); was = z.copy()
def mask(p):
    m = Image.new("L", z.size, 0); ImageDraw.Draw(m).polygon(p, fill=255); return m.filter(ImageFilter.GaussianBlur(1.6))
own = [(306, 446), (312, 480), (296, 545), (284, 590), (274, 640), (256, 690), (246, 738), (258, 764), (284, 770), (304, 757), (314, 715), (327, 660), (338, 610), (354, 560), (373, 505), (372, 446)]
C, UP = 908, -60
finger = was.transpose(Image.FLIP_LEFT_RIGHT); moved = Image.new("RGB", z.size); moved.paste(finger, (C - 880, UP))
z.paste(moved, (0, 0), mask([(C - x, y + UP) for x, y in own]))
fifth = [(470, 470), (478, 510), (492, 560), (500, 600), (516, 680), (511, 738), (524, 766), (556, 764), (570, 738), (561, 680), (553, 600), (541, 540), (532, 488), (528, 455), (500, 440)]
z.paste(was, (0, 0), mask(fifth))
thumb = [(566, 330), (552, 372), (556, 396), (582, 402), (604, 430), (640, 468), (672, 488), (700, 470), (690, 440), (650, 400), (612, 340)]
z.paste(was, (0, 0), mask(thumb))
out = sheet.copy(); out.paste(z.resize((220, 220), Image.LANCZOS), B[:2]); out.save("sheets/s9.png")
z.save("shots/zoom.png")
