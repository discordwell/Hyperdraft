#!/usr/bin/env python3
"""Fit what the Pokémon bot thinks a position is worth (``src/ai/pokemon/weights.json``) on matches it plays itself.

    python scripts/pokemon_fit.py --games 3000 --cores 5 [--gate CMD] [--keep FILE] [--more FILE ...]

Each match is played by two Regular bots whose weights are shaken a little, so that they do not all play alike. The
position at the start of each turn is kept with who won, and the weights become those of a logistic fit: a position is
worth the log odds of winning from it. What the two decks are is fitted beside them and left out, for a bot cannot
change its deck. Weights are held near the ones they start from, more firmly the less often a fact is seen.
"""
from __future__ import annotations

import argparse
import contextlib
import io
import json
import math
import multiprocessing as mp
import random
import shlex
import subprocess
import sys
import time
from collections import defaultdict
from pathlib import Path
from typing import Any, Optional

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.core.seeds import bot_rng, seed_for
    from src.ai.pokemon import registry
    from src.ai.pokemon.bot import Bot
    from src.ai.pokemon.port import PORT, SEATS
    from src.ai.pokemon.search import Effort
    from src.ai.pokemon.value import FACTS, WEIGHTS, Value, features, first_weights

EFFORT = Effort(worlds=1, width=4, nodes=150, inner=1)
SHAKE = 0.35


def one(job: tuple[int, dict[str, float]]) -> dict[str, Any]:
    """One match: its decks, its winner and its positions."""
    seed, weights = job
    rng = random.Random(seed)
    decks = rng.choice([p for p in registry.pairings() if p[0] != p[1] or rng.random() < 0.3])

    def bot(seat: str) -> Bot:
        shaken = {k: v * rng.gauss(1, SHAKE) + rng.gauss(0, 0.03) for k, v in weights.items()}
        return Bot(seat, "regular", bot_rng(rng.getrandbits(60)), Value(shaken), EFFORT)

    match = registry.build_match(seed, *decks, bot, bot)
    g, turn, rows = match.game, 0, []
    while (d := PORT.decision(g)) is not None and g.turn < 100:
        if g.turn != turn:
            turn = g.turn
            total: dict[int, float] = defaultdict(float)
            for k, v in features(g, 0):
                total[k] += v
            rows.append([[k, round(v, 3)] for k, v in total.items() if v])
        PORT.apply(g, match.bots[d.seat].decide(g, d, PORT))
    return {"decks": decks, "won": 0.5 if g.winner is None else float(g.winner == 0), "rows": rows}


def _worker(gate: Optional[str], jobs: Any, out: Any) -> None:
    hold = None
    if gate:
        hold = subprocess.Popen([*shlex.split(gate), "sh", "-c", "echo go; cat > /dev/null"], stdin=subprocess.PIPE,
                                stdout=subprocess.PIPE)
        hold.stdout.readline()
    for job in iter(jobs.get, None):
        out.put(one(job))
    out.put(None)
    if hold:
        hold.stdin.close()
        hold.wait()


def play(games: int, cores: int, gate: Optional[str], weights: dict[str, float], run: int) -> list[dict[str, Any]]:
    jobs, out = mp.Queue(), mp.Queue()
    for n in range(games):
        jobs.put((seed_for(run, "fit", n), weights))
    workers = [mp.Process(target=_worker, args=(gate, jobs, out)) for _ in range(cores)]
    for w in workers:
        jobs.put(None)
        w.start()
    found, finished = [], 0
    while finished < cores:
        got = out.get()
        if got is None:
            finished += 1
        else:
            found.append(got)
    for w in workers:
        w.join()
    return found


def _loss(matches: list[dict[str, Any]], w: list[float]) -> float:
    total = n = 0.0
    for m in matches[::5]:
        for row in m["rows"]:
            z = max(-30.0, min(30.0, sum(w[k] * v for k, v in row)))
            total += math.log1p(math.exp(-z)) if m["won"] == 1 else math.log1p(math.exp(z))
            n += 1
    return total / n


