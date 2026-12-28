"""Finance as a pure core: two seats on a trading floor, and every Trader is a line of credit.

One game is a ``Floor`` of plain values. ``legal(floor)`` lists the moves of the seat that decides, ``apply(floor,
move)`` makes one, ``floor.copy()`` is a fork. Nothing here knows the server, a screen or a bot, and nothing draws a
random number after the deal: libraries and the tape of Rates are dealt once, from the seed.

The rules
=========

1. Each seat starts with CAPITAL and HAND cards; the second seat draws SECOND_MORE more. Before the first turn each seat may
   swap any of them, once: they go under its library and it draws as many. A seat at 0 Capital is out.
2. Your turn: your Cash refills to its maximum, FIRST_CASH on your first turn and 1 more a turn up to CASH_MOST, your
   Traders are ready again and you draw a card. Then play cards, borrow, repay and attack, in any order, until you end
   the turn. Cash you do not spend is gone.
3. **Borrow**: put Debt on a Trader of yours, up to its Credit, from the moment it comes. Each Debt is 1 Cash now, and
   +1 Attack for as long as it lies there.
4. **The Rate**: when you end your turn you pay today's Rate in Capital for each Debt you have. The tape shows the
   Rate of today and of the next days; a day is one turn of each seat.
5. **Repay**: 1 Cash takes 1 Debt off, from the turn after it was taken.
6. A Trader that leaves the floor with Debt on it costs its side 1 Capital for each, at once.
7. One attack a turn. A Trader attacks from the turn after it came (Fast: at once) and is spent until its next turn: a
   spent Trader does not block. Each attacker is blocked by one Trader or none. Both deal their Attack at the same
   time; an unblocked attacker takes its Attack from their Capital. Damage is gone when the turn ends.
8. A hidden order lies face down and springs by itself, once, when what it waits for happens in the other seat's turn.
9. A draw from an empty library costs 1 Capital, the next 2, and so on.

A card is a ``Card`` record in ``src/cards/finance/floor.py``: its numbers, its words, and functions for the moments it
cares about (``play``, ``dies``, ``turn_start`` ...), each called with the floor and the ``Piece`` it lies on.
"""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from typing import Any, Callable, Iterable, Optional

from src.engine import faults

CAPITAL = 40
HAND = 5
SECOND_MORE = 2         # cards the second seat draws beyond that: going first is worth so much
HAND_MOST = 9
FIRST_CASH = 2          # with 1, four first turns in ten had nothing in them to do for three of the six decks
CASH_MOST = 5
TAPE_SHOWN = 4          # today and the next three days
NEW_DEBT = "Taken this turn: you can pay it back from the next"
NO_AIM = "Nothing to aim it at"
LEAVE = ("leave",)           # aimed so, a card does not do what it may do as it comes
RATES = (0, 0, 1, 1, 2, 3)   # each six days of the tape have these, shuffled
FIXTURES_MOST = 4
HIDDEN_MOST = 3
FLOOR_MOST = 8

TRADER, ORDER, HIDDEN, FIXTURE, GEAR = "trader", "order", "hidden", "fixture", "gear"

FAST, SLIPS, TRAMPLES, INSURED = "fast", "slips", "tramples", "insured"
ONE_DAY, DEFAULTS = "one day", "defaults"              # dies when its seat's turn ends; its Debt never falls due
KEYWORDS = {
    FAST: ("Fast", "Can attack the turn it comes."),
    SLIPS: ("Slips past", "Cannot be blocked."),
    TRAMPLES: ("Tramples", "What its blocker cannot take hits the Capital behind it."),
    INSURED: ("Insured", "The first time it would die it stays, and its Debt is wiped out."),
}

Move = tuple  # ("play", card, aims) ("borrow", trader, n) ("repay", trader, n) ("use", piece, aims) ("send", trader)
#               ("back", trader) ("fight",) ("block", blocker, attacker) ("unblock", blocker) ("done",) ("pick", n) ("end",)
#               ("swap", card) ("keep",)

CARDS: dict[str, "Card"] = {}


@dataclass(eq=False)
class Card:
    name: str
    kind: str
    cost: int
    attack: int = 0
    health: int = 0
    credit: int = 0
    text: str = ""                                     # as it is printed: "you" is whoever plays it, "they" the other side
    house: str = ""                                    # the deck it belongs to; "" for anyone's
    keywords: frozenset = frozenset()
    across: str = ""                                   # how the other side reads it, where the rule makes it crooked (`src/table/sides.py`)
    aim: Optional[Callable] = None                     # (floor, seat) -> the target tuples it can be played at
    aimless: Any = NO_AIM                              # what it says while there is nothing it can be played at or used on: words, or (floor, seat) -> words
    may_miss: bool = False                             # it can be played with nothing to aim at
    ways: Optional[Callable] = None                    # (floor, seat) -> what it says for doing what it may do as it comes, and for LEAVE
    single: bool = False                               # a fixture that does nothing more beside another of its name
    price: Optional[Callable] = None                   # (floor, seat) -> its cost now, where it varies
    # the moments
    play: Optional[Callable] = None                    # (floor, me, aims) an order does this; a Trader or fixture, as it comes
    dies: Optional[Callable] = None                    # (floor, me, debt) it left the floor by dying
    any_dies: Optional[Callable] = None                # (floor, me, dead, debt)
    attacks: Optional[Callable] = None                 # (floor, me) it was sent and the attack begins
    any_attacks: Optional[Callable] = None             # (floor, me, attacker) a Trader was sent, of either side, and the attack begins
    hits: Optional[Callable] = None                    # (floor, me, n) it took n of their Capital
    fights: Optional[Callable] = None                  # (floor, me, other) it dealt and took damage in a block
    turn_start: Optional[Callable] = None              # (floor, me) its seat's turn begins, after the draw
    turn_end: Optional[Callable] = None                # (floor, me) its seat's turn ends, before the Rate is paid
    borrowed: Optional[Callable] = None                # (floor, me, trader, n) somebody borrowed
    indebted: Optional[Callable] = None                # (floor, me, trader, n) a Trader got Debt, borrowed or not
    ordered: Optional[Callable] = None                 # (floor, me, seat, card) somebody played an order
    comes: Optional[Callable] = None                   # (floor, me, trader) another Trader came
    paid: Optional[Callable] = None                    # (floor, me, seat, n) a seat paid the Rate
    aura: Optional[Callable] = None                    # (floor, me, trader) -> (attack, health) it adds
    rate: Optional[Callable] = None                    # (floor, me, seat) -> what it adds to that seat's Rate
    rate_least: Optional[Callable] = None              # (floor, me, seat) -> what that seat's Rate is at least
    bails: Optional[Callable] = None                   # (floor, me, debt) -> whether nothing falls due for its side, which owes that
    gives: Optional[Callable] = None                   # (floor, me) -> keywords it has only now
    use: Optional[Callable] = None                     # (floor, me, aims) once a turn, on its seat's turn
    use_aim: Optional[Callable] = None                 # (floor, seat, me) -> target tuples
    use_cost: int = 0
    springs: Optional[str] = None                      # a hidden order: "attack", "borrow", "comes" or "order"
    spring_if: Optional[Callable] = None               # (floor, me, what) -> whether this is what it waits for
    spring: Optional[Callable] = None                  # (floor, me, what)
    picked: Optional[Callable] = None                  # (floor, ask, option) the answer to a question it asked

    def __post_init__(self) -> None:
        CARDS[self.name] = self
        faults.spare(self, self.name, aim=(), price=self.cost, aura=(0, 0), rate=0, rate_least=0, bails=False, gives=frozenset(), use_aim=(),
                     spring_if=False, aimless=NO_AIM)

    def __reduce__(self):
        return _card, (self.name,)

    def __repr__(self) -> str:
        return f"<{self.name}>"


