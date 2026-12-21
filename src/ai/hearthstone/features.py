"""Hearthstone's evaluation and its threat term (PLAN §1.5, §1.7; ``docs/draft-door/games/hearthstone.md`` §4).

Every number is read once per call into a ``Snap`` of the position from the scoring seat's side; the features
are differences, the seat's minus the opponent's, unless named otherwise, and the score is their weighted sum
(``weights.json``, which says why each weight is what it is).

    health        hp(the seat's life + armor) - hp(the opponent's), hp(x) = 10 sqrt(x): about 0.9 a point at
                  30, 2.5 a point at 4, so a point of health is worth more the nearer a hero is to 0
    board_attack  the minions' current Attack
    board_health  the minions' current Health (after damage)
    minions       how many minions
    taunt         the current Health of the minions with Taunt
    divine_shield the Attack of the minions with Divine Shield
    windfury      the Attack of the minions with Windfury
    stealth       how many minions with Stealth
    deathrattle   how many minions with a Deathrattle (a silenced one has none)
    engines       how many minions of ``ENGINES``: measured to change the minions beside them, what the other
                  cards do, or themselves as the other cards act (Knife Juggler, Flametongue Totem, Mana Wyrm,
                  Northshire Cleric), so worth more than their stats while they live
    hand          cards in hand
    weapon        weapon Attack times Durability
    race          the opponent's clock minus the seat's, in turns, each from -5 to 5: a side's clock is the
                  turns its board and weapon need to kill the other hero at today's damage (10 for none)
    fatigue       the opponent's next fatigue damage minus the seat's, for a side whose library is empty
    unspent       the seat's mana left unspent once its turn has ended (0 while it may still spend it)
    overload      the seat's mana that Overload locks for its next turn
    secrets       the opponent's Secrets in play
    held_removal  the seat's hard removal in hand (``hints.json``: ``hold``) while the opponent's list still
                  holds a big minion it has not shown (printed Attack + Health at least ``BIG_MINION``): the
                  value of keeping it, which a removal spent on a smaller target loses

``threat(game, seat)`` is the opponent's best next turn as a loss to the seat: the damage it can deal to the
seat's hero (its minions' Attack past the seat's Taunt Health, its weapon, its Hero Power's damage, and the
burn of the cards in its hand, as many as its next turn's mana pays for, most damage per mana first) scored as
``THREAT_WEIGHT`` times the health it costs, or ``LETHAL_THREAT`` when it kills. The hand read is the world's:
the planner scores only dealt worlds, whose opposing hand is dealt from what the seat cannot see. A card's burn
is measured, not read from its text (``face_damage``): the card played at the enemy hero in an empty position
(a minion with Charge then attacks), the damage the enemy hero took.
"""
from __future__ import annotations

import copy
import functools
import json
import math
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable, Optional

from src.ai.core.evaluate import LinearEval
from src.ai.core.fork import fork
from src.ai.hearthstone.port import PORT, deck_of, opponent, served
from src.engine.hearthstone_cost import effective_cost
from src.engine.queries import get_power, get_toughness, has_ability
from src.engine.types import CardType, ZoneType

# Written by ``python3 -m tests.ai.hearthstone.chance_census`` (the measurement is the source; ``test_chance.py``).
ENGINES: frozenset[str] = frozenset({
    'Abyssal Lurker',
    'Armorsmith',
    'Auchenai Soulpriest',
    'Azure Drake',
    'Blizzard Golem',
    'Dire Wolf Alpha',
    'Eisen, Wall of the Past',
    'Ember Channeler',
    'Flametongue Totem',
    'Frost Wisp',
    'Frothing Berserker',
    'Glacial Hourglass',
    'Glacial Sentinel',
    "Glaciel's Avatar",
    'Ignis Ascendant',
    'Kindling Imp',
    'Knife Juggler',
    'Kobold Geomancer',
    'Loot Hoarder',
    'Macht, Golden General',
    'Mana Wyrm',
    'Molten Overseer',
    'Northshire Cleric',
    'Pyroclasm Adept',
    'Pyroclasm Drake',
    'Rift Behemoth',
    'Rift Berserker',
    'Rift Colossus',
    'Rift Firehound',
    'Rift Spark Elemental',
    'Rift Walker',
    'Rift Watcher',
    'Riftborn Phoenix',
    "Sorcerer's Apprentice",
    'Storm Acolyte',
    'Storm Herald',
    'Stormrift Apex Dragon',
    'Stormrift Phoenix',
    'Stormwind Champion',
    'Sylvanas Windrunner',
    'Timber Wolf',
    'Void Anchor',
    'Void Matrix',
    'Void Seer',
    'Void Sprite',
    'Voidcrystal Golem',
    'Voidfrost Dragon',
    'Volatilerift Mage',
})

