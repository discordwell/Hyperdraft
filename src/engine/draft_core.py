"""Magic's rules as the draft cube needs them: two players, a stack, combat, and cards that are data and functions.

A ``Game`` is plain data that ``clone`` copies in tens of microseconds, so a bot can look far ahead. It stops at a
question (``g.ask``) and goes on when ``apply`` answers it. Three things hold it together:

**A card's rule is a plain function** of a ``Ctx`` (``c.draw(2)``, ``c.hurt(c.t(0), 3)``). Where the card gives a
choice the function calls ``c.choose(...)``. The engine keeps the position from before the function ran; when the
answer comes it runs the function again from there with the answers so far. What is on the table while a question is
open is the half-done effect, which is what the player should see (the two cards drawn before one is discarded).

**Moves are tuples**, and a move is complete: a spell with its targets, its mode, its kicker and its X.
Costs that give a choice (which creature to sacrifice, which cards to delve) are asked while the spell is cast.

**Priority is asked where it can matter** (``STOPS``): with an item of the other player's on the stack, when they
attack, after blocks and at their end step, and only of a player who holds something for that moment. Who wants to be
asked whenever it could answer (``wary``) is asked before their attack too.

Players are seats 0 and 1; as targets they are ``"p1"`` and ``"p2"``. Cards are ids (``"c12"``) for the whole game.
A card that changes zones is a new object to the rules: ``Obj.stamp`` changes, and what aimed at it misses.
"""
from __future__ import annotations

import itertools
import random
from collections import Counter
from typing import Any, Callable, Iterable, Optional

from src.engine import faults

COLORS = "WUBRG"
BASIC = {"Plains": "W", "Island": "U", "Swamp": "B", "Mountain": "R", "Forest": "G"}
PLAYERS = ("p1", "p2")
LIST_CAP = 512  # attacks or blocks written out at one decision; ``check_attack`` and ``check_blocks`` take any
START_LIFE, HAND_SIZE = 20, 7


# ---------------------------------------------------------------- cards
class Cost:
    """A mana cost: coloured symbols (each the colours that pay it), generic mana, and how many X."""

    __slots__ = ("pips", "generic", "x")

    def __init__(self, pips: tuple[str, ...] = (), generic: int = 0, x: int = 0):
        self.pips, self.generic, self.x = pips, generic, x

    @classmethod
    def parse(cls, text: str) -> "Cost":
        pips, generic, x = [], 0, 0
        for symbol in text.replace("{", " ").replace("}", " ").split():
            if symbol.isdigit():
                generic += int(symbol)
            elif symbol == "X":
                x += 1
            else:
                pips.append(symbol.replace("/", ""))
        return cls(tuple(pips), generic, x)

    @property
    def value(self) -> int:
        return len(self.pips) + self.generic

    def less(self, n: int) -> "Cost":
        return self if n <= 0 else Cost(self.pips, max(0, self.generic - n), self.x)

    def with_x(self, x: int) -> "Cost":
        return Cost(self.pips, self.generic + self.x * x)

    def plus(self, other: "Cost") -> "Cost":
        return Cost(self.pips + other.pips, self.generic + other.generic, self.x + other.x)


FREE = Cost()


def _ordinary(cls: type) -> type:
    """Leaves the class as it is. Where this file is compiled a decorated class stays an ordinary Python one: ``faults``
    copies such a thing, and it may grow from a class of another file."""
    return cls


@_ordinary
class Spec:
    """What may be aimed at: ``ok(g, ctl, src, obj)`` over ``where`` ("bf", "grave", "stack"), players, or both.
    ``players``: True for either of them, "foe" for the opponent alone, or what says for a seat whether it could want itself.
    ``optional``: it may be aimed at nothing; a text says what that does, and several are what one may do instead (``Item.mode``,
    from 1), each an answer beside the targets."""

    __slots__ = ("ok", "where", "players", "optional", "label", "good")

    def __init__(self, ok: Optional[Callable] = None, where: str = "bf", players: Any = False, optional: Any = False,
                 label: str = "a target", good: bool = False):
        self.ok, self.where, self.players, self.optional = ok, where, players, optional
        self.label, self.good = label, good  # ``good``: one wants it on one's own side


@_ordinary
class Trigger:
    """``when(g, me, e)`` decides; ``do(c)`` resolves. ``zone`` is where the card must be to hear it."""

    __slots__ = ("event", "when", "do", "specs", "asks", "label")

    def __init__(self, event: str, when: Callable, do: Callable, specs: tuple[Spec, ...] = (), label: str = ""):
        self.event, self.when, self.do, self.specs, self.label = event, when, do, specs, label
        self.asks = may_ask(do)


@_ordinary
class Act:
    """An activated ability. ``zone``: where the card is ("bf", "hand", "grave"). ``slow``: only when a sorcery could
    be cast. ``pay(c)`` pays what is not mana or tapping, ``can(g, me, seat)`` says whether it could. ``swap``: what
    it points at is no target but part of the price, and goes back to its owner's hand (ninjutsu)."""

    __slots__ = ("cost", "tap", "do", "specs", "zone", "slow", "pay", "can", "less", "stops", "label", "asks", "mana", "swap")

    def __init__(self, cost: str = "", do: Callable = None, *, tap: bool = False, specs: tuple[Spec, ...] = (),
                 zone: str = "bf", slow: bool = False, pay: Optional[Callable] = None, can: Optional[Callable] = None,
                 less: Optional[Callable] = None, stops: str = "", label: str = "", mana: Optional[Callable] = None,
                 swap: bool = False):
        self.swap = swap
        self.cost, self.do, self.tap, self.specs, self.zone, self.slow = Cost.parse(cost), do, tap, specs, zone, slow
        self.pay, self.can, self.less, self.label, self.mana = pay, can, less, label, mana
        self.stops = frozenset(stops.split())
        self.asks = may_ask(do) or may_ask(pay)


@_ordinary
class Mode:
    """One way to cast a spell: what it aims at and what it does."""

    __slots__ = ("do", "specs", "distinct", "label", "asks")

    def __init__(self, do: Callable, specs: tuple[Spec, ...] = (), distinct: bool = False, label: str = ""):
        self.do, self.specs, self.distinct, self.label = do, specs, distinct, label
        self.asks = may_ask(do)


_CARD = ("cost", "mv", "colors", "types", "subs", "supers", "p", "t", "kw", "text", "rarity", "picture", "artist",
         "token", "stat", "pt", "on", "acts", "modes", "taps", "kicker", "kick_pay", "kick_can", "flashback", "evoke",
         "pay", "can", "less", "enters", "crew", "aura", "delve", "cascade", "rebound", "stops", "makes", "answer",
         "uncounterable", "printed_cost", "type_line", "steady")


class Card:
    """What a card prints (from ``cards.json``) and the rules that carry it out (from ``src/cards/cube``)."""

    __slots__ = ("name",) + _CARD
    name: str
    cost: Any
    mv: int
    colors: frozenset
    types: frozenset
    subs: frozenset
    supers: frozenset
    p: int
    t: int
    kw: frozenset
    text: str
    rarity: Any
    picture: Any
    artist: Any
    token: Any
    stat: Any
    pt: Any
    on: Any
    acts: Any
    modes: Any
    taps: Any
    kicker: Any
    kick_pay: Any
    kick_can: Any
    flashback: Any
    evoke: Any
    pay: Any
    can: Any
    less: Any
    enters: Any
    crew: int
    aura: Any
    delve: Any
    cascade: Any
    rebound: Any
    stops: Any
    makes: Any
    answer: Any
    uncounterable: Any
    printed_cost: Any
    type_line: Any
    steady: bool

    def __init__(self, name: str, **given: Any):
        self.name = name
        for slot in _CARD:
            setattr(self, slot, given.get(slot, DEFAULTS.get(slot)))
        if isinstance(self.stops, str):
            self.stops = frozenset(self.stops.split())
        faults.spare(self, name, ok=False, when=False, can=False, kick_can=False, less=0, enters=0, mana="",
                     pt=lambda g, o: (o.card.p, o.card.t))
        CARDS[name] = self

    def __reduce__(self):
        return card_named, (self.name,)

    def __repr__(self) -> str:
        return self.name

    @property
    def creature(self) -> bool:
        return "Creature" in self.types

    @property
    def land(self) -> bool:
        return "Land" in self.types


DEFAULTS: dict[str, Any] = {
    "cost": FREE, "mv": 0, "colors": frozenset(), "types": frozenset(), "subs": frozenset(), "supers": frozenset(),
    "p": 0, "t": 0, "kw": frozenset(), "text": "", "stat": (), "on": {}, "acts": (), "modes": (), "taps": "",
    "stops": frozenset(), "printed_cost": "", "type_line": "", "crew": 0, "steady": False}
CARDS: dict[str, Card] = {}


def card_named(name: str) -> Card:
    if name not in CARDS:
        import src.cards.cube  # noqa: F401  the cube fills CARDS
    return CARDS[name]


#: More cards in a library than this, and nobody minds drawing one (``Ctx.may_draw``).
ENOUGH = 10
_ASKERS = frozenset({"choose", "may", "may_draw", "scry", "discard", "sacrifice", "pick", "picks", "share", "cast_free", "search_basic", "search_basics", "unless_paid", "back", "blink"})


def may_ask(fn: Optional[Callable]) -> bool:
    """Whether a rule can reach ``c.choose``: read off its code, so that nobody has to remember to say so."""
    if fn is not None and not hasattr(fn, "__code__") and getattr(fn, "__module__", "") == __name__:
        return True  # one of ours, compiled: its code cannot be read, and to be ready for a question costs little
    seen, todo = set(), [fn]
    while todo:
        f = todo.pop()
        code = f if hasattr(f, "co_names") else getattr(f, "__code__", None)
        if code is None or id(code) in seen:
            continue
        seen.add(id(code))
        if _ASKERS.intersection(code.co_names):
            return True
        todo += [k for k in code.co_consts if hasattr(k, "co_names")]
        if code is not f:
            todo += [cell.cell_contents for cell in (f.__closure__ or ()) if callable(cell.cell_contents)]
            todo += [found for n in code.co_names if hasattr(found := f.__globals__.get(n), "__code__")
                     and found.__module__ != __name__]
    return False


# ---------------------------------------------------------------- the position
class Obj:
    """A card or token where it is now. Off the battlefield it never changes, so copies of the game share it."""

    __slots__ = ("id", "card", "owner", "ctl", "zone", "stamp", "token", "tapped", "since", "dmg", "plus", "ep", "et",
                 "ekw", "att", "burnt", "regen", "base", "marks", "link", "kicked")
    ekw: tuple[Any, ...]
    link: tuple[Any, ...]
    marks: frozenset
    base: Any

    def __init__(self, oid: str, card: Card, owner: int, zone: str, stamp: int = 0, token: bool = False):
        self.id, self.card, self.owner, self.ctl, self.zone, self.stamp, self.token = oid, card, owner, owner, zone, stamp, token
        self.tapped, self.since, self.dmg, self.plus, self.ep, self.et, self.ekw = False, 0, 0, 0, 0, 0, ()
        self.att: Optional[str] = None
        self.burnt, self.regen, self.base, self.marks, self.link, self.kicked = False, 0, None, frozenset(), (), False

    def copy(self) -> "Obj":
        new = Obj(self.id, self.card, self.owner, self.zone, self.stamp, self.token)
        new.ctl, new.tapped, new.since, new.dmg = self.ctl, self.tapped, self.since, self.dmg
        new.plus, new.ep, new.et, new.ekw, new.att = self.plus, self.ep, self.et, self.ekw, self.att
        new.burnt, new.regen, new.base, new.marks = self.burnt, self.regen, self.base, self.marks
        new.link, new.kicked = self.link, self.kicked
        return new




class Seen:
    """A creature's numbers and words as they are now, everything counted."""

    __slots__ = ("p", "t", "kw")

    def __init__(self, p: int, t: int, kw: frozenset):
        self.p, self.t, self.kw = p, t, kw


_ITEM = ("id", "kind", "src", "card", "ctl", "do", "specs", "tg", "ev", "x", "kick", "mode", "how", "asks", "label",
         "seen", "main", "data", "takes")


