"""Cut what is thrown at a foe out of what is painted already: Daisy with her head down, and the load of each carriage.

Each thing is one or more shapes laid by hand on the plum line of a final, in px of that final. What lies between the
shape and the line (a strip of sky, of the deck, of a neighbour) is taken off; where the shape goes through paint (a rod, a
log), the thing is closed there with a plum line of its own; and a pale rim is laid round it, as every foe has one.

  <python with pillow, numpy, scipy> flies.py [thing ...]

Writes art-runs/yard-last-train/final/night-line/flies/<thing>.webp, client/rail/fly-cuts.ts, and, to look at, a sheet
of them all on dark and on light ground: <the system's folder for temporary files>/flies-cuts.png.
"""
import json
import math
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

GAME = Path(__file__).resolve().parents[1]
ROOT = GAME.parents[2]
FINALS = ROOT / 'art-runs/yard-last-train/final/night-line'
OUT = FINALS / 'flies'
CODE = GAME / 'client/rail/fly-cuts.ts'

PLUM = np.array([0x4A, 0x2C, 0x63], float) * .8  # the line as the finals have it: the skin's plum, a little deeper
PALE = np.array([0xA9, 0xB8, 0xCB], float)       # the skin's steel, as the rim of every foe
LINE = 5.5   # px of the written picture: the plum line a cut is closed with
RIM = 3.4    # and the pale rim round it
SUPER = 3    # a shape is drawn at three times its size and brought down, so that its edge is smooth


def pts(text):
    return [tuple(float(v) for v in p.split(',')) for p in text.split()]


def disc(cx, cy, rx, ry=None, turn=0.0):
    ry = rx if ry is None else ry
    out = []
    for i in range(72):
        a = i / 72 * math.tau
        x, y = rx * math.cos(a), ry * math.sin(a)
        out.append((cx + x * math.cos(turn) - y * math.sin(turn), cy + x * math.sin(turn) + y * math.cos(turn)))
    return out


def soft(text, n=8):
    """A closed curve through the points."""
    p = pts(text)
    out = []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out


# ---- what a painting hides, made good out of the painting itself ----------------------------------------------------------

def turned(a, cx, cy, deg):
    """The picture turned about a point of it, clockwise."""
    im = Image.fromarray(a.astype('uint8'))
    return np.asarray(im.rotate(-deg, resample=Image.BICUBIC, center=(cx, cy))).astype(float)


def angles(a, cx, cy):
    y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    return np.degrees(np.arctan2(y - cy, x - cx)) % 360, np.hypot(x - cx, y - cy)


def thirds(cx, cy, start, hub):
    """A wheel of six spokes with its foot and one side hidden: the third of it from `start` on is seen, and goes round three times; its hub, `hub` px wide, is seen whole."""
    def fn(a):
        a = np.pad(a, ((0, 40), (0, 0), (0, 0)))
        ang, far = angles(a, cx, cy)
        r = np.radians(start + (ang - start) % 120)
        far = far * (1.006 - .012 * ((ang - start) % 120) / 120)  # it is painted a little less than round
        out = np.stack([ndimage.map_coordinates(a[..., c], [cy + far * np.sin(r), cx + far * np.cos(r)], order=1, mode='nearest') for c in range(4)], -1)
        out[far < hub] = a[far < hub]
        return out
    return fn


def wheel(a):
    """The friction wheel, whose shoe touches it on its right and whose foot is behind the rail: its edge goes round once and back over what is seen of it."""
    cx, cy, floor = 537.3, 129.1, 211
    ang, far = angles(a, cx, cy)
    y, _ = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    r = np.radians(150 + 154 * (1 - np.abs(1 - (ang - 150) % 360 / 180)))
    tread = np.stack([ndimage.map_coordinates(a[..., c], [cy + far * np.sin(r), cx + far * np.cos(r)], order=1, mode='nearest') for c in range(4)], -1)
    face = turned(a, 536, 127, 180)
    face[(face[..., 1] > face[..., 2] + 60) & (y > floor)] = a[floor - 4, 536]
    out = a.copy()
    out[far >= 113] = tread[far >= 113]
    low = (y > floor) & (far < 113)
    out[low] = face[low]
    return out


def saw(a):
    """The ratchet's wheel behind its stand and its pawl: a tooth that is free of both goes round fifteen times."""
    cx, cy, hub = 581, 155, 58
    a = np.pad(a, ((0, max(0, cy + 180 - a.shape[0])), (0, 0), (0, 0)))
    ang, far = angles(a, cx, cy)
    r = np.radians(264 + ((ang - 264) % 24) * 24.3 / 24)
    y, x = cy + far * np.sin(r), cx + far * np.cos(r)
    out = np.stack([ndimage.map_coordinates(a[..., c], [y, x], order=1, mode='nearest') for c in range(4)], -1)
    out[far < hub] = a[far < hub]
    return out


