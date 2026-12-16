"""What a Hearthstone card or Hero Power asks the move for: a target, an option.

A card file declares a card's ``PlaySpec`` beside its definition (``declare``).
The one play rule (``hearthstone_play``) and the legal list read it through
``spec_of`` and ``legal_targets``; the card's own effect reads what the move
named through ``chosen`` (a Battlecry or a Hero Power) or its ``targets``
argument (a spell). Nothing here picks for the player.

The rules, held here once:

- A legal target is an object on the battlefield of the spec's kind (a minion,
  or a minion or hero when ``heroes``) and side, passing ``where``, and never
  the card itself. An enemy minion in Stealth is never a legal target; a
  friendly one is.
- A minion that "can't be targeted by spells or Hero Powers" (the ability
  ``elusive``: Faerie Dragon, Laughing Sister) is never a target of a spell or
  a Hero Power; a Battlecry may name it. Silence removes the ability.
- ``when`` (SI:7 Agent's Combo) gates the whole target: while it is false the
  card has no legal target.
- An option (Choose One) may carry its own target spec, which replaces the
  card's.

The play record: ``play_card`` and ``use_hero_power`` write what the move named
for the object being played (``playing``) before it moves or its event is
emitted, and remove it once it has resolved. It lives in ``state.turn_data``
under one key, keyed by object id, so a fork of the game carries it.
"""

from __future__ import annotations

from collections.abc import Callable, Iterator, Sequence
from contextlib import contextmanager
from dataclasses import dataclass
from typing import Literal, NamedTuple

from .queries import get_power, has_ability
from .types import CardType, Event, EventType, GameObject, GameState, ZoneType

Side = Literal["any", "friendly", "enemy"]
Test = Callable[[GameObject, GameState], bool]

_RECORD = "hs_play"


@dataclass(frozen=True)
class TargetSpec:
    side: Side = "any"
    heroes: bool = False         # "a character": a hero may be chosen
    where: Test | None = None    # read on the target: damaged, Attack 3 or less, a Beast ...
    when: Test | None = None     # read on the card: SI:7 Agent's Combo


@dataclass(frozen=True)
class Option:
    """One Choose One option, in printed order."""
    label: str                   # its words on the card
    target: TargetSpec | None = None


@dataclass(frozen=True)
class PlaySpec:
    target: TargetSpec | None = None
    options: tuple[Option, ...] = ()


class Play(NamedTuple):
    """What the move named for one object: its targets (ids) and its option."""
    targets: tuple[str, ...] = ()
    choice: int | None = None


_SPECS: dict[str, PlaySpec] = {}


def declare(card_def, spec: PlaySpec):
    """Give the card named ``card_def.name`` its spec; returns ``card_def``."""
    _SPECS[card_def.name] = spec
    return card_def


def spec_of(card: GameObject) -> PlaySpec | None:
    name = card.card_def.name if card.card_def else card.name
    return _SPECS.get(name)


def target_spec(card: GameObject, choice: int | None = None) -> TargetSpec | None:
    """The target spec the card takes with option ``choice`` (None for a card without options)."""
    spec = spec_of(card)
    if spec is None:
        return None
    if spec.options:
        if choice is None or not 0 <= choice < len(spec.options):
            return None
        return spec.options[choice].target
    return spec.target


def legal_targets(state: GameState, player_id: str, card: GameObject, choice: int | None = None) -> list[str]:
    """The ids ``card``, played by ``player_id`` with option ``choice``, may target now.

    Minions in board order, then heroes.
    """
    spec = target_spec(card, choice)
    if spec is None or (spec.when is not None and not spec.when(card, state)):
        return []
    battlefield = state.zones.get("battlefield")
    if battlefield is None:
        return []
    spell_or_power = bool(card.characteristics.types & {CardType.SPELL, CardType.HERO_POWER})
    minions, heroes = [], []
    for oid in battlefield.objects:
        obj = state.objects.get(oid)
        if obj is None or oid == card.id:
            continue
        types = obj.characteristics.types
        if CardType.MINION in types:
            if obj.controller != player_id and obj.state.stealth:
                continue
            bucket = minions
        elif CardType.HERO in types and spec.heroes:
            bucket = heroes
        else:
            continue
        friendly = obj.controller == player_id
        if (spec.side == "friendly" and not friendly) or (spec.side == "enemy" and friendly):
            continue
        if spec.where is not None and not spec.where(obj, state):
            continue
        # Last, as it is the dearest check: it reads every live query.
        if bucket is minions and spell_or_power and has_ability(obj, "elusive", state):
            continue
        bucket.append(oid)
    return minions + heroes


# --- What the move named ---------------------------------------------------------------

@contextmanager
def playing(state: GameState, object_id: str, targets: Sequence[str] = (), choice: int | None = None) -> Iterator[None]:
    """Hold the move's targets and option for ``object_id`` while it is played."""
    record = state.turn_data.setdefault(_RECORD, {})
    record[object_id] = Play(tuple(targets), choice)
    try:
        yield
    finally:
        record.pop(object_id, None)
        if not record:
            state.turn_data.pop(_RECORD, None)


def chosen(obj: GameObject, state: GameState) -> Play:
    """What the move named for ``obj``: no targets and no option when nothing is being played."""
    return state.turn_data.get(_RECORD, {}).get(obj.id, Play())


def target_in_play(targets: Sequence[str], state: GameState) -> GameObject | None:
    """The first named target, while it is still on the battlefield."""
    for target_id in targets:
        obj = state.objects.get(target_id)
        if obj is not None and obj.zone == ZoneType.BATTLEFIELD:
            return obj
    return None


def heal_event(target: GameObject, amount: int, source_id: str) -> Event:
    """Restore ``amount`` Health to a chosen character: a hero through its player."""
    if CardType.HERO in target.characteristics.types:
        payload = {"player": target.owner, "amount": amount}
    else:
        payload = {"object_id": target.id, "amount": amount}
    return Event(type=EventType.LIFE_CHANGE, payload=payload, source=source_id)


# --- Filters a spec's ``where`` and ``when`` use ----------------------------------------

def damaged(obj: GameObject, state: GameState) -> bool:
    return obj.state.damage > 0


def undamaged(obj: GameObject, state: GameState) -> bool:
    return obj.state.damage == 0


def with_subtype(*subtypes: str) -> Test:
    wanted = set(subtypes)
    return lambda obj, state: bool(obj.characteristics.subtypes & wanted)


def attack_at_most(n: int) -> Test:
    return lambda obj, state: (get_power(obj, state) or 0) <= n


def attack_at_least(n: int) -> Test:
    return lambda obj, state: (get_power(obj, state) or 0) >= n


def combo(card: GameObject, state: GameState) -> bool:
    """A card was played before this one this turn."""
    player = state.players.get(card.controller or card.owner)
    return bool(player and player.cards_played_this_turn > 0)
