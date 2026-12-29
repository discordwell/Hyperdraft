"""The rules of Clankers.

Two workshops build robots and send them at each other. A robot is a chassis with parts welded on it, one over
the other: ``Robot.parts`` is in weld order, so the last one is the outermost.

Before the first turn each side may put cards of its hand back under its deck, once, and draws as many.

A turn. Your robots are ready again, your compute is filled (one more each turn of the match, up to ten) and your
hand is filled to six; who holds six already, or more, draws one card. Then, in any order: build a chassis, weld a part from your hand or from the yard onto a robot
of yours with a free mount, run a program, set up a machine, use what your robots can do, and once a turn attack.

- **A robot rests the turn it is built.** It cannot attack that turn. A part works at once.
- **A hit goes from the outside in**: the outermost part takes it first, the chassis last. A part with no body left
  comes off; a robot whose chassis has none left breaks. Damage stays.
- **What is left of an attack goes on into the workshop**, blocked or not. What a card's hit leaves does so only where
  the card says it.
- **What comes off lies in the yard**, between the two workshops, as good as new. Either side may weld it on its own
  turn for one compute.

An attack: the robots sent are exhausted; the other side puts at most one ready robot in the way of each; each pair
hits at the same moment. From turn ``OVERTIME`` on, whoever starts a turn loses workshop, more each time.

How it is written. ``State`` is plain values and ``clone`` copies it in microseconds, so a bot can try thousands of
lines. A card is a ``Card``: its numbers, its words, and a few small functions by moment (``on``) in
``src/cards/clankers/CLAN/data``. ``moves`` lists what the seat to move may do as plain tuples, ``refused`` what it
may not and why, ``do`` makes one move, ``label`` says it in words. Nothing here is random after the deal.

A question a card asks ("take a part from the yard") is an ``Ask`` in ``State.asks``: the game waits for ``pick``.
"""
from __future__ import annotations

import importlib
import threading
from dataclasses import dataclass, field, replace
from random import Random
from typing import Any, Callable, Iterator, NamedTuple, Optional

from src.engine import faults

WORKSHOP = 40
HAND = 6
DECK = 40
COMPUTE_BASE, COMPUTE_CAP = 2, 10
YARD_PRICE = 1
DRONE_ALONE = 1  # what a drone costs more when it is built alone
OVERTIME, OVERTIME_STEP = 25, 3

CORE, CHASSIS, WEAPON, ARMOUR, GADGET, PROGRAM, MACHINE = (
    "core", "chassis", "weapon", "armour", "gadget", "program", "machine")
PARTS = (WEAPON, ARMOUR, GADGET)
SEATS = ("p1", "p2")


# ---------------------------------------------------------------- cards
@dataclass(frozen=True, eq=False)
class Card:
    """A card's numbers and words. ``on`` holds what it does, by moment (see ``fire``)."""

    name: str
    kind: str
    ai: str
    cost: int = 0
    power: int = 0
    body: int = 0
    mounts: int = 0  # a chassis: how much it can carry
    size: int = 1  # a part: the mounts it takes
    text: str = ""
    drone: bool = False  # a part that may also be built alone, and climbs on and off a robot
    needle: bool = False  # its robot hits the chassis first
    hard: int = 0  # every hit on its robot is this much smaller
    stops: bool = False  # what is left of a hit it takes goes no further
    keeps: str = "yard"  # where it goes when it comes off: "yard" or "gone"
    vigil: bool = False  # its robot attacks without being exhausted
    quick: bool = False  # its robot may attack the turn it was built
    rooted: bool = False  # it cannot attack
    on: dict[str, Callable] = field(default_factory=dict)
    acts: tuple["Act", ...] = ()
    needs: Optional[Callable] = None  # a program: (state, seat) -> its targets, a list of ids; None when it has none
    lacks: str = ""  # why it cannot be run while there are none

    def __post_init__(self) -> None:
        faults.spare(self, self.name, power=0, aura=0, price=0, prices=0, their_prices=0, dodges=False, needs=(),
                     targets=())

    def __reduce__(self):
        return card, (self.name,)


class Act(NamedTuple):
    """Something a robot, part or machine can be told to do, once a turn."""

    words: str
    do: Callable  # (state, seat, robot, piece, target)
    cost: int = 0
    exhaust: bool = False
    targets: Optional[Callable] = None  # (state, seat, robot, piece) -> ids
    price: Optional[Callable] = None  # (state, seat, target) -> what it costs beside ``cost``
    lacks: Optional[Callable] = None  # (state, seat, robot, piece) -> why there are none of its ``targets``


def says(c: Card) -> str:
    """All a card's words: its text, then what it can be told to do."""
    out = [c.text] if c.text else []
    for a in c.acts:
        price = ", for what it costs" if a.price else f", for {a.cost}" if a.cost else ""
        out.append(f"Once a turn{price}: {a.words[0].lower()}{a.words[1:]}.")
    return " ".join(out)


class Ask(NamedTuple):
    seat: int
    key: str  # in ASKS
    by: str  # the card that asks
    ctx: tuple = ()


class Asking(NamedTuple):
    words: str
    options: Callable  # (state, ask) -> [(option id, label)]
    do: Callable  # (state, ask, option id)


ASKS: dict[str, Asking] = {}
MODULES = tuple(f"src.cards.clankers.CLAN.data.{m}" for m in ("forge", "ethos", "mirth", "bulwark"))
_CARDS: dict[str, Card] = {}
_reading = threading.Lock()
DECKS: dict[str, "DeckList"] = {}


@dataclass(frozen=True)
class DeckList:
    id: str
    name: str
    core: str
    line: str
    face: str  # the card whose painting stands for it
    cards: tuple[str, ...]


def catalog() -> dict[str, Card]:
    """Every card by name, read when it is first asked for: by one, while whoever else asks waits."""
    if not _CARDS:
        with _reading:
            if not _CARDS:
                _fill()
    return _CARDS


def _fill() -> None:
    cards: dict[str, Card] = {}
    for module in MODULES:
        mod = importlib.import_module(module)
        for c in mod.CARDS:
            if c.name in cards:
                raise ValueError(f"two cards are named {c.name}")
            cards[c.name] = c
        for d in mod.DECKS:
            DECKS[d.id] = d
    for key, a in ASKS.items():
        ASKS[key] = Asking(a.words, faults.skips(a.options, _asker, ()), faults.skips(a.do, _asker))
    _CARDS.update(cards)


def _asker(s: "State", q: Ask, *_: Any) -> str:
    return q.by


#: Cards that were called otherwise: a match that was kept goes on. A card of Ethos called Bulwark Frame was taken for one of the deck
#: Bulwark by three of six new players (2026-12-28).
RENAMED = {"Bulwark Frame": "Maintenance Frame"}


def card(name: str) -> Card:
    return catalog()[RENAMED.get(name, name)]


def decks() -> dict[str, DeckList]:
    catalog()
    return DECKS


# ---------------------------------------------------------------- the state
class Piece:
    """A part, on a robot or in the yard."""

    __slots__ = ("id", "card", "dmg", "plus", "extra", "used")

    def __init__(self, id: str, card: Card):
        self.id, self.card = id, card
        self.dmg = self.plus = self.extra = 0
        self.used = False

    def copy(self) -> "Piece":
        p = Piece(self.id, self.card)
        p.dmg, p.plus, p.extra, p.used = self.dmg, self.plus, self.extra, self.used
        return p

    @property
    def body(self) -> int:
        return self.card.body + self.extra - self.dmg


