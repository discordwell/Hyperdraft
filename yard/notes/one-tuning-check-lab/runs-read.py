# The one-tuning check (2026-12-08): what the design's targets read off whole runs, from read-runs.ts JSON (the lab's
# replay of sim:runs --runlog logs), one block a file and the pair on shared seeds.
#
#   python3 runs-read.py BEFORE.json AFTER.json
import json, math, sys, statistics

POWERS = ["bad_temper", "the_long_con", "dead_to_rights", "on_the_payroll", "airtight_case"]


def wilson(k, n, z=1.96):
    if n == 0:
        return (0.0, 0.0)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (100 * (c - h), 100 * (c + h))


def q(xs, p):
    if not xs:
        return float("nan")
    s = sorted(xs)
    return s[min(len(s) - 1, max(0, int(round(p * (len(s) - 1)))))]


def biggest(f):
    return max(f["dealt"]) if f["dealt"] else 0


def block(path):
    runs = json.load(open(path))
    runs = runs["runs"] if isinstance(runs, dict) else runs
    n = len(runs)
    won = sum(r["result"] == "won" for r in runs)
    lo, hi = wilson(won, n)
    deaths = {a: sum(r["result"] == "lost" and r["act"] == a for r in runs) for a in (1, 2, 3)}
    a1lo, a1hi = wilson(deaths[1], n)
    print(f"{path.split('/')[-1]}: n {n}, won {won} = {100 * won / max(1, n):.1f}% [{lo:.1f}, {hi:.1f}]; deaths by act {deaths} (Act 1 {100 * deaths[1] / max(1, n):.1f}% [{a1lo:.1f}, {a1hi:.1f}])")
    for tier in ("boss", "elite", "normal"):
        bt = [biggest(f) for r in runs for f in r["fights"] if f["tier"] == tier]
        by_act = {a: [biggest(f) for r in runs for f in r["fights"] if f["tier"] == tier and f["act"] == a] for a in (1, 2, 3)}
        meds = " / ".join(f"{statistics.median(v):.0f}" if v else "-" for v in by_act.values())
        print(f"  biggest turn, {tier}: by act median {meds}; all P90 {q(bt, 0.9):.0f}, max {max(bt) if bt else 0} (n {len(bt)})")
    for a in (1, 2, 3):
        reached = [r for r in runs if any(f["act"] == a for f in r["fights"])]
        el = [sum(1 for f in r["fights"] if f["act"] == a and f["tier"] == "elite") for r in reached]
        hp = [f["hpIn"] - f["hpOut"] for r in reached for f in r["fights"] if f["act"] == a and f["tier"] == "elite"]
        if reached:
            dist = {k: el.count(k) for k in sorted(set(el))}
            print(f"  Act {a}: reached {len(reached)}; elites fought a run {statistics.mean(el):.2f} {dist}; HP an elite cost {statistics.mean(hp) if hp else float('nan'):.1f}")
    pw = [sum(1 for c in r["acts"][-1]["deck"] if c.rstrip("+") in POWERS) if r["acts"] else 0 for r in runs]
    print(f"  powers held at the end: mean {statistics.mean(pw):.2f}; runs with none {pw.count(0)}")
    grit = [max(f["grit"]) if f["grit"] else 0 for r in runs for f in r["fights"] if f["tier"] == "boss"]
    print(f"  Grit at the bosses (each fight's highest): median {statistics.median(grit) if grit else 0}, P90 {q(grit, 0.9)}")
    dutch = sum(1 for r in runs if any(f["played"].get("dutch_courage", 0) + f["played"].get("dutch_courage+", 0) > 0 for f in r["fights"]))
    print(f"  runs that played Dutch Courage: {dutch}")
    return {r["seed"]: r for r in runs}


def pair(a, b, f, label):
    s = sorted(set(a) & set(b))
    if len(s) < 2:
        return
    d = [f(b[k]) - f(a[k]) for k in s]
    m = sum(d) / len(d)
    sd = math.sqrt(sum((x - m) ** 2 for x in d) / (len(d) - 1))
    se = sd / math.sqrt(len(d))
    print(f"paired {label} on {len(s)} seeds: {100 * m:+.1f} [{100 * (m - 1.96 * se):+.1f}, {100 * (m + 1.96 * se):+.1f}] points")


blocks = [block(p) for p in sys.argv[1:]]
if len(blocks) == 2:
    pair(blocks[0], blocks[1], lambda r: r["result"] == "won", "won")
    pair(blocks[0], blocks[1], lambda r: r["result"] == "lost" and r["act"] == 1, "Act 1 death")