def hot(a):
    """The branding iron with its print as white as it is at work."""
    print_of = [soft(q) for q in (
        '201,27 208,33 203,47 196,65 192,90 192,108 197,120 204,133 207,146 203,162 192,173 175,178 158,174 146,163 139,148 138,132 142,110 151,87 164,65 180,45 194,30',
        '227,27 234,31 248,45 264,66 278,92 286,115 288,133 284,150 275,165 260,176 245,178 231,171 222,158 220,143 224,130 232,118 236,105 236,85 231,62 224,44 220,33')]
    on = mask_of(print_of, (0, 0, a.shape[1], a.shape[0]))[..., None]
    lit = np.clip((a[..., :3] @ np.array([.3, .59, .11]) - 86) / 110, 0, 1)[..., None]
    out = a.copy()
    out[..., :3] = a[..., :3] * (1 - on) + (np.array([226., 232, 74]) * (1 - lit) + np.array([255., 255, 240]) * lit) * on
    return out


def hammer(a):
    """The steam hammer's rod, as long as it is behind its frame."""
    out = a.copy()
    out[30:131] = a[112:121].mean(0)
    out[30:131, :440] = 0
    out[30:131, 491:] = 0
    return out


def rod(a):
    """The crankshaft's rod before its wheel, as it is where nothing is behind it."""
    out = a.copy()
    out[:, 280:404] = a[:, 230:276].mean(1, keepdims=True)
    return out


def log(a):
    """The log flying off the trestle, with what the trestle hides: its own grain, taken from further up it."""
    out = a.copy()
    y, x = np.mgrid[122:200, 853:946]
    out[122:200, 853:946] = a[np.clip(y - 35, 0, None), x + 75]
    return out


def plate(a):
    """The plate on her front, without the boiler and the chimney before it."""
    out = a.copy()
    out[300:374, 603:690] = a[298:299, 603:690]
    out[:, 674:770] = out[:, 662:670].mean(1, keepdims=True)
    out[:, 768:1116] = out[:, 420:768][:, ::-1]
    return out


def lime(rgb):
    """The moon behind the crane, and its glow on the crane's edge."""
    return (rgb[..., 1] > rgb[..., 2] + 45) & (rgb[..., 1] > 105)


def moonless(a):
    """The crane without the moon in its eye and in the bend of its hook."""
    out = a.copy()
    y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    holes = (np.hypot(x - 723, y - 107) < 15) | (np.hypot(x - 691, y - 180) < 16)
    out[holes & lime(a[..., :3]), 3] = 0
    return out


# ---- the things ----------------------------------------------------------------------------------------------------------
# What it is called: the final, the shapes that are it, what the shapes leave out; `long` its longer side as written, px;
# `make` what is hidden made good; `line` the ink its cut is closed with where it is not plum; `eats` how far in from the
# shape what is not the thing is taken off, and `ground` what is not, where a plum line does not tell; `breaks` how many
# pieces it can fall into. And for the throw: `reach` its longer side on the page at a blow of the middle size, px; `front`
# the way its front looks in the painting, degrees from the right round by the foot; `hits` what of it meets the foe and
# `pivot` what it turns about, px of the final.

def thing(final, *shapes, out=(), long=250, make=None, line=PLUM, eats=5, ground=None, breaks=0, seed=0, reach=110, front=None, hits=None, pivot=None):
    return dict(final=final, shapes=[s if isinstance(s, list) else pts(s) for s in shapes], out=[s if isinstance(s, list) else pts(s) for s in out], long=long, make=make, line=line, eats=eats, ground=ground, breaks=breaks, seed=seed, reach=reach, front=front, hits=hits and pts(hits)[0], pivot=pivot and pts(pivot)[0])