def fit(matches: list[dict[str, Any]], start: list[float], hold: float, passes: int) -> tuple[list[float], dict[str, float]]:
    """Logistic regression by stochastic steps, each weight with its own pace; ``hold`` ties it to ``start``."""
    scale = min((0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1.0, 1.2), key=lambda x: _loss(matches, [x * v for v in start]))
    print(f"  a unit of the weights it starts from is {scale} here")
    start = [scale * v for v in start]
    w = start[:]
    bias: dict[str, float] = defaultdict(float)
    pace, bias_pace = [1e-3] * len(w), defaultdict(lambda: 1e-3)
    seen = [0.0] * len(w)
    rows = [(tuple(m["decks"]), m["won"], row) for m in matches for row in m["rows"]]
    for _, _, row in rows:
        for k, v in row:
            seen[k] += v * v
    rng = random.Random(1)
    test = [r for i, r in enumerate(rows) if i % 10 == 0]
    for n in range(passes):
        rng.shuffle(rows)
        rate = 0.15 / (1 + n / 3)
        for decks, won, row in rows:
            z = bias[decks]
            for k, v in row:
                z += w[k] * v
            miss = 1 / (1 + math.exp(-max(-30, min(30, z)))) - won
            bias_pace[decks] += miss * miss
            bias[decks] -= rate * miss / math.sqrt(bias_pace[decks])
            for k, v in row:
                slope = miss * v + hold * (w[k] - start[k]) / max(1.0, seen[k])
                pace[k] += slope * slope
                w[k] -= rate * slope / math.sqrt(pace[k])
        loss = 0.0
        for decks, won, row in test:
            z = bias[decks] + sum(w[k] * v for k, v in row)
            p = 1 / (1 + math.exp(-max(-30, min(30, z))))
            loss -= won * math.log(p + 1e-9) + (1 - won) * math.log(1 - p + 1e-9)
        print(f"  pass {n + 1}: loss {loss / len(test):.4f} over {len(rows)} positions", flush=True)
    return w, {"|".join(k): v for k, v in bias.items()}


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("--games", type=int, default=2000)
    args.add_argument("--cores", type=int, default=4)
    args.add_argument("--gate")
    args.add_argument("--run", type=int, default=1)
    args.add_argument("--hold", type=float, default=30.0)
    args.add_argument("--passes", type=int, default=8)
    args.add_argument("--keep", type=Path, help="write the matches here")
    args.add_argument("--more", type=Path, nargs="*", default=[], help="matches kept from other runs, fitted too")
    args.add_argument("--first", action="store_true", help="start from the weights set by hand")
    a = args.parse_args()
    weights = first_weights() if a.first or not WEIGHTS.exists() else json.loads(WEIGHTS.read_text())
    begun = time.time()
    matches = play(a.games, a.cores, a.gate, weights, a.run) if a.games else []
    print(f"{len(matches)} matches in {time.time() - begun:.0f} s")
    if a.keep:
        a.keep.write_text(json.dumps({"names": FACTS.names, "matches": matches}))
    for path in a.more:
        kept = json.loads(path.read_text())
        place = {i: FACTS.of[name] for i, name in enumerate(kept["names"]) if name in FACTS.of}
        for m in kept["matches"]:
            matches.append({**m, "rows": [[[place[k], v] for k, v in row if k in place] for row in m["rows"]]})
    fitted, bias = fit(matches, [weights.get(name, 0.0) for name in FACTS.names], a.hold, a.passes)
    WEIGHTS.write_text(json.dumps({name: round(v, 3) for name, v in zip(FACTS.names, fitted)}, indent=0, ensure_ascii=False) + "\n")
    wins: dict[tuple, list[float]] = defaultdict(list)
    for m in matches:
        x, y = m["decks"]
        wins[x, y].append(m["won"])
        wins[y, x].append(1 - m["won"])
    names = sorted({x for x, _ in wins})
    print("wins in 100, left against above\n" + " " * 12 + "".join(f"{n[:9]:>10}" for n in names))
    for x in names:
        print(f"{x[:11]:12}" + "".join(
            f"{100 * sum(wins[x, y]) / len(wins[x, y]):7.0f}   " if x != y and wins[x, y] else "      .   " for y in names))


if __name__ == "__main__":
    main()
