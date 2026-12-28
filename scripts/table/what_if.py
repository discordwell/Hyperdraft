"""what_if.py MATCH AFTER [--until TURN] [--seeds N] [--workers N] "Build Bastion Frame" "Weld Riot Mortar on Embankment + ..." ...

    MATCHES=folder python scripts/table/what_if.py 0123456789abcdef 11 "build Bastion Frame" "bot"

A kept match of Clankers from another turn on: after its first AFTER moves the side to move plays its turn as it is written here instead ("bot": as the
Hard AI would), and from then on the Hard AI plays both sides, the cards in both decks lying as they lay. Printed for each way: what both workshops have
left as each later turn begins, once for each seed. It answers "what could whoever lost have done a turn before?"."""
import argparse
import json
import os
import random
import sys
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from src.ai.clankers.bot import HARD, Bot  # noqa: E402
from src.engine import clankers_core as C  # noqa: E402
from src.table import store  # noqa: E402
from src.table.match import Match  # noqa: E402


def moves_of(s: C.State, way: str) -> list[tuple]:
    """"build X", "weld X on Y", "run X on Y", joined by " + "; the names as they are printed."""
    out: list[tuple] = []
    hand = list(s.seats[s.active].hand)

    def take(name: str) -> str:
        x = next(x for x in hand if s.names[x].name == name)
        hand.remove(x)
        return x

    built = {r.card.name: r.id for r in s.seats[1 - s.active].floor} | {r.card.name: r.id for r in s.seats[s.active].floor}
    for one in way.split(" + "):
        kind, _, rest = one.partition(" ")
        name, _, on = rest.partition(" on ")
        x = take(name)
        if kind == "build":
            built[name] = x
        out.append((kind, x, built[on]) if on else (kind, x))
    return out


def play(job: tuple[str, int, str, int, int]) -> tuple[str, int, list[tuple[int, int, int]], object]:
    key, after, way, seed, until = job
    folder = Path(os.environ.get("MATCHES", str(Path.home() / "hands/matches")))
    record = json.loads((folder / f"{key}.json").read_text())
    s = C.clone(Match.replay("0" * 16, store.setup_of(key, folder), record["log"][:after]).now.game.state)
    bots = [Bot(seat, HARD, random.Random(seed * 2 + i)) for i, seat in enumerate(C.SEATS)]
    if way != "bot":
        for m in moves_of(s, way):
            C.do(s, m)
        C.do(s, ("end",))
    lives, turn = [(s.turn, s.seats[0].life, s.seats[1].life)], s.turn
    while s.phase != "over" and s.turn <= until:
        i = C.to_move(s)[0]
        C.do(s, bots[i].move(s))
        if s.turn != turn or s.phase == "over":
            turn = s.turn
            lives.append((turn, s.seats[0].life, s.seats[1].life))
    return way, seed, lives, s.winner


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("match")
    ask.add_argument("after", type=int)
    ask.add_argument("ways", nargs="+")
    ask.add_argument("--until", type=int, default=99)
    ask.add_argument("--seeds", type=int, default=8)
    ask.add_argument("--workers", type=int, default=6)
    a = ask.parse_args()
    jobs = [(a.match, a.after, way, seed, a.until) for way in a.ways for seed in range(a.seeds)]
    won: dict[str, Counter] = {way: Counter() for way in a.ways}
    with ProcessPoolExecutor(a.workers) as pool:
        for way, seed, lives, winner in pool.map(play, jobs):
            won[way][winner] += 1
            print(f"{way:60} seed {seed}: " + "  ".join(f"t{t} {you}:{foe}" for t, you, foe in lives) + ("" if winner is None else f"  seat {winner} won"), flush=True)
    for way, counts in won.items():
        print(f"{way:60} seat 0 won {counts[0]}, seat 1 won {counts[1]}, not over {counts[None]}")


if __name__ == "__main__":
    main()