class Robot:
    """A chassis on the floor, or a drone built alone, with its parts from the inside out."""

    __slots__ = ("id", "card", "dmg", "plus", "extra", "parts", "ready", "fresh", "quick", "turn", "stuck", "used", "hits")

    def __init__(self, id: str, card: Card):
        self.id, self.card = id, card
        self.dmg = self.plus = self.extra = self.turn = self.hits = 0  # turn: power until the end of the turn
        self.parts: list[Piece] = []
        self.ready, self.fresh, self.quick, self.stuck, self.used = True, True, False, False, False

    def copy(self) -> "Robot":
        r = Robot(self.id, self.card)
        r.dmg, r.plus, r.extra, r.turn, r.hits = self.dmg, self.plus, self.extra, self.turn, self.hits
        r.parts = [p.copy() for p in self.parts]
        r.ready, r.fresh, r.quick, r.stuck, r.used = self.ready, self.fresh, self.quick, self.stuck, self.used
        return r

    @property
    def body(self) -> int:
        """The chassis's own."""
        return self.card.body + self.extra - self.dmg


class Seat:
    __slots__ = ("core", "life", "compute", "hand", "lib", "spent", "floor", "machines", "programs", "built", "welded",
                 "bonus", "known")

    def __init__(self, core: Card):
        self.core, self.life, self.compute = core, WORKSHOP, 0
        self.hand: list[str] = []
        self.lib: list[str] = []  # the top is last
        self.spent: list[str] = []  # programs run, by id
        self.floor: list[Robot] = []
        self.machines: list[Piece] = []
        self.programs = self.built = self.welded = 0  # this turn's
        self.bonus = 0  # more compute at the start of the next turn
        self.known: frozenset[str] = frozenset()  # cards in this hand the other side has seen

    def copy(self) -> "Seat":
        s = Seat(self.core)
        s.life, s.compute = self.life, self.compute
        s.hand, s.lib, s.spent = self.hand[:], self.lib[:], self.spent[:]
        s.floor, s.machines = [r.copy() for r in self.floor], [m.copy() for m in self.machines]
        s.programs, s.built, s.welded, s.bonus = self.programs, self.built, self.welded, self.bonus
        s.known = self.known
        return s


class State:
    __slots__ = ("seats", "names", "yard", "turn", "active", "phase", "sent", "blocks", "fought", "asks", "off", "winner",
                 "cause", "next_id", "log", "seen", "paid", "dealt", "kept")

    def __init__(self) -> None:
        self.seats: list[Seat] = []
        self.names: dict[str, Card] = {}  # what each dealt card is; shared by copies until a redeal
        self.yard: list[Piece] = []
        self.turn, self.active, self.phase = 0, 0, "mulligan"  # mulligan, main, block, ending, over
        self.sent: list[str] = []  # robots sent to attack, in lane order
        self.blocks: dict[str, str] = {}  # attacker -> blocker
        self.fought = False
        self.asks: list[Ask] = []
        self.off: list[tuple] = []  # came off and not yet dealt with: (piece, seat, robot, the robot that did it)
        self.winner: Optional[int] = None
        self.cause = ""
        self.next_id = 1
        self.log: Optional[list[dict]] = []  # what this move did, in order; None in a bot's copies
        self.seen = [0, 0]  # how many cards each seat has turned up
        self.paid: Optional[tuple[str, int]] = None  # the card the last move played, and the compute it took
        self.dealt: dict[tuple[int, str, str], int] = {}  # (whose workshop, a card or "overtime", its robot or "") -> what it took off; a bot's copies do not go on with it
        self.kept: tuple[str, ...] = ()  # the robots that stayed exhausted as this turn began, for the page to say so

    def __getstate__(self):
        return {k: getattr(self, k) for k in self.__slots__}

    def __setstate__(self, values):
        self.dealt = {}  # a match kept before 24 December 2026 has not counted it
        self.kept = ()  # nor one before 28 December 2026 this
        for k, v in values.items():
            setattr(self, k, v)


def clone(s: State) -> State:
    """A copy to try things in: it keeps no log."""
    c = State()
    c.seats = [s.seats[0].copy(), s.seats[1].copy()]
    c.names = s.names
    c.yard = [p.copy() for p in s.yard]
    c.turn, c.active, c.phase = s.turn, s.active, s.phase
    c.sent, c.blocks, c.fought = s.sent[:], dict(s.blocks), s.fought
    c.asks, c.off = s.asks[:], []
    c.winner, c.cause, c.next_id, c.log, c.seen, c.paid, c.dealt = s.winner, s.cause, s.next_id, None, s.seen[:], s.paid, s.dealt
    c.kept = s.kept
    return c


def note(s: State, what: str, **more: Any) -> None:
    if s.log is not None:
        s.log.append({"what": what, **more})


def new_id(s: State) -> str:
    s.next_id += 1
    return f"c{s.next_id - 1}"


def new_game(seed: int, first: str, second: str) -> State:
    """Two decks by id, shuffled and dealt; ``first`` starts."""
    rng, s, lists = Random(seed), State(), decks()
    for deck in (lists[first], lists[second]):
        if len(deck.cards) != DECK:
            raise ValueError(f"{deck.id} holds {len(deck.cards)} cards, not {DECK}")
        seat = Seat(card(deck.core))
        for name in deck.cards:
            seat.lib.append(new_id(s))
            s.names[seat.lib[-1]] = card(name)
        rng.shuffle(seat.lib)
        s.seats.append(seat)
    draw(s, 0, HAND)
    draw(s, 1, HAND)
    return s


# ---------------------------------------------------------------- reading
def robots(s: State) -> Iterator[tuple[int, Robot]]:
    for i in (0, 1):
        for r in s.seats[i].floor:
            yield i, r


def find(s: State, rid: str) -> tuple[int, Robot]:
    for i in (0, 1):
        for r in s.seats[i].floor:
            if r.id == rid:
                return i, r
    raise KeyError(rid)


def has(s: State, rid: str) -> bool:
    return any(r.id == rid for _, r in robots(s))


def sources(s: State, i: int) -> list[tuple[Card, Optional[Robot], Optional[Piece]]]:
    """Every card of a seat that may do something: its core, its machines, its robots from the inside out."""
    seat = s.seats[i]
    out: list = [(seat.core, None, None)]
    for m in seat.machines:
        out.append((m.card, None, m))
    for r in seat.floor:
        out.append((r.card, r, None))
        for p in r.parts:
            out.append((p.card, r, p))
    return out


def _auras(s: State, i: int) -> list[tuple[Callable, Optional[Robot]]]:
    return [(c.on["aura"], r) for c, r, _ in sources(s, i) if "aura" in c.on]


def _power(s: State, i: int, r: Robot, auras: list) -> int:
    n = r.card.power + r.plus + r.turn
    own = r.card.on.get("power")
    if own:
        n += own(s, i, r, None)
    for p in r.parts:
        n += p.card.power + p.plus
        own = p.card.on.get("power")
        if own:
            n += own(s, i, r, p)
    for aura, holder in auras:
        n += aura(s, i, holder, r)
    return n if n > 0 else 0


def power(s: State, i: int, r: Robot) -> int:
    return _power(s, i, r, _auras(s, i))


