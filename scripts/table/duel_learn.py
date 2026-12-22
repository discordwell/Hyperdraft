"""Yu-Gi-Oh!'s bot learns from matches it plays against itself: four files of numbers in ``src/ai/yugioh/``.

    python scripts/table/duel_learn.py habits                     habits.json: what the quick player likes to do
    python scripts/table/duel_learn.py play OUT                   matches of the quick player, for judge.json
    python scripts/table/duel_learn.py play OUT --tries 60        matches of the thinking bot, for judge.json and reads.json
    python scripts/table/duel_learn.py judge OUT... [--from FILE] judge.json: what a position is worth
    python scripts/table/duel_learn.py matched OUT...             matched.json: the same, for each pair of decks
    python scripts/table/duel_learn.py reads OUT...               reads.json: what a face-down card is likely to be

Run it again in that order when cards or decks have changed: habits, play, judge, play --tries 60, judge --from the judge
just made, matched, reads. Each takes ``--seconds`` and ``--procs``. judge, matched and reads need numpy. Compile the cores first
(``scripts/compile_cores.py``) and it is three times as fast.
"""
from __future__ import annotations

import argparse
import json
import math
import random
import sys
import time
from collections import Counter, defaultdict
from multiprocessing import Pool
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from src.ai.yugioh import bot, judge, sense  # noqa: E402
from src.cards.yugioh.core_decks import DECKS  # noqa: E402
from src.engine import yugioh_core as Y  # noqa: E402

HOME = ROOT / "src/ai/yugioh"
Traits = list[tuple[str, float]]


def deal(rng: random.Random) -> tuple[str, str, Y.Duel]:
    a, b = rng.choice(list(DECKS)), rng.choice(list(DECKS))
    return a, b, Y.new_duel(((DECKS[a].main, DECKS[a].extra), (DECKS[b].main, DECKS[b].extra)), rng.getrandbits(40))


def save(name: str, numbers: dict[str, float]) -> None:
    (HOME / name).write_text(json.dumps(numbers, indent=0, sort_keys=True) + "\n")


# ------------------------------------------------------------------------------------------ matches, and what they show


def side(d: Y.Duel, seat: int) -> Traits:
    """What one side has: the things ``judge.side`` adds up, by name."""
    lp, hand, out = d.lp[seat], d.hand[seat], []
    for lo, hi in zip(judge.KNOTS, judge.KNOTS[1:]):
        if lp > lo:
            out.append((f"life{hi}", min(1.0, (lp - lo) / (hi - lo))))
    out += [(f"hand{n}", 1.0) for n in range(1, min(len(hand), 6) + 1)] + [(f"h:{d.name[c]}", 1.0) for c in hand]
    monsters = [m for m in d.field[seat] if m is not None]
    out += [(f"mons{n}", 1.0) for n in range(1, len(monsters) + 1)]
    attacks = [Y.attack_of(d, m) for m in monsters if m.pos == Y.ATK]
    out += [("attack", sum(attacks) / 1000), ("top", max(attacks, default=0) / 1000)]
    for m in monsters:
        out.append((f"{'s' if m.pos == Y.SET else 'u'}:{m.card.name}", 1.0))
        if m.pos == Y.DEF:
            out.append(("def", Y.defence_of(d, m) / 1000))
    backs = [b for b in d.back[seat] if b is not None]
    out += [(f"back{n}", 1.0) for n in range(1, sum(not b.up for b in backs) + 1)]
    for b in backs:
        if not b.up:
            out.append((f"b:{b.card.name}", 1.0))
        elif b.card.kind != Y.MONSTER:
            out += [(f"o:{b.card.name}", 1.0), (f"n:{b.card.name}", float(b.mark))]
    left = len(d.deck[seat])
    return out + ([("thin", (10 - left) / 10)] if left < 10 else [])


def hidden(d: Y.Duel, me: int) -> list:
    """Their face-down cards as ``me`` sees them: what each let pass, what it may be with the copies unseen, and what it is."""
    foe, out = 1 - me, []
    for b in d.back[foe]:
        if b is not None and not b.up and b.id not in d.known and b.born < d.turn:
            names = [n for n in Y.could_hide(d, foe) if Y.may_be(Y.CARDS[n], b)]
            if d.name[b.id] in names:
                out.append(["back", b.seen, [(n, Y.unseen(d, foe, n)) for n in names], names.index(d.name[b.id])])
    for m in d.field[foe]:
        if m is not None and m.pos == Y.SET and m.id not in d.known and m.owner == foe:
            names = [n for n in dict.fromkeys(d.lists[foe]) if Y.CARDS[n].kind == Y.MONSTER and Y.unseen(d, foe, n) > 0]
            if d.name[m.id] in names:
                out.append(["mon", (), [(n, Y.unseen(d, foe, n)) for n in names], names.index(d.name[m.id])])
    return out


