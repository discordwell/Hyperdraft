"""
Avatar_The_Last_Airbender (TLA) Card Implementations

Real card data fetched from Scryfall API.
286 cards in set.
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
from typing import Optional, Callable

from src.cards.interceptor_helpers import (
    make_etb_trigger, make_death_trigger, make_attack_trigger, make_leaves_battlefield_trigger,
    make_static_pt_boost, make_keyword_grant, make_upkeep_trigger,
    make_spell_cast_trigger, make_tap_trigger, make_end_step_trigger,
    make_delayed_trigger,
    make_life_gain_trigger, make_draw_trigger,
    other_creatures_you_control, other_creatures_with_subtype,
    creatures_you_control, creatures_with_subtype,
    create_modal_choice, create_target_choice,
    open_library_search, basic_land_filter,
    make_saga_setup,
    make_replacement_interceptor,
    make_activated_ability,
    make_exhaust_ability,
    make_pump_self_ability,
    make_draw_ability,
    make_loot_ability,
    make_life_gain_ability,
    make_damage_ability,
    make_destroy_ability,
    make_counter_ability,
    make_token_creation_ability,
    make_sac_destroy_ability,
    make_aura_setup,
    make_equipment_setup,
    # Phase 5b: granted activated abilities ("Equipped creature has '<cost>: <effect>'").
    make_equipment_granted_ability,
    # Dynamic P/T helpers.
    make_attached_dynamic_pt_boost,
    count_cards_in_graveyard,
    # Cost reduction.
    make_cost_reduction,
    # Cycling.
    make_cycling_setup,
    # Modal resolve.
    make_modal_resolve, ModeSpec,
    # Vehicle animation (Round 9).
    make_animate_via_exhaust,
    # Phase 5b: normalize Target object / raw ID inputs from resolve fns.
    normalize_target,
)

# Phase 5b cast-time target requirements
from src.engine.targeting import (
    target_creature, target_any, target_player, target_spell,
    TargetRequirement, TargetFilter, creature_filter, permanent_filter,
)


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


from src.engine.bending import (
    make_firebend_attack_trigger,
    make_earthbend_etb_trigger,
    make_earthbend_attack_trigger,
    make_earthbend_death_trigger,
    make_earthbend_spell_cast_trigger,
    make_earthbend_end_step_trigger,
    make_airbend_etb_trigger,
    make_airbend_attack_trigger,
    emit_waterbend_marker,
    earthbend_events,
)


# =============================================================================
# HELPER FUNCTIONS
# =============================================================================

# =============================================================================
# INTERCEPTOR SETUP FUNCTIONS
# =============================================================================

# --- WHITE CREATURES ---

def avatar_enthusiasts_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever another Ally you control enters, put a +1/+1 counter on this creature."""
    def other_ally_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == source.controller and
                "Ally" in entering_obj.characteristics.subtypes)

    def add_counter_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]

    return [make_etb_trigger(obj, add_counter_effect, other_ally_etb_filter)]


def curious_farm_animals_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, you gain 3 life."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 3},
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


def glider_kids_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, scry 1."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def invasion_reinforcements_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a 1/1 white Ally creature token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ally Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Ally'],
                'colors': [Color.WHITE]
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def jeong_jeongs_deserters_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, put a +1/+1 counter on target creature."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Targeting system would select actual target; for now self
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def kyoshi_warriors_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a 1/1 white Ally creature token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ally Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Ally'],
                'colors': [Color.WHITE]
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def south_pole_voyager_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature or another Ally you control enters, you gain 1 life."""
    def ally_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return True
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == source.controller and
                "Ally" in entering_obj.characteristics.subtypes)

    def gain_life_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]

    return [make_etb_trigger(obj, gain_life_effect, ally_etb_filter)]


def suki_courageous_rescuer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Other creatures you control get +1/+0."""
    return make_static_pt_boost(obj, 1, 0, other_creatures_you_control(obj))


# --- BLUE CREATURES ---

def forecasting_fortune_teller_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Clue token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Clue',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Clue']
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def rowdy_snowballers_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, tap target creature an opponent controls and put a stun counter on it."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Targeting handled by system; simplified to counter event
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': 'TARGET', 'counter_type': 'stun', 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def benevolent_river_spirit_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, scry 2."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def knowledge_seeker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, create a Clue token."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Clue',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Clue']
            },
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


def the_mechanist_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast a noncreature spell, create a Clue token."""
    def noncreature_cast_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != source.controller:
            return False
        spell_types = set(event.payload.get('types', []))
        return CardType.CREATURE not in spell_types

    def create_clue_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Clue',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Clue']
            },
            source=obj.id
        )]

    return [make_spell_cast_trigger(obj, create_clue_effect, filter_fn=noncreature_cast_filter)]


# --- BLACK CREATURES ---

def corrupt_court_official_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, target opponent discards a card."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        opponents = [p for p in state.players.keys() if p != obj.controller]
        if opponents:
            return [Event(
                type=EventType.DISCARD,
                payload={'player': opponents[0], 'amount': 1},
                source=obj.id
            )]
        return []
    return [make_etb_trigger(obj, etb_effect)]


def callous_inspector_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, it deals 1 damage to you. Create a Clue token."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(
                type=EventType.DAMAGE,
                payload={'target': obj.controller, 'amount': 1, 'source': obj.id},
                source=obj.id
            ),
            Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Clue',
                    'controller': obj.controller,
                    'types': [CardType.ARTIFACT],
                    'subtypes': ['Clue']
                },
                source=obj.id
            )
        ]
    return [make_death_trigger(obj, death_effect)]


def canyon_crawler_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Food token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food']
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def buzzardwasp_colony_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, you may sacrifice an artifact or creature. If you do, draw a card."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def pirate_peddlers_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you sacrifice another permanent, put a +1/+1 counter on this creature."""
    def sacrifice_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('cause') != 'sacrifice':
            return False
        if event.payload.get('object_id') == obj.id:
            return False
        sacrificed = state.objects.get(event.payload.get('object_id'))
        if not sacrificed:
            return False
        return sacrificed.controller == obj.controller

    def counter_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=sacrifice_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=counter_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=counter_effect,
    )]


def mai_scornful_striker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever a player casts a noncreature spell, they lose 2 life."""
    def noncreature_cast_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        spell_types = set(event.payload.get('types', []))
        return CardType.CREATURE not in spell_types

    def lose_life_effect(event: Event, state: GameState) -> list[Event]:
        caster = event.payload.get('caster')
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': caster, 'amount': -2},
            source=obj.id
        )]

    return [make_spell_cast_trigger(obj, lose_life_effect, controller_only=False, filter_fn=noncreature_cast_filter)]


def northern_air_temple_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Northern Air Temple enters, each opponent loses X life and you gain X life."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Count shrines
        shrine_count = sum(1 for o in state.objects.values()
                          if o.controller == obj.controller
                          and o.zone == ZoneType.BATTLEFIELD
                          and "Shrine" in o.characteristics.subtypes)
        events = []
        for p_id in state.players.keys():
            if p_id != obj.controller:
                events.append(Event(
                    type=EventType.LIFE_CHANGE,
                    payload={'player': p_id, 'amount': -shrine_count},
                    source=obj.id
                ))
        events.append(Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': shrine_count},
            source=obj.id
        ))
        return events
    return [make_etb_trigger(obj, etb_effect)]


# --- RED CREATURES ---

def boarqpine_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast a noncreature spell, put a +1/+1 counter on this creature."""
    def noncreature_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != source.controller:
            return False
        spell_types = set(event.payload.get('types', []))
        return CardType.CREATURE not in spell_types

    def counter_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]

    return [make_spell_cast_trigger(obj, counter_effect, filter_fn=noncreature_filter)]


def fire_nation_raider_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Raid - When this creature enters, if you attacked this turn, create a Clue token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Clue',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Clue']
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def mongoose_lizard_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, it deals 1 damage to any target."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        opponents = [p for p in state.players.keys() if p != obj.controller]
        if opponents:
            return [Event(
                type=EventType.DAMAGE,
                payload={'target': opponents[0], 'amount': 1, 'source': obj.id},
                source=obj.id
            )]
        return []
    return [make_etb_trigger(obj, etb_effect)]


def treetop_freedom_fighters_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a 1/1 white Ally creature token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ally Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Ally'],
                'colors': [Color.WHITE]
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def wartime_protestors_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever another Ally you control enters, put a +1/+1 counter on that creature and it gains haste until end of turn."""
    def other_ally_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == source.controller and
                "Ally" in entering_obj.characteristics.subtypes)

    def counter_effect(event: Event, state: GameState) -> list[Event]:
        entering_id = event.payload.get('object_id')
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': entering_id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]

    return [make_etb_trigger(obj, counter_effect, other_ally_etb_filter)]


def yuyan_archers_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, you may discard a card. If you do, draw a card."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


# --- GREEN CREATURES ---

def the_earth_king_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When The Earth King enters, create a 4/4 green Bear creature token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Bear Token',
                'controller': obj.controller,
                'power': 4,
                'toughness': 4,
                'types': [CardType.CREATURE],
                'subtypes': ['Bear'],
                'colors': [Color.GREEN]
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def flopsie_bumis_buddy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Flopsie enters, put a +1/+1 counter on each creature you control."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                o.zone == ZoneType.BATTLEFIELD and
                CardType.CREATURE in o.characteristics.types):
                events.append(Event(
                    type=EventType.COUNTER_ADDED,
                    payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 1},
                    source=obj.id
                ))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def ostrichhorse_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, mill three cards."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.MILL,
            payload={'player': obj.controller, 'amount': 3},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def unlucky_cabbage_merchant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Food token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food']
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def walltop_sentries_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, if there's a Lesson card in your graveyard, you gain 2 life."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


# --- MULTICOLOR CREATURES ---

def air_nomad_legacy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this enchantment enters, create a Clue token. Creatures you control with flying get +1/+1."""
    def flying_creatures(target: GameObject, state: GameState) -> bool:
        if target.controller != obj.controller:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        if CardType.CREATURE not in target.characteristics.types:
            return False
        return has_ability(target, 'flying', state)

    interceptors = make_static_pt_boost(obj, 1, 1, flying_creatures)

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Clue',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Clue']
            },
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))
    return interceptors


def white_lotus_reinforcements_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Other Allies you control get +1/+1."""
    return make_static_pt_boost(obj, 1, 1, other_creatures_with_subtype(obj, "Ally"))


def earth_kings_lieutenant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, put a +1/+1 counter on each other Ally creature you control.
    Whenever another Ally you control enters, put a +1/+1 counter on this creature."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                o.id != obj.id and
                o.zone == ZoneType.BATTLEFIELD and
                CardType.CREATURE in o.characteristics.types and
                "Ally" in o.characteristics.subtypes):
                events.append(Event(
                    type=EventType.COUNTER_ADDED,
                    payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 1},
                    source=obj.id
                ))
        return events

    def other_ally_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == source.controller and
                "Ally" in entering_obj.characteristics.subtypes)

    def self_counter_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]

    return [
        make_etb_trigger(obj, etb_effect),
        make_etb_trigger(obj, self_counter_effect, other_ally_etb_filter)
    ]


def earth_kingdom_soldier_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, put a +1/+1 counter on each of up to two target creatures you control."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        creatures = [o for o in state.objects.values()
                     if o.controller == obj.controller
                     and o.zone == ZoneType.BATTLEFIELD
                     and CardType.CREATURE in o.characteristics.types]
        for creature in creatures[:2]:
            events.append(Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': creature.id, 'counter_type': '+1/+1', 'amount': 1},
                source=obj.id
            ))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def pretending_poxbearers_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, create a 1/1 white Ally creature token."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ally Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Ally'],
                'colors': [Color.WHITE]
            },
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


def messenger_hawk_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Clue token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Clue',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Clue']
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def tolls_of_war_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this enchantment enters, create a Clue token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Clue',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Clue']
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def the_lionturtle_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When The Lion-Turtle enters, you gain 3 life."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 3},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def long_feng_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever another creature you control or a land you control is put into a graveyard,
    put a +1/+1 counter on target creature you control."""
    def dies_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_id = event.payload.get('object_id')
        if dying_id == obj.id:
            return False
        dying_obj = state.objects.get(dying_id)
        if not dying_obj:
            return False
        if dying_obj.controller != obj.controller:
            return False
        return (CardType.CREATURE in dying_obj.characteristics.types or
                CardType.LAND in dying_obj.characteristics.types)

    def counter_effect(event: Event, state: GameState) -> list[Event]:
        creatures = [o for o in state.objects.values()
                     if o.controller == obj.controller
                     and o.zone == ZoneType.BATTLEFIELD
                     and CardType.CREATURE in o.characteristics.types]
        if creatures:
            return [Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': creatures[0].id, 'counter_type': '+1/+1', 'amount': 1},
                source=obj.id
            )]
        return []

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=dies_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=counter_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=counter_effect,
    )]


def jet_freedom_fighter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Jet enters, he deals damage equal to the number of creatures you control to target creature.
    When Jet dies, put a +1/+1 counter on each of up to two target creatures."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        creature_count = sum(1 for o in state.objects.values()
                            if o.controller == obj.controller
                            and o.zone == ZoneType.BATTLEFIELD
                            and CardType.CREATURE in o.characteristics.types)
        # Targeting handled by system
        return [Event(
            type=EventType.DAMAGE,
            payload={'target': 'TARGET', 'amount': creature_count, 'source': obj.id},
            source=obj.id
        )]

    def death_effect(event: Event, state: GameState) -> list[Event]:
        creatures = [o for o in state.objects.values()
                     if o.controller == obj.controller
                     and o.zone == ZoneType.BATTLEFIELD
                     and CardType.CREATURE in o.characteristics.types
                     and o.id != obj.id]
        events = []
        for creature in creatures[:2]:
            events.append(Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': creature.id, 'counter_type': '+1/+1', 'amount': 1},
                source=obj.id
            ))
        return events

    return [
        make_etb_trigger(obj, etb_effect),
        make_death_trigger(obj, death_effect)
    ]


def katara_water_tribes_hope_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Katara enters, create a 1/1 white Ally creature token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ally Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Ally'],
                'colors': [Color.WHITE]
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def sokka_bold_boomeranger_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Sokka enters, discard up to two cards, then draw that many cards.
    Whenever you cast an artifact or Lesson spell, put a +1/+1 counter on Sokka."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]

    def artifact_lesson_cast_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != source.controller:
            return False
        spell_types = set(event.payload.get('types', []))
        spell_subtypes = set(event.payload.get('subtypes', []))
        return CardType.ARTIFACT in spell_types or "Lesson" in spell_subtypes

    def counter_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]

    return [
        make_etb_trigger(obj, etb_effect),
        make_spell_cast_trigger(obj, counter_effect, filter_fn=artifact_lesson_cast_filter)
    ]


def sokka_tenacious_tactician_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Other Allies you control have menace and prowess.
    Whenever you cast a noncreature spell, create a 1/1 white Ally creature token."""
    interceptors = []

    # Grant menace and prowess to other Allies
    interceptors.append(make_keyword_grant(obj, ['menace', 'prowess'],
                                           other_creatures_with_subtype(obj, "Ally")))

    def noncreature_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != source.controller:
            return False
        spell_types = set(event.payload.get('types', []))
        return CardType.CREATURE not in spell_types

    def create_token_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ally Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Ally'],
                'colors': [Color.WHITE]
            },
            source=obj.id
        )]

    interceptors.append(make_spell_cast_trigger(obj, create_token_effect, filter_fn=noncreature_filter))
    return interceptors


def iroh_tea_master_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Iroh enters, create a Food token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food']
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def wandering_musicians_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature attacks, creatures you control get +1/+0 until end of turn."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                    o.zone == ZoneType.BATTLEFIELD and
                    CardType.CREATURE in o.characteristics.types):
                events.append(Event(
                    type=EventType.PT_MODIFICATION,
                    payload={'object_id': o.id, 'power_mod': 1, 'toughness_mod': 0,
                             'duration': 'end_of_turn'},
                    source=obj.id
                ))
        return events
    return [make_attack_trigger(obj, attack_effect)]


def catowl_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature attacks, untap target artifact or creature."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.UNTAP,
            payload={'object_id': 'TARGET'},
            source=obj.id
        )]
    return [make_attack_trigger(obj, attack_effect)]


def azula_on_the_hunt_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever Azula attacks, you lose 1 life and create a Clue token."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(
                type=EventType.LIFE_CHANGE,
                payload={'player': obj.controller, 'amount': -1},
                source=obj.id
            ),
            Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Clue',
                    'controller': obj.controller,
                    'types': [CardType.ARTIFACT],
                    'subtypes': ['Clue']
                },
                source=obj.id
            )
        ]
    return [make_attack_trigger(obj, attack_effect)]


def cruel_administrator_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature attacks, create a 2/2 red Soldier creature token with firebending 1."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Soldier Token',
                'controller': obj.controller,
                'power': 2,
                'toughness': 2,
                'types': [CardType.CREATURE],
                'subtypes': ['Soldier'],
                'colors': [Color.RED]
            },
            source=obj.id
        )]
    return [make_attack_trigger(obj, attack_effect)]


def sokka_lateral_strategist_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever Sokka and at least one other creature attack, draw a card."""
    def attack_with_others_filter(event: Event, state: GameState, source: GameObject) -> bool:
        # COMBAT_DECLARED lists every attacker at once.
        if event.type != EventType.COMBAT_DECLARED:
            return False
        attackers = event.payload.get('attackers') or []
        return source.id in attackers and len(attackers) >= 2

    def draw_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]

    return [make_attack_trigger(obj, draw_effect, attack_with_others_filter)]


def suki_kyoshi_warrior_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever Suki attacks, create a 1/1 white Ally creature token that's tapped and attacking."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ally Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Ally'],
                'colors': [Color.WHITE],
                'tapped': True,
                'attacking': True
            },
            source=obj.id
        )]
    return [make_attack_trigger(obj, attack_effect)]


def zhao_ruthless_admiral_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you sacrifice another permanent, creatures you control get +1/+0 until end of turn."""
    def sacrifice_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('cause') != 'sacrifice':
            return False
        if event.payload.get('object_id') == obj.id:
            return False
        sacrificed = state.objects.get(event.payload.get('object_id'))
        if not sacrificed:
            return False
        return sacrificed.controller == obj.controller

    def pump_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                    o.zone == ZoneType.BATTLEFIELD and
                    CardType.CREATURE in o.characteristics.types):
                events.append(Event(
                    type=EventType.PT_MODIFICATION,
                    payload={'object_id': o.id, 'power_mod': 1, 'toughness_mod': 0,
                             'duration': 'end_of_turn'},
                    source=obj.id
                ))
        return events

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=sacrifice_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=pump_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=pump_effect,
    )]


# --- SHRINES ---

def southern_air_temple_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Southern Air Temple enters, put X +1/+1 counters on each creature you control.
    Whenever another Shrine you control enters, put a +1/+1 counter on each creature you control."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        shrine_count = sum(1 for o in state.objects.values()
                          if o.controller == obj.controller
                          and o.zone == ZoneType.BATTLEFIELD
                          and "Shrine" in o.characteristics.subtypes)
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                o.zone == ZoneType.BATTLEFIELD and
                CardType.CREATURE in o.characteristics.types):
                events.append(Event(
                    type=EventType.COUNTER_ADDED,
                    payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': shrine_count},
                    source=obj.id
                ))
        return events

    def other_shrine_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == source.controller and
                "Shrine" in entering_obj.characteristics.subtypes)

    def add_counters_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                o.zone == ZoneType.BATTLEFIELD and
                CardType.CREATURE in o.characteristics.types):
                events.append(Event(
                    type=EventType.COUNTER_ADDED,
                    payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 1},
                    source=obj.id
                ))
        return events

    return [
        make_etb_trigger(obj, etb_effect),
        make_etb_trigger(obj, add_counters_effect, other_shrine_filter)
    ]


def the_spirit_oasis_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When The Spirit Oasis enters, draw a card for each Shrine you control.
    Whenever another Shrine you control enters, draw a card."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        shrine_count = sum(1 for o in state.objects.values()
                          if o.controller == obj.controller
                          and o.zone == ZoneType.BATTLEFIELD
                          and "Shrine" in o.characteristics.subtypes)
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': shrine_count},
            source=obj.id
        )]

    def other_shrine_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == source.controller and
                "Shrine" in entering_obj.characteristics.subtypes)

    def draw_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]

    return [
        make_etb_trigger(obj, etb_effect),
        make_etb_trigger(obj, draw_effect, other_shrine_filter)
    ]


def crescent_island_temple_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Crescent Island Temple enters, for each Shrine you control, create a 1/1 red Monk creature token with prowess.
    Whenever another Shrine you control enters, create a 1/1 red Monk creature token with prowess."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        shrine_count = sum(1 for o in state.objects.values()
                          if o.controller == obj.controller
                          and o.zone == ZoneType.BATTLEFIELD
                          and "Shrine" in o.characteristics.subtypes)
        events = []
        for _ in range(shrine_count):
            events.append(Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Monk Token',
                    'controller': obj.controller,
                    'power': 1,
                    'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Monk'],
                    'colors': [Color.RED],
                    'keywords': ['prowess']
                },
                source=obj.id
            ))
        return events

    def other_shrine_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == source.controller and
                "Shrine" in entering_obj.characteristics.subtypes)

    def create_monk_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Monk Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Monk'],
                'colors': [Color.RED],
                'keywords': ['prowess']
            },
            source=obj.id
        )]

    return [
        make_etb_trigger(obj, etb_effect),
        make_etb_trigger(obj, create_monk_effect, other_shrine_filter)
    ]


def kyoshi_island_plaza_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Kyoshi Island Plaza enters, search your library for up to X basic land cards.
    Whenever another Shrine you control enters, search your library for a basic land card."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Approximation: tutor up to 1 basic on its own ETB (X-cost tracking is a separate engine gap).
        return open_library_search(
            state, obj.controller, obj.id,
            filter_fn=basic_land_filter(),
            destination="battlefield_tapped",
            shuffle_after=True,
            optional=True,
            max_count=1,
            prompt="Search your library for a basic land card.",
        )

    def other_shrine_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == source.controller and
                "Shrine" in entering_obj.characteristics.subtypes)

    def search_effect(event: Event, state: GameState) -> list[Event]:
        return open_library_search(
            state, obj.controller, obj.id,
            filter_fn=basic_land_filter(),
            destination="battlefield_tapped",
            shuffle_after=True,
            optional=True,
            max_count=1,
            prompt="Search your library for a basic land card.",
        )

    return [
        make_etb_trigger(obj, etb_effect),
        make_etb_trigger(obj, search_effect, other_shrine_filter)
    ]


# --- ARTIFACTS ---

def the_walls_of_ba_sing_se_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Other permanents you control have indestructible."""
    def other_permanents(target: GameObject, state: GameState) -> bool:
        return (target.id != obj.id and
                target.controller == obj.controller and
                target.zone == ZoneType.BATTLEFIELD)

    return [make_keyword_grant(obj, ['indestructible'], other_permanents)]


# --- ADDITIONAL CREATURE INTERCEPTORS ---

def catgator_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, it deals damage equal to the number of Swamps you control to any target."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        swamp_count = sum(1 for o in state.objects.values()
                        if o.controller == obj.controller
                        and o.zone == ZoneType.BATTLEFIELD
                        and "Swamp" in o.characteristics.subtypes)
        opponents = [p for p in state.players.keys() if p != obj.controller]
        if opponents and swamp_count > 0:
            return [Event(
                type=EventType.DAMAGE,
                payload={'target': opponents[0], 'amount': swamp_count, 'source': obj.id},
                source=obj.id
            )]
        return []
    return [make_etb_trigger(obj, etb_effect)]


def raven_eagle_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters or attacks, exile up to one target card from a graveyard.
    If a creature card is exiled this way, create a Clue token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Clue',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Clue']
            },
            source=obj.id
        )]

    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Clue',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Clue']
            },
            source=obj.id
        )]

    return [
        make_etb_trigger(obj, etb_effect),
        make_attack_trigger(obj, attack_effect)
    ]


def badgermole_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Creatures you control with +1/+1 counters on them have trample."""
    def creatures_with_counters(target: GameObject, state: GameState) -> bool:
        if target.controller != obj.controller:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        if CardType.CREATURE not in target.characteristics.types:
            return False
        counters = getattr(target, 'counters', {})
        return counters.get('+1/+1', 0) > 0

    return [make_keyword_grant(obj, ['trample'], creatures_with_counters)]


def badgermole_cub_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, earthbend 1. (Second ability — tap-for-mana
    rider that adds {G} — is an engine gap requiring a MANA_ABILITY_ACTIVATED
    event hook the engine doesn't surface yet.)"""
    return [make_earthbend_etb_trigger(obj, x_amount=1)]


def diligent_zookeeper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Each non-Human creature you control gets +1/+1 for each of its creature types, to a maximum of 10."""
    def non_human_creatures(target: GameObject, state: GameState) -> bool:
        if target.controller != obj.controller:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        if CardType.CREATURE not in target.characteristics.types:
            return False
        return "Human" not in target.characteristics.subtypes

    # Simplified - just gives +2/+2 to non-Human creatures
    return make_static_pt_boost(obj, 2, 2, non_human_creatures)


def earth_kingdom_general_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you put one or more +1/+1 counters on a creature, you may gain that much life."""
    def counter_added_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.COUNTER_ADDED:
            return False
        if event.payload.get('counter_type') != '+1/+1':
            return False
        target_id = event.payload.get('object_id')
        target = state.objects.get(target_id)
        if not target:
            return False
        return target.controller == obj.controller

    def life_effect(event: Event, state: GameState) -> list[Event]:
        amount = event.payload.get('amount', 1)
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': amount},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=counter_added_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=life_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=life_effect,
    )]


def dai_li_agents_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature attacks, each opponent loses X life and you gain X life,
    where X is the number of creatures you control with +1/+1 counters on them."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        counter_count = sum(1 for o in state.objects.values()
                          if o.controller == obj.controller
                          and o.zone == ZoneType.BATTLEFIELD
                          and CardType.CREATURE in o.characteristics.types
                          and getattr(o, 'counters', {}).get('+1/+1', 0) > 0)
        events = []
        for p_id in state.players.keys():
            if p_id != obj.controller:
                events.append(Event(
                    type=EventType.LIFE_CHANGE,
                    payload={'player': p_id, 'amount': -counter_count},
                    source=obj.id
                ))
        events.append(Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': counter_count},
            source=obj.id
        ))
        return events
    return [make_attack_trigger(obj, attack_effect)]


def foggy_swamp_spirit_keeper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you draw your second card each turn, create a 1/1 colorless Spirit creature token."""
    # Simplified - triggers on any draw for now
    def draw_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Spirit Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Spirit']
            },
            source=obj.id
        )]
    return [make_draw_trigger(obj, draw_effect)]


def hei_bai_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever Hei Bai enters or attacks, you may sacrifice another creature or artifact.
    If you do, put two +1/+1 counters on Hei Bai."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 2},
            source=obj.id
        )]

    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 2},
            source=obj.id
        )]

    return [
        make_etb_trigger(obj, etb_effect),
        make_attack_trigger(obj, attack_effect)
    ]


def sandbender_scavengers_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you sacrifice another permanent, put a +1/+1 counter on this creature."""
    def sacrifice_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('cause') != 'sacrifice':
            return False
        if event.payload.get('object_id') == obj.id:
            return False
        sacrificed = state.objects.get(event.payload.get('object_id'))
        if not sacrificed:
            return False
        return sacrificed.controller == obj.controller

    def counter_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=sacrifice_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=counter_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=counter_effect,
    )]


def earth_village_ruffians_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, earthbend 2."""
    return [make_earthbend_death_trigger(obj, 2)]


def beifongs_bounty_hunters_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever a nonland creature you control dies, earthbend X, where X is that creature's power."""
    last_dying_power: dict[str, int] = {'value': 0}

    def creature_death_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_id = event.payload.get('object_id')
        dying_obj = state.objects.get(dying_id)
        if not dying_obj:
            return False
        if dying_obj.controller != obj.controller:
            return False
        if CardType.LAND in dying_obj.characteristics.types:
            return False
        if CardType.CREATURE not in dying_obj.characteristics.types:
            return False
        last_dying_power['value'] = dying_obj.characteristics.power or 0
        return True

    def x_dying_power(self_obj: GameObject, st: GameState) -> int:
        return last_dying_power['value']

    return [make_earthbend_death_trigger(
        obj,
        x_dying_power,
        on_creature_death_filter=creature_death_filter,
    )]


def guru_pathik_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast a Lesson, Saga, or Shrine spell, put a +1/+1 counter on another target creature you control."""
    def lesson_saga_shrine_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != source.controller:
            return False
        spell_subtypes = set(event.payload.get('subtypes', []))
        return "Lesson" in spell_subtypes or "Saga" in spell_subtypes or "Shrine" in spell_subtypes

    def counter_effect(event: Event, state: GameState) -> list[Event]:
        creatures = [o for o in state.objects.values()
                     if o.controller == obj.controller
                     and o.id != obj.id
                     and o.zone == ZoneType.BATTLEFIELD
                     and CardType.CREATURE in o.characteristics.types]
        if creatures:
            return [Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': creatures[0].id, 'counter_type': '+1/+1', 'amount': 1},
                source=obj.id
            )]
        return []

    return [make_spell_cast_trigger(obj, counter_effect, filter_fn=lesson_saga_shrine_filter)]


def sun_warriors_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending X, where X is the number of creatures you control."""
    def x_creature_count(self_obj: GameObject, st: GameState) -> int:
        return sum(1 for o in st.objects.values()
                   if o.controller == self_obj.controller
                   and o.zone == ZoneType.BATTLEFIELD
                   and CardType.CREATURE in o.characteristics.types)
    return [make_firebend_attack_trigger(obj, x_creature_count)]


def fire_lord_zuko_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending X, where X is Fire Lord Zuko's power.
    Whenever you cast a spell from exile and whenever a permanent you control enters from exile,
    put a +1/+1 counter on each creature you control."""
    # Simplified - triggers on any ETB (engine gap: 'from exile' detection)
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                o.zone == ZoneType.BATTLEFIELD and
                CardType.CREATURE in o.characteristics.types):
                events.append(Event(
                    type=EventType.COUNTER_ADDED,
                    payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 1},
                    source=obj.id
                ))
        return events

    def x_self_power(self_obj: GameObject, st: GameState) -> int:
        return self_obj.characteristics.power or 0

    return [
        make_firebend_attack_trigger(obj, x_self_power),
        make_etb_trigger(obj, etb_effect),
    ]


def katara_the_fearless_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """If a triggered ability of an Ally you control triggers, that ability triggers an additional time."""
    # Complex - would need special handling in the event system
    return []


def invasion_tactics_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever one or more Allies you control deal combat damage to a player, draw a card."""
    # Simplified - triggers on any combat damage by an Ally
    def damage_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.DAMAGE:
            return False
        if not event.payload.get('is_combat', False):
            return False
        source_id = event.payload.get('source')
        source_obj = state.objects.get(source_id)
        if not source_obj:
            return False
        if source_obj.controller != obj.controller:
            return False
        return "Ally" in source_obj.characteristics.subtypes

    def draw_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=damage_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=draw_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=draw_effect,
    )]


def toph_hardheaded_teacher_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast a spell, earthbend 1. (Lesson bonus +1/+1 is engine gap.)"""
    return [make_earthbend_spell_cast_trigger(obj, 1)]


def toph_first_metalbender_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At the beginning of your end step, earthbend 2."""
    return [make_earthbend_end_step_trigger(obj, 2)]


# =============================================================================
# NEWLY ADDED SETUP FUNCTIONS (avatar_tla missing-briefing batch)
# =============================================================================

# --- WHITE ---

def aang_the_last_airbender_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Flying. ETB airbend up to one other target nonland permanent.
    Lesson cast -> lifelink EOT."""

    def lesson_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != source.controller:
            return False
        return "Lesson" in set(event.payload.get('subtypes', []))

    def lifelink_effect(event: Event, state: GameState) -> list[Event]:
        # GRANT_KEYWORD with duration='end_of_turn' is supported by the engine
        # (handled in src/engine/pipeline/handlers/pt.py::_handle_grant_keyword).
        return [Event(
            type=EventType.GRANT_KEYWORD,
            payload={'object_id': obj.id, 'keyword': 'lifelink', 'duration': 'end_of_turn'},
            source=obj.id
        )]

    return [
        make_airbend_etb_trigger(
            obj,
            prompt="Airbend up to one other target nonland permanent",
        ),
        make_spell_cast_trigger(obj, lifelink_effect, filter_fn=lesson_filter),
    ]


def _left_battlefield(event: Event, state: GameState, obj: GameObject) -> bool:
    """Whether ``event`` took ``obj`` off the battlefield: a zone change from
    it, or a destroy or sacrifice (which move the card with no zone change)."""
    if event.payload.get('object_id') != obj.id:
        return False
    if event.type == EventType.ZONE_CHANGE:
        return event.payload.get('from_zone_type') == ZoneType.BATTLEFIELD
    return event.type in (EventType.OBJECT_DESTROYED, EventType.SACRIFICE) and obj.zone != ZoneType.BATTLEFIELD


def _exile_until_this_leaves(obj: GameObject, prompt: str, legal: Callable[[GameObject, GameState], bool],
                             *, optional: bool) -> list[Interceptor]:
    """"When this enters, exile [up to one] target <legal> until this leaves
    the battlefield": the enters trigger exiles the chosen permanent and the
    leaves trigger returns it under its owner's control."""
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    def exile_chosen(choice, selected, st: GameState) -> list[Event]:
        target = st.objects.get(selected[0]) if selected else None
        if target is None or target.zone != ZoneType.BATTLEFIELD or obj.zone != ZoneType.BATTLEFIELD:
            return []
        obj.state.exiled_with_source = [target.id]
        return [Event(type=EventType.ZONE_CHANGE,
                      payload={'object_id': target.id, 'from_zone_type': ZoneType.BATTLEFIELD,
                               'to_zone_type': ZoneType.EXILE},
                      source=obj.id)]

    def enters(event: Event, st: GameState) -> list[Event]:
        options = [o for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD and o.id != obj.id and legal(o, st)]
        if not options:
            return []
        theirs = [o for o in options if o.controller != obj.controller]
        best = max(theirs, key=lambda o: _mana_value(o)) if theirs else None
        return create_choice_and_resolve(
            st, choice_type="target", player_id=obj.controller, prompt=prompt,
            options=[{"id": o.id, "label": o.name, "name": o.name} for o in options],
            source_id=obj.id, min_choices=0 if optional else 1, max_choices=1,
            handler=exile_chosen, heuristic_pick=[best.id] if best else ([] if optional else [options[0].id]),
        )

    def leaves(event: Event, st: GameState) -> list[Event]:
        held, obj.state.exiled_with_source = list(obj.state.exiled_with_source), []
        events = []
        for oid in held:
            card = st.objects.get(oid)
            if card is not None and card.zone == ZoneType.EXILE:
                card.controller = card.owner
                events.append(Event(type=EventType.ZONE_CHANGE,
                                    payload={'object_id': oid, 'from_zone_type': ZoneType.EXILE,
                                             'to_zone_type': ZoneType.BATTLEFIELD},
                                    source=obj.id))
        return events

    return [make_etb_trigger(obj, enters), make_leaves_battlefield_trigger(obj, leaves, _left_battlefield)]


def _mana_value(obj: GameObject) -> int:
    total = 0
    for symbol in re.findall(r"\{([^}]+)\}", obj.characteristics.mana_cost or ""):
        total += int(symbol) if symbol.isdigit() else (0 if symbol == "X" else 1)
    return total


