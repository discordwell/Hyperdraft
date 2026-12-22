p='src/ai/yugioh/sense.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
r('''    if verb == "guess":
        return -1.0  # only a bot that looks ahead tries it
''','''    if verb == "guess":
        p = odds(d, me, d.spell(cid))[picks[0]]
        return p * 0.95 - (1 - p) * pain(d.lp[me], Y.GUESS_COST) - 0.05
''')
r('''    """How good a main-phase move looks on its own; ending the turn is 0."""''','''    """How good a main-phase move looks on its own; one that is not worth making is below 0."""''')
r('''    if verb == "end":
        return 0.0
''','''    if verb == "end":
        return 0.05
''')
a=s.index("def quick(d: Duel, rng: Any)"); b=s.index("def guess(d: Duel, card")
s=s[:a]+'''def quick(d: Duel, rng: Any) -> Move:
    """A sensible move at once, a little different each time."""
    listed = d.ask.moves if d.ask.kind != "main" else [m for m in Y.moves(d) if m[0] != "guess"]
    if len(listed) == 1:
        return listed[0]
    noise = rng.random
    best, top = listed[0], -99.0
    for move, v in zip(listed, look(d, listed)):
        v += 0.12 * noise()
        if v > top:
            best, top = move, v
    return best


def look(d: Duel, listed: list[Move]) -> list[float]:
    """How good each move of this decision looks at first sight, in cards."""
    ask, me = d.ask, d.ask.seat
    if ask.kind == "main":
        fear = fear_of(d, me)
        return [rate(d, me, m, fear) for m in listed]
    if ask.kind == "respond":
        return [LET_BE if m[0] == "pass" else _answer(d, me, m) for m in listed]
    return [_pick(d, me, ask.about, m) for m in listed]


def _answer(d: Duel, me: int, move: Move) -> float:
    v = PLAY[d.name[move[1]]](d, me, move[1], move[2])
    if d.chain and any(l[1] != me and l[4] and move[1] in l[5] for l in d.chain):
        v += 0.75  # it is lost anyway
    return v


def _pick(d: Duel, me: int, about: tuple, move: Move) -> float:
    if not move[2]:
        return 0.0
    cid, what = about[:2]
    p = move[2][0]
    if what in ("discard", "limit"):
        return -keep(d, me, p)
    if what == "take":
        return keep(d, me, p) + (0.3 if d.card(p).level <= 4 else 0)
    if what == "summon":
        card = d.card(p)
        return 0.3 + card.atk / 2200 + 1.6 * _EXTRA.get(card.name, 0.0)
    if what == "banish":
        return -0.1 * d.card(p).atk / 1000 if any(p in g for g in d.grave) else _hit(d, me, p)
    if what == "banish both":
        return body(d, d.mon(p)) - body(d, d.mon(cid)) * 0.8
    if what in ("destroy", "tribute", "send back", "turn down"):
        return _hit(d, me, p) if d.side(p) != me else _hit(d, me, p) - 0.2
    if what == "steal":
        return 1.0 if p == "hand" else 0.1
    return 1.0


'''+s[b:]
r('''"rate", "fear_of", "Optional"]''','''"look", "odds"]''')
r('''from typing import Any, Callable, Optional
''','''from typing import Any
''')
open(p,'w').write(s)
p='src/ai/yugioh/bot.py'; s=open(p).read()
r('''    tries: int
    ahead: int = 3
''','''    tries: int
    ahead: int = 2
''')
r('''    worlds: int = 0  # 0: a new one for every try
''','''    worlds: int = 0  # 0: a new one for every try
    first: float = 12.0  # how many tries the first look at a move counts for
''')
r('''    tried, order = 0, []
''','''    looks = [CARD * min(max(v, -1.5), 1.5) for v in sense.look(d, listed)]
    tried, order = 0, []

    def ranked(row: list[int]) -> list[int]:
        usual = sum(total[i] for i in row) / sum(count[i] for i in row)
        return sorted(row, key=lambda i: -(total[i] + mind.first * (usual + looks[i])) / (count[i] + mind.first))

''')
r('''                alive.sort(key=lambda i: -total[i] / count[i])
                return [listed[i] for i in alive + order]
        alive.sort(key=lambda i: -total[i] / count[i])
''','''                return [listed[i] for i in ranked(alive) + order]
        alive = ranked(alive)
''')
r('''@dataclass(frozen=True)
class Mind:''','''CARD = 0.1  # what one card more is worth of a match


@dataclass(frozen=True)
class Mind:''')
open(p,'w').write(s)
