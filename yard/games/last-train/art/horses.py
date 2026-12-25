"""Cut a painted horse into a body and four legs that can gallop (client/rail/horse.ts bends them), and the pale rim that
lies under each piece. Every line is where the painter put it: a piece at rest covers its own pixels exactly. Where
a leg hid the body, or the body a leg, the paint about it is carried on and its outline drawn in."""
from pathlib import Path
import json
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, maximum_filter
from PIL import Image, ImageDraw

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / 'art-runs/yard-last-train/final/night-line'
SS = 4
RIM = 5.4  # px of the drawing: the shell's own keyline (actors.ts OUTLINE_PX) at the size the two are drawn


def painting(key):
    return np.asarray(Image.open(ART / f'char.{key}.idle.webp').convert('RGBA')).astype(float) / 255


def curve(points, closed=False, n=10):
    """A smooth line through the points."""
    p = [np.array(q, float) for q in points]
    m = len(p)
    at = (lambda i: p[i % m]) if closed else (lambda i: p[min(max(i, 0), m - 1)])
    out = []
    for i in range(m if closed else m - 1):
        a, b, c, d = at(i - 1), at(i), at(i + 1), at(i + 2)
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(tuple(.5 * (2*b + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (3*b-a-3*c+d)*t**3)))
    return out if closed else out + [tuple(p[-1])]


class Cutter:
    def __init__(self, key, ink):
        self.im = painting(key)
        self.h, self.w = self.im.shape[:2]
        self.ink = ink
        self.pieces = {}

    def _drawn(self, draw):
        m = Image.new('L', (self.w * SS, self.h * SS), 0)
        draw(ImageDraw.Draw(m))
        return np.asarray(m.resize((self.w, self.h), Image.LANCZOS)).astype(float) / 255

    def inside(self, poly):
        return self._drawn(lambda d: d.polygon([(x*SS, y*SS) for x, y in poly], fill=255))

    def line(self, points, width):
        pts = [(x*SS, y*SS) for x, y in points]
        r = width * SS / 2

        def draw(d):
            d.line(pts, fill=255, width=int(width * SS), joint='curve')
            for x, y in pts:
                d.ellipse([x-r, y-r, x+r, y+r], fill=255)
        return self._drawn(draw)

    def cut(self, mask):
        o = self.im.copy()
        o[..., 3] *= mask
        return o


def over(dst, rgb, a):
    a = np.clip(a, 0, 1)[..., None]
    A = dst[..., 3:4]
    out = a + A * (1 - a)
    return np.concatenate([(rgb * a + dst[..., :3] * A * (1 - a)) / np.maximum(out, 1e-6), out], -1)


def behind(dst, back):
    a = dst[..., 3:4]
    A = back[..., 3:4]
    out = a + A * (1 - a)
    return np.concatenate([(dst[..., :3] * a + back[..., :3] * A * (1 - a)) / np.maximum(out, 1e-6), out], -1)


def flat(rgb):
    return np.array(rgb, float) / 255


def hidden_end(c, leg, poly, rgb, lines, width):
    """A leg's upper end, behind the body: filled, with its two edges drawn on."""
    base = over(np.zeros_like(leg), rgb, c.inside(poly))
    for l in lines:
        base = over(base, c.ink, c.line(l, width))
    return behind(leg, base)


