#!/usr/bin/env python3
"""Teach the judge of Magic's play-outs (``src/ai/mtg/judge.py``) from matches of the quick player with itself.

    python scripts/mtg_teach.py gather OUT [--seconds 300] [--procs 3] [--seed 1]    -> OUT.0, OUT.1, ...: one line a match
    python scripts/mtg_teach.py learn FILE... [--out FILE]                              -> src/ai/mtg/judge.json

``gather`` deals two of the ready decks by lot and keeps, at the start of most turns, what the judge would look at and who won.
``learn`` fits a logistic judge to it and says how it does on a sixth of the matches it has not seen. Twenty-seven hundred matches, about ten
minutes on three processes, made what is served; a changed deck is learnt the same way.
"""
from __future__ import annotations

import argparse
import contextlib
import io
import json
import math
import multiprocessing as mp
import random
import sys
import time
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import judge, quick, registry
    from src.ai.mtg.port import PORT
    from src.table.ids import Counter as Ids, counted

LONGEST = 70            # turns; a match still going then teaches nothing
SEEN = 40               # positions a thing must have been in to count
PASSES, HOLD = 8, 0.1   # over the data; how firmly the numbers of single cards are held at nothing


def _match(number: int) -> dict | None:
    rng = random.Random(number)
    decks = list(registry._decks())
    a, b = rng.choice(decks), rng.choice(decks)
    with counted(Ids()), contextlib.redirect_stdout(io.StringIO()):
        game = registry.deal(number, a, b)
        PORT.start(game)
        seats, rows, turn = list(game.state.players), [], [1]

        def enough() -> bool:
            if game.state.turn_number > turn[0]:
                turn[0] = game.state.turn_number
                rows.extend([turn[0], n, {k: round(x, 3) for k, x in judge.facts(game, seat).items() if x}]
                            for n, seat in enumerate(seats) if rng.random() < 0.5)
            return turn[0] > LONGEST

        quick.play_on(game, number, enough)
        winner = game.get_winner() if game.is_game_over() else None
    return None if winner is None else {"decks": (a, b), "won": seats.index(winner), "rows": rows}


def _gather(lane: int, out: str, seconds: float, procs: int, seed: int) -> None:
    number, until = seed * 1_000_000 + lane, time.monotonic() + seconds
    with open(f"{out}.{lane}", "w") as file:
        while time.monotonic() < until:
            if (match := _match(number)) is not None:
                print(json.dumps(match), file=file, flush=True)
            number += procs


def gather(args: argparse.Namespace) -> None:
    lanes = [mp.Process(target=_gather, args=(lane, args.out, args.seconds, args.procs, args.seed)) for lane in range(args.procs)]
    for lane in lanes:
        lane.start()
    for lane in lanes:
        lane.join()


def learn(args: argparse.Namespace) -> None:
    matches = [json.loads(line) for name in args.files for line in open(name)]
    matches = [[(facts, float(seat == m["won"])) for _, seat, facts in m["rows"]] for m in matches]
    random.Random(5).shuffle(matches)
    cut = len(matches) // 6
    held_out, taught = ([row for m in part for row in m] for part in (matches[:cut], matches[cut:]))
    known = [name for name, n in Counter(name for facts, _ in taught for name in facts).items() if n >= SEEN]
    weights, moved = dict.fromkeys(known, 0.0) | {"worth": 1.0, "kill": 3.0}, dict.fromkeys([*known, "worth", "kill"], 1e-3)

    def said(facts: dict) -> float:
        return 1 / (1 + math.exp(-max(-30.0, min(30.0, sum(weights.get(k, 0.0) * x for k, x in facts.items())))))

    def told(rows: list) -> str:
        chances = [(min(0.99, max(0.01, said(facts))), won) for facts, won in rows]
        loss = -sum(math.log(p if won else 1 - p) for p, won in chances) / len(chances)
        return f"{loss:.4f}, right {100 * sum((p > 0.5) == (won > 0.5) for p, won in chances) / len(chances):.0f}%"

    print(f"{len(matches)} matches, {len(taught)} positions; worth alone: {told(held_out)}")
    for n in range(PASSES):
        random.Random(n).shuffle(taught)
        rate = 0.15 / (1 + 0.6 * n)
        for facts, won in taught:
            off = said(facts) - won
            for name, x in facts.items():
                if name in weights:
                    slope = off * x + (HOLD * weights[name] if ":" in name else 0.0)
                    moved[name] += slope * slope
                    weights[name] -= rate * slope / math.sqrt(moved[name])
        print(f"pass {n + 1}: {told(held_out)}", flush=True)
    Path(args.out).write_text(json.dumps({name: round(w, 3) for name, w in sorted(weights.items())}, indent=0) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    does = parser.add_subparsers(dest="does", required=True)
    one = does.add_parser("gather")
    one.add_argument("out")
    one.add_argument("--seconds", type=float, default=300)
    one.add_argument("--procs", type=int, default=3)
    one.add_argument("--seed", type=int, default=1)
    two = does.add_parser("learn")
    two.add_argument("files", nargs="+")
    two.add_argument("--out", default=str(ROOT / "src/ai/mtg/judge.json"))
    args = parser.parse_args()
    {"gather": gather, "learn": learn}[args.does](args)
