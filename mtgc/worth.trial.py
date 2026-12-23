"""What a Magic position is worth to a seat. Everything is in one currency: a 2/2 is about 4, a card nobody has seen
about 2.4, a point of life 0.4 at 20 and 2 at 3.

``value(game, seat)`` is what ``seat`` has less what the other has:

- **the fight** (``fight``): creatures, planeswalkers and life after the best the two can do next. Before combat that
  is the active player's best attack into the best blocks, and then the other's best attack back; once attackers or
  blockers are declared, the rest of that combat, and the attack back; after combat, the attack back alone. So a
  creature that can block, a removal spell that opens the way and a lethal attack are all seen by the same sum.
- **what stands by**: lands (each worth less than the last), their colours against the deck's, mana creatures while
  they still speed things up, and every other permanent at what it does (``NOTES``, or a guess from its cost).
- **the hands**: each of the seat's cards at what it would do, less when it cannot be cast soon or many wait beside it
  (``CROWDED``); a card it cannot see (theirs, or one a line draws) at ``UNSEEN``. A card only counts as itself when its id is in ``known``.
- **mana left up** for what can be cast on the other's turn (``open_mana``), on the seat's own turn.

It reads only what the seat may see: in a dealt world the hidden cards are guesses, and count as ``UNSEEN``.
"""
from __future__ import annotations

import math
import re
import threading
from collections import Counter
from contextlib import contextmanager
from dataclasses import dataclass, field, replace
from functools import lru_cache
from typing import Any, Iterable, Iterator, Optional

from src.engine.mana import ManaCost
from src.engine.queries import get_power, has_ability, is_creature
from src.engine.rooms import doors, open_doors
from src.engine.steady import steady
from src.engine.turn import Phase, Step
from src.engine.types import CardType
from src.engine.warp import is_warp_pending, warp_exile_cast_allowed

WIN = 1000.0
K: dict[str, float] = {}        # trials, by name: set by the lab for whoever is on the move
UNSEEN = 2.4
LAND_AT = (4.5, 4.5, 4.0, 3.2, 2.2, 1.4, 0.8, 0.5, 0.3)     # what the first, second, ... land in play is worth
LAND_HELD = 0.75        # a land in hand, of what it will be worth in play
CROWDED = (1.0, 1.0, 1.0, 0.9, 0.8, 0.7, 0.6)      # the first, second, ... best spell in a hand, of its worth: the more wait, the later
DRY = 0.4               # with no land in hand, what a new card is worth on top for each land short of four
LOOKED = 0.4            # what each further card looked at adds to the one taken
WALKER = 3.0            # a planeswalker, beside a point for each loyalty
WARPED = 0.92           # a card its warp has exiled or will, of what it is worth in hand
OF_BODY = 0.5          # a creature in hand, of what it is worth in play
LIFE_SCALE, LIFE_DECAY, LIFE_LINEAR = 22.0, 7.0, 0.2

# Keyword worth on top of power and toughness (CR 702): evasion and combat tricks, about a point each.
KEYWORD_VALUE = {"flying": 1.5, "reach": 0.5, "first_strike": 1.0, "deathtouch": 1.5, "lifelink": 1.0,
                 "trample": 0.5, "menace": 1.0, "vigilance": 0.5, "indestructible": 2.0, "shadow": 1.0,
                 "cant_be_blocked": 1.5, "hexproof": 1.0}


@dataclass(frozen=True)
class Note:
    """What a card does beyond its numbers. ``hand``: held, by a player who could cast it. ``stays``: on the battlefield,
    the whole worth of a noncreature permanent, or what a creature is worth on top of its body. ``when``: ``answer`` (a
    counterspell: held for their spell), ``late`` (loses nothing by waiting for their end step), ``kill`` (an instant
    that removes something), ``fight`` (a pump or a shield it can activate, for after blocks), or ``""``."""
    hand: Optional[float] = None
    stays: Optional[float] = None
    when: str = ""