def powers(s: State, i: int) -> list[int]:
    """The power of every robot on a seat's floor, in floor order."""
    auras = _auras(s, i)
    return [_power(s, i, r, auras) for r in s.seats[i].floor]


def body(r: Robot) -> int:
    """All that stands between a hit and the workshop: every layer, chassis included."""
    n = r.card.body + r.extra - r.dmg
    for p in r.parts:
        n += p.card.body + p.extra - p.dmg
    return n


def mounts(r: Robot) -> int:
    n = r.card.mounts
    for p in r.parts:
        if p.card.on.get("mounts"):
            n += p.card.on["mounts"]
    return n


def free_mounts(r: Robot) -> int:
    return mounts(r) - sum(p.card.size for p in r.parts)


def flag(r: Robot, name: str) -> bool:
    return bool(getattr(r.card, name)) or any(getattr(p.card, name) for p in r.parts)


def shut(r: Robot) -> Optional[str]:
    """The part on it that keeps it from attacking and blocking, by name."""
    return r.parts[-1].card.name if r.parts and r.parts[-1].card.on.get("shuts") else None


def why_no_attack(s: State, r: Robot) -> Optional[str]:
    if not r.ready:
        return "Exhausted"
    if r.fresh and not r.quick and not flag(r, "quick"):
        return "Built this turn"
    if flag(r, "rooted"):
        return "It cannot attack"
    if shut(r):
        return f"{shut(r)} is on it"
    return None


def why_no_block(b: Robot) -> Optional[str]:
    """Why it can stand in nobody's way."""
    if shut(b):
        return f"{shut(b)} is on it"
    return None if b.ready or flag_on(b, "always_blocks") else "Exhausted"


def can_block(s: State, i: int, b: Robot, a: Robot) -> bool:
    """Whether ``b`` of seat ``i`` may stand in the way of ``a``."""
    return why_no_block(b) is None and dodges(s, b, a) is None


def dodges(s: State, b: Robot, a: Robot) -> Optional[Card]:
    """The card of ``a`` that lets it past ``b``."""
    for c in _cards(a):
        dodge = c.on.get("dodges")
        if dodge and dodge(s, a, b):
            return c
    return None


def flag_on(r: Robot, key: str) -> bool:
    return key in r.card.on or any(key in p.card.on for p in r.parts)


def _cuts(s: State, i: int) -> list[tuple[Callable, Optional[Robot], Card]]:
    """What changes a seat's prices, the robot it is on, and the card that says so."""
    out = [(c.on["prices"], r, c) for c, r, _ in sources(s, i) if "prices" in c.on]
    for r in s.seats[1 - i].floor:
        if r.ready and "their_prices" in r.card.on:
            out.append((r.card.on["their_prices"], r, r.card))
            break  # the second one adds nothing
    return out


def price(s: State, i: int, c: Card, r: Optional[Robot] = None, *, yard: bool = False, alone: bool = False,
          cuts: Optional[list] = None) -> int:
    """What a card costs now; a part's price is for welding it on ``r``, a drone's ``alone`` for building it. ``cuts``:
    ``_cuts`` of the seat, for whoever asks many prices of one position."""
    n = YARD_PRICE if yard else c.cost + (DRONE_ALONE if alone and c.drone else 0)
    own = c.on.get("price")
    if own and not yard:
        n += own(s, i)
    for cut, holder, _ in _cuts(s, i) if cuts is None else cuts:
        n += cut(s, i, holder, c, r, yard)
    return n if n > 0 else 0


def price_by(s: State, i: int, c: Card, r: Optional[Robot] = None, yard: bool = False) -> list[tuple[Card, int]]:
    """The cards that change what one in the hand or in the yard costs now, each with how much."""
    return [(by, n) for cut, holder, by in _cuts(s, i) if (n := cut(s, i, holder, c, r, yard))]


# ---------------------------------------------------------------- what cards do
def fire(s: State, i: int, moment: str, **more: Any) -> None:
    """Tell every card of a seat that a moment has come. A card's function is (state, seat, robot, piece, **more).

    To the whole seat: ``start`` and ``end`` of its turn, ``program`` (it ran one), ``built`` (it built a robot),
    ``ally_breaks``, and ``part_off`` (a part came off any robot). To the cards of one robot (``fire_on``):
    ``welded_here``, ``attacks``, ``blocks``, ``clashes`` (it traded hits), ``through`` (n went on into the workshop),
    ``wins`` (the robot it fought broke and it stands). To the card itself: ``build``, ``weld``, ``set up``,
    ``comes_off``, ``run``. Read, not told: ``power``, ``aura``, ``price``, ``prices``, ``their_prices``, ``mounts``,
    ``shuts``, ``dodges``, ``always_blocks``, ``cuts``, ``ignores_first``, ``takes_parts``, ``keeps_parts``, ``melts``,
    ``doubles``, ``twice``, ``cap``, ``guards``, ``waits``, ``number`` (so many programs run this turn, itself with them -> how
    large what this one does is)."""
    for c, r, p in sources(s, i):
        fn = c.on.get(moment)
        if fn and not waits(c, r, p):
            fn(s, i, r, p, **more)


def waits(c: Card, r: Optional[Robot], p: Optional[Piece]) -> bool:
    """Whether it came this turn and does nothing yet: what a turn is built on has stood there for a turn of theirs, where it can be seen
    and answered. A second Subroutine Core out of the hand, woken at once, made Ethos's second turn 20 and more (2026-12-29)."""
    return "waits" in c.on and (p.used if p is not None else r is not None and r.fresh)


def fire_on(s: State, i: int, r: Robot, moment: str, **more: Any) -> None:
    fn = r.card.on.get(moment)
    if fn:
        fn(s, i, r, None, **more)
    for p in list(r.parts):
        fn = p.card.on.get(moment)
        if fn:
            fn(s, i, r, p, **more)


def draw(s: State, i: int, n: int) -> int:
    seat = s.seats[i]
    got = 0
    while got < n and seat.lib:
        seat.hand.append(seat.lib.pop())
        got += 1
    s.seen[i] += got
    if got:
        note(s, "draw", seat=SEATS[i], n=got)
    return got


def ask(s: State, i: int, key: str, by: str, *ctx: Any) -> None:
    """Have the seat choose, once what is happening has happened."""
    s.asks.append(Ask(i, key, by, tuple(ctx)))


def build(s: State, i: int, c: Card, rid: Optional[str] = None, out_of: Optional[Robot] = None) -> Robot:
    """Put a new robot on a seat's floor. ``out_of``: the one that broke, and whose wreck it climbs out of."""
    seat = s.seats[i]
    r = Robot(rid or new_id(s), c)
    r.quick = c.drone
    seat.floor.append(r)
    seat.built += 1
    note(s, "build", robot=r.id, seat=SEATS[i], **({"out_of": out_of.id} if out_of else {}))
    fn = c.on.get("build")
    if fn:
        fn(s, i, r, None)
    fire(s, i, "built", new=r)
    return r


def weld(s: State, i: int, r: Robot, p: Piece) -> None:
    """Weld a part over everything on the robot."""
    p.dmg = 0
    p.used = p.used or p.card.drone or "waits" in p.card.on  # a drone stays where it was put this turn
    r.parts.append(p)
    s.seats[i].welded += 1
    note(s, "weld", robot=r.id, part=p.id, seat=SEATS[i])
    fn = p.card.on.get("weld")
    if fn:
        fn(s, i, r, p)
    fire_on(s, i, r, "welded_here", new=p)


