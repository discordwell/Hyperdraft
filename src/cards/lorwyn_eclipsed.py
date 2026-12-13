"""
Lorwyn_Eclipsed (ECL) Card Implementations

Real card data fetched from Scryfall API.
273 cards in set.
"""

from src.cards.card_factories import (
    make_artifact,
    make_artifact_creature,
    make_instant,
    make_land,
    make_planeswalker,
    make_sorcery,
)

from src.engine import (
    has_ability,
    Event, EventType,
    Interceptor, InterceptorPriority, InterceptorAction, InterceptorResult,
    GameObject, GameState, ZoneType, CardType, Color,
    Characteristics, ObjectState, CardDefinition,
    make_creature, make_enchantment,
    new_id, get_power, get_toughness
)
import re
from typing import Callable
from src.cards.interceptor_helpers import (
    make_etb_trigger, make_death_trigger, make_attack_trigger,
    make_static_pt_boost, make_keyword_grant, make_tap_trigger,
    make_upkeep_trigger, make_spell_cast_trigger, make_end_step_trigger,
    make_damage_trigger, make_life_gain_trigger,
    make_shockland_setup,
    other_creatures_you_control, other_creatures_with_subtype,
    creatures_you_control, creatures_with_subtype,
    create_modal_choice, create_target_choice,
    create_discard_choice,
    make_activated_ability,
    # Sweep 4: becomes-creature
    becomes_creature,
    # Cost reduction
    make_cost_reduction,
    # Cycling
    make_cycling_setup,
    # Modal resolve
    make_modal_resolve,
    ModeSpec,
    # Copy-token
    make_copy_token_event,
    # Type-overwrite auras (Lignify-style)
    make_type_overwrite_aura,
    # Conspire (W29)
    make_conspire_grant,
    # Phase 5b: normalize Target object / raw ID inputs from resolve fns
    normalize_target,
)

# Phase 5b cast-time target requirements
from src.engine.targeting import (
    target_creature, target_any, target_player, target_spell,
    TargetRequirement, TargetFilter, creature_filter, permanent_filter,
    card_in_graveyard_filter,
    # Phase 5b cross-target builders (callable spec entries)
    target_creature_different_controller,
)


# --- Spell helpers (MTG-6) ----------------------------------------------------

def _target_ids(targets) -> list[str]:
    """The ids chosen for a spell's targets (one list per requirement) or an
    activated ability's (already one flat list), in order, as one flat list."""
    flat = []
    for entry in targets or []:
        flat.extend(entry if isinstance(entry, (list, tuple)) else [entry])
    return [getattr(t, 'id', t) for t in flat if t is not None]


def _resolving(state: GameState, name: str):
    """The spell named ``name`` on the stack, topmost first."""
    stack = state.zones.get('stack')
    for oid in reversed(list(stack.objects if stack else [])):
        obj = state.objects.get(oid)
        if obj is not None and obj.name == name:
            return obj
    return None


def _on_battlefield(state: GameState, oid: str, card_type=None) -> bool:
    obj = state.objects.get(oid)
    return bool(obj and obj.zone == ZoneType.BATTLEFIELD
                and (card_type is None or card_type in obj.characteristics.types))


def _make_typecycling_setup(mana_cost: str, land_subtype):
    """Local helper: typecycling activated ability registered via setup_in_hand.

    Cost: ``{mana}, Discard this card``. Effect emits a SEARCH_LIBRARY event
    for a basic land (with optional subtype). The SEARCH_LIBRARY handler is
    an engine gap, but the discard cost + activation registration still wire.
    """
    cost_text = f"{mana_cost}, Discard this card"

    def _effect(o: GameObject, state: GameState, targets) -> list[Event]:
        payload = {
            'player': o.controller,
            'card_type': 'basic_land',
            'destination': 'hand',
        }
        if land_subtype:
            payload['subtype'] = land_subtype
        return [Event(
            type=EventType.SEARCH_LIBRARY,
            payload=payload,
            source=o.id,
            controller=o.controller,
        )]

    def _setup(obj: GameObject, state: GameState) -> list[Interceptor]:
        make_activated_ability(
            obj,
            cost=cost_text,
            effect_fn=_effect,
            description=f"Typecycling {mana_cost}",
            sorcery_speed=False,
        )
        return []

    return _setup


# =============================================================================
# Vivid helper: count distinct colors among permanents the player controls.
# =============================================================================
def _vivid_color_count(controller: str, st: GameState) -> int:
    bf = st.zones.get('battlefield')
    if not bf:
        return 0
    seen = set()
    for oid in bf.objects:
        o = st.objects.get(oid)
        if not o or o.controller != controller:
            continue
        for col in (o.characteristics.colors or set()):
            seen.add(col)
            if len(seen) >= 5:
                return 5
    return len(seen)


# =============================================================================
# HELPER FUNCTIONS
# =============================================================================

# =============================================================================
# INTERCEPTOR SETUP FUNCTIONS
# =============================================================================

# --- WHITE CARDS ---

def changeling_wayfinder_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Search library for basic land (placeholder - search not fully implemented)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Full library search requires targeting system
    return [make_etb_trigger(obj, etb_effect)]


def rooftop_percher_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Exile cards from graveyards, gain 3 life."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 3},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def adept_watershaper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: Other tapped creatures you control have indestructible."""
    def tapped_creatures_filter(target: GameObject, state: GameState) -> bool:
        return (target.id != obj.id and
                target.controller == obj.controller and
                CardType.CREATURE in target.characteristics.types and
                target.zone == ZoneType.BATTLEFIELD and
                target.state.tapped)
    return [make_keyword_grant(obj, ['indestructible'], tapped_creatures_filter)]


def burdened_stoneback_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with two -1/-1 counters."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def champion_of_the_clachan_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: Other Kithkin you control get +1/+1."""
    return make_static_pt_boost(obj, 1, 1, other_creatures_with_subtype(obj, "Kithkin"))


def clachan_festival_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Create two 1/1 Kithkin tokens."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Kithkin Token',
                    'controller': obj.controller,
                    'power': 1, 'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Kithkin'],
                    'colors': [Color.GREEN, Color.WHITE]
                },
                source=obj.id
            ),
            Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Kithkin Token',
                    'controller': obj.controller,
                    'power': 1, 'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Kithkin'],
                    'colors': [Color.GREEN, Color.WHITE]
                },
                source=obj.id
            )
        ]
    return [make_etb_trigger(obj, etb_effect)]


def encumbered_reejerey_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with three -1/-1 counters. Tap trigger: Remove a counter."""
    interceptors = []

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 3},
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    def tap_effect(event: Event, state: GameState) -> list[Event]:
        if obj.state.counters.get('-1/-1', 0) > 0:
            return [Event(
                type=EventType.COUNTER_REMOVED,
                payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 1},
                source=obj.id
            )]
        return []
    interceptors.append(make_tap_trigger(obj, tap_effect))

    return interceptors


def flock_impostor_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Return up to one other creature to hand (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Requires targeting
    return [make_etb_trigger(obj, etb_effect)]


def gallant_fowlknight_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Creatures you control get +1/+0; Kithkin also gain first strike, until end of turn."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for perm in state.objects.values():
            if (perm.controller == obj.controller and
                    perm.zone == ZoneType.BATTLEFIELD and
                    CardType.CREATURE in perm.characteristics.types):
                events.append(Event(
                    type=EventType.PT_MODIFICATION,
                    payload={'object_id': perm.id, 'power_mod': 1, 'toughness_mod': 0,
                             'duration': 'end_of_turn'},
                    source=obj.id))
                if 'Kithkin' in perm.characteristics.subtypes:
                    events.append(Event(
                        type=EventType.GRANT_KEYWORD,
                        payload={'object_id': perm.id, 'keyword': 'first_strike',
                                 'duration': 'end_of_turn'},
                        source=obj.id))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def kinsbaile_aspirant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trigger: Whenever another creature enters, this gets +1/+1 until end of turn."""
    def other_creature_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering = state.objects.get(entering_id)
        if not entering:
            return False
        return (entering.controller == source.controller and
                CardType.CREATURE in entering.characteristics.types)

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={'object_id': obj.id, 'power_mod': 1, 'toughness_mod': 1,
                     'duration': 'end_of_turn'},
            source=obj.id
        )]
    return [make_etb_trigger(obj, effect_fn, other_creature_etb_filter)]


def kithkeeper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Create X Kithkin tokens where X = colors among your permanents."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        colors_count = 0
        colors_seen = set()
        for perm_id, perm in state.objects.items():
            if perm.controller == obj.controller and perm.zone == ZoneType.BATTLEFIELD:
                for color in perm.characteristics.colors:
                    colors_seen.add(color)
        colors_count = len(colors_seen)
        events = []
        for _ in range(colors_count):
            events.append(Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Kithkin Token',
                    'controller': obj.controller,
                    'power': 1, 'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Kithkin'],
                    'colors': [Color.GREEN, Color.WHITE]
                },
                source=obj.id
            ))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def liminal_hold_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Exile a nonland permanent (placeholder), gain 2 life."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def moonlit_lamenter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with a -1/-1 counter."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def reluctant_dounguard_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with two -1/-1 counters. Trigger: When another creature enters, remove a counter."""
    interceptors = []

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 2},
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    def other_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering = state.objects.get(entering_id)
        if not entering:
            return False
        return (entering.controller == source.controller and
                CardType.CREATURE in entering.characteristics.types and
                source.state.counters.get('-1/-1', 0) > 0)

    def remove_counter_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_REMOVED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 1},
            source=obj.id
        )]

    interceptors.append(make_etb_trigger(obj, remove_counter_effect, other_etb_filter))
    return interceptors


def shore_lurker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Surveil 1."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SURVEIL,
            payload={'player': obj.controller, 'count': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def slumbering_walker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with two -1/-1 counters."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def tributary_vaulter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Tap trigger: Another Merfolk gets +2/+0 until end of turn (placeholder)."""
    def tap_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting and duration tracking
    return [make_tap_trigger(obj, tap_effect)]


def wanderbrine_preacher_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Tap trigger: Gain 2 life."""
    def tap_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    return [make_tap_trigger(obj, tap_effect)]


# --- BLUE CARDS ---

def champions_of_the_shoal_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB and tap trigger: Tap a creature and stun it (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_etb_trigger(obj, etb_effect)]


def disruptor_of_currents_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Return a nonland permanent to hand (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_etb_trigger(obj, etb_effect)]


def flitterwing_nuisance_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with a -1/-1 counter."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def glamer_gifter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Target creature becomes 4/4 until end of turn (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []
    return [make_etb_trigger(obj, etb_effect)]


def glamermite_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Tap or untap a creature (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []
    return [make_etb_trigger(obj, etb_effect)]


def glen_elendra_guardian_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with a -1/-1 counter."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def kulrath_mystic_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Spell cast trigger: When you cast MV 4+, get +2/+0 and vigilance until end of turn."""
    def spell_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.PT_MODIFICATION,
                  payload={'object_id': obj.id, 'power_mod': 2, 'toughness_mod': 0,
                           'duration': 'end_of_turn'},
                  source=obj.id),
            Event(type=EventType.GRANT_KEYWORD,
                  payload={'object_id': obj.id, 'keyword': 'vigilance',
                           'duration': 'end_of_turn'},
                  source=obj.id),
        ]
    return [make_spell_cast_trigger(obj, spell_effect, mana_value_min=4)]


def loch_mare_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with three -1/-1 counters."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 3},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def pestered_wellguard_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Tap trigger: Create a 1/1 Faerie token with flying."""
    def tap_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Faerie Token',
                'controller': obj.controller,
                'power': 1, 'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Faerie'],
                'colors': [Color.BLUE, Color.BLACK],
                'keywords': ['flying']
            },
            source=obj.id
        )]
    return [make_tap_trigger(obj, tap_effect)]


def rimekin_recluse_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Return a creature to its owner's hand (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []
    return [make_etb_trigger(obj, etb_effect)]


def shinestriker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Draw cards equal to colors among your permanents."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        colors_seen = set()
        for perm_id, perm in state.objects.items():
            if perm.controller == obj.controller and perm.zone == ZoneType.BATTLEFIELD:
                for color in perm.characteristics.colors:
                    colors_seen.add(color)
        draw_count = len(colors_seen)
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': draw_count},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def silvergill_mentor_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Create a 1/1 Merfolk token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Merfolk Token',
                'controller': obj.controller,
                'power': 1, 'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Merfolk'],
                'colors': [Color.WHITE, Color.BLUE]
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def silvergill_peddler_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Tap trigger: Draw a card, then discard a card."""
    def tap_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id),
            Event(type=EventType.DISCARD, payload={'player': obj.controller, 'amount': 1}, source=obj.id)
        ]
    return [make_tap_trigger(obj, tap_effect)]


def summit_sentinel_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Death trigger: Draw a card."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


def tanufel_rimespeaker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Spell cast trigger: When you cast MV 4+, draw a card."""
    def spell_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_spell_cast_trigger(obj, spell_effect, mana_value_min=4)]


def unwelcome_sprite_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trigger: When you cast during opponent's turn, surveil 2."""
    def spell_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != source.controller:
            return False
        return state.active_player != source.controller

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SURVEIL,
            payload={'player': obj.controller, 'count': 2},
            source=obj.id
        )]
    return [make_spell_cast_trigger(obj, effect_fn, filter_fn=spell_filter)]


def wanderwine_distracter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Tap trigger: Target opponent's creature gets -3/-0 (placeholder)."""
    def tap_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_tap_trigger(obj, tap_effect)]


# --- BLACK CARDS ---

def bilevial_boggart_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Death trigger: Put a -1/-1 counter on target creature."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_death_trigger(obj, death_effect)]


def bitterbloom_bearer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Upkeep trigger: Lose 1 life, create a 1/1 Faerie token."""
    def upkeep_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.LIFE_CHANGE, payload={'player': obj.controller, 'amount': -1}, source=obj.id),
            Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Faerie Token',
                    'controller': obj.controller,
                    'power': 1, 'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Faerie'],
                    'colors': [Color.BLUE, Color.BLACK],
                    'keywords': ['flying']
                },
                source=obj.id
            )
        ]
    return [make_upkeep_trigger(obj, upkeep_effect)]


def creakwood_safewright_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with three -1/-1 counters. End step: May remove a counter if Elf in graveyard."""
    interceptors = []

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 3},
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        # Check if Elf in graveyard
        has_elf_in_gy = False
        for card_id, card in state.objects.items():
            if (card.zone == ZoneType.GRAVEYARD and
                card.owner == obj.controller and
                'Elf' in card.characteristics.subtypes):
                has_elf_in_gy = True
                break
        if has_elf_in_gy and obj.state.counters.get('-1/-1', 0) > 0:
            return [Event(
                type=EventType.COUNTER_REMOVED,
                payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 1},
                source=obj.id
            )]
        return []
    interceptors.append(make_end_step_trigger(obj, end_step_effect))

    return interceptors


def dawnhand_eulogist_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Mill 3, if Elf in graveyard, opponents lose 2 life and you gain 2."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = [Event(type=EventType.MILL, payload={'player': obj.controller, 'amount': 3}, source=obj.id)]
        # Check for Elf in graveyard (simplified - assumes milling already happened)
        has_elf = False
        for card_id, card in state.objects.items():
            if (card.zone == ZoneType.GRAVEYARD and
                card.owner == obj.controller and
                'Elf' in card.characteristics.subtypes):
                has_elf = True
                break
        if has_elf:
            for player_id in state.players.keys():
                if player_id != obj.controller:
                    events.append(Event(type=EventType.LIFE_CHANGE,
                                       payload={'player': player_id, 'amount': -2}, source=obj.id))
            events.append(Event(type=EventType.LIFE_CHANGE,
                               payload={'player': obj.controller, 'amount': 2}, source=obj.id))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def gnarlbark_elm_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with two -1/-1 counters."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def graveshifter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Return a creature card from graveyard to hand (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_etb_trigger(obj, etb_effect)]


def heirloom_auntie_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with two -1/-1 counters. Death trigger: Surveil 1, remove counter."""
    interceptors = []

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 2},
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    # When another creature dies
    def other_death_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_id = event.payload.get('object_id')
        if dying_id == source.id:
            return False
        dying = state.objects.get(dying_id)
        if not dying:
            return False
        return (dying.controller == source.controller and
                CardType.CREATURE in dying.characteristics.types)

    def death_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        if obj.state.counters.get('-1/-1', 0) > 0:
            events.append(Event(
                type=EventType.COUNTER_REMOVED,
                payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 1},
                source=obj.id
            ))
        return events

    interceptors.append(make_death_trigger(obj, death_effect, other_death_filter))
    return interceptors


def moonglove_extractor_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Attack trigger: Draw a card and lose 1 life."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id),
            Event(type=EventType.LIFE_CHANGE, payload={'player': obj.controller, 'amount': -1}, source=obj.id)
        ]
    return [make_attack_trigger(obj, attack_effect)]


def moonshadow_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with six -1/-1 counters."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 6},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def mudbutton_cursetosser_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Death trigger: Destroy target creature with power 2 or less (placeholder)."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_death_trigger(obj, death_effect)]


def nightmare_sower_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trigger: When you cast during opponent's turn, put -1/-1 counter on a creature."""
    def spell_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != source.controller:
            return False
        return state.active_player != source.controller

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_spell_cast_trigger(obj, effect_fn, filter_fn=spell_filter)]


def scarblade_scout_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Mill two cards."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.MILL, payload={'player': obj.controller, 'amount': 2}, source=obj.id)]
    return [make_etb_trigger(obj, etb_effect)]


def shimmercreep_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Opponents lose X life, you gain X life (X = colors among your permanents)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        colors_seen = set()
        for perm_id, perm in state.objects.items():
            if perm.controller == obj.controller and perm.zone == ZoneType.BATTLEFIELD:
                for color in perm.characteristics.colors:
                    colors_seen.add(color)
        x = len(colors_seen)
        events = []
        for player_id in state.players.keys():
            if player_id != obj.controller:
                events.append(Event(type=EventType.LIFE_CHANGE,
                                   payload={'player': player_id, 'amount': -x}, source=obj.id))
        events.append(Event(type=EventType.LIFE_CHANGE,
                           payload={'player': obj.controller, 'amount': x}, source=obj.id))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def twilight_diviner_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Surveil 2 (token-copy graveyard trigger remains an engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SURVEIL,
            payload={'player': obj.controller, 'count': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


# --- RED CARDS ---

def boldwyr_aggressor_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: Other Giants have double strike."""
    return [make_keyword_grant(obj, ['double_strike'], other_creatures_with_subtype(obj, "Giant"))]


def boneclub_berserker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: Gets +2/+0 for each other Goblin you control."""
    def count_goblins(state: GameState) -> int:
        count = 0
        for perm_id, perm in state.objects.items():
            if (perm.id != obj.id and
                perm.controller == obj.controller and
                perm.zone == ZoneType.BATTLEFIELD and
                'Goblin' in perm.characteristics.subtypes):
                count += 1
        return count

    def power_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_POWER:
            return False
        return event.payload.get('object_id') == obj.id

    def power_handler(event: Event, state: GameState) -> InterceptorResult:
        current = event.payload.get('value', 0)
        bonus = count_goblins(state) * 2
        new_event = event.copy()
        new_event.payload['value'] = current + bonus
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=new_event
        )

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.QUERY,
        filter=power_filter,
        handler=power_handler,
        duration='while_on_battlefield'
    )]


def brambleback_brute_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with two -1/-1 counters."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def elder_auntie_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Create a 1/1 Goblin token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Goblin Token',
                'controller': obj.controller,
                'power': 1, 'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Goblin'],
                'colors': [Color.BLACK, Color.RED]
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def enraged_flamecaster_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Spell cast trigger: When you cast MV 4+, deal 2 damage to each opponent."""
    def spell_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for player_id in state.players.keys():
            if player_id != obj.controller:
                events.append(Event(
                    type=EventType.DAMAGE,
                    payload={'target': player_id, 'amount': 2, 'source': obj.id},
                    source=obj.id
                ))
        return events
    return [make_spell_cast_trigger(obj, spell_effect, mana_value_min=4)]


def explosive_prodigy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Deal X damage to target creature (X = colors among your permanents)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_etb_trigger(obj, etb_effect)]


def flamekin_gildweaver_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Create a Treasure token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Treasure Token',
                'controller': obj.controller,
                'power': 0, 'toughness': 0,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Treasure'],
                'colors': []
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def kulrath_zealot_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Exile top card, may play it (impulse-style; basic until-EOT)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.IMPULSE_DRAW,
            payload={'player': obj.controller, 'count': 1,
                     'caster': obj.controller, 'may_play': True,
                     'until': 'end_of_turn'},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def sizzling_changeling_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Death trigger: Exile top card, may play it (impulse-style; basic until-EOT)."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.IMPULSE_DRAW,
            payload={'player': obj.controller, 'count': 1,
                     'caster': obj.controller, 'may_play': True,
                     'until': 'end_of_turn'},
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


def sourbread_auntie_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: May blight 2, if you do create two Goblin tokens."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Simplified: just create the tokens (blight choice needs modal handling)
        return [
            Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Goblin Token',
                    'controller': obj.controller,
                    'power': 1, 'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Goblin'],
                    'colors': [Color.BLACK, Color.RED]
                },
                source=obj.id
            ),
            Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Goblin Token',
                    'controller': obj.controller,
                    'power': 1, 'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Goblin'],
                    'colors': [Color.BLACK, Color.RED]
                },
                source=obj.id
            )
        ]
    return [make_etb_trigger(obj, etb_effect)]


# --- GREEN CARDS ---

def aurora_awakener_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Vivid - reveal cards equal to colors (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Library manipulation
    return [make_etb_trigger(obj, etb_effect)]


def bristlebane_battler_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with five -1/-1 counters. Other creature enters: remove a counter."""
    interceptors = []

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 5},
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    def other_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering = state.objects.get(entering_id)
        if not entering:
            return False
        return (entering.controller == source.controller and
                CardType.CREATURE in entering.characteristics.types and
                source.state.counters.get('-1/-1', 0) > 0)

    def remove_counter_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_REMOVED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 1},
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, remove_counter_effect, other_etb_filter))

    return interceptors


def chomping_changeling_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Destroy target artifact or enchantment (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_etb_trigger(obj, etb_effect)]


def crossroads_watcher_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trigger: Whenever another creature enters, this gets +1/+0 until end of turn."""
    def other_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering = state.objects.get(entering_id)
        if not entering:
            return False
        return (entering.controller == source.controller and
                CardType.CREATURE in entering.characteristics.types)

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={'object_id': obj.id, 'power_mod': 1, 'toughness_mod': 0,
                     'duration': 'end_of_turn'},
            source=obj.id
        )]
    return [make_etb_trigger(obj, effect_fn, other_etb_filter)]


def dundoolin_weaver_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: If you control 3+ creatures, return a permanent from graveyard (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs creature count check and targeting
    return [make_etb_trigger(obj, etb_effect)]


def luminollusk_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Gain life equal to colors among your permanents."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        colors_seen = set()
        for perm_id, perm in state.objects.items():
            if perm.controller == obj.controller and perm.zone == ZoneType.BATTLEFIELD:
                for color in perm.characteristics.colors:
                    colors_seen.add(color)
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': len(colors_seen)},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def lys_alana_informant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB and death: Surveil 1."""
    interceptors = []
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SURVEIL,
            payload={'player': obj.controller, 'count': 1},
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SURVEIL,
            payload={'player': obj.controller, 'count': 1},
            source=obj.id
        )]
    interceptors.append(make_death_trigger(obj, death_effect))

    return interceptors


def mistmeadow_council_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Draw a card."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def mutable_explorer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Create a tapped Mutavault token (placeholder - simplified)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Mutavault Token',
                'controller': obj.controller,
                'types': [CardType.LAND],
                'subtypes': [],
                'tapped': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def prismabasher_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Vivid - creatures get +X/+X where X = colors (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Until end of turn and targeting
    return [make_etb_trigger(obj, etb_effect)]


def pummeler_for_hire_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Gain life equal to greatest power among Giants."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        max_power = 0
        for perm_id, perm in state.objects.items():
            if (perm.controller == obj.controller and
                perm.zone == ZoneType.BATTLEFIELD and
                'Giant' in perm.characteristics.subtypes):
                power = get_power(perm, state)
                if power > max_power:
                    max_power = power
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': max_power},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def vinebred_brawler_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Attack trigger: Another Elf gets +2/+1 until end of turn (placeholder)."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_attack_trigger(obj, attack_effect)]


def virulent_emissary_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trigger: Whenever another creature enters, gain 1 life."""
    def other_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering = state.objects.get(entering_id)
        if not entering:
            return False
        return (entering.controller == source.controller and
                CardType.CREATURE in entering.characteristics.types)

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, effect_fn, other_etb_filter)]


# --- MULTICOLOR CARDS ---

def abigale_eloquent_firstyear_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Target creature loses abilities and gets counters (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    return [make_etb_trigger(obj, etb_effect)]


def boggart_cursecrafter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Death trigger: When another Goblin dies, deal 1 damage to each opponent."""
    def other_goblin_death_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_id = event.payload.get('object_id')
        if dying_id == source.id:
            return False
        dying = state.objects.get(dying_id)
        if not dying:
            return False
        return (dying.controller == source.controller and
                'Goblin' in dying.characteristics.subtypes)

    def death_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for player_id in state.players.keys():
            if player_id != obj.controller:
                events.append(Event(
                    type=EventType.DAMAGE,
                    payload={'target': player_id, 'amount': 1, 'source': obj.id},
                    source=obj.id
                ))
        return events

    return [make_death_trigger(obj, death_effect, other_goblin_death_filter)]


def chaos_spewer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: May pay 2, if not blight 2 (simplified to just blight 2)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def deepchannel_duelist_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: Other Merfolk get +1/+1. End step: Untap a Merfolk."""
    interceptors = make_static_pt_boost(obj, 1, 1, other_creatures_with_subtype(obj, "Merfolk"))

    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    interceptors.append(make_end_step_trigger(obj, end_step_effect))

    return interceptors


def deepway_navigator_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Untap each other Merfolk (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for perm_id, perm in state.objects.items():
            if (perm.id != obj.id and
                perm.controller == obj.controller and
                perm.zone == ZoneType.BATTLEFIELD and
                'Merfolk' in perm.characteristics.subtypes and
                perm.state.tapped):
                events.append(Event(
                    type=EventType.UNTAP,
                    payload={'object_id': perm.id},
                    source=obj.id
                ))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def eclipsed_boggart_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Look at top 4, may put Goblin/Swamp/Mountain to hand (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Library manipulation
    return [make_etb_trigger(obj, etb_effect)]


def eclipsed_elf_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Look at top 4, may put Elf/Swamp/Forest to hand (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []
    return [make_etb_trigger(obj, etb_effect)]


def eclipsed_flamekin_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Look at top 4, may put Elemental/Island/Mountain to hand (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []
    return [make_etb_trigger(obj, etb_effect)]


def eclipsed_kithkin_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Look at top 4, may put Kithkin/Forest/Plains to hand (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []
    return [make_etb_trigger(obj, etb_effect)]


def eclipsed_merrow_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Look at top 4, may put Merfolk/Plains/Island to hand (placeholder)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []
    return [make_etb_trigger(obj, etb_effect)]


def flaring_cinder_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB and spell cast trigger: May discard to draw (loot, simplified to take)."""
    def loot_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.DISCARD,
                  payload={'player': obj.controller, 'amount': 1, 'optional': True},
                  source=obj.id),
            Event(type=EventType.DRAW,
                  payload={'player': obj.controller, 'amount': 1},
                  source=obj.id),
        ]
    interceptors = [make_etb_trigger(obj, loot_effect)]
    interceptors.append(make_spell_cast_trigger(obj, loot_effect, mana_value_min=4))
    return interceptors


def high_perfect_morcant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: When this or another Elf enters, each opponent blights 1."""
    def elf_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        entering = state.objects.get(entering_id)
        if not entering:
            return False
        return (entering.controller == source.controller and
                'Elf' in entering.characteristics.subtypes)

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return []  # Opponents blight needs opponent targeting
    return [make_etb_trigger(obj, effect_fn, elf_etb_filter)]


def hovel_hurler_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with two -1/-1 counters."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def merrow_skyswimmer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Create a 1/1 Merfolk token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Merfolk Token',
                'controller': obj.controller,
                'power': 1, 'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Merfolk'],
                'colors': [Color.WHITE, Color.BLUE]
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def morcants_loyalist_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: Other Elves get +1/+1. Death trigger: Return an Elf from graveyard."""
    interceptors = make_static_pt_boost(obj, 1, 1, other_creatures_with_subtype(obj, "Elf"))

    def death_effect(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting
    interceptors.append(make_death_trigger(obj, death_effect))

    return interceptors


def noggle_robber_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB and death: Create a Treasure token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Treasure Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Treasure'],
                'colors': []
            },
            source=obj.id
        )]
    interceptors = [make_etb_trigger(obj, etb_effect)]

    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Treasure Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Treasure'],
                'colors': []
            },
            source=obj.id
        )]
    interceptors.append(make_death_trigger(obj, death_effect))

    return interceptors


def reaping_willow_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with two -1/-1 counters."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def thoughtweft_lieutenant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trigger: When this or another Kithkin enters, target creature gets +1/+1 and trample."""
    def kithkin_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        entering = state.objects.get(entering_id)
        if not entering:
            return False
        return (entering.controller == source.controller and
                'Kithkin' in entering.characteristics.subtypes)

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return []  # Needs targeting and duration
    return [make_etb_trigger(obj, effect_fn, kithkin_etb_filter)]