def aangs_iceberg_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: exile up to one other nonland permanent until this leaves.
    Waterbend {3}: sacrifice this; if you do, scry 2."""
    from src.engine.bending import make_waterbend_activated_ability

    def sacrifice_and_scry(o: GameObject, st: GameState, targets) -> list[Event]:
        if o.zone != ZoneType.BATTLEFIELD:
            return []
        return [Event(type=EventType.SACRIFICE, payload={'object_id': o.id, 'player': o.controller}, source=o.id),
                Event(type=EventType.SCRY, payload={'player': o.controller, 'amount': 2}, source=o.id)]

    make_waterbend_activated_ability(
        obj, waterbend_cost="{3}", effect_fn=sacrifice_and_scry,
        description="Waterbend {3}: Sacrifice this enchantment. If you do, scry 2.",
    )
    return _exile_until_this_leaves(
        obj, "Aang's Iceberg: exile up to one other target nonland permanent",
        lambda o, st: CardType.LAND not in o.characteristics.types, optional=True,
    )


def airbender_ascension_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB airbend. Quest counters on creature ETB. EOT exile/return at 4 counters."""
    def creature_target_filter(target: GameObject, st: GameState) -> bool:
        return (
            target.id != obj.id
            and target.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in target.characteristics.types
        )

    def creature_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == source.controller and
                CardType.CREATURE in entering_obj.characteristics.types)

    def quest_counter_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': 'quest', 'amount': 1},
            source=obj.id
        )]

    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: condition + targeted blink (exile then return)
        return []

    return [
        make_airbend_etb_trigger(
            obj,
            target_filter=creature_target_filter,
            prompt="Airbend up to one target creature",
        ),
        make_etb_trigger(obj, quest_counter_effect, creature_etb_filter),
        make_end_step_trigger(obj, end_step_effect),
    ]


def appa_loyal_sky_bison_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Flying. ETB or attack, choose one: target creature gains flying EOT,
    or airbend another target nonland permanent you control.

    We model the airbend half as the default; modal choice is engine gap.
    """
    def own_nonland_filter(target: GameObject, st: GameState) -> bool:
        return (
            target.id != obj.id
            and target.zone == ZoneType.BATTLEFIELD
            and target.controller == obj.controller
            and CardType.LAND not in target.characteristics.types
        )

    return [
        make_airbend_etb_trigger(
            obj,
            target_filter=own_nonland_filter,
            prompt="Airbend another target nonland permanent you control",
        ),
        make_airbend_attack_trigger(
            obj,
            target_filter=own_nonland_filter,
            prompt="Airbend another target nonland permanent you control",
        ),
    ]


def appa_steadfast_guardian_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB airbend any number of own nonland permanents.
    Cast spell from exile -> Ally token."""
    def own_nonland_filter(target: GameObject, st: GameState) -> bool:
        return (
            target.id != obj.id
            and target.zone == ZoneType.BATTLEFIELD
            and target.controller == obj.controller
            and CardType.LAND not in target.characteristics.types
        )

    def cast_from_exile_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != source.controller:
            return False
        # engine gap: distinguishing "from exile" vs other zones
        return event.payload.get('from_zone') == ZoneType.EXILE

    def token_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ally Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Ally'],
                'colors': [Color.WHITE],
            },
            source=obj.id
        )]

    return [
        make_airbend_etb_trigger(
            obj,
            target_filter=own_nonland_filter,
            min_targets=0,
            max_targets=99,
            prompt="Airbend any number of other nonland permanents you control",
        ),
        make_spell_cast_trigger(obj, token_effect, filter_fn=cast_from_exile_filter),
    ]


def compassionate_healer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature becomes tapped, gain 1 life and scry 1."""
    def tap_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.LIFE_CHANGE,
                  payload={'player': obj.controller, 'amount': 1},
                  source=obj.id),
            Event(type=EventType.SCRY,
                  payload={'player': obj.controller, 'amount': 1},
                  source=obj.id),
        ]
    return [make_tap_trigger(obj, tap_effect)]


def earth_kingdom_jailer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB exile up to one target opponent permanent (artifact/creature/enchantment) with MV>=3.
    (engine gap: 'until this leaves' temporary-exile reversal)."""
    def _mana_value(o: GameObject) -> int:
        cost = o.characteristics.mana_cost or ''
        # Treat each mana symbol or generic digit as 1 mana value (rough heuristic)
        mv = 0
        i = 0
        while i < len(cost):
            ch = cost[i]
            if ch == '{':
                end = cost.find('}', i)
                if end == -1:
                    break
                inner = cost[i + 1:end]
                if inner.isdigit():
                    mv += int(inner)
                else:
                    mv += 1
                i = end + 1
            else:
                i += 1
        return mv

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        legal = []
        for o in state.objects.values():
            if o.zone != ZoneType.BATTLEFIELD:
                continue
            if o.controller == obj.controller:
                continue
            types = o.characteristics.types
            if not (CardType.ARTIFACT in types or CardType.CREATURE in types or
                    CardType.ENCHANTMENT in types):
                continue
            if _mana_value(o) < 3:
                continue
            legal.append(o.id)
        if not legal:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=legal,
            prompt="Exile up to one target opponent permanent (mana value 3+)",
            min_targets=0,
            max_targets=1,
            callback_data={'effect': 'exile', 'source_id': obj.id},
        )
        # engine gap: temporary exile until this creature leaves
        return []
    return [make_etb_trigger(obj, etb_effect)]


def earth_kingdom_protectors_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Sacrifice this creature: Another target Ally you control gains indestructible until end of turn."""
    from src.cards.interceptor_helpers import make_activated_ability as _mak
    def grant_indestr(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        if target_id == o.id:
            return []
        target = st.objects.get(target_id) if target_id else None
        if not target or 'Ally' not in (target.characteristics.subtypes or set()):
            return []
        return [Event(
            type=EventType.GRANT_KEYWORD,
            payload={'object_id': target_id, 'keyword': 'indestructible',
                     'duration': 'end_of_turn'},
            source=o.id, controller=o.controller,
        )]
    _mak(obj, cost="Sacrifice this creature", effect_fn=grant_indestr,
         description="Another target Ally gains indestructible until end of turn",
         targets_required=1, target_kind="ally_you_control")
    return []


def glider_staff_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Equipment ETB airbend up to one target creature.
    Equipped +1/+1 and flying via equipment system (engine gap)."""
    def creature_target_filter(target: GameObject, st: GameState) -> bool:
        return (
            target.id != obj.id
            and target.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in target.characteristics.types
        )
    return [make_airbend_etb_trigger(
        obj,
        target_filter=creature_target_filter,
        prompt="Airbend up to one target creature",
    )]


def hakoda_selfless_commander_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vigilance (keyword on stat-line). Sacrifice Hakoda: Creatures you
    control get +0/+5 and gain indestructible until end of turn.

    Skipped (engine gap): the two top-of-library abilities (look at top of
    library + cast Ally spells from top) need ``zone_visibility`` and
    cast-from-library hooks the engine doesn't expose yet.
    """
    def _sac_effect(o: GameObject, st: GameState, targets) -> list[Event]:
        events: list[Event] = []
        for other in st.objects.values():
            if other.zone != ZoneType.BATTLEFIELD or other.controller != o.controller:
                continue
            if CardType.CREATURE not in other.characteristics.types:
                continue
            events.append(Event(
                type=EventType.PT_MODIFICATION,
                payload={'object_id': other.id, 'power_mod': 0, 'toughness_mod': 5,
                         'duration': 'end_of_turn'},
                source=o.id, controller=o.controller,
            ))
            events.append(Event(
                type=EventType.GRANT_KEYWORD,
                payload={'object_id': other.id, 'keyword': 'indestructible',
                         'duration': 'end_of_turn'},
                source=o.id, controller=o.controller,
            ))
        return events
    make_activated_ability(
        obj, cost="Sacrifice this creature", effect_fn=_sac_effect,
        description="Creatures you control get +0/+5 and gain indestructible until end of turn",
    )
    return []


def master_piandao_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever Master Piandao attacks, look at top 4, may reveal Ally/Equipment/Lesson."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: filtered tutor-from-top
        return [Event(
            type=EventType.LOOK_AT_TOP,
            payload={'player': obj.controller, 'amount': 4},
            source=obj.id
        )]
    return [make_attack_trigger(obj, attack_effect)]


def momo_friendly_flier_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """First non-Lemur flying creature each turn costs {1} less (engine gap).
    Whenever another flying creature you control enters, +1/+1 EOT."""
    def other_flying_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        if entering_obj.controller != source.controller:
            return False
        if CardType.CREATURE not in entering_obj.characteristics.types:
            return False
        return has_ability(entering_obj, 'flying', state)

    def pump_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={'object_id': obj.id, 'power_mod': 1, 'toughness_mod': 1, 'duration': 'end_of_turn'},
            source=obj.id
        )]

    # engine gap: per-turn cost reduction for first non-Lemur flying spell
    return [make_etb_trigger(obj, pump_effect, other_flying_etb_filter)]


def momo_playful_pet_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Momo leaves, modal: Food token, +1/+1 counter, or scry 2 (engine gap modal)."""
    def leave_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: leaves-the-battlefield modal choice
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    return [make_death_trigger(obj, leave_effect)]


def path_to_redemption_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: enchanted creature can't attack/block (engine gap restriction).
    {5}, Sacrifice this Aura: Exile enchanted creature, create a 1/1 white Ally token."""
    def exile_and_token(o: GameObject, st: GameState, targets) -> list[Event]:
        events: list[Event] = []
        attached_id = getattr(o.state, 'attached_to', None)
        if attached_id and attached_id in st.objects:
            events.append(Event(
                type=EventType.EXILE,
                payload={'object_id': attached_id},
                source=o.id, controller=o.controller,
            ))
        events.append(Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ally',
                'controller': o.controller,
                'owner': o.controller,
                'to_zone_type': ZoneType.BATTLEFIELD,
                'types': {CardType.CREATURE},
                'subtypes': {'Ally'},
                'colors': {Color.WHITE},
                'power': 1,
                'toughness': 1,
                'abilities': [],
                'is_token': True,
            },
            source=o.id, controller=o.controller,
        ))
        return events

    make_activated_ability(
        obj,
        cost="{5}, Sacrifice this Aura",
        effect_fn=exile_and_token,
        description="Exile enchanted creature; create a 1/1 white Ally token",
        own_turn_only=True,
    )
    # engine gap: aura attack/block restriction
    return []


def rabaroo_troop_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Landfall - flying EOT and gain 1 life when a land you control enters."""
    def land_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        if entering_obj.controller != source.controller:
            return False
        return CardType.LAND in entering_obj.characteristics.types

    def landfall_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.GRANT_KEYWORD,
                  payload={'object_id': obj.id, 'keyword': 'flying', 'duration': 'end_of_turn'},
                  source=obj.id),
            Event(type=EventType.LIFE_CHANGE,
                  payload={'player': obj.controller, 'amount': 1},
                  source=obj.id),
        ]

    return [make_etb_trigger(obj, landfall_effect, land_etb_filter)]


def team_avatar_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever a creature you control attacks alone, it gets +X/+X UEOT (X = creatures you control).
    {2}{W}, Discard this card: damage activated ability (engine gap)."""
    def attacks_alone_filter(event: Event, st: GameState) -> bool:
        if event.type != EventType.COMBAT_DECLARED:
            return False
        if event.payload.get('attacking_player') != obj.controller:
            return False
        attackers = list(event.payload.get('attackers') or [])
        if len(attackers) != 1:
            return False
        attacker_id = attackers[0]
        attacker = st.objects.get(attacker_id)
        if not attacker or attacker.controller != obj.controller:
            return False
        return True

    def pump_lone_attacker(event: Event, st: GameState) -> list[Event]:
        attackers = list(event.payload.get('attackers') or [])
        if len(attackers) != 1:
            return []
        attacker_id = attackers[0]
        x = sum(1 for o in st.objects.values()
                if o.controller == obj.controller
                and o.zone == ZoneType.BATTLEFIELD
                and CardType.CREATURE in o.characteristics.types)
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
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=attacks_alone_filter,
        handler=lambda e, s: InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=pump_lone_attacker(e, s),
        ),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=pump_lone_attacker,
    )]
    # engine gap: activated discard ability {2}{W}, Discard ~: damage = creatures you control


def vengeful_villagers_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this attacks, choose target creature opp controls. Tap, may sac for stun counter."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        legal = [
            o.id for o in state.objects.values()
            if o.zone == ZoneType.BATTLEFIELD
            and o.controller != obj.controller
            and CardType.CREATURE in o.characteristics.types
        ]
        if not legal:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=legal,
            prompt="Tap target creature an opponent controls (then may sac for stun counter)",
            min_targets=1,
            max_targets=1,
            callback_data={'effect': 'tap_then_optional_stun', 'source_id': obj.id},
        )
        # engine gap: optional artifact/creature sacrifice that adds stun counter on chosen target
        return []
    return [make_attack_trigger(obj, attack_effect)]


def water_tribe_captain_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{5}: Creatures you control get +1/+1 until end of turn."""
    def anthem_effect(o: GameObject, st: GameState, targets) -> list[Event]:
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

    make_activated_ability(
        obj, cost="{5}", effect_fn=anthem_effect,
        description="Creatures you control get +1/+1 until end of turn",
    )
    return []


def water_tribe_rallier_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Waterbend {5}: Look at top 4, may reveal a creature card with power 3
    or less and put it into your hand. Put the rest on bottom in a random
    order. Wired as a SEARCH_LIBRARY-style top-deck-look event; the
    reveal/take-into-hand resolution is the engine gap (handler matches
    the broader 'look at top N' family already present in the pipeline).
    """
    from src.engine.bending import make_waterbend_activated_ability

    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        # Emit a SEARCH_LIBRARY-like top-look so the existing library/scry
        # machinery can offer the reveal-and-hand choice. The handler that
        # consumes the 'top_n_creature_power_lte' filter is the engine
        # gap; the cost + marker still fire correctly for trackers.
        return [Event(
            type=EventType.SEARCH_LIBRARY,
            payload={
                'player': o.controller,
                'card_type': 'creature',
                'destination': 'hand',
                'scope': 'top_n',
                'top_n': 4,
                'power_lte': 3,
                'rest_to': 'bottom_random',
                'reveal': True,
                'optional_take': True,
            },
            source=o.id, controller=o.controller,
        )]

    make_waterbend_activated_ability(
        obj,
        waterbend_cost="{5}",
        effect_fn=_effect,
        description="Waterbend {5}: Look at top 4; may reveal a creature with power 3 or less and put it into your hand. Bottom the rest in random order.",
    )
    return []


# --- BLUE ---

def firsttime_flyer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """+1/+1 as long as there's a Lesson card in your graveyard."""
    def lesson_in_gy(target: GameObject, state: GameState) -> bool:
        if target.id != obj.id:
            return False
        controller = obj.controller
        for o in state.objects.values():
            if o.owner == controller and o.zone == ZoneType.GRAVEYARD and \
                    "Lesson" in o.characteristics.subtypes:
                return True
        return False

    return make_static_pt_boost(obj, 1, 1, lesson_in_gy)


def flexible_waterbender_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Waterbend {3}: this creature has base power and toughness 5/2 until
    end of turn. Engine gap: true 'base PT swap' overriding other +1/+1
    counters isn't expressed yet — approximated as a PT_MODIFICATION delta
    from the printed 2/5 to 5/2 (i.e. +3/-3) for EOT. Counter/anthem
    stacking will diverge from the printed rule in edge cases."""
    from src.engine.bending import make_waterbend_activated_ability

    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        base_p = o.characteristics.power or 0
        base_t = o.characteristics.toughness or 0
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={
                'object_id': o.id,
                'power_mod': 5 - base_p,
                'toughness_mod': 2 - base_t,
                'duration': 'end_of_turn',
            },
            source=o.id, controller=o.controller,
        )]

    make_waterbend_activated_ability(
        obj,
        waterbend_cost="{3}",
        effect_fn=_effect,
        description="Waterbend {3}: This creature has base power and toughness 5/2 until end of turn.",
    )
    return []


def geyser_leaper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Waterbend {4}: Draw a card, then discard a card."""
    from src.engine.bending import make_waterbend_activated_ability

    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return [
            Event(type=EventType.DRAW,
                  payload={'player': o.controller, 'count': 1},
                  source=o.id, controller=o.controller),
            Event(type=EventType.DISCARD_CHOICE,
                  payload={'player': o.controller, 'count': 1},
                  source=o.id, controller=o.controller),
        ]

    make_waterbend_activated_ability(
        obj,
        waterbend_cost="{4}",
        effect_fn=_effect,
        description="Waterbend {4}: Draw a card, then discard a card.",
    )
    return []


def giant_koi_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Waterbend {3}: This creature can't be blocked this turn.

    Islandcycling {2} is wired separately via ``setup_in_hand`` on the
    card object (see ``_make_typecycling_setup``).
    """
    from src.engine.bending import make_waterbend_activated_ability

    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(
            type=EventType.GRANT_UNBLOCKABLE,
            payload={'object_id': o.id, 'duration': 'end_of_turn'},
            source=o.id, controller=o.controller,
        )]

    make_waterbend_activated_ability(
        obj,
        waterbend_cost="{3}",
        effect_fn=_effect,
        description="Waterbend {3}: This creature can't be blocked this turn.",
    )
    return []


def grangran_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever Gran-Gran becomes tapped, draw then discard.
    Noncreature spells cost {1} less while 3+ Lessons are in your graveyard."""
    def tap_effect(event: Event, state: GameState) -> list[Event]:
        # A DISCARD with an amount and no card discards nothing: the card is chosen.
        state._game.emit(Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id))
        return _discard_a_card(obj.controller, state, obj.id, "Gran-Gran: discard a card")
    def three_lessons(card: GameObject, player_id: str, st: GameState) -> bool:
        return (player_id == obj.controller and CardType.CREATURE not in card.characteristics.types
                and _tla_count_lessons_in_graveyard(st, obj.controller) >= 3)

    return [make_tap_trigger(obj, tap_effect), make_cost_reduction(obj, applies_to=three_lessons, amount=1)]


def honest_work_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: ETB tap and remove counters; enchanted creature becomes 1/1 Citizen with {T}: Add {C}."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: aura attachment, removing all counters, type/PT/ability rewrite
        return []
    return [make_etb_trigger(obj, etb_effect)]


def invasion_submersible_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB return up to one other nonland permanent to hand.
    Plus Exhaust — Waterbend {3}: become a 3/3 artifact creature with three
    +1/+1 counters until end of turn. The Waterbend tap-discount portion is
    not yet wired (engine doesn't expose Waterbend as an activation prefix
    yet); animation cost is registered as a plain {3} for now."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        legal = [
            o.id for o in state.objects.values()
            if o.zone == ZoneType.BATTLEFIELD
            and o.id != obj.id
            and CardType.LAND not in o.characteristics.types
        ]
        if not legal:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=legal,
            prompt="Return up to one other target nonland permanent to its owner's hand",
            min_targets=0,
            max_targets=1,
            callback_data={'effect': 'bounce', 'source_id': obj.id},
        )
        return []

    make_animate_via_exhaust(
        obj, cost="{3}", power=3, toughness=3, plus_one_counters=3,
        description="Waterbend {3}: This Vehicle becomes a 3/3 artifact creature with three +1/+1 counters until end of turn.",
    )
    return [make_etb_trigger(obj, etb_effect)]


def katara_bending_prodigy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """End step: if Katara is tapped, +1/+1 counter on her.
    Waterbend {6}: Draw a card."""
    from src.engine.bending import make_waterbend_activated_ability

    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        if obj.state.tapped:
            return [Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
                source=obj.id
            )]
        return []

    def _waterbend_draw(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': o.controller, 'count': 1},
            source=o.id, controller=o.controller,
        )]

    make_waterbend_activated_ability(
        obj,
        waterbend_cost="{6}",
        effect_fn=_waterbend_draw,
        description="Waterbend {6}: Draw a card.",
    )
    return [make_end_step_trigger(obj, end_step_effect)]


def master_pakku_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Prowess (engine handles via keyword).
    Whenever Master Pakku becomes tapped, target player mills X (X = Lessons in GY)."""
    def tap_effect(event: Event, state: GameState) -> list[Event]:
        lesson_count = sum(
            1 for o in state.objects.values()
            if o.owner == obj.controller and o.zone == ZoneType.GRAVEYARD
            and "Lesson" in o.characteristics.subtypes
        )
        if lesson_count <= 0:
            return []
        opponents = [p for p in state.players.keys() if p != obj.controller]
        if not opponents:
            return []
        return [Event(
            type=EventType.MILL,
            payload={'player': opponents[0], 'amount': lesson_count},
            source=obj.id
        )]
    return [make_tap_trigger(obj, tap_effect)]


def north_pole_patrol_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}: Untap another target permanent you control.
    Waterbend {3}, {T}: Tap target creature an opponent controls."""
    from src.engine.bending import make_waterbend_activated_ability

    def untap_effect(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        return [Event(
            type=EventType.UNTAP,
            payload={'object_id': target_id},
            source=o.id, controller=o.controller,
        )]

    make_activated_ability(
        obj, cost="{T}", effect_fn=untap_effect,
        description="Untap another target permanent you control",
        targets_required=1, target_kind="permanent_other_yours",
    )

    def tap_opponent_creature(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        return [Event(
            type=EventType.TAP,
            payload={'object_id': target_id},
            source=o.id, controller=o.controller,
        )]

    # Waterbend includes a {T} cost — express it as part of the cost string so
    # the activator must also tap the source. The bending helper handles the
    # marker; the {T} portion is parsed by register_activated_ability.
    make_waterbend_activated_ability(
        obj,
        waterbend_cost="{3}, {T}",
        effect_fn=tap_opponent_creature,
        description="Waterbend {3}, {T}: Tap target creature an opponent controls.",
        targets_required=1,
        target_kind="creature_opponent",
    )
    return []


def otterpenguin_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you draw your second card each turn, +1/+2 EOT and unblockable.

    Engine gap: temporary unblockable as a per-turn flag is approximated via
    GRANT_UNBLOCKABLE event; +1/+2 fires via PT_MODIFICATION.
    """
    def draw_filter(event: Event, st: GameState) -> bool:
        if event.type != EventType.DRAW:
            return False
        if event.payload.get('player') != obj.controller:
            return False
        drawn = st.turn_data.get(f"{obj.controller}_cards_drawn_this_turn", 0)
        return drawn >= 2 and not st.turn_data.get(f"{obj.id}_otter_fired", False)

    def pump_and_unblockable(event: Event, st: GameState) -> list[Event]:
        st.turn_data[f"{obj.id}_otter_fired"] = True
        return [
            Event(type=EventType.PT_MODIFICATION,
                  payload={'object_id': obj.id, 'power_mod': 1, 'toughness_mod': 2,
                           'duration': 'end_of_turn'},
                  source=obj.id, controller=obj.controller),
            Event(type=EventType.GRANT_UNBLOCKABLE,
                  payload={'object_id': obj.id, 'duration': 'end_of_turn'},
                  source=obj.id, controller=obj.controller),
        ]
    return [Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=draw_filter,
        handler=lambda e, s: InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=pump_and_unblockable(e, s),
        ),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=pump_and_unblockable,
    )]


def serpent_of_the_pass_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Self-cost: {1} less per noncreature, nonland card in your graveyard.

    Skipped clauses:
      * 'If there are three or more Lesson cards in your graveyard, you
        may cast this spell as though it had flash.' (Engine gap: alt-
        cast as-though-flash conditional permission.)
    """
    def amount_fn(card: GameObject, st: GameState) -> int:
        controller = obj.controller
        gy = st.zones.get(f'graveyard_{controller}')
        if not gy:
            return 0
        n = 0
        for oid in gy.objects:
            o = st.objects.get(oid)
            if not o:
                continue
            ts = o.characteristics.types
            if (CardType.CREATURE not in ts) and (CardType.LAND not in ts):
                n += 1
        return n

    return [make_cost_reduction(obj, applies_to=lambda c, p, s: True,
                                amount=amount_fn, self_only=True)]


def teo_spirited_glider_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever 1+ creatures with flying you control attack, loot. Discarding nonland -> +1/+1 counter."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: aggregate "creatures with flying attacked" detection + conditional pump on discard
        return [
            Event(type=EventType.DRAW,
                  payload={'player': obj.controller, 'amount': 1},
                  source=obj.id),
            Event(type=EventType.DISCARD,
                  payload={'player': obj.controller, 'amount': 1},
                  source=obj.id),
        ]
    return [make_attack_trigger(obj, attack_effect)]


def tigerseal_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vigilance. Upkeep: tap this. Whenever you draw 2nd card each turn, untap this."""
    def upkeep_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TAP,
            payload={'object_id': obj.id},
            source=obj.id
        )]
    # engine gap: "second card each turn" tracker for the untap trigger
    return [make_upkeep_trigger(obj, upkeep_effect)]


def ty_lee_chi_blocker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB tap up to one creature; doesn't untap during its controller's untap step (engine gap untap-skip)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        legal = [
            o.id for o in state.objects.values()
            if o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
        ]
        if not legal:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=legal,
            prompt="Tap up to one target creature",
            min_targets=0,
            max_targets=1,
            callback_data={'effect': 'tap', 'source_id': obj.id},
        )
        # engine gap: persistent "doesn't untap during its controller's untap step"
        return []
    return [make_etb_trigger(obj, etb_effect)]


def _ward_pay_mana(obj: GameObject, cost_text: str) -> Interceptor:
    """Ward with a mana cost: when this becomes the target of a spell or
    ability an opponent controls, that player pays the cost or it is
    countered. The engine's ward counters with no chance to pay, so the
    payment is asked here."""
    from src.engine.mana import ManaCost
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    cost = ManaCost.parse(cost_text)

    def targeted(event: Event, st: GameState) -> bool:
        return (event.type == EventType.TARGET_CHOSEN and obj.zone == ZoneType.BATTLEFIELD
                and event.payload.get('target_id') == obj.id
                and event.payload.get('controller') not in (None, obj.controller))

    def ward(event: Event, st: GameState) -> InterceptorResult:
        spell_id, payer = event.payload.get('spell_id'), event.payload.get('controller')
        counter = [Event(type=EventType.COUNTER, payload={'spell_id': spell_id, 'reason': 'ward'}, source=obj.id)]
        mana = st._game.mana_system
        if not mana.can_cast(payer, cost):
            return InterceptorResult(action=InterceptorAction.REACT, new_events=counter)

        def answered(choice, selected, s2: GameState) -> list[Event]:
            if selected and selected[0] is True and s2._game.mana_system.pay_cost(payer, cost):
                return []
            return counter

        events = create_choice_and_resolve(
            st, choice_type="shockland", player_id=payer,
            prompt=f"Ward: pay {cost_text}, or your spell or ability is countered?",
            options=[True, False], source_id=obj.id, handler=answered, heuristic_pick=[True],
        )
        return InterceptorResult(action=InterceptorAction.REACT, new_events=events)

    return Interceptor(id=new_id(), source=obj.id, controller=obj.controller, priority=InterceptorPriority.REACT,
                       filter=targeted, handler=ward, duration='while_on_battlefield')


def the_unagi_of_kyoshi_island_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Ward—Waterbend {4}: the targeting opponent pays {4} in mana or the
    spell or ability is countered (paying with tapped artifacts and creatures
    is waterbend's, which src/engine/bending.py does not offer).

    Plus: whenever an opponent draws their second card each turn, draw two.
    """
    ward_ic = _ward_pay_mana(obj, "{4}")

    def opp_second_draw_filter(event: Event, st: GameState) -> bool:
        # The card counts the opponent's draws itself: it read a turn_data key
        # nothing writes, so it never fired.
        if event.type != EventType.DRAW:
            return False
        drawer = event.payload.get('player')
        if not drawer or drawer == obj.controller or drawer not in st.players:
            return False
        seen_key = f"{obj.id}_unagi_draws_{drawer}"
        before = st.turn_data.get(seen_key, 0)
        st.turn_data[seen_key] = before + int(event.payload.get('amount', event.payload.get('count', 1)) or 1)
        fired_key = f"{obj.id}_unagi_fired_{drawer}"
        return before < 2 <= st.turn_data[seen_key] and not st.turn_data.get(fired_key)

    def unagi_react(event: Event, st: GameState) -> list[Event]:
        drawer = event.payload.get('player')
        st.turn_data[f"{obj.id}_unagi_fired_{drawer}"] = True
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id, controller=obj.controller,
        )]

    second_draw_ic = Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=opp_second_draw_filter,
        handler=lambda e, s: InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=unagi_react(e, s),
        ),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=unagi_react,
    )
    return [ward_ic, second_draw_ic]


def wan_shi_tong_librarian_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB X +1/+1 counters and draw X/2.
    Whenever opp searches their library, +1/+1 and draw a card (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: X-cost spell value not tracked
        return []
    return [make_etb_trigger(obj, etb_effect)]


def waterbender_ascension_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Combat damage to player by your creature -> quest counter; at 4+ draw a card.
    Waterbend {4}: target creature can't be blocked this turn."""
    from src.engine.bending import make_waterbend_activated_ability

    def grant_unblockable(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        return [Event(
            type=EventType.GRANT_UNBLOCKABLE,
            payload={'object_id': target_id, 'duration': 'end_of_turn'},
            source=o.id, controller=o.controller,
        )]

    make_waterbend_activated_ability(
        obj,
        waterbend_cost="{4}",
        effect_fn=grant_unblockable,
        description="Waterbend {4}: Target creature can't be blocked this turn.",
        targets_required=1,
        target_kind="creature",
    )

    def damage_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.DAMAGE:
            return False
        if not event.payload.get('is_combat', False):
            return False
        target = event.payload.get('target')
        if target not in state.players:
            return False
        source_id = event.payload.get('source')
        source_obj = state.objects.get(source_id)
        if not source_obj:
            return False
        return (source_obj.controller == obj.controller and
                CardType.CREATURE in source_obj.characteristics.types)

    def damage_effect(event: Event, state: GameState) -> list[Event]:
        events = [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': 'quest', 'amount': 1},
            source=obj.id
        )]
        # Threshold draw if four or more after this trigger
        current = obj.state.counters.get('quest', 0)
        if current + 1 >= 4:
            events.append(Event(
                type=EventType.DRAW,
                payload={'player': obj.controller, 'amount': 1},
                source=obj.id
            ))
        return events

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=damage_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=damage_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=damage_effect,
    )]


def waterbending_scroll_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{6}, {T}: Draw a card. Cost reduction by Islands is engine gap (uses base cost)."""
    make_draw_ability(obj, cost="{6}, {T}", count=1)
    # engine gap: dynamic Island-based cost reduction
    return []


def watery_grasp_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura — enchanted creature doesn't untap during its controller's
    untap step. Waterbend {5}: enchanted creature's owner shuffles it
    into their library.

    The "doesn't untap" piece is wired as a PREVENT-priority interceptor on
    UNTAP events whose target is the enchanted creature, returning
    ``InterceptorAction.PREVENT`` so the turn manager's untap step
    no-ops for that creature.

    Waterbend {5}: emits a SHUFFLE_INTO_LIBRARY event for the enchanted
    creature. The exact handler is the engine gap pending a generic
    'send permanent to its owner's library and shuffle' resolver — the
    cost + marker fire correctly.
    """
    from src.engine.bending import make_waterbend_activated_ability

    base = make_aura_setup()(obj, state)

    def _untap_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.UNTAP:
            return False
        attached_to = getattr(obj.state, 'attached_to', None)
        if not attached_to:
            return False
        return event.payload.get('object_id') == attached_to

    def _prevent(event: Event, state: GameState) -> InterceptorResult:
        return InterceptorResult(action=InterceptorAction.PREVENT)

    prevent_untap = Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.PREVENT,
        filter=_untap_filter,
        handler=_prevent,
        duration='while_on_battlefield',
    )

    def _shuffle_enchanted(o: GameObject, st: GameState, targets) -> list[Event]:
        attached_to = getattr(o.state, 'attached_to', None)
        if not attached_to:
            return []
        # engine gap: a generic 'shuffle permanent into owner's library' handler;
        # we emit ZONE_CHANGE -> LIBRARY plus an explicit SHUFFLE so the
        # existing library/shuffle plumbing fires for any handler that
        # consumes either signal.
        events: list[Event] = []
        tgt = st.objects.get(attached_to)
        if tgt is not None:
            events.append(Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    'object_id': attached_to,
                    'from_zone_type': ZoneType.BATTLEFIELD,
                    'to_zone_type': ZoneType.LIBRARY,
                    'owner': tgt.owner,
                    'reason': 'watery_grasp_waterbend',
                },
                source=o.id, controller=o.controller,
            ))
            if hasattr(EventType, 'SHUFFLE'):
                events.append(Event(
                    type=EventType.SHUFFLE,
                    payload={'player': tgt.owner},
                    source=o.id, controller=o.controller,
                ))
        return events

    make_waterbend_activated_ability(
        obj,
        waterbend_cost="{5}",
        effect_fn=_shuffle_enchanted,
        description="Waterbend {5}: Enchanted creature's owner shuffles it into their library.",
    )
    return base + [prevent_untap]


def yue_the_moon_spirit_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Waterbend {5}, {T}: You may cast a noncreature spell from your hand
    without paying its mana cost.

    Engine gap: the "cast free from hand" cost-replacement isn't wired as
    an activated-ability effect — we register the activation cost so the
    timing/marker still fire, and emit a CAST_FREE_OFFER event that the
    free-cast handler can later consume. Until then the effect is a no-op
    beyond the cost + marker.
    """
    from src.engine.bending import make_waterbend_activated_ability

    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        # engine gap: open a "cast a noncreature spell from hand free" choice
        return [Event(
            type=EventType.CAST_FREE_OFFER,
            payload={
                'player': o.controller,
                'source_id': o.id,
                'filter': 'noncreature_in_hand',
                'optional': True,
            },
            source=o.id, controller=o.controller,
        )] if hasattr(EventType, 'CAST_FREE_OFFER') else []

    make_waterbend_activated_ability(
        obj,
        waterbend_cost="{5}, {T}",
        effect_fn=_effect,
        description="Waterbend {5}, {T}: You may cast a noncreature spell from your hand without paying its mana cost.",
    )
    return []


# --- BLACK ---

def beetleheaded_merchants_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this attacks, may sac another creature/artifact -> draw + +1/+1 counter."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OPTIONAL_SACRIFICE_FOR_EFFECT,
            payload={
                'player': obj.controller,
                'filter': 'creature_or_artifact_other',
                'effect': 'draw_and_counter',
                'count': 1,
                'counter_target_id': obj.id,
                'counter_type': '+1/+1',
                'counter_amount': 1,
            },
            source=obj.id,
        )]
    return [make_attack_trigger(obj, attack_effect)]


def boiling_rock_rioter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 1. Tap Ally: exile (engine gap activated).
    Whenever this attacks, may cast Ally exiled with this (engine gap)."""
    # engine gap: cast-from-exile, activated abilities
    return [make_firebend_attack_trigger(obj, 1)]


def the_fire_nation_drill_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB may tap; when you do, destroy creature with power 4 or less (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: "may tap, when you do" reflexive trigger
        return []
    return [make_etb_trigger(obj, etb_effect)]


def fire_nation_engineer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Raid - end step, if attacked this turn, +1/+1 counter on another creature/Vehicle."""
    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        if not state.turn_data.get(f"{obj.controller}_attacked_this_turn"):
            return []
        # Pick another creature/Vehicle you control
        candidates = [
            o for o in state.objects.values()
            if o.controller == obj.controller and o.id != obj.id
            and o.zone == ZoneType.BATTLEFIELD
            and (CardType.CREATURE in o.characteristics.types
                 or "Vehicle" in o.characteristics.subtypes)
        ]
        if not candidates:
            return []
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': candidates[0].id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]
    return [make_end_step_trigger(obj, end_step_effect)]


def fire_navy_trebuchet_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you attack, create a 2/1 colorless Construct flying token, tapped/attacking; sac at next end step."""
    def attack_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ATTACK_DECLARED:
            return False
        attacker_id = event.payload.get('attacker_id')
        attacker = state.objects.get(attacker_id)
        if not attacker:
            return False
        return attacker.controller == obj.controller

    def token_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: delayed sacrifice at next end step
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ballistic Boulder',
                'controller': obj.controller,
                'power': 2,
                'toughness': 1,
                'types': [CardType.ARTIFACT, CardType.CREATURE],
                'subtypes': ['Construct'],
                'colors': [],
                'keywords': ['flying'],
                'tapped': True,
                'attacking': True,
            },
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=attack_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=token_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=token_effect,
    )]


