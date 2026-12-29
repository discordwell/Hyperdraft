#!/usr/bin/env python3
"""Teach the Pokémon bot from its own matches: what a move is worth at a glance, and how likely a position wins.

    python scripts/pokemon_teach.py gather OUT [--policy FILE] [--seconds 100] [--procs 4]     -> OUT.0, OUT.1, ...
    python scripts/pokemon_teach.py value FILE... [--passes 5] [--out FILE]                      -> src/ai/pokemon/value.bin
    python scripts/pokemon_teach.py climb OUT [--policy FILE] [--value FILE] [--seconds 100]     the policy bettered
    python scripts/pokemon_teach.py study OUT [--policy FILE] [--student FILE] [--seconds 600]    the policy taught by Hard

``gather`` plays the policy against itself over the served decks, each move by lot as likely as it finds it, and keeps
the facts of both sides at the start of every turn with who won. ``value`` fits ``value.Value`` to them; PyPy does it ten times
as fast. ``climb`` plays such matches too and pushes the policy after each: what did better than ``Value`` had promised
becomes likelier. Rounds of a hundred seconds, each from the last, with a new value every few rounds, made what is
served; a new card is learnt the same way. ``study`` lets Hard play itself, thinking with ``--policy``, and moves ``--student`` towards
what Hard chose wherever it had to think.
"""
from __future__ import annotations

import argparse
import contextlib
import io
import json
import math
import multiprocessing as mp
import random
import sys
import time
from pathlib import Path
from typing import Any, Callable

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
with contextlib.redirect_stdout(io.StringIO()):
    from pokemon_lab import change, chosen
    from src.ai.core.seeds import seed_for
    from src.ai.pokemon import policy as P
    from src.ai.pokemon import registry
    from src.ai.pokemon import value as V
    from src.ai.pokemon.bot import Bot
    from src.ai.pokemon.facts import FACTS, facts
    from src.ai.pokemon.policy import Policy
    from src.ai.pokemon.port import SEATS
    from src.ai.pokemon.think import chance, options
    from src.ai.pokemon.value import Value
    from src.engine import pokemon_core as C


def dealt(rng: random.Random, pairs: list[tuple[str, str]]) -> tuple[str, str, C.Game]:
    a, b = rng.choice(pairs)
    return a, b, registry.build_match(rng.getrandbits(40), a, b, lambda s: None, lambda s: None).game


def gather(ask: argparse.Namespace, k: int) -> None:
    pairs, rng, policy = chosen(ask.pairs, True), random.Random(seed_for(ask.run, "gather", k)), Policy(P.kept(ask.policy))
    until, n = time.time() + ask.seconds, 0
    with open(f"{ask.files[0]}.{k}", "w") as out:
        while time.time() < until:
            a, b, g = dealt(rng, pairs)
            turns: list[Any] = []
            while not g.over and g.turn < 100:
                me = C.mover(g)
                if g.phase != "setup" and g.turn > len(turns):
                    turns.append([facts(g, me), facts(g, 1 - me), me])
                moves = options(g)
                if len(moves) == 1:
                    C.make(g, moves[0])
                    continue
                _, _, likely = policy.glance(g, me, moves)
                C.make(g, moves[rng.choices(range(len(moves)), likely)[0]])
            if g.winner is not None:
                out.write(json.dumps([[ours, theirs, int(g.winner == me)] for ours, theirs, me in turns], separators=(",", ":")) + "\n")
                n += 1
    print(f"{n} matches", flush=True)