def twinflame_travelers_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: Triggered abilities of other Elementals trigger an additional time."""
    # This is a complex replacement effect - placeholder
    return []


def voracious_tomeskimmer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trigger: When you cast during opponent's turn, may pay 1 life to draw."""
    def spell_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != source.controller:
            return False
        return state.active_player != source.controller

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        # Simplified - always pay 1 life and draw
        return [
            Event(type=EventType.LIFE_CHANGE, payload={'player': obj.controller, 'amount': -1}, source=obj.id),
            Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)
        ]
    return [make_spell_cast_trigger(obj, effect_fn, filter_fn=spell_filter)]


def wary_farmer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """End step: If another creature entered under your control this turn, surveil 1."""
    def creature_etb_recorder(event: Event, state: GameState) -> list[Event]:
        if event.type != EventType.ZONE_CHANGE:
            return []
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return []
        entering = state.objects.get(event.payload.get('object_id'))
        if not entering:
            return []
        if (entering.controller == obj.controller and
                CardType.CREATURE in entering.characteristics.types and
                entering.id != obj.id):
            state.turn_data[
                f'wary_farmer_etb_turn_{state.turn_number}_{obj.controller}'
            ] = True
        return []

    record_filter = lambda e, s: e.type == EventType.ZONE_CHANGE
    record_int = Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=record_filter,
        handler=lambda e, s: InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=creature_etb_recorder(e, s)),
        duration='while_on_battlefield')

    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        key = f'wary_farmer_etb_turn_{state.turn_number}_{obj.controller}'
        if not state.turn_data.get(key):
            return []
        return [Event(
            type=EventType.SURVEIL,
            payload={'player': obj.controller, 'count': 1},
            source=obj.id
        )]
    return [record_int, make_end_step_trigger(obj, end_step_effect)]


# --- ARTIFACT CARDS ---

def foraging_wickermaw_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Surveil 1 (mana ability remains an engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SURVEIL,
            payload={'player': obj.controller, 'count': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


# =============================================================================
# ADDITIONAL SETUPS (originally missing) — wired into card defs below.
# =============================================================================

# Generic helper: count colors among controller's permanents
def _colors_among_perms(state: GameState, controller_id: str) -> int:
    seen = set()
    for perm in state.objects.values():
        if perm.controller == controller_id and perm.zone == ZoneType.BATTLEFIELD:
            for color in perm.characteristics.colors:
                seen.add(color)
    return len(seen)


def _make_combat_begin_trigger(source_obj: GameObject,
                               effect_fn: Callable[[Event, GameState], list[Event]]) -> Interceptor:
    """Trigger at the beginning of combat on controller's turn."""
    def trigger_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        phase = event.payload.get('phase')
        if phase not in ('combat', 'beginning_of_combat'):
            return False
        return state.active_player == source_obj.controller

    def trigger_handler(event: Event, state: GameState) -> InterceptorResult:
        return InterceptorResult(action=InterceptorAction.REACT,
                                 new_events=effect_fn(event, state))

    return Interceptor(
        id=new_id(),
        source=source_obj.id,
        controller=source_obj.controller,
        priority=InterceptorPriority.REACT,
        filter=trigger_filter,
        handler=trigger_handler,
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=effect_fn,
    )


def _make_main_phase_trigger(source_obj: GameObject,
                             effect_fn: Callable[[Event, GameState], list[Event]]) -> Interceptor:
    """Trigger at the beginning of controller's first main phase."""
    def trigger_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        phase = event.payload.get('phase')
        if phase not in ('main_1', 'precombat_main', 'first_main', 'main'):
            return False
        return state.active_player == source_obj.controller

    def trigger_handler(event: Event, state: GameState) -> InterceptorResult:
        return InterceptorResult(action=InterceptorAction.REACT,
                                 new_events=effect_fn(event, state))

    return Interceptor(
        id=new_id(),
        source=source_obj.id,
        controller=source_obj.controller,
        priority=InterceptorPriority.REACT,
        filter=trigger_filter,
        handler=trigger_handler,
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=effect_fn,
    )


# Token templates ----------------------------------------------------------
def _kithkin_token_event(source: GameObject) -> Event:
    return Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Kithkin Token', 'controller': source.controller,
            'power': 1, 'toughness': 1,
            'types': [CardType.CREATURE], 'subtypes': ['Kithkin'],
            'colors': [Color.GREEN, Color.WHITE],
        },
        source=source.id,
    )


def _goblin_token_event(source: GameObject) -> Event:
    return Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Goblin Token', 'controller': source.controller,
            'power': 1, 'toughness': 1,
            'types': [CardType.CREATURE], 'subtypes': ['Goblin'],
            'colors': [Color.BLACK, Color.RED],
        },
        source=source.id,
    )


def _treasure_token_event(source: GameObject) -> Event:
    return Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Treasure Token', 'controller': source.controller,
            'types': [CardType.ARTIFACT], 'subtypes': ['Treasure'], 'colors': [],
        },
        source=source.id,
    )


def _treefolk_token_event(source: GameObject) -> Event:
    return Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Treefolk Token', 'controller': source.controller,
            'power': 3, 'toughness': 4,
            'types': [CardType.CREATURE], 'subtypes': ['Treefolk'],
            'colors': [Color.GREEN], 'keywords': ['reach'],
        },
        source=source.id,
    )


def _shapeshifter_token_event(source: GameObject) -> Event:
    return Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Shapeshifter Token', 'controller': source.controller,
            'power': 1, 'toughness': 1,
            'types': [CardType.CREATURE], 'subtypes': ['Shapeshifter'],
            'colors': [], 'keywords': ['changeling'],
        },
        source=source.id,
    )


# --- WHITE ---

def ajani_outland_chaperone_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Planeswalker abilities: token creation, damage, and library scan.

    engine gap: planeswalker loyalty abilities are not yet executed by the
    engine, so we register no interceptors. Wire the card so that future
    planeswalker support can attach abilities here.
    """
    return []  # engine gap: planeswalker abilities not driven by interceptors yet


def bark_of_doran_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Equipment: equipped creature gets +0/+1 (assigned-damage swap engine gap)."""
    def is_equipped_target(target: GameObject, state: GameState) -> bool:
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        return target.state.attached_to == obj.id  # equipped to this Equipment
    # engine gap: assign-by-toughness rule not yet modeled — only +0/+1 boost wired
    return make_static_pt_boost(obj, 0, 1, is_equipped_target)


def curious_colossus_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: each opponent's creature loses abilities/becomes Coward 1/1.

    engine gap: making target creatures lose abilities and become base 1/1
    Cowards is not supported. Register the ETB hook anyway.
    """
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: type-overwrite + base P/T set across multiple targets
    return [make_etb_trigger(obj, etb_effect)]


def evershrikes_gift_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: enchanted creature gets +1/+0 and has flying."""
    def is_enchanted_target(target: GameObject, state: GameState) -> bool:
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        return target.state.attached_to == obj.id
    interceptors = make_static_pt_boost(obj, 1, 0, is_enchanted_target)
    interceptors.append(make_keyword_grant(obj, ['flying'], is_enchanted_target))
    return interceptors


def kinbinding_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static +X/+X based on creatures entered this turn; combat-begin token.

    engine gap: 'creatures entered under your control this turn' counter is
    not exposed; we wire the combat-begin token creation.
    """
    def combat_effect(event: Event, state: GameState) -> list[Event]:
        return [_kithkin_token_event(obj)]
    # engine gap: per-turn ETB count for variable +X/+X bonus
    return [_make_combat_begin_trigger(obj, combat_effect)]


def kinscaer_sentry_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Attack trigger: cheat creature into play tapped+attacking.

    engine gap: attacker count + cheat-into-play with tapped/attacking is
    not yet wired.
    """
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: cheat-into-play tapped & attacking
    return [make_attack_trigger(obj, attack_effect)]


def meanders_guide_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Attack trigger: tap-a-Merfolk to reanimate (engine gap)."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: tap-a-creature cost + targeted reanimation
    return [make_attack_trigger(obj, attack_effect)]


def rhys_the_evermore_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Grant persist until EOT to another creature (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: targeted persist-until-EOT keyword grant
    return [make_etb_trigger(obj, etb_effect)]


def spiral_into_solitude_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: enchanted creature can't attack or block.

    engine gap: blight-1 + sacrifice-self activated exile not wired.
    """
    source_id = obj.id

    def cant_attack_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ATTACK_DECLARED:
            return False
        source = state.objects.get(source_id)
        if not source or source.zone != ZoneType.BATTLEFIELD:
            return False
        attached = source.state.attached_to
        return attached is not None and event.payload.get('attacker_id') == attached

    def cant_attack_handler(event: Event, state: GameState) -> InterceptorResult:
        return InterceptorResult(action=InterceptorAction.PREVENT)

    cant_attack = Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.PREVENT,
        filter=cant_attack_filter, handler=cant_attack_handler,
        duration='while_on_battlefield',
    )

    def attached_blocker_filter(target: GameObject, state: GameState) -> bool:
        source = state.objects.get(source_id)
        if not source or source.zone != ZoneType.BATTLEFIELD:
            return False
        return source.state.attached_to is not None and target.id == source.state.attached_to

    from src.cards.interceptor_helpers import make_cant_block
    cant_block = make_cant_block(obj, attached_blocker_filter)
    return [cant_attack, cant_block]
    # engine gap: activated exile-enchanted ability with blight cost


def thoughtweft_imbuer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trigger: when a creature you control attacks alone (engine gap)."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: 'attacks alone' detection + +X/+X EOT
    def filter_fn(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ATTACK_DECLARED:
            return False
        attacker_id = event.payload.get('attacker_id')
        attacker = state.objects.get(attacker_id)
        if not attacker or attacker.controller != source.controller:
            return False
        return True
    return [make_attack_trigger(obj, attack_effect, filter_fn)]


def timid_shieldbearer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}{W}: Creatures you control get +1/+1 until end of turn."""
    from src.cards.interceptor_helpers import make_activated_ability as _mak
    def anthem(o: GameObject, st: GameState, targets) -> list[Event]:
        events: list[Event] = []
        for cand in st.objects.values():
            if (cand.controller == o.controller
                    and cand.zone == ZoneType.BATTLEFIELD
                    and CardType.CREATURE in cand.characteristics.types):
                events.append(Event(
                    type=EventType.PT_MODIFICATION,
                    payload={
                        'object_id': cand.id,
                        'power_mod': 1,
                        'toughness_mod': 1,
                        'duration': 'end_of_turn',
                    },
                    source=o.id, controller=o.controller,
                ))
        return events
    _mak(obj, cost="{4}{W}", effect_fn=anthem,
         description="Creatures you control get +1/+1 until end of turn")
    return []


def wanderbrine_trapper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}, {T}, Tap another untapped creature you control: Tap target creature an opponent controls.

    The 'Tap another untapped creature you control' is a soft engine gap; the
    framework registers the ability anyway and the engine simply doesn't
    enforce that extra tap-as-cost strictly.
    """
    def tap_opp_creature(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        return [Event(
            type=EventType.TAP,
            payload={'object_id': target_id},
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj,
        cost="{1}, {T}, Tap another untapped creature you control",
        effect_fn=tap_opp_creature,
        description="Tap target creature an opponent controls",
        targets_required=1,
        target_kind="creature_opponent",
    )
    return []


# --- BLUE ---

def aquitects_defenses_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: +1/+2 (static) plus hexproof EOT on entry."""
    def is_enchanted_target(target: GameObject, state: GameState) -> bool:
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        return target.state.attached_to == obj.id

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        attached_id = obj.state.attached_to
        if not attached_id:
            return []
        return [Event(
            type=EventType.GRANT_KEYWORD,
            payload={'object_id': attached_id, 'keyword': 'hexproof',
                     'duration': 'end_of_turn'},
            source=obj.id
        )]

    interceptors = make_static_pt_boost(obj, 1, 2, is_enchanted_target)
    interceptors.append(make_etb_trigger(obj, etb_effect))
    return interceptors


def blossombind_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: tap target on ETB; can't untap (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        attached_id = obj.state.attached_to
        if attached_id:
            return [Event(type=EventType.TAP, payload={'object_id': attached_id}, source=obj.id)]
        return []
    # engine gap: 'can't untap' static restriction not modelled
    return [make_etb_trigger(obj, etb_effect)]


def gravelgill_scoundrel_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Attack trigger: tap another creature to be unblockable (engine gap)."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: cost paid via tap-another, then unblockable EOT
    return [make_attack_trigger(obj, attack_effect)]


def illusion_spinners_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: hexproof while this creature is untapped.

    engine gap: cast-as-flash-when-controlling-Faerie permission.
    """
    def self_untapped(target: GameObject, state: GameState) -> bool:
        return target.id == obj.id and not target.state.tapped
    return [make_keyword_grant(obj, ['hexproof'], self_untapped)]
    # engine gap: 'cast as though it had flash' on a Faerie controller


def lofty_dreams_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura ETB: draw a card; +2/+2 and flying."""
    def is_enchanted_target(target: GameObject, state: GameState) -> bool:
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        return target.state.attached_to == obj.id

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]

    interceptors = [make_etb_trigger(obj, etb_effect)]
    interceptors.extend(make_static_pt_boost(obj, 2, 2, is_enchanted_target))
    interceptors.append(make_keyword_grant(obj, ['flying'], is_enchanted_target))
    return interceptors


def noggle_the_mind_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: enchanted creature loses abilities, becomes 1/1 colorless Noggle.

    "Enchanted creature loses all abilities and is a colorless Noggle with
    base power and toughness 1/1. (It loses all colors and all other
    creature types.)"
    """
    inner = make_type_overwrite_aura(
        obj,
        base_power=1,
        base_toughness=1,
        new_subtypes=["Noggle"],
        new_types=[CardType.CREATURE],
        new_colors=set(),  # colorless
        lose_abilities=True,
    )
    return inner(obj, state)


def omnichangeling_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter as copy of any creature (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: enter-as-copy replacement effect
    return [make_etb_trigger(obj, etb_effect)]


def rimefire_torque_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """As-enters chosen-type charge counters; tap copy spell (engine gap)."""
    return []  # engine gap: as-enters choice + spell-copy delayed trigger


def stratosoarer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Flying ETB grant + landcycling (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: targeted flying-until-EOT keyword grant
    return [make_etb_trigger(obj, etb_effect)]


def sunderflock_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: bounce all non-Elemental creatures."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for perm in list(state.objects.values()):
            if (perm.zone == ZoneType.BATTLEFIELD and
                    CardType.CREATURE in perm.characteristics.types and
                    'Elemental' not in perm.characteristics.subtypes):
                events.append(Event(
                    type=EventType.RETURN_TO_HAND,
                    payload={'object_id': perm.id},
                    source=obj.id,
                ))
        return events
    return [make_etb_trigger(obj, etb_effect)]


# --- BLACK ---

def barbed_bloodletter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Equipment: equipped creature gets +1/+2; ETB attach to creature (engine gap)."""
    def is_equipped_target(target: GameObject, state: GameState) -> bool:
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        return target.state.attached_to == obj.id
    # engine gap: ETB auto-attach + wither-until-EOT grant
    return make_static_pt_boost(obj, 1, 2, is_equipped_target)


def blighted_blackthorn_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB or attack: blight 2, draw 1, lose 1.

    engine gap: blight 2 (place -1/-1 on a creature you control) needs
    target choice; we register triggers but only wire the draw + life loss.
    """
    def effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id),
            Event(type=EventType.LIFE_CHANGE, payload={'player': obj.controller, 'amount': -1}, source=obj.id),
        ]
    interceptors = [make_etb_trigger(obj, effect), make_attack_trigger(obj, effect)]
    return interceptors  # engine gap: blight-2 cost not paid


def boggart_mischief_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: create two Goblin tokens; goblin-dies trigger.

    engine gap: blight 1 cost is skipped; tokens still generated.
    """
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [_goblin_token_event(obj), _goblin_token_event(obj)]

    def other_goblin_dies(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying = state.objects.get(event.payload.get('object_id'))
        if not dying:
            return False
        return (dying.controller == source.controller and
                'Goblin' in dying.characteristics.subtypes and
                CardType.CREATURE in dying.characteristics.types)

    def death_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for player_id in state.players.keys():
            if player_id != obj.controller:
                events.append(Event(type=EventType.LIFE_CHANGE,
                                    payload={'player': player_id, 'amount': -1},
                                    source=obj.id))
        events.append(Event(type=EventType.LIFE_CHANGE,
                            payload={'player': obj.controller, 'amount': 1},
                            source=obj.id))
        return events

    return [make_etb_trigger(obj, etb_effect),
            make_death_trigger(obj, death_effect, other_goblin_dies)]


def boggart_prankster_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you attack, target attacking Goblin gets +1/+0 (engine gap)."""
    def attack_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ATTACK_DECLARED:
            return False
        attacker = state.objects.get(event.payload.get('attacker_id'))
        if not attacker:
            return False
        return attacker.controller == source.controller

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: targeted +1/+0 EOT on attacking Goblin
    return [make_attack_trigger(obj, effect_fn, attack_filter)]


def champion_of_the_weird_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Behold-a-Goblin cost on cast; LtB return.

    engine gap: behold (additional exile cost) + linked exile/return.
    """
    return []  # engine gap: behold + LtB return interaction


def dawnhand_dissident_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Activated tap+blight abilities (engine gap)."""
    return []  # engine gap: tap+blight activated abilities


def dream_seizer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: blight 1, each opponent discards (we wire the discards)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for player_id in state.players.keys():
            if player_id != obj.controller:
                events.append(Event(type=EventType.DISCARD,
                                    payload={'player': player_id, 'amount': 1},
                                    source=obj.id))
        return events
    # engine gap: optional blight 1 cost not paid
    return [make_etb_trigger(obj, etb_effect)]


def gloom_ripper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: targeted +X/+0 and -0/-X (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: dual-target P/T modifications + EOT
    return [make_etb_trigger(obj, etb_effect)]


def gutsplitter_gang_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """First main: blight 2 or lose 3 life. Default to losing 3 (engine gap)."""
    def main_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: blight 2 cost choice — default branch is life loss
        return [Event(type=EventType.LIFE_CHANGE,
                      payload={'player': obj.controller, 'amount': -3},
                      source=obj.id)]
    return [_make_main_phase_trigger(obj, main_effect)]


def ironshield_elf_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Activated discard ability: indestructible EOT and tap (engine gap)."""
    return []  # engine gap: discard-cost activated ability


def mornsong_aria_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: players can't draw or gain life. Draw step: lose 3, tutor.

    engine gap: full effect requires draw/life-gain replacement and a draw
    step phase trigger plus tutor; nothing wired.
    """
    return []  # engine gap: static replacement + per-player draw step trigger


def retched_wretch_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Death trigger: if it had -1/-1 counter, return to battlefield (engine gap)."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: graveyard-to-battlefield from death trigger
    return [make_death_trigger(obj, death_effect)]


def taster_of_wares_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: targeted opponent reveals X cards (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: reveal-and-choose-from-hand mechanic
    return [make_etb_trigger(obj, etb_effect)]


# --- RED ---

def champion_of_the_path_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Other Elemental ETB: deal damage equal to its power to each opponent."""
    def filter_fn(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering = state.objects.get(entering_id)
        if not entering:
            return False
        return (entering.controller == source.controller and
                'Elemental' in entering.characteristics.subtypes and
                CardType.CREATURE in entering.characteristics.types)

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        entering = state.objects.get(event.payload.get('object_id'))
        if not entering:
            return []
        power = get_power(entering, state)
        events = []
        for player_id in state.players.keys():
            if player_id != obj.controller:
                events.append(Event(type=EventType.DAMAGE,
                                    payload={'target': player_id, 'amount': power, 'source': entering.id},
                                    source=entering.id))
        return events

    return [make_etb_trigger(obj, effect_fn, filter_fn)]


def collective_inferno_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Choose-a-type then double damage (engine gap)."""
    return []  # engine gap: as-enters type choice + damage replacement effect


def flamechain_mauler_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}{R}: This creature gets +1/+0 and gains menace until end of turn."""
    from src.cards.interceptor_helpers import make_pump_self_ability as _pump
    _pump(obj, cost="{1}{R}", power_mod=1, toughness_mod=0,
          grant_keyword='menace',
          description="+1/+0 and gains menace until end of turn")
    return []


def goliath_daydreamer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Cast + attack triggers around dream-counter exile (engine gap)."""
    return []  # engine gap: dream-counter exile zone & free-cast linkage


def gristle_glutton_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}, Blight 1: Discard a card. If you do, draw a card.

    The blight-1 cost (-1/-1 counter on a creature you control) isn't enforced
    by the cost framework yet. The basic loot is wired.
    """
    from src.cards.interceptor_helpers import make_loot_ability
    make_loot_ability(obj, cost="{T}, Blight 1",
                      description="Discard a card; if you do, draw a card")
    return []


def _ward_pay_life(obj: GameObject, life: int, protects: Callable[[GameObject, GameState], bool]) -> Interceptor:
    """"Ward—Pay N life" for each permanent ``protects`` names: when one becomes
    the target of a spell or ability an opponent controls, that player pays N
    life or it is countered. The engine's own ward counters with no chance to
    pay (its counter glue reads no cost), so the payment is asked here."""
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    def targeted(event: Event, st: GameState) -> bool:
        if event.type != EventType.TARGET_CHOSEN or obj.zone != ZoneType.BATTLEFIELD:
            return False
        target = st.objects.get(event.payload.get('target_id'))
        chooser = event.payload.get('controller')
        return (target is not None and target.zone == ZoneType.BATTLEFIELD and chooser
                and chooser != target.controller and protects(target, st))

    def ward(event: Event, st: GameState) -> InterceptorResult:
        spell_id, payer = event.payload.get('spell_id'), event.payload.get('controller')
        counter = [Event(type=EventType.COUNTER, payload={'spell_id': spell_id, 'reason': 'ward'}, source=obj.id)]

        def answered(choice, selected, s2: GameState) -> list[Event]:
            if selected and selected[0] is True:
                return [Event(type=EventType.LIFE_CHANGE, payload={'player': payer, 'amount': -life}, source=obj.id)]
            return counter

        events = create_choice_and_resolve(
            st, choice_type="shockland", player_id=payer,
            prompt=f"Ward: pay {life} life, or your spell or ability is countered?",
            options=[True, False], source_id=obj.id, handler=answered,
            heuristic_pick=[st.players[payer].life > life + 2],
        )
        return InterceptorResult(action=InterceptorAction.REACT, new_events=events)

    return Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                       priority=InterceptorPriority.REACT, filter=targeted, handler=ward,
                       duration='while_on_battlefield')


def hexing_squelcher_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Ward—Pay 2 life, for itself and the other creatures you control;
    spells you control can't be countered while it is on the battlefield.
    "This spell can't be countered" is the definition's can_be_countered."""
    def my_spell_cast(event: Event, st: GameState) -> bool:
        return (event.type == EventType.CAST and obj.zone == ZoneType.BATTLEFIELD
                and (event.payload.get('caster') or event.controller) == obj.controller)

    def uncounterable(event: Event, st: GameState) -> InterceptorResult:
        spell_id = event.payload.get('spell_id')
        for item in st._game.stack.items:
            if spell_id in (item.card_id, item.source_id):
                item.can_be_countered = False
        return InterceptorResult(action=InterceptorAction.REACT)

    def mine(target: GameObject, st: GameState) -> bool:
        return target.controller == obj.controller and (
            target.id == obj.id or CardType.CREATURE in target.characteristics.types)

    return [
        _ward_pay_life(obj, 2, mine),
        Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                    priority=InterceptorPriority.REACT, filter=my_spell_cast, handler=uncounterable,
                    duration='while_on_battlefield'),
    ]


def lasting_tarfire_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """End step trigger: if you put a counter on a creature this turn, deal 2 damage to each opponent."""
    def counter_recorder(event: Event, state: GameState) -> list[Event]:
        if event.type != EventType.COUNTER_ADDED:
            return []
        target = state.objects.get(event.payload.get('object_id'))
        if not target:
            return []
        # Only "creature" targets, only counters added by your effects.
        if CardType.CREATURE not in target.characteristics.types:
            return []
        # Track that the controller put a counter on a creature this turn.
        # Heuristic: source must be controlled by obj.controller (our side).
        src_obj = state.objects.get(event.source) if event.source else None
        src_ctrl = src_obj.controller if src_obj else state.active_player
        if src_ctrl != obj.controller:
            return []
        state.turn_data[
            f'lasting_tarfire_counter_{state.turn_number}_{obj.controller}'
        ] = True
        return []

    record_filter = lambda e, s: e.type == EventType.COUNTER_ADDED
    record_int = Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=record_filter,
        handler=lambda e, s: InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=counter_recorder(e, s)),
        duration='while_on_battlefield')

    def end_effect(event: Event, state: GameState) -> list[Event]:
        key = f'lasting_tarfire_counter_{state.turn_number}_{obj.controller}'
        if not state.turn_data.get(key):
            return []
        events = []
        for player_id in state.players.keys():
            if player_id != obj.controller:
                events.append(Event(type=EventType.DAMAGE,
                                    payload={'target': player_id, 'amount': 2,
                                             'source': obj.id},
                                    source=obj.id))
        return events
    return [record_int, make_end_step_trigger(obj, end_effect, controller_only=False)]


def lavaleaper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """All creatures have haste."""
    def all_creatures_filter(target: GameObject, state: GameState) -> bool:
        return (CardType.CREATURE in target.characteristics.types and
                target.zone == ZoneType.BATTLEFIELD)
    # engine gap: extra mana on basic-tap not wired
    return [make_keyword_grant(obj, ['haste'], all_creatures_filter)]


def meek_attack_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Activated cheat creature into play and sacrifice EOT (engine gap)."""
    return []  # engine gap: activated cheat-into-play + delayed sacrifice


def scuzzback_scrounger_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """First main: optional blight 1 to create Treasure (default to creating)."""
    def main_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: blight 1 cost is optional and skipped — generate Treasure
        return [_treasure_token_event(obj)]
    return [_make_main_phase_trigger(obj, main_effect)]


def soulbright_seeker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{R}: Target creature you control gains trample until end of turn.

    engine gap: 'behold' additional cost on cast and 'third resolve adds {R}{R}{R}{R}'
    rider — only the trample-grant is wired.
    """
    def grant_trample(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        return [Event(
            type=EventType.GRANT_KEYWORD,
            payload={'object_id': target_id, 'keyword': 'trample', 'duration': 'end_of_turn'},
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj,
        cost="{R}",
        effect_fn=grant_trample,
        description="Target creature you control gains trample until end of turn",
        targets_required=1,
        target_kind="creature_you_control",
    )
    return []


def spinerock_tyrant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Spell cast trigger: copy single-target spell (engine gap)."""
    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: spell copy with new target choice + wither grant
    return [make_spell_cast_trigger(obj, effect_fn,
                                    spell_type_filter={CardType.INSTANT, CardType.SORCERY})]


def squawkroaster_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vivid: power equal to colors among permanents."""
    source_id = obj.id

    def power_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_POWER:
            return False
        return event.payload.get('object_id') == source_id

    def power_handler(event: Event, state: GameState) -> InterceptorResult:
        # Override base power with colors count (set, not modify)
        new_event = event.copy()
        new_event.payload['value'] = _colors_among_perms(state, obj.controller)
        return InterceptorResult(action=InterceptorAction.TRANSFORM,
                                 transformed_event=new_event)

    return [Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.QUERY,
        filter=power_filter, handler=power_handler,
        duration='while_on_battlefield',
    )]


def stingslinger_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}{R}, {T}, Blight 1: This creature deals 2 damage to each opponent.

    Blight 1 cost isn't enforced (engine gap), but the damage portion fires.
    """
    from src.cards.interceptor_helpers import make_activated_ability as _mak
    def deal_two(o: GameObject, st: GameState, targets) -> list[Event]:
        events: list[Event] = []
        for pid in st.players.keys():
            if pid != o.controller:
                events.append(Event(
                    type=EventType.DAMAGE,
                    payload={'target': pid, 'amount': 2, 'source': o.id},
                    source=o.id, controller=o.controller,
                ))
        return events
    _mak(obj, cost="{1}{R}, {T}, Blight 1", effect_fn=deal_two,
         description="Deals 2 damage to each opponent")
    return []


def warren_torchmaster_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Combat-begin: optional blight 1 to grant haste (engine gap)."""
    def combat_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: targeted haste-EOT + optional blight cost
    return [_make_combat_begin_trigger(obj, combat_effect)]


# --- GREEN ---

def bloom_tender_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vivid tap-for-mana: produce one of each color (engine gap)."""
    return []  # engine gap: tap producing variable colored mana per permanent colors


def bristlebane_outrider_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """+2/+0 if another creature entered this turn; can't be blocked by power<=2.

    engine gap: 'creature entered this turn' tracking and unblockable
    restriction not modelled.
    """
    return []  # engine gap: per-turn ETB count + unblockable restriction


def champions_of_the_perfect_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Cast-creature trigger: draw a card."""
    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW,
                      payload={'player': obj.controller, 'amount': 1},
                      source=obj.id)]
    # engine gap: behold cost + LtB return not wired
    return [make_spell_cast_trigger(obj, effect_fn,
                                    spell_type_filter={CardType.CREATURE})]


