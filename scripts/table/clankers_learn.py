"""Clankers' bot learns from quick matches against itself what the cards are worth: two kinds of number in
``src/ai/clankers/judge.json``. Run it again, in this order, when cards or decks have changed.

    python scripts/table/clankers_learn.py cards    on.<card>: what a card that stands there is worth beside its power and body
    python scripts/table/clankers_learn.py hand     keep.<card>: how much more often a match is won, in points of 100, with it
                                                    kept in the opening hand than with another card drawn for it, and
                                                    keep.<card> against <deck>: how much more than that against this deck

``cards`` changes all the numbers of a deck at once, up or down at random, and plays that deck against all four; what the
changes have in common that won says which way each number goes. ``hand`` keeps a random part of every opening hand. Compile
the cores first (``scripts/compile_cores.py``): it is twice as fast. Each takes ten to twenty minutes on eight processors.

Two numbers are not learned here, but were counted once in such matches (2026-12-24). ``stranded``: at every end of a turn on
which a side had no robot, how much more often it lost than the judge said, for each turn to come on which its hand builds none.
``on.Workshop Sprinkler against mirth``: on the first turn it could be laid, laid at once or never in this match. Mirth was beaten
in 50 of 100 with it and in 29 without (400 matches each; in 79 and 10 when it never ran dry). Against Forge and Ethos it made no difference.
"""
from __future__ import annotations

import argparse
import json
import math
import random
import sys
from multiprocessing import Pool
from multiprocessing.pool import Pool as PoolType
from pathlib import Path
from typing import Iterable, Sequence

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from src.ai.clankers.bot import QUICKER, Bot  # noqa: E402
from src.ai.clankers.judge import FILE, Judge  # noqa: E402
from src.engine import clankers_core as C  # noqa: E402

DECKS = list(C.decks())
STEP = 3.0  # how far a card's number is pushed to see what it does
Numbers = dict[str, float]
Opened = tuple[tuple[str, str], list[list[tuple[str, bool]]], float]  # the decks, what was dealt and kept, who won


def play_out(s: C.State, judges: tuple[Judge, Judge], seed: int) -> float:
    """1 if the first seat wins, 0 if the second."""
    bots = [Bot(q, QUICKER, random.Random(seed + i), judges[i]) for i, q in enumerate(C.SEATS)]
    while (who := C.to_move(s)) is not None:
        C.do(s, bots[who[0]].move(s))
    return 0.5 if s.winner is None else float(s.winner == 0)