def climb(ask: argparse.Namespace, k: int) -> None:
    """Matches of the policy alone, each move by lot as likely as it finds it. What did better than the position
    promised becomes likelier, what did worse less likely: by ``Value`` at the turns that follow and by who won."""
    pairs, rng = chosen(ask.pairs, True), random.Random(seed_for(ask.run, "climb", k))
    policy = Policy({mark: P.array("f", row) for mark, row in P.kept(ask.policy).items()})
    value = Value(ask.value)
    until, n = time.time() + ask.seconds, 0
    while time.time() < until:
        _, _, g = dealt(rng, pairs)
        took: list[Any] = []
        promised: list[float] = []  # seat 0's chance as each turn begins
        while not g.over and g.turn < 100:
            if g.phase != "setup" and g.turn > len(promised):
                promised.append(chance(g, 0, value))
            me = C.mover(g)
            moves = options(g)
            if len(moves) == 1:
                C.make(g, moves[0])
                continue
            here, named, likely = policy.glance(g, me, moves)
            i = rng.choices(range(len(moves)), likely)[0]
            took.append((me, len(promised), here, named, likely, i))
            C.make(g, moves[i])
        promised.append(chance(g, 0, value))
        ahead = [promised[-1]]  # what each turn led to, the later turns counting less
        for p in reversed(promised[:-1]):
            ahead.append((1 - ask.far) * p + ask.far * ahead[-1])
        ahead.reverse()
        for me, turn, here, named, likely, i in took:
            gain = ahead[min(turn, len(ahead) - 1)] - (promised[turn - 1] if turn else 0.5)
            policy.push(here, named, likely, i, ask.step * (gain if me == 0 else -gain))
        n += 1
    out = {json.dumps(mark, ensure_ascii=False): row.tolist() for mark, row in policy.rows.items()}
    Path(f"{ask.files[0]}.{k}").write_text(json.dumps(out, ensure_ascii=False))
    print(f"{n} matches", flush=True)


def study(ask: argparse.Namespace, k: int) -> None:
    """Matches of Hard against itself. Wherever it thought, or saw a win that is sure, its choice becomes likelier at a glance."""
    pairs, rng = chosen(ask.pairs, True), random.Random(seed_for(ask.run, "study", k))
    teacher, value = Policy(P.kept(ask.policy)), Value(ask.value)
    student = Policy({mark: P.array("f", row) for mark, row in P.kept(ask.student or ask.policy).items()})
    until, n, taught, same = time.time() + ask.seconds, 0, 0, 0
    with open(f"{ask.files[0]}.turns.{k}", "a") as out:
        while time.time() < until:
            _, _, g = dealt(rng, pairs)
            bots = [Bot(SEATS[i], "hard", random.Random(rng.getrandbits(40)), None, teacher, value) for i in (0, 1)]
            turns: list[Any] = []
            while not g.over and g.turn < 100:
                me = C.mover(g)
                if g.phase != "setup" and g.turn > len(turns):
                    turns.append([facts(g, me), facts(g, 1 - me), me])
                moves = options(g)
                move = moves[0] if len(moves) == 1 else bots[me].move(g)
                if len(moves) > 1 and move in moves and (bots[me].tried or bots[me].plan):
                    here, named, likely = student.glance(g, me, moves)
                    i = moves.index(move)
                    same += likely[i] == max(likely)
                    student.push(here, named, likely, i, ask.step)
                    taught += 1
                C.make(g, move)
            if g.winner is not None:
                out.write(json.dumps([[ours, theirs, int(g.winner == me)] for ours, theirs, me in turns], separators=(",", ":")) + "\n")
            n += 1
    rows = {json.dumps(mark, ensure_ascii=False): row.tolist() for mark, row in student.rows.items()}
    Path(f"{ask.files[0]}.{k}").write_text(json.dumps(rows, ensure_ascii=False))
    print(f"{n} matches, {taught} choices, {100 * same / max(1, taught):.1f} of 100 as the student would have it", flush=True)


def joined(out: Path, procs: int) -> None:
    """The mean of what each process learnt."""
    parts = [json.loads(Path(f"{out}.{k}").read_text()) for k in range(procs)]
    nought = [0.0] * FACTS
    rows = {}
    for mark in sorted({m for part in parts for m in part}):
        rows[tuple(json.loads(mark))] = [sum(x) / procs for x in zip(*(part.get(mark, nought) for part in parts))]
    out.write_bytes(P.pack(rows))
    for k in range(procs):
        Path(f"{out}.{k}").unlink()