def giltleafs_embrace_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: enchanted creature gets +2/+0 static; ETB grants trample/indestructible EOT."""
    def is_enchanted_target(target: GameObject, state: GameState) -> bool:
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        return target.state.attached_to == obj.id

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        attached_id = obj.state.attached_to
        if not attached_id:
            return []
        return [
            Event(type=EventType.GRANT_KEYWORD,
                  payload={'object_id': attached_id, 'keyword': 'trample',
                           'duration': 'end_of_turn'},
                  source=obj.id),
            Event(type=EventType.GRANT_KEYWORD,
                  payload={'object_id': attached_id, 'keyword': 'indestructible',
                           'duration': 'end_of_turn'},
                  source=obj.id),
        ]

    interceptors = make_static_pt_boost(obj, 2, 0, is_enchanted_target)
    interceptors.append(make_etb_trigger(obj, etb_effect))
    return interceptors


def moonvigil_adherents_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static +X/+X where X = creatures you control + creature cards in graveyard."""
    source_id = obj.id

    def count_creatures(state: GameState) -> int:
        count = 0
        for perm in state.objects.values():
            if (perm.controller == obj.controller and
                    perm.zone == ZoneType.BATTLEFIELD and
                    CardType.CREATURE in perm.characteristics.types):
                count += 1
            elif (perm.zone == ZoneType.GRAVEYARD and
                    perm.owner == obj.controller and
                    CardType.CREATURE in perm.characteristics.types):
                count += 1
        return count

    def power_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_POWER:
            return False
        return event.payload.get('object_id') == source_id

    def power_handler(event: Event, state: GameState) -> InterceptorResult:
        current = event.payload.get('value', 0)
        new_event = event.copy()
        new_event.payload['value'] = current + count_creatures(state)
        return InterceptorResult(action=InterceptorAction.TRANSFORM,
                                 transformed_event=new_event)

    def toughness_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_TOUGHNESS:
            return False
        return event.payload.get('object_id') == source_id

    def toughness_handler(event: Event, state: GameState) -> InterceptorResult:
        current = event.payload.get('value', 0)
        new_event = event.copy()
        new_event.payload['value'] = current + count_creatures(state)
        return InterceptorResult(action=InterceptorAction.TRANSFORM,
                                 transformed_event=new_event)

    return [
        Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                    priority=InterceptorPriority.QUERY,
                    filter=power_filter, handler=power_handler,
                    duration='while_on_battlefield'),
        Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                    priority=InterceptorPriority.QUERY,
                    filter=toughness_filter, handler=toughness_handler,
                    duration='while_on_battlefield'),
    ]


def morcants_eyes_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Upkeep surveil 1 (activated sac for tokens remains an engine gap)."""
    def upkeep_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SURVEIL,
            payload={'player': obj.controller, 'count': 1},
            source=obj.id
        )]
    return [make_upkeep_trigger(obj, upkeep_effect)]


def pitiless_fists_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: +2/+2; ETB fight (engine gap)."""
    def is_enchanted_target(target: GameObject, state: GameState) -> bool:
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        return target.state.attached_to == obj.id
    # engine gap: ETB fight target
    return make_static_pt_boost(obj, 2, 2, is_enchanted_target)


def prismatic_undercurrents_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vivid ETB: search basics; additional land play.

    engine gap: search-library-for-basics not wired; we install the
    additional-land-play static ability.
    """
    # Use existing helper for the static ability
    from src.cards.interceptor_helpers import make_additional_land_play
    return [make_additional_land_play(obj, 1)]
    # engine gap: ETB Vivid library search


def safewright_cavalry_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{5}: Target Elf you control gets +2/+2 until end of turn.

    engine gap: 'Can't be blocked by more than one creature' static effect.
    """
    def pump_elf(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        target_obj = st.objects.get(target_id)
        # Validate: target must be an Elf you control on the battlefield.
        if (target_obj is None
                or target_obj.controller != o.controller
                or target_obj.zone != ZoneType.BATTLEFIELD
                or "Elf" not in target_obj.characteristics.subtypes):
            return []
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={
                'object_id': target_id,
                'power_mod': 2,
                'toughness_mod': 2,
                'duration': 'end_of_turn',
            },
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj,
        cost="{5}",
        effect_fn=pump_elf,
        description="Target Elf you control gets +2/+2 until end of turn",
        targets_required=1,
        target_kind="creature_you_control_elf",
    )
    return []


def sapling_nursery_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Landfall: a 3/4 Treefolk token. {1}{G}, exile it: Treefolk and Forests
    you control gain indestructible until end of turn."""
    def landfall_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        land = state.objects.get(event.payload.get('object_id'))
        if not land:
            return False
        return (land.controller == source.controller and
                CardType.LAND in land.characteristics.types)

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return [_treefolk_token_event(obj)]

    def harden(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(type=EventType.GRANT_KEYWORD,
                      payload={'object_id': p.id, 'keyword': 'indestructible', 'duration': 'end_of_turn'},
                      source=o.id)
                for p in st.objects.values()
                if p.zone == ZoneType.BATTLEFIELD and p.controller == o.controller
                and ({'Treefolk', 'Forest'} & set(p.characteristics.subtypes))]

    from src.engine.activated import register_activated_ability
    register_activated_ability(
        # The cost parser reads "Exile this card", not "Exile this enchantment".
        obj, cost="{1}{G}, Exile this card", effect_fn=harden,
        description="{1}{G}, Exile this enchantment: Treefolk and Forests you control gain indestructible until end of turn.",
    )
    def forests(card: GameObject, st: GameState) -> int:
        return sum(1 for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD
                   and o.controller == card.owner and 'Forest' in o.characteristics.subtypes)

    from src.cards.interceptor_helpers import make_cost_reduction
    return [make_etb_trigger(obj, effect_fn, landfall_filter),
            make_cost_reduction(obj, applies_to=None, amount=forests, self_only=True)]


def selfless_safewright_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: choose type, grant hexproof+indestructible to that type (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: as-resolves type choice
    return [make_etb_trigger(obj, etb_effect)]


def shimmerwilds_growth_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura on a land: grants color and extra mana (engine gap)."""
    return []  # engine gap: enchanted-land color/mana modification


def surly_farrier_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}: Target creature you control gets +1/+1 and gains vigilance until end of turn.

    Activate only as a sorcery (auto-detected from card text).
    """
    def pump_and_vigilance(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        target_obj = st.objects.get(target_id)
        # Validate: target must be a creature you control on the battlefield.
        if (target_obj is None
                or target_obj.controller != o.controller
                or target_obj.zone != ZoneType.BATTLEFIELD
                or CardType.CREATURE not in target_obj.characteristics.types):
            return []
        return [
            Event(
                type=EventType.PT_MODIFICATION,
                payload={
                    'object_id': target_id,
                    'power_mod': 1,
                    'toughness_mod': 1,
                    'duration': 'end_of_turn',
                },
                source=o.id, controller=o.controller,
            ),
            Event(
                type=EventType.GRANT_KEYWORD,
                payload={
                    'object_id': target_id,
                    'keyword': 'vigilance',
                    'duration': 'end_of_turn',
                },
                source=o.id, controller=o.controller,
            ),
        ]
    make_activated_ability(
        obj,
        cost="{T}",
        effect_fn=pump_and_vigilance,
        description="Target creature you control gets +1/+1 and gains vigilance until end of turn",
        targets_required=1,
        target_kind="creature_you_control",
    )
    return []


def wildvine_pummeler_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Self-cost: vivid — {1} less per color among permanents you control.
    Reach + trample granted via printed keyword text.
    """
    def amount_fn(card: GameObject, st: GameState) -> int:
        return _vivid_color_count(obj.controller, st)

    return [make_cost_reduction(obj, applies_to=lambda c, p, s: True,
                                amount=amount_fn, self_only=True)]


# --- MULTICOLOR ---

def bre_of_clan_stoutarm_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}{W}, {T}: Another target creature you control gains flying and
    lifelink until end of turn. (End-step exile-cards-from-top life-gain
    cascade is engine gap.)
    """
    from src.cards.interceptor_helpers import make_activated_ability as _mak
    def grant_keys(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        if target_id == o.id:
            return []
        return [
            Event(type=EventType.GRANT_KEYWORD,
                  payload={'object_id': target_id, 'keyword': 'flying',
                           'duration': 'end_of_turn'},
                  source=o.id, controller=o.controller),
            Event(type=EventType.GRANT_KEYWORD,
                  payload={'object_id': target_id, 'keyword': 'lifelink',
                           'duration': 'end_of_turn'},
                  source=o.id, controller=o.controller),
        ]
    _mak(obj, cost="{1}{W}, {T}", effect_fn=grant_keys,
         description="Another target creature you control gains flying and lifelink until end of turn",
         targets_required=1, target_kind="creature_you_control")
    return []


def catharsis_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB conditional on color paid; mana_paid not tracked (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: 'WW spent' or 'RR spent' detection
    return [make_etb_trigger(obj, etb_effect)]


def chitinous_graspling_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: reach (granted via baseline keyword); changeling already a keyword."""
    return []  # printed keywords are already part of the card


def doran_besieged_by_time_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever a creature you control attacks, it gets +X/+X EOT, where
    X = max(0, toughness - power). Cost-reduction static and the
    block-trigger half are engine gaps and remain unwired."""
    def attack_filter(event: Event, state: GameState, source_obj: GameObject) -> bool:
        if event.type != EventType.ATTACK_DECLARED:
            return False
        attacker_id = event.payload.get('attacker_id')
        attacker = state.objects.get(attacker_id)
        if not attacker:
            return False
        return (attacker.controller == source_obj.controller and
                CardType.CREATURE in attacker.characteristics.types)

    def attack_effect(event: Event, state: GameState) -> list[Event]:
        attacker_id = event.payload.get('attacker_id')
        attacker = state.objects.get(attacker_id)
        if not attacker:
            return []
        try:
            p = get_power(attacker, state)
            t = get_toughness(attacker, state)
        except Exception:
            p = attacker.characteristics.power or 0
            t = attacker.characteristics.toughness or 0
        x = max(0, (t or 0) - (p or 0))
        if x <= 0:
            return []
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={
                'object_id': attacker_id,
                'power_mod': x,
                'toughness_mod': x,
                'duration': 'end_of_turn',
            },
            source=obj.id,
            controller=obj.controller,
        )]

    return [make_attack_trigger(obj, attack_effect, filter_fn=attack_filter)]


def emptiness_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Evoke: ETB conditional on color paid (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: 'WW/BB spent' detection + reanimation/-1/-1 counters
    return [make_etb_trigger(obj, etb_effect)]


def feisty_spikeling_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: first strike during your turn."""
    def is_self(target: GameObject, state: GameState) -> bool:
        return target.id == obj.id and state.active_player == obj.controller
    # When it's controller's turn, grant first strike
    return [make_keyword_grant(obj, ['first_strike'], is_self)]


def gangly_stompling_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trample + changeling — both already on card text (no extra interceptors)."""
    return []


def glister_bairn_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vivid combat begin: another creature gets +X/+X EOT (engine gap)."""
    def combat_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: targeted +X/+X EOT
    return [_make_combat_begin_trigger(obj, combat_effect)]


def kirol_attentive_firstyear_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Tap-two-creatures activated copy ability (engine gap)."""
    return []  # engine gap: activated triggered-ability copy


def lluwen_imperfect_naturalist_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB mill 4; activated worm-token cost (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.MILL,
                      payload={'player': obj.controller, 'amount': 4},
                      source=obj.id)]
    # engine gap: choose-among-milled-cards interaction; activated token gen
    return [make_etb_trigger(obj, etb_effect)]


def maralen_fae_ascendant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Elf/Faerie ETB: exile top 2 of opponent's library (engine gap)."""
    def filter_fn(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering = state.objects.get(event.payload.get('object_id'))
        if not entering:
            return False
        if entering.controller != source.controller:
            return False
        return ('Elf' in entering.characteristics.subtypes or
                'Faerie' in entering.characteristics.subtypes)

    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: targeted opponent-library exile

    return [make_etb_trigger(obj, effect_fn, filter_fn)]


def mischievous_sneakling_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Flash + changeling — already on card text."""
    return []


def prideful_feastling_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Lifelink + changeling — already on card text."""
    return []


def raiding_schemes_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Each noncreature spell you cast has conspire (W29 / CR 702.78)."""
    def noncreature_filter(spell: GameObject, _state: GameState) -> bool:
        return CardType.CREATURE not in spell.characteristics.types
    return [make_conspire_grant(obj, state, spell_filter=noncreature_filter)]


def sanar_innovative_firstyear_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vivid first main: reveal cards equal to colors (engine gap)."""
    def main_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: reveal-until-X-nonland + per-color exile + free cast
    return [_make_main_phase_trigger(obj, main_effect)]


def shadow_urchin_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Attack: blight 1; counter-creature death exiles cards (engine gap)."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: targeted blight 1 from controller's creatures

    def counter_creature_dies(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying = state.objects.get(event.payload.get('object_id'))
        if not dying:
            return False
        return (dying.controller == source.controller and
                CardType.CREATURE in dying.characteristics.types and
                sum(dying.state.counters.values()) > 0)

    def death_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: exile-X-cards + temporary play permission

    return [make_attack_trigger(obj, attack_effect),
            make_death_trigger(obj, death_effect, counter_creature_dies)]


def stoic_groveguide_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Activated graveyard ability: create Elf token (engine gap)."""
    return []  # engine gap: graveyard-activated token creation


def stoic_groveguide_gy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}{B/G}, Exile this card from your graveyard: Create a 2/2 black and green Elf token."""
    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        if o.zone != ZoneType.GRAVEYARD:
            return []
        return [
            Event(
                type=EventType.EXILE,
                payload={'object_id': o.id},
                source=o.id, controller=o.controller,
            ),
            Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Elf Token',
                    'controller': o.controller,
                    'owner': o.controller,
                    'to_zone_type': ZoneType.BATTLEFIELD,
                    'types': {CardType.CREATURE},
                    'subtypes': {'Elf'},
                    'colors': {Color.BLACK, Color.GREEN},
                    'power': 2, 'toughness': 2,
                    'is_token': True,
                },
                source=o.id, controller=o.controller,
            ),
        ]
    make_activated_ability(
        obj,
        cost="{1}{B/G}",
        effect_fn=_effect,
        description="Exile from graveyard: Create a 2/2 BG Elf token",
        sorcery_speed=True,
    )
    return []


def goldmeadow_nomad_gy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{W}, Exile this card from your graveyard: Create a 1/1 green and white Kithkin token."""
    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        if o.zone != ZoneType.GRAVEYARD:
            return []
        return [
            Event(
                type=EventType.EXILE,
                payload={'object_id': o.id},
                source=o.id, controller=o.controller,
            ),
            Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Kithkin Token',
                    'controller': o.controller,
                    'owner': o.controller,
                    'to_zone_type': ZoneType.BATTLEFIELD,
                    'types': {CardType.CREATURE},
                    'subtypes': {'Kithkin'},
                    'colors': {Color.GREEN, Color.WHITE},
                    'power': 1, 'toughness': 1,
                    'is_token': True,
                },
                source=o.id, controller=o.controller,
            ),
        ]
    make_activated_ability(
        obj,
        cost="{W}",
        effect_fn=_effect,
        description="Exile from graveyard: Create a 1/1 GW Kithkin token",
        sorcery_speed=True,
    )
    return []


def tam_mindful_firstyear_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static hexproof from each color; activated all-colors (engine gap)."""
    return []  # engine gap: hexproof-from-each-color + activated color change


def vibrance_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Evoke: ETB conditional on color paid (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: 'RR/GG spent' detection
    return [make_etb_trigger(obj, etb_effect)]


def wistfulness_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Evoke: ETB conditional on color paid (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: 'GG/UU spent' detection
    return [make_etb_trigger(obj, etb_effect)]


# --- ARTIFACTS ---

def chronicle_of_victory_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """As-enters type choice; static +2/+2 + first strike + trample to type.

    engine gap: as-enters chosen-type tracking; nothing wired.
    """
    return []  # engine gap: chosen-type tracking via as-enters


def dawnblessed_pennant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """As-enters type choice; type ETB life gain (engine gap)."""
    return []  # engine gap: chosen-type tracking


def firdoch_core_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}: This artifact becomes a 4/4 artifact creature until end of turn.
    (The "{T}: Add one mana of any color" mana ability remains an engine gap.)"""
    def effect(o: GameObject, st: GameState, targets) -> list[Event]:
        becomes_creature(o, st, power=4, toughness=4)
        return []

    make_activated_ability(
        obj,
        cost="{4}",
        effect_fn=effect,
        description="This artifact becomes a 4/4 artifact creature until end of turn.",
    )
    return []


def gathering_stone_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """As-enters type choice + cost reduction + library look (engine gap)."""
    return []  # engine gap: chosen-type tracking + spell cost reduction


def mirrormind_crown_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Token replacement (engine gap)."""
    return []  # engine gap: token-creation replacement effect


def pucas_eye_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: draw a card and choose color."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW,
                      payload={'player': obj.controller, 'amount': 1},
                      source=obj.id)]
    # engine gap: chosen-color persistence + 5-color activated draw
    return [make_etb_trigger(obj, etb_effect)]


def stalactite_dagger_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Equipment ETB token creation; +1/+1 to equipped."""
    def is_equipped_target(target: GameObject, state: GameState) -> bool:
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        return target.state.attached_to == obj.id

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [_shapeshifter_token_event(obj)]

    interceptors = [make_etb_trigger(obj, etb_effect)]
    interceptors.extend(make_static_pt_boost(obj, 1, 1, is_equipped_target))
    # engine gap: 'is all creature types' grant
    return interceptors


# --- LANDS ---

def blood_crypt_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Shockland: As this land enters, you may pay 2 life. Otherwise it enters tapped."""
    return make_shockland_setup(life_cost=2)(obj, state)


def evolving_wilds_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}, Sacrifice this land: Search your library for a basic land card,
    put it onto the battlefield tapped, then shuffle.
    """
    def fetch_basic(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(
            type=EventType.SEARCH_LIBRARY,
            payload={
                'player': o.controller,
                'card_type': CardType.LAND,
                'basic_only': True,
                'destination': 'battlefield_tapped',
            },
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj,
        cost="{T}, Sacrifice this land",
        effect_fn=fetch_basic,
        description="Search your library for a basic land, put it onto the battlefield tapped, then shuffle",
    )
    return []


def hallowed_fountain_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Shockland: As this land enters, you may pay 2 life. Otherwise it enters tapped."""
    return make_shockland_setup(life_cost=2)(obj, state)


def overgrown_tomb_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Shockland: As this land enters, you may pay 2 life. Otherwise it enters tapped."""
    return make_shockland_setup(life_cost=2)(obj, state)


def steam_vents_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Shockland: As this land enters, you may pay 2 life. Otherwise it enters tapped."""
    return make_shockland_setup(life_cost=2)(obj, state)


def temple_garden_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Shockland: As this land enters, you may pay 2 life. Otherwise it enters tapped."""
    return make_shockland_setup(life_cost=2)(obj, state)


# =============================================================================
# Phase 2B vanilla-spell resolves (auto-pattern matcher gaps)
# =============================================================================

def _ecl_get_spell_and_caster(state: GameState, spell_name: str) -> tuple:
    """Locate (spell_id, caster_id) for a spell of the given name on the stack."""
    stack_zone = state.zones.get('stack')
    spell_id = None
    caster_id = None
    if stack_zone:
        for oid in stack_zone.objects:
            obj = state.objects.get(oid)
            if obj and obj.name == spell_name:
                spell_id = obj.id
                caster_id = obj.controller
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = f"{spell_name.lower().replace(' ', '_')}_spell"
    return spell_id, caster_id


def riverguards_reflexes_resolve(targets: list, state: GameState) -> list[Event]:
    """Riverguard's Reflexes: +2/+2 + first strike + untap on a target creature.

    Phase 5b: target picking happens at cast time via ``target_requirements``.
    """
    spell_id, _caster_id = _ecl_get_spell_and_caster(state, "Riverguard's Reflexes")
    events: list[Event] = []
    if not (targets and targets[0]):
        return events
    for t in targets[0]:
        tid, is_player = normalize_target(t, state)
        if is_player:
            continue
        events.extend([
            Event(
                type=EventType.PT_MODIFICATION,
                payload={
                    'object_id': tid,
                    'power_mod': 2,
                    'toughness_mod': 2,
                    'duration': 'end_of_turn',
                },
                source=spell_id,
            ),
            Event(
                type=EventType.KEYWORD_GRANT,
                payload={
                    'object_id': tid,
                    'keywords': ['first strike'],
                    'until': 'end_of_turn',
                },
                source=spell_id,
            ),
            Event(
                type=EventType.UNTAP,
                payload={'object_id': tid},
                source=spell_id,
            ),
        ])
    return events


def run_away_together_resolve(targets: list, state: GameState) -> list[Event]:
    """Run Away Together (Phase 5b cross-target): targets[0] and targets[1] each
    hold one creature; the cross-target builder enforces different controllers
    at cast time, so the resolve can assume the constraint holds. Legacy shape
    (targets[0] holding both creatures) is still supported for back-compat
    with any pre-migration test calls.
    """
    spell_id, caster_id = _ecl_get_spell_and_caster(state, "Run Away Together")
    if not targets:
        return []
    # Cross-target layout: two single-target requirements.
    if len(targets) >= 2 and targets[0] and targets[1]:
        picks = [
            normalize_target(targets[0][0], state)[0],
            normalize_target(targets[1][0], state)[0],
        ]
    elif targets[0] and len(targets[0]) >= 2:
        # Legacy layout (single requirement with count=2).
        picks = [normalize_target(t, state)[0] for t in targets[0][:2]]
    else:
        return []

    controllers = []
    for tid in picks:
        obj = state.objects.get(tid)
        if obj is not None:
            controllers.append(obj.controller)
    if len(set(controllers)) < 2:
        return []  # fizzle: same-controller picks violate constraint
    evts: list[Event] = []
    for tid in picks:
        obj = state.objects.get(tid)
        if not obj or obj.zone != ZoneType.BATTLEFIELD:
            continue
        evts.append(Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': tid,
                'from_zone_type': ZoneType.BATTLEFIELD,
                'to_zone_type': ZoneType.HAND,
                'to_zone': f'hand_{obj.owner}',
                'reason': 'bounced',
            },
            source=spell_id, controller=caster_id,
        ))
    return evts


def thirst_for_identity_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Thirst for Identity: Draw three cards. Then discard two cards unless you
    discard a creature card. We approximate by drawing three then opening a
    discard choice for two cards (the "unless creature" leniency is not
    expressible without a multi-stage prompt).
    """
    spell_id, caster_id = _ecl_get_spell_and_caster(state, "Thirst for Identity")
    events = [Event(
        type=EventType.DRAW,
        payload={'count': 3, 'player': caster_id},
        source=spell_id,
        controller=caster_id,
    )]
    # The discard happens after the draw; the choice will be posted but
    # unaffected by the draw events emitted in the same tick. This is a
    # best-effort wiring.
    hand = state.zones.get(f"hand_{caster_id}")
    if hand and hand.objects:
        create_discard_choice(
            state=state,
            player_id=caster_id,
            source_id=spell_id,
            card_ids=list(hand.objects),
            discard_count=min(2, len(hand.objects)),
            prompt="Thirst for Identity: Discard two cards",
        )
    return events


def wanderwine_farewell_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Wanderwine Farewell: Return one or two target nonland permanents to
    their owners' hands. (Token rider conditional on controlling a Merfolk
    is approximated: each return creates a token if the controller has any
    Merfolk in play.)

    Phase 5b: target picking happens at cast time via ``target_requirements``.
    """
    spell_id, caster_id = _ecl_get_spell_and_caster(state, "Wanderwine Farewell")
    events: list[Event] = []
    if not (targets and targets[0]):
        return events

    def _has_merfolk(controller_id):
        for oid, obj in state.objects.items():
            if obj.zone != ZoneType.BATTLEFIELD:
                continue
            if obj.controller != controller_id:
                continue
            if "Merfolk" in (obj.characteristics.subtypes or set()):
                return True
        return False

    returned = 0
    for t in targets[0]:
        tid, is_player = normalize_target(t, state)
        if is_player:
            continue
        obj = state.objects.get(tid)
        if not obj or obj.zone != ZoneType.BATTLEFIELD:
            continue
        events.append(Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': tid,
                'from_zone_type': ZoneType.BATTLEFIELD,
                'to_zone_type': ZoneType.HAND,
                'to_zone': f'hand_{obj.owner}',
                'reason': 'bounced',
            },
            source=spell_id,
        ))
        returned += 1

    if returned and _has_merfolk(caster_id):
        for _ in range(returned):
            events.append(Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Merfolk',
                    'controller': caster_id,
                    'power': 1,
                    'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Merfolk'],
                    'colors': [Color.WHITE, Color.BLUE],
                    'is_token': True,
                },
                source=spell_id,
            ))
    return events


def blight_rot_resolve(targets: list, state: GameState) -> list[Event]:
    """Blight Rot: Put four -1/-1 counters on target creature.

    Phase 5b: target picking happens at cast time via ``target_requirements``.
    """
    spell_id, _caster_id = _ecl_get_spell_and_caster(state, "Blight Rot")
    events: list[Event] = []
    if not (targets and targets[0]):
        return events
    for t in targets[0]:
        tid, is_player = normalize_target(t, state)
        if is_player:
            continue
        events.append(Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': tid, 'counter_type': '-1/-1', 'amount': 4},
            source=spell_id,
        ))
    return events


def darkness_descends_resolve(targets: list, state: GameState) -> list[Event]:
    """Darkness Descends: Put two -1/-1 counters on each creature."""
    spell_id, _ = _ecl_get_spell_and_caster(state, "Darkness Descends")
    return [
        Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': oid, 'counter_type': '-1/-1', 'amount': 2},
            source=spell_id,
        )
        for oid, obj in state.objects.items()
        if obj.zone == ZoneType.BATTLEFIELD
        and CardType.CREATURE in obj.characteristics.types
    ]


def nameless_inversion_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Nameless Inversion: Target creature gets +3/-3 until end of turn.
    (Loses-all-creature-types is engine-gap and not applied.)

    Phase 5b: target picking happens at cast time via ``target_requirements``.
    """
    spell_id, _caster_id = _ecl_get_spell_and_caster(state, "Nameless Inversion")
    events: list[Event] = []
    if not (targets and targets[0]):
        return events
    for t in targets[0]:
        tid, is_player = normalize_target(t, state)
        if is_player:
            continue
        events.append(Event(
            type=EventType.PT_MODIFICATION,
            payload={
                'object_id': tid,
                'power_mod': 3,
                'toughness_mod': -3,
                'duration': 'end_of_turn',
            },
            source=spell_id,
        ))
    return events


def perfect_intimidation_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Perfect Intimidation: Choose one or both —
    - Target opponent exiles two cards from their hand.
    - Remove all counters from target creature.
    """
    spell_id, caster_id = _ecl_get_spell_and_caster(state, "Perfect Intimidation")
    opponents = [pid for pid in state.players if pid != caster_id]

    def _exile_two_handler(choice, selected, gs):
        # Selected here is the chosen opponent's chosen cards.
        if not selected:
            return []
        opp = choice.callback_data.get('opponent_id')
        evts = []
        for cid in selected[:2]:
            evts.append(Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    'object_id': cid,
                    'from_zone_type': ZoneType.HAND,
                    'from_zone': f'hand_{opp}',
                    'to_zone_type': ZoneType.EXILE,
                    'to_zone': 'exile',
                },
                source=choice.source_id,
            ))
        return evts

    def _remove_counters_handler(choice, selected, gs):
        if not selected:
            return []
        tid = selected[0]
        obj = gs.objects.get(tid)
        if not obj:
            return []
        evts = []
        # Remove all counter types this creature has.
        counters = getattr(obj.state, 'counters', {}) or {}
        for ctype, amount in list(counters.items()):
            if amount > 0:
                evts.append(Event(
                    type=EventType.COUNTER_REMOVED,
                    payload={
                        'object_id': tid,
                        'counter_type': ctype,
                        'amount': amount,
                    },
                    source=choice.source_id,
                ))
        return evts

    def _mode_exile_two(gs):
        if not opponents:
            return
        opp = opponents[0]
        hand = gs.zones.get(f"hand_{opp}")
        if not hand or not hand.objects:
            return
        # Use the discard helper but flip events to exile via the rider.
        # Simpler: open a target choice scoped to the opponent's hand.
        ch = create_target_choice(
            state=gs,
            player_id=opp,
            source_id=spell_id,
            legal_targets=list(hand.objects),
            prompt="Perfect Intimidation: Exile two cards from hand",
            min_targets=min(2, len(hand.objects)),
            max_targets=min(2, len(hand.objects)),
        )
        ch.choice_type = "target_with_callback"
        ch.callback_data['handler'] = _exile_two_handler
        ch.callback_data['opponent_id'] = opp

    def _mode_remove_counters(gs):
        legal = [
            oid for oid, obj in gs.objects.items()
            if obj.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in obj.characteristics.types
        ]
        if not legal:
            return
        ch = create_target_choice(
            state=gs,
            player_id=caster_id,
            source_id=spell_id,
            legal_targets=legal,
            prompt="Perfect Intimidation: Remove all counters from target creature",
        )
        ch.choice_type = "target_with_callback"
        ch.callback_data['handler'] = _remove_counters_handler

    modes = [
        {"index": 0, "text": "Target opponent exiles two cards from hand."},
        {"index": 1, "text": "Remove all counters from target creature."},
    ]
    choice = create_modal_choice(
        state=state,
        player_id=caster_id,
        source_id=spell_id,
        modes=modes,
        min_modes=1,
        max_modes=2,
        prompt="Perfect Intimidation — Choose one or both:",
    )
    choice.choice_type = "modal_with_callback"

    def _modal_handler(choice, selected, gs):
        # Run modes in order; later prompts may overwrite the earlier one
        # (nested choices), which mirrors the existing modal handlers in
        # this codebase.
        for sel in (selected or []):
            idx = sel["index"] if isinstance(sel, dict) else sel
            if idx == 0:
                _mode_exile_two(gs)
            elif idx == 1:
                _mode_remove_counters(gs)
        return []

    choice.callback_data['handler'] = _modal_handler
    return []


def blossoming_defense_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Blossoming Defense: Target creature you control gets +2/+2 and gains
    hexproof until end of turn.

    Phase 5b: target picking happens at cast time via ``target_requirements``.
    """
    spell_id, _caster_id = _ecl_get_spell_and_caster(state, "Blossoming Defense")
    events: list[Event] = []
    if not (targets and targets[0]):
        return events
    for t in targets[0]:
        tid, is_player = normalize_target(t, state)
        if is_player:
            continue
        events.extend([
            Event(
                type=EventType.PT_MODIFICATION,
                payload={
                    'object_id': tid,
                    'power_mod': 2,
                    'toughness_mod': 2,
                    'duration': 'end_of_turn',
                },
                source=spell_id,
            ),
            Event(
                type=EventType.KEYWORD_GRANT,
                payload={
                    'object_id': tid,
                    'keywords': ['hexproof'],
                    'until': 'end_of_turn',
                },
                source=spell_id,
            ),
        ])
    return events


