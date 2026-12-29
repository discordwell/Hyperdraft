"""Kindling: small creatures that become what they are fed.

The rules
=========
Two sides, each with a deck of forty cards, six candles, one creature in front and up to four on the bench.

A turn: draw two cards (the first turn of the match draws one). Then, in any order and as often as the cards allow:

- **lay** a small creature from the hand onto the bench;
- **feed**, once a turn: a card from the hand, or a ghost of either side, to one of your creatures. The card is used up
  and leaves its light. A ghost leaves one light for each size it had, and its haunt stays with whoever ate it;
- **grow** a creature that holds the lights a larger form asks for, not in the turn it came and once a turn. The forms are
  never in the deck: whatever its lights allow, it can become. Damage and lights stay;
- play **charms**, set a **place** (one lies there for both sides), use a power that says "once a turn";
- **step back**, once a turn: the front changes places with one on the bench and leaves a light for each size above small;
- **attack** with the front. An attack asks for a number of lights (a small creature's for none) and does not use them up. It ends the turn. The side
  that begins cannot attack in its first turn.

A creature with no health left falls: one, two or three of its side's candles go out, for a small, grown or vast one, its
ghost stays on the table, and its owner draws a card. The owner then says who comes to the front. With nobody in front, an
attack puts out one candle. Whose deck is empty at the start of their turn loses a candle. No candle left: lost.

Everything a card does is data (``Do``, ``Attack``, ``Power``), read here and put into words by
``src/cards/kindling/words.py``, so that a card's text and what it does cannot differ. A state is copied with ``copy()``;
nothing in it is random but what its own ``seed`` gives.
"""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from functools import lru_cache
from typing import Any, Iterable, Optional, Union

LIGHTS = ("ember", "rain", "leaf", "sun", "moon")
ANY = "any"
SIZES = {1: "small", 2: "grown", 3: "vast"}
CANDLES, BENCH, HAND, DRAW = 6, 4, 5, 2
KIN, CHARM, PLACE = "kin", "charm", "place"


# ── Cards as data ────────────────────────────────────────────────────────────
@dataclass(frozen=True)
class Per:
    """``base`` and ``k`` more for each of ``what`` (see ``count``)."""

    k: int
    what: str
    base: int = 0


Amount = Union[int, Per]
ALL = 99  # so much heals everything, or fells whatever it hits
MIRROR = Per(1, "mirror")  # an attack as hard as the hardest of theirs could hit


@dataclass(frozen=True)
class Do:
    """One thing that happens. ``who`` says to whom (see ``_whom``); ``when`` is a condition (see ``holds``)."""

    op: str
    n: Amount = 0
    who: str = "self"
    light: str = ""
    when: str = ""


@dataclass(frozen=True)
class Attack:
    name: str
    cost: int
    hit: Amount
    does: tuple[Do, ...] = ()
    aim: str = ""  # what the player picks besides the front: see ``AIMS``
    times: int = 1


@dataclass(frozen=True)
class Power:
    """``when`` it happens, or "once" (the player may, once a turn), or "always" with ``does`` naming what holds."""

    when: str
    does: tuple[Do, ...]
    aim: tuple[str, ...] = ()


@dataclass(frozen=True, eq=False)
class Card:
    id: str
    name: str
    kind: str
    lights: tuple[str, ...]  # what it leaves when it is fed
    art: str = ""
    line: str = ""
    # a creature
    size: int = 0
    health: int = 0
    needs: tuple[str, ...] = ()
    after: tuple[str, ...] = ()  # the forms it grows from
    attacks: tuple[Attack, ...] = ()
    haunt: str = ""
    family: str = ""
    # a creature's powers, a charm's effects, what holds while a place lies there
    powers: tuple[Power, ...] = ()
    does: tuple[Do, ...] = ()
    aim: tuple[str, ...] = ()

    @property
    def ghost_lights(self) -> tuple[str, ...]:
        """One light for each size it had, in its own colours."""
        own = tuple(x for x in self.needs if x != ANY) or self.lights
        return (own * 3)[:self.size]


@dataclass(frozen=True)
class Haunt:
    """What a ghost leaves with the creature that ate it."""

    id: str
    name: str
    powers: tuple[Power, ...]


@dataclass(frozen=True)
class Book:
    """Every card and haunt of the game, and what each form can become."""

    cards: dict[str, Card]
    haunts: dict[str, Haunt]
    grows: dict[str, tuple[Card, ...]] = field(default_factory=dict)

    def __post_init__(self) -> None:
        for card in self.cards.values():
            for before in card.after:
                self.grows[before] = self.grows.get(before, ()) + (card,)


# ── The state ────────────────────────────────────────────────────────────────
class Being:
    """A creature in play. ``id`` is the id of the card it was laid as; ``seed`` that card."""

    __slots__ = ("id", "seed", "past", "form", "hurt", "lights", "gifts", "came", "grew", "stood", "burn", "asleep", "stuck",
                 "guard", "rage", "used")

    def __init__(self, id: str, form: Card, came: int):
        self.id, self.seed, self.form, self.came = id, form, form, came
        self.past: tuple[Card, ...] = ()  # the forms it has been
        self.hurt = self.burn = self.guard = self.rage = 0
        self.lights: tuple[str, ...] = ()
        self.gifts: tuple[str, ...] = ()
        self.grew = self.stood = -1
        self.asleep = self.stuck = False
        self.used: tuple[int, ...] = ()

    def copy(self) -> "Being":
        b = Being(self.id, self.form, self.came)
        (b.seed, b.past, b.hurt, b.lights, b.gifts, b.grew, b.stood, b.burn, b.asleep, b.stuck, b.guard, b.rage, b.used) = (
            self.seed, self.past, self.hurt, self.lights, self.gifts, self.grew, self.stood, self.burn, self.asleep,
            self.stuck, self.guard, self.rage, self.used)
        return b


Held = tuple[str, Card]
Ghost = tuple[str, Card, Card]  # id, the form that fell, the small one it was


