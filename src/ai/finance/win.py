"""What a turn surely comes to: whether the side to move wins before the other side moves again, and how; and how to end a
turn so that the other side has no such win in the next.

What a seat cannot see stays unseen. A card still to be drawn, and the other hand, are blanks; an order that lies face down is
every one it can be; how the other side blocks is theirs to choose. A line counts only if it wins against all of that.
A position is therefore a ``Sight``: the floors that look alike to the seat that searches."""
from __future__ import annotations

from heapq import heappop, heappush
from itertools import combinations
from typing import Callable, Iterator, Optional

from src.engine import finance_core as C
from src.engine.finance_core import FAST, HIDDEN, ONE_DAY, ORDER, SLIPS, TRADER, TRAMPLES, Card, Floor, Move, Piece

Step = tuple[Move, ...]                 # an attack is one step: who goes, and off they go
Sight = list[Floor]

BLANK = Card("?", ORDER, 99)            # nobody can pay it, no moment wakes it
del C.CARDS["?"]                        # it is no card of the game
HOPELESS = 14.0                         # with so much Capital more than ``reach`` sees, a glance is enough
GLANCE = 150
WAYS = 300                              # so many ways to block are looked at, those that stop most first
ANSWERS = 8                             # so many of them when it is about what the turn leaves standing
BEYOND = 12.0                           # where they can take so much more than there is, it is lost without a look


def blind(f: Floor, seat: int) -> Floor:
    """The floor as ``seat`` sees it. Its own face-down orders are what they are."""
    g = f.copy()
    for i, s in enumerate(g.seats):
        s.library = [(f"?{i}l{n}", BLANK) for n in range(len(s.library))]
    foe = g.seats[1 - seat]
    foe.hand = [(f"?h{n}", BLANK) for n in range(len(foe.hand))]
    foe.hidden = [Piece(h.id, BLANK, h.seat, h.owner) for h in foe.hidden]
    return g


def unseen_orders(f: Floor, seat: int) -> list[Card]:
    """The orders that may lie face down on the other side: both decks are known, and what has been seen of them."""
    foe = f.seats[1 - seat]
    left = {card.name: card for card in [c for _, c in foe.hand] + [c for _, c in foe.library] + [h.card for h in foe.hidden]
            if card.kind == HIDDEN}
    return [left[name] for name in sorted(left)]


def winning(f: Floor, seat: int, nodes: int, clock: Optional[Callable[[], bool]] = None) -> Optional[list[Step]]:
    """The steps with which ``seat``, whose turn it is, surely wins in this turn, up to the first that the other side
    answers; ``nodes`` positions are looked at. None: there is no such line, or it was not found."""
    sight, orders = [blind(f, seat)], unseen_orders(f, seat)
    line = Search(seat, nodes, orders, clock).line(sight)
    if line is not None and line[-1] == (("end",),):  # what wins now goes before an empty library that wins at the turn's end
        line = Search(seat, nodes, orders, clock, now=True).line(sight) or line
    return line


def ended(f: Floor) -> Floor:
    g = f.copy()
    if g.winner is None:
        C.apply(g, ("end",))
    return g


