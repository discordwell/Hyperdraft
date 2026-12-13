#!/usr/bin/env python3
"""The composed screens' half of `pnpm yard art check` (tools/art/check/*.ts): it measures and decides nothing.

  screen.py measure JOBS.json [-j N]   one line of JSON per job, in order

A composed screen is a whole game screen as the player sees it: its ground, its figures and its furniture together.
It is measured whole, by measure.py's own functions (imported, unchanged), so a screen's numbers are the numbers the
art check reads on a plate. Each job is {"path", "widths"?, "mask"?, "line"?}:

  colour   measure.py's colour of the whole picture, and from it the hues the screen holds: exp of the Shannon entropy
           of the saturated pixels' shares of the twelve hue bands (1 when one band holds every saturated pixel, 12
           when all twelve hold the same), the lead band and the bands that hold 5% or more
  edges    measure.py's plate edges: the screen cover-cropped to 1920 x 1080, Sobel on luma, the edge share of the
           frame and of the figure band (rows 430 to 880)
  width    the width it is read at. The cover crop scales the screen by s = max(1920 / w, 1080 / h), and an upscale
           fattens edges: the first game's accepted screens read 10.5% in the figure band at their own 1920 wide,
           11.2% resized to 1440 wide and 12.1% at 1024. So a screen is held to the accepted screens read at its own
           scale, said as the width of a 16:9 screen at that scale: 1920 / s.
  widths   the same screen resized to each width (Lanczos, its own aspect) and its figure band read again: how the
           accepted screens are recorded at each width a game ships
  mask     a picture of the screen's size, the figures over 127. Each figure (a connected part of FIGURE px or more,
           left to right) gets its outline reading (T6-outline): the CIE76 difference between the local means just
           inside and just outside its alpha edge (4 px rings, means over 9 px windows, read at each pixel of the
           edge), its median, and the share of the edge under `line` (10 when not given).
  band     with a mask, the figure band in two parts (ask T7-band-under-feet): the row of the cover crop where the
           lowest figure's feet stand, and the band's edge share carried by the rows above it, where the figures
           stand, and by the rows under their feet (the page's plates, rule and hand), each in points of the band's
           whole reading, so the two add up to it.
"""
import argparse
import importlib.util
import json
import math
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

_spec = importlib.util.spec_from_file_location("yard_art_measure", Path(__file__).resolve().parent / "measure.py")
M = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(M)

RING = 4  # px: the rings just inside and just outside a figure's alpha edge
WINDOW = 9  # px: the local means are taken over this square
FIGURE = 400  # px: a mask's part smaller than this is a speck, not a figure
MARGIN = 16  # px kept round a figure when it is cut out to be read: past RING and WINDOW, so the reading is the same


def hues(colour):
    """The hues a screen holds, from measure.py's colour (its rounded band shares, as the stage's scripts read them)."""
    sat = colour["saturated"]
    shares = {b: (colour["bands"][b] / sat if sat > 0 else 0.0) for b in M.BANDS}
    h = -sum(p * math.log(p) for p in shares.values() if p > 0)
    lead = max(shares, key=shares.get)
    return {
        "held": round(math.exp(h), 2),
        "lead": lead,
        "lead_share": round(shares[lead], 4),
        "over_5": [b for b in M.BANDS if shares[b] >= 0.05],
    }


def read_width(w, h):
    s = max(M.W / w, M.H / h)
    return round(M.W / s)


def outline(lab_img, fig, line):
    """One figure's edge on its ground: the difference of the local means across its alpha edge."""
    inside = fig & ~ndimage.binary_erosion(fig, iterations=RING)
    outside = ndimage.binary_dilation(fig, iterations=RING) & ~fig
    edge = fig & ~ndimage.binary_erosion(fig, iterations=1)

    def local(sel):
        w = ndimage.uniform_filter(sel.astype(float), WINDOW)
        return np.stack([ndimage.uniform_filter(lab_img[..., c] * sel, WINDOW) for c in range(3)], -1) / np.maximum(w, 1e-6)[..., None]

    d = np.linalg.norm(local(inside) - local(outside), axis=-1)[edge]
    if d.size == 0:
        return None
    return {"median": round(float(np.median(d)), 1), "under": round(float((d < line).mean()), 3), "edge": int(d.size)}