WEIGHTS = Path(__file__).with_name("weights.json")
HINTS = Path(__file__).with_name("hints.json")
BIG_MINION = 10
THREAT_WEIGHT = 0.5
LETHAL_THREAT = 300.0
CLOCK_CAP = 10
RACE_CAP = 5


def hp(x: float) -> float:
    return 10.0 * math.sqrt(max(x, 0.0))


@functools.lru_cache(maxsize=1)
def held_cards() -> frozenset[str]:
    """The cards ``hints.json`` says to hold."""
    return frozenset(name for name, hint in json.loads(HINTS.read_text())["cards"].items()
                     if hint.get("timing") == "hold")


@dataclass
class Side:
    """One side's numbers."""

    ehp: int = 0
    attack: int = 0
    health: int = 0
    minions: int = 0
    taunt: int = 0
    shield: int = 0
    windfury: int = 0
    stealth: int = 0
    deathrattle: int = 0
    engines: int = 0
    ready: int = 0             # the Attack of minions not frozen: next turn's damage from the board
    hand: int = 0
    weapon: int = 0
    weapon_attack: int = 0
    fatigue: int = 0           # next fatigue damage while the library is empty
    secrets: int = 0
    names: list = field(default_factory=list)  # hand card ids, for the threat


def _side(game: Any, pid: str) -> Side:
    state = game.state
    player = state.players[pid]
    s = Side(ehp=player.life + player.armor, hand=len(state.zones[f"hand_{pid}"].objects))
    s.weapon_attack = player.weapon_attack if player.weapon_durability > 0 else 0
    s.weapon = player.weapon_attack * player.weapon_durability
    if not state.zones[f"library_{pid}"].objects:
        s.fatigue = player.fatigue_damage + 1
    for oid in state.zones["battlefield"].objects:
        obj = state.objects.get(oid)
        if obj is None or obj.controller != pid:
            continue
        types = obj.characteristics.types
        if CardType.SECRET in types:
            s.secrets += 1
            continue
        if CardType.MINION not in types:
            continue
        attack = max(0, get_power(obj, state) or 0)
        health = max(0, (get_toughness(obj, state) or 0) - obj.state.damage)
        s.minions += 1
        s.attack += attack
        s.health += health
        if has_ability(obj, "taunt", state):
            s.taunt += health
        if obj.state.divine_shield:
            s.shield += attack
        if obj.state.windfury:
            s.windfury += attack
        if obj.state.stealth:
            s.stealth += 1
        if "deathrattle" in str(obj.card_def.text if obj.card_def else "").lower():
            s.deathrattle += 1
        if obj.name in ENGINES and obj.card_def is not None and obj.card_def.text:
            s.engines += 1
        if not obj.state.frozen and not has_ability(obj, "cant_attack", state):
            s.ready += attack * (2 if obj.state.windfury else 1)
    s.names = list(state.zones[f"hand_{pid}"].objects)
    return s


@dataclass
class Snap:
    me: Side
    them: Side
    my_turn_over: bool
    unspent: int
    overload: int
    held: int
    big_left: bool