NOTES: dict[str, Note] = {
    # creatures: what they do beyond their body
    "Badgermole Cub": Note(stays=1.5), "Bristly Bill, Spine Sower": Note(stays=3.0), "Sazh's Chocobo": Note(stays=1.5),
    "Burnout Bashtronaut": Note(stays=0.5, when="fight"), "Hired Claw": Note(stays=1.0), "Hexing Squelcher": Note(stays=0.5),
    "Tersa Lightshatter": Note(stays=0.5), "Sunspine Lynx": Note(stays=0.0),
    "Craterhoof Behemoth": Note(hand=6.0, stays=0.0), "Deep-Cavern Bat": Note(stays=0.5),
    "Doomsday Excruciator": Note(stays=2.0), "Fecund Greenshell": Note(stays=1.5), "Formidable Speaker": Note(stays=0.5),
    "Gene Pollinator": Note(stays=0.0), "Gran-Gran": Note(stays=1.5), "Harvester of Misery": Note(hand=5.0, stays=0.0),
    "Icetill Explorer": Note(stays=2.0), "Keen-Eyed Curator": Note(stays=0.5), "Marang River Regent": Note(hand=7.0, stays=0.0),
    "Mightform Harmonizer": Note(stays=1.5), "Ouroboroid": Note(stays=5.0), "Qarsi Revenant": Note(stays=0.5),
    "Quantum Riddler": Note(hand=6.5, stays=1.0), "Sentinel of the Nameless City": Note(stays=1.5),
    "Spider Manifestation": Note(stays=0.0), "The Unagi of Kyoshi Island": Note(6.0, 2.0, "late"),
    # what stands by
    "Aang's Iceberg": Note(4.0, 0.6, "kill"), "Artist's Talent": Note(2.6, 3.8), "Earthbender Ascension": Note(4.0, 2.5),
    "Monument to Endurance": Note(3.2, 4.5), "Rest in Peace": Note(1.5, 1.2), "Sapling Nursery": Note(4.5, 7.5, "fight"),
    "Seam Rip": Note(2.8, 0.4), "Soul-Guide Lantern": Note(1.2, 1.5), "Stormchaser's Talent": Note(2.4, 1.6),
    "Unholy Annex": Note(3.6, 6.0), "Ugin, Eye of the Storms": Note(8.0, 5.0), "Vivien Reid": Note(5.5, 2.0),
    "Map": Note(stays=0.8), "Treasure": Note(stays=1.3), "Food": Note(stays=0.8), "Clue": Note(stays=1.2),
    # removal
    "Bitter Triumph": Note(4.0, when="kill"), "Boomerang Basics": Note(1.6), "Burst Lightning": Note(2.4, when="kill"),
    "Combustion Technique": Note(2.8, when="kill"),
    "Demolition Field": Note(), "Firebending Lesson": Note(2.2, when="kill"), "Get Lost": Note(4.2, when="kill"),
    "Iroh's Demonstration": Note(2.8), "Lightning Helix": Note(3.0, when="kill"), "Lightning Strike": Note(2.9, when="kill"),
    "Maelstrom Pulse": Note(4.4), "Requiting Hex": Note(2.6, when="kill"), "Sear": Note(3.2, when="kill"),
    "Shock": Note(2.1, when="kill"), "Shoot the Sheriff": Note(4.0, when="kill"), "The End": Note(4.6, when="kill"),
    # counterspells
    "Disdainful Stroke": Note(3.8, when="answer"), "It'll Quench Ya!": Note(3.2, when="answer"),
    "Negate": Note(3.6, when="answer"), "No More Lies": Note(4.2, when="answer"), "Spell Snare": Note(3.2, when="answer"),
    "Three Steps Ahead": Note(4.6, when="answer"),
    # cards for cards
    "Abandon Attachments": Note(1.9, when="late"), "Accumulate Wisdom": Note(2.2, when="late"), "Analyze the Pollen": Note(2.0),
    "Consult the Star Charts": Note(2.6, when="late"), "Duress": Note(1.0), "Insatiable Avarice": Note(3.0),
    "Jeskai Revelation": Note(7.5, when="late"), "Nature's Rhythm": Note(4.5), "Stock Up": Note(3.4),
    "Winternight Stories": Note(3.2),
}
NOTHING = Note()
SWEEPERS = {"Day of Judgment": 4.2, "Deadly Cover-Up": 4.4, "Ultima": 4.4}      # held, against a player with an empty hand
TO_COME = 0.7           # and for each card in it, up to four: what they may still put down
FLASHED_BACK = {"Nature's Rhythm": 1.5, "Winternight Stories": 1.2, "Qarsi Revenant": 0.8}     # in its owner's graveyard
STAY_CREATURES = frozenset({"Soulstone Sanctuary"})     # lands that are creatures for good, and are lost with them
LAND_THAT_FIGHTS = 2.0
COUNTERS_STAY = {"quest": 0.5}
MANA_BODIES = re.compile(r"\{T\}[^:]*: Add ")


_sight = threading.local()


@contextmanager
def sight(far: bool) -> Iterator[None]:
    """Inside, a card counts for what it goes on doing (``far``), or only for its body and its cost."""
    before, _sight.near = getattr(_sight, "near", False), not far
    try:
        yield
    finally:
        _sight.near = before


def note(name: str) -> Note:
    told = NOTES.get(name.removesuffix(" Token"), NOTHING)
    return Note(when=told.when) if getattr(_sight, "near", False) else told


def life_value(life: int) -> float:
    life = max(life, -20)       # dead is dead, however hard the blow
    return LIFE_SCALE * (1.0 - math.exp(-life / LIFE_DECAY)) + LIFE_LINEAR * life


def unit_value(power: int, toughness: int, keywords: frozenset, mana_value: int) -> float:
    """A creature's worth in play: its power, three quarters of its toughness, its keywords (double strike counts its
    power again), and a fifth of its mana value for what its text does beyond combat."""
    strength = max(0, power) if power <= 6 else 6 + 0.6 * (power - 6)
    worth = strength + 0.75 * max(0, toughness if toughness <= 6 else 6 + 0.6 * (toughness - 6)) + 0.2 * mana_value
    for keyword in keywords:
        worth += KEYWORD_VALUE.get(keyword, 0.0)
    return worth + strength if "double_strike" in keywords else worth


@lru_cache(maxsize=4096)
def mana_value(cost: Optional[str]) -> int:
    return ManaCost.parse(cost).mana_value if cost else 0


# ---------------------------------------------------------------------------
# One creature
# ---------------------------------------------------------------------------

def _for_this_turn(obj: Any) -> tuple[int, int]:
    mods = [m for m in getattr(obj.state, "pt_modifiers", ()) if m.get("duration") == "end_of_turn"]
    return sum(m.get("power", 0) for m in mods), sum(m.get("toughness", 0) for m in mods)


def after_this_turn(obj: Any, power: int, toughness: int) -> Optional[tuple[int, int]]:
    """(power, toughness) once "until end of turn" is over, when that is another number."""
    p, t = _for_this_turn(obj)
    return (power - p, toughness - t) if p or t else None


def lands_animated(state: Any) -> frozenset[str]:
    """Permanents that are creatures until end of turn."""
    return frozenset(entry["target_id"] for entry in (getattr(state, "_becomes_creature_cleanups", None) or {}).values())