class Side:
    __slots__ = ("hand", "deck", "pile", "candles", "front", "bench", "ghosts", "fed", "feeds", "stepped", "charms",
                 "fell", "estate")

    def __init__(self) -> None:
        self.hand: list[Held] = []
        self.deck: list[Held] = []  # the last one is the next drawn
        self.pile: list[Held] = []
        self.candles = CANDLES
        self.front: Optional[Being] = None
        self.bench: list[Being] = []
        self.ghosts: list[Ghost] = []
        self.fed = self.charms = 0
        self.feeds = 1
        self.stepped = False
        self.fell = -9  # the turn one of its creatures last fell
        self.estate: tuple[str, ...] = ()  # lights waiting for whoever comes to the front

    def copy(self) -> "Side":
        s = Side.__new__(Side)
        s.hand, s.deck, s.pile, s.ghosts = self.hand[:], self.deck[:], self.pile[:], self.ghosts[:]
        s.candles, s.fed, s.feeds, s.stepped, s.charms = self.candles, self.fed, self.feeds, self.stepped, self.charms
        s.fell, s.estate = self.fell, self.estate
        s.front = self.front.copy() if self.front is not None else None
        s.bench = [b.copy() for b in self.bench]
        return s

    def beings(self) -> list[Being]:
        return [self.front, *self.bench] if self.front is not None else list(self.bench)


class State:
    """``ending`` is 1 once the turn's last act is done and 2 when its burns have burned too."""

    __slots__ = ("book", "sides", "turn", "active", "phase", "ending", "looking", "place", "seed", "winner", "cause",
                 "events")
    book: Book
    sides: list[Side]
    turn: int
    active: int
    phase: str
    ending: int
    looking: tuple[Held, ...]
    place: Optional[tuple[str, Card, int]]  # its id, the card, who laid it
    seed: int
    winner: Optional[int]
    cause: str
    events: Optional[list[dict[str, Any]]]

    def copy(self) -> "State":
        s = State.__new__(State)
        s.book, s.sides = self.book, [self.sides[0].copy(), self.sides[1].copy()]
        s.turn, s.active, s.phase, s.ending, s.looking = self.turn, self.active, self.phase, self.ending, self.looking
        s.place, s.seed, s.winner, s.cause, s.events = self.place, self.seed, self.winner, self.cause, None
        return s

    def tell(self, kind: str, **facts: Any) -> None:
        if self.events is not None:
            self.events.append({"kind": kind, **facts})

    def find(self, id: str) -> tuple[int, Being]:
        for i, side in enumerate(self.sides):
            for b in side.beings():
                if b.id == id:
                    return i, b
        raise KeyError(id)


@dataclass(frozen=True)
class Move:
    """What a side can do. ``targets`` are ids in the order the card asks for them; ``form`` the form grown into."""

    kind: str  # open, promote, take, lay, feed, grow, play, power, step, attack, end
    source: str = ""
    targets: tuple[str, ...] = ()
    form: str = ""
    n: int = 0  # which attack or power
    light: str = ""


def new_state(book: Book, decks: tuple[Iterable[str], Iterable[str]], seed: int) -> State:
    """A match dealt. A card's id is drawn by lot: everybody knows the lists, and a hidden card's move names its id."""
    st, rng, lot = State(), random.Random(seed), random.Random(f"ids {seed}")
    st.book, st.sides, st.turn, st.active = book, [Side(), Side()], 1, 0
    st.phase, st.ending, st.looking, st.place = "open", 0, (), None
    st.winner, st.cause, st.events = None, "", None
    for i, deck in enumerate(decks):
        deck = list(deck)
        numbers = lot.sample(range(1, len(deck) + 1), len(deck))
        side, cards = st.sides[i], [(f"{'ab'[i]}{n}", book.cards[c]) for n, c in zip(numbers, deck)]
        while True:
            rng.shuffle(cards)
            if sum(c.kind == KIN for _, c in cards[-HAND:]) >= 2:
                break
        side.deck = cards
        side.hand = [side.deck.pop() for _ in range(HAND)]
    st.seed = rng.getrandbits(32)
    return st


# ── What holds ───────────────────────────────────────────────────────────────
class Traits:
    """A form's powers and those of what it ate, by when they happen."""

    __slots__ = ("always", "on", "once")

    def __init__(self, powers: Iterable[Power]):
        self.always: dict[str, int] = {}
        self.on: dict[str, list[Power]] = {}
        self.once: list[Power] = []
        for p in powers:
            if p.when == "always":
                for d in p.does:
                    self.always[d.op] = self.always.get(d.op, 0) + (d.n if isinstance(d.n, int) and d.n else 1)
            elif p.when == "once":
                self.once.append(p)
            else:
                self.on.setdefault(p.when, []).append(p)


_traits: dict[tuple[Card, tuple[str, ...]], Traits] = {}


def traits(st: State, b: Being) -> Traits:
    key = (b.form, b.gifts)
    found = _traits.get(key)
    if found is None:
        haunts = st.book.haunts
        found = _traits[key] = Traits([*b.form.powers, *(p for g in b.gifts for p in haunts[g].powers)])
        assert not any(p.when == "always" and p.does[0].op == "health" for p in b.form.powers)  # printed in its health
        assert not any(d.op in AURAS for g in b.gifts for p in haunts[g].powers for d in p.does)  # ``aura`` asks the form alone
    return found


def own(st: State, b: Being, what: str) -> int:
    return traits(st, b).always.get(what, 0)


#: what a creature gives to all of its side, or takes from the other
AURAS = frozenset(("all claws", "all claws when new", "small claws", "all hide", "all free step", "hold foes", "no free blow", "feeds", "ghost light"))
_auras: dict[Card, dict[str, int]] = {}


def aura(st: State, side: int, what: str) -> int:
    """What a side's creatures and the place give all of that side."""
    n = 0
    for b in st.sides[side].beings():
        found = _auras.get(b.form)
        if found is None:
            held = Traits(b.form.powers).always
            found = _auras[b.form] = {name: k for name, k in held.items() if name in AURAS}
        if found:
            n += found.get(what, 0)
    if st.place is not None:
        n += _placed(st.place[1]).get(what, 0)
    return n


@lru_cache(maxsize=None)
def _placed(card: Card) -> dict[str, int]:
    return Traits(card.powers).always