def figures(rgb, mask_path, line):
    m = Image.open(mask_path)
    if m.size != (rgb.shape[1], rgb.shape[0]):
        return {"error": f"the mask is {m.size[0]}x{m.size[1]}, the screen {rgb.shape[1]}x{rgb.shape[0]}"}
    a = np.asarray(m.convert("L")) > 127
    lbl, n = ndimage.label(a)
    sizes = ndimage.sum(a, lbl, range(1, n + 1)) if n else []
    out = []
    for j, sl in enumerate(ndimage.find_objects(lbl) if n else []):
        if sizes[j] < FIGURE:
            continue
        y0, y1 = max(0, sl[0].start - MARGIN), min(a.shape[0], sl[0].stop + MARGIN)
        x0, x1 = max(0, sl[1].start - MARGIN), min(a.shape[1], sl[1].stop + MARGIN)
        fig = lbl[y0:y1, x0:x1] == j + 1
        r = outline(M.lab(rgb[y0:y1, x0:x1]), fig, line)
        if r is not None:
            out.append({"box": [int(sl[1].start), int(sl[0].start), int(sl[1].stop), int(sl[0].stop)], "pixels": int(sizes[j]), **r})
    out.sort(key=lambda f: (f["box"][0], f["box"][1]))
    return {"figures": out}


def feet_row(mask_path, size):
    """The screen row just under the lowest figure of the mask (a part of FIGURE px or more), or None."""
    m = Image.open(mask_path)
    if m.size != size:
        return None
    a = np.asarray(m.convert("L")) > 127
    lbl, n = ndimage.label(a)
    if n == 0:
        return None
    sizes = ndimage.sum(a, lbl, range(1, n + 1))
    rows = [sl[0].stop for j, sl in enumerate(ndimage.find_objects(lbl)) if sizes[j] >= FIGURE]
    return max(rows) if rows else None


def band_split(im, feet):
    """The figure band's edge share in two parts at the feet's row of the cover crop: above it, and under it."""
    s = max(M.W / im.width, M.H / im.height)
    y0 = (math.ceil(im.height * s) - M.H) // 2
    lo, hi = M.BAND_ROWS
    at = int(min(hi, max(lo, round(feet * s - y0))))
    e = M.edges(M.luma(np.asarray(M.cover(im)).astype(float)))
    whole = (hi - lo) * e.shape[1]
    return {"feet": at, "figures": round(float(e[lo:at].sum()) / whole, 4), "under": round(float(e[at:hi].sum()) / whole, 4)}


def measure(job):
    path = Path(job["path"])
    try:
        im, _ = M.open_image(path)
    except Exception as e:  # an unreadable file is a fault for the TS side to report
        return {"path": str(path), "error": f"{type(e).__name__}: {e}"}
    im = im.convert("RGB")
    c = M.colour(M.colour_pixels(im, False, (0, 1, 0, 1), False))
    out = {
        "path": str(path),
        "size": list(im.size),
        "width": read_width(*im.size),
        "colour": c,
        "hues": hues(c),
        "edges": M.plate_edges(im),
    }
    widths = job.get("widths") or []
    if widths:
        at = {}
        for w in widths:
            q = im if w == im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
            at[str(w)] = M.plate_edges(q)["edge_share_band"]
        out["at"] = at
    if job.get("mask"):
        try:
            r = figures(np.asarray(im).astype(float), job["mask"], float(job.get("line", 10)))
        except Exception as e:
            r = {"error": f"{type(e).__name__}: {e}"}
        if "error" in r:
            out["mask_error"] = r["error"]
        else:
            out["figures"] = r["figures"]
            feet = feet_row(job["mask"], im.size)
            if feet is not None:
                out["band"] = band_split(im, feet)
    return out


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=("measure",))
    ap.add_argument("jobs", help="the jobs file")
    ap.add_argument("-j", type=int, default=2, help="processes at once (default 2)")
    a = ap.parse_args(argv)
    jobs = json.loads(Path(a.jobs).read_text())
    if a.j <= 1 or len(jobs) <= 1:
        for r in map(measure, jobs):
            print(json.dumps(r), flush=True)
        return 0
    with ProcessPoolExecutor(min(a.j, os.cpu_count() or 1)) as ex:
        for r in ex.map(measure, jobs, chunksize=1):
            print(json.dumps(r), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