class Search:
    """The way of ``me``, whose turn it is, to a sure win. ``nodes`` positions are looked at; ``clock`` says when it is time to stop."""

    def __init__(self, me: int, nodes: int, orders: list[Card], clock: Optional[Callable[[], bool]] = None, now: bool = False):
        self.me, self.nodes, self.orders, self.clock = me, nodes, orders, clock
        self.now = now                  # by what it does in the turn, and not by the turn's end
        self.looked = 0                 # positions looked at
        self.lost = False               # whether the last step looked at can lose the match at once

    # ------------------------------------------------------------ for the win
    def line(self, sight: Sight, deep: bool = False) -> Optional[list[Step]]:
        """How ``me`` wins from here. ``deep``: behind an answer of the other side, where no second one is looked into."""
        me, start = self.me, self.far(sight)
        if start > HOPELESS:
            self.nodes = min(self.nodes, GLANCE)
        if self._by_the_end(sight):
            return [(("end",),)]
        # Two orders take turns: one goes on with the line it is at, one goes back to what was left lying.
        ahead: list[tuple[float, int, Sight, list[Step]]] = [(start, 0, sight, [])]
        wide = ahead[:]
        met, taken, n = {look(sight[0])}, set(), 0
        while ahead and wide and self.nodes > 0:
            queue = wide if len(taken) % 2 else ahead
            _, i, here, line = heappop(queue)
            if i in taken:
                continue
            taken.add(i)
            if self.clock is not None and self.clock():
                self.nodes = 0
            for step in ways(here[0], True):
                if self.nodes <= 0:
                    break
                after = self.after(here, step, True)
                if after is None:
                    continue
                if not after:
                    return self._bare(sight, line + [step])
                if len(after) == 1:
                    to = after[0]
                    seen = look(to[0])
                    if seen in met:
                        continue
                    met.add(seen)
                    if self._by_the_end(to):
                        return line + [step, (("end",),)]
                    n += 1
                    lack = self.far(to)
                    heappush(ahead, (lack - 0.6 * len(line), n, to, line + [step]))
                    heappush(wide, (lack + 0.5 * len(line), n, to, line + [step]))
                elif not deep and self._each(after):
                    return line + [step]
        return None

    def _each(self, answers: list[Sight]) -> bool:
        """Whether it wins whatever the other side does. The answer that leaves most to do is tried first."""
        order = sorted([(-self.far(a), i) for i, a in enumerate(answers)])
        if -order[0][0] > HOPELESS:
            return False
        for _, i in order:
            if self.nodes <= 0:
                return False
            kept = self.nodes
            self.nodes = given = min(kept, 400)
            won = self.line(answers[i], True) is not None
            self.nodes += kept - given
            if not won:
                return False
        return True

    def _by_the_end(self, sight: Sight) -> bool:
        """Whether ending the turn wins: they draw from an empty library, or who is here for one day dies and somebody pays."""
        me = self.me
        if self.now:
            return False
        for f in sight:
            if f.ask is not None or f.seats[1 - me].library and not any([ONE_DAY in p.words for p in f.seats[me].floor]):
                return False
            self.nodes -= 1
            if ended(f).winner != me:
                return False
        return True

    def _bare(self, sight: Sight, line: list[Step]) -> list[Step]:
        """The line without the steps it does not need."""
        i = 0
        while i < len(line) - 1:
            fewer = line[:i] + line[i + 1:]
            if self._wins(sight, fewer):
                line = fewer
            else:
                i += 1
        return line

    def _wins(self, sight: Sight, line: list[Step]) -> bool:
        for step in line:
            after = self.after(sight, step)
            if after is None or len(after) > 1:
                return False
            if not after:
                return True
            sight = after[0]
        return False

    # ------------------------------------------------------------ what a step comes to
    def after(self, sight: Sight, step: Step, hunting: bool = False) -> Optional[list[Sight]]:
        """What can lie there after ``step`` and is not won yet, whatever they had face down and however they block; None if
        it cannot be done, or can lose, or (``hunting``) if the attack can end with nothing left to win by."""
        if self.orders and len(sight) == 1 and C.may_spring(sight[0], step[-1]):
            sight = self._told(sight[0])
        self.lost = False
        out: dict[tuple, Sight] = {}
        for f in sight:
            g = f.copy()
            for move in step:
                if C.apply(g, move) is not None:
                    return None
            for h in self._answers(g):
                self.nodes -= 1
                self.looked += 1
                if h.winner is None:
                    if hunting and h.fought and h.ask is None and reach(h, self.me) <= 0:
                        return None
                    key = look(h)
                    if key in out:
                        out[key].append(h)
                    else:
                        out[key] = [h]
                elif h.winner != self.me:
                    self.lost = True
                    return None
        return list(out.values())

    def _told(self, f: Floor) -> Sight:
        """A floor for each set of orders that can lie face down on it."""
        foe = 1 - self.me
        down = f.seats[foe].hidden
        if any([h.card is not BLANK for h in down]):
            return [f]
        out = []
        for some in combinations(self.orders, len(down)):
            g = f.copy()
            g.seats[foe].hidden = [Piece(h.id, card, foe, foe) for h, card in zip(down, some)]
            out.append(g)
        return out

    def _answers(self, f: Floor) -> Iterator[Floor]:
        """The floors after each way to block, or the one there is. The way that stops most comes before the others are thought of."""
        if f.winner is not None or f.phase != "block":
            yield f
            return
        coming, first = stoutest(f)
        yield _blocked(f, first)
        foe = 1 - f.active
        if f.seats[foe].capital <= coming and f.seats[f.active].capital > f.seats[f.active].debt + 5 * len(f.traders()):
            return                      # no way stops enough, and whoever falls does not cost the attacker the match
        for blocks in blockings(f):
            if blocks != first:
                yield _blocked(f, blocks)

    def far(self, sight: Sight) -> float:
        return max([f.seats[1 - self.me].capital for f in sight]) - reach(sight[0], self.me)