def _card(name: str) -> Card:
    return CARDS[name]


class Piece:
    """A card on the table: a Trader, a fixture, or a hidden order."""

    __slots__ = ("id", "card", "seat", "owner", "debt", "fresh", "attack", "health", "now_attack", "now_health",
                 "damage", "spent", "new", "words", "now_words", "used", "mark", "link", "credit", "gear")

    def __init__(self, cid: str = "", card: Optional[Card] = None, seat: int = 0, owner: int = 0):
        if card is None:                               # a copy about to be filled
            return
        self.id, self.card, self.seat, self.owner = cid, card, seat, owner
        self.debt = self.fresh = 0                     # fresh: taken this turn, so not to be repaid yet
        self.attack, self.health = card.attack, card.health
        self.now_attack = self.now_health = 0          # until the turn ends
        self.damage = 0
        self.spent = False
        self.new = True                                # came this turn: cannot attack
        self.words = card.keywords
        self.now_words: frozenset = frozenset()
        self.used = False                              # its once-a-turn ability
        self.mark = 0                                  # what the card counts
        self.link: Optional[str] = None                # the piece it watches
        self.credit = card.credit
        self.gear: tuple[tuple[str, Card, int], ...] = ()   # what it wears: (id, card, whose card it is)

    def copy(self) -> "Piece":
        p = Piece()
        (p.id, p.card, p.seat, p.owner, p.debt, p.fresh, p.attack, p.health, p.now_attack, p.now_health, p.damage,
         p.spent, p.new, p.words, p.now_words, p.used, p.mark, p.link, p.credit, p.gear) = (
            self.id, self.card, self.seat, self.owner, self.debt, self.fresh, self.attack, self.health,
            self.now_attack, self.now_health, self.damage, self.spent, self.new, self.words, self.now_words,
            self.used, self.mark, self.link, self.credit, self.gear)
        return p

    def has(self, word: str) -> bool:
        return word in self.words or word in self.now_words

    def key(self) -> tuple:
        return (self.id, self.seat, self.debt, self.fresh, self.attack, self.health, self.now_attack, self.now_health,
                self.damage, self.spent, self.new, self.words, self.now_words, self.used, self.mark, self.link,
                self.credit, self.gear)


class Seat:
    __slots__ = ("capital", "cash", "cash_most", "hand", "library", "discard", "floor", "fixtures", "hidden",
                 "dry", "orders", "lost", "paid")

    def __init__(self, new: bool = True) -> None:
        if not new:                                    # a copy about to be filled
            return
        self.capital = CAPITAL
        self.cash, self.cash_most = 0, FIRST_CASH - 1  # it grows by 1 as a turn begins
        self.hand: list[tuple[str, Card]] = []
        self.library: list[tuple[str, Card]] = []      # the top is the end
        self.discard: list[tuple[str, Card]] = []
        self.floor: list[Piece] = []
        self.fixtures: list[Piece] = []
        self.hidden: list[Piece] = []
        self.dry = 0                                   # draws from an empty library
        self.orders = 0                                # orders played this turn
        self.lost = 0                                  # its Traders that died this turn
        self.paid = 0                                  # Rate paid in the whole match

    def copy(self) -> "Seat":
        s = Seat(False)
        s.capital, s.cash, s.cash_most = self.capital, self.cash, self.cash_most
        s.hand, s.library, s.discard = self.hand[:], self.library[:], self.discard[:]
        s.floor = [p.copy() for p in self.floor]
        s.fixtures = [p.copy() for p in self.fixtures]
        s.hidden = [p.copy() for p in self.hidden]
        s.dry, s.orders, s.lost, s.paid = self.dry, self.orders, self.lost, self.paid
        return s

    @property
    def debt(self) -> int:
        return sum(p.debt for p in self.floor)

    def key(self) -> tuple:
        return (self.capital, self.cash, self.cash_most, tuple(sorted(c for c, _ in self.hand)), len(self.library),
                tuple(p.key() for p in self.floor), tuple(p.key() for p in self.fixtures),
                tuple(p.key() for p in self.hidden), self.orders, self.lost)


@dataclass
class Ask:
    """A question a card put to a seat, in the middle of a move."""

    seat: int
    card: Card
    words: str
    options: tuple[tuple[str, Card], ...]
    note: Any = None
    hidden: bool = True                                # the other seat may not read the options