def foggy_swamp_hunters_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """As long as you've drawn 2+ cards this turn, has lifelink and menace."""
    def drew_two_cards(target: GameObject, state: GameState) -> bool:
        if target.id != obj.id:
            return False
        return state.turn_data.get(f"{obj.controller}_cards_drawn_this_turn", 0) >= 2

    return [make_keyword_grant(obj, ['lifelink', 'menace'], drew_two_cards)]


def hogmonkey_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Beg of combat: target creature with +1/+1 counter gains menace EOT.
    Exhaust — {5}: Put two +1/+1 counters on this creature."""
    def combat_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        if event.payload.get('phase') not in ('combat', 'beginning_of_combat'):
            return False
        return state.active_player == obj.controller

    def menace_effect(event: Event, state: GameState) -> list[Event]:
        candidates = [
            o for o in state.objects.values()
            if o.controller == obj.controller and o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and o.state.counters.get('+1/+1', 0) > 0
        ]
        if not candidates:
            return []
        return [Event(
            type=EventType.GRANT_KEYWORD,
            payload={'object_id': candidates[0].id, 'keyword': 'menace', 'duration': 'end_of_turn'},
            source=obj.id
        )]

    def _h_effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 2},
            source=o.id, controller=o.controller,
        )]
    make_exhaust_ability(
        obj, cost="{5}", effect_fn=_h_effect,
        description="{5}: Put two +1/+1 counters on this creature.",
    )

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=combat_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=menace_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=menace_effect,
    )]


def koh_the_face_stealer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB exile up to one other creature. When another nontoken creature dies, may exile it.
    (engine gap: pay 1 life to copy abilities of an exiled card)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        legal = [
            o.id for o in state.objects.values()
            if o.zone == ZoneType.BATTLEFIELD
            and o.id != obj.id
            and CardType.CREATURE in o.characteristics.types
        ]
        if not legal:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=legal,
            prompt="Exile up to one other target creature",
            min_targets=0,
            max_targets=1,
            callback_data={'effect': 'exile', 'source_id': obj.id},
        )
        return []

    def creature_death_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_id = event.payload.get('object_id')
        dying = state.objects.get(dying_id)
        if not dying:
            return False
        if dying.id == obj.id:
            return False
        if dying.state.is_token:
            return False
        return CardType.CREATURE in dying.characteristics.types

    def exile_effect(event: Event, state: GameState) -> list[Event]:
        dying_id = event.payload.get('object_id')
        if not dying_id:
            return []
        # "You may" — issue the exile event; the harness/replacement layer can opt-in.
        return [Event(
            type=EventType.EXILE,
            payload={'object_id': dying_id, 'from_graveyard': True, 'optional': True,
                     'tracked_by': obj.id},
            source=obj.id,
        )]

    return [
        make_etb_trigger(obj, etb_effect),
        Interceptor(
            id=new_id(),
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.REACT,
            filter=creature_death_filter,
            handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=exile_effect(e, s)),
            duration='while_on_battlefield',
            is_triggered_ability=True,
            effect_fn=exile_effect,
        ),
    ]


def lo_and_li_twin_tutors_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB tutor for Lesson/Noble. Lifelink to Noble/Lesson controlled."""
    def lesson_or_noble_card(card_obj, st):
        subs = card_obj.characteristics.subtypes or set()
        if "Lesson" in subs:
            return True
        if "Noble" in subs and CardType.CREATURE in card_obj.characteristics.types:
            return True
        return False

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return open_library_search(
            state, obj.controller, obj.id,
            filter_fn=lesson_or_noble_card,
            destination="hand",
            reveal=True,
            shuffle_after=True,
            optional=True,
            prompt="You may search your library for a Lesson or Noble creature card.",
        )

    def nobles_and_lessons(target: GameObject, state: GameState) -> bool:
        if target.controller != obj.controller:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        if "Noble" in target.characteristics.subtypes and CardType.CREATURE in target.characteristics.types:
            return True
        if "Lesson" in target.characteristics.subtypes:
            return True
        return False

    return [
        make_etb_trigger(obj, etb_effect),
        make_keyword_grant(obj, ['lifelink'], nobles_and_lessons),
    ]


def merchant_of_many_hats_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Battlefield-side has no abilities; activated ability lives in the
    graveyard. See ``merchant_of_many_hats_gy_setup`` and the
    ``setup_in_graveyard`` assignment below the card definition.
    """
    return []


def merchant_of_many_hats_gy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{2}{B}: Return this card from your graveyard to your hand.

    Registers an activated ability live while the card is in graveyard.
    """
    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        if o.zone != ZoneType.GRAVEYARD:
            return []
        return [Event(
            type=EventType.RETURN_FROM_GRAVEYARD,
            payload={'object_id': o.id, 'player': o.controller, 'to': 'hand'},
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj, cost="{2}{B}", effect_fn=_effect,
        description="Return this card from your graveyard to your hand",
    )
    return []


def obsessive_pursuit_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB and upkeep: lose 1 life and create a Clue token.
    Whenever you attack: +X/+X counter on attacking creature (engine gap dynamic)."""
    def life_and_clue(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.LIFE_CHANGE,
                  payload={'player': obj.controller, 'amount': -1},
                  source=obj.id),
            Event(type=EventType.OBJECT_CREATED,
                  payload={
                      'name': 'Clue',
                      'controller': obj.controller,
                      'types': [CardType.ARTIFACT],
                      'subtypes': ['Clue'],
                  },
                  source=obj.id),
        ]

    # engine gap: per-turn sacrifice counter + variable counter put on attacker
    return [
        make_etb_trigger(obj, life_and_clue),
        make_upkeep_trigger(obj, life_and_clue),
    ]


def phoenix_fleet_airship_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """End step if sacrificed permanent this turn, copy this Vehicle (engine gap)."""
    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: sacrificed-this-turn tracker + token-copy of self
        return []
    return [make_end_step_trigger(obj, end_step_effect)]


def swampsnare_trap_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: Enchanted creature gets -5/-3."""
    from src.cards.interceptor_helpers import make_aura_setup as _aura
    return _aura(power_mod=-5, toughness_mod=-3)(obj, state)


def tundra_tank_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 1. ETB target creature gains indestructible EOT.

    Wires GRANT_KEYWORD with ``duration='end_of_turn'`` against a
    create_target_choice over creatures on the battlefield. The choice
    callback emits the GRANT_KEYWORD event, which the engine's
    pt-handler picks up and registers as a temporary ability.
    """
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        legal = [
            o.id for o in state.objects.values()
            if o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
        ]
        if not legal:
            return []

        def _grant_indestructible(_choice, selected, st: GameState) -> list[Event]:
            target_id = selected[0] if selected else None
            if not target_id:
                return []
            return [Event(
                type=EventType.GRANT_KEYWORD,
                payload={
                    'object_id': target_id,
                    'keyword': 'indestructible',
                    'duration': 'end_of_turn',
                },
                source=obj.id,
                controller=obj.controller,
            )]

        choice = create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=legal,
            prompt="Choose target creature — gains indestructible until end of turn",
            min_targets=1,
            max_targets=1,
        )
        choice.choice_type = "target_with_callback"
        choice.callback_data['handler'] = _grant_indestructible
        return []

    return [
        make_etb_trigger(obj, etb_effect),
        make_firebend_attack_trigger(obj, 1),
    ]


def wolfbat_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Battlefield-side has flying (printed keyword). The graveyard-zone
    "2nd card drawn" trigger is registered in ``setup_in_graveyard`` below.
    """
    return []


def wolfbat_gy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you draw your second card each turn, you may pay {B}. If
    you do, return this card from your graveyard to the battlefield with
    a finality counter on it.

    Implementation:
      - REACT-priority interceptor with ``duration='forever'`` plus
        ``_cleanup_on_zone_change=True`` so the interceptor self-evicts
        when the card leaves the graveyard.
      - Filter fires on DRAW events for the card's controller when the
        cumulative ``cards_drawn_this_turn`` reaches exactly 2 (after the
        system tracker has updated the counter — system trackers register
        earlier so they have lower timestamps and fire first).
      - Effect opens a may-pay {B} choice; the yes_handler deducts B from
        the pool and emits RETURN_FROM_GRAVEYARD with a finality counter
        in the payload.

    Finality counter semantics ("if a creature with a finality counter
    would die, exile it instead") are not implemented; we emit the
    counter on the payload so any future replacement effect can read it.
    """
    from src.cards.interceptor_helpers import create_may_choice
    from src.engine.turn_state import cards_drawn_this_turn

    # Per-turn fire guard. The card text says "Whenever you draw your
    # second card each turn" — we only want to fire once per turn (on the
    # 2nd draw), not on every subsequent draw.
    fire_guard_key = f"_wolfbat_fired_{obj.id}"

    def _draw_filter(event: Event, st: GameState) -> bool:
        if event.type != EventType.DRAW:
            return False
        # Defensive: only fire while still in graveyard.
        live = st.objects.get(obj.id)
        if live is None or live.zone != ZoneType.GRAVEYARD:
            return False
        player_id = event.payload.get('player')
        if player_id != obj.controller:
            return False
        # Check the count AFTER the system tracker has updated it.
        if cards_drawn_this_turn(obj.controller, st) != 2:
            return False
        td = getattr(st, 'turn_data', None) or {}
        if td.get(fire_guard_key):
            return False
        return True

    def _trigger_handler(event: Event, st: GameState) -> InterceptorResult:
        td = getattr(st, 'turn_data', None) or {}
        td[fire_guard_key] = True

        def _yes(_choice, gs: GameState) -> list[Event]:
            player = gs.players.get(obj.controller)
            if player is None:
                return []
            avail = int(player.mana_pool.get(Color.BLACK, 0))
            if avail < 1:
                return []
            player.mana_pool[Color.BLACK] = avail - 1
            return [Event(
                type=EventType.RETURN_FROM_GRAVEYARD,
                payload={
                    'object_id': obj.id,
                    'player': obj.controller,
                    'counters': {'finality': 1},
                },
                source=obj.id, controller=obj.controller,
            )]

        create_may_choice(
            state=st,
            player_id=obj.controller,
            source_id=obj.id,
            prompt="Wolfbat: pay {B} to return from your graveyard with a finality counter?",
            yes_handler=_yes,
        )
        return InterceptorResult(action=InterceptorAction.REACT, new_events=[])

    interceptor = Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=_draw_filter,
        handler=_trigger_handler,
        duration='forever',
    )
    setattr(interceptor, '_cleanup_on_zone_change', True)
    return [interceptor]


# --- RED ---

def _mountain_or_cave_filter():
    """Library-search filter: any card with the Mountain or Cave subtype."""
    def _filter(card: GameObject, state: GameState) -> bool:
        subs = card.characteristics.subtypes or set()
        return ('Mountain' in subs) or ('Cave' in subs)
    return _filter


def the_cave_of_two_lovers_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Saga I/II/III.

    I — Create two 1/1 white Ally creature tokens.
    II — Search library for a Mountain or Cave card and put it onto the
        battlefield tapped (then shuffle).
    III — Earthbend 3 (engine gap: target land + bending mechanic).
    """
    def i(o, s):
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={
                'controller': o.controller,
                'count': 2,
                'token': {
                    'name': 'Ally',
                    'power': 1, 'toughness': 1,
                    'types': {CardType.CREATURE},
                    'subtypes': {'Ally'},
                    'colors': {Color.WHITE},
                },
            },
            source=o.id,
        )]

    def ii(o, s):
        return open_library_search(
            s, o.controller, o.id,
            filter_fn=_mountain_or_cave_filter(),
            destination="battlefield",
            tapped=True,
            shuffle_after=True,
            optional=True,
            prompt="Search for a Mountain or Cave to put onto the battlefield tapped",
        )

    def iii(_o, _s): return []  # engine gap: earthbend target

    return make_saga_setup(obj, {1: i, 2: ii, 3: iii})


def combustion_man_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever attacks, destroy target permanent unless its controller takes (power) damage.
    (engine gap: 'unless they take damage' optional payment.)"""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        legal = [
            o.id for o in state.objects.values()
            if o.zone == ZoneType.BATTLEFIELD
            and CardType.LAND not in o.characteristics.types  # restrict to nonland (heuristic)
        ]
        if not legal:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=legal,
            prompt="Choose target permanent (its controller may take damage instead of destruction)",
            min_targets=1,
            max_targets=1,
            callback_data={'effect': 'destroy_unless_damage', 'source_id': obj.id,
                           'damage_amount': obj.characteristics.power or 0},
        )
        return []
    return [make_attack_trigger(obj, attack_effect)]


def deserters_disciple_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}: Another target creature you control with power 2 or less can't be blocked this turn."""
    def unblock_effect(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        return [Event(
            type=EventType.GRANT_UNBLOCKABLE,
            payload={'object_id': target_id, 'duration': 'end_of_turn'},
            source=o.id, controller=o.controller,
        )]

    make_activated_ability(
        obj, cost="{T}", effect_fn=unblock_effect,
        description="Target other creature you control with power<=2 is unblockable this turn",
        targets_required=1, target_kind="creature_yours_power_le_2_other",
    )
    return []


def fated_firepower_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """If a source you control would deal damage to an opponent or a permanent an
    opponent controls, it deals that much damage plus the number of fire counters
    on this enchantment instead.

    Implemented as a TRANSFORM-priority replacement on DAMAGE events; the ETB
    'with X fire counters' part is the engine gap (no X-cost tracking)."""
    def damage_filter(event: Event, st: GameState) -> bool:
        if event.type != EventType.DAMAGE:
            return False
        amount = event.payload.get('amount', 0)
        if amount <= 0:
            return False
        # Source must be controlled by us.
        damage_source_id = event.payload.get('source') or event.source
        damage_source = st.objects.get(damage_source_id) if damage_source_id else None
        if not damage_source or damage_source.controller != obj.controller:
            return False
        # Target must be opponent or opponent-controlled permanent.
        target_id = event.payload.get('target')
        if not target_id:
            return False
        if target_id in st.players:
            return target_id != obj.controller
        target_obj = st.objects.get(target_id)
        if not target_obj:
            return False
        return target_obj.controller != obj.controller

    def transform(event: Event, st: GameState) -> Optional[Event]:
        # Read live counter count; if no fire counters, no change.
        src = st.objects.get(obj.id)
        fire_counters = 0
        if src is not None:
            counters = getattr(src.state, 'counters', None) or getattr(src, 'counters', None) or {}
            fire_counters = counters.get('fire', 0)
        if fire_counters <= 0:
            return None
        amount = event.payload.get('amount', 0)
        new_event = event.copy()
        new_event.payload['amount'] = amount + fire_counters
        return new_event

    # engine gap: ETB 'with X fire counters' (X-cost tracking)
    return [make_replacement_interceptor(obj, damage_filter, transform)]


def fire_nation_cadets_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 2 if Lesson in GY. {2}: +1/+0 EOT (activated, engine gap)."""
    def x_if_lesson(self_obj: GameObject, st: GameState) -> int:
        has_lesson = any(
            o.owner == self_obj.controller and o.zone == ZoneType.GRAVEYARD
            and "Lesson" in o.characteristics.subtypes
            for o in st.objects.values()
        )
        return 2 if has_lesson else 0
    # engine gap: activated +1/+0 ability
    return [make_firebend_attack_trigger(obj, x_if_lesson)]


def fire_sages_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 1. {1}{R}{R}: +1/+1 counter (activated, engine gap)."""
    # engine gap: activated counter ability
    return [make_firebend_attack_trigger(obj, 1)]


def firebender_ascension_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB create 2/2 red Soldier with firebending 1.
    Triggered-on-attack copying (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Soldier Token',
                'controller': obj.controller,
                'power': 2,
                'toughness': 2,
                'types': [CardType.CREATURE],
                'subtypes': ['Soldier'],
                'colors': [Color.RED],
                'keywords': ['firebending'],
            },
            source=obj.id
        )]
    # engine gap: detecting-and-copying triggered abilities
    return [make_etb_trigger(obj, etb_effect)]


def firebending_student_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Prowess (engine handles). Firebending X = power on attack."""
    def x_self_power(self_obj: GameObject, st: GameState) -> int:
        return self_obj.characteristics.power or 0
    return [make_firebend_attack_trigger(obj, x_self_power)]


def jeong_jeong_the_deserter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 1. Exhaust {3}: +1/+1 counter; arm a delayed trigger that
    copies any Lesson spell its controller casts during the rest of this turn,
    firing the copies at end of turn.

    Card text: "Exhaust — {3}: Put a +1/+1 counter on Jeong Jeong. When you
    next cast a Lesson spell this turn, copy it and you may choose new
    targets for the copy." The literal "next" semantics (single-shot) is
    coarsened slightly here: once the exhaust is activated, every Lesson
    cast for the rest of the turn is recorded, and at end of the
    controller's turn the engine pushes a stack-item copy for each. In
    practice Lessons usually appear at most once or twice in a turn so this
    is a faithful approximation that fits the engine's COPY_STACK_ITEM
    machinery (which needs the original item still on the stack at copy
    time, so we capture stack-item snapshots at SPELL_CAST and replay them
    at end step via ``StackManager.push``).
    """
    armed_flag = f"_jeong_armed_{obj.id}"
    snapshots_key = f"_jeong_snapshots_{obj.id}"

    def _exhaust_effect(o: GameObject, st: GameState, _targets) -> list[Event]:
        # Mark Jeong Jeong as "armed" for the rest of this turn. Cleared on
        # TURN_END by the helper's safety-net cleanup.
        td = getattr(st, "turn_data", None)
        if td is not None:
            td[armed_flag] = True
            td[snapshots_key] = []
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 1},
            source=o.id, controller=o.controller,
        )]

    make_exhaust_ability(
        obj,
        cost="{3}",
        effect_fn=_exhaust_effect,
        description=(
            "{3}: Put a +1/+1 counter on Jeong Jeong. When you next cast a "
            "Lesson spell this turn, copy it."
        ),
    )

    def _lesson_filter(event: Event, st: GameState, source: GameObject) -> bool:
        # Gate: must be controller's CAST and a Lesson spell, and the
        # exhaust must have been activated already this turn.
        if event.type not in (EventType.CAST, EventType.SPELL_CAST):
            return False
        caster = event.payload.get('caster') or event.payload.get('controller') or event.controller
        if caster != source.controller:
            return False
        td = getattr(st, "turn_data", None)
        if td is None or not td.get(armed_flag):
            return False
        spell_subtypes = set(event.payload.get('subtypes', []))
        if "Lesson" not in spell_subtypes:
            return False
        # Capture the StackItem snapshot now — at SPELL_CAST emission time
        # the spell's stack item has been pushed and is still resolving.
        snapshots = td.setdefault(snapshots_key, [])
        game = getattr(st, "_game", None)
        stack = getattr(game, "stack", None) if game else None
        if stack is not None:
            spell_card_id = event.payload.get('card_id') or event.payload.get('spell_id')
            for sitem in stack.get_items():
                if sitem.card_id == spell_card_id and getattr(sitem, "can_be_copied", True):
                    # Store a non-pushed copy so we can hand it to push() later.
                    snapshots.append(sitem.copy())
                    break
        return True

    def _copy_at_end_step(source: GameObject, st: GameState, _payloads: list[dict]) -> list[Event]:
        """Push a copy of each captured Lesson cast onto the stack."""
        game = getattr(st, "_game", None)
        stack = getattr(game, "stack", None) if game else None
        if stack is None:
            return []
        td = getattr(st, "turn_data", None) or {}
        snapshots = td.get(snapshots_key) or []
        # Disarm + clear so re-entry doesn't double-fire.
        td[snapshots_key] = []
        td[armed_flag] = False
        for snap in snapshots:
            # ``snap`` is already an is_copy=True StackItem from copy(). Push
            # directly — push() reassigns the timestamp/id and emits the push
            # event so the engine's standard resolution kicks in.
            try:
                stack.push(snap)
            except Exception:
                # Fail-safe: never crash the end step on a bad snapshot.
                continue
        return []

    return [
        make_firebend_attack_trigger(obj, 1),
        *make_delayed_trigger(
            obj,
            watch_event=EventType.CAST,
            watch_filter=_lesson_filter,
            deferred_at='end_of_your_turn',
            deferred_effect_fn=_copy_at_end_step,
        ),
    ]


def mai_jaded_edge_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Prowess: +1/+1 UEOT whenever you cast a noncreature spell.
    Exhaust — {3}: Put a double strike counter on Mai."""
    def noncreature_filter(event: Event, st: GameState, source: GameObject) -> bool:
        if event.type not in (EventType.CAST, EventType.SPELL_CAST):
            return False
        caster = event.payload.get('caster') or event.controller
        if caster != source.controller:
            return False
        types = set(event.payload.get('types', []))
        return CardType.CREATURE not in types

    def prowess_effect(event: Event, st: GameState) -> list[Event]:
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={
                'object_id': obj.id,
                'power_mod': 1,
                'toughness_mod': 1,
                'duration': 'end_of_turn',
            },
            source=obj.id,
        )]

    def _ds_effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': o.id, 'counter_type': 'double strike', 'amount': 1},
            source=o.id, controller=o.controller,
        )]
    make_exhaust_ability(
        obj, cost="{3}", effect_fn=_ds_effect,
        description="{3}: Put a double strike counter on this creature.",
    )

    return [make_spell_cast_trigger(obj, prowess_effect, filter_fn=noncreature_filter)]


def ran_and_shaw_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Flying, firebending 2. ETB if cast and 3+ Dragon/Lesson in GY -> token copy (engine gap).
    {3}{R}: Dragons +2/+0 EOT (activated, engine gap)."""
    # engine gap: token-copy of self + activated lord pump
    return [make_firebend_attack_trigger(obj, 2)]


def rough_rhino_cavalry_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 2. Exhaust — {8}: two +1/+1 counters and trample EOT."""
    def _r_effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return [
            Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 2},
                source=o.id, controller=o.controller,
            ),
            Event(
                type=EventType.GRANT_KEYWORD,
                payload={'object_id': o.id, 'keyword': 'trample', 'duration': 'end_of_turn'},
                source=o.id, controller=o.controller,
            ),
        ]
    make_exhaust_ability(
        obj, cost="{8}", effect_fn=_r_effect,
        description="{8}: Put two +1/+1 counters on this creature. It gains trample until end of turn.",
    )
    return [make_firebend_attack_trigger(obj, 2)]


def tigerdillo_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """This creature can't attack or block unless you control another
    creature with power 4 or greater.

    Implemented as two conditional keyword grants (``cant_attack`` /
    ``cant_block``) read by ``combat.CombatManager._can_attack`` /
    ``_get_legal_blockers``. The grant is self-targeting and only fires
    when the condition is NOT met (i.e. you lack a power-4+ helper).
    """
    def _no_power4_helper(target: GameObject, state: GameState) -> bool:
        if target.id != obj.id:
            return False
        for other in state.objects.values():
            if other.id == obj.id:
                continue
            if other.zone != ZoneType.BATTLEFIELD or other.controller != obj.controller:
                continue
            if CardType.CREATURE not in other.characteristics.types:
                continue
            if get_power(other, state) >= 4:
                return False
        return True

    return [
        make_keyword_grant(obj, ['cant_attack'], _no_power4_helper),
        make_keyword_grant(obj, ['cant_block'], _no_power4_helper),
    ]


def twin_blades_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Equipment ETB: choose target creature you control. That creature gets double strike EOT.
    (engine gap: auto-attach equipment.)"""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        legal = [
            o.id for o in state.objects.values()
            if o.controller == obj.controller
            and o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
        ]
        if not legal:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=legal,
            prompt="Choose a creature you control to gain double strike (and attach to)",
            min_targets=1,
            max_targets=1,
            callback_data={'effect': 'grant_double_strike_and_attach', 'source_id': obj.id},
        )
        return []
    return [make_etb_trigger(obj, etb_effect)]


def ty_lee_artful_acrobat_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Prowess (handled). Whenever attacks, may pay {1}; if you do, target creature can't block this turn."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OPTIONAL_COST_FOR_EFFECT,
            payload={
                'player': obj.controller,
                'cost': {'generic': 1},
                'effect': 'cant_block_target',
                'source_id': obj.id,
                'duration': 'end_of_turn',
            },
            source=obj.id,
        )]
    return [make_attack_trigger(obj, attack_effect)]


def war_balloon_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Flying. {1}: Put a fire counter on this Vehicle.
    3+ fire counters -> artifact creature (engine gap)."""
    make_counter_ability(
        obj, cost="{1}",
        counter_type="fire", amount=1, target_self=True,
        description="Put a fire counter on this Vehicle",
    )
    # engine gap: conditional artifact-creature when 3+ counters
    return []


def zhao_the_moon_slayer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Menace. Nonbasic lands enter tapped (engine gap replacement).
    {7}: Put a conqueror counter on Zhao.
    With counter, nonbasics are Mountains (engine gap type-change static)."""
    make_counter_ability(
        obj, cost="{7}",
        counter_type="conqueror", amount=1, target_self=True,
        description="Put a conqueror counter on Zhao",
    )
    # engine gap: replacement on land ETB + type-changing static
    return []


def zuko_exiled_prince_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 3. {3}: impulse draw (engine gap activated)."""
    # engine gap: activated impulse draw
    return [make_firebend_attack_trigger(obj, 3)]


# --- GREEN ---

def avatar_destiny_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: enchanted creature gets +1/+1 per creature card in your graveyard,
    is an Avatar in addition to its other types. Death-trigger mill/reanimator
    clause remains an engine gap (granted death-trigger with mill X)."""
    base = make_aura_setup(subtypes_to_add={"Avatar"})(obj, state)
    def mod_fn(source, target, st):
        n = count_cards_in_graveyard(source.controller, st, type_filter=CardType.CREATURE)
        return (n, n)
    return base + make_attached_dynamic_pt_boost(obj, mod_fn)


def the_boulder_ready_to_rumble_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever attacks, earthbend X (engine gap dynamic earthbend)."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: variable earthbend
        return []
    return [make_attack_trigger(obj, attack_effect)]


def bumi_king_of_three_trials_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: choose up to X modes (engine gap modal multi-choose)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: choose up to X different modes from list
        return []
    return [make_etb_trigger(obj, etb_effect)]


def _earthbend(source: GameObject, state: GameState, amount: int, then=None) -> list[Event]:
    """Earthbend N: "Target land you control becomes a 0/0 creature with haste
    that's still a land. Put N +1/+1 counters on it. When it dies or is
    exiled, return it to the battlefield tapped." The engine's earthbend
    (src/engine/bending.py) only puts counters on a land, so this one is
    written here. ``then(state)`` gives the events that follow it."""
    from src.cards.interceptor_helpers import becomes_creature
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    lands = [o for o in state.objects.values() if o.zone == ZoneType.BATTLEFIELD
             and o.controller == source.controller and CardType.LAND in o.characteristics.types]
    after = then or (lambda st: [])
    if not lands:
        return after(state)

    def bend(choice, selected, st: GameState) -> list[Event]:
        land = st.objects.get(selected[0]) if selected else None
        if land is None or land.zone != ZoneType.BATTLEFIELD:
            return after(st)
        before = set(st.interceptors)
        becomes_creature(land, st, power=0, toughness=0, keywords=['haste'], duration='while_on_battlefield')
        animation = [iid for iid in st.interceptors if iid not in before]
        _return_tapped_when_it_dies_or_is_exiled(land, animation, st)
        return [Event(type=EventType.COUNTER_ADDED,
                      payload={'object_id': land.id, 'counter_type': '+1/+1', 'amount': amount}, source=source.id),
                Event(type=EventType.BENDING_EARTHBEND,
                      payload={'amount': amount, 'controller': source.controller, 'source': source.id,
                               'land_id': land.id}, source=source.id)] + after(st)

    plain = [o for o in lands if not o.state.counters.get('+1/+1')]
    return create_choice_and_resolve(
        state, choice_type="target", player_id=source.controller,
        prompt=f"Earthbend {amount}: choose a land you control",
        options=[{"id": o.id, "label": o.name, "name": o.name} for o in lands],
        source_id=source.id, handler=bend, heuristic_pick=[(plain or lands)[0].id],
    )


def _return_tapped_when_it_dies_or_is_exiled(land: GameObject, animation: list[str], state: GameState) -> None:
    def left(event: Event, st: GameState) -> bool:
        if event.payload.get('object_id') != land.id:
            return False
        if event.type in (EventType.OBJECT_DESTROYED, EventType.SACRIFICE):
            return land.zone == ZoneType.GRAVEYARD
        return (event.type == EventType.ZONE_CHANGE and event.payload.get('from_zone_type') == ZoneType.BATTLEFIELD
                and event.payload.get('to_zone_type') in (ZoneType.GRAVEYARD, ZoneType.EXILE))

    def come_back(event: Event, st: GameState) -> InterceptorResult:
        for iid in animation + [watch.id]:
            st.interceptors.pop(iid, None)
        if land.zone not in (ZoneType.GRAVEYARD, ZoneType.EXILE):
            return InterceptorResult(action=InterceptorAction.REACT)
        land.controller = land.owner
        return InterceptorResult(action=InterceptorAction.REACT, new_events=[
            Event(type=EventType.ZONE_CHANGE, payload={'object_id': land.id, 'from_zone_type': land.zone,
                                                       'to_zone_type': ZoneType.BATTLEFIELD}, source=land.id),
            Event(type=EventType.TAP, payload={'object_id': land.id}, source=land.id),
        ])

    watch = Interceptor(id=new_id(), source=land.id, controller=land.controller,
                        priority=InterceptorPriority.REACT, filter=left, handler=come_back, duration='forever')
    watch.timestamp = state.next_timestamp()
    state.interceptors[watch.id] = watch


def earthbender_ascension_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: earthbend 2, then a basic land onto the battlefield tapped.
    Landfall: a quest counter; with four or more, a +1/+1 counter and trample
    until end of turn for a creature you control."""
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    def enters(event: Event, st: GameState) -> list[Event]:
        return _earthbend(obj, st, 2, then=lambda s2: open_library_search(
            s2, obj.controller, obj.id, filter_fn=basic_land_filter(), destination="battlefield_tapped",
            shuffle_after=True, optional=True, max_count=1,
            prompt="Search your library for a basic land card."))

    def land_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_obj = state.objects.get(event.payload.get('object_id'))
        if not entering_obj or entering_obj.controller != source.controller:
            return False
        return CardType.LAND in entering_obj.characteristics.types

    def strengthen(choice, selected, st: GameState) -> list[Event]:
        creature = st.objects.get(selected[0]) if selected else None
        if creature is None or creature.zone != ZoneType.BATTLEFIELD:
            return []
        return [Event(type=EventType.COUNTER_ADDED,
                      payload={'object_id': creature.id, 'counter_type': '+1/+1', 'amount': 1}, source=obj.id),
                Event(type=EventType.GRANT_KEYWORD,
                      payload={'object_id': creature.id, 'keyword': 'trample', 'duration': 'end_of_turn'},
                      source=obj.id)]

    def landfall_effect(event: Event, st: GameState) -> list[Event]:
        events = [Event(type=EventType.COUNTER_ADDED,
                        payload={'object_id': obj.id, 'counter_type': 'quest', 'amount': 1}, source=obj.id)]
        if obj.state.counters.get('quest', 0) + 1 < 4:
            return events
        from src.engine.queries import is_creature
        mine = [o for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD and o.controller == obj.controller
                and is_creature(o, st)]
        if not mine:
            return events
        biggest = max(mine, key=lambda o: get_power(o, st))
        return events + create_choice_and_resolve(
            st, choice_type="target", player_id=obj.controller,
            prompt="Earthbender Ascension: a +1/+1 counter and trample for a creature you control",
            options=[{"id": o.id, "label": o.name, "name": o.name} for o in mine],
            source_id=obj.id, handler=strengthen, heuristic_pick=[biggest.id],
        )

    return [make_etb_trigger(obj, enters), make_etb_trigger(obj, landfall_effect, land_etb_filter)]


def earthen_ally_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """+1/+0 for each color among Allies you control."""
    # Static query: count distinct colors among allies, give that many +1/+0
    def is_self(target: GameObject, state: GameState) -> bool:
        if target.id != obj.id:
            return False
        # Compute power bonus dynamically: count colors among controlled Allies
        return True

    # engine gap: dynamic +X/+0 based on changing board state would need a query interceptor.
    # Apply a static +1/+0 boost as a placeholder approximation when at least one Ally is in play.
    def has_any_ally(target: GameObject, state: GameState) -> bool:
        if target.id != obj.id:
            return False
        return any(
            o.controller == obj.controller and o.zone == ZoneType.BATTLEFIELD
            and "Ally" in o.characteristics.subtypes
            for o in state.objects.values()
        )

    # engine gap: per-color count needs query handler with custom value
    return make_static_pt_boost(obj, 1, 0, has_any_ally)


def foggy_swamp_vinebender_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Can't be blocked by creatures with power 2 or less (engine gap:
    block-restriction-by-attacker query).

    Waterbend {5}: Put a +1/+1 counter on this creature. Activate only
    during your turn.
    """
    from src.engine.bending import make_waterbend_activated_ability

    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 1},
            source=o.id, controller=o.controller,
        )]

    make_waterbend_activated_ability(
        obj,
        waterbend_cost="{5}",
        effect_fn=_effect,
        description="Waterbend {5}: Put a +1/+1 counter on this creature. Activate only during your turn.",
        own_turn_only=True,
    )
    # engine gap: block restriction by attacker power query
    return []


def great_divide_guide_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Each land and Ally has '{T}: Add one mana of any color' (engine gap)."""
    # engine gap: granting activated mana abilities to a class of permanents
    return []


def haru_hidden_talent_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever another Ally enters, earthbend 1 (engine gap)."""
    def other_ally_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == source.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == source.controller and
                "Ally" in entering_obj.characteristics.subtypes)

    def earthbend_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: earthbend (turn target land into creature)
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': 'LAND_TARGET', 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]

    return [make_etb_trigger(obj, earthbend_effect, other_ally_filter)]


def leaves_from_the_vine_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Saga I/II/III.

    I — Mill 3, then create a Food token.
    II — Put a +1/+1 counter on each of up to two target creatures you
        control.
    III — Draw a card if there's a creature or Lesson card in your graveyard."""
    def i(o, s):
        return [
            Event(type=EventType.MILL,
                  payload={'player': o.controller, 'count': 3},
                  source=o.id),
            Event(type=EventType.CREATE_TOKEN,
                  payload={
                      'controller': o.controller,
                      'token': {
                          'name': 'Food',
                          'types': {CardType.ARTIFACT},
                          'subtypes': {'Food'},
                          'colors': set(),
                      },
                  },
                  source=o.id),
        ]

    def ii(o, s):
        return [Event(
            type=EventType.TARGET_REQUIRED,
            payload={
                'source': o.id,
                'controller': o.controller,
                'effect': 'counter_add',
                'effect_params': {'counter_type': '+1/+1', 'amount': 1},
                'target_filter': 'your_creature',
                'min_targets': 0,
                'max_targets': 2,
                'optional': True,
                'prompt': "Put a +1/+1 counter on each of up to two target creatures you control",
            },
            source=o.id, controller=o.controller,
        )]

    def iii(o, s):
        gy_key = f"graveyard_{o.controller}"
        gy = s.zones.get(gy_key)
        if gy is None:
            return []
        for oid in gy.objects:
            card = s.objects.get(oid)
            if card is None:
                continue
            if (CardType.CREATURE in card.characteristics.types
                    or 'Lesson' in card.characteristics.subtypes):
                return [Event(
                    type=EventType.DRAW,
                    payload={'player': o.controller, 'amount': 1},
                    source=o.id,
                )]
        return []

    return make_saga_setup(obj, {1: i, 2: ii, 3: iii})


