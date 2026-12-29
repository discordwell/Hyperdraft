"""Which list of a Depths fleet is better: every list plays the same deals against the same fleets, from both seats.

    python scripts/table/lists.py wolfpack carrier --seconds 400 "" "-Sea Scout +Coastal Raider" "-Long Hunter +The Ace"

The first name is the fleet that is changed, the second who it meets (several with commas). "" is the list as it stands, "~Wolf Cub hull 3" another number on a card. ``--bot regular`` or
``hard``. Prints what each list wins of 100 with its 95% margin, how many of the deals it
shares with the first list turned either way, and how many matches it won in one turn from 60 of 100 of their hull or more (as ``one_turn.py`` counts).
Run it compiled (four times as many matches, the same moves): ``lists.sh`` beside it does that in a copy.
"""
from __future__ import annotations

import argparse
import dataclasses
import multiprocessing as mp
import os
import re
import sys
import time
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from src.ai.core import bench  # noqa: E402
from src.ai.depths import registry  # noqa: E402
from src.ai.depths.port import PORT, SEATS, new_game  # noqa: E402
from src.cards.depths.fleets import CARDS, FLEETS  # noqa: E402

HEALTHY = 0.6


def changed(fleet: Any, change: str) -> Any:
    """The fleet with cards taken out ("-Sea Scout") and put in ("+2 The Ace"), or with another number on a card ("~Wolf Cub hull 3")."""
    left, cards = Counter({card.name: n for card, n in fleet.list}), dict(CARDS)
    for part in re.split(r"\s+(?=[+~-])", change) if change else ():
        if number := re.fullmatch(r"~(.+) (torpedoes|sonar|power|hull) (\d+)", part):
            name, what, n = number.groups()
            cards[name] = dataclasses.replace(cards[name], **{what: int(n)})
            continue
        sign, n, name = re.fullmatch(r"([+-])(\d*)\s*(.+)", part).groups()
        assert name in CARDS, f"no card {name!r}"
        left[name] += (1 if sign == "+" else -1) * int(n or 1)
    assert sum(left.values()) == sum(n for _, n in fleet.list) and min(left.values()) >= 0, f"{change!r}: {sum(left.values())} cards"
    return dataclasses.replace(fleet, list=tuple((cards[name], n) for name, n in left.items() if n))


def work(args: argparse.Namespace, nth: int, until: float, out: Any) -> None:
    mine, foes, bot = FLEETS[args.fleet], [FLEETS[f] for f in args.foes.split(",")], registry.BOTS[args.bot]
    lists, i = [changed(mine, c) for c in args.changes], nth
    while time.time() < until:
        deal, foe, seat = args.first + i // (2 * len(foes)), foes[i // 2 % len(foes)], i % 2
        for which, fleet in enumerate(lists):
            seed = deal * 7919 + 13
            game = new_game((fleet, foe) if seat == 0 else (foe, fleet), seed)
            began: dict[int, tuple[int, int]] = {}  # whose turn it was, and what the other Flagship had left as it began

            def turn(g: Any) -> int:
                if g.sea.turn not in began:
                    began[g.sea.turn] = g.sea.active, g.sea.flagship(1 - g.sea.active).left
                return g.sea.turn
            played = bench.play_port(game, PORT, {s: bot(seed + k, None)(s) for k, s in enumerate(SEATS)}, registry.CAPS, bench.Meter(SEATS, defaultdict(list)), turn=turn)
            whose, had = began[max(began)]
            at_once = played.winner == seat == whose and had >= HEALTHY * fleet.flagship.hull
            out.put((which, foe.id, i, 0.5 if played.winner is None else float(played.winner == seat), at_once))
        i += args.cores
    out.put(None)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("fleet"), p.add_argument("foes"), p.add_argument("changes", nargs="+")
    p.add_argument("--bot", default="hard"), p.add_argument("--seconds", type=float, default=300)
    p.add_argument("--first", type=int, default=0), p.add_argument("--cores", type=int, default=max(1, (os.cpu_count() or 2) - 2))
    args = p.parse_args()
    for change in args.changes:
        changed(FLEETS[args.fleet], change)  # what is misspelt ends it here
    out: Any = mp.Queue()
    until, got, ends, left = time.time() + args.seconds, {}, Counter(), args.cores
    for n in range(args.cores):
        mp.Process(target=work, args=(args, n, until, out), daemon=True).start()
    while left:
        one = out.get()
        if one is None:
            left -= 1
        else:
            got[one[0], one[1], one[2]] = one[3]
            ends[one[0], one[1]] += one[4]
    for foe in args.foes.split(","):
        print(f"{args.fleet} against {foe}, {args.bot}:")
        base = {i: s for (w, f, i), s in got.items() if w == 0 and f == foe}
        for which, change in enumerate(args.changes):
            scores = {i: s for (w, f, i), s in got.items() if w == which and f == foe}
            n = len(scores) + 4
            share = (sum(scores.values()) + 2) / n
            better, worse = (sum(1 for i, s in scores.items() if i in base and (s - base[i]) * sign > 0) for sign in (1, -1))
            print(f"  {100 * share:3.0f} of 100, give or take {196 * (share * (1 - share) / n) ** 0.5:2.0f} ({len(scores)} matches; {better} better, {worse} worse; {ends[which, foe]} won in one turn)  {change or 'as it stands'}")


if __name__ == "__main__":
    main()