class Floor:
    __slots__ = ("seats", "active", "phase", "day", "turn", "tape", "extra", "sent", "blocks", "fought", "ask",
                 "winner", "cause", "count", "log", "first", "quiet", "_core_world_seat")
    _core_world_seat: str                              # whose guess this is, set by the table where it is one

    def __init__(self, new: bool = True) -> None:
        if not new:                                    # a copy about to be filled
            return
        self.seats = [Seat(), Seat()]
        self.first = 0
        self.active = 0
        self.phase = "deal"                            # deal, main, block, over; ``ask`` stands before any of them
        self.day = 0                                   # index into the tape
        self.turn = 0
        self.tape: list[int] = []
        self.extra: list[tuple[int, int]] = []         # (amount, the turn at whose start it ends)
        self.sent: list[str] = []
        self.blocks: dict[str, str] = {}               # attacker -> blocker
        self.fought = False
        self.ask: Optional[Ask] = None
        self.winner: Optional[int] = None
        self.cause = ""
        self.count = 0                                 # pieces made during the match (tokens)
        self.quiet = False                             # on a copy for looking ahead: no face-down order springs
        self.log: Optional[list[dict[str, Any]]] = None  # what the last move did, in order; None while a bot thinks

    def copy(self) -> "Floor":
        f = Floor(False)
        f.seats = [self.seats[0].copy(), self.seats[1].copy()]
        f.first, f.active, f.phase, f.day, f.turn = self.first, self.active, self.phase, self.day, self.turn
        f.tape, f.extra = self.tape[:], self.extra[:]
        f.sent, f.blocks, f.fought, f.ask = self.sent[:], dict(self.blocks), self.fought, self.ask
        f.winner, f.cause, f.count, f.quiet, f.log = self.winner, self.cause, self.count, self.quiet, None
        return f

    def copied(self) -> "Floor":
        """A whole copy, for the table and the tools: what the last move did, and whose guess this is, come along."""
        f = self.copy()
        f.log = None if self.log is None else list(self.log)
        if hasattr(self, "_core_world_seat"):
            f._core_world_seat = self._core_world_seat
        return f

    def key(self) -> tuple:
        return (self.seats[0].key(), self.seats[1].key(), self.phase, tuple(self.extra), tuple(self.sent),
                tuple(self.blocks.items()), self.fought, self.day, tuple(self.tape[self.day:self.day + TAPE_SHOWN]))

    # ------------------------------------------------------------ reading
    def pieces(self) -> list[Piece]:
        """Every Trader and fixture, the active seat's first."""
        a, b = self.seats[self.active], self.seats[1 - self.active]
        return a.floor + a.fixtures + b.floor + b.fixtures

    def find(self, cid: Optional[str]) -> Optional[Piece]:
        if cid is not None:
            for s in self.seats:
                for p in s.floor:
                    if p.id == cid:
                        return p
                for p in s.fixtures:
                    if p.id == cid:
                        return p
        return None

    def traders(self) -> list[Piece]:
        return self.seats[0].floor + self.seats[1].floor

    def rate(self, seat: int, day: Optional[int] = None) -> int:
        """What each Debt costs ``seat`` when it ends its turn on ``day`` (today), as the floor stands."""
        if day is None:
            day = self.day
        n, least = self.tape[day], 0
        if self.extra:
            turn = 2 * day + 1 + (seat != self.first)
            n += sum(amount for amount, until in self.extra if until > turn)
        for s in self.seats:
            for row in (s.floor, s.fixtures):
                for p in row:
                    if p.card.rate is not None:
                        n += p.card.rate(self, p, seat)
                    if p.card.rate_least is not None:
                        least = max(least, p.card.rate_least(self, p, seat))
        return max(least, n)

    def bill_day(self, seat: int) -> int:
        """The day on which ``seat`` pays next."""
        return self.day + (self.turn > 0 and seat != self.active and self.active != self.first)

    def auras(self) -> list[Piece]:
        """The pieces that change the numbers of others, for whoever asks ``attack`` or ``health`` of many at once."""
        return [q for s in self.seats for row in (s.floor, s.fixtures) for q in row if q.card.aura is not None]

    def attack(self, p: Piece, auras: Optional[list[Piece]] = None) -> int:
        n = p.attack + p.now_attack + p.debt
        for q in self.auras() if auras is None else auras:
            n += q.card.aura(self, q, p)[0]
        return n if n > 0 else 0

    def health(self, p: Piece, auras: Optional[list[Piece]] = None) -> int:
        """Health left this turn."""
        n = p.health + p.now_health - p.damage
        for q in self.auras() if auras is None else auras:
            n += q.card.aura(self, q, p)[1]
        return n

    def cost(self, card: Card, seat: int) -> int:
        n = card.price(self, seat) if card.price is not None else card.cost
        return n if n > 0 else 0

    def can_attack(self, p: Piece) -> bool:
        return not p.spent and (not p.new or p.has(FAST)) and "no attack" not in p.now_words

    def has(self, p: Piece, word: str) -> bool:
        """``p.has``, and what it has only while something is so."""
        return p.has(word) or (p.card.gives is not None and word in p.card.gives(self, p))

    def can_block(self, p: Piece, attacker: Piece) -> bool:
        return not p.spent and not self.has(attacker, SLIPS) and "no block" not in p.now_words

    def room(self, p: Piece) -> int:
        """How much Debt ``p`` can still take by borrowing."""
        return max(0, p.credit - p.debt)

    def bailed(self, seat: int, debt: int) -> bool:
        """Whether no Debt falls due for ``seat`` while it owes ``debt`` in all."""
        for p in self.seats[seat].fixtures:
            if p.card.bails is not None and p.card.bails(self, p, debt):
                return True
        return False

    def due(self, seat: int, only: Optional[Piece] = None) -> int:
        """What ``seat`` would pay at once if its Trader ``only`` died, or all of them, one after another."""
        owes = self.seats[seat].debt
        n = 0
        for p in self.seats[seat].floor if only is None else [only]:
            if p.debt:
                if DEFAULTS not in p.words and not self.bailed(seat, owes):
                    n += p.debt
                owes -= p.debt
        return n

    # ------------------------------------------------------------ what cards do
    def tell(self, what: str, **facts: Any) -> None:
        """``by``, where there is one: the piece that does it."""
        if self.log is not None:
            self.log.append({"what": what, **facts})

    def lose(self, seat: int, n: int, why: str = "", by: Optional[str] = None) -> None:
        if n > 0:
            self.seats[seat].capital -= n
            self.tell("capital", seat=seat, n=-n, why=why, by=by)

    def gain(self, seat: int, n: int, by: Optional[str] = None) -> None:
        if n > 0:
            self.seats[seat].capital += n
            if self.log is not None:
                giver = self.find(by)
                self.tell("capital", seat=seat, n=n, why="gain", by=by, card=giver and giver.card.name)

    def cash(self, seat: int, n: int, by: Optional[str] = None) -> None:
        if n:
            self.seats[seat].cash += n
            self.tell("cash", seat=seat, n=n, by=by)

    def hurt(self, p: Piece, n: int, by: Optional[str] = None) -> None:
        if n > 0:
            p.damage += n
            self.tell("hurt", id=p.id, n=n, by=by)

    def grow(self, p: Piece, attack: int, health: int, by: Optional[str] = None) -> None:
        p.attack += attack
        p.health += health
        self.tell("grow", id=p.id, attack=attack, health=health, by=by)

    def for_now(self, p: Piece, attack: int = 0, health: int = 0, words: Iterable[str] = (), by: Optional[str] = None) -> None:
        """Until the turn ends."""
        p.now_attack += attack
        p.now_health += health
        p.now_words = p.now_words | frozenset(words)
        self.tell("now", id=p.id, attack=attack, health=health, by=by, words=sorted(words) or None)

    def indebt(self, p: Piece, n: int, cash: bool = False, by: Optional[str] = None) -> None:
        """Put ``n`` Debt on ``p``, its Credit aside; ``cash``: its side gets the money."""
        if n > 0:
            p.debt += n
            p.fresh += n
            self.tell("debt", id=p.id, n=n, by=by)
            if cash:
                self.cash(p.seat, n)
            for fn, q in self.hooks("indebted"):
                fn(self, q, p, n)

    def clear(self, p: Piece, n: Optional[int] = None) -> int:
        """Wipe Debt off ``p`` (all of it, or ``n``); returns how much."""
        n = p.debt if n is None else min(n, p.debt)
        if n > 0:
            p.debt -= n
            p.fresh = min(p.fresh, p.debt)
            self.tell("debt", id=p.id, n=-n)
        return n

    def lends(self, p: Piece) -> None:
        """Says whom ``p`` makes stronger or weaker by standing there, as it comes."""
        if self.log is not None and p.card.aura is not None:
            for q in self.traders():
                attack, health = p.card.aura(self, p, q)
                if q is not p and (attack or health):
                    self.tell("lends", id=q.id, attack=attack, health=health, by=p.id)

    def kill(self, p: Piece) -> None:
        """Mark ``p`` to die when what is happening has happened."""
        p.damage = 10_000

    def draw(self, seat: int, n: int = 1) -> None:
        s = self.seats[seat]
        for _ in range(n):
            if not s.library:
                s.dry += 1
                self.lose(seat, s.dry, "dry")
                continue
            card = s.library.pop()
            if len(s.hand) >= HAND_MOST:
                s.discard.append(card)
                self.tell("burn", seat=seat, id=card[0], card=card[1].name)
            else:
                s.hand.append(card)
                self.tell("draw", seat=seat)

    def make(self, card: Card, seat: int, cid: Optional[str] = None, owner: Optional[int] = None) -> Optional[Piece]:
        """A Trader comes onto ``seat``'s side; None when it is full."""
        s = self.seats[seat]
        if len(s.floor) >= FLOOR_MOST:
            return None
        if cid is None:
            self.count += 1
            cid = f"t{self.count:03d}"
        p = Piece(cid, card, seat, seat if owner is None else owner)
        s.floor.append(p)
        self.tell("come", id=cid, card=card.name, seat=seat)
        return p

    def hooks(self, moment: str, pieces: Optional[Iterable[Piece]] = None) -> list[tuple[Callable, Piece]]:
        """The functions that wait for ``moment`` on ``pieces`` (default: all), each with the piece it is called for:
        a card's own, then its gear's, which act for the Trader that wears it."""
        found = []
        for p in self.pieces() if pieces is None else pieces:
            fn = getattr(p.card, moment)
            if fn is not None:
                found.append((fn, p))
            for _, card, _ in p.gear:
                fn = getattr(card, moment)
                if fn is not None:
                    found.append((fn, p))
        return found

    def here(self, p: Piece) -> bool:
        return any(q is p for s in self.seats for q in s.floor + s.fixtures)

    def wear(self, p: Piece, cid: str, card: Card, owner: int) -> None:
        p.gear += ((cid, card, owner),)
        p.attack += card.attack
        p.health += card.health
        p.credit += card.credit
        p.words = p.words | card.keywords
        self.tell("wear", id=p.id, gear=cid, card=card.name)

    def wear_out(self, p: Piece, word: str) -> None:
        """The gear that gave ``p`` the keyword ``word`` has done its work and goes, with its numbers."""
        spent = [g for g in p.gear if word in g[1].keywords]
        p.gear = tuple(g for g in p.gear if g not in spent)
        for cid, card, owner in spent:
            p.attack -= card.attack
            p.health -= card.health
            p.credit -= card.credit
            if not cid.startswith("t"):
                self.seats[owner].discard.append((cid, card))

    def came(self, p: Piece) -> None:
        for fn, q in self.hooks("comes"):
            if q is not p:
                fn(self, q, p)

    def leave(self, p: Piece, to: str) -> None:
        """``p`` goes to its owner's "hand", "library" or "discard" (or to "nowhere"), and its Debt falls due."""
        s = self.seats[p.seat]
        row = s.floor if p in s.floor else s.fixtures
        row.remove(p)
        self.tell("leave", id=p.id, to=to, debt=p.debt)
        if p.id in self.blocks:
            del self.blocks[p.id]
        if p.id in self.sent:       # Chapter Eleven brings it back at once: it has only just come then
            self.sent.remove(p.id)
        if not p.id.startswith("t"):
            owner = self.seats[p.owner]
            if to == "hand" and len(owner.hand) < HAND_MOST:
                owner.hand.append((p.id, p.card))
            elif to != "nowhere":
                owner.discard.append((p.id, p.card))
        for cid, card, whose in p.gear:
            if not cid.startswith("t"):
                self.seats[whose].discard.append((cid, card))
        p.gear = ()
        if p.debt and to != "excused" and not self.bailed(p.seat, s.debt + p.debt):
            self.lose(p.seat, p.debt, "due", p.id)

    def take(self, p: Piece, seat: int) -> bool:
        """``p`` changes sides, Debt and all."""
        if p.seat == seat or len(self.seats[seat].floor) >= FLOOR_MOST:
            return False
        self.seats[p.seat].floor.remove(p)
        self.seats[seat].floor.append(p)
        p.seat, p.new, p.spent = seat, True, False
        self.tell("take", id=p.id, seat=seat)
        return True

    def settle(self) -> None:
        """Traders with no Health left die, until none is left that should; then see who is out."""
        for _ in range(40):
            auras = self.auras()
            dead = [p for p in self.traders() if self.health(p, auras) <= 0]
            if not dead:
                break
            self.tell("dead", ids=[p.id for p in dead])    # they go at once, though each is dealt with by itself below
            for p in dead:
                if p.has(INSURED) and p.damage:
                    p.words = p.words - {INSURED}
                    p.damage = 0
                    self.clear(p)
                    self.wear_out(p, INSURED)
                    self.tell("insured", id=p.id)
                    if self.health(p) > 0:
                        continue
                if p not in self.seats[p.seat].floor:
                    continue
                debt = p.debt
                last = self.hooks("dies", (p,))
                self.leave(p, "excused" if DEFAULTS in p.words else "discard")
                self.seats[p.seat].lost += 1
                for fn, _ in last:
                    fn(self, p, debt)
                for fn, q in self.hooks("any_dies"):
                    fn(self, q, p, debt)
        if self.sent and self.phase == "main":         # who is gone is no longer lined up
            self.sent = self.still_sent()
        self.over()

    def still_sent(self) -> list[str]:
        """Of the Traders lined up, those that are still on the active seat's floor."""
        here = {p.id for p in self.seats[self.active].floor}
        return [c for c in self.sent if c in here]

    def win(self, seat: int, cause: str) -> None:
        self.winner, self.phase, self.ask, self.cause = seat, "over", None, cause

    def over(self) -> bool:
        if self.winner is None:
            a, b = self.seats[0].capital, self.seats[1].capital
            if a <= 0 or b <= 0:
                # Both out at once: the seat with more left wins, and the seat that was not on the move if even.
                self.win(0 if a > b else 1 if b > a else 1 - self.active, "out of Capital")
        return self.winner is not None

    def spring(self, moment: str, what: Callable[[], Any]) -> None:
        """The hidden orders, of the seat whose turn it is not, that wait for this: one after another, each at what
        ``what()`` names by then (None: there is nothing left for it, and it goes on waiting)."""
        s = self.seats[1 - self.active]
        for h in () if self.quiet else list(s.hidden):
            card = h.card
            if card.springs != moment or self.winner is not None:
                continue
            at = what()
            if at is None or (card.spring_if is not None and not card.spring_if(self, h, at)):
                continue
            s.hidden.remove(h)
            s.discard.append((h.id, card))
            self.tell("spring", id=h.id, card=card.name, seat=h.seat, at=at.id)
            card.spring(self, h, at)
            self.settle()


