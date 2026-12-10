"""This draft's plates, drawn in code. Three are the kept style's own, drawn by its own functions
(art-runs/yard-beast/style/gloss/compose/grounds.py); two are this draft's:

- `bg.offices.monitors`: the kept Offices with the story's screens on: every monitor shows his video (synthesis 5.2),
  and the shelter door has its small screen beside it (12, "a shelter door"). The video inside the video is a flat
  plum mop with a grin on a teal body, the size of a thumbnail: it reads as him and adds almost no edge.
- `bg.cells.post`: the guard post's wall at the foot of the stair, where the floor's plan hangs (story 6.1).
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from frame import *  # noqa: E402,F403
import importlib.util  # noqa: E402

_spec = importlib.util.spec_from_file_location("gloss_grounds", GLOSS / "grounds.py")
gg = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(gg)

PW, PH = gg.PW, gg.PH
WALL_FOOT = gg.WALL_FOOT


def on_screen(d, box, u=2):
    """A small monitor showing his video: a bezel, a pale screen, him in it waving, and a play triangle under him."""
    x0, y0, x1, y1 = box
    d.rectangle(box, fill=mix(DOOR_D, INK, .3), outline=INK, width=3 * u)
    sx0, sy0, sx1, sy1 = x0 + 6 * u, y0 + 6 * u, x1 - 6 * u, y1 - 6 * u
    d.rectangle((sx0, sy0, sx1, sy1), fill=mix(TILE, PAPER, .45))
    w, h = sx1 - sx0, sy1 - sy0
    cx = sx0 + w * .5
    d.rectangle((cx - w * .2, sy0 + h * .55, cx + w * .2, sy1), fill=TEAL)  # his boilersuit
    d.ellipse((cx - w * .24, sy0 + h * .12, cx + w * .24, sy0 + h * .7), fill=(122, 74, 128))  # his mop of plum fur
    d.chord((cx - w * .13, sy0 + h * .36, cx + w * .13, sy0 + h * .58), 0, 180, fill=PAPER)  # his grin
    d.rectangle((cx - w * .06, sy0 + h * .05, cx - w * .02, sy0 + h * .2), fill=PINK)  # his chalk
    d.ellipse((cx + w * .24, sy0 + h * .2, cx + w * .36, sy0 + h * .38), fill=LILAC_D)  # a waving hand
    play_triangle(d, sx0 + w * .1, sy1 - h * .12, h * .16, PAPER)
    d.line((sx0 + w * .2, sy1 - h * .12, sx1 - w * .06, sy1 - h * .12), fill=PAPER, width=2 * u)


def offices_monitors(W, H):
    im = gg.offices(W, H)
    d = ImageDraw.Draw(im)
    fy = H * WALL_FOOT
    # the shelter door's small screen, beside it on the wall
    on_screen(d, (W * .675, H * .23, W * .735, H * .315))
    # the office's monitors, on the wall above the cabinets, every one on his video
    for x in (.035, .11, .775, .85):
        on_screen(d, (W * x, H * .12, W * (x + .06), H * .205))
    # a desk monitor on the notice board's shelf
    return im


def cells_post(W, H):
    """The guard post's wall, in the Deep Cells' own paint: a cream frieze, green gloss, a pool-tile dado, the
    blue-grey concrete floor; one strip light."""
    im = Image.new("RGB", (W, H), WALL)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, H * .07), fill=CEIL)
    d.rectangle((0, H * .07, W, H * .3), fill=CREAM)
    gg.strips(d, W, H, (True, True, True))
    gg.tiles(d, (0, H * .62, W, H * .86), H * .04, TILE, mix(TILE, PAPER, .22))
    gg.floor(im, W, H, H * .86, FLOOR_L, FLOOR, .14)
    return im


PLATES = {
    "bg.cells.hall": gg.cells,
    "bg.offices.monitors": offices_monitors,
    "bg.yard.gate": gg.yard,
    "bg.block.home": gg.block,
    "bg.cells.post": cells_post,
}


def draw(name):
    """A plate at the tool's plate size, drawn at twice that and reduced."""
    return PLATES[name](PW * SS, PH * SS).resize((PW, PH), Image.LANCZOS)