class Item:
    """A spell or ability on the stack. Never changed once it is there. ``takes``: a permanent of its controller's that
    it will take off the table, who may still use it before that (evoke, Ragavan)."""

    __slots__ = _ITEM
    id: Any
    kind: Any
    src: Any
    card: Any
    ctl: Any
    do: Any
    specs: Any
    tg: Any
    ev: Any
    x: Any
    kick: Any
    mode: Any
    how: Any
    asks: Any
    label: Any
    seen: Any
    main: Any
    data: Any
    takes: Any

    def __init__(self, **given: Any):
        for slot in _ITEM:
            setattr(self, slot, given.get(slot))

    def replace(self, **given: Any) -> "Item":
        return Item(**{**{s: getattr(self, s) for s in _ITEM}, **given})


class Ask:
    """The question the game waits on. ``resume`` is (the position before, what ran, the answers so far). ``none`` says
    what choosing nothing does, where that is something of its own. ``of``: how many answers this one question takes, one
    move for each, and ``got`` those it has; ``again``: the same one may be given more than once (counters shared out)."""

    __slots__ = ("seat", "kind", "options", "prompt", "source", "resume", "window", "logged", "none", "of", "got", "again")

    def __init__(self, seat: int, kind: str, options: tuple = (), prompt: str = "", source: Optional[str] = None,
                 resume: Any = None, window: str = "", none: str = "", of: int = 1, got: tuple = (), again: bool = False):
        self.seat, self.kind, self.options, self.prompt, self.source = seat, kind, options, prompt, source
        self.resume, self.window, self.logged, self.none = resume, window, 0, none
        self.of, self.got, self.again = of, got, again


@_ordinary
class NeedChoice(faults.NoFault):
    def __init__(self, ask: Ask):
        self.ask = ask


_PLAIN = ("seed", "rolls", "count", "turn", "active", "step", "passed", "ask", "over", "cause", "died", "attacked",
          "fs", "quiet", "wary", "mull", "prize", "sorted", "steal", "delayed", "free", "barred")
_LISTS = ("life", "exile", "bf", "stack", "pending", "att", "lands", "gained", "left", "drawn", "peeks", "wins")
_PAIRS = ("lib", "hand", "grave")


_GAME = _PLAIN + _LISTS + _PAIRS + ("obj", "blk", "pool", "known", "vw", "log")


class Game:
    __slots__ = _GAME + ("witness", "comes")
    quiet: Optional[int]
    fs: tuple[Any, ...]
    sorted: tuple[Any, ...]
    delayed: tuple[Any, ...]
    free: tuple[Any, ...]
    barred: tuple[Any, ...]
    steal: tuple[Any, ...]
    exile: list[str]
    bf: list[str]
    stack: list[Any]
    pending: list[Any]
    att: list[str]
    lib: tuple[list[str], list[str]]
    hand: tuple[list[str], list[str]]
    grave: tuple[list[str], list[str]]
    known: Any

    def __init__(self, seed: int = 0):
        self.seed, self.rolls, self.count = seed, 0, 0
        self.turn, self.active, self.step, self.passed = 0, 0, "mulligan", 0
        self.ask: Optional[Ask] = None
        self.over: Optional[int] = None   # the winner's seat; -1 for nobody
        self.cause = ""
        self.died, self.attacked, self.fs, self.quiet = 0, False, (), None
        self.wary = 0                     # a bit a seat: ask it whenever it could answer, not only where it matters
        self.mull = (0, 0)                # (whose hand is being looked at, how many it has sent back)
        self.prize: tuple = ()            # cards that came to a first hand from outside the deck
        self.sorted: tuple = ()           # an attacker's id for each of its blockers whose place in line is settled
        self.steal: tuple = ()            # (creature, new controller, until: "end" or the id of what holds it, its own for good)
        self.delayed: tuple = ()          # (when, whose, do, data, card, label)
        self.free: tuple = ()             # (exiled card, who may play it free, the turn it lasts)
        self.barred: tuple = ()           # (a card's name, who cannot cast it, the turn they can again)
        self.life = [START_LIFE, START_LIFE]
        self.exile, self.bf, self.stack, self.pending, self.att = [], [], [], [], []
        self.lands, self.gained, self.left, self.drawn, self.peeks = [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]
        self.wins: list = []
        self.lib, self.hand, self.grave = ([], []), ([], []), ([], [])
        self.obj: dict[str, Obj] = {}
        self.blk: dict[str, list[str]] = {}
        self.pool: tuple[str, str] = ("", "")   # floating mana, a letter each
        self.known = (frozenset(), frozenset())  # hidden cards this seat has been shown
        self.vw: Optional[dict[str, Seen]] = None
        self.log: Optional[list] = []
        self.witness: Optional[Callable] = None     # told of each thing as it happens: (kind, source, facts); never copied
        self.comes: Optional[Callable] = None       # the bots' alone: what their creatures' triggers are worth (``bot.Comes``)

    def become(self, other: "Game") -> None:
        for slot in _GAME:
            setattr(self, slot, getattr(other, slot))


def clone(g: Game) -> Game:
    new = Game.__new__(Game)
    for slot in _PLAIN:
        setattr(new, slot, getattr(g, slot))
    for slot in _LISTS:
        setattr(new, slot, getattr(g, slot)[:])
    for slot in _PAIRS:
        a, b = getattr(g, slot)
        setattr(new, slot, (a[:], b[:]))
    obj = new.obj = g.obj.copy()
    for oid in g.bf:
        obj[oid] = obj[oid].copy()
    new.blk = {a: b[:] for a, b in g.blk.items()} if g.blk else {}
    new.pool, new.known, new.vw = g.pool, g.known, g.vw
    new.log = None if g.log is None else g.log[:]
    new.witness, new.comes = None, g.comes
    return new


def note(g: Game, *what: Any) -> None:
    """Something happened that a player would want to see happen."""
    if g.log is not None:
        g.log.append(what)


def tell(g: Game, kind: str, source: Optional[str] = None, **facts: Any) -> None:
    """A moment somebody at the table should see by itself, the position as it stands now."""
    if g.witness is not None:
        g.witness(kind, source, facts)


def rng(g: Game) -> random.Random:
    g.rolls += 1
    return random.Random(f"{g.seed}:{g.rolls}")


def new_id(g: Game, letter: str = "c") -> str:
    g.count += 1
    return f"{letter}{g.count}"


def seat_of(ref: str) -> int:
    return 0 if ref == "p1" else 1


def is_player(ref: Optional[str]) -> bool:
    return ref == "p1" or ref == "p2"


# ---------------------------------------------------------------- numbers and words now
def is_creature(o: Obj) -> bool:
    return "Creature" in o.card.types or "crewed" in o.marks


def view(g: Game) -> dict[str, Seen]:
    """Every creature on the battlefield as it is now."""
    if g.vw is not None:
        return g.vw
    out: dict[str, Seen] = {}
    objs = [g.obj[i] for i in g.bf]
    statics = [(o, fn) for o in objs for fn in o.card.stat]
    for o in objs:
        card = o.card
        if not ("Creature" in card.types or "crewed" in o.marks):
            continue
        if o.base is not None:
            p, t = o.base[0], o.base[1]
            kw = card.kw.union(o.base[2]) if o.base[2] else card.kw
        else:
            p, t = card.pt(g, o) if card.pt is not None else (card.p, card.t)
            kw = card.kw
        p, t = p + o.plus + o.ep, t + o.plus + o.et
        extra = o.ekw + ("haste",) if "haste for good" in o.marks else o.ekw
        for me, fn in statics:
            got = fn(g, me, o)
            if got is not None:
                p, t = p + got[0], t + got[1]
                if got[2]:
                    extra = extra + got[2]
        out[o.id] = Seen(p, t, kw.union(extra) if extra else kw)
    for me in objs:
        if me.card.makes == "small slip by":
            for o in objs:
                v = out.get(o.id)
                if v is not None and o.ctl == me.ctl and (v.p <= 1 or v.t <= 1):
                    v.kw = v.kw | {"unblockable"}
    g.vw = out
    return out


NOTHING = Seen(0, 0, frozenset())


def seen(g: Game, oid: str) -> Seen:
    return view(g).get(oid) or NOTHING


def has(g: Game, oid: str, word: str) -> bool:
    v = view(g).get(oid)
    return v is not None and word in v.kw


def sick(g: Game, o: Obj) -> bool:
    """Too new to attack or to use a tap ability."""
    return o.since >= (g.turn if g.active == o.ctl else g.turn - 1) and not has(g, o.id, "haste")


def on_bf(g: Game, oid: Optional[str], stamp: Optional[int] = None) -> Optional[Obj]:
    o = g.obj.get(oid) if oid else None
    return o if o is not None and o.zone == "bf" and (stamp is None or o.stamp == stamp) else None


def mine(g: Game, seat: int) -> list[Obj]:
    return [o for i in g.bf if (o := g.obj[i]).ctl == seat]


def creatures(g: Game, seat: int) -> list[Obj]:
    return [o for i in g.bf if (o := g.obj[i]).ctl == seat and is_creature(o)]


def in_grave(g: Game, seat: int, ok: Callable[[Card], bool]) -> int:
    return sum(1 for i in g.grave[seat] if ok(g.obj[i].card))


def is_spellcard(card: Card) -> bool:
    return "Instant" in card.types or "Sorcery" in card.types


# ---------------------------------------------------------------- mana
def sources(g: Game, seat: int) -> list[tuple[str, str, int]]:
    """What could be tapped now: (id, the colours it can make, how gladly it is spent: 0 a land, 9 a treasure)."""
    out = []
    for i in g.bf:
        o = g.obj[i]
        if o.ctl != seat or o.tapped:
            continue
        made = o.card.taps
        if made:
            if "Creature" in o.card.types:
                if not sick(g, o):
                    out.append((i, made, 4))
            else:
                out.append((i, made, 0 if o.card.land else 9 if o.card.makes == "once" else 1))
        elif o.plus and is_creature(o) and not sick(g, o) and any(
                g.obj[j].ctl == seat and g.obj[j].card.makes == "counters" for j in g.bf):
            out.append((i, "G", 5))
    return out


def _match(pips: tuple[str, ...], have: list) -> Optional[list]:
    """Which entries of ``have`` pay each symbol, or None. Symbols with the fewest payers first; ``have`` is short."""
    if not pips:
        return []
    choices = sorted(range(len(pips)), key=lambda k: sum(1 for h in have if any(c in h[1] for c in pips[k])))
    used: list[Optional[int]] = [None] * len(pips)
    taken: set[int] = set()

    def place(n: int) -> bool:
        if n == len(choices):
            return True
        pip = pips[choices[n]]
        tried = set()
        for k, h in enumerate(have):
            if k in taken or h[1] in tried or not any(c in h[1] for c in pip):
                continue
            tried.add(h[1])
            taken.add(k)
            used[choices[n]] = k
            if place(n + 1):
                return True
            taken.discard(k)
        return False

    return [k for k in used if k is not None] if place(0) else None


def _purse(g: Game, seat: int, without: Iterable[str] = ()) -> list[tuple[Optional[str], str, int]]:
    have: list[tuple[Optional[str], str, int]] = [(None, c, -1) for c in g.pool[seat]]
    have += [s for s in sources(g, seat) if s[0] not in without]
    return have


def can_pay(g: Game, seat: int, cost: Cost, purse: Optional[list] = None, without: Iterable[str] = ()) -> bool:
    have = _purse(g, seat, without) if purse is None else purse
    if len(have) < cost.value:
        return False
    return not cost.pips or _match(cost.pips, sorted(have, key=lambda h: len(h[1]))) is not None


def _wishes(g: Game, seat: int, oid: Optional[str], most: int) -> list[list[Cost]]:
    """What each other card in hand could still be used for this turn with ``most`` mana, its dearest use first: cast,
    with its kicker, evoked, or by an ability it has in hand."""
    out = []
    for i in g.hand[seat]:
        card = g.obj[i].card
        if i == oid or card.land:
            continue
        uses: list[Cost] = []
        if seat == g.active or "Instant" in card.types or "flash" in card.kw:
            cost = cost_of(g, seat, i)
            uses = [cost]
            if card.kicker is not None:
                uses.append(cost.plus(card.kicker))
            if card.evoke is not None:
                uses.append(card.evoke)
        uses += [a.cost.less(a.less(g, seat)) if a.less is not None else a.cost for a in card.acts if a.zone == "hand"]
        uses = [c for c in uses if c.pips and c.value <= most]
        if uses:
            out.append(sorted(uses, key=lambda c: -c.value))
    return out