# ---------------------------------------------------------------- the deal

def roll_tape(rng: random.Random, days: int = 60) -> list[int]:
    """The Rate of each day: 1 on the first two, then six at a time from RATES."""
    tape = [1, 1]
    while len(tape) < days:
        bag = list(RATES)
        rng.shuffle(bag)
        tape += bag
    return tape[:days]


def new_floor(seed: int, decks: tuple[list[Card], list[Card]], first: Optional[int] = None) -> Floor:
    rng = random.Random(seed)
    f = Floor()
    f.tape = roll_tape(rng)
    for i, deck in enumerate(decks):
        cards = list(deck)
        rng.shuffle(cards)                             # then the ids, so that an id says nothing about its card
        f.seats[i].library = [(f"s{i}c{k:02d}", card) for k, card in enumerate(cards)]
    f.first = rng.randrange(2) if first is None else first
    f.active = f.first
    for i in (0, 1):
        f.draw(i, HAND + SECOND_MORE * (i != f.first))
    return f


def _keep(f: Floor) -> None:
    """The seat has said which cards it swaps (``sent``); the other seat's turn to, or the first turn begins."""
    s = f.seats[f.active]
    back = [c for c in s.hand if c[0] in f.sent]
    s.hand = [c for c in s.hand if c[0] not in f.sent]
    f.draw(f.active, len(back))
    s.library[:0] = back
    f.sent = []
    f.active = 1 - f.active
    if f.active == f.first:
        _begin(f)


