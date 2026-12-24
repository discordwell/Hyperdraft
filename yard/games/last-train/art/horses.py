"""Cut the painted horses into a body and four legs that can gallop (client/rail/horse.ts bends them), and the pale rim
that lies under each piece. Every line is where the painter put it: a piece at rest covers its own pixels exactly. Where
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

    def paint_about(self, where, sigma):
        """The paint of `where` (a mask) carried smoothly to every pixel."""
        w = where * self.im[..., 3]
        den = gaussian_filter(w, sigma) + 1e-7
        return np.stack([gaussian_filter(self.im[..., c] * w, sigma) / den for c in range(3)], -1)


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
    """The Devil's horse, cut by the outline of the painting without its fires (`devil_rider`, one px up and left of the
    boss's own) and coloured by the boss's (`devil`)."""
    c = Cutter('devil_rider', flat((38, 24, 41)))
    fires = painting('devil')[1:c.h+1, 1:]
    own = np.zeros((c.h, fires.shape[1], 4))
    own[:, :c.w] = c.im
    c.w = own.shape[1]
    c.im = own.copy()
    solid = own[..., 3] > .98
    # The two are one drawing in two lights: each colour goes over by the light between them.
    pts = np.concatenate([own[solid][:, :3], np.ones((solid.sum(), 1))], 1)
    light = np.linalg.lstsq(pts, fires[solid][:, :3], rcond=None)[0]
    lit = lambda rgb: np.clip(np.array(rgb) @ light[:3] + light[3], 0, 1)
    c.im[..., :3] = np.where(solid[..., None], fires[..., :3], lit(own[..., :3]))
    c.ink = lit(c.ink)
    top = curve([(500, 642), (520, 627), (540, 611), (560, 600), (580, 590), (600, 582), (619, 576)])
    cap = curve([(619, 576), (640, 581), (650, 605), (651, 622), (646, 645), (632, 662)])
    between = [(480, 645), (440, 650), (410, 670), (380, 710), (340, 752), (305, 788), (272, 812), (244, 832)]
    near_fore = c.inside(top + cap + [(600, 672), (560, 690), (520, 700), (480, 715), (440, 745), (380, 810), (345, 862), (240, 866)] + between[::-1])
    far_fore = c.inside([(200, 820), (200, 560), (400, 570), (521, 574)] + curve([(521, 576), (530, 592), (545, 607)]) + [(540, 611), (520, 627), (500, 642)] + between)
    near_hind = c.inside(curve([(935, 591), (960, 590), (980, 596), (995, 604), (1010, 615), (1022, 627), (1032, 640), (1045, 651), (1060, 660), (1080, 666), (1100, 668), (1130, 669)])
                         + [(1160, 672), (1190, 671), (1215, 680), (1245, 705), (1280, 735), (1320, 770), (1370, 781), (1503, 781), (1503, 690), (1270, 585), (1200, 600), (1168, 582), (1163, 520), (1122, 470), (1080, 440), (1000, 425), (955, 440), (975, 540), (960, 575)])
    far_hind = c.inside(curve([(912, 623), (940, 614), (960, 609), (990, 608), (1005, 612)])
                        + curve([(1010, 616), (1022, 628), (1032, 641), (1045, 652), (1060, 661), (1080, 667), (1100, 669), (1130, 671)])
                        + [(1160, 673), (1190, 672), (1215, 681), (1245, 706), (1280, 736), (1320, 771), (1370, 782), (1420, 800), (1420, 866), (1200, 866), (960, 730), (905, 640)])

    # The body: the legs off, and its own line closed where they were.
    body = c.im.copy()
    body[..., 3] *= 1 - np.maximum(far_fore, far_hind)
    chest = curve([(521, 576), (530, 592), (545, 607), (570, 632), (600, 650), (634, 662)])
    in_chest = c.inside(chest + [(660, 664), (660, 570), (600, 560), (540, 560)])
    body[..., 3] *= 1 - near_fore * (1 - in_chest)
    bare = near_fore * in_chest * c.inside([(500, 560), (606, 560), (622, 600), (634, 670), (500, 670)])
    body = over(body, lit(flat((52, 45, 64))), gaussian_filter(bare, 4) * 1.6 - .3)
    body = over(body, c.ink, c.line(chest, 5))
    rump = curve([(916, 623), (955, 634), (1005, 648), (1060, 653), (1105, 640), (1136, 610), (1148, 575), (1150, 545)])
    in_rump = c.inside(rump + [(1165, 540), (1165, 400), (930, 400), (900, 600)])
    body[..., 3] *= 1 - near_hind * (1 - in_rump)
    body = over(body, lit(flat((49, 41, 60))), in_rump * c.inside([(912, 623), (940, 612), (960, 607), (990, 600), (1010, 612), (1040, 645), (1075, 664), (1110, 664), (1110, 700), (900, 700)]))
    body = over(body, c.ink, c.line(rump, 5))
    # The thread left of a line that two legs shared.
    shared = maximum_filter(np.maximum.reduce([far_fore, far_hind, near_fore, near_hind]), 7) > 0
    y, x = np.mgrid[0:c.h, 0:c.w]
    body[..., 3] *= 1 - shared * (((x < 521) & (y > 575)) | ((x > 900) & (y > 656)))

    c.pieces = {
        'body': body,
        'farFore': hidden_end(c, c.cut(far_fore), curve([(515, 580), (560, 560), (606, 580), (606, 630), (570, 660), (530, 655), (497, 641)], True), lit(flat((50, 42, 62))),
                              [curve([(519, 578), (560, 563), (590, 565)]), curve([(498, 641), (530, 655), (565, 660), (590, 650)])], 5),
        'farHind': hidden_end(c, c.cut(far_hind), curve([(920, 625), (950, 590), (1000, 565), (1060, 575), (1090, 620), (1108, 672), (1060, 690), (1000, 680)], True), lit(flat((53, 47, 66))),
                              [curve([(1104, 670), (1085, 640), (1070, 600)])], 5),
        'nearFore': c.cut(near_fore),
        'nearHind': c.cut(near_hind),
    }
    for name, heel, poly in (('hindFire', (1430, 742), [(1424, 716), (1440, 660), (1470, 636), (1600, 622), (1675, 684), (1560, 768), (1470, 771), (1420, 771)]),
                             ('foreFire', (322, 834), [(330, 812), (352, 786), (386, 768), (436, 752), (430, 790), (500, 796), (440, 850), (340, 870), (300, 862), (312, 846)])):
        fire = fires.copy()
        a = c.inside(poly) * (1 - np.clip(own[..., 3] * 1.4, 0, 1))
        # Its heart goes on under the hoof.
        gold = flat((236, 190, 40))
        fire[..., 3] *= a
        y, x = np.mgrid[0:c.h, 0:c.w]
        under = np.clip((24 - np.hypot(x - heel[0], y - heel[1])) / 6, 0, 1)
        c.pieces[name] = behind(fire, over(np.zeros_like(fire), gold, under))
    return c


def outrider():
    c = Cutter('outrider', flat((69, 48, 98)))
    far_fore = c.inside([(466, 626), (473, 627), (480, 633), (494, 643), (503, 649), (490, 662), (494, 672), (524, 672), (517, 714), (480, 750), (462, 778), (398, 756), (398, 742), (440, 712), (464, 685)])
    near_fore = c.inside([(579, 577), (584, 581), (598, 592), (614, 606), (655, 650), (662, 654), (676, 690), (692, 729), (628, 764), (620, 716), (610, 669), (600, 659), (581, 641)])
    far_hind = c.inside([(717, 654.5), (773, 653), (784, 698), (766, 742), (760, 780), (692, 780), (716, 728), (731, 687)])
    near_hind = c.inside([(797, 556), (839, 573), (856, 582), (920, 622), (940, 662), (962, 693), (918, 740), (900, 702), (878, 655), (815, 624), (777, 606)])
    belt = [(523, 592), (529, 586), (579, 586), (585, 593), (585, 611), (581, 616), (582, 663), (498, 668), (495, 664), (537, 629), (534, 615), (525, 610)]
    cloth = [(572, 560), (577, 470), (722, 470), (699, 607), (613, 607), (598, 593), (584, 582)]
    thigh = [(512, 522), (540, 480), (652, 480), (650, 494), (577, 540), (580, 588), (530, 588)]
    front = np.maximum.reduce([c.inside(belt), c.inside(cloth), c.inside(thigh)])

    # Body paint: no ink, no legs, nothing worn. It is carried on under the two near legs.
    dark = c.im[..., :3].mean(-1) < .55
    fur = (~maximum_filter(dark, 5)) * (1 - maximum_filter(np.maximum.reduce([far_fore, near_fore, far_hind, near_hind, front]), 5))
    y, x = np.mgrid[0:c.h, 0:c.w]
    fur = fur * ((x > 480) & (x < 838) & (y > 515))
    paint = c.paint_about(fur, 16)
    body = c.im.copy()
    body[..., 3] *= 1 - np.maximum(far_fore, far_hind)
    belly = [(560, 660), (600, 658), (655, 654)]
    in_belly = c.inside([(570, 570)] + belly + [(664, 560)])
    body[..., 3] *= 1 - near_fore * (1 - in_belly)
    body = over(body, paint, gaussian_filter(maximum_filter(near_fore * in_belly, 9), 2) * 1.3 * in_belly * (1 - front))
    y_, x_ = np.mgrid[0:c.h, 0:c.w]
    body[..., 3] *= 1 - ((y_ > 663) & (x_ > 586))
    body = over(body, c.ink, c.line(belly, 5) * (1 - front) * (x > 583))
    rump = [(841, 556), (840, 580), (834, 598), (815, 622), (794, 650)]
    in_rump = c.inside(rump + [(740, 650), (740, 540), (800, 540)])
    body[..., 3] *= 1 - near_hind * (1 - in_rump)
    body = over(body, paint, gaussian_filter(maximum_filter(near_hind, 15), 4) * 1.4 * in_rump * (y > 552))
    body = over(body, c.ink, c.line(rump, 5))

    fur_top = paint_of(c, (482, 640))
    c.pieces = {
        'body': body,
        'front': c.cut(front),
        'farFore': hidden_end(c, c.cut(far_fore), [(471, 632), (476, 560), (530, 560), (521, 670), (500, 672), (485, 660)], fur_top, [[(471.5, 632), (476, 560)], [(519, 668), (530, 560)]], 5),
        'farHind': hidden_end(c, c.cut(far_hind), [(722, 658), (716, 590), (772, 590), (768, 658)], paint_of(c, (745, 662)), [[(721, 657), (714, 590)], [(769, 656), (766, 590)]], 5),
        'nearFore': hidden_end(c, c.cut(near_fore), [(580, 644), (556, 610), (560, 570), (586, 574), (612, 606)], paint_of(c, (590, 625)), [[(582, 642), (556, 612)]], 5),
        'nearHind': c.cut(near_hind),
    }
    return c


def paint_of(c, at):
    x, y = at
    return c.im[y-2:y+3, x-2:x+3, :3].mean((0, 1))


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
    for name, c in (('devil', devil()), ('outrider', outrider())):
        for part, piece in c.pieces.items():
            pad = np.pad(piece, ((12, 12), (12, 12), (0, 0)))
            for kind, im, k in (('paint', (np.clip(pad, 0, 1) * 255 + .5).astype('uint8'), 1), ('rim', rim(pad), 2)):
                ys, xs = np.where(im[..., 3] > 1)
                x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
                # Where it lies in the drawing, and how many px of the drawing one of its own is.
                at = 11 if name == 'devil' else 12
                items.append((name, part, kind, Image.fromarray(im[y0:y1, x0:x1]), [int(x0 * k - at), int(y0 * k - at), k]))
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
    sheet.crop((0, 0, width, y + row + 4)).save(ART / 'gear/horses.webp', quality=92, method=6, exact=False)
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