def _uses(g: Game, seat: int, oid: Optional[str], most: int) -> list[list[Cost]]:
    """The same of what stands on the table, ``oid`` with it once it is paid for, and of what can be cast out of the graveyard."""
    out = []
    for i in dict.fromkeys([*g.bf, *g.grave[seat], *([oid] if oid is not None else [])]):
        o = g.obj[i]
        if (o.ctl if o.zone == "bf" else o.owner) != seat:
            continue
        there = "grave" if o.zone == "grave" and i != oid else "bf"
        comes = there == "bf" and o.zone != "bf" and o.card.creature and "haste" not in o.card.kw      # it cannot tap this turn
        uses = [a.cost.less(a.less(g, seat)) if a.less is not None else a.cost for a in o.card.acts if a.zone == there and a.mana is None and not (a.tap and (comes or o.tapped))]
        if there == "grave" and o.card.flashback is not None:
            uses.append(o.card.flashback)
        uses = [c for c in uses if c.pips and c.value <= most]
        if uses:
            out.append(sorted(uses, key=lambda c: -c.value))
    return out


def pay(g: Game, seat: int, cost: Cost, oid: Optional[str] = None) -> bool:
    """Tap for ``cost``, of ``oid``. What is left untapped is what the rest of the hand can use best, and then what the table can."""
    if not cost.value:
        return True
    have = _purse(g, seat)
    want: dict[str, int] = dict.fromkeys(COLORS, 0)
    for i in g.hand[seat]:
        if i != oid:
            for pip in g.obj[i].card.cost.pips:
                for c in pip:
                    want[c] += 1
    left = {c: sum(1 for h in have if h[1] == c) for c in COLORS}
    fights = {h[0]: seen(g, h[0]).p for h in have if h[0] is not None and h[2] in (4, 5)}

    def dear(h: tuple) -> tuple:
        only = h[1] if len(h[1]) == 1 else ""
        return h[2], fights.get(h[0], 0), len(h[1]), (want.get(only, 0) > 0), want.get(only, 0) - left.get(only, 0)

    have.sort(key=dear)
    used = _match(cost.pips, have)
    if used is None or len(have) < cost.value:
        return False
    for k in used:
        if have[k][1] in left:
            left[have[k][1]] -= 1
    rest = [k for k in range(len(have)) if k not in used]
    wishes: Optional[list] = None
    asked: set[str] = set()

    def spoils(k: int) -> tuple:
        """What can no longer be paid for once this one is spent as well; and then whether anything asks for its colour."""
        kept = [have[j] for j in rest if j != k]
        can = [[next((c.value for c in uses if _match(c.pips, kept) is not None), 0) for uses in of] for of in wishes]
        return *(-n for each in can for n in (max(each, default=0), sum(each))), any(want[c] or c in asked for c in have[k][1])

    for _ in range(cost.generic):
        rest.sort(key=lambda k: dear(have[k]))
        alike: dict[str, int] = {}      # of the ones spent most gladly, one of each colour
        for k in rest:
            if have[k][2] == have[rest[0]][2]:
                alike.setdefault(have[k][1], k)
        if len(alike) > 1 and wishes is None:
            wishes = [of(g, seat, oid, len(have) - cost.value) for of in (_wishes, _uses)]
            asked = {c for uses in wishes[1] for use in uses for pip in use.pips for c in pip}
        k = min(alike.values(), key=spoils) if len(alike) > 1 and any(wishes) else rest[0]
        rest.remove(k)
        used.append(k)
        if have[k][1] in left:
            left[have[k][1]] -= 1
    spent = [have[k] for k in used]
    pool = list(g.pool[seat])
    for ident, made, _ in spent:
        if ident is None:
            pool.remove(made)
        else:
            _tap_for_mana(g, ident)
    if len(pool) != len(g.pool[seat]):
        _set_pool(g, seat, "".join(pool))
    return True


def _set_pool(g: Game, seat: int, text: str) -> None:
    g.pool = (text, g.pool[1]) if seat == 0 else (g.pool[0], text)


def _tap_for_mana(g: Game, oid: str) -> None:
    o = g.obj[oid]
    o.tapped = True
    if o.card.makes == "once":
        sacrifice(g, oid)


def cost_of(g: Game, seat: int, oid: str, how: str = "hand") -> Cost:
    card = g.obj[oid].card
    if how == "free":
        return FREE
    cost = {"flashback": card.flashback, "evoke": card.evoke}.get(how) or card.cost
    return cost.less(card.less(g, seat)) if card.less is not None else cost


# ---------------------------------------------------------------- events and triggers
def emit(g: Game, event: str, e: dict, witnesses: Optional[list[Obj]] = None) -> None:
    """Tell everything on the battlefield; what hears it waits in ``g.pending`` for the stack."""
    for o in [g.obj[i] for i in g.bf] if witnesses is None else witnesses:
        for trig in o.card.on.get(event, ()):
            if trig.when(g, o, e):
                g.pending.append(Item(id=None, kind="trigger", src=o.id, card=o.card, ctl=o.ctl, do=trig.do,
                                      specs=trig.specs, tg=(), ev=e, asks=trig.asks, label=trig.label, x=0,
                                      seen=o))


def later(g: Game, when: str, whose: int, do: Callable, data: Any, card: Card, label: str = "") -> None:
    """``do(c)`` with ``c.data`` at the next ``when``: "end" step, "upkeep" of ``whose``, or "end of combat"."""
    g.delayed += ((when, whose, do, data, card, label),)


def _due(g: Game, when: str) -> None:
    keep = []
    for entry in g.delayed:
        at, whose, do, data, card, label = entry
        if at == when and (when != "upkeep" or whose == g.active):
            g.pending.append(Item(kind="trigger", card=card, ctl=whose, do=do, specs=(), tg=(), ev={}, data=data,
                                  asks=may_ask(do), label=label, x=0, takes=data if when == "end of combat" else None))
        else:
            keep.append(entry)
    g.delayed = tuple(keep)


# ---------------------------------------------------------------- zones
def _drop(g: Game, o: Obj) -> None:
    """Take a card out of the list of the zone it is in."""
    zone = {"bf": g.bf, "exile": g.exile}.get(o.zone)
    if zone is None and o.zone in ("lib", "hand", "grave"):
        zone = getattr(g, o.zone)[o.owner]
    if zone is not None and o.id in zone:
        zone.remove(o.id)


def put_card(g: Game, oid: str, zone: str, *, bottom: bool = False, shown: bool = True) -> Obj:
    """A card that is not on the battlefield goes to ``zone``. ``shown``: both players see which card it is."""
    old = g.obj[oid]
    _drop(g, old)
    new = g.obj[oid] = Obj(oid, old.card, old.owner, zone, old.stamp + 1, old.token)
    if old.token:
        new.zone = "gone" if zone == "grave" else "away"    # both are nowhere, and only one of them has died
        return new
    if zone == "exile":
        g.exile.append(oid)
    elif zone == "lib":
        g.lib[old.owner].insert(len(g.lib[old.owner]) if bottom else 0, oid)
    else:
        getattr(g, zone)[old.owner].append(oid)
    if zone in ("hand", "lib"):
        both = g.known
        g.known = (both[0] | {oid}, both[1] | {oid}) if shown else tuple(
            k | {oid} if s == old.owner and zone == "hand" else k - {oid} for s, k in enumerate(both))
    elif old.zone == "lib":     # seen by both; an effect that asks is dealt again with it where it was
        g.known = (g.known[0] | {oid}, g.known[1] | {oid})
    g.vw = None
    return new


def leave(g: Game, oid: str, zone: str, *, bottom: bool = False, why: str = "", batch: Optional[list] = None,
          were: Optional[dict[str, Seen]] = None) -> None:
    """A permanent leaves the battlefield. ``batch`` is who was there to see it when several leave at once, ``were`` how
    big they all were then."""
    o = g.obj[oid]
    if o.zone != "bf":
        return
    watching = batch if batch is not None else [g.obj[i] for i in g.bf]
    v = (view(g) if were is None else were).get(oid)
    e = {"o": o, "p": v.p if v else 0, "t": v.t if v else 0, "kw": v.kw if v else frozenset(), "ctl": o.ctl,
         "creature": v is not None, "to": zone, "why": why, "attached": [w for w in watching if w.att == oid]}
    if oid in g.att:
        g.att.remove(oid)
    for blockers in g.blk.values():
        if oid in blockers:
            blockers.remove(oid)
    note(g, "leaves", oid, zone, why)
    put_card(g, oid, zone, bottom=bottom)
    g.left[o.ctl] += 1
    if v is not None and zone == "grave":
        g.died += 1
        emit(g, "dies", e, watching)
        if "undying" in v.kw and not o.plus and not o.token:
            g.pending.append(Item(kind="trigger", src=oid, card=o.card, ctl=o.owner, do=_undying, specs=(), tg=(),
                                  ev=e, data=(oid, g.obj[oid].stamp), asks=False, label="Undying", x=0))
    if v is not None and zone == "exile":
        emit(g, "exiled", e, watching)
    emit(g, "leaves", e, watching)
    if any(s[2] == oid or s[0] == oid for s in g.steal):
        g.steal = tuple(s for s in g.steal if s[2] != oid and s[0] != oid)
        settle_control(g)
    for held, stamp in o.link:   # "until this leaves the battlefield"
        if g.obj[held].zone == "exile" and g.obj[held].stamp == stamp:
            enter(g, held, g.obj[held].owner)


def leave_all(g: Game, oids: list[str], zone: str, why: str = "") -> None:
    """Several permanents leave together: each sees the others go."""
    were, batch = view(g), [g.obj[i] for i in g.bf]
    for oid in oids:
        leave(g, oid, zone, why=why, batch=batch, were=were)


def _undying(c: "Ctx") -> None:
    oid, stamp = c.data
    if c.g.obj[oid].zone == "grave" and c.g.obj[oid].stamp == stamp:
        enter(c.g, oid, c.g.obj[oid].owner, plus=1)


def settle_control(g: Game) -> None:
    """Everybody controls what is theirs, and what they hold for now."""
    want: dict[str, Any] = {i: None for i in g.bf}
    seat: Any
    for oid, seat, _ in g.steal:
        if oid in want:
            want[oid] = seat
    for oid, seat in want.items():
        o = g.obj[oid]
        seat = o.owner if seat is None else seat
        if o.ctl != seat:
            o.ctl, o.since = seat, g.turn
            if oid in g.att:
                g.att.remove(oid)
            for blockers in g.blk.values():
                if oid in blockers:
                    blockers.remove(oid)
            note(g, "control", oid, seat)
    g.vw = None


def take_control(g: Game, oid: Optional[str], seat: int, until: str) -> None:
    g.steal += ((oid, seat, until),)
    settle_control(g)


def enter(g: Game, oid: str, ctl: int, *, tapped: bool = False, plus: int = 0, x: int = 0, kicked: bool = False,
          marks: frozenset = frozenset(), att: Optional[str] = None, attacking: bool = False,
          c: Optional["Ctx"] = None) -> Obj:
    """A card or token comes onto the battlefield under ``ctl``."""
    old = g.obj[oid]
    _drop(g, old)
    o = g.obj[oid] = Obj(oid, old.card, old.owner, "bf", old.stamp + 1, old.token)
    o.ctl, o.since, o.tapped, o.kicked, o.marks, o.att = ctl, g.turn, tapped, kicked, marks, att
    g.bf.append(oid)
    if ctl != o.owner:
        g.steal += ((oid, ctl, oid),)
    g.vw = None
    note(g, "enters", oid, ctl)
    plus += o.card.enters(g, o, x) if o.card.enters is not None else 0
    if "Creature" in o.card.types:
        plus += sum(max(0, seen(g, i).p) for i in g.bf if i != oid and g.obj[i].ctl == ctl and g.obj[i].card.makes == "strong young")
        if not o.token:
            for _ in range(sum(1 for i in g.bf if g.obj[i].ctl == ctl and g.obj[i].card.makes == "riot")):
                if c is None or c.choose([("riot", "counter"), ("riot", "haste")], "Riot", kind="choice", source=oid,
                                         seat=ctl)[1] == "counter":
                    plus += 1
                else:
                    o.marks |= {"haste for good"}
    if plus:
        counters(g, oid, plus)
    if attacking and g.step in ("attack", "attacked", "blocks", "blocked", "damage"):
        g.att.append(oid)
        g.blk.setdefault(oid, [])
    if "evoked" in marks:       # under what it does as it enters, so that comes first
        g.pending.append(Item(kind="trigger", src=oid, card=o.card, ctl=ctl, do=_evoked, specs=(), tg=(), ev={}, x=0,
                              asks=False, label="Evoke", seen=o, takes=oid))
    emit(g, "enters", {"o": o, "id": oid, "ctl": ctl})
    return o