# ---------------------------------------------------------------- the turn

def _begin(f: Floor) -> None:
    f.turn += 1
    f.day = (f.turn - 1) // 2
    f.extra = [(n, until) for n, until in f.extra if until > f.turn]
    f.fought, f.sent, f.blocks, f.phase = False, [], {}, "main"
    s = f.seats[f.active]
    s.cash_most = min(CASH_MOST, s.cash_most + 1)
    s.cash = s.cash_most
    s.orders = s.lost = 0
    f.seats[1 - f.active].lost = 0
    for p in s.floor + s.fixtures:
        p.spent = p.new = p.used = False
        p.fresh = 0
    f.tell("turn", seat=f.active, turn=f.turn, day=f.day, rate=f.tape[f.day])
    f.draw(f.active)
    for fn, p in f.hooks("turn_start", s.floor + s.fixtures):
        if f.here(p):
            fn(f, p)
    f.settle()


def _dusk(f: Floor) -> None:
    """The end of a turn as far as its bill: what the cards do then, and who dies with the day."""
    s = f.seats[f.active]
    for fn, p in f.hooks("turn_end", s.floor + s.fixtures):
        if f.here(p):
            fn(f, p)
    for p in s.floor:
        if ONE_DAY in p.words:
            f.kill(p)
    f.settle()


def _finish(f: Floor) -> None:
    _dusk(f)
    if not f.over():
        _pay(f)


def _pay(f: Floor) -> None:
    """The bill of the turn that ends, and the next turn."""
    s = f.seats[f.active]
    n = f.rate(f.active) * s.debt
    if n:
        f.tell("bill", seat=f.active, rate=f.rate(f.active))
        f.lose(f.active, n, "rate")
        s.paid += n
        for fn, p in f.hooks("paid"):
            fn(f, p, f.active, n)
        f.settle()
        if f.over():
            return
    for p in f.traders():
        p.damage = p.now_attack = p.now_health = 0
        p.now_words = frozenset()
    f.settle()                                         # what only a passing bonus kept alive
    if f.over():
        return
    f.active = 1 - f.active
    _begin(f)


# ---------------------------------------------------------------- the attack

def _set_out(f: Floor, p: Piece) -> None:
    p.spent = True
    for fn, _ in f.hooks("attacks", (p,)):
        fn(f, p)
    for fn, q in f.hooks("any_attacks"):
        fn(f, q, p)


def _fight(f: Floor) -> None:
    f.fought = True
    f.tell("attack", ids=list(f.sent))
    for cid in list(f.sent):
        p = f.find(cid)
        if p is None:
            continue
        _set_out(f, p)
    f.settle()
    if f.over():
        return
    f.spring("attack", lambda: _strongest(f))
    if f.over():
        return
    foe = 1 - f.active
    f.sent = f.still_sent()
    if not f.sent:
        return
    if any(f.can_block(b, f.find(a)) for b in f.seats[foe].floor for a in f.sent):
        f.phase = "block"
    else:
        _resolve(f)


