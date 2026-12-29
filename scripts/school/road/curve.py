"""How learners get better on the road: what a decision cost them, run by run, a line for each way.

    python scripts/school/road/curve.py RUN                       (what measure.ts wrote)
    python scripts/school/road/curve.py --bots knows,genre,lot    (our own players)

What a decision cost is told as a part of the chance there was: "3" means that of the runs it could still have won there, it gave away
three of a hundred. In runs of a hundred alone, whoever stands badly would look careful, for he has little left to give away. A decision
counts while the run is open: the best choice there still wins 2 to 98 of 100. The runs are the units of every margin.
"""
from __future__ import annotations

import argparse
import json
from collections import defaultdict
from pathlib import Path
from typing import Any, Iterable, Optional

import road

OPEN = (2.0, 98.0)
#: Student's 97.5% point by degrees of freedom: a handful of runs is no crowd.
T = {1: 12.71, 2: 4.30, 3: 3.18, 4: 2.78, 5: 2.57, 6: 2.45, 7: 2.36, 8: 2.31, 9: 2.26, 10: 2.23, 11: 2.20, 12: 2.18, 15: 2.13, 20: 2.09, 30: 2.04}


def student(df: int) -> float:
    return 1.96 if df > 60 else T[max(d for d in T if d <= df)]


Decided = dict[str, Any]


def ratio(pairs: Iterable[tuple[float, float]]) -> tuple[float, float]:
    """Sum over sum of the pairs, one of each run, and its 95% margin."""
    pairs = [p for p in pairs if p[1] > 0]
    n, over = len(pairs), sum(b for _, b in pairs)
    if not pairs:
        return 0.0, 0.0
    mean = sum(a for a, _ in pairs) / over
    if n < 2:
        return mean, 0.0
    return mean, student(n - 1) * (sum((a - mean * b) ** 2 for a, b in pairs) / (n - 1) / n) ** 0.5 / (over / n)


def given_away(runs: Iterable[Decided], what: Optional[Iterable[str]] = None) -> tuple[float, float, int]:
    """Of 100 chances there were, how many a decision gave away; its margin; how many decisions."""
    opened = [[r for r in run["rows"] if OPEN[0] <= r["best"] <= OPEN[1] and (what is None or r["what"] in what)] for run in runs]
    m, off = ratio((sum(100 * r["cost"] / r["best"] for r in rows), len(rows)) for rows in opened)
    return m, off, sum(map(len, opened))


#: What is told apart: the turns of fights, the deck, and the way there.
KINDS = {"fight": ("fight",), "deck": ("card", "relic", "shop", "upgrade"), "road": ("road", "rest", "event")}


def told(name: str, runs: list[Decided]) -> str:
    m, off, n = given_away(runs)
    kinds = "  ".join(f"{kind} {a:5.2f} +-{b:4.2f} ({c})" for kind, what in KINDS.items() for a, b, c in [given_away(runs, what)])
    far = sum(15 * (r["act"] - 1) + r["day"] for r in runs) / len(runs)
    return f"{name:>12}: {m:5.2f} +-{off:4.2f} of 100 ({n})  |  {kinds}  |  won {sum(r['won'] for r in runs)} of {len(runs)}, {far:.0f} stops far"


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run", nargs="?")
    p.add_argument("--bots")
    a = p.parse_args()
    by: dict[str, dict[int, list[Decided]]] = defaultdict(lambda: defaultdict(list))
    if a.bots:
        for who in a.bots.split(","):
            for path in (road.HOME / "bots").glob(f"{who}-*.cost.json"):
                by[who][0].append(json.loads(path.read_text()))
    else:
        for path in (road.HOME / a.run).glob("*-*/*.cost.json"):
            by[path.parent.name.rpartition("-")[0]][int(path.name.split(".")[0])].append(json.loads(path.read_text()))
    print("of 100 chances to win that there were, a decision gave away")
    for who, runs in by.items():
        if len(runs) > 1:
            for k in sorted(runs):
                print(told(f"{who} {k}", runs[k]))
        print(told(who, [r for some in runs.values() for r in some]))
    seconds = [r["seconds"] for runs in by.values() for some in runs.values() for r in some]
    if seconds:
        print(f"measured in {sum(seconds) / len(seconds):.0f} s of a core a run, {max(seconds)} at most")


if __name__ == "__main__":
    main()
