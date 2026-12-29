"""How learners get better: what a turn cost them, match by match, a line for each way.

    python scripts/school/curve.py RUN [--block 4]

The first hand is no turn: it costs everybody next to nothing, and is left out. A turn counts while the match is open: the best line there still wins between 10 and 97 of 100. In a lost position nothing costs anything any more,
and whoever throws a match away early would look careful for the rest of it. What a turn cost is the sum over its decisions.
A block is four matches: both decks across the table, each from both seats.
"""
from __future__ import annotations

import argparse
from collections import defaultdict
from pathlib import Path
from typing import Any, Callable, Iterable

import run as school
from measure import spread

OPEN = (10.0, 97.0)


def turns(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """The open turns of a match, each with what it cost in all and by its parts."""
    by: dict[Any, list[dict[str, Any]]] = {}
    for r in rows:
        by.setdefault((r["phase"], r["turn"]), []).append(r)
    out = []
    for (phase, turn), rs in by.items():
        if phase != "mulligan" and OPEN[0] <= rs[0]["best"] <= OPEN[1]:
            parts: dict[str, float] = defaultdict(float)
            for r in rs:
                for name, cost in r["parts"].items():
                    parts[name] += cost
            out.append({"phase": phase, "turn": turn, "cost": sum(r["cost"] for r in rs), "parts": dict(parts), "rows": rs})
    return out


def load(folder: Path) -> list[dict[str, Any]]:
    """Every measured match: the way, the learner, which match of theirs, who won, and its open turns."""
    out = []
    for own in school.learners(folder):
        way, _, n = own.name.rpartition("-")
        for k, path, kept in school.matches(own):
            rows = school.read(path.with_name(f"{k}.cost.json"))
            if rows is not None:
                setup = school.setup_of(kept)
                out.append({"way": way, "learner": int(n), "k": k, "won": bool(kept["over"]["won"]), "foe": setup.decks[1 - setup.guest], "seat": setup.guest, "turns": turns(rows)})
    return out


def a_turn(matches: Iterable[dict[str, Any]], part: str | None = None) -> tuple[float, float, int]:
    """What an open turn cost over these matches, its 95% margin (the matches being the units), and how many turns that are."""
    matches = [m for m in matches if m["turns"]]
    if not matches:
        return 0.0, 0.0, 0
    of = lambda t: t["cost"] if part is None else t["parts"].get(part, 0.0)
    sums, counts = [sum(of(t) for t in m["turns"]) for m in matches], [len(m["turns"]) for m in matches]
    n, mean = len(matches), sum(sums) / sum(counts)
    if n < 2:
        return mean, 0.0, sum(counts)
    off = (sum((s - mean * c) ** 2 for s, c in zip(sums, counts)) / (n - 1) / n) ** 0.5 / (sum(counts) / n)  # a ratio of two sums
    return mean, 1.96 * off, sum(counts)


def against(matches: list[dict[str, Any]], way: str, base: str, lo: int = 1, hi: int = 999) -> tuple[float, float, int]:
    """What a turn cost more, or less, than those of ``base`` who had the same deals: the mean over the matches both have played, its margin, and how many."""
    by = {(m["way"], m["learner"], m["k"]): sum(t["cost"] for t in m["turns"]) / len(m["turns"]) for m in matches if m["turns"] and lo <= m["k"] <= hi}
    apart = [cost - by[base, n, k] for (w, n, k), cost in by.items() if w == way and (base, n, k) in by]
    return (*spread(apart), len(apart)) if len(apart) > 1 else (0.0, 0.0, len(apart))


def blocks(matches: list[dict[str, Any]], size: int) -> list[tuple[int, int]]:
    most = max((m["k"] for m in matches), default=0)
    return [(a, min(most, a + size - 1)) for a in range(1, most + 1, size)]


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--block", type=int, default=4)
    a = p.parse_args()
    folder, _ = school.open_run(a.run)
    matches = load(folder)
    ways = sorted({m["way"] for m in matches})
    pick: Callable[..., list] = lambda way, lo=1, hi=999: [m for m in matches if m["way"] == way and lo <= m["k"] <= hi]
    print("wins of 100 given away on an open turn, and matches won")
    print(f"{'matches':>10} " + "".join(f"{way:>26}" for way in ways))
    for lo, hi in [*blocks(matches, a.block), (1, 999)]:
        row = []
        for way in ways:
            these = pick(way, lo, hi)
            m, off, n = a_turn(these)
            row.append(f"{m:6.2f} +-{off:4.2f} ({n:4}) {sum(x['won'] for x in these):3}/{len(these):<3}")
        print(f"{f'{lo}-{hi}' if hi < 999 else 'all':>10} " + "".join(f"{r:>26}" for r in row))
    if "none" in ways:
        print("\nthe same deals, against those who remember nothing")
        half = max(m["k"] for m in matches) // 2
        for way in ways:
            if way != "none":
                print(f"{way:>10} " + "; ".join(f"{name} {d:+.2f} +-{off:.2f} ({n})" for name, lo, hi in (("first half", 1, half), ("second half", half + 1, 999), ("all", 1, 999)) for d, off, n in [against(matches, way, "none", lo, hi)]))
    names = sorted({name for m in matches for t in m["turns"] for name in t["parts"]})
    print("\nby what was decided, first half of the matches against the second")
    half = max(m["k"] for m in matches) // 2
    for way in ways:
        print(f"{way:>10} " + "; ".join(f"{name} {a_turn(pick(way, 1, half), name)[0]:.2f} -> {a_turn(pick(way, half + 1), name)[0]:.2f}" for name in names))
    for way in ways:
        for foe in sorted({m["foe"] for m in matches}):
            these = [m for m in pick(way) if m["foe"] == foe]
            print(f"{way:>10} against {foe}: {a_turn(these)[0]:.2f}, won {sum(m['won'] for m in these)} of {len(these)}")


if __name__ == "__main__":
    main()
