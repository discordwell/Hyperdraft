"""What a turn surely comes to: whether the side to move wins in it whatever is hidden, and how; and whether the other side
has such a win in its next turn with what lies open.

What a seat cannot see stays unseen. A card still to be drawn, and the other hand, are blanks: good for a stone and for
nothing else. A face-down stone of the other side is every trap its deck may still hold, and what falls at random falls
many ways. A line wins only if it wins against all of that. The position with its blanks, and what the face-down stones
can be, is a ``Sight``.
"""
from __future__ import annotations

from heapq import heappop, heappush
from typing import Any, Callable, Iterable, Optional

from src.engine.hearthstone_core import (BOARD_MAX, CARDS, CHARGE, DRAWS, END, MINION, SHIELD, STEALTH, TAUNT, WINDFURY, Card, Game, Illegal, Minion,
                                         Move, Side, Stone)

Line = tuple[Move, ...]
Traps = tuple[str, ...]

ARMOR_STRIKES = "shield_rush"  # whoever holds this strikes with the Armor it has, so what gives Armor counts as a blow
BLANK = "ember_mountain"  # what stands for a card nobody knows: where a card hurts by its printed cost, this is the dearest
HEAVY = -99  # and it costs so much more that nobody can play it
#: What these do with a card depends on which it is, so they are not tried on a blank.
CHOOSY = frozenset({"smelt", "anvil_brute", "awaken", "pour", "feed_the_fire", "demon_gate", "call_back"})
THROWS = tuple(0x9E3779B97F4A7C15 * n & (1 << 64) - 1 for n in range(1, 24))  # where the dice stand, one after another
HOPELESS = 8  # with so much more life than ``reach`` sees no win was found in 2,300 turns, and three in the 240 just below 12
GLANCE = 200  # so a short look is enough
DEEP, WIDE = 1.0, 3  # how much a line gains by being long already, and which one in how many is taken from the others


class Sight:
    """A position as far as it can be seen. ``may``: what the hidden stones of the side that waits can be, all of them together."""

    __slots__ = ("game", "may")

    def __init__(self, game: Game, may: tuple[Traps, ...]):
        self.game, self.may = game, may


def _blank(id: int) -> Card:
    return Card(id, BLANK, HEAVY)


def _unknown(c: Card) -> bool:
    return c.less < HEAVY // 2


def veiled(g: Game, eyes: int) -> tuple[Game, tuple[Traps, Traps]]:
    """``g`` as ``eyes`` sees it, with blanks for the rest, and which traps are among those of either side."""
    w = g.clone()
    w.rng = 1  # how the dice will fall is hidden too
    traps: list[Traps] = []
    for seat in (0, 1):
        s = w.sides[seat]
        pool = [c.key for c in s.deck]
        if seat != eyes:
            for i, c in enumerate(s.hand):
                if not c.seen:
                    pool.append(c.key)
                    s.hand[i] = _blank(c.id)
            for i, x in enumerate(s.hearth):
                if x.down and not x.card.seen:
                    pool.append(x.card.key)
                    s.hearth[i] = Stone(_blank(x.card.id), True)
        s.deck = [_blank(c.id) for c in s.deck]
        traps.append(tuple(sorted([k for k in pool if CARDS[k].is_trap])))
        _one_trap(s, traps[seat])
    return w, (traps[0], traps[1])


def _one_trap(s: Side, traps: Traps) -> None:
    """At the bottom of the deck lies one for whatever fetches a trap from there."""
    if traps and s.deck:
        s.deck[0] = Card(s.deck[0].id, traps[0], HEAVY)


def _hidden(s: Side) -> int:
    n = 0
    for x in s.hearth:
        if x.down and _unknown(x.card):
            n += 1
    return n


def _sets(traps: Traps, n: int) -> tuple[Traps, ...]:
    """Every ``n`` of these traps, two of a kind being the same."""
    out: set[Traps] = {()}
    for _ in range(n):
        out = {tuple(sorted((*some, k))) for some in out for k in set(traps) if some.count(k) < traps.count(k)} or out
    return tuple(sorted(out))