THINGS = {
    'daisy': thing('char.player.attack', '0,345 0,280 50,180 110,170 190,150 290,100 345,100 420,110 566,118 478,146 548,170 448,201 512,232 418,258 462,288 398,316 396,336 372,353 352,345 320,353 298,349 270,334 245,320 221,306 200,312 150,330 60,350', long=340, reach=260, front=180, hits='78,240'),
    'ram_head': thing('char.car_headbutt.idle', '125,-5 325,-5 330,72 414,74 402,92 416,108 398,124 412,142 396,158 404,176 386,190 352,193 318,199 300,197 285,204 255,209 225,210 195,206 170,194 150,173 134,150 125,110', long=300, reach=170, front=180, hits='140,125'),
    'branding_iron': thing('char.car_branding_iron.idle', '104,110 110,60 150,15 210,-3 265,8 300,50 318,54 328,70 346,72 348,82 412,90 412,150 346,140 342,150 318,150 300,182 262,214 210,224 150,210 110,167', long=310, make=hot, reach=185, front=180, hits='190,110'),
    'horns': thing('char.car_bull_bar.idle', '277,38 258,80 259,112 272,148 293,181 324,212 367,232 420,236 476,236 486,238 521,238 527,232 531,226 560,227 600,228 630,227 659,226 663,232 669,238 705,238 716,236 772,237 824,231 865,213 901,181 921,142 931,105 931,75 913,38 896,60 885,90 866,114 838,133 798,146 750,154 716,155 710,148 703,143 670,143 663,147 659,153 630,151 600,150 560,151 531,153 527,147 520,143 486,143 479,146 472,155 432,151 383,143 346,128 317,104 298,78', long=330, eats=1, reach=245, front=270, hits='592,140'),
    'prod': thing('char.car_cattle_prod.attack', '25,30 130,-5 240,-5 300,30 410,50 398,132 300,128 240,172 130,172 30,160', long=330, reach=190, front=180, hits='95,100'),
    'chip': thing('char.car_cow_chips.idle', soft('153,156 162,142 195,134 250,130 305,133 340,142 347,154 340,165 316,171 285,170 250,174 215,172 185,176 163,169'), long=190, reach=92),
    'pie': thing('char.car_cow_pie.idle', '576,39 596,10 638,10 654,45 632,79 675,80 722,105 724,129 792,150 803,166 836,174 836,196 814,214 792,235 349,235 333,219 324,204 324,170 350,161 360,140 420,128 424,103 482,83 493,60 566,43', long=310, reach=185, front=270, hits='585,62'),
    'flower': thing('char.car_cow_pie.attack', '36,18 100,18 112,48 148,50 146,72 112,74 96,98 50,98 34,70', long=110, reach=44),
    'crate': thing('char.car_full_freight.idle', '500,168 530,165 535,173 690,173 695,166 728,166 732,252 500,253', long=250, breaks=4, seed=3, reach=150, front=90),
    'barrel': thing('char.car_full_freight.idle', soft('510,130 516,108 535,96 575,90 620,87 665,87 692,94 704,112 708,132 704,152 692,168 665,174 600,175 545,172 523,162 513,146'), long=220, breaks=4, seed=8, reach=130),
    'hind_legs': thing('card.get_off_my_train', '702,172 730,171 748,157 768,157 800,167 850,171 862,163 874,171 892,177 909,190 917,205 913,212 926,222 931,240 926,256 905,259 880,253 800,239 760,237 720,251 702,255', long=300, reach=190, front=0, hits='925,228'),
    'iron_legs': thing('char.car_get_off_my_train.attack', '582,60 650,68 690,74 860,66 885,40 905,25 950,25 957,60 955,120 952,160 955,200 945,214 905,212 880,192 862,190 690,190 650,192 582,188', long=330, reach=200, front=0, hits='950,120'),
    'foreleg': thing('card.hot_hooves', soft('592,392 624,388 652,392 646,408 638,424 632,445 628,465 624,480 619,495 621,510 612,521 590,525 565,523 546,520 550,508 562,494 573,478 581,464 588,448 592,430 594,410', 4), long=230, reach=150, front=90, hits='585,520'),
    'can': thing('char.car_milk_run.idle', '318,15 546,15 546,224 327,224 327,200 318,196', long=250, reach=135),
    'door': thing('char.car_moving_violation.idle', '416,37 607,37 607,209 416,209', long=250, eats=2, reach=120, front=0, pivot='418,120'),
    'sack': thing('char.car_on_the_fly.idle', '140,66 160,62 185,61 207,64 208,78 197,92 201,102 215,113 230,138 233,165 226,186 207,200 170,206 138,202 120,190 110,168 112,145 126,120 150,102 146,90 150,82', long=230, reach=110),
    'powder': thing('char.car_powder_car.idle', disc(472, 248, 73), '455,192 452,165 478,143 510,138 545,158 572,190 602,213 642,216 640,240 590,240 558,216 535,182 510,167 494,174 496,192', long=250, breaks=5, seed=5, reach=155, hits='472,248', pivot='472,248'),
    'saw': thing('char.car_ratchet.idle', disc(581, 155, 168), long=270, make=saw, reach=140),
    'rivet': thing('char.car_rivet_gun.attack', '562,3 608,3 610,26 599,29 597,52 573,52 571,29 560,26', long=76, reach=40, front=270, hits='585,8'),
    'slag': thing('card.slag_shot', soft('160,365 190,335 203,315 205,260 220,225 250,205 295,200 310,185 355,165 370,160 420,175 440,190 447,205 470,215 500,213 530,228 550,250 560,275 585,295 600,330 612,350 598,395 590,410 588,440 580,470 560,500 545,530 520,548 490,553 455,550 430,555 400,562 345,574 305,569 270,548 250,525 215,500 200,480 195,450 170,430 155,375', 3), long=240, breaks=3, seed=2, reach=120, front=90),
    'lump': thing('char.car_slag_shot.attack', '140,58 208,58 208,98 182,111 140,114', long=100, reach=54),
    'steam_hammer': thing('char.car_steam_hammer.idle', '437,34 493,34 494,130 510,140 522,152 527,197 515,201 412,201 403,192 407,152 420,138 436,130', long=300, make=hammer, reach=185, front=90, hits='465,198', pivot='465,34'),
    'trip_hammer': thing('char.car_trip_hammer.attack', '180,100 192,58 258,53 264,90 270,99 290,101 512,96 512,136 292,162 270,166 270,178 178,180 176,150', long=320, reach=210, front=90, hits='227,178', pivot='512,115'),
    'flame': thing('char.car_well_done.attack', '45,112 95,106 115,130 130,105 215,108 225,135 250,135 275,145 330,148 360,155 396,184 392,188 372,189 350,187 333,190 324,203 316,210 296,212 275,211 254,213 244,220 224,222 211,231 203,246 198,257 172,262 150,258 125,240 115,228 100,222 72,238 65,225 45,180', long=320, line=np.array([58., 130, 208]), eats=1, reach=185, front=180, hits='95,175'),
    'hot_boot': thing('char.car_well_done.attack', '218,90 232,60 250,53 266,62 264,80 262,84 278,72 279,50 285,42 300,42 316,47 330,60 340,62 346,52 360,52 369,64 360,84 346,92 342,105 334,128 325,144 310,143 286,132 250,132 228,118', long=150, eats=2, reach=66),
    'rake': thing('char.car_clinkers_rake.idle', '185,122 212,104 350,124 500,94 535,86 535,140 500,147 394,169 389,177 372,186 370,205 368,212 363,228 352,228 347,212 345,205 341,182 326,178 322,205 319,212 315,228 304,228 299,212 297,205 292,172 279,170 273,205 271,212 265,228 258,228 252,212 250,205 244,166 231,163 224,205 221,212 217,228 211,228 206,212 204,205 198,158 185,154', long=310, eats=1, reach=200, front=90, hits='285,226', pivot='535,112'),
    'clinker': thing('char.car_clinkers_rake.attack', '50,75 188,75 193,126 240,130 240,185 50,185', long=230, breaks=3, seed=3, reach=135, front=180, hits='75,137'),
    'log': thing('char.car_kindling.attack', '772,118 790,104 990,8 1005,0 1024,8 1050,65 1048,84 1034,95 803,201 780,209 776,200 794,184 772,180 792,165 768,160 790,150 768,140 788,132', long=310, make=log, breaks=2, seed=4, reach=165),
    'pot': thing('char.car_chuck_wagon.idle', '861,158 867,148 878,145 884,142 886,135 905,127 922,121 926,111 935,105 965,105 974,113 976,121 1000,127 1015,137 1019,146 1029,146 1036,157 1031,169 1019,175 1016,218 886,218 885,176 870,169', long=240, reach=125),
    'barb': thing('char.car_barbed_wire.idle', '506,101 512,126 519,131 550,139 519,148 512,156 504,175 497,156 490,148 461,139 492,130 499,125', long=110, eats=0, reach=46),
    'buffalo': thing('card.buffalo_gun', '543,25 545,10 558,4 576,10 580,28 612,45 630,75 638,104 652,103 663,97 661,80 651,60 659,56 677,70 689,95 687,120 671,143 651,155 668,168 672,186 660,204 640,204 620,232 592,262 560,287 520,306 490,309 465,292 440,257 426,222 420,192 396,202 386,190 393,170 401,158 424,148 409,132 400,106 403,82 425,58 441,50 448,54 436,72 428,90 434,106 446,96 456,86 466,63 490,40 520,26', long=250, reach=155, front=180),
    'feather': thing('char.car_buffalo_wings.attack', '-5,80 60,85 122,120 125,145 60,146 -5,110', long=170, reach=66, front=20, hits='122,142'),
    'blue_cow': thing('char.car_cow_tipping.idle', '285,60 320,40 320,0 410,0 440,20 600,15 690,28 735,110 735,190 700,195 690,170 682,158 676,162 669,174 669,188 674,199 677,208 679,219 668,223 650,225 630,224 616,221 608,218 599,215 598,207 602,197 609,190 608,178 604,164 453,166 449,176 449,190 454,200 457,208 459,219 445,223 425,225 410,224 399,221 394,220 385,215 383,205 387,195 391,186 388,170 385,140 360,115 285,115', long=330, reach=190, hits='330,95'),
    'spikes': thing('card.crankshaft', '141,160 160,150 200,142 530,87 548,90 604,125 669,190 677,330 675,540 645,580 565,611 100,611 87,595 95,540', long=290, eats=12, reach=130, front=180, hits='112,380'),
    'rod_head': thing('char.car_crankshaft.idle', '136,82 142,74 178,74 186,80 188,86 206,86 212,91 402,91 402,132 211,132 207,140 188,140 185,148 178,153 142,153 136,146', long=300, make=rod, reach=205, front=180, hits='140,113'),
    'flywheel': thing('char.car_flywheel.idle', disc(307, 145, 140), long=260, make=thirds(307, 145, 204, 46), reach=130),
    'grindstone': thing('char.car_friction.idle', disc(537.3, 129.1, 126.5), long=250, make=wheel, reach=118),
    'pan': thing('char.car_kitchen_car.idle', disc(590, 145, 112), '640,66 690,28 755,-3 798,0 800,32 772,54 702,88 688,102 655,100', long=310, reach=190, hits='590,146', pivot='782,14'),
    'sling_cow': thing('card.nobody_left_behind', '721,213 723,206 728.7,198.5 738,194.7 757,194.7 774.6,190 786,181.6 800,175.5 799,168 805,157.5 816.7,151 832,149 846,149 860,152 853,158 868,161 887.5,156.4 884,162.5 892,164 899,150 908.5,130.8 923,132.7 923,113.6 925.7,110.5 939,109.7 944.8,119.3 948,133 963,133 954.4,113.5 958,109.7 967.8,110.5 984,123 1003,150 1022.5,174.8 1041.6,197 1055,194.7 1080,195.8 1095,187 1114,184 1133,190 1146.8,193 1155.6,188 1160,176.7 1171.7,165 1190.8,160 1213.7,161.4 1223,169 1240.5,174.8 1252,167 1254,173 1244.4,190 1225,199.6 1218,204.6 1215.7,211 1191,216.5 1168,213 1156,207 1143,212 1131.5,207 1118,204.6 1107.4,210 1116,224.5 1122,240 1127.7,266.7 1137,278 1148.7,282 1161,280 1169.7,287.8 1179.3,301 1194.6,318.4 1208,326.8 1221.4,327 1231,333.7 1238.6,349 1234.8,360.5 1221.4,362.4 1202.3,358.5 1190.8,347 1171.7,329.9 1156,321 1135,323.3 1137,341 1143,347 1156,347 1166,358.5 1167,368 1158,376.5 1143,372 1127.7,358.5 1116,341 1103,331.8 1097,337.5 1093,346 1087.5,343 1081.8,349 1074,353 1068.4,349 1057,349 1045.4,356.6 1022.5,365 995.7,368 967.8,364.3 937,356.6 906.6,351 900.8,346.3 883.6,345 864.5,351 855,362.4 849,370 847.3,381.5 841.5,391 822.4,396 809,389 809,381.5 816.7,373 828,360.5 839.6,345 851,332.5 832,331.8 816.7,333.7 805,345 797.6,349 793.7,358.5 786,367 765,366 754.7,359 757.4,351 768.9,341 782,329.9 799.5,318.4 814.8,307 841.5,299 843.5,295 835.8,282 822.4,270.6 803,263 776.5,253 749.7,243.8 734.4,240 729.8,232.3 728.7,228 722,220.7', long=340, eats=2, reach=215, front=180, hits='735,218'),
    'axle': thing('char.car_scrap_heap.attack', '70,55 130,48 278,44 274,-5 330,-8 365,22 370,110 330,125 300,122 270,104 166,128 170,170 130,182 80,162 62,110', long=330, reach=190),
    'hoof_a': thing('card.stampede', soft('640,215 665,213 695,225 716,250 719,275 710,300 717,330 736,370 739,400 727,425 705,438 660,441 630,431 605,416 595,390 604,360 611,325 617,300 611,270 617,240', 5), long=210, reach=110, front=90, hits='665,432'),
    'hoof_b': thing('card.stampede', soft('855,258 880,262 900,275 913,300 913,325 907,350 921,380 924,410 921,440 905,466 870,473 835,466 805,451 797,425 804,395 819,350 821,320 824,290 834,268', 5), long=190, reach=100, front=90, hits='860,466'),
    'punch_up': thing('char.car_ticket_punch.idle', disc(505.5, 131, 66), '293,96 299,76 320,66 352,60 395,65 440,79 462,89 450,130 440,126 410,117 380,112 350,110 350,132 346,141 338,144 322,143 316,136 315,114 300,112', long=270, reach=170, front=180, hits='331,142', pivot='505,131'),
    'punch_down': thing('char.car_ticket_punch.idle', '292,186 298,174 310,172 345,171 380,163 420,148 443,141 447,160 452,168 447,183 435,194 410,202 370,207 320,207 300,202', long=160, reach=101, front=180, hits='331,172', pivot='505,131'),
    'safe': thing('char.car_train_robbery.idle', '265,210 270,150 360,120 420,60 520,60 620,80 640,150 575,185 570,215 640,200 640,290 570,275 568,315 578,333 530,333 526,322 490,322 460,338 446,341 430,337 400,322 358,322 354,333 322,333 330,314 318,220 280,217', long=280, reach=140, front=90, hits='450,332'),
    'safe_open': thing('char.car_train_robbery.attack', '55,240 90,205 150,205 165,170 230,165 246,150 350,140 385,118 590,118 600,150 598,322 588,335 535,335 532,325 398,325 395,335 338,335 338,312 250,308 240,300 170,320 125,320 110,260', long=330, reach=165, front=90, hits='450,332'),
    'hat': thing('char.car_train_robbery.attack', '225,100 300,60 340,-5 440,-5 560,5 566,60 500,113 370,122 240,152 224,142', long=220, reach=100),
    'note': thing('char.car_train_robbery.attack', '601,190 640,180 690,195 660,235 601,248', long=90, reach=34),
    'blast': thing('char.car_firebox_blast.attack', '54,233.3 58.3,220 73.3,206.7 93.3,201.7 113.3,204 130,206 141.7,200 133.3,194 113.3,194 130,186.7 153.3,184 176.7,186 195,184 186.7,175 176.7,170 163.3,171.7 180,165 203.3,162.7 223.3,166 243.3,175 263.3,177.3 268.3,175 260,165 246,160 266.7,161.7 283.3,167.3 296.7,174 313.3,179 330,180.7 350,179 365,175.7 366.7,167.3 386.7,180 405,192.7 413.3,201.7 413.3,215 403.3,226 383.3,240.7 363.3,254 343.3,263.3 316.7,261.7 333.3,256.7 331.7,248.3 313.3,245 290,248.3 270,256.7 250,266.7 230,272.3 208.3,270.7 226.7,263.3 243.3,251.7 216.7,253.3 190,261.7 163.3,264 125,260 146.7,253.3 160,241.7 140,243.3 113.3,246 90,244 63.3,245 76.7,236.7 101.7,231.7 86.7,223.3 70,225', long=330, line=np.array([47., 125, 190]), eats=1, reach=330, front=180, hits='60,227', pivot='413,208'),
    'stove_flame': thing('char.car_slow_roast.attack', '703.3,135.8 694.2,144.2 690.8,152.5 694.2,160.8 705.4,167.1 722.1,170.4 736.7,175.8 747.1,185 753.3,196.7 758.3,202.5 765.8,199.2 770,191.7 773.3,181.7 776.7,189.2 783.3,195.8 786.7,203.8 776.2,206.7 761.7,207.5 776.2,214.2 790.8,224.6 798.3,239.2 795.8,249.6 802.5,242.5 807.5,226.7 811.7,239.2 819.2,249.6 821.7,260 817.9,272.5 807.5,280 749.2,280 736.7,272.5 732.5,260 733.3,247.5 730.4,232.9 738.8,240 747.1,248.3 750,239.2 747.1,228.8 736.7,216.2 727.5,206.7 706.7,205 698.3,196.7 695.8,185.8 703.3,193.3 713.8,195.4 715.8,191.2 707.5,180.8 690.8,172.5 682.5,164.2 680,155 684.6,145.4 692.9,139.2', long=170, line=np.array([47., 125, 190]), eats=1, reach=70, front=90),
    'crane_arm': thing('card.wrecking_crane', disc(723.4, 107.1, 29.7), disc(932.9, 201.4, 29.7), '752.9,100 745.7,130 904.3,208.6 917.1,171.4', '705.7,108.6 730,108.6 728.6,145.7 707.1,145.7', '702.9,131.4 721.4,131.4 724.3,145.7 728.6,174.3 725.7,197.1 711.4,211.4 685.7,212.9 668.6,200 667.1,180 677.1,162.9 691.4,162.9 694.3,168.6 700,162.9 698.6,145.7', long=330, make=moonless, eats=14, ground=lime, reach=250, front=90, hits='697,196', pivot='932,201'),
    'stone_head': thing('char.car_cowlossus.idle', '280,100 440,0 600,-5 605,190 585,205 588,221 384,221 384,195 280,195', long=280, breaks=4, seed=6, reach=185, front=90, hits='485,218'),
    'ghost': thing('char.car_ghost_car.idle', '160,212 188,216 200,234 205,223 222,228 240,216 250,209 275,203 295,206 312,213 322,226 330,223 345,229 352,219 370,223 385,211 400,204 420,206 432,213 440,226 455,223 470,233 480,221 500,223 520,219 545,231 560,216 580,209 600,203 625,205 642,215 650,226 670,229 690,223 700,216 720,206 745,204 765,213 775,231 790,223 812,233 815,216 850,213 830,60 600,-5 440,-5 200,40 160,180', long=340, reach=230, front=180),
    'calf': thing('char.car_golden_calf.idle', '374,75 395,50 420,25 425,-3 474,-3 478,12 530,8 540,35 526,42 600,40 680,28 728,48 752,90 762,125 757,156 736,156 726,125 724,104 726,140 727,160 728,175 730,190 731,203 730,217 695,217 695,211 700,197 701,184 696,165 690,152 688,158 682,174 679,185 677,205 670,214 643,213 645,200 651,186 653,173 650,160 645,143 636,140 600,150 552,150 541,150 538,163 531,176 529,188 528,206 526,218 490,218 492,210 501,195 505,184 505,172 503,162 503,152 499,162 493,175 490,188 486,198 483,212 476,212 472,207 462,199 457,196 464,184 464,172 463,150 468,130 456,114 448,102 400,106 374,98', long=290, breaks=4, seed=7, reach=185, hits='560,150'),
    'coin': thing('char.car_golden_calf.attack', '205,82 275,82 275,126 205,126', long=90, reach=46),
    'mad_barrel': thing('char.car_mad_cow.idle', '270,185 280,105 300,102 400,102 420,150 480,145 770,150 784,165 788,196 802,196 802,216 789,220 784,265 768,300 745,308 360,308 338,297 328,270 324,236 285,222', long=320, reach=180, front=180, hits='290,180'),
    'front_plate': thing('card.ram', '482,374 474,330 478,205 462,200 466,170 490,130 540,103 585,98 610,75 650,58 700,54 836,54 886,58 926,75 951,98 996,103 1046,130 1070,170 1074,200 1058,205 1062,330 1054,374', long=320, make=plate, eats=10, reach=185),
    'ram_block': thing('char.car_ram.idle', '234,3 442,3 442,66 624,66 624,217 234,217', long=320, reach=190, front=180, hits='242,110'),
    'bucket': thing('char.car_udder_destruction.attack', '810,60 822,28 920,30 922,60 912,100 918,140 860,144 812,122', long=190, reach=120),
    'stool': thing('char.car_udder_destruction.attack', '715,190 750,105 868,135 872,175 856,225 814,225 808,212 762,212 720,212', long=230, reach=135),
    'shovel': thing('char.car_youre_hired.idle', '798,62 806,30 828,8 847,2 868,8 888,30 896,62 896,90 868,92 866,110 858.5,112 858.5,222 837,222 837,112 829,110 828,92 798,90', long=310, eats=0, reach=205, front=270, hits='847,55', pivot='848,220'),
    'fire_door': thing('char.car_meltdown.attack', disc(209.3, 199.6, 45.7), '230,190 263,205 268,216 263,228 250,229 224,218', '162,168 171,164 186,170 184,190 175,223 162,223 149,218 149,205 156,192', long=230, eats=2, reach=120),
}