def one_match(rng: random.Random, tries: int) -> list:
    """[deck, deck, who won, the position at the start of each turn, the face-down cards seen then]"""
    a, b, d = deal(rng)
    mind = bot.Mind(tries=tries)
    if tries:
        d.silent = frozenset((0, 1))
    else:
        d.plain = True
    turn, rows, met = 1, [], []
    while d.over is None and d.turn < 100:
        if d.turn != turn:
            turn, me = d.turn, d.active
            rows.append((me, side(d, me), side(d, 1 - me)))
            met += hidden(d, me) if tries else []
        Y.take(d, bot.think(d, d.ask.seat, rng, mind) if tries else sense.quick(d, rng))
    return [a, b, d.over[0] if d.over else None, rows if tries else rng.sample(rows, min(4, len(rows))), met]


def for_a_while(job: tuple[int, int, float]) -> list[str]:
    seed, tries, end = job
    rng, out = random.Random(seed), []
    while time.time() < end:
        out.append(json.dumps(one_match(rng, tries)) + "\n")
    return out


def play(o: argparse.Namespace) -> None:
    end = time.time() + o.seconds
    with Pool(o.procs) as pool:
        rows = sum(pool.map(for_a_while, [(o.seed * 1000 + i, o.tries, end) for i in range(o.procs)], chunksize=1), [])
    Path(o.out).write_text("".join(rows))
    print(len(rows), "matches")


def rows_of(files: list[str]) -> Any:
    for name in files:
        with open(name) as f:
            yield from map(json.loads, f)


# --------------------------------------------------------------------------------------------------- fitting the numbers


def fit_judge(o: argparse.Namespace) -> None:
    """Who wins from here, by adding up what one side has and taking off what the other has. With ``o.matched`` each thing also has
    a number against each deck, and what only counts how much there is one for each deck that has it."""
    import numpy as np
    prior = json.loads((o.start and Path(o.start) or HOME / "judge.json").read_text()) if o.start or o.matched else {}
    names: dict[str, int] = {}
    at, col, val, won, match = [], [], [], [], []
    for n, (a, b, winner, rows, _) in enumerate(rows_of(o.files)):
        for me, mine, theirs in rows:
            us, them = (a, b) if me == 0 else (b, a)
            t: Counter = Counter()
            for sign, who, foe, side_ in ((1, us, them, mine), (-1, them, us, theirs)):
                for k, v in side_:
                    if o.matched and k in ("mons4", "mons5", "back4", "back5"):
                        continue  # ``judge.side`` counts to three
                    t[k] += sign * v
                    if o.matched:
                        t[f"{foe}|{k}"] += sign * v
                        if ":" not in k:
                            t[f"{who}<{k}"] += sign * v
            t["turn"] = 1.0
            if us != them:  # what the decks alone say, so that no card is praised for its deck
                t["deck:" + "-".join(sorted((us, them)))] = 1.0 if us < them else -1.0
            for k, v in t.items():
                if v:
                    at.append(len(won))
                    col.append(names.setdefault(k, len(names)))
                    val.append(v)
            won.append(0.5 if winner is None else float(winner == me))
            match.append(n)
    y, x = np.array(won), np.zeros((len(won), len(names)), dtype=np.float32)
    x[at, col] = val
    test = np.array(match) % 10 == 0
    pull = np.array([100.0 if "|" in k or "<" in k else 24.0 if ":" in k else 3.0 for k in names])
    start = np.array([prior.get(k, 0.0) for k in names])
    w = start.copy()
    a, ya = x[~test], y[~test]
    for _ in range(8):
        p = 1 / (1 + np.exp(-(a @ w)))
        grad = a.T @ (ya - p) - pull * (w - start)
        bend = (a * (p * (1 - p)).astype(np.float32)[:, None]).T @ a + np.diag(pull)
        w += np.linalg.solve(bend, grad)
    p = 1 / (1 + np.exp(-(x[test] @ w)))
    right = ((p > 0.5) == (y[test] > 0.5)).mean()
    print(f"{len(won)} positions, {len(names)} numbers; calls the winner of {100 * right:.0f}% of the ones kept back, "
          f"squared error {((p - y[test]) ** 2).mean():.4f}")
    fitted = {k: round(float(w[j]), 4) for k, j in names.items()}
    decks = {k[5:]: v for k, v in fitted.items() if k.startswith("deck:")}
    numbers = {k: v for k, v in fitted.items() if not k.startswith("deck:")}
    if o.matched:
        numbers.update(decks, **{"-".join(reversed(k.split("-"))): -v for k, v in decks.items()})
        save("matched.json", {k: v for k, v in numbers.items() if abs(v) >= 0.005})
    else:
        save("judge.json", {**prior, **numbers})


