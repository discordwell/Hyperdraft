# The largest move of a figure's head from one frame to the next (the owner, 2026-12-07, BRIEF 5.16; this stage's task:
# "the head never jumps more than a few pixels in a frame"), read from capture.ts's records taken at 60 frames a second
# (YARD_MOTION_FPS=60: a screen's frame). The head is the probe's `crown`: the top middle of the painting shown, as drawn
# with every lean, scale, breath and return (actors.ts `crown`); the stage punch, which moves the whole picture, is left
# out. For each fighter that is hit or strikes:
# - into: a blow's frame (a cut into a hit, raise or strike painting, or a new number while in one: a burst's next
#   blow) and the 250 ms before it (the wind-up, the travel and the cut itself, by design: notes/motion-design.md 4.6,
#   4.7);
# - follow: later frames while it still shows the painting it took on the blow (a striker's follow-through, a victim's
#   spring back after the hit pause, fast by design);
# - back: every frame from its first change of painting after that: the way back to rest (into a recover painting,
#   back to rest), a walk home after a blow.
# Each move is read twice: the head on the canvas, and the head against the feet (what the painting, its lean and its
# return do, without a walk or a lunge carrying the whole figure).
# A figure being killed (leaving) is left out. Usage, from yard/:
#   python3 notes/motion-tools/anim5/jumps.py <capture dir> [scene...]   (prints one row per scene and figure)
import json, math, os, sys

FPS = 60
# A blow's wind-up and travel: a boss's lead is 220 ms (shared/theme/weight.ts ACT_LEAD).
LEAD = 250
CUT = {"hit", "hurt", "stagger", "guard", "attack", "attack1", "attack2", "contact", "boot", "jab"}


def rows(path):
    return [json.loads(l) for l in open(path) if l.strip()]


def figure_moves(rs, fps):
    """For each fighter with a blow on it or by it: (frame, head move px, head move against its feet px, poses, phase)."""
    seq = {}
    pops = [len(r["pops"]) for r in rs]
    for i, r in enumerate(rs):
        for f in r["figures"]:
            if f["kind"] != "fighter" or f.get("crown") is None or f["leaving"]:
                continue
            seq.setdefault(f["who"], []).append((i, f))
    out = {}
    for who, s in seq.items():
        # A blow's frame: the cut into a hit or strike painting, or a new number while in one (a burst's next blow).
        blows = []
        for (i0, a), (i1, b) in zip(s, s[1:]):
            if i1 == i0 + 1 and b["pose"] in CUT and (a["pose"] != b["pose"] or pops[i1] > pops[i0]):
                blows.append(i1)
        if not blows:
            continue
        moves = []
        held = None
        for (i0, a), (i1, b) in zip(s, s[1:]):
            if i1 in blows:
                held = b["pose"]
            if i1 != i0 + 1 or i1 < blows[0] - LEAD * fps // 1000:
                continue
            ca, cb = a["crown"], b["crown"]
            d = math.hypot(cb["x"] - ca["x"], cb["y"] - ca["y"])
            rel = math.hypot((cb["x"] - b["x"]) - (ca["x"] - a["x"]), (cb["y"] - b["y"]) - (ca["y"] - a["y"]))
            phase = "into" if any(0 <= c - i1 <= LEAD * fps // 1000 for c in blows) else "follow" if b["pose"] == held else "back"
            if phase == "back":
                held = None
            moves.append((i1, d, rel, a["pose"], b["pose"], phase, b["id"]))
        out[who] = moves
    return out


def report(path, name, fps):
    res = []
    for who, moves in figure_moves(rows(path), fps).items():
        back = [m for m in moves if m[5] == "back"]
        follow = [m for m in moves if m[5] == "follow"]
        res.append((name, who, moves[0][6], max(back, key=lambda m: m[1]) if back else None, max(back, key=lambda m: m[2]) if back else None, max(follow, key=lambda m: m[1]) if follow else None, max(moves, key=lambda m: m[1])))
    return res


def main():
    d = sys.argv[1]
    only = sys.argv[2:]
    names = sorted(f[:-6] for f in os.listdir(d) if f.endswith(".jsonl"))
    for n in names:
        if only and n not in only:
            continue
        for name, who, idv, head, rel, fol, allm in report(f"{d}/{n}.jsonl", n, FPS):
            h = f"{head[1]:5.1f} px f{head[0]} ({head[3]}->{head[4]})" if head else "-"
            r = f"{rel[2]:5.1f} px f{rel[0]} ({rel[3]}->{rel[4]})" if rel else "-"
            f = f"{fol[1]:5.1f} ({fol[4]})" if fol else "-"
            print(f"{name:24s} {str(who):6s} {idv:15s} back: head {h:38s} on its feet {r:38s} | follow-through {f:18s} | any {allm[1]:5.1f} ({allm[3]}->{allm[4]})")


if __name__ == "__main__":
    main()