# ---- the cutting -----------------------------------------------------------------------------------------------------------

def mask_of(shapes, box):
    x0, y0, x1, y1 = box
    im = Image.new('L', ((x1 - x0) * SUPER, (y1 - y0) * SUPER))
    d = ImageDraw.Draw(im)
    for s in shapes:
        d.polygon([((x - x0) * SUPER, (y - y0) * SUPER) for x, y in s], fill=255)
    return np.asarray(im.resize((x1 - x0, y1 - y0), Image.BOX)).astype(float) / 255


def inked(rgb):
    """The finals' own plum line, and nothing of their iron, their nights or their paint."""
    lum = rgb @ np.array([.3, .59, .11])
    return (lum < 74) & (rgb[..., 0] > rgb[..., 1] + 4)


def cut(t):
    """The thing alone, at the size it is painted: premultiplied colour, and its cover."""
    a = np.asarray(Image.open(FINALS / f'{t["final"]}.webp').convert('RGBA')).astype(float)
    if t['make']:
        a = t['make'](a)
    xs = [x for s in t['shapes'] for x, _ in s]
    ys = [y for s in t['shapes'] for _, y in s]
    x0, y0, x1, y1 = int(min(xs)) - 12, int(min(ys)) - 12, int(max(xs)) + 13, int(max(ys)) + 13
    pad = [(max(0, -y0), max(0, y1 - a.shape[0])), (max(0, -x0), max(0, x1 - a.shape[1])), (0, 0)]
    a = np.pad(a, pad)[y0 + pad[0][0]:y1 + pad[0][0], x0 + pad[1][0]:x1 + pad[1][0]]
    m = mask_of(t['shapes'], (x0, y0, x1, y1))
    if t['out']:
        m = m * (1 - mask_of(t['out'], (x0, y0, x1, y1)))
    paint = a[..., 3] / 255
    rgb = a[..., :3]
    # From the shape's edge inward, what is paint and no line is not the thing: as far as the line, or as `eats` allows.
    inside = m > .5
    cutaway = (paint > .5) & ~inside if t['ground'] is None else ~inside | (paint < .5)
    free = inside & (paint > .5) & (~inked(rgb) if t['ground'] is None else t['ground'](rgb))
    front = ndimage.binary_dilation(cutaway, iterations=1) & free
    eaten = front.copy()
    for _ in range(t['eats']):
        front = ndimage.binary_dilation(front) & free & ~eaten
        eaten |= front
    keep = inside & ~eaten
    # Crumbs left between the line and the shape go too.
    if t['eats'] > 1:
        keep = ndimage.binary_opening(ndimage.binary_closing(keep, iterations=3), iterations=3)
    lab, n = ndimage.label(keep & (paint > .4))
    area = ndimage.sum_labels(np.ones_like(lab), lab, range(1, n + 1))
    keep &= ndimage.binary_dilation(np.isin(lab, 1 + np.flatnonzero(area >= .04 * area.max())), iterations=3)
    cover = np.clip(ndimage.gaussian_filter(keep.astype(float), 1.8) * 2 - .5, 0, 1) * paint
    # Closed with a line where paint went on: `gone` is paint that is not the thing.
    gone = (paint > .5) & ~keep
    k = max(cover.any(0).sum(), 1)
    box = np.argwhere(cover > .02)
    lo, hi = box.min(0), box.max(0) + 1
    scale = t['long'] / max(hi - lo)
    far = ndimage.distance_transform_edt(~gone)
    line = np.clip(LINE / scale - far + .5, 0, 1)[..., None]
    rgb = rgb * (1 - line) + t['line'] * line
    middle = ((lo[1] + hi[1]) / 2 + x0, (lo[0] + hi[0]) / 2 + y0)
    p = np.dstack([rgb * cover[..., None], cover * 255])[lo[0]:hi[0], lo[1]:hi[1]]
    return p, scale, middle