def read_traits(kind: str, seen: list, name: str) -> Traits:
    """What speaks for a face-down card being ``name``: ``sense.guess`` adds up the same."""
    out = [(f"{kind}:{name}", 1.0)]
    if kind == "mon":
        return out
    on, let = Y.CARDS[name].answers, Counter()
    for what, size in seen:
        if what in ("attack", "summon", "end") and what in on:
            let[what + ("+" if what != "end" and size >= 1500 else "")] += 1
        elif what == "chain" and on & {"chain", "spell", "trap", "stays", "hit"}:
            let["chain"] += 1
    for k, n in let.items():
        out += [(f"stay:{k}", min(n, 3)), (f"stay:{name}:{k.rstrip('+')}", min(n, 3))]
    return out


def fit_reads(o: argparse.Namespace) -> None:
    """Which of the cards it may be a face-down card is."""
    import numpy as np
    names: dict[str, int] = {}
    at, col, val, group, copies, true, n, g = [], [], [], [], [], [], 0, 0
    for *_, met in rows_of(o.files):
        for kind, seen, listed, which in met:
            if len(listed) < 2:
                continue
            true.append(n + which)
            for name, unseen in listed:
                for k, v in read_traits(kind, seen, name):
                    at.append(n)
                    col.append(names.setdefault(k, len(names)))
                    val.append(v)
                copies.append(math.log(unseen))
                group.append(g)
                n += 1
            g += 1
    at, col, val, group, copies, true = map(np.array, (at, col, np.array(val, dtype=float), group, copies, true))
    test, pull = np.arange(g) % 10 == 0, np.array([3.0 if k.count(":") < 2 else 12.0 for k in names])

    def share(w: Any) -> Any:
        z = copies + np.bincount(at, val * w[col], n)
        top = np.full(g, -1e9)
        np.maximum.at(top, group, z)
        e = np.exp(z - top[group])
        return e / np.bincount(group, e, g)[group]

    w, mean, square = np.zeros(len(names)), np.zeros(len(names)), np.zeros(len(names))
    before = share(w)[true][test].mean()
    for step in range(600):
        r = -share(w)
        r[true] += 1
        r[test[group]] = 0
        grad = (np.bincount(col, val * r[at], len(names)) - pull * w) / g
        mean, square = 0.9 * mean + 0.1 * grad, 0.99 * square + 0.01 * grad * grad
        w += 0.05 * (1 - step / 600) * mean / (np.sqrt(square) + 1e-7)
    print(f"{g} face-down cards; the true one gets {100 * share(w)[true][test].mean():.0f}% ({100 * before:.0f}% by copies alone)")
    save("reads.json", {k: round(float(w[j]), 3) for k, j in names.items()})


def traits(d: Y.Duel, me: int, move: Y.Move, v: float) -> Traits:
    """A move that looks ``v`` cards good, as the habits see it: ``sense.lean`` adds up the same."""
    verb, cid, picks = move
    if verb == "pass":
        return [("pass:" + ("chain" if d.chain else d.moment[0] if d.moment else ""), 1.0)]
    if verb == "end":
        return [("end:" + d.phase, 1.0)]
    out = [(f"look:{verb}", max(-2.0, min(2.0, v)))]
    if verb == "pick":
        return out
    if verb == "attack":
        how = "direct"
        if picks:
            t = d.mon(picks[0])
            if t.pos == Y.SET and t.id not in d.known:
                how = "dark"
            else:
                c = Y.clash_of(d, d.mon(cid), t)
                how = ("trade" if c.attacker_falls else "wins") if c.target_falls else "loses" if c.attacker_falls else "bounce"
        live = sum(b is not None and not b.up and b.born < d.turn for b in d.back[1 - me])
        return out + [(f"attack:{how}", 1.0), (f"fear:{how}", float(min(live, 4)))]
    out.append((f"{verb}:{d.name[cid]}", 1.0))
    if d.phase == "battle" and d.ask.kind == "main" and Y.ends_battle(d, move):
        out.append((f"closes:{verb}", 1.0))
    return out


