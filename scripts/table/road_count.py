"""How far a simple taker gets on the road, what its decks are worth, and whether a card wins by itself.

    python scripts/table/road_count.py walk GAME OUT --roads 40 --level regular --seconds 280     goes on where OUT ends
    python scripts/table/road_count.py strong GAME OUT --seconds 280                              the decks that got furthest against all of the game's own
    python scripts/table/road_count.py tell OUT...

The person is played by the computer at the level of those it meets, so two even decks win every second match: what is above that is the
deck's. ``--takes nothing`` keeps the deck it set out with. Nothing here changes a number of the game."""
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
from typing import Any, Optional

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from src.ai.core import bench  # noqa: E402
from src.ai.core.seeds import seed_for  # noqa: E402
from src.table.game import table_game  # noqa: E402
from src.table import road as rules_of_the_road  # noqa: E402
from src.table.road import Road, Walk, lying  # noqa: E402


def won(registry: Any, seed: int, level: str, decks: Any, lists: Any, me: int, mine: Optional[str] = None) -> bool:
    """Whether the first of the two wins, who sits in seat ``me`` and plays at the level ``mine`` (or as the other does). A match without an
    end counts as lost."""
    order = (lambda pair: tuple(pair)) if me == 0 else (lambda pair: tuple(pair)[::-1])
    names, cards = order(decks), order([tuple(c) for c in lists])
    bots = [registry.BOTS[(mine or level) if seat == me else level](seed_for(seed, "road count", seat), names[seat]) for seat in (0, 1)]
    match = registry.build_match(seed, *names, *bots, lists=cards)
    return registry.play(match, registry.CAPS, bench.Meter("ab", defaultdict(list))).winner == me


def road(ask: tuple[str, str, int, str, str, str, Any, float]) -> str:
    game, deck, n, level, me, takes, takings, until = ask
    if time.time() > until:
        return ""
    rules_of_the_road.TAKINGS = takings
    rules, registry = table_game(game), importlib.import_module(f"src.ai.{game}.registry")
    walk, rows = Walk(Road(id="0" * 16, seed=seed_for(n, "road count", deck), game=game, deck=deck), rules), []
    while walk.phase != "over":
        if walk.phase == "take":
            beaten = lying(walk._beaten(walk.run.stops[-1]))["cards"]
            walk.take(walk.best([card for card, _ in walk.deck()], beaten) if takes == "best" else [])
            continue
        due = walk.next_match(random.Random(f"{n} {deck} {walk.record}").randrange(2), level)
        foe = next(i for i, offer in enumerate(walk.run.stops[-1]["offers"]) if offer["cards"] is due["lists"][1])
        walk.began(foe, "0" * 16)
        walk.ended(won(registry, due["seed"], level, due["decks"], due["lists"], due["you"], me))
        rows.append([len(walk.run.stops), due["decks"][1], walk.run.stops[-1]["matches"][-1]["won"], due["lists"][0]])
    return json.dumps({"deck": deck, "n": n, "level": level, "me": me, "takes": takes, "takings": takings, "won": walk.record[0], "matches": rows, "cards": walk.deck()})


def walk(args: argparse.Namespace) -> None:
    out, decks = Path(args.out), [d.id for d in table_game(args.game).decks()]
    out.parent.mkdir(parents=True, exist_ok=True)
    takings = [int(n) for n in args.takings.split(",")] if args.takings else list(rules_of_the_road.TAKINGS)
    me = args.me or args.level
    have = {(r["deck"], r["n"]) for r in map(json.loads, out.read_text().splitlines())} if out.exists() else set()
    due = [(args.game, d, n, args.level, me, args.takes, takings, time.time() + args.seconds) for n in range(args.roads) for d in decks if (d, n) not in have]
    with Pool(args.procs) as pool, out.open("a") as file:
        for line in pool.imap_unordered(road, due):
            if line:
                file.write(line + "\n")
                file.flush()
    print(f"{sum(1 for _ in out.open())} roads in {out.name}; {len(due)} were due")


def share(ask: tuple[str, str, str, list[str], int, float]) -> tuple[str, int, int]:
    game, name, deck, cards, n, until = ask
    rules, registry = table_game(game), importlib.import_module(f"src.ai.{game}.registry")
    wins = played = 0
    side = rules.seat_for(deck)
    for k in range(n):
        for foe in (d.id for d in rules.decks() if d.id != deck and (side is None or rules.seat_for(d.id) != side)):
            if time.time() < until:
                wins += won(registry, seed_for(k, "strong", foe), "regular", (deck, foe), (cards, rules.way.list_of(foe)), k % 2 if side is None else side)
                played += 1
    return name, wins, played


