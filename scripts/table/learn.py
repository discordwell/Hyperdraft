"""A game's judge learns who wins from matches its quick player plays against itself.

    python scripts/table/learn.py play draft OUT --seconds 300 --procs 3       positions of quick matches
    python scripts/table/learn.py fit draft OUT... [--to FILE]                  needs numpy and scipy
    python scripts/table/learn.py net depths OUT... [--to FILE]                 the same: a small net on top of that judge

A game's ``judge.py`` names what a position holds (``features``: name to size, as the side to move has it over the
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
EPOCHS = 24  # of learning a net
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


def finance(rng: random.Random) -> Iterator[tuple[list[Row], Any]]:
    """The served decks against each other. A side may overrate three of its cards, so that a card the judge never plays is
    learned about too, and now and then a side does not take the best line it sees."""
    from src.ai.finance.judge import JUDGE, Judge, features
    from src.ai.finance.mind import Mind
    from src.ai.finance.search import Level, plan
    from src.cards.finance.floor import DECKS, deck
    from src.engine import finance_core as C
    from src.engine.finance_core import CARDS
    look = Level(width=1, nodes=90)
    while True:
        decks = [rng.choice(list(DECKS)) for _ in range(2)]
        f, judges = C.new_floor(rng.getrandbits(40), (deck(decks[0]), deck(decks[1]))), []
        for name in decks:
            weights = dict(JUDGE.weights)
            for card in rng.sample(sorted(DECKS[name]), 3) if rng.random() < 0.6 else ():
                much = rng.choice((-0.5, 0.4, 0.8))
                weights["floor." + card] = weights.get("floor." + card, 0.0) + much
                if CARDS[card].kind == C.ORDER:
                    weights["hand." + card] = weights.get("hand." + card, 0.0) - abs(much)
            judges.append(Judge(weights))
        minds = [Mind(i, look, rng, judges[i]) for i in (0, 1)]
        day, rows = -1, []
        while f.winner is None and f.turn < 90:
            if f.phase == "main" and f.ask is None and f.turn != day:
                day = f.turn
                if rng.random() < KEEP:
                    rows.append((f.active, features(f)))
                if rng.random() < 0.08:
                    f = rng.choice(plan(f, f.active, look, judges[f.active])[:6]).floor
                    if f.winner is None:
                        C.apply(f, ("end",))
                    continue
            C.apply(f, minds[C.to_move(f)].move(f))
        yield rows, f.winner


def cats(rng: random.Random) -> Iterator[tuple[list[Row], Any]]:
    from src.ai.cat_house.bot import _cost, _to_the_end_of_the_trick
    from src.ai.cat_house.judge import features
    from src.cards.cats.house import DECKS
    from src.engine import cat_house as E
    decks = [(d.head, d.cats) for d in DECKS.values()]
    while True:
        h, day, rows = E.deal((rng.choice(decks), rng.choice(decks)), rng.getrandbits(40)), 1, []
        while h.phase != E.OVER:
            if h.phase == E.LEAD and h.round != day:
                day = h.round
                rows.append((h.leader, features(h)))
            side, moves = E.to_move(h), E.legal(h)
            E.play(h, rng.choice(moves) if rng.random() < 1 / 12 else max(
                moves, key=lambda m: _to_the_end_of_the_trick(h, side, m) - _cost(h, m) + rng.random()))
        lead = E.score(h, 0) - E.score(h, 1)
        yield rows, None if not lead else int(lead < 0)


def _stirred(sea: Any, rng: random.Random) -> None:
    """Give a side something at random, or take it away. The side that is ahead has cards and Torpedoes to spare, so matches
    left alone teach a judge to hoard them; what came by chance shows what it is worth by itself."""
    from src.engine import depths_core as C
    i = rng.randrange(2)
    side, flag = sea.sides[i], sea.flagship(i)
    boats = [b for b in sea.of(i) if b is not flag]
    held = [h for h in side.hand if h.card.kind in (C.BOAT, C.MINE)]
    what = rng.choice(("torpedoes", "torpedoes", "sonar", "draw", "drop", "launch", "launch", "launch", "gone", "hull", "hide", "depth", "depth"))
    if what == "torpedoes":
        side.torpedoes = max(0, min(C.CAP, side.torpedoes + rng.choice((-4, -3, -2, 2, 3, 4, 6))))
    elif what == "sonar":
        side.sonar = max(0, min(C.CAP, side.sonar + rng.choice((-3, -2, 2, 3, 5))))
    elif what == "draw":
        sea.draw(i, rng.choice((1, 2, 3)))
    elif what == "drop":
        for _ in range(min(len(side.hand), rng.choice((1, 2, 3)))):
            side.library.insert(0, side.hand.pop(rng.randrange(len(side.hand))))
    elif what == "launch" and held:
        card = rng.choice(held)
        depth = rng.randint(card.card.top, card.card.floor)
        if sea.has_room(i, depth):
            side.hand.remove(card)
            sea.put(i, card.card, depth, card.id).fresh = False
    elif what == "gone" and boats:
        boat = rng.choice(boats)
        sea.take_out(boat)
        side.wreck.append(C.Held(boat.id, boat.card))
    elif what == "hull":
        flag.damage = max(0, min(flag.card.hull - 1, flag.damage + rng.choice((-8, -5, -3, 3, 5, 8))))
    elif what in ("hide", "depth"):
        for boat in sea.of(i) if what == "hide" else [rng.choice(boats + [flag])]:
            depth = boat.depth if what == "hide" else rng.randint(boat.card.top, boat.card.floor)
            if depth == boat.depth or sea.has_room(i, depth):
                boat.depth, boat.found = depth, rng.random() < 0.5
        sea.relight()


def depths(rng: random.Random) -> Iterator[tuple[list[Row], Any]]:
    """The served fleets, each side thinking a little, asked at the start of each turn. Before three turns in ten something
    is stirred, and one move in twenty is any it could make, so that a card the judge never plays is learned about too."""
    from src.ai.depths.judge import features
    from src.ai.depths.think import Effort, Thinker, different
    from src.cards.depths.fleets import FLEETS
    from src.engine import depths_core as C
    look, fleets = Effort(beam=2, ends=2, worlds=1, steps=6), list(FLEETS.values())
    while True:
        sea, day, rows, plan = C.new_sea((rng.choice(fleets), rng.choice(fleets)), rng.getrandbits(40)), -1, [], []
        minds = [Thinker(i, look, rng) for i in (0, 1)]
        while sea.winner is None and sea.turn < 80:
            who = C.to_move(sea)
            if sea.shot is not None:
                move, plan = minds[who].answer(sea), []
            else:
                if sea.turn != day:
                    day = sea.turn
                    if rng.random() < 0.3:
                        _stirred(sea, rng)
                    rows.append((sea.active, features(sea)))
                if not plan or plan[0] not in C.moves(sea):
                    plan = minds[who].turn(sea)
                move = plan.pop(0)
                if rng.random() < 1 / 20:
                    kind = rng.choice(("launch", "play", "launch", "play", "fire", "look", "dive", "rise"))
                    move = rng.choice([m for m in different(sea, C.moves(sea)) if m.kind == kind] or [move])
                    plan = []
                if move.kind in ("fire", "look", "play"):
                    plan = []
            C.do(sea, move)
        yield rows, sea.winner


#: And where the judge of each lives.
GAMES = {"draft": (draft, "src/ai/draft"), "finance": (finance, "src/ai/finance"), "cats": (cats, "src/ai/cat_house"),
         "depths": (depths, "src/ai/depths")}


def _play(job: tuple[int, argparse.Namespace]) -> tuple[int, int]:
    nth, ask = job
    until, matches, kept = time.time() + ask.seconds, 0, 0
    with open(f"{ask.files[0]}.{ask.seed}-{nth}", "w") as out:
        for rows, winner in GAMES[ask.game][0](random.Random(f"{ask.seed}:{nth}")):
            matches += 1
            for side, row in rows if winner is not None else ():
                out.write(json.dumps([int(side == winner), {k: round(x, 3) for k, x in row.items() if x}]) + "\n")
                kept += 1
            if time.time() > until:
                return matches, kept
    return matches, kept


def _read(files: list[str]) -> tuple[Any, Any, list[str], Any]:
    """The positions as rows of a sparse table, who won, the names of its columns, and which rows are kept back to test with."""
    import numpy as np
    from scipy.sparse import csr_matrix
    index: dict[str, int] = {}
    at, much, starts, won = [], [], [0], []
    for part in files:
        for line in open(part):
            y, row = json.loads(line)
            won.append(y)
            for name, x in row.items():
                at.append(index.setdefault(name, len(index)))
                much.append(x)
            starts.append(len(at))
    n = len(won)
    X = csr_matrix((np.array(much, np.float64), np.array(at), np.array(starts)), shape=(n, len(index)))
    often = np.bincount(at, minlength=len(index)) >= FEWEST
    test = np.arange(n) % 5000 >= 4500  # a match lies together: these are whole matches, but for a few at the edges
    return X[:, often], np.array(won, float), [name for name, i in index.items() if often[i]], test


def _told(z: Any, y: Any) -> str:
    import numpy as np
    return f"loss {np.mean(np.logaddexp(0, z) - y * z):.4f} (0.693 is knowing nothing), right {100 * np.mean((z > 0) == (y > 0)):.1f} of 100"


def fit(ask: argparse.Namespace) -> None:
    import numpy as np
    from scipy.optimize import minimize
    X, y, names, test = _read(ask.files)
    A, b = X[~test], y[~test]

    def f(w: Any) -> tuple[float, Any]:
        z = A @ w
        return float(np.sum(np.logaddexp(0, z) - b * z) + 0.5 * ask.ridge * w @ w), A.T @ (1 / (1 + np.exp(-np.clip(z, -40, 40))) - b) + ask.ridge * w

    w = minimize(f, np.zeros(len(names)), jac=True, method="L-BFGS-B", options={"maxiter": 500}).x
    print(f"{len(y)} positions, {len(names)} names; in matches not learned from: {_told(X[test] @ w, y[test])}; learned from: {f(w)[0] / len(b):.4f}")
    to = Path(ask.to or ROOT / GAMES[ask.game][1] / "judge.json")
    to.write_text(json.dumps({k: round(float(x), 4) for k, x in sorted(zip(names, w)) if abs(x) >= 5e-4}, indent=0) + "\n")


def net(ask: argparse.Namespace) -> None:
    """What the judge's sum leaves out: a layer of units that count only above nought, added to it. The mean of ``--nets`` of them,
    each from other first weights, tells a little better than one."""
    import numpy as np
    X, y, names, test = _read(ask.files)
    home = ROOT / GAMES[ask.game][1]
    judge = json.loads((home / "judge.json").read_text())
    X, y, base = X.toarray().astype(np.float32), y.astype(np.float32), np.float32(X @ np.array([judge.get(name, 0.0) for name in names]))
    size = np.maximum(X.std(0), 0.05)
    X /= size
    A, b, sums, units, told = X[~test], y[~test], base[~test], [], []
    for nth in range(ask.nets):
        rng = np.random.default_rng(nth)
        W = [rng.normal(0, X.shape[1] ** -0.5, (X.shape[1], ask.units)), np.zeros(ask.units), rng.normal(0, 0.05, ask.units), np.zeros(1)]
        W = [w.astype(np.float32) for w in W]
        first, second, step = [np.zeros_like(w) for w in W], [np.zeros_like(w) for w in W], 0
        for epoch in range(EPOCHS):
            order = rng.permutation(len(b))
            for i in range(0, len(b), 512):
                rows = order[i:i + 512]
                x, step = A[rows], step + 1
                on = np.maximum(x @ W[0] + W[1], 0)
                off = (1 / (1 + np.exp(-(on @ W[2] + W[3] + sums[rows]))) - b[rows]) / len(rows)
                back = np.outer(off, W[2]) * (on > 0)
                for w, g, m, v in zip(W, (x.T @ back, back.sum(0), on.T @ off, np.array([off.sum()])), first, second):  # Adam
                    m += 0.1 * (g - m)
                    v += 0.001 * (g * g - v)
                    w -= 1e-3 * (1 - epoch / EPOCHS) * (m / (1 - 0.9 ** step) / (np.sqrt(v / (1 - 0.999 ** step)) + 1e-8) + 0.2 * w)
        units.append(W)
        told.append(np.maximum(X[test] @ W[0] + W[1], 0) @ W[2] + W[3] + base[test])
    print(f"{len(y)} positions, {len(names)} names; in matches not learned from: {_told(sum(told) / ask.nets, y[test])}; the judge alone: {_told(base[test], y[test])}")
    into, always = np.concatenate([W[0] / size[:, None] for W in units], 1).T, names.index("turn") if "turn" in names else None
    bias = np.concatenate([W[1] for W in units])
    if always is not None:  # it is 1 in every position
        bias, into = bias + into[:, always], np.delete(into, always, 1)
    short = lambda row: [round(float(x), 4) for x in row]
    (Path(ask.to) if ask.to else home / "net.json").write_text(json.dumps({
        "names": [name for name in names if name != "turn"], "in": [short(row) for row in into], "bias": short(bias),
        "out": short(np.concatenate([W[2] for W in units]) / ask.nets), "c": round(float(sum(W[3][0] for W in units)) / ask.nets, 4)}) + "\n")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("what", choices=("play", "fit", "net"))
    p.add_argument("game", choices=GAMES)
    p.add_argument("files", nargs="+")
    p.add_argument("--seconds", type=float, default=300)
    p.add_argument("--procs", type=int, default=3)
    p.add_argument("--seed", type=int, default=1)
    p.add_argument("--ridge", type=float, default=10.0)
    p.add_argument("--units", type=int, default=16)
    p.add_argument("--nets", type=int, default=2)
    p.add_argument("--to")
    ask = p.parse_args()
    if ask.what != "play":
        return fit(ask) if ask.what == "fit" else net(ask)
    with Pool(ask.procs) as pool:
        parts = pool.map(_play, [(n, ask) for n in range(ask.procs)])
    print(sum(m for m, _ in parts), "matches,", sum(r for _, r in parts), "positions")


if __name__ == "__main__":
    main()
