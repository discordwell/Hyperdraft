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


def half(cx, cy, start):
    """A wheel whose foot is hidden: the half turn from `start` on is seen, and is the other half too."""
    def fn(a):
        ang, _ = angles(a, cx, cy)
        hid = (ang - start) % 360 >= 180
        out = a.copy()
        out[hid] = turned(a, cx, cy, 180)[hid]
        return out
    return fn


def foot(cx, cy, floor):
    """A wheel whose foot stands in something: from `floor` down it is its own head, upside down."""
    def fn(a):
        out = a.copy()
        out[floor:] = turned(a, cx, cy, 180)[floor:]
        return out
    return fn


def sector(cx, cy, a0, a1):
    """A ring with something before a part of it: that part is what lies across from it."""
    def fn(a):
        ang, _ = angles(a, cx, cy)
        hid = (ang > a0) & (ang < a1)
        out = a.copy()
        out[hid] = turned(a, cx, cy, 180)[hid]
        return out
    return fn


def saw(a):
    """The ratchet's wheel behind its stand: three teeth are free of the pawl and of the hands on it; they go round five times."""
    a = np.pad(a, ((0, 40), (0, 0), (0, 0)), mode='edge')
    cx, cy, rim = 640, 346, 214
    ang, far = angles(a, cx, cy)
    first, span, times = 262, 78.0, 5
    want = first + ((ang - first) % (360 / times)) * span / (360 / times)
    r = np.radians(want)
    y, x = cy + far * np.sin(r), cx + far * np.cos(r)
    ring = np.stack([ndimage.map_coordinates(a[..., c], [y, x], order=1, mode='nearest') for c in range(4)], -1)
    out = half(cx, cy, 158)(a)
    out[far > rim] = ring[far > rim]
    return out


def hammer(a):
    """The steam hammer's rod, as long as it is behind its frame."""
    out = a.copy()
    out[30:131] = a[112:121].mean(0)
    out[30:131, :440] = 0
    out[30:131, 491:] = 0
    return out


