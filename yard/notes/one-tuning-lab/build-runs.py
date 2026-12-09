# The build's whole-run readings (one tuning, 2026-12-08): reads sim:runs JSON (rows) and prints the win rate with its
# Wilson 95% interval, where runs ended (lost by act), and paired differences on the seeds two files share.
#
#   python3 notes/one-tuning-lab/build-runs.py out/build/expert-hard-dev100.json [out/build/expert-regular-dev100.json]
import json, math, sys
from collections import Counter

def wilson(k, n, z=1.96):
    if n == 0:
        return (0.0, 0.0)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (100 * (c - h), 100 * (c + h))

def read(path):
    rows = json.load(open(path))["rows"]
    return {r["seed"]: r for r in rows}

files = [(p, read(p)) for p in sys.argv[1:]]
for path, rows in files:
    n = len(rows)
    won = sum(1 for r in rows.values() if r["result"] == "won")
    lo, hi = wilson(won, n)
    lost = Counter(r["act"] for r in rows.values() if r["result"] == "lost")
    capped = sum(1 for r in rows.values() if r["result"] == "capped")
    act1boss = [r for r in rows.values() if r["result"] == "lost" and r["act"] == 1 and r["day"] == 12]
    print(f"{path}: won {won} of {n} = {100 * won / max(1, n):.1f}% [{lo:.1f}, {hi:.1f}]; lost by act {dict(sorted(lost.items()))}; capped {capped}; Act 1 deaths at its boss {len(act1boss)}")
if len(files) == 2:
    (pa, a), (pb, b) = files
    common = sorted(set(a) & set(b))
    d = [(b[s]["result"] == "won") - (a[s]["result"] == "won") for s in common]
    m = sum(d) / max(1, len(d))
    sd = math.sqrt(sum((x - m) ** 2 for x in d) / max(1, len(d) - 1))
    se = sd / math.sqrt(max(1, len(d)))
    print(f"paired ({pb} minus {pa}) on {len(common)} seeds: {100 * m:+.1f} [{100 * (m - 1.96 * se):+.1f}, {100 * (m + 1.96 * se):+.1f}] points")