# =============================================================================
# CARD DEFINITIONS
# =============================================================================

CHANGELING_WAYFINDER = make_creature(
    name="Changeling Wayfinder",
    power=1, toughness=2,
    mana_cost="{3}",
    colors=set(),
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nWhen this creature enters, you may search your library for a basic land card, reveal it, put it into your hand, then shuffle.",
    setup_interceptors=changeling_wayfinder_setup
)

ROOFTOP_PERCHER = make_creature(
    name="Rooftop Percher",
    power=3, toughness=3,
    mana_cost="{5}",
    colors=set(),
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nFlying\nWhen this creature enters, exile up to two target cards from graveyards. You gain 3 life.",
    setup_interceptors=rooftop_percher_setup
)

ADEPT_WATERSHAPER = make_creature(
    name="Adept Watershaper",
    power=3, toughness=4,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Cleric", "Merfolk"},
    text="Other tapped creatures you control have indestructible.",
    setup_interceptors=adept_watershaper_setup
)

AJANI_OUTLAND_CHAPERONE = make_planeswalker(
    name="Ajani, Outland Chaperone",
    mana_cost="{1}{W}{W}",
    colors={Color.WHITE},
    loyalty=3,
    subtypes={"Ajani"},
    supertypes={"Legendary"},
    text="+1: Create a 1/1 green and white Kithkin creature token.\n−2: Ajani deals 4 damage to target tapped creature.\n−8: Look at the top X cards of your library, where X is your life total. You may put any number of nonland permanent cards with mana value 3 or less from among them onto the battlefield. Then shuffle.",
    setup_interceptors=ajani_outland_chaperone_setup,
)

APPEAL_TO_EIRDU = make_instant(
    name="Appeal to Eirdu",
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nOne or two target creatures each get +2/+1 until end of turn.",
)

BARK_OF_DORAN = make_artifact(
    name="Bark of Doran",
    mana_cost="{1}{W}",
    text="Equipped creature gets +0/+1.\nAs long as equipped creature's toughness is greater than its power, it assigns combat damage equal to its toughness rather than its power.\nEquip {1} ({1}: Attach to target creature you control. Equip only as a sorcery.)",
    subtypes={"Equipment"},
    setup_interceptors=bark_of_doran_setup,
)

BRIGID_CLACHANS_HEART = make_creature(
    name="Brigid, Clachan's Heart",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Kithkin", "Legendary", "Warrior"},
    supertypes={"Legendary"},
    text="",
)

BURDENED_STONEBACK = make_creature(
    name="Burdened Stoneback",
    power=4, toughness=4,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Giant", "Warrior"},
    text="This creature enters with two -1/-1 counters on it.\n{1}{W}, Remove a counter from this creature: Target creature gains indestructible until end of turn. Activate only as a sorcery. (Damage and effects that say \"destroy\" don't destroy it. If its toughness is 0 or less, it still dies.)",
    setup_interceptors=burdened_stoneback_setup
)

CHAMPION_OF_THE_CLACHAN = make_creature(
    name="Champion of the Clachan",
    power=4, toughness=5,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Kithkin", "Knight"},
    text="Flash\nAs an additional cost to cast this spell, behold a Kithkin and exile it. (Exile a Kithkin you control or a Kithkin card from your hand.)\nOther Kithkin you control get +1/+1.\nWhen this creature leaves the battlefield, return the exiled card to its owner's hand.",
    setup_interceptors=champion_of_the_clachan_setup
)

CLACHAN_FESTIVAL = make_enchantment(
    name="Clachan Festival",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="When this enchantment enters, create two 1/1 green and white Kithkin creature tokens.\n{4}{W}: Create a 1/1 green and white Kithkin creature token.",
    subtypes={"Kithkin"},
    setup_interceptors=clachan_festival_setup
)

CRIB_SWAP = make_instant(
    name="Crib Swap",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="Changeling (This card is every creature type.)\nExile target creature. Its controller creates a 1/1 colorless Shapeshifter creature token with changeling.",
    subtypes={"Shapeshifter"},
)

CURIOUS_COLOSSUS = make_creature(
    name="Curious Colossus",
    power=7, toughness=7,
    mana_cost="{5}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Giant", "Warrior"},
    text="When this creature enters, each creature target opponent controls loses all abilities, becomes a Coward in addition to its other types, and has base power and toughness 1/1.",
    setup_interceptors=curious_colossus_setup,
)

EIRDU_CARRIER_OF_DAWN = make_creature(
    name="Eirdu, Carrier of Dawn",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Elemental", "God", "Legendary"},
    supertypes={"Legendary"},
    text="",
)

ENCUMBERED_REEJEREY = make_creature(
    name="Encumbered Reejerey",
    power=5, toughness=4,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Merfolk", "Soldier"},
    text="This creature enters with three -1/-1 counters on it.\nWhenever this creature becomes tapped while it has a -1/-1 counter on it, remove a -1/-1 counter from it.",
    setup_interceptors=encumbered_reejerey_setup
)

EVERSHRIKES_GIFT = make_enchantment(
    name="Evershrike's Gift",
    mana_cost="{W}",
    colors={Color.WHITE},
    text="Enchant creature\nEnchanted creature gets +1/+0 and has flying.\n{1}{W}, Blight 2: Return this card from your graveyard to your hand. Activate only as a sorcery. (To blight 2, put two -1/-1 counters on a creature you control.)",
    subtypes={"Aura"},
    setup_interceptors=evershrikes_gift_setup,
)

FLOCK_IMPOSTOR = make_creature(
    name="Flock Impostor",
    power=2, toughness=2,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nFlash\nFlying\nWhen this creature enters, return up to one other target creature you control to its owner's hand.",
    setup_interceptors=flock_impostor_setup
)

GALLANT_FOWLKNIGHT = make_creature(
    name="Gallant Fowlknight",
    power=3, toughness=4,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Kithkin", "Knight"},
    text="When this creature enters, creatures you control get +1/+0 until end of turn. Kithkin creatures you control also gain first strike until end of turn.",
    setup_interceptors=gallant_fowlknight_setup
)

GOLDMEADOW_NOMAD = make_creature(
    name="Goldmeadow Nomad",
    power=1, toughness=2,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Kithkin", "Scout"},
    text="{W}, Exile this card from your graveyard: Create a 1/1 green and white Kithkin creature token. Activate only as a sorcery.",
)
GOLDMEADOW_NOMAD.setup_in_graveyard = goldmeadow_nomad_gy_setup

def _keep_out_mode_damage(state, caster_id, spell_id, targets=None):
    """4 damage to target tapped creature."""
    if not targets:
        return []
    return [Event(
        type=EventType.DAMAGE,
        payload={'target': targets[0].id, 'amount': 4, 'source': spell_id},
        source=spell_id, controller=caster_id,
    )]


def _keep_out_mode_destroy_enchant(state, caster_id, spell_id, targets=None):
    """Destroy target enchantment."""
    if not targets:
        return []
    return [Event(
        type=EventType.DESTROY,
        payload={'object_id': targets[0].id},
        source=spell_id, controller=caster_id,
    )]


KEEP_OUT = make_instant(
    name="Keep Out",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Choose one —\n• Keep Out deals 4 damage to target tapped creature.\n• Destroy target enchantment.",
    resolve=make_modal_resolve(
        "Keep Out",
        modes=[
            ModeSpec(
                "Keep Out deals 4 damage to target tapped creature",
                _keep_out_mode_damage,
                target_requirement=TargetRequirement(
                    filter=creature_filter(tapped=True),
                    count=1, label="target tapped creature",
                ),
            ),
            ModeSpec(
                "Destroy target enchantment",
                _keep_out_mode_destroy_enchant,
                target_requirement=TargetRequirement(
                    filter=TargetFilter(types={CardType.ENCHANTMENT}),
                    count=1, label="target enchantment",
                ),
            ),
        ],
        min_modes=1, max_modes=1,
    ),
)

KINBINDING = make_enchantment(
    name="Kinbinding",
    mana_cost="{3}{W}{W}",
    colors={Color.WHITE},
    text="Creatures you control get +X/+X, where X is the number of creatures that entered the battlefield under your control this turn.\nAt the beginning of combat on your turn, create a 1/1 green and white Kithkin creature token.",
    setup_interceptors=kinbinding_setup,
)

KINSBAILE_ASPIRANT = make_creature(
    name="Kinsbaile Aspirant",
    power=2, toughness=1,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Citizen", "Kithkin"},
    text="As an additional cost to cast this spell, behold a Kithkin or pay {2}. (To behold a Kithkin, choose a Kithkin you control or reveal a Kithkin card from your hand.)\nWhenever another creature you control enters, this creature gets +1/+1 until end of turn.",
    setup_interceptors=kinsbaile_aspirant_setup
)

KINSCAER_SENTRY = make_creature(
    name="Kinscaer Sentry",
    power=2, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Kithkin", "Soldier"},
    text="First strike, lifelink\nWhenever this creature attacks, you may put a creature card with mana value X or less from your hand onto the battlefield tapped and attacking, where X is the number of attacking creatures you control.",
    setup_interceptors=kinscaer_sentry_setup,
)

KITHKEEPER = make_creature(
    name="Kithkeeper",
    power=3, toughness=3,
    mana_cost="{6}{W}",
    colors={Color.WHITE},
    subtypes={"Elemental"},
    text="Vivid — When this creature enters, create X 1/1 green and white Kithkin creature tokens, where X is the number of colors among permanents you control.\nTap three untapped creatures you control: This creature gets +3/+0 and gains flying until end of turn.",
    setup_interceptors=kithkeeper_setup
)

LIMINAL_HOLD = make_enchantment(
    name="Liminal Hold",
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    text="When this enchantment enters, exile up to one target nonland permanent an opponent controls until this enchantment leaves the battlefield. You gain 2 life.",
    setup_interceptors=liminal_hold_setup
)

MEANDERS_GUIDE = make_creature(
    name="Meanders Guide",
    power=3, toughness=2,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Merfolk", "Scout"},
    text="Whenever this creature attacks, you may tap another untapped Merfolk you control. When you do, return target creature card with mana value 3 or less from your graveyard to the battlefield.",
    setup_interceptors=meanders_guide_setup,
)

MOONLIT_LAMENTER = make_creature(
    name="Moonlit Lamenter",
    power=2, toughness=5,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Cleric", "Treefolk"},
    text="This creature enters with a -1/-1 counter on it.\n{1}{W}, Remove a counter from this creature: Draw a card. Activate only as a sorcery.",
    setup_interceptors=moonlit_lamenter_setup
)

MORNINGTIDES_LIGHT = make_sorcery(
    name="Morningtide's Light",
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    text="Exile any number of target creatures. At the beginning of the next end step, return those cards to the battlefield tapped under their owners' control.\nUntil your next turn, prevent all damage that would be dealt to you.\nExile Morningtide's Light.",
)

PERSONIFY = make_instant(
    name="Personify",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Exile target creature you control, then return that card to the battlefield under its owner's control. Create a 1/1 colorless Shapeshifter creature token with changeling. (It's every creature type.)",
)

PROTECTIVE_RESPONSE = make_instant(
    name="Protective Response",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nDestroy target attacking or blocking creature.",
)

PYRRHIC_STRIKE = make_instant(
    name="Pyrrhic Strike",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="As an additional cost to cast this spell, you may blight 2. (You may put two -1/-1 counters on a creature you control.)\nChoose one. If this spell's additional cost was paid, choose both instead.\n• Destroy target artifact or enchantment.\n• Destroy target creature with mana value 3 or greater.",
)

RELUCTANT_DOUNGUARD = make_creature(
    name="Reluctant Dounguard",
    power=4, toughness=4,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Kithkin", "Soldier"},
    text="This creature enters with two -1/-1 counters on it.\nWhenever another creature you control enters while this creature has a -1/-1 counter on it, remove a -1/-1 counter from this creature.",
    setup_interceptors=reluctant_dounguard_setup
)

RHYS_THE_EVERMORE = make_creature(
    name="Rhys, the Evermore",
    power=2, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Elf", "Warrior"},
    supertypes={"Legendary"},
    text="Flash\nWhen Rhys enters, another target creature you control gains persist until end of turn. (When it dies, if it had no -1/-1 counters on it, return it to the battlefield under its owner's control with a -1/-1 counter on it.)\n{W}, {T}: Remove any number of counters from target creature you control. Activate only as a sorcery.",
    setup_interceptors=rhys_the_evermore_setup,
)

RIVERGUARDS_REFLEXES = make_instant(
    name="Riverguard's Reflexes",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Target creature gets +2/+2 and gains first strike until end of turn. Untap it.",
    resolve=riverguards_reflexes_resolve,
    target_requirements=[target_creature(count=1)],
)

SHORE_LURKER = make_creature(
    name="Shore Lurker",
    power=3, toughness=3,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Merfolk", "Scout"},
    text="Flying\nWhen this creature enters, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)",
    setup_interceptors=shore_lurker_setup
)

SLUMBERING_WALKER = make_creature(
    name="Slumbering Walker",
    power=4, toughness=7,
    mana_cost="{3}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Giant", "Warrior"},
    text="This creature enters with two -1/-1 counters on it.\nAt the beginning of your end step, you may remove a counter from this creature. When you do, return target creature card with power 2 or less from your graveyard to the battlefield.",
    setup_interceptors=slumbering_walker_setup
)

SPIRAL_INTO_SOLITUDE = make_enchantment(
    name="Spiral into Solitude",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Enchant creature\nEnchanted creature can't attack or block.\n{1}{W}, Blight 1, Sacrifice this Aura: Exile enchanted creature. (To blight 1, put a -1/-1 counter on a creature you control.)",
    subtypes={"Aura"},
    setup_interceptors=spiral_into_solitude_setup,
)

SUNDAPPLED_CELEBRANT = make_creature(
    name="Sun-Dappled Celebrant",
    power=5, toughness=6,
    mana_cost="{4}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Cleric", "Treefolk"},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nVigilance",
)

THOUGHTWEFT_IMBUER = make_creature(
    name="Thoughtweft Imbuer",
    power=0, toughness=5,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Advisor", "Kithkin"},
    text="Whenever a creature you control attacks alone, it gets +X/+X until end of turn, where X is the number of Kithkin you control.",
    setup_interceptors=thoughtweft_imbuer_setup,
)

TIMID_SHIELDBEARER = make_creature(
    name="Timid Shieldbearer",
    power=2, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Kithkin", "Soldier"},
    text="{4}{W}: Creatures you control get +1/+1 until end of turn.",
    setup_interceptors=timid_shieldbearer_setup,
)

TRIBUTARY_VAULTER = make_creature(
    name="Tributary Vaulter",
    power=1, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Merfolk", "Warrior"},
    text="Flying\nWhenever this creature becomes tapped, another target Merfolk you control gets +2/+0 until end of turn.",
    setup_interceptors=tributary_vaulter_setup
)

WANDERBRINE_PREACHER = make_creature(
    name="Wanderbrine Preacher",
    power=2, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Cleric", "Merfolk"},
    text="Whenever this creature becomes tapped, you gain 2 life.",
    setup_interceptors=wanderbrine_preacher_setup
)

WANDERBRINE_TRAPPER = make_creature(
    name="Wanderbrine Trapper",
    power=2, toughness=1,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Merfolk", "Scout"},
    text="{1}, {T}, Tap another untapped creature you control: Tap target creature an opponent controls.",
    setup_interceptors=wanderbrine_trapper_setup,
)

WINNOWING = make_sorcery(
    name="Winnowing",
    mana_cost="{4}{W}{W}",
    colors={Color.WHITE},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nFor each player, you choose a creature that player controls. Then each player sacrifices all other creatures they control that don't share a creature type with the chosen creature they control.",
)

AQUITECTS_DEFENSES = make_enchantment(
    name="Aquitect's Defenses",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Flash\nEnchant creature you control\nWhen this Aura enters, enchanted creature gains hexproof until end of turn. (It can't be the target of spells or abilities your opponents control.)\nEnchanted creature gets +1/+2.",
    subtypes={"Aura"},
    setup_interceptors=aquitects_defenses_setup,
)

BLOSSOMBIND = make_enchantment(
    name="Blossombind",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Enchant creature\nWhen this Aura enters, tap enchanted creature.\nEnchanted creature can't become untapped and can't have counters put on it.",
    subtypes={"Aura"},
    setup_interceptors=blossombind_setup,
)

CHAMPIONS_OF_THE_SHOAL = make_creature(
    name="Champions of the Shoal",
    power=4, toughness=6,
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    subtypes={"Merfolk", "Soldier"},
    text="As an additional cost to cast this spell, behold a Merfolk and exile it. (Exile a Merfolk you control or a Merfolk card from your hand.)\nWhenever this creature enters or becomes tapped, tap up to one target creature and put a stun counter on it.\nWhen this creature leaves the battlefield, return the exiled card to its owner's hand.",
    setup_interceptors=champions_of_the_shoal_setup
)

DISRUPTOR_OF_CURRENTS = make_creature(
    name="Disruptor of Currents",
    power=3, toughness=3,
    mana_cost="{3}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Merfolk", "Wizard"},
    text="Flash\nConvoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nWhen this creature enters, return up to one other target nonland permanent to its owner's hand.",
    setup_interceptors=disruptor_of_currents_setup
)

FLITTERWING_NUISANCE = make_creature(
    name="Flitterwing Nuisance",
    power=2, toughness=2,
    mana_cost="{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Rogue"},
    text="Flying\nThis creature enters with a -1/-1 counter on it.\n{2}{U}, Remove a counter from this creature: Whenever a creature you control deals combat damage to a player or planeswalker this turn, draw a card.",
    setup_interceptors=flitterwing_nuisance_setup
)

GLAMER_GIFTER = make_creature(
    name="Glamer Gifter",
    power=1, toughness=2,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Wizard"},
    text="Flash\nFlying\nWhen this creature enters, choose up to one other target creature. Until end of turn, that creature has base power and toughness 4/4 and gains all creature types.",
    setup_interceptors=glamer_gifter_setup
)

GLAMERMITE = make_creature(
    name="Glamermite",
    power=2, toughness=2,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Rogue"},
    text="Flash\nFlying\nWhen this creature enters, choose one —\n• Tap target creature.\n• Untap target creature.",
    setup_interceptors=glamermite_setup
)

GLEN_ELENDRA_GUARDIAN = make_creature(
    name="Glen Elendra Guardian",
    power=3, toughness=4,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Wizard"},
    text="Flash\nFlying\nThis creature enters with a -1/-1 counter on it.\n{1}{U}, Remove a counter from this creature: Counter target noncreature spell. Its controller draws a card.",
    setup_interceptors=glen_elendra_guardian_setup
)

GLEN_ELENDRAS_ANSWER = make_instant(
    name="Glen Elendra's Answer",
    mana_cost="{2}{U}{U}",
    colors={Color.BLUE},
    text="This spell can't be countered.\nCounter all spells your opponents control and all abilities your opponents control. Create a 1/1 blue and black Faerie creature token with flying for each spell and ability countered this way.",
)

GRAVELGILL_SCOUNDREL = make_creature(
    name="Gravelgill Scoundrel",
    power=1, toughness=3,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Merfolk", "Rogue"},
    text="Vigilance\nWhenever this creature attacks, you may tap another untapped creature you control. If you do, this creature can't be blocked this turn.",
    setup_interceptors=gravelgill_scoundrel_setup,
)

HARMONIZED_CRESCENDO = make_instant(
    name="Harmonized Crescendo",
    mana_cost="{4}{U}{U}",
    colors={Color.BLUE},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nChoose a creature type. Draw a card for each permanent you control of that type.",
)

ILLUSION_SPINNERS = make_creature(
    name="Illusion Spinners",
    power=4, toughness=3,
    mana_cost="{4}{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Wizard"},
    text="You may cast this spell as though it had flash if you control a Faerie.\nFlying\nThis creature has hexproof as long as it's untapped. (It can't be the target of spells or abilities your opponents control.)",
    setup_interceptors=illusion_spinners_setup,
)

KULRATH_MYSTIC = make_creature(
    name="Kulrath Mystic",
    power=2, toughness=4,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Elemental", "Wizard"},
    text="Whenever you cast a spell with mana value 4 or greater, this creature gets +2/+0 and gains vigilance until end of turn.",
    setup_interceptors=kulrath_mystic_setup
)

LOCH_MARE = make_creature(
    name="Loch Mare",
    power=4, toughness=5,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Horse", "Serpent"},
    text="This creature enters with three -1/-1 counters on it.\n{1}{U}, Remove a counter from this creature: Draw a card.\n{2}{U}, Remove two counters from this creature: Tap target creature. Put a stun counter on it. (If a permanent with a stun counter would become untapped, remove one from it instead.)",
    setup_interceptors=loch_mare_setup
)

LOFTY_DREAMS = make_enchantment(
    name="Lofty Dreams",
    mana_cost="{3}{U}{U}",
    colors={Color.BLUE},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nEnchant creature\nWhen this Aura enters, draw a card.\nEnchanted creature gets +2/+2 and has flying.",
    subtypes={"Aura"},
    setup_interceptors=lofty_dreams_setup,
)

MIRRORFORM = make_instant(
    name="Mirrorform",
    mana_cost="{4}{U}{U}",
    colors={Color.BLUE},
    text="Each nonland permanent you control becomes a copy of target non-Aura permanent.",
)

NOGGLE_THE_MIND = make_enchantment(
    name="Noggle the Mind",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Flash\nEnchant creature\nEnchanted creature loses all abilities and is a colorless Noggle with base power and toughness 1/1. (It loses all colors and all other creature types.)",
    subtypes={"Aura"},
    setup_interceptors=noggle_the_mind_setup,
)

OKO_LORWYN_LIEGE = make_planeswalker(
    name="Oko, Lorwyn Liege",
    mana_cost="",
    colors=set(),
    loyalty=0,
    subtypes={"//", "Legendary", "Oko", "Planeswalker"},
    supertypes={"Legendary"},
    text="",
)

OMNICHANGELING = make_creature(
    name="Omni-Changeling",
    power=0, toughness=0,
    mana_cost="{3}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nConvoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nYou may have this creature enter as a copy of any creature on the battlefield, except it has changeling.",
    setup_interceptors=omnichangeling_setup,
)

PESTERED_WELLGUARD = make_creature(
    name="Pestered Wellguard",
    power=3, toughness=2,
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    subtypes={"Merfolk", "Soldier"},
    text="Whenever this creature becomes tapped, create a 1/1 blue and black Faerie creature token with flying.",
    setup_interceptors=pestered_wellguard_setup
)

def rime_chill_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Self-cost: vivid — {1} less per color among permanents you control.

    Skipped clauses:
      * Resolution effect ('tap up to two creatures, put stun counters,
        draw a card') is left to cast-effect dispatch elsewhere.
    """
    def amount_fn(card: GameObject, st: GameState) -> int:
        return _vivid_color_count(obj.controller, st)

    return [make_cost_reduction(obj, applies_to=lambda c, p, s: True,
                                amount=amount_fn, self_only=True)]


RIME_CHILL = make_instant(
    name="Rime Chill",
    mana_cost="{6}{U}",
    colors={Color.BLUE},
    text="Vivid — This spell costs {1} less to cast for each color among permanents you control.\nTap up to two target creatures. Put a stun counter on each of them. (If a permanent with a stun counter would become untapped, remove one from it instead.)\nDraw a card.",
    setup_interceptors=rime_chill_setup,
)

RIMEFIRE_TORQUE = make_artifact(
    name="Rimefire Torque",
    mana_cost="{1}{U}",
    text="As this artifact enters, choose a creature type.\nWhenever a permanent you control of the chosen type enters, put a charge counter on this artifact.\n{T}, Remove three charge counters from this artifact: When you next cast an instant or sorcery spell this turn, copy it. You may choose new targets for the copy.",
    setup_interceptors=rimefire_torque_setup,
)

RIMEKIN_RECLUSE = make_creature(
    name="Rimekin Recluse",
    power=3, toughness=2,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Elemental", "Wizard"},
    text="When this creature enters, return up to one other target creature to its owner's hand.",
    setup_interceptors=rimekin_recluse_setup
)

RUN_AWAY_TOGETHER = make_instant(
    name="Run Away Together",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    # Phase 5b cross-target: split the "two creatures, different controllers"
    # set-constraint into two chained requirements. The second one is a
    # callable builder that excludes any creature sharing the first pick's
    # controller, so the prompt UI can't offer an invalid second target.
    text="Choose two target creatures controlled by different players. Return those creatures to their owners' hands.",
    resolve=run_away_together_resolve,
    target_requirements=[
        target_creature(count=1, label="target creature"),
        target_creature_different_controller(
            label="target creature controlled by a different player",
        ),
    ],
)

SHINESTRIKER = make_creature(
    name="Shinestriker",
    power=3, toughness=3,
    mana_cost="{4}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Elemental"},
    text="Flying\nVivid — When this creature enters, draw cards equal to the number of colors among permanents you control.",
    setup_interceptors=shinestriker_setup
)

SILVERGILL_MENTOR = make_creature(
    name="Silvergill Mentor",
    power=2, toughness=1,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Merfolk", "Wizard"},
    text="As an additional cost to cast this spell, behold a Merfolk or pay {2}. (To behold a Merfolk, choose a Merfolk you control or reveal a Merfolk from your hand.)\nWhen this creature enters, create a 1/1 white and blue Merfolk creature token.",
    setup_interceptors=silvergill_mentor_setup
)

SILVERGILL_PEDDLER = make_creature(
    name="Silvergill Peddler",
    power=2, toughness=3,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Citizen", "Merfolk"},
    text="Whenever this creature becomes tapped, draw a card, then discard a card.",
    setup_interceptors=silvergill_peddler_setup
)

def spell_snare_resolve(targets, state: GameState) -> list[Event]:
    """Counter the spell if it is still on the stack with mana value 2."""
    spell = _resolving(state, "Spell Snare")
    return [Event(type=EventType.COUNTER, payload={'spell_id': oid}, source=spell.id if spell else None)
            for oid in _target_ids(targets)
            if oid in state.objects and state.objects[oid].zone == ZoneType.STACK
            and _mana_value_of(state.objects[oid]) == 2]


SPELL_SNARE = make_instant(
    name="Spell Snare",
    mana_cost="{U}",
    colors={Color.BLUE},
    text="Counter target spell with mana value 2.",
    resolve=spell_snare_resolve,
    target_requirements=[target_spell(mana_value_min=2, mana_value_max=2)],
)

STRATOSOARER = make_creature(
    name="Stratosoarer",
    power=3, toughness=5,
    mana_cost="{4}{U}",
    colors={Color.BLUE},
    subtypes={"Elemental"},
    text="Flying\nWhen this creature enters, target creature gains flying until end of turn.\nBasic landcycling {1}{U} ({1}{U}, Discard this card: Search your library for a basic land card, reveal it, put it into your hand, then shuffle.)",
    setup_interceptors=stratosoarer_setup,
)
STRATOSOARER.setup_in_hand = _make_typecycling_setup("{1}{U}", None)

SUMMIT_SENTINEL = make_creature(
    name="Summit Sentinel",
    power=1, toughness=3,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Elemental", "Soldier"},
    text="When this creature dies, draw a card.",
    setup_interceptors=summit_sentinel_setup
)

SUNDERFLOCK = make_creature(
    name="Sunderflock",
    power=5, toughness=5,
    mana_cost="{7}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Elemental"},
    text="This spell costs {X} less to cast, where X is the greatest mana value among Elementals you control.\nFlying\nWhen this creature enters, if you cast it, return all non-Elemental creatures to their owners' hands.",
    setup_interceptors=sunderflock_setup,
)

SWAT_AWAY = make_instant(
    name="Swat Away",
    mana_cost="{2}{U}{U}",
    colors={Color.BLUE},
    text="This spell costs {2} less to cast if a creature is attacking you.\nThe owner of target spell or creature puts it on their choice of the top or bottom of their library.",
)

SYGG_WANDERWINE_WISDOM = make_creature(
    name="Sygg, Wanderwine Wisdom",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Legendary", "Merfolk", "Wizard"},
    supertypes={"Legendary"},
    text="",
)

TANUFEL_RIMESPEAKER = make_creature(
    name="Tanufel Rimespeaker",
    power=2, toughness=4,
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    subtypes={"Elemental", "Wizard"},
    text="Whenever you cast a spell with mana value 4 or greater, draw a card.",
    setup_interceptors=tanufel_rimespeaker_setup
)

TEMPORAL_CLEANSING = make_sorcery(
    name="Temporal Cleansing",
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nThe owner of target nonland permanent puts it into their library second from the top or on the bottom.",
)

THIRST_FOR_IDENTITY = make_instant(
    name="Thirst for Identity",
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    text="Draw three cards. Then discard two cards unless you discard a creature card.",
    resolve=thirst_for_identity_resolve,
)

UNEXPECTED_ASSISTANCE = make_instant(
    name="Unexpected Assistance",
    mana_cost="{3}{U}{U}",
    colors={Color.BLUE},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nDraw three cards, then discard a card.",
)

UNWELCOME_SPRITE = make_creature(
    name="Unwelcome Sprite",
    power=2, toughness=1,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Rogue"},
    text="Flying\nWhenever you cast a spell during an opponent's turn, surveil 2. (Look at the top two cards of your library. You may put any number of them into your graveyard and the rest on top of your library in any order.)",
    setup_interceptors=unwelcome_sprite_setup
)

WANDERWINE_DISTRACTER = make_creature(
    name="Wanderwine Distracter",
    power=4, toughness=3,
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    subtypes={"Merfolk", "Wizard"},
    text="Whenever this creature becomes tapped, target creature an opponent controls gets -3/-0 until end of turn.",
    setup_interceptors=wanderwine_distracter_setup
)

WANDERWINE_FAREWELL = make_sorcery(
    name="Wanderwine Farewell",
    mana_cost="{5}{U}{U}",
    colors={Color.BLUE},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nReturn one or two target nonland permanents to their owners' hands. Then if you control a Merfolk, create a 1/1 white and blue Merfolk creature token for each permanent returned to its owner's hand this way.",
    subtypes={"Merfolk"},
    resolve=wanderwine_farewell_resolve,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(
            types={CardType.CREATURE, CardType.ARTIFACT, CardType.ENCHANTMENT, CardType.PLANESWALKER},
            zones=[ZoneType.BATTLEFIELD],
        ),
        count=2, count_type='up_to',
        label="one or two target nonland permanents",
    )],
)

WILD_UNRAVELING = make_instant(
    name="Wild Unraveling",
    mana_cost="{U}{U}",
    colors={Color.BLUE},
    text="As an additional cost to cast this spell, blight 2 or pay {1}. (To blight 2, put two -1/-1 counters on a creature you control.)\nCounter target spell.",
)

def _aunties_sentence_mode_discard(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Target opponent reveals hand; you choose nonland permanent; that player discards.
    Engine gap: full reveal-and-pick flow not modeled here. Emit a generic DISCARD
    of 1 nonland permanent card from a chosen opponent.
    """
    opp_ids = [pid for pid in state.players.keys() if pid != caster_id]
    if not opp_ids:
        return []
    def _on_target(ch, selected, st):
        if not selected:
            return []
        return [Event(
            type=EventType.DISCARD,
            payload={'player': selected[0], 'amount': 1, 'nonland_permanent': True, 'chosen_by': caster_id},
            source=spell_id, controller=caster_id,
        )]
    tc = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=opp_ids,
        prompt="Auntie's Sentence: choose target opponent",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


def _aunties_sentence_mode_minus(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Target creature gets -2/-2 until end of turn."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types)
    ]
    if not legal:
        return []
    def _on_target(ch, selected, st):
        if not selected:
            return []
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={'object_id': selected[0], 'power_mod': -2, 'toughness_mod': -2, 'duration': 'end_of_turn'},
            source=spell_id, controller=caster_id,
        )]
    tc = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Auntie's Sentence: choose creature for -2/-2",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


