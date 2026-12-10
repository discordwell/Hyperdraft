"""The probes' table (players-probes.sh) against the expert's own runs on the same seeds.

    python3 notes/delve-balance/players-probes-table.py PROBES_DIR EXPERT_JSON

Each arm is paired with the expert (Hard, the same dev seeds): the share clearing each act with its Wilson 95%
interval, and McNemar's discordant counts (seeds only the arm clears / only the expert clears).
"""

import json
import math
import os
import sys


def wilson(k, n, z=1.96):
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return p, max(0.0, c - h), min(1.0, c + h)


def cleared(r, k):
    return r["result"] == "won" if k == 3 else (r["result"] == "won" or r["act"] > k)


def main(d, base_path):
    base = {r["seed"]: r for r in json.load(open(base_path))["runs"]}
    order = [l.split()[0] for l in open(os.path.join(d, "times.txt")) if l.strip() and l.split()[0] != "done"]
    print("| arm | clear Act 1 | only arm / only expert | clear Act 2 | only arm / only expert | win | cards taken a run | Drive Home raises a run | Salt ore dug a run in Act 2 |")
    print("|---|---|---|---|---|---|---|---|---|")
    rows = [("expert (baseline)", list(base.values()))]
    for arm in order:
        f = os.path.join(d, f"{arm}.json")
        if os.path.exists(f):
            rows.append((arm, json.load(open(f))["runs"]))
    for arm, runs in rows:
        n = len(runs)
        cells = []
        for k in (1, 2):
            c = sum(cleared(r, k) for r in runs)
            p, lo, hi = wilson(c, n)
            only_a = sum(cleared(r, k) and not cleared(base[r["seed"]], k) for r in runs)
            only_b = sum(cleared(base[r["seed"]], k) and not cleared(r, k) for r in runs)
            cells += [f"{100 * p:.0f}% [{100 * lo:.0f}, {100 * hi:.0f}]", f"{only_a} / {only_b}"]
        won = sum(r["result"] == "won" for r in runs)
        taken = sum(len(r["taken"]) for r in runs) / n
        drive = sum(1 for r in runs for z in r["raises"] if z["card"] == "delve_drive") / n
        a2 = [r for r in runs if any(x["act"] == 2 for x in r["fights"])]
        salt = sum(x["dug"] + x["quiet"] for r in a2 for x in r["fights"] if x["act"] == 2) / max(1, len(a2))
        print(f"| {arm} | " + " | ".join(cells) + f" | {won}/{n} | {taken:.1f} | {drive:.1f} | {salt:.1f} |")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
