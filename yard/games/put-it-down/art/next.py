#!/usr/bin/env python3
"""card.whosnext.webp out of the game's own paintings: three open doors of three landings in one wall, a grown-up stepping out of each, and at the left the one who has just gone, over the head of
the mover who did it.   python3 games/put-it-down/art/next.py [OUT.webp]"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

HERE = Path(__file__).resolve().parent
WIDE, FLOOR = 1920, 710  # a landing, and the foot of its wall


def cut(name, high, flip=False):
    im = Image.open(HERE / f"{name}.webp").convert("RGBA")
    im = im.resize((round(im.width * high / im.height), high), Image.LANCZOS)
    return ImageOps.mirror(im) if flip else im


def stand(on, im, x, foot, shade=True):
    """`x`: the middle of him, `foot`: where he stands. What he throws on the floor lies to his left, as everything there does."""
    if shade:
        dark = Image.new("RGBA", on.size, (0, 0, 0, 0))
        flat = im.split()[3].resize((round(im.width * 1.05), round(im.height * 0.16))).point(lambda a: a * 0.5)
        dark.paste(Image.new("RGBA", flat.size, (32, 40, 92, 255)), (round(x - im.width * 0.62), foot - round(flat.height * 0.62)), flat)
        on.alpha_composite(dark.filter(ImageFilter.GaussianBlur(3)))
    on.alpha_composite(im, (round(x - im.width / 2), foot - im.height))


def main():
    ground = Image.open(HERE / "bg.fight.low.webp").convert("RGBA")
    # Its bare wall between the door and the letter boxes, over everything else that hangs there: the colour of each row of it, and the strokes of the brush on it.
    bare = np.asarray(ground.crop((306, 0, 426, FLOOR)).convert("RGB")).astype(float)
    row = bare.mean(axis=1, keepdims=True)
    strokes = bare - np.asarray(Image.fromarray(bare.astype("uint8")).filter(ImageFilter.GaussianBlur(9))).astype(float)
    strokes = np.clip(strokes, -5, 5)
    strokes[:370] *= 0.25  # a lamp and a letter box had thrown their shapes up there
    tiles = np.concatenate([strokes, strokes[:, ::-1]] * 8, axis=1)[:, : WIDE - 300]
    ground.paste(Image.fromarray(np.clip(row + tiles, 0, 255).astype("uint8")), (300, 0))
    for x, name in ((640, "bg.fight"), (1050, "bg.fight.high"), (1460, "bg.fight.wash")):
        door = Image.open(HERE / f"{name}.webp").convert("RGBA").crop((82, 0, 294, FLOOR + 2))
        # The plant before it stays on its own landing: the frame and the leaf go on down as they are higher up.
        door.paste(door.crop((0, 120, 86, 320)), (0, 512))
        ground.paste(door, (x, 0))
    stand(ground, cut("foe.keeper.climbs", 470, True), 1560, 752)
    stand(ground, cut("foe.widow.walks", 500, True), 1180, 772)
    stand(ground, cut("foe.aunt.walks", 520, True), 800, 806)
    stand(ground, cut("mover.1.glad", 640), 440, 892)
    ground.alpha_composite(cut("foe.sitter.falls", 300).rotate(12, expand=True, resample=Image.BICUBIC), (18, 60))
    wide = 1610
    card = ground.crop((0, 40, wide, 40 + wide * 9 // 16)).convert("RGB").resize((640, 360), Image.LANCZOS)
    card.save(sys.argv[1] if len(sys.argv) > 1 else HERE / "card.whosnext.webp", quality=88)


main()