def fit(files: list[str], hidden: int, passes: int, out: Path) -> None:
    """One hidden layer, one position at a time, each weight with its own pace (Adagrad)."""
    rows = []
    for path in files:
        for line in open(path):
            if line.endswith("\n"):
                rows.append([(ours + [FACTS + f for f in theirs], float(won)) for ours, theirs, won in json.loads(line)])
    rng = random.Random(3)
    rng.shuffle(rows)
    test = [x for match in rows[:len(rows) // 12] for x in match]
    train = [x for match in rows[len(rows) // 12:] for x in match]
    print(f"{len(train)} positions, {len(test)} more to test on", flush=True)
    K = range(1, hidden + 1)
    W = [[0.0] + [rng.gauss(0, 0.05) for _ in K] for _ in range(2 * FACTS)]
    pace = [[1e-3] + [1e-2] * hidden for _ in range(2 * FACTS)]
    top, top_pace = [1.0] + [rng.gauss(0, 0.3) for _ in K], [1e-2] * (hidden + 1)

    def ask(there: list[int]) -> tuple[float, list[float]]:
        sums = [0.0] * (hidden + 1)
        for f in there:
            row = W[f]
            for k in range(hidden + 1):
                sums[k] += row[k]
        z = sums[0]
        for k in K:
            sums[k] = math.tanh(sums[k])
            z += top[k] * sums[k]
        return 1 / (1 + math.exp(-max(-20.0, min(20.0, z)))), sums

    for n in range(passes):
        rng.shuffle(train)
        rate = 0.03 / (1 + n)
        for there, won in train:
            p, sums = ask(there)
            miss = p - won
            back = [miss] + [miss * top[k] * (1 - sums[k] * sums[k]) for k in K]
            for k in K:
                slope = miss * sums[k]
                top_pace[k] += slope * slope
                top[k] -= rate * slope / math.sqrt(top_pace[k])
            for f in there:
                row, pr = W[f], pace[f]
                for k in range(hidden + 1):
                    slope = back[k]
                    pr[k] += slope * slope
                    row[k] -= rate * slope / math.sqrt(pr[k])
        loss = square = 0.0
        for there, won in test:
            p = ask(there)[0]
            loss -= math.log(max(1e-6, p if won else 1 - p))
            square += (p - won) ** 2
        print(f"  pass {n + 1}: loss {loss / len(test):.4f}, square {square / len(test):.4f}", flush=True)
    seen = {f for there, _ in train for f in there}
    out.write_bytes(V.pack([row if f in seen else [0.0] * (hidden + 1) for f, row in enumerate(W)], top[1:]))


def together(work: Callable[[argparse.Namespace, int], None], ask: argparse.Namespace) -> None:
    Path(ask.files[0]).parent.mkdir(parents=True, exist_ok=True)
    change(ask.decks)
    workers = [mp.Process(target=work, args=(ask, k)) for k in range(ask.procs)]
    for w in workers:
        w.start()
    for w in workers:
        w.join()


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("what", choices=("gather", "value", "climb", "study"))
    args.add_argument("files", nargs="+")
    args.add_argument("--policy", type=Path, default=P.ROWS)
    args.add_argument("--student", type=Path, help="study: the policy that learns; without it --policy itself")
    args.add_argument("--value", type=Path, default=V.NET)
    args.add_argument("--pairs", default="all")
    args.add_argument("--decks")
    args.add_argument("--seconds", type=float, default=100)
    args.add_argument("--procs", type=int, default=4)
    args.add_argument("--run", type=int, default=1, help="another number deals other matches")
    args.add_argument("--passes", type=int, default=5)
    args.add_argument("--hidden", type=int, default=32)
    args.add_argument("--out", type=Path, default=V.NET)
    args.add_argument("--step", type=float, default=0.03)
    args.add_argument("--far", type=float, default=0.8, help="climb: how much the turns further on count")
    ask = args.parse_args()
    if ask.what == "value":
        fit(ask.files, ask.hidden, ask.passes, ask.out)
    elif ask.what == "gather":
        together(gather, ask)
    else:
        together(climb if ask.what == "climb" else study, ask)
        joined(Path(ask.files[0]), ask.procs)


if __name__ == "__main__":
    main()
