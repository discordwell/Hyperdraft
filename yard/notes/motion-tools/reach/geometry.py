# Every fighter painting's geometry as the stage measures it at load (packages/client/src/stage/actors.ts `measure`): the
# alpha box, the feet's middle, the head's span in the top 15%, where the alpha ends furthest left and right, and the
# finals' manifest entry it is placed by. The unit tests stand the real figures on the stage with these numbers
# (test/stage/reach.test.ts: a blow's weapon end meets its victim), since Node reads no images.
# Usage, from yard/:
#   python3 notes/motion-tools/reach/geometry.py "$YARD_ART_OUT" > packages/client/test/stage/art-geometry.json
import json, os, sys
from PIL import Image
import numpy as np

HEAD_DEEP = 0.15  # layout/encounter.ts HEAD.deep


def measure(path):
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    s = min(1, 256 / max(w, h))
    cw, ch = max(1, round(w * s)), max(1, round(h * s))
    a = np.asarray(im.resize((cw, ch), Image.BILINEAR))[:, :, 3]
    solid = a > 16
    ys, xs = np.nonzero(solid)
    if len(ys) == 0:
        return None
    top, bottom, left, right = int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())
    band = max(1, round((bottom - top) * 0.06))
    fy, fx = np.nonzero(solid[bottom - band + 1 : bottom + 1, left : right + 1])
    feet = (fx.mean() + left + 0.5) if len(fx) else (left + right + 1) / 2
    hy, hx = np.nonzero(solid[top : top + max(1, round((bottom - top) * HEAD_DEEP)) + 1, left : right + 1])
    head_left, head_right = int(hx.min()) + left, int(hx.max()) + left
    edge = max(1, round((right - left) * 0.03))

    def end_at(x0, x1):
        yy, _ = np.nonzero(solid[top : bottom + 1, x0 : x1 + 1])
        return ((yy.mean() + top + 0.5) if len(yy) else (top + bottom + 1) / 2) / s

    r = lambda v: round(float(v), 2)
    return {
        "top": r(top / s), "bottom": r((bottom + 1) / s), "left": r(left / s), "right": r((right + 1) / s),
        "feetX": r(feet / s), "headLeft": r(head_left / s), "headRight": r((head_right + 1) / s),
        "ends": {"left": r(end_at(left, left + edge - 1)), "right": r(end_at(right - edge + 1, right))},
        "width": w, "height": h,
    }


def main():
    art = sys.argv[1]
    m = json.load(open(os.path.join(art, "manifest.json")))
    out = {"from": "final/B manifest.json and its char.<id>.<pose>.webp, measured as actors.ts measure() does", "stage": m["stage"], "characters": {}}
    for cid, c in sorted(m["characters"].items()):
        poses = {}
        for p in c["poses"]:
            f = os.path.join(art, f"char.{cid}.{p}.webp")
            if os.path.exists(f):
                g = measure(f)
                if g is not None:
                    poses[p] = g
        out["characters"][cid] = {"placed": {k: c[k] for k in ("height", "canvas", "baseline", "anchor", "facing")}, "poses": poses}
    json.dump(out, sys.stdout, indent=None, separators=(",", ":"))
    sys.stdout.write("\n")


main()
