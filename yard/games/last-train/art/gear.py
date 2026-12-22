"""Cut the running gear from the kept paintings and pack its sprite sheet."""
from pathlib import Path
import json
import math
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.ndimage import distance_transform_edt, gaussian_filter
from PIL import Image, ImageDraw

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / 'art-runs/yard-last-train/final/night-line'
OUT = ART / 'gear'
RAIL = GAME / 'client/rail'
pieces = {}
rider_pieces = {}
rider_meta = {}


def painting(key, pose='idle'):
    return Image.open(ART / f'char.{key}.{pose}.webp').convert('RGBA')


engine = painting('engine')


def sample(x, y):
    return engine.getpixel((x, y))[:3]


ink = sample(415, 401)
shadow = sample(680, 273)
steel = sample(502, 340)
light = sample(499, 335)
pink = sample(486, 370)
wine = sample(493, 370)


def grid(r):
    y, x = np.mgrid[-r:r, -r:r] + .5
    return x, y, np.hypot(x, y)


def disc(im, r):
    a = np.array(im)
    a[:, :, 3] = (np.clip(r + .5 - grid(im.width // 2)[2], 0, 1) * 255).astype('uint8')
    return Image.fromarray(a)


def wheel(key, im, x, y, r, band, spokes):
    # Replace the steel bar with another sector of this very wheel.
    face = im.crop((x-r, y-r, x+r, y+r))
    a = np.array(face)
    dx, dy, dist = grid(r)
    if band:
        rot = np.array(face.rotate(360 * round(spokes / 4) / spokes, Image.Resampling.BICUBIC))
        patch = (abs(dy) < band) & (abs(dx) > abs(dy))
        a[patch] = rot[patch]
    # A long exposure by averaging concentric rings. Keep the sheen of the tyre still.
    angles = np.linspace(0, 2*np.pi, 256, endpoint=False)
    radius = np.arange(r*2)[:, None] / 2
    points = [r-.5 + radius * f(angles) for f in (np.sin, np.cos)]
    for i in range(3):
        avg = map_coordinates(a[:, :, i], points, order=1).mean(axis=1)
        a[:, :, i] = np.interp(dist, radius[:, 0], avg)
    pieces[key + 'Blur'] = disc(Image.fromarray(a), r-1)
    if band:
        face.paste(Image.fromarray(rot), (0, 0), Image.fromarray(patch))
    pieces[key] = disc(face, round(.81*r))


def shade(size, stops):
    data = np.empty((size[1], size[0], 4), 'uint8')
    for i in range(3):
        data[:, :, i] = np.interp(np.linspace(0, 1, size[1]), [u for u, _ in stops],
                                  [c[i] for _, c in stops])[:, None]
    data[:, :, 3] = 255
    return Image.fromarray(data)


def block(im, rect, curve, line, stops):
    x, y, w, h = rect
    mask = Image.new('L', (w, h))
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w-1, h-1), curve, fill=255, outline=0, width=line)
    ImageDraw.Draw(im).rounded_rectangle((x, y, x+w-1, y+h-1), curve, fill=ink)
    im.paste(shade((w, h), stops), (x, y), mask)


def driver():
    wheel('wheel', engine, 501, 416, 84, 16, 10)
    wheel('pilot', engine, 253, 450, 37, 0, 8)
    # The tender trucks cross the wheel. Put the stationary iron back on top.
    pieces['truck'] = engine.crop((1206, 447, 1307, 471))
    truck = pieces['truck']
    yy, xx = np.mgrid[:24, :101] + .5
    truck.putalpha(Image.fromarray(np.hypot(np.maximum(0, abs(xx-50.5)-38.5), yy-12) < 11))
    # The shadow of the old rod, between wheels.
    seam = Image.new('RGBA', (540, 31), ink)
    pieces['frame'] = seam

    cap = disc(engine.crop((489, 404, 513, 428)), 11.5)
    pieces['cap'] = cap
    weight = Image.new('RGBA', (148, 148))
    d = ImageDraw.Draw(weight)
    d.chord((7, 7, 141, 141), 126, 234, fill=ink)
    d.chord((10, 10, 138, 138), 132, 228, fill=wine)
    d.chord((12, 12, 136, 136), 137, 223, fill=pink)
    d.arc((11, 11, 137, 137), 141, 219, fill=sample(441, 414), width=3)
    for y in (54, 94):
        weight.alpha_composite(cap.resize((9, 9)), (26, y-4))
    block(weight, (58, 58, 67, 32), 16, 4,
          [(0, pink), (.45, wine), (1, ink)])
    pieces['weight'] = weight

    # Keep the original hammer-forged eyes and highlights on the coupling rod.
    bar = engine.crop((476, 391, 1029, 441))
    y, x = np.mgrid[:50, :553] + .5
    mask = np.minimum.reduce([np.hypot(x-c, y-25) - 22.5 for c in (25, 195, 363, 528)])
    mask = np.minimum(mask, np.maximum(abs(y-25) - 11.5, abs(x-276) - 251))
    bar.putalpha(Image.fromarray((np.clip(.5-mask, 0, 1) * 255).astype('uint8')))
    pieces['link'] = bar
    chrome = [(0, steel), (.23, sample(494, 410)), (.32, steel), (.64, steel), (1, shadow)]
    iron = [(0, steel), (.25, shadow), (.7, sample(524, 251)), (1, ink)]
    main = Image.new('RGBA', (242, 30))
    block(main, (0, 1, 242, 28), 10, 4, chrome)
    ImageDraw.Draw(main).rounded_rectangle((21, 13, 213, 19), 3, shadow)
    pieces['main'] = main
    pin = Image.new('RGBA', (44, 44))
    block(pin, (0, 0, 44, 44), 22, 4, chrome)
    pin.alpha_composite(cap, (10, 10))
    pieces['pin'] = pin
    cylinder = Image.new('RGBA', (116, 60))
    block(cylinder, (0, 0, 98, 60), 12, 5, iron)
    for x in (4, 74):
        block(cylinder, (x, 0, 19, 60), 6, 3, chrome)
    block(cylinder, (94, 12, 22, 36), 5, 4, iron)
    pieces['cylinder'] = cylinder
    shaft = Image.new('RGBA', (156, 18))
    block(shaft, (0, 0, 156, 18), 4, 3, chrome)
    pieces['shaft'] = shaft
    shoe = Image.new('RGBA', (54, 50))
    block(shoe, (0, 0, 54, 50), 10, 5, iron)
    pieces['shoe'] = shoe
    glint = Image.new('RGBA', (60, 12))
    ImageDraw.Draw(glint).polygon([(0, 11), (17, 0), (59, 0), (44, 11)], fill=light)
    pieces['glint'] = glint


def trucks(im):
    a = np.array(im)[:, :, 3] > 100
    bottom = np.where(a)[0].max()
    # Fit the lower arcs, clear of the springs and truck bar.
    edges = np.diff(np.r_[0, a[bottom-7], 0])
    centers = []
    radii = []
    for l, r in zip(np.where(edges == 1)[0], np.where(edges == -1)[0]):
        x = np.arange(l-5, r+5)
        y = bottom - a[bottom::-1, x].argmax(axis=0)
        cx, cy, c = np.linalg.lstsq(np.stack([2*x, 2*y, np.ones_like(x)], 1),
                                    x*x+y*y, rcond=None)[0]
        centers.append(round(cx+.5))
        radii.append(math.sqrt(c + cx**2 + cy**2))
    radius = round(np.median(radii))
    assert len(centers) in (4, 6)
    return [int(bottom+1-radius), radius, *centers]


def truck_table():
    table = {}
    for path in sorted(ART.glob('char.car_*.idle.webp')):
        key = path.stem.split('.')[1]
        idle = trucks(painting(key))
        table[key] = idle
        if (ART / f'char.{key}.attack.webp').exists():
            attack = trucks(painting(key, 'attack'))
            if attack != idle:
                table[key + '_attack'] = attack
    table['hook_car'] = trucks(painting('hook_car'))
    # The bare car is cut below from the same six-wheel trucks as the loaded cars.
    # Its positions are in the generated flatcar picture, whose wheel marks turn in gear.ts.
    table['car_flat'] = [187, 68, 130, 271, 378, 768, 875, 1012]
    return table


def flatcar():
    """Cut a quiet short flatcar from the painted car's deck, trucks and couplers."""
    original = painting('car_empty')
    source = original.resize((1144, 256), Image.Resampling.LANCZOS)
    out = Image.new('RGBA', (1144, 300))
    out.alpha_composite(source)

    # Keep the painted deck, frame, trucks, wheels and couplers. Remove every tall side board and its posts.
    out.paste((0, 0, 0, 0), (0, 0, 1144, 34))
    out.paste((0, 0, 0, 0), (0, 0, 156, 44))
    out.paste((0, 0, 0, 0), (988, 0, 1144, 44))
    out.paste((0, 0, 0, 0), (0, 42, 1144, 146))
    d = ImageDraw.Draw(out)
    # A low bare plank, toned down from the loaded cars, spans the original deck line.
    def quiet(color, factor):
        return tuple(int(c * factor) for c in color[:3]) + (255,)
    for y, color in ((42, quiet(source.getpixel((680, 18)), .72)),
                     (61, quiet(source.getpixel((680, 28)), .74)),
                     (80, quiet(source.getpixel((680, 38)), .76)),
                     (98, quiet(source.getpixel((680, 48)), .78))):
        d.line((42, y, 1102, y), fill=color, width=19)
    d.rounded_rectangle((38, 34, 1106, 108), radius=10, outline=ink, width=5)
    d.line((56, 47, 1088, 47), fill=light, width=2)
    d.line((56, 67, 1088, 67), fill=shadow, width=2)

    # Two small stake pockets are the only vertical details on the otherwise empty deck.
    for x in (320, 795):
        d.rounded_rectangle((x, 52, x + 26, 87), radius=6, fill=ink)
        d.rounded_rectangle((x + 4, 55, x + 22, 83), radius=4, fill=shadow, outline=steel, width=2)
        d.line((x + 8, 60, x + 18, 78), fill=light, width=2)

    # Darken the frame one step so five empty cars stay quiet behind their card chips.
    d.rounded_rectangle((60, 103, 1084, 166), radius=8, fill=shadow, outline=ink, width=5)
    d.line((76, 123, 1068, 123), fill=source.getpixel((680, 74)), width=3)
    d.line((76, 151, 1068, 151), fill=source.getpixel((680, 95)), width=2)
    # Keep the painted wheel faces at a loaded car's scale. The short deck is what changes length, not the steel.
    for target, centre in zip(((130, 220), (271, 220), (378, 220), (768, 220), (875, 220), (1012, 220)),
                              ((211, 342), (438, 342), (612, 342), (1243, 342), (1416, 342), (1638, 342))):
        cx, cy = centre
        wheel_face = original.crop((cx - 68, cy - 68, cx + 68, cy + 68))
        out.alpha_composite(wheel_face, (target[0] - 68, target[1] - 68))
    out.crop(out.getbbox()).save(OUT / 'flatcar.webp', lossless=True)


def trolley():
    # A turning crescent of reflected light on the trucks.
    mark = Image.new('RGBA', (80, 80))
    d = ImageDraw.Draw(mark)
    d.arc((15, 15, 65, 65), 118, 224, fill=steel, width=9)
    d.arc((15, 15, 65, 65), 134, 175, fill=sample(494, 410), width=6)
    d.ellipse((33, 34, 39, 40), fill=shadow)
    pieces['silver'] = mark
    plank = Image.new('RGBA', (640, 36))
    c = painting('player').getpixel((210, 146))[:3]
    block(plank, (0, 0, 640, 36), 9, 6, [(0, light), (.4, c), (1, shadow)])
    d = ImageDraw.Draw(plank)
    d.line((8, 21, 632, 21), fill=ink, width=3)
    for x in (6, 124, 495, 613):
        block(plank, (x, 1, 21, 34), 4, 3, [(0, steel), (.4, shadow), (1, ink)])
        plank.alpha_composite(pieces['cap'].resize((13, 13)), (x+4, 10))
    pieces['plank'] = plank
    car = painting('car_caboose')
    lamp = car.crop((692, 130, 750, 206)).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    ImageDraw.Draw(lamp).polygon([(43, 0), (58, 0), (58, 24)], fill=0)
    pieces['lamp'] = lamp
    wheel = car.crop((90, 329, 172, 411))
    wheel.paste(wheel.crop((0, 0, 41, 82)).transpose(Image.Transpose.FLIP_LEFT_RIGHT), (41, 0))
    pieces['flange'] = disc(wheel, 41)


def stances():
    data = {}
    for key in ('yard_bull', 'rail_gang', 'tie_burner', 'brand_hand', 'brand_inspector', 'committee_man'):
        data[key] = []
        for pose in ('idle', 'attack', 'hit'):
            a = np.array(painting(key, pose))[:, :, 3] > 32
            xs = np.where(a[np.where(a)[0].max()-44:])[1]
            data[key].append([int(xs.min()+xs.max())//2, int(np.ptp(xs))])
    return data



def treadmill():
    frames = [painting('company_town', p).crop((110, 508, 410, 808))
              for p in ('idle', 'attack', 'hit')]
    x, y, r = grid(150)
    # Each pose uncovers a different part of the cattle. Take the furthest from a spoke.
    scores = [abs(np.sin(2*(np.arctan2(y, x) - math.radians(angle))))
              for angle in (15, 45, -20)]
    clean = frames[0].copy()
    for i in (1, 2):
        clean.paste(frames[i], (0, 0), Image.fromarray(np.argmax(scores, axis=0) == i))
    # Keep the cast tyre and cut the moving bolt ring free of the beams across its top.
    ring = frames[0].copy()
    lower = ring.crop((0, 150, 300, 300)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    ring.paste(lower, (0, 0))
    for angle in (15, 165):
        sector = abs(np.sin(np.arctan2(y, x) - math.radians(angle))) * r
        ring.paste(frames[1], (0, 0), Image.fromarray((sector < 8) & (r > 108)))
    ring.putalpha(Image.fromarray(((r < 143) & (r > 112)).astype('uint8')*255))
    pieces['tyre'] = ring
    bg = shade((300, 300), [(0, clean.getpixel((112, 49))),
                            (.6, clean.getpixel((74, 156))), (1, clean.getpixel((144, 250)))])
    bed = disc(bg, 142)
    d = ImageDraw.Draw(bed)
    d.ellipse((9, 9, 291, 291), outline=ring.getpixel((12, 150)), width=27)
    d.ellipse((65, 222, 235, 232), fill=clean.getpixel((180, 255)))
    pieces['bed'] = bed
    # The original crops the tan cow's rump square. Round it out behind the cut.
    cow = Image.new('RGBA', clean.size)
    d = ImageDraw.Draw(cow)
    d.ellipse((164, 106, 235, 180), fill=clean.getpixel((208, 119)), outline=ink, width=2)
    mask = Image.new('L', cow.size)
    ImageDraw.Draw(mask).polygon([(70, 109), (71, 98), (82, 97), (102, 79), (114, 75),
                                 (136, 79), (133, 86), (160, 86), (137, 101), (146, 104),
                                 (176, 92), (188, 83), (210, 89), (210, 174), (188, 173),
                                 (177, 187), (158, 189), (154, 182), (109, 177), (97, 165),
                                 (91, 138), (96, 124), (71, 114)], fill=255)
    cow.paste(clean, (0, 0), mask)
    # Cover the fixed bearing, so it cannot peek out from under the moving one.
    d.ellipse((131, 131, 169, 169), fill=clean.getpixel((125, 137)))
    pieces['cattle'] = cow.crop((60, 70, 240, 190))
    for i, (l, h) in enumerate(((100, 119), (117, 137), (162, 185), (180, 197), (195, 210))):
        leg = clean.crop((l, 166, h, 220))
        a = np.asarray(leg)
        edge = (a[:, :, 1] > a[:, :, 2]) | (a[:, :, 0] < 110)
        leg.putalpha(Image.fromarray(edge))
        pieces['hoof'+str(i)] = leg
    # The four bars turn in front of the walkers. The boss keeps the light on top.
    spokes = Image.new('RGBA', (300, 300))
    for i in range(4):
        d = ImageDraw.Draw(spokes)
        d.rounded_rectangle((146, 10, 154, 151), 4, fill=frames[1].getpixel((89, 89)))
        spokes = spokes.transpose(Image.Transpose.ROTATE_90)
    pieces['bars'] = spokes
    pieces['boss'] = disc(frames[0].crop((132, 132, 168, 168)), 17)
    wheel('idler', painting('company_town'), 543, 722, 91, 0, 16)
    # The small models' wheels are seen three-quarters on.
    model = painting('model_one').crop((311, 498, 371, 576)).resize((78, 78))
    wheel('model', model, 39, 39, 39, 0, 4)
    pieces['modelHub'] = disc(model.crop((22, 22, 56, 56)), 17)


RIDER_SPECS = {
    'outrider': {
        'size': (1053, 810),
        'legs': [
            ('fore_far', False, 'fore', [(432, 584), (455, 652), (415, 731), (387, 778)], (62, 47)),
            ('fore_near', True, 'fore', [(520, 585), (540, 655), (560, 723), (575, 768)], (68, 50)),
            ('hind_far', False, 'hind', [(670, 579), (684, 646), (660, 712), (640, 764)], (60, 46)),
            ('hind_near', True, 'hind', [(775, 570), (795, 635), (835, 701), (860, 748)], (66, 49)),
        ],
        'front': [(494, 548), (583, 548), (590, 676), (505, 676)],
    },
    'devil_rider': {
        'size': (1503, 866),
        'legs': [
            ('fore_far', False, 'fore', [(430, 585), (350, 637), (255, 715), (170, 796)], (66, 49)),
            ('fore_near', True, 'fore', [(500, 594), (405, 675), (286, 760), (210, 847)], (68, 50)),
            ('hind_far', False, 'hind', [(1000, 585), (1085, 637), (1160, 715), (1225, 786)], (66, 49)),
            ('hind_near', True, 'hind', [(855, 590), (930, 662), (1015, 748), (1080, 835)], (68, 50)),
        ],
        'front': [(714, 490), (804, 490), (815, 700), (715, 700)],
    },
}


def rider_line_mask(size, points, width):
    mask = Image.new('L', size)
    d = ImageDraw.Draw(mask)
    d.line(points, fill=255, width=width, joint='curve')
    r = width // 2
    for x, y in points:
        d.ellipse((x-r, y-r, x+r, y+r), fill=255)
    return np.asarray(mask) > 0


def cut_rider(key, spec):
    source = painting(key)
    width, height = spec['size']
    alpha = np.asarray(source)[:, :, 3] > 24
    whole = np.zeros((height, width), dtype=bool)
    legs = []
    for name, near, group, points, widths in spec['legs']:
        upper = rider_line_mask((width, height), points[:2], widths[0])
        lower = rider_line_mask((width, height), points[1:], widths[1])
        full = upper | lower
        whole |= full
        legs.append((name, near, group, points, upper, lower))

    # Remove the painted legs and fill the belly from nearby painted pixels, so the body is still one solid drawing.
    valid = alpha & ~whole
    _, nearest = distance_transform_edt(~valid, return_distances=True, return_indices=True)
    arr = np.asarray(source).copy()
    smooth = np.empty_like(arr, dtype='float32')
    valid_f = valid.astype('float32')
    weight = gaussian_filter(valid_f, 9) + 1e-4
    for channel in range(4):
        smooth[:, :, channel] = gaussian_filter(arr[:, :, channel].astype('float32') * valid_f, 9) / weight
    holes = whole & alpha
    for channel in range(4):
        values = arr[:, :, channel]
        values[holes] = (0.35 * values[nearest[0][holes], nearest[1][holes]] + 0.65 * smooth[:, :, channel][holes]).astype('uint8')
        arr[:, :, channel] = values
    arr[:, :, 3][holes] = 255
    body = Image.fromarray(arr)
    rider_pieces[key + 'Body'] = body

    # Keep the rider's boot as the last small foreground cut when a near foreleg swings under it.
    front_mask = Image.new('L', (width, height))
    ImageDraw.Draw(front_mask).polygon(spec['front'], fill=255)
    front_alpha = np.minimum(np.asarray(front_mask), np.asarray(source)[:, :, 3])
    front = source.copy()
    front.putalpha(Image.fromarray(front_alpha.astype('uint8')))
    rider_pieces[key + 'Front'] = front

    meta_legs = []
    for name, near, group, points, upper_mask, lower_mask in legs:
        cuts = []
        for suffix, mask in (('Upper', upper_mask), ('Lower', lower_mask)):
            rgba = np.asarray(source).copy()
            rgba[:, :, 3] = np.minimum(rgba[:, :, 3], (mask * 255).astype('uint8'))
            box = Image.fromarray(rgba).getbbox()
            if box is None:
                raise ValueError(f'empty rider cut {key} {name} {suffix}')
            pad = 6
            l = max(0, box[0] - pad); t = max(0, box[1] - pad)
            r = min(width, box[2] + pad); b = min(height, box[3] + pad)
            piece = Image.fromarray(rgba).crop((l, t, r, b))
            part = key + name.title().replace('_', '') + suffix
            rider_pieces[part] = piece
            cuts.append((part, [l, t, r-l, b-t]))
        meta_legs.append({
            'near': near,
            'group': group,
            'hip': points[0], 'knee': points[1], 'ankle': points[2],
            'upper': cuts[0][0], 'lower': cuts[1][0],
        })
    rider_meta[key] = {'size': [width, height], 'body': key + 'Body', 'front': key + 'Front', 'legs': meta_legs}


def riders():
    for key, spec in RIDER_SPECS.items():
        cut_rider(key, spec)


def save():
    OUT.mkdir(exist_ok=True)
    sheet = Image.new('RGBA', (1024, 2048))
    boxes = {}
    x = y = row = 0
    for name, piece in sorted(pieces.items(), key=lambda v: -v[1].height):
        w, h = piece.size
        if x+w+8 > sheet.width:
            x, y, row = 0, y + row + 16, 0
        sheet.paste(piece, (x+8, y+8))
        boxes[name] = [x+8, y+8, w, h]
        x += w + 16
        row = max(row, h)
    assert y + row + 16 <= sheet.height
    sheet.crop((0, 0, sheet.width, y+row+16)).save(OUT/'running.webp', lossless=True)
    code = '// Generated by art/gear.py. Rectangles in the running gear sheet.\n'
    code += 'export const CUTS = {\n'
    for key, rect in boxes.items():
        code += f'  {key}: {json.dumps(rect)},\n'
    code += '} as const;\n'
    code += '\n// Axle height, radius, then the wheel centres from left to right.\n'
    code += 'export const TRUCKS: Readonly<Record<string, readonly number[]>> = {\n'
    for key, axles in truck_table().items():
        code += f'  {key}: {json.dumps(axles)},\n'
    code += '};\n'
    code += '\n// Middle and span of the boots in idle, attack and hit.\n'
    code += 'export const BOOTS: Readonly<Record<string, readonly [number, number][]>> = {\n'
    for key, stance in stances().items():
        code += f'  {key}: {json.dumps(stance)},\n'
    code += '};\n'
    (RAIL/'gear-cuts.ts').write_text(code)


if __name__ == '__main__':
    driver()
    trolley()
    treadmill()
    flatcar()
    save()