def raucous_audience_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}: Add {G}. If you control a creature with power 4 or greater,
    add {G}{G} instead."""
    def _has_power_4(o: GameObject, st: GameState) -> bool:
        for other in st.objects.values():
            if other.zone != ZoneType.BATTLEFIELD or other.controller != o.controller:
                continue
            if CardType.CREATURE not in other.characteristics.types:
                continue
            if get_power(other, st) >= 4:
                return True
        return False

    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        amount = 2 if _has_power_4(o, st) else 1
        return [Event(
            type=EventType.MANA_PRODUCED,
            payload={'player': o.controller, 'color': Color.GREEN, 'amount': amount},
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj, cost="{T}", effect_fn=_effect,
        description="Add {G}, or {G}{G} if you control a power-4 creature",
    )
    return []


def rebellious_captives_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Exhaust — {6}: two +1/+1 counters on this creature, then earthbend 2."""
    def _e_effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return [
            Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 2},
                source=o.id, controller=o.controller,
            ),
            *earthbend_events(o, st, 2),
        ]
    make_exhaust_ability(
        obj, cost="{6}", effect_fn=_e_effect,
        description="{6}: Put two +1/+1 counters on this creature, then earthbend 2.",
    )
    return []


def sabertooth_mooselion_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Reach. Forestcycling {2} (engine gap cycling activated ability)."""
    # engine gap: cycling activated ability
    return []


def toph_the_blind_bandit_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB earthbend 2 (engine gap). Power = +1/+1 counters on lands you control (engine gap dynamic)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: earthbend (turn land into creature)
        return []
    # engine gap: dynamic power query based on land counters
    return [make_etb_trigger(obj, etb_effect)]


def turtleduck_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{3}: Until end of turn, this creature has base power 4 and gains trample.
    Approximated as +4/+0 + grant trample (Turtle-Duck's base power is 0)."""
    make_pump_self_ability(
        obj, cost="{3}",
        power_mod=4, toughness_mod=0,
        grant_keyword="trample",
        description="+4/+0 and gains trample until end of turn (approximates base power 4)",
    )
    return []


# --- MULTICOLOR ---

def azula_cunning_usurper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 2 (mana on attack).
    ETB target opp exiles a nontoken creature, then exiles a nonland card from GY (engine gap).
    May cast cards exiled with Azula at flash, any mana (engine gap)."""
    def firebending_attack(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.MANA_ADDED,
            payload={'player': obj.controller, 'mana': {'R': 2}},
            source=obj.id
        )]

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: opponent-chooses targeted exile + GY exile
        return []

    return [
        make_etb_trigger(obj, etb_effect),
        make_attack_trigger(obj, firebending_attack),
    ]


def bitter_work_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you attack a player with creature(s) of power 4+, draw a card.
    Exhaust — {4}: Earthbend 4. Activate only during your turn."""
    def attack_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ATTACK_DECLARED:
            return False
        attacker_id = event.payload.get('attacker_id')
        attacker = state.objects.get(attacker_id)
        if not attacker:
            return False
        if attacker.controller != obj.controller:
            return False
        power = attacker.characteristics.power or 0
        return power >= 4

    def draw_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]

    def _bw_effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return list(earthbend_events(o, st, 4))
    make_exhaust_ability(
        obj, cost="{4}", effect_fn=_bw_effect,
        description="{4}: Earthbend 4.",
        own_turn_only=True,
    )

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=attack_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=draw_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=draw_effect,
    )]


def bumi_unleashed_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trample. ETB earthbend 4 (engine gap).
    Combat damage to player -> untap lands + extra combat (engine gap extra phase)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: earthbend
        return []

    def damage_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.DAMAGE:
            return False
        if not event.payload.get('is_combat', False):
            return False
        if event.payload.get('source') != obj.id:
            return False
        return event.payload.get('target') in state.players

    def untap_extra_combat(event: Event, state: GameState) -> list[Event]:
        # engine gap: untap-all + extra combat phase
        return []

    return [
        make_etb_trigger(obj, etb_effect),
        Interceptor(
            id=new_id(),
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.REACT,
            filter=damage_filter,
            handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=untap_extra_combat(e, s)),
            duration='while_on_battlefield',
            is_triggered_ability=True,
            effect_fn=untap_extra_combat,
        ),
    ]


def dragonfly_swarm_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Flying, ward {1}. Power = noncreature/nonland cards in GY (engine gap dynamic).
    Death: if Lesson in GY, draw a card."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        has_lesson = any(
            o.owner == obj.controller and o.zone == ZoneType.GRAVEYARD
            and "Lesson" in o.characteristics.subtypes
            for o in state.objects.values()
        )
        if not has_lesson:
            return []
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    # engine gap: dynamic power based on GY contents
    return [make_death_trigger(obj, death_effect)]


def earth_rumble_wrestlers_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Reach. +1/+0 and has trample as long as you control a land creature
    OR a land entered the battlefield under your control this turn.

    "Land creature" is detected by walking the battlefield for objects with both
    CardType.LAND and CardType.CREATURE (covers earthbend / animation outputs).
    "Land entered this turn" uses ``state.lands_played_this_turn`` — accurate on
    the controller's own turn, falls back to off-turn=False (engine gap: the
    field isn't tracked per-player, so off-turn we trust False; the more
    common case of controller-turn-landfall is covered).
    """
    def _condition(state: GameState) -> bool:
        # Check for a land creature you control.
        for o in state.objects.values():
            if o.zone != ZoneType.BATTLEFIELD or o.controller != obj.controller:
                continue
            types = o.characteristics.types
            if CardType.LAND in types and CardType.CREATURE in types:
                return True
        # Approximation: lands_played_this_turn > 0 AND active player == controller.
        active = getattr(state, 'active_player', None)
        if active == obj.controller and getattr(state, 'lands_played_this_turn', 0) > 0:
            return True
        return False

    def _affects_self_when_active(target: GameObject, state: GameState) -> bool:
        if target.id != obj.id:
            return False
        return _condition(state)

    interceptors = make_static_pt_boost(
        obj, power_mod=1, toughness_mod=0,
        affects_filter=_affects_self_when_active,
    )
    interceptors.append(make_keyword_grant(obj, ['trample'], _affects_self_when_active))
    return interceptors


def fire_lord_azula_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 2 (mana on attack).
    Whenever you cast a spell while Fire Lord Azula is attacking, copy that
    spell. (Copy via COPY_STACK_ITEM — the copy keeps the spell's resolve_fn
    and chosen targets; new-target choice is left to the engine's standard
    copy machinery, which currently keeps the original targets — a faithful
    approximation of the printed effect's "you may choose new targets".)
    """
    from src.cards.interceptor_helpers import make_copy_ability_event

    def firebending_attack(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.MANA_ADDED,
            payload={'player': obj.controller, 'mana': {'R': 2}},
            source=obj.id
        )]

    def cast_while_attacking_filter(event: Event, st: GameState, source: GameObject) -> bool:
        if event.type not in (EventType.CAST, EventType.SPELL_CAST):
            return False
        caster = event.payload.get('caster') or event.payload.get('controller') or event.controller
        if caster != source.controller:
            return False
        # Fire Lord Azula must currently be attacking.
        current = st.objects.get(source.id)
        if current is None or current.zone != ZoneType.BATTLEFIELD:
            return False
        if not getattr(current.state, "attacking", False):
            return False
        # Don't try to copy ourselves out of nowhere — the cast event's
        # spell card must exist as a stack item we can copy.
        return True

    def copy_spell_effect(event: Event, st: GameState) -> list[Event]:
        game = getattr(st, "_game", None)
        stack = getattr(game, "stack", None) if game else None
        if stack is None:
            return []
        spell_card_id = event.payload.get('card_id') or event.payload.get('spell_id')
        if not spell_card_id:
            return []
        for sitem in stack.get_items():
            if sitem.card_id == spell_card_id and getattr(sitem, "can_be_copied", True):
                return [make_copy_ability_event(
                    stack_item_id=sitem.id,
                    controller=obj.controller,
                    source_id=obj.id,
                )]
        return []

    return [
        make_attack_trigger(obj, firebending_attack),
        make_spell_cast_trigger(obj, copy_spell_effect, filter_fn=cast_while_attacking_filter),
    ]


def hama_the_bloodbender_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB target opp mills 3, may exile a noncreature/nonland card.
    May cast it via waterbend (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        opponents = [p for p in state.players.keys() if p != obj.controller]
        if not opponents:
            return []
        return [Event(
            type=EventType.MILL,
            payload={'player': opponents[0], 'amount': 3},
            source=obj.id
        )]
    # engine gap: optional GY-exile + cast-with-waterbend
    return [make_etb_trigger(obj, etb_effect)]


def iroh_grand_lotus_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 2 (mana on attack).
    During your turn, instants/sorceries in GY have flashback (engine gap),
    Lessons have flashback {1} (engine gap)."""
    def firebending_attack(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.MANA_ADDED,
            payload={'player': obj.controller, 'mana': {'R': 2}},
            source=obj.id
        )]
    # engine gap: flashback grant
    return [make_attack_trigger(obj, firebending_attack)]


def ozai_the_phoenix_king_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Trample, firebending 4, haste. Mana floats as red (engine gap).
    Flying + indestructible if 6+ unspent mana (engine gap)."""
    def firebending_attack(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.MANA_ADDED,
            payload={'player': obj.controller, 'mana': {'R': 4}},
            source=obj.id
        )]
    # engine gap: replacement on mana clearance + conditional keywords
    return [make_attack_trigger(obj, firebending_attack)]


def platypusbear_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Defender. ETB mill 2.
    With Lesson in GY, attack as if no defender (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.MILL,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    # engine gap: conditional defender override
    return [make_etb_trigger(obj, etb_effect)]


def professor_zei_anthropologist_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}, Discard a card: Draw a card.
    {1}, {T}, Sacrifice Professor Zei: Return target instant/sorcery card from GY to hand."""
    # First ability: {T}, Discard a card: Draw a card
    make_draw_ability(obj, cost="{T}, Discard a card", count=1)

    # Second ability: {1}, {T}, Sacrifice Professor Zei: return target instant/sorcery from GY
    def return_from_gy(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        return [Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': target_id,
                'from_zone_type': ZoneType.GRAVEYARD,
                'to_zone_type': ZoneType.HAND,
            },
            source=o.id, controller=o.controller,
        )]

    make_activated_ability(
        obj, cost="{1}, {T}, Sacrifice Professor Zei",
        effect_fn=return_from_gy,
        description="Return target instant or sorcery from your graveyard to your hand",
        own_turn_only=True,
        targets_required=1, target_kind="instant_or_sorcery_in_graveyard_yours",
    )
    return []


def uncle_iroh_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Firebending 1 (mana on attack). Lesson spells cost {1} less (engine gap cost reduction)."""
    def firebending_attack(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.MANA_ADDED,
            payload={'player': obj.controller, 'mana': {'R': 1}},
            source=obj.id
        )]
    # engine gap: cost reduction by subtype
    return [make_attack_trigger(obj, firebending_attack)]


def vindictive_warden_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Menace, firebending 1 (mana on attack). {3}: 1 damage to each opponent (engine gap activated)."""
    def firebending_attack(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.MANA_ADDED,
            payload={'player': obj.controller, 'mana': {'R': 1}},
            source=obj.id
        )]
    # engine gap: activated AOE damage
    return [make_attack_trigger(obj, firebending_attack)]


def zuko_conflicted_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Beg of first main: choose unchosen mode and lose 2 life (engine gap)."""
    # engine gap: tracked-modal choose-a-different-mode-each-turn
    return []


# --- ARTIFACTS ---

def barrels_of_blasting_jelly_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}: Add one mana of any color (engine gap color-choice mana).
    {5}, {T}, Sacrifice this artifact: 5 damage to target creature."""
    make_damage_ability(
        obj, cost="{5}, {T}, Sacrifice this artifact",
        damage=5, target_kind="creature",
        description="Deal 5 damage to target creature",
    )
    # engine gap: color-choice mana ability
    return []


def fire_nation_warship_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Reach. Death -> create Clue token. Crew 2."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Clue',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Clue'],
            },
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


def kyoshi_battle_fan_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Equipment ETB: create 1/1 Ally token, attach this to it (engine gap auto-attach)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: auto-attach Equipment to created token
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Ally Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Ally'],
                'colors': [Color.WHITE],
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def meteor_sword_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Equipment ETB: destroy target permanent."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        legal = [
            o.id for o in state.objects.values()
            if o.zone == ZoneType.BATTLEFIELD
        ]
        if not legal:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=legal,
            prompt="Destroy target permanent",
            min_targets=1,
            max_targets=1,
            callback_data={'effect': 'destroy', 'source_id': obj.id},
        )
        return []
    return [make_etb_trigger(obj, etb_effect)]


def planetarium_of_wan_shi_tong_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}, {T}: Scry 2.
    Whenever you scry or surveil: may cast top free, once per turn (engine gap)."""
    def scry_effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': o.controller, 'amount': 2},
            source=o.id, controller=o.controller,
        )]

    make_activated_ability(
        obj, cost="{1}, {T}", effect_fn=scry_effect,
        description="Scry 2",
    )
    # engine gap: scry/surveil-triggered free-cast (once per turn)
    return []


def _trusty_boomerang_bounce(o: GameObject, state: GameState, targets) -> list[Event]:
    """Granted ability effect: tap target creature, then return Trusty Boomerang
    (the equipment) to its owner's hand.

    ``o`` is the *equipped creature* (the granted ability lives there). We
    look up the boomerang via the equipped creature's attachments — it's
    the artifact Equipment currently attached to ``o``.
    """
    if not targets:
        return []
    t = targets[0]
    target_id = getattr(t, "id", None) or getattr(t, "object_id", None) or t
    if not isinstance(target_id, str):
        return []
    target_obj = state.objects.get(target_id)
    if target_obj is None:
        return []

    events: list[Event] = [Event(
        type=EventType.TAP,
        payload={"object_id": target_id},
        source=o.id,
        controller=o.controller,
    )]

    # Find the Trusty Boomerang attached to o (the equipped creature).
    boomerang_id: Optional[str] = None
    for attached_id in getattr(o.state, "attachments", []) or []:
        attached = state.objects.get(attached_id)
        if attached is None:
            continue
        if attached.name == "Trusty Boomerang":
            boomerang_id = attached_id
            break

    if boomerang_id is not None:
        boomerang = state.objects.get(boomerang_id)
        if boomerang is not None:
            events.append(Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    "object_id": boomerang_id,
                    "from_zone": "battlefield",
                    "from_zone_type": ZoneType.BATTLEFIELD,
                    "to_zone": f"hand_{boomerang.owner}",
                    "to_zone_type": ZoneType.HAND,
                    "to_zone_owner": boomerang.owner,
                    "reason": "bounce_to_hand",
                },
                source=o.id,
                controller=o.controller,
            ))
    return events


trusty_boomerang_setup = make_equipment_setup(
    equip_cost="{1}",
    granted_activated_abilities={
        "cost": "{1}, {T}",
        "effect_fn": _trusty_boomerang_bounce,
        "description": "Tap target creature. Return Trusty Boomerang to its owner's hand.",
        "targets_required": 1,
        "target_kind": "creature",
    },
)


# --- LANDS ---


def airship_engine_room_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}, {T}, Sacrifice this land: Draw a card. (ETB-tapped auto-detected.)"""
    make_draw_ability(obj, cost="{4}, {T}, Sacrifice this land", count=1)
    return []


def boiling_rock_prison_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}, {T}, Sacrifice this land: Draw a card. (ETB-tapped auto-detected.)"""
    make_draw_ability(obj, cost="{4}, {T}, Sacrifice this land", count=1)
    return []


def fire_nation_palace_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB tapped unless basic. Activated firebending 4 grant (engine gap)."""
    # engine gap: activated keyword grant
    return []


def foggy_bottom_swamp_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}, {T}, Sacrifice this land: Draw a card. (ETB-tapped auto-detected.)"""
    make_draw_ability(obj, cost="{4}, {T}, Sacrifice this land", count=1)
    return []


def jasmine_dragon_tea_shop_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}: Add {C}.  (basic mana — text parser)
    {T}: Add one mana of any color, restricted to Allies (engine gap).
    {5}, {T}: Create a 1/1 white Ally creature token."""
    make_token_creation_ability(
        obj, cost="{5}, {T}",
        token_count=1,
        token_name="Ally",
        token_power=1, token_toughness=1,
        token_subtypes={"Ally"},
        token_colors={Color.WHITE},
        sorcery_speed=False,
        description="Create a 1/1 white Ally creature token",
    )
    # engine gap: spell-restricted mana ability
    return []


def kyoshi_village_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}, {T}, Sacrifice this land: Draw a card. (ETB-tapped auto-detected.)"""
    make_draw_ability(obj, cost="{4}, {T}, Sacrifice this land", count=1)
    return []


def meditation_pools_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}, {T}, Sacrifice this land: Draw a card. (ETB-tapped auto-detected.)"""
    make_draw_ability(obj, cost="{4}, {T}, Sacrifice this land", count=1)
    return []


def misty_palms_oasis_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}, {T}, Sacrifice this land: Draw a card. (ETB-tapped auto-detected.)"""
    make_draw_ability(obj, cost="{4}, {T}, Sacrifice this land", count=1)
    return []


def north_pole_gates_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}, {T}, Sacrifice this land: Draw a card. (ETB-tapped auto-detected.)"""
    make_draw_ability(obj, cost="{4}, {T}, Sacrifice this land", count=1)
    return []


def omashu_city_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}, {T}, Sacrifice this land: Draw a card. (ETB-tapped auto-detected.)"""
    make_draw_ability(obj, cost="{4}, {T}, Sacrifice this land", count=1)
    return []


def rumble_arena_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB scry 1. Activated mana (engine gap)."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def secret_tunnel_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Land can't be blocked (vacuous; lands don't attack).
    {4}, {T}: Two target creatures you control that share a creature type can't be blocked this turn."""
    def make_two_unblockable(o: GameObject, st: GameState, targets) -> list[Event]:
        events: list[Event] = []
        for t in (targets or []):
            target_id = getattr(t, "object_id", None) or t
            events.append(Event(
                type=EventType.GRANT_UNBLOCKABLE,
                payload={'object_id': target_id, 'duration': 'end_of_turn'},
                source=o.id, controller=o.controller,
            ))
        return events

    make_activated_ability(
        obj, cost="{4}, {T}", effect_fn=make_two_unblockable,
        description="Two target creatures you control sharing a type can't be blocked this turn",
        targets_required=2, target_kind="two_creatures_yours_shared_type",
    )
    return []


def serpents_pass_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}, {T}, Sacrifice this land: Draw a card. (ETB-tapped auto-detected.)"""
    make_draw_ability(obj, cost="{4}, {T}, Sacrifice this land", count=1)
    return []


def sunblessed_peak_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}, {T}, Sacrifice this land: Draw a card. (ETB-tapped auto-detected.)"""
    make_draw_ability(obj, cost="{4}, {T}, Sacrifice this land", count=1)
    return []


# =============================================================================
# PHASE 2B VANILLA-SPELL RESOLVES
# =============================================================================

def _tla_caster_and_id(state: GameState, name: str) -> tuple[Optional[str], Optional[str]]:
    """Find the resolving spell on the stack by name. Returns (caster_id, spell_id)."""
    stack_zone = state.zones.get('stack')
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == name:
                return obj.controller, obj.id
    return state.active_player, None


def _tla_count_lessons_in_graveyard(state: GameState, player_id: str) -> int:
    """Count Lesson cards in player's graveyard."""
    graveyard = state.zones.get(f'graveyard_{player_id}')
    if graveyard is None:
        return 0
    count = 0
    for obj_id in graveyard.objects:
        obj = state.objects.get(obj_id)
        if obj and 'Lesson' in (obj.characteristics.subtypes or set()):
            count += 1
    return count


# --- ENTER_THE_AVATAR_STATE: pump + grant 4 keywords + Avatar type -----------

def enter_the_avatar_state_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature you control becomes an Avatar and gains flying/first strike/lifelink/hexproof until EOT.

    Phase 5b: consume the cast-time target picked via PendingChoice.
    """
    caster_id, spell_id = _tla_caster_and_id(state, "Enter the Avatar State")
    spell_id = spell_id or "enter_the_avatar_state_spell"
    if not caster_id:
        return []
    if not targets or not targets[0]:
        return []
    target_id, is_player = normalize_target(targets[0][0], state)
    if is_player:
        return []
    events: list[Event] = []
    for kw in ('flying', 'first_strike', 'lifelink', 'hexproof'):
        events.append(Event(
            type=EventType.GRANT_KEYWORD,
            payload={'object_id': target_id, 'keyword': kw, 'duration': 'end_of_turn'},
            source=spell_id,
        ))
    return events


# --- ACCUMULATE_WISDOM: top-3 look (or all 3 if 3+ Lessons in GY) -----------

def accumulate_wisdom_resolve(targets: list, state: GameState) -> list[Event]:
    """Look at top 3 cards. Put 1 (or all 3 if Lessons>=3 in GY) into hand; rest on bottom."""
    caster_id, spell_id = _tla_caster_and_id(state, "Accumulate Wisdom")
    spell_id = spell_id or "accumulate_wisdom_spell"
    if not caster_id:
        return []
    library = state.zones.get(f'library_{caster_id}')
    if library is None or not library.objects:
        return []

    take_all = _tla_count_lessons_in_graveyard(state, caster_id) >= 3
    top_ids = list(library.objects[:3])
    events: list[Event] = []
    if take_all:
        for tid in top_ids:
            events.append(Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    'object_id': tid,
                    'to_zone': f'hand_{caster_id}',
                    'to_zone_type': ZoneType.HAND,
                },
                source=spell_id,
            ))
    else:
        if not top_ids:
            return []
        chosen = top_ids[0]
        events.append(Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': chosen,
                'to_zone': f'hand_{caster_id}',
                'to_zone_type': ZoneType.HAND,
            },
            source=spell_id,
        ))
        for tid in top_ids[1:]:
            events.append(Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    'object_id': tid,
                    'to_zone': f'library_{caster_id}',
                    'to_zone_type': ZoneType.LIBRARY,
                    'position': 'bottom',
                },
                source=spell_id,
            ))
    return events


# --- OCTOPUS_FORM: +1/+1 + hexproof + untap ----------------------------------

def octopus_form_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature you control gets +1/+1 and gains hexproof until EOT. Untap it.

    Phase 5b: consume the cast-time target picked via PendingChoice.
    """
    caster_id, spell_id = _tla_caster_and_id(state, "Octopus Form")
    spell_id = spell_id or "octopus_form_spell"
    if not caster_id:
        return []
    if not targets or not targets[0]:
        return []
    tid, is_player = normalize_target(targets[0][0], state)
    if is_player:
        return []
    return [
        Event(
            type=EventType.PT_MODIFICATION,
            payload={'object_id': tid, 'power_mod': 1, 'toughness_mod': 1, 'duration': 'end_of_turn'},
            source=spell_id,
        ),
        Event(
            type=EventType.GRANT_KEYWORD,
            payload={'object_id': tid, 'keyword': 'hexproof', 'duration': 'end_of_turn'},
            source=spell_id,
        ),
        Event(type=EventType.UNTAP, payload={'object_id': tid}, source=spell_id),
    ]


# --- SPIRIT_WATER_REVIVAL: Draw two cards (waterbend bonus is engine gap) ----

def spirit_water_revival_resolve(targets: list, state: GameState) -> list[Event]:
    """Draw two cards. The waterbend-paid extra effect is an engine gap."""
    caster_id, _ = _tla_caster_and_id(state, "Spirit Water Revival")
    if not caster_id:
        return []
    return [Event(type=EventType.DRAW, payload={'player': caster_id, 'amount': 2})]


# --- DAY_OF_BLACK_SUN: Each creature with MV<=X loses abilities + destroyed --

def day_of_black_sun_resolve(targets: list, state: GameState) -> list[Event]:
    """Each creature with mana value X or less loses all abilities and is destroyed.

    The X value is read from the resolving spell's `x_value` if available, else
    inferred from the mana spent. Defaults to 0 if X is unknown.
    """
    caster_id, spell_id = _tla_caster_and_id(state, "Day of Black Sun")
    spell_id = spell_id or "day_of_black_sun_spell"
    if not caster_id:
        return []
    spell = state.objects.get(spell_id) if spell_id else None
    x = getattr(spell, 'x_value', 0) if spell else 0

    def _mv(s: Optional[str]) -> int:
        return sum(int(c) if c.isdigit() else 1 for c in (s or '') if c.isalnum() and c not in 'X')

    events: list[Event] = []
    for obj in state.objects.values():
        if (obj.zone == ZoneType.BATTLEFIELD
                and CardType.CREATURE in obj.characteristics.types):
            mv = _mv(obj.characteristics.mana_cost)
            if mv <= x:
                events.append(Event(
                    type=EventType.REMOVE_ABILITIES,
                    payload={'object_id': obj.id, 'duration': 'end_of_turn'},
                    source=spell_id,
                ))
                events.append(Event(
                    type=EventType.OBJECT_DESTROYED,
                    payload={'object_id': obj.id},
                    source=spell_id,
                ))
    return events


# --- COMBUSTION_TECHNIQUE: 2 + Lessons damage; if dies, exile instead --------

def _exile_if_it_would_die_this_turn(creature_id: str, source_id: str, state: GameState) -> None:
    """"If that creature would die this turn, exile it instead": a
    replacement until end of turn. A destroy or sacrifice moves the card with
    no zone change, so those mark it to be exiled as it leaves; a zone change
    from the battlefield to a graveyard is sent to exile."""
    def would_die(event: Event, st: GameState) -> bool:
        if event.payload.get('object_id') != creature_id:
            return False
        if event.type in (EventType.OBJECT_DESTROYED, EventType.SACRIFICE):
            return True
        return (event.type == EventType.ZONE_CHANGE
                and event.payload.get('from_zone_type') == ZoneType.BATTLEFIELD
                and event.payload.get('to_zone_type') == ZoneType.GRAVEYARD)

    def exile_instead(event: Event, st: GameState) -> InterceptorResult:
        creature = st.objects.get(creature_id)
        if creature is None or creature.zone != ZoneType.BATTLEFIELD:
            return InterceptorResult(action=InterceptorAction.PASS)
        if event.type == EventType.ZONE_CHANGE:
            moved = event.copy()
            moved.payload['to_zone_type'] = ZoneType.EXILE
            moved.payload['to_zone'] = 'exile'
            return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=moved)
        creature.state._exile_on_leave_battlefield = True
        return InterceptorResult(action=InterceptorAction.PASS)

    interceptor = Interceptor(id=new_id(), source=source_id, controller=state.objects[creature_id].controller,
                              priority=InterceptorPriority.TRANSFORM, filter=would_die, handler=exile_instead,
                              duration='end_of_turn')
    interceptor.timestamp = state.next_timestamp()
    state.interceptors[interceptor.id] = interceptor


def combustion_technique_resolve(targets: list, state: GameState) -> list[Event]:
    """Deal (2 + Lessons in your graveyard) damage to target creature; if it
    would die this turn, it is exiled instead."""
    caster_id, spell_id = _tla_caster_and_id(state, "Combustion Technique")
    spell_id = spell_id or "combustion_technique_spell"
    if not caster_id:
        return []
    if not targets or not targets[0]:
        return []
    tid, is_player = normalize_target(targets[0][0], state)
    target = state.objects.get(tid)
    if is_player or target is None or target.zone != ZoneType.BATTLEFIELD:
        return []
    _exile_if_it_would_die_this_turn(tid, spell_id, state)
    damage = 2 + _tla_count_lessons_in_graveyard(state, caster_id)
    return [Event(
        type=EventType.DAMAGE,
        payload={'target': tid, 'amount': damage, 'is_combat': False, 'source': spell_id},
        source=spell_id,
    )]


def _nonland_permanent(**kwargs) -> TargetFilter:
    """A target filter for a nonland permanent."""
    return TargetFilter(
        types={CardType.CREATURE, CardType.ARTIFACT, CardType.ENCHANTMENT, CardType.PLANESWALKER},
        custom_filter=lambda o, st: CardType.LAND not in o.characteristics.types,
        **kwargs,
    )


def _bounce(obj_id: str, state: GameState, source_id: str) -> Event:
    owner = state.objects[obj_id].owner
    return Event(type=EventType.ZONE_CHANGE,
                 payload={'object_id': obj_id, 'from_zone_type': ZoneType.BATTLEFIELD,
                          'to_zone_type': ZoneType.HAND, 'to_zone': f'hand_{owner}'},
                 source=source_id)


def boomerang_basics_resolve(targets: list, state: GameState) -> list[Event]:
    """Return the nonland permanent to its owner's hand; draw if you controlled it."""
    caster_id, spell_id = _tla_caster_and_id(state, "Boomerang Basics")
    events = []
    for group in targets or []:
        for target in group or []:
            tid, is_player = normalize_target(target, state)
            obj = state.objects.get(tid)
            if is_player or obj is None or obj.zone != ZoneType.BATTLEFIELD or CardType.LAND in obj.characteristics.types:
                continue
            controlled = obj.controller == caster_id
            events.append(_bounce(tid, state, spell_id))
            if controlled:
                events.append(Event(type=EventType.DRAW, payload={'player': caster_id, 'amount': 1}, source=spell_id))
    return events


def _counter_unless_pays(name: str, cost_text: str):
    """"Counter target spell unless its controller pays <cost>": the target's
    controller is asked when the mana is there; paid, the mana is spent."""
    from src.engine.mana import ManaCost
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    cost = ManaCost.parse(cost_text)

    def resolve(targets: list, state: GameState) -> list[Event]:
        caster_id, spell_id = _tla_caster_and_id(state, name)
        for group in targets or []:
            for target in group or []:
                tid, _ = normalize_target(target, state)
                victim = state.objects.get(tid)
                if victim is None or victim.zone != ZoneType.STACK:
                    continue
                counter = Event(type=EventType.COUNTER, payload={'spell_id': tid}, source=spell_id)
                payer = victim.controller
                if not state._game.mana_system.can_cast(payer, cost):
                    return [counter]

                def answered(choice, selected, st: GameState, counter=counter, payer=payer) -> list[Event]:
                    if selected and selected[0] is True and st._game.mana_system.pay_cost(payer, cost):
                        return []
                    return [counter]

                return create_choice_and_resolve(
                    state, choice_type="shockland", player_id=payer,
                    prompt=f"Pay {cost_text} so {victim.name} is not countered?",
                    options=[True, False], source_id=spell_id, handler=answered, heuristic_pick=[True],
                )
        return []
    return resolve


def _may_discard_then(player_id: str, state: GameState, source_id: str, prompt: str,
                      then: Callable[[GameState], list[Event]]) -> list[Event]:
    """"You may discard a card. If you do, <then>": the player picks a card
    from their hand or none (the bot discards a land when it has one)."""
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    hand = state.zones.get(f"hand_{player_id}")
    cards = [state.objects[oid] for oid in (hand.objects if hand else [])]
    if not cards:
        return []

    def discarded(choice, selected, st: GameState) -> list[Event]:
        card = st.objects.get(selected[0]) if selected and selected[0] != "none" else None
        if card is None or card.zone != ZoneType.HAND:
            return []
        return [Event(type=EventType.DISCARD, payload={'player': player_id, 'object_id': card.id},
                      source=source_id)] + then(st)

    land = next((c for c in cards if CardType.LAND in c.characteristics.types), None)
    return create_choice_and_resolve(
        state, choice_type="target", player_id=player_id, prompt=prompt,
        options=[{"id": "none", "label": "Don't discard", "name": "Don't discard"}]
                + [{"id": c.id, "label": c.name, "name": c.name} for c in cards],
        source_id=source_id, handler=discarded, heuristic_pick=[land.id if land else "none"],
    )


def abandon_attachments_resolve(targets: list, state: GameState) -> list[Event]:
    caster_id, spell_id = _tla_caster_and_id(state, "Abandon Attachments")
    return _may_discard_then(
        caster_id, state, spell_id, "Abandon Attachments: discard a card to draw two?",
        lambda st: [Event(type=EventType.DRAW, payload={'player': caster_id, 'amount': 2}, source=spell_id)],
    )


def _discard_a_card(player_id: str, state: GameState, source_id: str, prompt: str) -> list[Event]:
    """The player discards a card of their choice (the bot: a land if it has
    one, else its costliest card)."""
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    hand = state.zones.get(f"hand_{player_id}")
    cards = [state.objects[oid] for oid in (hand.objects if hand else [])]
    if not cards:
        return []

    def discarded(choice, selected, st: GameState) -> list[Event]:
        card = st.objects.get(selected[0]) if selected else None
        if card is None or card.zone != ZoneType.HAND:
            return []
        return [Event(type=EventType.DISCARD, payload={'player': player_id, 'object_id': card.id}, source=source_id)]

    lands = [c for c in cards if CardType.LAND in c.characteristics.types]
    pick = lands[0] if lands else max(cards, key=_mana_value)
    return create_choice_and_resolve(
        state, choice_type="discard", player_id=player_id, prompt=prompt,
        options=[{"id": c.id, "label": c.name, "name": c.name} for c in cards],
        source_id=source_id, handler=discarded, heuristic_pick=[pick.id],
    )


def _optional_cost_on_cast(obj: GameObject, cost_text: str, prompt: str, mark: str) -> Interceptor:
    """An optional additional mana cost ("Kicker {4}") asked as the spell is
    cast. The cast path offers no optional cost, so the card hears its own
    CAST, before any player has priority, and asks its caster to pay
    ``cost_text`` too; paid, ``obj.state.<mark>`` is True for its resolve."""
    from src.engine.mana import ManaCost
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    cost = ManaCost.parse(cost_text)

    def cast_filter(event: Event, st: GameState) -> bool:
        return event.type == EventType.CAST and event.payload.get('spell_id') == obj.id

    def paid(choice, selected, st: GameState) -> list[Event]:
        if selected and selected[0] is True and st._game.mana_system.pay_cost(choice.player, cost, for_card=obj):
            setattr(obj.state, mark, True)
        return []

    def ask(event: Event, st: GameState) -> InterceptorResult:
        setattr(obj.state, mark, False)
        caster = event.payload.get('caster') or obj.controller
        mana = st._game.mana_system
        if not mana.can_cast(caster, cost, for_card=obj):
            return InterceptorResult(action=InterceptorAction.REACT)
        events = create_choice_and_resolve(
            st, choice_type="shockland", player_id=caster, prompt=prompt,
            options=[True, False], source_id=obj.id, handler=paid, heuristic_pick=[True],
        )
        return InterceptorResult(action=InterceptorAction.REACT, new_events=events)

    return Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                       priority=InterceptorPriority.REACT, filter=cast_filter, handler=ask,
                       duration='forever')


def _tla_damage_resolve(name: str, amount: Callable[[GameObject], int], *, creatures_only: bool = False):
    """A burn spell's resolve: ``amount(spell)`` damage to each chosen target
    still on the battlefield (or a player), from the spell."""
    def resolve(targets: list, state: GameState) -> list[Event]:
        caster_id, spell_id = _tla_caster_and_id(state, name)
        spell = state.objects.get(spell_id) if spell_id else None
        if spell is None:
            return []
        events = []
        for group in targets or []:
            for target in group or []:
                tid, is_player = normalize_target(target, state)
                if not is_player:
                    obj = state.objects.get(tid)
                    if obj is None or obj.zone != ZoneType.BATTLEFIELD:
                        continue
                    if creatures_only and CardType.CREATURE not in obj.characteristics.types:
                        continue
                events.append(Event(type=EventType.DAMAGE,
                                    payload={'target': tid, 'amount': amount(spell), 'is_combat': False,
                                             'is_player': is_player, 'source': spell.id},
                                    source=spell.id, controller=caster_id))
        return events
    return resolve


# --- FIRE_NATION_ATTACKS: Create two 2/2 red Soldier tokens (no firebending kw)

def fire_nation_attacks_resolve(targets: list, state: GameState) -> list[Event]:
    """Create two 2/2 red Soldier creature tokens. (Firebending granting is engine gap.)"""
    caster_id, spell_id = _tla_caster_and_id(state, "Fire Nation Attacks")
    spell_id = spell_id or "fire_nation_attacks_spell"
    if not caster_id:
        return []
    events: list[Event] = []
    for _ in range(2):
        events.append(Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Soldier Token',
                'controller': caster_id,
                'power': 2,
                'toughness': 2,
                'types': [CardType.CREATURE],
                'subtypes': ['Soldier'],
                'colors': [Color.RED],
                'is_token': True,
            },
            source=spell_id,
            controller=caster_id,
        ))
    return events


