"""The check's reader of whole-run files (check.md): act clears and wins, Wilson 95% intervals, and paired counts.

Reads either drive.ts rows (one JSON line a run: seed, result, fights[{c, won}]) or `pnpm sim:runs` JSON (rows with
seed, result, act). Act 1 is cleared by winning delve_fight_7 (the Great Tor), Act 2 by delve_fight_14 (Maren), the
run by winning delve_fight_20 (Aldous Stowe) (content/fights.ts). For sim:runs rows, which carry only the act a run
ended in: a run that ended in act 2 or later cleared Act 1, a won run cleared all three.

A run that stalled (drive.ts: a fight past 60 Works) counts as not won and as not clearing the act it stalled in.

    python3 notes/delve-balance/check/acts.py BASE.jsonl|BASE.json [ARM ...]

Paired counts are by seed: gained = won in the arm and not the base, lost = the reverse; p is the two-sided exact sign
test on the discordant seeds.
"""
import json
import math
import sys


def wilson(k, n):
    if n == 0:
        return (0.0, 0.0)
    z = 1.96
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (100 * (c - h), 100 * (c + h))


def sign_p(a, b):
    n = a + b
    if n == 0:
        return 1.0
    k = min(a, b)
    tail = sum(math.comb(n, i) for i in range(0, k + 1)) / 2 ** n
    return min(1.0, 2 * tail)


def load(path):
    out = {}
    if path.endswith(".jsonl"):
        for line in open(path):
            r = json.loads(line)
            won = {f["c"].replace("delve_", "") for f in r["fights"] if f["won"]}
            out[r["seed"]] = {
                "a1": "fight_7" in won,
                "a2": "fight_14" in won,
                "win": r["result"] == "won",
                "stalled": r["result"] in ("stalled", "capped"),
                "end": r["fights"][-1]["c"] if r["fights"] else "?",
            }
    else:
        d = json.load(open(path))
        for r in d["rows"]:
            won = r["result"] == "won"
            out[r["seed"]] = {"a1": won or r["act"] >= 2, "a2": won or r["act"] >= 3, "win": won, "stalled": r["result"] not in ("won", "lost"), "end": f"act {r['act']}"}
    return out


def line(name, rows, base=None):
    n = len(rows)
    parts = []
    for k in ("a1", "a2", "win"):
        c = sum(1 for r in rows.values() if r[k])
        lo, hi = wilson(c, n)
        parts.append(f"{k} {100 * c / n:5.1f}% [{lo:4.1f}, {hi:4.1f}]")
    s = f"{name:28s} n={n:4d}  " + "  ".join(parts) + f"  stalled {sum(1 for r in rows.values() if r['stalled'])}"
    if base is not None:
        common = [x for x in rows if x in base]
        for k in ("a1", "win"):
            g = sum(1 for x in common if rows[x][k] and not base[x][k])
            l_ = sum(1 for x in common if base[x][k] and not rows[x][k])
            s += f"  | {k}: +{g}/-{l_} p={sign_p(g, l_):.3g}"
    return s


if __name__ == "__main__":
    base = load(sys.argv[1])
    print(line(sys.argv[1].split("/")[-1], base))
    for a in sys.argv[2:]:
        print(line(a.split("/")[-1], load(a), base))
