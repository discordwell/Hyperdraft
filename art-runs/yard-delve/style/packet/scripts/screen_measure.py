"""The composed screens' measures, with the art check's own measure (yard/tools/art/check/measure.py), unchanged.

Every number here is measure.py's, read on a whole composed screen as a plate (kind "plate"):

  hue spread      each hue band's share of the saturated pixels (the art check's hue-spread unit), and from it the
                  number of hues the screen holds: exp of the Shannon entropy of those shares (1 when one band holds
                  every saturated pixel, 12 when all twelve hold the same). Beside it, the lead band's share and the
                  bands that hold 5% or more.
  red plus orange the red and orange bands' share of all the screen's pixels, as the hue check reads a cast
  near-black      L* under 20
  chroma, strong  mean C*, and the share of saturated pixels
  busyness        Sobel edge share in the figure band (rows 430 to 880 of the 1920 x 1080 cover crop), the art check's
                  busyness unit, read here on the composed screen with its ground, figures and furniture in place

The anchor is the first game's accepted screens: the three composed fights of B cleared that the owner was shown and
answered "that's fine" (art-runs/yard-noir/review/b-quiet/img/screen_cleared*.jpg; docs/yard/noir/style/packet-B.md).
Those files are in the first game's art run, which a sparse lane does not check out; ANCHORS.json keeps their numbers,
measured by this script, so a lane without them still prints the line.
"""
import importlib.util
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
G = HERE.parents[4]  # the repository root
MEASURE = G / "yard/tools/art/check/measure.py"
BANDS = ["red", "orange", "yellow", "lime", "green", "emerald", "cyan", "azure", "blue", "violet", "magenta", "rose"]

_spec = importlib.util.spec_from_file_location("yard_art_measure", MEASURE)
M = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(M)


def hue_spread(colour):
    sat = colour["saturated"]
    shares = {b: (colour["bands"][b] / sat if sat > 0 else 0.0) for b in BANDS}
    h = -sum(p * math.log(p) for p in shares.values() if p > 0)
    lead = max(shares, key=shares.get)
    return {
        "hues": round(math.exp(h), 2),
        "lead": lead,
        "lead_share": round(shares[lead], 4),
        "over_5": [b for b in BANDS if shares[b] >= 0.05],
        "shares": {b: round(v, 4) for b, v in shares.items()},
    }


def screen(path):
    r = M.measure({"path": str(path), "kind": "plate"})
    if "error" in r:
        raise RuntimeError(f"{path}: {r['error']}")
    c = r["colour"]
    return {
        "hue": hue_spread(c),
        "red_orange": round(c["bands"]["red"] + c["bands"]["orange"], 4),
        "near_black": c["black"],
        "chroma": c["chroma"],
        "strong": c["saturated"],
        "busy_band": r["edges"]["edge_share_band"],
        "busy_frame": r["edges"]["edge_share"],
    }


def line(name, m):
    h = m["hue"]
    return (f"| {name} | {h['hues']:.2f} | {h['lead']} {100 * h['lead_share']:.0f}% | {', '.join(h['over_5'])} | "
            f"{100 * m['red_orange']:.1f}% | {100 * m['near_black']:.1f}% | {m['chroma']:.1f} | {100 * m['strong']:.1f}% | "
            f"{100 * m['busy_band']:.1f}% |")


HEAD = ("| screen | hues | lead band (of saturated) | bands at 5% or more | red plus orange | near-black | chroma | strong colour | busy (figure band) |\n"
        "|---|---|---|---|---|---|---|---|---|")


if __name__ == "__main__":
    print(HEAD)
    for p in sys.argv[1:]:
        print(line(Path(p).name, screen(p)))