# --- THE_LAST_AGNI_KAI: fight (excess damage->{R} is engine gap) -------------

def the_last_agni_kai_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature you control fights target creature an opponent controls.

    Phase 5b: consume the cast-time targets picked via PendingChoice.
    targets[0] = your creature, targets[1] = opponent's creature.
    """
    caster_id, spell_id = _tla_caster_and_id(state, "The Last Agni Kai")
    spell_id = spell_id or "the_last_agni_kai_spell"
    if not caster_id:
        return []
    if not targets or len(targets) < 2 or not targets[0] or not targets[1]:
        return []
    own_id, own_is_player = normalize_target(targets[0][0], state)
    opp_id, opp_is_player = normalize_target(targets[1][0], state)
    if own_is_player or opp_is_player:
        return []
    return [Event(
        type=EventType.FIGHT,
        payload={'attacker': own_id, 'defender': opp_id},
        source=spell_id,
    )]


# --- ALLIES_AT_LAST: Up to two of your creatures each deal P damage to a target

def allies_at_last_resolve(targets: list, state: GameState) -> list[Event]:
    """Up to two of your creatures each deal damage equal to their power to target opp creature.

    Phase 5b: consume the cast-time targets picked via PendingChoice.
    targets[0] = up to 2 of your creatures, targets[1] = target opponent creature.
    """
    caster_id, spell_id = _tla_caster_and_id(state, "Allies at Last")
    spell_id = spell_id or "allies_at_last_spell"
    if not caster_id:
        return []
    if not targets or len(targets) < 2 or not targets[1]:
        return []
    opp_id, opp_is_player = normalize_target(targets[1][0], state)
    if opp_is_player:
        return []
    # targets[0] = up to two creatures you control. May be empty (up_to count).
    own_picks: list[str] = []
    if targets[0]:
        for entry in targets[0]:
            own_id, own_is_player = normalize_target(entry, state)
            if not own_is_player:
                own_picks.append(own_id)
    if not own_picks:
        return []
    events: list[Event] = []
    for src in own_picks:
        src_obj = state.objects.get(src)
        try:
            p = get_power(src_obj, state) if src_obj else 0
        except Exception:
            p = 0
        amt = max(0, p or 0)
        if amt > 0:
            events.append(Event(
                type=EventType.DAMAGE,
                payload={'target': opp_id, 'amount': amt, 'is_combat': False},
                source=src,
            ))
    return events


# --- PILLAR_LAUNCH: +2/+2, gain reach, untap ----------------------------------

def pillar_launch_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature gets +2/+2 and gains reach until EOT. Untap it.

    Phase 5b: consume the cast-time target picked via PendingChoice.
    """
    caster_id, spell_id = _tla_caster_and_id(state, "Pillar Launch")
    spell_id = spell_id or "pillar_launch_spell"
    if not caster_id:
        return []
    if not targets or not targets[0]:
        return []
    tid, is_player = normalize_target(targets[0][0], state)
    if is_player:
        return []
    return [
        Event(
            type=EventType.PT_MODIFICATION,
            payload={'object_id': tid, 'power_mod': 2, 'toughness_mod': 2, 'duration': 'end_of_turn'},
            source=spell_id,
        ),
        Event(
            type=EventType.GRANT_KEYWORD,
            payload={'object_id': tid, 'keyword': 'reach', 'duration': 'end_of_turn'},
            source=spell_id,
        ),
        Event(type=EventType.UNTAP, payload={'object_id': tid}, source=spell_id),
    ]


# --- ROCKY_REBUKE: Your creature deals damage equal to its power -------------

def rocky_rebuke_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature you control deals damage equal to its power to target opp creature.

    Phase 5b: consume the cast-time targets picked via PendingChoice.
    targets[0] = your creature, targets[1] = opponent's creature.
    """
    caster_id, spell_id = _tla_caster_and_id(state, "Rocky Rebuke")
    spell_id = spell_id or "rocky_rebuke_spell"
    if not caster_id:
        return []
    if not targets or len(targets) < 2 or not targets[0] or not targets[1]:
        return []
    own_id, own_is_player = normalize_target(targets[0][0], state)
    opp_id, opp_is_player = normalize_target(targets[1][0], state)
    if own_is_player or opp_is_player:
        return []
    own_obj = state.objects.get(own_id)
    if own_obj is None:
        return []
    try:
        p = get_power(own_obj, state)
    except Exception:
        p = 0
    amt = max(0, p or 0)
    if amt <= 0:
        return []
    return [Event(
        type=EventType.DAMAGE,
        payload={'target': opp_id, 'amount': amt, 'is_combat': False},
        source=own_id,
    )]


# --- SEISMIC_SENSE: top X (lands), reveal a creature/land into hand ---------

def seismic_sense_resolve(targets: list, state: GameState) -> list[Event]:
    """Look at the top X cards (X = lands), put a creature/land card into hand, rest random bottom."""
    caster_id, spell_id = _tla_caster_and_id(state, "Seismic Sense")
    spell_id = spell_id or "seismic_sense_spell"
    if not caster_id:
        return []
    lands = sum(
        1 for obj in state.objects.values()
        if (obj.zone == ZoneType.BATTLEFIELD and obj.controller == caster_id
            and CardType.LAND in obj.characteristics.types)
    )
    if lands == 0:
        return []
    library = state.zones.get(f'library_{caster_id}')
    if library is None or not library.objects:
        return []
    top_ids = list(library.objects[:lands])
    if not top_ids:
        return []
    chosen: Optional[str] = None
    rest: list[str] = []
    for tid in top_ids:
        obj = state.objects.get(tid)
        if chosen is None and obj is not None:
            types = obj.characteristics.types
            if CardType.CREATURE in types or CardType.LAND in types:
                chosen = tid
                continue
        rest.append(tid)
    import random as _random
    _random.shuffle(rest)
    events: list[Event] = []
    if chosen is not None:
        events.append(Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': chosen,
                'to_zone': f'hand_{caster_id}',
                'to_zone_type': ZoneType.HAND,
            },
            source=spell_id,
        ))
    for r_id in rest:
        events.append(Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': r_id,
                'to_zone': f'library_{caster_id}',
                'to_zone_type': ZoneType.LIBRARY,
                'position': 'bottom',
            },
            source=spell_id,
        ))
    return events


# =============================================================================
# CARD DEFINITIONS
# =============================================================================

AANGS_JOURNEY = make_sorcery(
    name="Aang's Journey",
    mana_cost="{2}",
    colors=set(),
    text="Kicker {2} (You may pay an additional {2} as you cast this spell.)\nSearch your library for a basic land card. If this spell was kicked, instead search your library for a basic land card and a Shrine card. Reveal those cards, put them into your hand, then shuffle.\nYou gain 2 life.",
    subtypes={"Lesson"},
)

ENERGYBENDING = make_instant(
    name="Energybending",
    mana_cost="{2}",
    colors=set(),
    text="Lands you control gain all basic land types until end of turn.\nDraw a card.",
    subtypes={"Lesson"},
)

ZUKOS_EXILE = make_instant(
    name="Zuko's Exile",
    mana_cost="{5}",
    colors=set(),
    text="Exile target artifact, creature, or enchantment. Its controller creates a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
    subtypes={"Lesson"},
)

AANG_THE_LAST_AIRBENDER = make_creature(
    name="Aang, the Last Airbender",
    power=3, toughness=2,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Avatar", "Human"},
    supertypes={"Legendary"},
    text="Flying\nWhen Aang enters, airbend up to one other target nonland permanent. (Exile it. While it's exiled, its owner may cast it for {2} rather than its mana cost.)\nWhenever you cast a Lesson spell, Aang gains lifelink until end of turn.",
    setup_interceptors=aang_the_last_airbender_setup,
)


def _permanent_spell_resolves_by_entering(targets: list, state: GameState) -> list[Event]:
    """A permanent spell does nothing as it resolves but enter. Without a
    resolve, the stack runs the card's text through its spell text resolver
    (src/engine/stack.py, SpellBuilder.cast_spell): Aang's Iceberg asked for
    a stray scry 2 as it resolved, and a Class made a stray token."""
    return []

AANGS_ICEBERG = make_enchantment(
    name="Aang's Iceberg",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="Flash\nWhen this enchantment enters, exile up to one other target nonland permanent until this enchantment leaves the battlefield.\nWaterbend {3}: Sacrifice this enchantment. If you do, scry 2. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=aangs_iceberg_setup,
)
AANGS_ICEBERG.resolve = _permanent_spell_resolves_by_entering

AIRBENDER_ASCENSION = make_enchantment(
    name="Airbender Ascension",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="When this enchantment enters, airbend up to one target creature.\nWhenever a creature you control enters, put a quest counter on this enchantment.\nAt the beginning of your end step, if this enchantment has four or more quest counters on it, exile up to one target creature you control, then return it to the battlefield under its owner's control.",
    setup_interceptors=airbender_ascension_setup,
)

def _airbenders_reversal_mode_destroy(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Destroy target attacking creature."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and getattr(o.state, 'attacking', False))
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
        prompt="Airbender's Reversal: destroy attacking creature",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


def _airbenders_reversal_mode_airbend(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Airbend target creature you control (exile + alt-cast for {2}).
    Engine gap: Airbend's alt-cost is partial; emit EXILE marker for now.
    """
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and o.controller == caster_id)
    ]
    if not legal:
        return []
    def _on_target(ch, selected, st):
        if not selected:
            return []
        return [Event(
            type=EventType.EXILE,
            payload={'object_id': selected[0], 'airbend': True},
            source=spell_id, controller=caster_id,
        )]
    tc = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Airbender's Reversal: airbend your creature",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


AIRBENDERS_REVERSAL = make_instant(
    name="Airbender's Reversal",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Choose one —\n• Destroy target attacking creature.\n• Airbend target creature you control. (Exile it. While it's exiled, its owner may cast it for {2} rather than its mana cost.)",
    subtypes={"Lesson"},
    resolve=make_modal_resolve(
        "Airbender's Reversal",
        modes=[
            ("Destroy target attacking creature", _airbenders_reversal_mode_destroy),
            ("Airbend target creature you control", _airbenders_reversal_mode_airbend),
        ],
        min_modes=1, max_modes=1,
    ),
)

AIRBENDING_LESSON = make_instant(
    name="Airbending Lesson",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="Airbend target nonland permanent. (Exile it. While it's exiled, its owner may cast it for {2} rather than its mana cost.)\nDraw a card.",
    subtypes={"Lesson"},
)

APPA_LOYAL_SKY_BISON = make_creature(
    name="Appa, Loyal Sky Bison",
    power=4, toughness=4,
    mana_cost="{4}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Bison"},
    supertypes={"Legendary"},
    text="Flying\nWhenever Appa enters or attacks, choose one —\n• Target creature you control gains flying until end of turn.\n• Airbend another target nonland permanent you control. (Exile it. While it's exiled, its owner may cast it for {2} rather than its mana cost.)",
    setup_interceptors=appa_loyal_sky_bison_setup,
)

APPA_STEADFAST_GUARDIAN = make_creature(
    name="Appa, Steadfast Guardian",
    power=3, toughness=4,
    mana_cost="{2}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Bison"},
    supertypes={"Legendary"},
    text="Flash\nFlying\nWhen Appa enters, airbend any number of other target nonland permanents you control. (Exile them. While each one is exiled, its owner may cast it for {2} rather than its mana cost.)\nWhenever you cast a spell from exile, create a 1/1 white Ally creature token.",
    setup_interceptors=appa_steadfast_guardian_setup,
)

AVATAR_ENTHUSIASTS = make_creature(
    name="Avatar Enthusiasts",
    power=2, toughness=2,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Peasant"},
    text="Whenever another Ally you control enters, put a +1/+1 counter on this creature.",
    setup_interceptors=avatar_enthusiasts_setup,
)

AVATARS_WRATH = make_sorcery(
    name="Avatar's Wrath",
    mana_cost="{2}{W}{W}",
    colors={Color.WHITE},
    text="Choose up to one target creature, then airbend all other creatures. (Exile them. While each one is exiled, its owner may cast it for {2} rather than its mana cost.)\nUntil your next turn, your opponents can't cast spells from anywhere other than their hands.\nExile Avatar's Wrath.",
)

COMPASSIONATE_HEALER = make_creature(
    name="Compassionate Healer",
    power=2, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Cleric", "Human"},
    text="Whenever this creature becomes tapped, you gain 1 life and scry 1. (Look at the top card of your library. You may put it on the bottom.)",
    setup_interceptors=compassionate_healer_setup,
)

CURIOUS_FARM_ANIMALS = make_creature(
    name="Curious Farm Animals",
    power=1, toughness=1,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Bird", "Boar", "Elk", "Ox"},
    text="When this creature dies, you gain 3 life.\n{2}, Sacrifice this creature: Destroy up to one target artifact or enchantment.",
    setup_interceptors=curious_farm_animals_setup,
)

DESTINED_CONFRONTATION = make_sorcery(
    name="Destined Confrontation",
    mana_cost="{2}{W}{W}",
    colors={Color.WHITE},
    text="Each player chooses any number of creatures they control with total power 4 or less, then sacrifices all other creatures they control.",
)

EARTH_KINGDOM_JAILER = make_creature(
    name="Earth Kingdom Jailer",
    power=3, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Soldier"},
    text="When this creature enters, exile up to one target artifact, creature, or enchantment an opponent controls with mana value 3 or greater until this creature leaves the battlefield.",
    setup_interceptors=earth_kingdom_jailer_setup,
)

EARTH_KINGDOM_PROTECTORS = make_creature(
    name="Earth Kingdom Protectors",
    power=1, toughness=1,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Soldier"},
    text="Vigilance\nSacrifice this creature: Another target Ally you control gains indestructible until end of turn. (Damage and effects that say \"destroy\" don't destroy it.)",
    setup_interceptors=earth_kingdom_protectors_setup,
)

ENTER_THE_AVATAR_STATE = make_instant(
    name="Enter the Avatar State",
    mana_cost="{W}",
    colors={Color.WHITE},
    text="Until end of turn, target creature you control becomes an Avatar in addition to its other types and gains flying, first strike, lifelink, and hexproof. (A creature with hexproof can't be the target of spells or abilities your opponents control.)",
    subtypes={"Lesson"},
    resolve=enter_the_avatar_state_resolve,
    target_requirements=[target_creature(count=1, controller='you')],
)

FANCY_FOOTWORK = make_instant(
    name="Fancy Footwork",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="Untap one or two target creatures. They each get +2/+2 until end of turn.",
    subtypes={"Lesson"},
)

GATHER_THE_WHITE_LOTUS = make_sorcery(
    name="Gather the White Lotus",
    mana_cost="{4}{W}",
    colors={Color.WHITE},
    text="Create a 1/1 white Ally creature token for each Plains you control. Scry 2. (Look at the top two cards of your library, then put any number of them on the bottom and the rest on top in any order.)",
)

GLIDER_KIDS = make_creature(
    name="Glider Kids",
    power=2, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Pilot"},
    text="Flying\nWhen this creature enters, scry 1. (Look at the top card of your library. You may put it on the bottom.)",
    setup_interceptors=glider_kids_setup,
)

GLIDER_STAFF = make_artifact(
    name="Glider Staff",
    mana_cost="{2}{W}",
    text="When this Equipment enters, airbend up to one target creature. (Exile it. While it's exiled, its owner may cast it for {2} rather than its mana cost.)\nEquipped creature gets +1/+1 and has flying.\nEquip {2}",
    subtypes={"Equipment"},
    setup_interceptors=glider_staff_setup,
)

HAKODA_SELFLESS_COMMANDER = make_creature(
    name="Hakoda, Selfless Commander",
    power=3, toughness=5,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="Vigilance\nYou may look at the top card of your library any time.\nYou may cast Ally spells from the top of your library.\nSacrifice Hakoda: Creatures you control get +0/+5 and gain indestructible until end of turn.",
    setup_interceptors=hakoda_selfless_commander_setup,
)

INVASION_REINFORCEMENTS = make_creature(
    name="Invasion Reinforcements",
    power=1, toughness=1,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    text="Flash\nWhen this creature enters, create a 1/1 white Ally creature token.",
    setup_interceptors=invasion_reinforcements_setup,
)

JEONG_JEONGS_DESERTERS = make_creature(
    name="Jeong Jeong's Deserters",
    power=1, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Rebel"},
    text="When this creature enters, put a +1/+1 counter on target creature.",
    setup_interceptors=jeong_jeongs_deserters_setup,
)

KYOSHI_WARRIORS = make_creature(
    name="Kyoshi Warriors",
    power=3, toughness=3,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    text="When this creature enters, create a 1/1 white Ally creature token.",
    setup_interceptors=kyoshi_warriors_setup,
)

THE_LEGEND_OF_YANGCHEN = make_creature(
    name="The Legend of Yangchen",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Legendary", "Saga"},
    text="",
)

MASTER_PIANDAO = make_creature(
    name="Master Piandao",
    power=4, toughness=4,
    mana_cost="{4}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="First strike\nWhenever Master Piandao attacks, look at the top four cards of your library. You may reveal an Ally, Equipment, or Lesson card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.",
    setup_interceptors=master_piandao_setup,
)

MOMO_FRIENDLY_FLIER = make_creature(
    name="Momo, Friendly Flier",
    power=1, toughness=1,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Bat", "Lemur"},
    supertypes={"Legendary"},
    text="Flying\nThe first non-Lemur creature spell with flying you cast during each of your turns costs {1} less to cast.\nWhenever another creature you control with flying enters, Momo gets +1/+1 until end of turn.",
    setup_interceptors=momo_friendly_flier_setup,
)

MOMO_PLAYFUL_PET = make_creature(
    name="Momo, Playful Pet",
    power=1, toughness=1,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Bat", "Lemur"},
    supertypes={"Legendary"},
    text="Flying, vigilance\nWhen Momo leaves the battlefield, choose one —\n• Create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\n• Put a +1/+1 counter on target creature you control.\n• Scry 2.",
    setup_interceptors=momo_playful_pet_setup,
)

PATH_TO_REDEMPTION = make_enchantment(
    name="Path to Redemption",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Enchant creature\nEnchanted creature can't attack or block.\n{5}, Sacrifice this Aura: Exile enchanted creature. Create a 1/1 white Ally creature token. Activate only during your turn.",
    subtypes={"Aura"},
    setup_interceptors=path_to_redemption_setup,
)

RABAROO_TROOP = make_creature(
    name="Rabaroo Troop",
    power=3, toughness=5,
    mana_cost="{3}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Kangaroo", "Rabbit"},
    text="Landfall — Whenever a land you control enters, this creature gains flying until end of turn and you gain 1 life.\nPlainscycling {2} ({2}, Discard this card: Search your library for a Plains card, reveal it, put it into your hand, then shuffle.)",
    setup_interceptors=rabaroo_troop_setup,
)
RABAROO_TROOP.setup_in_hand = _make_typecycling_setup("{2}", "Plains")

RAZOR_RINGS = make_instant(
    name="Razor Rings",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Razor Rings deals 4 damage to target attacking or blocking creature. You gain life equal to the excess damage dealt this way.",
)

def _sandbenders_storm_mode_destroy(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Destroy target creature with power 4 or greater."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and getattr(o.state, 'power', 0) >= 4)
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
        prompt="Sandbenders' Storm: destroy creature with power 4+",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


# engine gap: Earthbend mechanic (land becomes 0/0 with +1/+1 counters,
# haste, return-on-death) is not fully expressed; mode 1 is left as noop.
def _sandbenders_storm_mode_earthbend(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    return []


SANDBENDERS_STORM = make_instant(
    name="Sandbenders' Storm",
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    text="Choose one—\n• Destroy target creature with power 4 or greater.\n• Earthbend 3. (Target land you control becomes a 0/0 creature with haste that's still a land. Put three +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    resolve=make_modal_resolve(
        "Sandbenders' Storm",
        modes=[
            ("Destroy target creature with power 4 or greater", _sandbenders_storm_mode_destroy),
            ("Earthbend 3 (engine gap)", _sandbenders_storm_mode_earthbend),
        ],
        min_modes=1, max_modes=1,
    ),
)

SOUTH_POLE_VOYAGER = make_creature(
    name="South Pole Voyager",
    power=2, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Scout"},
    text="Whenever this creature or another Ally you control enters, you gain 1 life. If this is the second time this ability has resolved this turn, draw a card.",
    setup_interceptors=south_pole_voyager_setup,
)

SOUTHERN_AIR_TEMPLE = make_enchantment(
    name="Southern Air Temple",
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    text="When Southern Air Temple enters, put X +1/+1 counters on each creature you control, where X is the number of Shrines you control.\nWhenever another Shrine you control enters, put a +1/+1 counter on each creature you control.",
    subtypes={"Shrine"},
    supertypes={"Legendary"},
    setup_interceptors=southern_air_temple_setup,
)

SUKI_COURAGEOUS_RESCUER = make_creature(
    name="Suki, Courageous Rescuer",
    power=2, toughness=4,
    mana_cost="{1}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="Other creatures you control get +1/+0.\nWhenever another permanent you control leaves the battlefield during your turn, create a 1/1 white Ally creature token. This ability triggers only once each turn.",
    setup_interceptors=suki_courageous_rescuer_setup,
)

TEAM_AVATAR = make_enchantment(
    name="Team Avatar",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="Whenever a creature you control attacks alone, it gets +X/+X until end of turn, where X is the number of creatures you control.\n{2}{W}, Discard this card: It deals damage equal to the number of creatures you control to target creature.",
    setup_interceptors=team_avatar_setup,
)

UNITED_FRONT = make_sorcery(
    name="United Front",
    mana_cost="{X}{W}{W}",
    colors={Color.WHITE},
    text="Create X 1/1 white Ally creature tokens, then put a +1/+1 counter on each creature you control.",
)

VENGEFUL_VILLAGERS = make_creature(
    name="Vengeful Villagers",
    power=3, toughness=3,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Citizen", "Human"},
    text="Whenever this creature attacks, choose target creature an opponent controls. Tap it, then you may sacrifice an artifact or creature. If you do, put a stun counter on the chosen creature. (If a permanent with a stun counter would become untapped, remove one from it instead.)",
    setup_interceptors=vengeful_villagers_setup,
)

WATER_TRIBE_CAPTAIN = make_creature(
    name="Water Tribe Captain",
    power=3, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Soldier"},
    text="{5}: Creatures you control get +1/+1 until end of turn.",
    setup_interceptors=water_tribe_captain_setup,
)

WATER_TRIBE_RALLIER = make_creature(
    name="Water Tribe Rallier",
    power=2, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Ally", "Human", "Soldier"},
    text="Waterbend {5}: Look at the top four cards of your library. You may reveal a creature card with power 3 or less from among them and put it into your hand. Put the rest on the bottom of your library in a random order. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=water_tribe_rallier_setup,
)

YIP_YIP = make_instant(
    name="Yip Yip!",
    mana_cost="{W}",
    colors={Color.WHITE},
    text="Target creature you control gets +2/+2 until end of turn. If that creature is an Ally, it also gains flying until end of turn.",
    subtypes={"Lesson"},
)

ACCUMULATE_WISDOM = make_instant(
    name="Accumulate Wisdom",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Look at the top three cards of your library. Put one of those cards into your hand and the rest on the bottom of your library in any order. Put each of those cards into your hand instead if there are three or more Lesson cards in your graveyard.",
    subtypes={"Lesson"},
    resolve=accumulate_wisdom_resolve,
)

BENEVOLENT_RIVER_SPIRIT = make_creature(
    name="Benevolent River Spirit",
    power=4, toughness=5,
    mana_cost="{U}{U}",
    colors={Color.BLUE},
    subtypes={"Spirit"},
    text="As an additional cost to cast this spell, waterbend {5}. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)\nFlying, ward {2} (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {2}.)\nWhen this creature enters, scry 2.",
    setup_interceptors=benevolent_river_spirit_setup,
)

BOOMERANG_BASICS = make_sorcery(
    name="Boomerang Basics",
    mana_cost="{U}",
    colors={Color.BLUE},
    text="Return target nonland permanent to its owner's hand. If you controlled that permanent, draw a card.",
    subtypes={"Lesson"},
    resolve=boomerang_basics_resolve,
    target_requirements=[TargetRequirement(filter=_nonland_permanent(), label="target nonland permanent")],
)

CRASHING_WAVE = make_sorcery(
    name="Crashing Wave",
    mana_cost="{U}{U}",
    colors={Color.BLUE},
    text="As an additional cost to cast this spell, waterbend {X}. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)\nTap up to X target creatures, then distribute three stun counters among any number of tapped creatures your opponents control. (If a permanent with a stun counter would become untapped, remove one from it instead.)",
)

EMBER_ISLAND_PRODUCTION = make_sorcery(
    name="Ember Island Production",
    mana_cost="{3}{U}{U}",
    colors={Color.BLUE},
    text="Choose one—\n• Create a token that's a copy of target creature you control, except it's not legendary and it's a 4/4 Hero in addition to its other types.\n• Create a token that's a copy of target creature an opponent controls, except it's not legendary and it's a 2/2 Coward in addition to its other types.",
)

FIRSTTIME_FLYER = make_creature(
    name="First-Time Flyer",
    power=1, toughness=2,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Human", "Pilot"},
    text="Flying\nThis creature gets +1/+1 as long as there's a Lesson card in your graveyard.",
    setup_interceptors=firsttime_flyer_setup,
)

FLEXIBLE_WATERBENDER = make_creature(
    name="Flexible Waterbender",
    power=2, toughness=5,
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Human", "Warrior"},
    text="Vigilance\nWaterbend {3}: This creature has base power and toughness 5/2 until end of turn. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=flexible_waterbender_setup,
)

FORECASTING_FORTUNE_TELLER = make_creature(
    name="Forecasting Fortune Teller",
    power=1, toughness=3,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Advisor", "Ally", "Human"},
    text="When this creature enters, create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
    setup_interceptors=forecasting_fortune_teller_setup,
)

GEYSER_LEAPER = make_creature(
    name="Geyser Leaper",
    power=4, toughness=3,
    mana_cost="{4}{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Human", "Warrior"},
    text="Flying\nWaterbend {4}: Draw a card, then discard a card. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=geyser_leaper_setup,
)

GIANT_KOI = make_creature(
    name="Giant Koi",
    power=5, toughness=7,
    mana_cost="{4}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Fish"},
    text="Waterbend {3}: This creature can't be blocked this turn. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)\nIslandcycling {2} ({2}, Discard this card: Search your library for an Island card, reveal it, put it into your hand, then shuffle.)",
    setup_interceptors=giant_koi_setup,
)
GIANT_KOI.setup_in_hand = _make_typecycling_setup("{2}", "Island")

GRANGRAN = make_creature(
    name="Gran-Gran",
    power=1, toughness=2,
    mana_cost="{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Human", "Peasant"},
    supertypes={"Legendary"},
    text="Whenever Gran-Gran becomes tapped, draw a card, then discard a card.\nNoncreature spells you cast cost {1} less to cast as long as there are three or more Lesson cards in your graveyard.",
    setup_interceptors=grangran_setup,
)
GRANGRAN.resolve = _permanent_spell_resolves_by_entering

HONEST_WORK = make_enchantment(
    name="Honest Work",
    mana_cost="{U}",
    colors={Color.BLUE},
    text="Enchant creature an opponent controls\nWhen this Aura enters, tap enchanted creature and remove all counters from it.\nEnchanted creature loses all abilities and is a Citizen with base power and toughness 1/1 and \"{T}: Add {C}\" named Humble Merchant. (It loses all other creature types and names.)",
    subtypes={"Aura"},
    setup_interceptors=honest_work_setup,
)

IGUANA_PARROT = make_creature(
    name="Iguana Parrot",
    power=2, toughness=2,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Bird", "Lizard", "Pirate"},
    text="Flying, vigilance\nProwess (Whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn.)",
)

INVASION_SUBMERSIBLE = make_artifact(
    name="Invasion Submersible",
    mana_cost="{2}{U}",
    text="When this Vehicle enters, return up to one other target nonland permanent to its owner's hand.\nExhaust — Waterbend {3}: This Vehicle becomes an artifact creature. Put three +1/+1 counters on it. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}. Activate each exhaust ability only once.)",
    subtypes={"Vehicle"},
    setup_interceptors=invasion_submersible_setup,
)

ITLL_QUENCH_YA = make_instant(
    name="It'll Quench Ya!",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Counter target spell unless its controller pays {2}.",
    subtypes={"Lesson"},
    resolve=_counter_unless_pays("It'll Quench Ya!", "{2}"),
    target_requirements=[target_spell()],
)

KATARA_BENDING_PRODIGY = make_creature(
    name="Katara, Bending Prodigy",
    power=2, toughness=3,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="At the beginning of your end step, if Katara is tapped, put a +1/+1 counter on her.\nWaterbend {6}: Draw a card. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=katara_bending_prodigy_setup,
)

KNOWLEDGE_SEEKER = make_creature(
    name="Knowledge Seeker",
    power=2, toughness=1,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Fox", "Spirit"},
    text="Vigilance\nWhenever you draw your second card each turn, put a +1/+1 counter on this creature.\nWhen this creature dies, create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
    setup_interceptors=knowledge_seeker_setup,
)

THE_LEGEND_OF_KURUK = make_creature(
    name="The Legend of Kuruk",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Legendary", "Saga"},
    text="",
)

LOST_DAYS = make_instant(
    name="Lost Days",
    mana_cost="{4}{U}",
    colors={Color.BLUE},
    text="The owner of target creature or enchantment puts it into their library second from the top or on the bottom. You create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
    subtypes={"Lesson"},
)

MASTER_PAKKU = make_creature(
    name="Master Pakku",
    power=1, toughness=3,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Advisor", "Ally", "Human"},
    supertypes={"Legendary"},
    text="Prowess (Whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn.)\nWhenever Master Pakku becomes tapped, target player mills X cards, where X is the number of Lesson cards in your graveyard. (They put the top X cards of their library into their graveyard.)",
    setup_interceptors=master_pakku_setup,
)

THE_MECHANIST_AERIAL_ARTISAN = make_creature(
    name="The Mechanist, Aerial Artisan",
    power=1, toughness=3,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Artificer", "Human"},
    supertypes={"Legendary"},
    text="Whenever you cast a noncreature spell, create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")\n{T}: Until end of turn, target artifact token you control becomes a 3/1 Construct artifact creature with flying.",
    setup_interceptors=the_mechanist_setup,
)

NORTH_POLE_PATROL = make_creature(
    name="North Pole Patrol",
    power=2, toughness=3,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Human", "Soldier"},
    text="{T}: Untap another target permanent you control.\nWaterbend {3}, {T}: Tap target creature an opponent controls. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=north_pole_patrol_setup,
)

OCTOPUS_FORM = make_instant(
    name="Octopus Form",
    mana_cost="{U}",
    colors={Color.BLUE},
    text="Target creature you control gets +1/+1 and gains hexproof until end of turn. Untap it. (It can't be the target of spells or abilities your opponents control.)",
    subtypes={"Lesson"},
    resolve=octopus_form_resolve,
    target_requirements=[target_creature(count=1, controller='you')],
)

OTTERPENGUIN = make_creature(
    name="Otter-Penguin",
    power=2, toughness=1,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Bird", "Otter"},
    text="Whenever you draw your second card each turn, this creature gets +1/+2 until end of turn and can't be blocked this turn.",
    setup_interceptors=otterpenguin_setup,
)

ROWDY_SNOWBALLERS = make_creature(
    name="Rowdy Snowballers",
    power=2, toughness=2,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Human", "Peasant"},
    text="When this creature enters, tap target creature an opponent controls and put a stun counter on it. (If a permanent with a stun counter would become untapped, remove one from it instead.)",
    setup_interceptors=rowdy_snowballers_setup,
)

SECRET_OF_BLOODBENDING = make_sorcery(
    name="Secret of Bloodbending",
    mana_cost="{U}{U}{U}{U}",
    colors={Color.BLUE},
    text="As an additional cost to cast this spell, you may waterbend {10}.\nYou control target opponent during their next combat phase. If this spell's additional cost was paid, you control that player during their next turn instead. (You see all cards that player could see and make all decisions for them.)\nExile Secret of Bloodbending.",
    subtypes={"Lesson"},
)

SERPENT_OF_THE_PASS = make_creature(
    name="Serpent of the Pass",
    power=6, toughness=5,
    mana_cost="{5}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Serpent"},
    text="If there are three or more Lesson cards in your graveyard, you may cast this spell as though it had flash.\nThis spell costs {1} less to cast for each noncreature, nonland card in your graveyard.",
    setup_interceptors=serpent_of_the_pass_setup,
)

SOKKAS_HAIKU = make_instant(
    name="Sokka's Haiku",
    mana_cost="{3}{U}{U}",
    colors={Color.BLUE},
    text="Counter target spell.\nDraw a card, then mill three cards.\nUntap target land.",
    subtypes={"Lesson"},
)

THE_SPIRIT_OASIS = make_enchantment(
    name="The Spirit Oasis",
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    text="When The Spirit Oasis enters, draw a card for each Shrine you control.\nWhenever another Shrine you control enters, draw a card.",
    subtypes={"Shrine"},
    supertypes={"Legendary"},
    setup_interceptors=the_spirit_oasis_setup,
)

SPIRIT_WATER_REVIVAL = make_sorcery(
    name="Spirit Water Revival",
    mana_cost="{1}{U}{U}",
    colors={Color.BLUE},
    text="As an additional cost to cast this spell, you may waterbend {6}. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)\nDraw two cards. If this spell's additional cost was paid, instead shuffle your graveyard into your library, draw seven cards, and you have no maximum hand size for the rest of the game.\nExile Spirit Water Revival.",
    resolve=spirit_water_revival_resolve,
)

TEO_SPIRITED_GLIDER = make_creature(
    name="Teo, Spirited Glider",
    power=1, toughness=4,
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Human", "Pilot"},
    supertypes={"Legendary"},
    text="Flying\nWhenever one or more creatures you control with flying attack, draw a card, then discard a card. When you discard a nonland card this way, put a +1/+1 counter on target creature you control.",
    setup_interceptors=teo_spirited_glider_setup,
)

TIGERSEAL = make_creature(
    name="Tiger-Seal",
    power=3, toughness=3,
    mana_cost="{U}",
    colors={Color.BLUE},
    subtypes={"Cat", "Seal"},
    text="Vigilance\nAt the beginning of your upkeep, tap this creature.\nWhenever you draw your second card each turn, untap this creature.",
    setup_interceptors=tigerseal_setup,
)

TY_LEE_CHI_BLOCKER = make_creature(
    name="Ty Lee, Chi Blocker",
    power=2, toughness=1,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Human", "Performer"},
    supertypes={"Legendary"},
    text="Flash\nProwess (Whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn.)\nWhen Ty Lee enters, tap up to one target creature. It doesn't untap during its controller's untap step for as long as you control Ty Lee.",
    setup_interceptors=ty_lee_chi_blocker_setup,
)

THE_UNAGI_OF_KYOSHI_ISLAND = make_creature(
    name="The Unagi of Kyoshi Island",
    power=5, toughness=5,
    mana_cost="{3}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Serpent"},
    supertypes={"Legendary"},
    text="Flash\nWard—Waterbend {4}. (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {4}. They can tap their artifacts and creatures to help. Each one pays for {1}.)\nWhenever an opponent draws their second card each turn, you draw two cards.",
    setup_interceptors=the_unagi_of_kyoshi_island_setup,
)

WAN_SHI_TONG_LIBRARIAN = make_creature(
    name="Wan Shi Tong, Librarian",
    power=1, toughness=1,
    mana_cost="{X}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Bird", "Spirit"},
    supertypes={"Legendary"},
    text="Flash\nFlying, vigilance\nWhen Wan Shi Tong enters, put X +1/+1 counters on him. Then draw half X cards, rounded down.\nWhenever an opponent searches their library, put a +1/+1 counter on Wan Shi Tong and draw a card.",
    setup_interceptors=wan_shi_tong_librarian_setup,
)