def sized(p, scale):
    h, w = p.shape[:2]
    W, H = max(1, round(w * scale)), max(1, round(h * scale))
    return np.stack([np.asarray(Image.fromarray(p[..., c].astype('float32')).resize((W, H), Image.LANCZOS)) for c in range(4)], -1)


def rimmed(p):
    """The pale rim round it, under it. Premultiplied in, plain out."""
    e = math.ceil(RIM) + 2
    p = np.clip(np.pad(p, ((e, e), (e, e), (0, 0))), 0, 255)
    a = p[..., 3] / 255
    m = np.clip(RIM + .5 - ndimage.distance_transform_edt(a < .5), 0, 1)
    under = np.maximum(m - a, 0) * (m > 0)
    total = np.clip(a + (1 - a) * m, 0, 1)
    rgb = p[..., :3] + PALE * ((1 - a) * m)[..., None]
    out = np.dstack([rgb / np.maximum(total, 1e-4)[..., None], total * 255])
    return np.clip(out + .5, 0, 255).astype('uint8')


def pieces(p, n, seed):
    """The thing fallen into n pieces along crooked lines, each closed with its own plum line."""
    rng = np.random.default_rng(seed)
    a = p[..., 3] > 120
    h, w = a.shape
    y, x = np.mgrid[0:h, 0:w].astype(float)
    # A crack runs straight a little way, then turns: corners laid on a coarse net, straight lines between them.
    net = max(h, w) / 7
    crook = [ndimage.map_coordinates(rng.uniform(-1, 1, (12, 12)), [y / net + 1, x / net + 1], order=1) * net * .55 for _ in range(2)]
    x2, y2 = x + crook[0], y + crook[1]
    turn = rng.uniform(0, math.tau)
    seeds = [(w / 2 + .3 * w * math.cos(turn + i * math.tau / n), h / 2 + .3 * h * math.sin(turn + i * math.tau / n)) for i in range(n)]
    near = np.argmin(np.stack([np.hypot(x2 - sx, y2 - sy) for sx, sy in seeds]), 0)
    out = []
    for i in range(n):
        lab, _ = ndimage.label((near == i) & a)
        own = lab == 1 + np.argmax(np.bincount(lab.ravel(), minlength=2)[1:])
        m = ndimage.gaussian_filter(ndimage.binary_dilation(own, iterations=2).astype(float), .8) * (near == i)
        q = p.copy()
        far = ndimage.distance_transform_edt(~(~own & a))
        line = np.clip(LINE - far + .5, 0, 1)[..., None]
        q[..., :3] = q[..., :3] * (1 - line) + PLUM * line * q[..., 3:4] / 255
        q *= m[..., None]
        box = np.argwhere(q[..., 3] > 6)
        if own.sum() < .07 * a.sum():
            continue
        lo, hi = box.min(0), box.max(0) + 1
        out.append((q[lo[0]:hi[0], lo[1]:hi[1]], ((lo[1] + hi[1]) / 2 - w / 2, (lo[0] + hi[0]) / 2 - h / 2)))
    return out