def shovel(a):
    """The last shovel of the rack, without the rail before it."""
    out = a.copy()
    out[148:186] = a[136:148][np.arange(38) % 12]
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
    'daisy': thing('char.player.attack', '0,345 0,280 50,180 110,170 190,150 290,100 345,100 420,110 566,118 478,146 548,170 448,201 512,232 418,258 462,288 398,316 396,336 372,353 352,345 320,353 298,349 270,334 245,320 221,306 200,312 150,330 60,350', long=340, reach=215, front=180, hits='78,240'),
    'ram_head': thing('char.car_headbutt.idle', '125,-5 325,-5 330,72 414,74 402,92 416,108 398,124 412,142 396,158 404,176 386,190 352,193 318,199 300,197 285,204 255,209 225,210 195,206 170,194 150,173 134,150 125,110', long=300, reach=170, front=180, hits='140,125'),
    'branding_iron': thing('char.car_branding_iron.idle', '95,5 330,5 350,75 466,92 460,146 350,136 345,150 318,146 300,190 262,217 160,217 105,176', long=310, reach=185, front=180, hits='212,115'),
    'gates': thing('char.car_bull_bar.attack', '86,50 150,45 215,10 240,5 300,30 360,40 392,68 381,84 371,108 392,120 388,134 408,132 410,166 400,172 404,190 422,186 428,226 408,236 330,241 165,236 143,150 132,100 175,96 140,88 88,76', long=310, reach=165, front=180, hits='130,120'),
    'prod': thing('char.car_cattle_prod.attack', '25,30 130,-5 240,-5 300,30 410,50 398,132 300,128 240,172 130,172 30,160', long=330, reach=190, front=180, hits='95,100'),
    'chip': thing('char.car_cow_chips.idle', soft('153,156 162,142 195,134 250,130 305,133 340,142 347,154 340,165 316,171 285,170 250,174 215,172 185,176 163,169'), long=190, reach=78),
    'fist': thing('char.car_cowhand.attack', '197,56 212,40 245,34 290,15 345,12 412,8 462,48 456,66 400,70 397,80 399,186 385,192 335,190 300,197 220,200 203,190 205,160 199,150 202,128 196,118 198,98 192,85', long=300, reach=140, front=180, hits='200,118'),
    'pie': thing('char.car_cow_pie.idle', '310,230 400,165 560,120 625,115 640,165 790,210 845,240 838,264 806,282 790,300 768,320 735,328 690,331 430,329 400,323 375,310 358,290 345,276 312,266', long=300, reach=140, front=270, hits='575,190'),
    'crate': thing('char.car_full_freight.idle', '500,168 530,165 535,173 690,173 695,166 728,166 732,252 500,253', long=250, breaks=4, seed=3, reach=150, front=90),
    'barrel': thing('char.car_full_freight.idle', soft('510,130 516,108 535,96 575,90 620,87 665,87 692,94 704,112 708,132 704,152 692,168 665,174 600,175 545,172 523,162 513,146'), long=220, breaks=4, seed=8, reach=130),
    'hind_legs': thing('card.get_off_my_train', '702,172 730,171 748,157 768,157 800,167 850,171 862,163 874,171 892,177 909,190 917,205 913,212 926,222 931,240 926,256 905,259 880,253 800,239 760,237 720,251 702,255', long=300, reach=190, front=0, hits='925,228'),
    'iron_legs': thing('char.car_get_off_my_train.attack', '582,60 650,68 690,74 860,66 885,40 905,25 950,25 957,60 955,120 952,160 955,200 945,214 905,212 880,192 862,190 690,190 650,192 582,188', long=330, reach=200, front=0, hits='950,120'),
    'foreleg': thing('card.hot_hooves', soft('592,392 624,388 652,392 646,408 638,424 632,445 628,465 624,480 619,495 621,510 612,521 590,525 565,523 546,520 550,508 562,494 573,478 581,464 588,448 592,430 594,410', 4), long=230, reach=150, front=90, hits='585,520'),
    'can': thing('char.car_milk_run.attack', '0,30 60,-2 140,0 240,4 270,-2 325,2 322,60 311,82 318,100 318,156 240,154 130,126 60,118 0,90', long=300, reach=140, front=180, hits='10,55'),
    'door': thing('char.car_moving_violation.idle', '416,37 607,37 607,209 416,209', long=250, eats=2, reach=120, front=0, pivot='418,120'),
    'sack': thing('char.car_on_the_fly.idle', '140,66 160,62 185,61 207,64 208,78 197,92 201,102 215,113 230,138 233,165 226,186 207,200 170,206 138,202 120,190 110,168 112,145 126,120 150,102 146,90 150,82', long=230, reach=110),
    'powder': thing('char.car_powder_car.idle', disc(472, 248, 73), '455,192 452,165 478,143 510,138 545,158 572,190 602,213 642,216 640,240 590,240 558,216 535,182 510,167 494,174 496,192', long=230, breaks=5, seed=5, reach=130, hits='472,248', pivot='472,248'),
    'saw': thing('card.ratchet', disc(640, 346, 330), long=250, make=saw, eats=90, ground=lambda c: (c[..., 0] - c[..., 1] > 22) & (c @ np.array([.3, .59, .11]) > 40), reach=125),
    'teeth_up': thing('char.car_ratchet.idle', disc(650, 148, 34), '234,104 234,40 268,4 380,-5 520,22 640,76 676,118 672,130 615,140 588,142 560,146 480,132 380,114 300,107', long=300, reach=165, front=180, hits='400,146', pivot='650,148'),
    'teeth_down': thing('char.car_ratchet.idle', disc(650, 148, 32), '215,176 238,166 250,148 590,143 618,150 640,165 680,160 672,200 640,224 560,242 450,250 330,250 275,241 245,232 215,238', long=300, reach=165, front=180, hits='400,146', pivot='650,148'),
    'rivet': thing('char.car_rivet_gun.attack', '562,3 608,3 610,26 599,29 597,52 573,52 571,29 560,26', long=76, reach=30, front=270, hits='585,8'),
    'slag': thing('card.slag_shot', soft('160,365 190,335 203,315 205,260 220,225 250,205 295,200 310,185 355,165 370,160 420,175 440,190 447,205 470,215 500,213 530,228 550,250 560,275 585,295 600,330 612,350 598,395 590,410 588,440 580,470 560,500 545,530 520,548 490,553 455,550 430,555 400,562 345,574 305,569 270,548 250,525 215,500 200,480 195,450 170,430 155,375', 3), long=240, breaks=3, seed=2, reach=120, front=90),
    'steam_hammer': thing('char.car_steam_hammer.idle', '437,34 493,34 494,130 510,140 522,152 527,197 515,201 412,201 403,192 407,152 420,138 436,130', long=300, make=hammer, reach=185, front=90, hits='465,198', pivot='465,34'),
    'trip_hammer': thing('char.car_trip_hammer.attack', '180,100 192,58 258,53 264,90 270,99 290,101 512,96 512,136 292,162 270,166 270,178 178,180 176,150', long=320, reach=210, front=90, hits='227,178', pivot='512,115'),
    'flame': thing('char.car_well_done.attack', '235,160 300,80 400,30 480,30 560,50 640,95 662,125 686,150 698,170 664,162 634,170 594,160 556,172 516,158 468,172 428,160 384,172 330,165', long=310, line=np.array([30., 80, 170]), reach=170, front=180, hits='275,150'),
    'rake': thing('char.car_clinkers_rake.idle', '184,108 205,106 372,128 520,100 522,138 380,165 377,178 366,228 358,228 348,176 332,173 319,228 311,228 298,168 283,165 270,228 262,228 249,160 236,157 222,228 214,228 200,150 184,150', long=310, eats=1, reach=200, front=90, hits='290,226', pivot='520,120'),
    'log': thing('char.car_kindling.attack', '772,118 790,104 990,8 1005,0 1024,8 1050,65 1048,84 1034,95 803,201 780,209 776,200 794,184 772,180 792,165 768,160 790,150 768,140 788,132', long=310, make=log, breaks=2, seed=4, reach=165),
    'pot': thing('char.car_chuck_wagon.idle', '861,158 867,148 878,145 884,142 886,135 905,127 922,121 926,111 935,105 965,105 974,113 976,121 1000,127 1015,137 1019,146 1029,146 1036,157 1031,169 1019,175 1016,218 886,218 885,176 870,169', long=240, reach=125),
    'barb': thing('char.car_barbed_wire.idle', '506,101 514,125 521,130 551,139 520,149 514,153 504,175 495,153 488,148 459,140 489,130 497,124', long=110, eats=0, reach=34),
    'buffalo': thing('card.buffalo_gun', '543,25 545,10 558,4 576,10 580,28 612,45 630,75 638,104 652,103 663,97 661,80 651,60 659,56 677,70 689,95 687,120 671,143 651,155 668,168 672,186 660,204 640,204 620,232 592,262 560,287 520,306 490,309 465,292 440,257 426,222 420,192 396,202 386,190 393,170 401,158 424,148 409,132 400,106 403,82 425,58 441,50 448,54 436,72 428,90 434,106 446,96 456,86 466,63 490,40 520,26', long=250, reach=125, front=180),
    'feather': thing('char.car_buffalo_wings.attack', '-5,80 60,85 122,120 125,145 60,146 -5,110', long=170, reach=66, front=20, hits='122,142'),
    'cow_ball': thing('char.car_cow_tipping.idle', '345,60 410,-5 510,-5 575,45 570,78 605,130 616,180 612,222 560,226 400,226 360,223 346,180 366,130 400,100 345,75', long=250, reach=130, front=90),
    'spikes': thing('card.crankshaft', '141,160 160,150 200,142 530,87 548,90 604,125 669,190 677,330 675,540 645,580 565,611 100,611 87,595 95,540', long=290, eats=12, reach=130, front=180, hits='112,380'),
    'boot': thing('char.car_crankshaft.attack', '110,140 111,105 180,95 240,20 300,12 378,60 370,95 330,130 352,160 342,184 312,180 298,187 285,194 230,199 180,182 110,155', long=280, reach=145, front=180, hits='112,140', pivot='320,30'),
    'flywheel': thing('char.car_flywheel.idle', disc(291, 140, 138), long=260, make=half(290.5, 139.5, 172), reach=130),
    'grindstone': thing('char.car_friction.idle', disc(538.3, 130.4, 129), long=250, make=foot(538.3, 130.4, 199), reach=118),
    'pan': thing('char.car_kitchen_car.idle', disc(590, 145, 112), '640,66 690,28 755,-3 798,0 800,32 772,54 702,88 688,102 655,100', long=310, reach=165, hits='590,146', pivot='782,14'),
    'lifebuoy': thing('char.car_nobody_left_behind.attack', disc(194, 115, 61), long=200, make=sector(194, 115, 195, 262), reach=105),
    'axle': thing('card.scrap_heap', soft('474,175 478,140 490,115 520,95 555,90 580,97 610,120 632,155 645,147 720,119 798,93 807,55 815,30 840,12 875,8 905,18 930,45 948,80 952,120 945,160 925,185 905,192 875,185 850,165 835,145 826,128 740,160 657,190 661,230 658,280 645,315 610,335 580,340 555,325 520,285 490,235', 4), long=330, reach=180),
    'hoof_a': thing('card.stampede', soft('640,215 665,213 695,225 716,250 719,275 710,300 717,330 736,370 739,400 727,425 705,438 660,441 630,431 605,416 595,390 604,360 611,325 617,300 611,270 617,240', 5), long=210, reach=110, front=90, hits='665,432'),
    'hoof_b': thing('card.stampede', soft('855,258 880,262 900,275 913,300 913,325 907,350 921,380 924,410 921,440 905,466 870,473 835,466 805,451 797,425 804,395 819,350 821,320 824,290 834,268', 5), long=190, reach=100, front=90, hits='860,466'),
    'punch_up': thing('char.car_ticket_punch.idle', disc(507, 134, 65), '291,97 296,72 330,62 370,62 420,71 462,88 475,100 450,137 400,120 352,115 350,140 345,144 317,144 314,115 297,110', long=270, reach=170, front=180, hits='330,142', pivot='507,134'),
    'punch_down': thing('char.car_ticket_punch.idle', '290,195 294,177 330,171 375,167 410,157 448,146 456,165 432,196 400,204 350,208 310,208 294,205', long=160, reach=101, front=180, hits='330,175', pivot='507,134'),
    'safe': thing('char.car_train_robbery.idle', '265,210 270,150 360,120 420,60 520,60 620,80 640,150 575,185 570,215 640,200 640,290 570,275 568,315 578,333 530,333 526,322 490,322 460,338 446,341 430,337 400,322 358,322 354,333 322,333 330,314 318,220 280,217', long=280, reach=140, front=90, hits='450,332'),
    'safe_open': thing('char.car_train_robbery.attack', '55,240 90,205 150,205 165,170 230,165 246,150 350,140 385,118 590,118 600,150 598,322 588,335 535,335 532,325 398,325 395,335 338,335 338,312 250,308 240,300 170,320 125,320 110,260', long=330, reach=165, front=90, hits='450,332'),
    'hat': thing('char.car_train_robbery.attack', '225,100 300,60 340,-5 440,-5 560,5 566,60 500,113 370,122 240,152 224,142', long=220, reach=100),
    'note': thing('char.car_train_robbery.attack', '601,190 640,180 690,195 660,235 601,248', long=90, reach=34),
    'ball': thing('char.car_wrecking_crane.idle', disc(228, 183, 56), '204,125 212,108 214,72 241,72 242,108 250,125 246,140 208,140', long=230, reach=150, front=90, hits='228,183', pivot='228,74'),
    'stone_head': thing('char.car_cowlossus.idle', '280,100 440,0 600,-5 605,190 585,205 588,221 384,221 384,195 280,195', long=280, breaks=4, seed=6, reach=150, front=90, hits='485,218'),
    'ghost': thing('char.car_ghost_car.idle', '160,212 188,216 200,234 205,223 222,228 240,216 250,209 275,203 295,206 312,213 322,226 330,223 345,229 352,219 370,223 385,211 400,204 420,206 432,213 440,226 455,223 470,233 480,221 500,223 520,219 545,231 560,216 580,209 600,203 625,205 642,215 650,226 670,229 690,223 700,216 720,206 745,204 765,213 775,231 790,223 812,233 815,216 850,213 830,60 600,-5 440,-5 200,40 160,180', long=340, reach=230, front=180),
    'calf': thing('char.car_golden_calf.idle', '325,195 370,211 412,216 420,236 438,256 438,276 450,281 496,281 502,268 560,270 612,267 618,281 670,281 677,262 697,241 707,206 755,195 765,110 640,110 625,58 540,58 500,98 470,110 458,84 398,84 380,118 325,150', long=270, breaks=4, seed=7, reach=145, front=90, hits='560,275'),
    'coin': thing('char.car_golden_calf.attack', '228,-5 315,-5 315,84 234,84 228,40', long=100, reach=30),
    'mad_barrel': thing('char.car_mad_cow.idle', '270,185 280,105 300,102 400,102 420,150 480,145 770,150 784,165 788,196 802,196 802,216 789,220 784,265 768,300 745,308 360,308 338,297 328,270 324,236 285,222', long=320, reach=180, front=180, hits='290,180'),
    'front_plate': thing('card.ram', '482,374 474,330 478,205 462,200 466,170 490,130 540,103 585,98 610,75 650,58 700,54 836,54 886,58 926,75 951,98 996,103 1046,130 1070,170 1074,200 1058,205 1062,330 1054,374', long=320, make=plate, eats=10, reach=185),
    'bucket': thing('char.car_udder_destruction.attack', '810,60 822,28 920,30 922,60 912,100 918,140 860,144 812,122', long=190, reach=88),
    'stool': thing('char.car_udder_destruction.attack', '715,190 750,105 868,135 872,175 856,225 814,225 808,212 762,212 720,212', long=230, reach=105),
    'shovel': thing('char.car_youre_hired.idle', '704,125 704,60 735,25 780,25 812,60 810,126 774,126 771,206 777,212 784,221 785,231 780,240 736,240 731,231 732,221 739,212 746,206 743,126', out=['744,222 749,219 767,219 772,223 770,231 745,231'], long=310, make=shovel, eats=0, reach=180, front=270, hits='757,80', pivot='757,236'),
    'bomb': thing('char.car_meltdown.idle', '375,162 385,120 420,75 462,60 462,40 482,42 490,8 530,-3 590,10 588,34 540,28 522,42 527,62 556,79 581,110 597,140 602,159 576,160 577,182 573,196 560,199 549,191 548,166 517,163 514,190 506,212 492,217 477,210 469,186 464,166 432,164 430,186 421,199 405,199 396,186 396,169', long=240, reach=120),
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
    size = (a.shape[1], a.shape[0])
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
    return p, scale, middle, size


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
        p, scale, middle, size = cut(t)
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
        lies = None if t['final'].startswith('card.') or 'player' in t['final'] else [round(middle[0] / size[0] - .5, 3), round(1 - middle[1] / size[1], 3)]
        own = lambda q: None if q is None else [round((q[0] - middle[0]) * scale, 1), round((q[1] - middle[1]) * scale, 1)]
        rows[name] = dict(whole=at[0]['at'], bits=at[1:], reach=t['reach'], front=t['front'], hits=own(t['hits']) or [0, 0], pivot=own(t['pivot']), lies=lies)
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
  /** Where it lies on its carriage: from the middle of its painting in widths, up from its foot in heights. Null where it is no carriage's. */
  readonly lies: readonly number[] | null;
}

export const FLY_CUTS: Readonly<Record<string, FlyCut>> = {
'''


if __name__ == '__main__':
    main(sys.argv[1:])
