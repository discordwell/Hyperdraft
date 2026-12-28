"""What a changed rule or card does to one deck: the same deals played under the rules of an older commit and under today's.

    python scripts/table/before_after.py hearthstone Warrior 0ef09401ec^            Regular on both seats, ten minutes
    python scripts/table/before_after.py hearthstone Warrior HEAD --kind hh --seconds 2400    Hard; HEAD against what is not committed yet

The deck plays each other deck from both seats. A deal that ends the same way under both rules says nothing about the change, so what counts is
how many turned to wins and how many to losses; with 800 matches a difference of 4 of 100 is seen. A deck list that was changed is dealt
otherwise: then the deals are no longer the same, and it takes twice as many. Two processes at nice 12.
"""
from __future__ import annotations

import argparse
import io
import json
import subprocess
import sys
import tarfile
import tempfile
import time
from collections import Counter
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parents[2]


def play(root: str, game: str, deck: str, kind: str, seconds: float, out: str) -> None:
    """One side of it, in a process of its own: the rules are those that lie under ``root``."""
    sys.path[:0] = [root, f"{root}/scripts/table"]
    import count
    from src.ai.core import bench
    rules, until, round_ = count.table_game(game), time.time() + seconds, 0
    registry = bench.load(game)
    pairs = [p for p in count.pairs(registry, rules) if deck in p]
    if not pairs:
        raise SystemExit(f"no deck {deck!r}; there are {sorted({d for p in count.pairs(registry, rules) for d in p})}")
    with open(out, "w") as f:
        while time.time() < until:
            for pair in pairs:
                if time.time() < until:
                    r = count.play(registry, rules, {"decks": pair, "kind": kind, "round": round_, "judged": False}, 77)
                    f.write(json.dumps({k: r.get(k) for k in ("decks", "round", "winner", "error")}) + "\n")
                    f.flush()
            round_ += 1


def page(deck: str, files: list[Path]) -> None:
    before, now = ({(tuple(r["decks"]), r["round"]): r for r in map(json.loads, f.read_text().splitlines())} for f in files)
    both = [k for k in before if k in now and before[k]["winner"] is not None and now[k]["winner"] is not None]
    won = lambda side, k: side[k]["winner"] == k[0].index(deck)
    turned = Counter((won(before, k), won(now, k)) for k in both)
    print(f"{deck}: {len(both)} deals. Won before {sum(won(before, k) for k in both)}, now {sum(won(now, k) for k in both)}; "
          f"{turned[False, True]} turned to wins, {turned[True, False]} to losses. Broke off: {sum(bool(r['error']) for s in (before, now) for r in s.values())}")
    for foe in sorted({d for pair, _ in both for d in pair} - {deck}):
        of = [k for k in both if foe in k[0]]
        print(f"  {foe}: {sum(won(before, k) for k in of)} and {sum(won(now, k) for k in of)} of {len(of)}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("game")
    parser.add_argument("deck")
    parser.add_argument("commit", help="the rules before")
    parser.add_argument("--kind", choices=("rr", "hh"), default="rr", help="Regular (rr) or Hard (hh) on both seats")
    parser.add_argument("--seconds", type=float, default=600)
    parser.add_argument("--play", nargs=2, metavar=("ROOT", "OUT"), help=argparse.SUPPRESS)
    a: Any = parser.parse_args()
    if a.play:
        play(a.play[0], a.game, a.deck, a.kind, a.seconds, a.play[1])
        return 0
    with tempfile.TemporaryDirectory() as folder:
        old = Path(folder) / "old"
        packed = subprocess.run(["git", "archive", a.commit, "src", "scripts/table"], cwd=HERE, check=True, capture_output=True).stdout
        tarfile.open(fileobj=io.BytesIO(packed)).extractall(old, filter="data")
        files = [Path(folder) / "before.jsonl", Path(folder) / "now.jsonl"]
        sides = [subprocess.Popen(["nice", "-n", "12", sys.executable, __file__, a.game, a.deck, a.commit, "--kind", a.kind, "--seconds", str(a.seconds),
                                   "--play", str(root), str(out)], cwd=root) for root, out in zip((old, HERE), files)]
        if any([p.wait() for p in sides]):
            return 1
        page(a.deck, files)
    return 0


if __name__ == "__main__":
    sys.exit(main())
