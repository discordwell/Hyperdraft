"""
Hyperdraft Query System

Continuous effects don't modify state directly.
Instead, they register QUERY interceptors that modify how state is READ.

When you ask "what's this creature's power?", the query runs through
all relevant interceptors to compute the final value.
"""

import re
from functools import lru_cache
from typing import Optional

from . import faults
from .face_down import is_face_down
from .steady import answers, kept
from .types import (
    GameState, GameObject, Interceptor, InterceptorAction, InterceptorPriority, InterceptorResult,
    CardType, Color, Event, EventType, ZoneType,
)


def interceptor_is_live(
    interceptor: Interceptor,
    state: GameState,
    subject_id: Optional[str] = None,
) -> bool:
    """Whether ``interceptor`` applies now: the one rule the pipeline, the
    queries and the cost queries share.

    A card's interceptors are registered when the card is created, in every
    zone (``Game.create_object``), and gated here when they are read.

    - A duration other than ``while_on_battlefield`` (``forever``,
      ``end_of_turn``, ``until_leaves``, ``permanent``...) is live wherever its
      card is. A card that must act from another zone declares it this way.
    - No duration, or ``while_on_battlefield``: live while its card is on the
      battlefield, or when the read is about the card itself (``subject_id``),
      so a card's rule about itself ("this costs 1 less", a power that counts
      something) holds in every zone.
    """
    duration = getattr(interceptor, 'duration', None) or 'while_on_battlefield'
    if duration != 'while_on_battlefield':
        return True
    if subject_id is not None and interceptor.source == subject_id:
        return True
    source = state.objects.get(interceptor.source)
    return bool(source and source.zone == ZoneType.BATTLEFIELD)


def live_queries(state: GameState, subject_id: Optional[str]) -> list[Interceptor]:
    """The QUERY interceptors that apply to a read about ``subject_id``, by timestamp."""
    queries = state.interceptors.of(InterceptorPriority.QUERY)
    if not queries:
        return queries
    known = answers(state)
    if known is None:
        return [i for i in queries if interceptor_is_live(i, state, subject_id)]
    by_subject = known.get("live queries")
    if by_subject is None:
        live, asleep = [], set()
        for i in queries:
            if interceptor_is_live(i, state):
                live.append(i)
            else:
                asleep.add(i.source)
        by_subject = known["live queries"] = dict.fromkeys(asleep)
        by_subject["others"] = live
    if subject_id not in by_subject:
        return by_subject["others"]
    if by_subject[subject_id] is None:  # a card off the battlefield also answers for itself
        by_subject[subject_id] = [i for i in queries if interceptor_is_live(i, state, subject_id)]
    return by_subject[subject_id]


def get_power(obj: GameObject, state: GameState) -> int:
    """Get computed power of a creature, applying all continuous effects.

    Note: even objects whose printed power is None (artifacts, lands,
    enchantments that aren't creatures) still run through the QUERY_POWER
    interceptors so effects like "[X] becomes a 4/4 creature until end of
    turn" can override the base.
    """
    power = obj.characteristics.power if obj.characteristics.power is not None else 0
    power = _apply_queries('power', obj, state, power)

    # Apply temporary PT modifiers (from PT_MODIFICATION events)
    if hasattr(obj.state, 'pt_modifiers'):
        for mod in obj.state.pt_modifiers:
            power += mod.get('power', 0)

    # Apply counters last (always after other modifications)
    power += obj.state.counters.get('+1/+1', 0)
    power -= obj.state.counters.get('-1/-1', 0)

    return power


def get_toughness(obj: GameObject, state: GameState) -> int:
    """Get computed toughness of a creature, applying all continuous effects.

    Note: see get_power — non-creatures still run through the interceptors
    so becomes_creature-style effects can override the base.
    """
    toughness = obj.characteristics.toughness if obj.characteristics.toughness is not None else 0
    toughness = _apply_queries('toughness', obj, state, toughness)

    # Apply temporary PT modifiers (from PT_MODIFICATION events)
    if hasattr(obj.state, 'pt_modifiers'):
        for mod in obj.state.pt_modifiers:
            toughness += mod.get('toughness', 0)

    # Apply counters
    toughness += obj.state.counters.get('+1/+1', 0)
    toughness -= obj.state.counters.get('-1/-1', 0)

    return toughness


def get_types(obj: GameObject, state: GameState) -> set[CardType]:
    """Get computed types of an object."""
    return _apply_queries('types', obj, state, set(obj.characteristics.types))


