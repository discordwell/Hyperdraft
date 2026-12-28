"""Hearthstone's judge learns from the ways one turn can be played, each played on in the same deals.

    python scripts/table/hearth_ways.py gather OUT --seconds 480 --procs 3 [--judge FILE]   turns of matches it plays itself
    python scripts/table/hearth_ways.py fit    OUT... --to FILE [--judge FILE]              tells the ways of a turn apart; numpy, scipy
    python scripts/table/hearth_ways.py even   OUT --to FILE --judge FILE                   what a pairing of decks is worth, by who won
    python scripts/table/hearth_ways.py duel   A B --seconds 200 --procs 3                  two judges as Regular, both seats of a deal

Who won teaches a judge what goes with winning, which is not what wins: one fitted that way foretold Hard's matches better and
won 38 of 100 against the judge before it. Here a turn has a number of its own for all that its ways share, so that only the
differences count: 54.4 of 100 after 1,600 turns as Regular, 50.8 as Hard (720 matches); a second round of 850 turns gave nothing more.
``even`` takes the positions of ``hearth_learn.py play``.
"""
from __future__ import annotations

import argparse
import json
import multiprocessing
import random
import sys
import time
from array import array
from math import sqrt
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from src.ai.hearthstone import bot as B  # noqa: E402
from src.ai.hearthstone.judge import FILE, Judge, features, names  # noqa: E402
from src.ai.hearthstone.port import redeal  # noqa: E402
from src.cards.hearth import decks  # noqa: E402
from src.engine.hearthstone_core import new_game  # noqa: E402

KINDS = (("at", "i"), ("much", "f"), ("rows", "i"), ("won", "f"), ("of", "i"))
AHEAD, DEALS = 4, 16  # turns a way is played on, and in how many deals
TURNS, LATEST = 4, 24  # turns looked at in a match, and up to which