WATERBENDER_ASCENSION = make_enchantment(
    name="Waterbender Ascension",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Whenever a creature you control deals combat damage to a player, put a quest counter on this enchantment. Then if it has four or more quest counters on it, draw a card.\nWaterbend {4}: Target creature can't be blocked this turn. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=waterbender_ascension_setup,
)

WATERBENDING_LESSON = make_sorcery(
    name="Waterbending Lesson",
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    text="Draw three cards. Then discard a card unless you waterbend {2}. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    subtypes={"Lesson"},
)

WATERBENDING_SCROLL = make_artifact(
    name="Waterbending Scroll",
    mana_cost="{1}{U}",
    text="{6}, {T}: Draw a card. This ability costs {1} less to activate for each Island you control.",
    setup_interceptors=waterbending_scroll_setup,
)

WATERY_GRASP = make_enchantment(
    name="Watery Grasp",
    mana_cost="{U}",
    colors={Color.BLUE},
    text="Enchant creature\nEnchanted creature doesn't untap during its controller's untap step.\nWaterbend {5}: Enchanted creature's owner shuffles it into their library. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    subtypes={"Aura"},
    setup_interceptors=watery_grasp_setup,
)

YUE_THE_MOON_SPIRIT = make_creature(
    name="Yue, the Moon Spirit",
    power=3, toughness=3,
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    subtypes={"Ally", "Spirit"},
    supertypes={"Legendary"},
    text="Flying, vigilance\nWaterbend {5}, {T}: You may cast a noncreature spell from your hand without paying its mana cost. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=yue_the_moon_spirit_setup,
)

AZULA_ALWAYS_LIES = make_instant(
    name="Azula Always Lies",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Choose one or both —\n• Target creature gets -1/-1 until end of turn.\n• Put a +1/+1 counter on target creature.",
    subtypes={"Lesson"},
)

AZULA_ON_THE_HUNT = make_creature(
    name="Azula, On the Hunt",
    power=4, toughness=3,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Human", "Noble"},
    supertypes={"Legendary"},
    text="Firebending 2 (Whenever this creature attacks, add {R}{R}. This mana lasts until end of combat.)\nWhenever Azula attacks, you lose 1 life and create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
    setup_interceptors=azula_on_the_hunt_setup,
)

BEETLEHEADED_MERCHANTS = make_creature(
    name="Beetle-Headed Merchants",
    power=5, toughness=4,
    mana_cost="{4}{B}",
    colors={Color.BLACK},
    subtypes={"Citizen", "Human"},
    text="Whenever this creature attacks, you may sacrifice another creature or artifact. If you do, draw a card and put a +1/+1 counter on this creature.",
    setup_interceptors=beetleheaded_merchants_setup,
)

BOILING_ROCK_RIOTER = make_creature(
    name="Boiling Rock Rioter",
    power=3, toughness=3,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Ally", "Human", "Rogue"},
    text="Firebending 1 (Whenever this creature attacks, add {R}. This mana lasts until end of combat.)\nTap an untapped Ally you control: Exile target card from a graveyard.\nWhenever this creature attacks, you may cast an Ally spell from among cards you own exiled with this creature.",
    setup_interceptors=boiling_rock_rioter_setup,
)

BUZZARDWASP_COLONY = make_creature(
    name="Buzzard-Wasp Colony",
    power=2, toughness=2,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Bird", "Insect"},
    text="Flying\nWhen this creature enters, you may sacrifice an artifact or creature. If you do, draw a card.\nWhenever another creature you control dies, if it had counters on it, put its counters on this creature.",
    setup_interceptors=buzzardwasp_colony_setup,
)

CALLOUS_INSPECTOR = make_creature(
    name="Callous Inspector",
    power=1, toughness=1,
    mana_cost="{B}",
    colors={Color.BLACK},
    subtypes={"Human", "Soldier"},
    text="Menace (This creature can't be blocked except by two or more creatures.)\nWhen this creature dies, it deals 1 damage to you. Create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
    setup_interceptors=callous_inspector_setup,
)

CANYON_CRAWLER = make_creature(
    name="Canyon Crawler",
    power=6, toughness=6,
    mana_cost="{4}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Beast", "Spider"},
    text="Deathtouch\nWhen this creature enters, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\nSwampcycling {2} ({2}, Discard this card: Search your library for a Swamp card, reveal it, put it into your hand, then shuffle.)",
    setup_interceptors=canyon_crawler_setup,
)
CANYON_CRAWLER.setup_in_hand = _make_typecycling_setup("{2}", "Swamp")

CATGATOR = make_creature(
    name="Cat-Gator",
    power=3, toughness=2,
    mana_cost="{6}{B}",
    colors={Color.BLACK},
    subtypes={"Crocodile", "Fish"},
    text="Lifelink\nWhen this creature enters, it deals damage equal to the number of Swamps you control to any target.",
    setup_interceptors=catgator_setup,
)

CORRUPT_COURT_OFFICIAL = make_creature(
    name="Corrupt Court Official",
    power=1, toughness=1,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Advisor", "Human"},
    text="When this creature enters, target opponent discards a card.",
    setup_interceptors=corrupt_court_official_setup,
)

def _dai_li_mode_discard(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Target opponent reveals hand; you pick nonland permanent; they discard.
    Engine gap: full reveal-and-pick flow not modeled.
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
        prompt="Dai Li Indoctrination: choose target opponent",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


# engine gap: Earthbend mechanic noop here.
def _dai_li_mode_earthbend(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    return []


DAI_LI_INDOCTRINATION = make_sorcery(
    name="Dai Li Indoctrination",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Choose one —\n• Target opponent reveals their hand. You choose a nonland permanent card from it. That player discards that card.\n• Earthbend 2. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    subtypes={"Lesson"},
    resolve=make_modal_resolve(
        "Dai Li Indoctrination",
        modes=[
            ("Target opponent reveals hand and discards a chosen nonland permanent", _dai_li_mode_discard),
            ("Earthbend 2 (engine gap)", _dai_li_mode_earthbend),
        ],
        min_modes=1, max_modes=1,
    ),
)

DAY_OF_BLACK_SUN = make_sorcery(
    name="Day of Black Sun",
    mana_cost="{X}{B}{B}",
    colors={Color.BLACK},
    text="Each creature with mana value X or less loses all abilities until end of turn. Destroy those creatures.",
    resolve=day_of_black_sun_resolve,
)

DEADLY_PRECISION = make_sorcery(
    name="Deadly Precision",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="As an additional cost to cast this spell, pay {4} or sacrifice an artifact or creature.\nDestroy target creature.",
)

EPIC_DOWNFALL = make_sorcery(
    name="Epic Downfall",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Exile target creature with mana value 3 or greater.",
)

FATAL_FISSURE = make_instant(
    name="Fatal Fissure",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Choose target creature. When that creature dies this turn, you earthbend 4. (Target land you control becomes a 0/0 creature with haste that's still a land. Put four +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
)

THE_FIRE_NATION_DRILL = make_artifact(
    name="The Fire Nation Drill",
    mana_cost="{2}{B}{B}",
    text="Trample\nWhen The Fire Nation Drill enters, you may tap it. When you do, destroy target creature with power 4 or less.\n{1}: Permanents your opponents control lose hexproof and indestructible until end of turn.\nCrew 2",
    subtypes={"Vehicle"},
    supertypes={"Legendary"},
    setup_interceptors=the_fire_nation_drill_setup,
)

FIRE_NATION_ENGINEER = make_creature(
    name="Fire Nation Engineer",
    power=2, toughness=3,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Artificer", "Human"},
    text="Raid — At the beginning of your end step, if you attacked this turn, put a +1/+1 counter on another target creature or Vehicle you control.",
    setup_interceptors=fire_nation_engineer_setup,
)

FIRE_NAVY_TREBUCHET = make_artifact_creature(
    name="Fire Navy Trebuchet",
    power=0, toughness=4,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Wall"},
    text="Defender, reach\nWhenever you attack, create a 2/1 colorless Construct artifact creature token with flying named Ballistic Boulder that's tapped and attacking. Sacrifice that token at the beginning of the next end step.",
    setup_interceptors=fire_navy_trebuchet_setup,
)

FOGGY_SWAMP_HUNTERS = make_creature(
    name="Foggy Swamp Hunters",
    power=3, toughness=4,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Ally", "Human", "Ranger"},
    text="As long as you've drawn two or more cards this turn, this creature has lifelink and menace. (It can't be blocked except by two or more creatures.)",
    setup_interceptors=foggy_swamp_hunters_setup,
)

FOGGY_SWAMP_VISIONS = make_sorcery(
    name="Foggy Swamp Visions",
    mana_cost="{1}{B}{B}",
    colors={Color.BLACK},
    text="As an additional cost to cast this spell, waterbend {X}. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)\nExile X target creature cards from graveyards. For each creature card exiled this way, create a token that's a copy of it. At the beginning of your next end step, sacrifice those tokens.",
)


# =============================================================================
# HEARTLESS ACT - Modal creature removal/counter removal
# =============================================================================

def _heartless_act_handle_target(choice, selected: list, state: GameState) -> list[Event]:
    """Handle target selection after mode was chosen."""
    if not selected:
        return []

    target_id = selected[0]
    mode = choice.callback_data.get('mode', 0)

    if mode == 0:
        # Destroy target creature with no counters on it
        return [Event(
            type=EventType.OBJECT_DESTROYED,
            payload={'object_id': target_id},
            source=choice.source_id
        )]
    else:
        # Remove up to three counters from target creature
        target_obj = state.objects.get(target_id)
        if not target_obj:
            return []

        events = []
        counters_to_remove = min(3, sum(target_obj.state.counters.values()) if target_obj.state.counters else 0)

        if counters_to_remove > 0 and target_obj.state.counters:
            # Remove counters (prioritize +1/+1 counters, then others)
            remaining = counters_to_remove
            for counter_type in list(target_obj.state.counters.keys()):
                if remaining <= 0:
                    break
                count = target_obj.state.counters.get(counter_type, 0)
                remove_count = min(remaining, count)
                if remove_count > 0:
                    events.append(Event(
                        type=EventType.COUNTER_REMOVED,
                        payload={
                            'object_id': target_id,
                            'counter_type': counter_type,
                            'count': remove_count
                        },
                        source=choice.source_id
                    ))
                    remaining -= remove_count

        return events


def _heartless_act_handle_mode(choice, selected: list, state: GameState) -> list[Event]:
    """Handle mode selection, then create target choice."""
    if not selected:
        return []

    selected_mode = selected[0]
    mode_index = selected_mode["index"] if isinstance(selected_mode, dict) else selected_mode

    # Gather legal targets based on chosen mode
    legal_targets = []
    for obj_id, obj in state.objects.items():
        if obj.zone != ZoneType.BATTLEFIELD:
            continue
        if CardType.CREATURE not in obj.characteristics.types:
            continue

        if mode_index == 0:
            # Mode 0: Creature with no counters
            total_counters = sum(obj.state.counters.values()) if obj.state.counters else 0
            if total_counters == 0:
                legal_targets.append(obj_id)
        else:
            # Mode 1: Any creature (for counter removal)
            legal_targets.append(obj_id)

    if not legal_targets:
        # No legal targets, spell fizzles
        return []

    # Create target choice
    if mode_index == 0:
        prompt = "Choose target creature with no counters on it"
    else:
        prompt = "Choose target creature to remove counters from"

    target_choice = create_target_choice(
        state=state,
        player_id=choice.player,
        source_id=choice.source_id,
        legal_targets=legal_targets,
        prompt=prompt,
        min_targets=1,
        max_targets=1,
        callback_data={'handler': _heartless_act_handle_target, 'mode': mode_index}
    )

    return []


def heartless_act_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Resolve Heartless Act: Choose one —
    - Destroy target creature with no counters on it
    - Remove up to three counters from target creature

    Creates a modal choice first, then target choice based on mode.
    """
    # Find the spell on the stack to determine who cast it
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Heartless Act":
                caster_id = obj.controller
                spell_id = obj.id
                break

    # Fallback to active player if we can't find the spell
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "heartless_act_spell"

    # Create modal choice
    modes = [
        {"index": 0, "text": "Destroy target creature with no counters on it."},
        {"index": 1, "text": "Remove up to three counters from target creature."}
    ]

    choice = create_modal_choice(
        state=state,
        player_id=caster_id,
        source_id=spell_id,
        modes=modes,
        prompt="Heartless Act - Choose one:"
    )

    # Use modal_with_callback for handler support
    choice.choice_type = "modal_with_callback"
    choice.callback_data['handler'] = _heartless_act_handle_mode

    return []


HEARTLESS_ACT = make_instant(
    name="Heartless Act",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Choose one —\n• Destroy target creature with no counters on it.\n• Remove up to three counters from target creature.",
    resolve=heartless_act_resolve,
)

HOGMONKEY = make_creature(
    name="Hog-Monkey",
    power=3, toughness=2,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Boar", "Monkey"},
    text="At the beginning of combat on your turn, target creature you control with a +1/+1 counter on it gains menace until end of turn. (It can't be blocked except by two or more creatures.)\nExhaust — {5}: Put two +1/+1 counters on this creature. (Activate each exhaust ability only once.)",
    setup_interceptors=hogmonkey_setup,
)

JOO_DEE_ONE_OF_MANY = make_creature(
    name="Joo Dee, One of Many",
    power=2, toughness=2,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Advisor", "Human"},
    text="{B}, {T}: Surveil 1. Create a token that's a copy of this creature, then sacrifice an artifact or creature. Activate only as a sorcery. (To surveil 1, look at the top card of your library. You may put it into your graveyard.)",
)

JUNE_BOUNTY_HUNTER = make_creature(
    name="June, Bounty Hunter",
    power=2, toughness=2,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Human", "Mercenary"},
    supertypes={"Legendary"},
    text="June can't be blocked as long as you've drawn two or more cards this turn.\n{1}, Sacrifice another creature: Create a Clue token. Activate only during your turn. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
)

KOH_THE_FACE_STEALER = make_creature(
    name="Koh, the Face Stealer",
    power=6, toughness=6,
    mana_cost="{4}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Shapeshifter", "Spirit"},
    supertypes={"Legendary"},
    text="When Koh enters, exile up to one other target creature.\nWhenever another nontoken creature dies, you may exile it.\nPay 1 life: Choose a creature card exiled with Koh.\nKoh has all activated and triggered abilities of the last chosen card.",
    setup_interceptors=koh_the_face_stealer_setup,
)

LO_AND_LI_TWIN_TUTORS = make_creature(
    name="Lo and Li, Twin Tutors",
    power=2, toughness=2,
    mana_cost="{4}{B}",
    colors={Color.BLACK},
    subtypes={"Advisor", "Human"},
    supertypes={"Legendary"},
    text="When Lo and Li enter, search your library for a Lesson or Noble card, reveal it, put it into your hand, then shuffle.\nNoble creatures you control and Lesson spells you control have lifelink.",
    setup_interceptors=lo_and_li_twin_tutors_setup,
)

MAI_SCORNFUL_STRIKER = make_creature(
    name="Mai, Scornful Striker",
    power=2, toughness=2,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Ally", "Human", "Noble"},
    supertypes={"Legendary"},
    text="First strike\nWhenever a player casts a noncreature spell, they lose 2 life.",
    setup_interceptors=mai_scornful_striker_setup,
)

MERCHANT_OF_MANY_HATS = make_creature(
    name="Merchant of Many Hats",
    power=2, toughness=2,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Ally", "Human", "Peasant"},
    text="{2}{B}: Return this card from your graveyard to your hand.",
    setup_interceptors=merchant_of_many_hats_setup,
)
MERCHANT_OF_MANY_HATS.setup_in_graveyard = merchant_of_many_hats_gy_setup

NORTHERN_AIR_TEMPLE = make_enchantment(
    name="Northern Air Temple",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="When Northern Air Temple enters, each opponent loses X life and you gain X life, where X is the number of Shrines you control.\nWhenever another Shrine you control enters, each opponent loses 1 life and you gain 1 life.",
    subtypes={"Shrine"},
    supertypes={"Legendary"},
    setup_interceptors=northern_air_temple_setup,
)

OBSESSIVE_PURSUIT = make_enchantment(
    name="Obsessive Pursuit",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="When this enchantment enters and at the beginning of your upkeep, you lose 1 life and create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")\nWhenever you attack, put X +1/+1 counters on target attacking creature, where X is the number of permanents you've sacrificed this turn. If X is three or greater, that creature gains lifelink until end of turn.",
    setup_interceptors=obsessive_pursuit_setup,
)

OZAIS_CRUELTY = make_sorcery(
    name="Ozai's Cruelty",
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    text="Ozai's Cruelty deals 2 damage to target player. That player discards two cards.",
    subtypes={"Lesson"},
)

PHOENIX_FLEET_AIRSHIP = make_artifact(
    name="Phoenix Fleet Airship",
    mana_cost="{2}{B}{B}",
    text="Flying\nAt the beginning of your end step, if you sacrificed a permanent this turn, create a token that's a copy of this Vehicle.\nAs long as you control eight or more permanents named Phoenix Fleet Airship, this Vehicle is an artifact creature.\nCrew 1",
    subtypes={"Vehicle"},
    setup_interceptors=phoenix_fleet_airship_setup,
)

PIRATE_PEDDLERS = make_creature(
    name="Pirate Peddlers",
    power=2, toughness=2,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Human", "Pirate"},
    text="Deathtouch\nWhenever you sacrifice another permanent, put a +1/+1 counter on this creature.",
    setup_interceptors=pirate_peddlers_setup,
)

RAVEN_EAGLE = make_creature(
    name="Raven Eagle",
    power=2, toughness=3,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Assassin", "Bird"},
    text="Flying\nWhenever this creature enters or attacks, exile up to one target card from a graveyard. If a creature card is exiled this way, create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")\nWhenever you draw your second card each turn, each opponent loses 1 life and you gain 1 life.",
    setup_interceptors=raven_eagle_setup,
)

THE_RISE_OF_SOZIN = make_creature(
    name="The Rise of Sozin",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Legendary", "Saga"},
    text="",
)

RUINOUS_WATERBENDING = make_sorcery(
    name="Ruinous Waterbending",
    mana_cost="{1}{B}{B}",
    colors={Color.BLACK},
    text="As an additional cost to cast this spell, you may waterbend {4}. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)\nAll creatures get -2/-2 until end of turn. If this spell's additional cost was paid, whenever a creature dies this turn, you gain 1 life.",
    subtypes={"Lesson"},
)

SOLD_OUT = make_instant(
    name="Sold Out",
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    text="Exile target creature. If it was dealt damage this turn, create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
)

SWAMPSNARE_TRAP = make_enchantment(
    name="Swampsnare Trap",
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    text="This spell costs {1} less to cast if it targets a creature with flying.\nEnchant creature\nEnchanted creature gets -5/-3.",
    subtypes={"Aura"},
    setup_interceptors=swampsnare_trap_setup,
)

TUNDRA_TANK = make_artifact(
    name="Tundra Tank",
    mana_cost="{2}{B}",
    text="Firebending 1 (Whenever this creature attacks, add {R}. This mana lasts until end of combat.)\nWhen this Vehicle enters, target creature you control gains indestructible until end of turn.\nCrew 1 (Tap any number of creatures you control with total power 1 or more: This Vehicle becomes an artifact creature until end of turn.)",
    subtypes={"Vehicle"},
    setup_interceptors=tundra_tank_setup,
)

WOLFBAT = make_creature(
    name="Wolfbat",
    power=2, toughness=2,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Bat", "Wolf"},
    text="Flying\nWhenever you draw your second card each turn, you may pay {B}. If you do, return this card from your graveyard to the battlefield with a finality counter on it. (If a creature with a finality counter on it would die, exile it instead.)",
    setup_interceptors=wolfbat_setup,
)
WOLFBAT.setup_in_graveyard = wolfbat_gy_setup

ZUKOS_CONVICTION = make_instant(
    name="Zuko's Conviction",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="Kicker {4} (You may pay an additional {4} as you cast this spell.)\nReturn target creature card from your graveyard to your hand. If this spell was kicked, instead put that card onto the battlefield tapped.",
)

BOARQPINE = make_creature(
    name="Boar-q-pine",
    power=2, toughness=2,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Boar", "Porcupine"},
    text="Whenever you cast a noncreature spell, put a +1/+1 counter on this creature.",
    setup_interceptors=boarqpine_setup,
)

def _bumi_bash_mode_burn(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Damage equal to number of lands you control to target creature."""
    land_count = sum(
        1 for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and o.controller == caster_id
            and CardType.LAND in o.characteristics.types)
    )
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
            type=EventType.DAMAGE,
            payload={'target': selected[0], 'amount': land_count, 'source': spell_id},
            source=spell_id, controller=caster_id,
        )]
    tc = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt=f"Bumi Bash: deal {land_count} damage to target creature",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


def _bumi_bash_mode_destroy(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Destroy target land creature or nonbasic land."""
    legal = []
    for oid, o in state.objects.items():
        if o.zone != ZoneType.BATTLEFIELD:
            continue
        is_land = CardType.LAND in o.characteristics.types
        is_creature = CardType.CREATURE in o.characteristics.types
        is_basic = 'Basic' in (o.characteristics.supertypes or set())
        if (is_land and is_creature) or (is_land and not is_basic):
            legal.append(oid)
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
        prompt="Bumi Bash: destroy land creature or nonbasic land",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


BUMI_BASH = make_sorcery(
    name="Bumi Bash",
    mana_cost="{3}{R}",
    colors={Color.RED},
    text="Choose one —\n• Bumi Bash deals damage equal to the number of lands you control to target creature.\n• Destroy target land creature or nonbasic land.",
    resolve=make_modal_resolve(
        "Bumi Bash",
        modes=[
            ("Damage equal to lands you control to target creature", _bumi_bash_mode_burn),
            ("Destroy target land creature or nonbasic land", _bumi_bash_mode_destroy),
        ],
        min_modes=1, max_modes=1,
    ),
)

THE_CAVE_OF_TWO_LOVERS = make_enchantment(
    name="The Cave of Two Lovers",
    mana_cost="{3}{R}",
    colors={Color.RED},
    text="(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\nI — Create two 1/1 white Ally creature tokens.\nII — Search your library for a Mountain or Cave card, reveal it, put it into your hand, then shuffle.\nIII — Earthbend 3. (Target land you control becomes a 0/0 creature with haste that's still a land. Put three +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    subtypes={"Saga"},
    setup_interceptors=the_cave_of_two_lovers_setup,
)

COMBUSTION_MAN = make_creature(
    name="Combustion Man",
    power=4, toughness=6,
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    subtypes={"Assassin", "Human"},
    supertypes={"Legendary"},
    text="Whenever Combustion Man attacks, destroy target permanent unless its controller has Combustion Man deal damage to them equal to his power.",
    setup_interceptors=combustion_man_setup,
)

COMBUSTION_TECHNIQUE = make_instant(
    name="Combustion Technique",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Combustion Technique deals damage equal to 2 plus the number of Lesson cards in your graveyard to target creature. If that creature would die this turn, exile it instead.",
    subtypes={"Lesson"},
    resolve=combustion_technique_resolve,
    target_requirements=[target_creature(count=1)],
)

CRESCENT_ISLAND_TEMPLE = make_enchantment(
    name="Crescent Island Temple",
    mana_cost="{3}{R}",
    colors={Color.RED},
    text="When Crescent Island Temple enters, for each Shrine you control, create a 1/1 red Monk creature token with prowess. (Whenever you cast a noncreature spell, it gets +1/+1 until end of turn.)\nWhenever another Shrine you control enters, create a 1/1 red Monk creature token with prowess.",
    subtypes={"Shrine"},
    supertypes={"Legendary"},
    setup_interceptors=crescent_island_temple_setup,
)

CUNNING_MANEUVER = make_instant(
    name="Cunning Maneuver",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Target creature gets +3/+1 until end of turn.\nCreate a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
)

DESERTERS_DISCIPLE = make_creature(
    name="Deserter's Disciple",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Ally", "Human", "Rebel"},
    text="{T}: Another target creature you control with power 2 or less can't be blocked this turn.",
    setup_interceptors=deserters_disciple_setup,
)

FATED_FIREPOWER = make_enchantment(
    name="Fated Firepower",
    mana_cost="{X}{R}{R}{R}",
    colors={Color.RED},
    text="Flash\nThis enchantment enters with X fire counters on it.\nIf a source you control would deal damage to an opponent or a permanent an opponent controls, it deals that much damage plus an amount of damage equal to the number of fire counters on this enchantment instead.",
    setup_interceptors=fated_firepower_setup,
)

FIRE_NATION_ATTACKS = make_instant(
    name="Fire Nation Attacks",
    mana_cost="{4}{R}",
    colors={Color.RED},
    text="Create two 2/2 red Soldier creature tokens with firebending 1. (Whenever a creature with firebending 1 attacks, add {R}. This mana lasts until end of combat.)\nFlashback {8}{R} (You may cast this card from your graveyard for its flashback cost. Then exile it.)",
    resolve=fire_nation_attacks_resolve,
)

FIRE_NATION_CADETS = make_creature(
    name="Fire Nation Cadets",
    power=1, toughness=2,
    mana_cost="{R}",
    colors={Color.RED},
    subtypes={"Human", "Soldier"},
    text="This creature has firebending 2 as long as there's a Lesson card in your graveyard. (Whenever this creature attacks, add {R}{R}. This mana lasts until end of combat.)\n{2}: This creature gets +1/+0 until end of turn.",
    setup_interceptors=fire_nation_cadets_setup,
)

FIRE_NATION_RAIDER = make_creature(
    name="Fire Nation Raider",
    power=4, toughness=2,
    mana_cost="{3}{R}",
    colors={Color.RED},
    subtypes={"Human", "Soldier"},
    text="Raid — When this creature enters, if you attacked this turn, create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
    setup_interceptors=fire_nation_raider_setup,
)

FIRE_SAGES = make_creature(
    name="Fire Sages",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Cleric", "Human"},
    text="Firebending 1 (Whenever this creature attacks, add {R}. This mana lasts until end of combat.)\n{1}{R}{R}: Put a +1/+1 counter on this creature.",
    setup_interceptors=fire_sages_setup,
)

FIREBENDER_ASCENSION = make_enchantment(
    name="Firebender Ascension",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="When this enchantment enters, create a 2/2 red Soldier creature token with firebending 1.\nWhenever a creature you control attacking causes a triggered ability of that creature to trigger, put a quest counter on this enchantment. Then if it has four or more quest counters on it, you may copy that ability. You may choose new targets for the copy.",
    setup_interceptors=firebender_ascension_setup,
)

FIREBENDING_LESSON = make_instant(
    name="Firebending Lesson",
    mana_cost="{R}",
    colors={Color.RED},
    text="Kicker {4} (You may pay an additional {4} as you cast this spell.)\nFirebending Lesson deals 2 damage to target creature. If this spell was kicked, it deals 5 damage to that creature instead.",
    subtypes={"Lesson"},
    setup_interceptors=lambda obj, state: [_optional_cost_on_cast(
        obj, "{4}", "Firebending Lesson: pay kicker {4} to deal 5 damage instead of 2?", "kicked")],
    resolve=_tla_damage_resolve("Firebending Lesson", lambda spell: 5 if getattr(spell.state, 'kicked', False) else 2,
                                creatures_only=True),
    target_requirements=[target_creature()],
)

FIREBENDING_STUDENT = make_creature(
    name="Firebending Student",
    power=1, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Human", "Monk"},
    text="Prowess (Whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn.)\nFirebending X, where X is this creature's power. (Whenever this creature attacks, add X {R}. This mana lasts until end of combat.)",
    setup_interceptors=firebending_student_setup,
)

HOW_TO_START_A_RIOT = make_instant(
    name="How to Start a Riot",
    mana_cost="{2}{R}",
    colors={Color.RED},
    text="Target creature gains menace until end of turn. (It can't be blocked except by two or more creatures.)\nCreatures target player controls get +2/+0 until end of turn.",
    subtypes={"Lesson"},
)

def _irohs_demo_mode_sweep(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """1 damage to each creature your opponents control."""
    return [
        Event(
            type=EventType.DAMAGE,
            payload={'target': oid, 'amount': 1, 'source': spell_id},
            source=spell_id, controller=caster_id,
        )
        for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and o.controller != caster_id)
    ]


def _irohs_demo_mode_burn(state: GameState, caster_id: str, spell_id: str, targets=()) -> list[Event]:
    """4 damage to target creature (the mode's target, chosen by make_modal_resolve)."""
    return [Event(type=EventType.DAMAGE,
                  payload={'target': t.id, 'amount': 4, 'source': spell_id, 'is_combat': False},
                  source=spell_id, controller=caster_id)
            for t in targets if t is not None and t.id in state.objects
            and state.objects[t.id].zone == ZoneType.BATTLEFIELD]


IROHS_DEMONSTRATION = make_sorcery(
    name="Iroh's Demonstration",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Choose one —\n• Iroh's Demonstration deals 1 damage to each creature your opponents control.\n• Iroh's Demonstration deals 4 damage to target creature.",
    subtypes={"Lesson"},
    resolve=make_modal_resolve(
        "Iroh's Demonstration",
        modes=[
            ("Deal 1 damage to each creature your opponents control", _irohs_demo_mode_sweep),
            ModeSpec("Deal 4 damage to target creature", _irohs_demo_mode_burn,
                     target_requirement=target_creature()),
        ],
        min_modes=1, max_modes=1,
    ),
)

JEONG_JEONG_THE_DESERTER = make_creature(
    name="Jeong Jeong, the Deserter",
    power=2, toughness=3,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Ally", "Human", "Rebel"},
    supertypes={"Legendary"},
    text="Firebending 1 (Whenever this creature attacks, add {R}. This mana lasts until end of combat.)\nExhaust — {3}: Put a +1/+1 counter on Jeong Jeong. When you next cast a Lesson spell this turn, copy it and you may choose new targets for the copy. (Activate each exhaust ability only once.)",
    setup_interceptors=jeong_jeong_the_deserter_setup,
)

JETS_BRAINWASHING = make_sorcery(
    name="Jet's Brainwashing",
    mana_cost="{R}",
    colors={Color.RED},
    text="Kicker {3} (You may pay an additional {3} as you cast this spell.)\nTarget creature can't block this turn. If this spell was kicked, gain control of that creature until end of turn, untap it, and it gains haste until end of turn.\nCreate a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
)

THE_LAST_AGNI_KAI = make_instant(
    name="The Last Agni Kai",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Target creature you control fights target creature an opponent controls. If the creature the opponent controls is dealt excess damage this way, add that much {R}.\nUntil end of turn, you don't lose unspent red mana as steps and phases end.",
    resolve=the_last_agni_kai_resolve,
    target_requirements=[
        target_creature(count=1, controller='you'),
        target_creature(count=1, controller='opponent'),
    ],
)

THE_LEGEND_OF_ROKU = make_creature(
    name="The Legend of Roku",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Legendary", "Saga"},
    text="",
)

LIGHTNING_STRIKE = make_instant(
    name="Lightning Strike",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Lightning Strike deals 3 damage to any target.",
    resolve=_tla_damage_resolve("Lightning Strike", lambda spell: 3),
    target_requirements=[target_any()],
)

MAI_JADED_EDGE = make_creature(
    name="Mai, Jaded Edge",
    power=1, toughness=3,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Human", "Noble"},
    supertypes={"Legendary"},
    text="Prowess (Whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn.)\nExhaust — {3}: Put a double strike counter on Mai. (Activate each exhaust ability only once.)",
    setup_interceptors=mai_jaded_edge_setup,
)

MONGOOSE_LIZARD = make_creature(
    name="Mongoose Lizard",
    power=5, toughness=6,
    mana_cost="{4}{R}{R}",
    colors={Color.RED},
    subtypes={"Lizard", "Mongoose"},
    text="Menace (This creature can't be blocked except by two or more creatures.)\nWhen this creature enters, it deals 1 damage to any target.\nMountaincycling {2} ({2}, Discard this card: Search your library for a Mountain card, reveal it, put it into your hand, then shuffle.)",
    setup_interceptors=mongoose_lizard_setup,
)
MONGOOSE_LIZARD.setup_in_hand = _make_typecycling_setup("{2}", "Mountain")

PRICE_OF_FREEDOM = make_sorcery(
    name="Price of Freedom",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Destroy target artifact or land an opponent controls. Its controller may search their library for a basic land card, put it onto the battlefield tapped, then shuffle.\nDraw a card.",
    subtypes={"Lesson"},
)

RAN_AND_SHAW = make_creature(
    name="Ran and Shaw",
    power=4, toughness=4,
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    subtypes={"Dragon"},
    supertypes={"Legendary"},
    text="Flying, firebending 2\nWhen Ran and Shaw enter, if you cast them and there are three or more Dragon and/or Lesson cards in your graveyard, create a token that's a copy of Ran and Shaw, except it's not legendary.\n{3}{R}: Dragons you control get +2/+0 until end of turn.",
    setup_interceptors=ran_and_shaw_setup,
)

REDIRECT_LIGHTNING = make_instant(
    name="Redirect Lightning",
    mana_cost="{R}",
    colors={Color.RED},
    text="As an additional cost to cast this spell, pay 5 life or pay {2}.\nChange the target of target spell or ability with a single target.",
    subtypes={"Lesson"},
)

ROUGH_RHINO_CAVALRY = make_creature(
    name="Rough Rhino Cavalry",
    power=5, toughness=5,
    mana_cost="{4}{R}",
    colors={Color.RED},
    subtypes={"Human", "Mercenary"},
    text="Firebending 2 (Whenever this creature attacks, add {R}{R}. This mana lasts until end of combat.)\nExhaust — {8}: Put two +1/+1 counters on this creature. It gains trample until end of turn. (Activate each exhaust ability only once.)",
    setup_interceptors=rough_rhino_cavalry_setup,
)

SOLSTICE_REVELATIONS = make_instant(
    name="Solstice Revelations",
    mana_cost="{2}{R}",
    colors={Color.RED},
    text="Exile cards from the top of your library until you exile a nonland card. You may cast that card without paying its mana cost if the spell's mana value is less than the number of Mountains you control. If you don't cast that card this way, put it into your hand.\nFlashback {6}{R} (You may cast this card from your graveyard for its flashback cost. Then exile it.)",
    subtypes={"Lesson"},
)

SOZINS_COMET = make_sorcery(
    name="Sozin's Comet",
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    text="Each creature you control gains firebending 5 until end of turn. (Whenever it attacks, add {R}{R}{R}{R}{R}. This mana lasts until end of combat.)\nForetell {2}{R} (During your turn, you may pay {2} and exile this card from your hand face down. Cast it on a later turn for its foretell cost.)",
)

TIGERDILLO = make_creature(
    name="Tiger-Dillo",
    power=4, toughness=3,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Armadillo", "Cat"},
    text="This creature can't attack or block unless you control another creature with power 4 or greater.",
    setup_interceptors=tigerdillo_setup,
)

TREETOP_FREEDOM_FIGHTERS = make_creature(
    name="Treetop Freedom Fighters",
    power=2, toughness=1,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Ally", "Human", "Rebel"},
    text="Haste\nWhen this creature enters, create a 1/1 white Ally creature token.",
    setup_interceptors=treetop_freedom_fighters_setup,
)

TWIN_BLADES = make_artifact(
    name="Twin Blades",
    mana_cost="{2}{R}",
    text="Flash\nWhen this Equipment enters, attach it to target creature you control. That creature gains double strike until end of turn.\nEquipped creature gets +1/+1.\nEquip {2} ({2}: Attach to target creature you control. Equip only as a sorcery.)",
    subtypes={"Equipment"},
    setup_interceptors=twin_blades_setup,
)

TY_LEE_ARTFUL_ACROBAT = make_creature(
    name="Ty Lee, Artful Acrobat",
    power=3, toughness=2,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Human", "Performer"},
    supertypes={"Legendary"},
    text="Prowess (Whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn.)\nWhenever Ty Lee attacks, you may pay {1}. When you do, target creature can't block this turn.",
    setup_interceptors=ty_lee_artful_acrobat_setup,
)

WAR_BALLOON = make_artifact(
    name="War Balloon",
    mana_cost="{2}{R}",
    text="Flying\n{1}: Put a fire counter on this Vehicle.\nAs long as this Vehicle has three or more fire counters on it, it's an artifact creature.\nCrew 3 (Tap any number of creatures you control with total power 3 or more: This Vehicle becomes an artifact creature until end of turn.)",
    subtypes={"Vehicle"},
    setup_interceptors=war_balloon_setup,
)

WARTIME_PROTESTORS = make_creature(
    name="Wartime Protestors",
    power=4, toughness=4,
    mana_cost="{3}{R}",
    colors={Color.RED},
    subtypes={"Ally", "Human", "Rebel"},
    text="Haste\nWhenever another Ally you control enters, put a +1/+1 counter on that creature and it gains haste until end of turn.",
    setup_interceptors=wartime_protestors_setup,
)

YUYAN_ARCHERS = make_creature(
    name="Yuyan Archers",
    power=3, toughness=1,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Archer", "Human"},
    text="Reach\nWhen this creature enters, you may discard a card. If you do, draw a card.",
    setup_interceptors=yuyan_archers_setup,
)

ZHAO_THE_MOON_SLAYER = make_creature(
    name="Zhao, the Moon Slayer",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Human", "Soldier"},
    supertypes={"Legendary"},
    text="Menace\nNonbasic lands enter tapped.\n{7}: Put a conqueror counter on Zhao.\nAs long as Zhao has a conqueror counter on him, nonbasic lands are Mountains. (They lose all other land types and abilities and have \"{T}: Add {R}.\")",
    setup_interceptors=zhao_the_moon_slayer_setup,
)

ZUKO_EXILED_PRINCE = make_creature(
    name="Zuko, Exiled Prince",
    power=4, toughness=3,
    mana_cost="{3}{R}",
    colors={Color.RED},
    subtypes={"Human", "Noble"},
    supertypes={"Legendary"},
    text="Firebending 3 (Whenever this creature attacks, add {R}{R}{R}. This mana lasts until end of combat.)\n{3}: Exile the top card of your library. You may play that card this turn.",
    setup_interceptors=zuko_exiled_prince_setup,
)

ALLIES_AT_LAST = make_instant(
    name="Allies at Last",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="Affinity for Allies (This spell costs {1} less to cast for each Ally you control.)\nUp to two target creatures you control each deal damage equal to their power to target creature an opponent controls.",
    resolve=allies_at_last_resolve,
    target_requirements=[
        TargetRequirement(
            filter=creature_filter(controller='you'),
            count=2,
            count_type='up_to',
            label="up to two target creatures you control",
        ),
        target_creature(count=1, controller='opponent'),
    ],
)

AVATAR_DESTINY = make_enchantment(
    name="Avatar Destiny",
    mana_cost="{2}{G}{G}",
    colors={Color.GREEN},
    text="Enchant creature you control\nEnchanted creature gets +1/+1 for each creature card in your graveyard and is an Avatar in addition to its other types.\nWhen enchanted creature dies, mill cards equal to its power. Return this card to its owner's hand and up to one creature card milled this way to the battlefield under your control.",
    subtypes={"Aura"},
    setup_interceptors=avatar_destiny_setup,
)

BADGERMOLE = make_creature(
    name="Badgermole",
    power=4, toughness=4,
    mana_cost="{4}{G}",
    colors={Color.GREEN},
    subtypes={"Badger", "Mole"},
    text="When this creature enters, earthbend 2. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)\nCreatures you control with +1/+1 counters on them have trample.",
    setup_interceptors=badgermole_setup,
)

BADGERMOLE_CUB = make_creature(
    name="Badgermole Cub",
    power=2, toughness=2,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Badger", "Mole"},
    text="When this creature enters, earthbend 1. (Target land you control becomes a 0/0 creature with haste that's still a land. Put a +1/+1 counter on it. When it dies or is exiled, return it to the battlefield tapped.)\nWhenever you tap a creature for mana, add an additional {G}.",
    setup_interceptors=badgermole_cub_setup,
)

THE_BOULDER_READY_TO_RUMBLE = make_creature(
    name="The Boulder, Ready to Rumble",
    power=4, toughness=4,
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    subtypes={"Human", "Performer", "Warrior"},
    supertypes={"Legendary"},
    text="Whenever The Boulder attacks, earthbend X, where X is the number of creatures you control with power 4 or greater. (Target land you control becomes a 0/0 creature with haste that's still a land. Put X +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    setup_interceptors=the_boulder_ready_to_rumble_setup,
)

BUMI_KING_OF_THREE_TRIALS = make_creature(
    name="Bumi, King of Three Trials",
    power=4, toughness=4,
    mana_cost="{5}{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Human", "Noble"},
    supertypes={"Legendary"},
    text="When Bumi enters, choose up to X, where X is the number of Lesson cards in your graveyard —\n• Put three +1/+1 counters on Bumi.\n• Target player scries 3.\n• Earthbend 3. (Target land you control becomes a 0/0 creature with haste that's still a land. Put three +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    setup_interceptors=bumi_king_of_three_trials_setup,
)

CYCLE_OF_RENEWAL = make_instant(
    name="Cycle of Renewal",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="Sacrifice a land. Search your library for up to two basic land cards, put them onto the battlefield tapped, then shuffle.",
    subtypes={"Lesson"},
)

DILIGENT_ZOOKEEPER = make_creature(
    name="Diligent Zookeeper",
    power=4, toughness=4,
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Citizen", "Human"},
    text="Each non-Human creature you control gets +1/+1 for each of its creature types, to a maximum of 10.",
    setup_interceptors=diligent_zookeeper_setup,
)

THE_EARTH_KING = make_creature(
    name="The Earth King",
    power=2, toughness=2,
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Human", "Noble"},
    supertypes={"Legendary"},
    text="When The Earth King enters, create a 4/4 green Bear creature token.\nWhenever one or more creatures you control with power 4 or greater attack, search your library for up to that many basic land cards, put them onto the battlefield tapped, then shuffle.",
    setup_interceptors=the_earth_king_setup,
)

EARTH_KINGDOM_GENERAL = make_creature(
    name="Earth Kingdom General",
    power=2, toughness=2,
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Human", "Soldier"},
    text="When this creature enters, earthbend 2. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)\nWhenever you put one or more +1/+1 counters on a creature, you may gain that much life. Do this only once each turn.",
    setup_interceptors=earth_kingdom_general_setup,
)

EARTH_RUMBLE = make_sorcery(
    name="Earth Rumble",
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    text="Earthbend 2. When you do, up to one target creature you control fights target creature an opponent controls. (To earthbend 2, target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped. Creatures that fight each deal damage equal to their power to the other.)",
)

EARTHBENDER_ASCENSION = make_enchantment(
    name="Earthbender Ascension",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="When this enchantment enters, earthbend 2. Then search your library for a basic land card, put it onto the battlefield tapped, then shuffle.\nLandfall — Whenever a land you control enters, put a quest counter on this enchantment. When you do, if it has four or more quest counters on it, put a +1/+1 counter on target creature you control. It gains trample until end of turn.",
    setup_interceptors=earthbender_ascension_setup,
)
EARTHBENDER_ASCENSION.resolve = _permanent_spell_resolves_by_entering

EARTHBENDING_LESSON = make_sorcery(
    name="Earthbending Lesson",
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    text="Earthbend 4. (Target land you control becomes a 0/0 creature with haste that's still a land. Put four +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    subtypes={"Lesson"},
)

EARTHEN_ALLY = make_creature(
    name="Earthen Ally",
    power=0, toughness=2,
    mana_cost="{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Human", "Soldier"},
    text="This creature gets +1/+0 for each color among Allies you control.\n{2}{W}{U}{B}{R}{G}: Earthbend 5. (Target land you control becomes a 0/0 creature with haste that's still a land. Put five +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    setup_interceptors=earthen_ally_setup,
)

