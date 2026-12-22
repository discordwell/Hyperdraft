"""Seeded games of every card game, written down move for move with what each move cost.

    python scripts/engine/same_games.py record OUT.json [--games mtg,scp] [--seeds 4] [--moves 150]
    python scripts/engine/same_games.py compare BEFORE.json AFTER.json

Record before a change that must not change play, record after it, and compare: the first move at which a game came
out otherwise is named. A game is dealt from its seed, both seats move at random, and each move is written as a hash
of what was offered and of the position after it, with no ids in it. Times are CPU ms on this machine.
"""
from __future__ import annotations

import argparse
import contextlib
import hashlib
import io
import json
import random
import re
import sys
import time
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path.cwd()))  # the tree it is run from: another tree is measured by standing in it

GAMES = ("cats", "hearthstone", "mtg", "draft", "yugioh", "depths", "scp", "clankers", "pokemon", "finance", "minecraft",
         "kindling")
FORK_EVERY = 10
_ID = re.compile(r"c[0-9a-f]{7}")


def _deal(name: str, seed: int) -> tuple[Any, tuple[str, str], Any]:
    """The game of ``seed`` as a person gets it at the table, its seats and its rules. Pairings go round with the seed."""
    from src.table.game import Setup, table_game

    rules = table_game(name)
    decks = [d.id for d in rules.decks()]
    firsts, seconds = ([d for d in decks if rules.seat_for(d) in (None, side)] for side in (0, 1))
    a, b = firsts[seed * 5 % len(firsts)], seconds[(seed * 3 + 1) % len(seconds)]
    dealt = rules.deal(Setup(game=name, decks=(a, b), you=0, level="regular", seed=seed))
    return dealt.game, dealt.seats, rules


def _position(game: Any, seats: tuple[str, str], rules: Any) -> str:
    """What either seat sees, with no id in it."""
    met: dict[str, str] = {}
    told = json.dumps([rules.board(game, seat) for seat in seats], sort_keys=True, default=str)
    return _ID.sub(lambda m: met.setdefault(m.group(), f"#{len(met)}"), told)


def play(name: str, seed: int, moves: int) -> dict[str, Any]:
    from src.ai.core.fork import fork
    from src.table.ids import Counter, counted

    clock, rng = time.process_time, random.Random(seed)
    hashes, legal_s, apply_s, fork_s = [], 0.0, 0.0, []
    with counted(Counter()):
        game, seats, rules = _deal(name, seed)
        while len(hashes) < moves:
            t0 = clock()
            d = rules.port.decision(game)
            if d is None:
                break
            port = rules.hand if d.seat == seats[0] else rules.port
            d = port.decision(game)
            offered = [a for a in port.legal(game, d) if not getattr(a, "disabled_reason", None)]
            t1 = clock()
            i = rng.randrange(len(offered))
            t2 = clock()
            port.apply(game, offered[i])
            t3 = clock()
            legal_s, apply_s = legal_s + t1 - t0, apply_s + t3 - t2
            told = f"{d.kind} {len(offered)} {i} {offered[i].kind} {_position(game, seats, rules)}"
            hashes.append(hashlib.sha256(told.encode()).hexdigest()[:12])
            if len(hashes) % FORK_EVERY == 0:
                t4 = clock()
                fork(game)
                fork_s.append(clock() - t4)
    return {"hashes": hashes, "legal_s": legal_s, "apply_s": apply_s, "fork_s": fork_s}


def record(out: Path, games: list[str], seeds: int, moves: int) -> None:
    said = {}
    for name in games:
        with contextlib.redirect_stdout(io.StringIO()):
            played = [play(name, seed, moves) for seed in range(seeds)]
        n = sum(len(p["hashes"]) for p in played)
        forks = [s for p in played for s in p["fork_s"]]
        said[name] = {"games": [p["hashes"] for p in played], "moves": n,
                      "legal_ms": 1000 * sum(p["legal_s"] for p in played) / n,
                      "apply_ms": 1000 * sum(p["apply_s"] for p in played) / n,
                      "fork_ms": 1000 * sum(forks) / max(1, len(forks))}
        s = said[name]
        print(f"{name:12} {n:5} moves  {s['legal_ms'] + s['apply_ms']:7.2f} ms a move "
              f"(legal {s['legal_ms']:.2f}, apply {s['apply_ms']:.2f})  fork {s['fork_ms']:.2f} ms", flush=True)
    if out.is_file():
        said = {**json.loads(out.read_text()), **said}
    out.write_text(json.dumps(said))


def compare(before: Path, after: Path) -> int:
    old, new, wrong = json.loads(before.read_text()), json.loads(after.read_text()), 0
    for name in [g for g in GAMES if g in old and g in new]:
        a, b, parted = old[name], new[name], []
        for seed, (x, y) in enumerate(zip(a["games"], b["games"])):
            if x != y:
                at = next((i for i, (p, q) in enumerate(zip(x, y)) if p != q), min(len(x), len(y)))
                parted.append(f"seed {seed} from move {at + 1} of {len(x)}")
        wrong += bool(parted)
        ms = [s["legal_ms"] + s["apply_ms"] for s in (a, b)]
        print(f"{name:12} {'DIFFERS: ' + '; '.join(parted) if parted else 'the same games'}  "
              f"move {ms[0]:.2f} -> {ms[1]:.2f} ms ({ms[0] / ms[1]:.1f}x)  "
              f"fork {a['fork_ms']:.2f} -> {b['fork_ms']:.2f} ms ({a['fork_ms'] / b['fork_ms']:.1f}x)")
    return wrong


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = args.add_subparsers(dest="what", required=True)
    rec = sub.add_parser("record")
    rec.add_argument("out", type=Path)
    rec.add_argument("--games", default=",".join(GAMES))
    rec.add_argument("--seeds", type=int, default=4)
    rec.add_argument("--moves", type=int, default=150)
    comp = sub.add_parser("compare")
    comp.add_argument("before", type=Path)
    comp.add_argument("after", type=Path)
    given = args.parse_args()
    if given.what == "compare":
        sys.exit(compare(given.before, given.after))
    record(given.out, given.games.split(","), given.seeds, given.moves)