AUNTIES_SENTENCE = make_sorcery(
    name="Auntie's Sentence",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Choose one —\n• Target opponent reveals their hand. You choose a nonland permanent card from it. That player discards that card.\n• Target creature gets -2/-2 until end of turn.",
    resolve=make_modal_resolve(
        "Auntie's Sentence",
        modes=[
            ("Target opponent reveals hand and discards a chosen nonland permanent", _aunties_sentence_mode_discard),
            ("Target creature gets -2/-2 until end of turn", _aunties_sentence_mode_minus),
        ],
        min_modes=1, max_modes=1,
    ),
)

BARBED_BLOODLETTER = make_artifact(
    name="Barbed Bloodletter",
    mana_cost="{1}{B}",
    text="Flash\nWhen this Equipment enters, attach it to target creature you control. That creature gains wither until end of turn. (It deals damage to creatures in the form of -1/-1 counters.)\nEquipped creature gets +1/+2.\nEquip {2}",
    subtypes={"Equipment"},
    setup_interceptors=barbed_bloodletter_setup,
)

BILEVIAL_BOGGART = make_creature(
    name="Bile-Vial Boggart",
    power=1, toughness=1,
    mana_cost="{B}",
    colors={Color.BLACK},
    subtypes={"Assassin", "Goblin"},
    text="When this creature dies, put a -1/-1 counter on up to one target creature.",
    setup_interceptors=bilevial_boggart_setup
)

BITTERBLOOM_BEARER = make_creature(
    name="Bitterbloom Bearer",
    power=1, toughness=1,
    mana_cost="{B}{B}",
    colors={Color.BLACK},
    subtypes={"Faerie", "Rogue"},
    text="Flash\nFlying\nAt the beginning of your upkeep, you lose 1 life and create a 1/1 blue and black Faerie creature token with flying.",
    setup_interceptors=bitterbloom_bearer_setup
)

BLIGHT_ROT = make_instant(
    name="Blight Rot",
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    text="Put four -1/-1 counters on target creature.",
    resolve=blight_rot_resolve,
    target_requirements=[target_creature(count=1)],
)

BLIGHTED_BLACKTHORN = make_creature(
    name="Blighted Blackthorn",
    power=3, toughness=7,
    mana_cost="{4}{B}",
    colors={Color.BLACK},
    subtypes={"Treefolk", "Warlock"},
    text="Whenever this creature enters or attacks, you may blight 2. If you do, you draw a card and lose 1 life. (To blight 2, put two -1/-1 counters on a creature you control.)",
    setup_interceptors=blighted_blackthorn_setup,
)

BLOODLINE_BIDDING = make_sorcery(
    name="Bloodline Bidding",
    mana_cost="{6}{B}{B}",
    colors={Color.BLACK},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nChoose a creature type. Return all creature cards of the chosen type from your graveyard to the battlefield.",
)

BOGGART_MISCHIEF = make_enchantment(
    name="Boggart Mischief",
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    text="When this enchantment enters, you may blight 1. If you do, create two 1/1 black and red Goblin creature tokens. (To blight 1, put a -1/-1 counter on a creature you control.)\nWhenever a Goblin creature you control dies, each opponent loses 1 life and you gain 1 life.",
    subtypes={"Goblin"},
    setup_interceptors=boggart_mischief_setup,
)

BOGGART_PRANKSTER = make_creature(
    name="Boggart Prankster",
    power=1, toughness=3,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Goblin", "Warrior"},
    text="Whenever you attack, target attacking Goblin you control gets +1/+0 until end of turn.",
    setup_interceptors=boggart_prankster_setup,
)

BOGSLITHERS_EMBRACE = make_sorcery(
    name="Bogslither's Embrace",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="As an additional cost to cast this spell, blight 1 or pay {3}. (To blight 1, put a -1/-1 counter on a creature you control.)\nExile target creature.",
)

CHAMPION_OF_THE_WEIRD = make_creature(
    name="Champion of the Weird",
    power=5, toughness=5,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Berserker", "Goblin"},
    text="As an additional cost to cast this spell, behold a Goblin and exile it. (Exile a Goblin you control or a Goblin card from your hand.)\nPay 1 life, Blight 2: Target opponent blights 2. Activate only as a sorcery.\nWhen this creature leaves the battlefield, return the exiled card to its owner's hand.",
    setup_interceptors=champion_of_the_weird_setup,
)

CREAKWOOD_SAFEWRIGHT = make_creature(
    name="Creakwood Safewright",
    power=5, toughness=5,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Elf", "Warrior"},
    text="This creature enters with three -1/-1 counters on it.\nAt the beginning of your end step, if there is an Elf card in your graveyard and this creature has a -1/-1 counter on it, remove a -1/-1 counter from this creature.",
    setup_interceptors=creakwood_safewright_setup
)

DARKNESS_DESCENDS = make_sorcery(
    name="Darkness Descends",
    mana_cost="{2}{B}{B}",
    colors={Color.BLACK},
    text="Put two -1/-1 counters on each creature.",
    resolve=darkness_descends_resolve,
)

DAWNHAND_DISSIDENT = make_creature(
    name="Dawnhand Dissident",
    power=1, toughness=2,
    mana_cost="{B}",
    colors={Color.BLACK},
    subtypes={"Elf", "Warlock"},
    text="{T}, Blight 1: Surveil 1.\n{T}, Blight 2: Exile target card from a graveyard.\nDuring your turn, you may cast creature spells from among cards you own exiled with this creature by removing three counters from among creatures you control in addition to paying their other costs.",
    setup_interceptors=dawnhand_dissident_setup,
)

DAWNHAND_EULOGIST = make_creature(
    name="Dawnhand Eulogist",
    power=3, toughness=3,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Elf", "Warlock"},
    text="Menace (This creature can't be blocked except by two or more creatures.)\nWhen this creature enters, mill three cards. Then if there is an Elf card in your graveyard, each opponent loses 2 life and you gain 2 life. (To mill three cards, put the top three cards of your library into your graveyard.)",
    setup_interceptors=dawnhand_eulogist_setup
)

DOSE_OF_DAWNGLOW = make_instant(
    name="Dose of Dawnglow",
    mana_cost="{4}{B}",
    colors={Color.BLACK},
    text="Return target creature card from your graveyard to the battlefield. Then if it isn't your main phase, blight 2. (Put two -1/-1 counters on a creature you control.)",
)

DREAM_SEIZER = make_creature(
    name="Dream Seizer",
    power=3, toughness=2,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Faerie", "Rogue"},
    text="Flying\nWhen this creature enters, you may blight 1. If you do, each opponent discards a card. (To blight 1, put a -1/-1 counter on a creature you control.)",
    setup_interceptors=dream_seizer_setup,
)

GLOOM_RIPPER = make_creature(
    name="Gloom Ripper",
    power=4, toughness=4,
    mana_cost="{3}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Assassin", "Elf"},
    text="When this creature enters, target creature you control gets +X/+0 until end of turn and up to one target creature an opponent controls gets -0/-X until end of turn, where X is the number of Elves you control plus the number of Elf cards in your graveyard.",
    setup_interceptors=gloom_ripper_setup,
)

GNARLBARK_ELM = make_creature(
    name="Gnarlbark Elm",
    power=3, toughness=4,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Treefolk", "Warlock"},
    text="This creature enters with two -1/-1 counters on it.\n{2}{B}, Remove two counters from this creature: Target creature gets -2/-2 until end of turn. Activate only as a sorcery.",
    setup_interceptors=gnarlbark_elm_setup
)

GRAVESHIFTER = make_creature(
    name="Graveshifter",
    power=2, toughness=2,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nWhen this creature enters, you may return target creature card from your graveyard to your hand.",
    setup_interceptors=graveshifter_setup
)

GRUB_STORIED_MATRIARCH = make_creature(
    name="Grub, Storied Matriarch",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Goblin", "Legendary", "Warlock"},
    supertypes={"Legendary"},
    text="",
)

GUTSPLITTER_GANG = make_creature(
    name="Gutsplitter Gang",
    power=6, toughness=6,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Berserker", "Goblin"},
    text="At the beginning of your first main phase, you may blight 2. If you don't, you lose 3 life. (To blight 2, put two -1/-1 counters on a creature you control.)",
    setup_interceptors=gutsplitter_gang_setup,
)

HEIRLOOM_AUNTIE = make_creature(
    name="Heirloom Auntie",
    power=4, toughness=4,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Goblin", "Warlock"},
    text="This creature enters with two -1/-1 counters on it.\nWhenever another creature you control dies, surveil 1, then remove a -1/-1 counter from this creature. (To surveil 1, look at the top card of your library. You may put it into your graveyard.)",
    setup_interceptors=heirloom_auntie_setup
)

IRONSHIELD_ELF = make_creature(
    name="Iron-Shield Elf",
    power=3, toughness=1,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Elf", "Warrior"},
    text="Discard a card: This creature gains indestructible until end of turn. Tap it. (Damage and effects that say \"destroy\" don't destroy it. If its toughness is 0 or less, it still dies.)",
    setup_interceptors=ironshield_elf_setup,
)

MOONGLOVE_EXTRACTOR = make_creature(
    name="Moonglove Extractor",
    power=2, toughness=1,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Elf", "Warlock"},
    text="Whenever this creature attacks, you draw a card and lose 1 life.",
    setup_interceptors=moonglove_extractor_setup
)

MOONSHADOW = make_creature(
    name="Moonshadow",
    power=7, toughness=7,
    mana_cost="{B}",
    colors={Color.BLACK},
    subtypes={"Elemental"},
    text="Menace\nThis creature enters with six -1/-1 counters on it.\nWhenever one or more permanent cards are put into your graveyard from anywhere while this creature has a -1/-1 counter on it, remove a -1/-1 counter from this creature.",
    setup_interceptors=moonshadow_setup
)

MORNSONG_ARIA = make_enchantment(
    name="Mornsong Aria",
    mana_cost="{1}{B}{B}",
    colors={Color.BLACK},
    text="Players can't draw cards or gain life.\nAt the beginning of each player's draw step, that player loses 3 life, searches their library for a card, puts it into their hand, then shuffles.",
    supertypes={"Legendary"},
    setup_interceptors=mornsong_aria_setup,
)

MUDBUTTON_CURSETOSSER = make_creature(
    name="Mudbutton Cursetosser",
    power=2, toughness=1,
    mana_cost="{B}",
    colors={Color.BLACK},
    subtypes={"Goblin", "Warlock"},
    text="As an additional cost to cast this spell, behold a Goblin or pay {2}. (To behold a Goblin, choose a Goblin you control or reveal a Goblin card from your hand.)\nThis creature can't block.\nWhen this creature dies, destroy target creature an opponent controls with power 2 or less.",
    setup_interceptors=mudbutton_cursetosser_setup
)

NAMELESS_INVERSION = make_instant(
    name="Nameless Inversion",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Changeling (This card is every creature type.)\nTarget creature gets +3/-3 and loses all creature types until end of turn.",
    subtypes={"Shapeshifter"},
    resolve=nameless_inversion_resolve,
    target_requirements=[target_creature(count=1)],
)

NIGHTMARE_SOWER = make_creature(
    name="Nightmare Sower",
    power=2, toughness=3,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Assassin", "Faerie"},
    text="Flying, lifelink\nWhenever you cast a spell during an opponent's turn, put a -1/-1 counter on up to one target creature.",
    setup_interceptors=nightmare_sower_setup
)

PERFECT_INTIMIDATION = make_sorcery(
    name="Perfect Intimidation",
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    text="Choose one or both —\n• Target opponent exiles two cards from their hand.\n• Remove all counters from target creature.",
    resolve=perfect_intimidation_resolve,
)

def requiting_hex_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """The optional blight 1, asked as the spell is cast: the cast path reads
    no optional additional cost, so the card asks on its own CAST event,
    before any player gets priority, and marks the spell when it is paid."""
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    def cast_filter(event: Event, st: GameState) -> bool:
        return event.type == EventType.CAST and event.payload.get('spell_id') == obj.id

    def blighted(choice, selected, st: GameState) -> list[Event]:
        if not selected or selected[0] == "none":
            return []
        obj.state.requiting_hex_blighted = True
        return [Event(type=EventType.COUNTER_ADDED,
                      payload={'object_id': selected[0], 'counter_type': '-1/-1', 'amount': 1},
                      source=obj.id)]

    def ask(event: Event, st: GameState) -> InterceptorResult:
        obj.state.requiting_hex_blighted = False
        caster = event.payload.get('caster') or obj.controller
        mine = [o for o in st.objects.values()
                if o.zone == ZoneType.BATTLEFIELD and o.controller == caster
                and CardType.CREATURE in o.characteristics.types]
        if not mine:
            return InterceptorResult(action=InterceptorAction.REACT)
        sturdiest = max(mine, key=lambda o: get_toughness(o, st))
        events = create_choice_and_resolve(
            st, choice_type="target", player_id=caster,
            prompt="Requiting Hex: blight 1 (a -1/-1 counter on a creature you control) to gain 2 life?",
            options=[{"id": "none", "label": "Don't blight", "name": "Don't blight"}]
                    + [{"id": o.id, "label": o.name, "name": o.name} for o in mine],
            source_id=obj.id, handler=blighted,
            heuristic_pick=[sturdiest.id if get_toughness(sturdiest, st) >= 3 else "none"],
        )
        return InterceptorResult(action=InterceptorAction.REACT, new_events=events)

    return [Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                        priority=InterceptorPriority.REACT, filter=cast_filter, handler=ask,
                        duration='forever')]


def requiting_hex_resolve(targets, state: GameState) -> list[Event]:
    """Destroy the creature if it is still a legal target; gain 2 life if blighted."""
    spell = _resolving(state, "Requiting Hex")
    events = []
    for oid in _target_ids(targets):
        target = state.objects.get(oid)
        if _on_battlefield(state, oid, CardType.CREATURE) and _mana_value_of(target) <= 2:
            events.append(Event(type=EventType.OBJECT_DESTROYED, payload={'object_id': oid},
                                source=spell.id if spell else None))
    if spell is not None and getattr(spell.state, 'requiting_hex_blighted', False):
        events.append(Event(type=EventType.LIFE_CHANGE,
                            payload={'player': spell.controller, 'amount': 2}, source=spell.id))
    return events


def _mana_value_of(obj) -> int:
    total = 0
    for symbol in re.findall(r"\{([^}]+)\}", obj.characteristics.mana_cost or ""):
        total += int(symbol) if symbol.isdigit() else (0 if symbol == "X" else 1)
    return total


REQUITING_HEX = make_instant(
    name="Requiting Hex",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="As an additional cost to cast this spell, you may blight 1. (You may put a -1/-1 counter on a creature you control.)\nDestroy target creature with mana value 2 or less. If this spell's additional cost was paid, you gain 2 life.",
    setup_interceptors=requiting_hex_setup,
    resolve=requiting_hex_resolve,
    target_requirements=[target_creature(mana_value_max=2)],
)

RETCHED_WRETCH = make_creature(
    name="Retched Wretch",
    power=4, toughness=2,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Goblin"},
    text="When this creature dies, if it had a -1/-1 counter on it, return it to the battlefield under its owner's control and it loses all abilities.",
    setup_interceptors=retched_wretch_setup,
)

SCARBLADE_SCOUT = make_creature(
    name="Scarblade Scout",
    power=2, toughness=2,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Elf", "Scout"},
    text="Lifelink\nWhen this creature enters, mill two cards. (Put the top two cards of your library into your graveyard.)",
    setup_interceptors=scarblade_scout_setup
)

SCARBLADES_MALICE = make_instant(
    name="Scarblade's Malice",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="Target creature you control gains deathtouch and lifelink until end of turn. When that creature dies this turn, create a 2/2 black and green Elf creature token.",
)

SHIMMERCREEP = make_creature(
    name="Shimmercreep",
    power=3, toughness=5,
    mana_cost="{4}{B}",
    colors={Color.BLACK},
    subtypes={"Elemental"},
    text="Menace (This creature can't be blocked except by two or more creatures.)\nVivid — When this creature enters, each opponent loses X life and you gain X life, where X is the number of colors among permanents you control.",
    setup_interceptors=shimmercreep_setup
)

TASTER_OF_WARES = make_creature(
    name="Taster of Wares",
    power=3, toughness=2,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Goblin", "Warlock"},
    text="When this creature enters, target opponent reveals X cards from their hand, where X is the number of Goblins you control. You choose one of those cards. That player exiles it. If an instant or sorcery card is exiled this way, you may cast it for as long as you control this creature, and mana of any type can be spent to cast that spell.",
    setup_interceptors=taster_of_wares_setup,
)

TWILIGHT_DIVINER = make_creature(
    name="Twilight Diviner",
    power=3, toughness=3,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Cleric", "Elf"},
    text="When this creature enters, surveil 2. (Look at the top two cards of your library, then put any number of them into your graveyard and the rest on top of your library in any order.)\nWhenever one or more other creatures you control enter, if they entered or were cast from a graveyard, create a token that's a copy of one of them. This ability triggers only once each turn.",
    setup_interceptors=twilight_diviner_setup
)

def _unbury_mode_one(state, caster_id, spell_id, targets=None):
    """Return target creature card from your graveyard to hand."""
    if not targets:
        return []
    return [Event(
        type=EventType.RETURN_FROM_GRAVEYARD,
        payload={'card_id': targets[0].id, 'destination': 'hand'},
        source=spell_id, controller=caster_id,
    )]


def _unbury_mode_two(state, caster_id, spell_id, targets=None):
    """Return two creature cards sharing a type. Engine gap: shared-type
    validation not enforced — pick any two creature cards.
    """
    if not targets or len(targets) < 2:
        return []
    return [
        Event(
            type=EventType.RETURN_FROM_GRAVEYARD,
            payload={'card_id': t.id, 'destination': 'hand'},
            source=spell_id, controller=caster_id,
        )
        for t in targets[:2]
    ]


UNBURY = make_instant(
    name="Unbury",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Choose one —\n• Return target creature card from your graveyard to your hand.\n• Return two target creature cards that share a creature type from your graveyard to your hand.",
    resolve=make_modal_resolve(
        "Unbury",
        modes=[
            ModeSpec(
                "Return target creature card from your graveyard to your hand",
                _unbury_mode_one,
                target_requirement=TargetRequirement(
                    filter=TargetFilter(
                        types={CardType.CREATURE},
                        zones=[ZoneType.GRAVEYARD],
                        controller='you',
                    ),
                    count=1, label="target creature card in your graveyard",
                ),
            ),
            ModeSpec(
                "Return two target creature cards (shared-type partial)",
                _unbury_mode_two,
                target_requirement=TargetRequirement(
                    filter=TargetFilter(
                        types={CardType.CREATURE},
                        zones=[ZoneType.GRAVEYARD],
                        controller='you',
                    ),
                    count=2, label="two target creature cards in your graveyard",
                ),
            ),
        ],
        min_modes=1, max_modes=1,
    ),
)

ASHLING_REKINDLED = make_creature(
    name="Ashling, Rekindled",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Elemental", "Legendary", "Sorcerer"},
    supertypes={"Legendary"},
    text="",
)

BOLDWYR_AGGRESSOR = make_creature(
    name="Boldwyr Aggressor",
    power=2, toughness=5,
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    subtypes={"Giant", "Warrior"},
    text="Double strike\nOther Giants you control have double strike.",
    setup_interceptors=boldwyr_aggressor_setup
)

BONECLUB_BERSERKER = make_creature(
    name="Boneclub Berserker",
    power=2, toughness=4,
    mana_cost="{3}{R}",
    colors={Color.RED},
    subtypes={"Berserker", "Goblin"},
    text="This creature gets +2/+0 for each other Goblin you control.",
    setup_interceptors=boneclub_berserker_setup
)

BOULDER_DASH = make_sorcery(
    name="Boulder Dash",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Boulder Dash deals 2 damage to any target and 1 damage to any other target.",
)

BRAMBLEBACK_BRUTE = make_creature(
    name="Brambleback Brute",
    power=4, toughness=5,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Giant", "Warrior"},
    text="This creature enters with two -1/-1 counters on it.\n{1}{R}, Remove a counter from this creature: Target creature can't block this turn. Activate only as a sorcery.",
    setup_interceptors=brambleback_brute_setup
)

BURNING_CURIOSITY = make_sorcery(
    name="Burning Curiosity",
    mana_cost="{2}{R}",
    colors={Color.RED},
    text="As an additional cost to cast this spell, you may blight 1. (You may put a -1/-1 counter on a creature you control.)\nExile the top two cards of your library. If this spell's additional cost was paid, exile the top three cards instead. Until the end of your next turn, you may play those cards.",
)

CHAMPION_OF_THE_PATH = make_creature(
    name="Champion of the Path",
    power=7, toughness=3,
    mana_cost="{3}{R}",
    colors={Color.RED},
    subtypes={"Elemental", "Sorcerer"},
    text="As an additional cost to cast this spell, behold an Elemental and exile it. (Exile an Elemental you control or an Elemental card from your hand.)\nWhenever another Elemental you control enters, it deals damage equal to its power to each opponent.\nWhen this creature leaves the battlefield, return the exiled card to its owner's hand.",
    setup_interceptors=champion_of_the_path_setup
)

CINDER_STRIKE = make_sorcery(
    name="Cinder Strike",
    mana_cost="{R}",
    colors={Color.RED},
    text="As an additional cost to cast this spell, you may blight 1. (You may put a -1/-1 counter on a creature you control.)\nCinder Strike deals 2 damage to target creature. It deals 4 damage to that creature instead if this spell's additional cost was paid.",
)

COLLECTIVE_INFERNO = make_enchantment(
    name="Collective Inferno",
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nAs this enchantment enters, choose a creature type.\nDouble all damage that sources you control of the chosen type would deal.",
    setup_interceptors=collective_inferno_setup
)

ELDER_AUNTIE = make_creature(
    name="Elder Auntie",
    power=2, toughness=2,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Warlock"},
    text="When this creature enters, create a 1/1 black and red Goblin creature token.",
    setup_interceptors=elder_auntie_setup
)

ENDBLAZE_EPIPHANY = make_instant(
    name="End-Blaze Epiphany",
    mana_cost="{X}{R}",
    colors={Color.RED},
    text="End-Blaze Epiphany deals X damage to target creature. When that creature dies this turn, exile a number of cards from the top of your library equal to its power, then choose a card exiled this way. Until the end of your next turn, you may play that card.",
)

ENRAGED_FLAMECASTER = make_creature(
    name="Enraged Flamecaster",
    power=3, toughness=2,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Elemental", "Sorcerer"},
    text="Reach\nWhenever you cast a spell with mana value 4 or greater, this creature deals 2 damage to each opponent.",
    setup_interceptors=enraged_flamecaster_setup
)

EXPLOSIVE_PRODIGY = make_creature(
    name="Explosive Prodigy",
    power=1, toughness=1,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Elemental", "Sorcerer"},
    text="Vivid — When this creature enters, it deals X damage to target creature an opponent controls, where X is the number of colors among permanents you control.",
    setup_interceptors=explosive_prodigy_setup
)

FEED_THE_FLAMES = make_instant(
    name="Feed the Flames",
    mana_cost="{3}{R}",
    colors={Color.RED},
    text="Feed the Flames deals 5 damage to target creature. If that creature would die this turn, exile it instead.",
)

FLAMECHAIN_MAULER = make_creature(
    name="Flame-Chain Mauler",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Elemental", "Warrior"},
    text="{1}{R}: This creature gets +1/+0 and gains menace until end of turn. (It can't be blocked except by two or more creatures.)",
    setup_interceptors=flamechain_mauler_setup
)

FLAMEBRAIDER = make_creature(
    name="Flamebraider",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Bard", "Elemental"},
    text="{T}: Add two mana in any combination of colors. Spend this mana only to cast Elemental spells or activate abilities of Elemental sources.",
)

FLAMEKIN_GILDWEAVER = make_creature(
    name="Flamekin Gildweaver",
    power=4, toughness=3,
    mana_cost="{3}{R}",
    colors={Color.RED},
    subtypes={"Elemental", "Sorcerer"},
    text="Trample\nWhen this creature enters, create a Treasure token. (It's an artifact with \"{T}, Sacrifice this token: Add one mana of any color.\")",
    setup_interceptors=flamekin_gildweaver_setup
)

