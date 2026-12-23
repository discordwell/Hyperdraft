"""How strong the tool ``think`` is by itself: a player that always takes its first line, against one of our bots.

    python scripts/table/think_duel.py yugioh --tries 400 --seconds 60 --procs 3 [--decks warrior,goat] [--against hard]

No model plays. If this does not beat Hard clearly, an AI that trusts ``think`` cannot either. Every deal is played from
both chairs. Prints the share of matches won with its margin, by deck, and how many tries went into a turn.
"""
from __future__ import annotations

import argparse
import contextlib
import io
import itertools
import json
import multiprocessing
import random
import sys
import time
from collections import defaultdict
from math import sqrt
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))


def player(rules: Any, seat: str, deck: str, ask: argparse.Namespace, seed: int, tally: dict[str, float]):
    from src.table.thinking import Weighed, best, look_twice, weigh
    queue: list[str] = []

    def move(game: Any, n: int) -> Any:
        port = rules.hand  # it sits where a person sits: that is what the lines are spelled for
        able = [a for a in port.legal(game, port.decision(game)) if not a.disabled_reason and a.kind not in rules.asides]
        if len(able) == 1:
            queue.clear()  # or a planned "end" left over would end the next turn before it began
            return able[0]
        while queue:
            wanted = queue.pop(0)
            if here := next((a for a in able if a.id == wanted), None):
                return here
            queue.clear()
        began = time.monotonic()
        if ask.time:  # just what ``think`` does with so many seconds
            fared = best(rules, game, seat, deck, ask.time, seed + n)
        else:
            won = rules.sure(game, seat, ask.search, seed + n)
            lines = [won] if won else rules.lines(game, seat, deck, ask.search, seed + n)
            fared = weigh(rules, game, seat, lines, seed + n, tries=ask.tries) if len(lines) > 1 and ask.tries else [Weighed(line) for line in lines]
            if rules.at_risk(game, seat):
                fared = look_twice(rules, game, seat, fared, seed + n, deals=8)
        if not fared:  # it has nothing to say: the bot's own way out is to end the turn
            return able[-1]
        line = fared[0].line
        tally["turns"] += 1
        tally["lines"] += len(fared)
        tally["looks"] += sum(w.tries for w in fared)
        tally["seconds"] += time.monotonic() - began
        queue[:] = [a.id for a in line[1:]]
        if first := next((a for a in able if a.id == line[0].id), None):
            return first
        raise ValueError(f"a line begins with {line[0].id} ({line[0].label}), which is not one of {[a.id for a in able]}")
    move.queue = queue
    return move


def work(job: tuple[int, argparse.Namespace]) -> tuple[dict[str, list[float]], dict[str, float]]:
    nth, ask = job
    with contextlib.redirect_stdout(io.StringIO()):
        from src.table.game import Setup, table_game
        rules = table_game(ask.game)
    decks = ask.decks.split(",") if ask.decks else [d.id for d in rules.decks()]
    pairs = [(a, b) for a, b in itertools.product(decks, [d.id for d in rules.decks()])
             if rules.seat_for(a) is None or rules.seat_for(a) != rules.seat_for(b)]
    rng, until = random.Random(nth), time.monotonic() + ask.seconds
    won: dict[str, list[float]] = defaultdict(list)
    tally: dict[str, float] = defaultdict(float)
    while time.monotonic() < until:
        mine, theirs = rng.choice(pairs)
        theirs = mine if ask.same else theirs
        seed = rng.getrandbits(30)
        for me in (0, 1) if rules.seat_for(mine) is None else (rules.seat_for(mine),):
            dealt = rules.deal(Setup(ask.game, (mine, theirs) if me == 0 else (theirs, mine), None, ask.against, seed, guest=me))
            seat, foe = dealt.seats[me], dealt.seats[1 - me]
            mover = player(rules, seat, mine, ask, seed, tally)
            bot, port = rules.bot(foe, theirs, ask.against, seed), rules.port
            for n in range(4000):
                d = port.decision(dealt.game)
                if d is None or port.outcome(dealt.game) is not None:
                    break
                if d.seat == seat:
                    rules.hand.apply(dealt.game, mover(dealt.game, n))
                else:
                    answer = bot.decide(dealt.game, d, port)
                    port.apply(dealt.game, answer)
                    if answer.kind not in rules.lets and rules.lets:  # a guest is told of it and thinks again
                        mover.queue.clear()
            over = port.outcome(dealt.game)
            won[mine].append(0.5 if over is None or over.winner is None else float(over.winner == seat))
    return dict(won), dict(tally)


def share(won: list[float]) -> str:
    n, p = len(won), sum(won) / len(won)
    return f"{100 * p:.0f}% of {n} (+-{196 * sqrt(max(p * (1 - p), 0.05) / n):.0f})"


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("game")
    ask.add_argument("--against", default="hard")
    ask.add_argument("--tries", type=int, default=400, help="matches played out for one turn; 0: the search's first line")
    ask.add_argument("--time", type=float, default=0.0, help="seconds a turn instead of tries, as a visiting AI gets them")
    ask.add_argument("--search", type=float, default=2.0, help="seconds for finding the lines")
    ask.add_argument("--seconds", type=float, default=60.0)
    ask.add_argument("--procs", type=int, default=3)
    ask.add_argument("--seed", type=int, default=1, help="another one deals other matches")
    ask.add_argument("--decks", default="", help="only these for the thinker")
    ask.add_argument("--same", action="store_true", help="the same deck on both sides, which leaves out who has the better one")
    ask.add_argument("--record", help="a file to add the result to, one JSON a line")
    ask = ask.parse_args()
    if ask.time:
        ask.tries = 0
    with multiprocessing.get_context("spawn").Pool(ask.procs) as pool:
        parts = pool.map(work, [(ask.seed + n, ask) for n in range(ask.procs)])
    won: dict[str, list[float]] = defaultdict(list)
    tally: dict[str, float] = defaultdict(float)
    for w, t in parts:
        for deck, got in w.items():
            won[deck] += got
        for k, v in t.items():
            tally[k] += v
    everything = [x for got in won.values() for x in got]
    print(f"{ask.game}: think ({f'{ask.time:g} s' if ask.time else f'{ask.tries} tries'}) against {ask.against}: {share(everything)}; {tally['lines'] / tally['turns']:.1f} lines, "
          f"{tally['seconds'] / tally['turns']:.2f}s a turn, {tally['looks'] / tally['turns']:.0f} tries")
    print("  " + "; ".join(f"{deck} {share(got)}" for deck, got in sorted(won.items())))
    if ask.record:
        with open(ask.record, "a") as out:
            out.write(json.dumps({**vars(ask), "won": won, "tally": tally}) + "\n")


if __name__ == "__main__":
    main()
