"""Depths: two fleets in five depths of water. You cannot shoot what you cannot see.

The whole game is a ``Sea``: plain data with a cheap ``copy``. ``moves(sea)`` lists what the side to move may do
and ``do(sea, move)`` does one of them; there is no other way to change a match. The cards and their effects are in
``src/cards/depths/fleets``; the port, the bots and the redeal of what a side cannot see are in ``src/ai/depths``.

The rules
=========

1. The water has five depths: Surface, Periscope, Mid, Deep, Crush. A boat is at one of them, and a side has room for
   ``ROOM`` at each. A card names the depths its boat can reach.
2. The Flagship is a boat like any other (it fires, dives, guards), and a side that loses it loses the match.
3. **Seen or dark.** A boat the enemy has not found is a dark shape: its depth and what was paid for it show, not
   what it is, until it does something only its card does. You may aim only at what you can see. *Looking* at a dark
   shape costs 1 Sonar for each depth between it and the light, and finds it. A boat that fires or guards gives itself
   away. A found boat stays seen until it dives.
4. **Moving.** Each boat may move one depth a turn: rising is free, diving costs 1 Sonar and makes it dark again.
5. **One torpedo.** A boat holds one torpedo, loaded at the start of its side's turn. It fires it on its own turn or
   uses it to guard on the enemy's. A shot does the boat's power, 1 less for each depth between it and what it hits.
6. **Guarding.** When a shot is fired by a boat the other side can see, one loaded boat of theirs that lies at a depth
   the torpedo crosses, the target too, may take it and fire back (aircraft cannot). A boat fired *dark* must be looked at first.
   Nobody is asked where no answer would change what comes of the shot.
7. A launched boat can guard at once. It fires and moves from its side's next turn on.
8. Each turn brings 1 card, ``TORPEDOES`` and ``SONAR``; what is not spent is kept, up to ``CAP`` of each.
9. **The light sinks one depth every ``LIGHT_EVERY`` rounds.** What lies in the light is seen by everybody.
"""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from typing import Any, Callable, Mapping, NamedTuple, Optional

from src.engine import faults

SURFACE, PERISCOPE, MID, DEEP, CRUSH = DEPTHS = range(5)
FLAG_IDS = ("f0", "f1")  # the two Flagships, by side
DEPTH_NAMES = ("Surface", "Periscope", "Mid", "Deep", "Crush")

FLAG_STARTS = MID
TORPEDOES = 3      # a turn
SONAR = 2
CAP = 10
HAND = 4           # cards dealt; the side that goes second starts with more of everything
SECOND_CARDS = 1
SECOND_TORPEDOES = 1
SECOND_SONAR = 1
HAND_FULL = 10     # nobody draws past this
ROOM = 6           # boats of one side at one depth
LIGHT_EVERY = 3    # rounds

AMBUSH = 2         # power of an Ambush boat while it is dark
RAID = 2           # and of a Coastal Raider at the Surface

BOAT, ORDER, STANDING, MINE = "boat", "order", "standing", "mine"


@dataclass(frozen=True, eq=False)
class Card:
    """What is printed. ``keys`` are its keywords; ``on`` its effects by the moment they happen (see ``Sea.happen``);
    ``aura(sea, source, boat)`` the power it gives another boat of its side; ``aim`` what a launch or an order asks
    the player to choose (see ``Sea.choices``); ``worth`` what the bots add to its value on the board."""

    name: str
    kind: str
    torpedoes: int = 0
    sonar: int = 0
    power: int = 0
    hull: int = 0
    top: int = SURFACE
    floor: int = CRUSH
    keys: frozenset[str] = frozenset()
    text: str = ""
    across: str = ""  # how the other side reads it, where the rule makes it crooked (`src/table/sides.py`)
    aim: str = ""
    on: Mapping[str, Callable[..., None]] = field(default_factory=dict)
    aura: Optional[Callable[["Sea", "Boat", "Boat"], int]] = None
    worth: float = 0.0
    art: str = ""
    n: int = 0  # the number in its words
    idle: Optional[Callable[["Sea", int], str]] = None  # why playing it now would do nothing at all, or ""

    def __post_init__(self) -> None:
        faults.spare(self, self.name, aura=0, idle="")

    def __reduce__(self):
        return _card_called, (self.name,)

    @property
    def shows(self) -> bool:
        """What it does to the boats around it can be seen, so the enemy always knows what it is, dark or not."""
        return self.aura is not None or "jammer" in self.keys