class Shelter(Search):
    """For a line after whose end nothing in sight kills ``me``. Each ending is looked at with ``care`` positions."""

    def __init__(self, me: int, nodes: int, orders: list[Card], care: int, clock: Optional[Callable[[], bool]] = None):
        super().__init__(me, nodes, orders, clock)
        self.care = care

    def safe(self, sight: Sight) -> bool:
        """Whether nothing was found that kills it once the turn ends here. With no positions left to look at nothing is."""
        for f in sight:
            if f.ask is not None:
                return False
            g = ended(f)
            if g.winner is not None:
                self.nodes -= 1
                if g.winner != self.me:
                    return False
                continue
            if self.nodes <= 0 or self.clock is not None and self.clock():
                self.nodes = 0
                return True
            search = Search(1 - self.me, min(self.care, self.nodes), [])
            found = search.line([blind(g, self.me)])
            self.nodes -= search.looked + 1
            if found is not None:
                return False
        return True

    def holds(self, sight: Sight, line: list[Step]) -> bool:
        """Whether nothing in sight kills it after ``line``, however they block and whatever it draws: what cannot be done
        without the cards drawn is left out. Of many answers those that threaten most are looked at."""
        for i, step in enumerate(line):
            after = self.after(sight, step)
            if after is None:
                if self.lost:
                    return False
                continue
            if not after:
                return True
            if len(after) > 1:
                for _, n in self._worst(after)[:ANSWERS]:
                    if not self.holds(after[n], line[i + 1:]):
                        return False
                return True
            sight = after[0]
            if sight[0].ask is not None:                # one blank is as good as another
                sight = (self.after(sight, (("pick", 0),)) or [sight])[0]
        return self.safe(sight)

    def _worst(self, answers: list[Sight]) -> list[tuple[float, int]]:
        """The answers with the worst first: what is left of ``me``'s Capital next turn, about (less than 0: that much too
        little), and which answer it is."""
        out = []
        for n, sight in enumerate(answers):
            self.nodes -= 1
            f = sight[0]
            threat = 0.0
            if f.ask is None:
                g = ended(f)
                if g.winner is None:
                    threat = reach(g, 1 - self.me) - g.seats[self.me].capital
                else:
                    threat = -99.0 if g.winner == self.me else 99.0
            out.append((-threat, n))
        return sorted(out)

    def lines(self, sight: Sight, most: int) -> list[list[Step]]:
        """Up to ``most`` such lines. An attack is among them only where every block leaves it safe."""
        found: list[list[Step]] = [[]] if self.safe(sight) and self.nodes > 0 else []
        queue: list[tuple[float, int, Sight, list[Step]]] = [(0.0, 0, sight, [])]
        met, n = {look(sight[0])}, 0
        while queue and self.nodes > 0 and len(found) < most:
            _, _, here, line = heappop(queue)
            for step in ways(here[0]):
                if self.nodes <= 0 or len(found) >= most:
                    break
                after = self.after(here, step)
                if not after:
                    continue
                key = look(after[0][0])
                if len(after) == 1 and key in met:
                    continue
                met.add(key)
                worst = self._worst(after)
                threat = -worst[0][0]
                if threat < BEYOND:
                    for _, i in worst:
                        if not self.safe(after[i]):
                            break
                    else:
                        if self.nodes > 0:
                            found.append(line + [step])
                if len(after) == 1:
                    n += 1
                    heappush(queue, (threat + 0.3 * len(line), n, after[0], line + [step]))
        return found


# ---------------------------------------------------------------- the floor, read

def look(f: Floor, me: Optional[int] = None) -> tuple:
    """What a player sees of a floor: two that differ only in which of two equal cards is which, or in what lies face
    down, look alike. ``me``: where the turn of that seat has come to, for which two that differ only in the other
    hand, or in when a Debt was taken, are the same place."""
    ask = None if f.ask is None else tuple(sorted([card.name for _, card in f.ask.options]))
    return (_side(f.seats[0], me is None, me != 1), _side(f.seats[1], me is None, me != 0), f.active, f.fought, ask, tuple(f.extra), f.tape[f.day + 1] if f.day + 1 < len(f.tape) else 0)


