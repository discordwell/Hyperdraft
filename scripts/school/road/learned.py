"""Did a group get better? The question as it was fixed before the runs were looked at (docs/school/road-1.md).

    python scripts/school/road/learned.py RUN [--early 1-3] [--late 4-6] [--against none,again] [--but-last]

Learner n of every group plays the same runs. For each learner: what a decision gave away (curve.py) in its late runs less what it gave
away in its early ones. From that is taken the same of the learners with its number in the control groups. Six such differences, one a
number, are what the margin is made of (Student's, 95%). A learner without all of its runs is left out, and so is his number.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from curve import given_away, student  # first: ``road`` puts the folder above in front, which has a curve.py too
import road


def span(said: str) -> range:
    first, last = map(int, said.split("-"))
    return range(first, last + 1)


def mean_off(xs: list[float]) -> str:
    n, m = len(xs), sum(xs) / len(xs)
    off = student(n - 1) * (sum((x - m) ** 2 for x in xs) / (n - 1) / n) ** 0.5
    return f"{m:+.2f} +-{off:.2f} ({n} learners)" + ("  <- the margin leaves nothing out" if m + off < 0 or m - off > 0 else "")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--early", default="1-3")
    p.add_argument("--late", default="4-6")
    p.add_argument("--against", default="none,again")
    p.add_argument("--but-last", action="store_true", help="without the last fight, where our quick player is a poor judge of who plays better than he does")
    a = p.parse_args()
    early, late, controls = span(a.early), span(a.late), a.against.split(",")
    runs: dict[tuple[str, int], dict[int, dict]] = {}
    for path in (road.HOME / a.run).glob("*-*/*.cost.json"):
        way, _, n = path.parent.name.rpartition("-")
        one = json.loads(path.read_text())
        if a.but_last:
            one["rows"] = [r for r in one["rows"] if (r["act"], r["day"]) != (3, 15)]
        runs.setdefault((way, int(n)), {})[int(path.name.split(".")[0])] = one
    ways = sorted({way for way, _ in runs})
    if missing := [c for c in controls if c not in ways]:
        raise SystemExit(f"{a.run} has no group {', '.join(missing)}")
    whole = [n for n in sorted({n for _, n in runs}) if all(k in runs.get((way, n), {}) for way in ways for k in (*early, *late))]
    print(f"{len(whole)} numbers of {len({n for _, n in runs})} have all their runs in every group")
    if len(whole) < 2:
        return
    of = lambda way, n, ks: given_away([runs[way, n][k] for k in ks])[0]
    won = lambda way, ks: sum(runs[way, n][k]["won"] for n in whole for k in ks)
    change = {(way, n): of(way, n, late) - of(way, n, early) for way in ways for n in whole}
    level = {(way, n): of(way, n, (*early, *late)) for way in ways for n in whole}
    for way in ways:
        print(f"{way:>8}: early {sum(of(way, n, early) for n in whole) / len(whole):.2f}, late {sum(of(way, n, late) for n in whole) / len(whole):.2f}; won {won(way, early)} and {won(way, late)} of {len(whole) * len(early)} and {len(whole) * len(late)}")
    base = lambda of_all, n, but="": [of_all[c, n] for c in controls if c != but]
    print("\nTHE QUESTION: the change of a group less that of its controls (below nothing: it learned)")
    for way in (w for w in ways if w not in controls):
        print(f"{way:>8}: {mean_off([change[way, n] - sum(base(change, n)) / len(controls) for n in whole])}")
    print("\nbeside it, hints: the level over all runs less that of its controls")
    for way in (w for w in ways if w not in controls):
        print(f"{way:>8}: {mean_off([level[way, n] - sum(base(level, n)) / len(controls) for n in whole])}")
    if len(controls) == 2:
        one, two = controls
        print(f"\nwhat chance alone does ({two} less {one}): change {mean_off([change[two, n] - change[one, n] for n in whole])}; level {mean_off([level[two, n] - level[one, n] for n in whole])}")


if __name__ == "__main__":
    main()
