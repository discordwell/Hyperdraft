"""
Card-builder factories for the SUBS set.

All five archetype files (wolfpack.py, silent_hunter.py, carrier.py,
deep_strike.py, neutral.py) import these so the card-shape contract
stays consistent across parallel agents.

The depths engine reads `mana_cost` as a `{1T,2S}`-format charge string
(parsed by `src.engine.depths.parse_charge_cost`). We reuse that field
rather than inventing a new `depths_cost` attribute.
"""

from __future__ import annotations

from typing import Any, Callable, Iterable, Optional

from src.engine.types import (
    CardDefinition,
    Characteristics,
    CardType,
    Event,
    EventType,
    GameObject,
    GameState,
    ZoneType,
    Interceptor,
    InterceptorAction,
    InterceptorPriority,
    InterceptorResult,
    new_id,
)
from src.cards.depths.keywords import CRUSH_DIVE
from src.engine.depths import DepthBand


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _attach(card: CardDefinition, **attrs) -> CardDefinition:
    """Bolt depths-specific attributes onto a CardDefinition. Skips Nones."""
    for key, value in attrs.items():
        if value is None:
            continue
        setattr(card, key, value)
    return card


def _abilities(keywords: Optional[Iterable[str]]) -> list[dict]:
    """Convert a list/set of keyword strings to the ability dict shape
    that `Characteristics.abilities` expects."""
    return [{"keyword": k} for k in (keywords or set())]


# ---------------------------------------------------------------------------
# Vessel
# ---------------------------------------------------------------------------

def make_vessel(
    name: str,
    *,
    power: int,
    hull: int,
    cost: Optional[str],                # e.g. "{2T,1S}" or None for tokens
    subtypes: Optional[Iterable[str]] = None,
    default_depth: DepthBand = DepthBand.SURFACE,
    keywords: Optional[Iterable[str]] = None,
    setup_interceptors=None,
    text: str = "",
    is_legendary: bool = False,
    is_flagship: bool = False,
    is_token: bool = False,
) -> CardDefinition:
    """A submarine / destroyer / drone / flagship Vessel.

    `keywords` accepts engine keywords (e.g. "haste") AND depths-specific
    keywords from the design doc: "silent_running", "homing", "reach",
    "bottom_crawler", "stealth", "defender". They're stored as ability
    dicts on Characteristics — interceptors and combat helpers read them
    via the standard `has_ability(obj, kw)` query.
    """
    subs: set[str] = set(subtypes or {"Submarine"})
    if is_legendary:
        subs.add("Legendary")
    if is_flagship:
        subs.add("Flagship")

    card = CardDefinition(
        name=name,
        mana_cost=cost,
        domain="SUBS",
        text=text,
        characteristics=Characteristics(
            types={CardType.DEPTHS_VESSEL},
            subtypes=subs,
            mana_cost=cost,
            power=power,
            toughness=hull,
            abilities=_abilities(keywords),
        ),
        setup_interceptors=setup_interceptors,
    )
    return _attach(
        card,
        depths_default_depth=default_depth,
        depths_is_flagship=is_flagship,
        depths_is_token=is_token,
        depths_keywords=set(keywords) if keywords else None,
    )


# ---------------------------------------------------------------------------
# Crew (equipment-style attachment)
# ---------------------------------------------------------------------------

def make_crew(
    name: str,
    *,
    cost: str,
    power_mod: int = 0,
    toughness_mod: int = 0,
    keywords_to_grant: Optional[Iterable[str]] = None,
    subtypes_to_add: Optional[Iterable[str]] = None,
    setup_interceptors=None,
    text: str = "",
) -> CardDefinition:
    """A Crew card — attaches to a Vessel and grants stat boosts / keywords.

    Crew use the existing `make_equipment_setup` helper from
    `src.cards.interceptor_helpers` if `setup_interceptors` is None and
    any of (power_mod / toughness_mod / keywords_to_grant /
    subtypes_to_add) are non-default.
    """
    if setup_interceptors is None and (
        power_mod or toughness_mod or keywords_to_grant or subtypes_to_add
    ):
        from src.cards.interceptor_helpers import make_equipment_setup
        setup_interceptors = make_equipment_setup(
            power_mod=power_mod,
            toughness_mod=toughness_mod,
            keywords=set(keywords_to_grant) if keywords_to_grant else None,
            subtypes_to_add=set(subtypes_to_add) if subtypes_to_add else None,
        )

    card = CardDefinition(
        name=name,
        mana_cost=cost,
        domain="SUBS",
        text=text,
        characteristics=Characteristics(
            types={CardType.DEPTHS_CREW},
            subtypes={"Crew"},
            mana_cost=cost,
        ),
        setup_interceptors=setup_interceptors,
    )
    return card


