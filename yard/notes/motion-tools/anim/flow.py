# Pauses and pops in captured moves (notes/motion-tools/capture.ts records): for every fighter, from a press until the
# page takes presses again,
# - a pause: 4 or more frames in a row (133 ms at 30 a second) in a painting that is not its rest, its feet unmoved by
#   half a pixel and its drawn box's height and width by a pixel from the first of them (the idles aside, which move
#   none of these): a figure held still mid-move;
# - a pop: a frame where the figure's drawn box jumps, against its feet, more than a tenth of its height at its top or
#   either side (a walk or a lunge moves the box with the feet, so only the painting's own change counts), with what
#   painting it came from and went to. A cut into a hit or an attack is a cut by design (notes/motion-design.md
#   4.7); a cut back to rest, or to the idle painting, is drawn from where the painting it left had its head (actors.ts
#   `returning`), which the box does not show, so those are listed apart.
# A pause that starts on the frame a figure cut into its painting is a blow's hit pause, held by design (4.7): it is
# marked so; a loss's last frame, held while the ink closes in, is left out.
# Usage, from yard/: python3 notes/motion-tools/anim/flow.py <capture dir> [scene...]
import json, os, sys

REACT = {"hit", "hurt", "stagger", "guard", "attack", "attack1", "attack2", "contact", "defeat", "boot"}


def rows(path):
    return [json.loads(l) for l in open(path) if l.strip()]


def scene(path):
    rs = rows(path)
    out = []
    pressed = next((i for i, r in enumerate(rs) if r["label"] not in ("before", "wait")), None)
    if pressed is None:
        return out
    track = {}
    rests = {f["who"]: f["pose"] for f in rs[max(0, pressed - 1)]["figures"]}
    for i, r in enumerate(rs[pressed:], pressed):
        # A loss's last frame holds while the ink closes in (§8.5): no move to pause in.
        if "iris" in r["fx"]:
            break
        for f in r["figures"]:
            if f["kind"] != "fighter" or f["box"] is None:
                continue
            track.setdefault(f["who"], []).append((i, r["t"], f))
    for who, seq in track.items():
        rest = rests.get(who, seq[0][2]["pose"])
        run = 0
        since = 0
        held = None
        for (i0, t0, a), (i1, t1, b) in zip(seq, seq[1:]):
            since = since + 1 if a["pose"] == b["pose"] else 0
            if i1 != i0 + 1:
                run = 0
                continue
            h = max(1, a["box"]["h"])
            ab, bb = a["box"], b["box"]
            jump = max(abs((ab["y"] - a["y"]) - (bb["y"] - b["y"])), abs((ab["x"] - a["x"]) - (bb["x"] - b["x"])), abs((ab["x"] + ab["w"] - a["x"]) - (bb["x"] + bb["w"] - b["x"])))
            if jump > 0.1 * h and not b["leaving"] and not b["ink"]:
                kind = "cut in" if b["pose"] in REACT and b["pose"] != a["pose"] else "return" if b["pose"] in (rest, "idle") and a["pose"] != b["pose"] else "pop"
                out.append(("jump", kind, who, b["id"], i1, round(t1), a["pose"], b["pose"], jump))
            # Measured from where the still began, so a slow settle (a sag, a creep) that moves under a pixel a frame counts
            # as moving once it has moved a pixel.
            held = a if run == 0 else held
            hb = held["box"]
            still = held["pose"] == b["pose"] and b["pose"] != rest and abs(held["x"] - b["x"]) < 0.5 and abs(held["y"] - b["y"]) < 0.5 and abs(hb["h"] - bb["h"]) < 1 and abs(hb["w"] - bb["w"]) < 1 and not b["leaving"]
            run = run + 1 if still else 0
            if run == 3:
                out.append(("pause", "hit pause" if since == run else "", who, b["id"], i1 - 3, round(seq[0][1]), b["pose"], "", 0))
    return out


def main():
    root = sys.argv[1]
    only = sys.argv[2:]
    for f in sorted(os.listdir(root)):
        report(root, f, only)


def report(root, f, only):
    if not f.endswith(".jsonl") or (only and f[:-6] not in only):
        return
    for o in scene(f"{root}/{f}"):
        kind, sub, who, id_, i, t, p0, p1, jump = o
        if kind == "pause":
            print(f"{f[:-6]:24} pause  {id_:14} from frame {i} in {p0}{' (from its first frame: a hit pause or a held pose)' if sub else ''}")
        elif sub != "cut in":
            print(f"{f[:-6]:24} {sub:6} {id_:14} frame {i} {p0} -> {p1} {jump:.0f} px")


if __name__ == "__main__":
    main()