def _strongest(f: Floor) -> Optional[Piece]:
    """The attacker with the most Attack; of equals, the one lined up first."""
    there = [p for p in map(f.find, f.sent) if p is not None and p.seat == f.active]
    return max(there, key=f.attack) if there else None


def _resolve(f: Floor) -> None:
    f.phase = "main"
    foe = 1 - f.active
    hits: list[tuple[Piece, int]] = []
    met: list[tuple[Piece, Piece]] = []
    for cid in f.sent:
        p = f.find(cid)
        if p is None:
            continue
        blocker = f.find(f.blocks.get(cid))
        n = f.attack(p)
        if blocker is None:
            if cid not in f.blocks and n:
                hits.append((p, n))
            continue
        met.append((p, blocker))
        if f.has(p, TRAMPLES):
            over = n - max(0, f.health(blocker))
            if over > 0:
                hits.append((p, over))
    blows = [(p, b, f.attack(p), f.attack(b)) for p, b in met]
    for p, b, there, back in blows:
        f.tell("clash", attacker=p.id, blocker=b.id, there=there, back=back)
        f.hurt(b, there, p.id)
        f.hurt(p, back, b.id)
    for p, n in hits:
        f.lose(foe, n, "attack", p.id)
    for p, b in met:
        for me, other in ((p, b), (b, p)):
            for fn, _ in f.hooks("fights", (me,)):
                fn(f, me, other)
    for p, n in hits:
        for fn, _ in f.hooks("hits", (p,)):
            fn(f, p, n)
    f.sent, f.blocks = [], {}
    f.settle()


def forecast(f: Floor) -> Optional[Floor]:
    """The floor after the attack that is lined up or being blocked, as the blocks stand now and with no face-down
    order springing; None when there is none. By the same code that fights it, and what it did is in its log."""
    if not f.sent or f.phase not in ("main", "block"):
        return None
    g = f.copy()
    g.log = []
    if g.phase == "main":
        for cid in list(g.sent):
            p = g.find(cid)
            _set_out(g, p)
        g.settle()
    if g.winner is None:
        _resolve(g)
    return g


TAKERS = ("attack", "rate", "due", "dry")   # what takes Capital by the rules: "due" is the Debt of the dead, "dry" an empty library


def takes(log: Optional[list[dict[str, Any]]], seat: int) -> dict[str, int]:
    """What ``seat`` loses in all that ``log`` tells, by what takes it: one of ``TAKERS``, or the card that does, by its name;
    less than 0 for what it gains."""
    lost: dict[str, int] = {}
    for e in log or ():
        if e["what"] == "capital" and e["seat"] == seat:
            why = e.get("card") or e["why"]
            lost[why] = lost.get(why, 0) - e["n"]
    return {why: n for why, n in lost.items() if n}


def reckon(f: Floor, seat: int) -> tuple[int, int, dict[str, int], int]:
    """What the Rate takes from ``seat`` when its turn ends (the one running, or its next), the Capital it has then, if
    nobody does anything more, what takes it (``takes``), and the Rate of that evening. By the same code that ends a turn; an
    attack that is lined up is left out (``forecast``)."""
    rate = f.rate(seat, f.bill_day(seat))
    if f.winner is not None or f.phase == "deal":
        return 0, f.seats[seat].capital, {}, rate
    g = _left_alone(f)
    s = g.seats[seat]
    while g.winner is None:
        last, paid = g.active == seat, s.paid
        _dusk(g)
        if last:
            rate = g.rate(seat)
        if not g.over():
            _pay(g)
        if last:
            return s.paid - paid, s.capital, takes(g.log, seat), rate
    return 0, s.capital, takes(g.log, seat), rate


def _put_on(g: Floor, seat: int) -> dict[str, int]:
    """The Debt that cards have put on the Traders of ``seat`` that stand there, in all that the log tells, by the card's name."""
    put: dict[str, int] = {}
    for e in g.log or ():
        if e["what"] == "debt" and e["by"] is not None:
            p, by = g.find(e["id"]), g.find(e["by"])
            if p is not None and by is not None and p.seat == seat:
                put[by.card.name] = put.get(by.card.name, 0) + e["n"]
    return put


Evening = tuple[int, int, bool, dict[str, int]]


def evenings(f: Floor, days: int) -> tuple[list[Optional[Evening]], list[Optional[Evening]]]:
    """For each seat what the Rate is when its turn ends today and on the days after, what it takes then, whether it has
    nothing left by then, and what Debt cards have put on it until then, if nobody does anything more; None: it has paid that day
    already. By the same code that ends a turn, so
    what the cards do until then is in it (Compound Interest's Debt was not, 2026-12-24); an attack that is lined up is left out."""
    if f.winner is not None or f.phase == "deal":
        still = [[(f.rate(seat, day), 0, False, {}) if day >= f.bill_day(seat) else None for day in range(f.day, f.day + days)] for seat in (0, 1)]
        return still[0], still[1]
    g = _left_alone(f)
    # Its type is said: from "[None] * days" alone the compiler holds that nothing else is ever in it, and wrote over every day (2026-12-25).
    found: tuple[list[Optional[Evening]], list[Optional[Evening]]] = ([None] * days, [None] * days)
    while g.winner is None and g.day < f.day + days:
        seat, day = g.active, g.day
        s, paid = g.seats[seat], g.seats[seat].paid
        _dusk(g)
        rate, put = g.rate(seat), _put_on(g, seat)
        if not g.over():
            _pay(g)
        found[seat][day - f.day] = (rate, s.paid - paid, s.capital <= 0, put)
    for seat in (0, 1):                                # somebody is out by then: what the others would still owe
        for i in range(days):
            if found[seat][i] is None and f.day + i >= f.bill_day(seat):
                rate = g.rate(seat, f.day + i)
                found[seat][i] = (rate, rate * g.seats[seat].debt, g.seats[seat].capital <= 0, _put_on(g, seat))
    return found


def next_cash(f: Floor, seat: int) -> int:
    """The Cash ``seat`` has as its next turn begins, if nobody does anything more: with what its cards give it then."""
    if f.winner is None and f.phase != "deal":
        g = _left_alone(f)
        _finish(g)
        if g.winner is None and g.active != seat:
            _finish(g)
        if g.winner is None:
            return g.seats[seat].cash
    return min(CASH_MOST, f.seats[seat].cash_most + 1)


