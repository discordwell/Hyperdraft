def edit(f, pairs):
    t=open(f,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t)
edit('src/ai/cat_house/port.py',[
('''    says = []
    for cat, (kind, side, where) in zip((t.best, t.other), to):
''','''    says = []
    for cat, (kind, side, where) in sorted(zip((t.best, t.other), to), key=lambda one: one[1][:2] != ("lies", winner)):
'''),
])
edit('src/ai/cat_house/bets.py',[
('''"""What a cat may meet, and what comes of it: for a cat you lead before it is answered, and for an answer to a cat under
the blanket. Everything is tried out with the rules themselves, against each cat ``me`` cannot rule out, so nothing here
knows a card or a rule, and nothing hidden is used: the true deal is never read.
''','''"""What a cat may meet, and what comes of it: for a cat you lead before it is answered, for an answer to a cat under the
blanket, and for any answer after which one side has something to choose. Everything is tried out with the rules
themselves, against each cat ``me`` cannot rule out, so nothing here knows a card or a rule, and nothing hidden is used:
the true deal is never read.

What the winner may choose is counted as its own best choice, with the span from letting it be to whatever else somebody
might want. What only hurts the one who chooses is left out: it would read as a danger.
'''),
('''     "lost": {...}}                                                   # the usual and the most. None: it cannot come to that
''','''     "lost": {...},                                                   # the usual and the most. None: it cannot come to that
     "asks": ["foe"]}                         # who may have something to choose then
'''),
('''def _ends(w: E.House) -> Iterator[E.House]:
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


''','''Worth = tuple[int, ...]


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


'''),
('''    """What may come of ``cat``: led for ``place``, or as the answer to the cat under the blanket."""
    leads = place is not None
''','''    """What may come of ``cat``: led for ``place``, or as the answer to the cat on the floor."""
    leads = place is not None
    against = ([(c, place) for c in answers(h, me)] if leads else E.covers(h, me) if covered(h, me)
               else [(h.trick.lead, h.trick.place)])
'''),
('''    ends: dict[bool, list[list[tuple[int, ...]]]] = {True: [], False: []}  # by whether you win, a list for each cat met
''','''    come: dict[bool, list[list[tuple[Worth, list[Worth]]]]] = {True: [], False: []}  # by whether you win, a list for each cat met
    asks = set()
'''),
('''    for rival, at in [(c, place) for c in answers(h, me)] if leads else E.covers(h, me):
''','''    for rival, at in against:
'''),
('''        ends[wins].append(here)
''','''        come[wins].append(here)
'''),
('''            here += [tuple(a - b for a, b in zip(_worth(end, me), was)) for end in _ends(w)]
''','''            if w.phase in (E.PLACE, E.CHOOSE):
                asks.add("you" if wins else "foe")
            best_end, open_ = ends(w, me)
            here.append((_since(best_end, was), [_since(end, was) for end in open_]))
'''),
('''    return {"rivals": rivals, "won": _spans(ends[True]), "lost": _spans(ends[False])}


''','''    return {"rivals": rivals, "won": _spans(come[True]), "lost": _spans(come[False]), "asks": sorted(asks)}


def asks(h: E.House, me: int, cat: int) -> bool:
    """Whether somebody has something to choose once ``cat`` has answered the cat they lead in sight."""
    w = h.copy()
    E.play(w, 4 * cat)
    return w.phase in (E.PLACE, E.CHOOSE)


def _since(now: Worth, was: Worth) -> Worth:
    return tuple(a - b for a, b in zip(now, was))


'''),
('''def _spans(ends: list[list[tuple[int, ...]]]) -> Optional[dict[str, dict[str, list[int]]]]:
    if not ends:
        return None
    middle = lambda values: sorted(values)[len(values) // 2]
    spans = [[min(min(met) for met in cats), middle([middle(met) for met in cats]), max(max(met) for met in cats)]
             for cats in ([[end[i] for end in met] for met in ends] for i in range(4))]
''','''def _spans(met: list[list[tuple[Worth, list[Worth]]]]) -> Optional[dict[str, dict[str, list[int]]]]:
    if not met:
        return None
    middle = lambda values: sorted(values)[len(values) // 2]
    spans = []
    for i in range(4):
        every = [end[i] for cat in met for _, open_ in cat for end in open_]
        spans.append([min(every), middle([middle([best[i] for best, _ in cat]) for cat in met]), max(every)])
'''),
('''from typing import Any, Iterator, Optional

from src.engine import cat_house as E
''','''from typing import Any, Optional

from src.ai.cat_house.port import covered
from src.engine import cat_house as E
'''),
])