# ---------------------------------------------------------------------------
# Weapon (attached, often with activated abilities)
# ---------------------------------------------------------------------------

def make_weapon(
    name: str,
    *,
    cost: str,
    power_mod: int = 0,
    toughness_mod: int = 0,
    keywords_to_grant: Optional[Iterable[str]] = None,
    granted_activated_abilities: Optional[list[dict]] = None,
    charges: int = 0,
    setup_interceptors=None,
    text: str = "",
) -> CardDefinition:
    """A Weapon card — attaches to a Vessel.

    `granted_activated_abilities` is a list of dicts in the shape
    accepted by the existing `make_equipment_setup` helper. `charges` is
    the printed count; an ability that uses one calls
    `spend_weapon_charge`, and a Weapon at 0 charges sinks.
    """
    if setup_interceptors is None and (
        power_mod or toughness_mod or keywords_to_grant or granted_activated_abilities
    ):
        from src.cards.interceptor_helpers import make_equipment_setup
        setup_interceptors = make_equipment_setup(
            power_mod=power_mod,
            toughness_mod=toughness_mod,
            keywords=set(keywords_to_grant) if keywords_to_grant else None,
            granted_activated_abilities=granted_activated_abilities,
        )

    card = CardDefinition(
        name=name,
        mana_cost=cost,
        domain="SUBS",
        text=text,
        characteristics=Characteristics(
            types={CardType.DEPTHS_WEAPON},
            subtypes={"Weapon"},
            mana_cost=cost,
        ),
        setup_interceptors=setup_interceptors,
    )
    return _attach(
        card,
        depths_weapon_charges=charges if charges else None,
        depths_has_activated_ability=bool(granted_activated_abilities) or None,
    )


def spend_weapon_charge(host: GameObject, state: GameState, weapon_name: str) -> list[Event]:
    """Spend one charge of the ``weapon_name`` Weapon attached to ``host``.

    A granted ability runs with the host as its source, so the Weapon is found
    among the host's attachments by its card. The live count sits on the
    Weapon object, starting from the printed ``depths_weapon_charges``; at 0
    the Weapon sinks and the host stays.
    """
    for weapon_id in host.state.attachments:
        weapon = state.objects.get(weapon_id)
        if weapon is None or weapon.card_def is None or weapon.card_def.name != weapon_name:
            continue
        left = getattr(weapon.state, "depths_weapon_charges", weapon.card_def.depths_weapon_charges) - 1
        weapon.state.depths_weapon_charges = left
        if left > 0:
            return []
        return [Event(
            type=EventType.OBJECT_DESTROYED,
            payload={"object_id": weapon.id, "reason": "weapon_spent"},
            source=weapon.id,
            controller=weapon.controller,
        )]
    return []


# ---------------------------------------------------------------------------
# Mine (battlefield permanent at a depth band)
# ---------------------------------------------------------------------------

def make_mine(
    name: str,
    *,
    cost: str,
    damage: int,
    default_depth: DepthBand = DepthBand.PERISCOPE,
    detect_triggering_vessel: bool = False,
    text: str = "",
) -> CardDefinition:
    """A Mine — sits at `default_depth`, fires the system interceptor's
    DEPTHS_MINE_TRIGGER when an opposing Vessel enters that band.

    The system interceptor in `src.engine.depths` reads the
    `depths_mine_damage` attribute. `detect_triggering_vessel=True`
    causes the mine to detect the triggering vessel as a side-effect.
    """
    card = CardDefinition(
        name=name,
        mana_cost=cost,
        domain="SUBS",
        text=text,
        characteristics=Characteristics(
            types={CardType.DEPTHS_MINE},
            subtypes={"Mine"},
            mana_cost=cost,
        ),
    )
    return _attach(
        card,
        depths_mine_damage=damage,
        depths_default_depth=default_depth,
        depths_mine_detects=detect_triggering_vessel or None,
    )