def _card_called(name: str) -> Card:
    from src.cards.depths.fleets import card

    return card(name)


class Held(NamedTuple):
    """A card in a hand, a library or a wreck, under the id it keeps for the whole match."""

    id: str
    card: Card


class Move(NamedTuple):
    kind: str               # launch, play, fire, dive, rise, look, guard, let, end
    source: str = ""        # the card or boat that acts
    targets: tuple = ()     # ids, in the order the card asks
    depth: Optional[int] = None
    dark: bool = False      # a Silent boat's shot that costs 1 Sonar and does not give it away


class Shot(NamedTuple):
    shooter: str
    target: str
    power: int
    homing: bool
    dark: bool


class Boat:
    """A boat, a mine or a decoy in the water."""

    __slots__ = ("id", "card", "side", "depth", "damage", "found", "known", "loaded", "fresh", "moved", "extra",
                 "since", "contact", "called")

    def __init__(self, id: str = "", card: Optional[Card] = None, side: int = 0, depth: int = 0, contact: int = 0, since: int = 0):
        if card is None:  # a copy about to be filled
            return
        self.id, self.card, self.side, self.depth, self.contact = id, card, side, depth, contact
        self.damage = 0
        self.found = False   # the enemy has found it (it may also be seen because it lies in the light)
        self.known = False   # the enemy knows which card it is
        self.loaded = True
        self.fresh = True    # launched this turn
        self.moved = False
        self.extra = 0       # power for good
        self.since = since   # the turn it was launched
        self.called = False  # it has loaded the others this turn

    def copy(self) -> "Boat":
        new = Boat()
        new.id, new.card, new.side, new.depth, new.contact = self.id, self.card, self.side, self.depth, self.contact
        new.damage, new.found, new.known, new.loaded = self.damage, self.found, self.known, self.loaded
        new.fresh, new.moved, new.extra, new.since = self.fresh, self.moved, self.extra, self.since
        new.called = self.called
        return new

    @property
    def left(self) -> int:
        return self.card.hull - self.damage

    @property
    def is_flag(self) -> bool:
        return self.id in FLAG_IDS

    def has(self, key: str) -> bool:
        return key in self.card.keys


class Side:
    """What one side has outside the water."""

    __slots__ = ("torpedoes", "sonar", "hand", "library", "wreck", "standing", "shots", "unanswerable", "contacts", "pending")

    def __init__(self, new: bool = True) -> None:
        if not new:  # a copy about to be filled
            return
        self.torpedoes = self.sonar = self.shots = self.contacts = 0
        self.pending = 0  # Wolfpack Doctrines played this turn: they count from the next one on
        self.unanswerable = False  # this turn, nobody can guard against its shots
        self.hand: list[Held] = []
        self.library: list[Held] = []  # the next card is the last
        self.wreck: list[Held] = []
        self.standing: list[Held] = []

    def copy(self) -> "Side":
        new = Side(False)
        new.torpedoes, new.sonar, new.shots, new.contacts = self.torpedoes, self.sonar, self.shots, self.contacts
        new.unanswerable, new.pending = self.unanswerable, self.pending
        new.hand, new.library = self.hand[:], self.library[:]
        new.wreck, new.standing = self.wreck[:], self.standing[:]
        return new