def won_with(job: tuple[int, str, Numbers, Numbers, int]) -> tuple[int, float]:
    """How many of ``n`` matches ``deck`` wins against all four with ``changed`` numbers; the other side has the old ones."""
    k, deck, old, changed, n = job
    judges, won = (Judge({**old, **changed}), Judge(old)), 0.0
    for m in range(n):
        seed, foe = k * 1000 + m, DECKS[m // 2 % len(DECKS)]
        if m % 2 == 0:
            won += play_out(C.new_game(seed, deck, foe), judges, seed)
        else:
            won += 1 - play_out(C.new_game(seed, foe, deck), (judges[1], judges[0]), seed)
    return k, won


def cards(numbers: Numbers, pool: PoolType, decks: list[str], tries: int, matches: int) -> None:
    for deck in decks:
        rng = random.Random(deck)
        names = [f"on.{c}" for c in sorted(set(C.decks()[deck].cards)) if C.card(c).kind != C.PROGRAM]
        signs: list[dict[str, int]] = []
        for k in range(tries):  # each try is followed by its opposite
            signs.append({n: -v for n, v in signs[-1].items()} if k % 2 else {n: rng.choice((-1, 1)) for n in names})
        won = dict(pool.imap_unordered(won_with, [
            (k, deck, numbers, {n: numbers.get(n, 0.0) + STEP * v for n, v in z.items()}, matches) for k, z in enumerate(signs)]))
        noise = 0.5 / math.sqrt(tries * matches)
        new = {}
        for n in names:
            sure = sum(z[n] * won[k] / matches for k, z in enumerate(signs)) / tries / noise
            if abs(sure) > 1:
                new[n] = round(numbers.get(n, 0.0) + STEP * max(-1.5, min(1.5, sure / 3)), 3)
        before, after = (sum(w for _, w in pool.imap_unordered(won_with, [
            (900_000 + k, deck, numbers, change, 50) for k in range(40)])) / 2000 for change in ({}, new))
        print(f"{deck}: wins {before:.3f} of 2000 before, {after:.3f} after", flush=True)
        if after > before:
            numbers.update(new)


def opened(job: tuple[int, Numbers]) -> Opened:
    """A match in which each side keeps a random part of its hand: the decks, what was dealt and kept, who won."""
    seed, numbers = job
    rng, judge = random.Random(seed), Judge(numbers)
    decks = rng.choice(DECKS), rng.choice(DECKS)
    s, dealt = C.new_game(seed, *decks), []
    for i in (0, 1):
        share = rng.choice((0.2, 0.5, 0.8))
        hand = [(s.names[x].name, x, rng.random() > share) for x in s.seats[i].hand]
        for _, x, kept in hand:
            if not kept:
                C.do(s, ("back under", x))
        C.do(s, ("keep",))
        dealt.append([(name, kept) for name, _, kept in hand])
    return decks, dealt, play_out(s, (judge, judge), seed)


def fitted(rows: Sequence[tuple[dict[str, float], float]], hold: float = 4.0, against: float = 120.0) -> Numbers:
    """The straight line through the rows, held towards nothing; what a card is worth against one deck is held harder."""
    names = sorted({n for row, _ in rows for n in row})
    at = {n: k for k, n in enumerate(names)}
    size = len(names)
    a = [[(against if " against " in n else hold) if i == j else 0.0 for j in range(size)] + [0.0] for i, n in enumerate(names)]
    for row, y in rows:
        for n, v in row.items():
            line = a[at[n]]
            for m, w in row.items():
                line[at[m]] += v * w
            line[size] += v * y
    for i in range(size):
        for r in range(size):
            if r != i and (f := a[r][i] / a[i][i]):
                a[r] = [u - f * v for u, v in zip(a[r], a[i])]
    return {n: a[k][size] / a[k][k] for n, k in at.items()}


def hand_numbers(matches: Iterable[Opened]) -> dict[str, Numbers]:
    """For each deck what keeping each card was worth in these matches, over all and against each deck."""
    rows: dict[str, list[tuple[dict[str, float], float]]] = {d: [] for d in DECKS}
    for decks, dealt, won in matches:
        for i in (0, 1):
            foe = decks[1 - i]
            row = {f"facing {foe}": 1.0, "second": float(i)}
            kept = [name for name, yes in dealt[i] if yes]
            for name, yes in dealt[i]:
                for n in (f"dealt.{name}", *((f"keep.{name}", f"keep.{name} against {foe}") if yes else ())):
                    row[n] = row.get(n, 0.0) + 1
            row["no robot"] = float(not any(C.card(n).kind == C.CHASSIS and C.card(n).cost <= 3 for n in kept))
            row["two alike"] = float(len(kept) - len(set(kept)))
            rows[decks[i]].append((row, (won if i == 0 else 1 - won) - 0.5))
    return {deck: {n: round(100 * v, 1) for n, v in fitted(rows[deck]).items() if n.startswith("keep.")} for deck in DECKS}


def hand(numbers: Numbers, pool: PoolType, matches: int) -> None:
    played = pool.imap_unordered(opened, [(3_000_000 + k, numbers) for k in range(matches)], chunksize=16)
    for deck, found in hand_numbers(played).items():
        numbers.update(found)
        print(deck, ", ".join(f"{n[5:]} {v:+.0f}" for n, v in sorted(found.items(), key=lambda x: -x[1])), flush=True)


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("what", choices=("cards", "hand"))
    ask.add_argument("--deck", choices=DECKS, action="append", help="for cards: only this deck; may be said twice")
    ask.add_argument("--procs", type=int, default=8)
    ask.add_argument("--matches", type=int, default=0, help="matches a deck for cards (14400), in all for hand (36000)")
    a = ask.parse_args()
    numbers = json.loads(FILE.read_text(encoding="utf-8"))
    with Pool(a.procs) as pool:
        if a.what == "cards":
            cards(numbers, pool, a.deck or DECKS, (a.matches or 14400) // 24, 24)
        else:
            hand(numbers, pool, a.matches or 36000)
    FILE.write_text(json.dumps(numbers, indent=0, sort_keys=True) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
