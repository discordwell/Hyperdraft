"""Brings the art run's pictures into the client: python3 yard/games/santa/art/pictures.py, from the repository's root.

Figures, cut out (art-runs/yard-santa/cut): trimmed to what is painted and made as large as the page draws them on a sharp screen, all poses of one
figure at one scale, so that the stage can lay one in the other's place. Rooms (art-runs/yard-santa/rooms): as wide as a page. Writes
client/pictures/*.webp and client/pictures.ts, which names each. Run it again when a picture comes or changes.
"""
import re, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
RUN, OUT = ROOT / "art-runs/yard-santa", ROOT / "yard/games/santa/client/pictures"
HIM = ("act", "swing", "guard", "hit", "open", "dry")
# A picture's pixel against the page's at the largest a figure is drawn, twice over for a sharp screen.
SCALE = 0.5
# What a pose must be drawn at to be as large as the same figure at rest: a wide sheet holds it smaller than a tall one does. Measured on the sheets.
SAME = {}

def key(p):
    if p.stem == "santa": return "santa.rest"
    if p.stem in HIM: return f"santa.{p.stem}"
    m = re.fullmatch(r"([a-z]+)-([a-z]+)", p.stem)
    return f"{m[1]}.{m[2]}" if m else f"{p.stem}.rest"

def foot(im):
    """Where the stage stands it: the middle of what is painted in the lowest 6 %, as a share of its width (packages/shell/src/stage/drawing.ts)."""
    a = im.getchannel("A").point(lambda v: 255 if v > 16 else 0)
    low = a.crop((0, im.height - max(1, round(im.height * 0.06)), im.width, im.height)); px = low.load()
    xs = [x for x in range(low.width) for y in range(low.height) if px[x, y]]
    return round(sum(xs) / max(1, len(xs)) / im.width, 3)

def main():
    OUT.mkdir(exist_ok=True)
    rows = {}
    for p in sorted((RUN / "cut").glob("*.png")):
        k, im = key(p), Image.open(p).convert("RGBA")
        im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox())
        s = SCALE * SAME.get(k, 1)
        rows[k] = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    for p in sorted((RUN / "devs-cut").glob("*.png")):
        im = Image.open(p).convert("RGBA")
        im = im.crop(im.getbbox()); im.thumbnail((620, 460), Image.LANCZOS); rows[f"asleep.{p.stem}"] = im
    for p in sorted((RUN / "rooms").glob("*.webp")):
        im = Image.open(p).convert("RGB"); rows[f"room.{p.stem}"] = im
    for k, im in rows.items(): im.save(OUT / f"{k}.webp", quality=84, method=6)
    lines = [f'  "{k}": {{ url: new URL("./pictures/{k}.webp", import.meta.url).href, w: {im.width}, h: {im.height}{f", foot: {foot(im)}" if im.mode == "RGBA" else ""} }},' for k, im in sorted(rows.items())]
    (OUT.parent / "pictures.ts").write_text("// Written by yard/games/santa/art/pictures.py: every painted picture of the fight, by who and in which pose, its size, and where its feet are, as a share of its width.\n\nexport type Picture = { readonly url: string; readonly w: number; readonly h: number; readonly foot?: number };\n\nexport const PICTURES: Readonly<Record<string, Picture>> = {\n" + "\n".join(lines) + "\n};\n")
    print(len(rows), "pictures,", sum(f.stat().st_size for f in OUT.glob("*.webp")) // 1024, "KB")

main()
