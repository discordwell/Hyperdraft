#!/usr/bin/env python3
"""The pictures of the map, put together out of what is painted already: art/map.*.webp.

  python3 games/put-it-down/art/map.py ../art-runs/yard-put-it-down/world [--out DIR]

`map.floors`: four galleries one over the other, for client/building.tsx to repeat and mix. `map.far`: sky and port. `map.wall`: sunlit
plaster. `map.two`: the two of them and the piano. `map.grand`: a piano that stayed. `map.lift`: the lift's shut doors. `map.street`: the
pavement. `map.signs`: what each kind of stop is, a cell each, in the order of SIGNS (the same order stands in client/building.tsx).
"""
import argparse, subprocess, sys, tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
TOOL = HERE.parents[2] / "tools/art/codex_image.py"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SIGNS = ("fight", "hard", "unknown", "shop", "rest", "find", "boss")
CELL = (156, 132)


def one(world, name):
    found = sorted(world.glob(name))
    return Image.open(found[-1]).convert("RGB") if found else sys.exit(f"no {name} in {world}")


def matte(path, tmp):
    out = Path(tmp) / f"{Path(path).stem}.cut.png"
    subprocess.run([sys.executable, str(TOOL), "matte", str(path), str(out), "--key", "auto"], check=True, stdout=subprocess.DEVNULL)
    im = Image.open(out).convert("RGBA")
    return im.crop(im.getbbox())


def quiet(im):
    """What lies behind the stops and the stairs: nearer to one tone, and in the shade, so that they stand out from it."""
    shade = np.asarray(im).astype(float) * (0.7, 0.72, 0.86)
    return Image.blend(Image.fromarray(shade.astype("uint8")), Image.new("RGB", im.size, "#6a739f"), 0.22)


def wide(im, w):
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


def wall(middle):
    lit = middle.crop((1180, 660, 1660, 860))
    out = Image.new("RGB", (lit.width * 2, lit.height * 2))
    for i in range(2):
        for j in range(2):
            p = lit if i == 0 else lit.transpose(Image.FLIP_LEFT_RIGHT)
            out.paste(p if j == 0 else p.transpose(Image.FLIP_TOP_BOTTOM), (i * lit.width, j * lit.height))
    # It was painted in the first pink light: here the sun stands on it.
    px = np.asarray(out).astype(float)
    return Image.fromarray(np.clip((px - px.mean((0, 1))) * 0.8 + (244, 224, 196), 0, 255).astype("uint8"))


def shorter(piano, keep):
    """A shorter piano: its middle is left out, nothing is squeezed. `keep`: how much of its length stays."""
    side = round(piano.width * keep / 2)
    out = Image.new("RGBA", (side * 2, piano.height))
    out.paste(piano.crop((0, 0, side, piano.height)), (0, 0))
    out.paste(piano.crop((piano.width - side, 0, piano.width, piano.height)), (side, 0))
    return out


def tall(im, h):
    return im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)


def lined(im, wide, ink):
    """With a line of one colour round it, so that it stands off whatever is behind."""
    big = Image.new("RGBA", (im.width + 2 * wide + 4, im.height + 2 * wide + 4))
    big.paste(im, (wide + 2, wide + 2), im)
    a = big.getchannel("A").point(lambda v: 255 if v > 90 else 0)
    a = a.filter(ImageFilter.GaussianBlur(wide * 0.75)).point(lambda v: min(255, max(0, (v - 30) * 6)))
    out = Image.new("RGBA", big.size, ink)
    out.putalpha(a)
    out.alpha_composite(big)
    return out


def two(piano):
    h = 260
    him, her = (Image.open(HERE / f"mover.{i}.hip.webp").convert("RGBA") for i in (0, 1))
    him, her = tall(him, h), tall(her, round(h * her.height / him.height))
    p = tall(shorter(piano, 0.5), round(h * 0.62))
    out = Image.new("RGBA", (him.width + p.width + her.width, h + 30))
    x, foot = round(him.width * 0.74), h + 30
    out.alpha_composite(p, (x, foot - round(h * 0.88)))
    out.alpha_composite(him, (0, foot - him.height))
    out.alpha_composite(her, (x + p.width - round(her.width * 0.26), foot - her.height))
    return lined(out.crop(out.getbbox()), 6, "#fbf3e0")


def grand(piano):
    return lined(tall(shorter(piano, 0.62), 150), 4, "#fbf3e0")


def doorway(light=True):
    """An open door of the house, straight from the front: its dark red frame, and the lamp behind it, or none."""
    w, h = CELL
    im = Image.new("RGB", (w, h), "#5d1f22")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, w, 3), fill="#8a3a34")
    d.rectangle((0, 0, 3, h), fill="#8a3a34")
    d.rectangle((9, 9, w - 10, h), fill="#3a1418")
    top, foot = ((250, 214, 128), (232, 164, 74)) if light else ((60, 62, 92), (34, 36, 58))
    for y in range(12, h):
        k = (y - 12) / (h - 12)
        d.line((12, y, w - 13, y), fill=tuple(round(a + (b - a) * k) for a, b in zip(top, foot)))
    return im.convert("RGBA")


