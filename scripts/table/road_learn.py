"""What a card is worth on the road: how much one copy of it adds to the chance of winning, whatever else is in the deck.

    python scripts/table/road_learn.py play GAME OUT --seconds 600     bots play decks mixed out of all of the game's decks
    python scripts/table/road_learn.py fit GAME OUT... [--to FILE]     src/ai/GAME/road.json

A deck is one of the game's with up to as many cards changed as a road can change, each for any card of any deck. Run both again when cards
or decks have changed. ``fit`` needs numpy. Compile the cores first (``scripts/compile_cores.py``)."""
from __future__ import annotations

import argparse
import importlib
import json
import random
import sys
import time
from collections import defaultdict
from multiprocessing import Pool
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from src.ai.core import bench  # noqa: E402
from src.table.game import table_game  # noqa: E402
from src.table.road import MATCHES  # noqa: E402


def mixed(way: Any, decks: list[str], dice: random.Random) -> tuple[str, list[str]]:
    deck = dice.choice(decks)
    cards, pool = list(way.list_of(deck)), [c for d in decks for c in way.list_of(d)]
    for at in dice.sample(range(len(cards)), dice.randint(0, min(len(cards), way.takes * (MATCHES - 1)))):
        take = dice.choice(pool)
        if cards.count(take) < way.most(take):
            cards[at] = take
    return deck, cards


def matches(ask: tuple[str, str, int, float]) -> int:
    """Play until the time is over, a line for each match."""
    game, out, worker, until = ask
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    rules, registry = table_game(game), importlib.import_module(f"src.ai.{game}.registry")
    dice, decks, n = random.Random(f"{time.time_ns()} {worker}"), [d.id for d in rules.decks()], 0
    with open(f"{out}.{worker}", "a") as file:
        while time.time() < until:
            (a, mine), (b, theirs) = mixed(rules.way, decks, dice), mixed(rules.way, decks, dice)
            bots = [registry.BOTS["regular"](dice.getrandbits(31), deck) for deck in (a, b)]
            match = registry.build_match(dice.getrandbits(31), a, b, *bots, lists=(tuple(mine), tuple(theirs)))
            played = registry.play(match, registry.CAPS, bench.Meter("ab", defaultdict(list)))
            if played.winner is not None:
                file.write(json.dumps([a, mine, b, theirs, played.winner]) + "\n")
                n += 1
    return n


def fit(files: list[str]) -> tuple[dict[str, float], float, int]:
    """Least squares of who won on how many more of each card the first deck held, drawn a little towards nothing; and the usual error."""
    import numpy as np
    rows = [json.loads(line) for file in files for line in open(file)]
    names = sorted({c for _, a, _, b, _ in rows for c in (*a, *b)} | {f"deck {d}" for a, _, b, _, _ in rows for d in (a, b)})
    at = {name: n for n, name in enumerate(names)}
    x, y = np.zeros((len(rows), len(names))), np.array([0.5 - winner for *_, winner in rows])
    for n, (a, mine, b, theirs, _) in enumerate(rows):
        for sign, deck, cards in ((1, a, mine), (-1, b, theirs)):
            x[n, at[f"deck {deck}"]] += sign
            for card in cards:
                x[n, at[card]] += sign
    square = x.T @ x + 30 * np.eye(len(names))
    found = np.linalg.solve(square, x.T @ (y - y.mean()))
    error = float(np.median(0.5 * np.sqrt(np.diag(np.linalg.inv(square)))))
    cards = [name for name in names if not name.startswith("deck ")]
    middle = float(np.mean([found[at[c]] for c in cards]))
    for name in names:
        if name.startswith("deck "):
            print(f"{name:24} {found[at[name]]:+.3f}")
    return {c: round(float(found[at[c]]) - middle, 4) for c in cards}, error, len(rows)


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("what", choices=("play", "fit"))
    ask.add_argument("game")
    ask.add_argument("files", nargs="+")
    ask.add_argument("--seconds", type=float, default=600)
    ask.add_argument("--procs", type=int, default=8)
    ask.add_argument("--to")
    ask = ask.parse_args()
    if ask.what == "play":
        until = time.time() + ask.seconds
        with Pool(ask.procs) as pool:
            print(sum(pool.map(matches, [(ask.game, ask.files[0], n, until) for n in range(ask.procs)])), "matches")
        return
    worth, error, n = fit(ask.files)
    to = Path(ask.to or ROOT / "src/ai" / ask.game / "road.json")
    to.write_text(json.dumps(worth, indent=0, sort_keys=True) + "\n")
    print(f"{n} matches; the usual error of a number is {error:.4f}")
    for card, value in sorted(worth.items(), key=lambda kv: -kv[1]):
        print(f"{value:+.4f} {card}")


if __name__ == "__main__":
    main()
