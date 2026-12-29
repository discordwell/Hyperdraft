"""What a cat may meet, and what comes of it: for a cat you lead before it is answered, for an answer to a cat under the
blanket, and for any answer after which one side has something to choose. Everything is tried out with the rules
themselves, against each cat ``me`` cannot rule out, so nothing here knows a card or a rule, and nothing hidden is used:
the true deal is never read.

What the winner may choose is counted as its own best choice, with the span from letting it be to whatever else somebody
might want. What only hurts the one who chooses is left out: it would read as a danger.

A bet is plain values for the board::

    {"rivals": [["knives", 8, True], ...],   # their cat by its key, its number here, whether it beats yours
     "won": {"you": {"points": [3, 6, 8], "better": [0, 0, 0]}, "foe": {...}},   # what each house changes by: the least,
     "lost": {...},                                                   # the usual and the most. None: it cannot come to that
     "asks": ["foe"],                         # who may have something to choose then
     "answered": {"you": {"points": 3, "better": 0, "by": "knives"}, "foe": {...}}}   # of a lead: what each house changes by when they
                                              # answer it well, and with which cat, where only one of those as good for them brings that
                                              # "you" has "worst" too: {"points": ["eclipse"], "better": []}, the one or two cats that alone bring your least
"""
from __future__ import annotations

import random
from typing import Any, Optional

from src.ai.cat_house.port import covered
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


Worth = tuple[int, ...]


#: How likely it is at least that they hold an answer as good for them as the one a lead is told by. In matches of Hard
#: against Hard (more than 1000 leads) what stood over a cat for its own house was then kept or bettered 95 times of 100,
#: and no more came to the other house 95 times of 100. By the middle of all answers it was 52 and 80 of 100. With nothing
#: but what is sure whatever they answer, two of three leads would promise nothing.
LIKELY = 0.3
#: What it is worth to a house, in points, that its cats are 1 better.
BETTER_IS = 0.5


def swing(end: Worth) -> float:
    """How good for ``me`` what changed is."""
    return end[0] - end[2] + BETTER_IS * (end[1] - end[3])


def _answered(h: E.House, me: int, met: dict[int, Worth]) -> dict[str, dict[str, Any]]:
    """What comes of a lead when they answer it as well as they can: by their best cat among as many as they hold, drawn
    from those ``me`` cannot rule out, so that with a chance of ``LIKELY`` they hold one that is as good for them. ``met``:
    what comes of each cat they may answer with, once everybody has chosen."""
    hand = h.hand[1 - me]
    seen = {c for c in hand if h.seen[me] >> c & 1}
    held, left, none, so_far = len(hand) - len(seen), len(met) - len(seen), 1.0, []
    for cat in sorted(met, key=lambda cat: (swing(met[cat]), cat)):
        none = 0.0 if cat in seen else none * (left - held) / left
        left -= cat not in seen
        so_far.append(met[cat])
        if 1 - none >= LIKELY:
            break
    # As good for them is as likely: of answers that weigh the same, the points are those of the worst for ``me``.
    alike = {c: end for c, end in met.items() if swing(end) == swing(met[cat])}
    equal = list(alike.values())

    def told(points: int, better: int, at: int) -> dict[str, Any]:
        by = [h.cats[c].key for c, end in alike.items() if end[at] == points]
        return {"points": points, "better": better, "by": by[0] if len(by) == 1 else None}

    # How good the cats get is told beside the points and not weighed against them: the worst for ``me`` of these answers and of any cat they are seen to hold.
    couch = so_far + equal + [met[c] for c in seen]
    return {"you": told(min(e[0] for e in equal), min(e[1] for e in couch), 0),
            "foe": told(max(e[2] for e in equal), max(e[3] for e in couch), 2)}


def ends(w: E.House, me: int) -> tuple[Worth, list[Worth]]:
    """What ``w`` comes to once its winner has chosen all it may: with the best choice, and with each it may want."""
    if w.phase not in (E.PLACE, E.CHOOSE):
        worth = _worth(w, me)
        return worth, [worth]
    winner, plain, found = w.trick.winner, w.trick.place if w.phase == E.PLACE else E.PASS, {}
    for move in E.legal(w):
        then = w.copy()
        E.play(then, move)
        best, open_ = ends(then, me)
        mine, theirs = (best[:2], best[2:]) if winner == me else (best[2:], best[:2])
        good = (*mine, -theirs[0], -theirs[1], len(then.hand[winner]))
        if move == plain or good not in found:
            found[good] = move == plain, best, open_
    wanted = {good: best for good, (_, best, _) in found.items()}
    keep = [one for good, one in found.items()
            if one[0] or not any(all(a >= b for a, b in zip(other, good)) for other in wanted if other != good)]
    top = max(wanted, key=lambda good: (good[0] + good[2], good[1] + good[3], good[4]))
    return wanted[top], [worth for _, _, open_ in keep for worth in open_]


