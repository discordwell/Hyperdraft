# The painted Capstan cut so that its press moves: python capstan.py <capstan.webp> <capstan-strikes.webp> <capstan-broken.webp> <look/art>. Behind lies the throat and what is dark under the plates; on it the two halves of the
# press; and over them the hull. Of the second painting only the bow is taken, with the press shut; and the third, where it is broken, falls into the half that was torn off and the rest of the ship. All places are in dots of the painting (2172 wide); the pictures are SIZE of that. Prints the places for OWN.capstan in look/ships.ts.
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

SIZE, X0, Y0, X1, Y1 = 0.72, 12, 40, 2168, 692
UPPER = [(10, 352), (120, 296), (265, 286), (428, 283), (460, 293), (320, 305), (338, 324), (478, 324), (547, 396), (547, 429), (518, 429), (475, 429), (407, 429), (10, 404)]
LOWER = [(10, 526), (407, 502), (456, 505), (484, 530), (465, 532), (438, 589), (338, 591), (318, 621), (230, 631), (178, 632), (10, 582)]
THROAT = [(407, 428), (547, 428), (547, 511), (500, 511), (484, 530), (456, 505), (407, 503)]
# the upper half goes on under the plate that lies on it
UNDER = [(300, 306), (460, 290), (486, 330), (338, 330)]
# where a half that has shut leaves a gap to the plate it came from under
DARK = [[(268, 290), (428, 284), (470, 300), (540, 396), (500, 400), (440, 352), (290, 340)], [(246, 640), (262, 596), (330, 560), (460, 535), (484, 530), (450, 600), (338, 640)]]
PLACES = {'mouth': (30, 465), 'drum': (560, 465), 'hinge': (547, 465), 'mid': (1080, 400), 'bow': (20, 465)}

src = Image.open(sys.argv[1]).convert('RGBA'); W, H = src.size
def mask(*shapes, grow=0):
    im = Image.new('L', (W * 3, H * 3), 0); d = ImageDraw.Draw(im)
    for s in shapes: d.polygon([(x * 3, y * 3) for x, y in s], fill=255)
    if grow: im = im.filter(ImageFilter.MaxFilter(2 * grow * 3 + 1))
    return np.asarray(im.resize((W, H), Image.BOX)).astype(np.float32) / 255
pic = np.asarray(src).astype(np.float32); alpha = pic[..., 3] / 255
def save(name, rgb, a, box=(X0, Y0, X1, Y1)):
    im = Image.fromarray(np.dstack([rgb, np.clip(a, 0, 1) * 255]).round().astype(np.uint8), 'RGBA').crop(box)
    # colours are weighed with how much of them is there, or the edge of a cut draws a line
    b = np.asarray(im).astype(np.float32); b[..., :3] *= b[..., 3:] / 255; size = (round(im.width * SIZE), round(im.height * SIZE))
    b = np.dstack([np.asarray(Image.fromarray(b[..., i]).resize(size, Image.LANCZOS)) for i in range(4)]).clip(0, 255); b[..., :3] = (b[..., :3] * 255 / np.maximum(b[..., 3:], 1)).clip(0, 255)
    Image.fromarray(b.round().astype(np.uint8), 'RGBA').save(f'{sys.argv[4]}/{name}.webp', quality=88, method=6, alpha_quality=95); print(name, size)
halves, throat = mask(UPPER, LOWER), mask(THROAT)
# behind: the throat, drawn out up and down under both halves, and the dark
deep = pic[..., :3].copy()
for x in range(400, 552): deep[396:429, x] = deep[430, x] * 0.7; deep[506:560, x] = deep[504, x] * 0.7
dark = mask(*DARK); hole = mask([(407, 400), (547, 400), (547, 540), (407, 540)])
behind = deep * hole[..., None] + np.array([30, 25, 30], np.float32) * (1 - hole[..., None]); save('capstan-body', behind, np.maximum(hole, dark) * np.maximum(alpha, throat))
over = np.maximum(halves, throat)
for name, s, more in (('capstan-beak', UPPER, [UNDER]), ('capstan-jaw', LOWER, [])):
    # what lies over it there is not in its colour: at a seam it is as it is a little further in
    own, all_ = mask(s), mask(s, *more, grow=1); near = nd.distance_transform_edt(~((own > 0.99) & (nd.minimum_filter(own, 7) > 0.99)), return_distances=False, return_indices=True)
    seam = np.clip(nd.maximum_filter(1 - over, 9), 0, 1)[..., None]; rgb = pic[..., :3] * (1 - seam) + pic[..., :3][tuple(near)] * seam
    if more: under = nd.gaussian_filter(np.maximum(0, mask(*more) - own), 1)[..., None]; rgb = rgb * (1 - under) + np.array([84, 77, 80], np.float32) * under
    save(name, rgb, all_ * alpha)
save('capstan-over', pic[..., :3], alpha * (1 - over))
shut = np.asarray(Image.open(sys.argv[2]).convert('RGBA')).astype(np.float32); save('capstan-shut', shut[..., :3], shut[..., 3] / 255 * np.clip((572 - np.arange(W)) / 24, 0, 1)[None, :])
broken = np.asarray(Image.open(sys.argv[3]).convert('RGBA')).astype(np.float32); all_, _ = nd.label(broken[..., 3] > 20); torn = all_[int(230 * H / 724), int(200 * W / 2172)]
for name, own, home in (('capstan-bow', all_ == torn, (-70, 133)), ('capstan-hull', (all_ != torn) & (all_ > 0), (0, 0))):
    y, x = np.where(own); box = (int(x.min()) - 2, int(y.min()) - 2, int(x.max()) + 3, int(y.max()) + 3); save(name, broken[..., :3], broken[..., 3] / 255 * nd.binary_dilation(own, iterations=2), box)
    print(name, 'lies at', (round((box[0] + home[0] - X0) * SIZE), round((box[1] + home[1] - Y0) * SIZE)))
print({k: (round((x - X0) * SIZE), round((y - Y0) * SIZE)) for k, (x, y) in PLACES.items()})
