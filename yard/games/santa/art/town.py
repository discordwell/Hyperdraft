"""Brings the painted town into the client: python3 yard/games/santa/art/town.py, from the repository's root.

The painter's pieces (art-runs/yard-santa/town/<area>, with <area>.json beside it: how large, where the foot is, where the sleeper's window is) are
cut at twice the board's size already, each lit and dark. Copies them to client/town and writes client/town.ts, which names each. A skylight's
light and a picture's yellow are measured here. An area that is not in this checkout stays as it is.
"""
import json, shutil
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
RUN, OUT = ROOT / "art-runs/yard-santa/town", ROOT / "yard/games/santa/client/town"

def pane(im):
    """The open skylight: the box round what is yellow in the upper half, x, y, w, h."""
    px = im.load()
    at = [(x, y) for y in range(im.height // 2) for x in range(im.width) if px[x, y][3] > 250 and px[x, y][0] > 235 and px[x, y][1] > 200 and px[x, y][2] < 90]
    xs, ys = [p[0] for p in at], [p[1] for p in at]
    return [min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)]

# The four roads of a painted ground lie where the painter put them, some rows of houses too near one another: the ground is stretched and pressed
# from top to bottom, between these heights in the picture (first) and on the board (second), so that all rows have the same room (board.ts LAND).
BANDS = {
    "suburb": ([0, 0.15, 0.226, 0.27, 0.392, 0.44, 0.655, 0.71, 0.898, 1], [0, 0.15, 0.252, 0.297, 0.468, 0.512, 0.684, 0.732, 0.908, 1]),
    "city": ([0, 0.216, 0.352, 0.385, 0.583, 0.62, 0.752, 0.808, 0.98, 1], [0, 0.168, 0.292, 0.325, 0.51, 0.545, 0.726, 0.776, 0.955, 1]),
}
def ground(area):
    im = Image.open(RUN / area / "ground.webp").convert("RGB")
    if area not in BANDS: return im
    out, (src, to) = Image.new("RGB", im.size), BANDS[area]
    for a, b, c, d in zip(src, src[1:], to, to[1:]):
        y0, y1 = round(c * im.height), round(d * im.height)
        out.paste(im.resize((im.width, y1 - y0), Image.LANCZOS, box=(0, a * im.height, im.width, b * im.height)), (0, y0))
    return out

# The glass office of the city has two floors, and two floors say that a fight there is hard.
LEFT_OUT = {("city", "office")}

def main():
    lines = []
    for area in ("village", "suburb", "city"):
        facts = json.loads((RUN / f"{area}.json").read_text())
        (OUT / area).mkdir(parents=True, exist_ok=True)
        ground(area).save(OUT / area / "ground.webp", quality=86, method=6)
        lines.append(f"  {area}: {{")
        for name, f in facts.items():
            if f["kind"] == "ground" or (area, name) in LEFT_OUT: continue
            for file in (f"{name}.webp", f"{name}.dark.webp"): shutil.copyfile(RUN / area / file, OUT / area / file)
            window = f.get("window") or (pane(Image.open(RUN / area / f"{name}.webp").convert("RGBA")) if f["kind"] == "skylight" else None)
            url = lambda file: f'new URL("./town/{area}/{file}.webp", import.meta.url).href'
            lines.append(f'    {name}: {{ kind: "{f["kind"]}", w: {f["w"]}, h: {f["h"]}, foot: {f["foot"]}{f", window: {window}" if window else ""}, lit: {url(name)}, dark: {url(f"{name}.dark")} }},')
        lines.append("  },")
    # One stands before every hard house (the painter's, 2026-12-25), in the pieces' own pixels.
    men = json.loads((RUN / "plain/snowman/snowman.json").read_text())
    for a in men: shutil.copyfile(RUN / f"plain/snowman/{a}.webp", OUT / a / "snowman.webp")
    snowmen = "".join(f'  {a}: {{ w: {m["w"]}, h: {m["h"]}, foot: {m["foot"]}, url: new URL("./town/{a}/snowman.webp", import.meta.url).href }},\n' for a, m in men.items())
    grounds = "".join(f'  {a}: new URL("./town/{a}/ground.webp", import.meta.url).href,\n' for a in ("village", "suburb", "city"))
    (OUT.parent / "town.ts").write_text(
        "// Written by yard/games/santa/art/town.py: every painted piece of the three towns, by area and name. Its size in its own pixels (two to one of the\n"
        "// board), where it stands on the snow, and the window of whoever sleeps there (of a skylight: its light), x, y, w, h.\n\n"
        'export type Area = "village" | "suburb" | "city";\n'
        'export type Piece = { readonly kind: "low" | "tall" | "office" | "skylight" | "machine" | "last" | "thing" | "lamp" | "station"; readonly w: number; readonly h: number; readonly foot: number; readonly window?: readonly [number, number, number, number]; readonly lit: string; readonly dark: string };\n\n'
        f"export const GROUND: Readonly<Record<Area, string>> = {{\n{grounds}}};\n\n"
        f"/** The one that stands before every hard house. */\nexport const SNOWMAN: Readonly<Record<Area, {{ readonly w: number; readonly h: number; readonly foot: number; readonly url: string }}>> = {{\n{snowmen}}};\n\n"
        "export const TOWN: Readonly<Record<Area, Readonly<Record<string, Piece>>>> = {\n" + "\n".join(lines) + "\n};\n")
    print(sum(f.stat().st_size for f in OUT.rglob("*.webp")) // 1024, "KB")

main()
