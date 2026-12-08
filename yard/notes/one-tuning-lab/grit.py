# Lab script (one-tuning, 2026-12-08): what a point of Grit is worth, read off whole runs (lab-runs.ts rows).
# A point of Grit adds 1 to every attack hit after it is gained (the hitBonus status), so a point gained by turn T is
# worth the attack hits on turns T and after: read here fight by fight, by act and tier. Also: the Grit held by turn,
# and Grit's share of the damage dealt (the Grit held each turn times the hits that turn, over the damage; an upper
# bound, since the Grit is read as the turn's highest).
#   python3 notes/one-tuning-lab/grit.py RUNS.json [RUNS.json ...]
import json, sys, os


def mean(xs):
    return sum(xs) / len(xs) if xs else float("nan")


def load(path):
    if path.endswith(".jsonl"):
        lines = [json.loads(x) for x in open(path) if x.strip()]
        head = lines[0]
        head["rows"] = lines[1:]
        return head
    return json.load(open(path))


for path in sys.argv[1:]:
    d = load(path)
    rows = d["rows"]
    print(f"## {os.path.basename(path)} ({d['dial']} / {d['form']} / {d['skill']} / {d['difficulty']})")
    print("act tier | fights | enemy HP | hits | a Grit point by turn 1 / 3 / 6 (hits after; fights that reach it) | Grit held at turn 1/3/6 (median) | Grit's share of damage")
    for act in (1, 2, 3):
        for tier in ("normal", "elite", "boss"):
            fs = [f for r in rows for f in r["fights"] if f["act"] == act and f["tier"] == tier and f["won"]]
            if not fs:
                continue
            cells = []
            held = []
            for T in (1, 3, 6):
                reach = [f for f in fs if f["turns"] >= T]
                after = [sum(f["hitsBy"][T - 1:]) for f in reach]
                cells.append(f"{mean(after):5.1f} ({len(reach)})")
                g = sorted(f["gritBy"][T - 1] if len(f["gritBy"]) >= T else 0 for f in reach)
                held.append(g[len(g) // 2] if g else 0)
            share = []
            for f in fs:
                tot = sum(f["dealtTurns"])
                if tot <= 0:
                    continue
                gd = sum((f["gritBy"][i] if i < len(f["gritBy"]) else 0) * h for i, h in enumerate(f["hitsBy"]))
                share.append(min(1.0, gd / tot))
            print(f" {act} {tier:6} | {len(fs):5} | {mean([f['enemyHp'] for f in fs]):6.0f} | {mean([f['hits'] for f in fs]):5.1f} | " + " / ".join(cells) + f" | {held[0]}/{held[1]}/{held[2]} | {100 * mean(share):.0f}%")
    print()