def devil():
    """The Devil's horse. Its near thigh goes up under the tails of his coat, which are drawn once more over it."""
    c = Cutter('devil', flat((37, 20, 40)))
    fur = flat((57, 52, 70))
    top = curve([(455, 805), (475, 790), (495, 774), (515, 763), (534, 753), (554, 745), (573, 739)])
    cap = curve([(573, 739), (594, 744), (604, 768), (605, 785), (600, 808), (586, 824)])
    between = [(436, 808), (396, 813), (366, 833), (337, 872), (297, 914), (263, 950), (230, 974), (203, 993)]
    near_fore = c.inside(top + cap + [(554, 834), (515, 852), (475, 862), (436, 877), (396, 907), (337, 971), (302, 1023), (199, 1029)] + between[::-1])
    far_fore = c.inside([(159, 982), (158, 724), (356, 734), (476, 738)] + curve([(476, 740), (485, 755), (500, 770)]) + [(495, 774), (475, 790), (455, 805)] + between)
    coat = c.inside(curve([(890, 588), (900, 594), (920, 606), (940, 619), (960, 631), (980, 643), (1000, 652), (1020, 660), (1040, 666), (1060, 670), (1073, 671.5), (1097, 672.5)]) + [(1115, 672), (1115, 600), (890, 560)])
    near_hind = (1 - coat) * c.inside(
        curve([(886, 754), (910, 753), (930, 758), (945, 766), (960, 777), (972, 789), (982, 802), (995, 813), (1009, 822), (1029, 828), (1049, 829), (1079, 830)])
        + [(1108, 833), (1138, 832), (1163, 841), (1192, 866), (1227, 895), (1267, 930), (1316, 941), (1448, 940), (1448, 850), (1217, 747), (1148, 762), (1116, 744), (1111, 672), (1070, 634), (1029, 604), (950, 589), (905, 604), (925, 703), (910, 738)])
    far_hind = c.inside(curve([(863, 785), (891, 776), (910, 771), (940, 770), (955, 774)])
                        + curve([(960, 778), (972, 790), (982, 803), (995, 814), (1009, 823), (1029, 829), (1049, 830), (1079, 832)])
                        + [(1108, 834), (1138, 833), (1163, 842), (1192, 867), (1227, 896), (1267, 931), (1316, 942), (1366, 959), (1366, 1025), (1148, 1025), (911, 891), (856, 802)])

    # The body: the legs off, and its own line closed where they were.
    body = c.im.copy()
    body[..., 3] *= 1 - np.maximum(far_fore, far_hind)
    chest = curve([(476, 740), (485, 755), (500, 770), (525, 795), (554, 813), (588, 824)])
    in_chest = c.inside(chest + [(614, 826), (614, 733), (554, 724), (495, 724)])
    body[..., 3] *= 1 - near_fore * (1 - in_chest)
    bare = near_fore * in_chest * c.inside([(455, 724), (560, 724), (576, 763), (588, 832), (455, 833)])
    body = over(body, fur, gaussian_filter(bare, 4) * 1.6 - .3)
    body = over(body, c.ink, c.line(chest, 5))
    rump = curve([(867, 785), (905, 796), (955, 810), (1009, 815), (1054, 802), (1084, 772), (1096, 737), (1098, 708)])
    in_rump = c.inside(rump + [(1113, 703), (1113, 564), (880, 565), (851, 763)])
    body[..., 3] *= 1 - near_hind * (1 - in_rump)
    body = over(body, fur, in_rump * c.inside([(863, 785), (891, 774), (910, 769), (940, 762), (960, 774), (990, 807), (1024, 826), (1059, 825), (1059, 861), (851, 862)]))
    body = over(body, c.ink, c.line(rump, 5))
    # The thread left of a line that two legs shared.
    shared = maximum_filter(np.maximum.reduce([far_fore, far_hind, near_fore, near_hind]), 7) > 0
    y, x = np.mgrid[0:c.h, 0:c.w]
    body[..., 3] *= 1 - shared * (((x < 475) & (y > 740)) | ((x > 850) & (y > 819)))

    c.pieces = {
        'body': body,
        'farFore': hidden_end(c, c.cut(far_fore), curve([(470, 744), (515, 724), (560, 743), (560, 793), (525, 823), (485, 818), (452, 804)], True), fur,
                              [curve([(474, 742), (515, 727), (544, 729)]), curve([(453, 804), (485, 818), (520, 823), (544, 813)])], 5),
        'farHind': hidden_end(c, c.cut(far_hind), curve([(871, 787), (900, 753), (950, 728), (1009, 738), (1039, 782), (1057, 833), (1009, 851), (950, 842)], True), fur,
                              [curve([(1053, 831), (1034, 802), (1019, 762)])], 5),
        'nearFore': c.cut(near_fore),
        'nearHind': c.cut(near_hind),
        'coat': c.cut(coat),
    }
    return c


def rim(piece):
    """The piece's outline grown by RIM, at half its size: white, for the client to colour."""
    a = piece[..., 3]
    far = distance_transform_edt(a < .5)
    m = np.clip(RIM + .5 - far, 0, 1)
    im = Image.fromarray((m * 255).astype('uint8')).resize((piece.shape[1] // 2, piece.shape[0] // 2), Image.LANCZOS)
    g = np.asarray(im)
    return np.dstack([np.full_like(g, 255)] * 3 + [g])


def save():
    width = 2048
    items = []
    for name, c in (('devil', devil()),):
        for part, piece in c.pieces.items():
            pad = np.pad(piece, ((12, 12), (12, 12), (0, 0)))
            for kind, im, k in (('paint', (np.clip(pad, 0, 1) * 255 + .5).astype('uint8'), 1), ('rim', rim(pad), 2)):
                ys, xs = np.where(im[..., 3] > 1)
                x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
                # Where it lies in the drawing, and how many px of the drawing one of its own is.
                items.append((name, part, kind, Image.fromarray(im[y0:y1, x0:x1]), [int(x0 * k - 12), int(y0 * k - 12), k]))
    items.sort(key=lambda i: -i[3].height)
    sheet = Image.new('RGBA', (width, 4096))
    cuts = {}
    x = y = row = 0
    for name, part, kind, im, lies in items:
        if x + im.width + 4 > width:
            x, y, row = 0, y + row + 4, 0
        sheet.paste(im, (x + 2, y + 2))
        cuts.setdefault(name, {}).setdefault(part, {})[kind] = [x + 2, y + 2, im.width, im.height] + lies
        x += im.width + 4
        row = max(row, im.height)
    to = ART / 'gear/horses.webp'
    to.unlink(missing_ok=True)  # never written over: another checkout may share it by a link
    sheet.crop((0, 0, width, y + row + 4)).save(to, quality=92, method=6, exact=False)
    code = '// Generated by art/horses.py: each piece of a painted horse in the sheet (x, y, width, height), where it lies in the\n'
    code += '// drawing, and how many px of the drawing one of its own is; its paint and its pale rim.\n'
    code += 'type Cut = readonly [number, number, number, number, number, number, number];\n'
    code += 'export const HORSES: Readonly<Record<string, Readonly<Record<string, { readonly paint: Cut; readonly rim: Cut }>>>> = {\n'
    for name, parts in cuts.items():
        code += f'  {name}: {{\n'
        for part, two in parts.items():
            code += f'    {part}: {{ paint: {json.dumps(two["paint"])}, rim: {json.dumps(two["rim"])} }},\n'
        code += '  },\n'
    code += '};\n'
    (GAME / 'client/rail/horse-cuts.ts').write_text(code)


if __name__ == '__main__':
    save()
