"""The dearest mistakes of newcomers: for each rule that holds, how often it was broken where it could have been kept, and what it was worth in just those turns.

    python scripts/school/mistakes.py RUN [--ways none]

From the bank of turns (``bank.py``, ``claims.py``), which knows for each what else could have been done. "Worth there" is asked in the turns where the rule was broken: a rule can be true on average and
right to break where it was. "A hundred turns" are a hundred turns of any kind, so the last column is what a newcomer would save by keeping this one rule.
"""
from __future__ import annotations

import argparse
import importlib
import json
from pathlib import Path

import run as school
from bank import told
from claims import Turn, runs_out
from measure import decisions, spread
from sayable import proven

from src.table.match import Match


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--ways", default="", help="only these learners' turns")
    p.add_argument("--whole", action="store_true", help="by whole matches alone: the quick look and the search that names the better way share a judge")
    a = p.parse_args()
    folder, run = school.open_run(a.run)
    good, bad = proven(folder)
    rules = [c for c in importlib.import_module(f"claims_{run.game}").CLAIMS if c.id in good | bad and not c.start]
    turns, found = 0, {c.id: ([], 0) for c in rules}
    for path in sorted((folder / "bank").glob("*.json")):
        turn = school.read(path)
        own = Path(turn["path"]).parts[-2:]
        if a.ways and own[0].rpartition("-")[0] not in a.ways.split(","):
            continue
        turns += 1
        kept = school.read(folder / own[0] / own[1])
        setup = school.setup_of(kept)
        match = Match("mistakes", setup)
        t, played = Turn(turn["board"], turn["foe"]), []
        for i, (game, line) in enumerate(decisions(match, kept["log"])):  # the whole turn, also what came after a card was turned up
            board = match.rules.board(game, match.guest) if i >= turn["n"] else None
            if board and school.turn_of(board) != school.turn_of(turn["board"]):
                break
            played += told(match.rules, board, line) if board else []
        known = [json.loads(f.read_text()) for end in ((".end",) if a.whole and list(path.parent.glob("*.end")) else (".fresh", ".end")) if (f := path.with_suffix(end)).exists()]
        for c in rules:
            if not c.when(t):
                continue
            by: dict[bool, int] = {}
            for i, way in enumerate(turn["ways"]):
                does = c.follows(t, way["moves"]) if runs_out(run.game, way) else None
                if does is not None and (does not in by or way["first"] > turn["ways"][by[does]]["first"]):
                    by[does] = i
            did = c.follows(t, played)
            if len(by) < 2 or did is None:
                continue
            right = c.id in good
            worth = [100 * (sum(k[str(by[right])]) - sum(k[str(by[not right])])) / len(k[str(by[right])]) for k in known if str(by[True]) in k and str(by[False]) in k]
            broken, could = found[c.id]
            if did != right and worth:
                broken.append(sum(worth) / len(worth))
            found[c.id] = (broken, could + 1)
    print(f"{turns} turns\n{'rule':>20}  could be kept  was broken   worth there            in 100 turns")
    for id, (broken, could) in sorted(found.items(), key=lambda x: -sum(x[1][0])):
        if len(broken) > 1:
            m, off = spread(broken)
            print(f"{id:>20}  {could:13}  {len(broken):4} ({100 * len(broken) // could:3}%)  {m:+6.1f} +-{off:4.1f}   {sum(broken) / turns * 100:12.0f}")


if __name__ == "__main__":
    main()
