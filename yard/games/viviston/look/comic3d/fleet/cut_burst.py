# What a hull bursts and tears into, from the painted sheets into the places of the old pictures, twice as fine. python3 cut_burst.py BURST.png TORN.png ART ; it needs snatcher-ink.webp in ART
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pieces import *; from scipy import ndimage as nd
BURST, TORN, ART = sys.argv[1:4]; K = 2


def islands(im, least=400):
    a = np.asarray(im); l, _ = nd.label(a[..., 3] > 60); s = np.bincount(l.ravel()); out = []
    for i, (y, x) in enumerate(nd.find_objects(l), 1):
        if s[i] > least: b = a.copy(); b[..., 3] = np.where(nd.binary_dilation(l == i, iterations=2), a[..., 3], 0); b = Image.fromarray(b, 'RGBA'); out.append(b.crop(box(b)))
    return out


def lay(size, pieces):
    """each piece evenly scaled into its box, by its height if that is what counts there, else as large as it may be"""
    o = Image.new('RGBA', (size[0]*K, size[1]*K), (0, 0, 0, 0))
    for im, (x0, y0, x1, y1), by in pieces: k = ((y1-y0)/im.height if by == 'high' else min((x1-x0)/im.width, (y1-y0)/im.height))*K; c = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); o.alpha_composite(c, (max(0, round((x0+x1)/2*K-c.width/2)), max(0, round((y0+y1)/2*K-c.height/2))))
    return o


[one] = islands(load(BURST)); save(lay((480, 310), [(one, (2, 2, 477, 307), 'in')]), 'burst.ink', ART)
P = islands(load(TORN)); stern, bow = P[0], P[1]; save(lay((579, 442), [(bow, (3, 5, 165, 169), 'in'), (stern, (177, 4, 338, 160), 'in'), (P[2], (2, 179, 274, 301), 'in'), (P[3], (283, 179, 573, 297), 'in'), (P[4], (3, 311, 283, 435), 'in')]), 'torn.ink', ART)


def lined(im, wide=5, dark=(38, 33, 44)):
    """a piece cut out of the middle of a drawing gets the pen line it lacks round its cut edge"""
    im = np.pad(np.asarray(im), ((wide*2, wide*2), (wide*2, wide*2), (0, 0))); m = im[..., 3] > 110; r = np.hypot(*np.mgrid[-wide:wide+1, -wide:wide+1]) <= wide; ring = nd.gaussian_filter(nd.binary_dilation(m, r).astype(float), .8); o = np.zeros_like(im); o[..., :3] = dark; o[..., 3] = (ring*255).astype(np.uint8)
    o = Image.fromarray(o, 'RGBA'); o.alpha_composite(Image.fromarray(im, 'RGBA')); return o


def piece(im, line, turn=0, wide=5): c = keep(im, line).rotate(turn, expand=True, resample=Image.BICUBIC); return lined(c.crop(box(c)), wide)


# What flies about: eight pieces in the places of splinters.webp (the first four are all that comes off while she only grips it; the seventh is an engine)
B = load(BURST); SHIP = load(f'{ART}/snatcher-ink.webp')
red = [(105, 824), (335, 620), (470, 580), (560, 534), (590, 537), (748, 540), (680, 585), (560, 640), (420, 725), (366, 780), (300, 774), (200, 795)]
iron = [(1232, 8), (985, 85), (940, 130), (825, 190), (800, 250), (770, 310), (700, 350), (640, 372), (760, 382), (850, 345), (920, 245), (1035, 182), (1085, 160), (1130, 95)]
cream = [(50, 256), (380, 247), (440, 290), (560, 378), (560, 390), (500, 362), (440, 350), (300, 320)]
sage = [(314, 937), (430, 790), (560, 680), (650, 660), (900, 622), (1010, 575), (1190, 567), (1284, 588), (1150, 600), (1000, 650), (915, 722), (760, 712), (620, 745), (500, 830)]
slab = [(905, 522), (1100, 398), (1230, 345), (1372, 318), (1510, 300), (1558, 366), (1606, 436), (1440, 640), (1362, 720), (1306, 650), (1294, 560), (1190, 554), (1040, 554)]
bell = [(874, 74), (1000, 42), (1060, 38), (1100, 6), (1132, 10), (1168, 70), (1170, 150), (1147, 214), (1060, 207), (905, 237), (882, 190)]
R = lambda x, y, w, h: (x+1, y+1, x+w-1, y+h-1)
save(lay((532, 266), [(P[3], R(9, 41, 134, 78), 'in'), (piece(B, iron, 0, 6), R(140, 28, 116, 95), 'in'), (piece(B, red, 0, 6), R(269, 30, 125, 94), 'in'), (piece(B, slab, 0, 7), R(399, 39, 123, 82), 'in'), (piece(B, cream, 12, 6), R(23, 152, 192, 45), 'in'), (piece(B, sage, -20, 8), R(23, 199, 193, 44), 'in'), (piece(SHIP, bell, -10, 3), R(261, 163, 100, 71), 'in'), (P[2], R(381, 154, 140, 87), 'in')]), 'splinters.ink', ART)
