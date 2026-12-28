"""What a card is worth on the road: how much one copy of it adds to the chance of winning, whatever else is in the deck.

    python scripts/table/road_learn.py play GAME OUT --seconds 600     bots play decks mixed out of all of the game's decks
    python scripts/table/road_learn.py fit GAME OUT... [--to FILE]     src/ai/GAME/road.json

A deck is one of the game's with up to as many cards changed as a road can change, each for any card of any deck. Run both again when cards
or decks have changed (docs/cards/ROAD.md). Compile the cores first (``scripts/compile_cores.py``)."""
from __future__ import annotations

import argparse
import importlib
import json
import random
import sys
import time
from collections import Counter, defaultdict
from multiprocessing import Pool
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from src.ai.core import bench  # noqa: E402
from src.table.game import table_game  # noqa: E402
from src.table.road import MATCHES  # noqa: E402


def mixed(way: Any, decks: list[str], dice: random.Random) -> tuple[str, list[str]]:
    """One of these decks, changed for cards of the others."""
    deck = dice.choice(decks)
    cards, pool = list(way.list_of(deck)), [c for d in decks for c in way.list_of(d)]
    for at in dice.sample(range(len(cards)), dice.randint(0, min(len(cards), way.takes * (MATCHES - 1)))):
        take = dice.choice(pool)
        if cards.count(take) < way.most(take):
            cards[at] = take
    return deck, cards


def matches(ask: tuple[str, str, int, float, str]) -> int:
    """Play until the time is over, a line for each match."""
    game, out, worker, until, bot = ask
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    rules, registry = table_game(game), importlib.import_module(f"src.ai.{game}.registry")
    dice, n = random.Random(f"{time.time_ns()} {worker}"), 0
    sits = [[d.id for d in rules.decks() if rules.seat_for(d.id) in (None, seat)] for seat in (0, 1)]
    with open(f"{out}.{worker}", "a") as file:
        while time.time() < until:
            (a, mine), (b, theirs) = (mixed(rules.way, decks, dice) for decks in sits)
            bots = [registry.BOTS[bot](dice.getrandbits(31), deck) for deck in (a, b)]
            match = registry.build_match(dice.getrandbits(31), a, b, *bots, lists=(tuple(mine), tuple(theirs)))
            played = registry.play(match, registry.CAPS, bench.Meter("ab", defaultdict(list)))
            if played.winner is not None:
                file.write(json.dumps([a, mine, b, theirs, played.winner]) + "\n")
                n += 1
    return n


def fit(files: list[str]) -> tuple[dict[str, float], float, int]:
    """Least squares of who won on how many more of each card the first deck held, drawn a little towards nothing; and the usual error."""
    at: dict[str, int] = {}
    square: dict[tuple[int, int], int] = defaultdict(int)
    side: dict[int, float] = defaultdict(float)
    n = 0
    for file in files:
        for line in open(file):
            a, mine, b, theirs, winner = json.loads(line)
            more = Counter([f"deck {a}", *mine])
            more.subtract([f"deck {b}", *theirs])
            row = sorted((at.setdefault(name, len(at)), k) for name, k in more.items() if k)
            for i, k in row:
                side[i] += k * (0.5 - winner)
                for j, m in row:
                    if j <= i:
                        square[i, j] += k * m
            n += 1
    found, spread = solved([[square[i, j] + (30 if i == j else 0) for j in range(i + 1)] for i in range(len(at))], [side[i] for i in range(len(at))])
    cards = [name for name in at if not name.startswith("deck ")]
    middle = sum(found[at[c]] for c in cards) / len(cards)
    for name in sorted(set(at) - set(cards)):
        print(f"{name:24} {found[at[name]]:+.3f}")
    return {c: round(found[at[c]] - middle, 4) for c in cards}, 0.5 * sorted(spread)[len(spread) // 2] ** 0.5, n


def solved(lower: list[list[float]], side: list[float]) -> tuple[list[float], list[float]]:
    """x of ``lower @ x = side``, of which only the lower half is given (it is symmetric), and what stands along the middle of its inverse."""
    n = len(side)
    for i in range(n):  # Cholesky
        for j in range(i + 1):
            left = lower[i][j] - sum(lower[i][k] * lower[j][k] for k in range(j))
            lower[i][j] = left ** 0.5 if i == j else left / lower[j][j]

    def down(b: list[float]) -> list[float]:
        out: list[float] = []
        for i in range(n):
            out.append((b[i] - sum(lower[i][k] * out[k] for k in range(i))) / lower[i][i])
        return out
    x = down(side)
    for i in reversed(range(n)):
        x[i] = (x[i] - sum(lower[k][i] * x[k] for k in range(i + 1, n))) / lower[i][i]
    return x, [sum(v * v for v in down([float(i == k) for k in range(n)])) for i in range(n)]


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("what", choices=("play", "fit"))
    ask.add_argument("game")
    ask.add_argument("files", nargs="+")
    ask.add_argument("--seconds", type=float, default=600)
    ask.add_argument("--procs", type=int, default=3)
    ask.add_argument("--bot", default="regular", help="which of the game's players: a quicker one where Regular takes a second a match")
    ask.add_argument("--to")
    ask = ask.parse_args()
    if ask.what == "play":
        until = time.time() + ask.seconds
        with Pool(ask.procs) as pool:
            print(sum(pool.map(matches, [(ask.game, ask.files[0], n, until, ask.bot) for n in range(ask.procs)])), "matches")
        return
    worth, error, n = fit(ask.files)
    to = Path(ask.to or ROOT / "src/ai" / ask.game / "road.json")
    to.write_text(json.dumps(worth, indent=0, sort_keys=True) + "\n")
    print(f"{n} matches; the usual error of a number is {error:.4f}")
    for card, value in sorted(worth.items(), key=lambda kv: -kv[1]):
        print(f"{value:+.4f} {card}")


if __name__ == "__main__":
    main()