def lessons(job: tuple[dict[str, float], int, int]) -> dict[str, float]:
    """Some matches of the quick player choosing by chance, and how its habits would have to change to win more of them."""
    habits, matches, seed = job
    rng, grad = random.Random(seed), defaultdict(float)
    for _ in range(matches):
        _, _, d = deal(rng)
        d.plain = True
        stands, steps, turn = [], [], 0  # what seat 0's chance was at the start of each turn
        while d.over is None and d.turn < 80:
            if d.turn != turn:
                turn = d.turn
                stands.append(judge.chance(d, 0))
            me = d.ask.seat
            listed = d.ask.moves if d.ask.kind != "main" else [m for m in Y.moves(d) if m[0] != "guess"]
            seen = [traits(d, me, m, v) for m, v in zip(listed, sense.look(d, listed))] if len(listed) > 1 else []
            pull = [sum(habits.get(k, 0.0) * x for k, x in t) for t in seen]
            share = [math.exp(z - max(pull)) for z in pull]
            i = rng.choices(range(len(listed)), share)[0] if seen else 0
            if seen:
                steps.append((len(stands) - 1, me, seen, [s / sum(share) for s in share], i))
            Y.take(d, listed[i])
        end = 0.5 if d.over is None or d.over[0] is None else float(d.over[0] == 0)
        came = [end] * len(stands)
        for t in range(len(stands) - 2, -1, -1):
            came[t] = 0.15 * stands[t + 1] + 0.85 * came[t + 1]
        for t, me, seen, share, i in steps:
            better = (came[t] - stands[t]) * (1 if me == 0 else -1)
            for j, (row, p) in enumerate(zip(seen, share)):
                for k, x in row:
                    grad[k] += better * ((j == i) - p) * x / matches
    return grad


def learn_habits(o: argparse.Namespace) -> None:
    habits = json.loads((HOME / "habits.json").read_text())
    mean, square, kept = defaultdict(float), defaultdict(float), dict(habits)
    rng, end, step, jobs = random.Random(o.seed), time.time() + o.seconds, 0, o.procs * 4
    with Pool(o.procs) as pool:
        while time.time() < end:
            step += 1
            parts = pool.map(lessons, [(habits, 25, rng.getrandbits(40)) for _ in range(jobs)], chunksize=1)
            rate = 0.04 * max(0.1, (end - time.time()) / o.seconds)
            for k in set(mean).union(*parts):
                g = sum(p.get(k, 0.0) for p in parts) / jobs
                mean[k] = 0.9 * mean[k] + 0.1 * g
                square[k] = 0.98 * square[k] + 0.02 * g * g
                m, s = mean[k] / (1 - 0.9**step), square[k] / (1 - 0.98**step)
                habits[k] = habits.get(k, 0.0) + rate * m / (math.sqrt(s) + 1e-4)
                kept[k] = 0.95 * kept.get(k, habits[k]) + 0.05 * habits[k]
    print(step, "steps of", jobs * 25, "matches")
    save("habits.json", {k: round(v, 3) for k, v in kept.items()})


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(required=True)
    for name, act in (("habits", learn_habits), ("play", play), ("judge", fit_judge), ("matched", fit_judge), ("reads", fit_reads)):
        p = sub.add_parser(name)
        p.set_defaults(act=act, matched=name == "matched", start=None)
        if name in ("habits", "play"):
            p.add_argument("--seconds", type=float, default=300)
            p.add_argument("--procs", type=int, default=4)
            p.add_argument("--seed", type=int, default=1)
        if name == "play":
            p.add_argument("out")
            p.add_argument("--tries", type=int, default=0, help="0: the quick player")
        if name in ("judge", "matched", "reads"):
            p.add_argument("files", nargs="+")
        if name == "judge":
            p.add_argument("--from", dest="start")
    o = ap.parse_args()
    o.act(o)


if __name__ == "__main__":
    main()
