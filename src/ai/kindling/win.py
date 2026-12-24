"""Whether a side can put out the last candle this turn, and how: a search over the orders of everything it may do, the most
promising first. What it cannot see stays unseen: a card still to be drawn is a blank, worth one light of a colour nobody
knows. Whom the other side sends to its front is theirs to choose, so a line counts only if it wins against each of them."""
from __future__ import annotations

from heapq import heappop, heappush
from typing import Optional

from src.engine import kindling_core as C
from src.engine.kindling_core import ANY, Being, Card, Move, Per, State

BLANK = Card("?", "?", "blank", (ANY,))
FAR = 9.0  # what a thing that is out of reach counts, in moves
HOPELESS = 17.0  # from so far no win was found in 640 turns, with twenty thousand moves tried: a short look is enough
Line = tuple[Move, ...]


def winning(st: State, nodes: int) -> Optional[Line]:
    """A line of the side to move that surely wins in this turn, up to the first card it turns up or the first answer of
    theirs. Every single move is looked at, and of longer lines ``nodes`` moves. None: there is none, or it was not found."""
    me = C.to_move(st)[0]
    world = st.copy()
    for i, s in enumerate(world.sides):
        s.deck = [(f"?{i}{n}", BLANK) for n in range(len(s.deck))]
    foe = world.sides[1 - me]
    foe.hand = [(f"?h{n}", BLANK) for n in range(len(foe.hand))]
    whole = min(nodes, 300) if nodes and _far(world, me) > HOPELESS else nodes
    search = Search(me, st.turn, whole)
    line = search.line(world)
    if line is None:
        return None
    if not foe.deck:  # what puts out the last candle now goes before the empty deck that wins after the turn
        at_once = Search(me, st.turn, whole, now=True)
        now = at_once.line(world)
        if now is not None:
            search, line = at_once, now
    i = 0
    while i < len(line) - 1:  # without what it does not need
        fewer = line[:i] + line[i + 1:]
        if search.wins(world.copy(), fewer):
            line = fewer
        else:
            i += 1
    return next((line[:i] for i, m in enumerate(line) if any([id.startswith("?") for id in (m.source, *m.targets)])), line)


class Search:
    def __init__(self, me: int, turn: int, nodes: int, now: bool = False):
        self.me, self.turn, self.nodes = me, turn, nodes
        self.now = now  # by the last candle, and not by the empty deck after the turn

    def line(self, st: State) -> Optional[Line]:
        """How ``me`` wins from here, where it is to move."""
        waiting: list[tuple[float, int, State, Line]] = [(0.0, 0, st, ())]
        met, n = {C.key(st)}, 0
        while waiting:
            _, _, here, line = heappop(waiting)
            for m in _able(here, self.me):
                if self.nodes <= 0 and line:
                    return None
                self.nodes -= 1
                after = here.copy()
                C.do(after, m)
                if self.over(after):
                    return (*line, m)
                turn = C.to_move(after)
                if turn is None or after.turn != self.turn or after.ending:
                    continue
                if turn[0] != self.me:
                    if turn[1] == "promote" and self.nodes > 0 and self.beats_all(after):
                        return (*line, m)
                    continue
                key = C.key(after)
                if key not in met:
                    met.add(key)
                    n += 1
                    heappush(waiting, (_far(after, self.me) + 0.3 * len(line), n, after, (*line, m)))
        return None

    def wins(self, st: State, line: Line) -> bool:
        """Whether these moves can be made and win by themselves. ``st`` is used up."""
        for m in line:
            if m not in C.moves(st):
                return False
            C.do(st, m)
        return self.over(st)

    def over(self, st: State) -> bool:
        """Whether it is won, or will be as soon as the turn's last fallen are replaced."""
        if st.winner is not None:
            return st.winner == self.me and not (self.now and st.cause == "the deck was empty")
        who, kind = C.to_move(st)
        if not st.ending or kind != "promote":
            return False
        won = [self.over(after) for after in _answers(st)]
        return any(won) if who == self.me else all(won)

    def beats_all(self, st: State) -> bool:
        """Whether it wins whoever comes to their front. The hardest to beat is tried first."""
        answers = sorted(_answers(st), key=lambda after: -_far(after, self.me) if after.winner is None else 0.0)
        return all(self.over(after) or self._goes_on(after) and self.line(after) is not None for after in answers)

    def _goes_on(self, st: State) -> bool:
        """Whether ``me`` has the next move of this turn: a front that falls in their turn is replaced, and they go on."""
        return st.winner is None and st.turn == self.turn and C.to_move(st)[0] == self.me