def to_yard(s: State, p: Piece) -> None:
    p.dmg = p.plus = p.extra = 0
    p.used = False
    s.yard.append(p)


def lift(s: State, i: int, r: Robot, p: Piece) -> None:
    """A part leaves its robot as it is, to be put on another one."""
    r.parts.remove(p)
    note(s, "lifted", robot=r.id, part=p.id, seat=SEATS[i])


def fresh(p: Piece) -> Piece:
    return Piece(p.id, p.card)


def to_hand(s: State, i: int, p: Piece) -> None:
    """A part from the open into a hand: the other side knows it is there."""
    s.names = {**s.names, p.id: p.card}
    s.seats[i].hand.append(p.id)
    s.seats[i].known |= {p.id}
    note(s, "to hand", card=p.id, seat=SEATS[i])


def strike(s: State, i: int, r: Robot, n: int, by: Optional[tuple[int, Robot]] = None, *, needle: bool = False) -> int:
    """A hit of ``n`` on robot ``r`` of seat ``i``, from the outside in (a needle: the chassis alone). Returns what is
    left of it. ``by``: the seat and robot that dealt it. What comes off waits in ``s.off`` for ``settle``."""
    if n <= 0:
        return 0
    came = n
    r.hits += 1
    stops = next((c.name for c in _cards(r) if "ignores_first" in c.on), None) if r.hits == 1 else None
    n = 0 if stops else max(0, n - r.card.hard - sum(p.card.hard for p in r.parts))
    arrives = n
    while r.parts and n > 0 and not needle:
        p = r.parts[-1]
        have = p.body
        if n < have:
            p.dmg += n
            n = 0
            break
        n -= have
        r.parts.pop()
        s.off.append((p, i, r, by))
        note(s, "off", robot=r.id, part=p.id)
        if p.card.stops:
            n = 0
    if n > 0:
        took = min(n, r.body)
        r.dmg += took
        n -= took
    note(s, "hit", robot=r.id, amount=came, arrives=arrives, stops=stops, left=n, by=by[1].id if by else None)
    return n


def hurt(s: State, i: int, n: int, cause: str, by: Optional[str] = None, fires: Optional[str] = None) -> None:
    """A workshop loses ``n`` to ``cause``, a card's name or "overtime". ``by``: the robot that got through to it; ``fires``: the
    one that does it from where it stands."""
    if n > 0:
        if 0 < s.seats[i].life <= n:
            s.cause = cause
        if s.log is not None and s.seats[i].life > 0:
            itself = fires if fires and card(cause).kind == CHASSIS else ""  # and no part or AI that has it fire
            key = i, cause, by or itself
            s.dealt = {**s.dealt, key: s.dealt.get(key, 0) + min(n, s.seats[i].life)}
        s.seats[i].life -= n
        note(s, "workshop", seat=SEATS[i], amount=n, by=by, cause=cause, fires=fires)


def did_most(s: State) -> Optional[tuple[str, str, int, int]]:
    """Who took most off the workshop that came down: a card's name or "overtime", the robot of that name that did most of it (""
    when it was none), how much all of that name did, and how many they were: a crowd of five had done 14, and the last page named
    one that did 8 (a critic, 2026-12-24). Of two names that did as much, the one that brought it down."""
    did: dict[str, list[tuple[int, str]]] = {}
    for (i, name, by), n in s.dealt.items():
        if s.winner == 1 - i:
            did.setdefault(name, []).append((n, by))
    if not did:
        return None
    all_of = {name: sum(n for n, _ in ones) for name, ones in did.items()}
    most = max(all_of, key=lambda name: (all_of[name], name == s.cause, name))
    return most, max(did[most])[1], all_of[most], len(did[most])


def repair(s: State, r: Robot, n: int = 99) -> int:
    """Take up to ``n`` damage off a robot, the outermost layer first."""
    done = 0
    for x in [*reversed(r.parts), r]:
        k = min(n - done, x.dmg)
        x.dmg -= k
        done += k
    if done:
        note(s, "repair", robot=r.id, amount=done)
    return done


def take_off(s: State, i: int, r: Robot, p: Piece) -> Piece:
    """Lift a part off a robot, from any layer. The caller says where it goes."""
    r.parts.remove(p)
    note(s, "off", robot=r.id, part=p.id)
    return fresh(p)


def _answer(s: State, i: int, moment: str, gone: Piece | Robot) -> None:
    """Tell a seat what is gone. What a workshop loses to that says so in the log (``answers``): the page shows it with the break."""
    at = len(s.log or ())
    fire(s, i, moment, gone=gone)
    for event in (s.log or ())[at:]:
        if event["what"] == "workshop":
            event["answers"] = gone.id


def settle(s: State) -> None:
    """Break what is broken, let what came off land, and see whether a workshop is down."""
    while True:
        broken = [(i, r) for i, r in robots(s) if r.body <= 0]
        off, s.off = s.off, []
        if not broken and not off:
            break
        for i, r in broken:
            s.seats[i].floor.remove(r)
            if r.id in s.sent:
                s.sent.remove(r.id)
            off += [(p, i, r, None) for p in r.parts]
            r.parts = []
            note(s, "breaks", robot=r.id, seat=SEATS[i])
            if r.card.kind != CHASSIS:  # a drone that stood alone is a part again
                off.append((Piece(r.id, r.card), i, r, None))
        for p, i, r, by in off:
            fn = p.card.on.get("comes_off")
            if fn:
                fn(s, i, r, p, by=by)
            if "keeps_parts" in r.card.on and p.id != r.id and p.card.keeps == "yard":
                to_hand(s, i, fresh(p))
            elif by is not None and flag_on(by[1], "takes_parts"):
                to_hand(s, by[0], fresh(p))
            elif p.card.keeps == "yard" and s.active != i and _read(s, i, "melts"):
                s.seats[i].bonus += 1
            elif p.card.keeps == "yard":
                to_yard(s, p)
            if p.id != r.id:
                for j in (0, 1):
                    _answer(s, j, "part_off", p)
        for i, r in broken:
            _answer(s, i, "ally_breaks", r)
    down = [i for i in (0, 1) if s.seats[i].life <= 0]
    if down and s.phase != "over":
        s.phase, s.asks = "over", []
        s.winner = None if len(down) == 2 else 1 - down[0]
        note(s, "over")


# ---------------------------------------------------------------- the fight
def _read(s: State, i: int, key: str) -> list[Any]:
    """What the cards of a seat say under ``key``."""
    return [c.on[key] for c, _, _ in sources(s, i) if key in c.on]


def _cards(r: Robot) -> list[Card]:
    return [r.card, *(p.card for p in r.parts)]