def health(st: State, b: Being) -> int:
    return b.form.health + (own(st, b, "health") if b.gifts else 0)


def left(st: State, b: Being) -> int:
    return max(0, health(st, b) - b.hurt)


def count(st: State, side: int, b: Optional[Being], what: str) -> int:
    me, foe = st.sides[side], st.sides[1 - side]
    if what in LIGHTS:
        return b.lights.count(what)
    if what == "lights":
        return len(b.lights)
    if what == "kinds":
        return len(set(b.lights))
    if what == "hurt":
        return b.hurt
    if what == "haunts":
        return len(b.gifts)
    if what == "fed":
        return me.fed
    if what == "bench":
        return len(me.bench)
    if what == "ghosts":
        return len(me.ghosts)
    if what == "all ghosts":
        return len(me.ghosts) + len(foe.ghosts)
    if what == "hand":
        return len(me.hand)
    if what == "small":
        return sum(x.form.size == 1 for x in me.beings() if x is not b)
    if what == "foe size":
        return foe.front.form.size if foe.front else 0
    if what == "foe out":
        return CANDLES - foe.candles
    if what == "out":
        return CANDLES - me.candles
    if what == "biggest":
        return max((x.form.size for x in me.beings()), default=0)
    raise ValueError(what)


def amount(st: State, side: int, b: Optional[Being], n: Amount) -> int:
    return n if isinstance(n, int) else n.base + n.k * count(st, side, b, n.what)


def holds(st: State, side: int, b: Optional[Being], when: str) -> bool:
    if not when:
        return True
    foe = st.sides[1 - side].front
    if when == "foe hurt":
        return foe is not None and foe.hurt > 0
    if when == "foe bigger":
        return foe is not None and b is not None and foe.form.size > b.form.size
    if when == "just came":
        return b is not None and b.stood == st.turn
    if when == "one fell":
        return st.sides[side].fell >= st.turn - 1
    if when == "bench":
        return b is not st.sides[side].front
    if when == "unlit":
        return b is not None and not b.lights and b is not st.sides[side].front
    if when == "front":
        return b is st.sides[side].front
    raise ValueError(when)


def force(st: State, side: int, b: Being, a: Attack, on: Optional[Being] = None) -> int:
    """What one blow of this attack takes from ``on`` (the enemy in front if none is named)."""
    on = on or st.sides[1 - side].front
    n = mirrored(st, side) if a.hit == MIRROR else amount(st, side, b, a.hit)
    for d in a.does:
        if d.op == "harder" and holds(st, side, b, d.when):
            if d.n == ALL and on is not None:
                return left(st, on)
            n += amount(st, side, b, d.n)
    if n <= 0:
        return 0
    n += added(st, side, b)
    if on is not None:
        n -= spared(st, 1 - side, on)
    return max(n, 0)


def added(st: State, side: int, b: Being) -> int:
    """So much more each attack of ``b``'s does to everybody it hurts, whatever the attack picks them with."""
    n = own(st, b, "claws") + aura(st, side, "all claws") + b.rage
    if b.form.size == 1:
        n += aura(st, side, "small claws")
    if b.hurt:
        n += own(st, b, "claws when hurt")
    if b.stood == st.turn:
        n += own(st, b, "claws when new") + aura(st, side, "all claws when new")
    return n


def spared(st: State, side: int, b: Being) -> int:
    """So much less each attack does to ``b`` of ``side``, wherever it stands and whatever the attack picks it with."""
    return own(st, b, "hide") + aura(st, side, "all hide") + b.guard


def blows(st: State, side: int, b: Being, a: Attack) -> tuple[int, ...]:
    """What each blow of this attack takes from the enemy in front, one after the other: its sting and what ``b`` drinks come between them."""
    foe = st.sides[1 - side].front
    if a.times == 1 or foe is None:
        return (force(st, side, b, a),) * a.times
    out: tuple[int, ...] = ()
    b, on = b.copy(), foe.copy()
    for _ in range(a.times):
        dealt = force(st, side, b, a, on)
        out += (dealt,)
        on.hurt += dealt
        b.hurt = max(0, b.hurt - (own(st, b, "drink") if dealt else 0)) + own(st, on, "sting")
    return out


def strikes(st: State, side: int, a: Attack) -> bool:
    """Whether this attack of the front would do anything but take the turn, and lights of its own: a candle, a wound, or what else it says."""
    b, foe = st.sides[side].front, st.sides[1 - side].front
    return foe is None or any(blows(st, side, b, a)) or any(d.op != "harder" and (d.op, d.who) != ("unlight", "self") for d in a.does)


def mirrored(st: State, side: int) -> int:
    """The hardest any of theirs could hit, whatever lights it holds, wherever it stands."""
    return max((amount(st, 1 - side, b, a.hit) * a.times for b in st.sides[1 - side].beings() for a in b.form.attacks if a.hit != MIRROR),
               default=0)


def cost(st: State, side: int, a: Attack) -> int:
    """How many lights this attack asks for now."""
    return a.cost or aura(st, side, "no free blow")


def step_cost(st: State, side: int) -> int:
    """Lights the front leaves behind when it steps back."""
    b = st.sides[side].front
    if own(st, b, "free step") or aura(st, side, "all free step"):
        return 0
    return b.form.size - 1


def feeds(st: State, side: int) -> int:
    """How many cards a side may still feed this turn."""
    s = st.sides[side]
    return s.feeds + aura(st, side, "feeds") - s.fed


def fits(lights: tuple[str, ...], needs: tuple[str, ...]) -> bool:
    if len(lights) < len(needs):
        return False
    for x in LIGHTS:
        n = needs.count(x)
        if n and lights.count(x) < n:
            return False
    return True


@lru_cache(maxsize=1 << 16)
def missing(lights: tuple[str, ...], needs: tuple[str, ...]) -> int:
    """How many more lights at the least, of the right colours, until ``needs`` are met."""
    lacking = sum(max(0, needs.count(x) - lights.count(x)) for x in LIGHTS)
    return max(lacking, len(needs) - len(lights))


