"""A game's judge learns who wins from matches its quick player plays against itself.

    python scripts/table/learn.py play draft OUT --seconds 300 --procs 3       positions of quick matches
    python scripts/table/learn.py fit draft OUT... [--to FILE]                  needs numpy and scipy

``src/ai/<game>/judge.py`` names what a position holds (``features``: name to size, as the side to move has it over the
other) and weighs it with ``judge.json``. A play-out may then stop after a few turns and ask the judge: far less is left to
luck than by the end of the match. Run both steps again when cards have changed."""
from __future__ import annotations

import argparse
import json
import random
import sys
import time
from multiprocessing import Pool
from pathlib import Path
from typing import Any, Iterator

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT), str(ROOT / "scripts" / "cube")]

Row = tuple[int, dict[str, float]]  # whose turn it is, and the position
KEEP = 0.4  # of the turns: neighbours in one match say much the same
FEWEST = 30  # positions with a name in them, or the name is left out


def draft(rng: random.Random) -> Iterator[tuple[list[Row], Any]]:
    """Matches of drafted decks and of the ready ones: every card of the cube is met."""
    from play import drafted, whole
    from src.ai.draft import quick, registry
    from src.ai.draft.judge import features
    from src.engine import draft_core as D
    from src.table.game import table_game
    ready = [registry.deck_list(d.id) for d in table_game("draft").decks()]
    while True:
        pods = [whole(names, lands) for names, lands, _ in drafted(rng.getrandbits(30), 14, 2, 1.0, (rng.choice(("hard", "regular")),))]
        pairs = [rng.sample(pods, 2) for _ in range(8)] + [rng.sample(ready, 2) for _ in range(4)] + [[rng.choice(ready)] * 2 for _ in range(4)]
        for pair in pairs:
            g, day, rows = D.new_game((pair[0], pair[1]), rng.getrandbits(40)), -1, []
            g.log = None
            while g.over is None and g.turn < 60:
                if g.ask.kind == "main" and g.turn != day:
                    day = g.turn
                    if rng.random() < KEEP:
                        rows.append((g.active, features(g)))
                D.apply(g, quick.move(g, rng))
            yield rows, g.over if g.over in (0, 1) else None


def kindling(rng: random.Random) -> Iterator[tuple[list[Row], Any]]:
    from src.ai.kindling.judge import features
    from src.ai.kindling.quick import pick
    from src.cards.kindling import BOOK, DECKS
    from src.engine import kindling_core as C
    decks = [d.cards for d in DECKS.values()]
    while True:
        st, day, rows = C.new_state(BOOK, (rng.choice(decks), rng.choice(decks)), rng.getrandbits(40)), -1, []
        while st.winner is None and st.turn < 120:
            if st.turn != day and C.to_move(st)[1] == "main":
                day = st.turn
                if rng.random() < KEEP:
                    rows.append((st.active, features(st)))
            C.do(st, pick(st, rng))
        yield rows, st.winner if st.winner in (0, 1) else None


GAMES = {"draft": draft, "kindling": kindling}


def _play(job: tuple[int, argparse.Namespace]) -> tuple[int, int]:
    nth, ask = job
    until, matches, kept = time.time() + ask.seconds, 0, 0
    with open(f"{ask.files[0]}.{ask.seed}-{nth}", "w") as out:
        for rows, winner in GAMES[ask.game](random.Random(f"{ask.seed}:{nth}")):
            matches += 1
            for side, row in rows if winner is not None else ():
                out.write(json.dumps([int(side == winner), {k: round(x, 3) for k, x in row.items() if x}]) + "\n")
                kept += 1
            if time.time() > until:
                return matches, kept
    return matches, kept


def fit(ask: argparse.Namespace) -> None:
    import numpy as np
    from scipy.optimize import minimize
    from scipy.sparse import csr_matrix
    index: dict[str, int] = {}
    at, much, starts, won = [], [], [0], []
    for part in ask.files:
        for line in open(part):
            y, row = json.loads(line)
            won.append(y)
            for name, x in row.items():
                at.append(index.setdefault(name, len(index)))
                much.append(x)
            starts.append(len(at))
    n = len(won)
    X, y = csr_matrix((np.array(much, np.float64), np.array(at), np.array(starts)), shape=(n, len(index))), np.array(won, float)
    X = X @ csr_matrix(np.diag((np.bincount(at, minlength=len(index)) >= FEWEST).astype(float)))
    test = np.arange(n) % 5000 >= 4500  # a match lies together: these are whole matches, but for a few at the edges
    A, b = X[~test], y[~test]

    def f(w: Any) -> tuple[float, Any]:
        z = A @ w
        return float(np.sum(np.logaddexp(0, z) - b * z) + 0.5 * ask.ridge * w @ w), A.T @ (1 / (1 + np.exp(-np.clip(z, -40, 40))) - b) + ask.ridge * w

    w = minimize(f, np.zeros(len(index)), jac=True, method="L-BFGS-B", options={"maxiter": 500}).x
    z = X[test] @ w
    print(f"{n} positions, {len(index)} names; in matches not learned from: loss {np.mean(np.logaddexp(0, z) - y[test] * z):.4f} (0.693 is "
          f"knowing nothing), right {100 * np.mean((z > 0) == (y[test] > 0)):.1f} of 100; learned from: {f(w)[0] / len(b):.4f}")
    to = Path(ask.to or ROOT / "src" / "ai" / ask.game / "judge.json")
    to.write_text(json.dumps({k: round(float(w[i]), 4) for k, i in sorted(index.items()) if abs(w[i]) >= 5e-4}, indent=0) + "\n")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("what", choices=("play", "fit"))
    p.add_argument("game", choices=GAMES)
    p.add_argument("files", nargs="+")
    p.add_argument("--seconds", type=float, default=300)
    p.add_argument("--procs", type=int, default=3)
    p.add_argument("--seed", type=int, default=1)
    p.add_argument("--ridge", type=float, default=10.0)
    p.add_argument("--to")
    ask = p.parse_args()
    if ask.what == "fit":
        return fit(ask)
    with Pool(ask.procs) as pool:
        parts = pool.map(_play, [(n, ask) for n in range(ask.procs)])
    print(sum(m for m, _ in parts), "matches,", sum(r for _, r in parts), "positions")


if __name__ == "__main__":
    main()
