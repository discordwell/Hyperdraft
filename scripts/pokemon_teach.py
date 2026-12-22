#!/usr/bin/env python3
"""Teach the Pokémon bot from its own matches: what a move is worth at a glance, and what a position is worth.

    python scripts/pokemon_teach.py gather OUT [--bot hard:nodes=2000] [--seconds 300] [--procs 4]
    python scripts/pokemon_teach.py policy FILE... [--passes 6]      -> src/ai/pokemon/policy.bin
    python scripts/pokemon_teach.py climb POLICY --out POLICY2       the policy bettered by its own matches
    python scripts/pokemon_teach.py value FILE... [--passes 8]       -> src/ai/pokemon/weights.json

``gather`` plays the bot against itself over the served decks and keeps, for every choice, the facts of the position,
the marks of its moves and how each did when it was played on; and for the start of every turn the facts ``value.features`` lists, with
who won. Now and then a move at random is made instead (``--stray``), so that it also sees positions it would avoid.
``policy`` fits the rows of ``policy.Policy`` (a softmax over the moves) to how likely each move should be (``lesson``).
``value`` fits the weights of ``value.Value`` as log odds of winning; what the two decks are is fitted beside them and
left out, for a bot cannot change its deck. Fitting runs much faster on PyPy, gathering on CPython.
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
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
with contextlib.redirect_stdout(io.StringIO()):
    from pokemon_lab import change, chosen, maker
    from src.ai.core.seeds import seed_for
    from src.ai.pokemon import policy as P
    from src.ai.pokemon import registry
    from src.ai.pokemon.policy import Policy
    from src.ai.pokemon.port import PORT, SEATS
    from src.ai.pokemon.think import chance, options
    from src.ai.pokemon.value import FACTS, WEIGHTS, Value, features, first_weights
    from src.engine import pokemon_core as C


def one(a: str, b: str, seed: int, bot: Any, stray: float) -> dict[str, Any]:
    match = registry.build_match(seed, a, b, bot(seed), bot(seed + 1))
    g, turn, rng = match.game, 0, random.Random(seed)
    turns: list[Any] = []
    choices: list[Any] = []
    marks: dict[Any, int] = {}
    while (d := PORT.decision(g)) is not None and g.turn < 100:
        me = SEATS.index(d.seat)
        if g.turn != turn and g.phase != "setup":
            turn = g.turn
            total: dict[int, float] = defaultdict(float)
            for k, v in features(g, 0):
                total[k] += v
            turns.append([[k, round(v, 3)] for k, v in total.items() if v])
        mind = match.bots[d.seat]
        act = mind.decide(g, d, PORT)
        moves = PORT.moves(g)
        if len(moves) > 1:
            took = tuple(act.id.split("|"))
            said = {t.move: [round(t.prior, 4), round(t.mean, 4), len(t.won)] for t in mind.tried}
            if said and took in moves:
                eyes = P.Eyes(g, me)
                asked = [m for m in moves if m in said]
                options = [[marks.setdefault(m, len(marks)) for m in eyes.marks(move)] for move in asked]
                choices.append([me, [said[m] for m in asked], P.facts(g, me), options])
            if rng.random() < stray:
                act = PORT.action(g, me, rng.choice(moves))
        PORT.apply(g, act)
    return {"a": a, "b": b, "won": g.winner, "turns": turns, "choices": choices, "marks": list(marks)}


def work(ask: argparse.Namespace, k: int) -> None:
    change(ask.decks)
    pairs = chosen(ask.pairs, True)
    bot, i = maker(ask.bot), k
    until = time.time() + ask.seconds
    with open(f"{ask.files[0]}.{k}", "a") as out:
        while time.time() < until:
            seed = seed_for(ask.run, "teach", i)
            a, b = random.Random(seed).choice(pairs)
            i += ask.procs
            out.write(json.dumps(one(a, b, seed, bot, ask.stray), separators=(",", ":")) + "\n")


def climb(ask: argparse.Namespace, k: int) -> None:
    """Matches of the policy alone, each move by lot as likely as it finds it. What did better than the position
    promised becomes likelier, what did worse less likely: by ``Value`` at the turns that follow and by who won."""
    change(ask.decks)
    pairs, rng = chosen(ask.pairs, True), random.Random(seed_for(ask.run, "climb", k))
    start = P.kept(Path(ask.files[0]))
    policy, value = Policy({mark: P.array("f", row) for mark, row in start.items()}), Value(
        json.loads(Path(ask.weights).read_text()) if ask.weights else None)
    until, n = time.time() + ask.seconds, 0
    while time.time() < until:
        a, b = rng.choice(pairs)
        g = registry.build_match(rng.getrandbits(40), a, b, lambda s: None, lambda s: None).game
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
            at = max(0, turn - 1)
            gain = ahead[min(at + 1, len(ahead) - 1)] - promised[at]
            policy.push(here, named, likely, i, ask.step * (gain if me == 0 else -gain))
        n += 1
    out = {json.dumps(mark, ensure_ascii=False): row.tolist() for mark, row in policy.rows.items()}
    Path(f"{ask.out}.{k}").write_text(json.dumps(out, ensure_ascii=False))
    print(f"{n} matches", flush=True)


def joined(out: Path, procs: int) -> None:
    """The mean of what each process learnt."""
    parts = [json.loads(Path(f"{out}.{k}").read_text()) for k in range(procs)]
    nought = [0.0] * P.FACTS
    rows = {}
    for mark in sorted({m for part in parts for m in part}):
        rows[tuple(json.loads(mark))] = [sum(x) / procs for x in zip(*(part.get(mark, nought) for part in parts))]
    out.write_bytes(P.pack(rows))
    for k in range(procs):
        Path(f"{out}.{k}").unlink()


def matches(files: list[str]):
    for path in files:
        with open(path) as lines:
            for line in lines:
                if line.endswith("\n"):
                    yield json.loads(line)


def lesson(said: list[Any], heat: float) -> list[float]:
    """How likely each move should be: as likely as the policy had it, times how well it did when it was played on."""
    if not isinstance(said[0], list):
        said = [max(p, 1e-4) ** 2 for p in said]
        return [p / sum(said) for p in said]
    best = max(mean for _, mean, n in said if n)
    worst = min(mean for _, mean, n in said if n)
    e = [(prior + 0.01) * math.exp(((mean if n else worst - heat) - best) / heat) for prior, mean, n in said]
    return [x / sum(e) for x in e]


def fit_policy(files: list[str], passes: int, hold: float, out: Path, heat: float) -> None:
    names: dict[tuple, int] = {}
    data: list[tuple[list[int], list[list[int]], list[float]]] = []
    for m in matches(files):
        here = [names.setdefault(tuple(x), len(names)) for x in m["marks"]]
        for _, said, facts, options in m["choices"]:
            said = [float(i == said) for i in range(len(options))] if isinstance(said, int) else lesson(said, heat)
            merged: dict[tuple, float] = {}  # moves with the same marks are one move
            for o, p in zip(options, said):
                key = tuple(sorted(here[x] for x in o))
                merged[key] = merged.get(key, 0.0) + p
            if len(merged) > 1:
                data.append((facts, [list(k) for k in merged], list(merged.values())))
    print(f"{len(data)} choices, {len(names)} marks", flush=True)
    F = P.FACTS
    W = [[0.0] * F for _ in names]
    pace = [[1e-2] * F for _ in names]
    rng = random.Random(1)
    rng.shuffle(data)
    test, train = data[:len(data) // 12], data[len(data) // 12:]

    def ask(facts: list[int], options: list[list[int]]) -> list[float]:
        z = []
        for o in options:
            t = 0.0
            for r in o:
                row = W[r]
                for f in facts:
                    t += row[f]
            z.append(t)
        top = max(z)
        e = [math.exp(x - top) for x in z]
        s = sum(e)
        return [x / s for x in e]

    for n in range(passes):
        rng.shuffle(train)
        rate = 0.12 / (1 + n / 2)
        for facts, options, said in train:
            p = ask(facts, options)
            slopes: dict[int, float] = {}
            for i, o in enumerate(options):
                miss = p[i] - said[i]
                if miss > 1e-4 or miss < -1e-4:
                    for r in o:
                        slopes[r] = slopes.get(r, 0.0) + miss
            for r, slope in slopes.items():
                row, pr = W[r], pace[r]
                for f in facts:
                    d = slope + hold * row[f]
                    pr[f] += d * d
                    row[f] -= rate * d / math.sqrt(pr[f])
        loss = right = 0.0
        for facts, options, said in test:
            p = ask(facts, options)
            loss -= sum(y * math.log((x + 1e-9) / (y + 1e-9)) for x, y in zip(p, said))
            right += said[p.index(max(p))] >= max(said) - 1e-6
        print(f"  pass {n + 1}: loss {loss / len(test):.3f}, the same move {100 * right / len(test):.1f} in 100", flush=True)
    body = P.pack(dict(zip(names, W)))
    out.write_bytes(body)
    print(f"{out}: {len(body) // 1024} KB")


def fit_value(files: list[str], passes: int, hold: float, out: Path) -> None:
    start_w = json.loads(WEIGHTS.read_text()) if WEIGHTS.exists() else first_weights()
    rows: list[tuple[tuple[str, str], float, list[tuple[int, float]]]] = []
    n = 0
    for m in matches(files):
        n += 1
        won = 0.5 if m["won"] is None else float(m["won"] == 0)
        for row in m["turns"]:
            rows.append(((m["a"], m["b"]), won, [(int(k), float(v)) for k, v in row]))
    print(f"{n} matches, {len(rows)} positions")
    size = len(FACTS.names)

    def odds(w: list[float], row: list[tuple[int, float]], more: float = 0.0) -> float:
        z = more
        for k, v in row:
            z += w[k] * v
        return max(-30.0, min(30.0, z))

    first = [start_w.get(name, 0.0) for name in FACTS.names]
    some = rows[::7]
    scale = min((0.3, 0.5, 0.7, 1.0, 1.4), key=lambda x: sum(
        math.log1p(math.exp(-odds([x * v for v in first], r))) if won == 1 else math.log1p(math.exp(odds([x * v for v in first], r)))
        for _, won, r in some))
    first = [scale * v for v in first]
    w, pace, seen = first[:], [1e-3] * size, [0.0] * size
    bias: dict[Any, float] = defaultdict(float)
    bias_pace: dict[Any, float] = defaultdict(lambda: 1e-3)
    for _, _, row in rows:
        for k, v in row:
            seen[k] += v * v
    rng = random.Random(1)
    rng.shuffle(rows)
    test, train = rows[:len(rows) // 12], rows[len(rows) // 12:]
    for turn in range(passes):
        rng.shuffle(train)
        rate = 0.12 / (1 + turn / 2)
        for decks, won, row in train:
            miss = 1 / (1 + math.exp(-odds(w, row, bias[decks]))) - won
            bias_pace[decks] += miss * miss
            bias[decks] -= rate * miss / math.sqrt(bias_pace[decks])
            for k, v in row:
                slope = miss * v + hold * (w[k] - first[k]) / max(1.0, seen[k])
                pace[k] += slope * slope
                w[k] -= rate * slope / math.sqrt(pace[k])
        loss = 0.0
        for decks, won, row in test:
            p = 1 / (1 + math.exp(-odds(w, row, bias[decks])))
            loss -= won * math.log(p + 1e-9) + (1 - won) * math.log(1 - p + 1e-9)
        print(f"  pass {turn + 1}: loss {loss / len(test):.4f}", flush=True)
    out.write_text(json.dumps({name: round(v, 3) for name, v in zip(FACTS.names, w) if abs(v) >= 0.001}, indent=0, ensure_ascii=False) + "\n")


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("what", choices=("gather", "policy", "value", "climb"))
    args.add_argument("files", nargs="+")
    args.add_argument("--bot", default="hard")
    args.add_argument("--pairs", default="all")
    args.add_argument("--decks")
    args.add_argument("--seconds", type=float, default=300)
    args.add_argument("--procs", type=int, default=4)
    args.add_argument("--run", type=int, default=1, help="another number deals other matches")
    args.add_argument("--stray", type=float, default=0.03)
    args.add_argument("--passes", type=int, default=6)
    args.add_argument("--hold", type=float)
    args.add_argument("--heat", type=float, default=0.02, help="how much better a move must have done to count as clearly better")
    args.add_argument("--out", type=Path)
    args.add_argument("--weights", help="climb: the value's weights, where not the served ones")
    args.add_argument("--step", type=float, default=0.002)
    args.add_argument("--far", type=float, default=0.8, help="climb: how much the turns further on count")
    ask = args.parse_args()
    if ask.what == "climb":
        workers = [mp.Process(target=climb, args=(ask, k)) for k in range(ask.procs)]
        for w in workers:
            w.start()
        for w in workers:
            w.join()
        joined(ask.out, ask.procs)
    elif ask.what == "policy":
        fit_policy(ask.files, ask.passes, 1e-5 if ask.hold is None else ask.hold, ask.out or P.ROWS, ask.heat)
    elif ask.what == "value":
        fit_value(ask.files, ask.passes, 30.0 if ask.hold is None else ask.hold, ask.out or WEIGHTS)
    else:
        Path(ask.files[0]).parent.mkdir(parents=True, exist_ok=True)
        workers = [mp.Process(target=work, args=(ask, k)) for k in range(ask.procs)]
        for w in workers:
            w.start()
        for w in workers:
            w.join()
        got = [m for m in matches([f"{ask.files[0]}.{k}" for k in range(ask.procs)])]
        print(f"{len(got)} matches, {sum(len(m['choices']) for m in got)} choices; won by seat {dict(Counter(m['won'] for m in got))}")


if __name__ == "__main__":
    main()