def _evoked(c: "Ctx") -> None:
    if c.src is not None:
        sacrifice(c.g, c.me)


def token(g: Game, name: str, ctl: int, *, tapped: bool = False, attacking: bool = False, plus: int = 0) -> str:
    oid = new_id(g, "t")
    g.obj[oid] = Obj(oid, card_named(name), ctl, "gone", token=True)
    enter(g, oid, ctl, tapped=tapped, attacking=attacking, plus=plus)
    return oid


# ---------------------------------------------------------------- what happens to players and permanents
def lose_life(g: Game, seat: int, n: int) -> None:
    if n > 0:
        g.life[seat] -= n
        note(g, "life", seat, -n)


def gain_life(g: Game, seat: int, n: int) -> None:
    if n <= 0:
        return
    n += sum(1 for i in g.bf if g.obj[i].ctl == seat and g.obj[i].card.makes == "life+1")
    g.life[seat] += n
    g.gained[seat] += n
    g.vw = None
    note(g, "life", seat, n)
    emit(g, "gain", {"seat": seat, "n": n})


def draw(g: Game, seat: int, n: int = 1) -> None:
    for _ in range(n):
        if not g.lib[seat]:
            g.drawn[seat] = -1     # from an empty library: they lose when it is next looked at
            return
        oid = g.lib[seat][0]
        known = oid in g.known[1 - seat]
        put_card(g, oid, "hand", shown=known)
        g.drawn[seat] += 1
        g.peeks[seat] += 1
        note(g, "draw", seat, oid)


def mill(g: Game, seat: int, n: int) -> list[str]:
    gone = g.lib[seat][:n]
    for oid in gone:
        put_card(g, oid, "grave")
        note(g, "mill", seat, oid)
    if gone:
        g.peeks[0] += 1
        g.peeks[1] += 1
    return gone


def shuffle(g: Game, seat: int) -> None:
    rng(g).shuffle(g.lib[seat])
    gone = set(g.lib[seat])
    g.known = (g.known[0] - gone, g.known[1] - gone)


def one_more(g: Game, seat: int) -> int:
    """How many counters more a creature of this side gets whenever it is given any."""
    return sum(1 for i in g.bf if g.obj[i].ctl == seat and g.obj[i].card.makes == "counter+1")


def counters(g: Game, oid: str, n: int) -> None:
    """Put ``n`` +1/+1 counters on a permanent."""
    o = on_bf(g, oid)
    if o is None or n <= 0:
        return
    if is_creature(o):
        n += one_more(g, o.ctl)
    o.plus += n
    g.vw = None
    note(g, "counters", oid, n)
    emit(g, "counters", {"id": oid, "n": n, "o": o})


def pump(g: Game, oid: str, p: int, t: int, words: tuple[str, ...] = ()) -> None:
    """Until end of turn."""
    o = on_bf(g, oid)
    if o is not None:
        o.ep, o.et, o.ekw = o.ep + p, o.et + t, o.ekw + words
        g.vw = None
        note(g, "pump", oid, p, t, words)


def set_tapped(g: Game, oid: str, tapped: bool) -> None:
    o = on_bf(g, oid)
    if o is not None and o.tapped != tapped:
        o.tapped = tapped
        note(g, "tap" if tapped else "untap", oid)


def sacrifice(g: Game, oid: str) -> None:
    o = g.obj[oid]
    if o.zone != "bf":
        return
    batch = [g.obj[i] for i in g.bf]
    seat = o.ctl
    leave(g, oid, "grave", why="sacrifice", batch=batch)
    emit(g, "sacrificed", {"o": o, "seat": seat}, batch)


def destroy(g: Game, oids: Iterable[str], regenerate: bool = True) -> int:
    """Destroy these together; the ones that cannot be, or that regenerate, stay. Returns how many died."""
    dying = []
    for oid in oids:
        o = on_bf(g, oid)
        if o is None or "indestructible" in o.ekw or has(g, oid, "indestructible"):
            continue
        if o.regen and regenerate:
            o.regen -= 1
            o.tapped, o.dmg, o.burnt = True, 0, False
            if oid in g.att:
                g.att.remove(oid)
            for blockers in g.blk.values():
                if oid in blockers:
                    blockers.remove(oid)
            note(g, "regenerates", oid)
            continue
        dying.append(oid)
    leave_all(g, dying, "grave", why="destroy")
    return len(dying)


def hurt(g: Game, src: Obj, words: frozenset, ref: str, n: int, *, combat: bool = False) -> int:
    """``src`` (with ``words`` as it dealt it) deals ``n`` damage to a player or a creature. Returns what was dealt."""
    if n <= 0:
        return 0
    if is_player(ref):
        seat = seat_of(ref)
        g.life[seat] -= n
        note(g, "hit", src.id, ref, n, combat)
        emit(g, "hits player", {"o": src, "id": src.id, "seat": seat, "n": n, "combat": combat})
    else:
        o = on_bf(g, ref)
        if o is None or not is_creature(o):
            return 0
        o.dmg += n
        o.burnt = o.burnt or "deathtouch" in words
        note(g, "hit", src.id, ref, n, combat)
    if "lifelink" in words:
        gain_life(g, src.ctl, n)
    emit(g, "deals damage", {"o": src, "id": src.id, "to": ref, "n": n, "combat": combat})
    return n


# ---------------------------------------------------------------- aiming
def legal_targets(g: Game, spec: Spec, seat: int, src: Optional[Obj], card: Card) -> list[str]:
    out: list[str] = []
    if spec.players:
        both = spec.players is True or callable(spec.players) and spec.players(g, seat)
        out += [PLAYERS[1 - seat], PLAYERS[seat]] if both else [PLAYERS[1 - seat]]
        if spec.ok is None:
            return out
    if spec.where == "bf":
        out += [i for i in g.bf if spec.ok(g, seat, src, g.obj[i])]
    elif spec.where == "grave":
        out += [i for pile in g.grave for i in pile if spec.ok(g, seat, src, g.obj[i])]
    elif spec.where == "stack":
        out += [it.id for it in g.stack if it.kind == "spell" and (src is None or it.src != src.id)
                and spec.ok(g, seat, src, it)]
    return out


def aims(g: Game, specs: tuple[Spec, ...], distinct: bool, seat: int, src: Optional[Obj], card: Card) -> list[tuple]:
    """Every complete choice of targets; ``None`` in the place of an optional one not taken."""
    if not specs:
        return [()]
    lists = []
    for spec in specs:
        found: list = legal_targets(g, spec, seat, src, card)
        if spec.optional:
            found = found + [None]
        if not found:
            return []
        lists.append(found)
    if len(lists) == 1:
        return [(t,) for t in lists[0]]
    out = []
    for combo in itertools.product(*lists):
        named = [t for t in combo if t is not None]
        if len(set(named)) < len(named) and distinct:
            continue
        if specs[0] is specs[-1] and _out_of_order(combo, lists[0]):
            continue
        out.append(combo)
    return out


def _out_of_order(combo: tuple, order: list) -> bool:
    """Two targets of one kind are a set, not a list: write each set down once."""
    ranks = [order.index(t) for t in combo]
    return any(a > b for a, b in zip(ranks, ranks[1:])) or any(
        a == b and combo[k] is not None for k, (a, b) in enumerate(zip(ranks, ranks[1:])))


def _stamped(g: Game, refs: tuple) -> tuple:
    return tuple((r, g.obj[r].stamp if r in g.obj else 0) if r is not None else None for r in refs)


# ---------------------------------------------------------------- what a card's rule may do
def alike(g: Game, oid: str) -> tuple:
    """Two cards with the same answer are the same card in every way the game can tell."""
    o = g.obj[oid]
    if o.zone != "bf":
        return o.card.name, o.zone, o.owner
    return (o.card.name, o.owner, o.ctl, o.token, o.tapped, o.since == g.turn, o.dmg, o.burnt, o.plus, o.ep, o.et, o.ekw, o.base,
            o.marks, o.link, o.att, oid in g.att, any(g.obj[i].att == oid for i in g.bf), len(g.blk.get(oid, ())))


