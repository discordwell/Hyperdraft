"""Hearthstone's judge learns what a position is worth from matches it plays against itself.

    python scripts/table/hearth_learn.py play  OUT --seconds 300 --procs 4 [--judge FILE]   matches of the quick player
    python scripts/table/hearth_learn.py fit   OUT... --to src/ai/hearthstone/judge.json    needs numpy and scipy
    python scripts/table/hearth_learn.py duel  A B --deals 300 --procs 4                    two judges, the quick player

When cards or decks have changed: play, fit from the judge that played, and once more from the new one. Then let the new one play the
old one before it goes in: two fitted later foretold the winners as well or better and won 47 (1,000 matches) and 38 of 100 (294).
"""
from __future__ import annotations

import argparse
import functools
import json
import multiprocessing
import random
import sys
import time
from array import array
from math import exp, sqrt
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from src.ai.hearthstone import bot as B  # noqa: E402
from src.ai.hearthstone.judge import FILE, Judge, features, names  # noqa: E402
from src.cards.hearth import decks  # noqa: E402
from src.engine.hearthstone_core import Move, new_game  # noqa: E402

LONG = 120


@functools.cache
def judge_of(name: str):
    return Judge.load(Path(name))


def step(g, judge, noise: float, rng: random.Random):
    """One move of the quick player; None when it would end the turn. ``noise``: how far it strays, in the judge's units."""
    me = g.seat
    asked = g.ask is not None
    top = -1e9 if asked else judge.value(g, me) + 0.01 + (rng.gauss(0, noise) if noise else 0)
    best = None
    for mv in B.moves(g):
        if mv.kind == "end":
            continue
        after = g.clone()
        after.do(mv)
        worth = B.worth(after, me, judge) + (rng.gauss(0, noise) if noise else 0)
        if worth > top:
            best, top = after, worth
    return best


def match(a: str, b: str, seed: int, judges, noise: float = 0.0, keep=None):
    g, rng = new_game((decks.deck(a), decks.deck(b)), seed), random.Random(seed)
    while not g.over and g.turn < LONG:
        me = g.seat
        if g.phase == "mulligan":
            for id in B.toss(g, me):
                if not noise or rng.random() < 0.8:
                    g.do(Move("toss", id))
            g.do(Move("done"))
            continue
        after = step(g, judges[me], noise, rng)
        if after is None:
            if keep is not None:
                keep(g, me)
            g.do(Move("end"))
        else:
            g = after
    return g


def _play(job) -> tuple[str, int]:
    out, nth, args = job
    judge, rng, index = judge_of(args.judge), random.Random(f"{args.seed}:{nth}"), {n: i for i, n in enumerate(names())}
    at, much, rows, won = array("i"), array("f"), array("i", [0]), array("f")
    until, n = time.time() + args.seconds, 0
    while time.time() < until:
        a, b = rng.sample(decks.CLASSES, 2)
        movers, thought = [], []

        def keep(g, me):
            for name, x in features(g, me).items():
                at.append(index[name])
                much.append(x)
            rows.append(len(at))
            movers.append(me)
            thought.append(judge.chance(g, me) if args.trust else 0.5)

        end = match(a, b, rng.getrandbits(40), (judge, judge), rng.choice((0.0, args.noise, 2 * args.noise)), keep)
        for i, me in enumerate(movers):
            came = 0.5 if end.winner is None else float(end.winner == me)
            # What the judge said two of its own turns later is less left to luck than how the match ended.
            won.append(came if i + 4 >= len(movers) else (1 - args.trust) * came + args.trust * thought[i + 4])
        n += 1
    path = Path(out) / f"{args.seed}-{nth}"
    for name, x in (("at", at), ("much", much), ("rows", rows), ("won", won)):
        with open(f"{path}.{name}", "wb") as file:
            x.tofile(file)
    return str(path), n


