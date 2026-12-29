"""Hearthstone as a plain data core: one state, one way to change it.

    game = new_game((deck, deck), seed)          # decks: Deck(cls, [card keys])
    game.legal()                                 # the moves of the seat to act
    game.do(move)                                # make one of them, to its end

The rules it runs are on one page in ``docs/cards/hearthstone.md``. The cards are in ``src/cards/hearth``:
a card is a ``Def`` with its numbers and small functions, one per moment (``play``, ``ember``, ``dies``, ``on``,
``glow``, ``aura``, ``trap``), that change the game only through the verbs of ``Game`` (``hit``, ``heal``, ``draw``, ...).

A state copies itself (``clone``) in about 20 microseconds, so a bot can look at thousands of positions a second.
Everything random is drawn from ``rng`` (``roll``), every id from ``next_id``. ``blind`` turns true when a move has
read something a seat could not know: a card drawn, a roll, a face-down stone.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any, Callable, Iterable, NamedTuple, Optional

from src.engine import faults

LIFE = 30
HAND_MAX = 10
BOARD_MAX = 6
HEARTH_MAX = 9
FIRE = 1  # the mana a hearth gives with no stone in it
DRAWS = 2
LATE_FIRE = 1  # more mana for the seat that does not start, on its first turn
MELLOW = 1  # how much cheaper a card gets with each turn it lies in a hearth, when it says nothing else
OPENING = (4, 6)  # cards dealt to the seat that starts, and to the other

# Keywords, as bits.
TAUNT, RUSH, CHARGE, SHIELD, LIFESTEAL, POISON, STEALTH, WINDFURY = (1 << i for i in range(8))
KEYWORDS = {"Taunt": TAUNT, "Rush": RUSH, "Charge": CHARGE, "Shield": SHIELD, "Lifesteal": LIFESTEAL,
            "Poison": POISON, "Stealth": STEALTH, "Windfury": WINDFURY}

MINION, SPELL, WEAPON, POWER, HERO, OPTION = "minion", "spell", "weapon", "power", "hero", "option"
_MASK = (1 << 64) - 1


# ── Cards ────────────────────────────────────────────────────────────────────

@dataclass(eq=False)
class Def:
    """A card as printed, with what it does. ``me`` in a function is the seat (0 or 1) it works for."""

    key: str
    name: str
    cls: str  # the class, or "Neutral"
    kind: str
    cost: int = 0
    atk: int = 0
    hp: int = 0  # health, or a weapon's durability
    text: str = ""  # as it is printed: "you" is whoever plays it
    kw: int = 0
    tribe: str = ""
    art: str = ""
    token: bool = False
    across: str = ""  # the same as the other side reads it on their card, where "you" is the reader; "" where nothing changes
    # What it asks for when played: a target ``side:what`` (``foe:minion``, ``any:character`` ...), with a test on it.
    target: str = ""
    target_if: Optional[Callable] = None  # (g, me, thing) -> bool
    may: str = ""  # the target is optional ("you may"): what a player says who chooses none, "Copy nobody"
    options: tuple["Option", ...] = ()  # "Choose one"
    playable: Optional[Callable] = None  # (g, me) -> reason it cannot be played, or None
    price: Optional[Callable] = None  # (g, me, card) -> how much less it costs
    size: Optional[Callable] = None  # (g, me) -> (Attack, health) as it arrives, where they are not printed
    play: Optional[Callable] = None  # (g, me, src, target)
    ember: Optional[Callable] = None  # (g, me, card, target): when it is burned
    ember_target: str = ""
    ember_may: str = ""  # as ``may``
    dies: Optional[Callable] = None  # (g, me, minion)
    on: Optional[dict[str, Callable]] = None  # event -> (g, me, self, info), while it is in play
    glow: Optional[dict[str, Callable]] = None  # the same while it is a stone
    aura: Optional[Callable] = None  # (g, me, self, minion) -> Attack it adds; in play
    glow_aura: Optional[Callable] = None  # the same while it is a stone
    trap: Optional[tuple[str, Callable]] = None  # (event, fn -> True when it sprang)
    chosen: Optional[Callable] = None  # (g, me, ask, id): the answer to an ``Ask`` it raised; 0 for "none"
    mellow: int = MELLOW
    spell_damage: int = 0  # its owner's spells deal this much more while it is in play
    worth: float = 0.0  # what the bot adds for what the numbers do not show, while it is in play
    aim: str = ""  # for the bot: "foe", "own" or "both": whom it is worth aiming at
    ember_aim: str = ""

    def __post_init__(self) -> None:
        faults.spare(self, self.name, target_if=False, price=0, tax=0, size=(1, 1), aura=0, glow_aura=0, trap=False)

    @property
    def is_trap(self) -> bool:
        return self.trap is not None


@dataclass(eq=False)
class Option:
    """One side of a "Choose one" card."""

    text: str
    play: Callable
    target: str = ""
    target_if: Optional[Callable] = None
    gives: tuple[int, int, int] = (0, 0, 0)  # Attack, Health and keywords the minion that is played has more in this form
    calls: str = ""  # the minion it brings


CARDS: dict[str, Def] = {}


def register(card: Def) -> Def:
    if card.target.startswith("any:") and not card.aim:
        card.aim = "foe"
    if card.ember_target.startswith("any:") and not card.ember_aim:
        card.ember_aim = "foe"
    if card.key in CARDS and CARDS[card.key] is not card:
        raise ValueError(f"two cards are called {card.key}")
    CARDS[card.key] = card
    return card


# ── State ────────────────────────────────────────────────────────────────────

class Card(NamedTuple):
    """A card in a hand, a deck, a hearth or a graveyard. Never changed: a changed card is a new one with the same id."""

    id: int
    key: str
    less: int = 0  # it costs this much less
    atk: int = 0  # what it gained in the hand
    hp: int = 0
    seen: bool = False  # the other seat knows it is there

    @property
    def d(self) -> Def:
        return CARDS[self.key]


class Stone(NamedTuple):
    """A card in the hearth: one mana a turn, and a turn's wait makes it cheaper."""

    card: Card
    down: bool = False  # face down: a trap that has not sprung
    past: tuple[str, ...] = ()  # the traps that would have sprung since it was laid: it is none of them (kept in a match, not in a search)

    @property
    def id(self) -> int:
        return self.card.id