def _left_alone(f: Floor) -> Floor:
    """A copy on which nothing is asked, lined up or sprung any more: its turns can be ended one after the other."""
    g = f.copy()
    g.log = []
    g.quiet, g.ask, g.phase, g.sent, g.blocks = True, None, "main", [], {}
    return g


def ready_again(f: Floor, p: Piece) -> None:
    """``p`` may attack once more this turn."""
    p.spent = False
    f.fought = False
    f.tell("ready", id=p.id)


# ---------------------------------------------------------------- moves

def to_move(f: Floor) -> Optional[int]:
    if f.winner is not None:
        return None
    if f.ask is not None:
        return f.ask.seat
    return 1 - f.active if f.phase == "block" else f.active


def legal(f: Floor, refused: bool = False) -> list[tuple[Move, Optional[str]]]:
    """The moves of the seat that decides, each with None; with ``refused``, also those it cannot make, with why."""
    if f.winner is not None:
        return []
    if f.ask is not None:
        return [(("pick", i), None) for i in range(len(f.ask.options))]
    out: list[tuple[Move, Optional[str]]] = []
    if f.phase == "block":
        me = 1 - f.active
        blocked = {b: a for a, b in f.blocks.items()}
        for b in f.seats[me].floor:
            if b.id in blocked:
                out.append((("unblock", b.id), None))
                if not refused:                        # straight to another attacker is two moves in one: for hands, not for a search
                    continue
            for a in f.sent:
                if blocked.get(b.id) == a:
                    continue
                why = _block_refusal(f, b, f.find(a))
                if why is None or refused:
                    out.append((("block", b.id, a), why))
        out.append((("done",), None))
        return out
    me = f.active
    s = f.seats[me]
    if f.phase == "deal":
        return [(("swap", cid), None) for cid, _ in s.hand] + [(("keep",), None)]
    for cid, card in s.hand:
        why = _refusal(f, me, card)
        if why is None:
            aims = card.aim(f, me) if card.aim is not None else [()]
            for aim in aims or [()]:
                out.append((("play", cid, aim), None))
        elif refused:
            out.append((("play", cid, ()), why))
    for p in s.floor:
        for n in range(1, f.room(p) + 1):
            out.append((("borrow", p.id, n), None))
        old = p.debt - p.fresh
        for n in range(1, min(old, s.cash) + 1):
            out.append((("repay", p.id, n), None))
        if refused:
            if old and not s.cash:
                out.append((("repay", p.id, 1), "1 Cash short"))
            if p.fresh:
                out.append((("repay", p.id, old + 1), NEW_DEBT))
    for p in s.floor + s.fixtures:
        if p.card.use is not None:
            why = _use_refusal(f, p)
            if why is None:
                for aim in p.card.use_aim(f, me, p) if p.card.use_aim is not None else [()]:
                    out.append((("use", p.id, aim), None))
            elif refused:
                out.append((("use", p.id, ()), why))
    if not f.fought:
        for p in s.floor:
            if p.id in f.sent:
                out.append((("back", p.id), None))
            elif f.can_attack(p):
                out.append((("send", p.id), None))
        if f.sent:
            out.append((("fight",), None))
    if refused:
        held = {move[1] for move, why in out if why is None and len(move) > 1}
        for p in s.floor:
            if p.id in held:                           # it can be taken up, and so be held over the coin, the pump and the street
                if not p.debt:
                    out.append((("repay", p.id, 1), "It has no Debt"))
                if not f.room(p):
                    out.append((("borrow", p.id, 1), "Its Credit is used up" if p.credit else "It has no Credit"))
                if p.id not in f.sent and (f.fought or not f.can_attack(p)):
                    out.append((("send", p.id), _send_refusal(f, p)))
    if f.sent:
        if refused:
            out.append((("end",), "Your Traders are lined up: attack, or call them back"))
    else:
        out.append((("end",), None))
    return out


def _send_refusal(f: Floor, p: Piece) -> str:
    if p.spent:
        return "It has attacked this turn"
    if f.fought:
        return "You have attacked this turn"
    if p.new and not p.has(FAST):
        return "It came this turn: it can attack from the next"
    return "It cannot attack this turn"


def _block_refusal(f: Floor, b: Piece, attacker: Piece) -> Optional[str]:
    if b.spent:
        return "It attacked: it cannot block until its next turn"
    if "no block" in b.now_words:
        return "It cannot block this turn"
    if f.has(attacker, SLIPS):
        return f"{attacker.card.name} slips past: nobody can block it"
    if attacker.id in f.blocks:
        return "One Trader to each attacker: this one is blocked"
    return None


def _refusal(f: Floor, seat: int, card: Card) -> Optional[str]:
    s = f.seats[seat]
    short = f.cost(card, seat) - s.cash
    if short > 0:
        return f"{short} Cash short"
    if card.kind == TRADER and len(s.floor) >= FLOOR_MOST:
        return "Your floor is full"
    if card.kind == FIXTURE and len(s.fixtures) >= FIXTURES_MOST:
        return "No room for another fixture"
    if card.kind == HIDDEN:
        if len(s.hidden) >= HIDDEN_MOST:
            return "Three orders already lie face down"
        if any(h.card is card for h in s.hidden):
            return "You already have this one face down"
    if card.aim is not None and not card.may_miss and not card.aim(f, seat):
        return _aimless(f, seat, card)
    return None


def _aimless(f: Floor, seat: int, card: Card) -> str:
    return card.aimless(f, seat) if callable(card.aimless) else card.aimless


def _use_refusal(f: Floor, p: Piece) -> Optional[str]:
    if p.used:
        return "Used this turn"
    if p.new and p.card.kind == TRADER and not p.has(FAST):
        return "It came this turn"
    if p.card.use_cost > f.seats[p.seat].cash:
        return f"{p.card.use_cost - f.seats[p.seat].cash} Cash short"
    if p.card.use_aim is not None and not p.card.use_aim(f, p.seat, p):
        return _aimless(f, p.seat, p.card)
    return None