def head(name, box, h):
    im = Image.open(HERE / f"foe.{name}.webp").convert("RGBA")
    w, t = im.size
    return tall(im.crop((round(box[0] * w), round(box[1] * t), round(box[2] * w), round(box[3] * t))), h)


def put(cell, im, x, foot):
    """Its middle at x and its foot at `foot`, cut off at the cell's edges."""
    lay = Image.new("RGBA", cell.size)
    lay.paste(im, (round(x - im.width / 2), round(foot - im.height)), im)
    cell.alpha_composite(lay)


def lift(start):
    """The lift by the front door, set upright: it leans there, for the house was painted from below."""
    return start.transform((198, 236), Image.AFFINE, (1, -21 / 236, 208 + 21, 0, 1, 324), Image.BICUBIC)


def street(start):
    """The pavement before the house, with the shade of leaves on it."""
    bit = start.crop((1330, 562, 1920, 606))
    out = Image.new("RGB", (bit.width * 2, bit.height))
    out.paste(bit, (0, 0))
    out.paste(bit.transpose(Image.FLIP_LEFT_RIGHT), (bit.width, 0))
    return out


def signs(landing, start, middle, empty):
    w, h = CELL
    cells = {}
    c = doorway()
    put(c, lined(head("aunt.empty", (0.08, 0.0, 0.92, 0.27), 116), 2, "#2a1714"), w * 0.5, h + 5)
    cells["fight"] = c
    c = doorway()
    for name, box, tl, x in (("aunt.empty", (0.14, 0.0, 0.8, 0.22), 92, 0.17), ("keeper.stands", (0.2, 0.0, 0.76, 0.21), 98, 0.83), ("sitter.stands", (0.1, 0.0, 0.8, 0.24), 88, 0.5)):
        put(c, lined(head(name, box, tl), 2, "#2a1714"), w * x, h + 8)
    cells["hard"] = c
    door = landing.crop((1062, 150, 1250, 404))
    shut = door.resize((w, round(door.height * w / door.width)), Image.LANCZOS).crop((0, 0, w, h)).convert("RGBA")
    c = shut.copy()
    ImageDraw.Draw(c).text((w / 2, h / 2 + 2), "?", font=ImageFont.truetype(FONT, 118), fill="#fbf3e0", stroke_width=5, stroke_fill="#2a0f12", anchor="mm")
    cells["unknown"] = c
    cells["rest"] = empty.resize((w, h), Image.LANCZOS).convert("RGBA")
    c = doorway()
    put(c, tall(Image.open(HERE / "foe.crate.sits.webp").convert("RGBA"), 74), w * 0.5, h)
    d = ImageDraw.Draw(c)
    n = 6
    for i in range(n):
        x0 = 2 + i * (w - 4) / n
        x1 = 2 + (i + 1) * (w - 4) / n
        d.polygon([(x0 + 4, 2), (x1 + (4 if i < n - 1 else -4), 2), (x1, 40), (x0, 40)], fill="#f7ecd4" if i % 2 else "#b8472c")
        d.pieslice((x0, 30, x1, 52), 0, 180, fill="#f7ecd4" if i % 2 else "#b8472c")
    cells["shop"] = c
    c = middle.crop((536, 122, 560, 142)).resize((w, h)).convert("RGBA")
    put(c, tall(Image.open(HERE / "relic.cage.webp").convert("RGBA"), 126), w * 0.5, h)
    cells["find"] = c
    cells["boss"] = lift(start).resize((w, round(w * 236 / 198)), Image.LANCZOS).crop((0, 0, w, h)).convert("RGBA")
    out = Image.new("RGBA", (w * len(SIGNS), h))
    for i, k in enumerate(SIGNS):
        out.paste(cells[k], (i * w, 0))
    return out


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("world", type=Path)
    p.add_argument("--out", type=Path, default=HERE)
    a = p.parse_args()
    middle = one(a.world, "sets/keys/in-the-middle-*.png")
    start = Image.open(HERE / "bg.start.webp").convert("RGB")
    landing = one(a.world, "stage/landing-*.png")
    empty = one(a.world, "stage/floors-*.png").crop((1108, 797, 1268, 932))
    with tempfile.TemporaryDirectory() as tmp:
        piano = matte(sorted(a.world.glob("stage/piano-*.png"))[-1], tmp)
    made = {"floors": (quiet(wide(one(a.world, "stage/floors-*.png"), 1600)), 84), "far": (wide(one(a.world, "stage/far-*.png"), 1440), 84), "wall": (wall(middle), 80), "two": (two(piano), 90), "grand": (grand(piano), 88), "lift": (lift(start), 90), "street": (street(start), 82), "signs": (signs(landing, start, middle, empty), 90)}
    for name, (im, q) in made.items():
        to = a.out / f"map.{name}.webp"
        im.save(to, quality=q, method=6)
        print(to.name, im.size, to.stat().st_size // 1024, "kB")


if __name__ == "__main__":
    main()