def lacking(lights: tuple[str, ...], needs: tuple[str, ...]) -> tuple[str, ...]:
    """The lights ``missing`` counts, by name; ``any`` where the colour does not matter."""
    named = tuple(x for x in LIGHTS for _ in range(needs.count(x) - lights.count(x)))
    return named + (ANY,) * (len(needs) - len(lights) - len(named))


def forms(st: State, b: Being) -> tuple[Card, ...]:
    """What it could become, lights or not."""
    return st.book.grows.get(b.form.id, ())


def why_not_grow(st: State, b: Being, form: Card) -> str:
    if b.came == st.turn:
        return "It came this turn"
    if b.grew == st.turn:
        return "It has grown this turn"
    return "" if fits(b.lights, form.needs) else "It does not hold these lights"


def grown(st: State, side: int, b: Being, form: Card) -> tuple[State, Being]:
    """This creature as it would stand there had it just become ``form``, holding what lights it lacks for that now; and the position then, a copy."""
    then = st.copy()
    x = next(y for y in then.sides[side].beings() if y.id == b.id)
    x.lights += tuple(LIGHTS[0] if light == ANY else light for light in lacking(x.lights, form.needs))
    _grow(then, side, x, form)
    return then, x


# ── Whose move, and which ────────────────────────────────────────────────────
def to_move(st: State) -> Optional[tuple[int, str]]:
    """The side whose decision is pending and its kind: open, promote, take or main. None once it is over."""
    if st.winner is not None:
        return None
    if st.phase == "open":
        return (0 if st.sides[0].front is None else 1), "open"
    if st.phase == "promote":
        return next(i for i in (1 - st.active, st.active) if _headless(st.sides[i])), "promote"
    return st.active, "take" if st.phase == "take" else "main"


def _headless(side: Side) -> bool:
    return side.front is None and bool(side.bench)


def aimed(st: State, side: int, aim: str, actor: Optional[Being], before: tuple[str, ...] = ()) -> list[str]:
    """The ids an ``aim`` allows, in a fixed order."""
    me, foe = st.sides[side], st.sides[1 - side]
    if aim == "mine":
        return [b.id for b in me.beings()]
    if aim == "mine too":  # another one than the first
        return [b.id for b in me.beings() if b.id not in before]
    if aim == "mine lit":
        return [b.id for b in me.beings() if b.lights]
    if aim == "other":
        return [b.id for b in me.beings() if b is not actor]
    if aim == "mine hurt":
        return [b.id for b in me.beings() if b.hurt]
    if aim == "bench":
        return [b.id for b in me.bench]
    if aim == "foe":
        return [b.id for b in foe.beings()]
    if aim == "foe bench":
        return [b.id for b in foe.bench]
    if aim == "foe hurt":
        return [b.id for b in foe.beings() if b.hurt]
    if aim == "foe lit":
        return [b.id for b in foe.beings() if b.lights]
    if aim == "large":
        return [b.id for b in (*foe.beings(), *me.beings()) if b.form.size > 1]
    if aim == "can grow":
        return [b.id for b in (*me.beings(), *foe.beings()) if forms(st, b)]
    if aim == "ghost":
        return [g[0] for g in me.ghosts]
    if aim == "any ghost":
        return [g[0] for s in (me, foe) for g in s.ghosts]
    if aim == "hand":
        return [h[0] for h in me.hand]
    if aim == "pile":  # one of each: two alike are the same to take
        return list({c.id: id for id, c in reversed(me.pile)}.values())
    raise ValueError(aim)


def sheltered(st: State, side: int, b: Being) -> bool:
    """Whether the one in front of ``side`` keeps ``b``, who sits on the bench behind it, from being hurt by the other side."""
    front = st.sides[side].front
    return front is not None and front is not b and own(st, front, "bench safe") > 0


def reached(st: State, side: int, does: tuple[Do, ...], able: list[str]) -> list[str]:
    """Of those an aim allows, whoever what is done can do anything to: nobody is offered who would be hurt and is sheltered."""
    if not any(d.op == "hurt" and d.who == "target" for d in does):
        return able
    safe = [b.id for b in st.sides[1 - side].bench if sheltered(st, 1 - side, b)]
    return [id for id in able if id not in safe]


def hits_too(st: State, side: int, b: Being, a: Attack) -> list[str]:
    """Whom of the other side an attack hurts without being asked, besides the one in front."""
    foe = st.sides[1 - side]
    found = [x for d in a.does if d.op == "hurt" and d.who not in ("target", "second") for x in _whom(st, side, b, d.who, ())]
    hard = max((d.n for d in a.does if d.op == "hurt" and isinstance(d.n, int)), default=0)
    return [x.id for x in foe.bench if any(x is y for y in found) and not sheltered(st, 1 - side, x) and hard + added(st, side, b) > spared(st, 1 - side, x)]


def _aims(st: State, side: int, aim: tuple[str, ...], actor: Optional[Being], without: str = "", does: tuple[Do, ...] = ()) -> list[tuple[str, ...]]:
    lines: list[tuple[str, ...]] = [()]
    for one in aim:
        lines = [line + (t,) for line in lines for t in reached(st, side, () if line else does, aimed(st, side, one, actor, line)) if t != without]
    return lines