def creature(obj: Any, power: int, toughness: int, keywords: frozenset, state: Any, animated: bool) -> float:
    """What its controller loses when it dies."""
    if animated:
        return 2.0      # a land
    if is_warp_pending(obj):
        return WARPED * in_hand(obj)
    p, t = _for_this_turn(obj)
    if has_ability(obj, "defender", state):
        p += 0.6 * (power - p)
    for hidden in ("hexproof",):
        if has_ability(obj, hidden, state):
            keywords = keywords | {hidden}
    told = LAND_THAT_FIGHTS if obj.name in STAY_CREATURES else note(obj.name).stays or 0.0
    return K.get("clock", 1.0) * unit_value(power - p, toughness - t, keywords, mana_value(obj.characteristics.mana_cost)) + told


_WAKES = re.compile(r"((?:\{\w\})+): [^.:]*?[Tt]his land becomes a (\d+)/(\d+) ([^.]*)")
ASLEEP = 2.0            # what a land that can fight is worth in one, as ``creature`` has it for a land awake


@lru_cache(maxsize=None)
def _wakes(text: str) -> Optional[tuple]:
    """(cost, power, toughness, keywords) of a land that can become a creature."""
    from src.ai.mtg.combat import KEYWORDS

    found = _WAKES.search(text)
    if found is None:
        return None
    cost, power, toughness, how = found.groups()
    return mana_value(cost), int(power), int(toughness), frozenset(k for k in KEYWORDS if k in how)


def asleep(state: Any, seat: str, now: bool = False) -> list[tuple[str, tuple]]:
    """The lands ``seat`` can wake on its next turn with all its lands untapped, or ``now`` with those that are, the
    strongest first."""
    lands = [o for o in map(state.objects.get, state.zones["battlefield"].objects)
             if o.controller == seat and CardType.LAND in o.characteristics.types and not (now and o.state.tapped)]
    mana, woken = len(lands), []
    for oid, how in sorted(((o.id, how) for o in lands if o.card_def is not None and not is_creature(o, state)
                            and (how := _wakes(o.card_def.text or "")) is not None), key=lambda w: (-w[1][1], w[0])):
        if mana > how[0]:
            mana -= how[0] + 1
            woken.append((oid, how))
    return woken


ATTACKS_FOR = {"Restless Anchorage": 0.8, "Restless Cottage": 0.8, "Sentinel of the Nameless City": 0.8}   # a token
LOOT = 0.8


_PUMPS = re.compile(r"\{(\d)\}: This creature gets \+(\d)/\+0 until end of turn")


def _strikes(state: Any, seat: str) -> tuple[list[str], dict[str, int]]:
    """What the lands of ``seat`` add to its attack next turn out of what lies open: (the creatures with haste that wait
    in exile, warped, for their cost; the power each creature can be pumped by with the rest, the first of them alone)."""
    mana = sum(o.controller == seat and CardType.LAND in o.characteristics.types
               for o in map(state.objects.get, state.zones["battlefield"].objects))
    back, pumps = [], {}
    for obj in map(state.objects.get, state.zones["exile"].objects):
        cost = mana_value(obj.characteristics.mana_cost)
        if obj.owner == seat and cost <= mana and "haste" in (obj.card_def and obj.card_def.text or "") and warp_exile_cast_allowed(obj, state, seat):
            back, mana = [*back, obj.id], mana - cost
    for obj in map(state.objects.get, state.zones["battlefield"].objects):
        pump = _PUMPS.search(obj.card_def.text or "") if obj.controller == seat and obj.card_def is not None else None
        if pump is not None and mana >= int(pump[1]):
            pumps[obj.id], mana = mana // int(pump[1]) * int(pump[2]), mana % int(pump[1])
    return back, pumps


def gift(obj: Any, state: Any) -> float:
    """What attacking with this creature brings its controller beside the fight: a token, a card seen, cards milled."""
    if obj.name == "Gran-Gran":
        engines = sum(1 for o in state.zones["battlefield"].objects
                      if state.objects[o].name == "Monument to Endurance" and state.objects[o].controller == obj.controller)
        return LOOT + UNSEEN * engines
    if obj.name == "Restless Reef":
        foe = next(p for p in state.players if p != obj.controller)
        now, then = running_out(state), running_out(state, {foe: 4})
        return then[foe] - now[foe] - then[obj.controller] + now[obj.controller]
    return ATTACKS_FOR.get(obj.name, 0.0)


DRAWS_EACH_TURN = {"Doomsday Excruciator", "Unholy Annex"}
SHUT = 1.0              # a door of a room still to be opened