class Minion:
    __slots__ = ("id", "key", "atk", "hp", "top", "kw", "temp", "sick", "swings", "frozen", "extra", "from_deck", "note")

    def __init__(self, id: int = 0, card: Optional[Def] = None):
        if card is None:  # a copy about to be filled
            return
        self.id, self.key = id, card.key
        self.atk, self.hp, self.top, self.kw = card.atk, card.hp, card.hp, card.kw
        self.temp = 0  # Attack until the end of the turn
        self.sick = True
        self.swings = 0  # attacks made this turn
        self.frozen = 0  # 2 when frozen, 1 once its owner's next turn has begun, 0 thawed
        self.extra: tuple[str, ...] = ()  # cards whose ``dies`` it was given
        self.from_deck = not card.token
        self.note = 0  # a number its card keeps

    def copy(self) -> "Minion":
        m = Minion.__new__(Minion)
        m.id, m.key, m.atk, m.hp, m.top, m.kw, m.temp, m.sick, m.swings, m.frozen, m.extra, m.from_deck, m.note = (
            self.id, self.key, self.atk, self.hp, self.top, self.kw, self.temp, self.sick, self.swings, self.frozen,
            self.extra, self.from_deck, self.note)
        return m

    @property
    def d(self) -> Def:
        return CARDS[self.key]


SIDE_FIELDS = ("cls", "hero_id", "power_id", "life", "armor", "mana", "deck", "hand", "board", "hearth", "grave",
               "weapon", "blade", "power_used", "tended", "swings", "hero_atk", "hero_frozen", "tired", "played",
               "burned", "spells", "dim", "dimmed", "list", "taken", "lost", "deaths", "extra_burns", "hurt", "melted", "melts")


class Side:
    __slots__ = SIDE_FIELDS

    def __init__(self, cls: str = "", cards: Iterable[str] = ()):
        self.cls = cls
        self.list = tuple(cards)
        self.hero_id = self.power_id = 0
        self.life, self.armor, self.mana = LIFE, 0, 0
        self.deck: list[Card] = []  # the next card is the last
        self.hand: list[Card] = []
        self.board: list[Minion] = []
        self.hearth: list[Stone] = []
        self.grave: list[Card] = []
        self.weapon: Optional[Card] = None
        self.blade = [0, 0]  # the weapon's Attack and durability now
        self.power_used = False
        self.tended: str = ""  # "burn" or "take": what the hearth has been used for this turn
        self.extra_burns = 0  # burns made this turn on top of the one every turn has
        self.swings = 0
        self.hero_atk = 0  # Attack until the end of the turn
        self.hero_frozen = 0
        self.tired = 0  # draws from an empty deck so far
        self.played = 0  # cards played this turn
        self.burned = 0  # cards burned this turn
        self.spells = 0  # spells cast this turn
        self.taken = 0  # cards taken back this match
        self.melted = 0  # stones it has melted this match, whosever they were
        self.melts = 0  # and this turn
        self.dim = 0  # stones that give nothing next turn
        self.dimmed = 0  # stones that give nothing this turn
        self.deaths = 0  # its minions that died this turn
        self.hurt = 0  # damage its hero took this turn
        self.lost = False

    def copy(self) -> "Side":
        s = Side.__new__(Side)
        s.cls, s.hero_id, s.power_id, s.life, s.armor, s.mana = (
            self.cls, self.hero_id, self.power_id, self.life, self.armor, self.mana)
        s.deck, s.hand, s.hearth, s.grave = self.deck[:], self.hand[:], self.hearth[:], self.grave[:]
        s.board = [m.copy() for m in self.board]
        s.weapon, s.blade = self.weapon, self.blade[:]
        s.power_used, s.tended, s.swings, s.hero_atk, s.hero_frozen, s.tired = (
            self.power_used, self.tended, self.swings, self.hero_atk, self.hero_frozen, self.tired)
        s.played, s.burned, s.spells, s.dim, s.dimmed, s.list, s.taken, s.lost, s.deaths, s.extra_burns, s.hurt, s.melted = (
            self.played, self.burned, self.spells, self.dim, self.dimmed, self.list, self.taken, self.lost, self.deaths,
            self.extra_burns, self.hurt, self.melted)
        s.melts = self.melts
        return s


class Ask(NamedTuple):
    """A question a card has put to ``seat``: one of ``cards``, or of the heroes and minions ``at``. The answer goes to
    the asking card's ``chosen``."""

    seat: int
    source: str  # the asking card's key
    what: str  # the words of the question
    cards: tuple[Card, ...] = ()
    at: tuple[int, ...] = ()
    note: int = 0  # whatever the card needs to know when the answer comes
    skip: str = ""  # the label of "none of them", when that is allowed
    into: str = ""  # where the chosen card goes: "hearth", "hand" or "table"; it is answered by putting it there
    ember: Optional[Card] = None  # the question is where this card's Ember goes

    @property
    def ids(self) -> tuple[int, ...]:
        return self.at or tuple(c.id for c in self.cards)


class Move(NamedTuple):
    """One thing a seat may do."""

    kind: str  # toss, done, burn, take, play, power, attack, end, pick
    src: int = 0
    target: int = 0
    option: int = -1


END = Move("end")
KEEP = Move("done")


@dataclass
class Deck:
    cls: str
    cards: tuple[str, ...]


class Illegal(ValueError):
    """The move is not allowed here; the words say why."""