def strong(args: argparse.Namespace) -> None:
    """The decks of the roads that went furthest, and the decks the game deals, each against all of the others the game deals."""
    rules, roads = table_game(args.game), [json.loads(line) for line in Path(args.out).open()]
    made = sorted((r for r in roads if r["takes"] == "best"), key=lambda r: (-r["won"], r["deck"], r["n"]))
    due = [(f"dealt {d.id}", d.id, list(rules.way.list_of(d.id))) for d in rules.decks()]
    due += [(f"won {r['won']} {r['level']} {r['deck']} {r['n']}", r["deck"], [c for c, _ in r["cards"]]) for r in made[:args.most]]
    until = time.time() + args.seconds
    with Pool(args.procs) as pool:
        for name, wins, played in pool.imap(share, [(args.game, name, deck, cards, args.each, until) for name, deck, cards in due]):
            print(f"{name:32} {wins / max(1, played):.2f} of {played}", flush=True)


def margin(k: int, n: int) -> float:
    """Of a share: 95 times of 100 it lies no further off."""
    return 1.96 * (k / n * (1 - k / n) / n) ** 0.5


def tell(files: list[str]) -> None:
    roads = [json.loads(line) for file in files for line in open(file)]
    kind = lambda r: (r["level"], r.get("me", r["level"]), r["takes"], str(r.get("takings", "[0, 1, 2, 3, 4, 5]")))
    for level, me, takes, takings in sorted({kind(r) for r in roads}):
        mine = [r for r in roads if kind(r) == (level, me, takes, takings)]
        print(f"\n{me} against {level}, takes {takes}, takings of those one meets {takings}: {len(mine)} roads, {sum(r['won'] for r in mine) / len(mine):.2f} decks beaten on average; so many got to 0..6: "
              + " ".join(str(Counter(r["won"] for r in mine)[k]) for k in range(7)))
        over, early = sum(r["won"] == 6 for r in mine), sum(r["won"] < 2 for r in mine)
        print(f"  to the end: {over / len(mine):.3f} (+-{margin(over, len(mine)):.3f}), lost twice before the third deck: {early / len(mine):.3f} (+-{margin(early, len(mine)):.3f})")
        print("  a class:  " + ", ".join(f"{d} {sum(r['won'] for r in mine if r['deck'] == d) / max(1, sum(r['deck'] == d for r in mine)):.1f}" for d in sorted({r["deck"] for r in mine})))
        at: dict[int, list[bool]] = defaultdict(list)
        for r in mine:
            for stop, _, was_won, _ in r["matches"]:
                at[stop].append(was_won)
        print("  won at each stop:  " + ", ".join(f"{stop}: {sum(w) / len(w):.2f} of {len(w)}" for stop, w in sorted(at.items())))
    print("\nWith a card in the deck that was not in it at the start (both levels, from the second stop on), against what all decks won at the same stops:")
    base: dict[Any, list[bool]] = defaultdict(list)
    taken: dict[str, list[tuple[Any, bool]]] = defaultdict(list)
    for r in roads:
        if r["takes"] != "best":
            continue
        first = Counter(r["matches"][0][3])
        for stop, _, was_won, cards in r["matches"]:
            if stop > 1:
                base[r["level"], stop].append(was_won)
                for card in Counter(cards) - first:
                    taken[card].append(((r["level"], stop), was_won))
    rows = []
    for card, seen in taken.items():
        due = sum(sum(base[k]) / len(base[k]) for k, _ in seen) / len(seen)
        rows.append((sum(w for _, w in seen) / len(seen) - due, card, len(seen)))
    enough = sorted((r for r in rows if r[2] >= 60), reverse=True)
    for more, card, n in enough[:8] + enough[-4:]:
        print(f"  {card:24} {more:+.2f} in {n} matches")


if __name__ == "__main__":
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("what", choices=("walk", "strong", "tell"))
    ask.add_argument("game")
    ask.add_argument("out", nargs="*")
    ask.add_argument("--roads", type=int, default=40)
    ask.add_argument("--level", default="regular")
    ask.add_argument("--me", help="the level the person is played at, where it is another than that of those one meets")
    ask.add_argument("--takings", help="how often those one meets have taken cards, at each stop, as in 0,1,2,3,4,5; -1: robbed once")
    ask.add_argument("--takes", choices=("best", "nothing"), default="best")
    ask.add_argument("--seconds", type=float, default=280)
    ask.add_argument("--procs", type=int, default=3)
    ask.add_argument("--most", type=int, default=16, help="strong: so many of the decks that were made")
    ask.add_argument("--each", type=int, default=12, help="strong: so many matches against each of the game's own")
    args = ask.parse_args()
    if args.what == "tell":
        tell([args.game, *args.out])
    else:
        args.out = args.out[0]
        (walk if args.what == "walk" else strong)(args)