def bet(h: E.House, me: int, cat: int, place: Optional[int] = None) -> dict[str, Any]:
    """What may come of ``cat``: led for ``place``, or as the answer to the cat on the floor."""
    leads = place is not None
    against = ([(c, place) for c in answers(h, me)] if leads else E.covers(h, me) if covered(h, me)
               else [(h.trick.lead, h.trick.place)])
    met: dict[int, list[tuple[int, bool]]] = {}
    come: dict[bool, list[list[tuple[Worth, list[Worth]]]]] = {True: [], False: []}  # by whether you win, a list for each cat met
    asks, answered, ways = set(), {}, {}
    was = _worth(h, me)
    for rival, at in against:
        lead, answer = (cat, rival) if leads else (rival, cat)
        first, numbers, _ = E.compare(h, lead, answer, at)
        wins = first == leads
        met.setdefault(rival, []).append((numbers[leads], not wins))
        best, other = (lead, answer) if first else (answer, lead)
        winner, here = me if wins else 1 - me, []
        come[wins].append(here)
        ways[rival] = here
        for friend in _brought(h, me, best, other, winner):
            w = h.copy()
            w.phase, w.trick.lead, w.trick.place = E.ANSWER, lead, at
            w.hand[1 - h.leader] = [answer]
            w.library = [[], []]
            if friend is not None:
                w.library[winner].append(friend)
            E.play(w, 4 * answer)
            if w.phase in (E.PLACE, E.CHOOSE):
                asks.add("you" if wins else "foe")
            best_end, open_ = ends(w, me)
            here.append((_since(best_end, was), [_since(end, was) for end in open_]))
        answered[rival] = sorted(best for best, _ in here)[len(here) // 2]
    rivals = [[h.cats[c].key, _one({n for n, _ in seen}), _one({b for _, b in seen})] for c, seen in met.items()]
    rivals.sort(key=lambda r: ({True: 0, None: 1, False: 2}[r[2]], -(r[1] or 0), r[0]))
    return {"rivals": rivals, "won": _spans(come[True]), "lost": _spans(come[False]), "asks": sorted(asks)} | (
        {"answered": _with_worst(_answered(h, me, answered), {h.cats[c].key: here for c, here in ways.items()})} if leads else {})


def _with_worst(told: dict[str, dict[str, Any]], ways: dict[str, list[tuple[Worth, list[Worth]]]]) -> dict[str, dict[str, Any]]:
    """Who it is that brings your least end: a cat that beat all thirteen had "0 ... +4" in the sunbeam, and nobody could tell why (a player,
    2026-12-29; it was Eclipse, who spoils it wherever she lies). Nobody, where more than two do."""
    def worst(at: int) -> list[str]:
        least = {key: min(end[at] for _, open_ in here for end in open_) for key, here in ways.items()}
        those = [key for key, n in least.items() if n == min(least.values())]
        return those if len(those) <= 2 and len(those) < len(least) else []

    return {**told, "you": {**told["you"], "worst": {"points": worst(0), "better": worst(1)}}}


def asks(h: E.House, me: int, cat: int) -> bool:
    """Whether somebody has something to choose once ``cat`` has answered the cat they lead in sight."""
    w = h.copy()
    E.play(w, 4 * cat)
    return w.phase in (E.PLACE, E.CHOOSE)


def _since(now: Worth, was: Worth) -> Worth:
    return tuple(a - b for a, b in zip(now, was))


def _one(values: set) -> Any:
    return next(iter(values)) if len(values) == 1 else None


def _worth(h: E.House, me: int) -> tuple[int, ...]:
    return E.score(h, me), E.better(h, me), E.score(h, 1 - me), E.better(h, 1 - me)


def _spans(met: list[list[tuple[Worth, list[Worth]]]]) -> Optional[dict[str, dict[str, list[int]]]]:
    if not met:
        return None
    middle = lambda values: sorted(values)[len(values) // 2]
    spans = []
    for i in range(4):
        every = [end[i] for cat in met for _, open_ in cat for end in open_]
        spans.append([min(every), middle([middle([best[i] for best, _ in cat]) for cat in met]), max(every)])
    return {"you": {"points": spans[0], "better": spans[1]}, "foe": {"points": spans[2], "better": spans[3]}}
