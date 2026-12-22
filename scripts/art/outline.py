"""Finds the figure in each painting and writes its outline, for the glass panes of Hearthstone.

    python scripts/art/outline.py <out.json> <painting.png>...

An outline is an SVG path on a square of 1000, holes left out, with the place its head is near (the middle of the rays
behind it). Names already in the file are kept unless given again. Needs rembg, opencv and numpy (nothing the server needs).
"""
import json
import os
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

SIDE = 640


def outline(path: Path, session) -> dict:
    picture = Image.open(path).convert("RGB").resize((SIDE, SIDE), Image.LANCZOS)
    alpha = np.asarray(remove(picture, session=session).getchannel("A"), np.float32) / 255
    mask = cv2.GaussianBlur(alpha, (0, 0), 3.2) > 0.5
    for solid, least in ((True, 0.012), (False, 0.004)):  # crumbs belong to the ground, small holes to the figure
        count, label, stats, _ = cv2.connectedComponentsWithStats((mask == solid).astype(np.uint8))
        for i in range(1, count):
            if stats[i, 4] < SIDE * SIDE * least:
                mask[label == i] = not solid
    mask = (cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 3.5) > 0.5).astype(np.uint8)
    if not mask.any():
        return {"d": "", "at": [500, 400], "part": 0}
    ys, xs = np.nonzero(mask)
    top, tall = ys.min(), ys.max() - ys.min()
    head = xs[ys < top + tall * 0.4]
    # A border keeps a figure that runs off the picture closed along its edge.
    lines, _ = cv2.findContours(cv2.copyMakeBorder(mask, 2, 2, 2, 2, cv2.BORDER_REPLICATE), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    k, path_ = 1000 / SIDE, ""
    for line in lines:
        points = np.clip((cv2.approxPolyDP(line, 1.1, True)[:, 0] - 2) * k, -4, 1004).round().astype(int)
        if len(points) > 2:
            path_ += "M" + "L".join(f"{x} {y}" for x, y in points) + "Z"
    return {"d": path_, "at": [round(float(head.mean()) * k), round((top + tall * 0.3) * k)], "part": round(float(mask.mean()), 2)}


def main() -> None:
    out, pictures = Path(sys.argv[1]), [Path(p) for p in sys.argv[2:]]
    found = json.loads(out.read_text()) if out.exists() else {}
    session = new_session(os.environ.get("MODEL", "isnet-general-use"))  # birefnet-general-lite finds dark figures on dark ground
    for picture in pictures:
        found[picture.stem] = outline(picture, session)
        out.write_text(json.dumps(found, separators=(",", ":"), sort_keys=True).replace("},", "},\n"))


if __name__ == "__main__":
    main()