def resolve_fight(s: State) -> None:
    """Every pair hits at the same moment; what is left of an attack goes on into the workshop."""
    a, d = s.active, 1 - s.active
    pairs = []
    for x in s.sent:
        r = find(s, x)[1]
        b = find(s, s.blocks[x])[1] if x in s.blocks else None
        pairs.append((r, b, power(s, a, r), power(s, d, b) if b else 0, _cards(r)))
    cap = min(_read(s, d, "cap"), default=None)
    went = []
    for r, b, hit, back, cards in pairs:
        left = hit
        if b is not None:
            note(s, "clash", attacker=r.id, blocker=b.id, hit=hit, back=back)
            theirs = _cards(b)
            if b.parts and any("cuts" in c.on for c in cards):
                p = b.parts.pop()
                s.off.append((p, d, b, (a, r)))
                note(s, "off", robot=b.id, part=p.id)
            left = strike(s, d, b, hit, (a, r), needle=any(c.needle for c in cards))
            if r.parts and any("cuts" in c.on for c in theirs):
                p = r.parts.pop()
                s.off.append((p, a, r, (d, b)))
                note(s, "off", robot=r.id, part=p.id)
            strike(s, a, r, back, (d, b), needle=any(c.needle for c in theirs))
            for c in cards:
                if "clashes" in c.on:
                    c.on["clashes"](s, a, r, None, other=b)
            for c in theirs:
                if "clashes" in c.on:
                    c.on["clashes"](s, d, b, None, other=r)
        for c in cards:
            left *= c.on.get("doubles", 1)
        if cap is not None:
            left = min(left, cap)
        if left > 0:
            hurt(s, d, left, r.card.name, r.id)
            went.append((r, left, cards))
    for r, left, cards in went:
        for c in cards:
            if "through" in c.on:
                c.on["through"](s, a, r, None, n=left)
    s.sent, s.blocks, s.fought, s.phase = [], {}, True, "main"
    settle(s)
    for r, b, *_ in pairs:
        if b is not None and s.phase != "over" and has(s, r.id) != has(s, b.id):
            i, won = (a, r) if has(s, r.id) else (d, b)
            fire_on(s, i, won, "wins")


def water(m: Piece) -> int:
    """How many more attacks a machine lasts that hits those who attack."""
    return m.card.on["water"] - m.dmg


def _guard(s: State, m: Piece) -> None:
    """A machine of who is attacked hits each robot on its way there. That empties it a little each time."""
    a, d = s.active, 1 - s.active
    for x in s.sent:
        strike(s, a, find(s, x)[1], m.card.on["guards"])
        if s.log:
            s.log[-1]["machine"] = m.id
    m.dmg += 1
    settle(s)
    if water(m) <= 0 and s.phase != "over":
        s.seats[d].machines.remove(m)
        note(s, "dry", machine=m.id, seat=SEATS[d])


def _set_out(s: State) -> None:
    """The robots sent are on their way: what their attack sets off, and what falls off them or breaks before they are there."""
    a, d = s.active, 1 - s.active
    note(s, "attack", robots=list(s.sent))
    for x in s.sent:
        r = find(s, x)[1]
        if not flag(r, "vigil"):
            r.ready = False
    for x in list(s.sent):
        if has(s, x):
            fire_on(s, a, find(s, x)[1], "attacks")
    if s.off:
        settle(s)
    for m in [m for m in s.seats[d].machines if "guards" in m.card.on]:
        _guard(s, m)
    s.sent = [x for x in s.sent if has(s, x)]


def fight(s: State) -> None:
    d = 1 - s.active
    _set_out(s)
    if s.phase == "over":
        return
    if not s.sent:
        s.fought = True
        return
    if any(can_block(s, d, b, find(s, x)[1]) for x in s.sent for b in s.seats[d].floor):
        s.phase = "block"
    else:
        resolve_fight(s)


def why_no_target(s: State, i: int, c: Card) -> str:
    """Why a program finds nothing to be used on: what keeps it off, if it would find something otherwise. "There is no part to take" stood on a
    Garbage Collector while a Tungsten Carapace lay plainly on their robot (a new player, 2026-12-29)."""
    bare, by = clone(s), None
    for one in (x for r in bare.seats[1 - i].floor for x in (r, *r.parts)):
        if "sealed" in one.card.on:
            by, one.card = one.card.name, replace(one.card, on={k: v for k, v in one.card.on.items() if k != "sealed"})
    return f"{by} keeps your programs off" if by and c.needs(bare, i) else c.lacks


def not_on(i: int, c: Card, side: int, r: Robot) -> str:
    """Why a program is not used on this robot, by what its card says of itself: ``whose`` robot it is for, and what one ``without`` it lacks. Big Swing was held over the robot
    it should hit, and nothing said that the one that hits comes first (a new player, 2026-12-29)."""
    whose = c.on.get("whose")
    if whose == "yard":
        return "It goes on a part in the yard"
    if whose == "mine" and side != i:
        return c.on.get("first", "It goes on a robot of yours")
    if whose == "theirs" and side == i:
        return "It goes on a robot of theirs"
    by = next((one.card.name for one in (r, *r.parts) if "sealed" in one.card.on), None)
    if side != i and by:
        return f"{by} keeps your programs off"
    return c.on.get("without", "It does nothing there")


def forecast(s: State) -> State:
    """The attack under way, fought out in a copy with the blocks as they stand now. Its log says what happened."""
    c = clone(s)
    c.log = []
    if c.phase == "main" and c.sent:
        fight(c)
    if c.phase == "block":
        hold(c)
    return c


def hits_for(s: State) -> dict[str, int]:
    """How hard each robot in the attack under way hits when the pairs meet, with the blocks as they stand now. Who breaks on
    the way is not in it."""
    c = clone(s)
    if c.phase == "main":
        _set_out(c)
    _brace(c)
    a, d = c.active, 1 - c.active
    hits = {x: power(c, a, find(c, x)[1]) for x in c.sent}
    hits.update({b: power(c, d, find(c, b)[1]) for b in c.blocks.values()})
    return hits


def turn_ended(s: State, to_the_end: bool = False, surely: bool = False) -> State:
    """A copy in which the side whose turn it is does nothing more: its cards have done what they do at the end of it. ``to_the_end``:
    also where a workshop is down by then, for who asks by how much. ``surely``: without what a robot does at the end that can be
    exhausted for something else before ("14 or less" was told, a Mortar Lieutenant shot at a robot, and 15 were left: 2026-12-28)."""
    c = clone(s)
    if c.phase != "over" or to_the_end:
        c.asks = []
        for r in c.seats[c.active].floor if surely else ():
            r.ready = r.ready and not any(act.exhaust for card in _cards(r) for act in card.acts)
        fire(c, c.active, "end")
        settle(c)
    return c


def blow_back(s: State) -> State:
    """A copy in which every robot that stands on the other side now has attacked in its next turn, and what is ready here then
    stood in the way, the most body before the hardest hit. An attack under way is fought out first, as ``forecast`` does."""
    c = forecast(s) if s.sent else clone(s)
    d = 1 - c.active
    if c.phase == "over":
        return c
    c.asks, c.sent, c.blocks, c.fought, c.phase, c.active, c.log = [], [], {}, False, "main", d, None
    for _, r in robots(c):
        r.turn = 0
    for r in c.seats[d].floor:
        r.ready, r.fresh = not r.stuck, False
    return _all_attack(c)


def _all_attack(c: State) -> State:
    """In a copy: whoever may attack does, and what is ready across stands in the way, the most body before the hardest hit."""
    d, i = c.active, 1 - c.active
    c.sent = [r.id for r in c.seats[d].floor if why_no_attack(c, r) is None]
    if not c.sent:
        return c
    fight(c)
    if c.phase == "block":
        free = sorted((b for b in c.seats[i].floor), key=body, reverse=True)
        for r in sorted((find(c, x)[1] for x in c.sent), key=lambda r: power(c, d, r), reverse=True):
            b = next((b for b in free if can_block(c, i, b, r)), None)
            if b is not None:
                free.remove(b)
                c.blocks[r.id] = b.id
        hold(c)
    return c