def main(only):
    OUT.mkdir(parents=True, exist_ok=True)
    rows, shown = {}, []
    for name, t in THINGS.items():
        if only and name not in only:
            continue
        p, scale, middle = cut(t)
        p = sized(p, scale)
        parts = [(rimmed(p), (0, 0))] + ([(rimmed(q), off) for q, off in pieces(p, t['breaks'], t['seed'])] if t['breaks'] else [])
        # The thing, and under it what it breaks into, in a row.
        W = max(parts[0][0].shape[1], sum(q.shape[1] + 2 for q, _ in parts[1:]))
        H = parts[0][0].shape[0] + (2 + max(q.shape[0] for q, _ in parts[1:]) if len(parts) > 1 else 0)
        sheet = np.zeros((H, W, 4), 'uint8')
        at, x = [], 0
        for i, (q, off) in enumerate(parts):
            y0, x0 = (0, 0) if i == 0 else (parts[0][0].shape[0] + 2, x)
            sheet[y0:y0 + q.shape[0], x0:x0 + q.shape[1]] = q
            at.append(dict(at=[x0, y0, q.shape[1], q.shape[0]], off=[round(off[0], 1), round(off[1], 1)]))
            x += q.shape[1] + 2 if i else 0
        file = OUT / f'{name}.webp'
        Image.fromarray(sheet).save(file, quality=84, method=6)
        own = lambda q: None if q is None else [round((q[0] - middle[0]) * scale, 1), round((q[1] - middle[1]) * scale, 1)]
        rows[name] = dict(whole=at[0]['at'], bits=at[1:], reach=t['reach'], front=t['front'], hits=own(t['hits']) or [0, 0], pivot=own(t['pivot']))
        shown.append((name, Image.fromarray(sheet)))
        print(f'{name:14} {W}x{H} {file.stat().st_size / 1024:.1f} KB x{scale:.2f}')
    cell, cols = 350, 8
    n = math.ceil(len(shown) / cols)
    tall = 330
    look = Image.new('RGB', (cell * cols, tall * n))
    d = ImageDraw.Draw(look)
    for i, (name, im) in enumerate(shown):
        x, y = i % cols * cell, i // cols * tall
        d.rectangle((x, y, x + cell // 2, y + tall), fill=(44, 34, 62))
        d.rectangle((x + cell // 2, y, x + cell, y + tall), fill=(238, 196, 150))
        k = min(1, 340 / im.width, 316 / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        look.paste(im, (x + (cell - im.width) // 2, y + 12), im)
        d.text((x + 3, y), name, fill=(255, 255, 255))
    look.save(Path(tempfile.gettempdir()) / 'flies-cuts.png')
    if not only:
        CODE.write_text(HEAD + ''.join(f'  {name}: {json.dumps(row)},\n' for name, row in rows.items()) + '};\n')


HEAD = '''// Written by art/flies.py, not by hand: each thing that is thrown at a foe, cut out of the finals (final/night-line/flies/).
// All px are of the written picture, and every point is from the middle of the whole thing.
export interface FlyCut {
  /** Where the whole thing lies in its picture: x, y, w, h; and the pieces it falls into, each with its middle. */
  readonly whole: readonly number[];
  readonly bits: readonly { readonly at: readonly number[]; readonly off: readonly number[] }[];
  /** Its longer side on the page at a blow of the middle size, at the stage's scale of one, px. */
  readonly reach: number;
  /** The way its front looks in the painting, degrees from the right round by the foot; null where it has no front. */
  readonly front: number | null;
  /** What of it meets the foe, and what it turns about. */
  readonly hits: readonly number[];
  readonly pivot: readonly number[] | null;
}

export const FLY_CUTS: Readonly<Record<string, FlyCut>> = {
'''


if __name__ == '__main__':
    main(sys.argv[1:])