class Game:
    """The whole match. ``seats`` are 0 and 1; ``turn`` counts every turn of either."""

    __slots__ = ("sides", "active", "turn", "phase", "next_id", "rng", "blind", "ask", "later", "winner", "over", "log", "tossed",
                 "first", "cause", "dying")

    def __init__(self) -> None:
        self.sides: list[Side] = []
        self.active = 0
        self.turn = 0
        self.phase = "mulligan"  # mulligan, main, over
        self.next_id = 1
        self.rng = 0
        self.blind = False
        self.ask: Optional[Ask] = None
        self.later: tuple[Ask, ...] = ()  # questions waiting behind it
        self.winner: Optional[int] = None
        self.over = False
        self.cause = ""
        self.log: Optional[list[dict[str, Any]]] = None
        self.tossed: tuple[int, ...] = ()
        self.first = 0
        self.dying = False

    def clone(self) -> "Game":
        g = Game.__new__(Game)
        g.sides = [self.sides[0].copy(), self.sides[1].copy()]
        g.active, g.turn, g.phase, g.next_id, g.rng = self.active, self.turn, self.phase, self.next_id, self.rng
        g.blind, g.ask, g.winner, g.over, g.cause = False, self.ask, self.winner, self.over, self.cause
        g.log, g.tossed, g.first, g.dying, g.later = None, self.tossed, self.first, False, self.later
        return g

    # ── chance ───────────────────────────────────────────────────────────────
    def roll(self, n: int) -> int:
        """0 to n-1."""
        self.blind = True
        x = self.rng = (self.rng * 6364136223846793005 + 1442695040888963407) & _MASK
        return ((x >> 33) * n) >> 31

    def pick(self, things: list) -> Any:
        """One of them at random; the only one without a roll."""
        return None if not things else things[0] if len(things) == 1 else things[self.roll(len(things))]

    def shuffle(self, things: list) -> None:
        for i in range(len(things) - 1, 0, -1):
            j = self.roll(i + 1)
            things[i], things[j] = things[j], things[i]

    def new_id(self) -> int:
        self.next_id += 1
        return self.next_id

    def brighten(self, seat: int) -> None:
        """Every dimmed stone, of this turn and the next, gives its mana after all."""
        s = self.sides[seat]
        s.mana += s.dimmed
        s.dim = s.dimmed = 0
        self.note("bright", seat=seat)

    def note(self, what: str, **more: Any) -> None:
        """Something happened: kept with the game as it stood then, so that it can be shown in its turn."""
        if self.log is not None:
            self.log.append({"what": what, **more, "at": self.clone()})

    # ── finding things ───────────────────────────────────────────────────────
    def minion(self, id: int) -> tuple[int, Optional[Minion]]:
        for seat in (0, 1):
            for m in self.sides[seat].board:
                if m.id == id:
                    return seat, m
        return -1, None

    def owner(self, id: int) -> int:
        """The seat whose hero or minion this is, -1 when there is none."""
        for seat in (0, 1):
            if self.sides[seat].hero_id == id:
                return seat
        return self.minion(id)[0]

    def is_hero(self, id: int) -> bool:
        return id == self.sides[0].hero_id or id == self.sides[1].hero_id

    def attack_of(self, seat: int, m: Minion) -> int:
        n = m.atk + m.temp
        side = self.sides[seat]
        for other in side.board:
            fn = CARDS[other.key].aura
            if fn is not None:
                n += fn(self, seat, other, m)
        for stone in side.hearth:
            if not stone.down:
                fn = CARDS[stone.card.key].glow_aura
                if fn is not None:
                    n += fn(self, seat, stone, m)
        return n if n > 0 else 0

    def hero_attack(self, seat: int) -> int:
        s = self.sides[seat]
        return s.hero_atk + (s.blade[0] if s.weapon is not None and self.active == seat else 0)

    def spell_damage(self, seat: int) -> int:
        n = 0
        for m in self.sides[seat].board:
            n += CARDS[m.key].spell_damage
        for stone in self.sides[seat].hearth:
            if not stone.down and (glow := CARDS[stone.card.key].glow) and "spell_damage" in glow:
                n += glow["spell_damage"]
        return n

    def cost(self, seat: int, card: Card) -> int:
        d = CARDS[card.key]
        n = d.cost - card.less
        if d.price is not None:
            n -= d.price(self, seat, card)
        for m in self.sides[seat].board:
            on = CARDS[m.key].on
            if on and "price" in on:
                n -= on["price"](self, seat, m, card)
        for stone in self.sides[seat].hearth:
            if not stone.down and (glow := CARDS[stone.card.key].glow) and "price" in glow:
                n -= glow["price"](self, seat, stone, card)
        for m in self.sides[1 - seat].board:
            on = CARDS[m.key].on
            if on and "tax" in on:
                n += on["tax"](self, 1 - seat, m, card)
        return n if n > 0 else 0

    def power_cost(self, seat: int) -> int:
        d = CARDS[self.sides[seat].cls]
        n = d.cost if d.price is None else d.cost - d.price(self, seat, None)
        return n if n > 0 else 0

    # ── events ───────────────────────────────────────────────────────────────
    def fire(self, event: str, seat: int, **info: Any) -> None:
        """Tell every card in play and every stone that ``event`` happened to or by ``seat``."""
        for me in (self.active, 1 - self.active):
            side = self.sides[me]
            for m in side.board[:]:
                on = CARDS[m.key].on
                if on is not None and event in on and (m.hp > 0 or event == "died") and m in side.board:
                    on[event](self, me, m, seat, info)
            for stone in side.hearth[:]:
                d = CARDS[stone.card.key]
                if stone.down:
                    if d.trap is not None and d.trap[0] == event and self.active != me and not self.over:
                        self._spring(me, stone, d, seat, info)
                    if self.log is not None:
                        self._lies_still(me, stone.card.id, event, seat, info)
                elif d.glow is not None and event in d.glow:
                    d.glow[event](self, me, stone, seat, info)
            if side.weapon is not None:
                on = CARDS[side.weapon.key].on
                if on is not None and event in on:
                    on[event](self, me, side.weapon, seat, info)

    def _spring(self, me: int, stone: Stone, d: Def, seat: int, info: dict[str, Any]) -> None:
        side = self.sides[me]
        at = next((i for i, s in enumerate(side.hearth) if s.card.id == stone.card.id and s.down), None)
        if at is None or not d.trap[1](self, me, stone, seat, info, True):
            return
        self.blind = self.blind or not stone.card.seen
        side.hearth[at] = Stone(stone.card._replace(seen=True), False)
        self.note("trap", card=stone.card.id, seat=me)
        d.trap[1](self, me, stone, seat, info, False)
        self.settle()

    def _lies_still(self, me: int, id: int, event: str, seat: int, info: dict[str, Any]) -> None:
        """What the other side may conclude from a stone that is face down still after ``event``: it is no trap that would have sprung."""
        hearth = self.sides[me].hearth
        at = next((i for i, s in enumerate(hearth) if s.card.id == id and s.down), None)
        if at is None or self.active == me or self.over:
            return
        stone = hearth[at]
        not_these = tuple(d.key for d in CARDS.values() if d.trap is not None and d.trap[0] == event and d.key not in stone.past
                          and d.trap[1](self, me, stone, seat, info, True))
        if not_these:
            hearth[at] = stone._replace(past=stone.past + not_these)

    # ── the verbs cards use ──────────────────────────────────────────────────
    def hit(self, target: int, n: int, src: int = 0, me: int = -1, spell: bool = False, lifesteal: bool = False,
            poison: bool = False) -> int:
        """Deal ``n`` damage to a hero or a minion. ``me`` is the seat that deals it. Returns the damage dealt."""
        if n <= 0:
            return 0
        if spell and me >= 0:
            n += self.spell_damage(me)
        for seat in (0, 1):
            if self.sides[seat].hero_id == target:
                self.hurt_hero(seat, n, src)
                dealt = n
                break
        else:
            seat, m = self.minion(target)
            if m is None:
                return 0
            if m.kw & SHIELD:
                m.kw &= ~SHIELD
                self.note("shield", id=m.id, src=src)
                self.fire("shield", seat, minion=m)
                return 0
            m.hp -= n
            dealt = n
            self.note("hit", id=m.id, n=n, src=src)
            if poison and m.hp > 0:
                m.hp = 0
            on = CARDS[m.key].on
            if on is not None and "hurt" in on:
                on["hurt"](self, seat, m, n)
            self.fire("minion_hurt", seat, minion=m, n=n)
        if lifesteal and me >= 0:
            self.heal(self.sides[me].hero_id, dealt, me)
        return dealt

    def hurt_hero(self, seat: int, n: int, src: int = 0) -> None:
        s = self.sides[seat]
        off = min(s.armor, n)
        s.armor -= off
        s.life = max(0, s.life - n + off)
        s.lost = s.lost or not s.life  # whatever heals it afterwards
        s.hurt += n
        self.note("hit", id=s.hero_id, n=n, src=src)
        self.fire("hero_hurt", seat, n=n)

    def heal(self, target: int, n: int, me: int = -1) -> int:
        """Give back up to ``n`` lost health. Returns how much it gave."""
        for seat in (0, 1):
            s = self.sides[seat]
            if s.hero_id == target:
                got = max(0, min(n, LIFE - s.life))
                s.life += got
                break
        else:
            seat, m = self.minion(target)
            if m is None:
                return 0
            got = max(0, min(n, m.top - m.hp))
            m.hp += got
        if got:
            self.note("heal", id=target, n=got)
            self.fire("healed", seat, id=target, n=got, by=me)
        return got

    def armor(self, seat: int, n: int) -> None:
        if n > 0:
            self.sides[seat].armor += n
            self.note("armor", id=self.sides[seat].hero_id, n=n)
            self.fire("armored", seat, n=n)

    def buff(self, m: Minion, atk: int = 0, hp: int = 0, kw: int = 0) -> None:
        m.atk = max(0, m.atk + atk)
        m.hp += hp
        m.top += hp
        m.kw |= kw
        self.note("buff", id=m.id, atk=atk, hp=hp)

    def freeze(self, target: int) -> None:
        seat, m = self.minion(target)
        if m is not None:
            m.frozen = 2
        else:
            self.sides[self.owner(target)].hero_frozen = 2
        self.note("freeze", id=target)

    def destroy(self, target: int) -> None:
        _, m = self.minion(target)
        if m is not None:
            m.hp = min(m.hp, 0)
            self.note("destroy", id=m.id)

    def summon(self, seat: int, key: str, n: int = 1, src: int = 0) -> list[Minion]:
        """Put ``n`` of this minion into play for ``seat``, as far as there is room."""
        out = []
        for _ in range(n):
            if len(self.sides[seat].board) >= BOARD_MAX:
                self.note("crowd", key=key, seat=seat, n=n - len(out))
                break
            m = Minion(self.new_id(), CARDS[key])
            self._sized(seat, m)
            self.sides[seat].board.append(m)
            self.note("summon", id=m.id, seat=seat, src=src)
            out.append(m)
            self.fire("summoned", seat, minion=m)
        return out

    def _sized(self, seat: int, m: Minion) -> None:
        size = CARDS[m.key].size
        if size is not None:
            m.atk, m.hp = size(self, seat)
            m.top = m.hp

    def draw(self, seat: int, n: int = 1) -> list[Card]:
        """Draw ``n``. With no deck left the oldest stone is drawn instead; with no stone either each draw hurts, one more
        than the last."""
        s = self.sides[seat]
        got = []
        for _ in range(n):
            if not s.deck and s.hearth:
                self.take_back(seat, s.hearth[0].card.id)
                continue
            if not s.deck:
                s.tired += 1
                self.note("tired", seat=seat, n=s.tired)
                self.hurt_hero(seat, s.tired)
                if s.life <= 0 and not self.over:
                    self.cause = "the deck ran out"
                continue
            self.blind = True
            card = s.deck.pop()
            if self.give(seat, card):
                got.append(card)
        return got

    def give(self, seat: int, card: Card, seen: bool = False) -> bool:
        """Put a card into a hand. A full hand loses it."""
        s = self.sides[seat]
        if len(s.hand) >= HAND_MAX:
            s.grave.append(card)
            self.note("full", card=card.id, seat=seat)
            return False
        s.hand.append(card._replace(seen=seen))
        self.note("draw", card=card.id, seat=seat)
        return True

    def make(self, key: str, **more: Any) -> Card:
        return Card(self.new_id(), key, **more)

    def burn(self, seat: int, card: Card, target: int = 0, down: bool = False, ember: bool = True) -> bool:
        """A card already out of its zone becomes a stone of ``seat``'s and does its Ember."""
        s = self.sides[seat]
        if len(s.hearth) >= HEARTH_MAX:
            s.grave.append(card)
            self.note("burn", card=card.id, seat=seat, full=True)
        else:
            s.hearth.append(Stone(card._replace(seen=not down), down))
            if self.active == seat:
                s.mana += 1
            self.note("burn", card=card.id, seat=seat, down=down)
        s.burned += 1
        if ember and not down:
            self.ember(seat, card, target)
        self.fire("burned", seat, card=card)
        return True

    def ember(self, seat: int, card: Card, target: int = 0, more: int = 0) -> None:
        """What the card does when burned, as often as ``seat``'s Embers happen and ``more`` times besides."""
        d = CARDS[card.key]
        if d.ember is None:
            return
        foe = self.sides[1 - seat]
        for _ in range(self.embers(seat) + more):
            whole = {m.id: m.hp for m in foe.board} if self.lit(seat, "chill") else None
            d.ember(self, seat, card, target)
            for m in foe.board if whole else ():
                if m.hp < whole.get(m.id, 0):
                    self.freeze(m.id)
            self.settle()

    def lit(self, seat: int, what: str) -> bool:
        """Whether a stone of ``seat``'s has this Glow."""
        return any(not x.down and (glow := CARDS[x.card.key].glow) and what in glow for x in self.sides[seat].hearth)

    def ember_somewhere(self, seat: int, card: Card, more: int = 0) -> None:
        """The card's Ember, with a question where it goes when it needs a target."""
        d = CARDS[card.key]
        if d.ember is None:
            return
        at = self.targets(d.ember_target, seat) if d.ember_target else []
        if at:
            self.question(seat, card.key, f"{d.name}: choose a target", at=at, note=more, skip=d.ember_may)
            if self.later:
                self.later = self.later[:-1] + (self.later[-1]._replace(ember=card),)
            else:
                self.ask = self.ask._replace(ember=card)
        else:
            self.ember(seat, card, 0, more)

    def embers(self, seat: int) -> int:
        """How often an Ember of ``seat``'s happens."""
        n = 1
        for m in self.sides[seat].board:
            on = CARDS[m.key].on
            if on and "embers" in on:
                n += on["embers"]
        return n

    def burn_from_hand(self, seat: int, id: int, more: int = 0) -> Optional[Card]:
        """A card's own burning: a card of the hand goes into the hearth, and its Ember, which happens ``more`` times than
        usual, asks where it goes."""
        s = self.sides[seat]
        card = next((c for c in s.hand if c.id == id), None)
        if card is not None:
            s.hand.remove(card)
            down = CARDS[card.key].is_trap
            self.burn(seat, card, down=down, ember=False)
            if not down:
                self.ember_somewhere(seat, card, more)
        return card

    def burn_top(self, seat: int, asks: bool = True) -> Optional[Card]:
        """The top card of the deck becomes a stone, and its Ember asks where it goes. As the turn ends nobody is asked any more (``asks``):
        an Ember that needs a target does nothing then."""
        s = self.sides[seat]
        if not s.deck:
            return None
        self.blind = True
        card = s.deck.pop()
        aimed = bool(CARDS[card.key].ember_target)
        self.burn(seat, card, ember=not aimed)
        if aimed and asks:
            self.ember_somewhere(seat, card)
        return card

    def ripen(self, seat: int, n: Optional[int] = None, only: int = 0) -> None:
        """The cards in ``seat``'s hearth, or ``only`` this one, cost ``n`` less, or as much less as a turn there makes them."""
        hearth = self.sides[seat].hearth
        for i, stone in enumerate(hearth):
            card, d = stone.card, CARDS[stone.card.key]
            if card.less < d.cost and only in (0, card.id):
                hearth[i] = stone._replace(card=card._replace(less=min(card.less + (d.mellow if n is None else n), d.cost)))

    def melt(self, seat: int, id: int, by: Optional[int] = None) -> Optional[Card]:
        """A stone of ``seat``'s is gone: its card goes to the graveyard. ``by`` has melted it, or they have themselves."""
        s, who = self.sides[seat], seat if by is None else by
        for stone in s.hearth:
            if stone.card.id == id:
                s.hearth.remove(stone)
                s.mana = min(s.mana, FIRE + len(s.hearth))
                self.sides[who].melted += 1
                self.sides[who].melts += 1
                s.grave.append(stone.card)
                self.note("melt", card=id, seat=seat)
                self.fire("melted", who, card=stone.card)
                return stone.card
        return None

    def take_back(self, seat: int, id: int, less: int = 0) -> Optional[Card]:
        """A stone goes back to its owner's hand as the card it was."""
        s = self.sides[seat]
        for stone in s.hearth:
            if stone.card.id == id:
                s.hearth.remove(stone)
                s.mana = min(s.mana, FIRE + len(s.hearth))
                s.taken += 1
                self.note("take", card=id, seat=seat)
                self.give(seat, stone.card._replace(less=stone.card.less + less), seen=stone.card.seen or not stone.down)
                self.fire("taken", seat, card=stone.card)
                return stone.card
        return None

    def arm(self, seat: int, id: int) -> None:
        """A trap that has sprung lies face down again."""
        hearth = self.sides[seat].hearth
        for i, stone in enumerate(hearth):
            if stone.card.id == id and not stone.down and CARDS[stone.card.key].is_trap:
                hearth[i] = Stone(stone.card, True)
                self.note("arm", card=id, seat=seat)

    def steal_stone(self, seat: int, id: int) -> None:
        """A stone of the other hearth goes, face up, into ``seat``'s."""
        s, foe = self.sides[seat], self.sides[1 - seat]
        for stone in foe.hearth:
            if stone.card.id == id:
                foe.hearth.remove(stone)
                self.note("steal", card=id, seat=seat)
                if len(s.hearth) < HEARTH_MAX:
                    s.hearth.append(Stone(stone.card._replace(seen=True)))
                    s.mana += 1
                else:
                    s.grave.append(stone.card)
                return

    def awaken(self, seat: int, id: int) -> Optional[Minion]:
        """A minion steps out of ``seat``'s hearth into play; its stone is gone."""
        s = self.sides[seat]
        for stone in s.hearth:
            if stone.card.id == id and len(s.board) < BOARD_MAX:
                s.hearth.remove(stone)
                s.mana = min(s.mana, FIRE + len(s.hearth))
                self.note("awaken", card=id, seat=seat)
                return self.summon(seat, stone.card.key, src=id)[0]
        return None

    def bounce(self, target: int, less: int = 0) -> None:
        """A minion goes back to its owner's hand as printed; a token is gone."""
        seat, m = self.minion(target)
        if m is None:
            return
        self.sides[seat].board.remove(m)
        self.note("bounce", id=m.id, seat=seat)
        if m.from_deck:
            self.give(seat, Card(m.id, m.key, less), seen=True)

    def seize(self, seat: int, target: int) -> None:
        """Take an enemy minion over."""
        was, m = self.minion(target)
        if m is not None and was != seat and len(self.sides[seat].board) < BOARD_MAX:
            self.sides[was].board.remove(m)
            self.sides[seat].board.append(m)
            m.sick, m.swings = True, 0
            self.note("seize", id=m.id, seat=seat)

    def equip(self, seat: int, card: Card) -> None:
        s, d = self.sides[seat], CARDS[card.key]
        if s.weapon is not None:
            self.break_weapon(seat)
        s.weapon, s.blade = card, [d.atk + card.atk, d.hp + card.hp]
        self.note("equip", card=card.id, seat=seat)

    def break_weapon(self, seat: int) -> None:
        s = self.sides[seat]
        card = s.weapon
        if card is None:
            return
        s.weapon, s.blade = None, [0, 0]
        s.grave.append(card)
        self.note("broken", card=card.id, seat=seat)
        if CARDS[card.key].dies is not None:
            CARDS[card.key].dies(self, seat, card)

    def dim_next(self, seat: int, n: int) -> None:
        """``n`` stones will give no mana next turn."""
        s = self.sides[seat]
        n -= sum(not x.down and "calm" in (CARDS[x.card.key].glow or ()) for x in s.hearth)
        if n <= 0 or any(self._has(m, "bright") for m in s.board):
            return
        s.dim += n
        self.note("dim", seat=seat, n=n)
        self.fire("dimmed", seat, n=n)

    def question(self, seat: int, source: str, what: str, cards: Iterable[Card] = (), at: Iterable[int] = (),
                 note: int = 0, skip: str = "", into: str = "") -> None:
        """Ask ``seat`` for one of these; with nothing to choose from, nothing is asked."""
        ask = Ask(seat, source, what, tuple(cards), tuple(at), note, skip, into)
        if not ask.ids:
            return
        if self.ask is None:
            self.ask = ask
        else:
            self.later += (ask,)

    # ── what follows every effect ────────────────────────────────────────────
    def settle(self) -> None:
        """Bury the dead, let them do what they do when they die, and see whether somebody has won."""
        if self.dying:
            return
        self.dying = True
        try:
            for _ in range(60):
                dead = [(seat, m) for seat in (self.active, 1 - self.active) for m in self.sides[seat].board if m.hp <= 0]
                if not dead:
                    break
                for seat, m in dead:
                    self.sides[seat].board.remove(m)
                    self.sides[seat].deaths += 1
                    if m.from_deck:
                        self.sides[seat].grave.append(Card(m.id, m.key))
                    self.note("dies", id=m.id, seat=seat)
                for seat, m in dead:
                    d = CARDS[m.key]
                    if d.dies is not None:
                        d.dies(self, seat, m)
                    for key in m.extra:
                        CARDS[key].dies(self, seat, m)
                    self.fire("died", seat, minion=m)
        finally:
            self.dying = False
        self._see_who_won()

    def _see_who_won(self) -> None:
        if self.over:
            return
        dead = [s for s in (0, 1) if self.sides[s].life <= 0 or self.sides[s].lost]
        if dead:
            self.over, self.phase, self.ask, self.later = True, "over", None, ()
            self.winner = None if len(dead) == 2 else 1 - dead[0]
            self.cause = "both heroes fell" if len(dead) == 2 else self.cause or "the hero fell"

    # ── turns ────────────────────────────────────────────────────────────────
    def begin_turn(self, seat: int) -> None:
        s = self.sides[seat]
        s.mana = self.mana_next(seat)
        self.active, self.turn = seat, self.turn + 1
        s.dimmed, s.dim = min(s.dim, len(s.hearth)), 0
        s.power_used, s.tended = False, ""
        s.swings = s.played = s.burned = s.spells = s.extra_burns = s.melts = 0
        for side in self.sides:
            side.deaths = side.hurt = 0
        for m in s.board:
            m.sick, m.swings = False, 0
            m.frozen = 1 if m.frozen else 0
        s.hero_frozen = 1 if s.hero_frozen else 0
        self.ripen(seat)
        self.note("turn", seat=seat)
        self.fire("start", seat)
        self.settle()
        if not self.over:
            self.draw(seat, DRAWS)
            self.settle()

    def mana_next(self, seat: int) -> int:
        """The mana ``seat``'s next turn begins with, as things stand; the stones an empty deck gives back are gone by then."""
        s = self.sides[seat]
        late = seat != self.first and self.turn <= 1
        mana = FIRE + LATE_FIRE * late + len(s.hearth) - min(s.dim, len(s.hearth))
        drawn = DRAWS - len(s.deck)
        return mana if drawn <= 0 else min(mana, FIRE + max(0, len(s.hearth) - drawn))

    def end_turn(self) -> None:
        seat, s = self.active, self.sides[self.active]
        self.fire("end", seat)
        self.settle()
        if self.over:
            return
        for side in self.sides:
            side.hero_atk = 0
            for m in side.board:
                m.temp = 0
        for m in s.board:  # what was frozen as the turn began has missed it and thaws
            m.frozen = 0 if m.frozen == 1 else m.frozen
        s.hero_frozen = 0 if s.hero_frozen == 1 else s.hero_frozen
        s.mana = 0
        self.begin_turn(1 - seat)

    # ── what a seat may do ───────────────────────────────────────────────────
    @property
    def seat(self) -> int:
        """Whose decision it is."""
        return self.ask.seat if self.ask is not None else self.active

    def targets(self, spec: str, me: int, test: Optional[Callable] = None, spell: bool = False) -> list[int]:
        """The ids ``spec`` allows: ``own``, ``foe`` or ``any``, then ``minion``, ``character``, ``hero`` or ``stone``.
        ``test`` is asked of each minion or stone, and of a hero's ``Side``."""
        whose, what = spec.split(":")
        out: list[int] = []
        for seat in (1 - me, me):
            if whose == "own" and seat != me or whose == "foe" and seat == me:
                continue
            side = self.sides[seat]
            if what == "stone":
                out += [s.card.id for s in side.hearth if test is None or test(self, me, s)]
                continue
            if what != "hero":
                out += [m.id for m in side.board if m.hp > 0 and not (seat != me and m.kw & STEALTH)
                        and (test is None or test(self, me, m))]
            if what != "minion" and (test is None or test(self, me, side)):
                out.append(side.hero_id)
        return out

    def play_refusal(self, seat: int, card: Card) -> Optional[str]:
        """Why this card cannot be played now, or None."""
        s, d = self.sides[seat], CARDS[card.key]
        if d.is_trap:
            return "A trap is burned, not played"
        price = self.cost(seat, card)
        if price > s.mana:
            return f"Costs {price}, you have {s.mana}"
        if d.kind == MINION and len(s.board) >= BOARD_MAX:
            return "Your side is full"
        if d.playable is not None and (why := d.playable(self, seat)):
            return why
        if d.kind == SPELL and d.target and not d.may and not self.targets(d.target, seat, d.target_if):
            return "Nothing to use it on"
        return None

    def plays(self, seat: int, card: Card) -> list[Move]:
        """The ways to play this card, given that ``play_refusal`` has none against it."""
        d = CARDS[card.key]
        if d.options:
            out = []
            for i, o in enumerate(d.options):
                if o.target:
                    out += [Move("play", card.id, t, i) for t in self.targets(o.target, seat, o.target_if)]
                else:
                    out.append(Move("play", card.id, 0, i))
            return out
        if d.target:
            found = self.targets(d.target, seat, d.target_if)
            if found:
                return [Move("play", card.id, t) for t in found] + ([Move("play", card.id)] if d.may else [])
        return [Move("play", card.id)]

    def _extra_left(self, seat: int) -> int:
        """How many cards ``seat`` may still burn on top of the turn's one card, in or out."""
        s = self.sides[seat]
        extra = -s.extra_burns
        for m in s.board:
            on = CARDS[m.key].on
            if on and "burns" in on:
                extra += on["burns"]
        return max(0, extra)

    def burns_left(self, seat: int) -> int:
        """How many cards ``seat`` may still burn from its hand this turn."""
        return (not self.sides[seat].tended) + self._extra_left(seat)

    def may_take(self, seat: int) -> bool:
        """Whether the turn's one card may still come out of the hearth. While an extra burn is left, a burn already made was that
        one: burning first and taking back second comes to the same as the other way round."""
        s = self.sides[seat]
        return not s.tended or s.tended == "burn" and self._extra_left(seat) > 0

    def burn_refusal(self, seat: int) -> Optional[str]:
        s = self.sides[seat]
        if not self.burns_left(seat):
            return self._had(s)
        if len(s.hearth) >= HEARTH_MAX:
            return f"The hearth holds {HEARTH_MAX}"
        return None

    def burns(self, seat: int, card: Card) -> list[Move]:
        d = CARDS[card.key]
        if d.ember_target:
            found = self.targets(d.ember_target, seat)
            if found:
                return [Move("burn", card.id, t) for t in found] + ([Move("burn", card.id)] if d.ember_may else [])
        return [Move("burn", card.id)]

    @staticmethod
    def _had(s: Side) -> str:
        return f"One card a turn, in or out: you {'burned' if s.tended == 'burn' else 'took back'} one"

    def take_refusal(self, seat: int) -> Optional[str]:
        s = self.sides[seat]
        if not self.may_take(seat):
            return self._had(s) if s.tended == "burn" else "Only one card a turn comes back, whatever you may still burn"
        if len(s.hand) >= HAND_MAX:
            return "Your hand is full"
        return None

    def ready(self, seat: int, m: Minion) -> Optional[str]:
        """Why this minion cannot attack at all now, or None."""
        if m.frozen:
            return "Frozen"
        if m.sick and not m.kw & (RUSH | CHARGE):
            return "It arrived this turn"
        if m.swings >= (2 if m.kw & WINDFURY else 1):
            return "It has attacked"
        if self.attack_of(seat, m) <= 0:
            return "It has no Attack"
        if self.still(m):
            return "It cannot attack"
        return None

    @staticmethod
    def _has(m: Minion, what: str) -> bool:
        """Whether its card says so of itself (``still``, ``freezes``, ``bright``)."""
        on = CARDS[m.key].on
        return bool(on and what in on)

    def still(self, m: Minion) -> bool:
        return self._has(m, "still")

    def hero_ready(self, seat: int) -> Optional[str]:
        s = self.sides[seat]
        if self.hero_attack(seat) <= 0:
            return "Your hero has no Attack"
        if s.hero_frozen:
            return "Frozen"
        if s.swings >= 1:
            return "Your hero has attacked"
        return None

    def prey(self, seat: int, m: Optional[Minion]) -> list[int]:
        """What an attacker of ``seat``'s may attack: ``m``, or the hero when it is None."""
        foe = self.sides[1 - seat]
        seen = [x for x in foe.board if not x.kw & STEALTH and x.hp > 0]
        wall = [x.id for x in seen if x.kw & TAUNT]
        if wall:
            return wall
        out = [x.id for x in seen]
        if m is None or not (m.sick and not m.kw & CHARGE):
            out.append(foe.hero_id)
        return out

    def power_refusal(self, seat: int) -> Optional[str]:
        s, d = self.sides[seat], CARDS[self.sides[seat].cls]
        if s.power_used:
            return "Once a turn"
        price = self.power_cost(seat)
        if price > s.mana:
            return f"Costs {price}, you have {s.mana}"
        if d.playable is not None and (why := d.playable(self, seat)):
            return why
        if d.target and not self.targets(d.target, seat, d.target_if):
            return "Nothing to use it on"
        return None

    def powers(self, seat: int) -> list[Move]:
        s = self.sides[seat]
        d = CARDS[s.cls]
        if d.options:
            return [Move("power", s.power_id, 0, i) for i, _ in enumerate(d.options)]
        if d.target:
            return [Move("power", s.power_id, t) for t in self.targets(d.target, seat, d.target_if)]
        return [Move("power", s.power_id)]

    def legal(self) -> list[Move]:
        """Every move the seat to act may make now."""
        if self.over:
            return []
        if self.ask is not None:
            out = [Move("pick", i) for i in self.ask.ids]
            return out + [Move("pick", 0)] if self.ask.skip else out
        seat, s = self.active, self.sides[self.active]
        if self.phase == "mulligan":
            return [Move("toss", c.id) for c in s.hand] + [KEEP]
        out = []
        for card in s.hand:
            if self.play_refusal(seat, card) is None:
                out += self.plays(seat, card)
        if self.power_refusal(seat) is None:
            out += self.powers(seat)
        for m in s.board:
            if self.ready(seat, m) is None:
                out += [Move("attack", m.id, t) for t in self.prey(seat, m)]
        if self.hero_ready(seat) is None:
            out += [Move("attack", s.hero_id, t) for t in self.prey(seat, None)]
        if self.burn_refusal(seat) is None:
            for card in s.hand:
                out += self.burns(seat, card)
        if self.take_refusal(seat) is None:
            out += [Move("take", stone.card.id) for stone in s.hearth]
        out.append(END)
        return out

    # ── doing it ─────────────────────────────────────────────────────────────
    def do(self, move: Move) -> None:
        """Make a move that ``legal`` lists. A move it does not list raises ``Illegal``."""
        if self.over:
            raise Illegal("The match is over")
        kind = move.kind
        if self.ask is not None:
            if kind != "pick":
                raise Illegal("A card is waiting for an answer")
            self._answer(move)
        elif kind == "play":
            self._play(move)
        elif kind == "attack":
            self._attack(move)
        elif kind == "burn":
            self._burn(move)
        elif kind == "take":
            self._take(move)
        elif kind == "power":
            self._power(move)
        elif kind == "end" and self.phase == "main":
            self.end_turn()
        elif kind == "toss" and self.phase == "mulligan":
            if all(c.id != move.src for c in self.sides[self.active].hand):
                raise Illegal("It is not in your hand")
            self.tossed = tuple(i for i in self.tossed if i != move.src) if move.src in self.tossed \
                else self.tossed + (move.src,)
        elif kind == "done" and self.phase == "mulligan":
            self.mulligan(self.tossed)
        else:
            raise Illegal("Not now")
        if not self.over:
            self.settle()

    def mulligan(self, ids: Iterable[int]) -> None:
        """The seat puts these cards back, draws as many others, and the next one chooses, or play begins."""
        s, ids = self.sides[self.active], set(ids)
        back = [c for c in s.hand if c.id in ids]
        s.hand = [c for c in s.hand if c.id not in ids]
        for _ in back:
            self.blind = True
            s.hand.append(s.deck.pop())
        s.deck += back
        if back:
            self.shuffle(s.deck)
        self.tossed = ()
        self.note("mulligan", seat=self.active, n=len(back))
        if self.active == self.first:
            self.active = 1 - self.first
        else:
            self.phase = "main"
            self.begin_turn(self.first)

    def _play(self, move: Move) -> None:
        seat, s = self.active, self.sides[self.active]
        card = next((c for c in s.hand if c.id == move.src), None)
        if self.phase != "main" or card is None:
            raise Illegal("It is not in your hand")
        if (why := self.play_refusal(seat, card)) is not None:
            raise Illegal(why)
        d = CARDS[card.key]
        option = d.options[move.option] if d.options and 0 <= move.option < len(d.options) else None
        if d.options and option is None:
            raise Illegal("Choose one")
        spec, test = (option.target, option.target_if) if option is not None else (d.target, d.target_if)
        if spec:
            allowed = self.targets(spec, seat, test)
            if move.target not in allowed and (move.target or (allowed or d.kind == SPELL) and not d.may):
                raise Illegal("That is not a target")
        elif move.target:
            raise Illegal("It takes no target")
        s.mana -= self.cost(seat, card)
        s.hand.remove(card)
        s.played += 1
        self.note("play", card=card.id, seat=seat, target=move.target)
        play = option.play if option is not None else d.play
        if d.kind == MINION:
            m = Minion(card.id, d)
            self._sized(seat, m)
            m.atk, m.hp, m.top = m.atk + card.atk, m.hp + card.hp, m.top + card.hp
            s.board.append(m)
            self.note("lands", id=m.id, seat=seat)
            self.fire("summoned", seat, minion=m)
            if play is not None:
                play(self, seat, m, move.target)
        elif d.kind == WEAPON:
            self.equip(seat, card)
            if play is not None:
                play(self, seat, card, move.target)
        else:
            s.spells += 1
            play(self, seat, card, move.target)
            s.grave.append(card)
            self.settle()
            if not self.over:
                self.fire("cast", seat, card=card)
        self.settle()
        if not self.over:
            self.fire("played", seat, card=card)

    def _attack(self, move: Move) -> None:
        seat, s, foe = self.active, self.sides[self.active], self.sides[1 - self.active]
        if self.phase != "main":
            raise Illegal("Not now")
        hero = move.src == s.hero_id
        m = None if hero else next((x for x in s.board if x.id == move.src), None)
        if not hero and m is None:
            raise Illegal("It is not yours")
        if (why := self.hero_ready(seat) if hero else self.ready(seat, m)) is not None:
            raise Illegal(why)
        if move.target not in self.prey(seat, m):
            raise Illegal("A Taunt stands in the way" if any(x.kw & TAUNT for x in foe.board) else "It cannot attack that")
        self.note("attack", id=move.src, target=move.target)
        if hero:
            s.swings += 1
        else:
            m.swings += 1
            m.kw &= ~STEALTH
        self.fire("attack", seat, id=move.src, target=move.target, minion=m)
        self.settle()
        if self.over or (not hero and (m not in s.board or m.frozen)):
            return
        strength = self.hero_attack(seat) if hero else self.attack_of(seat, m)
        blade = s.weapon if hero else None
        blade_kw = CARDS[blade.key].kw if blade is not None else 0
        kw = blade_kw if hero else m.kw
        target_seat, other = self.minion(move.target)
        if other is not None:
            back = self.attack_of(target_seat, other)
            self.hit(other.id, strength, move.src, seat, lifesteal=bool(kw & LIFESTEAL), poison=bool(kw & POISON))
            self.hit(move.src, back, other.id, target_seat, lifesteal=bool(other.kw & LIFESTEAL),
                     poison=bool(other.kw & POISON))
            if m is not None and self._has(m, "freezes"):
                self.freeze(other.id)
            if self._has(other, "freezes"):
                self.freeze(move.src)
        elif move.target == foe.hero_id:
            self.hit(foe.hero_id, strength, move.src, seat, lifesteal=bool(kw & LIFESTEAL))
            if m is not None and self._has(m, "freezes"):
                self.freeze(foe.hero_id)
        if blade is not None and s.weapon is blade:
            s.blade[1] -= 1
            if s.blade[1] <= 0:
                self.break_weapon(seat)
        self.settle()
        if not self.over:
            self.fire("attacked", seat, id=move.src, target=move.target, minion=m)

    def _burn(self, move: Move) -> None:
        seat, s = self.active, self.sides[self.active]
        card = next((c for c in s.hand if c.id == move.src), None)
        if self.phase != "main" or card is None:
            raise Illegal("It is not in your hand")
        if (why := self.burn_refusal(seat)) is not None:
            raise Illegal(why)
        if move not in self.burns(seat, card):
            raise Illegal("That is not a target")
        if s.tended:
            s.extra_burns += 1
        else:
            s.tended = "burn"
        s.hand.remove(card)
        self.burn(seat, card, move.target, down=CARDS[card.key].is_trap)

    def _take(self, move: Move) -> None:
        seat = self.active
        if self.phase != "main" or all(x.card.id != move.src for x in self.sides[seat].hearth):
            raise Illegal("It is not in your hearth")
        if (why := self.take_refusal(seat)) is not None:
            raise Illegal(why)
        s = self.sides[seat]
        if s.tended:
            s.extra_burns += 1
        s.tended = "take"
        self.take_back(seat, move.src)

    def _power(self, move: Move) -> None:
        seat, s = self.active, self.sides[self.active]
        if self.phase != "main":
            raise Illegal("Not now")
        if (why := self.power_refusal(seat)) is not None:
            raise Illegal(why)
        if move not in self.powers(seat):
            raise Illegal("That is not a target")
        d = CARDS[s.cls]
        s.mana -= self.power_cost(seat)
        s.power_used = True
        self.note("power", seat=seat, target=move.target)
        (d.options[move.option].play if d.options else d.play)(self, seat, None, move.target)
        self.settle()
        if not self.over:
            self.fire("powered", seat, target=move.target)

    def _answer(self, move: Move) -> None:
        ask = self.ask
        if move.src not in ask.ids and not (move.src == 0 and ask.skip):
            raise Illegal("Choose one of these")
        self.ask, self.later = (self.later[0], self.later[1:]) if self.later else (None, ())
        if ask.ember is not None:
            self.ember(ask.seat, ask.ember, move.src, ask.note)
        else:
            CARDS[ask.source].chosen(self, ask.seat, ask, move.src)