def their_answer(s: State) -> State:
    """What the board foretells: a copy in which the turn has ended, the next one has begun and everybody over there has attacked in
    it, met as in ``blow_back``. By the rules' own turns, with all that fires between the two; what a card asks over there as the
    turn begins (Sentinel Crane) is answered so that the blow is the hardest. ``blow_back`` is what the bot weighs, thousands of
    times a turn, and leaves that out. As long as somebody can stand in the way of an attack it has not won, and the match goes on."""
    c = clone(s)
    if s.sent:
        fight(c)
        if c.phase == "block":
            c.seats[1 - s.active].life += 99 * WORKSHOP
            hold(c)
    if c.phase == "over":
        return c
    c.asks, c.sent, c.blocks, c.log = [], [], {}, None
    end_turn(c)
    if c.phase == "ending":
        c.asks = []
        _pass(c)
    d = c.active
    _unasked(c)
    while c.asks and c.phase != "over" and c.asks[0].seat == d:
        met: list[tuple[int, State]] = []
        for m in moves(c):
            t = clone(c)
            do(t, m)
            u = clone(t)
            u.asks = []
            met.append((_all_attack(u).seats[1 - d].life, t))
        c = min(met, key=lambda x: x[0])[1]
    if c.phase == "over":
        return c
    c.asks = []
    return _all_attack(c)


def wakes_new(s: State, i: int) -> Optional[Card]:
    """The card of a seat beside which a robot may attack the turn it is built, read off what it does as a plain one is built: while
    it stands nobody can say what the next turn over there leaves of the workshop here."""
    for n, (c, _, _) in enumerate(sources(s, i)):
        if "built" in c.on:
            t = clone(s)
            new = Robot("new", next(x for x in catalog().values() if x.kind == CHASSIS and not (x.quick or x.rooted or x.on)))
            t.seats[i].floor.append(new)
            _, r, p = sources(t, i)[n]
            c.on["built"](t, i, r, p, new=new)
            if why_no_attack(t, new) is None:
                return c
    return None


def struck_back(s: State) -> int:
    """What ``blow_back`` leaves of the workshop of the seat whose turn it is."""
    return max(0, blow_back(s).seats[s.active].life)


def _brace(s: State) -> None:
    for b in list(s.blocks.values()):
        fire_on(s, 1 - s.active, find(s, b)[1], "blocks")


def hold(s: State) -> None:
    """The defender is done: its robots stand where they were put."""
    _brace(s)
    resolve_fight(s)


