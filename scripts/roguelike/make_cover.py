"""Cut the first YARD game's shelf cover from its own art.

The cover is the game's title picture: the Flats district plate with Augie
standing on it, as the title screen draws them (the finals' manifest's
height and baseline), cropped to 16:10 and written as WebP to the path the
game's manifest names as its `cover` (yard/games/<id>/game.json). The site's
build copies it beside the game's page, where the shelf and the front door
load it.

    python3 scripts/roguelike/make_cover.py <game id> <finals folder>

The finals folder is the frozen art the game's release pin names, with its
LFS files pulled, for example art-runs/yard-noir/final/B-frozen-story3. The
game is named by its id, so renaming the game changes nothing here.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SIZE = (1200, 750)  # 16:10
FEET = 0.86  # Augie's feet, as a share of the plate's height
AUGIE_X = 0.52  # his anchor, as a share of the plate's width
CROP = (0.10, 0.16, 0.74)  # the crop's left and top edges and its width, as shares of the plate


def cover_path(game_id: str) -> Path:
    """Where the game's manifest keeps its cover."""
    manifest = json.loads((ROOT / "yard" / "games" / game_id / "game.json").read_text())
    if "cover" not in manifest:
        sys.exit(f"yard/games/{game_id}/game.json names no cover")
    return ROOT / manifest["cover"]


def main(game_id: str, finals: Path) -> None:
    out = cover_path(game_id)
    plate = Image.open(finals / "bg.district.flats.webp").convert("RGB")
    augie = Image.open(finals / "char.augie.idle.webp").convert("RGBA")
    entry = json.loads((finals / "manifest.json").read_text())["characters"]["augie"]

    pw, ph = plate.size
    # Height is the figure's share of the plate, measured from the canvas top to its baseline.
    scale = entry["height"] * ph / entry["baseline"]
    fig = augie.resize((round(augie.width * scale), round(augie.height * scale)), Image.LANCZOS)
    x = round(AUGIE_X * pw - entry["anchor"] * scale)
    y = round(FEET * ph - entry["baseline"] * scale)
    plate.paste(fig, (x, y), fig)

    left, top, width = round(CROP[0] * pw), round(CROP[1] * ph), round(CROP[2] * pw)
    canvas = plate.crop((left, top, left + width, top + round(width * SIZE[1] / SIZE[0])))

    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.resize(SIZE, Image.LANCZOS).save(out, "WEBP", quality=80, method=6)
    print(f"{out.relative_to(ROOT)} {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], Path(sys.argv[2]))