def moves(st: State) -> list[Move]:
    turn = to_move(st)
    if turn is None:
        return []
    who, kind = turn
    me = st.sides[who]
    if kind == "open":
        return [Move("open", id) for id, c in me.hand if c.kind == KIN]
    if kind == "promote":
        return [Move("promote", b.id) for b in me.bench]
    if kind == "take":
        return [Move("take", id) for id, _ in st.looking]
    out: list[Move] = []
    room = len(me.bench) < BENCH or me.front is None
    mine = me.beings()
    hungry = feeds(st, who) > 0
    for id, card in me.hand:
        if card.kind == KIN:
            if room:
                if card.aim:
                    out += [Move("lay", id, t) for t in _aims(st, who, card.aim, None)] or [Move("lay", id)]
                else:
                    out.append(Move("lay", id))
        elif card.kind == PLACE:
            if card.does or card.powers:
                if st.place is None or st.place[1] is not card:
                    out.append(Move("play", id))
        elif card.does and playable(st, who, card):
            out += _plays(st, who, id, card)
        if hungry:
            out += [Move("feed", id, (b.id,)) for b in mine]
    if hungry:
        for g in (*me.ghosts, *st.sides[1 - who].ghosts):
            out += [Move("feed", g[0], (b.id,)) for b in mine]
    for b in mine:
        for form in forms(st, b):
            if not why_not_grow(st, b, form):
                out.append(Move("grow", b.id, form=form.id))
        if not b.asleep:
            for n, p in enumerate(traits(st, b).once):
                if n not in b.used and all(holds(st, who, b, d.when) for d in p.does[:1]):
                    out += [Move("power", b.id, t, n=n) for t in _aims(st, who, p.aim, b, does=p.does)]
    front = me.front
    if front is not None and not front.asleep:
        if me.bench and not why_not_step(st, who):
            out += [Move("step", front.id, (b.id,)) for b in me.bench]
        if st.turn > 1:
            foe = st.sides[1 - who]
            for n, a in enumerate(front.form.attacks):
                if len(front.lights) >= cost(st, who, a):
                    aims: list[tuple[str, ...]] = [(t,) for t in reached(st, who, a.does, aimed(st, who, a.aim, front))] if a.aim else []
                    out += [Move("attack", front.id, t, n=n) for t in aims or [()]]
    out.append(Move("end"))
    return out


def why_not_step(st: State, side: int) -> str:
    me = st.sides[side]
    b = me.front
    if me.stepped:
        return "One has stepped back this turn"
    if b.asleep:
        return f"{b.form.name} is asleep this turn, unless it grows"
    if (b.stuck or aura(st, 1 - side, "hold foes")) and not aura(st, side, "all free step"):
        return f"{b.form.name} is held fast"
    if len(b.lights) < step_cost(st, side):
        return f"To step back, {b.form.name} must leave {step_cost(st, side)} light{'s' * (step_cost(st, side) > 1)}. It holds {len(b.lights) or 'none'}"
    return ""


def held(st: State, side: int) -> bool:
    """Whether the one in front is held where it stands."""
    front = st.sides[side].front
    return front is not None and front.stuck and not aura(st, side, "all free step")


def playable(st: State, side: int, card: Card) -> bool:
    """Whether a charm would do anything at all."""
    me, foe = st.sides[side], st.sides[1 - side]
    for d in card.does:
        if d.op == "swap" and card.aim[0] == "bench" and (me.front is None or held(st, side)):
            return False
        if d.op == "swap" and card.aim[0] == "foe bench" and foe.front is not None and own(st, foe.front, "rooted"):
            return False
        if d.op == "relight" and me.candles >= CANDLES:
            return False
        if d.op in ("draw", "seek", "gulp") and not me.deck:
            return False
        if d.op == "refill" and (len(me.hand) - 1 >= d.n or not me.deck):
            return False
        if d.op == "gather" and (me.front is None or not any(b.lights for b in me.bench)):
            return False
        if d.op == "back" and len(me.bench) >= BENCH:
            return False
        if d.who == "foe" and foe.front is None or d.who == "bench unlit" and all(b.lights for b in me.bench):
            return False
        if d.who == "front" and me.front is None:
            return False
    return True


def speaks_of(st: State, side: int, card: Card) -> list[str]:
    """Which of its own creatures a charm that aims at nobody would do something for now. One that only gives a light away (Harvest) is not meant: let go
    on it, the card was played and took the light it should have been fed (a new player, 2026-12-29)."""
    if card.kind != CHARM or card.aim or not card.does or not playable(st, side, card):
        return []
    me, out = st.sides[side], []
    for d in card.does:
        out += [me.front] if d.op == "gather" else _whom(st, side, None, d.who, ())
    return [b.id for b in me.beings() if any(b is x for x in out)]


def _plays(st: State, side: int, id: str, card: Card) -> list[Move]:
    out = []
    for targets in _aims(st, side, card.aim, None, id, card.does):
        if any(d.op == "grow" for d in card.does):
            _, b = st.find(targets[0])
            out += [Move("play", id, targets, form=f.id) for f in forms(st, b)]
        elif any(d.op == "dye" for d in card.does):
            _, b = st.find(targets[0])
            out += [Move("play", id, targets, light=x) for x in LIGHTS if x != b.lights[-1]]
        else:
            out.append(Move("play", id, targets))
    return out


# ── What happens ─────────────────────────────────────────────────────────────
def do(st: State, m: Move) -> None:
    """Make a move ``moves`` lists."""
    kind = m.kind
    if kind == "open":
        who = to_move(st)[0]
        side = st.sides[who]
        side.front = Being(m.source, _leave_hand(side, m.source), 0)
        st.tell("lay", side=who, id=m.source)
        if st.sides[1].front is not None:
            st.phase = "main"
            _draw(st, 0, 1)
        return
    if kind == "promote":
        who = to_move(st)[0]
        side = st.sides[who]
        b = next(x for x in side.bench if x.id == m.source)
        side.bench.remove(b)
        _come_forward(st, who, b)
        _settle(st)
        return
    who = st.active
    side = st.sides[who]
    if kind == "take":
        chosen = next(h for h in st.looking if h[0] == m.source)
        rest = [h for h in st.looking if h[0] != m.source]
        st.looking, st.phase = (), "main"
        side.hand.append(chosen)
        side.deck[:0] = rest
        st.tell("take", side=who, id=m.source)
        _settle(st)
        return
    if kind == "lay":
        card = _leave_hand(side, m.source)
        b = Being(m.source, card, st.turn)
        if side.front is None:
            _come_forward(st, who, b)
        else:
            side.bench.append(b)
        st.tell("lay", side=who, id=b.id)
        if m.targets or not card.aim:
            _happen(st, who, b, "laid", m.targets)
        for p in st.place[1].powers if st.place is not None else ():
            if p.when == "laid":
                run(st, who, b, p.does, ())
    elif kind == "feed":
        _feed(st, who, m)
    elif kind == "grow":
        _, b = st.find(m.source)
        _grow(st, who, b, st.book.cards[m.form])
    elif kind == "play":
        card = _leave_hand(side, m.source)
        if card.kind == PLACE:
            if st.place is not None:
                st.sides[st.place[2]].pile.append(st.place[:2])
            st.place = (m.source, card, who)
            st.tell("place", side=who, id=m.source)
        else:
            side.pile.append((m.source, card))
            side.charms += 1
            st.tell("charm", side=who, id=m.source)
            run(st, who, None, card.does, m.targets, m)
            for b in side.beings():
                _happen(st, who, b, "charm")
    elif kind == "power":
        _, b = st.find(m.source)
        b.used += (m.n,)
        st.tell("power", side=who, id=b.id)
        run(st, who, b, traits(st, b).once[m.n].does, m.targets, m)
    elif kind == "step":
        b = side.front
        _lose_lights(st, who, b, step_cost(st, who))
        side.stepped = True
        _change_places(st, who, m.targets[0])
    elif kind == "attack":
        _attack(st, who, m)
        st.ending = 1
    elif kind == "end":
        st.ending = 1
    else:
        raise ValueError(kind)
    _settle(st)