def ways(game, me: int, judge: Judge, rng: random.Random) -> list:
    """The best plans that differ, some middling ones and a few at random, each up to the end of the turn."""
    world = game.clone()
    redeal(world, me, rng)
    s = world.sides[me]
    known = frozenset(c.id for c in s.hand) | frozenset(x.card.id for x in s.hearth)
    done = [p for p in B.plans(world, me, judge, 14, 900, known)
            if not p.game.over and not p.game.blind and p.game.active == me and p.game.ask is None]
    if len(done) < 4:
        return []
    best = B._apart(done, 9)
    rest = [p for p in done[:len(done) // 2] if p not in best]
    some = best + rng.sample(rest, min(4, len(rest))) + rng.sample(done, min(3, len(done)))
    return list({p.moves: p for p in some}.values())


def _gather(job) -> int:
    nth, args = job
    rng, judge, index = random.Random(f"{args.seed}:{nth}"), Judge.load(Path(args.judge)), {n: i for i, n in enumerate(names())}
    got = {name: array(kind, [0] if name == "rows" else []) for name, kind in KINDS}
    until, turn = time.time() + args.seconds, 0
    while time.time() < until:
        a, b = rng.sample(decks.CLASSES, 2)
        g = new_game((decks.deck(a), decks.deck(b)), rng.getrandbits(40))
        bots = [B.Bot(i, "regular", random.Random(rng.getrandbits(40)), judge) for i in (0, 1)]
        wanted, last = set(rng.sample(range(1, LATEST), TURNS)), None
        while not g.over and g.turn < LATEST and time.time() < until:
            if g.phase == "main" and g.turn != last:
                last = g.turn
                if last in wanted:
                    me, turn = g.active, turn + 1
                    for p in ways(g, me, judge, rng):
                        worth = sum(B.tried(g, me, p.moves + (B.END,), judge, AHEAD, 1000 * turn + d) for d in range(DEALS)) / DEALS
                        for name, x in features(p.game, me).items():
                            got["at"].append(index[name])
                            got["much"].append(x)
                        got["rows"].append(len(got["at"]))
                        got["won"].append(worth)
                        got["of"].append(turn)
            mv = bots[g.seat].move(g)
            g.blind = False
            g.do(mv)
    for name, xs in got.items():
        with open(Path(args.files[0]) / f"{args.seed}-{nth}.{name}", "wb") as file:
            xs.tofile(file)
    return turn


def _read(folders: list[str]):
    """The positions as a sparse matrix, what each came to, and the turn each belongs to (a position of its own where none is told)."""
    import numpy as np
    from scipy.sparse import csr_matrix, vstack
    X, won, of, turns = [], [], [], 0
    for f in sorted(f for folder in folders for f in Path(folder).glob("*.won")):
        at, much, rows, y = (np.fromfile(f.with_suffix("." + n), np.int32 if k == "i" else np.float32) for n, k in KINDS[:4])
        turn = np.fromfile(f.with_suffix(".of"), np.int32) if f.with_suffix(".of").exists() else np.arange(len(y))
        X.append(csr_matrix((much.astype(float), at, rows), shape=(len(y), len(names()))))
        won.append(y.astype(float))
        of.append(turn + turns)
        turns += turn.max() + 1
    return vstack(X).tocsr(), np.concatenate(won), np.unique(np.concatenate(of), return_inverse=True)[1]


def _loss(z, y):
    """The loss of the logistic curve, and what each position pulls."""
    import numpy as np
    return np.sum(np.logaddexp(0, z) - y * z), 1 / (1 + np.exp(-np.clip(z, -40, 40))) - y


def _before(name: str):
    import numpy as np
    told = json.loads(Path(name).read_text())
    return np.array([told.get(n, 0.0) if n != "one" else 0.0 for n in names()]), told.get("one", 0.0)


def _keep(name: str, weights, one: float) -> None:
    got = {n: round(float(x), 4) for n, x in zip(names(), weights) if abs(x) >= 5e-5}
    Path(name).write_text(json.dumps({**got, "one": one}, indent=0, sort_keys=True) + "\n")


def fit(args) -> None:
    import numpy as np
    from scipy.optimize import minimize
    X, won, of = _read(args.files)
    won, turns, W = np.clip(won, 0.005, 0.995), of.max() + 1, X.shape[1]
    size = np.sqrt(np.asarray(X.multiply(X).sum(0)).ravel() / np.maximum(1, np.asarray((X != 0).sum(0)).ravel()))
    size[size == 0] = 1
    X, (start, one) = X.multiply(1 / size).tocsr(), _before(args.judge)
    start = start * size

    def learned(on):
        A, y, t = X[on], won[on], of[on]
        z0 = A @ start + one

        def f(p):
            moved, own = p[:W], p[W:]
            loss, pull = _loss(z0 + A @ moved + own[t], y)
            return (loss + args.ridge / 2 * moved @ moved + 0.01 * own @ own,
                    np.concatenate([A.T @ pull + args.ridge * moved, np.bincount(t, pull, turns) + 0.02 * own]))
        return start + minimize(f, np.zeros(W + turns), jac=True, method="L-BFGS-B", options={"maxiter": 250}).x[:W]

    def picks(w, on) -> str:
        """What the way it likes best comes to over the mean of the turn's ways, and what the best of them does, in points of 100."""
        z, y, t = X[on] @ w, won[on], of[on]
        order = np.lexsort((-z, t))
        first = np.r_[True, t[order][1:] != t[order][:-1]]
        mean, top, there = np.bincount(t, y, turns) / np.maximum(1, np.bincount(t, minlength=turns)), np.zeros(turns), np.unique(t)
        np.maximum.at(top, t, y)
        return f"{100 * np.mean(y[order][first] - mean[there]):.2f} of {100 * np.mean(top[there] - mean[there]):.2f}"

    unseen = of % 5 == 0
    print(len(won), "ways of", turns, "turns; on turns not seen the judge before picks", picks(start, unseen), "and this one", picks(learned(~unseen), unseen))
    _keep(args.to, learned(np.ones(len(won), bool)) / size, one)


def even(args) -> None:
    from scipy.optimize import minimize
    X, won, _ = _read(args.files)
    w, one = _before(args.judge)
    pairs = [i for i, n in enumerate(names()) if n.startswith("match.")]
    z, P = X @ w + one, X[:, pairs].tocsr()

    def f(d):
        loss, pull = _loss(z + P @ d, won)
        return loss + 5 * d @ d, P.T @ pull + 10 * d
    moved = minimize(f, 0 * w[pairs], jac=True, method="L-BFGS-B").x
    print(f"{len(won)} positions, loss {_loss(z, won)[0] / len(won):.4f} -> {_loss(z + P @ moved, won)[0] / len(won):.4f}")
    w[pairs] += moved
    _keep(args.to, w, one)


def _duel(job) -> dict[str, list[float]]:
    nth, args = job
    rng, judges, won = random.Random(f"{args.seed}:{nth}"), [Judge.load(Path(f)) for f in args.files[:2]], {}
    until = time.time() + args.seconds
    while time.time() < until:
        pair, seed = rng.sample(decks.CLASSES, 2), rng.getrandbits(40)
        for me in (0, 1):
            g = new_game((decks.deck(pair[0]), decks.deck(pair[1])), seed)
            bots = [B.Bot(i, "regular", random.Random(seed + i), judges[i ^ me]) for i in (0, 1)]
            while not g.over and g.turn < 100:
                mv = bots[g.seat].move(g)
                g.blind = False
                g.do(mv)
            mine = won.setdefault(pair[me], [0.0, 0])
            mine[0] += 0.5 if g.winner is None else g.winner == me
            mine[1] += 1
    return won


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("what", choices=("gather", "fit", "even", "duel"))
    ask.add_argument("files", nargs="+")
    ask.add_argument("--judge", default=str(FILE), help="plays, and is what a fit starts from")
    ask.add_argument("--to", default="judge.json")
    ask.add_argument("--seconds", type=float, default=300)
    ask.add_argument("--procs", type=int, default=3)
    ask.add_argument("--seed", type=int, default=1)
    ask.add_argument("--ridge", type=float, default=10.0, help="how hard it holds to the judge it starts from")
    args = ask.parse_args()
    if args.what in ("fit", "even"):
        return fit(args) if args.what == "fit" else even(args)
    if args.what == "gather":
        Path(args.files[0]).mkdir(parents=True, exist_ok=True)
    with multiprocessing.Pool(args.procs) as pool:
        done = pool.map(_gather if args.what == "gather" else _duel, [(n, args) for n in range(args.procs)])
    if args.what == "gather":
        print(sum(done), "turns")
        return
    by = {d: [sum(w.get(d, (0, 0))[k] for w in done) for k in (0, 1)] for d in decks.CLASSES}
    won, n = (sum(x[k] for x in by.values()) for k in (0, 1))
    p = won / n
    print(f"{args.files[0]} beats {args.files[1]} {100 * p:.1f}% of {n} (+-{196 * sqrt(p * (1 - p) / n):.1f});",
          "; ".join(f"{d} {100 * x / max(1, k):.0f}" for d, (x, k) in by.items()))


if __name__ == "__main__":
    main()