ELEMENTAL_TEACHINGS = make_instant(
    name="Elemental Teachings",
    mana_cost="{4}{G}",
    colors={Color.GREEN},
    text="Search your library for up to four land cards with different names and reveal them. An opponent chooses two of those cards. Put the chosen cards into your graveyard and the rest onto the battlefield tapped, then shuffle.",
    subtypes={"Lesson"},
)

FLOPSIE_BUMIS_BUDDY = make_creature(
    name="Flopsie, Bumi's Buddy",
    power=4, toughness=4,
    mana_cost="{4}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Ape", "Goat"},
    supertypes={"Legendary"},
    text="When Flopsie enters, put a +1/+1 counter on each creature you control.\nEach creature you control with power 4 or greater can't be blocked by more than one creature.",
    setup_interceptors=flopsie_bumis_buddy_setup,
)

FOGGY_SWAMP_VINEBENDER = make_creature(
    name="Foggy Swamp Vinebender",
    power=4, toughness=3,
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Human", "Plant"},
    text="This creature can't be blocked by creatures with power 2 or less.\nWaterbend {5}: Put a +1/+1 counter on this creature. Activate only during your turn. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=foggy_swamp_vinebender_setup,
)

GREAT_DIVIDE_GUIDE = make_creature(
    name="Great Divide Guide",
    power=2, toughness=3,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Human", "Scout"},
    text="Each land and Ally you control has \"{T}: Add one mana of any color.\"",
    setup_interceptors=great_divide_guide_setup,
)

HARU_HIDDEN_TALENT = make_creature(
    name="Haru, Hidden Talent",
    power=1, toughness=1,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Human", "Peasant"},
    supertypes={"Legendary"},
    text="Whenever another Ally you control enters, earthbend 1. (Target land you control becomes a 0/0 creature with haste that's still a land. Put a +1/+1 counter on it. When it dies or is exiled, return it to the battlefield tapped.)",
    setup_interceptors=haru_hidden_talent_setup,
)

INVASION_TACTICS = make_enchantment(
    name="Invasion Tactics",
    mana_cost="{4}{G}",
    colors={Color.GREEN},
    text="When this enchantment enters, creatures you control get +2/+2 until end of turn.\nWhenever one or more Allies you control deal combat damage to a player, draw a card.",
    setup_interceptors=invasion_tactics_setup,
)

KYOSHI_ISLAND_PLAZA = make_enchantment(
    name="Kyoshi Island Plaza",
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    text="When Kyoshi Island Plaza enters, search your library for up to X basic land cards, where X is the number of Shrines you control. Put those cards onto the battlefield tapped, then shuffle.\nWhenever another Shrine you control enters, search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
    subtypes={"Shrine"},
    supertypes={"Legendary"},
    setup_interceptors=kyoshi_island_plaza_setup,
)

LEAVES_FROM_THE_VINE = make_enchantment(
    name="Leaves from the Vine",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\nI — Mill three cards, then create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\nII — Put a +1/+1 counter on each of up to two target creatures you control.\nIII — Draw a card if there's a creature or Lesson card in your graveyard.",
    subtypes={"Saga"},
    setup_interceptors=leaves_from_the_vine_setup,
)

THE_LEGEND_OF_KYOSHI = make_creature(
    name="The Legend of Kyoshi",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Creature", "Legendary", "Saga"},
    text="",
)

def _origin_metalbending_mode_destroy(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Destroy target artifact or enchantment."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and (CardType.ARTIFACT in o.characteristics.types
                 or CardType.ENCHANTMENT in o.characteristics.types))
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
        prompt="Origin of Metalbending: destroy artifact or enchantment",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


def _origin_metalbending_mode_buff(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """+1/+1 counter and indestructible EOT on target creature you control."""
    legal = [
        oid for oid, o in state.objects.items()
        if (o.zone == ZoneType.BATTLEFIELD
            and CardType.CREATURE in o.characteristics.types
            and o.controller == caster_id)
    ]
    if not legal:
        return []
    def _on_target(ch, selected, st):
        if not selected:
            return []
        return [
            Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': selected[0], 'counter_type': '+1/+1', 'amount': 1},
                source=spell_id, controller=caster_id,
            ),
            Event(
                type=EventType.GRANT_KEYWORD,
                payload={'object_id': selected[0], 'keyword': 'indestructible', 'duration': 'end_of_turn'},
                source=spell_id, controller=caster_id,
            ),
        ]
    tc = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=legal,
        prompt="Origin of Metalbending: choose your creature",
    )
    tc.choice_type = "target_with_callback"
    tc.callback_data['handler'] = _on_target
    return []


ORIGIN_OF_METALBENDING = make_instant(
    name="Origin of Metalbending",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Choose one —\n• Destroy target artifact or enchantment.\n• Put a +1/+1 counter on target creature you control. It gains indestructible until end of turn. (Damage and effects that say \"destroy\" don't destroy it.)",
    subtypes={"Lesson"},
    resolve=make_modal_resolve(
        "Origin of Metalbending",
        modes=[
            ("Destroy target artifact or enchantment", _origin_metalbending_mode_destroy),
            ("+1/+1 counter and indestructible on your creature", _origin_metalbending_mode_buff),
        ],
        min_modes=1, max_modes=1,
    ),
)

OSTRICHHORSE = make_creature(
    name="Ostrich-Horse",
    power=3, toughness=1,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Bird", "Horse"},
    text="When this creature enters, mill three cards. You may put a land card from among them into your hand. If you don't, put a +1/+1 counter on this creature. (To mill three cards, put the top three cards of your library into your graveyard.)",
    setup_interceptors=ostrichhorse_setup,
)

PILLAR_LAUNCH = make_instant(
    name="Pillar Launch",
    mana_cost="{G}",
    colors={Color.GREEN},
    text="Target creature gets +2/+2 and gains reach until end of turn. Untap it.",
    resolve=pillar_launch_resolve,
    target_requirements=[target_creature(count=1)],
)

RAUCOUS_AUDIENCE = make_creature(
    name="Raucous Audience",
    power=2, toughness=1,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Citizen", "Human"},
    text="{T}: Add {G}. If you control a creature with power 4 or greater, add {G}{G} instead.",
    setup_interceptors=raucous_audience_setup,
)

REBELLIOUS_CAPTIVES = make_creature(
    name="Rebellious Captives",
    power=2, toughness=2,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Human", "Peasant"},
    text="Exhaust — {6}: Put two +1/+1 counters on this creature, then earthbend 2. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped. Activate each exhaust ability only once.)",
    setup_interceptors=rebellious_captives_setup,
)

ROCKALANCHE = make_sorcery(
    name="Rockalanche",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="Earthbend X, where X is the number of Forests you control. (Target land you control becomes a 0/0 creature with haste that's still a land. Put X +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)\nFlashback {5}{G} (You may cast this card from your graveyard for its flashback cost. Then exile it.)",
    subtypes={"Lesson"},
)

ROCKY_REBUKE = make_instant(
    name="Rocky Rebuke",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Target creature you control deals damage equal to its power to target creature an opponent controls.",
    resolve=rocky_rebuke_resolve,
    target_requirements=[
        target_creature(count=1, controller='you'),
        target_creature(count=1, controller='opponent'),
    ],
)

SABERTOOTH_MOOSELION = make_creature(
    name="Saber-Tooth Moose-Lion",
    power=7, toughness=7,
    mana_cost="{4}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Cat", "Elk"},
    text="Reach\nForestcycling {2} ({2}, Discard this card: Search your library for a Forest card, reveal it, put it into your hand, then shuffle.)",
    setup_interceptors=sabertooth_mooselion_setup,
)
SABERTOOTH_MOOSELION.setup_in_hand = make_cycling_setup("{2}", typecycling="Forest")

SEISMIC_SENSE = make_sorcery(
    name="Seismic Sense",
    mana_cost="{G}",
    colors={Color.GREEN},
    text="Look at the top X cards of your library, where X is the number of lands you control. You may reveal a creature or land card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.",
    subtypes={"Lesson"},
    resolve=seismic_sense_resolve,
)

SHARED_ROOTS = make_sorcery(
    name="Shared Roots",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
    subtypes={"Lesson"},
)

SPARRING_DUMMY = make_artifact_creature(
    name="Sparring Dummy",
    power=1, toughness=3,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Scarecrow"},
    text="Defender\n{T}: Mill a card. You may put a land card milled this way into your hand. You gain 2 life if a Lesson card is milled this way. (To mill a card, put the top card of your library into your graveyard.)",
)

TOPH_THE_BLIND_BANDIT = make_creature(
    name="Toph, the Blind Bandit",
    power=0, toughness=3,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="When Toph enters, earthbend 2. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)\nToph's power is equal to the number of +1/+1 counters on lands you control.",
    setup_interceptors=toph_the_blind_bandit_setup,
)

TRUE_ANCESTRY = make_sorcery(
    name="True Ancestry",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Return up to one target permanent card from your graveyard to your hand.\nCreate a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
    subtypes={"Lesson"},
)

TURTLEDUCK = make_creature(
    name="Turtle-Duck",
    power=0, toughness=4,
    mana_cost="{G}",
    colors={Color.GREEN},
    subtypes={"Bird", "Turtle"},
    text="{3}: Until end of turn, this creature has base power 4 and gains trample.",
    setup_interceptors=turtleduck_setup,
)

UNLUCKY_CABBAGE_MERCHANT = make_creature(
    name="Unlucky Cabbage Merchant",
    power=2, toughness=2,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Citizen", "Human"},
    text="When this creature enters, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\nWhenever you sacrifice a Food, you may search your library for a basic land card and put it onto the battlefield tapped. If you search your library this way, put this creature on the bottom of its owner's library, then shuffle.",
    setup_interceptors=unlucky_cabbage_merchant_setup,
)

WALLTOP_SENTRIES = make_creature(
    name="Walltop Sentries",
    power=2, toughness=3,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Ally", "Human", "Soldier"},
    text="Reach, deathtouch\nWhen this creature dies, if there's a Lesson card in your graveyard, you gain 2 life.",
    setup_interceptors=walltop_sentries_setup,
)

AANG_AT_THE_CROSSROADS = make_creature(
    name="Aang, at the Crossroads",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Ally", "Avatar", "Creature", "Human", "Legendary"},
    supertypes={"Legendary"},
    text="",
)

AANG_SWIFT_SAVIOR = make_creature(
    name="Aang, Swift Savior",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Ally", "Avatar", "Creature", "Human", "Legendary"},
    supertypes={"Legendary"},
    text="",
)

ABANDON_ATTACHMENTS = make_instant(
    name="Abandon Attachments",
    mana_cost="{1}{U/R}",
    colors={Color.RED, Color.BLUE},
    text="You may discard a card. If you do, draw two cards.",
    subtypes={"Lesson"},
    resolve=abandon_attachments_resolve,
)

AIR_NOMAD_LEGACY = make_enchantment(
    name="Air Nomad Legacy",
    mana_cost="{W}{U}",
    colors={Color.BLUE, Color.WHITE},
    text="When this enchantment enters, create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")\nCreatures you control with flying get +1/+1.",
    setup_interceptors=air_nomad_legacy_setup,
)

AVATAR_AANG = make_creature(
    name="Avatar Aang",
    power=0, toughness=0,
    mana_cost="",
    colors=set(),
    subtypes={"//", "Ally", "Avatar", "Creature", "Human", "Legendary"},
    supertypes={"Legendary"},
    text="",
)

AZULA_CUNNING_USURPER = make_creature(
    name="Azula, Cunning Usurper",
    power=4, toughness=4,
    mana_cost="{2}{U}{B}{B}",
    colors={Color.BLACK, Color.BLUE},
    subtypes={"Human", "Noble", "Rogue"},
    supertypes={"Legendary"},
    text="Firebending 2 (Whenever this creature attacks, add {R}{R}. This mana lasts until end of combat.)\nWhen Azula enters, target opponent exiles a nontoken creature they control, then they exile a nonland card from their graveyard.\nDuring your turn, you may cast cards exiled with Azula and you may cast them as though they had flash. Mana of any type can be spent to cast those spells.",
    setup_interceptors=azula_cunning_usurper_setup,
)

BEIFONGS_BOUNTY_HUNTERS = make_creature(
    name="Beifong's Bounty Hunters",
    power=4, toughness=4,
    mana_cost="{2}{B}{G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Human", "Mercenary"},
    text="Whenever a nonland creature you control dies, earthbend X, where X is that creature's power. (Target land you control becomes a 0/0 creature with haste that's still a land. Put X +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    setup_interceptors=beifongs_bounty_hunters_setup,
)

BITTER_WORK = make_enchantment(
    name="Bitter Work",
    mana_cost="{1}{R}{G}",
    colors={Color.GREEN, Color.RED},
    text="Whenever you attack a player with one or more creatures with power 4 or greater, draw a card.\nExhaust — {4}: Earthbend 4. Activate only during your turn. (Target land you control becomes a 0/0 creature with haste that's still a land. Put four +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped. Activate each exhaust ability only once.)",
    setup_interceptors=bitter_work_setup,
)

BUMI_UNLEASHED = make_creature(
    name="Bumi, Unleashed",
    power=5, toughness=4,
    mana_cost="{3}{R}{G}",
    colors={Color.GREEN, Color.RED},
    subtypes={"Ally", "Human", "Noble"},
    supertypes={"Legendary"},
    text="Trample\nWhen Bumi enters, earthbend 4.\nWhenever Bumi deals combat damage to a player, untap all lands you control. After this phase, there is an additional combat phase. Only land creatures can attack during that combat phase.",
    setup_interceptors=bumi_unleashed_setup,
)

CATOWL = make_creature(
    name="Cat-Owl",
    power=3, toughness=3,
    mana_cost="{3}{W/U}",
    colors={Color.BLUE, Color.WHITE},
    subtypes={"Bird", "Cat"},
    text="Flying\nWhenever this creature attacks, untap target artifact or creature.",
    setup_interceptors=catowl_setup,
)

CRUEL_ADMINISTRATOR = make_creature(
    name="Cruel Administrator",
    power=5, toughness=4,
    mana_cost="{3}{B}{R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Human", "Soldier"},
    text="Raid — This creature enters with a +1/+1 counter on it if you attacked this turn.\nWhenever this creature attacks, create a 2/2 red Soldier creature token with firebending 1. (Whenever it attacks, add {R}. This mana lasts until end of combat.)",
    setup_interceptors=cruel_administrator_setup,
)

DAI_LI_AGENTS = make_creature(
    name="Dai Li Agents",
    power=3, toughness=4,
    mana_cost="{3}{B}{G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Human", "Soldier"},
    text="When this creature enters, earthbend 1, then earthbend 1. (To earthbend 1, target land you control becomes a 0/0 creature with haste that's still a land. Put a +1/+1 counter on it. When it dies or is exiled, return it to the battlefield tapped.)\nWhenever this creature attacks, each opponent loses X life and you gain X life, where X is the number of creatures you control with +1/+1 counters on them.",
    setup_interceptors=dai_li_agents_setup,
)

DRAGONFLY_SWARM = make_creature(
    name="Dragonfly Swarm",
    power=0, toughness=3,
    mana_cost="{1}{U}{R}",
    colors={Color.RED, Color.BLUE},
    subtypes={"Dragon", "Insect"},
    text="Flying, ward {1} (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {1}.)\nThis creature's power is equal to the number of noncreature, nonland cards in your graveyard.\nWhen this creature dies, if there's a Lesson card in your graveyard, draw a card.",
    setup_interceptors=dragonfly_swarm_setup,
)

EARTH_KINGDOM_SOLDIER = make_creature(
    name="Earth Kingdom Soldier",
    power=3, toughness=4,
    mana_cost="{4}{G/W}",
    colors={Color.GREEN, Color.WHITE},
    subtypes={"Human", "Soldier"},
    text="Vigilance\nWhen this creature enters, put a +1/+1 counter on each of up to two target creatures you control.",
    setup_interceptors=earth_kingdom_soldier_setup,
)

EARTH_KINGS_LIEUTENANT = make_creature(
    name="Earth King's Lieutenant",
    power=1, toughness=1,
    mana_cost="{G}{W}",
    colors={Color.GREEN, Color.WHITE},
    subtypes={"Ally", "Human", "Soldier"},
    text="Trample\nWhen this creature enters, put a +1/+1 counter on each other Ally creature you control.\nWhenever another Ally you control enters, put a +1/+1 counter on this creature.",
    setup_interceptors=earth_kings_lieutenant_setup,
)

EARTH_RUMBLE_WRESTLERS = make_creature(
    name="Earth Rumble Wrestlers",
    power=3, toughness=4,
    mana_cost="{3}{R/G}",
    colors={Color.GREEN, Color.RED},
    subtypes={"Human", "Performer", "Warrior"},
    text="Reach\nThis creature gets +1/+0 and has trample as long as you control a land creature or a land entered the battlefield under your control this turn.",
    setup_interceptors=earth_rumble_wrestlers_setup,
)

EARTH_VILLAGE_RUFFIANS = make_creature(
    name="Earth Village Ruffians",
    power=3, toughness=1,
    mana_cost="{2}{B/G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Human", "Rogue", "Soldier"},
    text="When this creature dies, earthbend 2. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    setup_interceptors=earth_village_ruffians_setup,
)

FIRE_LORD_AZULA = make_creature(
    name="Fire Lord Azula",
    power=4, toughness=4,
    mana_cost="{1}{U}{B}{R}",
    colors={Color.BLACK, Color.RED, Color.BLUE},
    subtypes={"Human", "Noble"},
    supertypes={"Legendary"},
    text="Firebending 2 (Whenever this creature attacks, add {R}{R}. This mana lasts until end of combat.)\nWhenever you cast a spell while Fire Lord Azula is attacking, copy that spell. You may choose new targets for the copy. (A copy of a permanent spell becomes a token.)",
    setup_interceptors=fire_lord_azula_setup,
)

FIRE_LORD_ZUKO = make_creature(
    name="Fire Lord Zuko",
    power=2, toughness=4,
    mana_cost="{R}{W}{B}",
    colors={Color.BLACK, Color.RED, Color.WHITE},
    subtypes={"Ally", "Human", "Noble"},
    supertypes={"Legendary"},
    text="Firebending X, where X is Fire Lord Zuko's power. (Whenever this creature attacks, add X {R}. This mana lasts until end of combat.)\nWhenever you cast a spell from exile and whenever a permanent you control enters from exile, put a +1/+1 counter on each creature you control.",
    setup_interceptors=fire_lord_zuko_setup,
)

FOGGY_SWAMP_SPIRIT_KEEPER = make_creature(
    name="Foggy Swamp Spirit Keeper",
    power=2, toughness=4,
    mana_cost="{1}{U}{B}",
    colors={Color.BLACK, Color.BLUE},
    subtypes={"Ally", "Druid", "Human"},
    text="Lifelink\nWhenever you draw your second card each turn, create a 1/1 colorless Spirit creature token with \"This token can't block or be blocked by non-Spirit creatures.\"",
    setup_interceptors=foggy_swamp_spirit_keeper_setup,
)

GURU_PATHIK = make_creature(
    name="Guru Pathik",
    power=2, toughness=4,
    mana_cost="{2}{G/U}{G/U}",
    colors={Color.GREEN, Color.BLUE},
    subtypes={"Ally", "Human", "Monk"},
    supertypes={"Legendary"},
    text="When Guru Pathik enters, look at the top five cards of your library. You may reveal a Lesson, Saga, or Shrine card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.\nWhenever you cast a Lesson, Saga, or Shrine spell, put a +1/+1 counter on another target creature you control.",
    setup_interceptors=guru_pathik_setup,
)

HAMA_THE_BLOODBENDER = make_creature(
    name="Hama, the Bloodbender",
    power=3, toughness=3,
    mana_cost="{2}{U/B}{U/B}{U/B}",
    colors={Color.BLACK, Color.BLUE},
    subtypes={"Human", "Warlock"},
    supertypes={"Legendary"},
    text="When Hama enters, target opponent mills three cards. Exile up to one noncreature, nonland card from that player's graveyard. For as long as you control Hama, you may cast the exiled card during your turn by waterbending {X} rather than paying its mana cost, where X is its mana value. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=hama_the_bloodbender_setup,
)

HEI_BAI_SPIRIT_OF_BALANCE = make_creature(
    name="Hei Bai, Spirit of Balance",
    power=3, toughness=3,
    mana_cost="{2}{W/B}{W/B}",
    colors={Color.BLACK, Color.WHITE},
    subtypes={"Bear", "Spirit"},
    supertypes={"Legendary"},
    text="Whenever Hei Bai enters or attacks, you may sacrifice another creature or artifact. If you do, put two +1/+1 counters on Hei Bai.\nWhen Hei Bai leaves the battlefield, put its counters on target creature you control.",
    setup_interceptors=hei_bai_setup,
)

HERMITIC_HERBALIST = make_creature(
    name="Hermitic Herbalist",
    power=2, toughness=3,
    mana_cost="{G}{U}",
    colors={Color.GREEN, Color.BLUE},
    subtypes={"Ally", "Druid", "Human"},
    text="{T}: Add one mana of any color.\n{T}: Add two mana in any combination of colors. Spend this mana only to cast Lesson spells.",
)

IROH_GRAND_LOTUS = make_creature(
    name="Iroh, Grand Lotus",
    power=5, toughness=5,
    mana_cost="{3}{G}{U}{R}",
    colors={Color.GREEN, Color.RED, Color.BLUE},
    subtypes={"Ally", "Human", "Noble"},
    supertypes={"Legendary"},
    text="Firebending 2\nDuring your turn, each non-Lesson instant and sorcery card in your graveyard has flashback. The flashback cost is equal to that card's mana cost. (You may cast a card from your graveyard for its flashback cost. Then exile it.)\nDuring your turn, each Lesson card in your graveyard has flashback {1}.",
    setup_interceptors=iroh_grand_lotus_setup,
)

IROH_TEA_MASTER = make_creature(
    name="Iroh, Tea Master",
    power=2, toughness=2,
    mana_cost="{1}{R}{W}",
    colors={Color.RED, Color.WHITE},
    subtypes={"Ally", "Citizen", "Human"},
    supertypes={"Legendary"},
    text="When Iroh enters, create a Food token.\nAt the beginning of combat on your turn, you may have target opponent gain control of target permanent you control. When you do, create a 1/1 white Ally creature token. Put a +1/+1 counter on that token for each permanent you own that your opponents control.",
    setup_interceptors=iroh_tea_master_setup,
)

JET_FREEDOM_FIGHTER = make_creature(
    name="Jet, Freedom Fighter",
    power=3, toughness=1,
    mana_cost="{2}{R/W}{R/W}{R/W}",
    colors={Color.RED, Color.WHITE},
    subtypes={"Ally", "Human", "Rebel"},
    supertypes={"Legendary"},
    text="When Jet enters, he deals damage equal to the number of creatures you control to target creature an opponent controls.\nWhen Jet dies, put a +1/+1 counter on each of up to two target creatures.",
    setup_interceptors=jet_freedom_fighter_setup,
)

KATARA_THE_FEARLESS = make_creature(
    name="Katara, the Fearless",
    power=3, toughness=3,
    mana_cost="{G}{W}{U}",
    colors={Color.GREEN, Color.BLUE, Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="If a triggered ability of an Ally you control triggers, that ability triggers an additional time.",
    setup_interceptors=katara_the_fearless_setup,
)

KATARA_WATER_TRIBES_HOPE = make_creature(
    name="Katara, Water Tribe's Hope",
    power=3, toughness=3,
    mana_cost="{2}{W}{U}{U}",
    colors={Color.BLUE, Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="Vigilance\nWhen Katara enters, create a 1/1 white Ally creature token.\nWaterbend {X}: Creatures you control have base power and toughness X/X until end of turn. X can't be 0. Activate only during your turn. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=katara_water_tribes_hope_setup,
)

THE_LIONTURTLE = make_creature(
    name="The Lion-Turtle",
    power=3, toughness=6,
    mana_cost="{1}{G}{U}",
    colors={Color.GREEN, Color.BLUE},
    subtypes={"Cat", "Elder", "Turtle"},
    supertypes={"Legendary"},
    text="Vigilance, reach\nWhen The Lion-Turtle enters, you gain 3 life.\nThe Lion-Turtle can't attack or block unless there are three or more Lesson cards in your graveyard.\n{T}: Add one mana of any color.",
    setup_interceptors=the_lionturtle_setup,
)

LONG_FENG_GRAND_SECRETARIAT = make_creature(
    name="Long Feng, Grand Secretariat",
    power=2, toughness=3,
    mana_cost="{1}{B/G}{B/G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Advisor", "Human"},
    supertypes={"Legendary"},
    text="Whenever another creature you control or a land you control is put into a graveyard from the battlefield, put a +1/+1 counter on target creature you control.",
    setup_interceptors=long_feng_setup,
)

MESSENGER_HAWK = make_creature(
    name="Messenger Hawk",
    power=1, toughness=2,
    mana_cost="{2}{U/B}",
    colors={Color.BLACK, Color.BLUE},
    subtypes={"Bird", "Scout"},
    text="Flying\nWhen this creature enters, create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")\nThis creature gets +2/+0 as long as you've drawn two or more cards this turn.",
    setup_interceptors=messenger_hawk_setup,
)

OZAI_THE_PHOENIX_KING = make_creature(
    name="Ozai, the Phoenix King",
    power=7, toughness=7,
    mana_cost="{2}{B}{B}{R}{R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Human", "Noble"},
    supertypes={"Legendary"},
    text="Trample, firebending 4, haste\nIf you would lose unspent mana, that mana becomes red instead.\nOzai has flying and indestructible as long as you have six or more unspent mana.",
    setup_interceptors=ozai_the_phoenix_king_setup,
)

PLATYPUSBEAR = make_creature(
    name="Platypus-Bear",
    power=2, toughness=3,
    mana_cost="{1}{G/U}",
    colors={Color.GREEN, Color.BLUE},
    subtypes={"Bear", "Platypus"},
    text="Defender\nWhen this creature enters, mill two cards. (Put the top two cards of your library into your graveyard.)\nAs long as there is a Lesson card in your graveyard, this creature can attack as though it didn't have defender.",
    setup_interceptors=platypusbear_setup,
)

PRETENDING_POXBEARERS = make_creature(
    name="Pretending Poxbearers",
    power=2, toughness=1,
    mana_cost="{1}{W/B}",
    colors={Color.BLACK, Color.WHITE},
    subtypes={"Ally", "Citizen", "Human"},
    text="When this creature dies, create a 1/1 white Ally creature token.",
    setup_interceptors=pretending_poxbearers_setup,
)

PROFESSOR_ZEI_ANTHROPOLOGIST = make_creature(
    name="Professor Zei, Anthropologist",
    power=0, toughness=3,
    mana_cost="{U/R}{U/R}",
    colors={Color.RED, Color.BLUE},
    subtypes={"Advisor", "Ally", "Human"},
    supertypes={"Legendary"},
    text="{T}, Discard a card: Draw a card.\n{1}, {T}, Sacrifice Professor Zei: Return target instant or sorcery card from your graveyard to your hand. Activate only during your turn.",
    setup_interceptors=professor_zei_anthropologist_setup,
)

SANDBENDER_SCAVENGERS = make_creature(
    name="Sandbender Scavengers",
    power=1, toughness=1,
    mana_cost="{W}{B}",
    colors={Color.BLACK, Color.WHITE},
    subtypes={"Human", "Rogue"},
    text="Whenever you sacrifice another permanent, put a +1/+1 counter on this creature.\nWhen this creature dies, you may exile it. When you do, return target creature card with mana value less than or equal to this creature's power from your graveyard to the battlefield.",
    setup_interceptors=sandbender_scavengers_setup,
)