# ---------------------------------------------------------------------------
# Action (one-shot spell)
# ---------------------------------------------------------------------------

def make_action(
    name: str,
    *,
    cost: str,
    text: str,
    cast_effect_fn: Optional[Callable] = None,
    target: Optional[dict] = None,
) -> CardDefinition:
    """An Action — sorcery-speed one-shot effect.

    `cast_effect_fn(obj, state) -> list[Event]` runs when the spell
    resolves. Reuses the engine's INSTANT card type so the existing
    cast pipeline routes it correctly.

    `target` is the card's `depths_target` when its text names a target:
    `{"side": "own" | "opp" | "any", "flagship": bool, "count": int}`, plus
    `"subtype"` and `"bands"` where the text restricts them (see
    `src.engine.depths.target_refusal`). The effect reads its targets with
    `card_targets`.
    """
    card = CardDefinition(
        name=name,
        mana_cost=cost,
        domain="SUBS",
        text=text,
        characteristics=Characteristics(
            types={CardType.INSTANT},   # reuses cast pipeline
            subtypes={"Action"},
            mana_cost=cost,
        ),
    )
    if cast_effect_fn is not None:
        card.cast_effect_fn = cast_effect_fn
    if target is not None:
        target = {"side": "any", "flagship": False, "count": 1, **target}
    return _attach(card, depths_target=target)


def card_targets(obj: GameObject, state: GameState, candidates: Iterable[GameObject]) -> list[GameObject]:
    """The Vessels a targeted Action acts on.

    The targets sent with its cast (``cast_spell`` checked them), else
    ``candidates``, the card's own pick best first, without a Flagship the
    card may not target, up to its count.
    """
    sent = [state.objects[t] for t in (getattr(obj.state, "chosen_targets", None) or []) if t in state.objects]
    if sent:
        return sent
    spec = getattr(obj.card_def, "depths_target", None) or {}
    picks = [v for v in candidates if spec.get("flagship") or "Flagship" not in v.characteristics.subtypes]
    return picks[:spec.get("count", 1)]


# ---------------------------------------------------------------------------
# Doctrine (persistent global enchantment)
# ---------------------------------------------------------------------------

def make_doctrine(
    name: str,
    *,
    cost: str,
    text: str,
    setup_interceptors=None,
) -> CardDefinition:
    """A Doctrine — persistent global enchantment.

    Reuses ENCHANTMENT card type so existing enchantment-cast and
    leaves-battlefield handling work. The `setup_interceptors` callable
    registers the persistent effect (lord boosts, end-step triggers,
    etc.) when the Doctrine ETBs.
    """
    card = CardDefinition(
        name=name,
        mana_cost=cost,
        domain="SUBS",
        text=text,
        characteristics=Characteristics(
            types={CardType.ENCHANTMENT},
            subtypes={"Doctrine"},
            mana_cost=cost,
        ),
        setup_interceptors=setup_interceptors,
    )
    return card


# ---------------------------------------------------------------------------
# Token-vessel helper (Drones from Carrier)
# ---------------------------------------------------------------------------

def make_drone_token(
    *,
    name: str = "Drone",
    power: int = 1,
    hull: int = 1,
    keywords: Optional[Iterable[str]] = None,
    default_depth: DepthBand = DepthBand.SURFACE,
) -> CardDefinition:
    """The CardDefinition used as a token template by Carrier cards
    (Escort Carrier, Drone Swarm, etc.). Cost None — tokens aren't
    cast from hand. `is_token=True` flags it for the engine."""
    return make_vessel(
        name=name,
        power=power,
        hull=hull,
        cost=None,
        subtypes={"Drone"},
        default_depth=default_depth,
        keywords=keywords,
        is_token=True,
    )


