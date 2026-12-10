#!/usr/bin/env python3
"""Save the grounds drawn in code (drawn.py) as the treatment's place pictures, 1920 x 1080, into ../final/ as
bg.<act>.<place>.png and ../drawn/, so the art check reads their busyness beside the painted pictures. Nothing here
is generated."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import drawn as D  # noqa: E402

HERE = Path(__file__).resolve().parent.parent
W, H = 1920, 1080
PLAN = {"doors": [(0.25, 0.14, "eyes", "shut"), (0.25, 0.86, "none", "passed"), (0.42, 0.86, "person", "reach"),
                  (0.58, 0.14, "eyes", "lamp"), (0.58, 0.86, "crate", "reach"), (0.75, 0.14, "eyes", "far"), (0.75, 0.86, "eyes", "far")], "at": 0.42}
for name, im in (("bg.act1.deep_cells", D.ground_block(W, H, 0.66)), ("bg.act2.offices", D.ground_offices(W, H, 0.66)),
                 ("bg.act3.yard", D.ground_yard(W, H, 0.66)), ("bg.home.block", D.ground_home(W, H, 0.66)),
                 ("bg.run.fire_plan", D.fire_plan(W, H, PLAN))):
    for folder in ("final", "drawn"):
        (HERE / folder).mkdir(exist_ok=True)
        im.convert("RGB").save(HERE / folder / f"{name}.png")
    print(name)