def apply(f: Floor, move: Move) -> Optional[str]:
    """Make ``move`` for the seat that decides. Returns why not, or None when it is done."""
    kind = move[0]
    if f.log is not None:
        f.log = []
    if f.winner is not None:
        return "The match is over"
    if f.ask is not None:
        ask = f.ask
        if kind != "pick" or not 0 <= move[1] < len(ask.options):
            return "Choose first"
        f.ask = None
        ask.card.picked(f, ask, move[1])
        f.settle()
        return None
    if f.phase == "block":
        return _block_move(f, move)
    me = f.active
    s = f.seats[me]
    if f.phase == "deal":
        if kind == "keep":
            _keep(f)
        elif kind == "swap" and any(cid == move[1] for cid, _ in s.hand):
            f.sent = [c for c in f.sent if c != move[1]] if move[1] in f.sent else f.sent + [move[1]]
        else:
            return "Swap cards or keep your hand first"
        return None
    if kind == "play":
        return _play(f, me, move[1], tuple(move[2]))
    if kind == "borrow":
        p = f.find(move[1])
        if p is None or p.seat != me or move[2] < 1 or move[2] > f.room(p):
            return "It cannot borrow that much"
        f.indebt(p, move[2], cash=True)
        for fn, q in f.hooks("borrowed"):
            fn(f, q, p, move[2])
        f.spring("borrow", lambda: f.find(p.id))
        f.settle()
        return None
    if kind == "repay":
        p = f.find(move[1])
        if p is None or p.seat != me or move[2] < 1 or move[2] > min(p.debt - p.fresh, s.cash):
            return "You cannot repay that much"
        f.cash(me, -move[2])
        f.clear(p, move[2])
        f.settle()      # a hurt Bull Calf may have lived on the Health of its Debt
        return None
    if kind == "use":
        p = f.find(move[1])
        if p is None or p.seat != me or p.card.use is None:
            return "It has nothing to use"
        why = _use_refusal(f, p)
        aims = tuple(move[2])
        if why is None and p.card.use_aim is not None and aims not in p.card.use_aim(f, me, p):
            why = "It cannot aim there"
        if why is not None:
            return why
        f.cash(me, -p.card.use_cost)
        p.used = True
        f.tell("use", id=p.id)
        p.card.use(f, p, aims)
        f.settle()
        return None
    if kind == "send":
        p = f.find(move[1])
        if p is None or p.seat != me or f.fought or p.id in f.sent or not f.can_attack(p):
            return "It cannot attack now"
        f.sent.append(p.id)
        return None
    if kind == "back":
        if move[1] not in f.sent:
            return "It is not lined up"
        f.sent.remove(move[1])
        return None
    if kind == "fight":
        if not f.sent or f.fought:
            return "Nobody is lined up"
        _fight(f)
        return None
    if kind == "end":
        if f.sent:
            return "Your Traders are lined up: attack, or call them back"
        _finish(f)
        return None
    return "Not now"


def _block_move(f: Floor, move: Move) -> Optional[str]:
    kind = move[0]
    if kind == "block":
        b, a = f.find(move[1]), f.find(move[2])
        if b is None or b.seat == f.active or a is None or a.id not in f.sent or f.blocks.get(a.id) == b.id:
            return "It cannot block that"
        why = _block_refusal(f, b, a)
        if why is not None:
            return why
        for other in [cid for cid, by in f.blocks.items() if by == b.id]:
            del f.blocks[other]
        f.blocks[a.id] = b.id
        return None
    if kind == "unblock":
        blocked = [cid for cid, by in f.blocks.items() if by == move[1]]
        if not blocked:
            return "It is not blocking"
        del f.blocks[blocked[0]]
        return None
    if kind == "done":
        _resolve(f)
        return None
    return "Choose your blocks first"


def _play(f: Floor, me: int, cid: str, aims: tuple) -> Optional[str]:
    s = f.seats[me]
    at = next((i for i, (c, _) in enumerate(s.hand) if c == cid), None)
    if at is None:
        return "That card is not in your hand"
    card = s.hand[at][1]
    why = _refusal(f, me, card)
    if why is None:
        allowed = (card.aim(f, me) if card.aim is not None else None) or [()]
        if aims not in allowed:
            why = "It cannot aim there"
    if why is not None:
        return why
    f.cash(me, -f.cost(card, me))
    del s.hand[at]
    if card.kind == HIDDEN:
        f.tell("lay", id=cid, seat=me)                 # not which one: both sides read this
    else:
        f.tell("play", id=cid, card=card.name, seat=me, aims=list(aims))
    if card.kind in (ORDER, HIDDEN):
        s.orders += 1
    if card.kind == ORDER:
        s.discard.append((cid, card))
        card.play(f, Piece(cid, card, me, me), aims)
        f.settle()
    elif card.kind == HIDDEN:
        s.hidden.append(Piece(cid, card, me, me))
    elif card.kind == GEAR:
        p = f.find(aims[0])
        f.wear(p, cid, card, me)
        if card.play is not None:
            card.play(f, p, aims)
        f.settle()
    elif card.kind == FIXTURE:
        p = Piece(cid, card, me, me)
        s.fixtures.append(p)
        f.lends(p)
        if card.play is not None:
            card.play(f, p, aims)
        f.settle()
    else:
        p = f.make(card, me, cid)
        f.lends(p)
        if card.play is not None:
            card.play(f, p, aims)
        f.settle()
        if f.find(p.id) is p:
            f.came(p)
            f.spring("comes", lambda: next((q for q in f.seats[me].floor if q.id == p.id), None))
            f.settle()
    if card.kind in (ORDER, HIDDEN) and not f.over():
        for fn, q in f.hooks("ordered"):
            fn(f, q, me, card)
        f.settle()
    return None


def moment(f: Floor, move: Move) -> str:
    """What ``move`` is to a face-down order, as its ``springs`` has it; "" where none waits for such a move."""
    if move[0] == "play":
        return "comes" if any(cid == move[1] and card.kind == TRADER for cid, card in f.seats[f.active].hand) else ""
    return {"fight": "attack", "borrow": "borrow"}.get(move[0], "")


def may_spring(f: Floor, move: Move) -> bool:
    """Whether ``move`` is one a face-down order of the other seat can wait for, and one lies there."""
    return f.phase == "main" and bool(f.seats[1 - f.active].hidden) and moment(f, move) != ""


def drew(before: Floor, after: Floor) -> bool:
    """Whether a card came out of a library, or should have, between two positions."""
    return after.ask is not None or any(
        a.library != b.library or a.dry != b.dry for a, b in zip(before.seats, after.seats))


def turns_up(f: Floor, move: Move) -> bool:
    """Whether ``move`` shows something its seat cannot see yet: a card out of a library, or a face-down order that may
    spring. The move is tried on a copy, so no card has to say so itself."""
    kind = move[0]
    if kind in ("end", "keep"):
        return True
    if kind in ("swap", "pick", "send", "back", "block", "unblock"):
        return False
    if not f.quiet and may_spring(f, move):
        return True
    g = f.copy()
    apply(g, move)
    return drew(f, g)
