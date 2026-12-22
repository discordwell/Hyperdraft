"""What a cat may meet, and what comes of it: for a cat you lead before it is answered, and for an answer to a cat under
the blanket. Everything is tried out with the rules themselves, against each cat ``me`` cannot rule out, so nothing here
knows a card or a rule, and nothing hidden is used: the true deal is never read.

A bet is plain values for the board::

    {"rivals": [["knives", 8, True], ...],   # their cat by its key, its number here, whether it beats yours
     "won": {"you": {"points": [3, 6, 8], "better": [0, 0, 0]}, "foe": {...}},   # what each house changes by: the least,
     "lost": {...}}                                                   # the usual and the most. None: it cannot come to that
"""
from __future__ import annotations

import random
from typing import Any, Iterator, Optional

from src.engine import cat_house as E


def answers(h: E.House, me: int) -> list[int]:
    """Every cat the other side may answer with: those you know it holds and, unless you know them all, any you have not seen."""
    hand = h.hand[1 - me]
    known = [c for c in hand if h.seen[me] >> c & 1]
    return known + (E.unknown(h, me) if len(known) < len(hand) else [])


def _brought(h: E.House, me: int, best: int, other: int, winner: int) -> list[Optional[int]]:
    """The cats the winner may bring along from its deck; [None] when it brings none."""
    if h.cats[best].power.brings is None or h.cats[other].power.quiets or not h.library[winner]:
        return [None]
    return (sorted(h.library[me]) if winner == me else [c for c in E.unknown(h, me) if c not in (best, other)]) or [None]


def _ends(w: E.House) -> Iterator[E.House]:
    """The trick once the cats are home, at each place the winner may pick. What it may choose after that is left alone."""
    if w.phase == E.PLACE:
        for place in E.legal(w):
            there = w.copy()
            E.play(there, place)
            yield from _ends(there)
    elif w.phase == E.CHOOSE:
        E.play(w, E.PASS)
        yield w
    else:
        yield w


def bet(h: E.House, me: int, cat: int, place: Optional[int] = None) -> dict[str, Any]:
    """What may come of ``cat``: led for ``place``, or as the answer to the cat under the blanket."""
    leads = place is not None
    met: dict[int, list[tuple[int, bool]]] = {}
    ends: dict[bool, list[list[tuple[int, ...]]]] = {True: [], False: []}  # by whether you win, a list for each cat met
    was = _worth(h, me)
    for rival, at in [(c, place) for c in answers(h, me)] if leads else E.covers(h, me):
        lead, answer = (cat, rival) if leads else (rival, cat)
        first, numbers, _ = E.compare(h, lead, answer, at)
        wins = first == leads
        met.setdefault(rival, []).append((numbers[leads], not wins))
        best, other = (lead, answer) if first else (answer, lead)
        winner, here = me if wins else 1 - me, []
        ends[wins].append(here)
        for friend in _brought(h, me, best, other, winner):
            w = h.copy()
            w.phase, w.trick.lead, w.trick.place = E.ANSWER, lead, at
            w.hand[1 - h.leader] = [answer]
            w.library = [[], []]
            if friend is not None:
                w.library[winner].append(friend)
            E.play(w, 4 * answer)
            here += [tuple(a - b for a, b in zip(_worth(end, me), was)) for end in _ends(w)]
    rivals = [[h.cats[c].key, _one({n for n, _ in seen}), _one({b for _, b in seen})] for c, seen in met.items()]
    rivals.sort(key=lambda r: ({True: 0, None: 1, False: 2}[r[2]], -(r[1] or 0), r[0]))
    return {"rivals": rivals, "won": _spans(ends[True]), "lost": _spans(ends[False])}


def _one(values: set) -> Any:
    return next(iter(values)) if len(values) == 1 else None


def _worth(h: E.House, me: int) -> tuple[int, ...]:
    return E.score(h, me), E.better(h, me), E.score(h, 1 - me), E.better(h, 1 - me)


def _spans(ends: list[list[tuple[int, ...]]]) -> Optional[dict[str, dict[str, list[int]]]]:
    if not ends:
        return None
    middle = lambda values: sorted(values)[len(values) // 2]
    spans = [[min(min(met) for met in cats), middle([middle(met) for met in cats]), max(max(met) for met in cats)]
             for cats in ([[end[i] for end in met] for met in ends] for i in range(4))]
    return {"you": {"points": spans[0], "better": spans[1]}, "foe": {"points": spans[2], "better": spans[3]}}