def _giantfall_mode_zap(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Target creature you control deals damage equal to its power to target creature an opponent controls."""
    own = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and o.controller == caster_id)
    ]
    enemy = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and o.controller != caster_id)
    ]
    if not own or not enemy:
        return []
    def _on_enemy(ch2, sel_enemy, st):
        if not sel_enemy:
            return []
        own_id = ch2.callback_data.get('_own_id')
        if not own_id:
            return []
        own_obj = st.objects.get(own_id)
        own_power = getattr(own_obj.state, 'power', 0) if own_obj else 0
        return [Event(
            type=EventType.DAMAGE,
            payload={'target': sel_enemy[0], 'amount': own_power, 'source': own_id},
            source=spell_id, controller=caster_id,
        )]
    def _on_own(ch1, sel_own, st):
        if not sel_own:
            return []
        ch2 = create_target_choice(
            state=st, player_id=caster_id, source_id=spell_id,
            legal_targets=enemy,
            prompt="Giantfall: choose enemy creature",
            callback_data={'_own_id': sel_own[0]},
        )
        ch2.choice_type = "target_with_callback"
        ch2.callback_data['handler'] = _on_enemy
        return []
    tc1 = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=own,
        prompt="Giantfall: choose your creature",
    )
    tc1.choice_type = "target_with_callback"
    tc1.callback_data['handler'] = _on_own
    return []


def _giantfall_mode_destroy(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Destroy target artifact."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.ARTIFACT in o.characteristics.types)
    ]
    if not legal:
        return []
    def _on_target(ch, selected, st):
        if not selected:
            return []
        return [Event(
            type=EventType.DESTROY,
            payload={'object_id': selected[0]},
            source=spell_id, controller=caster_id,
        )]
    tc = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Giantfall: destroy target artifact",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


GIANTFALL = make_instant(
    name="Giantfall",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Choose one —\n• Target creature you control deals damage equal to its power to target creature an opponent controls.\n• Destroy target artifact.",
    resolve=make_modal_resolve(
        "Giantfall",
        modes=[
            ("Your creature deals damage equal to its power to enemy creature", _giantfall_mode_zap),
            ("Destroy target artifact", _giantfall_mode_destroy),
        ],
        min_modes=1, max_modes=1,
    ),
)

def goatnap_resolve(targets: list, state: GameState) -> list[Event]:
    """Goatnap: threaten target creature; +3/+0 EOT bonus if it's a Goat.

    Phase 5b: target picking happens at cast time via ``target_requirements``.
    """
    from src.cards.interceptor_helpers import threaten_creature
    spell_id, caster_id = _ecl_get_spell_and_caster(state, "Goatnap")
    events: list[Event] = []
    if not (targets and targets[0]):
        return events
    for t in targets[0]:
        tid, is_player = normalize_target(t, state)
        if is_player:
            continue
        events.extend(list(threaten_creature(tid, caster_id, source_id=spell_id)))
        target = state.objects.get(tid)
        if target and "Goat" in target.characteristics.subtypes:
            events.append(Event(
                type=EventType.PT_MODIFICATION,
                payload={
                    'object_id': tid,
                    'power_mod': 3, 'toughness_mod': 0,
                    'duration': 'end_of_turn',
                },
                source=spell_id, controller=caster_id,
            ))
    return events


GOATNAP = make_sorcery(
    name="Goatnap",
    mana_cost="{2}{R}",
    colors={Color.RED},
    text="Gain control of target creature until end of turn. Untap that creature. It gains haste until end of turn. If that creature is a Goat, it also gets +3/+0 until end of turn.",
    resolve=goatnap_resolve,
    target_requirements=[target_creature(count=1, controller='opponent')],
)

GOLIATH_DAYDREAMER = make_creature(
    name="Goliath Daydreamer",
    power=4, toughness=4,
    mana_cost="{2}{R}{R}",
    colors={Color.RED},
    subtypes={"Giant", "Wizard"},
    text="Whenever you cast an instant or sorcery spell from your hand, exile that card with a dream counter on it instead of putting it into your graveyard as it resolves.\nWhenever this creature attacks, you may cast a spell from among cards you own in exile with dream counters on them without paying its mana cost.",
    setup_interceptors=goliath_daydreamer_setup
)

GRISTLE_GLUTTON = make_creature(
    name="Gristle Glutton",
    power=1, toughness=3,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Scout"},
    text="{T}, Blight 1: Discard a card. If you do, draw a card. (To blight 1, put a -1/-1 counter on a creature you control.)",
    setup_interceptors=gristle_glutton_setup
)

HEXING_SQUELCHER = make_creature(
    name="Hexing Squelcher",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Sorcerer"},
    text="This spell can't be countered.\nWard—Pay 2 life.\nSpells you control can't be countered.\nOther creatures you control have \"Ward—Pay 2 life.\"",
    setup_interceptors=hexing_squelcher_setup
)
HEXING_SQUELCHER.can_be_countered = False  # "This spell can't be countered."

IMPOLITE_ENTRANCE = make_sorcery(
    name="Impolite Entrance",
    mana_cost="{R}",
    colors={Color.RED},
    text="Target creature gains trample and haste until end of turn.\nDraw a card.",
)

def kindle_the_inner_flame_resolve(targets: list, state: GameState) -> list[Event]:
    """Create a token copy of target creature you control. The "haste / sacrifice
    at end step" rider is partially wired (haste via except_keywords); the
    delayed end-step sacrifice trigger is engine-gap and is left noop.

    Phase 5b: target picking happens at cast time via ``target_requirements``.
    """
    spell_id, caster_id = _ecl_get_spell_and_caster(state, "Kindle the Inner Flame")
    events: list[Event] = []
    if not (targets and targets[0]):
        return events
    for t in targets[0]:
        tid, is_player = normalize_target(t, state)
        if is_player:
            continue
        target = state.objects.get(tid)
        existing_keywords = []
        if target is not None:
            for ab in target.characteristics.abilities or []:
                kw = ab.get('keyword') if isinstance(ab, dict) else None
                if kw:
                    existing_keywords.append(kw)
        keywords = list(existing_keywords)
        if 'haste' not in [k.lower() for k in keywords]:
            keywords.append('haste')
        events.extend(make_copy_token_event(
            target_id=tid,
            controller=caster_id,
            source_id=spell_id,
            except_keywords=keywords,
        ))
    return events


KINDLE_THE_INNER_FLAME = make_sorcery(
    name="Kindle the Inner Flame",
    mana_cost="{3}{R}",
    colors={Color.RED},
    text="Create a token that's a copy of target creature you control, except it has haste and \"At the beginning of the end step, sacrifice this token.\"\nFlashback—{1}{R}, Behold three Elementals. (You may cast this card from your graveyard for its flashback cost. Then exile it. To behold an Elemental, choose an Elemental you control or reveal an Elemental card from your hand.)",
    subtypes={"Elemental"},
    resolve=kindle_the_inner_flame_resolve,
    target_requirements=[target_creature(count=1, controller='you')],
)

KULRATH_ZEALOT = make_creature(
    name="Kulrath Zealot",
    power=6, toughness=5,
    mana_cost="{5}{R}",
    colors={Color.RED},
    subtypes={"Elemental", "Warrior"},
    text="When this creature enters, exile the top card of your library. Until the end of your next turn, you may play that card.\nBasic landcycling {1}{R} ({1}{R}, Discard this card: Search your library for a basic land card, reveal it, put it into your hand, then shuffle.)",
    setup_interceptors=kulrath_zealot_setup
)
KULRATH_ZEALOT.setup_in_hand = _make_typecycling_setup("{1}{R}", None)

LASTING_TARFIRE = make_enchantment(
    name="Lasting Tarfire",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="At the beginning of each end step, if you put a counter on a creature this turn, this enchantment deals 2 damage to each opponent.",
    setup_interceptors=lasting_tarfire_setup
)

LAVALEAPER = make_creature(
    name="Lavaleaper",
    power=4, toughness=4,
    mana_cost="{3}{R}",
    colors={Color.RED},
    subtypes={"Elemental"},
    text="All creatures have haste.\nWhenever a player taps a basic land for mana, that player adds one mana of any type that land produced.",
    setup_interceptors=lavaleaper_setup
)

MEEK_ATTACK = make_enchantment(
    name="Meek Attack",
    mana_cost="{2}{R}",
    colors={Color.RED},
    text="{1}{R}: You may put a creature card with total power and toughness 5 or less from your hand onto the battlefield. That creature gains haste. At the beginning of the next end step, sacrifice that creature.",
    setup_interceptors=meek_attack_setup
)

RECKLESS_RANSACKING = make_instant(
    name="Reckless Ransacking",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Target creature gets +3/+2 until end of turn. Create a Treasure token. (It's an artifact with \"{T}, Sacrifice this token: Add one mana of any color.\")",
)

SCUZZBACK_SCROUNGER = make_creature(
    name="Scuzzback Scrounger",
    power=3, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Warrior"},
    text="At the beginning of your first main phase, you may blight 1. If you do, create a Treasure token. (To blight 1, put a -1/-1 counter on a creature you control. A Treasure token is an artifact with \"{T}, Sacrifice this token: Add one mana of any color.\")",
    setup_interceptors=scuzzback_scrounger_setup
)

def sear_resolve(targets, state: GameState) -> list[Event]:
    """4 damage to the creature or planeswalker, if it is still on the battlefield."""
    spell = _resolving(state, "Sear")
    if spell is None:
        return []
    return [Event(type=EventType.DAMAGE,
                  payload={'target': oid, 'amount': 4, 'is_combat': False, 'source': spell.id},
                  source=spell.id, controller=spell.controller)
            for oid in _target_ids(targets) if _on_battlefield(state, oid)]


SEAR = make_instant(
    name="Sear",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Sear deals 4 damage to target creature or planeswalker.",
    resolve=sear_resolve,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(types={CardType.CREATURE, CardType.PLANESWALKER}),
        label="target creature or planeswalker")],
)

SIZZLING_CHANGELING = make_creature(
    name="Sizzling Changeling",
    power=3, toughness=2,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nWhen this creature dies, exile the top card of your library. Until the end of your next turn, you may play that card.",
    setup_interceptors=sizzling_changeling_setup
)

SOUL_IMMOLATION = make_sorcery(
    name="Soul Immolation",
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    text="As an additional cost to cast this spell, blight X. X can't be greater than the greatest toughness among creatures you control. (Put X -1/-1 counters on a creature you control.)\nSoul Immolation deals X damage to each opponent and each creature they control.",
)

SOULBRIGHT_SEEKER = make_creature(
    name="Soulbright Seeker",
    power=2, toughness=1,
    mana_cost="{R}",
    colors={Color.RED},
    subtypes={"Elemental", "Sorcerer"},
    text="As an additional cost to cast this spell, behold an Elemental or pay {2}. (To behold an Elemental, choose an Elemental you control or reveal an Elemental card from your hand.)\n{R}: Target creature you control gains trample until end of turn. If this is the third time this ability has resolved this turn, add {R}{R}{R}{R}.",
    setup_interceptors=soulbright_seeker_setup
)

SOURBREAD_AUNTIE = make_creature(
    name="Sourbread Auntie",
    power=4, toughness=3,
    mana_cost="{2}{R}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Warrior"},
    text="When this creature enters, you may blight 2. If you do, create two 1/1 black and red Goblin creature tokens. (To blight 2, put two -1/-1 counters on a creature you control.)",
    setup_interceptors=sourbread_auntie_setup
)

SPINEROCK_TYRANT = make_creature(
    name="Spinerock Tyrant",
    power=6, toughness=6,
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    subtypes={"Dragon"},
    text="Flying\nWither (This deals damage to creatures in the form of -1/-1 counters.)\nWhenever you cast an instant or sorcery spell with a single target, you may copy it. If you do, those spells gain wither. You may choose new targets for the copy.",
    setup_interceptors=spinerock_tyrant_setup
)

SQUAWKROASTER = make_creature(
    name="Squawkroaster",
    power=0, toughness=4,
    mana_cost="{3}{R}",
    colors={Color.RED},
    subtypes={"Elemental"},
    text="Double strike\nVivid — Squawkroaster's power is equal to the number of colors among permanents you control.",
    setup_interceptors=squawkroaster_setup
)

STINGSLINGER = make_creature(
    name="Sting-Slinger",
    power=3, toughness=3,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Warrior"},
    text="{1}{R}, {T}, Blight 1: This creature deals 2 damage to each opponent. (To blight 1, put a -1/-1 counter on a creature you control.)",
    setup_interceptors=stingslinger_setup
)

TWEEZE = make_instant(
    name="Tweeze",
    mana_cost="{2}{R}",
    colors={Color.RED},
    text="Tweeze deals 3 damage to any target. You may discard a card. If you do, draw a card.",
)

WARREN_TORCHMASTER = make_creature(
    name="Warren Torchmaster",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Warrior"},
    text="At the beginning of combat on your turn, you may blight 1. When you do, target creature gains haste until end of turn. (To blight 1, put a -1/-1 counter on a creature you control.)",
    setup_interceptors=warren_torchmaster_setup
)

ASSERT_PERFECTION = make_sorcery(
    name="Assert Perfection",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Target creature you control gets +1/+0 until end of turn. It deals damage equal to its power to up to one target creature an opponent controls.",
)

AURORA_AWAKENER = make_creature(
    name="Aurora Awakener",
    power=7, toughness=7,
    mana_cost="{6}{G}",
    colors={Color.GREEN},
    subtypes={"Druid", "Giant"},
    text="Trample\nVivid — When this creature enters, reveal cards from the top of your library until you reveal X permanent cards, where X is the number of colors among permanents you control. Put any number of those permanent cards onto the battlefield, then put the rest of the revealed cards on the bottom of your library in a random order.",
    setup_interceptors=aurora_awakener_setup
)

BLOOM_TENDER = make_creature(
    name="Bloom Tender",
    power=1, toughness=1,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Druid", "Elf"},
    text="Vivid — {T}: For each color among permanents you control, add one mana of that color.",
    setup_interceptors=bloom_tender_setup
)

BLOSSOMING_DEFENSE = make_instant(
    name="Blossoming Defense",
    mana_cost="{G}",
    colors={Color.GREEN},
    text="Target creature you control gets +2/+2 and gains hexproof until end of turn. (It can't be the target of spells or abilities your opponents control.)",
    resolve=blossoming_defense_resolve,
    target_requirements=[target_creature(count=1, controller='you')],
)

BRISTLEBANE_BATTLER = make_creature(
    name="Bristlebane Battler",
    power=6, toughness=6,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Kithkin", "Soldier"},
    text="Trample, ward {2}\nThis creature enters with five -1/-1 counters on it.\nWhenever another creature you control enters while this creature has a -1/-1 counter on it, remove a -1/-1 counter from this creature.",
    setup_interceptors=bristlebane_battler_setup
)

BRISTLEBANE_OUTRIDER = make_creature(
    name="Bristlebane Outrider",
    power=3, toughness=5,
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    subtypes={"Kithkin", "Knight"},
    text="This creature can't be blocked by creatures with power 2 or less.\nAs long as another creature entered the battlefield under your control this turn, this creature gets +2/+0.",
    setup_interceptors=bristlebane_outrider_setup
)

CELESTIAL_REUNION = make_sorcery(
    name="Celestial Reunion",
    mana_cost="{X}{G}",
    colors={Color.GREEN},
    text="As an additional cost to cast this spell, you may choose a creature type and behold two creatures of that type.\nSearch your library for a creature card with mana value X or less, reveal it, put it into your hand, then shuffle. If this spell's additional cost was paid and the revealed card is the chosen type, put that card onto the battlefield instead of putting it into your hand.",
)

CHAMPIONS_OF_THE_PERFECT = make_creature(
    name="Champions of the Perfect",
    power=6, toughness=6,
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    subtypes={"Elf", "Warrior"},
    text="As an additional cost to cast this spell, behold an Elf and exile it. (Exile an Elf you control or an Elf card from your hand.)\nWhenever you cast a creature spell, draw a card.\nWhen this creature leaves the battlefield, return the exiled card to its owner's hand.",
    setup_interceptors=champions_of_the_perfect_setup
)

CHOMPING_CHANGELING = make_creature(
    name="Chomping Changeling",
    power=1, toughness=2,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nWhen this creature enters, destroy up to one target artifact or enchantment.",
    setup_interceptors=chomping_changeling_setup
)

CROSSROADS_WATCHER = make_creature(
    name="Crossroads Watcher",
    power=3, toughness=3,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Kithkin", "Ranger"},
    text="Trample\nWhenever another creature you control enters, this creature gets +1/+0 until end of turn.",
    setup_interceptors=crossroads_watcher_setup
)

DAWNS_LIGHT_ARCHER = make_creature(
    name="Dawn's Light Archer",
    power=4, toughness=2,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Archer", "Elf"},
    text="Flash\nReach",
)

DUNDOOLIN_WEAVER = make_creature(
    name="Dundoolin Weaver",
    power=2, toughness=1,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Druid", "Kithkin"},
    text="When this creature enters, if you control three or more creatures, return target permanent card from your graveyard to your hand.",
    setup_interceptors=dundoolin_weaver_setup
)

def formidable_speaker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: you may discard a card; if you do, tutor a creature card.
    {1}, {T}: untap another target permanent."""
    from src.cards.interceptor_helpers import open_library_search
    from src.engine.activated import register_activated_ability
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    def enters(event: Event, st: GameState) -> list[Event]:
        hand = st.zones.get(f"hand_{obj.controller}")
        cards = [st.objects[oid] for oid in (hand.objects if hand else [])]
        if not cards:
            return []

        def discarded(choice, selected, s2: GameState) -> list[Event]:
            card = s2.objects.get(selected[0]) if selected and selected[0] != "none" else None
            if card is None or card.zone != ZoneType.HAND:
                return []
            s2._game.emit(Event(type=EventType.DISCARD, payload={'player': obj.controller, 'object_id': card.id},
                                source=obj.id))
            return open_library_search(
                s2, obj.controller, obj.id,
                filter_fn=lambda o, s3: CardType.CREATURE in o.characteristics.types,
                destination="hand", reveal=True, shuffle_after=True, optional=True, max_count=1,
                prompt="Formidable Speaker: search for a creature card")

        land = next((c for c in cards if CardType.LAND in c.characteristics.types), None)
        return create_choice_and_resolve(
            st, choice_type="target", player_id=obj.controller,
            prompt="Formidable Speaker: discard a card to search for a creature card?",
            options=[{"id": "none", "label": "Don't discard", "name": "Don't discard"}]
                    + [{"id": c.id, "label": c.name, "name": c.name} for c in cards],
            source_id=obj.id, handler=discarded, heuristic_pick=[land.id if land else "none"],
        )

    def untap(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(type=EventType.UNTAP, payload={'object_id': oid}, source=o.id)
                for oid in _target_ids(targets) if _on_battlefield(st, oid) and oid != o.id]

    register_activated_ability(
        obj, cost="{1}, {T}", effect_fn=untap, description="{1}, {T}: Untap another target permanent.",
        target_requirements=[TargetRequirement(
            filter=TargetFilter(types={CardType.CREATURE, CardType.ARTIFACT, CardType.ENCHANTMENT,
                                       CardType.LAND, CardType.PLANESWALKER}, exclude_self=True),
            label="another target permanent")],
    )
    return [make_etb_trigger(obj, enters)]


FORMIDABLE_SPEAKER = make_creature(
    name="Formidable Speaker",
    power=2, toughness=4,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Druid", "Elf"},
    text="When this creature enters, you may discard a card. If you do, search your library for a creature card, reveal it, put it into your hand, then shuffle.\n{1}, {T}: Untap another target permanent.",
    setup_interceptors=formidable_speaker_setup,
)

GILTLEAFS_EMBRACE = make_enchantment(
    name="Gilt-Leaf's Embrace",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="Flash\nEnchant creature\nWhen this Aura enters, enchanted creature gains trample and indestructible until end of turn. (Damage and effects that say \"destroy\" don't destroy it. If its toughness is 0 or less, it still dies.)\nEnchanted creature gets +2/+0.",
    subtypes={"Aura"},
    setup_interceptors=giltleafs_embrace_setup
)

GREAT_FOREST_DRUID = make_creature(
    name="Great Forest Druid",
    power=0, toughness=4,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Druid", "Treefolk"},
    text="{T}: Add one mana of any color.",
)

LUMINOLLUSK = make_creature(
    name="Luminollusk",
    power=2, toughness=4,
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    subtypes={"Elemental"},
    text="Deathtouch\nVivid — When this creature enters, you gain life equal to the number of colors among permanents you control.",
    setup_interceptors=luminollusk_setup
)

LYS_ALANA_DIGNITARY = make_creature(
    name="Lys Alana Dignitary",
    power=2, toughness=3,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Advisor", "Elf"},
    text="As an additional cost to cast this spell, behold an Elf or pay {2}. (To behold an Elf, choose an Elf you control or reveal an Elf card from your hand.)\n{T}: Add {G}{G}. Activate only if there is an Elf card in your graveyard.",
)

LYS_ALANA_INFORMANT = make_creature(
    name="Lys Alana Informant",
    power=3, toughness=1,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Elf", "Scout"},
    text="When this creature enters or dies, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)",
    setup_interceptors=lys_alana_informant_setup
)

MIDNIGHT_TILLING = make_instant(
    name="Midnight Tilling",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Mill four cards, then you may return a permanent card from among them to your hand. (To mill four cards, put the top four cards of your library into your graveyard.)",
)

MISTMEADOW_COUNCIL = make_creature(
    name="Mistmeadow Council",
    power=4, toughness=3,
    mana_cost="{4}{G}",
    colors={Color.GREEN},
    subtypes={"Advisor", "Kithkin"},
    text="This spell costs {1} less to cast if you control a Kithkin.\nWhen this creature enters, draw a card.",
    setup_interceptors=mistmeadow_council_setup
)

MOONVIGIL_ADHERENTS = make_creature(
    name="Moon-Vigil Adherents",
    power=0, toughness=0,
    mana_cost="{2}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Druid", "Elf"},
    text="Trample\nThis creature gets +1/+1 for each creature you control and each creature card in your graveyard.",
    setup_interceptors=moonvigil_adherents_setup
)

MORCANTS_EYES = make_enchantment(
    name="Morcant's Eyes",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="At the beginning of your upkeep, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)\n{4}{G}{G}, Sacrifice this enchantment: Create X 2/2 black and green Elf creature tokens, where X is the number of Elf cards in your graveyard. Activate only as a sorcery.",
    subtypes={"Elf"},
    setup_interceptors=morcants_eyes_setup
)

MUTABLE_EXPLORER = make_creature(
    name="Mutable Explorer",
    power=1, toughness=1,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nWhen this creature enters, create a tapped Mutavault token. (It's a land with \"{T}: Add {C}\" and \"{1}: This token becomes a 2/2 creature with all creature types until end of turn. It's still a land.\")",
    setup_interceptors=mutable_explorer_setup
)

PITILESS_FISTS = make_enchantment(
    name="Pitiless Fists",
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    text="Enchant creature you control\nWhen this Aura enters, enchanted creature fights up to one target creature an opponent controls. (Each deals damage equal to its power to the other.)\nEnchanted creature gets +2/+2.",
    subtypes={"Aura"},
    setup_interceptors=pitiless_fists_setup
)

PRISMABASHER = make_creature(
    name="Prismabasher",
    power=6, toughness=6,
    mana_cost="{4}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Elemental"},
    text="Trample\nVivid — When this creature enters, up to X target creatures you control get +X/+X until end of turn, where X is the number of colors among permanents you control.",
    setup_interceptors=prismabasher_setup
)

PRISMATIC_UNDERCURRENTS = make_enchantment(
    name="Prismatic Undercurrents",
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    text="Vivid — When this enchantment enters, search your library for up to X basic land cards, where X is the number of colors among permanents you control. Reveal those cards, put them into your hand, then shuffle.\nYou may play an additional land on each of your turns.",
    setup_interceptors=prismatic_undercurrents_setup
)

PUMMELER_FOR_HIRE = make_creature(
    name="Pummeler for Hire",
    power=4, toughness=4,
    mana_cost="{4}{G}",
    colors={Color.GREEN},
    subtypes={"Giant", "Mercenary"},
    text="Vigilance, reach\nWard {2} (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {2}.)\nWhen this creature enters, you gain X life, where X is the greatest power among Giants you control.",
    setup_interceptors=pummeler_for_hire_setup
)

SAFEWRIGHT_CAVALRY = make_creature(
    name="Safewright Cavalry",
    power=4, toughness=4,
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    subtypes={"Elf", "Warrior"},
    text="This creature can't be blocked by more than one creature.\n{5}: Target Elf you control gets +2/+2 until end of turn.",
    setup_interceptors=safewright_cavalry_setup
)


def _permanent_spell_resolves_by_entering(targets: list, state: GameState) -> list[Event]:
    """A permanent spell does nothing as it resolves but enter. Without a
    resolve, the stack runs the card's text through its spell text resolver
    (src/engine/stack.py, SpellBuilder.cast_spell): Aang's Iceberg asked for
    a stray scry 2 as it resolved, and a Class made a stray token."""
    return []

SAPLING_NURSERY = make_enchantment(
    name="Sapling Nursery",
    mana_cost="{6}{G}{G}",
    colors={Color.GREEN},
    text="Affinity for Forests (This spell costs {1} less to cast for each Forest you control.)\nLandfall — Whenever a land you control enters, create a 3/4 green Treefolk creature token with reach.\n{1}{G}, Exile this enchantment: Treefolk and Forests you control gain indestructible until end of turn.",
    setup_interceptors=sapling_nursery_setup
)
SAPLING_NURSERY.resolve = _permanent_spell_resolves_by_entering

SELFLESS_SAFEWRIGHT = make_creature(
    name="Selfless Safewright",
    power=4, toughness=2,
    mana_cost="{3}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Elf", "Warrior"},
    text="Flash\nConvoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nWhen this creature enters, choose a creature type. Other permanents you control of that type gain hexproof and indestructible until end of turn.",
    setup_interceptors=selfless_safewright_setup
)

SHIMMERWILDS_GROWTH = make_enchantment(
    name="Shimmerwilds Growth",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Enchant land\nAs this Aura enters, choose a color.\nEnchanted land is the chosen color.\nWhenever enchanted land is tapped for mana, its controller adds an additional one mana of the chosen color.",
    subtypes={"Aura"},
    setup_interceptors=shimmerwilds_growth_setup
)

SPRY_AND_MIGHTY = make_sorcery(
    name="Spry and Mighty",
    mana_cost="{4}{G}",
    colors={Color.GREEN},
    text="Choose two creatures you control. You draw X cards and the chosen creatures get +X/+X and gain trample until end of turn, where X is the difference between the chosen creatures' powers.",
    # SKIPPED: requires picking two targets and computing the power-difference X. Multi-target choice machinery for this shape is an engine gap.
)

SURLY_FARRIER = make_creature(
    name="Surly Farrier",
    power=2, toughness=2,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Citizen", "Kithkin"},
    text="{T}: Target creature you control gets +1/+1 and gains vigilance until end of turn. Activate only as a sorcery.",
    setup_interceptors=surly_farrier_setup
)

TEND_THE_SPRIGS = make_sorcery(
    name="Tend the Sprigs",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="Search your library for a basic land card, put it onto the battlefield tapped, then shuffle. Then if you control seven or more lands and/or Treefolk, create a 3/4 green Treefolk creature token with reach. (It can block creatures with flying.)",
)

THOUGHTWEFT_CHARGE = make_instant(
    name="Thoughtweft Charge",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Target creature gets +3/+3 until end of turn. If a creature entered the battlefield under your control this turn, draw a card.",
)

TRYSTAN_CALLOUS_CULTIVATOR = make_creature(
    name="Trystan, Callous Cultivator",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Druid", "Elf", "Legendary"},
    supertypes={"Legendary"},
    text="",
)

def _unforgiving_aim_mode_destroy_flier(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Destroy target creature with flying."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and has_ability(o, 'flying', state))
    ]
    if not legal:
        return []
    def _on_target(ch, selected, st):
        if not selected:
            return []
        return [Event(
            type=EventType.DESTROY,
            payload={'object_id': selected[0]},
            source=spell_id, controller=caster_id,
        )]
    tc = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Unforgiving Aim: destroy creature with flying",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


def _unforgiving_aim_mode_destroy_enchant(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Destroy target enchantment."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.ENCHANTMENT in o.characteristics.types)
    ]
    if not legal:
        return []
    def _on_target(ch, selected, st):
        if not selected:
            return []
        return [Event(
            type=EventType.DESTROY,
            payload={'object_id': selected[0]},
            source=spell_id, controller=caster_id,
        )]
    tc = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Unforgiving Aim: destroy target enchantment",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


