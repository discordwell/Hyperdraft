"""Turns that newcomers seldom reach, out of matches our own bots play with a deck: a run that bank.py and claims.py can ask.

    python scripts/school/late.py RUN DECK FOES --where "len(b['you']['hearth']) >= 8" --matches 200 [--who regular] [--cores 3]

``who`` sits in the learners' seat against the same level. Only the turns that are so and still open (10 to 90 by the game's own look) are written down for the bank; nothing here says how well anybody played.
"""
from __future__ import annotations

import argparse
import json
import random
from concurrent.futures import ProcessPoolExecutor
from dataclasses import asdict
from typing import Any

import run as school
from measure import decisions

from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match


def one(job: tuple[str, dict[str, Any], int, str, str, str]) -> int:
    name, fields, k, who, where, never = job
    path = school.HOME / name / "none-1" / f"{k}.json"
    if path.exists():
        return 0
    setup = school.Run(**fields).setup(1, k)
    rules, match = table_game(setup.game), school.no_clock(Match("late", setup))
    seed = seed_for(setup.seed, "late", 0)
    rng = random.Random(seed)
    bot = rules.bot(match.guest, setup.decks[setup.guest], who, seed)
    bot.clock = None
    while match.ended is None and len(match.log) < 3000:
        if match.bot_to_move:
            match.foe_step()
        else:
            d = rules.port.decision(match.game)
            move = bot.decide(match.game, d, rules.port)
            if move.kind == never:  # it burns a card instead, or ends its turn
                legal = [m for m in rules.port.legal(match.game, d) if not m.disabled_reason]
                move = rng.choice([m for m in legal if m.kind == "burn"] or [m for m in legal if m.kind == "end"] or [move])
            match.act(move.id, match.guest)
    rows, again, met = [], school.no_clock(Match("late", setup)), set()
    for n, (game, _) in enumerate(decisions(again, match.log)):
        b = rules.board(game, again.guest)
        turn = school.turn_of(b)[0]
        if not school.starting(b) and turn not in met and eval(where, {"b": b}):  # the one who gives the command writes it
            stands = 100 * sum(rules.try_line(game, again.guest, (), seed + i) for i in range(16)) / 16
            if 10 <= stands <= 90:
                rows.append({"n": n, "turn": turn, "phase": "main", "best": stands, "ways": 2})
        met.add(turn)
    school.keep(path, match)
    school.write(path.with_name(f"{k}.cost.json"), json.dumps(rows))
    return len(rows)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("deck")
    p.add_argument("foes")
    p.add_argument("--game", default="hearthstone")
    p.add_argument("--where", required=True)
    p.add_argument("--matches", type=int, default=200)
    p.add_argument("--who", default="regular")
    p.add_argument("--never", default="", help="a kind of move the bot does not make, such as take; it burns instead")
    p.add_argument("--seed", type=int, default=77)
    p.add_argument("--cores", type=int, default=3)
    a = p.parse_args()
    fields = asdict(school.Run(a.game, a.deck, a.foes.split(","), a.who, seed=a.seed))
    school.write(school.HOME / a.run / "run.json", json.dumps(fields))
    with ProcessPoolExecutor(a.cores) as pool:
        found = sum(pool.map(one, [(a.run, fields, k, a.who, a.where, a.never) for k in range(1, a.matches + 1)], chunksize=4))
    print(f"{a.run}: {found} turns in {a.matches} matches", flush=True)


if __name__ == "__main__":
    main()
