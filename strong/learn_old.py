"""The draft's judge (``src/ai/draft/judge.py``) learns who wins from matches the quick player plays against itself.

    python scripts/cube/learn.py play OUT --seconds 300 --procs 3      positions of quick matches, half of them ready decks
    python scripts/cube/learn.py fit OUT... --to src/ai/draft/judge.json       needs numpy and scipy

Run it again when cards have changed. A card the matches have not met counts by its size alone."""
from __future__ import annotations

import argparse
import json
import random
import sys
import time
from multiprocessing import Pool
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parents[2]), str(Path(__file__).resolve().parent)]

LONG = 60


def _play(job) -> tuple[int, int]:
    from play import drafted, whole
    from src.ai.draft import quick, registry
    from src.ai.draft.judge import features
    from src.engine import draft_core as D
    from src.table.game import table_game
    nth, args = job
    rng, until = random.Random(f"{args.seed}:{nth}"), time.time() + args.seconds
    ready = [registry.deck_list(d.id) for d in table_game("draft").decks()]
    matches = rows = 0
    with open(f"{args.files[0]}.{args.seed}-{nth}", "w") as out:
        while time.time() < until:
            pods = [whole(names, lands) for names, lands, _ in
                    drafted(rng.getrandbits(30), 14, 2, 1.0, (rng.choice(("hard", "regular")),))]
            lists = [rng.sample(pods, 2) for _ in range(8)] + [rng.sample(ready, 2) if rng.random() < .5 else [rng.choice(ready)] * 2 for _ in range(8)]
            for pair in lists:
                g, day, met = D.new_game(tuple(pair), rng.getrandbits(40)), -1, []
                g.log = None
                while g.over is None and g.turn < LONG:
                    if g.ask.kind == "main" and g.turn != day:
                        day = g.turn
                        if rng.random() < 0.6:  # neighbours in one match say much the same
                            D.apply(g, quick.move(g, rng))
                            continue
                        met.append((g.active, {k: round(x, 3) for k, x in features(g).items() if x}))
                    D.apply(g, quick.move(g, rng))
                matches += 1
                for active, row in met if g.over in (0, 1) else ():
                    out.write(json.dumps([int(g.over == active), row]) + "\n")
                    rows += 1
    return matches, rows


def fit(args) -> None:
    import numpy as np
    from scipy.optimize import minimize
    from scipy.sparse import csr_matrix
    index: dict[str, int] = {}
    at, much, starts, won = [], [], [0], []
    for part in args.files:
        for line in open(part):
            y, row = json.loads(line)
            won.append(y)
            for name, x in row.items():
                at.append(index.setdefault(name, len(index)))
                much.append(x)
            starts.append(len(at))
    n = len(won)
    X, y = csr_matrix((np.array(much, np.float64), np.array(at), np.array(starts)), shape=(n, len(index))), np.array(won, float)
    test = np.arange(n) % 5000 >= 4500  # matches lie together: whole matches, but for the ones at the edges
    size = np.sqrt(np.asarray(X[~test].multiply(X[~test]).mean(axis=0)).ravel()) + 1e-3
    pull = args.ridge * np.minimum(1.0, size) ** 0

    def loss(w, of):
        z = X[of] @ w
        return float(np.mean(np.logaddexp(0, z) - y[of] * z))

    learn = ~test
    A, b = X[learn], y[learn]

    def f(w):
        z = A @ w
        p = 1 / (1 + np.exp(-np.clip(z, -40, 40)))
        return float(np.sum(np.logaddexp(0, z) - b * z) + 0.5 * np.sum(pull * w * w)), A.T @ (p - b) + pull * w

    w = minimize(f, np.zeros(len(index)), jac=True, method="L-BFGS-B", options={"maxiter": 500}).x
    print(f"{n} positions, {len(index)} names; unseen matches: loss {loss(w, test):.4f} (nothing known: 0.693), "
          f"right {np.mean((X[test] @ w > 0) == (y[test] > 0)):.3f}; seen {loss(w, learn):.4f}")
    Path(args.to).write_text(json.dumps({k: round(float(w[i]), 4) for k, i in sorted(index.items()) if abs(w[i]) >= 5e-4}, indent=0) + "\n")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("what", choices=("play", "fit"))
    p.add_argument("files", nargs="+")
    p.add_argument("--seconds", type=float, default=300)
    p.add_argument("--procs", type=int, default=3)
    p.add_argument("--seed", type=int, default=1)
    p.add_argument("--ridge", type=float, default=30.0)
    p.add_argument("--to", default="src/ai/draft/judge.json")
    args = p.parse_args()
    if args.what == "fit":
        return fit(args)
    with Pool(args.procs) as pool:
        parts = pool.map(_play, [(n, args) for n in range(args.procs)])
    print(sum(m for m, _ in parts), "matches,", sum(r for _, r in parts), "positions")


if __name__ == "__main__":
    main()