class Ctx:
    """Handed to a card's rule. ``ctl`` is who controls it; ``me`` the source's id; ``ev`` what set it off."""

    __slots__ = ("g", "item", "ctl", "me", "card", "ev", "x", "kick", "mode", "data", "tg", "answers", "used", "snap", "what")
    tg: tuple[Any, ...]

    def __init__(self, g: Game, item: Any, answers: tuple = (), snap: Optional[Game] = None, what: Any = None):
        self.g, self.item, self.answers, self.used, self.snap, self.what = g, item, answers, 0, snap, what
        self.ctl, self.me, self.card, self.ev, self.x = item.ctl, item.src, item.card, item.ev, item.x
        self.kick, self.mode, self.data, self.tg = item.kick, item.mode, item.data, ()

    # who and what
    @property
    def foe(self) -> int:
        return 1 - self.ctl

    @property
    def src(self) -> Optional[Obj]:
        """The source, if it is still the permanent it was."""
        was = self.item.seen
        return on_bf(self.g, self.me, was.stamp if was is not None and was.zone == "bf" else None)

    def t(self, n: int = 0) -> Optional[str]:
        """The nth target, or None when it is gone or was not chosen."""
        return self.tg[n] if n < len(self.tg) else None

    # questions
    def choose(self, options: Iterable, prompt: str, *, kind: str = "choice", source: Optional[str] = None,
               seat: Optional[int] = None, none: str = "", of: int = 1, got: tuple = (), again: bool = False) -> Any:
        options = tuple(options)
        if len(options) == 1:
            return options[0]
        if not options:
            return None
        if self.used < len(self.answers):
            answer = self.answers[self.used]
            self.used += 1
            return answer
        if self.snap is None:
            raise RuntimeError(f"{self.card} asks a question the engine did not expect")
        raise NeedChoice(Ask(self.ctl if seat is None else seat, kind, options, prompt, source or self.me,
                             (self.snap, self.what, self.answers), none=none, of=of, got=got, again=again))

    def may(self, prompt: str) -> bool:
        return self.choose((True, False), prompt)

    def may_draw(self, prompt: str = "Draw a card?") -> bool:
        """Nobody says no to a card while there are enough of them: it is only asked where the library runs low."""
        return len(self.g.lib[self.ctl]) > ENOUGH or self.may(prompt)

    def pick(self, options: Iterable[str], prompt: str, *, optional: bool = False, seat: Optional[int] = None, none: str = "") -> Any:
        """One card or permanent of ``options``; None for none, where that is allowed (``none``: what that does)."""
        options = tuple(options)
        if optional:
            return self.choose(options + (None,) if options else (), prompt, seat=seat, none=none)
        if len(options) > 1 and len({alike(self.g, i) for i in options}) == 1:
            return options[0]       # seven Islands: no choice at all
        return self.choose(options, prompt, seat=seat)

    def picks(self, options: Iterable[str], prompt: str, n: int, *, seat: Optional[int] = None) -> tuple:
        """``n`` different ones of ``options``, or all where there are no more: one question, however many it takes."""
        options = tuple(options)
        got: tuple = ()     # said to be a tuple of any length: compiled, a plain () stays empty (build 75, 2026-12-24)
        if len(options) <= n or len({alike(self.g, i) for i in options}) == 1:
            return options[:n]
        while len(got) < n:
            got += (self.choose([i for i in options if i not in got], prompt, seat=seat, of=n, got=got),)
        return got

    def share(self, options: Iterable[str], prompt: str, n: int) -> Counter:
        """``n`` +1/+1 counters shared out among ``options``, any number to each: one question. They are seen at once, and are
        put there together, once it is known how many each gets."""
        options, goes, more = tuple(options), Counter(), one_more(self.g, self.ctl)
        for _ in range(n if options else 0):
            one = self.choose(options, prompt, of=n, got=tuple(goes.elements()), again=True)
            self.g.obj[one].plus += 1 if goes[one] else 1 + more
            goes[one] += 1
            self.g.vw = None
        for one, many in goes.items():
            self.g.obj[one].plus -= many + more
            self.g.vw = None
        return goes

    # players
    def draw(self, n: int = 1, seat: Optional[int] = None) -> None:
        draw(self.g, self.ctl if seat is None else seat, n)

    def gain(self, n: int) -> None:
        gain_life(self.g, self.ctl, n)

    def lose(self, n: int, seat: Optional[int] = None) -> None:
        lose_life(self.g, self.foe if seat is None else seat, n)

    def mill(self, n: int) -> list[str]:
        return mill(self.g, self.ctl, n)

    def scry(self, n: int) -> None:
        """All of them are seen at once, and one answer settles them: ("scry", who stays, the next draw first, who goes under)."""
        g, seat = self.g, self.ctl
        top = tuple(g.lib[seat][:n])
        if not top:
            return
        g.peeks[seat] += 1
        g.known = tuple(k | set(top) if s == seat else k for s, k in enumerate(g.known))
        begun = self.answers[self.used] if self.used < len(self.answers) else None
        if len(top) == 1 or isinstance(begun, tuple) and begun[0] in ("top", "bottom"):
            self._one_by_one(top)
            return
        ways: dict[tuple, tuple] = {}
        for k in range(len(top), -1, -1):
            for stay in itertools.permutations(top, k):     # two Islands are one and the same
                ways.setdefault(tuple(alike(g, i) for i in stay), ("scry", stay, tuple(i for i in top if i not in stay)))
        _, stay, under = self.choose(ways.values(), "Scry")
        g.lib[seat][:len(top)] = stay
        g.lib[seat].extend(under)

    def _one_by_one(self, top: tuple) -> None:
        """One card alone; and two in a match that was at this question before 2026-12-22, when each was asked about by itself."""
        g, seat = self.g, self.ctl
        keep = []
        for oid in top:
            if self.choose((("top", oid), ("bottom", oid)), "Scry", source=oid)[0] == "top":
                keep.append(oid)
            else:
                g.lib[seat].remove(oid)
                g.lib[seat].append(oid)
        if len(keep) == 2 and self.pick(keep, "Which on top?") == keep[1]:
            g.lib[seat][:2] = [keep[1], keep[0]]

    def discard(self, n: int = 1, seat: Optional[int] = None) -> int:
        seat = self.ctl if seat is None else seat
        gone = self.picks(self.g.hand[seat], "Discard", n, seat=seat)
        for oid in gone:
            put_card(self.g, oid, "grave")
            note(self.g, "discard", seat, oid)
        return len(gone)

    def sacrifice(self, ok: Callable[[Obj], bool], prompt: str = "Sacrifice") -> Optional[Obj]:
        """The controller sacrifices one of theirs; returns it as it was, with ``Seen`` in ``c.data``."""
        oid = self.pick([o.id for o in mine(self.g, self.ctl) if ok(o)], prompt)
        if oid is None:
            return None
        was = self.g.obj[oid]
        self.data = seen(self.g, oid)
        sacrifice(self.g, oid)
        return was

    # permanents
    def words(self) -> frozenset:
        was = self.item.seen
        return seen(self.g, self.me).kw if self.me and on_bf(self.g, self.me) else was.card.kw if was is not None else frozenset()

    def hurt(self, ref: Optional[str], n: int) -> int:
        """This card deals the damage (a creature with lifelink or deathtouch deals it so)."""
        if ref is None:
            return 0
        o = self.g.obj.get(self.me)
        if o is None:
            o = Obj(self.me or "", self.card, self.ctl, "gone")
        elif o.ctl != self.ctl:
            o = o.copy()
            o.ctl = self.ctl
        return hurt(self.g, o, self.words(), ref, n)

    def destroy(self, *refs: Optional[str], regenerate: bool = True) -> int:
        return destroy(self.g, [r for r in refs if r is not None], regenerate)

    def bounce(self, ref: Optional[str]) -> None:
        if ref is not None:
            leave(self.g, ref, "hand", why="return")

    def exile(self, ref: Optional[str]) -> Optional[tuple[str, int]]:
        """Exile a permanent; returns (id, stamp) to find it again, None for a token or nothing."""
        if ref is None or on_bf(self.g, ref) is None:
            return None
        leave(self.g, ref, "exile", why="exile")
        o = self.g.obj[ref]
        return (ref, o.stamp) if o.zone == "exile" else None

    def back(self, held: Optional[tuple[str, int]], ctl: Optional[int] = None) -> Optional[str]:
        """What was exiled comes back, under its owner's control unless said otherwise."""
        if held is None:
            return None
        o = self.g.obj[held[0]]
        if o.zone != "exile" or o.stamp != held[1]:
            return None
        self.enter(o.id, o.owner if ctl is None else ctl)
        return o.id

    def blink(self, ref: Optional[str], ctl: Optional[int] = None) -> Optional[str]:
        return self.back(self.exile(ref), ctl)

    def enter(self, oid: str, ctl: Optional[int] = None, **how: Any) -> Obj:
        """It comes onto the battlefield. An Aura that was not cast goes on a creature its controller chooses, and where
        there is none it stays where it is."""
        seat, card = self.ctl if ctl is None else ctl, self.g.obj[oid].card
        if card.aura is not None and how.get("att") is None:
            hosts = legal_targets(self.g, card.aura, seat, None, card)
            how["att"] = self.choose(hosts, f"{card.name} goes on", source=oid, seat=seat)
            if how["att"] is None:
                return self.g.obj[oid]
        return enter(self.g, oid, seat, c=self, **how)

    def token(self, name: str, n: int = 1, *, ctl: Optional[int] = None, **how: Any) -> list[str]:
        return [token(self.g, name, self.ctl if ctl is None else ctl, **how) for _ in range(n)]

    def put(self, ref: Optional[str], n: int = 1) -> None:
        if ref is not None:
            counters(self.g, ref, n)

    def pump(self, ref: Optional[str], p: int, t: int, *words: str) -> None:
        if ref is not None:
            pump(self.g, ref, p, t, words)

    def tap(self, ref: Optional[str], tapped: bool = True) -> None:
        if ref is not None:
            set_tapped(self.g, ref, tapped)

    def steal(self, ref: Optional[str], until: str = "end") -> None:
        if ref is not None:
            take_control(self.g, ref, self.ctl, until)

    def team(self) -> list[str]:
        return [o.id for o in creatures(self.g, self.ctl)]

    def to_hand(self, oid: Optional[str], shown: bool = True) -> None:
        if oid is not None:
            put_card(self.g, oid, "hand", shown=shown)
            note(self.g, "to hand", self.g.obj[oid].owner, oid)

    def counter(self, item_id: Optional[str]) -> None:
        """Counter a spell or ability on the stack."""
        g = self.g
        for it in g.stack:
            if it.id == item_id:
                if it.kind == "spell" and uncounterable(g, it):
                    return
                g.stack.remove(it)
                note(g, "countered", it.src)
                if it.kind == "spell":
                    put_card(g, it.src, "exile" if it.how == "flashback" else "grave")
                return

    def search_basic(self, to: str, prompt: str = "Find a basic land", *, may: bool = False) -> Optional[str]:
        """One basic land of each name is offered; the library is shuffled by the caller when it is done. ``may``: one can do
        without, which is only asked where a card on top is known and would be lost."""
        g, seat = self.g, self.ctl
        may = may and bool(g.lib[seat]) and g.lib[seat][0] in g.known[seat]
        g.peeks[seat] += 1
        first: dict[str, str] = {}
        for oid in sorted(g.lib[seat]):     # not in the library's order: that is nobody's to know
            if g.obj[oid].card.name in BASIC:
                first.setdefault(g.obj[oid].card.name, oid)
        found = self.pick([first[n] for n in sorted(first)], prompt, optional=may, none="Keep the library as it is")
        if found is not None:
            if to == "hand":
                self.to_hand(found)
            else:
                self.enter(found, tapped=True)
        return found

    def search_basics(self, n: int, prompt: str) -> None:
        """So many basic lands at once, tapped: as many of each name are offered as could be wanted."""
        g, seat = self.g, self.ctl
        g.peeks[seat] += 1
        offered: dict[str, list[str]] = {}
        for oid in sorted(g.lib[seat]):
            if g.obj[oid].card.name in BASIC and len(offered.setdefault(g.obj[oid].card.name, [])) < n:
                offered[g.obj[oid].card.name].append(oid)
        for oid in self.picks([oid for name in sorted(offered) for oid in offered[name]], prompt, n):
            self.enter(oid, tapped=True)

    def shuffle(self) -> None:
        shuffle(self.g, self.ctl)

    def cast_free(self, oid: str) -> None:
        """You may cast this card without paying: which way, or not at all."""
        ways = _casts(self.g, self.ctl, oid, "free", _purse(self.g, self.ctl))
        way = self.choose(ways + [None], f"Cast {self.g.obj[oid].card.name} free?", kind="choice", source=oid) if ways else None
        if way is not None:
            _announce(self.g, way, self)

    def later(self, when: str, do: Callable, data: Any = None, label: str = "") -> None:
        later(self.g, when, self.ctl, do, data, self.card, label)


def uncounterable(g: Game, it: Item) -> bool:
    if it.card.uncounterable is not None and it.card.uncounterable(it):
        return True
    return it.card.creature and any(g.obj[i].ctl == it.ctl and g.obj[i].card.makes == "riot" for i in g.bf)


# ---------------------------------------------------------------- moves
PASS: tuple[Any, ...] = ("pass",)


def sorcery_time(g: Game, seat: int) -> bool:
    return seat == g.active and g.step in ("main1", "main2") and not g.stack


def _casts(g: Game, seat: int, oid: str, how: str, purse: list) -> list[tuple]:
    """Every complete way to cast this card now, mana allowing."""
    o = g.obj[oid]
    card = o.card
    if card.can is not None and not card.can(g, seat):
        return []
    if g.barred and any(name == card.name and who == seat and g.turn < until for name, who, until in g.barred):
        return []
    cost = cost_of(g, seat, oid, how)
    room = len(purse)
    if how == "free":
        xs: Iterable[int] = (0,)
    elif cost.x:
        most = (room - cost.value) // cost.x
        xs = range(1, most + 1) if most > 0 and can_pay(g, seat, cost, purse) else ()
    elif card.delve:
        xs = (0,) if can_pay(g, seat, cost.less(len(g.grave[seat]) - (oid in g.grave[seat])), purse) else ()
    else:
        xs = (0,) if can_pay(g, seat, cost, purse) else ()
    if not xs:
        return []
    kicks = [False]
    if card.kicker is not None and can_pay(g, seat, cost.plus(card.kicker), purse) and (
            card.kick_can is None or card.kick_can(g, seat)):
        kicks.append(True)
    out = []
    modes = card.modes or (None,)
    for m, mode in enumerate(modes):
        if card.aura is not None:
            found = aims(g, (card.aura,), False, seat, o, card)
        elif mode is None or not mode.specs:
            found = [()]
        else:
            found = aims(g, mode.specs, mode.distinct, seat, o, card)
        for tg in found:
            for x in xs:
                for k in kicks:
                    out.append(("cast", oid, how, tg, x, k, m))
    return out


def _act_ready(g: Game, o: Obj, act: Act, seat: int, purse: list) -> bool:
    if act.tap and (o.tapped or ("Creature" in o.card.types and sick(g, o))):
        return False
    if act.slow and not sorcery_time(g, seat):
        return False
    if act.can is not None and not act.can(g, o, seat):
        return False
    cost = act.cost.less(act.less(g, seat)) if act.less is not None else act.cost
    return not cost.value or can_pay(g, seat, cost, [h for h in purse if h[0] != o.id] if act.tap else purse)


def _acts(g: Game, seat: int, purse: list, window: str = "") -> list[tuple]:
    """Activated abilities. In a ``window`` only the ones that make that moment worth a question."""
    out = []
    places = [(i, "bf") for i in g.bf if g.obj[i].ctl == seat] + [(i, "hand") for i in g.hand[seat]] + [
        (i, "grave") for i in g.grave[seat]]
    for oid, zone in places:
        o = g.obj[oid]
        for n, act in enumerate(o.card.acts):
            if act.zone != zone or (window and window not in act.stops) or act.mana is not None:
                continue
            if _act_ready(g, o, act, seat, purse):
                out += [("act", oid, n, tg) for tg in aims(g, act.specs, False, seat, o, o.card)]
    return out