def get_subtypes(obj: GameObject, state: GameState) -> set[str]:
    """Get computed subtypes of an object, applying continuous effects.

    Used by becomes_copy_of (and any future helper that needs to override
    an object's subtypes via a QUERY interceptor). Most card scripts still
    read ``obj.characteristics.subtypes`` directly — copy helpers therefore
    dual-write the underlying field on install so direct readers stay
    consistent.
    """
    return _apply_queries('subtypes', obj, state, set(obj.characteristics.subtypes))


def get_supertypes(obj: GameObject, state: GameState) -> set[str]:
    """Get computed supertypes (Legendary, Snow, World, Basic) of an object.

    Mirrors ``get_subtypes`` — most card scripts read
    ``obj.characteristics.supertypes`` directly, so copy helpers also
    dual-write the underlying field on install.
    """
    return _apply_queries('supertypes', obj, state, set(obj.characteristics.supertypes))


def get_colors(obj: GameObject, state: GameState) -> set[Color]:
    """Get computed colors of an object."""
    return _apply_queries('colors', obj, state, set(obj.characteristics.colors))


# The static keywords the engine applies by asking ``has_ability``, in the
# spelling its callers ask for. Keywords with a parameter (ward N, protection
# from X, landwalk) and triggered keywords (prowess) are left out: their
# effects need their own code.
PRINTED_KEYWORDS = frozenset({
    'flying', 'reach', 'trample', 'menace', 'deathtouch', 'lifelink',
    'vigilance', 'haste', 'defender', 'first_strike', 'double_strike',
    'hexproof', 'shroud', 'indestructible', 'flash',
})


# Keywords outside the table that a keyword line may list among the table's
# ("Menace, ward {2}, haste", "Prowess, haste", "Trample, firebending 4, haste").
_OTHER_KEYWORD_PART = re.compile(r'(prowess|changeling|ward\b|firebending \d|protection from )')


@lru_cache(maxsize=None)
def printed_keywords(text: Optional[str]) -> frozenset[str]:
    """The keywords of ``PRINTED_KEYWORDS`` that rules text prints as keywords.

    Real-set cards carry their keywords only in rules text. With reminder text
    in parentheses removed, each line is split on ``,``, ``;`` and ``.``; the
    keywords are the parts at the start of the line that are keywords, ignoring
    case. "Flying", "Vigilance, flying. Whenever ..." and "Haste. Temporal — ..."
    give their keywords. A keyword inside a sentence gives none: "Equipped
    creature has flying.", "Flying. Limit Break 10 — Sephiroth has haste,
    double strike, and indestructible as long as ..." gives only flying.
    """
    found = set()
    for line in (text or "").splitlines():
        for part in re.split(r'[,;.]', re.sub(r'\(.*?\)', '', line)):
            part = part.strip().lower()
            name = part.replace(' ', '_')
            if name in PRINTED_KEYWORDS:
                found.add(name)
            elif part and not _OTHER_KEYWORD_PART.match(part):
                break
    return frozenset(found)


def has_ability(obj: GameObject, ability_name: str, state: GameState) -> bool:
    """Check if object has a specific ability (keyword or other): a keyword
    ability, a keyword printed in its card's rules text (not while face down),
    a Hearthstone state flag, or a grant from a live QUERY interceptor."""
    # Legacy call shape: has_ability(obj, state, "taunt")
    if isinstance(ability_name, GameState) and isinstance(state, str):
        ability_name, state = state, ability_name
    if not isinstance(ability_name, str):
        return False
    canonical = ability_name.lower().replace("_", " ")
    aliases = {canonical, canonical.replace(" ", "_")}

    # Check base abilities
    for ability in obj.characteristics.abilities:
        names = {ability.get('name'), ability.get('keyword')}
        normalized = {
            value.lower().replace("_", " ")
            for value in names
            if isinstance(value, str)
        }
        normalized |= {value.replace(" ", "_") for value in normalized}
        if aliases & normalized:
            return True

    card_def = getattr(obj, 'card_def', None)
    if card_def is not None and not is_face_down(obj):
        printed = aliases & printed_keywords(getattr(card_def, 'text', None))
        if printed and aliases & _granted_after_queries(obj, state, printed):
            return True

    # Check Hearthstone state flags (keywords can be set directly on state)
    hs_state_keywords = {
        'divine_shield': bool(getattr(obj.state, 'divine_shield', False)),
        'stealth': bool(getattr(obj.state, 'stealth', False)),
        'windfury': bool(getattr(obj.state, 'windfury', False)),
    }
    for alias in aliases:
        if hs_state_keywords.get(alias, False):
            return True

    # Check granted abilities via QUERY interceptors
    for interceptor in _live_queries('abilities', obj, state):
        result = _answer(interceptor, _make_query_event('abilities', obj, []), state)
        if result.transformed_event:
            granted = result.transformed_event.payload.get('granted', [])
            granted_aliases = {
                value.lower().replace("_", " ")
                for value in granted
                if isinstance(value, str)
            }
            granted_aliases |= {value.replace(" ", "_") for value in granted_aliases}
            if aliases & granted_aliases:
                return True

    return False