def _side(s: C.Seat, fresh: bool, hand: bool) -> tuple:
    return (s.capital, s.cash, tuple(sorted([card.name for _, card in s.hand])) if hand else len(s.hand), len(s.library), s.dry, s.orders, len(s.hidden),
            tuple(sorted([_piece(p, fresh) for p in s.floor])), tuple(sorted([_piece(p) for p in s.fixtures])),
            tuple(sorted([card.name for _, card in s.discard])))


def _piece(p: Piece, fresh: bool = True) -> tuple:
    return (p.card.name, p.debt, p.fresh if fresh else 0, p.attack, p.health, p.now_attack, p.now_health, p.damage, p.credit, p.spent, p.new, p.used, p.mark,
            p.owner, p.link or "", tuple(sorted(p.words)), tuple(sorted(p.now_words)), tuple([g[1].name for g in p.gear]))


def ways(f: Floor, hunting: bool = False) -> list[Step]:
    """What can be done next, one of several that come to the same, and to borrow all of it before a part. ``hunting``: for
    a win in this turn."""
    same: dict[str, tuple] = {}
    for s in f.seats:
        for cid, card in s.discard:
            same[cid] = (card.name,)
        for cid, card in s.hand:
            same[cid] = (card.name,)
        for p in s.floor + s.fixtures:
            same[p.id] = (p.seat, _piece(p))
    out: list[Step] = []
    seen = set()
    for move, _ in C.legal(f)[::-1]:
        kind = move[0]
        if kind in ("send", "back", "fight", "end"):
            continue
        if kind == "pick":
            alike: tuple = (kind, f.ask.options[move[1]][1].name)
        elif kind in ("play", "use"):
            alike = (kind, same[move[1]], tuple([same.get(a, (a,)) for a in move[2]]))
        else:
            alike = (kind, same[move[1]], move[2])
        if alike not in seen:
            seen.add(alike)
            out.append((move,))
    if f.ask is None and not f.fought:
        out += _attacks(f, same, hunting and not _picky(f))
    return out


def _picky(f: Floor) -> bool:
    """Whether an attack to win by can be better without some who could go: one goes best alone, or goes twice; an order may
    wait for the strongest; each pays to attack, or falls with its Debt when there is little Capital."""
    s, foe = f.seats[f.active], f.seats[1 - f.active]
    return (s.capital <= 10 or bool(foe.hidden) or any([p.card.any_attacks is not None for p in foe.fixtures])
            or any([p.card.name == "Lone Wolf" for p in s.floor]) or any([card.name == "After Hours" for _, card in s.hand]))


def _attacks(f: Floor, same: dict[str, tuple], all_or_none: bool) -> list[Step]:
    ready = [p for p in f.seats[f.active].floor if f.can_attack(p)]
    parties: list[list[Piece]] = []
    if all_or_none:
        parties = [ready] if ready else []
    elif len(ready) <= 4:
        parties = [list(c) for n in range(len(ready), 0, -1) for c in combinations(ready, n)]
    else:
        parties = [ready] + [[q for q in ready if q is not p] for p in ready] + [[p] for p in ready]
    out: list[Step] = []
    seen = set()
    for party in parties:
        alike = tuple(sorted([same[p.id] for p in party]))
        if alike not in seen:
            seen.add(alike)
            out.append(tuple([("send", p.id) for p in party]) + (("fight",),))
    return out


def _blocked(f: Floor, blocks: dict[str, str]) -> Floor:
    g = f.copy()
    g.blocks = dict(blocks)
    C._resolve(g)
    return g


def _coming(f: Floor, auras: list[Piece]) -> list[tuple[int, str, Piece]]:
    """Who attacks: less than nothing by its Attack, so that the strongest is first, and its id."""
    return sorted([(-f.attack(p, auras), p.id, p) for p in map(f.find, f.sent) if p is not None], key=lambda x: x[:2])


def stoutest(f: Floor) -> tuple[int, dict[str, str]]:
    """What at least gets through the attack that is under way, and a way to block that stops about as much as can be."""
    auras = f.auras()
    free = sorted([(-max(0, f.health(p, auras)), p.id, p) for p in f.seats[1 - f.active].floor if not p.spent], key=lambda x: x[:2])
    blocks: dict[str, str] = {}
    through, stops, bulwark = 0, [], -free[0][0] if free else 0
    for less, cid, a in _coming(f, auras):
        through -= less
        able = [x for x in free if f.can_block(x[2], a)]
        if able:
            stops.append(min(-less, bulwark) if f.has(a, TRAMPLES) else -less)
        for x in able:
            if x[1] not in blocks.values():
                blocks[cid] = x[1]
                break
    return through - sum(sorted(stops, reverse=True)[:len(free)]), blocks


