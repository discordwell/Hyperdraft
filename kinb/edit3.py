p='src/ai/kindling/judge.py'; s=open(p).read()
i=s.index('def judge('); j=s.index('def blow(')
s=s[:i]+'''def judge(st: State, me: int) -> float:
    """How a match stands for ``me``, as the logit of its chance to win. ``worths.json`` holds what each fact of a position
    turned out to be worth over some thousand matches of the bot with itself, for the side to move and for the other."""
    turn = C.to_move(st)
    n = st.active if turn is None or turn[1] == "promote" else turn[0]
    z = WORTHS.even + _half(st, n, WORTHS.mover) + _half(st, 1 - n, WORTHS.other)
    return z if n == me else -z


def _half(st: State, i: int, w: "Half") -> float:
    s, foe = st.sides[i], st.sides[1 - i]
    z = w.candles[max(0, min(6, s.candles))] + w.hand[min(len(s.hand), 10)] + w.deck[min(len(s.deck), 40)] + w.bench[len(s.bench)]
    if s.ghosts:
        z += w.ghosts * min(4, len(s.ghosts)) + w.ghost_lights * sum([g[1].size for g in s.ghosts])
    front = s.front
    if front is None:
        z += w.no_front
    for b in s.beings():
        form, lights, n = b.form, b.lights, len(b.lights)
        there, whole = w.forms[form.id][b is front]
        z += there + whole * C.left(st, b) / C.health(st, b) + w.lights[min(n, 12)] + w.gifts * len(b.gifts)
        if b.burn:
            z += w.burn * min(b.burn, 3)
        if b.asleep:
            z += w.asleep
        grows = C.forms(st, b)
        if grows:
            z += w.near[form.size][min(2, min([C.missing(lights, f.needs) for f in grows]))]
        if b is front and n < min([a.cost for a in form.attacks], default=9):
            z += w.cannot
    facing = foe.front
    if facing is None:
        return z + w.open
    n, now, size = reach(st, i), C.left(st, facing), facing.form.size
    if n < now:
        return z + w.dent * n / max(1, now) * size
    if max(1, size - C.own(st, facing, "dim")) >= foe.candles:
        z += w.wins
    return z + w.fells[size]


class Half:
    """What the facts of one side are worth: ``fitted`` by name, laid out for a quick look."""

    def __init__(self, fitted: dict[str, float]):
        w = lambda name: fitted.get(name, 0.0)
        self.candles = [w(f"c{n}") for n in range(7)]
        self.hand = [w("hand") * n + w("hand4") * min(n, 4) for n in range(11)]
        self.deck = [w("deck") * n + sum(w(f"d{k}") for k in (0, 3, 7, 12) if n <= k) for n in range(41)]
        self.bench = [w("bench") * n + (0.0 if n else w("nobench")) for n in range(C.BENCH + 1)]
        self.lights = [w("lights") * min(n, 4) + w("more") * max(0, n - 4) for n in range(13)]
        self.ghosts, self.ghost_lights, self.gifts, self.burn = w("ghosts"), w("glights"), w("gifts"), w("burn")
        self.asleep, self.no_front, self.cannot, self.open = w("asleep"), w("nofront"), w("cannot"), w("open")
        self.dent, self.wins = w("dent"), w("wins")
        self.fells = [w(f"fells{n}") for n in range(4)]
        self.near = [[w(f"near{size}_{n}") for n in range(3)] for size in range(4)]
        self.forms = {card.id: [(w(f"{at}size{card.size}") + w(f"form_{card.id}"), w(f"{at}left{card.size}") + w(f"left_{card.id}"))
                                for at in "BF"] for card in BOOK.cards.values() if card.kind == C.KIN}


class Worths:
    def __init__(self, fitted: dict[str, Any]):
        self.even: float = fitted["even"]
        self.mover, self.other = Half(fitted["mover"]), Half(fitted["other"])


WORTHS = Worths(json.loads(Path(__file__).with_name("worths.json").read_text()))


'''+s[j:]
s=s.replace('''from typing import Optional

from src.engine''','''import json
from pathlib import Path
from typing import Any, Optional

from src.cards.kindling import BOOK
from src.engine''',1)
open(p,'w').write(s)
p='src/ai/kindling/quick.py'; s=open(p).read()
s=s.replace('''    return 1.0 / (1.0 + exp(-max(-300.0, min(300.0, judge(st, me))) / SCALE))''','''    return 1.0 / (1.0 + exp(-judge(st, me)))''').replace('''#: how fast a lead in ``judge`` becomes a sure win
SCALE = 28.0
''','')
open(p,'w').write(s)