def _unforgiving_aim_mode_token(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Create a 2/2 black and green Elf creature token."""
    return [Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Elf Token',
            'controller': caster_id, 'owner': caster_id,
            'to_zone_type': ZoneType.BATTLEFIELD,
            'power': 2, 'toughness': 2,
            'types': {CardType.CREATURE},
            'subtypes': {'Elf'},
            'colors': {Color.BLACK, Color.GREEN},
            'is_token': True,
        },
        source=spell_id, controller=caster_id,
    )]


UNFORGIVING_AIM = make_instant(
    name="Unforgiving Aim",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="Choose one —\n• Destroy target creature with flying.\n• Destroy target enchantment.\n• Create a 2/2 black and green Elf creature token.",
    resolve=make_modal_resolve(
        "Unforgiving Aim",
        modes=[
            ("Destroy target creature with flying", _unforgiving_aim_mode_destroy_flier),
            ("Destroy target enchantment", _unforgiving_aim_mode_destroy_enchant),
            ("Create a 2/2 black and green Elf creature token", _unforgiving_aim_mode_token),
        ],
        min_modes=1, max_modes=1,
    ),
)

VINEBRED_BRAWLER = make_creature(
    name="Vinebred Brawler",
    power=4, toughness=2,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Berserker", "Elf"},
    text="This creature must be blocked if able.\nWhenever this creature attacks, another target Elf you control gets +2/+1 until end of turn.",
    setup_interceptors=vinebred_brawler_setup
)

VIRULENT_EMISSARY = make_creature(
    name="Virulent Emissary",
    power=1, toughness=1,
    mana_cost="{G}",
    colors={Color.GREEN},
    subtypes={"Assassin", "Elf"},
    text="Deathtouch\nWhenever another creature you control enters, you gain 1 life.",
    setup_interceptors=virulent_emissary_setup
)

WILDVINE_PUMMELER = make_creature(
    name="Wildvine Pummeler",
    power=6, toughness=5,
    mana_cost="{6}{G}",
    colors={Color.GREEN},
    subtypes={"Berserker", "Giant"},
    text="Vivid — This spell costs {1} less to cast for each color among permanents you control.\nReach, trample",
    setup_interceptors=wildvine_pummeler_setup
)

ABIGALE_ELOQUENT_FIRSTYEAR = make_creature(
    name="Abigale, Eloquent First-Year",
    power=1, toughness=1,
    mana_cost="{W/B}{W/B}",
    colors={Color.BLACK, Color.WHITE},
    subtypes={"Bard", "Bird"},
    supertypes={"Legendary"},
    text="Flying, first strike, lifelink\nWhen Abigale enters, up to one other target creature loses all abilities. Put a flying counter, a first strike counter, and a lifelink counter on that creature.",
    setup_interceptors=abigale_eloquent_firstyear_setup
)

def _ashlings_command_copy_elemental(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Ashling's Command mode 1: create a token copy of target Elemental you control."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and "Elemental" in o.characteristics.subtypes
            and o.controller == caster_id)
    ]
    if not legal:
        return []

    def _handler(choice, selected, gs):
        if not selected:
            return []
        tid = selected[0] if not isinstance(selected[0], dict) else selected[0].get('id')
        if not tid:
            return []
        return make_copy_token_event(
            target_id=tid, controller=caster_id, source_id=spell_id,
        )

    ch = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Ashling's Command: choose target Elemental to copy",
    )
    ch.choice_type = "target_with_callback"
    ch.callback_data['handler'] = _handler
    return []


def _ashlings_command_draw_two(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 2: target player draws two cards (default to caster)."""
    return [Event(
        type=EventType.DRAW,
        payload={'player': caster_id, 'count': 2},
        source=spell_id, controller=caster_id,
    )]


def _ashlings_command_treasure_tokens(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 4: target player creates two Treasure tokens (default to caster)."""
    return [
        Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Treasure',
                'controller': caster_id,
                'owner': caster_id,
                'is_token': True,
                'to_zone_type': ZoneType.BATTLEFIELD,
                'types': {CardType.ARTIFACT},
                'subtypes': {"Treasure"},
                'colors': set(),
            },
            source=spell_id, controller=caster_id,
        ),
        Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Treasure',
                'controller': caster_id,
                'owner': caster_id,
                'is_token': True,
                'to_zone_type': ZoneType.BATTLEFIELD,
                'types': {CardType.ARTIFACT},
                'subtypes': {"Treasure"},
                'colors': set(),
            },
            source=spell_id, controller=caster_id,
        ),
    ]


def _ashlings_command_noop(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 3 (damage to each creature target player controls) needs player
    targeting + per-permanent dispatch — leaving noop pending engine work."""
    return []


ASHLINGS_COMMAND = make_instant(
    name="Ashling's Command",
    mana_cost="{3}{U}{R}",
    colors={Color.RED, Color.BLUE},
    text="Choose two —\n• Create a token that's a copy of target Elemental you control.\n• Target player draws two cards.\n• Ashling's Command deals 2 damage to each creature target player controls.\n• Target player creates two Treasure tokens.",
    subtypes={"Elemental"},
    resolve=make_modal_resolve(
        "Ashling's Command",
        modes=[
            ("Create a token that's a copy of target Elemental you control",
             _ashlings_command_copy_elemental),
            ("Target player draws two cards", _ashlings_command_draw_two),
            ("2 damage to each creature target player controls", _ashlings_command_noop),
            ("Target player creates two Treasure tokens", _ashlings_command_treasure_tokens),
        ],
        min_modes=2, max_modes=2,
    ),
)

BOGGART_CURSECRAFTER = make_creature(
    name="Boggart Cursecrafter",
    power=2, toughness=3,
    mana_cost="{B}{R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Goblin", "Warlock"},
    text="Deathtouch\nWhenever another Goblin you control dies, this creature deals 1 damage to each opponent.",
    setup_interceptors=boggart_cursecrafter_setup
)

BRE_OF_CLAN_STOUTARM = make_creature(
    name="Bre of Clan Stoutarm",
    power=4, toughness=4,
    mana_cost="{2}{R}{W}",
    colors={Color.RED, Color.WHITE},
    subtypes={"Giant", "Warrior"},
    supertypes={"Legendary"},
    text="{1}{W}, {T}: Another target creature you control gains flying and lifelink until end of turn.\nAt the beginning of your end step, if you gained life this turn, exile cards from the top of your library until you exile a nonland card. You may cast that card without paying its mana cost if the spell's mana value is less than or equal to the amount of life you gained this turn. Otherwise, put it into your hand.",
    setup_interceptors=bre_of_clan_stoutarm_setup
)

def _brigids_command_copy_kithkin(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Brigid's Command mode 1: create a token that's a copy of target Kithkin you control."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and "Kithkin" in o.characteristics.subtypes
            and o.controller == caster_id)
    ]
    if not legal:
        return []

    def _handler(choice, selected, gs):
        if not selected:
            return []
        tid = selected[0] if not isinstance(selected[0], dict) else selected[0].get('id')
        if not tid:
            return []
        return make_copy_token_event(
            target_id=tid, controller=caster_id, source_id=spell_id,
        )

    ch = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Brigid's Command: choose target Kithkin to copy",
    )
    ch.choice_type = "target_with_callback"
    ch.callback_data['handler'] = _handler
    return []


def _brigids_command_make_kithkin_token(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 2: target player creates a 1/1 green and white Kithkin creature token.
    Player target choice is engine-gap (we default to caster)."""
    return [Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Kithkin',
            'controller': caster_id,
            'owner': caster_id,
            'is_token': True,
            'to_zone_type': ZoneType.BATTLEFIELD,
            'types': {CardType.CREATURE},
            'subtypes': {"Kithkin"},
            'colors': {Color.GREEN, Color.WHITE},
            'power': 1, 'toughness': 1,
        },
        source=spell_id, controller=caster_id,
    )]


def _brigids_command_pump(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 3: target creature you control gets +3/+3 until end of turn."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and o.controller == caster_id)
    ]
    if not legal:
        return []

    def _handler(choice, selected, gs):
        if not selected:
            return []
        tid = selected[0] if not isinstance(selected[0], dict) else selected[0].get('id')
        if not tid:
            return []
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={
                'object_id': tid, 'power_mod': 3, 'toughness_mod': 3,
                'duration': 'end_of_turn',
            },
            source=spell_id, controller=caster_id,
        )]

    ch = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Brigid's Command: choose target creature for +3/+3",
    )
    ch.choice_type = "target_with_callback"
    ch.callback_data['handler'] = _handler
    return []


def _brigids_command_noop(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 4 (fight) — fight requires multi-target choice spanning controllers; engine gap."""
    return []


BRIGIDS_COMMAND = make_sorcery(
    name="Brigid's Command",
    mana_cost="{1}{G}{W}",
    colors={Color.GREEN, Color.WHITE},
    text="Choose two —\n• Create a token that's a copy of target Kithkin you control.\n• Target player creates a 1/1 green and white Kithkin creature token.\n• Target creature you control gets +3/+3 until end of turn.\n• Target creature you control fights target creature an opponent controls.",
    subtypes={"Kithkin"},
    resolve=make_modal_resolve(
        "Brigid's Command",
        modes=[
            ("Create a token that's a copy of target Kithkin you control",
             _brigids_command_copy_kithkin),
            ("Target player creates a 1/1 Kithkin creature token",
             _brigids_command_make_kithkin_token),
            ("Target creature you control gets +3/+3", _brigids_command_pump),
            ("Target creature you control fights an opp's creature", _brigids_command_noop),
        ],
        min_modes=2, max_modes=2,
    ),
)

CATHARSIS = make_creature(
    name="Catharsis",
    power=3, toughness=4,
    mana_cost="{4}{R/W}{R/W}",
    colors={Color.RED, Color.WHITE},
    subtypes={"Elemental", "Incarnation"},
    text="When this creature enters, if {W}{W} was spent to cast it, create two 1/1 green and white Kithkin creature tokens.\nWhen this creature enters, if {R}{R} was spent to cast it, creatures you control get +1/+1 and gain haste until end of turn.\nEvoke {R/W}{R/W} (You may cast this spell for its evoke cost. If you do, it's sacrificed when it enters.)",
    setup_interceptors=catharsis_setup
)

CHAOS_SPEWER = make_creature(
    name="Chaos Spewer",
    power=5, toughness=4,
    mana_cost="{2}{B/R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Goblin", "Warlock"},
    text="When this creature enters, you may pay {2}. If you don't, blight 2. (To blight 2, put two -1/-1 counters on a creature you control.)",
    setup_interceptors=chaos_spewer_setup
)

CHITINOUS_GRASPLING = make_creature(
    name="Chitinous Graspling",
    power=3, toughness=4,
    mana_cost="{3}{G/U}",
    colors={Color.GREEN, Color.BLUE},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nReach",
    setup_interceptors=chitinous_graspling_setup
)

DECEIT = make_creature(
    name="Deceit",
    power=5, toughness=5,
    mana_cost="{4}{U/B}{U/B}",
    colors={Color.BLACK, Color.BLUE},
    subtypes={"Elemental", "Incarnation"},
    text="When this creature enters, if {U}{U} was spent to cast it, return up to one other target nonland permanent to its owner's hand.\nWhen this creature enters, if {B}{B} was spent to cast it, target opponent reveals their hand. You choose a nonland card from it. That player discards that card.\nEvoke {U/B}{U/B}",
)

DEEPCHANNEL_DUELIST = make_creature(
    name="Deepchannel Duelist",
    power=2, toughness=2,
    mana_cost="{W}{U}",
    colors={Color.BLUE, Color.WHITE},
    subtypes={"Merfolk", "Soldier"},
    text="At the beginning of your end step, untap target Merfolk you control.\nOther Merfolk you control get +1/+1.",
    setup_interceptors=deepchannel_duelist_setup
)

DEEPWAY_NAVIGATOR = make_creature(
    name="Deepway Navigator",
    power=2, toughness=2,
    mana_cost="{W}{U}",
    colors={Color.BLUE, Color.WHITE},
    subtypes={"Merfolk", "Wizard"},
    text="Flash\nWhen this creature enters, untap each other Merfolk you control.\nAs long as you attacked with three or more Merfolk this turn, Merfolk you control get +1/+0.",
    setup_interceptors=deepway_navigator_setup
)

DORAN_BESIEGED_BY_TIME = make_creature(
    name="Doran, Besieged by Time",
    power=0, toughness=5,
    mana_cost="{1}{W}{B}{G}",
    colors={Color.BLACK, Color.GREEN, Color.WHITE},
    subtypes={"Druid", "Treefolk"},
    supertypes={"Legendary"},
    text="Each creature spell you cast with toughness greater than its power costs {1} less to cast.\nWhenever a creature you control attacks or blocks, it gets +X/+X until end of turn, where X is the difference between its power and toughness.",
    setup_interceptors=doran_besieged_by_time_setup
)

DREAM_HARVEST = make_sorcery(
    name="Dream Harvest",
    mana_cost="{5}{U/B}{U/B}",
    colors={Color.BLACK, Color.BLUE},
    text="Each opponent exiles cards from the top of their library until they have exiled cards with total mana value 5 or greater this way. Until end of turn, you may cast cards exiled this way without paying their mana costs.",
)

ECLIPSED_BOGGART = make_creature(
    name="Eclipsed Boggart",
    power=2, toughness=3,
    mana_cost="{B/R}{B/R}{B/R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Goblin", "Scout"},
    text="When this creature enters, look at the top four cards of your library. You may reveal a Goblin, Swamp, or Mountain card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.",
    setup_interceptors=eclipsed_boggart_setup
)

ECLIPSED_ELF = make_creature(
    name="Eclipsed Elf",
    power=3, toughness=2,
    mana_cost="{B/G}{B/G}{B/G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Elf", "Scout"},
    text="When this creature enters, look at the top four cards of your library. You may reveal an Elf, Swamp, or Forest card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.",
    setup_interceptors=eclipsed_elf_setup
)

ECLIPSED_FLAMEKIN = make_creature(
    name="Eclipsed Flamekin",
    power=1, toughness=4,
    mana_cost="{1}{U/R}{U/R}",
    colors={Color.RED, Color.BLUE},
    subtypes={"Elemental", "Scout"},
    text="When this creature enters, look at the top four cards of your library. You may reveal an Elemental, Island, or Mountain card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.",
    setup_interceptors=eclipsed_flamekin_setup
)

ECLIPSED_KITHKIN = make_creature(
    name="Eclipsed Kithkin",
    power=2, toughness=1,
    mana_cost="{G/W}{G/W}",
    colors={Color.GREEN, Color.WHITE},
    subtypes={"Kithkin", "Scout"},
    text="When this creature enters, look at the top four cards of your library. You may reveal a Kithkin, Forest, or Plains card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.",
    setup_interceptors=eclipsed_kithkin_setup
)

ECLIPSED_MERROW = make_creature(
    name="Eclipsed Merrow",
    power=2, toughness=3,
    mana_cost="{W/U}{W/U}{W/U}",
    colors={Color.BLUE, Color.WHITE},
    subtypes={"Merfolk", "Scout"},
    text="When this creature enters, look at the top four cards of your library. You may reveal a Merfolk, Plains, or Island card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.",
    setup_interceptors=eclipsed_merrow_setup
)

EMPTINESS = make_creature(
    name="Emptiness",
    power=3, toughness=5,
    mana_cost="{4}{W/B}{W/B}",
    colors={Color.BLACK, Color.WHITE},
    subtypes={"Elemental", "Incarnation"},
    text="When this creature enters, if {W}{W} was spent to cast it, return target creature card with mana value 3 or less from your graveyard to the battlefield.\nWhen this creature enters, if {B}{B} was spent to cast it, put three -1/-1 counters on up to one target creature.\nEvoke {W/B}{W/B}",
    setup_interceptors=emptiness_setup
)

FEISTY_SPIKELING = make_creature(
    name="Feisty Spikeling",
    power=2, toughness=1,
    mana_cost="{1}{R/W}",
    colors={Color.RED, Color.WHITE},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nDuring your turn, this creature has first strike.",
    setup_interceptors=feisty_spikeling_setup
)

FIGURE_OF_FABLE = make_creature(
    name="Figure of Fable",
    power=1, toughness=1,
    mana_cost="{G/W}",
    colors={Color.GREEN, Color.WHITE},
    subtypes={"Kithkin"},
    text="{G/W}: This creature becomes a Kithkin Scout with base power and toughness 2/3.\n{1}{G/W}{G/W}: If this creature is a Scout, it becomes a Kithkin Soldier with base power and toughness 4/5.\n{3}{G/W}{G/W}{G/W}: If this creature is a Soldier, it becomes a Kithkin Avatar with base power and toughness 7/8 and protection from each of your opponents.",
)

FLARING_CINDER = make_creature(
    name="Flaring Cinder",
    power=3, toughness=2,
    mana_cost="{1}{U/R}{U/R}",
    colors={Color.RED, Color.BLUE},
    subtypes={"Elemental", "Sorcerer"},
    text="When this creature enters and whenever you cast a spell with mana value 4 or greater, you may discard a card. If you do, draw a card.",
    setup_interceptors=flaring_cinder_setup
)

GANGLY_STOMPLING = make_creature(
    name="Gangly Stompling",
    power=4, toughness=2,
    mana_cost="{2}{R/G}",
    colors={Color.GREEN, Color.RED},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nTrample",
    setup_interceptors=gangly_stompling_setup
)

GLISTER_BAIRN = make_creature(
    name="Glister Bairn",
    power=1, toughness=4,
    mana_cost="{2}{G/U}{G/U}{G/U}",
    colors={Color.GREEN, Color.BLUE},
    subtypes={"Ouphe"},
    text="Vivid — At the beginning of combat on your turn, another target creature you control gets +X/+X until end of turn, where X is the number of colors among permanents you control.",
    setup_interceptors=glister_bairn_setup
)

def _grubs_command_copy_goblin(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Grub's Command mode 1: create a token copy of target Goblin you control."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and "Goblin" in o.characteristics.subtypes
            and o.controller == caster_id)
    ]
    if not legal:
        return []

    def _handler(choice, selected, gs):
        if not selected:
            return []
        tid = selected[0] if not isinstance(selected[0], dict) else selected[0].get('id')
        if not tid:
            return []
        return make_copy_token_event(
            target_id=tid, controller=caster_id, source_id=spell_id,
        )

    ch = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Grub's Command: choose target Goblin to copy",
    )
    ch.choice_type = "target_with_callback"
    ch.callback_data['handler'] = _handler
    return []


def _grubs_command_destroy(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 3: destroy target artifact or creature."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and (CardType.CREATURE in o.characteristics.types
                 or CardType.ARTIFACT in o.characteristics.types))
    ]
    if not legal:
        return []

    def _handler(choice, selected, gs):
        if not selected:
            return []
        tid = selected[0] if not isinstance(selected[0], dict) else selected[0].get('id')
        if not tid:
            return []
        return [Event(
            type=EventType.DESTROY,
            payload={'object_id': tid},
            source=spell_id, controller=caster_id,
        )]

    ch = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Grub's Command: destroy target artifact or creature",
    )
    ch.choice_type = "target_with_callback"
    ch.callback_data['handler'] = _handler
    return []


def _grubs_command_noop(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Modes 2 (pump opp's creatures) / 4 (mill 5 + filter Goblins to hand)
    require player-of-opponent targeting + multi-stage filtering — engine gap."""
    return []


GRUBS_COMMAND = make_sorcery(
    name="Grub's Command",
    mana_cost="{3}{B}{R}",
    colors={Color.BLACK, Color.RED},
    text="Choose two —\n• Create a token that's a copy of target Goblin you control.\n• Creatures target player controls get +1/+1 and gain haste until end of turn.\n• Destroy target artifact or creature.\n• Target player mills five cards, then puts each Goblin card milled this way into their hand.",
    subtypes={"Goblin"},
    resolve=make_modal_resolve(
        "Grub's Command",
        modes=[
            ("Create a token that's a copy of target Goblin you control",
             _grubs_command_copy_goblin),
            ("Creatures target player controls get +1/+1 and haste",
             _grubs_command_noop),
            ("Destroy target artifact or creature", _grubs_command_destroy),
            ("Target player mills five (filter Goblins to hand)",
             _grubs_command_noop),
        ],
        min_modes=2, max_modes=2,
    ),
)

HIGH_PERFECT_MORCANT = make_creature(
    name="High Perfect Morcant",
    power=4, toughness=4,
    mana_cost="{2}{B}{G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Elf", "Noble"},
    supertypes={"Legendary"},
    text="Whenever High Perfect Morcant or another Elf you control enters, each opponent blights 1. (They each put a -1/-1 counter on a creature they control.)\nTap three untapped Elves you control: Proliferate. Activate only as a sorcery. (Choose any number of permanents and/or players, then give each another counter of each kind already there.)",
    setup_interceptors=high_perfect_morcant_setup
)

HOVEL_HURLER = make_creature(
    name="Hovel Hurler",
    power=6, toughness=7,
    mana_cost="{3}{R/W}{R/W}",
    colors={Color.RED, Color.WHITE},
    subtypes={"Giant", "Warrior"},
    text="This creature enters with two -1/-1 counters on it.\n{R/W}{R/W}, Remove a counter from this creature: Another target creature you control gets +1/+0 and gains flying until end of turn. Activate only as a sorcery.",
    setup_interceptors=hovel_hurler_setup
)

KIROL_ATTENTIVE_FIRSTYEAR = make_creature(
    name="Kirol, Attentive First-Year",
    power=3, toughness=3,
    mana_cost="{1}{R/W}{R/W}",
    colors={Color.RED, Color.WHITE},
    subtypes={"Cleric", "Vampire"},
    supertypes={"Legendary"},
    text="Tap two untapped creatures you control: Copy target triggered ability you control. You may choose new targets for the copy. Activate only once each turn.",
    setup_interceptors=kirol_attentive_firstyear_setup
)

LLUWEN_IMPERFECT_NATURALIST = make_creature(
    name="Lluwen, Imperfect Naturalist",
    power=1, toughness=3,
    mana_cost="{B/G}{B/G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Druid", "Elf"},
    supertypes={"Legendary"},
    text="When Lluwen enters, mill four cards, then you may put a creature or land card from among the milled cards on top of your library.\n{2}{B/G}{B/G}{B/G}, {T}, Discard a land card: Create a 1/1 black and green Worm creature token for each land card in your graveyard.",
    setup_interceptors=lluwen_imperfect_naturalist_setup
)

MARALEN_FAE_ASCENDANT = make_creature(
    name="Maralen, Fae Ascendant",
    power=4, toughness=5,
    mana_cost="{2}{B}{G}{U}",
    colors={Color.BLACK, Color.GREEN, Color.BLUE},
    subtypes={"Elf", "Faerie", "Noble"},
    supertypes={"Legendary"},
    text="Flying\nWhenever Maralen or another Elf or Faerie you control enters, exile the top two cards of target opponent's library.\nOnce each turn, you may cast a spell with mana value less than or equal to the number of Elves and Faeries you control from among cards exiled with Maralen this turn without paying its mana cost.",
    setup_interceptors=maralen_fae_ascendant_setup
)

MERROW_SKYSWIMMER = make_creature(
    name="Merrow Skyswimmer",
    power=2, toughness=2,
    mana_cost="{3}{W/U}{W/U}",
    colors={Color.BLUE, Color.WHITE},
    subtypes={"Merfolk", "Soldier"},
    text="Convoke (Your creatures can help cast this spell. Each creature you tap while casting this spell pays for {1} or one mana of that creature's color.)\nFlying, vigilance\nWhen this creature enters, create a 1/1 white and blue Merfolk creature token.",
    setup_interceptors=merrow_skyswimmer_setup
)

MISCHIEVOUS_SNEAKLING = make_creature(
    name="Mischievous Sneakling",
    power=2, toughness=2,
    mana_cost="{1}{U/B}",
    colors={Color.BLACK, Color.BLUE},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nFlash",
    setup_interceptors=mischievous_sneakling_setup
)

MORCANTS_LOYALIST = make_creature(
    name="Morcant's Loyalist",
    power=3, toughness=2,
    mana_cost="{1}{B}{G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Elf", "Warrior"},
    text="Other Elves you control get +1/+1.\nWhen this creature dies, return another target Elf card from your graveyard to your hand.",
    setup_interceptors=morcants_loyalist_setup
)

NOGGLE_ROBBER = make_creature(
    name="Noggle Robber",
    power=3, toughness=3,
    mana_cost="{1}{R/G}{R/G}",
    colors={Color.GREEN, Color.RED},
    subtypes={"Noggle", "Rogue"},
    text="When this creature enters or dies, create a Treasure token. (It's an artifact with \"{T}, Sacrifice this token: Add one mana of any color.\")",
    setup_interceptors=noggle_robber_setup
)

PRIDEFUL_FEASTLING = make_creature(
    name="Prideful Feastling",
    power=2, toughness=3,
    mana_cost="{2}{W/B}",
    colors={Color.BLACK, Color.WHITE},
    subtypes={"Shapeshifter"},
    text="Changeling (This card is every creature type.)\nLifelink",
    setup_interceptors=prideful_feastling_setup
)

RAIDING_SCHEMES = make_enchantment(
    name="Raiding Schemes",
    mana_cost="{3}{R}{G}",
    colors={Color.GREEN, Color.RED},
    text="Each noncreature spell you cast has conspire. (As you cast a noncreature spell, you may tap two untapped creatures you control that share a color with it. When you do, copy it and you may choose new targets for the copy. A copy of a permanent spell becomes a token.)",
    setup_interceptors=raiding_schemes_setup
)

REAPING_WILLOW = make_creature(
    name="Reaping Willow",
    power=3, toughness=6,
    mana_cost="{1}{W/B}{W/B}{W/B}",
    colors={Color.BLACK, Color.WHITE},
    subtypes={"Cleric", "Treefolk"},
    text="Lifelink\nThis creature enters with two -1/-1 counters on it.\n{1}{W/B}, Remove two counters from this creature: Return target creature card with mana value 3 or less from your graveyard to the battlefield. Activate only as a sorcery.",
    setup_interceptors=reaping_willow_setup
)

SANAR_INNOVATIVE_FIRSTYEAR = make_creature(
    name="Sanar, Innovative First-Year",
    power=2, toughness=4,
    mana_cost="{2}{U/R}{U/R}",
    colors={Color.RED, Color.BLUE},
    subtypes={"Goblin", "Sorcerer"},
    supertypes={"Legendary"},
    text="Vivid — At the beginning of your first main phase, reveal cards from the top of your library until you reveal X nonland cards, where X is the number of colors among permanents you control. For each of those colors, you may exile a card of that color from among the revealed cards. Then shuffle. You may cast the exiled cards this turn.",
    setup_interceptors=sanar_innovative_firstyear_setup
)

SHADOW_URCHIN = make_creature(
    name="Shadow Urchin",
    power=3, toughness=4,
    mana_cost="{2}{B/R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Ouphe"},
    text="Whenever this creature attacks, blight 1. (Put a -1/-1 counter on a creature you control.)\nWhenever a creature you control with one or more counters on it dies, exile that many cards from the top of your library. Until your next end step, you may play those cards.",
    setup_interceptors=shadow_urchin_setup
)

STOIC_GROVEGUIDE = make_creature(
    name="Stoic Grove-Guide",
    power=5, toughness=4,
    mana_cost="{4}{B/G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Druid", "Elf"},
    text="{1}{B/G}, Exile this card from your graveyard: Create a 2/2 black and green Elf creature token. Activate only as a sorcery.",
    setup_interceptors=stoic_groveguide_setup
)
STOIC_GROVEGUIDE.setup_in_graveyard = stoic_groveguide_gy_setup

def _syggs_command_copy_merfolk(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Sygg's Command mode 1: create a token copy of target Merfolk you control."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and "Merfolk" in o.characteristics.subtypes
            and o.controller == caster_id)
    ]
    if not legal:
        return []

    def _handler(choice, selected, gs):
        if not selected:
            return []
        tid = selected[0] if not isinstance(selected[0], dict) else selected[0].get('id')
        if not tid:
            return []
        return make_copy_token_event(
            target_id=tid, controller=caster_id, source_id=spell_id,
        )

    ch = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Sygg's Command: choose target Merfolk to copy",
    )
    ch.choice_type = "target_with_callback"
    ch.callback_data['handler'] = _handler
    return []


def _syggs_command_draw(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 3: target player draws a card (default to caster)."""
    return [Event(
        type=EventType.DRAW,
        payload={'player': caster_id, 'count': 1},
        source=spell_id, controller=caster_id,
    )]


def _syggs_command_tap_stun(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 4: tap target creature and put a stun counter on it."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types)
    ]
    if not legal:
        return []

    def _handler(choice, selected, gs):
        if not selected:
            return []
        tid = selected[0] if not isinstance(selected[0], dict) else selected[0].get('id')
        if not tid:
            return []
        return [
            Event(type=EventType.TAP_TARGET,
                  payload={'object_id': tid},
                  source=spell_id, controller=caster_id),
            Event(type=EventType.COUNTER_ADDED,
                  payload={'object_id': tid, 'counter_type': 'stun', 'amount': 1},
                  source=spell_id, controller=caster_id),
        ]

    ch = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Sygg's Command: tap and stun target creature",
    )
    ch.choice_type = "target_with_callback"
    ch.callback_data['handler'] = _handler
    return []


def _syggs_command_noop(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 2 (pump opp's creatures with lifelink) needs player-of-opp targeting."""
    return []


SYGGS_COMMAND = make_sorcery(
    name="Sygg's Command",
    mana_cost="{1}{W}{U}",
    colors={Color.BLUE, Color.WHITE},
    text="Choose two —\n• Create a token that's a copy of target Merfolk you control.\n• Creatures target player controls gain lifelink until end of turn.\n• Target player draws a card.\n• Tap target creature. Put a stun counter on it.",
    subtypes={"Merfolk"},
    resolve=make_modal_resolve(
        "Sygg's Command",
        modes=[
            ("Create a token that's a copy of target Merfolk you control",
             _syggs_command_copy_merfolk),
            ("Creatures target player controls gain lifelink", _syggs_command_noop),
            ("Target player draws a card", _syggs_command_draw),
            ("Tap target creature and add a stun counter", _syggs_command_tap_stun),
        ],
        min_modes=2, max_modes=2,
    ),
)

TAM_MINDFUL_FIRSTYEAR = make_creature(
    name="Tam, Mindful First-Year",
    power=2, toughness=2,
    mana_cost="{1}{G/U}",
    colors={Color.GREEN, Color.BLUE},
    subtypes={"Gorgon", "Wizard"},
    supertypes={"Legendary"},
    text="Each other creature you control has hexproof from each of its colors.\n{T}: Target creature you control becomes all colors until end of turn.",
    setup_interceptors=tam_mindful_firstyear_setup
)

THOUGHTWEFT_LIEUTENANT = make_creature(
    name="Thoughtweft Lieutenant",
    power=2, toughness=2,
    mana_cost="{G}{W}",
    colors={Color.GREEN, Color.WHITE},
    subtypes={"Kithkin", "Soldier"},
    text="Whenever this creature or another Kithkin you control enters, target creature you control gets +1/+1 and gains trample until end of turn.",
    setup_interceptors=thoughtweft_lieutenant_setup
)

def _trystans_command_copy_elf(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Trystan's Command mode 1: create a token that's a copy of target Elf you control."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and "Elf" in o.characteristics.subtypes
            and o.controller == caster_id)
    ]
    if not legal:
        return []

    def _handler(choice, selected, gs):
        if not selected:
            return []
        tid = selected[0] if not isinstance(selected[0], dict) else selected[0].get('id')
        if not tid:
            return []
        return make_copy_token_event(
            target_id=tid, controller=caster_id, source_id=spell_id,
        )

    ch = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Trystan's Command: choose target Elf to copy",
    )
    ch.choice_type = "target_with_callback"
    ch.callback_data['handler'] = _handler
    return []


def _trystans_command_destroy(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Mode 3: destroy target creature or enchantment."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and (CardType.CREATURE in o.characteristics.types
                 or CardType.ENCHANTMENT in o.characteristics.types))
    ]
    if not legal:
        return []

    def _handler(choice, selected, gs):
        if not selected:
            return []
        tid = selected[0] if not isinstance(selected[0], dict) else selected[0].get('id')
        if not tid:
            return []
        return [Event(
            type=EventType.DESTROY,
            payload={'object_id': tid},
            source=spell_id, controller=caster_id,
        )]

    ch = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Trystan's Command: destroy target creature or enchantment",
    )
    ch.choice_type = "target_with_callback"
    ch.callback_data['handler'] = _handler
    return []