SOKKA_BOLD_BOOMERANGER = make_creature(
    name="Sokka, Bold Boomeranger",
    power=1, toughness=1,
    mana_cost="{U}{R}",
    colors={Color.RED, Color.BLUE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="When Sokka enters, discard up to two cards, then draw that many cards.\nWhenever you cast an artifact or Lesson spell, put a +1/+1 counter on Sokka.",
    setup_interceptors=sokka_bold_boomeranger_setup,
)

SOKKA_LATERAL_STRATEGIST = make_creature(
    name="Sokka, Lateral Strategist",
    power=2, toughness=4,
    mana_cost="{1}{W/U}{W/U}",
    colors={Color.BLUE, Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="Vigilance\nWhenever Sokka and at least one other creature attack, draw a card.",
    setup_interceptors=sokka_lateral_strategist_setup,
)

SOKKA_TENACIOUS_TACTICIAN = make_creature(
    name="Sokka, Tenacious Tactician",
    power=3, toughness=3,
    mana_cost="{1}{U}{R}{W}",
    colors={Color.RED, Color.BLUE, Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="Menace, prowess (Whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn.)\nOther Allies you control have menace and prowess.\nWhenever you cast a noncreature spell, create a 1/1 white Ally creature token.",
    setup_interceptors=sokka_tenacious_tactician_setup,
)

SUKI_KYOSHI_WARRIOR = make_creature(
    name="Suki, Kyoshi Warrior",
    power=0, toughness=4,
    mana_cost="{2}{G/W}{G/W}",
    colors={Color.GREEN, Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="Suki's power is equal to the number of creatures you control.\nWhenever Suki attacks, create a 1/1 white Ally creature token that's tapped and attacking.",
    setup_interceptors=suki_kyoshi_warrior_setup,
)

SUN_WARRIORS = make_creature(
    name="Sun Warriors",
    power=3, toughness=5,
    mana_cost="{2}{R}{W}",
    colors={Color.RED, Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    text="Firebending X, where X is the number of creatures you control. (Whenever this creature attacks, add X {R}. This mana lasts until end of combat.)\n{5}: Create a 1/1 white Ally creature token.",
    setup_interceptors=sun_warriors_setup,
)

TOLLS_OF_WAR = make_enchantment(
    name="Tolls of War",
    mana_cost="{W}{B}",
    colors={Color.BLACK, Color.WHITE},
    text="When this enchantment enters, create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")\nWhenever you sacrifice a permanent during your turn, create a 1/1 white Ally creature token. This ability triggers only once each turn.",
    setup_interceptors=tolls_of_war_setup,
)

TOPH_HARDHEADED_TEACHER = make_creature(
    name="Toph, Hardheaded Teacher",
    power=3, toughness=4,
    mana_cost="{2}{R}{G}",
    colors={Color.GREEN, Color.RED},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="When Toph enters, you may discard a card. If you do, return target instant or sorcery card from your graveyard to your hand.\nWhenever you cast a spell, earthbend 1. If that spell is a Lesson, put an additional +1/+1 counter on that land. (Target land you control becomes a 0/0 creature with haste that's still a land. Put a +1/+1 counter on it. When it dies or is exiled, return it to the battlefield tapped.)",
    setup_interceptors=toph_hardheaded_teacher_setup,
)

TOPH_THE_FIRST_METALBENDER = make_creature(
    name="Toph, the First Metalbender",
    power=3, toughness=3,
    mana_cost="{1}{R}{G}{W}",
    colors={Color.GREEN, Color.RED, Color.WHITE},
    subtypes={"Ally", "Human", "Warrior"},
    supertypes={"Legendary"},
    text="Nontoken artifacts you control are lands in addition to their other types. (They don't gain the ability to {T} for mana.)\nAt the beginning of your end step, earthbend 2. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    setup_interceptors=toph_first_metalbender_setup,
)

UNCLE_IROH = make_creature(
    name="Uncle Iroh",
    power=4, toughness=2,
    mana_cost="{1}{R/G}{R/G}",
    colors={Color.GREEN, Color.RED},
    subtypes={"Ally", "Human", "Noble"},
    supertypes={"Legendary"},
    text="Firebending 1 (Whenever this creature attacks, add {R}. This mana lasts until end of combat.)\nLesson spells you cast cost {1} less to cast.",
    setup_interceptors=uncle_iroh_setup,
)

VINDICTIVE_WARDEN = make_creature(
    name="Vindictive Warden",
    power=2, toughness=3,
    mana_cost="{2}{B/R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Human", "Soldier"},
    text="Menace (This creature can't be blocked except by two or more creatures.)\nFirebending 1 (Whenever this creature attacks, add {R}. This mana lasts until end of combat.)\n{3}: This creature deals 1 damage to each opponent.",
    setup_interceptors=vindictive_warden_setup,
)

WANDERING_MUSICIANS = make_creature(
    name="Wandering Musicians",
    power=2, toughness=5,
    mana_cost="{3}{R/W}",
    colors={Color.RED, Color.WHITE},
    subtypes={"Ally", "Bard", "Human"},
    text="Whenever this creature attacks, creatures you control get +1/+0 until end of turn.",
    setup_interceptors=wandering_musicians_setup,
)

WHITE_LOTUS_REINFORCEMENTS = make_creature(
    name="White Lotus Reinforcements",
    power=2, toughness=3,
    mana_cost="{1}{G}{W}",
    colors={Color.GREEN, Color.WHITE},
    subtypes={"Ally", "Human", "Soldier"},
    text="Vigilance\nOther Allies you control get +1/+1.",
    setup_interceptors=white_lotus_reinforcements_setup,
)

ZHAO_RUTHLESS_ADMIRAL = make_creature(
    name="Zhao, Ruthless Admiral",
    power=3, toughness=4,
    mana_cost="{2}{B/R}{B/R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Human", "Soldier"},
    supertypes={"Legendary"},
    text="Firebending 2 (Whenever this creature attacks, add {R}{R}. This mana lasts until end of combat.)\nWhenever you sacrifice another permanent, creatures you control get +1/+0 until end of turn.",
    setup_interceptors=zhao_ruthless_admiral_setup,
)

ZUKO_CONFLICTED = make_creature(
    name="Zuko, Conflicted",
    power=2, toughness=3,
    mana_cost="{B}{R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Human", "Rogue"},
    supertypes={"Legendary"},
    text="At the beginning of your first main phase, choose one that hasn't been chosen and you lose 2 life —\n• Draw a card.\n• Put a +1/+1 counter on Zuko.\n• Add {R}.\n• Exile Zuko, then return him to the battlefield under an opponent's control.",
    setup_interceptors=zuko_conflicted_setup,
)

BARRELS_OF_BLASTING_JELLY = make_artifact(
    name="Barrels of Blasting Jelly",
    mana_cost="{1}",
    text="{1}: Add one mana of any color. Activate only once each turn.\n{5}, {T}, Sacrifice this artifact: It deals 5 damage to target creature.",
    setup_interceptors=barrels_of_blasting_jelly_setup,
)

BENDERS_WATERSKIN = make_artifact(
    name="Bender's Waterskin",
    mana_cost="{3}",
    text="Untap this artifact during each other player's untap step.\n{T}: Add one mana of any color.",
)

FIRE_NATION_WARSHIP = make_artifact(
    name="Fire Nation Warship",
    mana_cost="{3}",
    text="Reach\nWhen this Vehicle dies, create a Clue token. (It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")\nCrew 2 (Tap any number of creatures you control with total power 2 or more: This Vehicle becomes an artifact creature until end of turn.)",
    subtypes={"Vehicle"},
    setup_interceptors=fire_nation_warship_setup,
)

KYOSHI_BATTLE_FAN = make_artifact(
    name="Kyoshi Battle Fan",
    mana_cost="{2}",
    text="When this Equipment enters, create a 1/1 white Ally creature token, then attach this Equipment to it.\nEquipped creature gets +1/+0.\nEquip {2} ({2}:Attach to target creature you control. Equip only as a sorcery.)",
    subtypes={"Equipment"},
    setup_interceptors=kyoshi_battle_fan_setup,
)

METEOR_SWORD = make_artifact(
    name="Meteor Sword",
    mana_cost="{7}",
    text="When this Equipment enters, destroy target permanent.\nEquipped creature gets +3/+3.\nEquip {3} ({3}:Attach to target creature you control. Equip only as a sorcery.)",
    subtypes={"Equipment"},
    setup_interceptors=meteor_sword_setup,
)

PLANETARIUM_OF_WAN_SHI_TONG = make_artifact(
    name="Planetarium of Wan Shi Tong",
    mana_cost="{6}",
    text="{1}, {T}: Scry 2.\nWhenever you scry or surveil, look at the top card of your library. You may cast that card without paying its mana cost. Do this only once each turn. (Look at the card after you scry or surveil.)",
    supertypes={"Legendary"},
    setup_interceptors=planetarium_of_wan_shi_tong_setup,
)

TRUSTY_BOOMERANG = make_artifact(
    name="Trusty Boomerang",
    mana_cost="{1}",
    text="Equipped creature has \"{1}, {T}: Tap target creature. Return Trusty Boomerang to its owner's hand.\"\nEquip {1} ({1}: Attach to target creature you control. Equip only as a sorcery.)",
    subtypes={"Equipment"},
    setup_interceptors=trusty_boomerang_setup,
)

THE_WALLS_OF_BA_SING_SE = make_artifact_creature(
    name="The Walls of Ba Sing Se",
    power=0, toughness=30,
    mana_cost="{8}",
    colors=set(),
    subtypes={"Wall"},
    supertypes={"Legendary"},
    text="Defender\nOther permanents you control have indestructible.",
    setup_interceptors=the_walls_of_ba_sing_se_setup,
)

WHITE_LOTUS_TILE = make_artifact(
    name="White Lotus Tile",
    mana_cost="{4}",
    text="This artifact enters tapped.\n{T}: Add X mana of any one color, where X is the greatest number of creatures you control that have a creature type in common.",
)

ABANDONED_AIR_TEMPLE = make_land(
    name="Abandoned Air Temple",
    text="This land enters tapped unless you control a basic land.\n{T}: Add {W}.\n{3}{W}, {T}: Put a +1/+1 counter on each creature you control.",
)

def _enters_tapped_unless(obj: GameObject, condition: Callable[[GameState], bool]) -> Interceptor:
    """"This land enters tapped unless <condition>": the play-land handler taps
    only an unconditional "enters tapped", so the land decides as it enters."""
    def enters(event: Event, st: GameState) -> list[Event]:
        if condition(st):
            return []
        return [Event(type=EventType.TAP, payload={'object_id': obj.id}, source=obj.id)]
    return make_etb_trigger(obj, enters)


def _you_control_a_basic_land(obj: GameObject) -> Callable[[GameState], bool]:
    return lambda st: any(o.zone == ZoneType.BATTLEFIELD and o.controller == obj.controller and o.id != obj.id
                          and CardType.LAND in o.characteristics.types and 'Basic' in o.characteristics.supertypes
                          for o in st.objects.values())


def agna_qela_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters tapped unless you control a basic land; {2}{U}, {T}: loot."""
    from src.engine.activated import register_activated_ability

    def loot(o: GameObject, st: GameState, targets) -> list[Event]:
        st._game.emit(Event(type=EventType.DRAW, payload={'player': o.controller, 'amount': 1}, source=o.id))
        return _discard_a_card(o.controller, st, o.id, "Agna Qel'a: discard a card")

    register_activated_ability(obj, cost="{2}{U}, {T}", effect_fn=loot,
                               description="{2}{U}, {T}: Draw a card, then discard a card.")
    return [_enters_tapped_unless(obj, _you_control_a_basic_land(obj))]


AGNA_QELA = make_land(
    name="Agna Qel'a",
    text="This land enters tapped unless you control a basic land.\n{T}: Add {U}.\n{2}{U}, {T}: Draw a card, then discard a card.",
    setup_interceptors=agna_qela_setup,
)

AIRSHIP_ENGINE_ROOM = make_land(
    name="Airship Engine Room",
    text="This land enters tapped.\n{T}: Add {U} or {R}.\n{4}, {T}, Sacrifice this land: Draw a card.",
    setup_interceptors=airship_engine_room_setup,
)

def ba_sing_se_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters tapped unless you control a basic land; {2}{G}, {T}: earthbend 2, as a sorcery."""
    from src.engine.activated import register_activated_ability

    register_activated_ability(obj, cost="{2}{G}, {T}", effect_fn=lambda o, st, targets: _earthbend(o, st, 2),
                               sorcery_speed=True, description="{2}{G}, {T}: Earthbend 2.")
    return [_enters_tapped_unless(obj, _you_control_a_basic_land(obj))]


BA_SING_SE = make_land(
    name="Ba Sing Se",
    text="This land enters tapped unless you control a basic land.\n{T}: Add {G}.\n{2}{G}, {T}: Earthbend 2. Activate only as a sorcery. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    setup_interceptors=ba_sing_se_setup,
)

BOILING_ROCK_PRISON = make_land(
    name="Boiling Rock Prison",
    text="This land enters tapped.\n{T}: Add {B} or {R}.\n{4}, {T}, Sacrifice this land: Draw a card.",
    setup_interceptors=boiling_rock_prison_setup,
)

FIRE_NATION_PALACE = make_land(
    name="Fire Nation Palace",
    text="This land enters tapped unless you control a basic land.\n{T}: Add {R}.\n{1}{R}, {T}: Target creature you control gains firebending 4 until end of turn. (Whenever it attacks, add {R}{R}{R}{R}. This mana lasts until end of combat.)",
    setup_interceptors=fire_nation_palace_setup,
)

FOGGY_BOTTOM_SWAMP = make_land(
    name="Foggy Bottom Swamp",
    text="This land enters tapped.\n{T}: Add {B} or {G}.\n{4}, {T}, Sacrifice this land: Draw a card.",
    setup_interceptors=foggy_bottom_swamp_setup,
)

JASMINE_DRAGON_TEA_SHOP = make_land(
    name="Jasmine Dragon Tea Shop",
    text="{T}: Add {C}.\n{T}: Add one mana of any color. Spend this mana only to cast an Ally spell or activate an ability of an Ally source.\n{5}, {T}: Create a 1/1 white Ally creature token.",
    setup_interceptors=jasmine_dragon_tea_shop_setup,
)

KYOSHI_VILLAGE = make_land(
    name="Kyoshi Village",
    text="This land enters tapped.\n{T}: Add {G} or {W}.\n{4}, {T}, Sacrifice this land: Draw a card.",
    setup_interceptors=kyoshi_village_setup,
)

MEDITATION_POOLS = make_land(
    name="Meditation Pools",
    text="This land enters tapped.\n{T}: Add {G} or {U}.\n{4}, {T}, Sacrifice this land: Draw a card.",
    setup_interceptors=meditation_pools_setup,
)

MISTY_PALMS_OASIS = make_land(
    name="Misty Palms Oasis",
    text="This land enters tapped.\n{T}: Add {W} or {B}.\n{4}, {T}, Sacrifice this land: Draw a card.",
    setup_interceptors=misty_palms_oasis_setup,
)

NORTH_POLE_GATES = make_land(
    name="North Pole Gates",
    text="This land enters tapped.\n{T}: Add {W} or {U}.\n{4}, {T}, Sacrifice this land: Draw a card.",
    setup_interceptors=north_pole_gates_setup,
)

OMASHU_CITY = make_land(
    name="Omashu City",
    text="This land enters tapped.\n{T}: Add {R} or {G}.\n{4}, {T}, Sacrifice this land: Draw a card.",
    setup_interceptors=omashu_city_setup,
)

REALM_OF_KOH = make_land(
    name="Realm of Koh",
    text="This land enters tapped unless you control a basic land.\n{T}: Add {B}.\n{3}{B}, {T}: Create a 1/1 colorless Spirit creature token with \"This token can't block or be blocked by non-Spirit creatures.\"",
)

RUMBLE_ARENA = make_land(
    name="Rumble Arena",
    text="Vigilance\nWhen this land enters, scry 1. (Look at the top card of your library. You may put it on the bottom.)\n{T}: Add {C}.\n{1}, {T}: Add one mana of any color.",
    setup_interceptors=rumble_arena_setup,
)

SECRET_TUNNEL = make_land(
    name="Secret Tunnel",
    text="This land can't be blocked.\n{T}: Add {C}.\n{4}, {T}: Two target creatures you control that share a creature type can't be blocked this turn.",
    subtypes={"Cave"},
    setup_interceptors=secret_tunnel_setup,
)

SERPENTS_PASS = make_land(
    name="Serpent's Pass",
    text="This land enters tapped.\n{T}: Add {U} or {B}.\n{4}, {T}, Sacrifice this land: Draw a card.",
    setup_interceptors=serpents_pass_setup,
)

SUNBLESSED_PEAK = make_land(
    name="Sun-Blessed Peak",
    text="This land enters tapped.\n{T}: Add {R} or {W}.\n{4}, {T}, Sacrifice this land: Draw a card.",
    setup_interceptors=sunblessed_peak_setup,
)

WHITE_LOTUS_HIDEOUT = make_land(
    name="White Lotus Hideout",
    text="{T}: Add {C}.\n{T}: Add one mana of any color. Spend this mana only to cast a Lesson or Shrine spell.\n{1}, {T}: Add one mana of any color.",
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

AVATAR_TLA_CARDS = {
    "Aang's Journey": AANGS_JOURNEY,
    "Energybending": ENERGYBENDING,
    "Zuko's Exile": ZUKOS_EXILE,
    "Aang, the Last Airbender": AANG_THE_LAST_AIRBENDER,
    "Aang's Iceberg": AANGS_ICEBERG,
    "Airbender Ascension": AIRBENDER_ASCENSION,
    "Airbender's Reversal": AIRBENDERS_REVERSAL,
    "Airbending Lesson": AIRBENDING_LESSON,
    "Appa, Loyal Sky Bison": APPA_LOYAL_SKY_BISON,
    "Appa, Steadfast Guardian": APPA_STEADFAST_GUARDIAN,
    "Avatar Enthusiasts": AVATAR_ENTHUSIASTS,
    "Avatar's Wrath": AVATARS_WRATH,
    "Compassionate Healer": COMPASSIONATE_HEALER,
    "Curious Farm Animals": CURIOUS_FARM_ANIMALS,
    "Destined Confrontation": DESTINED_CONFRONTATION,
    "Earth Kingdom Jailer": EARTH_KINGDOM_JAILER,
    "Earth Kingdom Protectors": EARTH_KINGDOM_PROTECTORS,
    "Enter the Avatar State": ENTER_THE_AVATAR_STATE,
    "Fancy Footwork": FANCY_FOOTWORK,
    "Gather the White Lotus": GATHER_THE_WHITE_LOTUS,
    "Glider Kids": GLIDER_KIDS,
    "Glider Staff": GLIDER_STAFF,
    "Hakoda, Selfless Commander": HAKODA_SELFLESS_COMMANDER,
    "Invasion Reinforcements": INVASION_REINFORCEMENTS,
    "Jeong Jeong's Deserters": JEONG_JEONGS_DESERTERS,
    "Kyoshi Warriors": KYOSHI_WARRIORS,
    "The Legend of Yangchen": THE_LEGEND_OF_YANGCHEN,
    "Master Piandao": MASTER_PIANDAO,
    "Momo, Friendly Flier": MOMO_FRIENDLY_FLIER,
    "Momo, Playful Pet": MOMO_PLAYFUL_PET,
    "Path to Redemption": PATH_TO_REDEMPTION,
    "Rabaroo Troop": RABAROO_TROOP,
    "Razor Rings": RAZOR_RINGS,
    "Sandbenders' Storm": SANDBENDERS_STORM,
    "South Pole Voyager": SOUTH_POLE_VOYAGER,
    "Southern Air Temple": SOUTHERN_AIR_TEMPLE,
    "Suki, Courageous Rescuer": SUKI_COURAGEOUS_RESCUER,
    "Team Avatar": TEAM_AVATAR,
    "United Front": UNITED_FRONT,
    "Vengeful Villagers": VENGEFUL_VILLAGERS,
    "Water Tribe Captain": WATER_TRIBE_CAPTAIN,
    "Water Tribe Rallier": WATER_TRIBE_RALLIER,
    "Yip Yip!": YIP_YIP,
    "Accumulate Wisdom": ACCUMULATE_WISDOM,
    "Benevolent River Spirit": BENEVOLENT_RIVER_SPIRIT,
    "Boomerang Basics": BOOMERANG_BASICS,
    "Crashing Wave": CRASHING_WAVE,
    "Ember Island Production": EMBER_ISLAND_PRODUCTION,
    "First-Time Flyer": FIRSTTIME_FLYER,
    "Flexible Waterbender": FLEXIBLE_WATERBENDER,
    "Forecasting Fortune Teller": FORECASTING_FORTUNE_TELLER,
    "Geyser Leaper": GEYSER_LEAPER,
    "Giant Koi": GIANT_KOI,
    "Gran-Gran": GRANGRAN,
    "Honest Work": HONEST_WORK,
    "Iguana Parrot": IGUANA_PARROT,
    "Invasion Submersible": INVASION_SUBMERSIBLE,
    "It'll Quench Ya!": ITLL_QUENCH_YA,
    "Katara, Bending Prodigy": KATARA_BENDING_PRODIGY,
    "Knowledge Seeker": KNOWLEDGE_SEEKER,
    "The Legend of Kuruk": THE_LEGEND_OF_KURUK,
    "Lost Days": LOST_DAYS,
    "Master Pakku": MASTER_PAKKU,
    "The Mechanist, Aerial Artisan": THE_MECHANIST_AERIAL_ARTISAN,
    "North Pole Patrol": NORTH_POLE_PATROL,
    "Octopus Form": OCTOPUS_FORM,
    "Otter-Penguin": OTTERPENGUIN,
    "Rowdy Snowballers": ROWDY_SNOWBALLERS,
    "Secret of Bloodbending": SECRET_OF_BLOODBENDING,
    "Serpent of the Pass": SERPENT_OF_THE_PASS,
    "Sokka's Haiku": SOKKAS_HAIKU,
    "The Spirit Oasis": THE_SPIRIT_OASIS,
    "Spirit Water Revival": SPIRIT_WATER_REVIVAL,
    "Teo, Spirited Glider": TEO_SPIRITED_GLIDER,
    "Tiger-Seal": TIGERSEAL,
    "Ty Lee, Chi Blocker": TY_LEE_CHI_BLOCKER,
    "The Unagi of Kyoshi Island": THE_UNAGI_OF_KYOSHI_ISLAND,
    "Wan Shi Tong, Librarian": WAN_SHI_TONG_LIBRARIAN,
    "Waterbender Ascension": WATERBENDER_ASCENSION,
    "Waterbending Lesson": WATERBENDING_LESSON,
    "Waterbending Scroll": WATERBENDING_SCROLL,
    "Watery Grasp": WATERY_GRASP,
    "Yue, the Moon Spirit": YUE_THE_MOON_SPIRIT,
    "Azula Always Lies": AZULA_ALWAYS_LIES,
    "Azula, On the Hunt": AZULA_ON_THE_HUNT,
    "Beetle-Headed Merchants": BEETLEHEADED_MERCHANTS,
    "Boiling Rock Rioter": BOILING_ROCK_RIOTER,
    "Buzzard-Wasp Colony": BUZZARDWASP_COLONY,
    "Callous Inspector": CALLOUS_INSPECTOR,
    "Canyon Crawler": CANYON_CRAWLER,
    "Cat-Gator": CATGATOR,
    "Corrupt Court Official": CORRUPT_COURT_OFFICIAL,
    "Dai Li Indoctrination": DAI_LI_INDOCTRINATION,
    "Day of Black Sun": DAY_OF_BLACK_SUN,
    "Deadly Precision": DEADLY_PRECISION,
    "Epic Downfall": EPIC_DOWNFALL,
    "Fatal Fissure": FATAL_FISSURE,
    "The Fire Nation Drill": THE_FIRE_NATION_DRILL,
    "Fire Nation Engineer": FIRE_NATION_ENGINEER,
    "Fire Navy Trebuchet": FIRE_NAVY_TREBUCHET,
    "Foggy Swamp Hunters": FOGGY_SWAMP_HUNTERS,
    "Foggy Swamp Visions": FOGGY_SWAMP_VISIONS,
    "Heartless Act": HEARTLESS_ACT,
    "Hog-Monkey": HOGMONKEY,
    "Joo Dee, One of Many": JOO_DEE_ONE_OF_MANY,
    "June, Bounty Hunter": JUNE_BOUNTY_HUNTER,
    "Koh, the Face Stealer": KOH_THE_FACE_STEALER,
    "Lo and Li, Twin Tutors": LO_AND_LI_TWIN_TUTORS,
    "Mai, Scornful Striker": MAI_SCORNFUL_STRIKER,
    "Merchant of Many Hats": MERCHANT_OF_MANY_HATS,
    "Northern Air Temple": NORTHERN_AIR_TEMPLE,
    "Obsessive Pursuit": OBSESSIVE_PURSUIT,
    "Ozai's Cruelty": OZAIS_CRUELTY,
    "Phoenix Fleet Airship": PHOENIX_FLEET_AIRSHIP,
    "Pirate Peddlers": PIRATE_PEDDLERS,
    "Raven Eagle": RAVEN_EAGLE,
    "The Rise of Sozin": THE_RISE_OF_SOZIN,
    "Ruinous Waterbending": RUINOUS_WATERBENDING,
    "Sold Out": SOLD_OUT,
    "Swampsnare Trap": SWAMPSNARE_TRAP,
    "Tundra Tank": TUNDRA_TANK,
    "Wolfbat": WOLFBAT,
    "Zuko's Conviction": ZUKOS_CONVICTION,
    "Boar-q-pine": BOARQPINE,
    "Bumi Bash": BUMI_BASH,
    "The Cave of Two Lovers": THE_CAVE_OF_TWO_LOVERS,
    "Combustion Man": COMBUSTION_MAN,
    "Combustion Technique": COMBUSTION_TECHNIQUE,
    "Crescent Island Temple": CRESCENT_ISLAND_TEMPLE,
    "Cunning Maneuver": CUNNING_MANEUVER,
    "Deserter's Disciple": DESERTERS_DISCIPLE,
    "Fated Firepower": FATED_FIREPOWER,
    "Fire Nation Attacks": FIRE_NATION_ATTACKS,
    "Fire Nation Cadets": FIRE_NATION_CADETS,
    "Fire Nation Raider": FIRE_NATION_RAIDER,
    "Fire Sages": FIRE_SAGES,
    "Firebender Ascension": FIREBENDER_ASCENSION,
    "Firebending Lesson": FIREBENDING_LESSON,
    "Firebending Student": FIREBENDING_STUDENT,
    "How to Start a Riot": HOW_TO_START_A_RIOT,
    "Iroh's Demonstration": IROHS_DEMONSTRATION,
    "Jeong Jeong, the Deserter": JEONG_JEONG_THE_DESERTER,
    "Jet's Brainwashing": JETS_BRAINWASHING,
    "The Last Agni Kai": THE_LAST_AGNI_KAI,
    "The Legend of Roku": THE_LEGEND_OF_ROKU,
    "Lightning Strike": LIGHTNING_STRIKE,
    "Mai, Jaded Edge": MAI_JADED_EDGE,
    "Mongoose Lizard": MONGOOSE_LIZARD,
    "Price of Freedom": PRICE_OF_FREEDOM,
    "Ran and Shaw": RAN_AND_SHAW,
    "Redirect Lightning": REDIRECT_LIGHTNING,
    "Rough Rhino Cavalry": ROUGH_RHINO_CAVALRY,
    "Solstice Revelations": SOLSTICE_REVELATIONS,
    "Sozin's Comet": SOZINS_COMET,
    "Tiger-Dillo": TIGERDILLO,
    "Treetop Freedom Fighters": TREETOP_FREEDOM_FIGHTERS,
    "Twin Blades": TWIN_BLADES,
    "Ty Lee, Artful Acrobat": TY_LEE_ARTFUL_ACROBAT,
    "War Balloon": WAR_BALLOON,
    "Wartime Protestors": WARTIME_PROTESTORS,
    "Yuyan Archers": YUYAN_ARCHERS,
    "Zhao, the Moon Slayer": ZHAO_THE_MOON_SLAYER,
    "Zuko, Exiled Prince": ZUKO_EXILED_PRINCE,
    "Allies at Last": ALLIES_AT_LAST,
    "Avatar Destiny": AVATAR_DESTINY,
    "Badgermole": BADGERMOLE,
    "Badgermole Cub": BADGERMOLE_CUB,
    "The Boulder, Ready to Rumble": THE_BOULDER_READY_TO_RUMBLE,
    "Bumi, King of Three Trials": BUMI_KING_OF_THREE_TRIALS,
    "Cycle of Renewal": CYCLE_OF_RENEWAL,
    "Diligent Zookeeper": DILIGENT_ZOOKEEPER,
    "The Earth King": THE_EARTH_KING,
    "Earth Kingdom General": EARTH_KINGDOM_GENERAL,
    "Earth Rumble": EARTH_RUMBLE,
    "Earthbender Ascension": EARTHBENDER_ASCENSION,
    "Earthbending Lesson": EARTHBENDING_LESSON,
    "Earthen Ally": EARTHEN_ALLY,
    "Elemental Teachings": ELEMENTAL_TEACHINGS,
    "Flopsie, Bumi's Buddy": FLOPSIE_BUMIS_BUDDY,
    "Foggy Swamp Vinebender": FOGGY_SWAMP_VINEBENDER,
    "Great Divide Guide": GREAT_DIVIDE_GUIDE,
    "Haru, Hidden Talent": HARU_HIDDEN_TALENT,
    "Invasion Tactics": INVASION_TACTICS,
    "Kyoshi Island Plaza": KYOSHI_ISLAND_PLAZA,
    "Leaves from the Vine": LEAVES_FROM_THE_VINE,
    "The Legend of Kyoshi": THE_LEGEND_OF_KYOSHI,
    "Origin of Metalbending": ORIGIN_OF_METALBENDING,
    "Ostrich-Horse": OSTRICHHORSE,
    "Pillar Launch": PILLAR_LAUNCH,
    "Raucous Audience": RAUCOUS_AUDIENCE,
    "Rebellious Captives": REBELLIOUS_CAPTIVES,
    "Rockalanche": ROCKALANCHE,
    "Rocky Rebuke": ROCKY_REBUKE,
    "Saber-Tooth Moose-Lion": SABERTOOTH_MOOSELION,
    "Seismic Sense": SEISMIC_SENSE,
    "Shared Roots": SHARED_ROOTS,
    "Sparring Dummy": SPARRING_DUMMY,
    "Toph, the Blind Bandit": TOPH_THE_BLIND_BANDIT,
    "True Ancestry": TRUE_ANCESTRY,
    "Turtle-Duck": TURTLEDUCK,
    "Unlucky Cabbage Merchant": UNLUCKY_CABBAGE_MERCHANT,
    "Walltop Sentries": WALLTOP_SENTRIES,
    "Aang, at the Crossroads": AANG_AT_THE_CROSSROADS,
    "Aang, Swift Savior": AANG_SWIFT_SAVIOR,
    "Abandon Attachments": ABANDON_ATTACHMENTS,
    "Air Nomad Legacy": AIR_NOMAD_LEGACY,
    "Avatar Aang": AVATAR_AANG,
    "Azula, Cunning Usurper": AZULA_CUNNING_USURPER,
    "Beifong's Bounty Hunters": BEIFONGS_BOUNTY_HUNTERS,
    "Bitter Work": BITTER_WORK,
    "Bumi, Unleashed": BUMI_UNLEASHED,
    "Cat-Owl": CATOWL,
    "Cruel Administrator": CRUEL_ADMINISTRATOR,
    "Dai Li Agents": DAI_LI_AGENTS,
    "Dragonfly Swarm": DRAGONFLY_SWARM,
    "Earth Kingdom Soldier": EARTH_KINGDOM_SOLDIER,
    "Earth King's Lieutenant": EARTH_KINGS_LIEUTENANT,
    "Earth Rumble Wrestlers": EARTH_RUMBLE_WRESTLERS,
    "Earth Village Ruffians": EARTH_VILLAGE_RUFFIANS,
    "Fire Lord Azula": FIRE_LORD_AZULA,
    "Fire Lord Zuko": FIRE_LORD_ZUKO,
    "Foggy Swamp Spirit Keeper": FOGGY_SWAMP_SPIRIT_KEEPER,
    "Guru Pathik": GURU_PATHIK,
    "Hama, the Bloodbender": HAMA_THE_BLOODBENDER,
    "Hei Bai, Spirit of Balance": HEI_BAI_SPIRIT_OF_BALANCE,
    "Hermitic Herbalist": HERMITIC_HERBALIST,
    "Iroh, Grand Lotus": IROH_GRAND_LOTUS,
    "Iroh, Tea Master": IROH_TEA_MASTER,
    "Jet, Freedom Fighter": JET_FREEDOM_FIGHTER,
    "Katara, the Fearless": KATARA_THE_FEARLESS,
    "Katara, Water Tribe's Hope": KATARA_WATER_TRIBES_HOPE,
    "The Lion-Turtle": THE_LIONTURTLE,
    "Long Feng, Grand Secretariat": LONG_FENG_GRAND_SECRETARIAT,
    "Messenger Hawk": MESSENGER_HAWK,
    "Ozai, the Phoenix King": OZAI_THE_PHOENIX_KING,
    "Platypus-Bear": PLATYPUSBEAR,
    "Pretending Poxbearers": PRETENDING_POXBEARERS,
    "Professor Zei, Anthropologist": PROFESSOR_ZEI_ANTHROPOLOGIST,
    "Sandbender Scavengers": SANDBENDER_SCAVENGERS,
    "Sokka, Bold Boomeranger": SOKKA_BOLD_BOOMERANGER,
    "Sokka, Lateral Strategist": SOKKA_LATERAL_STRATEGIST,
    "Sokka, Tenacious Tactician": SOKKA_TENACIOUS_TACTICIAN,
    "Suki, Kyoshi Warrior": SUKI_KYOSHI_WARRIOR,
    "Sun Warriors": SUN_WARRIORS,
    "Tolls of War": TOLLS_OF_WAR,
    "Toph, Hardheaded Teacher": TOPH_HARDHEADED_TEACHER,
    "Toph, the First Metalbender": TOPH_THE_FIRST_METALBENDER,
    "Uncle Iroh": UNCLE_IROH,
    "Vindictive Warden": VINDICTIVE_WARDEN,
    "Wandering Musicians": WANDERING_MUSICIANS,
    "White Lotus Reinforcements": WHITE_LOTUS_REINFORCEMENTS,
    "Zhao, Ruthless Admiral": ZHAO_RUTHLESS_ADMIRAL,
    "Zuko, Conflicted": ZUKO_CONFLICTED,
    "Barrels of Blasting Jelly": BARRELS_OF_BLASTING_JELLY,
    "Bender's Waterskin": BENDERS_WATERSKIN,
    "Fire Nation Warship": FIRE_NATION_WARSHIP,
    "Kyoshi Battle Fan": KYOSHI_BATTLE_FAN,
    "Meteor Sword": METEOR_SWORD,
    "Planetarium of Wan Shi Tong": PLANETARIUM_OF_WAN_SHI_TONG,
    "Trusty Boomerang": TRUSTY_BOOMERANG,
    "The Walls of Ba Sing Se": THE_WALLS_OF_BA_SING_SE,
    "White Lotus Tile": WHITE_LOTUS_TILE,
    "Abandoned Air Temple": ABANDONED_AIR_TEMPLE,
    "Agna Qel'a": AGNA_QELA,
    "Airship Engine Room": AIRSHIP_ENGINE_ROOM,
    "Ba Sing Se": BA_SING_SE,
    "Boiling Rock Prison": BOILING_ROCK_PRISON,
    "Fire Nation Palace": FIRE_NATION_PALACE,
    "Foggy Bottom Swamp": FOGGY_BOTTOM_SWAMP,
    "Jasmine Dragon Tea Shop": JASMINE_DRAGON_TEA_SHOP,
    "Kyoshi Village": KYOSHI_VILLAGE,
    "Meditation Pools": MEDITATION_POOLS,
    "Misty Palms Oasis": MISTY_PALMS_OASIS,
    "North Pole Gates": NORTH_POLE_GATES,
    "Omashu City": OMASHU_CITY,
    "Realm of Koh": REALM_OF_KOH,
    "Rumble Arena": RUMBLE_ARENA,
    "Secret Tunnel": SECRET_TUNNEL,
    "Serpent's Pass": SERPENTS_PASS,
    "Sun-Blessed Peak": SUNBLESSED_PEAK,
    "White Lotus Hideout": WHITE_LOTUS_HIDEOUT,
    "Plains": PLAINS,
    "Island": ISLAND,
    "Swamp": SWAMP,
    "Mountain": MOUNTAIN,
    "Forest": FOREST,
}