def blockings(f: Floor) -> list[dict[str, str]]:
    """The ways to block the attack that is under way (attacker -> blocker), those that stop most first."""
    auras = f.auras()
    coming = _coming(f, auras)
    free = [(p, _piece(p), max(0, f.health(p, auras))) for p in f.seats[1 - f.active].floor if not p.spent]
    out: list[tuple[int, dict[str, str]]] = [(0, {})]
    for less, cid, a in coming:
        able = [x for x in free if f.can_block(x[0], a)]
        if not able:
            continue
        over = f.has(a, TRAMPLES)
        more = out[:]
        for stopped, blocks in out:
            seen = set()
            for p, alike, health in able:
                if alike in seen or p.id in blocks.values():
                    continue
                seen.add(alike)
                more.append((stopped + (min(-less, health) if over else -less), {**blocks, cid: p.id}))
        out = more
        if len(out) > WAYS:
            out = sorted(out, key=lambda x: -x[0])[:WAYS]
    return [blocks for _, blocks in sorted(out, key=lambda x: -x[0])]


def reach(f: Floor, me: int) -> float:
    """About how much Capital ``me``, whose turn it is, can still take from the other side in it."""
    s, foe, auras = f.seats[me], f.seats[1 - me], f.auras()
    hand: dict[str, int] = {}
    for _, card in s.hand:
        hand[card.name] = hand.get(card.name, 0) + 1
    cash = s.cash
    for p in s.floor:
        cash += f.room(p)
    biggest = most_debt = 0
    ready: list[tuple[int, bool, bool]] = []
    for p in s.floor:
        room = f.room(p)
        n = f.attack(p, auras) + room
        biggest, most_debt = max(biggest, n), max(most_debt, p.debt + room)
        if f.fought:
            continue
        slips = f.has(p, SLIPS) or p.card.name == "Grasshopper"
        if f.can_attack(p):
            ready.append((n + 3 if p.card.name == "Lone Wolf" else n, slips, f.has(p, TRAMPLES)))
        elif not p.spent and "Rocket Boots" in hand:
            ready.append((n + 3, slips, f.has(p, TRAMPLES)))
    if not f.fought:
        for _, card in s.hand:
            if card.kind == TRADER and FAST in card.keywords and card.cost <= cash:
                ready.append((card.attack + card.credit, False, False))
                biggest = max(biggest, card.attack + card.credit)
    more = 0
    if s.floor:
        lent = 3 * hand.get("Overdraft", 0)
        more += lent
        cash += lent
        if "To the Moon" in hand:
            more += most_debt
            cash += 2
    walls = -sum([hand.get(name, 0) for name in ("Bluff", "Forced Sale", "Short Sale")])
    for p in foe.floor:
        if not p.spent and "no block" not in p.now_words:
            walls += 1
    total = 0.0
    for n, slips, tramples in sorted(ready, reverse=True):
        if slips or walls <= 0:
            total += n
        else:
            walls -= 1
            if tramples:
                total += n / 2
    burns = []
    if s.floor or ready:
        if "Pump and Dump" in hand:
            burns.append((biggest, 2))
        if "Default" in hand:
            burns.append((most_debt + 2, 1))
        if "After Hours" in hand:
            burns.append((biggest, 1))
        if "Stock Split" in hand:
            burns.append((biggest, 2))
    left = cash
    for n, cost in sorted(burns, reverse=True):
        if cost <= left:
            left -= cost
            total += n
    if ready or burns:
        total += more
    fall = sum([ONE_DAY in p.words for p in s.floor])     # who is here for one day dies with it, attack or none
    for p in s.floor:
        name, goes = p.card.name, ONE_DAY in p.words
        if name == "Hyena" and (burns or not f.fought or fall > goes):
            total += 2 * (len(s.floor) - 1)
        elif name == "Zombie Company" and (burns or not f.fought or goes):
            total += p.debt + f.room(p)
        elif name == "Grizzly":
            total += 3 * len(foe.floor)
    return total
