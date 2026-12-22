"""Bots draft in pods of four and play each other; every match is a line of JSON for ``fit.py`` and ``report.py``.

    python scripts/cube/play.py OUT --pods 0:40 [--level hard] [--against regular] [--whole] [--size 14] [--take 2] [--procs 3]

A line: seed, the two pairs, the lists, who won and why, turns, what each side drew (``dealt``: without what its cards
drew it) and cast, and the position at the start of every turn (``--positions``)."""
from __future__ import annotations

import argparse
import json
import random
import sys
import time
from functools import lru_cache
from itertools import combinations
from multiprocessing import Pool
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from src.ai.draft import quick  # noqa: E402
from src.ai.draft.bot import LEVELS  # noqa: E402
from src.ai.draft.drafter import EYES, Drafter, best_deck, whole  # noqa: E402
from src.ai.draft.player import Player, keep  # noqa: E402
from src.ai.draft.value import WORDS  # noqa: E402
from src.cards.cube import CUBE, colour_of  # noqa: E402
from src.engine import draft_core as D  # noqa: E402
from src.engine import draft_run as R  # noqa: E402


def position(g: D.Game) -> list:
    vw = D.view(g)
    sides = []
    for s in (0, 1):
        table = []
        for i in g.bf:
            o = g.obj[i]
            if o.ctl == s and not o.card.land:
                v = vw.get(i)
                table.append([o.card.name] + ([v.p, v.t, sorted(v.kw & WORDS.keys())] if v else []))
        lands = sum(1 for i in g.bf if g.obj[i].ctl == s and g.obj[i].card.land)
        sides.append([g.life[s], lands, table, [g.obj[i].card.name for i in g.hand[s]]])
    return [g.active, sides]


def level_of(text: str) -> dict:
    """``hard``, or ``hard:replies=0,worlds=1``: a level with some of its numbers changed."""
    name, _, rest = text.partition(":")
    return LEVELS[name] | {k: float(v) if "." in v else int(v) for k, v in (p.split("=") for p in rest.split(",") if p)}


class Quick:
    """The player that plays matches on when a line is weighed, as a player of its own."""

    def __init__(self, seed: int):
        self.dice = random.Random(seed)

    def move(self, g: D.Game) -> tuple:
        if g.ask.kind == "mulligan" and not keep(g, g.ask.seat, g.mull[1]):
            return ("mulligan",)
        return quick.move(g, self.dice)


def match(lists, seed: int, levels, positions: bool = False) -> dict:
    g = D.new_game(lists, seed)
    players = [Quick(seed * 2 + s) if levels[s] == "quick" else
               Player(s, level_of(levels[s]), random.Random(seed * 2 + s), time.process_time) for s in (0, 1)]
    held, cast, spent, worst, moves, places, turn = (set(), set()), ([], []), [0.0, 0.0], 0.0, 0, [], 0
    dealt, day = (set(), set()), 0
    while g.over is None and g.turn < 100:
        s = g.ask.seat
        t = time.process_time()
        move = players[s].move(g)
        t = time.process_time() - t
        spent[s] += t
        worst = max(worst, t)
        if move[0] in ("cast", "act"):
            cast[s].append((g.obj[move[1]].card.name, move[2] if move[0] == "cast" else "act"))
        elif move[0] == "pick" and isinstance(move[1], tuple) and move[1][0] == "cast":
            cast[s].append((g.obj[move[1][1]].card.name, "free"))
        g.log = []
        D.apply(g, move)
        moves += 1
        if g.turn != day:       # the first hands, then what the turn began with
            for k in (0, 1) if not day else (g.active,):
                dealt[k].update(i for i in g.hand[k] if not day or i not in held[k])
            day = g.turn
        for k in (0, 1):
            held[k].update(g.hand[k])
        if positions and g.turn != turn and g.ask is not None and g.ask.kind == "main":
            turn = g.turn
            places.append(position(g))
    out = {"seed": seed, "won": g.over, "cause": g.cause, "turns": g.turn, "moves": moves, "life": g.life,
           "drew": [sorted(g.obj[i].card.name for i in h) for h in held],
           "dealt": [sorted(g.obj[i].card.name for i in h) for h in dealt], "cast": cast,
           "spent": [round(x, 2) for x in spent], "worst": round(worst, 2)}
    if positions:
        out["at"] = places
    return out


@lru_cache(4)
def drafted(seed: int, size: int, take: int, taste: float = 0.35, eyes: tuple[str, ...] = ("hard",)) -> list[tuple]:
    """Four bots' decks from one pod: (the 23, the lands, what the drafter thinks of it). ``eyes`` in turn look at the cards."""
    seats = [Drafter(f"{seed} {k}", taste, EYES[eyes[(seed + k) % len(eyes)]]) for k in range(R.SEATS)]
    table = R.Pod(R.deal_packs(seed, CUBE, colour_of, size), seats[1:], take)
    while not table.done:
        got = seats[0].choose(table.pack, take, table.part, table.number)
        table.pick(got)
        for name in got:
            seats[0].take(name)
    return [best_deck(s.pool, eye=s.eye) for s in seats]


def table(job) -> list[dict]:
    """Two of a pod's four play each other: once, or with ``--against`` the same deal with the levels both ways round. With
    ``--whole`` a level keeps the seats it drafted for, and the two decks change chairs."""
    seed, i, j, args = job
    ours, theirs = args.level, args.against or args.level
    eyes = tuple(level.partition(":")[0] for level in (ours, theirs)) if args.whole else ("hard",)
    decks = drafted(seed, args.size, args.take, args.taste, eyes)
    pairs = ["".join(lands) for _, lands, _ in decks]
    a, b = (j, i) if (seed + i + j) % 2 else (i, j)
    if args.whole:
        at = [(ours, theirs)[(seed + k) % 2] for k in range(R.SEATS)]
        games = [(a, b, at[a], at[b]), (b, a, at[b], at[a])] if at[a] != at[b] else []
    else:
        games = [(a, b, ours, theirs)] + ([(a, b, theirs, ours)] if args.against else [])
    out = []
    for a, b, *levels in games:
        m = match((whole(*decks[a][:2]), whole(*decks[b][:2])), seed * 100 + i * 10 + j, levels, args.positions)
        m |= {"pairs": [pairs[a], pairs[b]], "decks": [decks[a][0], decks[b][0]], "levels": levels, "pod": seed}
        out.append(m)
    return out


def main(args: list[str] | None = None) -> None:
    p = argparse.ArgumentParser()
    p.add_argument("out")
    p.add_argument("--pods", default="0:10")
    p.add_argument("--level", default="hard")
    p.add_argument("--against", default="")
    p.add_argument("--size", type=int, default=R.SIZE)
    p.add_argument("--take", type=int, default=R.TAKE)
    p.add_argument("--whole", action="store_true", help="each level drafts its own decks too, two seats a pod")
    p.add_argument("--taste", type=float, default=0.35, help="how far each drafter's liking of a card strays; 1.2 tries every card")
    p.add_argument("--procs", type=int, default=1)
    p.add_argument("--positions", action="store_true")
    a = p.parse_args(args)
    first, last = map(int, a.pods.split(":"))
    with open(a.out, "a") as f, Pool(a.procs) as pool:
        for lines in pool.imap_unordered(table, [(s, i, j, a) for s in range(first, last) for i, j in combinations(range(4), 2)]):
            for line in lines:
                f.write(json.dumps(line) + "\n")
            f.flush()


if __name__ == "__main__":
    main()