def running_out(state: Any, milled: Optional[dict[str, int]] = None) -> dict[str, float]:
    """What each player's library costs them. Whoever is first to draw from an empty one loses, so the libraries are a
    race: each is out at its own draw so many turns from now, and being out first is what costs. ``milled``: cards that
    go before that."""
    left = {p: max(0, len(state.zones[f"library_{p}"].objects) - (milled or {}).get(p, 0)) for p in state.players}
    few = {p: 0.01 * max(0, 60 - n) + 1.5 * max(0, 5 - n) for p, n in left.items()}     # milling yourself is no gain
    if min(left.values()) > 16:
        return few
    rate, power = dict.fromkeys(left, 1), dict.fromkeys(left, 1)
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        if obj.name in DRAWS_EACH_TURN and (not doors(obj) or any(d.name in DRAWS_EACH_TURN for d in open_doors(obj))):
            rate[obj.controller] += 1
        if is_creature(obj, state):
            power[obj.controller] += max(0, get_power(obj, state))
    turns = {p: left[p] // rate[p] for p in left}
    out = {p: 2 * turns[p] + (p == state.active_player) for p in left}
    first = min(out, key=lambda p: out[p])
    foe = next(p for p in left if p != first)
    # Out first is lost, unless the other side falls in the turns that are left: its life against what can strike it.
    late = min(1.0, max(0, state.players[foe].life) / (power[first] * max(1, turns[first])))
    return {p: few[p] + 14.0 * 0.85 ** out[p] * (late if p == first else 0.25) for p in left}


def _printed_keywords(obj: Any) -> frozenset:
    text = (obj.card_def.text or "").lower() if obj.card_def else ""
    return frozenset(k for k in KEYWORD_VALUE if k.replace("_", " ") in text.split("//")[0].split("\n")[0])


def printed_body(obj: Any) -> float:
    ch, keywords = obj.characteristics, _printed_keywords(obj)
    return unit_value(ch.power or 0, ch.toughness or 0, keywords, mana_value(ch.mana_cost)) + (note(obj.name).stays or 0.0)


def in_hand(obj: Any) -> float:
    """A nonland card its owner holds and could cast."""
    told = SWEEPERS.get(obj.name, note(obj.name).hand)
    if told is not None:
        return told
    if CardType.CREATURE in obj.characteristics.types:
        return max(1.2, OF_BODY * printed_body(obj))
    return 2.0 + 0.25 * mana_value(obj.characteristics.mana_cost)


def in_play(obj: Any) -> float:
    """A permanent that is neither land, creature nor planeswalker."""
    told = note(obj.name).stays
    if (both := doors(obj)):    # what each open door goes on doing; one that is shut can still be opened
        worth = sum((told or 0.0) if d == both[0] else 0.0 for d in open_doors(obj)) + SHUT * (2 - len(open_doors(obj)))
        return worth
    worth = told if told is not None else 0.6 + 0.8 * mana_value(obj.characteristics.mana_cost)
    worth += {1: 0.0, 2: 1.8, 3: 4.0}.get(getattr(obj.state, "class_level", 1), 0.0)
    return worth + sum(each * min(4, obj.state.counters.get(kind, 0)) for kind, each in COUNTERS_STAY.items())


# ---------------------------------------------------------------------------
# Lands and colours
# ---------------------------------------------------------------------------

BASIC = {"Plains": "W", "Island": "U", "Swamp": "B", "Mountain": "R", "Forest": "G"}
_FETCHES = frozenset({"Fabled Passage", "Escape Tunnel", "Promising Vein", "Multiversal Passage"})


def colours_of(land: Any, in_play: bool = False) -> frozenset[str]:
    """The colours a land makes: its basic land types, the ``{X}`` it adds, any for a land that becomes or fetches one."""
    colours = {BASIC[t] for t in land.characteristics.subtypes if t in BASIC}
    if colours:
        return frozenset(colours)
    if land.name in _FETCHES:
        return frozenset() if in_play else frozenset("WUBRG")
    return _printed_colours(land.card_def.text or "" if land.card_def else "")


@lru_cache(maxsize=1024)
def _printed_colours(text: str) -> frozenset[str]:
    return frozenset(c for clause in re.findall(r"Add ([^.|]*)", text) for c in re.findall(r"\{([WUBRG])\}", clause))


@lru_cache(maxsize=4096)
def symbols(cost: Optional[str]) -> tuple[frozenset[str], ...]:
    """Each coloured symbol of a cost, as the colours that pay it."""
    parts = [frozenset(sym.split("/")) & frozenset("WUBRG") for sym in re.findall(r"\{([^}]*)\}", cost or "")]
    return tuple(p for p in parts if p)


def wants(game: Any, seat: str) -> dict[str, float]:
    """Each colour's share of the coloured symbols in ``seat``'s own deck. A hybrid symbol asks for its colour the rest
    of the deck asks for most: {R/G} wants no Mountain in a green deck."""
    printed = [symbol for obj in game.state.objects.values()
               if obj.owner == seat and obj.card_def is not None and not obj.state.is_token
               for symbol in symbols(obj.characteristics.mana_cost)]
    asked = Counter(colour for symbol in printed if len(symbol) == 1 for colour in symbol)
    hybrid = Counter(max(sorted(symbol), key=asked.__getitem__) for symbol in printed if len(symbol) > 1)
    asked.update(hybrid)
    whole = sum(asked.values()) or 1.0
    return {colour: n / whole for colour, n in asked.items()}


MANY = (6.0, 6.0, 6.0, 5.5, 4.5, 3.0, 1.5, 0.8, 0.4)


def land_at(n: int) -> float:
    at = MANY if K.get("lands") else LAND_AT
    return at[min(n, len(at) - 1)]


def land_in_hand(lands: int, nth: int) -> float:
    """The ``nth`` land in hand, with ``lands`` in play."""
    return LAND_HELD * land_at(lands + nth)


# ---------------------------------------------------------------------------
# What stands by, and the hands
# ---------------------------------------------------------------------------

@dataclass
class Eye:
    """What one seat knows while it thinks: the ids it has seen (``known``), its deck's colours, and what a card taken
    from several it looked at is worth (``taken``)."""
    seat: str
    known: frozenset
    colours: dict[str, float]
    taken: dict[str, float] = field(default_factory=dict)
    unseen: tuple = ()

    def looks_at(self, ids: Iterable[str]) -> "Eye":
        """The eye once the seat has looked at these cards, to take some: the more there are, the better the best."""
        ids = [i for i in ids if i not in self.known]
        each = UNSEEN + LOOKED * (min(len(ids), 5) - 1)
        return replace(self, taken=self.taken | {i: each for i in ids})

    def finds(self, ids: Iterable[str]) -> "Eye":
        """The eye once the seat has searched its library: it knows what is there, so it gets what it wants."""
        return replace(self, known=self.known | frozenset(ids))

    @classmethod
    def of(cls, game: Any, seat: str) -> "Eye":
        """Everything ``seat`` can see now: its hand, the open zones, and the cards a choice of its own lies open on."""
        state = game.state
        ids = set(state.zones[f"hand_{seat}"].objects)
        for key, zone in state.zones.items():
            if key in ("battlefield", "exile", "stack") or key.startswith("graveyard_"):
                ids.update(zone.objects)
        choice = state.pending_choice
        if choice is not None and choice.player == seat:
            ids.update(o["id"] if isinstance(o, dict) and "id" in o else o for o in choice.options
                       if isinstance(o, str) or (isinstance(o, dict) and isinstance(o.get("id"), str)))
        foe = next(p for p in state.players if p != seat)
        unseen = tuple(sorted(state.objects[o].name for z in ("hand", "library") for o in state.zones[f"{z}_{foe}"].objects))
        return cls(seat, frozenset(ids), wants(game, seat), unseen=unseen)


def _standing(game: Any, seat: str) -> dict[str, float]:
    """Each seat's lands, mana creatures, other permanents, graveyard and library. ``seat``'s colours count for it."""
    state = game.state
    worth = {pid: 0.0 for pid in state.players}
    lands: Counter = Counter()
    makers: Counter = Counter()
    bodies: Counter = Counter()
    animated = lands_animated(state)
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        pid = obj.controller
        types = obj.characteristics.types
        if CardType.LAND in types:
            lands[pid] += 1
            for colour in colours_of(obj, True):
                makers[pid, colour] += 1
            if oid in animated:
                worth[pid] -= 2.0       # it is in the fight at that (``creature``)
            elif obj.name in STAY_CREATURES and is_creature(obj, state):
                worth[pid] -= LAND_THAT_FIGHTS + 1.5    # and now it can die
        elif CardType.CREATURE in types:
            if obj.card_def is not None and MANA_BODIES.search(obj.card_def.text or "") and not is_warp_pending(obj):
                bodies[pid] += 1
                for colour in _printed_colours(obj.card_def.text or "") or "WUBRG":
                    makers[pid, colour] += 0.5
        elif CardType.PLANESWALKER in types:
            worth[pid] += note(obj.name).stays or 0.0
        elif not is_creature(obj, state):
            worth[pid] += in_play(obj)
    empty = running_out(state)
    for pid in worth:
        if pid != state.active_player:
            worth[pid] -= ASLEEP * len(asleep(state, pid))      # they are in the fight at that (``grown``)
        n = lands[pid]
        worth[pid] += sum(map(land_at, range(n)))
        for i in range(bodies[pid]):
            worth[pid] += 1.6 if n + i < 5 else 0.8 if n + i < 7 else 0.2
        for oid in state.zones[f"graveyard_{pid}"].objects:
            worth[pid] += FLASHED_BACK.get(state.objects[oid].name, 0.0)
        worth[pid] -= empty[pid]
    return worth | {"lands": lands, "makers": makers, "bodies": bodies}


def _target(name: str, spell: bool) -> tuple[float, int, frozenset]:
    """(what a card of theirs is worth to be rid of, its toughness, its types)"""
    from src.cards import ALL_CARDS

    d = ALL_CARDS[name]
    ch = d.characteristics
    if CardType.LAND in ch.types:
        return 0.0, 0, ch.types
    if CardType.CREATURE in ch.types:
        text = (d.text or "").lower()
        keywords = frozenset(k for k in KEYWORD_VALUE if k.replace("_", " ") in text.split("//")[0].split("\n")[0])
        return unit_value(ch.power or 0, ch.toughness or 0, keywords, mana_value(ch.mana_cost)) + (note(name).stays or 0.0), ch.toughness or 0, ch.types
    stays = note(name).stays
    if stays is None:
        stays = 0.6 + 0.8 * mana_value(ch.mana_cost)
    return max(stays, (note(name).hand or 2.0) if spell else 0.0), 0, ch.types


_REACH = re.compile(r"deals (\d+) damage")


@lru_cache(maxsize=4096)
def _meets(name: str, unseen: tuple, draws: int) -> tuple:
    """What the first, second, ... copy of an answer will be spent on: the expected best, second best, ... of the next
    ``draws`` cards of theirs that it can deal with."""
    from src.cards import ALL_CARDS

    d = ALL_CARDS[name]
    text, when = d.text or "", note(name).when
    reach = max((int(n) for n in _REACH.findall(text)), default=0) if when == "kill" else 0
    worth = []
    for other in unseen:
        v, toughness, types = _target(other, when == "answer")
        if when == "kill":
            hit = CardType.CREATURE in types and (not reach or toughness <= reach)
            if not reach and not hit:
                hit = ("enchantment" in text and CardType.ENCHANTMENT in types or "nonland permanent" in text) and CardType.INSTANT not in types and CardType.SORCERY not in types
        else:
            hit = CardType.LAND not in types
            if name == "Spell Snare":
                hit = mana_value(ALL_CARDS[other].characteristics.mana_cost) == 2
            elif name == "Negate":
                hit = hit and CardType.CREATURE not in types
            elif name == "Disdainful Stroke":
                hit = mana_value(ALL_CARDS[other].characteristics.mana_cost) >= 4
        worth.append(v if hit else 0.0)
    worth.sort(reverse=True)
    n, out = max(1, len(worth)), []
    for k in range(1, 5):
        total = before = 0.0
        for i, v in enumerate(worth, 1):
            p = i / n
            upto = 1.0 - sum(math.comb(draws, j) * p ** j * (1 - p) ** (draws - j) for j in range(min(k, draws + 1)))
            total, before = total + v * (upto - before), upto
            if not v:
                break
        out.append(total)
    return tuple(out)


def _held(game: Any, eye: Eye, lands: int, bodies: int, makers: Counter) -> float:
    """The seat's hand, each card less the more turns it is away: ``bodies`` are its creatures that make mana."""
    state, seat = game.state, eye.seat
    foe = next(p for p in state.players if p != seat)
    to_come = TO_COME * min(4, len(state.zones[f"hand_{foe}"].objects))     # for one sweeper: a second has less to do
    worth, land_cards, cards = 0.0, 0, []
    hand = [state.objects[oid] for oid in state.zones[f"hand_{seat}"].objects]
    copies: Counter = Counter()
    draws = min(7, len(state.zones[f"hand_{foe}"].objects)) + 4
    kept = 0.0
    dry = 0 if any(o.id in eye.known and CardType.LAND in o.characteristics.types for o in hand) else max(0, 4 - lands)
    for obj in hand:
        if obj.id not in eye.known:
            cards.append(eye.taken.get(obj.id, K.get("unseen", UNSEEN)) + K.get("dry", DRY) * dry)
        elif CardType.LAND in obj.characteristics.types:
            worth += land_in_hand(lands, land_cards)
            land_cards += 1
        else:
            cost = obj.characteristics.mana_cost
            far = mana_value(cost) - lands - bodies + (dry > 0)
            told = in_hand(obj)
            if obj.name in SWEEPERS:
                told, to_come = told + to_come + K.get("sweep", 0.0), 0.0
            answers = K.get("threat") and note(obj.name).when in ("kill", "answer") and eye.unseen
            if answers:
                nth = copies[note(obj.name).when]
                copies[note(obj.name).when] += 1
                told = max(K["threat"] * _meets(obj.name, eye.unseen, draws)[min(nth, 3)], 0.4 * told)
            held = told * (1.0 if far <= 1 else 0.88 if far == 2 else 0.75 if far == 3 else 0.6)
            if any(not any(makers[seat, c] for c in symbol) for symbol in symbols(cost)):
                held *= K.get("offcolour", 0.85)
            if answers:
                kept += held
            else:
                cards.append(held)
    for oid in state.zones["exile"].objects:
        obj = state.objects[oid]
        if obj.owner == seat and getattr(obj.state, "_warp_exiled_on_turn", None) is not None:
            worth += WARPED * in_hand(obj)
    cards.sort(reverse=True)
    return worth + kept + sum(each * share for each, share in zip(cards[:max(0, 7 - land_cards)], CROWDED if not K.get("crowd") else (1.0, 1.0, 1.0, 1.0, 0.95, 0.9, 0.85)))


def open_mana(game: Any, eye: Eye) -> float:
    """On the seat's own turn: what its untapped lands could still pay for on the other's."""
    state, seat = game.state, eye.seat
    foe = next(p for p in state.players if p != seat)
    armed = bool(state.zones[f"hand_{foe}"].objects)
    near = getattr(_sight, "near", False)       # it answers a spell, and otherwise spends its cards in its own turn
    up = K.get("open", 1.7)
    worth = {"answer": up if armed else 0.0} if near else {"answer": up if armed else 0.0, "late": 1.1, "kill": 0.8}
    if game.turn_manager.active_player != seat:
        worth = {"late": K["later"], "": 0.0, "kill": 0.0, "answer": 0.0, "fight": 0.0}
    ready = []
    for oid in state.zones[f"hand_{seat}"].objects:
        obj = state.objects[oid]
        if oid not in eye.known:
            continue
        flash = CardType.INSTANT in obj.characteristics.types or has_ability(obj, "flash", state)
        each = worth.get(note(obj.name).when, 0.0 if near else 0.6) if flash else 0.0
        if each:
            cost = ManaCost.parse(obj.characteristics.mana_cost or "")
            extra = 2 if obj.name == "Three Steps Ahead" else 0
            ready.append((each, cost.mana_value + extra, cost, obj))
    if not ready:
        return 0.0
    mana = sum(source.most for source in game.mana_system.get_untapped_mana_sources(seat))
    total, share = 0.0, 1.0
    for each, size, cost, obj in sorted(ready, key=lambda r: (-r[0], r[1])):
        if size <= mana and game.mana_system.can_cast(seat, cost, for_card=obj):
            total += each * share
            mana -= size
            share *= 0.4        # a second answer in one turn is seldom wanted
    return total


# ---------------------------------------------------------------------------
# The fight
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class Score:
    """A combat's ``Outcome`` in this file's currency: zero-sum and monotone, as the solvers' pruning needs.
    ``strikes_back``: whether it looks on to what the other side's next attack does to whoever attacks now;
    ``thin``: what each blocker costs that it cannot do without in that attack; ``sorts``: of more creatures than that, which some
    blocker can stop, the next attack is tried with all, with all but one and with none, not in every way; ``lost``: only a
    lost match scores less."""
    strikes_back: bool = True
    thin: float = 2.0
    sorts: int = 8
    lost: float = -WIN / 2
    burn: tuple = ()

    def __call__(self, outcome: Any, seat: str) -> float:
        snapshot = outcome.snapshot
        other = snapshot.defender if seat == snapshot.attacker else snapshot.attacker
        total = 0.0
        dead = outcome.dead
        for unit in snapshot.units:
            if unit.id not in dead:
                total += unit.value if unit.seat == seat else -unit.value
        if snapshot.planeswalkers:
            loyalty = dict(outcome.loyalty)
            for pw, controller, _ in snapshot.planeswalkers:
                if pw not in dead:
                    total += WALKER + loyalty[pw] if controller == seat else -WALKER - loyalty[pw]
        life = dict(outcome.life)
        if self.burn:
            who, much, chance = self.burn
            left = life[who]
            if 0 < left < len(chance):
                total -= much * chance[left] if who == seat else -much * chance[left]
        total += life_value(life[seat]) - life_value(life[other])
        return total + WIN * ((other in outcome.lost) - (seat in outcome.lost))


SCORE = Score()
NEAR = Score(thin=0.0)
QUICK = Score(thin=0.0, sorts=2)
BLIND = Score(strikes_back=False, thin=0.0)
GROWS = "Ouroboroid"        # at its controller's combat, +X/+X in counters on each of their creatures, X its power


BURN = {"Burst Lightning": (2, 1), "Lightning Strike": (3, 2), "Shock": (2, 1), "Lightning Helix": (3, 2), "Jeskai Revelation": (4, 7),
        "Nova Hellkite": (4, 3), "Tersa Lightshatter": (3, 3), "Craterhoof Behemoth": (12, 8)}
MOST_LIFE = 16


@lru_cache(maxsize=4096)
def _burnt(unseen: tuple, cards: int, mana: int) -> tuple:
    """The chance that ``cards`` unseen cards of theirs, with this much mana, take a player from each life to 0 in one turn."""
    n = max(1, len(unseen))
    kinds = Counter(BURN.get(name) for name in unseen)
    dist = {(0, 0): 1.0}
    for _ in range(cards):
        after: dict = {}
        for (damage, spent), p in dist.items():
            for kind, copies in kinds.items():
                d, m = kind or (0, 0)
                at = (min(MOST_LIFE, damage + d), spent + m) if spent + m <= mana else (damage, spent)
                after[at] = after.get(at, 0.0) + p * copies / n
        dist = after
    return tuple(sum(p for (damage, _), p in dist.items() if damage >= life) for life in range(MOST_LIFE + 1))


def _open_counters(game: Any, eye: Eye) -> int:
    """How many counterspells in hand its untapped lands could pay for."""
    state, seat, mana, n = game.state, eye.seat, None, 0
    for oid in state.zones[f"hand_{seat}"].objects:
        obj = state.objects[oid]
        if oid in eye.known and obj.name in ("No More Lies", "Three Steps Ahead", "Negate"):
            mana = sum(source.most for source in game.mana_system.get_untapped_mana_sources(seat)) if mana is None else mana
            size = 3 if obj.name == "Three Steps Ahead" else 2
            if mana >= size:
                mana, n = mana - size, n + 1
    return n


def burns(game: Any, eye: Eye, score: Score) -> Score:
    """The score with the chance that what their hand holds kills the seat from the life it has left."""
    much = K.get("burn")
    if not much or not any(name in BURN for name in eye.unseen):
        return score
    state, seat = game.state, eye.seat
    foe = next(p for p in state.players if p != seat)
    lands = sum(o.controller == foe and CardType.LAND in o.characteristics.types for o in map(state.objects.get, state.zones["battlefield"].objects))
    cards = min(7, 1 + len(state.zones[f"hand_{foe}"].objects)) - _open_counters(game, eye)
    if cards <= 0:
        return score
    return replace(score, burn=(seat, much, _burnt(eye.unseen, cards, min(10, lands + 1))))


def _landfall(snapshot: Any, state: Any) -> Any:
    """What a land of the defender's next turn does to its own attack."""
    seat = snapshot.defender
    names = Counter(state.objects[u.id].name for u in snapshot.units if u.seat == seat)
    double, plus = names["Mightform Harmonizer"], names["Bristly Bill, Spine Sower"]
    plus += any(o.name == "Earthbender Ascension" and o.controller == seat and o.state.counters.get("quest", 0) >= 3
                for o in map(state.objects.get, state.zones["battlefield"].objects))
    if not (double or plus or names["Sazh's Chocobo"]) or not state.zones[f"hand_{seat}"].objects:
        return snapshot
    able = [u for u in snapshot.units if u.seat == seat and u.attacks_next_turn and not u.leaves]
    if not able:
        return snapshot
    best = max(able, key=lambda u: (u.later or (u.power, 0))[0])
    units = []
    for u in snapshot.units:
        p, t = u.later or (u.power, u.toughness)
        if u.seat == seat and state.objects[u.id].name == "Sazh's Chocobo":
            p, t = p + 1, t + 1
        if u is best:
            p, t = (p + plus) * 2 ** double, t + plus
        units.append(replace(u, later=(p, t)) if (p, t) != (u.later or (u.power, u.toughness)) else u)
    return replace(snapshot, units=tuple(units))


def grown(snapshot: Any, state: Any, now: bool) -> Any:
    """The snapshot with what the next turn brings: what the defender's lands give its own attack (those it can wake, what
    comes back out of exile, a pump), and Ouroboroids' next trigger: the attacker's when it is still to come this turn
    (``now``), the defender's in what its creatures are then."""
    from src.ai.mtg.combat import Unit

    lands = [Unit(oid, snapshot.defender, power, toughness, 0, keywords, False, False, ASLEEP)
             for oid, (_, power, toughness, keywords) in asleep(state, snapshot.defender)]
    back, pumps = _strikes(state, snapshot.defender)
    lands += [Unit(o.id, snapshot.defender, o.characteristics.power, o.characteristics.toughness, 0,
                   _printed_keywords(o), False, False, 0.0) for o in map(state.objects.get, back)]
    if lands or pumps:
        units = [replace(u, later=((u.later or (u.power, 0))[0] + pumps[u.id], (u.later or (0, u.toughness))[1])) if u.id in pumps else u
                 for u in snapshot.units]
        snapshot = replace(snapshot, units=(*units, *lands))
    if K.get("pump"):
        snapshot = _landfall(snapshot, state)
    sizes: dict[str, list] = {}
    for u in snapshot.units:
        if state.objects[u.id].name == GROWS and (now or u.seat == snapshot.defender) and not u.leaves:
            sizes.setdefault(u.seat, []).append(u.id)
    if not sizes:
        return snapshot
    plus = {}
    for seat, ids in sizes.items():
        total = 0
        for oid in ids:
            u = snapshot.by_id[oid]
            total += max(0, (u.later or (u.power, 0))[0] + total)
        plus[seat] = total
    units = []
    for u in snapshot.units:
        x = plus.get(u.seat, 0)
        if x and u.seat == snapshot.attacker:
            later = u.later and (u.later[0] + x, u.later[1] + x)
            u = replace(u, power=u.power + x, toughness=u.toughness + x, later=later, value=u.value + 1.6 * min(x, 6))
        elif x:
            p, t = u.later or (u.power, u.toughness)
            u = replace(u, later=(p + x, t + x))
        units.append(u)
    return replace(snapshot, units=tuple(units))


def fight(game: Any, work: int = 400, score: Score = SCORE) -> tuple[float, Any]:
    """(what the coming fights leave the active player, the attack plan when one is still to be made)."""
    from src.ai.mtg import combat as C

    state, tm, cm = game.state, game.turn_manager, game.combat_manager
    active = tm.active_player
    declared = [(a.attacker_id, a.defending_player_id) for a in cm.combat_state.attackers
                if a.attacker_id in state.zones["battlefield"].objects]
    struck = getattr(cm.combat_state, "combat_damage_dealt", False)
    before = tm.phase in (Phase.BEGINNING, Phase.PRECOMBAT_MAIN) or tm.step == Step.BEGINNING_OF_COMBAT or (
        tm.step == Step.DECLARE_ATTACKERS and not cm.combat_state.attackers)
    snapshot = grown(C.snapshot_of(game, active), state, tm.phase in (Phase.BEGINNING, Phase.PRECOMBAT_MAIN))
    declared = [(a, t) for a, t in declared if a in snapshot.by_id]    # an earthbent land that came back is no attacker
    if before:
        return _solve(snapshot, True, work, score)
    if tm.phase != Phase.COMBAT or not declared or struck:
        return _solve(snapshot, False, work, score)
    if tm.step == Step.DECLARE_ATTACKERS:
        outcome = C.plan_blocks(snapshot, tuple(declared), score).outcome
    else:
        blocked = cm.combat_state.blocked_attackers | {b.blocking_attacker_id for b in cm.combat_state.blockers}
        blocks = tuple((b.blocker_id, b.blocking_attacker_id) for b in cm.combat_state.blockers
                       if b.blocker_id in snapshot.by_id and b.blocking_attacker_id in snapshot.by_id)
        standing = {a for _, a in blocks}
        declared = [(a, t) for a, t in declared if a in standing or a not in blocked
                    or "trample" in snapshot.by_id[a].keywords]
        if tm.step == Step.FIRST_STRIKE_DAMAGE:
            snapshot = replace(snapshot, units=tuple(
                replace(u, power=0) if "first_strike" in u.keywords else u for u in snapshot.units))
        outcome = C.resolve(snapshot, tuple(declared), blocks)
    return _after(snapshot, tuple(declared), outcome, score), None


def _solve(snapshot: Any, attack: bool, work: int, score: Score) -> tuple[float, Any]:
    from src.ai.mtg import combat as C

    if not attack:
        snapshot = replace(snapshot, units=tuple(replace(u, can_attack=False) if u.can_attack else u for u in snapshot.units))
    plan = _planned(snapshot, work, score)
    return plan.value + _press(snapshot, plan.outcome, plan.crack_back and plan.crack_back[-1]), plan


def _press(snapshot: Any, outcome: Any, back: Any) -> float:
    """What the same blows once more would do to both lives, by ``race``: a creature nobody stops goes on hitting."""
    share = K.get("race")
    if not share or outcome.lost or back is not None and back.lost:
        return 0.0
    before, after = dict(snapshot.life), dict(outcome.life)
    last = dict(back.life) if back is not None else after
    me, foe = snapshot.attacker, snapshot.defender
    dealt, taken = max(0, before[foe] - after[foe]), max(0, after[me] - last[me])
    return share * (life_value(last[foe]) - life_value(last[foe] - dealt) - life_value(last[me]) + life_value(last[me] - taken))


@lru_cache(maxsize=4096)
def _planned(snapshot: Any, work: int, score: Score) -> Any:
    from src.ai.mtg import combat as C

    return C.plan_attack(snapshot, score, work)


def _after(snapshot: Any, attacks: tuple, outcome: Any, score: Score) -> float:
    from src.ai.mtg import combat as C

    value = score(outcome, snapshot.attacker)
    if outcome.lost:
        return value
    back = C._crack_back(C._next_turn(snapshot, attacks, outcome), score, None, value, None)
    return (back[0] if back is not None else value) + _press(snapshot, outcome, back and back[-1])


# ---------------------------------------------------------------------------
# The whole position
# ---------------------------------------------------------------------------

def value(game: Any, eye: Eye, work: int = 400, score: Score = SCORE) -> float:
    if game.is_game_over():
        winner = game.get_winner()
        return 0.0 if winner is None else 2 * WIN if winner == eye.seat else -2 * WIN
    with steady(game.state):
        return _worth(game, eye, work, score)


def _worth(game: Any, eye: Eye, work: int, score: Score) -> float:
    state, seat = game.state, eye.seat
    foe = next(p for p in state.players if p != seat)
    standing = _standing(game, seat)
    own = game.turn_manager.active_player == seat
    fought, _plan = fight(game, work, burns(game, eye, score))
    total = fought if own else -fought
    total += K.get("stand", 1.0) * (standing[seat] - standing[foe])
    lands, makers = standing["lands"], standing["makers"]
    total += K.get("hand", 1.0) * _held(game, eye, lands[seat], standing["bodies"][seat], makers) - K.get("foehand", 1.0) * UNSEEN * sum(CROWDED[:len(state.zones[f"hand_{foe}"].objects)])
    total += K.get("colour", 2.2) * sum(share * min(1.0, makers[seat, c] / 2) for c, share in eye.colours.items())
    if own or K.get("later") and game.turn_manager.step != Step.END_STEP:
        total += open_mana(game, eye)
    return total

