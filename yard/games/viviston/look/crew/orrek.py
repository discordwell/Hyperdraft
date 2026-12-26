"""Orrek was painted with five arms: takes the one behind his front arm out of the sheet, with its hand under the crate."""
from PIL import Image, ImageDraw
import numpy as np
S = 4; src = Image.open("sheets/s4-five-arms.png").convert("RGB"); im = src.copy(); ground = tuple(int(v) for v in np.median(np.asarray(src)[:6].reshape(-1, 3), 0)); INK = (30, 24, 24)
def mask(*polys, lines=()):
    m = Image.new("L", (im.width * S, 700 * S), 0); d = ImageDraw.Draw(m)
    for p, v in polys: d.polygon([(x * S, y * S) for x, y in p], fill=v)
    for p, w in lines: d.line([(x * S, y * S) for x, y in p], fill=255, width=round(w * S), joint="curve")
    return m.resize((im.width, 700), Image.LANCZOS).crop((0, 0, im.width, 700))
def lay(colour, m): im.paste(colour if isinstance(colour, Image.Image) else Image.new("RGB", (im.width, 700), colour), (0, 0), m)
ARM = [(188, 297), (172, 304), (160, 317), (153, 332), (147, 346), (135, 358), (121, 371), (114, 386), (104, 399), (93, 415)]
BODY = [(188, 297), (194, 318), (196, 345), (193, 368), (187, 389), (191, 404), (188, 419)]
lay(ground, mask((ARM + [(108, 412), (142, 412), (144, 417)] + BODY[::-1], 255)))
lay(INK, mask(lines=[(ARM, 3), (BODY, 3), ([(92, 418), (108, 412), (142, 412), (145, 417), (189, 418)], 2.4)]))
HAND = [(56, 520), (60, 542), (70, 550), (84, 555), (100, 557), (110, 556), (113, 551), (109, 546), (98, 540), (90, 530)]
under = [(98, 543), (112, 563), (190, 563), (190, 542), (143, 542), (139, 544)]
lay(ground, mask(([(64, 548), (76, 566), (95, 578), (110, 583), (142, 583), (156, 578), (164, 563), (190, 563), (190, 542), (143, 543), (139, 545), (100, 545)], 255), (HAND, 0)))
full = Image.new("RGB", (im.width, 700)); full.paste(src.crop((190, 562, 230, 582)), (152, 562)); lay(full, mask(([(159, 563), (190, 563), (190, 581), (154, 581)], 255)))
full = Image.new("RGB", (im.width, 700)); full.paste(src.crop((190, 540, 284, 564)).transpose(Image.FLIP_LEFT_RIGHT), (96, 540)); lay(full, mask((under, 255), (HAND, 0)))
lay(INK, mask(lines=[([(114, 563), (190, 563)], 2.6), ([(159, 563), (155, 580)], 2.6)]))
im.save("sheets/s4.png")
im.crop((0, 0, 620, 640)).resize((1240, 1280), Image.LANCZOS).save("shots/zoom.png")