# ---------------------------------------------------------------- turns
def compute_on(turn: int) -> int:
    """What a turn of the match gives: one more each turn of your own, and to the second seat one more in its first two."""
    return min(COMPUTE_CAP, COMPUTE_BASE + (turn - 1) // 2 + (turn in (2, 4)))


def overtime(turn: int) -> int:
    """What whoever starts this turn of the match loses to the clock."""
    return OVERTIME_STEP * ((turn - OVERTIME) // 2 + 1) if turn >= OVERTIME else 0


def start_turn(s: State) -> None:
    s.turn += 1
    s.active = (s.turn - 1) % 2
    s.fought, s.sent, s.blocks = False, [], {}
    i = s.active
    seat = s.seats[i]
    for _, r in robots(s):
        r.hits = 0
    s.kept = tuple([r.id for r in seat.floor if r.stuck])
    for r in seat.floor:
        r.ready, r.stuck = not r.stuck, False
        r.fresh = r.quick = r.used = False
        for p in r.parts:
            p.used = False
    for m in seat.machines:
        m.used = False
    seat.compute = compute_on(s.turn) + seat.bonus
    seat.bonus = 0
    note(s, "turn", seat=SEATS[i], turn=s.turn)
    if s.turn >= OVERTIME:
        hurt(s, i, overtime(s.turn), "overtime")
        settle(s)
    if s.phase == "over":
        return
    draw(s, i, max(1, HAND - len(seat.hand)))  # six parts and no robot drew nothing, and could do nothing any more (a critic, 2026-12-24)
    fire(s, i, "start")
    settle(s)


def end_turn(s: State) -> None:
    fire(s, s.active, "end")
    settle(s)
    if s.phase == "over":
        return
    if s.asks:  # the turn ends once they are answered
        s.phase = "ending"
        return
    _pass(s)


def _pass(s: State) -> None:
    for _, r in robots(s):
        r.turn = 0
    seat = s.seats[s.active]
    seat.programs = seat.built = seat.welded = 0  # what its cards cost is told in the other's turn too
    s.phase = "main"
    start_turn(s)


# ---------------------------------------------------------------- moves
Move = tuple


def to_move(s: State) -> Optional[tuple[int, str]]:
    """The seat that must choose and what it is asked: "mulligan", "main", "block" or "choice"."""
    if s.phase == "over":
        return None
    if s.asks:
        return s.asks[0].seat, "choice"
    return (1 - s.active, "block") if s.phase == "block" else (s.active, "mulligan" if s.phase == "mulligan" else "main")


def in_hand(s: State, i: int) -> list[tuple[str, Card]]:
    return [(x, s.names[x]) for x in s.seats[i].hand]


def weld_targets(s: State, i: int, c: Card) -> list[tuple[int, Robot]]:
    """The robots a part may be welded on: yours, or theirs when the card says so."""
    side = 1 - i if c.on.get("shuts") else i
    return [(side, r) for r in s.seats[side].floor if r.card.kind == CHASSIS and free_mounts(r) >= c.size]


def moves(s: State) -> list[Move]:
    """Everything the seat to move may do now."""
    who = to_move(s)
    if who is None:
        return []
    i, kind = who
    seat = s.seats[i]
    if kind == "choice":
        q = s.asks[0]
        return [("pick", o) for o, _ in ASKS[q.key].options(s, q)]
    if kind == "mulligan":
        return [("back under", x) for x in seat.hand] + [("keep",)]
    if kind == "block":
        out: list[Move] = []
        free = [b for b in seat.floor if b.id not in s.blocks.values()]
        for x in s.sent:
            if x in s.blocks:
                continue
            a = find(s, x)[1]
            out += [("block", b.id, x) for b in free if can_block(s, i, b, a)]
        return out + [("hold",)]
    out = []
    cuts = _cuts(s, i)
    for x, c in in_hand(s, i):
        if c.kind == CHASSIS or c.drone:
            if price(s, i, c, alone=True, cuts=cuts) <= seat.compute:
                out.append(("build", x))
        if c.kind in PARTS:
            out += [("weld", x, r.id) for side, r in weld_targets(s, i, c) if price(s, i, c, r, cuts=cuts) <= seat.compute]
        elif c.kind == PROGRAM and price(s, i, c, cuts=cuts) <= seat.compute:
            out += [("run", x)] if c.needs is None else [("run", x, t) for t in c.needs(s, i)]
        elif c.kind == MACHINE and price(s, i, c, cuts=cuts) <= seat.compute:
            out.append(("set up", x))
    for p in s.yard:
        out += [("yard", p.id, r.id) for side, r in weld_targets(s, i, p.card)
                if price(s, i, p.card, r, yard=True, cuts=cuts) <= seat.compute]
    for r in seat.floor:
        out += [("down", p.id) for p in r.parts if p.card.drone and not p.used]
        if r.card.kind != CHASSIS and r.ready and not r.used:
            out += [("climb", r.id, o.id) for o in seat.floor if o.card.kind == CHASSIS and free_mounts(o) >= r.card.size]
    for c, on, piece in sources(s, i):
        for k, act in enumerate(c.acts):
            if _act_refused(s, i, on, piece, act) is None:
                src = piece.id if piece is not None else on.id
                out += [("act", src, str(k))] if act.targets is None else [
                    ("act", src, str(k), t) for t in act.targets(s, i, on, piece)]
    if not s.fought:
        out += [("send", r.id) for r in seat.floor if r.id not in s.sent and why_no_attack(s, r) is None]
    out += [("back", x) for x in s.sent]
    out.append(("fight",) if s.sent else ("end",))
    return out


def _act_refused(s: State, i: int, r: Optional[Robot], p: Optional[Piece], act: Act) -> Optional[str]:
    if (p if p is not None else r).used:
        return "Done this turn"
    if act.exhaust and (r is None or not r.ready):
        return "Its robot is exhausted"
    if act.exhaust and r.id in s.sent:
        return "It is sent to attack"
    if act.cost > s.seats[i].compute:
        return f"Costs {act.cost}, you have {s.seats[i].compute}"
    if act.targets is not None and not act.targets(s, i, r, p):
        return str(act.lacks(s, i, r, p))
    return None


def refused(s: State) -> list[tuple[Move, str]]:
    """What the seat to move has but cannot use now, and why."""
    who = to_move(s)
    if who is None or who[1] not in ("main", "block"):
        return []
    i = who[0]
    seat = s.seats[i]
    out: list[tuple[Move, str]] = []
    if who[1] == "block":
        for b in seat.floor:
            if b.id in s.blocks.values():
                continue
            why = why_no_block(b)
            if why:
                out.append((("block", b.id), why))
                continue
            for x in s.sent:
                if x in s.blocks:  # one in the way of each: a second one was pulled there and went back without a word (a new player, 2026-12-29)
                    out.append((("block", b.id, x), f"{named(s, s.blocks[x], i)} already stands in its way"))
                elif by := dodges(s, b, find(s, x)[1]):
                    out.append((("block", b.id, x), by.text.rstrip(".")))
        return out

    def dear(n: int) -> Optional[str]:
        return _dear(seat, n)

    for x, c in in_hand(s, i):
        if c.kind == CHASSIS or c.drone or c.kind == MACHINE:
            if dear(price(s, i, c, alone=True)):
                out.append((("set up" if c.kind == MACHINE else "build", x), dear(price(s, i, c, alone=True))))
        if c.kind in PARTS:
            on = weld_targets(s, i, c)
            cheap = [r for _, r in on if price(s, i, c, r) <= seat.compute]
            if not on:
                out.append((("weld", x), "No robot of theirs has a free mount" if c.on.get("shuts") else
                            "No robot of yours has a free mount" if seat.floor else "You have no robot"))
            elif not cheap:
                out.append((("weld", x), dear(min(price(s, i, c, r) for _, r in on))))
        elif c.kind == PROGRAM:
            why = dear(price(s, i, c)) or (None if c.needs is None or c.needs(s, i) else why_no_target(s, i, c))
            if why:
                out.append((("run", x), why))
            elif c.needs is not None:
                out += [(("run", x, r.id), not_on(i, c, j, r)) for j, r in robots(s) if not {r.id, *(p.id for p in r.parts)} & set(c.needs(s, i))]
    for p in s.yard:
        on = weld_targets(s, i, p.card)
        if not on:
            out.append((("yard", p.id), "No robot has a free mount for it"))
        elif all(price(s, i, p.card, r, yard=True) > seat.compute for _, r in on):
            out.append((("yard", p.id), dear(price(s, i, p.card, on[0][1], yard=True))))
    for c, on_robot, piece in sources(s, i):
        for k, act in enumerate(c.acts):
            why = _act_refused(s, i, on_robot, piece, act)
            if why:
                out.append((("act", piece.id if piece is not None else on_robot.id, str(k)), why))
    for r in seat.floor:
        why = "You have attacked this turn" if s.fought else why_no_attack(s, r)
        if why and r.id not in s.sent:
            out.append((("send", r.id), why))
    if s.sent:
        out.append((("end",), "Attack first, or call them back"))
    return out + _refused_on(s, i)


def _refused_on(s: State, i: int) -> list[tuple[Move, str]]:
    """The robots that a part which can be taken up cannot go on, and why: held over one, it fell back without a word
    (a critic, 2026-12-24)."""
    seat, up = s.seats[i], {m[1] for m in moves(s) if len(m) > 1}
    parts = [("weld", x, c) for x, c in in_hand(s, i) if c.kind in PARTS] + [("yard", p.id, p.card) for p in s.yard]
    out: list[tuple[Move, str]] = []
    for kind, x, c in parts:
        if x in up:
            on = s.seats[1 - i if c.on.get("shuts") else i].floor
            out += [((kind, x, r.id), why) for r in on
                    if (why := _no_room(r, c) or _dear(seat, price(s, i, c, r, yard=kind == "yard")))]
    out += [(("climb", d.id, r.id), why) for d in seat.floor if d.card.kind != CHASSIS and d.ready and not d.used and d.id in up
            for r in seat.floor if r is not d and (why := _no_room(r, d.card))]
    # Pulled at right after it had been welded on, a drone stayed where it was, and not a word was given (two new players, 2026-12-29).
    return out + [(("down", p.id), "It came onto this robot this turn, and stays until your next one") for r in seat.floor for p in r.parts if p.card.drone and p.used]


def _no_room(r: Robot, c: Card) -> Optional[str]:
    if r.card.kind != CHASSIS:
        return "Nothing can be welded on a drone"
    free = free_mounts(r)
    if free >= c.size:
        return None
    return f"It takes {c.size} mounts, and {free} is free" if free > 0 else "No mount free"


def _dear(seat: Seat, n: int) -> Optional[str]:
    return f"Costs {n}, you have {seat.compute}" if n > seat.compute else None


def do(s: State, m: Move) -> None:
    """Make a move of ``moves``. Nothing is checked here: the port asks ``moves`` first."""
    i = to_move(s)[0]
    seat, kind, had = s.seats[i], m[0], s.seats[i].compute
    s.paid = None
    if kind in ("build", "set up", "run", "weld"):
        x = m[1]
        c = s.names[x]
        r = find(s, m[2])[1] if kind == "weld" else None
        seat.compute -= price(s, i, c, r, alone=kind == "build")
        s.paid = x, had - seat.compute
        seat.hand.remove(x)
        seat.known -= {x}
        if kind == "build":
            build(s, i, c, x)
        elif kind == "weld":
            weld(s, i, r, Piece(x, c))
        elif kind == "set up":
            seat.machines.append(Piece(x, c))
            note(s, "set up", card=x)
            now = c.on.get("set up")
            if now:
                now(s, i, None, seat.machines[-1])
        else:
            run(s, i, x, m[2] if len(m) > 2 else None)
    elif kind == "yard":
        p = next(p for p in s.yard if p.id == m[1])
        r = find(s, m[2])[1]
        seat.compute -= price(s, i, p.card, r, yard=True)
        s.paid = p.id, had - seat.compute
        s.yard.remove(p)
        weld(s, i, r, p)
    elif kind == "climb":
        rider, r = find(s, m[1])[1], find(s, m[2])[1]
        seat.floor.remove(rider)
        if rider.id in s.sent:
            s.sent.remove(rider.id)
        weld(s, i, r, Piece(rider.id, rider.card))
        r.parts[-1].dmg, r.parts[-1].used = rider.dmg, True
    elif kind == "down":
        holder, drone = _holder(s, i, m[1])
        lift(s, i, holder, drone)
        alone = Robot(drone.id, drone.card)
        alone.dmg, alone.plus, alone.extra, alone.fresh, alone.used = drone.dmg, drone.plus, drone.extra, False, True
        seat.floor.append(alone)
    elif kind == "act":
        holder, piece = _holder(s, i, m[1])
        c = piece.card if piece is not None else holder.card
        act = c.acts[int(m[2])]
        seat.compute -= act.cost + (act.price(s, i, m[3]) if act.price else 0)
        (piece if piece is not None else holder).used = True
        if act.exhaust:
            holder.ready = False
        note(s, "act", card=m[1])
        act.do(s, i, holder, piece, m[3] if len(m) > 3 else None)
    elif kind == "send":
        s.sent.append(m[1])
    elif kind == "back":
        s.sent.remove(m[1])
    elif kind == "fight":
        fight(s)
    elif kind == "block":
        s.blocks[m[2]] = m[1]
    elif kind == "hold":
        hold(s)
    elif kind == "back under":
        seat.hand.remove(m[1])
        seat.lib.insert(0, m[1])
    elif kind == "keep":
        draw(s, i, HAND - len(seat.hand))
        if i == 0:
            s.active = 1
        else:
            s.phase = "main"
            start_turn(s)
    elif kind == "pick":
        q = s.asks.pop(0)
        ASKS[q.key].do(s, q, m[1])
    elif kind == "end":
        end_turn(s)
    else:
        raise ValueError(m)
    settle(s)
    _unasked(s)
    if s.phase == "ending" and not s.asks:
        _pass(s)
        _unasked(s)


def _unasked(s: State) -> None:
    """Drop the questions that have no answer any more."""
    while s.asks and not ASKS[s.asks[0].key].options(s, s.asks[0]):
        s.asks.pop(0)


def _holder(s: State, i: int, x: str) -> tuple[Optional[Robot], Optional[Piece]]:
    for c, r, p in sources(s, i):
        if (p.id if p is not None else r.id if r is not None else None) == x:
            return r, p
    raise KeyError(x)


def run(s: State, i: int, x: str, target: Optional[str], old: bool = False) -> None:
    """Run a program: what it does, then what running one sets off. ``old``: one that was run before."""
    seat, c = s.seats[i], s.names[x]
    seat.programs += 1
    note(s, "run", card=x, target=target)
    again = seat.programs == 1 and any("twice" in src.on for src, _, _ in sources(s, i))
    c.on["run"](s, i, target)
    settle(s)
    if again and s.phase != "over" and (target is None or target in (c.needs(s, i) if c.needs else ())):
        note(s, "run", card=x, target=target)
        c.on["run"](s, i, target)
        settle(s)
    if not old:
        seat.spent.append(x)
    if s.phase != "over":
        fire(s, i, "program", card=c)


# ---------------------------------------------------------------- words
def name_of(s: State, r: Robot) -> str:
    """The robot's name; with a number when its side has two of them."""
    for i in (0, 1):
        same = [o.id for o in s.seats[i].floor if o.card is r.card]
        if r.id in same:
            return r.card.name if len(same) == 1 else f"{r.card.name} {same.index(r.id) + 1}"
    return r.card.name


def _numbered(p: Piece, among: list[Piece]) -> str:
    same = [o.id for o in among if o.card is p.card]
    return p.card.name if len(same) == 1 else f"{p.card.name} {same.index(p.id) + 1}"


def named(s: State, x: str, seat: Optional[int] = None) -> str:
    """Any id in words. ``seat``: who is speaking, so a robot on the other side is "their"."""
    for i, r in robots(s):
        whose = "their " if seat is not None and i != seat else ""
        if r.id == x:
            return whose + name_of(s, r)
        for p in r.parts:
            if p.id == x:
                return f"{_numbered(p, r.parts)} on {whose}{name_of(s, r)}"
    for among in (s.yard, s.seats[0].machines, s.seats[1].machines):
        for p in among:
            if p.id == x:
                return _numbered(p, among)
    return s.names[x].name


def _copy(s: State, i: int, x: str) -> str:
    """A card in hand by name; the second of two alike says so."""
    c = s.names[x]
    same = [o for o in s.seats[i].hand if s.names[o] is c]
    k = same.index(x) if x in same else 0
    return c.name if k == 0 else f"{c.name} (copy {k + 1})"


def label(s: State, m: Move) -> str:
    """The move in words that stand alone."""
    i = to_move(s)[0]
    kind = m[0]
    if kind == "build":
        c = s.names[m[1]]
        return f"Build {_copy(s, i, m[1])}{' alone' if c.drone else ''} for {price(s, i, c, alone=True)}"
    if kind == "set up":
        return f"Set up {_copy(s, i, m[1])} for {price(s, i, s.names[m[1]])}"
    if kind == "run":
        on = f" on {named(s, m[2], i)}" if len(m) > 2 else ""
        return f"Run {_copy(s, i, m[1])}{on} for {price(s, i, s.names[m[1]])}"
    if kind == "weld":
        c = s.names[m[1]]
        if len(m) < 3:
            return f"Weld {_copy(s, i, m[1])}"
        return f"Weld {_copy(s, i, m[1])} on {named(s, m[2], i)} for {price(s, i, c, find(s, m[2])[1])}"
    if kind == "yard":
        p = next(p for p in s.yard if p.id == m[1])
        if len(m) < 3:
            return f"Weld {named(s, p.id)} from the yard"
        cost = price(s, i, p.card, find(s, m[2])[1], yard=True)
        return f"Weld {named(s, p.id)} from the yard on {named(s, m[2], i)} for {cost}"
    if kind == "climb":
        return f"{named(s, m[1])} climbs onto {named(s, m[2])}"
    if kind == "down":
        holder, drone = _holder(s, i, m[1])
        return f"{_numbered(drone, holder.parts)} climbs down from {name_of(s, holder)}"
    if kind == "act":
        holder, piece = _holder(s, i, m[1])
        c = piece.card if piece is not None else holder.card
        act = c.acts[int(m[2])]
        cost = act.cost + (act.price(s, i, m[3]) if act.price and len(m) > 3 else 0)
        price_ = f" for {cost}" if cost or act.price else ""
        on = f": {named(s, m[3], i)}" if len(m) > 3 else ""
        return f"{named(s, m[1])}: {act.words}{on}{price_}"
    if kind == "send":
        return f"Send {named(s, m[1])} to attack"
    if kind == "back":
        return f"Call {named(s, m[1])} back"
    if kind == "fight":
        return "Attack with " + " and ".join(named(s, x) for x in s.sent)
    if kind == "block":
        return f"Block their {named(s, m[2])} with {named(s, m[1])}" if len(m) > 2 else f"Block with {named(s, m[1])}"
    if kind == "hold":
        return "Fight it out with these blocks" if s.blocks else "Block nothing"
    if kind == "back under":
        return f"Put {_copy(s, i, m[1])} back under the deck"
    if kind == "keep":
        n = HAND - len(s.seats[i].hand)
        return f"Keep the rest and draw {n}" if n else "Keep this hand"
    if kind == "pick":
        q = s.asks[0]
        return dict(ASKS[q.key].options(s, q))[m[1]]
    return "End the turn"