def _leave_hand(side: Side, id: str) -> Card:
    for i, held in enumerate(side.hand):
        if held[0] == id:
            del side.hand[i]
            return held[1]
    raise KeyError(id)


def _draw(st: State, side: int, n: int, gave: Optional[str] = None, lost: Optional[str] = None) -> None:
    """``gave``: whose power it is, ``lost``: whose fall, where it is not the turn's own draw or a card's."""
    s = st.sides[side]
    if any(not x.candles for x in st.sides):  # the match is over: nothing comes between the last candle and the end
        return
    for _ in range(min(n, len(s.deck))):
        held = s.deck.pop()
        s.hand.append(held)
        st.tell("draw", side=side, id=held[0], **({"gave": gave} if gave else {}), **({"lost": lost} if lost else {}))


def _come_forward(st: State, side: int, b: Being) -> None:
    s = st.sides[side]
    s.front, b.stood = b, st.turn
    if s.estate:
        b.lights += s.estate
        st.tell("light", id=b.id, lights=list(s.estate))
        s.estate = ()
    st.tell("front", side=side, id=b.id)
    _happen(st, side, b, "came")
    across = st.sides[1 - side].front
    if across is not None:
        _happen(st, 1 - side, across, "foe came")


def _change_places(st: State, side: int, id: str) -> None:
    """The one on the bench and the front change places."""
    s = st.sides[side]
    i = next(i for i, b in enumerate(s.bench) if b.id == id)
    b, was = s.bench[i], s.front
    if was is None:
        del s.bench[i]
    else:
        s.bench[i] = was
        if was.burn:
            was.burn = 0
        was.stuck = False
    _come_forward(st, side, b)


def _lose_lights(st: State, side: int, b: Being, n: int) -> None:
    """The newest ``n`` lights go out."""
    n = min(n, len(b.lights))
    if n:
        lost, b.lights = b.lights[-n:], b.lights[:-n]
        st.tell("unlight", id=b.id, lights=list(lost))


def _gain_lights(st: State, b: Being, lights: tuple[str, ...]) -> None:
    if lights:
        b.lights += lights
        st.tell("light", id=b.id, lights=list(lights))


def _feed(st: State, who: int, m: Move) -> None:
    side = st.sides[who]
    _, b = st.find(m.targets[0])
    side.fed += 1
    ghost = take_ghost(st, m.source)
    if ghost is not None:
        _eat(st, who, b, ghost)
    else:
        card = _leave_hand(side, m.source)
        side.pile.append((m.source, card))
        st.tell("feed", side=who, id=m.source, to=b.id)
        _gain_lights(st, b, card.lights)
    _happen(st, who, b, "fed")


def take_ghost(st: State, id: str) -> Optional[Ghost]:
    """The ghost of this id, whoever's it was, gone from the table; its card lies in its owner's pile."""
    for side in st.sides:
        for g in side.ghosts:
            if g[0] == id:
                side.ghosts.remove(g)
                side.pile.append((g[0], g[2]))
                return g
    return None


def _eat(st: State, who: int, b: Being, ghost: Ghost) -> None:
    st.tell("eat", side=who, id=ghost[0], to=b.id)
    _gain_lights(st, b, ghost[1].ghost_lights + ghost[1].ghost_lights[:1] * aura(st, who, "ghost light"))
    if ghost[1].haunt:
        b.gifts += (ghost[1].haunt,)


def _grow(st: State, who: int, b: Being, form: Card) -> None:
    before = traits(st, b).on.get("grown up", ())
    b.past, b.form, b.grew, b.used, b.asleep = b.past + (b.form,), form, st.turn, (), False
    st.tell("grow", side=who, id=b.id, form=form.id)
    for p in before:
        run(st, who, b, p.does, ())
    _happen(st, who, b, "grown")


def _happen(st: State, side: int, b: Being, when: str, targets: tuple[str, ...] = ()) -> None:
    for p in traits(st, b).on.get(when, ()):
        run(st, side, b, p.does, targets)


def _attack(st: State, who: int, m: Move) -> None:
    me, foe = st.sides[who], st.sides[1 - who]
    b = me.front
    a = b.form.attacks[m.n]
    on = foe.front
    st.tell("attack", side=who, id=b.id, on=on.id if on else None, n=m.n)
    if on is None:
        _put_out(st, 1 - who, 1)
        st.cause = "the front was empty"
    else:
        for _ in range(a.times):
            dealt = force(st, who, b, a, on)
            _hurt(st, 1 - who, on, dealt, b)
            if dealt and own(st, b, "drink"):
                _heal(st, b, own(st, b, "drink"))
            sting = own(st, on, "sting")
            if sting:
                _hurt(st, who, b, sting, on)
    run(st, who, b, a.does, m.targets, dealt=dealt if on else 0, attack=True)
    if on is not None and left(st, on) <= 0:
        _happen(st, who, b, "felled")


def _hurt(st: State, side: int, b: Being, n: int, by: Optional[Being] = None) -> None:
    """``by``: the creature it comes from; none for a charm, a place or a fire."""
    if n > 0:
        b.hurt += n
        st.tell("hurt", id=b.id, n=n, **({"by": by.id} if by is not None else {}))


