"""How long before its end a match was decided.

    python scripts/school/decided.py RUN... [--cores 8] [--part 1/3]        (``k.stood.json`` beside each match; the same command goes on)
    python scripts/school/decided.py RUN... --say

The card games' own meaning (docs/cards/count.md): a match is over after the turn from which on the later winner, before every further turn of either side, never stood below 90 of 100 again. A turn is one side's.
How it stood, two ways: ``judge``, the game's own look at a position, half through the winner's eyes and half through the other's, which is what the table in count.md stands on; and ``whole``, by what the winner could know, the match played to its end from there by
Regular on both sides, ``DEALS`` times.
Forty matches say 90 of 100 only to within 9, and one slip below it counts as open again: so ``whole`` calls a match decided rather too late than too early.
"""
from __future__ import annotations

import argparse
import json
import zlib
from collections.abc import Iterator
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path
from statistics import mean, median
from typing import Any

import measure
import run as school

from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match

DEALS, SURE = 40, 90


def turns(match: Match, log: list[str]) -> Iterator[tuple[int, str, Any]]:
    """The position in which each turn began, of either side: its number, whose it is, the game."""
    last = None
    for id in log:
        board = match.board(seat=match.guest)
        now = school.turn_of(board)
        if now != last and not school.starting(board):
            yield *now, match.game
            last = now
        match._again(id)


def one(path_: str) -> str:
    path = Path(path_)
    kept = school.read(path)
    setup, rules = school.setup_of(kept), table_game(kept["setup"]["game"])
    match = school.no_clock(Match("stood", setup))
    guest, decks = match.guest, dict(zip(match.seats, setup.decks))
    winner = guest if kept["over"]["won"] else next(s for s in match.seats if s != guest)
    other = next(s for s in match.seats if s != winner)
    rows, still = [], True
    for n, (turn, whose, game) in reversed(list(enumerate(turns(match, kept["log"])))):  # from the end: whole matches are asked only back to the last turn that was open
        seed = seed_for(setup.seed, f"stood:{n}", 0)
        judge = 50 * mean(rules.try_line(game, winner, (), seed + i) + 1 - rules.try_line(game, other, (), seed + i) for i in range(DEALS))
        whole = 100 * mean(measure.to_the_end(rules, game, winner, (), decks, seed + 1_000_000 + i) for i in range(DEALS)) if still else None
        still = still and whole >= SURE
        rows.append({"turn": turn, "whose": whose, "judge": round(judge, 1), "whole": whole})
    school.write(path.with_name(f"{path.stem}.stood.json"), json.dumps(rows[::-1]))
    return path_


def over_after(rows: list[dict[str, Any]], ruler: str) -> int:
    """How many turns had been played when it was decided."""
    return max((i + 1 for i, r in enumerate(rows) if r[ruler] is not None and r[ruler] < SURE), default=0)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("runs", nargs="+")
    p.add_argument("--cores", type=int, default=8)
    p.add_argument("--part", default="1/1")
    p.add_argument("--say", action="store_true")
    a = p.parse_args()
    found = [(path, kept) for run in a.runs for own in school.learners(school.open_run(run)[0]) for _, path, kept in school.matches(own)]
    beside = lambda path: path.with_name(f"{path.stem}.stood.json")
    if not a.say:
        part, parts = map(int, a.part.split("/"))
        todo = [str(path) for path, _ in found if not beside(path).exists() and zlib.crc32("/".join(path.parts[-3:]).encode()) % parts == part - 1]
        with ProcessPoolExecutor(a.cores) as pool:
            for i, f in enumerate(as_completed([pool.submit(one, x) for x in todo]), 1):
                f.result()
                if i % 20 == 0 or i == len(todo):
                    print(f"{i} of {len(todo)}", flush=True)
        return
    told = [(bool(kept["over"]["won"]), rows) for path, kept in found if (rows := school.read(beside(path)))]
    print(f"{len(told)} of {len(found)} matches")
    for ruler in ("judge", "whole"):
        for name, some in (("all", told), ("lost by the learner", [t for t in told if not t[0]]), ("won by the learner", [t for t in told if t[0]])):
            if len(some) < 8:
                continue
            at = [(over_after(rows, ruler), len(rows)) for _, rows in some]
            share = lambda test: "%.0f +-%.0f" % tuple(100 * x for x in measure.spread([float(test(x, n)) for x, n in at]))
            print(f"{ruler:>5}, {name:<19} ({len(some):3}): over after turn {median(x for x, _ in at):g} of {median(n for _, n in at):g}; turns after it: median {median(n - x for x, n in at):g}, mean {mean(n - x for x, n in at):.1f}; "
                  f"of 100 decided by turn 4 {share(lambda x, n: x <= 4)}, four turns and more played on {share(lambda x, n: n - x >= 4)}, open until the last turn {share(lambda x, n: n - x <= 1)}")


if __name__ == "__main__":
    main()
