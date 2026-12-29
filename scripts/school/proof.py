"""Does a turn that is said to cost 10 of 100 really lose ten matches more of a hundred?

    python scripts/school/proof.py RUN --turns 40 --matches 60 [--cores 4]

Takes turns out of a run whose line cost much (and as many that cost about nothing, but were not the best line), and plays each on to the real end of the match, once after the
learner's line and once after the better one, in the same deals, with our Regular on both sides. The measure looks a few turns ahead and
asks the judge; this looks at who won.
"""
from __future__ import annotations

import argparse
import json
import random
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from typing import Any

import measure
import run as school

from src.ai.core.fork import fork_for_seat
from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match


def to_the_end(rules: Any, game: Any, seat: str, line: Any, decks: dict[str, str], seed: int) -> float:
    """Whether ``seat`` wins after ``line`` in the deal ``seed`` makes, both sides then played by Regular."""
    world = fork_for_seat(game, seat, rules.port, random.Random(seed))
    rules.play_line(world, seat, line)
    bots = {s: rules.bot(s, deck, "regular", seed_for(seed, s, 0)) for s, deck in decks.items()}
    for bot in bots.values():
        bot.clock = None
    for _ in range(3000):
        over = rules.port.outcome(world)
        if over is not None:
            return 0.5 if over.winner is None else float(over.winner == seat)
        d = rules.port.decision(world)
        rules.port.apply(world, bots[d.seat].decide(world, d, rules.port))
    return 0.5


def one(job: tuple[str, int, int]) -> dict[str, Any]:
    path, n, many = Path(job[0]), job[1], job[2]
    kept = school.read(path)
    setup, rules = school.setup_of(kept), table_game(kept["setup"]["game"])
    match = school.no_clock(Match("proof", setup))
    decks = dict(zip(match.seats, setup.decks))
    game, line = next(x for i, x in enumerate(measure.decisions(match, kept["log"])) if i == n)
    seed, deck = seed_for(setup.seed, f"measure:{n}", 0), setup.decks[setup.guest]
    ours = list(dict.fromkeys([line, *rules.lines(game, match.guest, deck, measure.SECONDS, seed)]))
    best = measure.weigh(rules, game, match.guest, ours, seed, tries=measure.FIND * len(ours) * 3, keep=[line])[0].line
    said = [rules.try_line(game, match.guest, best, seed + 5_000_000 + i) - rules.try_line(game, match.guest, line, seed + 5_000_000 + i) for i in range(200)]
    real = [to_the_end(rules, game, match.guest, best, decks, seed + 9_000_000 + i) - to_the_end(rules, game, match.guest, line, decks, seed + 9_000_000 + i) for i in range(many)]
    return {"path": str(path), "n": n, "said": 100 * sum(said) / len(said), "real": 100 * sum(real) / len(real)}


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--turns", type=int, default=40)
    p.add_argument("--matches", type=int, default=60)
    p.add_argument("--cores", type=int, default=4)
    a = p.parse_args()
    folder, _ = school.open_run(a.run)
    dear, cheap = [], []
    for own in school.learners(folder):
        for k, path, _ in school.matches(own):
            for r in school.read(path.with_name(f"{k}.cost.json")) or []:
                if r["phase"] != "mulligan" and 10 <= r["best"] <= 97 and not r["same"]:
                    (dear if r["cost"] >= 5 else cheap if abs(r["cost"]) < 2 else []).append((str(path), r["n"], a.matches))
    rng = random.Random(1)
    jobs = rng.sample(dear, min(a.turns, len(dear))) + rng.sample(cheap, min(a.turns // 2, len(cheap)))
    with ProcessPoolExecutor(a.cores) as pool:
        rows = list(pool.map(one, jobs))
    school.write(folder / "proof.json", json.dumps(rows))
    for name, test in (("said to cost 15 and more", lambda x: x >= 15), ("said to cost 5 to 15", lambda x: 5 <= x < 15), ("said to cost under 5", lambda x: x < 5)):
        these = [r for r in rows if test(r["said"])]
        if len(these) > 1:
            (s, _), (m, off) = measure.spread([r["said"] for r in these]), measure.spread([r["real"] for r in these])
            print(f"{name}: {len(these)} turns, on average {s:.1f}; played to the end {m:.1f} +-{off:.1f} wins of 100")


if __name__ == "__main__":
    main()
