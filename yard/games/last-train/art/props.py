"""The big things that go by on the open ground, each cut from a painted final: boulders and canyon rock out of the story's
panels in the tones of the act's own painted stones, and a driving wheel lost by some other train. land.py packs them."""
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image, ImageDraw

SS = 4


def drawn(size, draw):
    m = Image.new('L', (size[0] * SS, size[1] * SS), 0)
    draw(ImageDraw.Draw(m))
    return np.asarray(m.resize(size, Image.LANCZOS)).astype(float) / 255


def shape(size, poly):
    return drawn(size, lambda d: d.polygon([(x*SS, y*SS) for x, y in poly], fill=255))


def edge(size, line, width):
    def draw(d):
        pts = [(x*SS, y*SS) for x, y in line]
        r = width * SS / 2
        d.line(pts, fill=255, width=int(width*SS), joint='curve')
        for x, y in pts:
            d.ellipse([x-r, y-r, x+r, y+r], fill=255)
    return drawn(size, draw)


# Dark, middle and light of each act's painted stones (its plate), and their outline.
STONE = {
    1: ((104, 86, 118), (146, 128, 154), (186, 172, 186), (112, 86, 128)),
    2: ((48, 74, 118), (72, 112, 152), (120, 170, 190), (52, 62, 116)),
    3: ((76, 62, 98), (104, 88, 134), (150, 134, 172), (74, 54, 100)),
}


def toned(rgb, act, keep=.12):
    """The drawing kept, its light and dark laid on the act's stone."""
    dark, mid, light, _ = [np.array(c, float) / 255 for c in STONE[act]]
    v = rgb @ np.array([.35, .45, .2])
    lo, m, hi = np.percentile(v, [4, 50, 97])
    a = np.clip((v - lo) / max(m - lo, 1e-3), 0, 1)[..., None]
    b = np.clip((v - m) / max(hi - m, 1e-3), 0, 1)[..., None]
    out = np.where(v[..., None] < m, dark + (mid - dark) * a, mid + (light - mid) * b)
    return out * (1 - keep) + rgb * keep


def grassed(im, seed, blades):
    """The foot lost in grass: an uneven edge of blades, not a cut."""
    h, w = im.shape[:2]
    r = np.random.default_rng(seed)
    foot = np.full(w, float(h - 3))
    for _ in range(int(w * .5)):
        x, half, up = r.uniform(0, w), r.uniform(1.5, 3.4), r.uniform(.25, 1) * blades
        lean = r.uniform(-.5, .8)
        for i in range(max(0, int(x - half)), min(w, int(x + half) + 1)):
            foot[i] = min(foot[i], h - 3 - up * (1 - abs(i - x) / (half + .5)) + lean)
    y = np.arange(h)[:, None]
    im[..., 3] *= np.clip(foot[None] - y + .5, 0, 1)
    # And in its own shade.
    im[..., :3] *= 1 - .16 * np.clip((y - (h - 26)) / 26, 0, 1)[..., None]
    return im


def rock(source, box, top, act, scale, seed, mirror=False):
    """A rock out of a panel: `top` is its painted skyline, in the panel's px; its foot is the box's."""
    x0, y0, x1, y1 = box
    im = source.crop(box).convert('RGB')
    size = (round((x1-x0) * scale), round((y1-y0) * scale))
    rgb = np.asarray(im.resize(size, Image.LANCZOS)).astype(float) / 255
    line = [((x-x0) * scale, (y-y0) * scale) for x, y in top]
    m = shape(size, line + [(line[-1][0], size[1]), (line[0][0], size[1])])
    out = np.dstack([toned(rgb, act), m])
    ink = np.array(STONE[act][3], float) / 255
    e = edge(size, line, 3.6)[..., None] * (m[..., None] > .02)
    out[..., :3] = out[..., :3] * (1 - e) + ink * e
    out[..., 3] = np.maximum(m, e[..., 0])
    if mirror:
        out = out[:, ::-1]
    return grassed(out.copy(), seed, 9)