def _big_minions_unseen(game: Any, opp: str) -> bool:
    """Whether the opponent's served list holds a big minion (``BIG_MINION``) it has not shown."""
    deck = deck_of(game, opp)
    if deck is None:
        return False
    state = game.state
    shown: dict[str, int] = {}
    for key in (f"graveyard_{opp}", "battlefield", "exile"):
        for oid in state.zones[key].objects:
            obj = state.objects.get(oid)
            if obj is not None and obj.owner == opp:
                shown[obj.name] = shown.get(obj.name, 0) + 1
    for card in deck.cards:
        ch = card.characteristics
        if CardType.MINION in ch.types and (ch.power or 0) + (ch.toughness or 0) >= BIG_MINION:
            if shown.get(card.name, 0) > 0:
                shown[card.name] -= 1
            else:
                return True
    return False


def snapshot(game: Any, seat: str) -> Snap:
    state = game.state
    opp = opponent(game, seat)
    me, them = _side(game, seat), _side(game, opp)
    player = state.players[seat]
    over = state.active_player != seat
    held = sum(1 for oid in state.zones[f"hand_{seat}"].objects
               if oid in state.objects and state.objects[oid].name in held_cards())
    return Snap(me, them, over, player.mana_crystals_available if over else 0, player.overloaded_mana, held,
                held > 0 and _big_minions_unseen(game, opp))


def _clock(ehp: int, damage: int) -> int:
    return CLOCK_CAP if damage <= 0 else min(CLOCK_CAP, math.ceil(max(ehp, 1) / damage))


def values(s: Snap) -> dict[str, float]:
    me, them = s.me, s.them
    race = _clock(me.ehp, them.ready + them.weapon_attack) - _clock(them.ehp, me.ready + me.weapon_attack)
    return {
        "health": hp(me.ehp) - hp(them.ehp),
        "board_attack": me.attack - them.attack,
        "board_health": me.health - them.health,
        "minions": me.minions - them.minions,
        "taunt": me.taunt - them.taunt,
        "divine_shield": me.shield - them.shield,
        "windfury": me.windfury - them.windfury,
        "stealth": me.stealth - them.stealth,
        "deathrattle": me.deathrattle - them.deathrattle,
        "engines": me.engines - them.engines,
        "hand": min(me.hand, 10) - min(them.hand, 10),
        "weapon": me.weapon - them.weapon,
        "race": max(-RACE_CAP, min(RACE_CAP, race)),
        "fatigue": them.fatigue - me.fatigue,
        "unspent": s.unspent,
        "overload": s.overload,
        "secrets": them.secrets,
        "held_removal": s.held if s.big_left else 0,
    }


def _feature(name: str) -> Callable[[Any, str], float]:
    return lambda game, seat: values(snapshot(game, seat))[name]


FEATURE_NAMES = tuple(values(Snap(Side(), Side(), False, 0, 0, 0, False)))
FEATURES = {name: _feature(name) for name in FEATURE_NAMES}


# ---------------------------------------------------------------------------
# Burn, measured
# ---------------------------------------------------------------------------

@functools.lru_cache(maxsize=None)
def _empty_position(label: str) -> tuple[Any, str]:
    """``label``'s seat at its own turn of a seeded deal, both boards empty, 10 mana and 9 of each shard."""
    from src.ai.hearthstone.registry import deal, partner

    game = deal(1, label, partner(label))
    PORT.start(game)
    seat = list(game.state.players)[0]
    if PORT.decision(game).seat != seat:
        PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if a.kind == "end_turn"))
    state = game.state
    for oid in list(state.zones["battlefield"].objects):
        if CardType.HERO not in state.objects[oid].characteristics.types:
            state.zones["battlefield"].objects.remove(oid)
            state.zones[f"graveyard_{state.objects[oid].owner}"].objects.append(oid)
            state.objects[oid].zone = ZoneType.GRAVEYARD
    player = state.players[seat]
    player.mana_crystals = player.mana_crystals_available = 10
    if getattr(player, "variant_resources", None):
        player.variant_resources = {kind: 9 for kind in player.variant_resources}
    return game, seat


