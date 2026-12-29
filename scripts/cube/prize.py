"""What a card won from a beaten deck is worth in the next match, and what it costs that a hand keeps seven.

    python scripts/cube/prize.py OUT [--pods 0:400] [--procs 4]

One of four drafts as Hard does and plays another one's best deck, Regular against Regular, going first and going second, each time the same deal three
times: with no card won, with one that counts among the seven a hand may keep (`seven`), and with one that does not (`beside`, the rule). A line a match."""
from __future__ import annotations

import argparse
import json
import random
import sys
from collections import defaultdict
from multiprocessing import Pool
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from src.ai.core.uncollected import uncollected  # noqa: E402
from src.ai.draft.drafter import EYES, Drafter, best_deck, whole  # noqa: E402
from src.ai.draft.player import Player  # noqa: E402
from src.cards.cube import CUBE, colour_of  # noqa: E402
from src.engine import draft_core as D  # noqa: E402
from src.engine import draft_run as R  # noqa: E402

WAYS = ("none", "seven", "beside")


def played(lists: tuple, prizes: tuple, seat: int, seed: int, way: str) -> dict:
    g, dice, thrown = D.new_game(lists, seed, prizes), random.Random(seed), 0
    players = [Player(s, "regular", dice) for s in (0, 1)]
    while g.over is None and g.turn < 80:
        g.log = []
        if way == "seven" and g.ask.kind == "main":
            g.prize = ()        # from the first turn on it is a card like the others
        thrown += g.ask.window == "cleanup" and g.ask.seat == seat and g.turn <= 4
        D.apply(g, players[g.ask.seat].move(g))
    return {"won": g.over == seat, "turns": g.turn, "thrown": thrown}


def pod(seed: int) -> list[dict]:
    table = R.Pod(R.deal_packs(seed, CUBE, colour_of), [Drafter(f"{seed} {n}", eye=EYES["regular"]) for n in "abc"])
    me = Drafter(f"{seed} me", eye=EYES["hard"])
    while not table.done:
        got = me.choose(table.pack, min(table.take, len(table.pack)), table.part, table.number)
        for name in got:
            me.take(name)
        table.pick(got)
    mine, theirs, beaten = best_deck(me.pool), best_deck(table.others[0].pool), best_deck(table.others[1].pool)
    prize = max((n for n in beaten[0] if set(colour_of(n)) <= set(mine[1])), key=EYES["hard"].at_once, default=None)
    if prize is None:
        return []
    out = []
    for seat in (0, 1):
        both = (whole(*mine[:2]), whole(*theirs[:2])) if seat == 0 else (whole(*theirs[:2]), whole(*mine[:2]))
        for way in WAYS:
            won = None if way == "none" else prize
            with uncollected():
                out.append({"seed": seed, "seat": seat, "way": way, "prize": won,
                            **played(both, (won, None) if seat == 0 else (None, won), seat, seed * 2 + seat, way)})
    return out


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("out")
    ask.add_argument("--pods", default="0:400")
    ask.add_argument("--procs", type=int, default=4)
    a = ask.parse_args()
    begin, end = map(int, a.pods.split(":"))
    count: dict[tuple, list[int]] = defaultdict(lambda: [0, 0, 0])
    with open(a.out, "w") as out, Pool(a.procs) as pool:
        for lines in pool.imap_unordered(pod, range(begin, end)):
            for line in lines:
                out.write(json.dumps(line) + "\n")
                row = count[line["seat"], line["way"]]
                row[0] += 1
                row[1] += line["won"]
                row[2] += line["thrown"] > 0
    for (seat, way), (n, won, thrown) in sorted(count.items()):
        share = won / n
        print(f"{'first ' if seat == 0 else 'second'} {way:7} {n:5} matches  won {100 * share:5.1f} ±{196 * (share * (1 - share) / n) ** .5:.1f}   threw one away by turn 4: {100 * thrown / n:.0f}%")


if __name__ == "__main__":
    main()