def _heal(st: State, b: Being, n: int) -> None:
    n = min(n, b.hurt)
    if n > 0:
        b.hurt -= n
        st.tell("heal", id=b.id, n=n)


def _put_out(st: State, side: int, n: int) -> None:
    s = st.sides[side]
    n = min(n, s.candles)
    if n > 0:
        s.candles -= n
        st.tell("candles", side=side, n=n, left=s.candles)


def _was(book: Book, seed: Card, form: Card) -> tuple[Card, ...]:
    """The forms between the small one and what it became."""
    if form is seed:
        return ()
    if seed.id in form.after:
        return (seed,)
    return (seed, next(book.cards[i] for i in form.after if seed.id in book.cards[i].after))


def _whom(st: State, side: int, b: Optional[Being], who: str, targets: tuple[str, ...]) -> list[Being]:
    me, foe = st.sides[side], st.sides[1 - side]
    if who == "self":
        return [b] if b is not None else []
    if who in ("target", "second"):
        i = 0 if who == "target" else 1
        if len(targets) <= i:
            return []
        return [x for s in st.sides for x in s.beings() if x.id == targets[i]]
    if who == "foe":
        return [foe.front] if foe.front is not None else []
    if who == "front":
        return [me.front] if me.front is not None else []
    if who == "foe bench":
        return list(foe.bench)
    if who == "bench":
        return list(me.bench)
    if who == "bench unlit":
        return [x for x in me.bench if not x.lights]
    if who == "mine":
        return me.beings()
    if who == "everyone else":
        return [x for x in (*foe.beings(), *me.beings()) if x is not b]
    raise ValueError(who)


def run(st: State, side: int, b: Optional[Being], does: tuple[Do, ...], targets: tuple[str, ...],
        m: Optional[Move] = None, dealt: int = 0, attack: bool = False) -> None:
    """Do these things in order, for ``side``, with ``b`` the one whose power or attack it is. ``attack``: whoever takes less from attacks takes less from this."""
    me, foe = st.sides[side], st.sides[1 - side]
    for d in does:
        op = d.op
        if op == "harder" or not holds(st, side, b, d.when):
            continue
        n = amount(st, side, b, d.n) if d.n else 0
        if op == "draw":
            _draw(st, side, n, b.id if b is not None else None)
        elif op == "refill":
            _draw(st, side, n - len(me.hand), b.id if b is not None else None)
        elif op == "feeds":
            me.feeds += n
        elif op == "relight":
            n = min(n, CANDLES - me.candles)
            if n > 0:
                me.candles += n
                st.tell("relight", side=side, n=n, left=me.candles)
        elif op == "spend ghost":
            st.tell("gone", side=side, id=take_ghost(st, targets[0])[0])
        elif op == "seek":
            seen = [me.deck.pop() for _ in range(min(n, len(me.deck)))]
            able = [h for h in seen if not d.light or h[1].kind == d.light]
            if d.light and not able:
                me.deck[:0] = seen
                st.tell("none", side=side, n=len(seen))
            elif seen:
                me.deck[:0] = [h for h in seen if h not in able]
                st.looking, st.phase = tuple(able), "take"
        elif op == "tuck":  # the chosen card goes under the deck
            card = _leave_hand(me, targets[0])
            me.deck.insert(0, (targets[0], card))
        elif op == "regain":  # a card comes back from the pile
            held = next((h for h in me.pile if h[0] == targets[0]), None) if targets else None
            if held is not None:
                me.pile.remove(held)
                me.hand.append(held)
                st.tell("regain", side=side, id=held[0])
        elif op == "back":  # a ghost lives again as what it was
            ghost = next(g for g in me.ghosts if g[0] == targets[0])
            me.ghosts.remove(ghost)
            again = Being(ghost[0], ghost[2], st.turn)
            again.form, again.past, again.lights = ghost[1], _was(st.book, ghost[2], ghost[1]), ghost[1].ghost_lights
            st.tell("back", side=side, id=ghost[0])
            if me.front is None:
                _come_forward(st, side, again)
            else:
                me.bench.append(again)
        elif op == "gather":  # each on the bench gives the front its newest light
            for x in me.bench:
                if x.lights and me.front is not None:
                    given = x.lights[-1:]
                    _lose_lights(st, side, x, 1)
                    _gain_lights(st, me.front, given)
        elif op == "feast":  # b eats every ghost on the table
            for ghost in [*me.ghosts, *foe.ghosts]:
                _eat(st, side, b, take_ghost(st, ghost[0]))
        elif op == "eat ghost":  # b, or the second target, eats the first
            ghost = take_ghost(st, targets[0]) if targets else None
            if ghost is not None:
                eater = b if d.who == "self" else st.find(targets[1])[1]
                _eat(st, side, eater, ghost)
                _happen(st, side, eater, "fed")
        else:
            for x in _whom(st, side, b, d.who, targets):
                _to_one(st, side, b, d, op, n, x, targets, m, dealt, attack)


