"""The site runs the rules compiled, and as plain Python where compiling fails: a match written down by one form must be the
same match for the other (2026-12-24, 11:21: it was not, and every open match of seven games was refused).

    python -m tests.table.forms write <folder>     in a tree of one form
    python -m tests.table.forms read <folder>      in a tree of the other
"""
import json
import random
import sys
from pathlib import Path

from src.table import store
from src.table.match import Match
from tests.table.test_match import GAMES, begin, walk

what, folder = sys.argv[1], Path(sys.argv[2])
bad = 0
for n, game in enumerate(GAMES):
    if what == "write":
        match = begin(game, 21)
        match.id = f"{n:016x}"
        walk(match, random.Random(3), 14)
        store.save(match, folder)
        continue
    record = json.loads((folder / f"{n:016x}.json").read_text())
    if not Match.replay(record["id"], store._setup(record), record["log"]).same(record):
        bad += 1
        print(f"FAILED {game}: written in one form it is another match in the other")
print(f"{len(GAMES) - bad} of {len(GAMES)} games {'written' if what == 'write' else 'are the same match in both forms'}")
sys.exit(bool(bad))