def priority_moves(g: Game, seat: int, window: str = "") -> list[tuple]:
    """What a player with priority may do besides passing. With ``window``, only what makes it worth stopping for."""
    purse = _purse(g, seat)
    slow = sorcery_time(g, seat)
    out: list[tuple] = []
    if slow and g.lands[seat] < 1:
        out += [("land", i) for i in g.hand[seat] if g.obj[i].card.land]
        out += [("land", i) for i, who, turn in g.free if who == seat and turn == g.turn and g.obj[i].zone == "exile"
                and g.obj[i].card.land]
    ways = [(i, "hand") for i in g.hand[seat]]
    ways += [(i, "flashback") for i in g.grave[seat] if g.obj[i].card.flashback is not None]
    ways += [(i, "free") for i, who, turn in g.free if who == seat and turn == g.turn and g.obj[i].zone == "exile"]
    for oid, how in ways:
        card = g.obj[oid].card
        if card.land or not (slow or "Instant" in card.types or "flash" in card.kw):
            continue
        if window and window not in card.stops:
            continue
        out += _casts(g, seat, oid, how, purse)
        if how == "hand" and card.evoke is not None:
            out += _casts(g, seat, oid, "evoke", purse)
    out += _acts(g, seat, purse, window)
    if slow:
        for i in g.bf:
            o = g.obj[i]
            if o.ctl == seat:
                out += [("mana", i, n) for n, act in enumerate(o.card.acts)
                        if act.mana is not None and _act_ready(g, o, act, seat, purse) and act.mana(g, o)]
    return out


def moves(g: Game) -> list[tuple]:
    """Every answer to the open question (attacks and blocks up to ``LIST_CAP``)."""
    a = g.ask
    if a is None:
        return []
    if a.kind == "main":
        return [PASS] + priority_moves(g, a.seat)
    if a.kind == "respond":
        return [PASS] + priority_moves(g, a.seat)
    if a.kind == "attack":
        return attacks(g)
    if a.kind == "block":
        return blocks(g)
    if a.kind == "mulligan":
        return [("keep",), ("mulligan",)]
    return [("pick", option) for option in a.options]


# ---------------------------------------------------------------- doing a move
def apply(g: Game, move: tuple) -> None:
    """Answer the open question with ``move`` and play on to the next one. Raises ``ValueError`` on a move that is
    not one; ``check`` says so without trying."""
    ask, kind = g.ask, move[0]
    if ask is None:
        raise ValueError("the game is over")
    g.ask = None
    if kind == "pick":
        _picked(g, ask, move[1])
    elif kind == "pass":
        if ask.kind == "main":
            _set_pool(g, ask.seat, "")
            g.step = "to combat" if g.step == "main1" else "to end"
        else:
            g.passed |= 1 << ask.seat
    elif kind == "land":
        g.lands[ask.seat] += 1
        g.free = tuple(f for f in g.free if f[0] != move[1])
        enter(g, move[1], ask.seat)
    elif kind in ("cast", "act"):
        g.passed = 0
        _run(g, (kind, move, ask.seat), ())
    elif kind == "mana":
        o = g.obj[move[1]]
        made = o.card.acts[move[2]].mana(g, o)
        set_tapped(g, o.id, True)
        _set_pool(g, ask.seat, g.pool[ask.seat] + made)
    elif kind == "attack":
        _attack(g, move[1])
    elif kind == "block":
        _block(g, move[1])
    elif kind in ("keep", "mulligan"):
        _hand_answer(g, kind)
    else:
        raise ValueError(f"unknown move {move!r}")
    if kind in ("land", "mana", "keep", "mulligan") or (kind == "pick" and ask.resume is None):
        tell(g, "did", move[1] if kind in ("land", "mana") else ask.source, by=ask.seat)
    advance(g)


def _picked(g: Game, ask: Ask, option: Any) -> None:
    if option not in ask.options:
        raise ValueError(f"{option!r} is not offered")
    if ask.resume is None:
        STEP_ANSWER[ask.window](g, ask, option)
        return
    snap, what, answers = ask.resume
    quiet, silent = g.quiet, g.log is None
    g.become(clone(snap))
    g.quiet = quiet
    if silent:
        g.log = None
    _run(g, what, answers + (option,), snap)
    if g.log is not None:
        g.log = g.log[ask.logged:]     # what was told before the question is not told again


def _run(g: Game, what: tuple, answers: tuple, snap: Optional[Game] = None) -> None:
    """Resolve an item or announce a move. A question on the way leaves the position half-done and ``g.ask`` set."""
    kind, thing, begun = what[0], what[1], len(g.log or ())
    if snap is None and _asks(g, what):
        snap = clone(g)
    try:
        if kind == "resolve":
            _resolve(g, Ctx(g, thing, answers, snap, what))
        else:
            o = g.obj[thing[1]]
            item = Item(kind="announce", src=o.id, card=o.card, ctl=what[2], seen=o, x=0)
            _announce(g, thing, Ctx(g, item, answers, snap, what))
    except NeedChoice as need:
        g.ask = need.ask
        g.ask.logged = len(g.log) if g.log is not None else 0
    else:
        if kind == "resolve":
            tell(g, "resolve", thing.src, by=thing.ctl, spell=thing.kind == "spell", at=tuple(t[0] for t in thing.tg if t is not None),
                 name=thing.card.name, thrown=tuple(n[1:] for n in (g.log or ())[begun:] if n[0] == "discard"))
        else:
            tell(g, kind, thing[1], by=what[2])


def _asks(g: Game, what: tuple) -> bool:
    if any(g.obj[i].card.makes == "riot" for i in g.bf):
        return True
    if what[0] == "resolve":
        return bool(what[1].asks)
    card = g.obj[what[1][1]].card
    if what[0] == "act":
        return card.acts[what[1][2]].asks
    return bool(card.delve or may_ask(card.pay) or (what[1][5] and may_ask(card.kick_pay)))


def _announce(g: Game, move: tuple, c: Ctx) -> None:
    """Pay for a spell or ability and put it on the stack."""
    seat = c.ctl
    o = g.obj[move[1]]
    card = o.card
    if move[0] == "act":
        act = card.acts[move[2]]
        cost = act.cost.less(act.less(g, seat)) if act.less is not None else act.cost
        tg: tuple[Any, ...] = _stamped(g, move[3])
        was = o.copy()
        data = seen(g, o.id)
        if act.tap:
            set_tapped(g, o.id, True)
        if not pay(g, seat, cost, o.id):
            raise ValueError(f"{card.name}: not enough mana")
        c.data = data
        if act.pay is not None:
            act.pay(c)
        if act.swap:
            leave(g, tg[0][0], "hand", why="swap")
            tg = ()
        item = Item(id=new_id(g, "s"), kind="ability", src=o.id, card=card, ctl=seat, do=act.do, specs=act.specs if tg else (),
                    tg=tg, ev={}, x=0, mode=move[2], asks=act.asks, label=act.label, seen=was, data=c.data)
        note(g, "ability", o.id, seat)
        g.stack.append(item)
        _aimed(g, item)
        return
    _, _, how, refs, x, kick, m = move
    cost = cost_of(g, seat, o.id, how).with_x(x)
    if kick:
        cost = cost.plus(card.kicker)
    c.data = None
    tg = _stamped(g, refs)
    if card.delve and how != "free":
        cost = cost.less(_delve(g, c, o.id, cost))
    if not pay(g, seat, cost, o.id):
        raise ValueError(f"{card.name}: not enough mana")
    if kick and card.kick_pay is not None:
        card.kick_pay(c)
    if card.pay is not None:
        card.pay(c)
    main = seat == g.active and g.step in ("main1", "main2")
    g.free = tuple(f for f in g.free if f[0] != o.id)
    _drop(g, o)
    new = g.obj[o.id] = Obj(o.id, card, o.owner, "stack", o.stamp + 1)
    new.ctl = seat
    g.vw = None
    mode = card.modes[m] if card.modes else None
    item = Item(id=new_id(g, "s"), kind="spell", src=o.id, card=card, ctl=seat, do=mode.do if mode else None,
                specs=(card.aura,) if card.aura is not None else mode.specs if mode else (), tg=tg, ev={}, x=x,
                kick=kick, mode=m, how=how, asks=bool(mode and mode.asks), seen=new, main=main, data=c.data)
    note(g, "cast", o.id, seat)
    g.stack.append(item)
    _aimed(g, item)
    emit(g, "cast", {"card": card, "seat": seat, "id": o.id})
    if card.cascade:
        g.pending.append(Item(kind="trigger", src=o.id, card=card, ctl=seat, do=_cascade, specs=(), tg=(), ev={},
                              asks=True, label="Cascade", x=0, seen=new))


def _delve(g: Game, c: Ctx, oid: str, cost: Cost) -> int:
    """Exile cards from the graveyard one at a time; "Done" once the rest can be paid."""
    seat, n = c.ctl, 0
    while n < cost.generic:
        pile = [i for i in g.grave[seat] if i != oid]
        done = can_pay(g, seat, cost.less(n))
        if not pile:
            break
        got = c.pick(pile, "Delve: exile a card", optional=done)
        if got is None:
            break
        put_card(g, got, "exile")
        n += 1
    return n


def _aimed(g: Game, item: Item) -> None:
    """Something became a target: what minds that says so (Phantasmal Dragon)."""
    for t in item.tg:
        o = on_bf(g, t[0]) if t is not None else None
        if o is None:
            continue
        emit(g, "targeted", {"id": o.id, "seat": item.ctl}, [o])


def unless_paid(c: Ctx, item_id: str, seat: int, n: int) -> None:
    """Counter it unless that player pays ``n``."""
    cost = Cost((), n)
    if can_pay(c.g, seat, cost) and c.choose((True, False), f"Pay {n}?", seat=seat):
        pay(c.g, seat, cost)
    else:
        c.counter(item_id)


def _cascade(c: Ctx) -> None:
    g, seat, gone = c.g, c.ctl, []
    found = None
    while g.lib[seat]:
        oid = g.lib[seat][0]
        put_card(g, oid, "exile")
        gone.append(oid)
        g.peeks[0] += 1
        g.peeks[1] += 1
        if not g.obj[oid].card.land and g.obj[oid].card.mv < c.card.mv:
            found = oid
            break
    if found is not None:
        c.cast_free(found)
    rest = [i for i in gone if g.obj[i].zone == "exile"]
    rng(g).shuffle(rest)
    for oid in rest:
        put_card(g, oid, "lib", bottom=True, shown=False)


# ---------------------------------------------------------------- resolving
def _resolve(g: Game, c: Ctx) -> None:
    it: Item = c.item
    refs = []
    for spec, t in zip(it.specs, it.tg):
        refs.append(None if t is None else _still(g, it, spec, t))
    c.tg = tuple(refs)
    aimed = [t for t in it.tg if t is not None]
    missed = bool(aimed) and not any(r is not None for r in refs)
    note(g, "resolve", it.src, it.kind, it.id)
    if it.kind != "spell":
        if not missed:
            faults.skips(it.do, it.card.name)(c)
        return
    permanent = not is_spellcard(it.card)
    if permanent:
        if missed and it.card.aura is not None:
            put_card(g, it.src, "grave")
            return
        c.enter(it.src, it.ctl, x=it.x, kicked=bool(it.kick), att=c.t(0) if it.card.aura is not None else None,
                marks=frozenset({"evoked"}) if it.how == "evoke" else frozenset())
        return
    if not missed:
        faults.skips(it.do, it.card.name)(c)
    if g.obj[it.src].zone != "stack":
        return
    if it.how == "flashback":
        put_card(g, it.src, "exile")
    elif it.card.rebound and it.how == "hand" and not missed:
        put_card(g, it.src, "exile")
        later(g, "upkeep", it.ctl, _rebound, (it.src, g.obj[it.src].stamp), it.card, "Rebound")
    else:
        put_card(g, it.src, "grave")


def _rebound(c: Ctx) -> None:
    oid, stamp = c.data
    if c.g.obj[oid].zone == "exile" and c.g.obj[oid].stamp == stamp:
        c.cast_free(oid)


def _still(g: Game, it: Item, spec: Spec, t: tuple) -> Optional[str]:
    """The target if it is still a legal one."""
    ref, stamp = t
    if is_player(ref):
        return ref
    if spec.where == "stack":
        return ref if any(s.id == ref for s in g.stack) else None
    o = g.obj.get(ref)
    if o is None or o.stamp != stamp or o.zone != spec.where:
        return None
    src = g.obj.get(it.src) if it.src else None
    if not spec.ok(g, it.ctl, src, o):
        return None
    return ref