def _to_one(st: State, side: int, b: Optional[Being], d: Do, op: str, n: int, x: Being, targets: tuple[str, ...],
            m: Optional[Move], dealt: int, attack: bool = False) -> None:
    owner = 0 if any(x is y for y in st.sides[0].beings()) else 1
    me = st.sides[side]
    if op == "hurt":
        if owner == side or not sheltered(st, owner, x):
            _hurt(st, owner, x, n + added(st, side, b) - spared(st, owner, x) if attack else n, b)
    elif op == "heal":
        _heal(st, x, n)
    elif op == "drain":  # heals what the attack took
        _heal(st, x, dealt)
    elif op == "light":
        _gain_lights(st, x, (d.light,) * n)
    elif op == "unlight":
        _lose_lights(st, owner, x, n)
    elif op == "gulp":  # it is fed the next n cards of the deck
        for _ in range(min(n, len(me.deck))):
            held = me.deck.pop()
            me.pile.append(held)
            st.tell("feed", side=side, id=held[0], to=x.id)
            _gain_lights(st, x, held[1].lights)
            _happen(st, owner, x, "fed")
    elif op == "steal":  # the newest light of x comes to b
        if x.lights:
            light = x.lights[-1]
            _lose_lights(st, owner, x, 1)
            _gain_lights(st, b, (light,))
    elif op == "give":  # b gives x its newest n lights; or the first target does, where x is the second
        giver = st.find(targets[0])[1] if d.who == "second" else b
        given = giver.lights[-n:] if n < len(giver.lights) else giver.lights
        _lose_lights(st, owner, giver, len(given))
        _gain_lights(st, x, given)
    elif op == "dye":
        x.lights = x.lights[:-1] + (m.light,)
        st.tell("dye", id=x.id, light=m.light)
    elif op == "sleep":
        x.asleep = True
        st.tell("sleep", id=x.id)
    elif op == "hold":
        x.stuck = True
        st.tell("hold", id=x.id)
    elif op == "burn":
        x.burn += n
        st.tell("burn", id=x.id, n=n)
    elif op == "guard":
        x.guard += n
        st.tell("guard", id=x.id, n=n)
    elif op == "rage":
        x.rage += n
        st.tell("rage", id=x.id, n=n)
    elif op == "swap":  # x comes to its side's front
        if x is not st.sides[owner].front and not (owner != side and own(st, st.sides[owner].front, "rooted")):
            _change_places(st, owner, x.id)
    elif op == "shrink":
        if x.form.size > 1:
            smaller = x.past[-1]
            x.form, x.past, x.used = smaller, x.past[:-1], ()
            st.tell("shrink", id=x.id, form=smaller.id)
    elif op == "grow":
        _grow(st, owner, x, st.book.cards[m.form])
    elif op == "fall":
        x.hurt = 999
    elif op == "swallow":  # x goes into b, lights and all, and puts out no candle
        s = st.sides[owner]
        if x is s.front:
            s.front = None
        else:
            s.bench.remove(x)
        s.pile.append((x.id, x.seed))
        st.tell("swallow", id=x.id, by=b.id)
        _gain_lights(st, b, x.lights)
    elif op == "home":  # x's card goes back to its owner's hand
        s = st.sides[owner]
        if x is s.front:
            s.front = None
        else:
            s.bench.remove(x)
        s.hand.append((x.id, x.seed))
        st.tell("home", id=x.id)
    else:
        raise ValueError(op)


def _settle(st: State) -> None:
    """The fallen fall, somebody comes to the front, and a turn that has ended passes."""
    _falls(st)
    if st.winner is not None:
        st.phase = "over"
        return
    if st.phase == "take":
        return
    if any(map(_headless, st.sides)):
        st.phase = "promote"
        return
    st.phase = "main"
    if st.ending:
        _next_turn(st)


def _falls(st: State) -> None:
    while True:
        fallen = [(i, b) for i in (1 - st.active, st.active) for b in st.sides[i].beings() if b.hurt >= health(st, b)]
        if not fallen:
            break
        for i, b in fallen:
            s = st.sides[i]
            if b is s.front:
                s.front = None
                s.estate = b.lights if own(st, b, "leaves lights") else ()
            else:
                s.bench.remove(b)
            st.tell("fall", side=i, id=b.id, form=b.form.id, size=b.form.size)
            if own(st, b, "comes home"):
                s.hand.append((b.id, b.seed))
            else:
                s.ghosts.append((b.id, b.form, b.seed))
            s.fell = st.turn
            _put_out(st, i, max(1, b.form.size - own(st, b, "dim")))
            st.cause = f"{b.form.name} fell"
            _draw(st, i, 1, lost=b.id)
            _happen(st, i, b, "fall")
        for i in (0, 1):
            for x in st.sides[i].beings():
                for _ in fallen:
                    _happen(st, i, x, "any fall")
    dark = [i for i in (0, 1) if st.sides[i].candles <= 0]
    if dark:
        st.winner = st.active if len(dark) == 2 else 1 - dark[0]


def _next_turn(st: State) -> None:
    if st.ending == 1:  # what the side whose turn ends still carries
        st.ending = 2
        for b in st.sides[st.active].beings():
            b.asleep = b.stuck = False
            b.rage = 0
            if b.burn:
                _hurt(st, st.active, b, b.burn)
                b.burn -= 1
        _settle(st)
        return
    st.ending = 0
    st.turn += 1
    st.active = who = 1 - st.active
    side = st.sides[who]
    side.fed = side.charms = 0
    side.feeds, side.stepped = 1, False
    for b in side.beings():
        b.used, b.guard = (), 0
    st.tell("turn", side=who, turn=st.turn)
    if not side.deck:
        _put_out(st, who, 1)
        st.cause = "the deck was empty"
        if side.candles <= 0:
            st.winner, st.phase = 1 - who, "over"
            return
    _draw(st, who, DRAW)
    st.phase = "main"
    for b in side.beings():
        _happen(st, who, b, "dawn")
    if st.place is not None:
        for p in st.place[1].powers:
            if p.when == "dawn":
                run(st, who, None, p.does, ())
    _falls(st)
    if any(map(_headless, st.sides)):
        st.phase = "promote"


# ── The position in one value ────────────────────────────────────────────────
def key(st: State) -> tuple:
    """Equal for positions that play the same, whatever the ids."""
    turn = st.turn

    def one(b: Optional[Being]) -> Optional[tuple]:
        if b is None:
            return None
        return (b.form.id, b.seed.id, b.hurt, b.lights, b.gifts, b.came == turn, b.grew == turn, b.stood == turn, b.burn,
                b.asleep, b.stuck, b.guard, b.rage, b.used)

    def half(s: Side) -> tuple:
        return (one(s.front), tuple(sorted((one(b) for b in s.bench), key=repr)), tuple(sorted(c.id for _, c in s.hand)),
                len(s.deck), s.candles, tuple(sorted(g[1].id for g in s.ghosts)), s.fed, s.feeds, s.stepped, s.charms,
                s.fell >= turn - 1, s.estate, len(s.pile))

    return (half(st.sides[0]), half(st.sides[1]), turn, st.active, st.phase, st.ending,
            tuple(c.id for _, c in st.looking), st.place[1].id if st.place else None)