def fit(args) -> None:
    import numpy as np
    from scipy.sparse import csr_matrix
    vocabulary = names()
    W, parts = len(vocabulary), []
    for folder in args.files:
        for f in sorted(Path(folder).glob("*.won")):
            stem = str(f)[:-4]
            parts.append((np.fromfile(stem + ".at", np.int32), np.fromfile(stem + ".much", np.float32),
                          np.fromfile(stem + ".rows", np.int32), np.fromfile(stem + ".won", np.float32)))
    at, much = np.concatenate([p[0] for p in parts]), np.concatenate([p[1] for p in parts])
    won, offset, starts = np.concatenate([p[3] for p in parts]), 0, []
    for p in parts:
        starts.append(p[2][:-1].astype(np.int64) + offset)
        offset += len(p[0])
    starts = np.concatenate(starts + [np.array([offset])])
    # Matches lie together, so the last tenth of each part is unseen matches.
    test = np.zeros(len(won), bool)
    begin = 0
    for p in parts:
        test[begin + int(0.9 * len(p[3])): begin + len(p[3])] = True
        begin += len(p[3])
    count = np.bincount(at, minlength=W)
    size = np.sqrt(np.bincount(at, much ** 2, minlength=W) / np.maximum(1, count))
    size[size == 0] = 1
    X = csr_matrix(((much / size[at]).astype(np.float32), at, starts), shape=(len(won), W))
    back = X.T.tocsr()
    # What the matches do not show stays as the judge before had it: nobody ends a turn without a stone, so left to
    # themselves the matches say nothing against it, and the next judge never burned its first card.
    before = json.loads(Path(args.judge).read_text())
    start = np.array([before.get(n, 0.0) for n in vocabulary]) * size
    w, m1, m2 = start.copy(), np.zeros(W), np.zeros(W)
    bias, b1, b2 = before.get("one", 0.0), 0.0, 0.0
    learn = ~test
    N = learn.sum()
    sigmoid = lambda z: 1 / (1 + np.exp(-np.clip(z, -40, 40)))
    loss = lambda p, y: -np.mean(y * np.log(p + 1e-9) + (1 - y) * np.log(1 - p + 1e-9))
    began = time.time()
    for t in range(1, args.steps + 1):
        z = X @ w + bias
        p = sigmoid(z)
        err = (p - won) * learn
        grad = back @ err / N + args.ridge * (w - start) / N
        gb = err.sum() / N
        rate = args.rate * min(1, 3 * (1 - t / (args.steps + 1)))
        m1, m2 = 0.9 * m1 + 0.1 * grad, 0.99 * m2 + 0.01 * grad ** 2
        b1, b2 = 0.9 * b1 + 0.1 * gb, 0.99 * b2 + 0.01 * gb ** 2
        w -= rate * m1 / (1 - 0.9 ** t) / (np.sqrt(m2 / (1 - 0.99 ** t)) + 1e-8)
        bias -= rate * b1 / (1 - 0.9 ** t) / (np.sqrt(b2 / (1 - 0.99 ** t)) + 1e-8)
        if t % 50 == 0 or t == args.steps:
            print(f"{t}: seen {loss(p[learn], won[learn]):.4f}, unseen {loss(p[test], won[test]):.4f}, right {np.mean((p[test] > .5) == (won[test] > .5)):.3f} {time.time() - began:.0f}s", flush=True)
    real = w / size
    got = {n: round(float(v), 4) for n, v in zip(vocabulary, real) if abs(v) >= 5e-5}
    got["one"] = round(float(bias), 4)
    Path(args.to).write_text(json.dumps(got, indent=0, sort_keys=True) + "\n")
    print(len(won), "positions,", len(got), "weights ->", args.to)


def _duel(job):
    a, b, seed, first, second = job
    end = match(a, b, seed, (judge_of(first), judge_of(second)))
    return first, second, end.winner, end.turn


def duel(args) -> None:
    rng, jobs = random.Random(3), []
    for n in range(args.deals):
        a, b = rng.sample(decks.CLASSES, 2)
        jobs += [(a, b, n, args.files[0], args.files[1]), (a, b, n, args.files[1], args.files[0])]
    began, won = time.process_time(), 0.0
    with multiprocessing.Pool(args.procs) as pool:
        for first, second, winner, _ in pool.imap_unordered(_duel, jobs, 8):
            won += 0.5 if winner is None else float((first, second)[winner] == args.files[0])
    p = won / len(jobs)
    print(f"{args.files[0]} beats {args.files[1]} {100 * p:.1f}% of {len(jobs)} (+-{196 * sqrt(p * (1 - p) / len(jobs)):.1f})")


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("what", choices=("play", "fit", "duel"))
    ask.add_argument("files", nargs="+")
    ask.add_argument("--seconds", type=float, default=300)
    ask.add_argument("--procs", type=int, default=4)
    ask.add_argument("--judge", default=str(FILE), help="plays; and what a fit starts from")
    ask.add_argument("--noise", type=float, default=0.12)
    ask.add_argument("--trust", type=float, default=0.0, help="how far to go by the judge's own later opinion, 0 to 1")
    ask.add_argument("--seed", type=int, default=1)
    ask.add_argument("--deals", type=int, default=200)
    ask.add_argument("--to", default="judge.json")
    ask.add_argument("--steps", type=int, default=400)
    ask.add_argument("--rate", type=float, default=0.03)
    ask.add_argument("--ridge", type=float, default=20.0, help="how hard it holds to the judge it starts from")
    args = ask.parse_args()
    if args.what == "play":
        Path(args.files[0]).mkdir(parents=True, exist_ok=True)
        with multiprocessing.Pool(args.procs) as pool:
            done = pool.map(_play, [(args.files[0], n, args) for n in range(args.procs)])
        print(sum(n for _, n in done), "matches")
    elif args.what == "fit":
        fit(args)
    else:
        duel(args)


if __name__ == "__main__":
    main()