def _answers(st: State) -> list[State]:
    out = []
    for m in C.moves(st):
        after = st.copy()
        C.do(after, m)
        out.append(after)
    return out


def _able(st: State, me: int) -> list[Move]:
    """Its moves, the blow first, one of several that come to the same."""
    side, foe = st.sides[me], st.sides[1 - me]
    names: dict[str, object] = {id: card.id for id, card in (*side.hand, *st.looking)}
    for s in st.sides:
        for g in s.ghosts:
            names[g[0]] = ("ghost", g[1].id)
    for b in side.beings():
        names[b.id] = (b.form.id, b.lights, b.hurt, b.gifts, b.came, b.grew, b.stood, b.burn, b.used, b.asleep, b is side.front)
    first: list[Move] = []
    then: list[Move] = []
    seen = set()
    for m in C.moves(st):
        if m.kind == "end" and foe.deck and not any([b.burn for b in side.beings()]):
            continue
        if m.kind == "attack" and _guesses(side.front, m):
            continue
        same = (m.kind, names.get(m.source, m.source), tuple([names.get(t, t) for t in m.targets]), m.form, m.n, m.light)
        if same not in seen:
            seen.add(same)
            (first if m.kind in ("attack", "end") else then).append(m)
    return first + then


def _guesses(front: Being, attack: Move) -> bool:
    """Whether the blow counts colours and one of them is not known."""
    hit = front.form.attacks[attack.n].hit
    return isinstance(hit, Per) and hit.what == "kinds" and ANY in front.lights


def _far(st: State, me: int) -> float:
    """About how many moves are missing to the blow that puts out the last candle."""
    side, foe = st.sides[me], st.sides[1 - me]
    charms = [card for _, card in side.hand if card.kind == C.CHARM]
    loose = sum([d.n for card in charms for d in card.does if d.op == "hurt" and isinstance(d.n, int)])
    rage = sum([d.n for card in charms for d in card.does if d.op == "rage" and isinstance(d.n, int)])
    springs = any([d.op == "grow" for card in charms for d in card.does])
    pulls = any([d.op == "swap" and card.aim[0] == "foe bench" for card in charms for d in card.does])
    feeds = C.feeds(st, me) + sum([d.n for card in charms for d in card.does if d.op == "feeds" and isinstance(d.n, int)])
    targets = [(foe.front, 0.0)] + ([(b, 1.0) for b in foe.bench] if pulls else [])
    best = 4 * FAR
    for b in side.beings():
        brought = 0.0 if b is side.front else 1.0
        form, lights = b.form, b.lights
        for f in (form, *C.forms(st, b)):
            far = brought
            lacks = 0
            if f is not form:
                lacks = C.missing(lights, f.needs)
                timely = b.came != st.turn and b.grew != st.turn
                if springs and (lacks or not timely):
                    lacks = 0
                elif not timely:
                    continue
                far += 1.0
            elif b.asleep:
                continue
            b.form = f
            for a in f.attacks:
                more = max(lacks, C.cost(st, me, a) - len(lights))
                near = far + more + (FAR if more > 2 * feeds else 0.0)
                b.lights = lights + (ANY,) * more
                for on, turned in targets:
                    if on is None:
                        out, short = 1, 0
                    else:
                        out, short = max(1, on.form.size - C.own(st, on, "dim")), C.left(st, on) - C.force(st, me, b, a, on) * a.times
                    way = near + turned
                    if short > 0:
                        way += 0.5 * short if short <= loose else 0.34 * short if short <= loose + rage else 0.5 * short + FAR
                    if out < foe.candles:
                        way += 2.0 * (foe.candles - out)
                    if way < best:
                        best = way
                b.lights = lights
        b.form = form
    return best