# ---------------------------------------------------------------- playing on
def falls(o: Obj, v: Seen) -> str:
    """Whether a creature that is ``v`` now goes to the graveyard by itself: it is "gone", or "killed" by what it has taken."""
    if v.t <= 0:
        return "gone"
    return "killed" if (o.dmg >= v.t or (o.burnt and o.dmg)) and "indestructible" not in v.kw else ""


def state_based(g: Game) -> bool:
    """What the rules do by themselves. True when something happened."""
    dead = [s for s in (0, 1) if g.life[s] <= 0 or g.drawn[s] < 0]
    if dead:
        g.over = -1 if len(dead) == 2 else 1 - dead[0]
        g.cause = "life" if any(g.life[s] <= 0 for s in dead) else "empty library"
        return True
    vw = view(g)
    gone, killed = [], []
    for i in g.bf:
        o = g.obj[i]
        v = vw.get(i)
        if v is not None and (how := falls(o, v)):
            (gone if how == "gone" else killed).append(i)
        if o.att is not None:
            host = on_bf(g, o.att)
            if host is None or not is_creature(host):
                if o.card.aura is not None:
                    gone.append(i)
                else:
                    o.att = None
                    g.vw = None
                    return True
        if "Legendary" in o.card.supers and any(
                j != i and g.obj[j].ctl == o.ctl and g.obj[j].card is o.card and g.obj[j].stamp >= 0 for j in g.bf[g.bf.index(i) + 1:]):
            gone.append(i)      # the older of two goes
    if not gone and not killed:
        return False
    saved = [i for i in killed if g.obj[i].regen]
    for i in saved:
        destroy(g, [i])
    leave_all(g, gone + [i for i in killed if i not in saved], "grave", why="dies")
    return True


def _place_trigger(g: Game) -> None:
    """The next waiting trigger goes on the stack: the active player's first, each with its targets chosen."""
    k = next((k for k, it in enumerate(g.pending) if it.ctl == g.active), 0)
    it = g.pending.pop(k)
    if it.specs:
        src = g.obj.get(it.src) if it.src else None
        picked: tuple = it.tg
        n = len(picked)
        if n < len(it.specs):
            options: list[Any] = [r for r in legal_targets(g, it.specs[n], it.ctl, src, it.card) if r not in picked]
            if it.specs[n].optional and options:
                options += _instead(it.specs[n]) or [None]
            if not options:
                if n == 0 and not it.specs[n].optional:
                    return               # nothing to aim at: the ability is gone
                it = it.replace(tg=picked + (None,) * (len(it.specs) - n))
            elif len(options) == 1:
                g.pending.insert(0, it.replace(tg=picked + (options[0],)))
                return
            else:
                g.pending.insert(0, it)
                none, first = it.specs[n].optional, n
                while first and it.specs[first - 1] is it.specs[n]:
                    first -= 1
                last = n + 1        # "up to two" is one question, as long as there are two
                while last < len(it.specs) and it.specs[last] is it.specs[n] and last - n < sum(r is not None for r in options):
                    last += 1
                g.ask = Ask(it.ctl, "target", tuple(options), it.specs[n].label, it.src, window="trigger",
                            none=none if isinstance(none, str) else "", of=last - first, got=picked[first:])
                return
        it = it.replace(tg=_stamped(g, it.tg))
    it = it.replace(id=new_id(g, "s"))
    g.stack.append(it)
    note(g, "trigger", it.src, it.label)
    if it.card.makes == "exert" and any(it.tg) and (src := on_bf(g, it.src, it.seen.stamp)) is not None:
        src.marks |= {"stays tapped"}       # whatever becomes of its target
    tell(g, "trigger", it.src, by=it.ctl, item=it.id, name=it.card.name)
    _aimed(g, it)


def _instead(spec: Spec) -> list[tuple[str, str]]:
    """What may be done instead of aiming, where that is several things to choose from."""
    return [("mode", way) for way in spec.optional] if isinstance(spec.optional, tuple) else []


def being_aimed(g: Game, seat: int) -> Optional[Item]:
    """The waiting ability of this player's whose targets are being chosen, one after another."""
    return next((it for it in g.pending if it.ctl == seat and it.specs and len(it.tg) < len(it.specs)), None)


def _trigger_target(g: Game, ask: Ask, option: Any) -> None:
    it = being_aimed(g, ask.seat)
    assert it is not None
    if isinstance(option, tuple):
        it, option, was = it.replace(mode=1 + _instead(it.specs[len(it.tg)]).index(option)), None, it
    else:
        was = it
    more = 1 if option is not None else len(it.specs) - len(it.tg)   # "no more" ends an "up to two"
    g.pending[g.pending.index(was)] = it.replace(tg=it.tg + (option,) * more)


def _takes_mine(g: Game, it: Item) -> bool:
    """Whether this is about to take a permanent of its own controller's off the table."""
    return on_bf(g, it.takes, it.seen.stamp if it.seen is not None else None) is not None


def _window(g: Game, name: str) -> bool:
    """Ask each player who has something for this moment. False when nobody (more) does."""
    for seat in (g.active, 1 - g.active):
        if g.passed >> seat & 1:
            continue
        if g.quiet is not None and seat != g.quiet:
            g.passed |= 1 << seat       # a look ahead: the other side does not answer
            tell(g, "unasked", seat=seat, window=name)
            continue
        if name == "stack" and g.stack[-1].ctl == seat and not _takes_mine(g, g.stack[-1]):
            g.passed |= 1 << seat
            continue
        if worth_asking(g, seat, name):
            g.ask = Ask(seat, "respond", window=name)
            return True
        g.passed |= 1 << seat
    return False


STOPS = {"stack": "both", "combat": "foe", "attack": "foe", "blocks": "both", "end": "foe"}


def armed(g: Game, seat: int, name: str) -> bool:
    """Whether for all anybody can see this player could answer now: a card and mana, or something on the table."""
    return bool(g.hand[seat] and sources(g, seat)) or bool(_acts(g, seat, _purse(g, seat), name))


def on_table_to_answer(g: Game, seat: int) -> list[str]:
    """What this player has on the table and could use and pay for in the middle of a fight, for all to see."""
    return list(dict.fromkeys(m[1] for m in _acts(g, seat, _purse(g, seat)) if g.obj[m[1]].zone == "bf" and not g.obj[m[1]].card.acts[m[2]].slow))


def worth_asking(g: Game, seat: int, name: str) -> bool:
    if name == "combat" and seat == g.active:
        return False
    if g.wary >> seat & 1:
        return bool(priority_moves(g, seat))
    if STOPS[name] == "foe" and seat == g.active:
        return False
    for i in g.hand[seat]:
        card = g.obj[i].card
        if name in card.stops or any(name in a.stops for a in card.acts):
            break
    else:
        if not any(name in a.stops for i in g.bf if g.obj[i].ctl == seat for a in g.obj[i].card.acts) and not any(
                name in g.obj[i].card.stops and g.obj[i].card.flashback for i in g.grave[seat]) and not any(
                name in a.stops for i in g.grave[seat] for a in g.obj[i].card.acts):
            return False
    return bool(priority_moves(g, seat, name))


def advance(g: Game) -> None:
    """Play on until somebody has something to decide, or the game is over."""
    for _ in range(5000):
        if g.ask is not None or g.over is not None:
            return
        if state_based(g):
            continue
        if g.pending:
            _place_trigger(g)
            continue
        if g.stack:
            if _window(g, "stack"):
                return
            g.passed = 0
            item = g.stack.pop()
            _run(g, ("resolve", item), ())
            continue
        STEP[g.step](g)
    raise RuntimeError("the game does not come to rest")


def _to(g: Game, step: str) -> None:
    g.step, g.passed = step, 0


def _untap(g: Game) -> None:
    g.turn += 1
    if g.turn > 1:
        g.active = 1 - g.active
    g.lands, g.gained, g.left, g.died, g.attacked = [0, 0], [0, 0], [0, 0], 0, False
    g.drawn = [0, 0]
    g.vw = None
    note(g, "turn", g.turn, g.active)
    tell(g, "turn")
    for i in g.bf:
        o = g.obj[i]
        if o.ctl != g.active:
            continue
        if "stays tapped" in o.marks:
            o.marks -= {"stays tapped"}
            continue
        if o.tapped and not any(g.obj[j].att == i and g.obj[j].card.makes == "holds" for j in g.bf):
            o.tapped = False
    emit(g, "upkeep", {"seat": g.active})
    _due(g, "upkeep")
    _to(g, "draw")


def _draw_step(g: Game) -> None:
    if g.turn > 1:
        draw(g, g.active)
    _to(g, "main1")


def _main(g: Game) -> None:
    g.ask = Ask(g.active, "main", window=g.step)


def _begin_combat(g: Game) -> None:
    emit(g, "combat", {"seat": g.active})
    _to(g, "attack")


def can_attack(g: Game, seat: int) -> list[str]:
    vw = view(g)
    return [o.id for o in mine(g, seat) if o.id in vw and not o.tapped and "defender" not in vw[o.id].kw
            and (o.since < g.turn or "haste" in vw[o.id].kw)]


def _attack_step(g: Game) -> None:
    if not can_attack(g, g.active):
        _to(g, "to end")
        return
    if g.wary >> (1 - g.active) & 1 and _window(g, "combat"):
        return
    g.ask = Ask(g.active, "attack")


def must_attack(g: Game) -> list[str]:
    return [i for i in can_attack(g, g.active) if "must attack" in g.obj[i].marks or has(g, i, "must attack")]


def attacks(g: Game) -> list[tuple]:
    able, must = can_attack(g, g.active), must_attack(g)
    free = [i for i in able if i not in must]
    out = []
    for n in range(len(free) + 1):
        for group in itertools.combinations(free, n):
            out.append(("attack", tuple(i for i in able if i in must or i in group)))
            if len(out) >= LIST_CAP:
                return out
    return out


def check_attack(g: Game, group: tuple[str, ...]) -> Optional[str]:
    able = can_attack(g, g.active)
    if any(i not in able for i in group) or len(set(group)) < len(group):
        return "It cannot attack"
    if any(i not in group for i in must_attack(g)):
        return "It must attack"
    return None


def _attack(g: Game, group: tuple[str, ...]) -> None:
    refused = check_attack(g, group)
    if refused:
        raise ValueError(refused)
    if not group:
        _to(g, "end of combat")
        return
    g.att = list(group)
    g.blk = {i: [] for i in group}
    g.attacked = True
    for i in group:
        if not has(g, i, "vigilance"):
            g.obj[i].tapped = True
    g.vw = None
    note(g, "attack", tuple(group))
    for i in group:
        emit(g, "attacks", {"id": i, "all": tuple(group)})
    _to(g, "attacked")
    tell(g, "attack", sent=tuple(group))


def _attacked(g: Game) -> None:
    if not _window(g, "attack"):
        _to(g, "blocks")


def can_block(g: Game, blocker: str, attacker: str) -> bool:
    vw = view(g)
    a, b = vw.get(attacker), vw.get(blocker)
    if a is None or b is None or g.obj[blocker].tapped or "cannot block" in b.kw or "unblockable" in a.kw:
        return False
    if "flying" in a.kw and "flying" not in b.kw and "reach" not in b.kw:
        return False
    if ("shadow" in a.kw) != ("shadow" in b.kw):
        return False
    if "too big for power 2" in a.kw and b.p <= 2:
        return False
    return not ("past walls" in a.kw and "Wall" in g.obj[blocker].card.subs)


def block_pairs(g: Game) -> list[tuple[str, str]]:
    """Who may block whom in some whole block: with one creature against menace there is none, and nobody is asked."""
    pairs = [(o.id, a) for o in creatures(g, 1 - g.active) for a in g.att if can_block(g, o.id, a)]
    able = Counter(a for _, a in pairs)
    return [(b, a) for b, a in pairs if able[a] > 1 or not has(g, a, "menace")]


def _block_step(g: Game) -> None:
    if not g.att:
        _to(g, "end of combat")
    elif block_pairs(g):
        g.ask = Ask(1 - g.active, "block")
    else:
        _block(g, ())