def new_game(decks: tuple[Deck, Deck], seed: int, first: Optional[int] = None) -> Game:
    """Shuffled, dealt, and waiting for the first seat's mulligan. The same seed gives the same game."""
    g = Game()
    g.rng = (seed * 0x9E3779B97F4A7C15 + 0xD1B54A32D192ED03) & _MASK
    for _ in range(4):
        g.roll(2)
    g.first = g.active = g.roll(2) if first is None else first
    for deck in decks:
        side = Side(deck.cls, deck.cards)
        side.hero_id, side.power_id = g.new_id(), g.new_id()
        keys = list(deck.cards)
        g.shuffle(keys)  # before the ids are given: an id says nothing about its card
        side.deck = [Card(g.new_id(), key) for key in keys]
        g.sides.append(side)
    for i in (0, 1):
        side = g.sides[i]
        for _ in range(OPENING[0 if i == g.first else 1]):
            side.hand.append(side.deck.pop())
    g.blind = False
    return g


_NUMBER = re.compile(r"\{(\d+)\}")


def words(d: Def, bonus: int = 0, across: bool = False) -> str:
    """The card's text with its spell damage as it is now: ``{3}`` reads 3 plus the bonus. ``across``: as the other side reads it."""
    return boosted(across and d.across or d.text, bonus)


def boosted(text: str, bonus: int) -> str:
    return _NUMBER.sub(lambda m: str(int(m.group(1)) + bonus), text)