def _trystans_command_noop(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Modes 2 and 4 (graveyard recursion / pump+untap target opp's creatures)
    require player-of-graveyard targeting + multi-target choice that isn't yet
    expressible as a clean cast-time prompt; left noop pending engine work."""
    return []


TRYSTANS_COMMAND = make_sorcery(
    name="Trystan's Command",
    mana_cost="{4}{B}{G}",
    colors={Color.BLACK, Color.GREEN},
    text="Choose two —\n• Create a token that's a copy of target Elf you control.\n• Return one or two target permanent cards from your graveyard to your hand.\n• Destroy target creature or enchantment.\n• Creatures target player controls get +3/+3 until end of turn. Untap them.",
    subtypes={"Elf"},
    resolve=make_modal_resolve(
        "Trystan's Command",
        modes=[
            ("Create a token that's a copy of target Elf you control", _trystans_command_copy_elf),
            ("Return one or two target permanent cards from graveyard", _trystans_command_noop),
            ("Destroy target creature or enchantment", _trystans_command_destroy),
            ("Creatures target player controls get +3/+3 and untap", _trystans_command_noop),
        ],
        min_modes=2, max_modes=2,
    ),
)

TWINFLAME_TRAVELERS = make_creature(
    name="Twinflame Travelers",
    power=3, toughness=3,
    mana_cost="{2}{U}{R}",
    colors={Color.RED, Color.BLUE},
    subtypes={"Elemental", "Sorcerer"},
    text="Flying\nIf a triggered ability of another Elemental you control triggers, it triggers an additional time.",
    setup_interceptors=twinflame_travelers_setup
)

VIBRANCE = make_creature(
    name="Vibrance",
    power=4, toughness=4,
    mana_cost="{3}{R/G}{R/G}",
    colors={Color.GREEN, Color.RED},
    subtypes={"Elemental", "Incarnation"},
    text="When this creature enters, if {R}{R} was spent to cast it, this creature deals 3 damage to any target.\nWhen this creature enters, if {G}{G} was spent to cast it, search your library for a land card, reveal it, put it into your hand, then shuffle. You gain 2 life.\nEvoke {R/G}{R/G}",
    setup_interceptors=vibrance_setup
)

VORACIOUS_TOMESKIMMER = make_creature(
    name="Voracious Tome-Skimmer",
    power=2, toughness=3,
    mana_cost="{U/B}{U/B}{U/B}",
    colors={Color.BLACK, Color.BLUE},
    subtypes={"Faerie", "Rogue"},
    text="Flying\nWhenever you cast a spell during an opponent's turn, you may pay 1 life. If you do, draw a card.",
    setup_interceptors=voracious_tomeskimmer_setup
)

WARY_FARMER = make_creature(
    name="Wary Farmer",
    power=3, toughness=3,
    mana_cost="{1}{G/W}{G/W}",
    colors={Color.GREEN, Color.WHITE},
    subtypes={"Citizen", "Kithkin"},
    text="At the beginning of your end step, if another creature entered the battlefield under your control this turn, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)",
    setup_interceptors=wary_farmer_setup
)

WISTFULNESS = make_creature(
    name="Wistfulness",
    power=6, toughness=5,
    mana_cost="{3}{G/U}{G/U}",
    colors={Color.GREEN, Color.BLUE},
    subtypes={"Elemental", "Incarnation"},
    text="When this creature enters, if {G}{G} was spent to cast it, exile target artifact or enchantment an opponent controls.\nWhen this creature enters, if {U}{U} was spent to cast it, draw two cards, then discard a card.\nEvoke {G/U}{G/U} (You may cast this spell for its evoke cost. If you do, it's sacrificed when it enters.)",
    setup_interceptors=wistfulness_setup
)

CHRONICLE_OF_VICTORY = make_artifact(
    name="Chronicle of Victory",
    mana_cost="{6}",
    text="As Chronicle of Victory enters, choose a creature type.\nCreatures you control of the chosen type get +2/+2 and have first strike and trample.\nWhenever you cast a spell of the chosen type, draw a card.",
    supertypes={"Legendary"},
    setup_interceptors=chronicle_of_victory_setup
)

DAWNBLESSED_PENNANT = make_artifact(
    name="Dawn-Blessed Pennant",
    mana_cost="{1}",
    text="As this artifact enters, choose Elemental, Elf, Faerie, Giant, Goblin, Kithkin, Merfolk, or Treefolk.\nWhenever a permanent you control of the chosen type enters, you gain 1 life.\n{2}, {T}, Sacrifice this artifact: Return target card of the chosen type from your graveyard to your hand.",
    setup_interceptors=dawnblessed_pennant_setup
)

FIRDOCH_CORE = make_artifact(
    name="Firdoch Core",
    mana_cost="{3}",
    text="Changeling (This card is every creature type.)\n{T}: Add one mana of any color.\n{4}: This artifact becomes a 4/4 artifact creature until end of turn.",
    subtypes={"Shapeshifter"},
    setup_interceptors=firdoch_core_setup,
)

FORAGING_WICKERMAW = make_artifact_creature(
    name="Foraging Wickermaw",
    power=1, toughness=3,
    mana_cost="{2}",
    colors=set(),
    subtypes={"Scarecrow"},
    text="When this creature enters, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)\n{1}: Add one mana of any color. This creature becomes that color until end of turn. Activate only once each turn.",
    setup_interceptors=foraging_wickermaw_setup
)

GATHERING_STONE = make_artifact(
    name="Gathering Stone",
    mana_cost="{4}",
    text="As this artifact enters, choose a creature type.\nSpells you cast of the chosen type cost {1} less to cast.\nWhen this artifact enters and at the beginning of your upkeep, look at the top card of your library. If it's a card of the chosen type, you may reveal it and put it into your hand. If you don't put the card into your hand, you may put it into your graveyard.",
    setup_interceptors=gathering_stone_setup
)

MIRRORMIND_CROWN = make_artifact(
    name="Mirrormind Crown",
    mana_cost="{4}",
    text="As long as this Equipment is attached to a creature, the first time you would create one or more tokens each turn, you may instead create that many tokens that are copies of equipped creature.\nEquip {2}",
    subtypes={"Equipment"},
    setup_interceptors=mirrormind_crown_setup
)

PUCAS_EYE = make_artifact(
    name="Puca's Eye",
    mana_cost="{2}",
    text="When this artifact enters, draw a card, then choose a color. This artifact becomes the chosen color.\n{3}, {T}: Draw a card. Activate only if there are five colors among permanents you control.",
    setup_interceptors=pucas_eye_setup
)

SPRINGLEAF_DRUM = make_artifact(
    name="Springleaf Drum",
    mana_cost="{1}",
    text="{T}, Tap an untapped creature you control: Add one mana of any color.",
)

STALACTITE_DAGGER = make_artifact(
    name="Stalactite Dagger",
    mana_cost="{2}",
    text="When this Equipment enters, create a 1/1 colorless Shapeshifter creature token with changeling. (It's every creature type.)\nEquipped creature gets +1/+1 and is all creature types.\nEquip {2} ({2}: Attach to target creature you control. Equip only as a sorcery.)",
    subtypes={"Equipment"},
    setup_interceptors=stalactite_dagger_setup
)

BLOOD_CRYPT = make_land(
    name="Blood Crypt",
    text="({T}: Add {B} or {R}.)\nAs this land enters, you may pay 2 life. If you don't, it enters tapped.",
    subtypes={"Mountain", "Swamp"},
    setup_interceptors=blood_crypt_setup
)

ECLIPSED_REALMS = make_land(
    name="Eclipsed Realms",
    text="As this land enters, choose Elemental, Elf, Faerie, Giant, Goblin, Kithkin, Merfolk, or Treefolk.\n{T}: Add {C}.\n{T}: Add one mana of any color. Spend this mana only to cast a spell of the chosen type or activate an ability of a source of the chosen type.",
)

EVOLVING_WILDS = make_land(
    name="Evolving Wilds",
    text="{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
    setup_interceptors=evolving_wilds_setup,
)

HALLOWED_FOUNTAIN = make_land(
    name="Hallowed Fountain",
    text="({T}: Add {W} or {U}.)\nAs this land enters, you may pay 2 life. If you don't, it enters tapped.",
    subtypes={"Island", "Plains"},
    setup_interceptors=hallowed_fountain_setup
)

OVERGROWN_TOMB = make_land(
    name="Overgrown Tomb",
    text="({T}: Add {B} or {G}.)\nAs this land enters, you may pay 2 life. If you don't, it enters tapped.",
    subtypes={"Forest", "Swamp"},
    setup_interceptors=overgrown_tomb_setup
)

STEAM_VENTS = make_land(
    name="Steam Vents",
    text="({T}: Add {U} or {R}.)\nAs this land enters, you may pay 2 life. If you don't, it enters tapped.",
    subtypes={"Island", "Mountain"},
    setup_interceptors=steam_vents_setup
)

TEMPLE_GARDEN = make_land(
    name="Temple Garden",
    text="({T}: Add {G} or {W}.)\nAs this land enters, you may pay 2 life. If you don't, it enters tapped.",
    subtypes={"Forest", "Plains"},
    setup_interceptors=temple_garden_setup
)

PLAINS = make_land(
    name="Plains",
    text="({T}: Add {W}.)",
    subtypes={"Plains"},
    supertypes={"Basic"},
)

ISLAND = make_land(
    name="Island",
    text="({T}: Add {U}.)",
    subtypes={"Island"},
    supertypes={"Basic"},
)

SWAMP = make_land(
    name="Swamp",
    text="({T}: Add {B}.)",
    subtypes={"Swamp"},
    supertypes={"Basic"},
)

MOUNTAIN = make_land(
    name="Mountain",
    text="({T}: Add {R}.)",
    subtypes={"Mountain"},
    supertypes={"Basic"},
)

FOREST = make_land(
    name="Forest",
    text="({T}: Add {G}.)",
    subtypes={"Forest"},
    supertypes={"Basic"},
)

# =============================================================================
# CARD REGISTRY
# =============================================================================

LORWYN_ECLIPSED_CARDS = {
    "Changeling Wayfinder": CHANGELING_WAYFINDER,
    "Rooftop Percher": ROOFTOP_PERCHER,
    "Adept Watershaper": ADEPT_WATERSHAPER,
    "Ajani, Outland Chaperone": AJANI_OUTLAND_CHAPERONE,
    "Appeal to Eirdu": APPEAL_TO_EIRDU,
    "Bark of Doran": BARK_OF_DORAN,
    "Brigid, Clachan's Heart": BRIGID_CLACHANS_HEART,
    "Burdened Stoneback": BURDENED_STONEBACK,
    "Champion of the Clachan": CHAMPION_OF_THE_CLACHAN,
    "Clachan Festival": CLACHAN_FESTIVAL,
    "Crib Swap": CRIB_SWAP,
    "Curious Colossus": CURIOUS_COLOSSUS,
    "Eirdu, Carrier of Dawn": EIRDU_CARRIER_OF_DAWN,
    "Encumbered Reejerey": ENCUMBERED_REEJEREY,
    "Evershrike's Gift": EVERSHRIKES_GIFT,
    "Flock Impostor": FLOCK_IMPOSTOR,
    "Gallant Fowlknight": GALLANT_FOWLKNIGHT,
    "Goldmeadow Nomad": GOLDMEADOW_NOMAD,
    "Keep Out": KEEP_OUT,
    "Kinbinding": KINBINDING,
    "Kinsbaile Aspirant": KINSBAILE_ASPIRANT,
    "Kinscaer Sentry": KINSCAER_SENTRY,
    "Kithkeeper": KITHKEEPER,
    "Liminal Hold": LIMINAL_HOLD,
    "Meanders Guide": MEANDERS_GUIDE,
    "Moonlit Lamenter": MOONLIT_LAMENTER,
    "Morningtide's Light": MORNINGTIDES_LIGHT,
    "Personify": PERSONIFY,
    "Protective Response": PROTECTIVE_RESPONSE,
    "Pyrrhic Strike": PYRRHIC_STRIKE,
    "Reluctant Dounguard": RELUCTANT_DOUNGUARD,
    "Rhys, the Evermore": RHYS_THE_EVERMORE,
    "Riverguard's Reflexes": RIVERGUARDS_REFLEXES,
    "Shore Lurker": SHORE_LURKER,
    "Slumbering Walker": SLUMBERING_WALKER,
    "Spiral into Solitude": SPIRAL_INTO_SOLITUDE,
    "Sun-Dappled Celebrant": SUNDAPPLED_CELEBRANT,
    "Thoughtweft Imbuer": THOUGHTWEFT_IMBUER,
    "Timid Shieldbearer": TIMID_SHIELDBEARER,
    "Tributary Vaulter": TRIBUTARY_VAULTER,
    "Wanderbrine Preacher": WANDERBRINE_PREACHER,
    "Wanderbrine Trapper": WANDERBRINE_TRAPPER,
    "Winnowing": WINNOWING,
    "Aquitect's Defenses": AQUITECTS_DEFENSES,
    "Blossombind": BLOSSOMBIND,
    "Champions of the Shoal": CHAMPIONS_OF_THE_SHOAL,
    "Disruptor of Currents": DISRUPTOR_OF_CURRENTS,
    "Flitterwing Nuisance": FLITTERWING_NUISANCE,
    "Glamer Gifter": GLAMER_GIFTER,
    "Glamermite": GLAMERMITE,
    "Glen Elendra Guardian": GLEN_ELENDRA_GUARDIAN,
    "Glen Elendra's Answer": GLEN_ELENDRAS_ANSWER,
    "Gravelgill Scoundrel": GRAVELGILL_SCOUNDREL,
    "Harmonized Crescendo": HARMONIZED_CRESCENDO,
    "Illusion Spinners": ILLUSION_SPINNERS,
    "Kulrath Mystic": KULRATH_MYSTIC,
    "Loch Mare": LOCH_MARE,
    "Lofty Dreams": LOFTY_DREAMS,
    "Mirrorform": MIRRORFORM,
    "Noggle the Mind": NOGGLE_THE_MIND,
    "Oko, Lorwyn Liege": OKO_LORWYN_LIEGE,
    "Omni-Changeling": OMNICHANGELING,
    "Pestered Wellguard": PESTERED_WELLGUARD,
    "Rime Chill": RIME_CHILL,
    "Rimefire Torque": RIMEFIRE_TORQUE,
    "Rimekin Recluse": RIMEKIN_RECLUSE,
    "Run Away Together": RUN_AWAY_TOGETHER,
    "Shinestriker": SHINESTRIKER,
    "Silvergill Mentor": SILVERGILL_MENTOR,
    "Silvergill Peddler": SILVERGILL_PEDDLER,
    "Spell Snare": SPELL_SNARE,
    "Stratosoarer": STRATOSOARER,
    "Summit Sentinel": SUMMIT_SENTINEL,
    "Sunderflock": SUNDERFLOCK,
    "Swat Away": SWAT_AWAY,
    "Sygg, Wanderwine Wisdom": SYGG_WANDERWINE_WISDOM,
    "Tanufel Rimespeaker": TANUFEL_RIMESPEAKER,
    "Temporal Cleansing": TEMPORAL_CLEANSING,
    "Thirst for Identity": THIRST_FOR_IDENTITY,
    "Unexpected Assistance": UNEXPECTED_ASSISTANCE,
    "Unwelcome Sprite": UNWELCOME_SPRITE,
    "Wanderwine Distracter": WANDERWINE_DISTRACTER,
    "Wanderwine Farewell": WANDERWINE_FAREWELL,
    "Wild Unraveling": WILD_UNRAVELING,
    "Auntie's Sentence": AUNTIES_SENTENCE,
    "Barbed Bloodletter": BARBED_BLOODLETTER,
    "Bile-Vial Boggart": BILEVIAL_BOGGART,
    "Bitterbloom Bearer": BITTERBLOOM_BEARER,
    "Blight Rot": BLIGHT_ROT,
    "Blighted Blackthorn": BLIGHTED_BLACKTHORN,
    "Bloodline Bidding": BLOODLINE_BIDDING,
    "Boggart Mischief": BOGGART_MISCHIEF,
    "Boggart Prankster": BOGGART_PRANKSTER,
    "Bogslither's Embrace": BOGSLITHERS_EMBRACE,
    "Champion of the Weird": CHAMPION_OF_THE_WEIRD,
    "Creakwood Safewright": CREAKWOOD_SAFEWRIGHT,
    "Darkness Descends": DARKNESS_DESCENDS,
    "Dawnhand Dissident": DAWNHAND_DISSIDENT,
    "Dawnhand Eulogist": DAWNHAND_EULOGIST,
    "Dose of Dawnglow": DOSE_OF_DAWNGLOW,
    "Dream Seizer": DREAM_SEIZER,
    "Gloom Ripper": GLOOM_RIPPER,
    "Gnarlbark Elm": GNARLBARK_ELM,
    "Graveshifter": GRAVESHIFTER,
    "Grub, Storied Matriarch": GRUB_STORIED_MATRIARCH,
    "Gutsplitter Gang": GUTSPLITTER_GANG,
    "Heirloom Auntie": HEIRLOOM_AUNTIE,
    "Iron-Shield Elf": IRONSHIELD_ELF,
    "Moonglove Extractor": MOONGLOVE_EXTRACTOR,
    "Moonshadow": MOONSHADOW,
    "Mornsong Aria": MORNSONG_ARIA,
    "Mudbutton Cursetosser": MUDBUTTON_CURSETOSSER,
    "Nameless Inversion": NAMELESS_INVERSION,
    "Nightmare Sower": NIGHTMARE_SOWER,
    "Perfect Intimidation": PERFECT_INTIMIDATION,
    "Requiting Hex": REQUITING_HEX,
    "Retched Wretch": RETCHED_WRETCH,
    "Scarblade Scout": SCARBLADE_SCOUT,
    "Scarblade's Malice": SCARBLADES_MALICE,
    "Shimmercreep": SHIMMERCREEP,
    "Taster of Wares": TASTER_OF_WARES,
    "Twilight Diviner": TWILIGHT_DIVINER,
    "Unbury": UNBURY,
    "Ashling, Rekindled": ASHLING_REKINDLED,
    "Boldwyr Aggressor": BOLDWYR_AGGRESSOR,
    "Boneclub Berserker": BONECLUB_BERSERKER,
    "Boulder Dash": BOULDER_DASH,
    "Brambleback Brute": BRAMBLEBACK_BRUTE,
    "Burning Curiosity": BURNING_CURIOSITY,
    "Champion of the Path": CHAMPION_OF_THE_PATH,
    "Cinder Strike": CINDER_STRIKE,
    "Collective Inferno": COLLECTIVE_INFERNO,
    "Elder Auntie": ELDER_AUNTIE,
    "End-Blaze Epiphany": ENDBLAZE_EPIPHANY,
    "Enraged Flamecaster": ENRAGED_FLAMECASTER,
    "Explosive Prodigy": EXPLOSIVE_PRODIGY,
    "Feed the Flames": FEED_THE_FLAMES,
    "Flame-Chain Mauler": FLAMECHAIN_MAULER,
    "Flamebraider": FLAMEBRAIDER,
    "Flamekin Gildweaver": FLAMEKIN_GILDWEAVER,
    "Giantfall": GIANTFALL,
    "Goatnap": GOATNAP,
    "Goliath Daydreamer": GOLIATH_DAYDREAMER,
    "Gristle Glutton": GRISTLE_GLUTTON,
    "Hexing Squelcher": HEXING_SQUELCHER,
    "Impolite Entrance": IMPOLITE_ENTRANCE,
    "Kindle the Inner Flame": KINDLE_THE_INNER_FLAME,
    "Kulrath Zealot": KULRATH_ZEALOT,
    "Lasting Tarfire": LASTING_TARFIRE,
    "Lavaleaper": LAVALEAPER,
    "Meek Attack": MEEK_ATTACK,
    "Reckless Ransacking": RECKLESS_RANSACKING,
    "Scuzzback Scrounger": SCUZZBACK_SCROUNGER,
    "Sear": SEAR,
    "Sizzling Changeling": SIZZLING_CHANGELING,
    "Soul Immolation": SOUL_IMMOLATION,
    "Soulbright Seeker": SOULBRIGHT_SEEKER,
    "Sourbread Auntie": SOURBREAD_AUNTIE,
    "Spinerock Tyrant": SPINEROCK_TYRANT,
    "Squawkroaster": SQUAWKROASTER,
    "Sting-Slinger": STINGSLINGER,
    "Tweeze": TWEEZE,
    "Warren Torchmaster": WARREN_TORCHMASTER,
    "Assert Perfection": ASSERT_PERFECTION,
    "Aurora Awakener": AURORA_AWAKENER,
    "Bloom Tender": BLOOM_TENDER,
    "Blossoming Defense": BLOSSOMING_DEFENSE,
    "Bristlebane Battler": BRISTLEBANE_BATTLER,
    "Bristlebane Outrider": BRISTLEBANE_OUTRIDER,
    "Celestial Reunion": CELESTIAL_REUNION,
    "Champions of the Perfect": CHAMPIONS_OF_THE_PERFECT,
    "Chomping Changeling": CHOMPING_CHANGELING,
    "Crossroads Watcher": CROSSROADS_WATCHER,
    "Dawn's Light Archer": DAWNS_LIGHT_ARCHER,
    "Dundoolin Weaver": DUNDOOLIN_WEAVER,
    "Formidable Speaker": FORMIDABLE_SPEAKER,
    "Gilt-Leaf's Embrace": GILTLEAFS_EMBRACE,
    "Great Forest Druid": GREAT_FOREST_DRUID,
    "Luminollusk": LUMINOLLUSK,
    "Lys Alana Dignitary": LYS_ALANA_DIGNITARY,
    "Lys Alana Informant": LYS_ALANA_INFORMANT,
    "Midnight Tilling": MIDNIGHT_TILLING,
    "Mistmeadow Council": MISTMEADOW_COUNCIL,
    "Moon-Vigil Adherents": MOONVIGIL_ADHERENTS,
    "Morcant's Eyes": MORCANTS_EYES,
    "Mutable Explorer": MUTABLE_EXPLORER,
    "Pitiless Fists": PITILESS_FISTS,
    "Prismabasher": PRISMABASHER,
    "Prismatic Undercurrents": PRISMATIC_UNDERCURRENTS,
    "Pummeler for Hire": PUMMELER_FOR_HIRE,
    "Safewright Cavalry": SAFEWRIGHT_CAVALRY,
    "Sapling Nursery": SAPLING_NURSERY,
    "Selfless Safewright": SELFLESS_SAFEWRIGHT,
    "Shimmerwilds Growth": SHIMMERWILDS_GROWTH,
    "Spry and Mighty": SPRY_AND_MIGHTY,
    "Surly Farrier": SURLY_FARRIER,
    "Tend the Sprigs": TEND_THE_SPRIGS,
    "Thoughtweft Charge": THOUGHTWEFT_CHARGE,
    "Trystan, Callous Cultivator": TRYSTAN_CALLOUS_CULTIVATOR,
    "Unforgiving Aim": UNFORGIVING_AIM,
    "Vinebred Brawler": VINEBRED_BRAWLER,
    "Virulent Emissary": VIRULENT_EMISSARY,
    "Wildvine Pummeler": WILDVINE_PUMMELER,
    "Abigale, Eloquent First-Year": ABIGALE_ELOQUENT_FIRSTYEAR,
    "Ashling's Command": ASHLINGS_COMMAND,
    "Boggart Cursecrafter": BOGGART_CURSECRAFTER,
    "Bre of Clan Stoutarm": BRE_OF_CLAN_STOUTARM,
    "Brigid's Command": BRIGIDS_COMMAND,
    "Catharsis": CATHARSIS,
    "Chaos Spewer": CHAOS_SPEWER,
    "Chitinous Graspling": CHITINOUS_GRASPLING,
    "Deceit": DECEIT,
    "Deepchannel Duelist": DEEPCHANNEL_DUELIST,
    "Deepway Navigator": DEEPWAY_NAVIGATOR,
    "Doran, Besieged by Time": DORAN_BESIEGED_BY_TIME,
    "Dream Harvest": DREAM_HARVEST,
    "Eclipsed Boggart": ECLIPSED_BOGGART,
    "Eclipsed Elf": ECLIPSED_ELF,
    "Eclipsed Flamekin": ECLIPSED_FLAMEKIN,
    "Eclipsed Kithkin": ECLIPSED_KITHKIN,
    "Eclipsed Merrow": ECLIPSED_MERROW,
    "Emptiness": EMPTINESS,
    "Feisty Spikeling": FEISTY_SPIKELING,
    "Figure of Fable": FIGURE_OF_FABLE,
    "Flaring Cinder": FLARING_CINDER,
    "Gangly Stompling": GANGLY_STOMPLING,
    "Glister Bairn": GLISTER_BAIRN,
    "Grub's Command": GRUBS_COMMAND,
    "High Perfect Morcant": HIGH_PERFECT_MORCANT,
    "Hovel Hurler": HOVEL_HURLER,
    "Kirol, Attentive First-Year": KIROL_ATTENTIVE_FIRSTYEAR,
    "Lluwen, Imperfect Naturalist": LLUWEN_IMPERFECT_NATURALIST,
    "Maralen, Fae Ascendant": MARALEN_FAE_ASCENDANT,
    "Merrow Skyswimmer": MERROW_SKYSWIMMER,
    "Mischievous Sneakling": MISCHIEVOUS_SNEAKLING,
    "Morcant's Loyalist": MORCANTS_LOYALIST,
    "Noggle Robber": NOGGLE_ROBBER,
    "Prideful Feastling": PRIDEFUL_FEASTLING,
    "Raiding Schemes": RAIDING_SCHEMES,
    "Reaping Willow": REAPING_WILLOW,
    "Sanar, Innovative First-Year": SANAR_INNOVATIVE_FIRSTYEAR,
    "Shadow Urchin": SHADOW_URCHIN,
    "Stoic Grove-Guide": STOIC_GROVEGUIDE,
    "Sygg's Command": SYGGS_COMMAND,
    "Tam, Mindful First-Year": TAM_MINDFUL_FIRSTYEAR,
    "Thoughtweft Lieutenant": THOUGHTWEFT_LIEUTENANT,
    "Trystan's Command": TRYSTANS_COMMAND,
    "Twinflame Travelers": TWINFLAME_TRAVELERS,
    "Vibrance": VIBRANCE,
    "Voracious Tome-Skimmer": VORACIOUS_TOMESKIMMER,
    "Wary Farmer": WARY_FARMER,
    "Wistfulness": WISTFULNESS,
    "Chronicle of Victory": CHRONICLE_OF_VICTORY,
    "Dawn-Blessed Pennant": DAWNBLESSED_PENNANT,
    "Firdoch Core": FIRDOCH_CORE,
    "Foraging Wickermaw": FORAGING_WICKERMAW,
    "Gathering Stone": GATHERING_STONE,
    "Mirrormind Crown": MIRRORMIND_CROWN,
    "Puca's Eye": PUCAS_EYE,
    "Springleaf Drum": SPRINGLEAF_DRUM,
    "Stalactite Dagger": STALACTITE_DAGGER,
    "Blood Crypt": BLOOD_CRYPT,
    "Eclipsed Realms": ECLIPSED_REALMS,
    "Evolving Wilds": EVOLVING_WILDS,
    "Hallowed Fountain": HALLOWED_FOUNTAIN,
    "Overgrown Tomb": OVERGROWN_TOMB,
    "Steam Vents": STEAM_VENTS,
    "Temple Garden": TEMPLE_GARDEN,
    "Plains": PLAINS,
    "Island": ISLAND,
    "Swamp": SWAMP,
    "Mountain": MOUNTAIN,
    "Forest": FOREST,
}