def check_blocks(g: Game, pairs: tuple[tuple[str, str], ...]) -> Optional[str]:
    if len({b for b, _ in pairs}) < len(pairs):
        return "A creature blocks one attacker"
    for b, a in pairs:
        if a not in g.att or on_bf(g, b) is None or g.obj[b].ctl == g.active or not can_block(g, b, a):
            return "It cannot block that"
    for a in {a for _, a in pairs}:
        if has(g, a, "menace") and sum(1 for _, x in pairs if x == a) < 2:
            return "Menace: it takes two to block it"
    return None


def blocks(g: Game) -> list[tuple]:
    pairs = block_pairs(g)
    by: dict[str, list[str]] = {}
    for b, a in pairs:
        by.setdefault(b, []).append(a)
    out = []
    names = list(by)
    for n in range(len(names) + 1):
        for group in itertools.combinations(names, n):
            for aim in itertools.product(*(by[b] for b in group)):
                laid = tuple(zip(group, aim))
                if check_blocks(g, laid) is None:
                    out.append(("block", laid))
                    if len(out) >= LIST_CAP:
                        return out
    return out


def _block(g: Game, pairs: tuple[tuple[str, str], ...]) -> None:
    refused = check_blocks(g, pairs)
    if refused:
        raise ValueError(refused)
    for b, a in pairs:
        g.blk[a].append(b)
    for a in {a for _, a in pairs}:
        g.obj[a].marks |= {"blocked"}
    if pairs:
        note(g, "block", tuple(pairs))
        for b, a in pairs:
            emit(g, "blocks", {"id": b, "attacker": a}, [g.obj[b]])
    g.fs = ()
    _to(g, "blocked")
    if pairs:
        tell(g, "block", blocks=tuple(pairs))


def _blocked(g: Game) -> None:
    if not _window(g, "blocks"):
        _to(g, "damage")


def _damage_step(g: Game) -> None:
    """First strike, then the rest. Where an attacker cannot kill all its blockers, its player says who is first."""
    vw = view(g)
    fighting = [i for i in g.att] + [b for bs in g.blk.values() for b in bs]
    quick = [i for i in fighting if i in vw and vw[i].kw & {"first strike", "double strike"}]
    if not g.fs and quick:
        striking, now = set(quick), "first"
    else:
        striking = {i for i in fighting if i in vw and (i not in g.fs or "double strike" in vw[i].kw)}
        now = "last"
    for a in g.att:
        waiting = unsorted(g, a) if a in striking and len(g.blk.get(a, ())) > 1 else ()
        if waiting:
            g.ask = Ask(g.active, "choice", waiting, "Who is hit next?" if a in g.sorted else "Who is hit first?", a,
                        window="order")
            return
    g.sorted = ()
    blows = []
    for a in g.att:
        if a in striking:
            blows += _assign(g, a)
    for a, bs in g.blk.items():
        if a in g.att:
            blows += [(b, a, vw[b].p) for b in bs if b in striking and b in vw]
    who = {i: (g.obj[i], vw[i].kw) for i, _, _ in blows}
    for i, ref, n in blows:
        hurt(g, *who[i], ref, n, combat=True)
    if any(is_player(ref) and n > 0 for _, ref, n in blows):
        emit(g, "combat hits", {"ids": tuple(i for i, ref, n in blows if is_player(ref) and n > 0), "seat": 1 - g.active})
    if now == "first":
        g.fs = tuple(quick)
        _to(g, "blocked")     # both may answer again before the rest is dealt
        g.passed = 3 if not any(worth_asking(g, s, "blocks") for s in (0, 1)) else 0
    else:
        _to(g, "end of combat")
    if blows:
        tell(g, "damage", first=now == "first", strikes=tuple(b for b in blows if b[2] > 0))


def _lethal(g: Game, a: str, b: str) -> int:
    v = seen(g, b)
    if "deathtouch" in seen(g, a).kw:
        return 1
    return max(0, v.t - g.obj[b].dmg)


def _assign(g: Game, a: str) -> list[tuple[str, str, int]]:
    v, blockers = seen(g, a), g.blk.get(a, [])
    foe = PLAYERS[1 - g.active]
    if not blockers:
        if "blocked" in g.obj[a].marks and "trample" not in v.kw:
            return []
        return [(a, foe, v.p)]
    out, left = [], v.p
    for k, b in enumerate(blockers):
        last = k == len(blockers) - 1 and "trample" not in v.kw
        n = left if last else min(left, _lethal(g, a, b))
        out.append((a, b, n))
        left -= n
    if left > 0 and "trample" in v.kw:
        out.append((a, foe, left))
    return out


def unsorted(g: Game, a: str) -> tuple[str, ...]:
    """The blockers of ``a`` whose order still decides who dies."""
    line, done = g.blk[a], g.sorted.count(a)
    left = seen(g, a).p - sum(_lethal(g, a, b) for b in line[:done])
    rest = {b: _lethal(g, a, b) for b in line[done:]}
    return tuple(rest) if len(rest) > 1 and sum(rest.values()) > left and min(rest.values()) <= left else ()


def _order_answer(g: Game, ask: Ask, option: str) -> None:
    line, done = g.blk[ask.source], g.sorted.count(ask.source)
    line.remove(option)
    line.insert(done, option)
    g.sorted += (ask.source,)


def _end_combat(g: Game) -> None:
    for i in g.bf:
        if "blocked" in g.obj[i].marks:
            g.obj[i].marks -= {"blocked"}
    g.att, g.blk, g.fs, g.sorted = [], {}, (), ()
    g.vw = None
    _due(g, "end of combat")
    _to(g, "main2")


def _to_combat(g: Game) -> None:
    """Combat, where anybody could attack or something waits for it; otherwise the turn is over."""
    waits = any("combat" in g.obj[i].card.on for i in g.bf if g.obj[i].ctl == g.active)
    _to(g, "combat" if waits or can_attack(g, g.active) else "to end")


def _to_end(g: Game) -> None:
    _set_pool(g, 0, "")
    _set_pool(g, 1, "")
    emit(g, "end", {"seat": g.active})
    _due(g, "end")
    _to(g, "end")


def _end_step(g: Game) -> None:
    if not _window(g, "end"):
        _to(g, "cleanup")


def keeps(g: Game, seat: int) -> int:
    """How many cards a hand may hold as its owner's turn ends: seven, and the card won from a deck it beat beside them."""
    return HAND_SIZE + sum(1 for i in g.hand[seat] if i in g.prize)


def _cleanup(g: Game) -> None:
    hand, most = g.hand[g.active], keeps(g, g.active)
    if len(hand) > most:
        g.ask = Ask(g.active, "choice", tuple(hand), f"Discard down to {'seven' if most == HAND_SIZE else 'eight'}", window="cleanup", of=len(hand) - most)
        return
    for i in g.bf:
        o = g.obj[i]
        o.dmg, o.burnt, o.regen, o.ep, o.et, o.ekw = 0, False, 0, 0, 0, ()
        if o.marks:
            o.marks -= {"crewed", "must attack"}
    g.vw = None
    if any(s[2] == "end" for s in g.steal):
        g.steal = tuple(s for s in g.steal if s[2] != "end")
        settle_control(g)
    _to(g, "untap")


def _more_of(g: Game, ask: Ask, option: str) -> tuple:
    """All that was chosen, once it is; until then what is left of the same question is asked, and that is nothing."""
    got = ask.got + (option,)
    if len(got) == ask.of:
        return got
    g.ask = Ask(ask.seat, ask.kind, tuple(o for o in ask.options if o != option), ask.prompt, window=ask.window, of=ask.of, got=got)
    return ()


def _cleanup_answer(g: Game, ask: Ask, option: str) -> None:
    for oid in _more_of(g, ask, option):
        put_card(g, oid, "grave")
        note(g, "discard", ask.seat, oid)


# ---------------------------------------------------------------- the opening hand
def _mulligan(g: Game) -> None:
    seat, taken = g.mull
    if seat > 1:
        _to(g, "untap")
        return
    g.ask = Ask(seat, "mulligan")


def _deal(g: Game, seat: int) -> None:
    shuffle(g, seat)
    draw(g, seat, HAND_SIZE)
    g.drawn[seat] = 0


def _hand_answer(g: Game, kind: str) -> None:
    seat, taken = g.mull
    if kind == "mulligan" and taken < 5:
        for oid in list(g.hand[seat]):
            if oid not in g.prize:
                put_card(g, oid, "lib", shown=False)
        _deal(g, seat)
        g.mull = (seat, taken + 1)
    else:
        _bottoms(g, seat, taken)


def _bottoms(g: Game, seat: int, left: int) -> None:
    if left:
        g.mull = (seat, left)
        g.ask = Ask(seat, "choice", tuple(g.hand[seat]), "Put a card on the bottom", window="bottom", of=left)
    else:
        g.mull = (seat + 1, 0)


def _bottom_answer(g: Game, ask: Ask, option: str) -> None:
    under = _more_of(g, ask, option)
    for oid in under:
        put_card(g, oid, "lib", bottom=True, shown=False)
        g.known = tuple(k | {oid} if s == ask.seat else k for s, k in enumerate(g.known))
    if under:
        _bottoms(g, ask.seat, 0)


STEP = {"mulligan": _mulligan, "untap": _untap, "draw": _draw_step, "main1": _main, "to combat": _to_combat,
        "combat": _begin_combat, "attack": _attack_step, "attacked": _attacked, "blocks": _block_step,
        "blocked": _blocked, "damage": _damage_step, "end of combat": _end_combat, "main2": _main, "to end": _to_end,
        "end": _end_step, "cleanup": _cleanup}
STEP_ANSWER = {"trigger": _trigger_target, "order": _order_answer, "cleanup": _cleanup_answer, "bottom": _bottom_answer}


def new_game(lists: tuple[Any, Any], seed: int, prizes: tuple[Optional[str], Optional[str]] = (None, None)) -> Game:
    """Deal two lists of card names; seat 0 plays first. Stands at the first opening hand. ``prizes``: a card for each
    seat that is not in its list and lies in its first hand on top of the seven, for both to see."""
    g = Game(seed)
    for seat, names in enumerate(lists):
        for name in rng(g).sample(names, len(names)):       # an id says nothing about its card
            oid = new_id(g)
            g.obj[oid] = Obj(oid, card_named(name), seat, "lib")
            g.lib[seat].append(oid)
        _deal(g, seat)
    for seat, prize in enumerate(prizes):
        if prize is not None:
            oid = new_id(g)
            g.obj[oid] = Obj(oid, card_named(prize), seat, "hand")
            g.hand[seat].append(oid)
            g.prize += (oid,)
    g.known = tuple(k | set(g.prize) for k in g.known)
    g.log = []
    advance(g)
    return g


# ---------------------------------------------------------------- what a seat cannot see
def redeal(g: Game, seat: int, dice: random.Random) -> None:
    """Deal again what ``seat`` cannot see: the other hand with their library, and its own library's order. With a
    question open inside an effect, the position the effect started from is dealt again and the effect run anew."""
    ask = g.ask
    if ask is not None and ask.resume is not None:
        snap, what, answers = ask.resume
        snap, quiet = clone(snap), g.quiet
        _redeal(snap, seat, dice, g.known[seat])
        silent = g.log is None
        g.become(clone(snap))
        g.quiet = quiet
        if silent:
            g.log = None
        _run(g, what, answers, snap)
    else:
        _redeal(g, seat, dice, g.known[seat])


def _redeal(g: Game, seat: int, dice: random.Random, known: frozenset) -> None:
    foe = 1 - seat
    unseen = [i for i in g.hand[foe] + g.lib[foe] if i not in known]
    dice.shuffle(unseen)
    fresh = iter(unseen)
    for pile in (g.hand[foe], g.lib[foe]):
        pile[:] = [i if i in known else next(fresh) for i in pile]
    for i in g.hand[foe]:
        if g.obj[i].zone != "hand":
            g.obj[i] = _moved(g.obj[i], "hand")
    for i in g.lib[foe]:
        if g.obj[i].zone != "lib":
            g.obj[i] = _moved(g.obj[i], "lib")
    own = [i for i in g.lib[seat] if i not in known]
    dice.shuffle(own)
    fresh = iter(own)
    g.lib[seat][:] = [i if i in known else next(fresh) for i in g.lib[seat]]
    g.seed, g.rolls = dice.getrandbits(48), 0


def _moved(o: Obj, zone: str) -> Obj:
    return Obj(o.id, o.card, o.owner, zone, o.stamp)
