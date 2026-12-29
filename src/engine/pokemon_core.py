"""Pokémon as a data core: the printed rules over plain lists, one decision at a time.

A ``Game`` is plain data, so ``copied()`` is a fork and costs microseconds. Cards are shared and never change; what
moves is ids in lists and one small ``Mon`` for each Pokémon in play. A card's effect is a module-level function
``f(g, me, ...)`` (``src/cards/pokemon/printed/effects.py``), so nothing in a game holds a closure of another.

How it runs. A move is made by one of the ``do_…`` functions. What follows it is a list of tasks, ``g.todo``, each
``(function, args)`` with plain arguments. ``g.run()`` works them off until one of them asks a seat something
(``g.ask``) or the game is over. An answer goes to the ask's ``then`` and the tasks go on. So a card that asks in the
middle of its effect is two functions, and a game can be copied, dealt again or saved between them.

Copies share their Pokémon until one of them changes: whatever changes a ``Mon`` first asks ``g.touch(m)`` for the
game's own one, and goes on with that.

A Pokémon keeps the id of the Basic it began as, through every evolution. Damage is in HP (30), not in counters.
Seats are 0 and 1. A move is a tuple of strings: ``moves(g)`` lists them, ``make(g, move)`` takes one. ``g.beats`` is
what the last one did, in order; ``g.shown`` says which seats it showed a hidden card or a coin (a bit for each).
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Callable, Iterable, Optional

from src.engine import faults

POKEMON, ITEM, SUPPORTER, STADIUM, TOOL, ENERGY = "pokemon", "item", "supporter", "stadium", "tool", "energy"
BENCH, PRIZES, HAND = 5, 6, 7
WEAKNESS, RESISTANCE = 2, 30  # an attack's damage to the Active: so many times as much, so much less
POISON, BURN, CONFUSION = 10, 20, 30  # what a condition costs: between turns, or on tails when it attacks
LOCKS = ("asleep", "paralyzed", "confused")  # one of these at a time
TYPE_NAMES = {"C": "Colorless", "R": "Fire", "W": "Water", "G": "Grass", "L": "Lightning", "P": "Psychic", "D": "Darkness",
              "F": "Fighting", "M": "Metal", "N": "Dragon"}
_MASK = (1 << 64) - 1


@dataclass(frozen=True, eq=False)
class Attack:
    name: str
    cost: str  # "RRC"
    damage: int
    sign: str = ""  # "+", "×" or "-" after the printed damage
    text: str = ""
    amount: Optional[Callable] = None  # (g, me, mon) -> the damage before Weakness; the printed damage without it
    most: Optional[Callable] = None  # the same, for one that a choice or a coin still decides: the most it may be
    run: Optional[Callable] = None  # (g, me, attack): the whole effect; by default ``hit`` with ``amount``
    counters: int = 0  # damage counters that ``run`` puts on the other Active
    spread: int = 0  # and in any way on the Bench behind it
    flips: bool = False  # a coin decides how much of ``most`` it does
    anywhere: bool = False  # it may strike a Benched Pokémon as well as the Active
    harms: bool = True  # not those that touch no Pokémon of theirs

    def __post_init__(self) -> None:
        faults.spare(self, self.name, amount=self.damage, most=self.damage)


@dataclass(frozen=True, eq=False)
class Ability:
    name: str
    text: str = ""
    use: Optional[Callable] = None  # (g, me, mon id[, target])
    can: Optional[Callable] = None  # (g, me, mon) -> why not, or None
    aims: Optional[Callable] = None  # (g, me, mon) -> the ids it can be used on
    once: bool = True  # once a turn for each Pokémon that has it
    shared: bool = False  # once a turn for the seat, however many have it
    entry: Optional[Callable] = None  # (g, me, mon id): when it comes from the hand to evolve
    chance: bool = False
    takes: Optional[Callable] = None  # (g, me) -> the card of the hand that it attaches


@dataclass(frozen=True, eq=False)
class Card:
    id: str
    name: str
    kind: str
    text: str = ""
    type: str = ""  # a Pokémon's or an Energy's letter
    hp: int = 0
    stage: int = 0
    evolves_from: str = ""
    root: str = ""  # a Stage 2: the Basic its line starts from
    weak: str = ""
    resist: str = ""
    retreat: int = 0
    prizes: int = 1
    tags: frozenset = frozenset()  # "ex", "tera", "ancient", "future", "radiant", "ace", "rule"
    attacks: tuple[Attack, ...] = ()
    ability: Optional[Ability] = None
    play: Optional[Callable] = None  # (g, me, target or None)
    can: Optional[Callable] = None  # (g, me) -> why not, or None
    aims: Optional[Callable] = None  # (g, me) -> the ids it can be played on
    chance: bool = False
    art: str = ""
    artist: str = ""
    n: int = 0  # its place in the card list: one number for each name

    def __post_init__(self) -> None:
        faults.spare(self, self.name, aims=lambda *_: [])  # a list: compiled, ``aims_of`` takes no tuple

    def ability_named(self, *names: str) -> bool:
        return self.ability is not None and self.ability.name in names


class Mon:
    """A Pokémon in play: its cards from the Basic up, what is attached, and what has been done to it."""

    __slots__ = ("id", "cards", "energy", "tool", "damage", "status", "came", "grew", "used", "marks", "para",
                 "own", "memo")

    def __init__(self, cid: str, turn: int):
        self.id = cid
        self.cards: list[str] = [cid]
        self.energy: list[str] = []
        self.tool: Optional[str] = None
        self.damage = 0
        self.status: tuple[str, ...] = ()
        self.came = turn  # the turn it came into play
        self.grew = 0  # the turn it last evolved
        self.used = 0  # the turn its Ability was last used
        self.marks: tuple[tuple[str, Any, int], ...] = ()  # (what, detail, the last turn it holds)
        self.para = 0  # the turn it was Paralyzed
        self.own: Any = None  # the game that may change it (``Game.own``)
        self.memo: Any = None  # what a bot has worked out about it as it stands; gone once it is touched

    def copied(self) -> "Mon":
        m = Mon(self.id, self.came)
        m.cards, m.energy, m.tool, m.damage = self.cards[:], self.energy[:], self.tool, self.damage
        m.status, m.grew, m.used, m.marks, m.para = self.status, self.grew, self.used, self.marks, self.para
        return m


class Seat:
    __slots__ = ("deck", "hand", "prizes", "discard", "active", "bench", "attached", "supporter", "stadium",
                 "stadium_used", "retreated", "once", "fell", "boost", "seen", "looked", "barred")

    def __init__(self, deck: list[str]):
        self.deck = deck
        self.hand: list[str] = []
        self.prizes: list[str] = []
        self.discard: list[str] = []
        self.active: Optional[Mon] = None
        self.bench: list[Mon] = []
        self.attached = self.supporter = self.stadium = self.stadium_used = self.retreated = False
        self.once: tuple[str, ...] = ()  # the shared Abilities used this turn
        self.fell = 0  # the last turn of the other seat's in which one of these Pokémon was Knocked Out
        self.boost = 0  # more damage to an Active ex this turn (Kieran, Black Belt's Training)
        self.seen: tuple[str, ...] = ()  # cards of this hand the other seat has been shown
        self.barred = 0  # the turn in which it may play no Stadium (Scorching Earth)
        self.looked = False  # it has looked through its deck, so it knows which cards are its Prize cards

    def copied(self) -> "Seat":
        s = Seat(self.deck[:])
        s.hand, s.prizes, s.discard = self.hand[:], self.prizes[:], self.discard[:]
        s.active, s.bench = self.active, self.bench[:]
        s.attached, s.supporter, s.stadium, s.stadium_used, s.retreated = \
            self.attached, self.supporter, self.stadium, self.stadium_used, self.retreated
        s.once, s.fell, s.boost, s.seen, s.looked, s.barred = \
            self.once, self.fell, self.boost, self.seen, self.looked, self.barred
        return s

    def mons(self) -> list[Mon]:
        return [self.active, *self.bench] if self.active is not None else list(self.bench)


@dataclass(frozen=True)
class Ask:
    """One question to one seat, one answer: an option's id, or None for ``stop`` (its words) where it is offered.

    ``where`` is what the options are: "play" (Pokémon in play), "hand", "deck", "discard", "energy" (attached), or
    "words" (``words`` then holds each option's own). ``label`` says what choosing one does, with {} for the option.
    ``look`` are deck cards the seat is shown while it answers."""

    seat: int
    kind: str
    prompt: str
    options: tuple[str, ...]
    then: Callable
    data: tuple = ()
    stop: Optional[str] = None
    where: str = "play"
    words: tuple[str, ...] = ()
    look: tuple[str, ...] = ()
    label: str = "{}"
    floor: int = 0  # several alike picks in a row: a set need only be named in this order, from this option on
    idle: bool = False  # ``stop`` is allowed and never better than an option
    source: str = ""  # the card, attack or Ability that asks
    secret: bool = False  # the other seat is not told what is chosen
    comes_to: Optional[tuple[int, int]] = None  # damage the attack that asks would do now, and at the most


class Game:
    __slots__ = ("cards", "seats", "stadium", "turn", "mover", "first", "phase", "rng", "todo", "asked", "winner",
                 "cause", "over", "beats", "quiet", "shown", "bounty", "struck", "again", "own", "order", "_core_world_seat")

    def __init__(self, cards: dict[str, Card], decks: tuple[list[str], list[str]], seed: int):
        self.cards = cards
        self.seats = [Seat(list(decks[0])), Seat(list(decks[1]))]
        self.stadium: Optional[tuple[str, int]] = None  # (card id, whose)
        self.turn = 0
        self.mover = 0
        self.first = 0
        self.phase = "setup"  # setup, main, attack, checkup
        self.rng = (seed * 0x9E3779B97F4A7C15 + 0x1234567) & _MASK
        self.todo: list[tuple[Callable, tuple]] = []
        self.asked: Optional[Ask] = None
        self.winner: Optional[int] = None
        self.cause = ""
        self.over = False
        self.beats: list[dict[str, Any]] = []
        self.quiet = False
        self.shown = 0
        self.bounty = 0  # more Prize cards for a Knock Out by this attack's damage
        self.struck: tuple[str, ...] = ()  # the Pokémon this attack has damaged
        self.again = False  # the first of two attacks is done, the second may be made
        self.own: Any = object()
        self.order: Optional[dict[str, float]] = None  # a guessed game's: how each card's place in a shuffle falls
        self._core_world_seat: Any = None

    def copied(self) -> "Game":
        g = Game(self.cards, ([], []), 0)
        g.stadium, g.turn, g.mover, g.first, g.phase, g.rng = \
            self.stadium, self.turn, self.mover, self.first, self.phase, self.rng
        g.seats = [self.seats[0].copied(), self.seats[1].copied()]
        g.todo, g.asked = self.todo[:], self.asked
        g.winner, g.cause, g.over = self.winner, self.cause, self.over
        g.beats, g.quiet, g.shown = [], self.quiet, 0
        g.bounty, g.struck, g.again = self.bounty, self.struck, self.again
        g.order, g._core_world_seat = self.order, self._core_world_seat
        g.own, self.own = object(), object()  # neither owns the Pokémon both now hold
        return g

    def touch(self, m: Mon) -> Mon:
        """The Pokémon as this game's own, to be changed."""
        if m.own is self.own:
            m.memo = None
            return m
        for s in self.seats:
            if s.active is not None and s.active.id == m.id:
                if s.active.own is not self.own:
                    s.active = s.active.copied()
                    s.active.own = self.own
                s.active.memo = None
                return s.active
            for i, b in enumerate(s.bench):
                if b.id == m.id:
                    if b.own is not self.own:
                        b = s.bench[i] = b.copied()
                        b.own = self.own
                    b.memo = None
                    return b
        raise KeyError(m.id)

    # ------------------------------------------------------------ chance
    def rand(self, n: int) -> int:
        self.rng = (self.rng * 6364136223846793005 + 1442695040888963407) & _MASK
        return (self.rng >> 33) % n

    def shuffle(self, pile: list[str]) -> None:
        """In a guessed game (``order``) the shuffles fall alike whatever was done before, so that two moves tried in
        the same guess differ by what they do and not by luck."""
        if self.order is not None:
            pile.sort(key=self.order.__getitem__)
            return
        for i in range(len(pile) - 1, 0, -1):
            j = self.rand(i + 1)
            pile[i], pile[j] = pile[j], pile[i]

    def replace(self, cards: Iterable[str]) -> None:
        """Cards that go back into a deck fall anywhere in the next shuffle, not where they were drawn from."""
        if self.order is not None:
            self.order = {**self.order, **{c: self.order[c] * 7919.17 % 1.0 for c in cards}}

    def flip(self, why: str) -> bool:
        heads = self.rand(2) == 0
        self.shown = 3
        self.beat("flip", heads=heads, why=why)
        return heads

    def beat(self, do: str, **what: Any) -> None:
        if not self.quiet:
            self.beats.append({"do": do, **what})

    # ------------------------------------------------------------ reading
    def face(self, m: Mon) -> Card:
        return self.cards[m.cards[-1]]

    def mon(self, mid: str) -> Optional[Mon]:
        for s in self.seats:
            if s.active is not None and s.active.id == mid:
                return s.active
            for m in s.bench:
                if m.id == mid:
                    return m
        return None

    def owner(self, mid: str) -> int:
        s = self.seats[0]
        return 0 if (s.active is not None and s.active.id == mid) or any(m.id == mid for m in s.bench) else 1

    def stadium_name(self) -> str:
        return self.cards[self.stadium[0]].name if self.stadium else ""

    def tool(self, m: Mon) -> str:
        return self.cards[m.tool].name if m.tool else ""

    def max_hp(self, m: Mon) -> int:
        card = self.face(m)
        return card.hp + 50 if m.tool and card.stage == 0 and self.tool(m) == "Bravery Charm" else card.hp

    def left(self, m: Mon) -> int:
        return max(0, self.max_hp(m) - m.damage)

    def ability(self, m: Mon) -> Optional[Ability]:
        """The Ability it has now: none while an Active silences it (Midnight Fluttering, Initialization)."""
        card = self.face(m)
        own = card.ability
        if own is None or own.name == "Midnight Fluttering":
            return own
        ruled = ("ex" in card.tags or "radiant" in card.tags) and "future" not in card.tags
        for i in (0, 1):
            front = self.seats[i].active
            if front is None:
                continue
            theirs = self.face(front).ability
            if theirs is None:
                continue
            if theirs.name == "Midnight Fluttering" and self.seats[1 - i].active is m:
                return None
            if ruled and theirs.name == "Initialization" and self.ability(front) is not None:
                return None
        return own

    def has(self, m: Mon, name: str) -> bool:
        a = self.ability(m)
        return a is not None and a.name == name

    def letters(self, m: Mon) -> list[str]:
        return [self.cards[e].type for e in m.energy]

    def mark(self, m: Mon, what: str) -> Optional[Any]:
        """The detail of the mark ``what`` while it holds (True for one that has none)."""
        for kind, detail, last in m.marks:
            if kind == what and self.turn <= last:
                return detail if detail is not None else True
        return None

    def cost(self, me: int, m: Mon, attack: Attack) -> str:
        """What the attack costs now: Colorless added or taken off."""
        cost = attack.cost
        a = self.ability(m)
        if a is not None and (a.name == "Seasoned Skill" and attack.name == "Blood Moon" or a.name == "Excited Heart"):
            off = min(PRIZES - len(self.seats[1 - me].prizes), cost.count("C"))
            cost = cost.replace("C", "", off) if off > 0 else cost
        more = self.mark(m, "dearer")
        return cost + "C" * int(more) if more else cost

    def can_pay(self, me: int, m: Mon, attack: Attack) -> bool:
        cost, have = self.cost(me, m, attack), self.letters(m)
        off = 1 if m.tool and self.tool(m) == "Sparkling Crystal" and "tera" in self.face(m).tags else 0
        short = sum(max(0, cost.count(letter) - have.count(letter)) for letter in set(cost) if letter != "C")
        return short <= off and len(have) >= len(cost) - off

    def unpaid(self, me: int, m: Mon, attack: Attack) -> str:
        """The letters of the cost that no Energy on it pays, kinds before Colorless. Nothing when it ``can_pay``."""
        cost, have = self.cost(me, m, attack), self.letters(m)
        out = ""
        for letter in cost.replace("C", ""):
            if letter in have:
                have.remove(letter)
            else:
                out += letter
        out += "C" * max(0, cost.count("C") - len(have))
        return out[1:] if m.tool and self.tool(m) == "Sparkling Crystal" and "tera" in self.face(m).tags else out

    def attacks_twice(self, me: int, m: Mon) -> bool:
        """Whether a second attack may follow its first."""
        return not (self.again and self.seats[me].active is m) and self.has(m, "Festival Lead") and self.stadium_name() == "Festival Grounds"

    def retreat_cost(self, m: Mon) -> int:
        card = self.face(m)
        cost = card.retreat
        me = self.seats[self.owner(m.id)]
        if m.tool and self.cards[m.tool].name == "Rescue Board":
            cost = 0 if self.left(m) <= 30 else cost - 1
        if card.stage == 0:
            if self.stadium and self.stadium_name() == "Beach Court":
                cost -= 1
            if cost > 0:
                for x in me.mons():
                    a = self.cards[x.cards[-1]].ability
                    if a is not None and a.name == "Skyliner" and self.ability(x) is not None:
                        return 0
        more = self.mark(m, "dearer")
        return max(0, cost) + (int(more) if more else 0)

    def attacks(self, m: Mon) -> list[Attack]:
        """What it can attack with: its own, then the one on its Technical Machine."""
        own = list(self.face(m).attacks)
        return own + list(self.cards[m.tool].attacks) if m.tool else own

    def behind(self, me: int) -> bool:
        """More Prize cards left than the other seat."""
        return len(self.seats[me].prizes) > len(self.seats[1 - me].prizes)

    def taken(self, me: int) -> int:
        """Prize cards this seat has taken."""
        return PRIZES - len(self.seats[me].prizes)

    def room(self, me: int) -> int:
        return BENCH - len(self.seats[me].bench)

    # ------------------------------------------------------------ damage
    def weakness(self, side: int, card: Card) -> str:
        """The type that hits this card of ``side`` twice as hard: Psychic for a Dragon that faces a Fairy Zone."""
        if card.type == "N":
            for m in self.seats[1 - side].mons():
                if self.has(m, "Fairy Zone"):
                    return "P"
        return card.weak

    def guard(self, me: int, source: Mon, target: Mon) -> Optional[str]:
        """The Pokémon that lets no damage of an attack by ``source`` through to ``target``: often ``target`` itself."""
        foe, to = self.seats[1 - me], self.face(target)
        if to.ability is not None and to.ability.name == "Safeguard" and "ex" in self.face(source).tags and self.has(target, "Safeguard"):
            return target.id
        if target is foe.active:
            return None
        if "tera" in to.tags:
            return target.id
        for m in foe.mons():
            if self.has(m, "Wave Veil"):
                return m.id
        return None

    def dealt(self, me: int, source: Mon, target: Mon, amount: int) -> int:
        """What ``amount`` from ``source`` does to ``target`` once everything between them has counted."""
        if amount <= 0 or self.guard(me, source, target) is not None:
            return 0
        foe = self.seats[1 - me]
        card, to = self.face(source), self.face(target)
        if target is foe.active:
            if source.tool:
                tool = self.cards[source.tool].name
                if tool == "Defiance Band" and self.behind(me):
                    amount += 30
                elif tool == "Maximum Belt" and "ex" in to.tags:
                    amount += 50
                elif tool == "Vitality Band":
                    amount += 10
            if self.seats[me].boost and "ex" in to.tags:
                amount += self.seats[me].boost
            if card.type == self.weakness(1 - me, to):
                amount *= WEAKNESS
            if to.resist and to.resist == card.type:
                amount -= RESISTANCE
        return max(0, amount)

    def base(self, me: int, m: Mon, attack: Attack) -> int:
        """The attack's damage before anything is added or taken off."""
        return attack.amount(self, me, m) if attack.amount is not None else attack.damage

    def forecast(self, me: int, m: Mon, attack: Attack) -> int:
        """What it would do to the other Active as things stand."""
        target = self.seats[1 - me].active
        return self.dealt(me, m, target, self.base(me, m, attack)) if target is not None else self.base(me, m, attack)

    def hit(self, me: int, amount: int, target: Optional[str] = None) -> int:
        """Damage from ``me``'s Active, to the other Active or to ``target``."""
        source, foe = self.seats[me].active, self.seats[1 - me]
        to = foe.active if target is None else self.mon(target)
        if source is None or to is None:
            return 0
        done = self.dealt(me, source, to, amount)
        if done > 0:
            to = self.touch(to)
            to.damage += done
            self.struck += (to.id,)
        held = self.guard(me, source, to) if amount > 0 and not done else None
        self.beat("damage", on=to.id, n=done, left=self.left(to), by=source.id, **({"held": held} if held else {}),
                  weak=to is foe.active and self.weakness(1 - me, self.face(to)) == self.face(source).type)
        return done

    def hurt(self, m: Mon, amount: int, why: str = "counters") -> None:
        """Damage counters put on it, or damage it does to itself: nothing is added or taken off."""
        if amount > 0:
            m = self.touch(m)
            m.damage += amount
            self.beat(why, on=m.id, n=amount, left=self.left(m))

    def spent(self, me: int, also: Optional[str] = None) -> bool:
        """Whether another damage counter of ``me``'s on their Bench can change nothing any more: nobody there still stands, or
        what has fallen takes the last Prize card. ``also``: as if that one had a counter more."""
        foe, prizes, stands = self.seats[1 - me], 0, False
        for m in foe.mons():
            if self.left(m) <= (10 if m.id == also else 0):
                prizes += self.face(m).prizes
            elif m is not foe.active:
                stands = True
        return not stands or prizes >= len(self.seats[me].prizes)

    def heal(self, m: Mon, amount: int) -> None:
        n = min(amount, m.damage)
        if n > 0:
            m = self.touch(m)
            m.damage -= n
            self.beat("heal", on=m.id, n=n, left=self.left(m))

    def afflict(self, m: Mon, status: str) -> None:
        if self.stadium and m.energy and self.stadium_name() == "Festival Grounds":
            self.beat("shrug", on=m.id, status=status)
            return
        keep = tuple(s for s in m.status if s != status and not (status in LOCKS and s in LOCKS))
        m = self.touch(m)
        m.status = tuple(sorted((*keep, status)))
        if status == "paralyzed":
            m.para = self.turn
        self.beat("status", on=m.id, status=status)

    def put_mark(self, m: Mon, what: str, last: int, detail: Any = None) -> None:
        m = self.touch(m)
        m.marks = tuple(x for x in m.marks if x[2] >= self.turn and x[0] != what) + ((what, detail, last),)

    # ------------------------------------------------------------ moving cards
    def draw(self, me: int, n: int) -> int:
        s = self.seats[me]
        got = s.deck[:n]
        if got:
            del s.deck[:len(got)]
            s.hand.extend(got)
            self.shown |= 1 << me
            self.beat("draw", seat=me, n=len(got), private=got)
        return len(got)

    def fetch(self, me: int, cid: str, *, reveal: bool = True) -> None:
        """A card the seat has seen goes from the deck to its hand."""
        s = self.seats[me]
        s.deck.remove(cid)
        s.hand.append(cid)
        if reveal:
            s.seen += (cid,)
            self.beat("find", seat=me, cards=[cid])
        else:
            self.beat("find", seat=me, private=[cid], n=1)

    def recover(self, me: int, cid: str) -> None:
        """A card from the discard pile to the hand; both seats see which."""
        s = self.seats[me]
        s.discard.remove(cid)
        s.hand.append(cid)
        s.seen += (cid,)
        self.beat("recover", seat=me, cards=[cid])

    def toss(self, me: int, cid: str) -> None:
        """A card from the hand to the discard pile."""
        s = self.seats[me]
        s.hand.remove(cid)
        s.discard.append(cid)
        self.beat("discard", seat=me, cards=[cid])

    def shuffle_deck(self, me: int) -> None:
        self.shuffle(self.seats[me].deck)

    def hand_under(self, me: int) -> int:
        """The hand, shuffled, goes under the deck."""
        s = self.seats[me]
        n = len(s.hand)
        self.replace(s.hand)
        self.shuffle(s.hand)
        s.deck.extend(s.hand)
        s.hand, s.seen = [], ()
        return n

    def hand_back(self, me: int) -> None:
        """The hand is shuffled into the deck."""
        s = self.seats[me]
        self.replace(s.hand)
        s.deck.extend(s.hand)
        s.hand, s.seen = [], ()
        self.shuffle(s.deck)

    def bench(self, me: int, cid: str, pile: list[str]) -> Mon:
        pile.remove(cid)
        m = Mon(cid, self.turn)
        m.own = self.own
        self.seats[me].bench.append(m)
        self.beat("bench", seat=me, on=cid, cards=[cid])
        return m

    def attach(self, me: int, cid: str, pile: list[str], m: Mon) -> None:
        pile.remove(cid)
        self.touch(m).energy.append(cid)
        self.beat("attach", seat=me, on=m.id, cards=[cid])

    def shed(self, m: Mon, eid: str) -> None:
        """An attached Energy goes to its owner's discard pile."""
        self.touch(m).energy.remove(eid)
        self.seats[self.owner(m.id)].discard.append(eid)
        self.beat("shed", on=m.id, cards=[eid])

    def evolve(self, me: int, cid: str, m: Mon, *, hand: bool = True) -> None:
        """``cid`` goes on top of ``m``; from the hand, its entry Ability follows."""
        pile = self.seats[me].hand if hand else self.seats[me].deck
        pile.remove(cid)
        m = self.touch(m)
        m.cards.append(cid)
        m.grew, m.used, m.status, m.marks = self.turn, 0, (), ()
        self.beat("evolve", seat=me, on=m.id, cards=[cid])
        if hand:
            a = self.ability(m)
            if a is not None and a.entry is not None:
                self.next((a.entry, (me, m.id)))

    def swap(self, me: int, mid: str) -> None:
        """``mid`` steps up from the Bench and the Active takes its place."""
        s = self.seats[me]
        new = next(m for m in s.bench if m.id == mid)
        i = s.bench.index(new)
        old = s.active
        if old is None:
            del s.bench[i]
        else:
            old = self.touch(old)
            old.status, old.marks = (), ()
            s.bench[i] = old
        s.active = new
        self.beat("switch", seat=me, on=mid, off=old.id if old else None)

    def leave(self, me: int, m: Mon) -> None:
        """``m`` and everything on it goes to the discard pile."""
        s = self.seats[me]
        s.discard += [*m.cards, *m.energy, *((m.tool,) if m.tool else ())]
        if s.active is m:
            s.active = None
        else:
            s.bench.remove(m)

    # ------------------------------------------------------------ asking
    def next(self, *tasks: tuple[Callable, tuple]) -> None:
        """Do these first, in this order, before whatever already waits."""
        self.todo[:0] = tasks

    def ask(self, seat: int, kind: str, prompt: str, options: Iterable[str], then: Callable, *data: Any,
            stop: Optional[str] = None, always: bool = False, **more: Any) -> None:
        """Put one question. ``then(g, seat, answer, *data)`` gets the answer, None for ``stop``. A question with one
        possible answer is not asked, unless ``always``: when that it was not asked would tell the other seat something. Pokémon
        that are the same to the last point are one answer: the first of them, which is the nearest."""
        options = tuple(options)
        if len(options) > 1 and stop is None and kind != "counter" and more.get("where", "play") == "play" and self.alike(options):
            options = options[:1]
        if len(options) + (stop is not None) <= 1 and not always:
            _go_on(self, more.get("source", ""), then, seat, options[0] if options else None, *data)
            return
        assert self.asked is None, f"{kind} asked while {self.asked} is open"
        self.asked = Ask(seat, kind, prompt, options, then, data, stop, **more)

    def alike(self, mids: tuple[str, ...]) -> bool:
        """Whether these Pokémon in play are the same to the last point, so that the same comes of choosing any of them."""
        turn, first = self.turn, None
        for mid in mids:
            m, whose = self.mon(mid), self.owner(mid)
            is_so = (whose, m is self.seats[whose].active, [self.cards[c].n for c in m.cards], sorted([self.cards[e].n for e in m.energy]),
                     self.cards[m.tool].n if m.tool else 0, m.damage, m.status, m.marks, m.para, m.came == turn, m.grew == turn, m.used == turn)
            if first is None:
                first = is_so
            elif is_so != first:
                return False
        return True

    def picks(self, seat: int, kind: str, prompt: str, pool: Iterable[str], low: int, high: int, then: Callable,
              *data: Any, stop: str = "Done", where: str = "hand", **more: Any) -> None:
        """Ask for ``low`` to ``high`` cards of ``pool``, one at a time; ``then(g, seat, picked, *data)`` gets them all.

        Cards alike by name are one option. Where every card is alike, it asks once: how many."""
        order: dict[str, int] = {}
        for c in (pool := tuple(pool)):
            order.setdefault(self.cards[c].name, len(order))
        pool = tuple(sorted(pool, key=lambda c: order[self.cards[c].name]))  # cards alike side by side
        high = min(high, len(pool))
        low = min(low, high)
        if high > 1 and len({self.cards[c].name for c in pool}) == 1:
            counts = tuple(str(n) for n in range(high, low - 1, -1))
            self.ask(seat, kind, prompt, counts, _so_many, pool, then, data, where="words",
                     words=tuple(f"{n} {self.cards[pool[0]].name}" if n != "0" else "None" for n in counts), **more)
            return
        _pick_more(self, seat, "", (), pool, low, high, kind, prompt, then, data, stop, where, tuple(more.items()))

    def look_through(self, me: int, test: Callable[[Card], bool]) -> list[str]:
        """The deck's cards that pass, by name: the seat has looked through its deck. Only the first look shows it anything:
        from then on it knows its Prize cards, and with them what is left in the deck."""
        s = self.seats[me]
        if not s.looked:
            self.shown |= 1 << me
            s.looked = True
        cards = self.cards
        return sorted((c for c in self.seats[me].deck if test(cards[c])), key=lambda c: (cards[c].name, c))

    def top(self, me: int, n: int) -> tuple[str, ...]:
        """The deck's top cards, which the seat looks at."""
        self.shown |= 1 << me
        return tuple(self.seats[me].deck[:n])

    def names(self, pool: Iterable[str]) -> list[str]:
        """One card of each name, in order."""
        seen: set[str] = set()
        return [c for c in pool if not (self.cards[c].name in seen or seen.add(self.cards[c].name))]

    def answer(self, pick: Optional[str]) -> None:
        a, self.asked = self.asked, None
        _go_on(self, a.source, a.then, a.seat, pick, *a.data)

    # ------------------------------------------------------------ the engine's own steps
    def run(self) -> None:
        while self.todo and self.asked is None and not self.over:
            fn, args = self.todo.pop(0)
            _go_on(self, "", fn, *args)

    def end(self, winner: Optional[int], cause: str) -> None:
        if not self.over:
            self.over, self.winner, self.cause = True, winner, cause
            self.asked = None
            self.todo.clear()


def _go_on(g: Game, source: str, then: Callable, *args: Any) -> None:
    """Do what was left for later: a step of the engine's own, or a card's, which is skipped if it trips."""
    (then if then.__module__ == __name__ else faults.skips(then, source))(g, *args)


def _so_many(g: Game, seat: int, pick: Optional[str], pool: tuple, then: Callable, data: tuple) -> None:
    _go_on(g, "", then, seat, pool[:int(pick or 0)], *data)


def _pick_more(g: Game, seat: int, pick: Optional[str], got: tuple, pool: tuple, low: int, high: int, kind: str,
               prompt: str, then: Callable, data: tuple, stop: str, where: str, more: tuple) -> None:
    """``picks``, one answer further: ``pick`` is "" at the start and None once the seat has stopped."""
    floor = 0
    if pick == "" and not pool and where in ("deck", "discard") and "look" not in dict(more):  # what was looked at is told by itself
        g.beat("nothing", seat=seat, where=where, name=dict(more).get("source", ""), sought=prompt)
    if pick:
        got += (pick,)
        at = pool.index(pick)
        floor = len(g.names(pool[:at]))
        pool = pool[:at] + pool[at + 1:]
        if len(pool) - at < low - len(got):
            floor = 0
    if pick is None or len(got) >= high or not pool:
        _go_on(g, dict(more).get("source", ""), then, seat, got, *data)
        return
    options = tuple(g.names(pool))
    count = f"{prompt} ({len(got) + 1} of {high})" if high > 1 else prompt
    g.ask(seat, kind, count, options, _pick_more, got, pool, low, high, kind, prompt, then, data, stop, where, more,
          stop=None if len(got) < low else stop if got else "None", where=where, floor=floor, **dict(more))


# ---------------------------------------------------------------- the deal
def new_game(cards: dict[str, Card], decks: tuple[list[str], list[str]], seed: int) -> Game:
    """A game at its first question: the winner of the coin flip goes first or second."""
    g = Game(cards, decks, seed)
    for s in g.seats:
        g.shuffle(s.deck)
    caller = g.rand(2)
    g.beat("flip", heads=True, why="who chooses", seat=caller)
    g.ask(caller, "first", "You won the coin flip. Who goes first can neither attack nor play a Supporter on that turn.", ("first", "second"), _deal, where="words",
          words=("Go first", "Go second"))
    return g


def _deal(g: Game, seat: int, pick: Optional[str]) -> None:
    g.first = seat if pick == "first" else 1 - seat
    g.shown = 3
    g.beat("first", seat=g.first)
    again = [0, 0]
    for i, s in enumerate(g.seats):
        while True:
            s.hand = s.deck[:HAND]
            del s.deck[:HAND]
            if any(_basic(g.cards[c]) for c in s.hand):
                break
            again[i] += 1
            g.beat("mulligan", seat=i, cards=list(s.hand))
            g.replace(s.hand)
            s.deck.extend(s.hand)
            g.shuffle(s.deck)
    for i, s in enumerate(g.seats):  # both hands are dealt once every hand without a Basic has been shown
        g.beat("draw", seat=i, n=HAND, private=list(s.hand))
    for i in (0, 1):  # a card for each hand of the other seat's that had no Basic, past one's own
        more = again[1 - i] - again[i]
        if more > 0:
            g.draw(i, more)
    g.next((_place_active, (g.first,)), (_place_active, (1 - g.first,)), (_start, ()))


def _basic(card: Card) -> bool:
    return card.kind == POKEMON and card.stage == 0


def _place_active(g: Game, seat: int) -> None:
    s = g.seats[seat]
    first = "You go first: no attack and no Supporter on that turn" if seat == g.first else "They go first"
    g.ask(seat, "opening", f"{first}. Choose your Active Pokémon.", g.names(c for c in s.hand if _basic(g.cards[c])), _active_placed,
          where="hand", label="Start with {}", secret=True, always=True)


def _active_placed(g: Game, seat: int, pick: str) -> None:
    s = g.seats[seat]
    s.hand.remove(pick)
    s.active = Mon(pick, 0)
    g.beat("place", seat=seat)
    g.next((_place_bench, (seat,)))


def _place_bench(g: Game, seat: int) -> None:
    s = g.seats[seat]
    basics = g.names(c for c in s.hand if _basic(g.cards[c]))
    if g.room(seat) > 0:
        g.ask(seat, "opening_bench", "You may put more Pokémon on your Bench." if basics else "No more Basic Pokémon.", basics, _bench_placed, stop="Ready", where="hand",
              label="Put {} on the Bench", secret=True, always=True)


def _bench_placed(g: Game, seat: int, pick: Optional[str]) -> None:
    if pick is not None:
        s = g.seats[seat]
        s.hand.remove(pick)
        s.bench.append(Mon(pick, 0))
        g.beat("place", seat=seat)
        g.next((_place_bench, (seat,)))


def _start(g: Game) -> None:
    for i, s in enumerate(g.seats):
        s.prizes = s.deck[:PRIZES]
        del s.deck[:PRIZES]
    g.shown = 3
    g.beat("reveal")
    g.mover = 1 - g.first
    g.next((next_turn, ()))


# ---------------------------------------------------------------- turns
def next_turn(g: Game) -> None:
    g.turn += 1
    g.mover = 1 - g.mover
    g.phase = "main"
    g.again = False
    s = g.seats[g.mover]
    s.attached = s.supporter = s.stadium = s.stadium_used = s.retreated = False
    s.once, s.boost = (), 0
    g.beat("turn", seat=g.mover, turn=g.turn)
    if not s.deck:
        g.end(1 - g.mover, "deck_out")
        return
    g.draw(g.mover, 1)


def end_turn(g: Game) -> None:
    s = g.seats[g.mover]
    for m in s.mons():
        if m.tool and g.cards[m.tool].name.startswith("Technical Machine"):
            s.discard.append(m.tool)
            g.beat("tool_off", on=m.id, cards=[m.tool])
            g.touch(m).tool = None
    g.seats[g.mover].boost = 0
    g.phase = "checkup"
    g.next((checkup, ()), (knockouts, ()), (next_turn, ()))


def checkup(g: Game) -> None:
    """Between turns: poison, burns, sleep, paralysis."""
    for i in (g.mover, 1 - g.mover):
        m = g.seats[i].active
        if m is None or not m.status:
            continue
        status = m.status
        if "poisoned" in status:
            g.hurt(m, POISON, "poison")
        if "burned" in status:
            g.hurt(m, BURN, "burn")
            if g.flip("burned"):
                _recover(g, m, "burned")
        if "asleep" in status and g.flip("asleep"):
            _recover(g, m, "asleep")
        if "paralyzed" in status and i == g.mover and m.para < g.turn:
            _recover(g, m, "paralyzed")


def _recover(g: Game, m: Mon, status: str) -> None:
    m = g.touch(m)
    m.status = tuple(s for s in m.status if s != status)
    g.beat("well", on=m.id, status=status)


def knockouts(g: Game) -> None:
    """Every Pokémon with no HP left leaves play; Prize cards are taken; the empty Active Spots are filled."""
    out = [(i, m) for i, s in enumerate(g.seats) for m in s.mons() if m.damage >= g.max_hp(m)]
    if out:
        due = [0, 0]
        for i, m in out:
            s = g.seats[i]
            prizes = g.face(m).prizes
            if g.bounty and i != g.mover and m.id in g.struck:
                prizes += g.bounty
            due[1 - i] += prizes
            g.beat("ko", seat=i, on=m.id, cards=[m.cards[-1]], prizes=prizes)
            if g.phase != "checkup" and i != g.mover:
                s.fell = g.turn
            g.leave(i, m)
        for i in (g.mover, 1 - g.mover):
            s = g.seats[i]
            n = min(due[i], len(s.prizes))
            if n:
                got = s.prizes[:n]
                del s.prizes[:n]
                s.hand.extend(got)
                g.shown |= 1 << i
                g.beat("prize", seat=i, n=n, private=got)
    lost = [not s.mons() for s in g.seats]
    won = [not s.prizes and g.turn > 0 for s in g.seats]
    if any(lost) or any(won):
        points = [won[i] + lost[1 - i] for i in (0, 1)]
        winner = None if points[0] == points[1] else points.index(max(points))
        g.end(winner, "draw" if winner is None else "prizes" if won[winner] else "no_pokemon")
        return
    for i in (g.mover, 1 - g.mover):  # the seat whose turn comes next chooses first
        if g.seats[i].active is None:
            g.next((_promote, (i,)))
    g.struck, g.bounty = (), 0


def _promote(g: Game, seat: int) -> None:
    s = g.seats[seat]
    if s.active is None and s.bench:
        theirs = g.phase == "main" and g.mover != seat  # by an Ability, before their attack: who was asked took it for the end of their turn (2026-12-29)
        g.ask(seat, "promote", "Choose your new Active Pokémon." + (" Their turn goes on." if theirs else ""), [m.id for m in s.bench], _promoted, label="Send in {}")


def _promoted(g: Game, seat: int, pick: str) -> None:
    g.swap(seat, pick)


# ---------------------------------------------------------------- what a seat may do in its turn, and why not
def why_bench(g: Game, me: int, cid: str) -> Optional[str]:
    return None if g.room(me) > 0 else "Your Bench is full"


def why_evolve(g: Game, me: int, cid: str, m: Mon) -> Optional[str]:
    card, now = g.cards[cid], g.face(m)
    if card.evolves_from != now.name:
        return f"{card.name} evolves from {card.evolves_from}"
    if g.turn <= 2:
        return "Nothing evolves on a player's first turn"
    if m.came >= g.turn:
        return f"{now.name} came into play this turn"
    if m.grew >= g.turn:
        return f"{now.name} already evolved this turn"
    return None


def why_energy(g: Game, me: int) -> Optional[str]:
    return "You attached Energy this turn" if g.seats[me].attached else None


def why_play(g: Game, me: int, cid: str) -> Optional[str]:
    """Why a Trainer cannot be played at all; who it may be played on is ``aims``."""
    card, s = g.cards[cid], g.seats[me]
    if card.kind == SUPPORTER:
        if g.turn == 1:
            return "No Supporter on the very first turn"
        if s.supporter:
            return "One Supporter a turn"
    elif card.kind == STADIUM:
        if s.stadium:
            return "One Stadium a turn"
        if s.barred == g.turn:
            return "Scorching Earth: no Stadium this turn"
        if g.stadium_name() == card.name:
            return f"{card.name} is already in play"
    elif card.kind == TOOL and all(m.tool for m in s.mons()):
        return "Every Pokémon of yours holds a Tool"
    return card.can(g, me) if card.can is not None else None


def aims_of(g: Game, me: int, cid: str) -> Optional[list[str]]:
    """What a Trainer is played on: ids, or None for one that is simply played."""
    card = g.cards[cid]
    if card.kind == TOOL:
        return [m.id for m in g.seats[me].mons() if not m.tool]
    return card.aims(g, me) if card.aims is not None else None


def why_ability(g: Game, me: int, m: Mon) -> Optional[str]:
    a = g.ability(m)
    if a is None:
        return "Its Ability is silenced"
    if a.once and m.used >= g.turn:
        return "Used this turn"
    if a.shared and a.name in g.seats[me].once:
        return f"{a.name} was used this turn"
    return a.can(g, me, m) if a.can is not None else None


def why_stadium(g: Game, me: int) -> Optional[str]:
    if g.seats[me].stadium_used:
        return "Used this turn"
    card = g.cards[g.stadium[0]]
    return card.ability.can(g, me, None) if card.ability.can is not None else None


def why_retreat(g: Game, me: int) -> Optional[str]:
    s = g.seats[me]
    if s.retreated:
        return "You retreated this turn"
    if not s.bench:
        return "Your Bench is empty"
    m = s.active
    for lock in ("asleep", "paralyzed"):
        if lock in m.status:
            return f"{g.face(m).name} is {lock}"
    if g.mark(m, "held"):
        return f"{g.face(m).name} can't retreat this turn"
    cost = g.retreat_cost(m)
    return f"Retreating costs {cost} Energy" if len(m.energy) < cost else None


def retreat_payments(g: Game, m: Mon) -> list[tuple[str, ...]]:
    """Each different set of Energy that pays the retreat."""
    n = g.retreat_cost(m)
    if n == 0:
        return [()]
    by: dict[str, list[str]] = {}
    for e in m.energy:
        by.setdefault(g.cards[e].type, []).append(e)
    sets: list[tuple[str, ...]] = [()]
    for letter in sorted(by):
        sets = [got + tuple(by[letter][:k]) for got in sets for k in range(min(len(by[letter]), n - len(got)) + 1)]
    return [got for got in sets if len(got) == n]


def why_still(g: Game, me: int, m: Mon) -> Optional[str]:
    """Why it cannot attack at all, whatever Energy it has: in this turn of its side's, or in the one that comes next."""
    if g.turn <= 1 and me == g.first:
        return "No attack on the very first turn"
    if "paralyzed" in m.status or "asleep" in m.status and me == g.mover:  # one that sleeps now may wake before its turn
        return f"{g.face(m).name} is {'paralyzed' if 'paralyzed' in m.status else 'asleep'}"
    return f"{g.face(m).name} can't attack this turn" if g.mark(m, "rest") else None


def why_attack(g: Game, me: int, index: int) -> Optional[str]:
    m = g.seats[me].active
    if why := why_still(g, me, m):
        return why
    attack = g.attacks(m)[index]
    if g.can_pay(me, m, attack):
        return None
    lacks = g.unpaid(me, m, attack)
    any_kind = lacks.count("C")
    kinds = [f"{lacks.count(c)} {TYPE_NAMES[c]}" if lacks.count(c) > 1 else TYPE_NAMES[c] for c in dict.fromkeys(lacks) if c != "C"]
    return f"Needs {' and '.join(kinds + ([f'{any_kind} more'] if any_kind else []))} Energy"


# ---------------------------------------------------------------- the moves
def do_play(g: Game, me: int, cid: str, target: Optional[str]) -> None:
    card, s = g.cards[cid], g.seats[me]
    s.hand.remove(cid)
    g.beat("play", seat=me, cards=[cid], on=target)
    if card.kind == TOOL:
        g.touch(g.mon(target)).tool = cid
        return
    if card.kind == STADIUM:
        s.stadium = True
        clear_stadium(g)
        g.stadium = (cid, me)
        if card.name == "Festival Grounds":
            for m in (m for seat in g.seats for m in seat.mons() if m.energy):
                g.touch(m).status = ()
        g.next((knockouts, ()))
        return
    if card.kind == SUPPORTER:
        s.supporter = True
    s.discard.append(cid)
    card.play(g, me, target)
    g.todo.append((knockouts, ()))


def clear_stadium(g: Game) -> None:
    if g.stadium:
        cid, whose = g.stadium
        g.seats[whose].discard.append(cid)
        g.stadium = None
        g.beat("stadium_off", cards=[cid])


def do_ability(g: Game, me: int, mid: str, target: Optional[str]) -> None:
    m = g.touch(g.mon(mid))
    a = g.ability(m)
    m.used = g.turn
    if a.shared:
        g.seats[me].once += (a.name,)
    g.beat("ability", seat=me, on=mid, name=a.name, at=target)
    a.use(g, me, mid, target)
    g.todo.append((knockouts, ()))


def do_stadium(g: Game, me: int) -> None:
    card = g.cards[g.stadium[0]]
    g.seats[me].stadium_used = True
    g.beat("stadium", seat=me, cards=[g.stadium[0]])
    card.ability.use(g, me, None, None)


def do_retreat(g: Game, me: int, mid: str, energy: tuple[str, ...]) -> None:
    s = g.seats[me]
    for e in energy:
        g.shed(s.active, e)
    g.swap(me, mid)
    s.retreated = True


def do_attack(g: Game, me: int, index: int) -> None:
    m = g.seats[me].active
    attack = g.attacks(m)[index]
    g.phase = "attack"
    g.struck, g.bounty = (), 0
    g.beat("attack", seat=me, on=m.id, name=attack.name)
    if "confused" in m.status and not g.flip("confused"):
        g.hurt(m, CONFUSION, "recoil")
        g.next((knockouts, ()), (_attacked, (me, m.id, True)))
        return
    g.next((attack.run or strike, (me, attack)), (knockouts, ()), (_attacked, (me, m.id, g.again)))


def strike(g: Game, me: int, attack: Attack) -> None:
    g.hit(me, g.base(me, g.seats[me].active, attack))


def _attacked(g: Game, me: int, mid: str, last: bool) -> None:
    """After an attack: a second one where it may be made (Festival Lead), else the turn ends."""
    m = g.seats[me].active
    if not last and m is not None and m.id == mid and g.attacks_twice(me, m) and g.seats[1 - me].active is not None:
        g.again = True
        g.phase = "main"
        return
    g.again = False
    end_turn(g)


def moves(g: Game) -> list[tuple[str, ...]]:
    """Every move that can be made now, by the seat that is to move (``mover(g)``). Cards of one name in a hand are one
    move, by the first of them."""
    if g.over:
        return []
    a = g.asked
    if a is not None:
        return [("pick", o) for o in a.options] + ([("stop",)] if a.stop is not None else [])
    me = g.mover
    s, cards = g.seats[me], g.cards
    out: list[tuple[str, ...]] = []
    if not g.again:
        mine = s.mons()
        seen: set[int] = set()
        for cid in s.hand:
            card = cards[cid]
            if card.n in seen:
                continue
            seen.add(card.n)
            if card.kind == POKEMON:
                if card.stage == 0:
                    if why_bench(g, me, cid) is None:
                        out.append(("bench", cid))
                else:
                    out += [("evolve", cid, m.id) for m in mine if why_evolve(g, me, cid, m) is None]
            elif card.kind == ENERGY:
                if not s.attached:
                    out += [("energy", cid, m.id) for m in mine]
            elif why_play(g, me, cid) is None:
                aims = aims_of(g, me, cid)
                out += [("play", cid)] if aims is None else [("play", cid, aim) for aim in aims]
        for m in mine:
            ability = g.face(m).ability
            if ability is not None and ability.use is not None and why_ability(g, me, m) is None:
                if ability.aims is None:
                    out.append(("ability", m.id))
                else:
                    out += [("ability", m.id, aim) for aim in ability.aims(g, me, m)]
        if g.stadium and cards[g.stadium[0]].ability is not None and why_stadium(g, me) is None:
            out.append(("stadium",))
        if why_retreat(g, me) is None:
            for paid in retreat_payments(g, s.active):
                out += [("retreat", m.id, *paid) for m in s.bench]
    out += [("attack", str(i)) for i in range(len(g.attacks(s.active))) if why_attack(g, me, i) is None]
    out.append(("end",))
    return out


def mover(g: Game) -> Optional[int]:
    """Whose move it is; None once the game is over."""
    return None if g.over else g.asked.seat if g.asked is not None else g.mover


def make(g: Game, move: tuple[str, ...]) -> None:
    """Take a move of ``moves(g)`` and do everything that follows from it, up to the next choice."""
    g.beats, g.shown = [], 0
    what, args = move[0], move[1:]
    if what == "pick":
        g.answer(args[0])
    elif what == "stop":
        g.answer(None)
    else:
        me = g.mover
        if what == "bench":
            g.bench(me, args[0], g.seats[me].hand)
        elif what == "evolve":
            g.evolve(me, args[0], g.mon(args[1]))
            g.todo.append((knockouts, ()))  # a Bravery Charm holds up a Basic only
        elif what == "energy":
            g.attach(me, args[0], g.seats[me].hand, g.mon(args[1]))
            g.seats[me].attached = True
        elif what == "play":
            do_play(g, me, args[0], args[1] if len(args) > 1 else None)
        elif what == "ability":
            do_ability(g, me, args[0], args[1] if len(args) > 1 else None)
        elif what == "stadium":
            do_stadium(g, me)
        elif what == "retreat":
            do_retreat(g, me, args[0], args[1:])
        elif what == "attack":
            do_attack(g, me, int(args[0]))
        elif what == "end":
            g.again = False
            end_turn(g)
        else:
            raise ValueError(move)
    g.run()
    for s in g.seats:
        if s.seen:  # what has left the hand is not known when it comes back
            s.seen = tuple(c for c in s.seen if c in s.hand)
