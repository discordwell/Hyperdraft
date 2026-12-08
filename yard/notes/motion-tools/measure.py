# The motion stage's measure (notes/motion-design.md, part 1): reads capture.ts's records and says, for each figure,
# how far its head, chest and feet move from where they stand at rest and for how long. The head is the top middle of
# the pose's painted box, the chest 60% of the way up it, the feet the rig's feet; the figure's turn is applied about
# the feet. Usage, from yard/: python3 notes/motion-tools/measure.py <capture out> [scene...]
import json, math, sys, os

FRAME = 1000 / 30


def points(f):
    b = f["box"]
    if b is None:
        return None
    x, y, r = f["x"], f["y"], f["rotation"]
    lx = b["x"] + b["w"] / 2 - x
    ly = b["y"] - y
    rot = lambda px, py: (x + px * math.cos(r) - py * math.sin(r), y + px * math.sin(r) + py * math.cos(r))
    return {"head": rot(lx, ly), "chest": rot(lx * 0.6, ly * 0.6), "feet": (x, y), "h": b["h"]}


def load(out, scene):
    return [json.loads(l) for l in open(f"{out}/{scene}.jsonl") if l.strip()]


def who(f):
    return f"{f['who']}:{f['id']}" if f["kind"] == "fighter" else f"{f['kind']}:{f['who']}:{f['id']}"


def idle_report(rows):
    """Peak-to-peak range of each point over the record, and its fastest speed, per figure."""
    tracks = {}
    for r in rows:
        for f in r["figures"]:
            p = points(f)
            if p is None:
                continue
            tracks.setdefault(who(f), []).append((r["t"], p, f["pose"]))
    print(f"{'figure':28s} {'height':>6s} {'head x':>7s} {'head y':>7s} {'chest y':>7s} {'feet x':>6s} {'feet y':>6s} {'head px/s':>9s}  frames")
    for k, tr in tracks.items():
        rng = lambda sel: max(sel(p) for _, p, _ in tr) - min(sel(p) for _, p, _ in tr)
        speed = max((math.dist(tr[i + 1][1]["head"], tr[i][1]["head"]) / ((tr[i + 1][0] - tr[i][0]) / 1000) for i in range(len(tr) - 1) if tr[i + 1][0] > tr[i][0]), default=0)
        print(f"{k:28s} {tr[0][1]['h']:6.0f} {rng(lambda p: p['head'][0]):7.1f} {rng(lambda p: p['head'][1]):7.1f} {rng(lambda p: p['chest'][1]):7.1f} {rng(lambda p: p['feet'][0]):6.1f} {rng(lambda p: p['feet'][1]):6.1f} {speed:9.1f}  {len(tr)}")


def move_report(rows, threshold=6.0):
    """Each figure's moves: runs of frames where a point stands more than `threshold` px from its rest (above the breath, which moves a head up to 5 px), or its pose or flash differs."""
    rest = {}
    for r in rows[:3]:
        for f in r["figures"]:
            p = points(f)
            if p is not None and who(f) not in rest:
                rest[who(f)] = (p, f["pose"])
    events = {}
    for r in rows:
        for f in r["figures"]:
            k = who(f)
            p = points(f)
            if p is None or k not in rest:
                continue
            p0, pose0 = rest[k]
            d = {n: (p[n][0] - p0[n][0], p[n][1] - p0[n][1]) for n in ("head", "chest", "feet")}
            moving = any(math.hypot(*v) > threshold for v in d.values()) or f["pose"] != pose0 or f["flash"] or f["ink"] or f["drain"] > 0
            ev = events.setdefault(k, [])
            if moving:
                if not ev or ev[-1]["end"] < r["n"] - 1:
                    ev.append({"start": r["n"], "t0": r["t"], "end": r["n"], "t1": r["t"], "label": r["label"], "poses": [], "flash": 0, "max": {n: (0.0, 0.0) for n in d}, "pops": set()})
                e = ev[-1]
                e["end"], e["t1"] = r["n"], r["t"]
                if not e["poses"] or e["poses"][-1][0] != f["pose"]:
                    e["poses"].append((f["pose"], round(r["t"] - e["t0"])))
                e["flash"] += 1 if f["flash"] else 0
                for n, v in d.items():
                    if math.hypot(*v) > math.hypot(*e["max"][n]):
                        e["max"][n] = v
                for pop in r["pops"]:
                    e["pops"].add(pop["text"])
    for k, ev in events.items():
        for e in ev:
            ms = e["t1"] - e["t0"] + FRAME
            mx = "  ".join(f"{n} {v[0]:+.0f},{v[1]:+.0f}" for n, v in e["max"].items())
            poses = " ".join(f"{p}@{t}" for p, t in e["poses"])
            print(f"{k:24s} f{e['start']:>3d}-{e['end']:<3d} {e['label'][:14]:14s} {ms:5.0f} ms  {mx}  poses {poses}  flash {e['flash']}f  {' '.join(sorted(e['pops']))}")


if __name__ == "__main__":
    out = sys.argv[1]
    scenes = sys.argv[2:] or sorted(f[:-6] for f in os.listdir(out) if f.endswith(".jsonl"))
    for s in scenes:
        rows = load(out, s)
        print(f"\n== {s}: {len(rows)} frames, {rows[0]['t']:.0f} to {rows[-1]['t']:.0f} ms")
        if s.startswith("rest"):
            idle_report(rows)
        else:
            move_report(rows)