class Sea:
    __slots__ = ("sides", "boats", "turn", "active", "shot", "winner", "cause", "light", "shift", "cold",
                 "flares", "tokens", "auras", "lit", "events")
    sides: list[Side]
    boats: dict[str, Boat]
    turn: int
    active: int
    shot: Optional[Shot]
    winner: Optional[int]
    cause: str
    light: int
    shift: int
    cold: tuple[tuple[int, int], ...]      # (depth, side) of each cold layer
    flares: tuple[tuple[int, int], ...]    # (depth, whose) of each flare
    tokens: int
    auras: tuple[tuple[int, str, Callable[["Sea", "Boat", "Boat"], int]], ...]
    lit: tuple[tuple[bool, ...], ...]      # for each side, the depths at which its boats are seen
    events: Optional[list[dict[str, Any]]]

    def copy(self) -> "Sea":
        """The same position, to be played on by itself. It records no events."""
        new = Sea()
        new.sides = [self.sides[0].copy(), self.sides[1].copy()]
        new.boats = {i: b.copy() for i, b in self.boats.items()}
        new.turn, new.active, new.shot, new.winner, new.cause = self.turn, self.active, self.shot, self.winner, self.cause
        new.light, new.shift, new.cold, new.flares = self.light, self.shift, self.cold, self.flares
        new.tokens, new.auras, new.lit, new.events = self.tokens, self.auras, self.lit, None
        return new

    # ------------------------------------------------------------------ reading
    @property
    def round(self) -> int:
        return (self.turn + 1) // 2

    def flagship(self, side: int) -> Boat:
        return self.boats[FLAG_IDS[side]]

    def of(self, side: int) -> list[Boat]:
        return [b for b in self.boats.values() if b.side == side]

    def seen(self, boat: Boat) -> bool:
        """Whether the other side can see (and so aim at) this boat."""
        return boat.found or self.lit[boat.side][boat.depth]

    def standing(self, side: int, key: str) -> int:
        """How many of the side's standing orders have this keyword."""
        return sum(1 for held in self.sides[side].standing if key in held.card.keys)

    def price(self, boat: Boat) -> int:
        """The Sonar it costs the other side to look at this boat."""
        price = max(1, boat.depth - self.light) + 2 * sum(1 for cold in self.cold if cold == (boat.depth, boat.side))
        return price + sum(1 for b in self.boats.values() if "jammer" in b.card.keys and b.side == boat.side and b is not boat)

    def silent(self, boat: Boat) -> bool:
        """Whether this boat may pay to stay dark when it fires."""
        return self.sides[boat.side].sonar >= 1 and "silent" in boat.card.keys and not self.seen(boat)

    def dive_price(self, side: int) -> int:
        """The Sonar it costs this side to dive a boat."""
        return 0 if self.standing(side, "free dives") else 1

    def power(self, boat: Boat) -> int:
        card, side = boat.card, self.sides[boat.side]
        power = card.power + boat.extra
        keys = card.keys
        if keys:
            if "raider" in keys and boat.depth == SURFACE:
                power += RAID
            if "pressure" in keys:
                power += boat.depth
            if "ambush" in keys and not self.seen(boat):
                power += AMBUSH
            if "aircraft" in keys:
                power -= sum(1 for b in self.boats.values() if "jammer" in b.card.keys and b.side != boat.side)
        if side.shots and boat.side == self.active:
            power += side.shots * (("pack" in keys) + self.standing(boat.side, "all pack") - side.pending)
        for owner, source, aura in self.auras:
            if owner == boat.side and source != boat.id:
                power += aura(self, self.boats.get(source), boat)
        return max(0, power)

    def reach(self, boat: Boat, depth: int, power: Optional[int] = None) -> int:
        """The damage a torpedo of this boat does at ``depth``."""
        power = self.power(boat) if power is None else power
        return max(0, power - (0 if "homing" in boat.card.keys else abs(boat.depth - depth)))

    def shot_reach(self, depth: int) -> int:
        """The damage the torpedo under way does at ``depth``."""
        shot = self.shot
        return max(0, shot.power - (0 if shot.homing else abs(self.boats[shot.shooter].depth - depth)))

    def has_room(self, side: int, depth: int) -> bool:
        return sum(1 for b in self.boats.values() if b.side == side and b.depth == depth) < ROOM

    def guards(self) -> list[Boat]:
        """The boats that could step in front of the shot under way, whether they can see it or not."""
        return self.in_the_way(self.boats[self.shot.shooter], self.boats[self.shot.target])

    def unanswered(self, shooter: Boat) -> bool:
        """Whether nobody may guard against this boat's shots now."""
        side = self.sides[shooter.side]
        return side.unanswerable or ("drone" in shooter.card.keys and self.standing(shooter.side, "air cover") > 0)

    def in_the_way(self, shooter: Boat, target: Boat) -> list[Boat]:
        """The boats that could guard ``target`` against ``shooter`` and change something by it."""
        if self.unanswered(shooter):
            return []
        return [b for b in self.boats.values() if b.side != shooter.side and self.can_guard(b, shooter, target)]

    def can_guard(self, boat: Boat, shooter: Boat, target: Boat) -> bool:
        """Whether this boat may take the shot, and that is another end of it than nobody stepping in."""
        if not boat.loaded or boat.card.kind != BOAT or "aircraft" in boat.card.keys:
            return False
        if boat is target:  # it is hit all the same: only what it fires back can matter
            return self._hits_back(boat, shooter)
        depth = boat.depth
        return shooter.depth <= depth <= target.depth or target.depth <= depth <= shooter.depth or "tether" in boat.card.keys

    def _hits_back(self, target: Boat, shooter: Boat) -> bool:
        """Whether the torpedo of a boat that is fired at would change anything: not when it does no damage, nor to a
        shooter that sinks anyway, nor once its side has lost the match by this hit."""
        if "spent" in shooter.card.keys or self.reach(target, shooter.depth) == 0:
            return False
        return not target.is_flag or self.reach(shooter, target.depth, self.shot.power if self.shot is not None else None) < target.left

    def choices(self, aim: str, side: int) -> list[tuple]:
        """The targets a card with this ``aim`` may be given, each a tuple of ids (or one depth)."""
        mine = [b for b in self.boats.values() if b.side == side and b.card.kind == BOAT]
        theirs = [b for b in self.boats.values() if b.side != side]
        if aim == "dark enemy":
            return [(b.id,) for b in theirs if not self.seen(b)]
        if aim == "seen enemy":
            return [(b.id,) for b in theirs if self.seen(b)]
        if aim == "own empty boat":
            return [(b.id,) for b in mine if not b.loaded and not b.is_flag]
        if aim == "own boat below or empty":
            return [(b.id,) for b in mine if not b.is_flag and (not b.loaded or b.depth > SURFACE and self.has_room(side, SURFACE))]
        if aim == "own boat at Crush":
            return [(b.id,) for b in mine if b.depth == CRUSH and not b.is_flag]
        if aim == "own boat, seen enemy":
            return [(a.id, b.id) for a in mine if not a.is_flag for b in theirs if self.seen(b)]
        if aim == "depth":
            return [(d,) for d in DEPTHS]
        if aim == "enemy depth below":  # the Surface
            return [(d,) for d in DEPTHS[1:] if any(b.depth == d for b in theirs)]
        raise ValueError(aim)

    # ------------------------------------------------------------------ what happens
    def tell(self, kind: str, **more: Any) -> None:
        """Nothing is told once a Flagship is down, nor done (``happen``, ``hurt``, ``sink``), whatever still stands in line."""
        if self.events is not None and self.winner is None:
            self.events.append({"kind": kind, **more})

    def happen(self, moment: str, boat: Boat, *more: Any) -> None:
        """A boat's own effect at this moment, if it has one: launch, start, end, fire, hit flagship, kill, sunk,
        found, finds, visitor (an enemy boat came to its depth), loss (another of its side was sunk), dive, rise."""
        effect = boat.card.on.get(moment)
        if effect is not None and self.winner is None:
            if "secret" not in boat.card.keys:
                boat.known = True  # it did what only this card does
            effect(self, boat, *more)

    def draw(self, side: int, n: int = 1) -> None:
        s = self.sides[side]
        for _ in range(n):
            if s.library and len(s.hand) < HAND_FULL:
                s.hand.append(s.library.pop())
                self.tell("draw", side=side)

    def gain(self, side: int, torpedoes: int = 0, sonar: int = 0) -> None:
        s = self.sides[side]
        was = s.torpedoes, s.sonar
        s.torpedoes = max(0, min(CAP, s.torpedoes + torpedoes))
        s.sonar = max(0, min(CAP, s.sonar + sonar))
        if (s.torpedoes, s.sonar) != was:
            self.tell("charge", side=side, torpedoes=s.torpedoes - was[0], sonar=s.sonar - was[1])

    def hurt(self, boat: Boat, n: int, cause: str = "", shot: bool = False, out_of: Optional[Boat] = None) -> None:
        """``cause`` is the card that did it, for the words at the end of a match; a shot names its boat, and is told of
        by the torpedo already. ``out_of``: the boat that the blow comes out of, where it is one boat's."""
        if n <= 0 or boat.id not in self.boats or self.winner is not None:
            return
        boat.damage += n
        self.tell("hurt", target=boat.id, n=n, **({} if shot else {"by": cause, "out_of": out_of and out_of.id}))
        if boat.left <= 0:
            self.sink(boat, cause)

    def mend(self, boat: Boat, n: int) -> None:
        n = min(n, boat.damage)
        if n > 0:
            boat.damage -= n
            self.tell("mend", target=boat.id, n=n)

    def sink(self, boat: Boat, cause: str = "") -> None:
        if boat.id not in self.boats or self.winner is not None:
            return
        boat.known = True
        self.tell("sunk", target=boat.id, card=boat.card.name)
        if boat.is_flag:
            self.winner, self.cause = 1 - boat.side, cause
            return
        self.take_out(boat)
        if "token" not in boat.card.keys:
            self.sides[boat.side].wreck.append(Held(boat.id, boat.card))
        self.happen("sunk", boat)
        for other in self.of(boat.side):
            self.happen("loss", other, boat)

    def take_out(self, boat: Boat) -> None:
        del self.boats[boat.id]
        if boat.card.aura is not None:
            self._gather_auras()

    def find(self, boat: Boat) -> None:
        """The other side finds this boat."""
        if boat.id not in self.boats:
            return
        was_seen, boat.found, boat.known = self.seen(boat), True, True
        if was_seen:
            return
        self.tell("found", target=boat.id)
        self.happen("found", boat)
        for other in list(self.boats.values()):
            if other.side != boat.side and boat.id in self.boats:
                self.happen("finds", other, boat)

    def hide(self, boat: Boat) -> None:
        """Out of sight, unless it lies in the light."""
        boat.found = False

    def load(self, boat: Boat) -> None:
        if not boat.loaded:
            boat.loaded = True
            self.tell("load", target=boat.id)

    def put(self, side: int, card: Card, depth: int, id: Optional[str] = None) -> Optional[Boat]:
        """A boat enters the water; None when there is no room."""
        if not self.has_room(side, depth):
            return None
        if id is None:
            self.tokens += 1
            id = f"t{self.tokens}"
        self.sides[side].contacts += 1
        boat = self.boats[id] = Boat(id, card, side, depth, self.sides[side].contacts, self.turn)
        if card.aura is not None:
            self._gather_auras()
        boat.known = card.shows
        self.tell("enter", target=id)
        self._arrive(boat)
        return boat

    def shift_to(self, boat: Boat, depth: int) -> None:
        """A boat changes depth, by a move or an effect. Going down, it is dark again."""
        down = depth > boat.depth
        boat.depth = depth
        if down:
            boat.found = False
        self.tell("moves", target=boat.id, depth=depth)
        self._arrive(boat)
        times = 1 + (self.standing(boat.side, "dive twice") if down else 0)
        for _ in range(times):
            if boat.id in self.boats:
                self.happen("dive" if down else "rise", boat)
        for held in self.sides[boat.side].standing:
            effect = held.card.on.get("own dive" if down else "own rise")
            if effect is not None and boat.id in self.boats:
                effect(self, boat.side, boat)

    def _arrive(self, boat: Boat) -> None:
        if self.lit[boat.side][boat.depth]:
            boat.known = True
        if boat.card.kind != BOAT:
            return
        for other in [b for b in self.boats.values() if b.side != boat.side and b.depth == boat.depth]:
            if boat.id in self.boats:
                self.happen("visitor", other, boat)

    def relight(self) -> None:
        """Work out at which depths each side's boats are lit: by the light, except in its cold layers, and by flares."""
        light = max(SURFACE, min(CRUSH, (self.round - 1) // LIGHT_EVERY + self.shift))
        if light != self.light:
            self.light = light
            self.tell("light", depth=light)
        flares = {depth for depth, _ in self.flares}
        self.lit = tuple(tuple(d in flares or (d <= light and (d, side) not in self.cold) for d in DEPTHS) for side in (0, 1))
        for boat in self.boats.values():
            if self.lit[boat.side][boat.depth]:
                boat.known = True

    def sinks_in(self) -> Optional[int]:
        """In how many rounds the light goes one depth down as things stand; None once it is at the bottom."""
        return (self.light + 1 - self.shift) * LIGHT_EVERY + 1 - self.round if self.light < CRUSH else None

    def _gather_auras(self) -> None:
        self.auras = tuple([(b.side, b.id, b.card.aura) for b in self.boats.values() if b.card.aura is not None])

    # ------------------------------------------------------------------ the turn
    def begin(self) -> None:
        """The start of the active side's turn."""
        me = self.active
        self.flares = tuple(f for f in self.flares if f[1] != me)
        self.relight()
        for boat in self.boats.values():
            if boat.side == me:
                boat.loaded, boat.fresh, boat.moved, boat.called = True, False, False, False
        self.gain(me, TORPEDOES, SONAR)
        self.draw(me)
        self._each("start", me)

    def _each(self, moment: str, side: int) -> None:
        for boat in self.of(side):
            if boat.id in self.boats:
                self.happen(moment, boat)
        for held in list(self.sides[side].standing):
            effect = held.card.on.get(moment)
            if effect is not None and self.winner is None:
                effect(self, side)

    def _end(self) -> None:
        self._each("end", self.active)
        side = self.sides[self.active]
        side.shots, side.unanswerable, side.pending = 0, False, 0
        if self.winner is None:
            self.active, self.turn = 1 - self.active, self.turn + 1
            self.begin()

    def _fire(self, move: Move) -> None:
        shooter, target = self.boats[move.source], self.boats[move.targets[0]]
        side = self.sides[shooter.side]
        self.shot = Shot(shooter.id, target.id, self.power(shooter), shooter.has("homing"), move.dark)
        shooter.loaded = False
        side.shots += 1
        if move.dark:
            side.sonar -= 1
        else:
            shooter.found = shooter.known = True
        self.tell("fire", source=shooter.id, target=target.id)
        self.happen("fire", shooter, target)
        if not self._can_be_answered():
            self._land(None)

    def _can_be_answered(self) -> bool:
        if not self.guards():
            return False
        shooter = self.boats[self.shot.shooter]
        return self.seen(shooter) or self.sides[1 - shooter.side].sonar >= self.price(shooter)

    def _land(self, guard: Optional[Boat]) -> None:
        """The torpedo hits its target, or the guard that took it and fires back at the same moment."""
        shooter, hit = self.boats[self.shot.shooter], guard or self.boats[self.shot.target]
        damage, back = self.shot_reach(hit.depth), 0
        self.shot = None
        if guard is not None:
            back = self.reach(guard, shooter.depth)
            guard.found = guard.known = True
            if not guard.has("escort"):
                guard.loaded = False
            self.tell("guard", source=guard.id, target=shooter.id)
        over = damage - hit.left
        self.hurt(hit, damage, shooter.card.name, shot=True)
        self.hurt(shooter, back, hit.card.name, shot=True)
        if self.winner is not None:
            return
        if hit.is_flag and damage > 0 and shooter.id in self.boats:
            self.happen("hit flagship", shooter)
        if hit.id not in self.boats:
            if over > 0 and shooter.has("ram"):
                self.hurt(self.flagship(hit.side), over, shooter.card.name, out_of=hit)
            if shooter.id in self.boats:
                self.happen("kill", shooter)
        if shooter.has("spent") and shooter.id in self.boats:
            self.sink(shooter)


def new_sea(fleets: tuple[Any, Any], seed: int) -> Sea:
    """Shuffle, deal and begin the first turn. A fleet has a ``flagship`` and ``cards``. Side 0 goes first."""
    rng = random.Random(seed)
    sea = Sea()
    sea.sides, sea.boats = [Side(), Side()], {}
    sea.turn, sea.active, sea.shot, sea.winner, sea.cause = 1, 0, None, None, ""
    sea.light, sea.shift, sea.cold, sea.flares = SURFACE, 0, (), ()
    sea.tokens, sea.auras, sea.lit, sea.events = 0, (), ((True, False, False, False, False),) * 2, None
    for i, fleet in enumerate(fleets):
        side, cards = sea.sides[i], list(fleet.cards)
        rng.shuffle(cards)
        # An id says when a card was dealt, never which card it is.
        side.library = [Held(f"{'ab'[i]}{n}", card) for n, card in zip(range(len(cards), 0, -1), cards)]
        flag = sea.boats[FLAG_IDS[i]] = Boat(FLAG_IDS[i], fleet.flagship, i, FLAG_STARTS, 0, 0)
        flag.known, flag.fresh = True, False
        sea.draw(i, HAND + (SECOND_CARDS if i else 0))
    sea._gather_auras()
    sea.sides[1].torpedoes, sea.sides[1].sonar = SECOND_TORPEDOES, SECOND_SONAR
    sea.begin()
    return sea


# ---------------------------------------------------------------------- moves
def to_move(sea: Sea) -> Optional[int]:
    """The side whose decision it is; None once the match is over."""
    if sea.winner is not None:
        return None
    return sea.active if sea.shot is None else 1 - sea.active


def moves(sea: Sea) -> list[Move]:
    """Everything the side to move may do."""
    if sea.winner is not None:
        return []
    if sea.shot is not None:
        shooter = sea.boats[sea.shot.shooter]
        if not sea.seen(shooter):
            return [Move("look", targets=(shooter.id,)), Move("let")]
        return [Move("guard", b.id, (shooter.id,)) for b in sea.guards()] + [Move("let")]
    me = sea.active
    side = sea.sides[me]
    listed: list[Move] = []
    aims = [b for b in sea.boats.values() if b.side != me and sea.seen(b)]
    dive = sea.dive_price(me)
    for boat in sea.boats.values():
        if boat.side != me or boat.card.kind != BOAT:
            continue
        if boat.loaded and (not boat.fresh or "quick" in boat.card.keys):
            power = sea.power(boat)
            dark = sea.silent(boat)
            for target in aims:
                if sea.reach(boat, target.depth, power) > 0:
                    listed.append(Move("fire", boat.id, (target.id,)))
                    if dark:
                        listed.append(Move("fire", boat.id, (target.id,), dark=True))
        if not boat.fresh and not boat.moved:
            if boat.depth < boat.card.floor and side.sonar >= dive and sea.has_room(me, boat.depth + 1):
                listed.append(Move("dive", boat.id, depth=boat.depth + 1))
            if boat.depth > boat.card.top and sea.has_room(me, boat.depth - 1):
                listed.append(Move("rise", boat.id, depth=boat.depth - 1))
    for boat in sea.boats.values():
        if boat.side != me and not sea.seen(boat) and side.sonar >= sea.price(boat):
            listed.append(Move("look", targets=(boat.id,)))
    for held in side.hand:
        card = held.card
        if card.torpedoes > side.torpedoes or card.sonar > side.sonar or card.idle is not None and card.idle(sea, me):
            continue
        chosen = sea.choices(card.aim, me) if card.aim else [()]
        if card.kind in (BOAT, MINE):  # a boat whose launch finds nothing to choose is launched all the same
            for depth in range(card.top, card.floor + 1):
                if sea.has_room(me, depth):
                    listed += [Move("launch", held.id, targets, depth) for targets in chosen or [()]]
        else:
            listed += [Move("play", held.id, targets) for targets in chosen]
    listed.append(Move("end"))
    return listed


def do(sea: Sea, move: Move) -> None:
    """Make a move that ``moves`` listed."""
    side = sea.sides[sea.active]
    kind = move.kind
    if kind == "fire":
        sea._fire(move)
    elif kind in ("launch", "play"):
        held = next(h for h in side.hand if h.id == move.source)
        side.hand.remove(held)
        side.torpedoes -= held.card.torpedoes
        side.sonar -= held.card.sonar
        if kind == "launch":
            boat = sea.put(sea.active, held.card, move.depth, held.id)
            if boat.id in sea.boats:
                sea.happen("launch", boat, *move.targets)
            return
        sea.tell("play", source=held.id, card=held.card.name)
        (side.standing if held.card.kind == STANDING else side.wreck).append(held)
        effect = held.card.on.get("play")
        if effect is not None:
            effect(sea, sea.active, *move.targets)
    elif kind in ("dive", "rise"):
        boat = sea.boats[move.source]
        boat.moved = True
        if kind == "dive":
            side.sonar -= sea.dive_price(boat.side)
        sea.shift_to(boat, move.depth)
    elif kind == "look":
        boat = sea.boats[move.targets[0]]
        sea.sides[1 - boat.side].sonar -= sea.price(boat)
        sea.find(boat)
        if sea.shot is not None:
            if boat.id not in sea.boats:
                sea.shot = None
            elif not sea.guards():
                sea._land(None)
    elif kind == "guard":
        sea._land(sea.boats[move.source])
    elif kind == "let":
        sea._land(None)
    elif kind == "end":
        sea._end()
    else:
        raise ValueError(kind)
