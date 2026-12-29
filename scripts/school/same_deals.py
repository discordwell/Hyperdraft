"""How our own bots do on the deals a run's learners had: is it the player or the deck?

    python scripts/school/same_deals.py RUN... [--who hard,regular] [--cores 8]        (against the level the learners met; nothing is measured, only won or lost)
"""
from __future__ import annotations

import argparse
from concurrent.futures import ProcessPoolExecutor
from typing import Any

import run as school
from measure import spread

from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match


def play(job: tuple[dict[str, Any], str]) -> bool:
    kept, who = job
    setup = school.setup_of(kept)
    rules, match = table_game(setup.game), school.no_clock(Match("same", setup))
    bot = rules.bot(match.guest, setup.decks[setup.guest], who, seed_for(setup.seed, f"same {who}", 0))
    if hasattr(bot, "clock"):
        bot.clock = None
    while match.ended is None and len(match.log) < 3000:
        if match.bot_to_move:
            match.foe_step()
        else:
            match.act(bot.decide(match.game, rules.port.decision(match.game), rules.port).id, match.guest)
    return match.ended is not None and match.ended.winner == match.guest


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("runs", nargs="+")
    p.add_argument("--who", default="hard,regular")
    p.add_argument("--cores", type=int, default=8)
    p.add_argument("--ways", default="none")
    p.add_argument("--matches", default="1-99")
    a = p.parse_args()
    lo, hi = map(int, a.matches.split("-"))
    with ProcessPoolExecutor(a.cores) as pool:
        for run in a.runs:
            kept = [k for own in school.learners(school.open_run(run)[0]) if own.name.rpartition("-")[0] in a.ways.split(",") for n, _, k in school.matches(own) if lo <= n <= hi]
            said = [f"learners {sum(k['over']['won'] for k in kept)}"]
            for who in a.who.split(","):
                won = [float(x) for x in pool.map(play, [(k, who) for k in kept])]
                said.append(f"{who} {sum(won):.0f} ({100 * spread(won)[0]:.0f} +-{100 * spread(won)[1]:.0f})")
            print(f"{run} of {len(kept)}: " + ", ".join(said), flush=True)


if __name__ == "__main__":
    main()
