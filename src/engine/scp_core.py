"""SCP: guards against thieves, and the break-in between them. The rules, and nothing else.

One small mutable ``Site`` holds a whole match; ``clone`` copies it in microseconds, so a bot can play a turn out many
times. ``moves`` lists what the seat to decide may do, ``do`` does one of them, ``refusal`` says why a move is not on.
Cards are data (``Card``) with the few functions that make each one itself (``src/cards/scp/guards.py``, ``thieves.py``).

The rules in one breath:

- The guards lay cards face down in cells, any card, and heat them. A monster as hot as it needs is locked up and scores.
- The thieves break in: one door after another, then the last one. A monster behind it is stolen and scores. Anything
  else was a lie: it is thrown away, and burns one of the thieves' cards, and one more for each heat on it.
- Thieves who must lose a card and have none are burned out, and have lost.
- An empty deck is made again from the discard pile. Guards who have not won by the end of round 30 have lost, so they
  cannot sit on their monsters.
- What is laid this turn cannot be locked this turn, so every monster sits through at least one night.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Callable, Iterable, Optional, Sequence

from src.engine import faults

GUARDS, THIEVES = 0, 1
MONSTER, DOOR, POST, ORDER, TRAP = "monster", "door", "post", "order", "trap"  # the guards' cards; a trap is only good laid
CREW, GEAR, JOB = "crew", "gear", "job"  # the thieves'
BOSS = "boss"
WALL, SHOT, ALARM = "wall", "shot", "alarm"  # what a closed door does to thieves who do not break it

ACTIONS = [4, 3]
LATE = ["fewer", "less"]  # the flag that says how many more or fewer the next turn of each side has
GAIN = 2
START_MONEY = 5
START_HAND = 5
HAND_LIMIT = 6
CELLS = 4  # places 1..CELLS; place 0 is the office
OFFICE = 0
DOORS_EACH = 3
TARGET = [6, 9]
LIE_BURNS = 1  # and one more for each heat
MOST_HEAT = 5  # on one laid card
BAIL = 2  # what the Hostile Benefactor takes for each card a lie would burn
MAX_TURNS = 60

Move = tuple


@dataclass(frozen=True, eq=False)
class Card:
    """A card as printed. ``on`` names what it does and when (the names are listed at ``Site.hook``)."""

    key: str
    name: str
    side: int
    kind: str
    text: str = ""
    art: str = ""
    cost: int = 0  # to play it; for a door, to close it
    need: int = 0  # a monster: the heat it takes to lock it up
    worth: int = 0
    door: str = ""
    strength: int = 0
    bite: int = 0  # a shot: cards burned; an alarm: heat put on what is behind it
    breaks: tuple[str, ...] = ()
    power: int = 0
    on: dict[str, Any] = field(default_factory=dict)

    def __post_init__(self) -> None:
        faults.spare(self, self.name, targets=(), worth=self.worth, need=self.need, bites=self.bite,
                     sting=lambda s, c, n: n, **dict.fromkeys(("strong", "might", "price", "power", "toll", "stake",
                                                               "limit", "acts"), 0))

    def __reduce__(self):
        return _card, (self.key,)


BOOK: dict[str, Card] = {}


def _card(key: str) -> Card:
    if not BOOK:
        import src.cards.scp.site  # noqa: F401  (fills the book)
    return BOOK[key]


def book(card: Card) -> Card:
    if card.key in BOOK:
        raise ValueError(f"two cards are called {card.key}")
    BOOK[card.key] = card
    return card


class Cell:
    __slots__ = ("card", "heat", "doors", "laid", "moved")

    card: int
    heat: int
    doors: list[int]
    laid: int
    moved: int

    def __init__(self, card: int = -1, heat: int = 0, doors: Iterable[int] = (), laid: int = -1, moved: int = -1):
        self.card, self.heat, self.doors, self.laid, self.moved = card, heat, list(doors), laid, moved

    def clone(self) -> "Cell":
        return Cell(self.card, self.heat, self.doors, self.laid, self.moved)


class Run:
    """A break-in under way. ``path`` is its doors, the first met first; ``at`` the one they stand before."""

    __slots__ = ("place", "path", "at", "heat", "met", "purse", "passed_by", "trapped", "dark", "called", "asked")

    place: int
    path: list[int]
    at: int
    heat: int
    met: int
    purse: int
    passed_by: list[int]
    trapped: bool
    dark: bool
    called: bool
    asked: bool

    def __init__(self, place: int, path: list[int]):
        self.place, self.path = place, path
        self.at = 0
        self.heat = 0  # put on by alarms on the way into the office
        self.met = 0  # closed doors met
        self.purse = 0  # money that may only be spent on this break-in
        self.passed_by: list[int] = []  # doors they have met closed, or the guards have left open
        self.trapped = False  # no turning back
        self.dark = False  # the guards can close no door this time
        self.called = False  # a lie burns nothing and pays its heat
        self.asked = False

    def clone(self) -> "Run":
        r = Run(self.place, self.path[:])
        r.at, r.heat, r.met, r.purse = self.at, self.heat, self.met, self.purse
        r.passed_by, r.trapped, r.dark, r.called, r.asked = self.passed_by[:], self.trapped, self.dark, self.called, self.asked
        return r


class Site:
    """The whole match. Cards are numbers into ``cards``; a number says which side it belongs to and nothing more."""

    __slots__ = ("cards", "half", "rng", "turn", "seat", "acts", "money", "score", "hand", "deck", "gone", "won",
                 "cells", "table", "shut", "plus", "marks", "seen", "shown", "since", "watch", "run", "asks", "once", "flags", "over", "log")

    cards: tuple[Card, ...]
    half: int
    rng: Any  # 64 bits
    turn: int
    seat: int
    acts: int
    money: list[int]
    score: list[int]
    hand: list[list[int]]
    deck: list[list[int]]
    gone: list[list[int]]
    won: list[list[int]]
    cells: list[Cell]
    table: list[list[int]]
    shut: set[int]
    plus: dict[int, int]
    marks: set[int]
    seen: set[int]
    shown: set[int]  # cards of the guards' hand the thieves saw there, before one left it face down: ``unplaced``
    since: set[int]  # the cards that have left the hand face down since then
    watch: list[bool]
    run: Optional[Run]
    asks: list[tuple]
    once: set
    flags: dict[str, int]
    over: Optional[tuple[int, str]]
    log: Optional[list[dict[str, Any]]]

    # ------------------------------------------------------------------ making and copying
    def clone(self) -> "Site":
        s = Site.__new__(Site)
        s.cards, s.half, s.rng, s.turn, s.seat, s.acts = self.cards, self.half, self.rng, self.turn, self.seat, self.acts
        s.money, s.score = self.money[:], self.score[:]
        s.hand = [self.hand[0][:], self.hand[1][:]]
        s.deck = [self.deck[0][:], self.deck[1][:]]
        s.gone = [self.gone[0][:], self.gone[1][:]]
        s.won = [self.won[0][:], self.won[1][:]]
        s.cells = [c.clone() for c in self.cells]
        s.table = [self.table[0][:], self.table[1][:]]
        s.shut, s.seen, s.shown, s.since = set(self.shut), set(self.seen), set(self.shown), set(self.since)
        s.plus, s.marks = dict(self.plus), set(self.marks)
        s.watch = self.watch[:]
        s.run = self.run.clone() if self.run is not None else None
        s.asks = self.asks[:]
        s.once = set(self.once)
        s.flags = dict(self.flags)
        s.over = self.over
        s.log = None
        return s

    # ------------------------------------------------------------------ chance
    def roll(self, n: int) -> int:
        """A number from 0 to n-1 from the match's own generator (splitmix64)."""
        self.rng = (self.rng + 0x9E3779B97F4A7C15) & 0xFFFFFFFFFFFFFFFF
        z = self.rng
        z = ((z ^ (z >> 30)) * 0xBF58476D1CE4E5B9) & 0xFFFFFFFFFFFFFFFF
        z = ((z ^ (z >> 27)) * 0x94D049BB133111EB) & 0xFFFFFFFFFFFFFFFF
        return ((z ^ (z >> 31)) >> 11) % n

    def shuffle(self, cards: list) -> None:
        for i in range(len(cards) - 1, 0, -1):
            j = self.roll(i + 1)
            cards[i], cards[j] = cards[j], cards[i]

    # ------------------------------------------------------------------ telling
    def tell(self, what: str, **facts: Any) -> None:
        if self.log is not None:
            self.log.append({"what": what, **facts})

    # ------------------------------------------------------------------ hooks
    def hook(self, side: int, name: str) -> list[tuple[int, Callable]]:
        """The cards ``side`` has on the table that answer to ``name``. The names: "turn" (its turn begins), "run"
        (a break-in begins), "closed" (a door is closed), "broken" (a door is broken), "back" (they turned back), "steal", "lock", "lie" (one was opened), "look" (the thieves looked at a
        laid card), "burnt" (cards burned), "laid" (a card is laid), "price" (what closing costs), "toll" (what breaking costs), "might" (a door's
        strength), "stake" (what a lie burns), "limit" (cards kept), "acts" (actions a turn)."""
        cards = self.cards
        return [(c, cards[c].on[name]) for c in self.table[side] if name in cards[c].on]

    def fire(self, name: str, *args: Any) -> None:
        for side in (GUARDS, THIEVES):
            for c, f in self.hook(side, name):
                if self.over is None:
                    f(self, c, *args)

    # ------------------------------------------------------------------ small deeds
    def side_of(self, c: int) -> int:
        return self.cards[c].side

    def finish(self, winner: int, cause: str) -> None:
        if self.over is None:
            self.over = (winner, cause)
            self.asks.clear()
            self.run = None
            self.tell("over", winner=winner, cause=cause)

    def gain(self, side: int, n: int) -> None:
        self.money[side] = max(0, self.money[side] + n)
        if n:
            self.tell("money", side=side, n=n)

    def draw(self, side: int, n: int = 1) -> None:
        for _ in range(n):
            if not self.deck[side]:
                if not self.gone[side]:
                    return
                self.deck[side], self.gone[side] = sorted(self.gone[side]), []
                self.shuffle(self.deck[side])
                self.tell("shuffle", side=side)
            c = self.deck[side].pop()
            self.hand[side].append(c)
            self.tell("draw", side=side, card=c)

    def burn(self, n: int, why: str = "") -> None:
        """The thieves lose ``n`` cards at random. With none left to lose, they have lost."""
        lost = []
        for _ in range(n):
            if not self.hand[THIEVES]:
                self.tell("burn", cards=lost, n=n, why=why)
                self.finish(GUARDS, "burned out")
                return
            c = self.hand[THIEVES].pop(self.roll(len(self.hand[THIEVES])))
            self.gone[THIEVES].append(c)
            lost.append(c)
        if lost:
            self._burnt(lost, n, why)

    def burn_this(self, c: int) -> None:
        """The thieves lose a card of their choice."""
        self.hand[THIEVES].remove(c)
        self.gone[THIEVES].append(c)
        self._burnt([c], 1, "card")

    def _burnt(self, lost: list[int], n: int, why: str) -> None:
        self.tell("burn", cards=lost, n=n, why=why)
        for c in lost:
            f = self.cards[c].on.get("burned")
            if f is not None and self.over is None:
                f(self, c)
        self.fire("burnt", len(lost))

    def heat(self, place: int, n: int) -> None:
        cell = self.cells[place]
        n = min(MOST_HEAT - cell.heat, max(-cell.heat, n))
        if n:
            cell.heat += n
            self.tell("heat", place=place, n=n)

    def empty(self, place: int) -> int:
        """Take the laid card out of a cell and cool it. Returns the card."""
        cell = self.cells[place]
        c, cell.card, cell.heat = cell.card, -1, 0
        return c

    def discard(self, c: int) -> None:
        """A card is thrown away. Shuffled in again it is any card: nobody has seen it."""
        self.gone[self.cards[c].side].append(c)
        self.seen.discard(c)
        self.shut.discard(c)
        self.plus.pop(c, None)
        self.marks.discard(c)
        self.shown.discard(c)

    def wreck(self, door: int) -> None:
        """A door is gone for good."""
        for cell in self.cells:
            if door in cell.doors:
                cell.doors.remove(door)
                self.discard(door)
                self.tell("wreck", card=door)

    def lose_from_table(self, c: int) -> None:
        self.table[self.cards[c].side].remove(c)
        self.discard(c)
        self.tell("lost", card=c)

    def score_up(self, side: int, c: int) -> int:
        """``c`` joins what ``side`` has won, for its worth now."""
        worth = self.worth(c, side)
        self.shown.discard(c)
        self.won[side].append(c)
        self.plus[c] = worth
        self.score[side] += worth
        return worth

    def worth(self, c: int, side: int) -> int:
        f = self.cards[c].on.get("worth")
        return self.cards[c].worth if f is None else f(self, c, side)

    def check(self) -> None:
        for side in (self.seat, 1 - self.seat):
            if self.score[side] >= TARGET[side]:
                self.finish(side, "locked up" if side == GUARDS else "stolen")

    def ask(self, seat: int, kind: str, card: int, options: list) -> None:
        """Put a question a card asks. Its ``answer`` gets the choice. Questions are answered last asked first."""
        if options:
            self.asks.append((seat, kind, card, tuple(options)))

    def need(self, c: int, place: int = -1) -> int:
        card = self.cards[c]
        f = card.on.get("need")
        return card.need if f is None else max(1, f(self, c, place))

    # ------------------------------------------------------------------ doors
    def strength(self, door: int, place: int) -> int:
        card = self.cards[door]
        n = card.strength + self.plus.get(door, 0)
        f = card.on.get("strong")
        if f is not None:
            n += f(self, door, place)
        for c in self.table[GUARDS]:
            f = self.cards[c].on.get("might")
            if f is not None:
                n += f(self, c, door, place)
        return n

    def price(self, door: int, place: int) -> int:
        """What it costs the guards to close this door now."""
        n = self.cards[door].cost
        for c in self.table[GUARDS]:
            f = self.cards[c].on.get("price")
            if f is not None:
                n += f(self, c, door, place)
        return max(0, n)

    def toll(self, door: int, crew: int, place: int) -> int:
        """What it costs the thieves to break this door with this one of the crew."""
        who = self.cards[crew]
        power = who.power
        f = who.on.get("power")
        if f is not None:
            power += f(self, crew, door, place)
        n = max(0, self.strength(door, place) - power)
        for c in self.table[THIEVES]:
            f = self.cards[c].on.get("toll")
            if f is not None:
                n += f(self, c, door, place)
        return max(0, n)

    def breakers(self, door: int) -> list[int]:
        kind, cards = self.cards[door].door, self.cards
        return [c for c in self.table[THIEVES] if kind in cards[c].breaks]

    def holds(self, door: int) -> bool:
        """Whether this door, closed, lets nobody walk on through it: a wall, or any door of a site that is anchored."""
        return self.cards[door].door == WALL or any("anchors" in self.cards[c].on for c in self.table[GUARDS])

    def look(self, place: int) -> None:
        """The thieves see what lies in a cell."""
        c = self.cells[place].card
        if c >= 0 and c not in self.seen:
            self.seen.add(c)
            self.tell("look", place=place, card=c)
            f = self.cards[c].on.get("looked")
            if f is not None:
                f(self, c, place)
            self.fire("look", c)

    def bite(self, door: int, place: int) -> int:
        f = self.cards[door].on.get("bites")
        return self.cards[door].bite if f is None else f(self, door, place)

    def lie_burns(self, c: int, heat: int) -> int:
        """Cards the thieves lose if the laid card is ``c``, a lie, at this heat. ``c`` -1: an ordinary lie."""
        n = self.lie_takes(c, heat)
        return n - self.bought_off(n)

    def bought_off(self, n: int) -> int:
        """How many of ``n`` cards a lie would burn money saves, at ``BAIL`` each."""
        rich = any("bail" in self.cards[c].on for c in self.table[THIEVES])
        return min(n, self.money[THIEVES] // BAIL) if rich else 0

    def lie_takes(self, c: int, heat: int) -> int:
        """What a lie takes from the thieves: cards, before any money pays for them."""
        n = LIE_BURNS + heat
        if c >= 0:
            f = self.cards[c].on.get("sting")
            if f is not None:
                n = f(self, c, n)
        for g in self.table[GUARDS]:
            f = self.cards[g].on.get("stake")
            if f is not None:
                n += f(self, g)
        for t in self.table[THIEVES]:
            f = self.cards[t].on.get("stake")
            if f is not None:
                n += f(self, t)
        return max(0, n)

    # ------------------------------------------------------------------ whose move, and which
    def to_move(self) -> Optional[tuple[int, str]]:
        """(seat, kind) of the decision owed: "main", "close", "door", "last", "drop" or a card's own question."""
        if self.over is not None:
            return None
        if self.asks:
            return self.asks[-1][0], self.asks[-1][1]
        run = self.run
        if run is not None:
            if run.at < len(run.path):
                return (THIEVES, "door") if run.path[run.at] in self.shut else (GUARDS, "close")
            return THIEVES, "last"
        if self.flags.get("ending"):
            return self.seat, "drop"
        return self.seat, "main"

    def moves(self) -> list[Move]:
        """Everything the seat to decide may do now."""
        turn = self.to_move()
        if turn is None:
            return []
        seat, kind = turn
        if kind == "main":
            return self._guards_moves() if seat == GUARDS else self._thieves_moves()
        if kind == "close":
            return [("close",), ("leave",)]
        if kind == "door":
            return self._door_moves()
        if kind == "last":
            return [("open",), ("back",)]
        if kind == "drop":
            return [("drop", c) for c in self.hand[seat]]
        return [("pick", x) for x in self.asks[-1][3]]

    def _targets(self, c: int) -> Optional[Sequence]:  # not a list: compiled, a card that tripped (its answer is ()) ended the match
        """What a card may be pointed at when it is played or used; None when it takes no target."""
        f = self.cards[c].on.get("targets")
        return None if f is None else f(self, c)

    def _plays(self, side: int) -> list[Move]:
        out: list[Move] = []
        cards, money = self.cards, self.money[side]
        if self.acts > 0:
            for c in self.hand[side]:
                card = cards[c]
                if card.kind in (MONSTER, DOOR, TRAP) or card.cost > money:
                    continue
                f = card.on.get("if")
                if f is not None and not f(self, c):
                    continue
                targets = self._targets(c)
                if targets is None or card.kind not in (ORDER, JOB):
                    out.append(("play", c))
                else:
                    out.extend(("play", c, t) for t in targets)
        for c in self.table[side]:
            use = cards[c].on.get("use")
            if use is None or c in self.once or cards[c].on.get("use_acts", 0) > self.acts or cards[c].on.get("use_cost", 0) > money:
                continue
            targets = self._targets(c)
            if targets is None:
                f = cards[c].on.get("use_if")
                if f is None or f(self, c):
                    out.append(("use", c))
            else:
                out.extend(("use", c, t) for t in targets)
        return out

    def lay_cost(self) -> int:
        """Actions it takes to lay a card now (a post can make the turn's first one free)."""
        for c, f in self.hook(GUARDS, "free_lay"):
            if f(self, c):
                return 0
        return 1

    def _guards_moves(self) -> list[Move]:
        out: list[Move] = [("end",)]
        cells, cards, acts = self.cells, self.cards, self.acts
        if acts > 0:
            out.extend(("heat", p) for p in range(1, len(cells)) if cells[p].card >= 0 and cells[p].heat < MOST_HEAT)
            out.append(("gain",))
            out.append(("draw",))
            out.extend(("lock", p) for p in range(1, len(cells)) if self.can_lock(p))
            for c in self.hand[GUARDS]:
                if cards[c].door:
                    out.extend(("door", c, p) for p in range(len(cells)) if len(cells[p].doors) < DOORS_EACH)
        if acts >= self.lay_cost():
            free = [p for p in range(1, len(cells)) if cells[p].card < 0]
            for c in self.hand[GUARDS]:
                out.extend(("lay", c, p) for p in free)
        return out + self._plays(GUARDS)

    def can_lock(self, place: int) -> bool:
        cell = self.cells[place]
        return (cell.card >= 0 and self.cards[cell.card].kind == MONSTER and cell.laid < self.turn
                and cell.heat >= self.need(cell.card, place))

    def _thieves_moves(self) -> list[Move]:
        out: list[Move] = [("end",)]
        if self.acts > 0:
            out += [("gain",), ("draw",)]
        out.extend(("run", p) for p in range(len(self.cells)) if self.acts >= self.run_cost(p) and self.run_refusal(p) is None)
        return out + self._plays(THIEVES)

    def run_cost(self, place: int) -> int:
        """Actions it takes to break in here now."""
        return 0 if "free runs" in self.once and ("ran", place) not in self.once else 1

    def run_refusal(self, place: int) -> Optional[str]:
        if place == OFFICE:
            if "office" in self.once:
                return "The office is on its guard until your next turn"
            return None
        return None if self.cells[place].card >= 0 else "There is nothing in this cell"

    def _door_moves(self) -> list[Move]:
        run = self.run
        door = run.path[run.at]
        purse = self.money[THIEVES] + run.purse
        out: list[Move] = [("break", c) for c in self.breakers(door) if self.toll(door, c, run.place) <= purse]
        for c in self.table[THIEVES]:
            f = self.cards[c].on.get("way")
            if f is not None and f(self, c, door, run.place):
                out.append(("way", c))
        if not self.holds(door):
            out.append(("take",))
        if not run.trapped or not out:
            out.append(("back",))
        return out

    # ------------------------------------------------------------------ doing
    def do(self, m: Move) -> None:
        """Make a move ``moves`` lists. What follows from it without a choice follows at once."""
        verb = m[0]
        getattr(self, "_do_" + verb)(*m[1:])
        self.settle()

    def settle(self) -> None:
        """Walk a break-in on until somebody has to choose, and end the turn when nothing is left to ask."""
        while self.over is None and not self.asks:
            if self.run is not None:
                if not self._walk():
                    return
            elif self.flags.get("ending"):
                if len(self.hand[self.seat]) > self.hand_limit(self.seat):
                    return
                self._next_turn()
            else:
                return

    def hand_limit(self, side: int) -> int:
        return HAND_LIMIT + sum(f(self, c) for c, f in self.hook(side, "limit"))

    def _do_gain(self) -> None:
        self.acts -= 1
        self.gain(self.seat, GAIN)

    def _do_draw(self) -> None:
        self.acts -= 1
        self.draw(self.seat)

    def _do_end(self) -> None:
        self.flags["ending"] = 1

    def _do_drop(self, c: int) -> None:
        self.hand[self.seat].remove(c)
        self.discard(c)
        self.tell("drop", side=self.seat, card=c)

    def _do_heat(self, place: int) -> None:
        self.acts -= 1
        self.heat(place, 1)

    def from_hand(self, c: int) -> None:
        """A guards' card leaves their hand face down. The thieves see it go only if they watch the hand; if not,
        any card they had seen there may be the one that went."""
        hand = self.hand[GUARDS]
        if self.watch[THIEVES]:
            self.seen.add(c)
        else:
            if not self.unplaced():
                self.shown.clear()
                self.since.clear()
            self.shown.update(x for x in hand if x in self.seen)
            self.seen.difference_update(hand)
            if self.shown:
                self.since.add(c)
        hand.remove(c)

    def unplaced(self) -> set[int]:
        """The cards the thieves have seen in the guards' hand and lost sight of: each lies in that hand still or was laid, or put
        before a place, since then."""
        return set() if self.watch[THIEVES] else self.shown - self.seen - self.shut

    def _do_lay(self, c: int, place: int) -> None:
        self.acts -= self.lay_cost()
        self.once.add("lay")
        self.from_hand(c)
        cell = self.cells[place]
        cell.card, cell.laid, cell.moved = c, self.turn, -1
        self.tell("lay", place=place, card=c)
        self.fire("laid", place)

    def _do_door(self, c: int, place: int) -> None:
        self.acts -= 1
        self.from_hand(c)
        self.cells[place].doors.insert(0, c)
        self.tell("door", place=place, card=c)

    def _do_lock(self, place: int) -> None:
        self.acts -= 1
        self.lock_up(place)

    def lock_up(self, place: int) -> None:
        c = self.empty(place)
        self.seen.discard(c)
        worth = self.score_up(GUARDS, c)
        self.tell("lock", place=place, card=c, worth=worth)
        self._won(c, GUARDS)
        self.fire("lock", place, c)

    def _won(self, c: int, side: int) -> None:
        self.check()
        f = self.cards[c].on.get("won")
        if f is not None and self.over is None:
            f(self, c, side)

    def _do_play(self, c: int, *target: Any) -> None:
        card, side = self.cards[c], self.seat
        self.acts -= 1
        self.money[side] -= card.cost
        self.hand[side].remove(c)
        self.shown.discard(c)
        self.tell("play", side=side, card=c, target=target[0] if target else None)
        if card.kind in (ORDER, JOB):
            self.discard(c)
        else:
            self.table[side].append(c)
        f = card.on.get("play")
        if f is not None:
            f(self, c, *target)

    def _do_use(self, c: int, *target: Any) -> None:
        on = self.cards[c].on
        self.acts -= on.get("use_acts", 0)
        self.money[self.seat] -= on.get("use_cost", 0)
        self.once.add(c)
        self.tell("use", side=self.seat, card=c, target=target[0] if target else None)
        on["use"](self, c, *target)

    def _do_pick(self, x: Any) -> None:
        seat, kind, c, options = self.asks.pop()
        self.cards[c].on["answer"](self, c, kind, x, options)

    # ------------------------------------------------------------------ the break-in
    def _do_run(self, place: int) -> None:
        self.acts -= self.run_cost(place)
        self.break_in(place)

    def break_in(self, place: int) -> None:
        self.once.add(("ran", place))
        if place == OFFICE:
            self.once.add("office")
        self.flags["runs"] = self.flags.get("runs", 0) + 1
        self.run = Run(place, self.cells[place].doors[:])
        self.tell("run", place=place)
        self.fire("run", place)

    def _walk(self) -> bool:
        """One step along the corridor. False when somebody must choose first."""
        run = self.run
        if run.at >= len(run.path):
            if run.met and not run.trapped and not run.asked:
                run.asked = True
                return False
            self._open()
            return True
        door = run.path[run.at]
        if door not in self.cells[run.place].doors:  # it was wrecked on the way
            run.at += 1
            return True
        if door in self.shut:
            if door not in run.passed_by:
                run.passed_by.append(door)  # counted once as met
                run.met += 1
                f = self.cards[door].on.get("met")
                if f is not None:
                    f(self, door)
                    return True
            return False
        if run.dark or door in run.passed_by or self.price(door, run.place) > self.money[GUARDS]:
            if self.log is not None and door not in run.passed_by:  # why nobody asks the guards; the price is for their ears only (`beats`)
                self.tell("unasked", place=run.place, card=door, n=0 if run.dark else self.price(door, run.place))
            run.at += 1
            return True
        return False

    def _do_close(self) -> None:
        run = self.run
        door = run.path[run.at]
        self.money[GUARDS] -= self.price(door, run.place)
        self.once.add("closed")
        self.shut.add(door)
        self.tell("close", place=run.place, card=door)
        self.fire("closed", door)

    def _do_leave(self) -> None:
        self.run.passed_by.append(self.run.path[self.run.at])
        self.run.at += 1

    def spend_on_run(self, n: int) -> None:
        run = self.run
        from_purse = min(run.purse, n)
        run.purse -= from_purse
        self.money[THIEVES] -= n - from_purse

    def _do_break(self, crew: int) -> None:
        run = self.run
        door = run.path[run.at]
        n = self.toll(door, crew, run.place)
        self.spend_on_run(n)
        self.tell("break", place=run.place, card=door, by=crew, n=n)
        self.passed(door, True)
        f = self.cards[crew].on.get("did_break")
        if f is not None and self.over is None:
            f(self, crew, door)

    def passed(self, door: int, broken: bool) -> None:
        run = self.run
        run.at += 1
        if broken:
            first = "broke" not in self.once
            self.once.add("broke")
            f = self.cards[door].on.get("when_broken")
            if f is not None:
                f(self, door)
            self.fire("broken", door, first)

    def _do_way(self, c: int) -> None:
        run = self.run
        self.tell("way", place=run.place, card=run.path[run.at], by=c)
        self.cards[c].on["go"](self, c, run.path[run.at])

    def _do_take(self) -> None:
        """Walk through a shot or an alarm and take what it does."""
        run = self.run
        door = run.path[run.at]
        card, n = self.cards[door], self.bite(door, run.place)
        run.at += 1
        self.tell("take", place=run.place, card=door, n=n)
        if card.door == SHOT:
            self.burn(n, "door")
        elif run.place == OFFICE:
            run.heat += n
            self.tell("heat", place=OFFICE, n=n)
        else:
            self.heat(run.place, n)
        f = card.on.get("bit")
        if f is not None and self.over is None:
            f(self, door)

    def _do_back(self) -> None:
        self.turn_back()

    def turn_back(self) -> None:
        run = self.run
        self.run = None
        self.flags["backed"] = 1
        self.tell("back", place=run.place)
        self.fire("back", run.place)

    def _do_open(self) -> None:
        self._open()

    def _open(self) -> None:
        """The last door."""
        run, place = self.run, self.run.place
        if place == OFFICE:
            hand = self.hand[GUARDS]
            if not hand:
                self.run = None
                self.tell("open", place=place, card=-1)
                return
            c = hand[self.roll(len(hand))]
            self.seen.add(c)
            self.tell("open", place=place, card=c)
            if self.cards[c].kind == MONSTER:
                self._face(c, place)
            else:
                self.run = None
                if run.heat:
                    self.burn(run.heat, "lie")
            return
        self.reveal(place)

    def reveal(self, place: int) -> None:
        """What lies in the cell they stand in."""
        run, cell = self.run, self.cells[place]
        c = cell.card
        self.tell("open", place=place, card=c)
        if c < 0:
            self.run = None
            return
        self.seen.add(c)
        if self.cards[c].kind == MONSTER:
            self._face(c, place)
            return
        heat = cell.heat
        n = 0 if run.called else self.lie_takes(c, heat)
        self.empty(place)
        self.discard(c)
        self.run = None
        if run.called:
            self.gain(THIEVES, heat)
        saved = self.bought_off(n)
        n -= saved
        self.gain(THIEVES, -BAIL * saved)
        self.tell("lie", place=place, card=c, heat=heat, n=n)
        self.burn(n, "lie")
        f = self.cards[c].on.get("lied")
        if f is not None and self.over is None:
            f(self, c, place, heat)
        if self.over is None:
            self.fire("lie", c, heat)

    def _face(self, c: int, place: int) -> None:
        """They stand before a monster. What it does to them first (``found``), then it is theirs."""
        f = self.cards[c].on.get("found")
        if f is not None:
            stays = f(self, c, place)
            if self.over is not None:
                return
            if stays:
                self.run = None
                return
        self.take_away(c, place)

    def take_away(self, c: int, place: int) -> None:
        self.run = None
        if place == OFFICE:
            self.hand[GUARDS].remove(c)
        else:
            self.empty(place)
        self.seen.discard(c)
        worth = self.score_up(THIEVES, c)
        self.once.add("stole")
        self.tell("steal", place=place, card=c, worth=worth)
        self._won(c, THIEVES)
        if self.over is None:
            self.fire("steal", place, c)

    # ------------------------------------------------------------------ turns
    def _next_turn(self) -> None:
        self.flags.pop("ending", None)
        self.tell("end", side=self.seat)
        if self.seat == THIEVES:
            for d in [d for d in self.shut if "reopens" in self.cards[d].on]:
                self.shut.remove(d)
                self.seen.add(d)  # they saw it closed, and know which door it is
        self.start_turn(1 - self.seat)

    def acts_due(self, side: int) -> int:
        """How many actions the next turn of ``side`` begins with, as things stand."""
        return max(1, ACTIONS[side] + sum(f(self, c) for c, f in self.hook(side, "acts")) + self.flags.get(LATE[side], 0))

    def start_turn(self, side: int) -> None:
        self.turn += 1
        self.seat = side
        if self.turn > MAX_TURNS:
            self.finish(THIEVES, "time")
            return
        self.once.clear()
        self.acts = self.acts_due(side)
        self.flags.pop(LATE[side], None)
        if side == THIEVES:
            self.flags.pop("backed", None)
        self.flags.pop("runs", None) if side == THIEVES else None
        self.tell("turn", side=side, turn=self.turn)
        self.draw(side)
        for c, f in self.hook(side, "turn"):
            if self.over is None:
                f(self, c)

    # ------------------------------------------------------------------ reading
    def laid(self) -> list[int]:
        """The cells with a card in them."""
        return [p for p in range(1, len(self.cells)) if self.cells[p].card >= 0]

    def hidden_from(self, side: int, c: int) -> bool:
        """Whether ``side`` may not know what card ``c`` is."""
        card = self.cards[c]
        if side == card.side:
            return c in self.deck[side]
        if side == THIEVES:
            if c in self.seen or c in self.shut:
                return False
            if c in self.hand[GUARDS]:
                return not self.watch[THIEVES]
            return c in self.deck[GUARDS] or any(c == x.card or c in x.doors for x in self.cells)
        return c in self.deck[THIEVES] or (c in self.hand[THIEVES] and not self.watch[GUARDS])


def deal(guards: tuple[Card, list[Card]], thieves: tuple[Card, list[Card]], seed: int, front: Optional[Card] = None) -> Site:
    """A match at the start of the guards' first turn. A deck is its boss and its cards. ``front`` is the office's own
    door, closed from the start. Card numbers are dealt out at random, so a number says nothing about its card."""
    s = Site.__new__(Site)
    s.rng, s.log = seed & 0xFFFFFFFFFFFFFFFF, []
    s.turn, s.seat, s.acts, s.half = 0, GUARDS, 0, 0
    order: list[Card] = []
    s.deck = [[], []]
    for side, (_boss, deck) in enumerate((guards, thieves)):
        mixed = list(deck)
        s.shuffle(mixed)
        numbers = list(range(len(order), len(order) + len(mixed)))
        order += mixed
        s.shuffle(numbers)
        s.deck[side] = numbers
    s.table = [[len(order)], [len(order) + 1]]
    order += [guards[0], thieves[0]]
    s.cells = [Cell() for _ in range(CELLS + 1)]
    s.shut = set()
    if front is not None:
        s.cells[OFFICE].doors.append(len(order))
        s.shut.add(len(order))
        order.append(front)
    s.cards = tuple(order)
    s.money, s.score = [START_MONEY, START_MONEY], [0, 0]
    s.hand, s.gone, s.won = [[], []], [[], []], [[], []]
    s.plus, s.marks, s.seen, s.shown, s.since, s.watch = {}, set(), set(), set(), set(), [False, False]
    s.run, s.asks, s.once, s.flags, s.over = None, [], set(), {}, None
    for side in (GUARDS, THIEVES):
        s.draw(side, START_HAND)
        for c, f in s.hook(side, "start"):
            f(s, c)
    s.log = None
    s.start_turn(GUARDS)
    return s