class Search:
    """Looks for ``me``'s win in the turn that is on. ``nodes`` positions may be looked at in all; ``late`` ends it sooner."""

    def __init__(self, me: int, traps: tuple[Traps, Traps], nodes: int, late: Optional[Callable[[], bool]] = None):
        self.me, self.traps, self.nodes, self.late = me, traps, nodes, late
        self.looked = 0
        self.punch: dict[tuple[str, bool, bool], int] = {}
        self.rush = False

    def sight(self, g: Game) -> Sight:
        """``g``, whose blanks are in place, as the side to move meets it."""
        foe = 1 - self.me
        return Sight(g, _sets(self.traps[foe], _hidden(g.sides[foe])))

    # ── the search ───────────────────────────────────────────────────────────
    def line(self, start: Sight, now: bool = False) -> Optional[Line]:
        """How ``me`` wins from here, up to the first point from which it goes on in more than one way. ``now``: by what it does, and not by
        the other side's empty deck once the turn has ended."""
        lack = self.far(start.game)
        floor = max(0, self.nodes - GLANCE) if lack > HOPELESS else self.nodes * 2 // 3 if lack > HOPELESS // 2 else 0
        # Two orders take turns: one goes on with the line it is at, one goes back to what was left lying.
        ahead: list[tuple[float, int, Sight, Line]] = [(float(lack), 0, start, ())]
        wide = ahead[:]
        met, taken, n, lacks = {(look(start.game), start.may)}, set(), 0, [lack]
        while len(taken) <= n:
            queue = wide if WIDE and len(taken) % WIDE == WIDE - 1 else ahead
            _, i, here, line = heappop(queue)
            if i in taken:
                continue
            taken.add(i)
            if not now and self._by_the_end(here.game):
                return (*line, END)
            far_here = lacks[i]
            for m in ways(here.game):
                if self.nodes <= floor:
                    return None
                after = self.after(here, m)
                if after is None:
                    continue
                if not after:
                    return (*line, m)
                if len(after) > 1:
                    if self._each(after, now):
                        return (*line, m)
                    continue
                then = after[0]
                seen = (look(then.game), then.may)
                if seen not in met:
                    met.add(seen)
                    n += 1
                    if then.game.ask is None:  # a card that waits for an answer has done nothing yet
                        lack = self.far(then.game)
                    else:
                        lack = far_here
                    lacks.append(lack)
                    heappush(ahead, (lack - DEEP * len(line), n, then, (*line, m)))
                    heappush(wide, (lack + 0.3 * len(line), n, then, (*line, m)))
            if self.late is not None and self.late():
                break
        return None

    def _each(self, after: list[Sight], now: bool) -> bool:
        """Whether it wins from every one of these. The hardest is tried first."""
        order = sorted([(-self.far(s.game), i) for i, s in enumerate(after)])
        for _, i in order:
            whole = self.nodes
            self.nodes = given = min(whole, max(200, whole // 3))
            won = self.line(after[i], now) is not None
            self.nodes += whole - given
            if not won:
                return False
        return True

    def _copy(self, g: Game) -> Game:
        self.nodes -= 1
        self.looked += 1
        return g.clone()

    def _by_the_end(self, g: Game) -> bool:
        """Whether ending the turn wins: the other side has nothing left to draw, and that kills it."""
        foe = g.sides[1 - self.me]
        if g.ask is not None or len(foe.deck) + len(foe.hearth) >= DRAWS:
            return False
        n = self._copy(g)
        n.do(END)
        return n.over and n.winner == self.me

    def after(self, here: Sight, m: Move) -> Optional[list[Sight]]:
        """What can lie there after ``m`` and is not won yet, one for all that look alike. None if it can be lost by it."""
        g, foe = here.game, 1 - self.me
        springs = _springs(g, m) and _hidden(g.sides[foe]) > 0
        out: dict[tuple, tuple[Game, set[Traps]]] = {}
        for traps in here.may if springs else ((),):
            for order in ((traps, traps[::-1]) if traps != traps[::-1] else (traps,)):
                for throw in (0, *THROWS):
                    n = self._copy(g)
                    if throw:
                        n.rng = throw
                    if springs:
                        _tell(n.sides[foe], order)
                    dice = n.rng
                    n.do(m)
                    thrown = n.rng != dice
                    if n.over:
                        if n.winner != self.me:
                            return None
                    else:
                        may = self._left(n, here.may, springs)
                        seen = look(n)
                        if seen in out:
                            out[seen][1].update(may)
                        else:
                            out[seen] = (n, set(may))
                    if not thrown:
                        break
        return [Sight(n, tuple(sorted(may))) for n, may in out.values()]

    def _left(self, n: Game, may: tuple[Traps, ...], told: bool) -> Iterable[Traps]:
        """What the stones still hidden can be after a move, which lie there as blanks again."""
        s, traps = n.sides[1 - self.me], self.traps[1 - self.me]
        if not traps:
            return ((),)
        left: list[str] = []
        fresh = 0
        for i, x in enumerate(s.hearth):
            if x.down and x.card.key != BLANK and not x.card.seen:
                if _unknown(x.card):  # one that came out of the deck just now
                    fresh += 1
                    _one_trap(s, traps)
                elif told and x.card.hp == HEAVY:
                    left.append(x.card.key)
                else:
                    continue
                s.hearth[i] = Stone(_blank(x.card.id), True)
        sets: set[Traps] = {tuple(sorted(left))} if told else set(may)
        for _ in range(0 if told else len(may[0]) + fresh - _hidden(s)):  # so many are gone, unseen
            sets = {some[:i] + some[i + 1:] for some in sets for i in range(len(some))} or sets
        for _ in range(fresh):
            sets = {tuple(sorted((*some, k))) for some in sets for k in set(traps) if some.count(k) < traps.count(k)} or sets
        return sets

    def bare(self, start: Sight, line: Line) -> Line:
        """The line without the moves it does not need."""
        i = 0
        while i < len(line) - 1:
            fewer = line[:i] + line[i + 1:]
            if self._wins(start, fewer):
                line = fewer
            else:
                i += 1
        return line

    def _wins(self, here: Sight, line: Line) -> bool:
        for m in line:
            try:
                after = [] if m == END and self._by_the_end(here.game) else self.after(here, m)
            except Illegal:
                return False
            if after is None or len(after) > 1:
                return False
            if not after:
                return True
            here = after[0]
        return False

    # ── how far it is ────────────────────────────────────────────────────────
    def far(self, g: Game) -> int:
        """The life the other side has more than ``me`` can take in what is left of the turn, about."""
        s, foe = g.sides[self.me], g.sides[1 - self.me]
        return foe.life + foe.armor - self.reach(g, s, foe)

    def reach(self, g: Game, s: Side, foe: Side) -> int:
        blows, wall = self._blows(g, s), 0
        self.rush = any([c.key == ARMOR_STRIKES for c in s.hand]) or g.may_take(self.me) and any([x.card.key == ARMOR_STRIKES for x in s.hearth])
        for m in foe.board:
            if m.kw & TAUNT and not m.kw & STEALTH:
                wall += m.hp + (2 if m.kw & SHIELD else 0)
        # what the cards at hand add, the best for their mana first
        loose = []
        for c in s.hand:
            if not _unknown(c) and (n := s.armor if c.key == ARMOR_STRIKES else self._punch(g, c, False)):
                loose.append((g.cost(self.me, c), n))
        if not s.power_used and (n := self._punch(g, None, False)):
            loose.append((g.power_cost(self.me), n))
        mana = s.mana
        if g.burns_left(self.me) > 0:
            best = 0
            for c in s.hand:
                if not _unknown(c):
                    best = max(best, self._punch(g, c, True))
            blows += best
            mana += 1 if s.hand else 0
        elif not s.tended:
            mana -= 1
        if g.may_take(self.me):
            best = 0
            for x in s.hearth:
                if not _unknown(x.card) and (n := s.armor if x.card.key == ARMOR_STRIKES else self._punch(g, x.card, False)) > best and g.cost(self.me, x.card) <= s.mana:
                    best = n
            blows += best
        loose.sort(key=lambda x: (x[0] / x[1], x[0]))
        for cost, n in loose:
            if cost <= mana:
                mana -= cost
                blows += n
        return max(0, blows - wall)

    def _blows(self, g: Game, s: Side) -> int:
        """What those that can still strike deal, the hero too."""
        n = 0 if s.hero_frozen or s.swings else g.hero_attack(self.me)
        for m in s.board:
            if not m.frozen and not (m.sick and not m.kw & CHARGE) and not g.still(m):
                times = (2 if m.kw & WINDFURY else 1) - m.swings
                if times > 0:
                    n += g.attack_of(self.me, m) * times
        return n

    def _punch(self, g: Game, c: Optional[Card], ember: bool) -> int:
        """What the card, or the power, adds to what is dealt to the other hero this turn; as it was when the first like it was met."""
        key = (c.key if c is not None else "", ember, self.rush)
        known = self.punch.get(key)
        if known is not None:
            return known
        best = 0
        try:
            best = self._tried(g, c, ember)
        except Illegal:
            pass
        self.punch[key] = best
        return best

    def _tried(self, g: Game, c: Optional[Card], ember: bool) -> int:
        w = g.clone()
        w.ask, w.later = None, ()
        s, foe = w.sides[self.me], w.sides[1 - self.me]
        s.mana, s.played, s.power_used, foe.life = 99, max(1, s.played), False, 500
        s.board = s.board[:BOARD_MAX - 1]
        foe.hearth = [x for x in foe.hearth if not x.down]
        if c is not None and all([h.id != c.id for h in s.hand]):
            s.hand = s.hand[:8] + [c]
        if ember:
            s.tended, s.hearth = "", s.hearth[:8]
            moves = w.burns(self.me, c)
        elif c is None:
            moves = w.powers(self.me) if w.power_refusal(self.me) is None else []
        else:
            moves = w.plays(self.me, c) if w.play_refusal(self.me, c) is None else []
        best, before = 0, self._blows(w, s)
        for m in moves:
            if m.target and m.target != foe.hero_id and any([o.target == foe.hero_id for o in moves]):
                continue
            n = self._copy(w)
            n.do(m)
            t, own = n.sides[1 - self.me], n.sides[self.me]
            did = foe.life + foe.armor - t.life - t.armor + self._blows(n, own) - before
            did += max(0, own.armor - s.armor) if self.rush else 0
            if n.ask is not None and n.ask.source == "pour":
                did = max([CARDS[x.key].cost for x in n.ask.cards], default=0) if m.target == foe.hero_id else 0
            if did > best:
                best = did
        return best


# ── a position, read ─────────────────────────────────────────────────────────

def _springs(g: Game, m: Move) -> bool:
    """Whether a trap can spring at this move: at an attack, or at a minion played."""
    if m.kind == "attack":
        return True
    return m.kind == "play" and any([c.id == m.src and CARDS[c.key].kind == MINION for c in g.sides[g.active].hand])


def _tell(s: Side, traps: Traps) -> None:
    """The hidden stones are these."""
    i = 0
    for at, x in enumerate(s.hearth):
        if i < len(traps) and x.down and _unknown(x.card):
            s.hearth[at] = Stone(Card(x.card.id, traps[i], 0, 0, HEAVY), True)  # the mark by which it is known again
            i += 1


def _twin(m: Minion) -> tuple:
    return (m.key, m.atk, m.hp, m.top, m.kw, m.temp, m.sick, m.swings, m.frozen, m.extra)


def _side(s: Side) -> tuple:
    return (s.life, s.armor, s.mana, s.power_used, s.tended, s.extra_burns, s.swings, s.hero_atk, s.hero_frozen,
            None if s.weapon is None else s.weapon.key, s.blade[0], s.blade[1], s.dim, s.dimmed, len(s.deck), s.tired, s.played,
            s.taken, s.melted, s.melts, tuple(sorted([(c.key, c.less, c.atk, c.hp) for c in s.hand])),
            tuple(sorted([(x.card.key, x.card.less, x.down) for x in s.hearth])), tuple(sorted([_twin(m) for m in s.board])))


def look(g: Game) -> tuple:
    """Equal for two positions of a turn that differ only in which of two equal things is which."""
    ask = g.ask
    return (_side(g.sides[0]), _side(g.sides[1]), g.active,
            None if ask is None else (ask.source, ask.note, tuple(sorted([(c.key, c.less) for c in ask.cards])), ask.at, len(g.later)))


def ways(g: Game) -> list[Move]:
    """The moves but the turn's end, one of several that come to the same."""
    same: dict[int, Any] = {}
    blank: set[int] = set()
    for seat in (0, 1):
        s = g.sides[seat]
        for m in s.board:
            same[m.id] = (seat, _twin(m))
        for x in s.hearth:
            same[x.card.id] = (seat, x.card.key, x.card.less, x.down)
            if _unknown(x.card):
                blank.add(x.card.id)
        for c in s.hand:
            same[c.id] = (c.key, c.less, c.atk, c.hp)
            if _unknown(c):
                blank.add(c.id)
    asks = ""
    if g.ask is not None:
        asks = g.ask.source
        blank.update([c.id for c in g.ask.cards if _unknown(c)])
    key = {c.id: c.key for c in g.sides[g.active].hand}
    out: list[Move] = []
    met = set()
    for mv in g.legal():
        if mv.kind == "end":
            continue
        if blank and (mv.kind == "pick" and mv.src in blank and asks in CHOOSY
                      or mv.kind == "play" and mv.target in blank and key[mv.src] in CHOOSY):
            continue
        alike = (mv.kind, same.get(mv.src, mv.src), same.get(mv.target, mv.target), mv.option)
        if alike not in met:
            met.add(alike)
            out.append(mv)
    return out


# ── what the bot asks ────────────────────────────────────────────────────────

class Eyes:
    """The turn of the seat to act, as that seat sees it: its own win, and what the other side has in sight once the turn ends."""

    def __init__(self, g: Game, late: Optional[Callable[[], bool]] = None):
        self.me, self.late = g.seat, late
        self.world, self.traps = veiled(g, self.me)
        self.looked = 0  # positions, over all that was asked
        self.theirs = Search(1 - self.me, self.traps, 0, late)

    def winning(self, nodes: int) -> Optional[Line]:
        """A line that surely wins in this turn, up to the first point from which it goes on in more than one way. None: there is
        none, or it was not found."""
        search = Search(self.me, self.traps, nodes, self.late)
        start = search.sight(self.world)
        line = search.line(start)
        if line is not None and line[-1] == END:  # a blow that wins now goes before an empty deck that wins at the turn's end
            search.nodes = nodes
            line = search.line(start, now=True) or line
        if line is not None:
            search.nodes = nodes
            line = search.bare(start, line)
        self.looked += search.looked
        return line

    def dies(self, g: Game, nodes: int) -> bool:
        """Whether the other side surely wins in its next turn with what lies open if this turn ends in ``g``."""
        n = g.clone()
        n.do(END)
        self.looked += 1
        if n.over:
            return n.winner != self.me
        search = self.theirs
        search.nodes, search.looked = nodes, 0
        found = search.line(search.sight(n)) is not None
        self.looked += search.looked
        return found

    def holds(self, line: Line, nodes: int) -> bool:
        """Whether the other side has no such win after ``line``. One that turns something up first may still find a way out then."""
        g, ended = self.world, False
        for m in line:
            if m == END:
                ended = True
                break
            n = g.clone()
            try:
                n.do(m)
            except Illegal:
                break
            if n.over:
                return n.winner == self.me
            g = n
        return g.ask is None and not self.dies(g, nodes) or not ended and bool(self.ways_out(g, nodes, 1))

    def ways_out(self, start: Game, nodes: int, most: int) -> list[Line]:
        """Up to ``most`` ways to end the turn from ``start`` so that the other side has no such win; the least danger is looked at first."""
        their, care = self.theirs, nodes // 4
        until = self.looked + nodes - care  # the last one is looked at as closely as the first
        waiting: list[tuple[float, int, Game, Line]] = [(0.0, 0, start, ())]
        met, n, found = {look(start)}, 0, []
        while waiting and self.looked < until and len(found) < most:
            _, _, here, line = heappop(waiting)
            if here.ask is None and not self.dies(here, care):
                found.append((*line, END))
            for m in ways(here):
                then = here.clone()
                then.do(m)
                self.looked += 1
                if then.over:
                    continue
                seen = look(then)
                if seen in met:
                    continue
                met.add(seen)
                danger = 0.0
                if then.ask is None:
                    ended = then.clone()
                    ended.do(END)
                    self.looked += 1
                    if not ended.over:
                        danger = -float(their.far(ended))
                    elif ended.winner != self.me:
                        danger = 99.0
                n += 1
                heappush(waiting, (danger + 0.3 * len(line), n, then, (*line, m)))
            if self.late is not None and self.late():
                break
        return found


def winning(g: Game, nodes: int, late: Optional[Callable[[], bool]] = None) -> Optional[Line]:
    return Eyes(g, late).winning(nodes)
