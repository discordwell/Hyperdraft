"""Who stands in SCP's door, cut out of their paintings: the four who lead the guards, on paper with a white edge like the thieves in the drain, and the
saint, who is none of paper. cut.py <scp-art folder> <out>   (needs rembg: ~/tools/art/bin/python)"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import new_session, remove
from scipy import ndimage

art, out = sys.argv[1:]
eye = new_session("isnet-general-use")
GREY = np.array([0.3, 0.59, 0.11], np.float32)
PAPER = np.array([0.945, 0.93, 0.89], np.float32)
#      painting, what is kept of the figure (points in the box of what was found), how its darks are lifted, how bright, how strong the colours
PEOPLE = {
    "vela": ("kbo/kbo-hero-warden-vela-cross", 0.2, [(0, 0), (363, 0), (363, 352), (0, 352)], 0.62, 1.25, 0.95),
    "vale": ("acw/acw-hero-director-ana-vale", 0.24, [(240, 0), (600, 0), (780, 440), (780, 520), (642, 520), (560, 449), (352, 446), (420, 470), (420, 610), (240, 610)], 0.72, 1.25, 1.05),
    "rem": ("oar/oar-hero-captain-nora-rem", 0.24, [(0, 0), (578, 0), (578, 669), (410, 669), (405, 606), (0, 606)], 0.68, 1.22, 0.92),
    "salt": ("eth/eth-hero-chairwoman-inez-salt", 0.39, [(0, 0), (440, 0), (460, 640), (165, 640), (172, 452), (150, 466), (112, 478), (60, 486), (0, 470)], 0.85, 1.1, 1),
}
TALL, EDGE = 620, 5


def lit(rgb, gamma, gain, colours=1.0):
    was = np.clip(rgb @ GREY, 1e-3, 1)
    rgb = rgb * (was**gamma * gain / was)[..., None]
    now = (rgb @ GREY)[..., None]
    return np.clip(now + (rgb - now) * colours, 0, 1)


def within(size, points, soft):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon(points, fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(soft))) / 255


def picture(rgb, a):
    return Image.fromarray((np.dstack([rgb, a]) * 255 + 0.5).astype("uint8"), "RGBA")


for name, (painting, least, points, gamma, gain, colours) in PEOPLE.items():
    im = remove(Image.open(f"{art}/{painting}.png").convert("RGB"), session=eye)
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())
    if name == "vale":  # her table is lower than a sill: the sleeve is a hand shorter
        arm, below = im.crop((200, 436, 420, 610)), Image.new("L", (220, 174), 0)
        ImageDraw.Draw(below).polygon([(0, 0), (152, 0), (152, 80), (220, 80), (220, 174), (0, 174)], fill=255)
        im.paste(Image.new("RGBA", (142, 184)), (200, 426))
        for y in range(54):  # the two parts of the sleeve run into each other
            below.paste(round(y / 54 * 255), (0, y, 152, y + 1))
        im.paste(Image.new("RGBA", (220, 150)), (200, 452))
        im.paste(arm, (190, 372), below)
    all_ = np.asarray(im).astype(np.float32) / 255
    a = np.clip((all_[..., 3] - least) / (1 - 2 * least), 0, 1) * within(im.size, points, 0.8)
    parts, n = ndimage.label(a > 0.5)
    largest = 1 + int(np.argmax(ndimage.sum(np.ones_like(a), parts, range(1, n + 1))))
    a *= ndimage.binary_dilation(parts == largest, iterations=3)
    ys, xs = np.where(a > 0.3)
    one = picture(lit(all_[..., :3], gamma, gain, colours), a).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    one = one.resize((round(one.width * TALL / one.height), TALL), Image.LANCZOS)
    room = EDGE + 2
    sheet = Image.new("RGBA", (one.width + 2 * room, TALL + 2 * room))
    sheet.paste(one, (room, room))
    now = np.asarray(sheet).astype(np.float32) / 255
    a = now[..., 3]
    edge = np.clip(EDGE + 0.5 - ndimage.distance_transform_edt(a < 0.5), 0, 1)
    picture(now[..., :3] * a[..., None] + PAPER * (1 - a[..., None]), np.maximum(edge, a)).save(f"{out}/{name}.webp", quality=84, method=6, alpha_quality=90)
    print(name, sheet.size)

im = Image.open(f"{art}/core/the-concrete-saint.png").convert("RGB")
a = np.clip((np.asarray(remove(im, session=eye, only_mask=True)).astype(np.float32) / 255 - 0.3) / 0.5, 0, 1)
# The man who kneels at the right covers her shoulder: her own stone from beside him takes his place.
patch = im.crop((726, 528, 806, 760))
m = Image.new("L", patch.size, 0)
ImageDraw.Draw(m).polygon([(14, 24), (40, 10), (80, 30), (80, 232), (14, 232)], fill=255)
im.paste(patch, (798, 528), m.filter(ImageFilter.GaussianBlur(6)))
a = a * within(im.size, [(452, 8), (700, 0), (800, 330), (846, 440), (868, 540), (872, 620), (874, 716), (318, 716), (318, 700), (340, 640), (352, 560), (380, 400), (368, 80)], 1)
saint = picture(lit(np.asarray(im).astype(np.float32) / 255, 0.82, 1.3), a).crop((310, 8, 880, 716))
saint.save(f"{out}/saint.webp", quality=84, method=6)
print("saint", saint.size)