def is_creature(obj: GameObject, state: GameState) -> bool:
    """Check if object is currently a creature-like combat unit."""
    types = get_types(obj, state)
    return (
        CardType.CREATURE in types
        or CardType.MINION in types
        or CardType.MC_MOB in types
    )


SEALED = 'sealed'           # what ``make_keyword_grant`` gives a permanent whose activated abilities can't be activated


def is_sealed(obj: GameObject, state: GameState) -> bool:
    """Whether a rule on the battlefield says that this permanent's activated abilities, mana abilities among them,
    can't be activated (Clarion Conqueror)."""
    return any(True for i in _live_queries('abilities', obj, state)) and has_ability(obj, SEALED, state)


# =============================================================================
# Helper functions
# =============================================================================

_QUERY_EVENT_TYPES = {
    'power': EventType.QUERY_POWER,
    'toughness': EventType.QUERY_TOUGHNESS,
    'types': EventType.QUERY_TYPES,
    'subtypes': EventType.QUERY_SUBTYPES,
    'supertypes': EventType.QUERY_SUPERTYPES,
    'colors': EventType.QUERY_COLORS,
    'abilities': EventType.QUERY_ABILITIES,
}


def _make_query_event(query_type: str, obj: GameObject, current_value) -> Event:
    """Create a pseudo-event for query interceptors."""
    return Event(
        type=_QUERY_EVENT_TYPES.get(query_type, EventType.QUERY_POWER),
        payload={
            'object_id': obj.id,
            'value': current_value,
        }
    )


def _live_queries(query_type: str, obj: GameObject, state: GameState) -> list[Interceptor]:
    """The live QUERY interceptors that answer ``query_type`` for ``obj``, by timestamp."""
    return kept(state, (query_type, obj.id), _answering, query_type, obj, state)


def _answering(query_type: str, obj: GameObject, state: GameState) -> list[Interceptor]:
    live = live_queries(state, obj.id)
    if not live:
        return live
    probe = Event(type=_QUERY_EVENT_TYPES[query_type], payload={'object_id': obj.id})
    return [i for i in live if accepts(i, probe, state)]


def _answer(interceptor: Interceptor, event: Event, state: GameState) -> InterceptorResult:
    """What a query interceptor makes of ``event``; nothing when its card's code trips."""
    try:
        return interceptor.handler(event, state)
    except Exception:
        faults.tripped(state, interceptor.source, "ability")
        return _NO_ANSWER


_NO_ANSWER = InterceptorResult(InterceptorAction.PASS)


def _apply_queries(query_type: str, obj: GameObject, state: GameState, value):
    """Run ``value`` through each live query interceptor for ``obj`` in turn."""
    for interceptor in _live_queries(query_type, obj, state):
        result = _answer(interceptor, _make_query_event(query_type, obj, value), state)
        if result.transformed_event:
            value = result.transformed_event.payload.get('value', value)
    return value


def _granted_after_queries(obj: GameObject, state: GameState, printed) -> set[str]:
    """``printed`` keywords run through the live abilities queries for ``obj``
    as their starting ``granted`` list. A query that replaces the list ("loses
    all abilities", ``make_type_overwrite_aura``) takes them away; one that adds
    to it (``make_keyword_grant``) keeps them."""
    granted = list(printed)
    for interceptor in _live_queries('abilities', obj, state):
        event = _make_query_event('abilities', obj, [])
        event.payload['granted'] = list(granted)
        result = _answer(interceptor, event, state)
        if result.transformed_event:
            granted = result.transformed_event.payload.get('granted', granted)
    names = {value.lower().replace("_", " ") for value in granted if isinstance(value, str)}
    return names | {value.replace(" ", "_") for value in names}


def accepts(interceptor: Interceptor, event: Event, state: GameState) -> bool:
    try:
        return bool(interceptor.filter(event, state))
    except Exception:
        faults.tripped(state, interceptor.source, "ability")
        return False


def _is_abilities_query(interceptor: Interceptor, obj: GameObject, state: GameState) -> bool:
    """Check if interceptor is an abilities query for this object."""
    return accepts(interceptor, Event(type=EventType.QUERY_ABILITIES, payload={'object_id': obj.id}), state)