def image(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8'))


def wheel(engine, act):
    """A driving wheel sunk to its axle, leaning, its paint gone to the weather."""
    x, y, r = 501, 416, 91
    im = engine.crop((x-r, y-r, x+r, y+r))
    d = drawn((2*r, 2*r), lambda g: g.ellipse([SS, SS, (2*r-1)*SS, (2*r-1)*SS], fill=255))
    a = np.asarray(im).astype(float) / 255
    a = a.copy()
    a[..., 3] = d
    # Turned until the rod, which runs off to the right, lies under the ground; stretched as it leans away from the eye.
    im = image(a).rotate(-26, Image.BICUBIC, expand=True)
    im = im.resize((round(im.width * 1.02), round(im.height * 1.1)), Image.LANCZOS)
    a = np.asarray(im).astype(float) / 255
    a = a[:round(im.height * .475)].copy()
    dust = np.array(STONE[act][1], float) / 255
    a[..., :3] = a[..., :3] * .52 + dust * .48
    return grassed(a, 40 + act, 12)


def props(art, act):
    """Each act's things by name, at the size they are drawn at the rail times two."""
    road = Image.open(art / 'panel.intro_road.webp').convert('RGB')
    at = lambda pts: [(760 + x / 2, 560 + y / 2) for x, y in pts]
    group = at([(150, 592), (146, 532), (178, 445), (214, 394), (240, 366), (300, 330), (390, 290), (430, 262), (510, 249), (590, 268), (660, 285), (740, 318), (776, 336), (792, 378), (806, 402), (835, 372), (870, 362), (935, 361), (985, 385), (1026, 410), (1046, 450), (1068, 490), (1180, 525), (1290, 560), (1330, 590)])
    slab = at([(352, 588), (410, 503), (480, 470), (600, 440), (735, 420), (860, 445), (960, 470), (1070, 490), (1180, 525), (1290, 560), (1330, 588)])
    out = {
        'big0': rock(road, (830, 672, 1428, 854), group, act, .92, 11 + act),
        'big1': rock(road, (934, 764, 1428, 856), slab, act, .92, 21 + act, mirror=act == 2),
        'big2': wheel(Image.open(art / 'char.engine.idle.webp').convert('RGBA'), act),
    }
    if act == 3:
        out['big3'] = butte(Image.open(art / 'panel.act3_open.webp').convert('RGB'))
    return {k: image(v) for k, v in out.items()}


def butte(panel):
    """The canyon's two walls, out of the panel's two lower corners, stood back to back: one worn butte."""
    k = 500 / 850
    right = [(1172 + x * k, 600 + y * k) for x, y in [(1010-850, 580), (1040-850, 552), (1120-850, 535), (1150-850, 476), (1240-850, 452), (1296-850, 432), (1322-850, 360), (1468-850, 322), (1492-850, 266), (1540-850, 236), (1556-850, 186), (1620-850, 156), (1700-850, 146)]]
    left = [(x * k, 600 + y * k) for x, y in [(0, 116), (60, 124), (120, 150), (180, 196), (270, 216), (332, 256), (344, 320), (400, 346), (460, 372), (490, 440), (498, 494), (552, 520), (578, 578)]]
    a = rock(panel, (1266, 676, 1672, 940), right, 3, .8, 31)
    b = rock(panel, (0, 653, 342, 925), left, 3, .8, 32)
    h = max(a.shape[0], b.shape[0])
    wide = np.zeros((h, a.shape[1] + b.shape[1] - 6, 4))
    wide[h-a.shape[0]:, :a.shape[1]] = a
    part = wide[h-b.shape[0]:, a.shape[1]-6:]
    m = np.clip(np.arange(b.shape[1]) / 6, 0, 1)[None, :, None]
    part[...] = part * (1 - m) + b * m
    return wide


def curve(points, n=8):
    p = [np.array(q, float) for q in points]
    at = lambda i: p[min(max(i, 0), len(p) - 1)]
    out = []
    for i in range(len(p) - 1):
        a, b, c, d = at(i - 1), at(i), at(i + 1), at(i + 2)
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(tuple(.5 * (2*b + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (3*b-a-3*c+d)*t**3)))
    return out + [tuple(p[-1])]


def drover(art):
    """The drover of the road down (panel.intro_road), the height of the sky: his cloak, his horse's bowed neck and its
    pale mane, the brim of his hat; from the knees down he is mist."""
    road = np.asarray(Image.open(art / 'panel.intro_road.webp').convert('RGB')).astype(float) / 255
    x0, y0, w, h = 430, 0, 640, 480
    pic = road[y0:y0+h, x0:x0+w]
    cloak = curve([(470, 236), (490, 198), (500, 185), (525, 152), (552, 130), (600, 111), (625, 89), (645, 77), (668, 69), (686, 64)])
    hat = curve([(664, 66), (640, 64), (622, 57), (640, 51), (666, 46)]) + curve([(668, 42), (672, 20), (684, 11), (702, 15), (722, 11), (732, 22), (736, 42)]) + curve([(740, 45), (766, 47), (780, 52), (766, 59), (748, 62)])
    front = curve([(752, 72), (751, 82), (735, 89), (746, 104), (757, 121), (751, 148)]) + curve([(768, 153), (778, 167), (800, 149), (835, 118), (870, 100), (908, 84), (918, 73), (936, 80), (944, 87), (970, 62), (973, 100), (986, 114), (1003, 156), (1003, 186), (1013, 214), (1022, 262), (1010, 284), (1000, 305), (984, 308), (968, 300), (956, 288), (944, 268), (934, 250), (914, 236), (906, 233), (905, 262), (915, 290), (926, 330), (930, 382), (925, 424), (916, 480)])
    poly = [(x - x0, y - y0) for x, y in cloak + hat + front + [(560, 480), (500, 470), (470, 380)]]
    m = shape((w, h), poly)
    y, x = np.mgrid[0:h, 0:w]
    # Under his arm the panel is all cattle: there he is one dark, lit a little as his cloak is.
    far = np.clip(((y - 170) + (330 - x) * .5) / 70, 0, 1)
    dark = np.array([74, 44, 104], float) / 255
    v = gaussian_filter(pic @ np.array([.3, .5, .2]), 1.2)
    # The hat smokes in the panel; here it is dark.
    v = np.where((y < 64) & (x > 180), np.minimum(v, .2), v)
    lit = np.clip((v - .24) * 1.9, -.12, .62)[..., None] * np.array([1.0, .62, .95])
    rgb = dark + lit * (1 - far[..., None]) * .75
    a = m * np.clip((h - 40 - y) / 230, 0, 1) ** 1.2 * np.clip((x - 36) / 70 + (230 - y) / 90, 0, 1)
    return np.dstack([rgb, gaussian_filter(a, .9)])


def crane(low):
    """The works' own hoist (bg.steerworks.flats, under the big light) at the height of the sky, its load hung from its
    arm: drawn over from the painted one, which is a thumb high."""
    k = 4.0
    w, h = 520, 560
    at = lambda pts: [((x - 895) * k + 10, (y - 219) * k + 6) for x, y in pts]

    def draw(d):
        def bar(a, b, wide):
            (x1, y1), (x2, y2) = at([a, b])
            r = wide * SS / 2
            d.line([(x1*SS, y1*SS), (x2*SS, y2*SS)], fill=255, width=int(wide*SS))
            for x, y in ((x1, y1), (x2, y2)):
                d.ellipse([x*SS-r, y*SS-r, x*SS+r, y*SS+r], fill=255)
        for a, b, t in [((914, 284), (909, 360), 17), ((944, 284), (951, 360), 17), ((909, 283), (950, 283), 20), ((911, 318), (947, 318), 10), ((910, 344), (949, 344), 10),
                        ((914, 290), (945, 316), 8), ((944, 290), (913, 316), 8), ((912, 321), (947, 342), 8), ((946, 321), (911, 342), 8),
                        ((920, 257), (1000, 228), 11), ((945, 280), (1000, 229), 12), ((938, 256), (944, 282), 12), ((922, 258), (922, 282), 11), ((924, 278), (938, 257), 8),
                        ((952, 246), (956, 268), 7), ((966, 241), (956, 268), 7), ((966, 241), (972, 254), 7), ((980, 236), (972, 254), 7)]:
            bar(a, b, t)
        for box in [((904, 266), (921, 285)), ((996, 226), (1002, 234))]:
            (x1, y1), (x2, y2) = at(box)
            d.rectangle([x1*SS, y1*SS, x2*SS, y2*SS], fill=255)
    m = drawn((w, h), draw)
    y = np.arange(h)[:, None]
    a = m * np.clip((h + 20 - y) / 260, 0, 1)
    return np.dstack([np.broadcast_to(np.array(low, float) / 255, (h, w, 3)), gaussian_filter(a, .8)])


def load(low):
    """What hangs from the arm: its top is where it swings from."""
    def draw(d):
        d.rectangle([57*SS, 0, 61*SS, 190*SS], fill=255)
        d.polygon([(59*SS, 166*SS), (78*SS, 196*SS), (40*SS, 196*SS)], fill=255)
        d.rounded_rectangle([4*SS, 194*SS, 114*SS, 236*SS], radius=5*SS, fill=255)
    m = drawn((120, 242), draw)
    return np.dstack([np.broadcast_to(np.array(low, float) / 255, (242, 120, 3)), gaussian_filter(m, .8)])


def giants(art, act):
    if act == 1:
        return {'giant': image(drover(art))}
    if act == 2:
        low = (38, 78, 148)
        return {'giant': image(crane(low)), 'load': image(load(low))}
    return {}