# ---------------------------------------------------------------------------
# Depths-aware phase triggers (replace the broken end_step / upkeep helpers)
# ---------------------------------------------------------------------------
# `make_end_step_trigger` / `make_upkeep_trigger` from interceptor_helpers.py
# filter on payload['phase'] == 'end_step' / 'upkeep'. The depths turn
# manager emits payload['phase'] == 'surface' (end phase) / 'dive' (begin
# phase). Cards using the standard helpers were silent dead text. These
# variants subscribe to the depths phase names.

def _make_depths_phase_trigger(
    source_obj: GameObject,
    effect_fn,
    *,
    phase_name: str,
    controller_only: bool = True,
) -> Interceptor:
    src_id = source_obj.id
    src_controller = source_obj.controller

    def _filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        if event.payload.get("phase") != phase_name:
            return False
        if controller_only and state.active_player != src_controller:
            return False
        src = state.objects.get(src_id)
        if src is None or src.zone != ZoneType.BATTLEFIELD:
            return False
        return True

    def _handler(event: Event, state: GameState) -> InterceptorResult:
        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=effect_fn(event, state) or [],
        )

    return Interceptor(
        id=new_id(),
        source=src_id,
        controller=src_controller,
        priority=InterceptorPriority.REACT,
        filter=_filter,
        handler=_handler,
        duration="while_on_battlefield",
    )


def fires_once_this_turn(obj: GameObject, state: GameState, per: str = "") -> bool:
    """True the first time it is asked for ``obj`` and ``per`` this turn, False after.

    The record, ``{per: turn number}``, is kept on the object's state, so a
    forked state carries it. ``per`` names what the limit counts, for example
    one entry per Vessel.
    """
    record = getattr(obj.state, "depths_fired_turn", None)
    if record is None:
        record = {}
        obj.state.depths_fired_turn = record
    if record.get(per) == state.turn_number:
        return False
    record[per] = state.turn_number
    return True


def make_crush_dive_trigger(obj: GameObject, effect_fn) -> Interceptor:
    """Crush-Dive: ``effect_fn(event, state)`` runs when ``obj`` dives or
    surfaces (SUBS.md §2), at most once each turn.

    The interceptor is tagged ``depths_mechanic = CRUSH_DIVE``, which the
    card-text test reads.
    """
    src_id = obj.id

    def _filter(event: Event, state: GameState) -> bool:
        if event.type not in (EventType.DEPTHS_DIVE, EventType.DEPTHS_SURFACE_VESSEL):
            return False
        if event.payload.get("object_id") != src_id:
            return False
        src = state.objects.get(src_id)
        return src is not None and src.zone == ZoneType.BATTLEFIELD

    def _handler(event: Event, state: GameState) -> InterceptorResult:
        if not fires_once_this_turn(state.objects[src_id], state, CRUSH_DIVE):
            return InterceptorResult(action=InterceptorAction.PASS)
        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=list(effect_fn(event, state) or []),
        )

    interceptor = Interceptor(
        id=new_id(),
        source=src_id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=_filter,
        handler=_handler,
        duration="while_on_battlefield",
    )
    interceptor.depths_mechanic = CRUSH_DIVE
    return interceptor


def make_depths_end_phase_trigger(source_obj, effect_fn, *, controller_only=True):
    """Run effect_fn at the start of the depths SURFACE phase (the end phase)."""
    return _make_depths_phase_trigger(
        source_obj, effect_fn, phase_name="surface", controller_only=controller_only,
    )


def make_depths_dive_phase_trigger(source_obj, effect_fn, *, controller_only=True):
    """Run effect_fn at the start of the depths DIVE phase (the begin phase)."""
    return _make_depths_phase_trigger(
        source_obj, effect_fn, phase_name="dive", controller_only=controller_only,
    )


__all__ = [
    "make_vessel",
    "make_crew",
    "make_weapon",
    "make_mine",
    "make_action",
    "card_targets",
    "make_doctrine",
    "make_drone_token",
    "fires_once_this_turn",
    "make_crush_dive_trigger",
    "make_depths_end_phase_trigger",
    "make_depths_dive_phase_trigger",
    "DepthBand",
]
