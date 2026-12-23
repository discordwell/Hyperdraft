"""Matches played in one process and played again in another.

    PYTHONHASHSEED=1 python -m tests.table.another_process play OUT.json [--games mtg,cats] [--seeds 1] [--moves 40]
    PYTHONHASHSEED=2 python -m tests.table.another_process again OUT.json

``play`` moves at random for both sides and writes each match's setup, its log and what every reader was shown.
``again`` makes the match from the setup and the log alone and names the first step that came out otherwise. Neither
may ask the process for chance (``random.choice``, ``uuid4``): a match has a generator and a counter of its own.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import random
import uuid
from dataclasses import asdict
from pathlib import Path
from typing import Any

from src.table.game import Setup
from src.table.match import Match
from tests.table.test_match import GAMES, begin, walk

SHARED_CHANCE = ("random", "randint", "randrange", "choice", "choices", "shuffle", "sample", "uniform", "getrandbits",
                 "gauss", "seed")


def _refuse(module: Any, name: str) -> None:
    def refused(*args: Any, **kwargs: Any) -> None:
        raise AssertionError(f"{module.__name__}.{name}: chance that no replay can give again")
    setattr(module, name, refused)


def shown(match: Match) -> list[list[str]]:
    """Every step of every reader, its board as a hash, and last what may be done now."""
    def short(value: Any) -> str:
        return hashlib.sha256(json.dumps(value, sort_keys=True, default=str).encode()).hexdigest()[:12]
    steps = [[f"{who}:{s.n}", str(s.by), s.kind, s.label, short([s.board, s.beats, s.source, s.targets])]
             for who, seen in match.seen.items() for s in seen]
    now = [(a.id, a.label, a.disabled_reason) for a in match.now.moves]
    return [*steps, ["now", "", "", "", short(now)]]


def play(game: str, seed: int, moves: int) -> dict[str, Any]:
    match = begin(game, seed)
    walk(match, random.Random(seed), moves)
    return {"setup": asdict(match.setup), "log": match.log, "shown": shown(match)}


def again(played: dict[str, Any]) -> str:
    """"" when the match came out the same, or where it did not."""
    setup = Setup(**{**played["setup"], "decks": tuple(played["setup"]["decks"])})
    was, now = played["shown"], shown(Match.replay("again", setup, played["log"]))
    for old, new in zip(was, now):
        if old != new:
            return f"{setup.game}, seed {setup.seed}: {old} came out as {new}"
    return "" if len(was) == len(now) else f"{setup.game}, seed {setup.seed}: {len(was)} steps, then {len(now)}"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("what", choices=("play", "again"))
    parser.add_argument("file", type=Path)
    parser.add_argument("--games", default=",".join(GAMES))
    parser.add_argument("--seeds", type=int, default=1)
    parser.add_argument("--moves", type=int, default=40)
    args = parser.parse_args()
    for name in SHARED_CHANCE:
        _refuse(random, name)
    _refuse(uuid, "uuid4")
    if args.what == "play":
        played = [play(game, seed, args.moves) for game in args.games.split(",") for seed in range(args.seeds)]
        args.file.write_text(json.dumps(played))
    else:
        for wrong in filter(None, map(again, json.loads(args.file.read_text()))):
            print(wrong)


if __name__ == "__main__":
    main()