@functools.lru_cache(maxsize=1)
def _homes() -> dict[str, tuple[str, Any]]:
    """Each served card's and Hero Power's name: the first served deck that holds it, and its definition."""
    homes: dict[str, tuple[str, Any]] = {}
    for label, deck in served().items():
        homes.setdefault(deck.power.name, (label, deck.power))
        for card in deck.cards:
            homes.setdefault(card.name, (label, card))
    return homes


@functools.lru_cache(maxsize=None)
def face_damage(name: str) -> int:
    """The damage card ``name`` (or Hero Power) deals the enemy hero in one play (module docstring); 0 for a card
    no served deck holds."""
    home = _homes().get(name)
    if home is None:
        return 0
    label, card = home
    base, seat = _empty_position(label)
    game = fork(base)
    state = game.state
    enemy = state.players[opponent(game, seat)]
    if CardType.HERO_POWER in card.characteristics.types:
        source = state.players[seat].hero_power_id
        kind = "hero_power"
    else:
        source = game.create_object(card.name, seat, ZoneType.HAND,
                                    characteristics=copy.deepcopy(card.characteristics), card_def=card).id
        kind = "play_card"
    best = 0
    d = PORT.decision(game)
    for action in PORT.legal(game, d):
        if action.disabled_reason or action.kind != kind or action.source != source:
            continue
        if action.targets not in ((), (enemy.hero_id,)):
            continue
        world = fork(game)
        foe = world.state.players[enemy.id]
        before = foe.life + foe.armor
        if not PORT.apply(world, action).ok:
            continue
        hit = next((a for a in PORT.legal(world, d) if a.kind == "attack" and a.source == source
                    and a.targets == (enemy.hero_id,) and a.disabled_reason is None), None)
        if hit is not None:
            PORT.apply(world, hit)
        best = max(best, before - (foe.life + foe.armor))
    return best


def _reach(game: Any, opp: str, them: Side, their_turn: bool) -> int:
    """The burn the opponent's hand and Hero Power deal next turn with its mana (module docstring)."""
    state = game.state
    player = state.players[opp]
    mana = player.mana_crystals_available if their_turn else min(10, player.mana_crystals + 1)
    burns = []
    for oid in them.names:
        obj = state.objects.get(oid)
        if obj is None:
            continue
        damage = face_damage(obj.name)
        if damage > 0:
            burns.append((damage, effective_cost(obj, opp, state)))
    power = state.objects.get(player.hero_power_id) if player.hero_power_id else None
    if power is not None and not (their_turn and player.hero_power_used):
        damage = face_damage(power.name)
        if damage > 0:
            burns.append((damage, effective_cost(power, opp, state)))
    total = 0
    for damage, cost in sorted(burns, key=lambda b: (-b[0] / max(b[1], 0.5), -b[0])):
        if cost <= mana:
            mana -= cost
            total += damage
    return total


class Evaluation:
    """``evaluate(game, seat)`` and ``threat(game, seat)`` over one set of weights (``weights.json``)."""

    def __init__(self, linear: LinearEval):
        self.linear = linear
        self.weights = dict(linear.weights)

    @classmethod
    def load(cls, path: Path = WEIGHTS, plan: str = "default") -> Evaluation:
        return cls(LinearEval.load(path, FEATURES, plan))

    def __call__(self, game: Any, seat: str) -> float:
        return score(values(snapshot(game, seat)), self.weights)

    def damage_next_turn(self, game: Any, seat: str, snap: Optional[Snap] = None) -> int:
        """The damage the opponent's next turn can deal the seat's hero (module docstring)."""
        s = snap or snapshot(game, seat)
        opp = opponent(game, seat)
        board = max(0, s.them.ready - s.me.taunt)
        return board + s.them.weapon_attack + _reach(game, opp, s.them, game.state.active_player == opp)

    def threat(self, game: Any, seat: str) -> float:
        s = snapshot(game, seat)
        damage = self.damage_next_turn(game, seat, s)
        if damage >= s.me.ehp:
            return LETHAL_THREAT
        return THREAT_WEIGHT * (hp(s.me.ehp) - hp(s.me.ehp - damage))


def score(v: dict[str, float], weights: dict[str, float]) -> float:
    return sum(weights[name] * value for name, value in v.items())
