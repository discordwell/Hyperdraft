"""
Wilds_of_Eldraine (WOE) Card Implementations

Real card data fetched from Scryfall API.
281 cards in set.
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
    Event, EventType,
    Interceptor, InterceptorPriority, InterceptorAction, InterceptorResult,
    GameObject, GameState, ZoneType, CardType, Color,
    Characteristics, ObjectState, CardDefinition, CardFace,
    make_creature, make_enchantment,
    new_id, get_power, get_toughness
)
from typing import Optional, Callable
from src.cards.interceptor_helpers import (
    make_etb_trigger, make_death_trigger, make_attack_trigger,
    make_static_pt_boost, make_keyword_grant, make_spell_cast_trigger,
    make_upkeep_trigger, make_end_step_trigger, make_damage_trigger,
    other_creatures_you_control, other_creatures_with_subtype,
    creatures_you_control, creatures_with_subtype, create_target_choice,
    create_may_choice,
    create_modal_choice,
    make_modal_resolve,
    ModeSpec,
    normalize_target,
    make_saga_setup,
    make_activated_ability,
    make_loot_ability,
    make_life_gain_ability,
    make_equipment_setup,
    make_aura_setup,
    make_ward,
    was_bargained,
    make_adventure_setup,
    becomes_copy_of,
    make_castable_from_zone,
    make_castable_from_graveyard,
    make_castable_from_exile,
    make_castable_from_library_top,
    make_cost_reduction,
    exile_cards_named,
    legal_target_ids,
    topmost_spell,
)
from src.engine.targeting import (
    TargetRequirement, TargetFilter,
    target_creature, target_any, target_player, target_spell,
    permanent_filter, creature_filter, card_in_graveyard_filter,
)


# =============================================================================
# HELPER FUNCTIONS
# =============================================================================

# =============================================================================
# INTERCEPTOR SETUP FUNCTIONS
# =============================================================================

# --- White Cards ---

def charmed_clothier_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Royal Role token attached to another target creature you control."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Royal Role',
                'controller': obj.controller,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True,
                'grants_power': 1,
                'grants_toughness': 1,
                'grants_ward': 1
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def cursed_courtier_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Cursed Role token attached to it."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Cursed Role',
                'controller': obj.controller,
                'attach_to': obj.id,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def discerning_financier_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At the beginning of your upkeep, if an opponent controls more lands than you, create a Treasure token."""
    def upkeep_effect(event: Event, state: GameState) -> list[Event]:
        # Count lands for controller
        controller_lands = sum(1 for o in state.objects.values()
                              if o.controller == obj.controller and
                              CardType.LAND in o.characteristics.types and
                              o.zone == ZoneType.BATTLEFIELD)
        # Check if any opponent has more
        for player_id in state.players:
            if player_id != obj.controller:
                opponent_lands = sum(1 for o in state.objects.values()
                                    if o.controller == player_id and
                                    CardType.LAND in o.characteristics.types and
                                    o.zone == ZoneType.BATTLEFIELD)
                if opponent_lands > controller_lands:
                    return [Event(
                        type=EventType.OBJECT_CREATED,
                        payload={
                            'name': 'Treasure',
                            'controller': obj.controller,
                            'types': [CardType.ARTIFACT],
                            'subtypes': ['Treasure'],
                            'is_token': True
                        },
                        source=obj.id
                    )]
        return []
    return [make_upkeep_trigger(obj, upkeep_effect)]


def knight_of_doves_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an enchantment you control is put into a graveyard from the battlefield, create a 1/1 white Bird creature token with flying."""
    def enchantment_dies_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_obj = state.objects.get(event.payload.get('object_id'))
        if not dying_obj:
            return False
        return (dying_obj.controller == obj.controller and
                CardType.ENCHANTMENT in dying_obj.characteristics.types)

    def create_bird(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Bird Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Bird'],
                'colors': [Color.WHITE],
                'abilities': ['flying'],
                'is_token': True
            },
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=enchantment_dies_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=create_bird(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=create_bird,
    )]


def moonshaker_cavalry_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, creatures you control gain flying and get +X/+X until end of turn."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        creature_count = sum(1 for o in state.objects.values()
                            if o.controller == obj.controller and
                            CardType.CREATURE in o.characteristics.types and
                            o.zone == ZoneType.BATTLEFIELD)
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                CardType.CREATURE in o.characteristics.types and
                o.zone == ZoneType.BATTLEFIELD):
                events.append(Event(
                    type=EventType.TEMPORARY_EFFECT,
                    payload={
                        'object_id': o.id,
                        'power_mod': creature_count,
                        'toughness_mod': creature_count,
                        'grant_abilities': ['flying'],
                        'duration': 'end_of_turn'
                    },
                    source=obj.id
                ))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def protective_parents_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, create a Young Hero Role token attached to up to one target creature you control."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Young Hero Role',
                'controller': obj.controller,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


def savior_of_the_sleeping_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an enchantment you control is put into a graveyard from the battlefield, put a +1/+1 counter on this creature."""
    def enchantment_dies_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_obj = state.objects.get(event.payload.get('object_id'))
        if not dying_obj:
            return False
        return (dying_obj.controller == obj.controller and
                CardType.ENCHANTMENT in dying_obj.characteristics.types)

    def add_counter(event: Event, state: GameState) -> list[Event]:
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
        filter=enchantment_dies_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=add_counter(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=add_counter,
    )]


def stockpiling_celebrant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, you may return another target nonland permanent you control to its owner's hand."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Would need targeting, simplified to just trigger scry if bounce happens
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def a_tale_for_the_ages_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enchanted creatures you control get +2/+2."""
    def affects_enchanted_creatures(target: GameObject, state: GameState) -> bool:
        if target.controller != obj.controller:
            return False
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        # Check if creature is enchanted (has aura attached)
        for o in state.objects.values():
            if (CardType.ENCHANTMENT in o.characteristics.types and
                'Aura' in o.characteristics.subtypes and
                o.zone == ZoneType.BATTLEFIELD and
                o.state.attached_to == target.id):
                return True
        return False

    return make_static_pt_boost(obj, 2, 2, affects_enchanted_creatures)


# --- Blue Cards ---

def archive_dragon_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, scry 2."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def mocking_sprite_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Instant and sorcery spells you cast cost {1} less to cast."""
    def cost_reduction_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_COST:
            return False
        spell_id = event.payload.get('spell_id')
        spell = state.objects.get(spell_id)
        if not spell:
            return False
        if spell.controller != obj.controller:
            return False
        types = spell.characteristics.types
        return CardType.INSTANT in types or CardType.SORCERY in types

    def reduce_cost(event: Event, state: GameState) -> InterceptorResult:
        new_event = event.copy()
        current_reduction = new_event.payload.get('generic_reduction', 0)
        new_event.payload['generic_reduction'] = current_reduction + 1
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new_event)

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.QUERY,
        filter=cost_reduction_filter,
        handler=reduce_cost,
        duration='while_on_battlefield'
    )]


def splashy_spellcaster_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast an instant or sorcery spell, create a Sorcerer Role token."""
    def spell_cast_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Sorcerer Role',
                'controller': obj.controller,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_spell_cast_trigger(
        obj, spell_cast_effect,
        spell_type_filter={CardType.INSTANT, CardType.SORCERY}
    )]


def stormkeld_prowler_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast a spell with mana value 5 or greater, put two +1/+1 counters on this creature."""
    def big_spell_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 2},
            source=obj.id
        )]
    return [make_spell_cast_trigger(obj, big_spell_effect, mana_value_min=5)]


def talions_messenger_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you attack with one or more Faeries, draw a card, then discard a card."""
    def faerie_attack_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ATTACK_DECLARED:
            return False
        attacker_id = event.payload.get('attacker_id')
        attacker = state.objects.get(attacker_id)
        if not attacker:
            return False
        return (attacker.controller == obj.controller and
                'Faerie' in attacker.characteristics.subtypes)

    def draw_discard_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id),
            Event(type=EventType.DISCARD, payload={'player': obj.controller, 'amount': 1}, source=obj.id)
        ]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=faerie_attack_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=draw_discard_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=draw_discard_effect,
    )]


# --- Black Cards ---

def ashioks_reaper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an enchantment you control is put into a graveyard from the battlefield, draw a card."""
    def enchantment_dies_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_obj = state.objects.get(event.payload.get('object_id'))
        if not dying_obj:
            return False
        return (dying_obj.controller == obj.controller and
                CardType.ENCHANTMENT in dying_obj.characteristics.types)

    def draw_card(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=enchantment_dies_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=draw_card(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=draw_card,
    )]


def dream_spoilers_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast a spell during an opponent's turn, up to one target creature an opponent controls gets -1/-1 until end of turn."""
    def opponent_turn_cast_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != obj.controller:
            return False
        return state.active_player != obj.controller

    def minus_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TEMPORARY_EFFECT,
            payload={'power_mod': -1, 'toughness_mod': -1, 'duration': 'end_of_turn'},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=opponent_turn_cast_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=minus_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=minus_effect,
    )]


def faerie_dreamthief_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, surveil 1."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SURVEIL,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def high_fae_negotiator_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, if it was bargained, each opponent loses 3 life and you gain 3 life."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        if not event.payload.get('bargained', False):
            return []
        events = []
        for player_id in state.players:
            if player_id != obj.controller:
                events.append(Event(
                    type=EventType.LIFE_CHANGE,
                    payload={'player': player_id, 'amount': -3},
                    source=obj.id
                ))
        events.append(Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 3},
            source=obj.id
        ))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def hopeless_nightmare_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this enchantment enters, each opponent discards a card and loses 2 life."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for player_id in state.players:
            if player_id != obj.controller:
                events.append(Event(
                    type=EventType.DISCARD,
                    payload={'player': player_id, 'amount': 1},
                    source=obj.id
                ))
                events.append(Event(
                    type=EventType.LIFE_CHANGE,
                    payload={'player': player_id, 'amount': -2},
                    source=obj.id
                ))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def lord_skitter_sewer_king_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At the beginning of combat on your turn, create a 1/1 black Rat creature token."""
    def combat_trigger_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        if event.payload.get('phase') != 'combat':
            return False
        return state.active_player == obj.controller

    def create_rat(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Rat Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Rat'],
                'colors': [Color.BLACK],
                'is_token': True
            },
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=combat_trigger_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=create_rat(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=create_rat,
    )]


def mintstrosity_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, create a Food token."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


def scream_puff_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature deals combat damage to a player, create a Food token."""
    def combat_damage_effect(event: Event, state: GameState) -> list[Event]:
        target = event.payload.get('target')
        if target not in state.players:
            return []
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_damage_trigger(obj, combat_damage_effect, combat_only=True)]


def sweettooth_witch_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Food token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def tangled_colony_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, create X 1/1 black Rat creature tokens, where X is the damage dealt to it this turn."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        damage_taken = obj.state.damage_marked or 0
        if damage_taken <= 0:
            return []
        events = []
        for _ in range(damage_taken):
            events.append(Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Rat Token',
                    'controller': obj.controller,
                    'power': 1,
                    'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Rat'],
                    'colors': [Color.BLACK],
                    'is_token': True
                },
                source=obj.id
            ))
        return events
    return [make_death_trigger(obj, death_effect)]


def voracious_vermin_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a 1/1 black Rat creature token.
    Whenever another creature you control dies, put a +1/+1 counter on this creature."""
    interceptors = []

    # ETB trigger
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Rat Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Rat'],
                'colors': [Color.BLACK],
                'is_token': True
            },
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    # Creature dies trigger
    def creature_dies_filter(event: Event, state: GameState) -> bool:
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
        return (dying_obj.controller == obj.controller and
                CardType.CREATURE in dying_obj.characteristics.types)

    def add_counter(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]

    interceptors.append(Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=creature_dies_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=add_counter(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=add_counter,
    ))

    return interceptors


def warehouse_tabby_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an enchantment you control is put into a graveyard from the battlefield, create a 1/1 black Rat creature token."""
    def enchantment_dies_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_obj = state.objects.get(event.payload.get('object_id'))
        if not dying_obj:
            return False
        return (dying_obj.controller == obj.controller and
                CardType.ENCHANTMENT in dying_obj.characteristics.types)

    def create_rat(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Rat Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Rat'],
                'colors': [Color.BLACK],
                'is_token': True
            },
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=enchantment_dies_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=create_rat(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=create_rat,
    )]


def wicked_visitor_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an enchantment you control is put into a graveyard from the battlefield, each opponent loses 1 life."""
    def enchantment_dies_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_obj = state.objects.get(event.payload.get('object_id'))
        if not dying_obj:
            return False
        return (dying_obj.controller == obj.controller and
                CardType.ENCHANTMENT in dying_obj.characteristics.types)

    def opponent_life_loss(event: Event, state: GameState) -> list[Event]:
        events = []
        for player_id in state.players:
            if player_id != obj.controller:
                events.append(Event(
                    type=EventType.LIFE_CHANGE,
                    payload={'player': player_id, 'amount': -1},
                    source=obj.id
                ))
        return events

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=enchantment_dies_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=opponent_life_loss(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=opponent_life_loss,
    )]


# --- Red Cards ---

def charming_scoundrel_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, choose one: Discard then draw, create Treasure, or create Wicked Role."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Default to creating a Treasure token
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Treasure',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Treasure'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def edgewall_pack_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a 1/1 black Rat creature token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Rat Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Rat'],
                'colors': [Color.BLACK],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def harried_spearguard_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, create a 1/1 black Rat creature token."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Rat Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Rat'],
                'colors': [Color.BLACK],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


def redcap_gutterdweller_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create two 1/1 black Rat creature tokens."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for _ in range(2):
            events.append(Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Rat Token',
                    'controller': obj.controller,
                    'power': 1,
                    'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Rat'],
                    'colors': [Color.BLACK],
                    'is_token': True
                },
                source=obj.id
            ))
        return events
    return [make_etb_trigger(obj, etb_effect)]


def redcap_thief_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Treasure token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Treasure',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Treasure'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def unruly_catapult_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast an instant or sorcery spell, untap this creature."""
    def spell_cast_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.UNTAP,
            payload={'object_id': obj.id},
            source=obj.id
        )]
    return [make_spell_cast_trigger(
        obj, spell_cast_effect,
        spell_type_filter={CardType.INSTANT, CardType.SORCERY}
    )]


# =============================================================================
# SPELL RESOLVE FUNCTIONS
# =============================================================================

def _monstrous_rage_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Monstrous Rage after target selection - buff +2/+0, grant trample, create Monster Role."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []

    # Target must be a creature on the battlefield
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []  # Target no longer valid

    return [
        # +2/+0 until end of turn
        Event(
            type=EventType.PUMP,
            payload={
                'object_id': target_id,
                'power': 2,
                'toughness': 0,
                'duration': 'end_of_turn'
            },
            source=choice.source_id
        ),
        # Grant trample until end of turn
        Event(
            type=EventType.GRANT_KEYWORD,
            payload={
                'object_id': target_id,
                'keyword': 'trample',
                'duration': 'end_of_turn'
            },
            source=choice.source_id
        ),
        # Create Monster Role token attached to target
        Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Monster Role',
                'controller': choice.player,
                'attach_to': target_id,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=choice.source_id
        )
    ]


def monstrous_rage_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Resolve Monstrous Rage: Target creature gets +2/+0 and gains trample until end of turn.
    Create a Monster Role token attached to it (gives +1/+1 and trample).

    Creates a target choice for the caster. Returns empty events to pause resolution.
    """
    # Find the spell on the stack to determine who cast it
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Monstrous Rage":
                caster_id = obj.controller
                spell_id = obj.id
                break

    # Fallback to active player if we can't find the spell
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "monstrous_rage_spell"

    # Find valid targets: creatures the caster controls
    valid_targets = []
    for obj in state.objects.values():
        if (obj.zone == ZoneType.BATTLEFIELD and
            CardType.CREATURE in obj.characteristics.types and
            obj.controller == caster_id):
            valid_targets.append(obj.id)

    if not valid_targets:
        # No legal targets, spell fizzles
        return []

    # Create target choice for the player
    choice = create_target_choice(
        state=state,
        player_id=caster_id,
        source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to buff with Monstrous Rage (+2/+0, trample, Monster Role)",
        min_targets=1,
        max_targets=1
    )

    # Set up callback for when target is selected
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _monstrous_rage_execute

    # Return empty events to pause resolution until choice is submitted
    return []


def _torch_the_tower_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Torch the Tower after target selection - deal 2 or 3 damage (if bargained)."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []

    # Check if the spell was bargained (stored in callback_data)
    was_bargained = choice.callback_data.get('bargained', False)
    damage_amount = 3 if was_bargained else 2

    # Target must be a creature or planeswalker
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []  # Target no longer valid

    events = [Event(
        type=EventType.DAMAGE,
        payload={
            'target': target_id,
            'amount': damage_amount,
            'source': choice.source_id,
            'is_combat': False,
            'exile_on_death': True  # If this damage kills the permanent, exile it instead
        },
        source=choice.source_id
    )]

    # If bargained, also scry 1
    if was_bargained:
        events.append(Event(
            type=EventType.SCRY,
            payload={'player': choice.player, 'amount': 1},
            source=choice.source_id
        ))

    return events


def torch_the_tower_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Resolve Torch the Tower: Deal 2 damage to target creature or planeswalker.
    If bargained, deals 3 damage instead and you scry 1.

    Creates a target choice for the caster. Returns empty events to pause resolution.
    """
    # Find the spell on the stack to determine who cast it and if it was bargained
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    was_bargained = False
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Torch the Tower":
                caster_id = obj.controller
                spell_id = obj.id
                # Check if the spell was bargained (stored in state)
                was_bargained = getattr(obj.state, 'bargained', False) if obj.state else False
                break

    # Fallback to active player if we can't find the spell
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "torch_the_tower_spell"

    damage_amount = 3 if was_bargained else 2

    # Find valid targets: creatures and planeswalkers only (not players)
    valid_targets = []
    for obj in state.objects.values():
        if obj.zone == ZoneType.BATTLEFIELD:
            if CardType.CREATURE in obj.characteristics.types or CardType.PLANESWALKER in obj.characteristics.types:
                valid_targets.append(obj.id)

    if not valid_targets:
        # No legal targets, spell fizzles
        return []

    # Create target choice for the player
    choice = create_target_choice(
        state=state,
        player_id=caster_id,
        source_id=spell_id,
        legal_targets=valid_targets,
        prompt=f"Choose a creature or planeswalker for Torch the Tower ({damage_amount} damage)",
        min_targets=1,
        max_targets=1
    )

    # Set up callback for when target is selected
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _torch_the_tower_execute
    choice.callback_data['bargained'] = was_bargained

    # Return empty events to pause resolution until choice is submitted
    return []


# =============================================================================
# ADDITIONAL SPELL RESOLVE FUNCTIONS
# =============================================================================

# --- BREAK THE SPELL ---
def _break_the_spell_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Break the Spell - destroy target enchantment, draw if you controlled it."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    controller_owned = target.controller == choice.player or getattr(target.state, 'is_token', False)
    events = [Event(
        type=EventType.DESTROY,
        payload={'object_id': target_id},
        source=choice.source_id
    )]
    if controller_owned:
        events.append(Event(type=EventType.DRAW, payload={'player': choice.player, 'amount': 1}, source=choice.source_id))
    return events


def break_the_spell_resolve(targets: list, state: GameState) -> list[Event]:
    """Destroy target enchantment. If a permanent you controlled or a token was destroyed this way, draw a card."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Break the Spell":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "break_the_spell_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.ENCHANTMENT in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose an enchantment to destroy"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _break_the_spell_execute
    return []


# --- STROKE OF MIDNIGHT ---
def _stroke_of_midnight_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Stroke of Midnight - destroy nonland permanent, give controller a 1/1 Human."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    target_controller = target.controller
    return [
        Event(type=EventType.DESTROY, payload={'object_id': target_id}, source=choice.source_id),
        Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Human Token',
                'controller': target_controller,
                'power': 1, 'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Human'],
                'colors': [Color.WHITE],
                'is_token': True
            },
            source=choice.source_id
        )
    ]


def stroke_of_midnight_resolve(targets: list, state: GameState) -> list[Event]:
    """Destroy target nonland permanent. Its controller creates a 1/1 white Human creature token."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Stroke of Midnight":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "stroke_of_midnight_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.LAND not in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a nonland permanent to destroy"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _stroke_of_midnight_execute
    return []


# --- CANDY GRAPPLE ---
def _candy_grapple_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Candy Grapple - give -3/-3 or -5/-5 if bargained."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    was_bargained = choice.callback_data.get('bargained', False)
    mod = -5 if was_bargained else -3
    return [Event(
        type=EventType.PUMP,
        payload={'object_id': target_id, 'power': mod, 'toughness': mod, 'duration': 'end_of_turn'},
        source=choice.source_id
    )]


def candy_grapple_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature gets -3/-3 until end of turn. If bargained, -5/-5 instead."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    was_bargained = False
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Candy Grapple":
                caster_id = obj.controller
                spell_id = obj.id
                was_bargained = getattr(obj.state, 'bargained', False) if obj.state else False
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "candy_grapple_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    mod = -5 if was_bargained else -3
    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt=f"Choose a creature to get {mod}/{mod} until end of turn"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _candy_grapple_execute
    choice.callback_data['bargained'] = was_bargained
    return []


# --- FEED THE CAULDRON ---
def _feed_the_cauldron_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Feed the Cauldron - destroy creature MV 3 or less, create Food if your turn."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    events = [Event(type=EventType.DESTROY, payload={'object_id': target_id}, source=choice.source_id)]
    is_your_turn = choice.callback_data.get('is_your_turn', False)
    if is_your_turn:
        events.append(Event(
            type=EventType.OBJECT_CREATED,
            payload={'name': 'Food Token', 'controller': choice.player,
                     'types': [CardType.ARTIFACT], 'subtypes': ['Food'], 'is_token': True},
            source=choice.source_id
        ))
    return events


def feed_the_cauldron_resolve(targets: list, state: GameState) -> list[Event]:
    """Destroy target creature with mana value 3 or less. If it's your turn, create a Food token."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Feed the Cauldron":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "feed_the_cauldron_spell"

    def get_mana_value(o):
        mc = o.characteristics.mana_cost or ""
        return sum(1 for c in mc if c in 'WUBRG') + sum(int(c) for c in mc if c.isdigit())

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types
                     and get_mana_value(obj) <= 3]
    if not valid_targets:
        return []

    is_your_turn = state.active_player == caster_id
    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature with mana value 3 or less to destroy"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _feed_the_cauldron_execute
    choice.callback_data['is_your_turn'] = is_your_turn
    return []


# --- SUGAR RUSH ---
def _sugar_rush_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Sugar Rush - +3/+0 and draw a card."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    return [
        Event(type=EventType.PUMP, payload={'object_id': target_id, 'power': 3, 'toughness': 0, 'duration': 'end_of_turn'}, source=choice.source_id),
        Event(type=EventType.DRAW, payload={'player': choice.player, 'amount': 1}, source=choice.source_id)
    ]


def sugar_rush_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature gets +3/+0 until end of turn. Draw a card."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Sugar Rush":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "sugar_rush_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to get +3/+0"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _sugar_rush_execute
    return []


# --- TAKEN BY NIGHTMARES ---
def _taken_by_nightmares_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Taken by Nightmares - exile creature, scry 2 if you control an enchantment."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    events = [Event(type=EventType.EXILE, payload={'object_id': target_id}, source=choice.source_id)]
    controls_enchantment = choice.callback_data.get('controls_enchantment', False)
    if controls_enchantment:
        events.append(Event(type=EventType.SCRY, payload={'player': choice.player, 'amount': 2}, source=choice.source_id))
    return events


def taken_by_nightmares_resolve(targets: list, state: GameState) -> list[Event]:
    """Exile target creature. If you control an enchantment, scry 2."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Taken by Nightmares":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "taken_by_nightmares_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    controls_enchantment = any(
        obj.controller == caster_id and obj.zone == ZoneType.BATTLEFIELD and CardType.ENCHANTMENT in obj.characteristics.types
        for obj in state.objects.values()
    )
    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to exile"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _taken_by_nightmares_execute
    choice.callback_data['controls_enchantment'] = controls_enchantment
    return []


# --- TITANIC GROWTH ---
def _titanic_growth_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Titanic Growth - +4/+4 until end of turn."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    return [Event(
        type=EventType.PUMP,
        payload={'object_id': target_id, 'power': 4, 'toughness': 4, 'duration': 'end_of_turn'},
        source=choice.source_id
    )]


def titanic_growth_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature gets +4/+4 until end of turn."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Titanic Growth":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "titanic_growth_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to get +4/+4"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _titanic_growth_execute
    return []


# --- LEAPING AMBUSH ---
def _leaping_ambush_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Leaping Ambush - +1/+3, reach, untap."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    return [
        Event(type=EventType.PUMP, payload={'object_id': target_id, 'power': 1, 'toughness': 3, 'duration': 'end_of_turn'}, source=choice.source_id),
        Event(type=EventType.GRANT_KEYWORD, payload={'object_id': target_id, 'keyword': 'reach', 'duration': 'end_of_turn'}, source=choice.source_id),
        Event(type=EventType.UNTAP, payload={'object_id': target_id}, source=choice.source_id)
    ]


def leaping_ambush_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature gets +1/+3 and gains reach until end of turn. Untap it."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Leaping Ambush":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "leaping_ambush_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to get +1/+3 and reach"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _leaping_ambush_execute
    return []


# --- ROYAL TREATMENT ---
def _royal_treatment_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Royal Treatment - hexproof and Royal Role token."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    return [
        Event(type=EventType.GRANT_KEYWORD, payload={'object_id': target_id, 'keyword': 'hexproof', 'duration': 'end_of_turn'}, source=choice.source_id),
        Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Royal Role',
                'controller': choice.player,
                'attach_to': target_id,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True,
                'grants_power': 1, 'grants_toughness': 1, 'grants_ward': 1
            },
            source=choice.source_id
        )
    ]


def royal_treatment_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature you control gains hexproof until end of turn. Create a Royal Role token attached to it."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Royal Treatment":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "royal_treatment_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types
                     and obj.controller == caster_id]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature you control to grant hexproof and a Royal Role"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _royal_treatment_execute
    return []


# --- KINDLED HEROISM ---
def _kindled_heroism_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Kindled Heroism - +1/+0, first strike, scry 1."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    return [
        Event(type=EventType.PUMP, payload={'object_id': target_id, 'power': 1, 'toughness': 0, 'duration': 'end_of_turn'}, source=choice.source_id),
        Event(type=EventType.GRANT_KEYWORD, payload={'object_id': target_id, 'keyword': 'first_strike', 'duration': 'end_of_turn'}, source=choice.source_id),
        Event(type=EventType.SCRY, payload={'player': choice.player, 'amount': 1}, source=choice.source_id)
    ]


def kindled_heroism_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature gets +1/+0 and gains first strike until end of turn. Scry 1."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Kindled Heroism":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "kindled_heroism_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to get +1/+0 and first strike"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _kindled_heroism_execute
    return []


# --- WITCHSTALKER FRENZY ---
def _witchstalker_frenzy_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Witchstalker Frenzy - deal 5 damage to target creature."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    return [Event(
        type=EventType.DAMAGE,
        payload={'target': target_id, 'amount': 5, 'source': choice.source_id, 'is_combat': False},
        source=choice.source_id
    )]


def witchstalker_frenzy_resolve(targets: list, state: GameState) -> list[Event]:
    """Witchstalker Frenzy deals 5 damage to target creature."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Witchstalker Frenzy":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "witchstalker_frenzy_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to deal 5 damage to"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _witchstalker_frenzy_execute
    return []


# --- CUT IN ---
def cut_in_resolve(targets: list, state: GameState) -> list[Event]:
    """Cut In deals 4 damage to target creature. Create a Young Hero Role attached to up to one target creature you control.

    Phase 5b: targets[0] is the damage target, targets[1] is the (optional)
    Role attach target.
    """
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Cut In":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "cut_in_spell"

    if not targets or not targets[0]:
        return []
    dmg_tid, _ = normalize_target(targets[0][0], state)

    events: list[Event] = [Event(
        type=EventType.DAMAGE,
        payload={'target': dmg_tid, 'amount': 4, 'source': spell_id, 'is_combat': False},
        source=spell_id, controller=caster_id,
    )]

    role_target_id: Optional[str] = None
    if len(targets) > 1 and targets[1]:
        role_target_id, _ = normalize_target(targets[1][0], state)
    if role_target_id:
        events.append(Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Young Hero Role',
                'controller': caster_id,
                'attach_to': role_target_id,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True,
            },
            source=spell_id, controller=caster_id,
        ))
    return events


# --- WATER WINGS ---
def _water_wings_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Water Wings - 4/4 base, flying, hexproof."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    return [
        Event(type=EventType.TEMPORARY_EFFECT, payload={
            'object_id': target_id,
            'set_power': 4, 'set_toughness': 4,
            'duration': 'end_of_turn'
        }, source=choice.source_id),
        Event(type=EventType.GRANT_KEYWORD, payload={'object_id': target_id, 'keyword': 'flying', 'duration': 'end_of_turn'}, source=choice.source_id),
        Event(type=EventType.GRANT_KEYWORD, payload={'object_id': target_id, 'keyword': 'hexproof', 'duration': 'end_of_turn'}, source=choice.source_id)
    ]


def water_wings_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature you control has base power and toughness 4/4 and gains flying and hexproof until end of turn."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Water Wings":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "water_wings_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types
                     and obj.controller == caster_id]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to become 4/4 with flying and hexproof"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _water_wings_execute
    return []


# --- FREEZE IN PLACE ---
def _freeze_in_place_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Freeze in Place - tap, 3 stun counters, scry 2."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    return [
        Event(type=EventType.TAP, payload={'object_id': target_id}, source=choice.source_id),
        Event(type=EventType.COUNTER_ADDED, payload={'object_id': target_id, 'counter_type': 'stun', 'amount': 3}, source=choice.source_id),
        Event(type=EventType.SCRY, payload={'player': choice.player, 'amount': 2}, source=choice.source_id)
    ]


def freeze_in_place_resolve(targets: list, state: GameState) -> list[Event]:
    """Tap target creature an opponent controls and put three stun counters on it. Scry 2."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Freeze in Place":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "freeze_in_place_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types
                     and obj.controller != caster_id]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose an opponent's creature to tap and stun"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _freeze_in_place_execute
    return []


# --- JOHANNS STOPGAP ---
def _johanns_stopgap_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Johann's Stopgap - return to hand, draw a card."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    return [
        Event(type=EventType.ZONE_CHANGE, payload={
            'object_id': target_id,
            'from_zone_type': ZoneType.BATTLEFIELD,
            'to_zone_type': ZoneType.HAND
        }, source=choice.source_id),
        Event(type=EventType.DRAW, payload={'player': choice.player, 'amount': 1}, source=choice.source_id)
    ]


def johanns_stopgap_resolve(targets: list, state: GameState) -> list[Event]:
    """Return target nonland permanent to its owner's hand. Draw a card."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Johann's Stopgap":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "johanns_stopgap_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.LAND not in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a nonland permanent to return to hand"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _johanns_stopgap_execute
    return []


# --- ARCHON'S GLORY ---
def _archons_glory_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Archon's Glory - +2/+2, and if bargained, flying and lifelink."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    was_bargained = choice.callback_data.get('bargained', False)
    events = [Event(type=EventType.PUMP, payload={'object_id': target_id, 'power': 2, 'toughness': 2, 'duration': 'end_of_turn'}, source=choice.source_id)]
    if was_bargained:
        events.append(Event(type=EventType.GRANT_KEYWORD, payload={'object_id': target_id, 'keyword': 'flying', 'duration': 'end_of_turn'}, source=choice.source_id))
        events.append(Event(type=EventType.GRANT_KEYWORD, payload={'object_id': target_id, 'keyword': 'lifelink', 'duration': 'end_of_turn'}, source=choice.source_id))
    return events


def archons_glory_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature gets +2/+2 until end of turn. If bargained, also flying and lifelink."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    was_bargained = False
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Archon's Glory":
                caster_id = obj.controller
                spell_id = obj.id
                was_bargained = getattr(obj.state, 'bargained', False) if obj.state else False
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "archons_glory_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to get +2/+2" + (" with flying and lifelink" if was_bargained else "")
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _archons_glory_execute
    choice.callback_data['bargained'] = was_bargained
    return []


# --- NOT DEAD AFTER ALL ---
def _not_dead_after_all_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Not Dead After All - grant return-on-death ability."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    return [Event(
        type=EventType.TEMPORARY_EFFECT,
        payload={
            'object_id': target_id,
            'grant_ability': 'return_on_death_with_wicked_role',
            'duration': 'end_of_turn'
        },
        source=choice.source_id
    )]


def not_dead_after_all_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature you control gains death-return ability until end of turn."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Not Dead After All":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "not_dead_after_all_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types
                     and obj.controller == caster_id]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to grant death-return ability"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _not_dead_after_all_execute
    return []


# --- STONESPLITTER BOLT ---
def _stonesplitter_bolt_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Stonesplitter Bolt - deal X or 2X damage."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    damage = choice.callback_data.get('damage', 0)
    return [Event(
        type=EventType.DAMAGE,
        payload={'target': target_id, 'amount': damage, 'source': choice.source_id, 'is_combat': False},
        source=choice.source_id
    )]


def stonesplitter_bolt_resolve(targets: list, state: GameState) -> list[Event]:
    """Stonesplitter Bolt deals X damage (or 2X if bargained) to target creature or planeswalker."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    was_bargained = False
    x_value = 0
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Stonesplitter Bolt":
                caster_id = obj.controller
                spell_id = obj.id
                was_bargained = getattr(obj.state, 'bargained', False) if obj.state else False
                x_value = getattr(obj.state, 'x_value', 0) if obj.state else 0
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "stonesplitter_bolt_spell"

    damage = (x_value * 2) if was_bargained else x_value

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and
                     (CardType.CREATURE in obj.characteristics.types or CardType.PLANESWALKER in obj.characteristics.types)]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt=f"Choose a creature or planeswalker to deal {damage} damage to"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _stonesplitter_bolt_execute
    choice.callback_data['damage'] = damage
    return []


# --- FRANTIC FIREBOLT ---
def _frantic_firebolt_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Frantic Firebolt - deal calculated damage."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    damage = choice.callback_data.get('damage', 2)
    return [Event(
        type=EventType.DAMAGE,
        payload={'target': target_id, 'amount': damage, 'source': choice.source_id, 'is_combat': False},
        source=choice.source_id
    )]


def frantic_firebolt_resolve(targets: list, state: GameState) -> list[Event]:
    """Frantic Firebolt deals X damage to target creature (X = 2 + instants/sorceries/adventures in graveyard)."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Frantic Firebolt":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "frantic_firebolt_spell"

    # Count instants, sorceries, and cards with Adventure in graveyard
    gy_key = f"graveyard_{caster_id}"
    count = 0
    if gy_key in state.zones:
        for card_id in state.zones[gy_key].objects:
            card = state.objects.get(card_id)
            if card:
                types = card.characteristics.types
                subtypes = card.characteristics.subtypes
                if CardType.INSTANT in types or CardType.SORCERY in types or 'Adventure' in subtypes:
                    count += 1
    damage = 2 + count

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt=f"Choose a creature to deal {damage} damage to"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _frantic_firebolt_execute
    choice.callback_data['damage'] = damage
    return []


# --- MISLEADING MOTES ---
def _misleading_motes_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Misleading Motes - put creature on top or bottom of library."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    # For simplicity, put on top (would need another choice for top/bottom)
    return [Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': target_id,
            'from_zone_type': ZoneType.BATTLEFIELD,
            'to_zone_type': ZoneType.LIBRARY,
            'library_position': 'top'
        },
        source=choice.source_id
    )]


def misleading_motes_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature's owner puts it on top or bottom of their library."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Misleading Motes":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "misleading_motes_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a creature to put on top/bottom of its owner's library"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _misleading_motes_execute
    return []


# --- KELLANS LIGHTBLADES ---
def _kellans_lightblades_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Kellan's Lightblades - 3 damage or destroy if bargained."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    was_bargained = choice.callback_data.get('bargained', False)
    if was_bargained:
        return [Event(type=EventType.DESTROY, payload={'object_id': target_id}, source=choice.source_id)]
    else:
        return [Event(type=EventType.DAMAGE, payload={'target': target_id, 'amount': 3, 'source': choice.source_id, 'is_combat': False}, source=choice.source_id)]


def kellans_lightblades_resolve(targets: list, state: GameState) -> list[Event]:
    """Deal 3 damage to target attacking or blocking creature. If bargained, destroy instead."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    was_bargained = False
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Kellan's Lightblades":
                caster_id = obj.controller
                spell_id = obj.id
                was_bargained = getattr(obj.state, 'bargained', False) if obj.state else False
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "kellans_lightblades_spell"

    # In practice, would check attacking/blocking status
    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose an attacking or blocking creature"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _kellans_lightblades_execute
    choice.callback_data['bargained'] = was_bargained
    return []


# --- DISDAINFUL STROKE ---
def disdainful_stroke_resolve(targets: list, state: GameState) -> list[Event]:
    """Counter target spell with mana value 4 or greater.

    The target was chosen as Disdainful Stroke was cast, from the spells its
    requirement accepts (mana value 4 or greater), and is checked as it
    resolves (``legal_target_ids``)."""
    spell = topmost_spell(state)
    ids = legal_target_ids(state, spell, targets)
    if spell is None or not ids:
        return []
    return [Event(type=EventType.COUNTER_SPELL, payload={'spell_id': ids[0]}, source=spell.id)]


# --- ICE OUT ---
def _ice_out_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Ice Out - counter target spell."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    return [Event(type=EventType.COUNTER_SPELL, payload={'spell_id': target_id}, source=choice.source_id)]


def ice_out_resolve(targets: list, state: GameState) -> list[Event]:
    """Counter target spell."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Ice Out":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "ice_out_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.STACK and obj.id != spell_id]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose a spell to counter"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _ice_out_execute
    return []


# --- FLICK A COIN ---
def _flick_a_coin_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Flick a Coin - 1 damage, create Treasure, draw."""
    target_id = selected[0] if selected else None
    events = []

    if target_id:
        events.append(Event(type=EventType.DAMAGE, payload={'target': target_id, 'amount': 1, 'source': choice.source_id, 'is_combat': False}, source=choice.source_id))

    events.append(Event(
        type=EventType.OBJECT_CREATED,
        payload={'name': 'Treasure Token', 'controller': choice.player, 'types': [CardType.ARTIFACT], 'subtypes': ['Treasure'], 'is_token': True},
        source=choice.source_id
    ))
    events.append(Event(type=EventType.DRAW, payload={'player': choice.player, 'amount': 1}, source=choice.source_id))
    return events


def flick_a_coin_resolve(targets: list, state: GameState) -> list[Event]:
    """Deal 1 damage to any target, create Treasure, draw a card."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Flick a Coin":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "flick_a_coin_spell"

    # Any target = creatures, planeswalkers, players
    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and
                     (CardType.CREATURE in obj.characteristics.types or CardType.PLANESWALKER in obj.characteristics.types)]
    valid_targets.extend(list(state.players.keys()))

    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose any target to deal 1 damage to"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _flick_a_coin_execute
    return []


# --- FAERIE FENCING ---
def _faerie_fencing_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Faerie Fencing - -X/-X, additional -3/-3 if controlling Faerie."""
    target_id = selected[0] if selected else None
    if not target_id:
        return []
    target = state.objects.get(target_id)
    if not target or target.zone != ZoneType.BATTLEFIELD:
        return []

    x_value = choice.callback_data.get('x_value', 0)
    bonus = choice.callback_data.get('faerie_bonus', 0)
    total_mod = -(x_value + bonus)
    return [Event(type=EventType.PUMP, payload={'object_id': target_id, 'power': total_mod, 'toughness': total_mod, 'duration': 'end_of_turn'}, source=choice.source_id)]


def faerie_fencing_resolve(targets: list, state: GameState) -> list[Event]:
    """Target creature gets -X/-X. Additional -3/-3 if you control a Faerie."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    x_value = 0
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Faerie Fencing":
                caster_id = obj.controller
                spell_id = obj.id
                x_value = getattr(obj.state, 'x_value', 0) if obj.state else 0
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "faerie_fencing_spell"

    controls_faerie = any(
        obj.controller == caster_id and obj.zone == ZoneType.BATTLEFIELD and
        CardType.CREATURE in obj.characteristics.types and 'Faerie' in obj.characteristics.subtypes
        for obj in state.objects.values()
    )
    faerie_bonus = 3 if controls_faerie else 0

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt=f"Choose a creature to get -{x_value + faerie_bonus}/-{x_value + faerie_bonus}"
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _faerie_fencing_execute
    choice.callback_data['x_value'] = x_value
    choice.callback_data['faerie_bonus'] = faerie_bonus
    return []


# --- THE END ---
def the_end_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """This spell costs {2} less to cast if your life total is 5 or less: a
    cost reduction of its own, read from the hand as it is cast."""
    return [make_cost_reduction(obj, applies_to=lambda card, player_id, st: st.players[player_id].life <= 5,
                                amount=2, self_only=True)]


def the_end_resolve(targets: list, state: GameState) -> list[Event]:
    """Exile target creature or planeswalker. Search its controller's
    graveyard, hand, and library for any number of cards with the same name
    as that permanent and exile them. That player shuffles, then draws a card
    for each card exiled from their hand this way.

    The target was chosen as The End was cast and is checked as it resolves
    (``legal_target_ids``): with no legal target it does nothing. The caster
    chooses among the namesakes found (a bot takes all, ``exile_cards_named``)."""
    spell = topmost_spell(state)
    ids = legal_target_ids(state, spell, targets)
    target = state.objects.get(ids[0]) if ids else None
    if spell is None or target is None:
        return []
    player, name = target.controller, target.name
    state._game.emit(Event(type=EventType.ZONE_CHANGE,
                           payload={'object_id': target.id, 'from_zone_type': ZoneType.BATTLEFIELD,
                                    'to_zone_type': ZoneType.EXILE},
                           source=spell.id))
    return exile_cards_named(state, chooser=spell.controller, player=player, name=name,
                             source_id=spell.id, label="The End")


# --- PLUNGE INTO WINTER ---
def _plunge_into_winter_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Plunge into Winter - tap creature, scry 1, draw."""
    events = []
    target_id = selected[0] if selected else None
    if target_id:
        target = state.objects.get(target_id)
        if target and target.zone == ZoneType.BATTLEFIELD:
            events.append(Event(type=EventType.TAP, payload={'object_id': target_id}, source=choice.source_id))
    events.append(Event(type=EventType.SCRY, payload={'player': choice.player, 'amount': 1}, source=choice.source_id))
    events.append(Event(type=EventType.DRAW, payload={'player': choice.player, 'amount': 1}, source=choice.source_id))
    return events


def plunge_into_winter_resolve(targets: list, state: GameState) -> list[Event]:
    """Tap up to one target creature. Scry 1, then draw a card."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Plunge into Winter":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "plunge_into_winter_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose up to one creature to tap",
        min_targets=0, max_targets=1
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _plunge_into_winter_execute
    return []


# --- RAT OUT ---
def _rat_out_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Rat Out - -1/-1 to creature, create Rat token."""
    events = []
    target_id = selected[0] if selected else None
    if target_id:
        target = state.objects.get(target_id)
        if target and target.zone == ZoneType.BATTLEFIELD:
            events.append(Event(type=EventType.PUMP, payload={'object_id': target_id, 'power': -1, 'toughness': -1, 'duration': 'end_of_turn'}, source=choice.source_id))
    events.append(Event(
        type=EventType.OBJECT_CREATED,
        payload={'name': 'Rat Token', 'controller': choice.player, 'power': 1, 'toughness': 1,
                 'types': [CardType.CREATURE], 'subtypes': ['Rat'], 'colors': [Color.BLACK], 'is_token': True},
        source=choice.source_id
    ))
    return events


def rat_out_resolve(targets: list, state: GameState) -> list[Event]:
    """Up to one target creature gets -1/-1. Create a 1/1 black Rat token."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Rat Out":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "rat_out_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types]

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose up to one creature to get -1/-1",
        min_targets=0, max_targets=1
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _rat_out_execute
    return []


# --- SUCCUMB TO THE COLD ---
def _succumb_to_the_cold_execute(choice, selected, state: GameState) -> list[Event]:
    """Execute Succumb to the Cold - tap 1-2 creatures, add stun counters."""
    events = []
    for target_id in selected:
        target = state.objects.get(target_id)
        if target and target.zone == ZoneType.BATTLEFIELD:
            events.append(Event(type=EventType.TAP, payload={'object_id': target_id}, source=choice.source_id))
            events.append(Event(type=EventType.COUNTER_ADDED, payload={'object_id': target_id, 'counter_type': 'stun', 'amount': 1}, source=choice.source_id))
    return events


def succumb_to_the_cold_resolve(targets: list, state: GameState) -> list[Event]:
    """Tap one or two target creatures an opponent controls. Put a stun counter on each."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Succumb to the Cold":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "succumb_to_the_cold_spell"

    valid_targets = [obj.id for obj in state.objects.values()
                     if obj.zone == ZoneType.BATTLEFIELD and CardType.CREATURE in obj.characteristics.types
                     and obj.controller != caster_id]
    if not valid_targets:
        return []

    choice = create_target_choice(
        state=state, player_id=caster_id, source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose one or two opponent's creatures to tap and stun",
        min_targets=1, max_targets=2
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _succumb_to_the_cold_execute
    return []


# --- MOMENT OF VALOR ---
def _power_4_creature_filter(obj: GameObject, state: GameState) -> bool:
    return get_power(obj, state) >= 4


def _moment_of_valor_pump(state, caster_id, spell_id, targets=None):
    if not targets:
        return []
    t_id = targets[0].id
    return [
        Event(type=EventType.UNTAP, payload={'object_id': t_id}, source=spell_id),
        Event(type=EventType.PUMP, payload={'object_id': t_id, 'power': 1, 'toughness': 0, 'duration': 'end_of_turn'}, source=spell_id),
        Event(type=EventType.GRANT_KEYWORD, payload={'object_id': t_id, 'keyword': 'indestructible', 'duration': 'end_of_turn'}, source=spell_id),
    ]


def _moment_of_valor_destroy(state, caster_id, spell_id, targets=None):
    if not targets:
        return []
    t_id = targets[0].id
    return [Event(type=EventType.DESTROY, payload={'object_id': t_id}, source=spell_id)]


# --- Green Cards ---

def elvish_archivist_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever one or more artifacts you control enter, put two +1/+1 counters on this creature.
    Whenever one or more enchantments you control enter, draw a card."""
    interceptors = []

    # Artifact enters trigger
    def artifact_enters_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_obj = state.objects.get(event.payload.get('object_id'))
        if not entering_obj:
            return False
        return (entering_obj.controller == obj.controller and
                CardType.ARTIFACT in entering_obj.characteristics.types)

    def add_counters(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 2},
            source=obj.id
        )]

    interceptors.append(Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=artifact_enters_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=add_counters(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=add_counters,
    ))

    # Enchantment enters trigger
    def enchantment_enters_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_obj = state.objects.get(event.payload.get('object_id'))
        if not entering_obj:
            return False
        return (entering_obj.controller == obj.controller and
                CardType.ENCHANTMENT in entering_obj.characteristics.types)

    def draw_card(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]

    interceptors.append(Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=enchantment_enters_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=draw_card(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=draw_card,
    ))

    return interceptors


def gruff_triplets_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, if it isn't a token, create two tokens that are copies of it.
    When this creature dies, put +1/+1 counters on each creature you control named Gruff Triplets."""
    interceptors = []

    # ETB trigger
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        if obj.state.is_token:
            return []
        events = []
        for _ in range(2):
            events.append(Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Gruff Triplets',
                    'controller': obj.controller,
                    'power': 3,
                    'toughness': 3,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Satyr', 'Warrior'],
                    'colors': [Color.GREEN],
                    'abilities': ['trample'],
                    'is_token': True
                },
                source=obj.id
            ))
        return events
    interceptors.append(make_etb_trigger(obj, etb_effect))

    # Death trigger
    def death_effect(event: Event, state: GameState) -> list[Event]:
        power = get_power(obj, state)
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                o.name == 'Gruff Triplets' and  # Name is on GameObject, not Characteristics
                o.zone == ZoneType.BATTLEFIELD and
                o.id != obj.id):
                events.append(Event(
                    type=EventType.COUNTER_ADDED,
                    payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': power},
                    source=obj.id
                ))
        return events
    interceptors.append(make_death_trigger(obj, death_effect))

    return interceptors


def hamlet_glutton_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, you gain 3 life."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 3},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def blossoming_tortoise_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Land creatures you control get +1/+1."""
    def affects_land_creatures(target: GameObject, state: GameState) -> bool:
        return (target.controller == obj.controller and
                CardType.CREATURE in target.characteristics.types and
                CardType.LAND in target.characteristics.types and
                target.zone == ZoneType.BATTLEFIELD)
    return make_static_pt_boost(obj, 1, 1, affects_land_creatures)


def night_of_sweets_revenge_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this enchantment enters, create a Food token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def redtooth_genealogist_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Royal Role token attached to another target creature you control."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Royal Role',
                'controller': obj.controller,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def skybeast_tracker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast a spell with mana value 5 or greater, create a Food token."""
    def big_spell_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_spell_cast_trigger(obj, big_spell_effect, mana_value_min=5)]


def tanglespan_lookout_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an Aura you control enters, draw a card."""
    def aura_enters_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_obj = state.objects.get(event.payload.get('object_id'))
        if not entering_obj:
            return False
        return (entering_obj.controller == obj.controller and
                'Aura' in entering_obj.characteristics.subtypes)

    def draw_card(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=aura_enters_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=draw_card(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=draw_card,
    )]


def tough_cookie_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Food token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def up_the_beanstalk_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this enchantment enters and whenever you cast a spell with mana value 5 or greater, draw a card."""
    interceptors = []

    # ETB trigger
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    # Spell cast trigger
    def big_spell_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]
    interceptors.append(make_spell_cast_trigger(obj, big_spell_effect, mana_value_min=5))

    return interceptors


def wildwood_mentor_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever a token you control enters, put a +1/+1 counter on this creature."""
    def token_enters_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_obj = state.objects.get(event.payload.get('object_id'))
        if not entering_obj:
            return False
        return entering_obj.controller == obj.controller and entering_obj.state.is_token

    def add_counter(event: Event, state: GameState) -> list[Event]:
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
        filter=token_enters_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=add_counter(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=add_counter,
    )]


# --- Multicolor Cards ---

def ash_party_crasher_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever Ash attacks, if two or more nonland permanents entered this turn, put a +1/+1 counter on Ash."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        # Note: Would need turn tracking for celebration
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]
    return [make_attack_trigger(obj, attack_effect)]


def eriette_of_the_charmed_apple_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At the beginning of your end step, each opponent loses X life and you gain X life, where X is the number of Auras you control."""
    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        aura_count = sum(1 for o in state.objects.values()
                        if o.controller == obj.controller and
                        'Aura' in o.characteristics.subtypes and
                        o.zone == ZoneType.BATTLEFIELD)
        if aura_count <= 0:
            return []
        events = []
        for player_id in state.players:
            if player_id != obj.controller:
                events.append(Event(
                    type=EventType.LIFE_CHANGE,
                    payload={'player': player_id, 'amount': -aura_count},
                    source=obj.id
                ))
        events.append(Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': aura_count},
            source=obj.id
        ))
        return events
    return [make_end_step_trigger(obj, end_step_effect)]


def faunsbane_troll_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Monster Role token attached to it."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Monster Role',
                'controller': obj.controller,
                'attach_to': obj.id,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def the_goose_mother_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever The Goose Mother attacks, you may sacrifice a Food. If you do, draw a card."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        # Simplified: just draw a card (would need sacrifice choice)
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]
    return [make_attack_trigger(obj, attack_effect)]


def greta_sweettooth_scourge_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Greta enters, create a Food token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def neva_stalked_by_nightmares_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an enchantment you control is put into a graveyard from the battlefield, put a +1/+1 counter on Neva, then scry 1."""
    def enchantment_dies_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_obj = state.objects.get(event.payload.get('object_id'))
        if not dying_obj:
            return False
        return (dying_obj.controller == obj.controller and
                CardType.ENCHANTMENT in dying_obj.characteristics.types)

    def counter_and_scry(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.COUNTER_ADDED, payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1}, source=obj.id),
            Event(type=EventType.SCRY, payload={'player': obj.controller, 'amount': 1}, source=obj.id)
        ]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=enchantment_dies_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=counter_and_scry(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=counter_and_scry,
    )]


def obyra_dreaming_duelist_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever another Faerie you control enters, each opponent loses 1 life."""
    def faerie_enters_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        if entering_id == obj.id:
            return False
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        return (entering_obj.controller == obj.controller and
                'Faerie' in entering_obj.characteristics.subtypes)

    def opponent_life_loss(event: Event, state: GameState) -> list[Event]:
        events = []
        for player_id in state.players:
            if player_id != obj.controller:
                events.append(Event(
                    type=EventType.LIFE_CHANGE,
                    payload={'player': player_id, 'amount': -1},
                    source=obj.id
                ))
        return events

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=faerie_enters_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=opponent_life_loss(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=opponent_life_loss,
    )]


def sharae_of_numbing_depths_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Sharae enters, tap target creature an opponent controls and put a stun counter on it."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TAP,
            payload={},  # Would need targeting
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def syr_armont_the_redeemer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When Syr Armont enters, create a Monster Role token attached to another target creature you control.
    Enchanted creatures you control get +1/+1."""
    interceptors = []

    # ETB trigger
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Monster Role',
                'controller': obj.controller,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    # Static +1/+1 to enchanted creatures
    def affects_enchanted_creatures(target: GameObject, state: GameState) -> bool:
        if target.controller != obj.controller:
            return False
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        for o in state.objects.values():
            if (CardType.ENCHANTMENT in o.characteristics.types and
                'Aura' in o.characteristics.subtypes and
                o.zone == ZoneType.BATTLEFIELD and
                o.state.attached_to == target.id):
                return True
        return False

    interceptors.extend(make_static_pt_boost(obj, 1, 1, affects_enchanted_creatures))

    return interceptors


def totentanz_swarm_piper_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever Totentanz or another nontoken creature you control dies, create a 1/1 black Rat creature token."""
    def creature_dies_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        dying_obj = state.objects.get(event.payload.get('object_id'))
        if not dying_obj:
            return False
        if dying_obj.state.is_token:
            return False
        return (dying_obj.controller == obj.controller and
                CardType.CREATURE in dying_obj.characteristics.types)

    def create_rat(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Rat Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Rat'],
                'colors': [Color.BLACK],
                'is_token': True
            },
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=creature_dies_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=create_rat(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=create_rat,
    )]


# --- Artifact Cards ---

def candy_trail_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this artifact enters, scry 2."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def prophetic_prism_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this artifact enters, draw a card."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]
    return [make_etb_trigger(obj, etb_effect)]


def soulguide_lantern_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this artifact enters, exile target card from a graveyard."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.EXILE,
            payload={},  # Would need targeting
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def syr_ginger_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever another artifact you control is put into a graveyard from the battlefield, put a +1/+1 counter on Syr Ginger and scry 1."""
    def artifact_dies_filter(event: Event, state: GameState) -> bool:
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
        return (dying_obj.controller == obj.controller and
                CardType.ARTIFACT in dying_obj.characteristics.types)

    def counter_and_scry(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.COUNTER_ADDED, payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1}, source=obj.id),
            Event(type=EventType.SCRY, payload={'player': obj.controller, 'amount': 1}, source=obj.id)
        ]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=artifact_dies_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=counter_and_scry(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=counter_and_scry,
    )]


# --- Additional Cards ---

def lady_of_laughter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At the beginning of your end step, if two or more nonland permanents entered this turn, draw a card."""
    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        # Note: Would need turn tracking for celebration
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]
    return [make_end_step_trigger(obj, end_step_effect)]


def pests_of_honor_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At the beginning of combat on your turn, if celebration, put a +1/+1 counter on this creature."""
    def combat_trigger_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        if event.payload.get('phase') != 'combat':
            return False
        return state.active_player == obj.controller

    def add_counter(event: Event, state: GameState) -> list[Event]:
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
        filter=combat_trigger_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=add_counter(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=add_counter,
    )]


def storyteller_pixie_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast an Adventure spell, draw a card."""
    def adventure_cast_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != obj.controller:
            return False
        spell_id = event.payload.get('spell_id')
        spell = state.objects.get(spell_id)
        if not spell:
            return False
        return 'Adventure' in spell.characteristics.subtypes

    def draw_card(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=adventure_cast_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=draw_card(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=draw_card,
    )]


def experimental_confectioner_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Food token.
    Whenever you sacrifice a Food, create a 1/1 black Rat creature token."""
    interceptors = []

    # ETB trigger
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    # Food sacrifice trigger
    def food_sacrificed_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('from_zone_type') != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('to_zone_type') != ZoneType.GRAVEYARD:
            return False
        if event.payload.get('cause') != 'sacrifice':
            return False
        dying_obj = state.objects.get(event.payload.get('object_id'))
        if not dying_obj:
            return False
        return (dying_obj.controller == obj.controller and
                'Food' in dying_obj.characteristics.subtypes)

    def create_rat(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Rat Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Rat'],
                'colors': [Color.BLACK],
                'is_token': True
            },
            source=obj.id
        )]

    interceptors.append(Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=food_sacrificed_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=create_rat(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=create_rat,
    ))

    return interceptors


def malevolent_witchkite_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, sacrifice any number of artifacts, enchantments, and/or tokens, then draw that many cards."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Simplified: just the draw effect (would need sacrifice choices)
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]
    return [make_etb_trigger(obj, etb_effect)]


def old_flitterfang_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At the beginning of each end step, if a creature died this turn, create a Food token."""
    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        # Note: Would need turn death tracking
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]

    def end_step_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        return event.payload.get('phase') == 'end_step'

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=end_step_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=end_step_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=end_step_effect,
    )]


def ogre_chitterlord_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature enters or attacks, create two 1/1 black Rat creature tokens."""
    interceptors = []

    def create_rats(event: Event, state: GameState) -> list[Event]:
        events = []
        for _ in range(2):
            events.append(Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Rat Token',
                    'controller': obj.controller,
                    'power': 1,
                    'toughness': 1,
                    'types': [CardType.CREATURE],
                    'subtypes': ['Rat'],
                    'colors': [Color.BLACK],
                    'is_token': True
                },
                source=obj.id
            ))
        return events

    interceptors.append(make_etb_trigger(obj, create_rats))
    interceptors.append(make_attack_trigger(obj, create_rats))

    return interceptors


def provisions_merchant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Food token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


# --- Additional White Cards ---

def rimefur_reindeer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an enchantment you control enters, tap target creature an opponent controls."""
    def enchantment_enters_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_obj = state.objects.get(event.payload.get('object_id'))
        if not entering_obj:
            return False
        return (entering_obj.controller == obj.controller and
                CardType.ENCHANTMENT in entering_obj.characteristics.types)

    def tap_creature(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TAP,
            payload={},  # Would need targeting
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=enchantment_enters_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=tap_creature(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=tap_creature,
    )]


def hopeful_vigil_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this enchantment enters, create a 2/2 white Knight with vigilance.
    When put into graveyard from battlefield, scry 2."""
    interceptors = []

    # ETB trigger
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Knight Token',
                'controller': obj.controller,
                'power': 2,
                'toughness': 2,
                'types': [CardType.CREATURE],
                'subtypes': ['Knight'],
                'colors': [Color.WHITE],
                'abilities': ['vigilance'],
                'is_token': True
            },
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, etb_effect))

    # Death trigger - scry 2
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    interceptors.append(make_death_trigger(obj, death_effect))

    return interceptors


def slumbering_keepguard_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an enchantment you control enters, scry 1."""
    def enchantment_enters_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_obj = state.objects.get(event.payload.get('object_id'))
        if not entering_obj:
            return False
        return (entering_obj.controller == obj.controller and
                CardType.ENCHANTMENT in entering_obj.characteristics.types)

    def scry_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=enchantment_enters_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=scry_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=scry_effect,
    )]


# --- Additional Blue Cards ---

def merfolk_coralsmith_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature dies, scry 2."""
    def death_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id
        )]
    return [make_death_trigger(obj, death_effect)]


def snaremaster_sprite_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, you may pay {2}. When you do, tap target creature and put a stun counter on it."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TAP,
            payload={},  # Would need targeting
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def chancellor_of_tales_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you cast an Adventure spell, you may copy it."""
    def adventure_cast_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') != obj.controller:
            return False
        spell_id = event.payload.get('spell_id')
        spell = state.objects.get(spell_id)
        if not spell:
            return False
        return 'Adventure' in spell.characteristics.subtypes

    def copy_spell(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COPY_SPELL,
            payload={'spell_id': event.payload.get('spell_id')},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=adventure_cast_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=copy_spell(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=copy_spell,
    )]


# --- Additional Black Cards ---

def lord_skitters_butcher_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a 1/1 black Rat creature token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Rat Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Rat'],
                'colors': [Color.BLACK],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def twisted_sewer_witch_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a 1/1 black Rat creature token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Rat Token',
                'controller': obj.controller,
                'power': 1,
                'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Rat'],
                'colors': [Color.BLACK],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def specter_of_mortality_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, you may exile one or more creature cards from your graveyard."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TEMPORARY_EFFECT,
            payload={'power_mod': -1, 'toughness_mod': -1, 'duration': 'end_of_turn'},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def spiteful_hexmage_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, create a Cursed Role token attached to target creature you control."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Cursed Role',
                'controller': obj.controller,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def stingblade_assassin_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, destroy target creature that was dealt damage this turn."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DESTROY,
            payload={},  # Would need targeting
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


# --- Additional Red Cards ---

def belligerent_of_the_ball_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Celebration - At beginning of combat on your turn, target creature gets +1/+0 and gains menace."""
    def combat_trigger_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        if event.payload.get('phase') != 'combat':
            return False
        return state.active_player == obj.controller

    def menace_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TEMPORARY_EFFECT,
            payload={'power_mod': 1, 'grant_abilities': ['menace'], 'duration': 'end_of_turn'},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=combat_trigger_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=menace_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=menace_effect,
    )]


def boundary_lands_ranger_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At beginning of combat on your turn, if you control a creature with power 4+, you may discard then draw."""
    def combat_trigger_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        if event.payload.get('phase') != 'combat':
            return False
        if state.active_player != obj.controller:
            return False
        # Check for power 4+ creature
        for o in state.objects.values():
            if (o.controller == obj.controller and
                CardType.CREATURE in o.characteristics.types and
                o.zone == ZoneType.BATTLEFIELD and
                get_power(o, state) >= 4):
                return True
        return False

    def loot_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.DISCARD, payload={'player': obj.controller, 'amount': 1}, source=obj.id),
            Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)
        ]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=combat_trigger_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=loot_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=loot_effect,
    )]


def merry_bards_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, you may pay {1}. When you do, create a Young Hero Role token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Young Hero Role',
                'controller': obj.controller,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def rotisserie_elemental_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature deals combat damage to a player, put a skewer counter on it."""
    def combat_damage_effect(event: Event, state: GameState) -> list[Event]:
        target = event.payload.get('target')
        if target not in state.players:
            return []
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': 'skewer', 'amount': 1},
            source=obj.id
        )]
    return [make_damage_trigger(obj, combat_damage_effect, combat_only=True)]


def skewer_slinger_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature blocks or becomes blocked, deal 1 damage to that creature."""
    def block_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.BLOCK_DECLARED:
            return False
        blocker_id = event.payload.get('blocker_id')
        attacker_id = event.payload.get('attacker_id')
        return blocker_id == obj.id or attacker_id == obj.id

    def ping_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DAMAGE,
            payload={'amount': 1, 'source': obj.id},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=block_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=ping_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=ping_effect,
    )]


def tattered_ratter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever a Rat you control becomes blocked, it gets +2/+0 until end of turn."""
    def rat_blocked_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.BLOCK_DECLARED:
            return False
        attacker_id = event.payload.get('attacker_id')
        attacker = state.objects.get(attacker_id)
        if not attacker:
            return False
        return (attacker.controller == obj.controller and
                'Rat' in attacker.characteristics.subtypes)

    def pump_effect(event: Event, state: GameState) -> list[Event]:
        attacker_id = event.payload.get('attacker_id')
        return [Event(
            type=EventType.TEMPORARY_EFFECT,
            payload={'object_id': attacker_id, 'power_mod': 2, 'duration': 'end_of_turn'},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=rat_blocked_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=pump_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=pump_effect,
    )]


def realmscorcher_hellkite_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, if it was bargained, add four mana in any combination of colors."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        if not event.payload.get('bargained', False):
            return []
        return [Event(
            type=EventType.MANA_ADDED,
            payload={'player': obj.controller, 'amount': 4},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def imodane_the_pyrohammer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an instant or sorcery you control that targets only a single creature deals damage, deal that much to each opponent."""
    def damage_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.DAMAGE:
            return False
        if event.payload.get('source_controller') != obj.controller:
            return False
        return True

    def damage_opponents(event: Event, state: GameState) -> list[Event]:
        amount = event.payload.get('amount', 0)
        events = []
        for player_id in state.players:
            if player_id != obj.controller:
                events.append(Event(
                    type=EventType.DAMAGE,
                    payload={'target': player_id, 'amount': amount, 'source': obj.id},
                    source=obj.id
                ))
        return events

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=damage_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=damage_opponents(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=damage_opponents,
    )]


# --- Additional Green Cards ---

def agathas_champion_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, if it was bargained, it fights up to one target creature you don't control."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        if not event.payload.get('bargained', False):
            return []
        return [Event(
            type=EventType.FIGHT,
            payload={'attacker': obj.id},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def troublemaker_ouphe_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, if it was bargained, exile target artifact or enchantment an opponent controls."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        if not event.payload.get('bargained', False):
            return []
        return [Event(
            type=EventType.EXILE,
            payload={},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def sentinel_of_lost_lore_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, choose one or more - various graveyard effects."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.EXILE,
            payload={},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def territorial_witchstalker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At beginning of combat on your turn, if you control a creature with power 4+, this gets +1/+0 and can attack."""
    def combat_trigger_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        if event.payload.get('phase') != 'combat':
            return False
        if state.active_player != obj.controller:
            return False
        for o in state.objects.values():
            if (o.controller == obj.controller and
                CardType.CREATURE in o.characteristics.types and
                o.zone == ZoneType.BATTLEFIELD and
                get_power(o, state) >= 4):
                return True
        return False

    def pump_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TEMPORARY_EFFECT,
            payload={'object_id': obj.id, 'power_mod': 1, 'duration': 'end_of_turn'},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=combat_trigger_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=pump_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=pump_effect,
    )]


# --- Additional Multicolor Cards ---

def hylda_of_the_icy_crown_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you tap an untapped creature an opponent controls, you may pay {1}. Choose one - create 4/4 or counters or scry/draw."""
    def tap_opponent_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.TAP:
            return False
        target_id = event.payload.get('object_id')
        target = state.objects.get(target_id)
        if not target:
            return False
        return (target.controller != obj.controller and
                CardType.CREATURE in target.characteristics.types)

    def create_elemental(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Elemental Token',
                'controller': obj.controller,
                'power': 4,
                'toughness': 4,
                'types': [CardType.CREATURE],
                'subtypes': ['Elemental'],
                'colors': [Color.WHITE, Color.BLUE],
                'is_token': True
            },
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=tap_opponent_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=create_elemental(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=create_elemental,
    )]


def talion_the_kindly_lord_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an opponent casts a spell with mana value equal to the chosen number, that player loses 2 life and you draw a card."""
    def spell_cast_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.CAST:
            return False
        if event.payload.get('caster') == obj.controller:
            return False
        # Simplified: trigger on any opponent spell cast
        return True

    def drain_and_draw(event: Event, state: GameState) -> list[Event]:
        caster = event.payload.get('caster')
        return [
            Event(type=EventType.LIFE_CHANGE, payload={'player': caster, 'amount': -2}, source=obj.id),
            Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)
        ]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=spell_cast_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=drain_and_draw(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=drain_and_draw,
    )]


def ruby_daring_tracker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever Ruby attacks while you control a creature with power 4 or greater, Ruby gets +2/+2 until end of turn."""
    def attack_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ATTACK_DECLARED:
            return False
        if event.payload.get('attacker_id') != source.id:
            return False
        # Check for power 4+ creature
        for o in state.objects.values():
            if (o.controller == source.controller and
                CardType.CREATURE in o.characteristics.types and
                o.zone == ZoneType.BATTLEFIELD and
                get_power(o, state) >= 4):
                return True
        return False

    def pump_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TEMPORARY_EFFECT,
            payload={'object_id': obj.id, 'power_mod': 2, 'toughness_mod': 2, 'duration': 'end_of_turn'},
            source=obj.id
        )]

    return [make_attack_trigger(obj, pump_effect, filter_fn=attack_filter)]


# --- Additional Artifact Cards ---

def the_irencrag_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever a legendary creature you control enters, you may have The Irencrag become Everflame, Heroes' Legacy."""
    def legendary_enters_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_obj = state.objects.get(event.payload.get('object_id'))
        if not entering_obj:
            return False
        return (entering_obj.controller == obj.controller and
                CardType.CREATURE in entering_obj.characteristics.types and
                'Legendary' in entering_obj.characteristics.supertypes)

    def transform_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TRANSFORM,
            payload={'object_id': obj.id, 'new_name': 'Everflame, Heroes\' Legacy'},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=legendary_enters_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=transform_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=transform_effect,
    )]


def food_coma_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this enchantment enters, exile target creature an opponent controls. Create a Food token."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(type=EventType.EXILE, payload={}, source=obj.id),
            Event(
                type=EventType.OBJECT_CREATED,
                payload={
                    'name': 'Food Token',
                    'controller': obj.controller,
                    'types': [CardType.ARTIFACT],
                    'subtypes': ['Food'],
                    'is_token': True
                },
                source=obj.id
            )
        ]
    return [make_etb_trigger(obj, etb_effect)]


# --- Additional Land Cards ---

def crystal_grotto_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this land enters, scry 1."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


def restless_bivouac_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this land attacks, put a +1/+1 counter on target creature you control."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]
    return [make_attack_trigger(obj, attack_effect)]


def restless_cottage_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{2}{B}{G}: a 4/4 black and green Horror creature until end of turn. Whenever it attacks, a Food token and up to
    one card exiled from a graveyard."""
    from src.cards.interceptor_helpers import make_animate_ability
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    make_animate_ability(obj, "{2}{B}{G}", 4, 4, subtypes={'Horror'}, colors={Color.BLACK, Color.GREEN},
                         description="{2}{B}{G}: This land becomes a 4/4 Horror creature until end of turn.")

    def exile_one(choice, selected, st: GameState) -> list[Event]:
        card = st.objects.get(selected[0]) if selected else None
        if card is None or card.zone != ZoneType.GRAVEYARD:
            return []
        return [Event(type=EventType.ZONE_CHANGE, source=obj.id,
                      payload={'object_id': card.id, 'from_zone_type': ZoneType.GRAVEYARD, 'to_zone_type': ZoneType.EXILE})]

    def attack_effect(event: Event, state: GameState) -> list[Event]:
        food = [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Food Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Food'],
                'is_token': True
            },
            source=obj.id
        )]
        buried = [state.objects[oid] for pid in state.players if pid != obj.controller
                  for oid in state.zones[f"graveyard_{pid}"].objects]
        buried += [state.objects[oid] for oid in state.zones[f"graveyard_{obj.controller}"].objects]
        if not buried:
            return food
        return food + create_choice_and_resolve(
            state, choice_type="target", player_id=obj.controller,
            prompt="Restless Cottage: exile up to one card from a graveyard",
            options=[{"id": c.id, "label": c.name, "name": c.name} for c in buried],
            source_id=obj.id, min_choices=0, max_choices=1, handler=exile_one, heuristic_pick=[buried[0].id])
    return [make_attack_trigger(obj, attack_effect)]


def restless_fortress_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this land attacks, defending player loses 2 life and you gain 2 life."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(
                type=EventType.LIFE_CHANGE,
                payload={'player': obj.controller, 'amount': 2},
                source=obj.id
            )
        ]
    return [make_attack_trigger(obj, attack_effect)]


def restless_spire_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this land attacks, scry 1."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.SCRY,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    return [make_attack_trigger(obj, attack_effect)]


def restless_vinestalk_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this land attacks, up to one other target creature has base power and toughness 3/3 until end of turn."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.TEMPORARY_EFFECT,
            payload={'set_power': 3, 'set_toughness': 3, 'duration': 'end_of_turn'},
            source=obj.id
        )]
    return [make_attack_trigger(obj, attack_effect)]


# =============================================================================
# MISSING CARD SETUPS (auto-added)
# =============================================================================

# --- White ---

def archon_of_the_wild_rose_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Other creatures you control that are enchanted by Auras you control have base power and toughness 4/4 and have flying."""
    # engine gap: setting *base* P/T to 4/4 (replacement) plus targeted enchanted-by-aura check
    def _enchanted_filter(target: GameObject, state: GameState) -> bool:
        if target.id == obj.id:
            return False
        if target.controller != obj.controller:
            return False
        if CardType.CREATURE not in target.characteristics.types:
            return False
        if target.zone != ZoneType.BATTLEFIELD:
            return False
        for o in state.objects.values():
            if (CardType.ENCHANTMENT in o.characteristics.types and
                'Aura' in o.characteristics.subtypes and
                o.controller == obj.controller and
                o.zone == ZoneType.BATTLEFIELD and
                o.state.attached_to == target.id):
                return True
        return False
    # Grant flying as a static keyword to qualifying creatures.
    return [make_keyword_grant(obj, ['flying'], _enchanted_filter)]


def cooped_up_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: enchanted creature can't attack or block; activated exile."""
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

    # {2}{W}: Exile enchanted creature.
    def exile_enchanted(o: GameObject, st: GameState, targets) -> list[Event]:
        target_id = o.state.attached_to
        if not target_id:
            return []
        return [Event(
            type=EventType.EXILE,
            payload={'object_id': target_id},
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj, cost="{2}{W}", effect_fn=exile_enchanted,
        description="Exile enchanted creature",
    )
    return [cant_attack, cant_block]


def dutiful_griffin_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Battlefield-side is just Flying (printed keyword). The graveyard-
    activated return-to-hand ability is registered via ``setup_in_graveyard``
    below the card definition."""
    return []


def dutiful_griffin_gy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{2}{W}, Sacrifice two enchantments: Return this card from your
    graveyard to your hand.

    Registers an activated ability live while the card is in graveyard.
    Mana cost is parsed by ``parse_activation_cost`` ({2}{W}); the
    "Sacrifice two enchantments" portion is enforced manually in
    ``precondition_fn`` (gates legal activation on having >=2 enchantments)
    and in ``effect_fn`` (opens a target choice for two enchantments,
    sacrifices them, then returns this card to hand).
    """
    def _has_two_enchantments(o: GameObject, st: GameState) -> bool:
        if o.zone != ZoneType.GRAVEYARD:
            return False
        n = 0
        for cand in st.objects.values():
            if (cand.zone == ZoneType.BATTLEFIELD
                    and cand.controller == o.controller
                    and CardType.ENCHANTMENT in cand.characteristics.types):
                n += 1
                if n >= 2:
                    return True
        return False

    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        if o.zone != ZoneType.GRAVEYARD:
            return []
        legal: list[str] = []
        for cand in st.objects.values():
            if (cand.zone == ZoneType.BATTLEFIELD
                    and cand.controller == o.controller
                    and CardType.ENCHANTMENT in cand.characteristics.types):
                legal.append(cand.id)
        if len(legal) < 2:
            return []

        def _handler(_choice, selected, gs: GameState) -> list[Event]:
            if not selected or len(selected) < 2:
                return []
            return [
                Event(
                    type=EventType.SACRIFICE,
                    payload={'object_id': selected[0], 'player': o.controller},
                    source=o.id, controller=o.controller,
                ),
                Event(
                    type=EventType.SACRIFICE,
                    payload={'object_id': selected[1], 'player': o.controller},
                    source=o.id, controller=o.controller,
                ),
                Event(
                    type=EventType.RETURN_FROM_GRAVEYARD,
                    payload={'object_id': o.id, 'player': o.controller, 'to': 'hand'},
                    source=o.id, controller=o.controller,
                ),
            ]

        choice = create_target_choice(
            state=st,
            player_id=o.controller,
            source_id=o.id,
            legal_targets=legal,
            prompt="Dutiful Griffin: sacrifice two enchantments",
            min_targets=2, max_targets=2,
        )
        choice.choice_type = "target_with_callback"
        choice.callback_data['handler'] = _handler
        return []

    make_activated_ability(
        obj, cost="{2}{W}", effect_fn=_effect,
        description="Sacrifice two enchantments: Return this card from your graveyard to your hand",
        precondition_fn=_has_two_enchantments,
    )
    return []


def frostbridge_guard_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{2}{W}, {T}: Tap target creature."""
    def tap_target(o: GameObject, st: GameState, targets) -> list[Event]:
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
        obj, cost="{2}{W}, {T}", effect_fn=tap_target,
        description="Tap target creature",
        targets_required=1, target_kind="creature",
    )
    return []


def glass_casket_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this artifact enters, exile target creature an opponent controls with mana value 3 or less until this artifact leaves the battlefield."""
    # Track exiled card across closures (O-Ring style)
    exiled_card = {'id': None}

    def get_mana_value(o: GameObject) -> int:
        mc = o.characteristics.mana_cost or ""
        return sum(1 for c in mc if c in 'WUBRG') + sum(int(c) for c in mc if c.isdigit())

    def handle_target_choice(choice, selected: list, game_state: GameState) -> list[Event]:
        if not selected:
            return []
        target_id = selected[0]
        target = game_state.objects.get(target_id)
        if not target or target.zone != ZoneType.BATTLEFIELD:
            return []
        exiled_card['id'] = target_id
        return [Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': target_id,
                'from_zone_type': ZoneType.BATTLEFIELD,
                'to_zone_type': ZoneType.EXILE,
                'exiled_by': obj.id
            },
            source=obj.id,
            controller=obj.controller
        )]

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        valid_targets = []
        for game_obj in state.objects.values():
            if (game_obj.zone == ZoneType.BATTLEFIELD and
                game_obj.controller != obj.controller and
                CardType.CREATURE in game_obj.characteristics.types and
                get_mana_value(game_obj) <= 3):
                valid_targets.append(game_obj.id)
        if not valid_targets:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=valid_targets,
            prompt="Choose an opponent's creature with mana value 3 or less to exile",
            min_targets=1,
            max_targets=1,
            callback_data={'handler': handle_target_choice}
        )
        return []

    def leaves_filter(event: Event, state: GameState) -> bool:
        return (event.type == EventType.ZONE_CHANGE and
                event.payload.get('object_id') == obj.id and
                event.payload.get('from_zone_type') == ZoneType.BATTLEFIELD)

    def leaves_effect(event: Event, state: GameState) -> list[Event]:
        if not exiled_card['id']:
            return []
        exiled_obj = state.objects.get(exiled_card['id'])
        if not exiled_obj or exiled_obj.zone != ZoneType.EXILE:
            return []
        return [Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': exiled_card['id'],
                'from_zone_type': ZoneType.EXILE,
                'to_zone_type': ZoneType.BATTLEFIELD
            },
            source=obj.id,
            controller=obj.controller
        )]

    leaves_trigger = Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=leaves_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=leaves_effect(e, s)),
        duration='until_leaves',
        is_triggered_ability=True,
        effect_fn=leaves_effect,
    )

    return [make_etb_trigger(obj, etb_effect), leaves_trigger]


def the_princess_takes_flight_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Saga (I/II/III). I: exile target creature, II: +2/+2 flying EOT, III: return exiled.
    Partial: chapters I/II/III rely on target selection; only the structural Saga
    plumbing (lore counters, chapter triggers, sacrifice) is wired."""
    def i(_o, _s): return []  # engine gap: target a creature to exile
    def ii(_o, _s): return []  # engine gap: target creature for +2/+2 flying EOT
    def iii(_o, _s): return []  # engine gap: return exiled creature
    return make_saga_setup(obj, {1: i, 2: ii, 3: iii})


def regal_bunnicorn_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Power and toughness equal to nonland permanents you control."""
    # engine gap: dynamic base P/T (CDA-style) — handle via QUERY_POWER/QUERY_TOUGHNESS.
    source_id = obj.id

    def _count_nonland_perms(state: GameState) -> int:
        return sum(1 for o in state.objects.values()
                   if o.controller == obj.controller and
                   o.zone == ZoneType.BATTLEFIELD and
                   CardType.LAND not in o.characteristics.types)

    def power_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_POWER:
            return False
        src = state.objects.get(source_id)
        if not src or src.zone != ZoneType.BATTLEFIELD:
            return False
        return event.payload.get('object_id') == source_id

    def power_handler(event: Event, state: GameState) -> InterceptorResult:
        new_event = event.copy()
        new_event.payload['value'] = _count_nonland_perms(state)
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new_event)

    def tough_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_TOUGHNESS:
            return False
        src = state.objects.get(source_id)
        if not src or src.zone != ZoneType.BATTLEFIELD:
            return False
        return event.payload.get('object_id') == source_id

    def tough_handler(event: Event, state: GameState) -> InterceptorResult:
        new_event = event.copy()
        new_event.payload['value'] = _count_nonland_perms(state)
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new_event)

    return [
        Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                    priority=InterceptorPriority.QUERY,
                    filter=power_filter, handler=power_handler,
                    duration='while_on_battlefield'),
        Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                    priority=InterceptorPriority.QUERY,
                    filter=tough_filter, handler=tough_handler,
                    duration='while_on_battlefield'),
    ]


def solitary_sanctuary_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB tap+stun an opponent's creature; tap-untap creatures triggers +1/+1 counter."""
    def handle_target_choice(choice, selected: list, game_state: GameState) -> list[Event]:
        if not selected:
            return []
        target_id = selected[0]
        target = game_state.objects.get(target_id)
        if not target or target.zone != ZoneType.BATTLEFIELD:
            return []
        return [
            Event(type=EventType.TAP, payload={'object_id': target_id}, source=obj.id),
            Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': target_id, 'counter_type': 'stun', 'amount': 1},
                source=obj.id
            )
        ]

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        valid_targets = []
        for game_obj in state.objects.values():
            if (game_obj.zone == ZoneType.BATTLEFIELD and
                game_obj.controller != obj.controller and
                CardType.CREATURE in game_obj.characteristics.types):
                valid_targets.append(game_obj.id)
        if not valid_targets:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=valid_targets,
            prompt="Choose an opponent's creature to tap and put a stun counter on",
            min_targets=1,
            max_targets=1,
            callback_data={'handler': handle_target_choice}
        )
        return []
    return [make_etb_trigger(obj, etb_effect)]


def spellbook_vendor_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vigilance; combat-begin optional pay {1} to create Sorcerer Role token."""
    def combat_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        if event.payload.get('phase') != 'combat':
            return False
        return state.active_player == obj.controller

    def combat_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: optional pay then target Role token attachment.
        return []

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=combat_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=combat_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=combat_effect,
    )]


def three_blind_mice_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Saga I/II/III/IV.

    I — Create a 1/1 white Mouse creature token.
    II, III — Create a token that's a copy of target token you control.
    IV — Creatures you control get +1/+1 and gain vigilance until end of turn.
    Partial: II/III need target-token selection (engine gap)."""
    def i(o, s):
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={
                'controller': o.controller,
                'token': {
                    'name': 'Mouse',
                    'power': 1, 'toughness': 1,
                    'types': {CardType.CREATURE},
                    'subtypes': {'Mouse'},
                    'colors': {Color.WHITE},
                },
            },
            source=o.id,
        )]

    def ii_iii(_o, _s): return []  # engine gap: target a token to copy

    def iv(o, s):
        events: list[Event] = []
        for tgt in list(s.objects.values()):
            if (tgt.controller == o.controller
                    and CardType.CREATURE in tgt.characteristics.types
                    and tgt.zone == ZoneType.BATTLEFIELD):
                events.append(Event(
                    type=EventType.PT_MODIFICATION,
                    payload={
                        'object_id': tgt.id,
                        'power_mod': 1,
                        'toughness_mod': 1,
                        'duration': 'end_of_turn',
                    },
                    source=o.id,
                ))
                events.append(Event(
                    type=EventType.GRANT_KEYWORD,
                    payload={
                        'object_id': tgt.id,
                        'keyword': 'vigilance',
                        'duration': 'end_of_turn',
                    },
                    source=o.id,
                ))
        return events

    return make_saga_setup(obj, {1: i, 2: ii_iii, 3: ii_iii, 4: iv})


def unassuming_sage_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB optional pay {2}: create Sorcerer Role token attached to it."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: optional cost prompt + role-token attach to self.
        return []
    return [make_etb_trigger(obj, etb_effect)]


def virtue_of_loyalty_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At the beginning of your end step, put a +1/+1 counter on each creature you control. Untap those creatures."""
    def end_step_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                CardType.CREATURE in o.characteristics.types and
                o.zone == ZoneType.BATTLEFIELD):
                events.append(Event(
                    type=EventType.COUNTER_ADDED,
                    payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 1},
                    source=obj.id
                ))
                events.append(Event(
                    type=EventType.UNTAP,
                    payload={'object_id': o.id},
                    source=obj.id
                ))
        return events
    return [make_end_step_trigger(obj, end_step_effect)]


def werefox_bodyguard_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Flash; ETB exile up to one non-Fox creature until leaves; activated sac for 2 life."""
    exiled_card = {'id': None}

    def handle_target_choice(choice, selected: list, game_state: GameState) -> list[Event]:
        if not selected:
            return []
        target_id = selected[0]
        target = game_state.objects.get(target_id)
        if not target or target.zone != ZoneType.BATTLEFIELD:
            return []
        exiled_card['id'] = target_id
        return [Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': target_id,
                'from_zone_type': ZoneType.BATTLEFIELD,
                'to_zone_type': ZoneType.EXILE,
                'exiled_by': obj.id
            },
            source=obj.id,
            controller=obj.controller
        )]

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        valid_targets = []
        for game_obj in state.objects.values():
            if (game_obj.id != obj.id and
                game_obj.zone == ZoneType.BATTLEFIELD and
                CardType.CREATURE in game_obj.characteristics.types and
                'Fox' not in game_obj.characteristics.subtypes):
                valid_targets.append(game_obj.id)
        if not valid_targets:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=valid_targets,
            prompt="Choose up to one non-Fox creature to exile until this creature leaves",
            min_targets=0,
            max_targets=1,
            callback_data={'handler': handle_target_choice}
        )
        return []

    def leaves_filter(event: Event, state: GameState) -> bool:
        return (event.type == EventType.ZONE_CHANGE and
                event.payload.get('object_id') == obj.id and
                event.payload.get('from_zone_type') == ZoneType.BATTLEFIELD)

    def leaves_effect(event: Event, state: GameState) -> list[Event]:
        if not exiled_card['id']:
            return []
        exiled_obj = state.objects.get(exiled_card['id'])
        if not exiled_obj or exiled_obj.zone != ZoneType.EXILE:
            return []
        return [Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': exiled_card['id'],
                'from_zone_type': ZoneType.EXILE,
                'to_zone_type': ZoneType.BATTLEFIELD
            },
            source=obj.id,
            controller=obj.controller
        )]

    leaves_trigger = Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=leaves_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=leaves_effect(e, s)),
        duration='until_leaves',
        is_triggered_ability=True,
        effect_fn=leaves_effect,
    )

    return [make_etb_trigger(obj, etb_effect), leaves_trigger]


# --- Blue ---

def bitter_chill_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Aura: tap on enter, no-untap on enchanted creature, optional scry+draw on death."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Tap the enchanted creature
        target_id = obj.state.attached_to
        if not target_id:
            return []
        return [Event(type=EventType.TAP, payload={'object_id': target_id}, source=obj.id)]

    def death_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: optional pay {1} prompt for the scry+draw. Stub.
        return []

    return [make_etb_trigger(obj, etb_effect), make_death_trigger(obj, death_effect)]


def diminisher_witch_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB if bargained: create Cursed Role on opponent's creature."""
    def handle_target_choice(choice, selected: list, game_state: GameState) -> list[Event]:
        if not selected:
            return []
        target_id = selected[0]
        target = game_state.objects.get(target_id)
        if not target or target.zone != ZoneType.BATTLEFIELD:
            return []
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Cursed Role',
                'controller': obj.controller,
                'attach_to': target_id,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=obj.id
        )]

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        if not event.payload.get('bargained', False):
            return []
        valid_targets = []
        for game_obj in state.objects.values():
            if (game_obj.zone == ZoneType.BATTLEFIELD and
                game_obj.controller != obj.controller and
                CardType.CREATURE in game_obj.characteristics.types):
                valid_targets.append(game_obj.id)
        if not valid_targets:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=valid_targets,
            prompt="Choose an opponent's creature to attach a Cursed Role to",
            min_targets=1,
            max_targets=1,
            callback_data={'handler': handle_target_choice}
        )
        return []
    return [make_etb_trigger(obj, etb_effect)]


def extraordinary_journey_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB exile up to X creatures; for each, owner may play it for as long as
    it remains exiled.

    W7: when the ETB exiles a creature card, register a permanent W7 grant on
    that specific exiled card pointing back to its owner. The permission
    naturally lapses if/when the exiled card moves zones (the filter checks
    candidate.zone == EXILE).
    """
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # The X-target exile choice is still an engine gap, but the
        # permission helper is generic: wire setup so any subsequent exile
        # event sourced by this card produces a cast permission for the
        # exiled cards. Concretely, walk every card currently in exile that
        # was exiled with this Journey's source and grant permission.
        for cand_id, cand in list(state.objects.items()):
            if cand.zone != ZoneType.EXILE:
                continue
            # Tracked by the source's exiled_with_source list.
            if cand_id not in getattr(obj.state, 'exiled_with_source', []):
                continue
            ints = make_castable_from_exile(
                obj, target_card_id=cand_id, duration='permanent',
            )
            for it in ints:
                state.interceptors[it.id] = it
                obj.interceptor_ids.append(it.id)
        return []

    return [make_etb_trigger(obj, etb_effect)]


def gadwicks_first_duel_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Saga I/II/III.

    I — Cursed Role token attached to up to one target creature (engine gap: targeting + role attach).
    II — Scry 2.
    III — When you next cast a 3- mana value instant/sorcery this turn, copy it (engine gap: delayed-trigger spell-copy)."""
    def i(_o, _s): return []  # engine gap: target + role attach

    def ii(o, s):
        return [Event(
            type=EventType.SCRY,
            payload={'player': o.controller, 'amount': 2},
            source=o.id,
        )]

    def iii(_o, _s): return []  # engine gap: delayed copy trigger

    return make_saga_setup(obj, {1: i, 2: ii, 3: iii})


def icewrought_sentry_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vigilance; attack-trigger optional pay {1}{U} to tap; tap-untap-creature gives +2/+1 EOT."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        # engine gap: optional pay + target selection for tap.
        return []
    return [make_attack_trigger(obj, attack_effect)]


def ingenious_prodigy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Skulk + X +1/+1 ETB; upkeep optional remove counter to draw."""
    def upkeep_effect(event: Event, state: GameState) -> list[Event]:
        # Check if has +1/+1 counter
        counters = obj.state.counters.get('+1/+1', 0)
        if counters <= 0:
            return []
        # engine gap: optional remove counter prompt. Stub but registers trigger.
        return []
    return [make_upkeep_trigger(obj, upkeep_effect)]


def living_lectern_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}, Sacrifice this creature: Draw a card. (Sorcerer Role token attach is engine gap.)
    Activate only as a sorcery.
    """
    from src.cards.interceptor_helpers import make_draw_ability
    make_draw_ability(
        obj, cost="{1}, Sacrifice this creature", count=1,
        description="Draw a card", sorcery_speed=True,
    )
    return []


def sleep_cursed_faerie_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB tapped with three stun counters; activated untap."""
    # Wire ETB self-tap and three stun counters; activated untap is engine gap.
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [
            Event(
                type=EventType.TAP,
                payload={'object_id': obj.id},
                source=obj.id
            ),
            Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': obj.id, 'counter_type': 'stun', 'amount': 3},
                source=obj.id
            )
        ]
    return [make_etb_trigger(obj, etb_effect)]


def tenacious_tomeseeker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Bargain ETB: return target instant or sorcery card from your graveyard to your hand."""
    def handle_target_choice(choice, selected: list, game_state: GameState) -> list[Event]:
        if not selected:
            return []
        target_id = selected[0]
        target = game_state.objects.get(target_id)
        if not target or target.zone != ZoneType.GRAVEYARD:
            return []
        return [Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': target_id,
                'from_zone_type': ZoneType.GRAVEYARD,
                'to_zone_type': ZoneType.HAND,
                'to_zone': f'hand_{obj.controller}'
            },
            source=obj.id,
            controller=obj.controller
        )]

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        if not event.payload.get('bargained', False):
            return []
        graveyard_key = f"graveyard_{obj.controller}"
        graveyard = state.zones.get(graveyard_key)
        if not graveyard:
            return []
        valid_targets = []
        for card_id in graveyard.objects:
            card = state.objects.get(card_id)
            if not card:
                continue
            types = card.characteristics.types
            if CardType.INSTANT in types or CardType.SORCERY in types:
                valid_targets.append(card_id)
        if not valid_targets:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=valid_targets,
            prompt="Choose an instant or sorcery from your graveyard to return to hand",
            min_targets=1,
            max_targets=1,
            callback_data={'handler': handle_target_choice}
        )
        return []
    return [make_etb_trigger(obj, etb_effect)]


def virtue_of_knowledge_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Permanent ETB triggers double for permanents you control."""
    # engine gap: replacement effect that doubles other triggered abilities.
    return []


def _virtue_of_knowledge_adventure(obj: GameObject, state: GameState, targets: list) -> list[Event]:
    """Vantress Visions: Copy target activated or triggered ability you control.
    You may choose new targets for the copy.

    Surfaces a target choice over current stack items the player controls; the
    chosen item gets copied via the COPY_STACK_ITEM event. After the player
    picks a stack item to copy, we walk the original's ``target_requirements``
    and chain a ``target_with_callback`` PendingChoice per requirement so the
    player can choose new targets. The accumulated list (engine standard
    ``list[list[Target]]`` shape) is plumbed through to ``make_copy_ability_event``.
    """
    from src.cards.interceptor_helpers import (
        create_target_choice,
        make_copy_ability_event,
    )
    from src.engine.targeting import Target

    # Find the StackManager via state._game (set by Game._connect_subsystems).
    game = getattr(state, '_game', None)
    stack = getattr(game, 'stack', None) if game else None
    if stack is None:
        return []

    # Build the list of legal stack items the controller of this Adventure
    # owns. We exclude this Adventure's own activated-ability stack item
    # (which is in the process of resolving, but defensively also items
    # whose source is this Virtue itself) and items flagged can_be_copied=False.
    legal_item_ids: list[str] = []
    for sitem in stack.get_items():
        if sitem.controller_id != obj.controller:
            continue
        if not getattr(sitem, 'can_be_copied', True):
            continue
        legal_item_ids.append(sitem.id)

    if not legal_item_ids:
        return []

    def _retarget_step(item_id: str, original, src_obj: GameObject,
                       st: GameState, idx: int,
                       accumulated: list) -> list[Event]:
        """Recursively prompt for new targets, one requirement at a time.

        Once all requirements have been processed, emit the copy event with
        the accumulated targets.
        """
        # Re-resolve the stack manager from the (possibly updated) state.
        gs_game = getattr(st, '_game', None)
        gs_stack = getattr(gs_game, 'stack', None) if gs_game else None

        # Base case: all requirements processed -> emit the copy.
        if idx >= len(original.target_requirements):
            return [make_copy_ability_event(
                stack_item_id=item_id,
                controller=src_obj.controller,
                source_id=src_obj.id,
                new_targets=accumulated,
            )]

        requirement = original.target_requirements[idx]

        # Compute legal targets for this requirement using the engine's
        # TargetingSystem. Source object lookup mirrors stack.resolve_top.
        source_obj_for_targeting = st.objects.get(original.source_id) or src_obj
        legal_targets: list[str] = []
        if gs_stack is not None:
            try:
                legal_targets = gs_stack.targeting_system.get_legal_targets(
                    requirement,
                    source_obj_for_targeting,
                    original.controller_id,
                )
            except Exception:
                legal_targets = []

        # If there are no legal targets for this requirement, record an empty
        # group and recurse. (May choose new targets, but spell can fizzle on
        # resolve if 0 legal targets is illegal — handled by stack.resolve_top.)
        if not legal_targets:
            accumulated.append([])
            return _retarget_step(
                item_id, original, src_obj, st,
                idx=idx + 1, accumulated=accumulated,
            )

        # Determine min/max for this requirement.
        try:
            min_t = requirement.min_targets()
        except Exception:
            min_t = 1
        try:
            max_t = requirement.max_targets()
        except Exception:
            max_t = 1
        # `any_number` returns float('inf'); cap at len(legal).
        if max_t == float('inf'):
            max_t = len(legal_targets)
        # Don't exceed available legal targets.
        if max_t > len(legal_targets):
            max_t = len(legal_targets)
        if min_t > max_t:
            min_t = max_t

        label = getattr(requirement, 'label', '') or 'requirement'

        next_choice = create_target_choice(
            state=st,
            player_id=src_obj.controller,
            source_id=src_obj.id,
            legal_targets=legal_targets,
            prompt=f"Choose new target(s) for: {label}",
            min_targets=int(min_t),
            max_targets=int(max_t),
        )
        next_choice.choice_type = "target_with_callback"

        def _next(_ch, sel, gs: GameState) -> list[Event]:
            # Convert ID list to Target objects (player vs object detected
            # by membership in gs.players).
            targets_for_req = [
                Target(id=tid, is_player=(tid in gs.players))
                for tid in (sel or [])
            ]
            accumulated.append(targets_for_req)
            return _retarget_step(
                item_id, original, src_obj, gs,
                idx=idx + 1, accumulated=accumulated,
            )

        next_choice.callback_data['handler'] = _next
        return []

    def _execute(choice, selected, st: GameState) -> list[Event]:
        item_id = selected[0] if selected else None
        if not item_id:
            return []

        # Re-resolve the stack to get the original item.
        gs_game = getattr(st, '_game', None)
        gs_stack = getattr(gs_game, 'stack', None) if gs_game else None
        original = gs_stack.get_item(item_id) if gs_stack else None
        if original is None:
            return []

        # No target requirements -> straight copy without prompting.
        if not original.target_requirements:
            return [make_copy_ability_event(
                stack_item_id=item_id,
                controller=obj.controller,
                source_id=obj.id,
            )]

        # Walk requirements, prompting for fresh targets for each.
        return _retarget_step(
            item_id, original, obj, st,
            idx=0, accumulated=[],
        )

    choice = create_target_choice(
        state=state,
        player_id=obj.controller,
        source_id=obj.id,
        legal_targets=legal_item_ids,
        prompt="Choose an activated or triggered ability you control to copy",
        min_targets=1,
        max_targets=1,
    )
    choice.choice_type = "target_with_callback"
    choice.callback_data['handler'] = _execute
    return []


# --- Black ---

def ashiok_wicked_manipulator_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Planeswalker with replacement effect + 3 abilities."""
    # engine gap: planeswalker loyalty abilities + life-payment exile replacement.
    return []


def barrow_naughty_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Lifelink as long as you control another Faerie; activated +1/+0."""
    def _has_other_faerie(target: GameObject, state: GameState) -> bool:
        if target.id != obj.id:
            return False
        for o in state.objects.values():
            if (o.id != obj.id and
                o.controller == obj.controller and
                o.zone == ZoneType.BATTLEFIELD and
                'Faerie' in o.characteristics.subtypes):
                return True
        return False
    return [make_keyword_grant(obj, ['lifelink'], _has_other_faerie)]


def lord_skitters_blessing_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB attach Wicked Role; draw step optional life loss + draw."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Wicked Role',
                'controller': obj.controller,
                'types': [CardType.ENCHANTMENT],
                'subtypes': ['Aura', 'Role'],
                'is_token': True
            },
            source=obj.id
        )]

    def draw_step_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.PHASE_START:
            return False
        if event.payload.get('phase') != 'draw':
            return False
        return state.active_player == obj.controller

    def draw_step_effect(event: Event, state: GameState) -> list[Event]:
        # Check if controller has any enchanted creatures
        has_enchanted = False
        for o in state.objects.values():
            if (o.controller == obj.controller and
                CardType.CREATURE in o.characteristics.types and
                o.zone == ZoneType.BATTLEFIELD):
                for aura in state.objects.values():
                    if (CardType.ENCHANTMENT in aura.characteristics.types and
                        'Aura' in aura.characteristics.subtypes and
                        aura.zone == ZoneType.BATTLEFIELD and
                        aura.state.attached_to == o.id):
                        has_enchanted = True
                        break
            if has_enchanted:
                break
        if not has_enchanted:
            return []
        return [
            Event(type=EventType.LIFE_CHANGE,
                  payload={'player': obj.controller, 'amount': -1},
                  source=obj.id),
            Event(type=EventType.DRAW,
                  payload={'player': obj.controller, 'amount': 1},
                  source=obj.id),
        ]

    return [
        make_etb_trigger(obj, etb_effect),
        Interceptor(
            id=new_id(),
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.REACT,
            filter=draw_step_filter,
            handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=draw_step_effect(e, s)),
            duration='while_on_battlefield',
            is_triggered_ability=True,
            effect_fn=draw_step_effect,
        )
    ]


def virtue_of_persistence_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Upkeep: put target creature card from a graveyard onto the battlefield under your control."""
    def handle_target_choice(choice, selected: list, game_state: GameState) -> list[Event]:
        if not selected:
            return []
        target_id = selected[0]
        target = game_state.objects.get(target_id)
        if not target or target.zone != ZoneType.GRAVEYARD:
            return []
        return [Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': target_id,
                'from_zone_type': ZoneType.GRAVEYARD,
                'to_zone_type': ZoneType.BATTLEFIELD,
                'new_controller': obj.controller
            },
            source=obj.id,
            controller=obj.controller
        )]

    def upkeep_effect(event: Event, state: GameState) -> list[Event]:
        valid_targets = []
        for player_id in state.players:
            graveyard_key = f"graveyard_{player_id}"
            graveyard = state.zones.get(graveyard_key)
            if not graveyard:
                continue
            for card_id in graveyard.objects:
                card = state.objects.get(card_id)
                if card and CardType.CREATURE in card.characteristics.types:
                    valid_targets.append(card_id)
        if not valid_targets:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=valid_targets,
            prompt="Choose a creature card from a graveyard to reanimate under your control",
            min_targets=1,
            max_targets=1,
            callback_data={'handler': handle_target_choice}
        )
        return []
    return [make_upkeep_trigger(obj, upkeep_effect)]


def the_witchs_vanity_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Saga I/II/III.

    I — Destroy target opponent creature with mana value 2 or less (engine gap: target).
    II — Create a Food token.
    III — Create a Wicked Role token attached to target creature you control (engine gap: target+attach)."""
    def i(_o, _s): return []  # engine gap: target a creature with MV<=2

    def ii(o, s):
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={
                'controller': o.controller,
                'token': {
                    'name': 'Food',
                    'types': {CardType.ARTIFACT},
                    'subtypes': {'Food'},
                    'colors': set(),
                },
            },
            source=o.id,
        )]

    def iii(_o, _s): return []  # engine gap: target + role attach

    return make_saga_setup(obj, {1: i, 2: ii, 3: iii})


# --- Red ---

bespoke_battlegarb_setup = make_equipment_setup(
    power_mod=2, toughness_mod=0, equip_cost="{2}",
)
# engine gap: Celebration combat-begin auto-attach trigger not wired.


def embereth_veteran_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Activated: {1}, sac self: Young Hero Role token attached to another creature."""
    # engine gap: activated abilities not registered as static interceptors.
    return []


def food_fight_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Artifacts you control gain a sacrificial activated ability."""
    # engine gap: granting activated abilities to filter set of permanents.
    return []


def goddric_cloaked_reveler_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Haste; celebration: becomes Dragon 4/4 flying with activated ability."""
    # engine gap: type-changing static effect + granted activated ability conditional on celebration.
    return []


def korvold_and_the_noble_thief_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Saga I,II/III.

    I, II — Create a Treasure token.
    III — Exile top three of target opponent's library; you may play those
    cards this turn.

    W7: III now exiles the top three cards of an opponent's library and
    grants Korvold's controller cast-from-exile permission on each of them
    for the rest of the turn (paying their printed costs).
    """
    def treasure(o, s):
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={
                'controller': o.controller,
                'token': {
                    'name': 'Treasure',
                    'types': {CardType.ARTIFACT},
                    'subtypes': {'Treasure'},
                    'colors': set(),
                },
            },
            source=o.id,
        )]

    def iii(o, s):
        # Pick the first opponent (multi-target choice is still a UI gap,
        # but the saga effect is correct for the typical 1v1 case).
        opponent_id = next((p for p in s.players if p != o.controller), None)
        if not opponent_id:
            return []
        lib_zone = s.zones.get(f"library_{opponent_id}")
        exile_zone = s.zones.get('exile')
        if not lib_zone or not exile_zone:
            return []
        # Top three (top = last in our model).
        to_exile = list(lib_zone.objects[-3:])
        events: list[Event] = []
        for cid in reversed(to_exile):
            cand = s.objects.get(cid)
            if cand is None:
                continue
            # Move directly: a generic ZONE_CHANGE would route through draw
            # logic; the simplest path is to move the object into exile and
            # install the cast-from-exile grant.
            try:
                lib_zone.objects.remove(cid)
            except ValueError:
                pass
            exile_zone.objects.append(cid)
            cand.zone = ZoneType.EXILE
            cand.entered_zone_at = s.timestamp
            ints = make_castable_from_exile(
                o, target_card_id=cid, duration='end_of_turn',
            )
            for it in ints:
                s.interceptors[it.id] = it
                o.interceptor_ids.append(it.id)
        return events

    return make_saga_setup(obj, {1: treasure, 2: treasure, 3: iii})


def raging_battle_mouse_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Second spell each turn costs {1} less; celebration combat +1/+1 EOT."""
    # engine gap: second-spell-each-turn cost reduction + celebration target buff.
    return []


def virtue_of_courage_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever a source you control deals noncombat damage to an opponent, you may exile that many cards from your library; you may play them this turn."""
    def noncombat_dmg_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.DAMAGE:
            return False
        if event.payload.get('is_combat', False):
            return False
        src_id = event.payload.get('source')
        src = state.objects.get(src_id) if src_id else None
        if not src or src.controller != obj.controller:
            return False
        target = event.payload.get('target')
        return target in state.players and target != obj.controller

    def impulse_effect(event: Event, state: GameState) -> list[Event]:
        amount = event.payload.get('amount', 0)
        if amount <= 0:
            return []
        return [Event(
            type=EventType.IMPULSE_DRAW,
            payload={'player': obj.controller, 'amount': amount},
            source=obj.id
        )]

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=noncombat_dmg_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=impulse_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=impulse_effect,
    )]


# --- Green ---

bestial_bloodline_setup = make_aura_setup(power_mod=2, toughness_mod=2)
# engine gap: graveyard-activated {4}{G} self-return ability not wired.


def howling_galefang_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vigilance; haste as long as you own a card in exile that has an Adventure."""
    def _has_adventure_in_exile(target: GameObject, state: GameState) -> bool:
        if target.id != obj.id:
            return False
        for o in state.objects.values():
            if (o.zone == ZoneType.EXILE and
                o.owner == obj.controller and
                o.card_def is not None and
                getattr(o.card_def, 'adventure', None) is not None):
                return True
        return False
    return [make_keyword_grant(obj, ['haste'], _has_adventure_in_exile)]


def the_huntsmans_redemption_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Saga I/II/III.

    I — Create a 3/3 green Beast creature token.
    II — Optional sacrifice a creature; if you do, search for a creature/basic land (engine gap: optional sac + library search).
    III — Up to two target creatures get +2/+2 and trample EOT (engine gap: targeting up to two)."""
    def i(o, s):
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={
                'controller': o.controller,
                'token': {
                    'name': 'Beast',
                    'power': 3, 'toughness': 3,
                    'types': {CardType.CREATURE},
                    'subtypes': {'Beast'},
                    'colors': {Color.GREEN},
                },
            },
            source=o.id,
        )]

    def ii(_o, _s): return []  # engine gap: optional sac + search

    def iii(_o, _s): return []  # engine gap: target up to two creatures

    return make_saga_setup(obj, {1: i, 2: ii, 3: iii})


def redtooth_vanguard_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Battlefield-side has trample (printed keyword); the graveyard
    trigger is registered in ``setup_in_graveyard`` below."""
    return []


def redtooth_vanguard_gy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever an enchantment you control enters, you may pay {2}. If
    you do, return this card from your graveyard to your hand.

    Trigger fires while the card is in its owner's graveyard. We use
    ``duration='forever'`` with ``_cleanup_on_zone_change=True`` so the
    interceptor evicts itself when the card leaves the graveyard (returns
    to hand, gets exiled, etc.). The filter also defensively re-checks
    ``obj.zone == GRAVEYARD`` to no-op if the cleanup fires late.
    """
    def _enchantment_etb_filter(event: Event, st: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        # Defensive: only fire while still in graveyard.
        live = st.objects.get(obj.id)
        if live is None or live.zone != ZoneType.GRAVEYARD:
            return False
        entering = st.objects.get(event.payload.get('object_id'))
        if entering is None:
            return False
        if entering.controller != obj.controller:
            return False
        if CardType.ENCHANTMENT not in entering.characteristics.types:
            return False
        return True

    def _trigger_handler(event: Event, st: GameState) -> InterceptorResult:
        def _yes(_choice, gs: GameState) -> list[Event]:
            # Charge {2} from the controller's mana pool — sum across colors.
            player = gs.players.get(obj.controller)
            if player is None:
                return []
            paid = 0
            for color in list(player.mana_pool.keys()):
                if paid >= 2:
                    break
                avail = int(player.mana_pool.get(color, 0))
                take = min(avail, 2 - paid)
                if take > 0:
                    player.mana_pool[color] = avail - take
                    paid += take
            if paid < 2:
                # Player chose Yes but cannot actually pay; abort.
                return []
            return [Event(
                type=EventType.RETURN_FROM_GRAVEYARD,
                payload={'object_id': obj.id, 'player': obj.controller, 'to': 'hand'},
                source=obj.id, controller=obj.controller,
            )]

        # Open the optional-pay choice. Resolution callback handles the
        # mana deduction and return event emission.
        create_may_choice(
            state=st,
            player_id=obj.controller,
            source_id=obj.id,
            prompt="Redtooth Vanguard: pay {2} to return from your graveyard?",
            yes_handler=_yes,
        )
        return InterceptorResult(action=InterceptorAction.REACT, new_events=[])

    interceptor = Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=_enchantment_etb_filter,
        handler=_trigger_handler,
        duration='forever',
    )
    setattr(interceptor, '_cleanup_on_zone_change', True)
    return [interceptor]


def toadstool_admirer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Ward {2}; activated {3}{G}: +1/+1 counter."""
    # engine gap: activated counter ability.
    return [make_ward(obj, mana_cost="{2}")]


def verdant_outrider_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}{G}: This creature can't be blocked by creatures with power 2 or less this turn."""
    # engine gap: activated unblockable-by-filter ability.
    return []


def virtue_of_strength_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Tapping a basic land for mana produces three times as much."""
    # engine gap: mana-production replacement effect.
    return []


def welcome_to_sweettooth_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Saga I/II/III.

    I — Create a 1/1 white Human creature token.
    II — Create a Food token.
    III — Put X +1/+1 counters on target creature you control where X is one plus the number of Foods you control (engine gap: target)."""
    def i(o, s):
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={
                'controller': o.controller,
                'token': {
                    'name': 'Human',
                    'power': 1, 'toughness': 1,
                    'types': {CardType.CREATURE},
                    'subtypes': {'Human'},
                    'colors': {Color.WHITE},
                },
            },
            source=o.id,
        )]

    def ii(o, s):
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={
                'controller': o.controller,
                'token': {
                    'name': 'Food',
                    'types': {CardType.ARTIFACT},
                    'subtypes': {'Food'},
                    'colors': set(),
                },
            },
            source=o.id,
        )]

    def iii(_o, _s): return []  # engine gap: target

    return make_saga_setup(obj, {1: i, 2: ii, 3: iii})


# --- Multicolor / Legendary ---

def agatha_of_the_vile_cauldron_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Activated abilities of creatures you control cost {X} less, where X is Agatha's power; activated team buff."""
    # engine gap: dynamic cost reduction tied to source power; activated team buff.
    return []


def the_apprentices_folly_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Saga I,II/III with reflection token copies + sac all reflections.

    I, II — Choose target nontoken creature you control that doesn't have
            the same name as a token you control. Create a token that's a
            copy of it (non-legendary, Reflection subtype, haste).
    III — Sacrifice all Reflections you control.

    Phase 5b name-constraint wiring: chapter I/II uses the engine's
    ``_names_of_your_tokens`` snapshot at choice-emit time to exclude any
    nontoken creature whose name matches a token the controller already
    has. This satisfies the rule that a Reflection name-clash would prevent
    the saga from copying that creature.
    """
    from src.engine.targeting import _names_of_your_tokens
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    def _copy_chosen(choice, selected, st):
        """Handler: build a copy-token OBJECT_CREATED event for the picked target."""
        if not selected:
            return []
        target_id = selected[0]
        # Resolve raw IDs and Target dict entries.
        if isinstance(target_id, dict):
            target_id = target_id.get("id") or target_id.get("target_id")
        target = st.objects.get(target_id)
        if target is None or target.zone != ZoneType.BATTLEFIELD:
            return []
        # Build the copy-token: same characteristics as target, except it's
        # non-legendary, gains Reflection subtype, and has haste.
        existing_subtypes = set(target.characteristics.subtypes) | {"Reflection"}
        existing_supertypes = set(target.characteristics.supertypes) - {"Legendary"}
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'copy_of': target_id,
                'controller': obj.controller,
                'is_token': True,
                'except_name': target.name,
                'except_add_subtypes': list(existing_subtypes - set(target.characteristics.subtypes)),
                'except_keywords': list(set(
                    ab.get('keyword') for ab in target.characteristics.abilities
                    if isinstance(ab, dict) and ab.get('keyword')
                ) | {'haste'}),
                # The handler doesn't expose a direct "drop legendary" hook,
                # but the OBJECT_CREATED path deep-copies supertypes and
                # there's no override key; instead we post-fix on the copy
                # below. We can't reach the new object here (it's emitted
                # by the pipeline), so we settle for the copy semantics
                # the engine provides today and document the remaining gap.
                'supertypes': list(existing_supertypes),
            },
            source=obj.id,
        )]

    def i_ii(o, st):
        # Snapshot offending names at trigger time.
        excluded_names = _names_of_your_tokens(st, o.controller)
        # Collect legal targets: nontoken creatures you control whose name
        # isn't in the excluded set.
        legal: list[str] = []
        for cand in st.objects.values():
            if cand.zone != ZoneType.BATTLEFIELD:
                continue
            if cand.controller != o.controller:
                continue
            if CardType.CREATURE not in cand.characteristics.types:
                continue
            if bool(getattr(getattr(cand, 'state', None), 'is_token', False)):
                continue
            if cand.name in excluded_names:
                continue
            legal.append(cand.id)
        if not legal:
            return []
        # AI heuristic: pick the highest-power eligible creature so the copy is
        # strongest possible. Falls back to index 0 if no power data.
        best_idx = 0
        best_power = -1
        for i, tid in enumerate(legal):
            tobj = st.objects.get(tid)
            p = int(getattr(tobj.characteristics, 'power', 0) or 0)
            if p > best_power:
                best_power = p
                best_idx = i
        return create_choice_and_resolve(
            st,
            choice_type='target',
            player_id=o.controller,
            prompt="Choose a nontoken creature to copy (Reflection)",
            options=legal,
            source_id=o.id,
            min_choices=1,
            max_choices=1,
            handler=_copy_chosen,
            heuristic_pick=best_idx,
        )

    def iii(o, s):
        events: list[Event] = []
        for tgt in list(s.objects.values()):
            if (tgt.controller == o.controller
                    and tgt.zone == ZoneType.BATTLEFIELD
                    and 'Reflection' in tgt.characteristics.subtypes):
                events.append(Event(
                    type=EventType.SACRIFICE,
                    payload={'object_id': tgt.id, 'player': o.controller},
                    source=o.id,
                ))
        return events

    return make_saga_setup(obj, {1: i_ii, 2: i_ii, 3: iii})


def johann_apprentice_sorcerer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Look at top of library; once-per-turn cast instant/sorcery from top.

    W7 wires the cast-from-top permission via cast_permission. The "look at
    top" allowance is a UI/visibility concern (handled by the harness for
    AI / human alike), and the once-per-turn limiter is enforced via a
    cast-trigger that disables the permission for the rest of the turn.
    """
    # Continuous: any instant or sorcery on top of Johann's controller's
    # library is castable from the library top zone (caller still pays its
    # printed cost). We only grant it for instant/sorcery cards by using a
    # cost_modifier that returns the printed cost only when the card type
    # matches, and otherwise leave the permission active for typing
    # observation. We also gate via a per-turn marker on state.turn_data.
    def _is_instant_or_sorcery(card_obj: GameObject, _st: GameState):
        if card_obj is None:
            return ManaCost.parse(card_obj.characteristics.mana_cost or "") if card_obj else None
        types = card_obj.characteristics.types
        if CardType.INSTANT not in types and CardType.SORCERY not in types:
            # Returning None here makes the override a no-op (printed cost).
            return None
        # Return the printed cost so legality + cost are correct.
        return ManaCost.parse(card_obj.characteristics.mana_cost or "")

    interceptors = make_castable_from_library_top(
        obj, duration='permanent', cost_modifier=_is_instant_or_sorcery,
    )

    # Once-per-turn: when a spell is cast from the top of the library that
    # was permitted by Johann, mark turn_data and let the per-turn check
    # gate the next attempt. We piggy-back on state.turn_data with a
    # well-known key.
    def cast_filter(event: Event, state: GameState) -> bool:
        if event.type not in (EventType.CAST, EventType.SPELL_CAST):
            return False
        cast_id = event.payload.get('card_id') or event.payload.get('spell_id')
        if not cast_id:
            return False
        cast_obj = state.objects.get(cast_id)
        if cast_obj is None or cast_obj.controller != obj.controller:
            return False
        # We can't easily inspect the source zone after the move-to-stack
        # has occurred; instead we observe whether the card was cast this
        # turn from a non-HAND zone (proxy: was on the library top before
        # the cast). The marker is only set by Johann's own permission via
        # the once_used flag below.
        return True

    def cast_handler(event: Event, state: GameState):
        # Mark Johann as having permitted a cast this turn; the filter on
        # the cast-permission interceptor below blocks further uses.
        state.turn_data.setdefault('_w7_johann_used_by', set()).add(obj.controller)
        return InterceptorResult(action=InterceptorAction.PASS)

    # Augment the cost_modifier with the once-per-turn gate by replacing
    # the permission interceptor's filter to check the marker. Easiest
    # implementation: wrap by adding a TRANSFORM interceptor on the cast
    # query that disables Johann's permission once the marker is set.
    primary = interceptors[0]
    original_filter = primary.filter

    def gated_filter(event: Event, state: GameState) -> bool:
        used = state.turn_data.get('_w7_johann_used_by') or set()
        if obj.controller in used:
            return False
        return original_filter(event, state)

    primary.filter = gated_filter

    interceptors.append(Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=cast_filter,
        handler=cast_handler,
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=lambda e, s: (cast_handler(e, s).new_events or []),
    ))

    return interceptors


def likeness_looter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Flying; {T}: loot; {X}: this creature becomes a copy of target creature
    card in your graveyard with mana value X, except it has flying and this
    ability. Activate only as a sorcery."""
    # {T}: Draw a card, then discard a card.
    make_loot_ability(obj, "{T}")

    # {X}: become a copy of target creature card in your graveyard *with mana
    # value X*. X is meaningful — it bounds which graveyard creature you may
    # copy — so the effect must consume x_value. The "Activate only as a
    # sorcery" timing restriction relies on the activated-ability framework's
    # existing sorcery_speed flag.
    from src.engine.library_search import _mana_value as _mv

    def _copy_from_gy(o: GameObject, st: GameState, targets, *, x_value: int = 0) -> list[Event]:
        # Treat X as a mana-value budget: copy the best (highest-MV, then
        # biggest body) creature CARD in the controller's graveyard whose mana
        # value is <= X. The previous version ignored x_value and blindly
        # copied targets[0], so paying X bought nothing (the review's "mana
        # waste"). Strict rules read "== X", but a <=X budget is the AI-robust
        # modelling: the AI bakes the *max affordable* X, and a strict "== X"
        # match would no-op whenever no graveyard creature has exactly that MV.
        # <=X makes a larger X strictly better and never wastes it.
        x = int(x_value or 0)

        def _obj_mv(c) -> int:
            # _mana_value takes the printed cost STRING (characteristics.mana_cost),
            # not the object — so unwrap it here.
            return _mv(getattr(c.characteristics, "mana_cost", "") or "")

        gy = st.zones.get(f"graveyard_{o.controller}")
        gy_ids = list(getattr(gy, "objects", []) or []) if gy is not None else []
        within_budget = []
        for cid in gy_ids:
            c = st.objects.get(cid)
            if c is not None and CardType.CREATURE in c.characteristics.types and _obj_mv(c) <= x:
                within_budget.append(c)
        chosen = None
        # Honour an explicitly chosen, in-budget target first (human via UI).
        if targets:
            t = targets[0]
            tc = st.objects.get(getattr(t, "object_id", None) or t)
            if (tc is not None
                    and CardType.CREATURE in tc.characteristics.types
                    and _obj_mv(tc) <= x):
                chosen = tc
        # Otherwise copy the strongest creature the X budget can afford.
        if chosen is None and within_budget:
            chosen = max(
                within_budget,
                key=lambda c: (_obj_mv(c), get_power(c, st) + get_toughness(c, st)),
            )
        if chosen is None:
            # No graveyard creature is within the X budget — nothing to copy.
            return []
        # Looter copies: except it has flying + this ability. We model
        # "this ability" by tagging keywords with 'flying' (the user-visible
        # rider) and the activated ability rider stays implicit.
        becomes_copy_of(
            o, chosen, st,
            duration='end_of_turn',
            except_keywords=['flying'],
        )
        return []

    make_activated_ability(
        obj, "{X}", _copy_from_gy,
        description="Become a copy of target creature card in your graveyard with MV X",
        targets_required=1, target_kind="card_in_graveyard",
        sorcery_speed=True,
    )
    return []


def troyan_gutsy_explorer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}: Add {G}{U} (only for MV5+ or X spells); {U},{T}: draw-discard.

    The restricted-mana ability is automatically picked up by the priority
    mana-dispatch path (it parses the "Spend this mana only to ..." clause
    from the card text). We only need to wire the secondary loot ability.
    """
    make_loot_ability(obj, "{U}, {T}")
    return []


def yenna_redtooth_regent_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{2},{T}: Choose target enchantment you control that doesn't have the
    same name as another permanent you control. Create a non-legendary copy
    token; if the token is an Aura, untap Yenna and scry 2. Sorcery speed.

    Phase 5b wiring: the activated ability declares ``target_requirements``
    via ``target_without_same_name_as_other_permanents`` so the engine
    emits a cast-time PendingChoice BEFORE paying costs (CR 602.1). The
    effect_fn consumes ``targets[0]`` and queues the copy + conditional
    untap/scry rider.
    """
    from src.engine.targeting import target_without_same_name_as_other_permanents

    def _activated_effect(o, st, targets):
        if not targets:
            return []
        tgt = targets[0]
        target_id = getattr(tgt, "id", None) or tgt
        target = st.objects.get(target_id)
        if target is None or target.zone != ZoneType.BATTLEFIELD:
            return []
        existing_supertypes = set(target.characteristics.supertypes) - {"Legendary"}
        events: list[Event] = [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'copy_of': target_id,
                'controller': o.controller,
                'is_token': True,
                'supertypes': list(existing_supertypes),
            },
            source=o.id,
        )]
        # If the chosen enchantment is an Aura, untap Yenna and scry 2.
        if 'Aura' in target.characteristics.subtypes:
            events.append(Event(
                type=EventType.UNTAP,
                payload={'object_id': o.id},
                source=o.id,
            ))
            events.append(Event(
                type=EventType.SCRY,
                payload={'player': o.controller, 'amount': 2},
                source=o.id,
            ))
        return events

    make_activated_ability(
        obj,
        cost="{2}, {T}",
        effect_fn=_activated_effect,
        description="Copy target enchantment you control (no name collision)",
        sorcery_speed=True,
        target_requirements=[
            target_without_same_name_as_other_permanents(
                source_id=obj.id,
                kind='enchantment',
                count=1,
                label="target enchantment you control",
            ),
        ],
    )
    return []


# --- Artifacts ---

def agathas_soul_cauldron_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Mana coloring; granted activated abilities; {T} exile from gy."""
    # The two static abilities (mana-as-any-color, grant exiled-creature abilities) are gaps.
    # The "When a creature card is exiled this way, put a +1/+1 counter on target creature" rider
    # is also a delayed-trigger gap. Wire just the basic exile-from-graveyard portion.
    def exile_from_gy(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        return [Event(
            type=EventType.EXILE,
            payload={'object_id': target_id},
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj, "{T}", exile_from_gy,
        description="Exile target card from a graveyard",
        targets_required=1, target_kind="card_in_graveyard",
    )
    return []


def eriettes_tempting_apple_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB gain control of target creature until EOT, untap+haste; activated abilities."""
    def handle_target_choice(choice, selected: list, game_state: GameState) -> list[Event]:
        if not selected:
            return []
        target_id = selected[0]
        target = game_state.objects.get(target_id)
        if not target or target.zone != ZoneType.BATTLEFIELD:
            return []
        return [
            Event(
                type=EventType.GAIN_CONTROL,
                payload={
                    'object_id': target_id,
                    'new_controller': obj.controller,
                    'duration': 'end_of_turn'
                },
                source=obj.id
            ),
            Event(
                type=EventType.UNTAP,
                payload={'object_id': target_id},
                source=obj.id
            ),
            Event(
                type=EventType.GRANT_KEYWORD,
                payload={
                    'object_id': target_id,
                    'keyword': 'haste',
                    'duration': 'end_of_turn'
                },
                source=obj.id
            )
        ]

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        valid_targets = []
        for game_obj in state.objects.values():
            if (game_obj.zone == ZoneType.BATTLEFIELD and
                CardType.CREATURE in game_obj.characteristics.types):
                valid_targets.append(game_obj.id)
        if not valid_targets:
            return []
        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=valid_targets,
            prompt="Choose a creature to gain control of until end of turn",
            min_targets=1,
            max_targets=1,
            callback_data={'handler': handle_target_choice}
        )
        return []
    return [make_etb_trigger(obj, etb_effect)]


def gingerbrute_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Haste; activated unblockable except by haste; sac for 3 life."""
    # Static haste is on the keyword line. Conditional unblockable-except-by-haste is a gap.
    # Wire the {2}, {T}, Sacrifice this creature: You gain 3 life.
    make_life_gain_ability(obj, "{2}, {T}, Sacrifice this creature", 3)
    return []


def hyldas_crown_of_winter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1},{T}: tap target (cheaper on your turn); {3}, sac: draw per tapped opponent creature."""
    # Tap target creature for {1}{T}. Cost-reduction during your turn is a gap.
    def tap_target(o: GameObject, st: GameState, targets) -> list[Event]:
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
        obj, "{1}, {T}", tap_target,
        description="Tap target creature",
        targets_required=1, target_kind="creature",
    )

    # {3}, Sacrifice this: Draw a card for each tapped creature opponents control.
    def sac_draw(o: GameObject, st: GameState, targets) -> list[Event]:
        count = 0
        for go in st.objects.values():
            if (go.zone == ZoneType.BATTLEFIELD and
                CardType.CREATURE in go.characteristics.types and
                go.controller != o.controller and
                go.state.tapped):
                count += 1
        if count <= 0:
            return []
        return [Event(
            type=EventType.DRAW,
            payload={'player': o.controller, 'count': count},
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj, "{3}, Sacrifice Hylda's Crown of Winter", sac_draw,
        description="Draw a card for each tapped creature your opponents control",
    )
    return []


def three_bowls_of_porridge_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Modal activated: damage / tap / sac for life."""
    # engine gap: modal activated ability with once-each-mode tracking.
    return []


# --- Lands ---

def edgewall_inn_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB tapped; choose color on enter; tap for chosen mana; sac to return Adventure card."""
    # The as-enter color choice + colorful mana ability are an engine gap.
    # We wire the {3}, {T}, sac: return target Adventure card.
    def return_adventure(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        return [Event(
            type=EventType.RETURN_TO_HAND_FROM_GRAVEYARD,
            payload={
                'player': o.controller,
                'object_id': target_id,
            },
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj, "{3}, {T}, Sacrifice this land", return_adventure,
        description="Return target Adventure card from your graveyard to your hand",
        targets_required=1, target_kind="card_in_graveyard",
    )
    return []


def evolving_wilds_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}, sac: search basic land, put onto battlefield tapped, shuffle."""
    def search_basic(o: GameObject, st: GameState, targets) -> list[Event]:
        from src.engine.library_search import (
            create_library_search_choice, is_basic_land,
        )
        create_library_search_choice(
            st, o.controller, o.id,
            filter_fn=is_basic_land(),
            destination="battlefield_tapped",
            shuffle_after=True,
            prompt="Search your library for a basic land card",
        )
        return []
    make_activated_ability(
        obj, "{T}, Sacrifice this land", search_basic,
        description="Search your library for a basic land card, put it onto the battlefield tapped, then shuffle",
    )
    return []


# --- Misc Red Creatures ---

def charging_hooligan_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature attacks, +1/+0 EOT for each attacking creature; trample if a Rat is attacking."""
    def attack_effect(event: Event, state: GameState) -> list[Event]:
        # Count attacking creatures (including self)
        attacking_count = sum(1 for o in state.objects.values()
                              if o.zone == ZoneType.BATTLEFIELD and
                              CardType.CREATURE in o.characteristics.types and
                              o.state.attacking)
        if attacking_count <= 0:
            attacking_count = 1
        events = [Event(
            type=EventType.PUMP,
            payload={
                'object_id': obj.id,
                'power': attacking_count,
                'toughness': 0,
                'duration': 'end_of_turn'
            },
            source=obj.id
        )]
        # Check if any attacking Rat
        rat_attacking = any(o.zone == ZoneType.BATTLEFIELD and
                            CardType.CREATURE in o.characteristics.types and
                            o.state.attacking and
                            'Rat' in o.characteristics.subtypes
                            for o in state.objects.values())
        if rat_attacking:
            events.append(Event(
                type=EventType.GRANT_KEYWORD,
                payload={
                    'object_id': obj.id,
                    'keyword': 'trample',
                    'duration': 'end_of_turn'
                },
                source=obj.id
            ))
        return events
    return [make_attack_trigger(obj, attack_effect)]


# =============================================================================
# PHASE 2B VANILLA-SPELL RESOLVES
# =============================================================================
# Resolve callbacks for spells whose effects can't be auto-pattern-matched by
# the stack manager. Each function has signature (targets, state) -> list[Event]
# and is wired in via the `resolve=` parameter on the corresponding card def.

def _phase2b_caster_and_spell(state: GameState, name: str) -> tuple:
    """Locate the controller and stack object for a Phase 2B spell by name."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == name:
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = f"{name}_spell"
    return caster_id, spell_id


def _phase2b_make_draw_resolve(amount: int, name: str) -> Callable:
    """Build a tiny resolve callable that emits a DRAW event for the spell's controller."""
    def _resolve(targets: list, state: GameState) -> list[Event]:
        caster_id, spell_id = _phase2b_caster_and_spell(state, name)
        return [Event(
            type=EventType.DRAW,
            payload={'player': caster_id, 'amount': amount},
            source=spell_id,
            controller=caster_id,
        )]
    return _resolve


def into_the_fae_court_resolve(targets: list, state: GameState) -> list[Event]:
    """Draw three cards. Create a 1/1 blue Faerie creature token with flying."""
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Into the Fae Court")
    return [
        Event(type=EventType.DRAW, payload={'player': caster_id, 'amount': 3}, source=spell_id),
        Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Faerie Token',
                'controller': caster_id,
                'power': 1, 'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Faerie'],
                'colors': [Color.BLUE],
                'abilities': [{'keyword': 'flying'}],
                'is_token': True,
            },
            source=spell_id,
            controller=caster_id,
        ),
    ]


def sleight_of_hand_resolve(targets: list, state: GameState) -> list[Event]:
    """Look at top 2 of library, put one into hand, the other on bottom.
    Approximated as scry 1 then draw 1 — equivalent decision space for AI/auto."""
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Sleight of Hand")
    return [
        Event(type=EventType.SCRY, payload={'player': caster_id, 'amount': 1}, source=spell_id, controller=caster_id),
        Event(type=EventType.DRAW, payload={'player': caster_id, 'amount': 1}, source=spell_id, controller=caster_id),
    ]


def ego_drain_resolve(targets: list, state: GameState) -> list[Event]:
    """Target opponent reveals hand; you choose nonland; that player discards
    that card. If you don't control a Faerie, exile a card from your hand."""
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Ego Drain")
    target_player = None
    if targets and targets[0]:
        for t in targets[0]:
            if t.is_player and t.id != caster_id:
                target_player = t.id
                break
    if target_player is None:
        for pid in state.players:
            if pid != caster_id:
                target_player = pid
                break
    if target_player is None:
        return []

    events: list[Event] = [
        Event(type=EventType.REVEAL_HAND, payload={'player': target_player}, source=spell_id, controller=caster_id),
        Event(type=EventType.DISCARD, payload={'player': target_player, 'amount': 1, 'chosen_by': caster_id, 'nonland_only': True}, source=spell_id, controller=caster_id),
    ]
    controls_faerie = any(
        o.controller == caster_id and o.zone == ZoneType.BATTLEFIELD and
        'Faerie' in o.characteristics.subtypes
        for o in state.objects.values()
    )
    if not controls_faerie:
        events.append(Event(
            type=EventType.DISCARD,
            payload={'player': caster_id, 'amount': 1, 'discard_to_exile': True},
            source=spell_id,
            controller=caster_id,
        ))
    return events


def song_of_totentanz_resolve(targets: list, state: GameState) -> list[Event]:
    """Create X 1/1 black Rat creature tokens with 'This token can't block.'
    Creatures you control gain haste until end of turn."""
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Song of Totentanz")
    # X-spell: read x_value from the StackItem if available; otherwise default 1.
    x_value = 0
    stack_mgr = getattr(state, 'stack_manager', None)
    if stack_mgr is not None:
        for item in getattr(stack_mgr, 'items', []) or []:
            if getattr(item, 'card_id', None) == spell_id:
                x_value = int(getattr(item, 'x_value', 0) or 0)
                break
    if x_value <= 0:
        x_value = 1

    events: list[Event] = []
    for _ in range(x_value):
        events.append(Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Rat Token',
                'controller': caster_id,
                'power': 1, 'toughness': 1,
                'types': [CardType.CREATURE],
                'subtypes': ['Rat'],
                'colors': [Color.BLACK],
                'is_token': True,
                'cant_block': True,
            },
            source=spell_id,
            controller=caster_id,
        ))
    # Grant haste to all creatures the caster controls until end of turn.
    for o in state.objects.values():
        if (o.controller == caster_id and o.zone == ZoneType.BATTLEFIELD and
                CardType.CREATURE in o.characteristics.types):
            events.append(Event(
                type=EventType.GRANT_KEYWORD,
                payload={'object_id': o.id, 'keyword': 'haste', 'duration': 'end_of_turn'},
                source=spell_id,
            ))
    return events


# =============================================================================
# PHASE 5B BARGAIN-SPELL RESOLVES
# =============================================================================
# Resolve callbacks for the Wilds of Eldraine bargain spells. Each function
# branches on `was_bargained(state, "<Card Name>")` to apply the bargain bonus
# path on top of the base path. The cast subsystem doesn't yet auto-prompt for
# bargain (UI work), so until that lands the helper returns False and these
# spells take their base path.


def farsight_ritual_resolve(targets: list, state: GameState) -> list[Event]:
    """Look at the top four cards of your library (eight if bargained); put two
    into your hand and the rest on the bottom in random order.

    Engine gap: there is no targeted "look at top N, choose 2 for hand" event.
    Approximate as draw 2 (base) / draw 2 + scry 6 (bargained) — same number of
    cards reach hand; bargained path gets to filter the next six draws.
    """
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Farsight Ritual")
    bargained = was_bargained(state, "Farsight Ritual")
    events: list[Event] = [Event(
        type=EventType.DRAW,
        payload={'player': caster_id, 'amount': 2},
        source=spell_id,
        controller=caster_id,
    )]
    if bargained:
        # Approximate the larger "look at 8" by adding a scry 6 — selection
        # space is broader without dipping into the actual library data model.
        events.append(Event(
            type=EventType.SCRY,
            payload={'player': caster_id, 'amount': 6},
            source=spell_id,
            controller=caster_id,
        ))
    return events


def back_for_seconds_resolve(targets: list, state: GameState) -> list[Event]:
    """Return up to two creature cards from your graveyard to your hand. If
    bargained, you may put one of those cards (mana value <= 4) onto the
    battlefield instead.
    """
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Back for Seconds")
    bargained = was_bargained(state, "Back for Seconds")

    gy_key = f"graveyard_{caster_id}"
    gy_zone = state.zones.get(gy_key)
    if not gy_zone:
        return []

    valid_targets: list[str] = []
    for card_id in gy_zone.objects:
        card = state.objects.get(card_id)
        if card and CardType.CREATURE in card.characteristics.types:
            valid_targets.append(card_id)
    if not valid_targets:
        return []

    def get_mana_value(o: GameObject) -> int:
        mc = o.characteristics.mana_cost or ""
        return sum(1 for c in mc if c in 'WUBRG') + sum(int(c) for c in mc if c.isdigit())

    def handle_target_choice(choice, selected: list, game_state: GameState) -> list[Event]:
        if not selected:
            return []
        events: list[Event] = []
        battlefield_used = False
        for idx, target_id in enumerate(selected):
            target = game_state.objects.get(target_id)
            if not target or target.zone != ZoneType.GRAVEYARD:
                continue
            # Bargained bonus: first eligible card (MV <= 4) goes to battlefield.
            to_zone = ZoneType.HAND
            to_zone_key = f"hand_{caster_id}"
            if (choice.callback_data.get('bargained') and not battlefield_used and
                    get_mana_value(target) <= 4):
                to_zone = ZoneType.BATTLEFIELD
                to_zone_key = 'battlefield'
                battlefield_used = True
            events.append(Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    'object_id': target_id,
                    'from_zone_type': ZoneType.GRAVEYARD,
                    'to_zone_type': to_zone,
                    'to_zone': to_zone_key,
                },
                source=spell_id,
                controller=caster_id,
            ))
        return events

    create_target_choice(
        state=state,
        player_id=caster_id,
        source_id=spell_id,
        legal_targets=valid_targets,
        prompt="Choose up to two creature cards from your graveyard to return",
        min_targets=0,
        max_targets=2,
        callback_data={'handler': handle_target_choice, 'bargained': bargained},
    )
    return []


def beseech_the_mirror_resolve(targets: list, state: GameState) -> list[Event]:
    """Search your library for a card, exile it face down, then shuffle. If
    bargained, you may cast the exiled card without paying its mana cost if its
    MV <= 4. Otherwise put the exiled card into your hand.

    Engine gap: cast-from-exile-without-paying isn't expressible, so the
    bargained free-cast bonus is skipped — both paths route the searched card
    to hand. Search destination 'hand' captures the base outcome.
    """
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Beseech the Mirror")
    # bargained bonus path (free cast) is an engine gap; both paths to hand.
    return [Event(
        type=EventType.SEARCH_LIBRARY,
        payload={
            'player': caster_id,
            'card_type': 'any',
            'destination': 'hand',
        },
        source=spell_id,
        controller=caster_id,
    )]


def rowans_grim_search_resolve(targets: list, state: GameState) -> list[Event]:
    """You draw two cards and you lose 2 life. If bargained, also look at the
    top four cards of your library, put up to two back on top in any order and
    the rest into your graveyard.

    Engine gap: surveil 4 is the closest available approximation for the
    bargained "top 4 -> top 2 stay, rest to graveyard" effect.
    """
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Rowan's Grim Search")
    bargained = was_bargained(state, "Rowan's Grim Search")
    events: list[Event] = [
        Event(
            type=EventType.DRAW,
            payload={'player': caster_id, 'amount': 2},
            source=spell_id,
            controller=caster_id,
        ),
        Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': caster_id, 'amount': -2},
            source=spell_id,
            controller=caster_id,
        ),
    ]
    if bargained:
        # Approximate "look at top 4, keep up to 2 on top, rest to graveyard"
        # via SURVEIL 4 — the engine doesn't yet model the partial-keep variant.
        events.append(Event(
            type=EventType.SURVEIL,
            payload={'player': caster_id, 'amount': 4},
            source=spell_id,
            controller=caster_id,
        ))
    return events


def brave_the_wilds_resolve(targets: list, state: GameState) -> list[Event]:
    """Search your library for a basic land card, reveal it, put it into your
    hand, then shuffle. If bargained, target land you control becomes a 3/3
    Elemental creature with haste that's still a land.

    Engine gap: land-becomes-creature transformation is not yet expressible.
    Only the base search-for-basic-land path is wired.
    """
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Brave the Wilds")
    # bargained land-becomes-3/3-Elemental bonus is an engine gap; base only.
    return [Event(
        type=EventType.SEARCH_LIBRARY,
        payload={
            'player': caster_id,
            'card_type': CardType.LAND,
            'basic_only': True,
            'destination': 'hand',
        },
        source=spell_id,
        controller=caster_id,
    )]


def thunderous_debut_resolve(targets: list, state: GameState) -> list[Event]:
    """Look at the top twenty cards of your library, reveal up to two creature
    cards from among them. If bargained, put them onto the battlefield;
    otherwise put them into your hand. Then shuffle.

    Simplification: SEARCH_LIBRARY for a creature card; the "up to two" cap is
    not directly expressible by the search event so this approximates as one
    creature search with the appropriate destination.
    """
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Thunderous Debut")
    bargained = was_bargained(state, "Thunderous Debut")
    destination = 'battlefield' if bargained else 'hand'
    return [Event(
        type=EventType.SEARCH_LIBRARY,
        payload={
            'player': caster_id,
            'card_type': CardType.CREATURE,
            'destination': destination,
        },
        source=spell_id,
        controller=caster_id,
    )]


# =============================================================================
# CARD DEFINITIONS
# =============================================================================

ARCHON_OF_THE_WILD_ROSE = make_creature(
    name="Archon of the Wild Rose",
    power=4, toughness=4,
    mana_cost="{2}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Archon"},
    text="Flying\nOther creatures you control that are enchanted by Auras you control have base power and toughness 4/4 and have flying.",
    setup_interceptors=archon_of_the_wild_rose_setup,
)

ARCHONS_GLORY = make_instant(
    name="Archon's Glory",
    mana_cost="{W}",
    colors={Color.WHITE},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nTarget creature gets +2/+2 until end of turn. If this spell was bargained, that creature also gains flying and lifelink until end of turn.",
    resolve=archons_glory_resolve,
    target_requirements=[target_creature(count=1)],
)

ARMORY_MICE = make_creature(
    name="Armory Mice",
    power=3, toughness=1,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Mouse"},
    text="Celebration — This creature gets +0/+2 as long as two or more nonland permanents entered the battlefield under your control this turn.",
)

BESOTTED_KNIGHT = make_creature(
    name="Besotted Knight",
    power=3, toughness=3,
    mana_cost="{3}{W} // {W}",
    colors={Color.WHITE},
    subtypes={"//", "Human", "Knight", "Sorcery"},
    text="",
)

BREAK_THE_SPELL = make_instant(
    name="Break the Spell",
    mana_cost="{W}",
    colors={Color.WHITE},
    text="Destroy target enchantment. If a permanent you controlled or a token was destroyed this way, draw a card.",
    resolve=break_the_spell_resolve,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(types={CardType.ENCHANTMENT}),
        count=1, label="target enchantment",
    )],
)

CHARMED_CLOTHIER = make_creature(
    name="Charmed Clothier",
    power=3, toughness=3,
    mana_cost="{4}{W}",
    colors={Color.WHITE},
    subtypes={"Advisor", "Faerie"},
    text="Flying\nWhen this creature enters, create a Royal Role token attached to another target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1 and has ward {1}.)",
    setup_interceptors=charmed_clothier_setup
)

CHEEKY_HOUSEMOUSE = make_creature(
    name="Cheeky House-Mouse",
    power=2, toughness=1,
    mana_cost="{W} // {W}",
    colors={Color.WHITE},
    subtypes={"//", "Mouse", "Sorcery"},
    text="",
)

COOPED_UP = make_enchantment(
    name="Cooped Up",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Enchant creature\nEnchanted creature can't attack or block.\n{2}{W}: Exile enchanted creature.",
    subtypes={"Aura"},
    setup_interceptors=cooped_up_setup,
)

CURSED_COURTIER = make_creature(
    name="Cursed Courtier",
    power=3, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Human", "Noble"},
    text="Lifelink\nWhen this creature enters, create a Cursed Role token attached to it. (Enchanted creature is 1/1.)",
    setup_interceptors=cursed_courtier_setup
)

DISCERNING_FINANCIER = make_creature(
    name="Discerning Financier",
    power=2, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Human", "Noble"},
    text="At the beginning of your upkeep, if an opponent controls more lands than you, create a Treasure token. (It's an artifact with \"{T}, Sacrifice this token: Add one mana of any color.\")\n{2}{W}: Choose another player. That player gains control of target Treasure you control. You draw a card.",
    setup_interceptors=discerning_financier_setup
)

DUTIFUL_GRIFFIN = make_creature(
    name="Dutiful Griffin",
    power=4, toughness=4,
    mana_cost="{3}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Griffin"},
    text="Flying\n{2}{W}, Sacrifice two enchantments: Return this card from your graveyard to your hand.",
    setup_interceptors=dutiful_griffin_setup,
)
DUTIFUL_GRIFFIN.setup_in_graveyard = dutiful_griffin_gy_setup

EERIE_INTERFERENCE = make_instant(
    name="Eerie Interference",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="Prevent all damage that would be dealt to you and creatures you control this turn by creatures.",
)

EXPEL_THE_INTERLOPERS = make_sorcery(
    name="Expel the Interlopers",
    mana_cost="{3}{W}{W}",
    colors={Color.WHITE},
    text="Choose a number between 0 and 10. Destroy all creatures with power greater than or equal to the chosen number.",
)

FROSTBRIDGE_GUARD = make_creature(
    name="Frostbridge Guard",
    power=2, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Elemental", "Soldier"},
    text="{2}{W}, {T}: Tap target creature.",
    setup_interceptors=frostbridge_guard_setup,
)

GALLANT_PIEWIELDER = make_creature(
    name="Gallant Pie-Wielder",
    power=2, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Dwarf", "Knight"},
    text="First strike\nCelebration — This creature has double strike as long as two or more nonland permanents entered the battlefield under your control this turn.",
)

GLASS_CASKET = make_artifact(
    name="Glass Casket",
    mana_cost="{1}{W}",
    text="When this artifact enters, exile target creature an opponent controls with mana value 3 or less until this artifact leaves the battlefield.",
    setup_interceptors=glass_casket_setup,
)

HOPEFUL_VIGIL = make_enchantment(
    name="Hopeful Vigil",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="When this enchantment enters, create a 2/2 white Knight creature token with vigilance.\nWhen this enchantment is put into a graveyard from the battlefield, scry 2.\n{2}{W}: Sacrifice this enchantment.",
    setup_interceptors=hopeful_vigil_setup
)

KELLANS_LIGHTBLADES = make_instant(
    name="Kellan's Lightblades",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nKellan's Lightblades deals 3 damage to target attacking or blocking creature. If this spell was bargained, destroy that creature instead.",
    resolve=kellans_lightblades_resolve,
    # NOTE: filter doesn't enforce "attacking or blocking" yet — engine has no
    # boolean for that across all phases. Approximate with target_creature.
    target_requirements=[target_creature(count=1)],
)

KNIGHT_OF_DOVES = make_creature(
    name="Knight of Doves",
    power=1, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Human", "Knight"},
    text="Whenever an enchantment you control is put into a graveyard from the battlefield, create a 1/1 white Bird creature token with flying.",
    setup_interceptors=knight_of_doves_setup
)

MOMENT_OF_VALOR = make_instant(
    name="Moment of Valor",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="Choose one —\n• Untap target creature. It gets +1/+0 and gains indestructible until end of turn.\n• Destroy target creature with power 4 or greater.",
    resolve=make_modal_resolve(
        "Moment of Valor",
        modes=[
            ModeSpec(
                "Untap target creature; +1/+0 and indestructible EOT",
                _moment_of_valor_pump,
                target_requirement=target_creature(count=1),
            ),
            ModeSpec(
                "Destroy target creature with power 4 or greater",
                _moment_of_valor_destroy,
                target_requirement=TargetRequirement(
                    filter=creature_filter(custom_filter=_power_4_creature_filter),
                    count=1,
                    label="target creature with power 4 or greater",
                ),
            ),
        ],
        min_modes=1, max_modes=1,
    ),
)

MOONSHAKER_CAVALRY = make_creature(
    name="Moonshaker Cavalry",
    power=6, toughness=6,
    mana_cost="{5}{W}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Knight", "Spirit"},
    text="Flying\nWhen this creature enters, creatures you control gain flying and get +X/+X until end of turn, where X is the number of creatures you control.",
    setup_interceptors=moonshaker_cavalry_setup
)

PLUNGE_INTO_WINTER = make_instant(
    name="Plunge into Winter",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Tap up to one target creature. Scry 1, then draw a card.",
    resolve=plunge_into_winter_resolve,
    target_requirements=[TargetRequirement(
        filter=creature_filter(),
        count=1, count_type='up_to', optional=True,
        label="up to one target creature",
    )],
)

THE_PRINCESS_TAKES_FLIGHT = make_enchantment(
    name="The Princess Takes Flight",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\nI — Exile up to one target creature.\nII — Target creature you control gets +2/+2 and gains flying until end of turn.\nIII — Return the exiled card to the battlefield under its owner's control.",
    subtypes={"Saga"},
    setup_interceptors=the_princess_takes_flight_setup,
)

PROTECTIVE_PARENTS = make_creature(
    name="Protective Parents",
    power=3, toughness=2,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Human", "Peasant"},
    text="When this creature dies, create a Young Hero Role token attached to up to one target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature has \"Whenever this creature attacks, if its toughness is 3 or less, put a +1/+1 counter on it.\")",
    setup_interceptors=protective_parents_setup
)

REGAL_BUNNICORN = make_creature(
    name="Regal Bunnicorn",
    power=0, toughness=0,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Rabbit", "Unicorn"},
    text="Regal Bunnicorn's power and toughness are each equal to the number of nonland permanents you control.",
    setup_interceptors=regal_bunnicorn_setup,
)

RETURN_TRIUMPHANT = make_sorcery(
    name="Return Triumphant",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Return target creature card with mana value 3 or less from your graveyard to the battlefield. Create a Young Hero Role token attached to it. (Enchanted creature has \"Whenever this creature attacks, if its toughness is 3 or less, put a +1/+1 counter on it.\" If you put another Role on the creature later, put this one into the graveyard.)",
)

RIMEFUR_REINDEER = make_creature(
    name="Rimefur Reindeer",
    power=3, toughness=4,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Elk"},
    text="Whenever an enchantment you control enters, tap target creature an opponent controls.",
    setup_interceptors=rimefur_reindeer_setup
)

SAVIOR_OF_THE_SLEEPING = make_creature(
    name="Savior of the Sleeping",
    power=2, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Human", "Knight"},
    text="Vigilance\nWhenever an enchantment you control is put into a graveyard from the battlefield, put a +1/+1 counter on this creature.",
    setup_interceptors=savior_of_the_sleeping_setup
)

SLUMBERING_KEEPGUARD = make_creature(
    name="Slumbering Keepguard",
    power=1, toughness=1,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Human", "Knight"},
    text="Whenever an enchantment you control enters, scry 1.\n{2}{W}: This creature gets +1/+1 until end of turn for each enchantment you control.",
    setup_interceptors=slumbering_keepguard_setup
)

SOLITARY_SANCTUARY = make_enchantment(
    name="Solitary Sanctuary",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="When this enchantment enters, tap target creature an opponent controls and put a stun counter on it. (If a permanent with a stun counter would become untapped, remove one from it instead.)\nWhenever you tap an untapped creature an opponent controls, put a +1/+1 counter on target creature you control.",
    setup_interceptors=solitary_sanctuary_setup,
)

SPELLBOOK_VENDOR = make_creature(
    name="Spellbook Vendor",
    power=2, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Human", "Peasant"},
    text="Vigilance\nAt the beginning of combat on your turn, you may pay {1}. When you do, create a Sorcerer Role token attached to target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1 and has \"Whenever this creature attacks, scry 1.\")",
    setup_interceptors=spellbook_vendor_setup,
)

STOCKPILING_CELEBRANT = make_creature(
    name="Stockpiling Celebrant",
    power=3, toughness=2,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Dwarf", "Knight"},
    text="When this creature enters, you may return another target nonland permanent you control to its owner's hand. If you do, scry 2.",
    setup_interceptors=stockpiling_celebrant_setup
)

STROKE_OF_MIDNIGHT = make_instant(
    name="Stroke of Midnight",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="Destroy target nonland permanent. Its controller creates a 1/1 white Human creature token.",
    resolve=stroke_of_midnight_resolve,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(types={
            CardType.CREATURE, CardType.ARTIFACT,
            CardType.ENCHANTMENT, CardType.PLANESWALKER,
        }),
        count=1, label="target nonland permanent",
    )],
)

A_TALE_FOR_THE_AGES = make_enchantment(
    name="A Tale for the Ages",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Enchanted creatures you control get +2/+2.",
    setup_interceptors=a_tale_for_the_ages_setup
)

THREE_BLIND_MICE = make_enchantment(
    name="Three Blind Mice",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="(As this Saga enters and after your draw step, add a lore counter. Sacrifice after IV.)\nI — Create a 1/1 white Mouse creature token.\nII, III — Create a token that's a copy of target token you control.\nIV — Creatures you control get +1/+1 and gain vigilance until end of turn.",
    subtypes={"Saga"},
    setup_interceptors=three_blind_mice_setup,
)

TUINVALE_GUIDE = make_creature(
    name="Tuinvale Guide",
    power=2, toughness=3,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Faerie", "Scout"},
    text="Flying\nCelebration — This creature gets +1/+0 and has lifelink as long as two or more nonland permanents entered the battlefield under your control this turn.",
)

UNASSUMING_SAGE = make_creature(
    name="Unassuming Sage",
    power=2, toughness=2,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Human", "Peasant", "Wizard"},
    text="When this creature enters, you may pay {2}. If you do, create a Sorcerer Role token attached to it. (Enchanted creature gets +1/+1 and has \"Whenever this creature attacks, scry 1.\")",
    setup_interceptors=unassuming_sage_setup,
)

def _virtue_of_loyalty_adventure(obj, state, targets):
    """Ardenvale Fealty: Create a 2/2 white Knight creature token with vigilance."""
    return [Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Knight',
            'controller': obj.controller,
            'owner': obj.controller,
            'to_zone_type': ZoneType.BATTLEFIELD,
            'types': {CardType.CREATURE},
            'subtypes': {'Knight'},
            'colors': {Color.WHITE},
            'power': 2,
            'toughness': 2,
            'abilities': ['vigilance'],
            'is_token': True,
        },
        source=obj.id,
        controller=obj.controller,
    )]


# WOE Virtue cycle Adventure wiring. ``make_adventure_setup`` registers the
# Adventure side as a hand-zone activated ability whose cost includes
# "Exile this card". Paying that cost flags ``state.adventure_exile``, which
# the cast subsystem (priority.get_legal_actions / _handle_cast_spell_sync)
# uses to surface a printed-cost cast from exile after the Adventure resolves.
# The flag is cleared as the card moves from exile to the stack.
VIRTUE_OF_LOYALTY = make_enchantment(
    name="Virtue of Loyalty",
    mana_cost="{3}{W}{W}",
    colors={Color.WHITE},
    text="At the beginning of your end step, put a +1/+1 counter on each creature you control. Untap those creatures.\n// Adventure — Ardenvale Fealty {1}{W} (Instant)\nCreate a 2/2 white Knight creature token with vigilance.",
    setup_interceptors=virtue_of_loyalty_setup,
)
VIRTUE_OF_LOYALTY.setup_in_hand = make_adventure_setup(
    adventure_cost="{1}{W}",
    effect_fn=_virtue_of_loyalty_adventure,
    description="Adventure: Create a 2/2 white Knight token with vigilance",
)

WEREFOX_BODYGUARD = make_creature(
    name="Werefox Bodyguard",
    power=2, toughness=2,
    mana_cost="{1}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Elf", "Fox", "Knight"},
    text="Flash\nWhen this creature enters, exile up to one other target non-Fox creature until this creature leaves the battlefield.\n{1}{W}, Sacrifice this creature: You gain 2 life.",
    setup_interceptors=werefox_bodyguard_setup,
)

AQUATIC_ALCHEMIST = make_creature(
    name="Aquatic Alchemist",
    power=1, toughness=3,
    mana_cost="{1}{U} // {2}{U}",
    colors={Color.BLUE},
    subtypes={"//", "Elemental", "Sorcery"},
    text="",
)

ARCHIVE_DRAGON = make_creature(
    name="Archive Dragon",
    power=4, toughness=6,
    mana_cost="{4}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Dragon", "Wizard"},
    text="Flying\nWard {2} (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {2}.)\nWhen this creature enters, scry 2.",
    setup_interceptors=archive_dragon_setup
)

ASININE_ANTICS = make_sorcery(
    name="Asinine Antics",
    mana_cost="{2}{U}{U}",
    colors={Color.BLUE},
    text="You may cast this spell as though it had flash if you pay {2} more to cast it.\nFor each creature your opponents control, create a Cursed Role token attached to that creature. (If you control another Role on it, put that one into the graveyard. Enchanted creature is 1/1.)",
)

BELUNAS_GATEKEEPER = make_creature(
    name="Beluna's Gatekeeper",
    power=6, toughness=5,
    mana_cost="{5}{U} // {1}{U}",
    colors={Color.BLUE},
    subtypes={"//", "Giant", "Soldier", "Sorcery"},
    text="",
)

BITTER_CHILL = make_enchantment(
    name="Bitter Chill",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Enchant creature\nWhen this Aura enters, tap enchanted creature.\nEnchanted creature doesn't untap during its controller's untap step.\nWhen this Aura is put into a graveyard from the battlefield, you may pay {1}. If you do, scry 1, then draw a card.",
    subtypes={"Aura"},
    setup_interceptors=bitter_chill_setup,
)

CHANCELLOR_OF_TALES = make_creature(
    name="Chancellor of Tales",
    power=2, toughness=3,
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    subtypes={"Advisor", "Faerie"},
    text="Flying\nWhenever you cast an Adventure spell, you may copy it. You may choose new targets for the copy.",
    setup_interceptors=chancellor_of_tales_setup
)

DIMINISHER_WITCH = make_creature(
    name="Diminisher Witch",
    power=3, toughness=2,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Human", "Warlock"},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nWhen this creature enters, if it was bargained, create a Cursed Role token attached to target creature an opponent controls. (If you control another Role on it, put that one into the graveyard. Enchanted creature is 1/1.)",
    setup_interceptors=diminisher_witch_setup,
)

DISDAINFUL_STROKE = make_instant(
    name="Disdainful Stroke",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Counter target spell with mana value 4 or greater.",
    resolve=disdainful_stroke_resolve,
    target_requirements=[target_spell(mana_value_min=4)],
)

EXTRAORDINARY_JOURNEY = make_enchantment(
    name="Extraordinary Journey",
    mana_cost="{X}{X}{U}{U}",
    colors={Color.BLUE},
    text="When this enchantment enters, exile up to X target creatures. For each of those cards, its owner may play it for as long as it remains exiled.\nWhenever one or more nontoken creatures enter, if one or more of them entered from exile or was cast from exile, you draw a card. This ability triggers only once each turn.",
    setup_interceptors=extraordinary_journey_setup,
)

FARSIGHT_RITUAL = make_instant(
    name="Farsight Ritual",
    mana_cost="{2}{U}{U}",
    colors={Color.BLUE},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nLook at the top four cards of your library. If this spell was bargained, look at the top eight cards of your library instead. Put two of them into your hand and the rest on the bottom of your library in a random order.",
    resolve=farsight_ritual_resolve,
)

FREEZE_IN_PLACE = make_sorcery(
    name="Freeze in Place",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Tap target creature an opponent controls and put three stun counters on it. Scry 2. (If a permanent with a stun counter would become untapped, remove one from it instead.)",
    resolve=freeze_in_place_resolve,
    target_requirements=[target_creature(controller='opponent')],
)

GADWICKS_FIRST_DUEL = make_enchantment(
    name="Gadwick's First Duel",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\nI — Create a Cursed Role token attached to up to one target creature. (If you control another Role on it, put that one into the graveyard. Enchanted creature is 1/1.)\nII — Scry 2.\nIII — When you next cast an instant or sorcery spell with mana value 3 or less this turn, copy that spell. You may choose new targets for the copy.",
    subtypes={"Saga"},
    setup_interceptors=gadwicks_first_duel_setup,
)

GALVANIC_GIANT = make_creature(
    name="Galvanic Giant",
    power=3, toughness=3,
    mana_cost="{3}{U} // {5}{U}{U}",
    colors={Color.BLUE},
    subtypes={"//", "Giant", "Instant", "Wizard"},
    text="",
)

HORNED_LOCHWHALE = make_creature(
    name="Horned Loch-Whale",
    power=6, toughness=6,
    mana_cost="{4}{U}{U} // {1}{U}",
    colors={Color.BLUE},
    subtypes={"//", "Instant", "Whale"},
    text="",
)

ICE_OUT = make_instant(
    name="Ice Out",
    mana_cost="{1}{U}{U}",
    colors={Color.BLUE},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nThis spell costs {1} less to cast if it's bargained.\nCounter target spell.",
    resolve=ice_out_resolve,
    target_requirements=[target_spell()],
)

ICEWROUGHT_SENTRY = make_creature(
    name="Icewrought Sentry",
    power=2, toughness=3,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Elemental", "Soldier"},
    text="Vigilance\nWhenever this creature attacks, you may pay {1}{U}. When you do, tap target creature an opponent controls.\nWhenever you tap an untapped creature an opponent controls, this creature gets +2/+1 until end of turn.",
    setup_interceptors=icewrought_sentry_setup,
)

INGENIOUS_PRODIGY = make_creature(
    name="Ingenious Prodigy",
    power=0, toughness=1,
    mana_cost="{X}{U}",
    colors={Color.BLUE},
    subtypes={"Human", "Wizard"},
    text="Skulk (This creature can't be blocked by creatures with greater power.)\nThis creature enters with X +1/+1 counters on it.\nAt the beginning of your upkeep, if this creature has one or more +1/+1 counters on it, you may remove a +1/+1 counter from it. If you do, draw a card.",
    setup_interceptors=ingenious_prodigy_setup,
)

INTO_THE_FAE_COURT = make_sorcery(
    name="Into the Fae Court",
    mana_cost="{3}{U}{U}",
    colors={Color.BLUE},
    text="Draw three cards. Create a 1/1 blue Faerie creature token with flying and \"This token can block only creatures with flying.\"",
    resolve=into_the_fae_court_resolve,
)

JOHANNS_STOPGAP = make_sorcery(
    name="Johann's Stopgap",
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nThis spell costs {2} less to cast if it's bargained.\nReturn target nonland permanent to its owner's hand. Draw a card.",
    resolve=johanns_stopgap_resolve,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(types={
            CardType.CREATURE, CardType.ARTIFACT,
            CardType.ENCHANTMENT, CardType.PLANESWALKER,
        }),
        count=1, label="target nonland permanent",
    )],
)

LIVING_LECTERN = make_artifact_creature(
    name="Living Lectern",
    power=0, toughness=4,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Construct"},
    text="{1}, Sacrifice this creature: Draw a card. Create a Sorcerer Role token attached to up to one other target creature you control. Activate only as a sorcery. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1 and has \"Whenever this creature attacks, scry 1.\")",
    setup_interceptors=living_lectern_setup,
)

MERFOLK_CORALSMITH = make_creature(
    name="Merfolk Coralsmith",
    power=2, toughness=3,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Merfolk"},
    text="{1}: This creature gets +1/-1 until end of turn.\nWhen this creature dies, scry 2.",
    setup_interceptors=merfolk_coralsmith_setup
)

MISLEADING_MOTES = make_instant(
    name="Misleading Motes",
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    text="Target creature's owner puts it on their choice of the top or bottom of their library.",
    resolve=misleading_motes_resolve,
    target_requirements=[target_creature(count=1)],
)

MOCKING_SPRITE = make_creature(
    name="Mocking Sprite",
    power=2, toughness=1,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Rogue"},
    text="Flying\nInstant and sorcery spells you cast cost {1} less to cast.",
    setup_interceptors=mocking_sprite_setup
)

OBYRAS_ATTENDANTS = make_creature(
    name="Obyra's Attendants",
    power=3, toughness=4,
    mana_cost="{4}{U} // {1}{U}",
    colors={Color.BLUE},
    subtypes={"//", "Faerie", "Instant", "Wizard"},
    text="",
)

PICKLOCK_PRANKSTER = make_creature(
    name="Picklock Prankster",
    power=1, toughness=3,
    mana_cost="{1}{U} // {1}{U}",
    colors={Color.BLUE},
    subtypes={"//", "Faerie", "Instant", "Rogue"},
    text="",
)

QUICK_STUDY = make_instant(
    name="Quick Study",
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    text="Draw two cards.",
    resolve=_phase2b_make_draw_resolve(2, "Quick Study"),
)

SLEEPCURSED_FAERIE = make_creature(
    name="Sleep-Cursed Faerie",
    power=3, toughness=3,
    mana_cost="{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Wizard"},
    text="Flying, ward {2}\nThis creature enters tapped with three stun counters on it. (If it would become untapped, remove a stun counter from it instead.)\n{1}{U}: Untap this creature.",
    setup_interceptors=sleep_cursed_faerie_setup,
)

SLEIGHT_OF_HAND = make_sorcery(
    name="Sleight of Hand",
    mana_cost="{U}",
    colors={Color.BLUE},
    text="Look at the top two cards of your library. Put one of them into your hand and the other on the bottom of your library.",
    resolve=sleight_of_hand_resolve,
)

SNAREMASTER_SPRITE = make_creature(
    name="Snaremaster Sprite",
    power=1, toughness=1,
    mana_cost="{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Wizard"},
    text="Flying\nWhen this creature enters, you may pay {2}. When you do, tap target creature an opponent controls and put a stun counter on it. (If a permanent with a stun counter would become untapped, remove one from it instead.)",
    setup_interceptors=snaremaster_sprite_setup
)

SPELL_STUTTER = make_instant(
    name="Spell Stutter",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Counter target spell unless its controller pays {2} plus an additional {1} for each Faerie you control.",
)

SPLASHY_SPELLCASTER = make_creature(
    name="Splashy Spellcaster",
    power=2, toughness=4,
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    subtypes={"Elemental", "Wizard"},
    text="Whenever you cast an instant or sorcery spell, create a Sorcerer Role token attached to up to one other target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1 and has \"Whenever this creature attacks, scry 1.\")",
    setup_interceptors=splashy_spellcaster_setup
)

STORMKELD_PROWLER = make_creature(
    name="Stormkeld Prowler",
    power=2, toughness=1,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Human", "Rogue"},
    text="Whenever you cast a spell with mana value 5 or greater, put two +1/+1 counters on this creature.",
    setup_interceptors=stormkeld_prowler_setup
)

SUCCUMB_TO_THE_COLD = make_instant(
    name="Succumb to the Cold",
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    text="Tap one or two target creatures an opponent controls. Put a stun counter on each of them. (If a permanent with a stun counter would become untapped, remove one from it instead.)",
    resolve=succumb_to_the_cold_resolve,
    target_requirements=[TargetRequirement(
        filter=creature_filter(controller='opponent'),
        count=2, count_type='up_to',
        label="one or two target creatures an opponent controls",
    )],
)

TALIONS_MESSENGER = make_creature(
    name="Talion's Messenger",
    power=1, toughness=3,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Noble"},
    text="Flying\nWhenever you attack with one or more Faeries, draw a card, then discard a card. When you discard a card this way, put a +1/+1 counter on target Faerie you control.",
    setup_interceptors=talions_messenger_setup
)

TENACIOUS_TOMESEEKER = make_creature(
    name="Tenacious Tomeseeker",
    power=3, toughness=2,
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    subtypes={"Human", "Knight"},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nWhen this creature enters, if it was bargained, return target instant or sorcery card from your graveyard to your hand.",
    setup_interceptors=tenacious_tomeseeker_setup,
)

VANTRESS_TRANSMUTER = make_creature(
    name="Vantress Transmuter",
    power=3, toughness=4,
    mana_cost="{3}{U} // {1}{U}",
    colors={Color.BLUE},
    subtypes={"//", "Human", "Sorcery", "Wizard"},
    text="",
)

VIRTUE_OF_KNOWLEDGE = make_enchantment(
    name="Virtue of Knowledge",
    mana_cost="{4}{U}",
    colors={Color.BLUE},
    text="If a permanent entering causes a triggered ability of a permanent you control to trigger, that ability triggers an additional time.\n// Adventure — Vantress Visions {1}{U} (Instant)\nCopy target activated or triggered ability you control. You may choose new targets for the copy.",
    setup_interceptors=virtue_of_knowledge_setup,
)
VIRTUE_OF_KNOWLEDGE.setup_in_hand = make_adventure_setup(
    adventure_cost="{1}{U}",
    effect_fn=_virtue_of_knowledge_adventure,
    description="Adventure: Copy target activated/triggered ability you control",
)

WATER_WINGS = make_instant(
    name="Water Wings",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Until end of turn, target creature you control has base power and toughness 4/4 and gains flying and hexproof. (It can't be the target of spells or abilities your opponents control.)",
    resolve=water_wings_resolve,
    target_requirements=[target_creature(controller='you')],
)

ASHIOK_WICKED_MANIPULATOR = make_planeswalker(
    name="Ashiok, Wicked Manipulator",
    mana_cost="{3}{B}{B}",
    colors={Color.BLACK},
    loyalty=5,
    subtypes={"Ashiok"},
    supertypes={"Legendary"},
    text="If you would pay life while your library has at least that many cards in it, exile that many cards from the top of your library instead.\n+1: Look at the top two cards of your library. Exile one of them and put the other into your hand.\n−2: Create two 1/1 black Nightmare creature tokens with \"At the beginning of combat on your turn, if a card was put into exile this turn, put a +1/+1 counter on this token.\"\n−7: Target player exiles the top X cards of their library, where X is the total mana value of cards you own in exile.",
    setup_interceptors=ashiok_wicked_manipulator_setup,
)

ASHIOKS_REAPER = make_creature(
    name="Ashiok's Reaper",
    power=3, toughness=3,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Nightmare"},
    text="Whenever an enchantment you control is put into a graveyard from the battlefield, draw a card.",
    setup_interceptors=ashioks_reaper_setup
)

BACK_FOR_SECONDS = make_sorcery(
    name="Back for Seconds",
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nReturn up to two target creature cards from your graveyard to your hand. If this spell was bargained, you may put one of those cards with mana value 4 or less onto the battlefield instead of putting it into your hand.",
    resolve=back_for_seconds_resolve,
    target_requirements=[TargetRequirement(
        filter=card_in_graveyard_filter(
            types={CardType.CREATURE}, controller='you',
        ),
        count=2, count_type='up_to',
        label="up to two target creature cards from your graveyard",
    )],
)

BARROW_NAUGHTY = make_creature(
    name="Barrow Naughty",
    power=1, toughness=3,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Faerie"},
    text="Flying\nThis creature has lifelink as long as you control another Faerie.\n{2}{B}: This creature gets +1/+0 until end of turn.",
    setup_interceptors=barrow_naughty_setup,
)

BESEECH_THE_MIRROR = make_sorcery(
    name="Beseech the Mirror",
    mana_cost="{1}{B}{B}{B}",
    colors={Color.BLACK},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nSearch your library for a card, exile it face down, then shuffle. If this spell was bargained, you may cast the exiled card without paying its mana cost if that spell's mana value is 4 or less. Put the exiled card into your hand if it wasn't cast this way.",
    resolve=beseech_the_mirror_resolve,
)

CANDY_GRAPPLE = make_instant(
    name="Candy Grapple",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nTarget creature gets -3/-3 until end of turn. If this spell was bargained, that creature gets -5/-5 until end of turn instead.",
    resolve=candy_grapple_resolve,
    target_requirements=[target_creature(count=1)],
)

CONCEITED_WITCH = make_creature(
    name="Conceited Witch",
    power=2, toughness=3,
    mana_cost="{2}{B} // {B}",
    colors={Color.BLACK},
    subtypes={"//", "Human", "Sorcery", "Warlock"},
    text="",
)

DREAM_SPOILERS = make_creature(
    name="Dream Spoilers",
    power=2, toughness=2,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Faerie", "Warlock"},
    text="Flying\nWhenever you cast a spell during an opponent's turn, up to one target creature an opponent controls gets -1/-1 until end of turn.",
    setup_interceptors=dream_spoilers_setup
)

EGO_DRAIN = make_sorcery(
    name="Ego Drain",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="Target opponent reveals their hand. You choose a nonland card from it. That player discards that card. If you don't control a Faerie, exile a card from your hand.",
    resolve=ego_drain_resolve,
    target_requirements=[target_player(controller='opponent')],
)

THE_END = make_instant(
    name="The End",
    mana_cost="{2}{B}{B}",
    colors={Color.BLACK},
    text="This spell costs {2} less to cast if your life total is 5 or less.\nExile target creature or planeswalker. Search its controller's graveyard, hand, and library for any number of cards with the same name as that permanent and exile them. That player shuffles, then draws a card for each card exiled from their hand this way.",
    resolve=the_end_resolve,
    setup_interceptors=the_end_setup,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(types={CardType.CREATURE, CardType.PLANESWALKER}),
        count=1, label="target creature or planeswalker",
    )],
)

ERIETTES_WHISPER = make_sorcery(
    name="Eriette's Whisper",
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    text="Target opponent discards two cards. Create a Wicked Role token attached to up to one target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1. When this token is put into a graveyard, each opponent loses 1 life.)",
)

FAERIE_DREAMTHIEF = make_creature(
    name="Faerie Dreamthief",
    power=1, toughness=1,
    mana_cost="{B}",
    colors={Color.BLACK},
    subtypes={"Faerie", "Warlock"},
    text="Flying\nWhen this creature enters, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)\n{2}{B}, Exile this card from your graveyard: You draw a card and you lose 1 life.",
    setup_interceptors=faerie_dreamthief_setup
)

FAERIE_FENCING = make_instant(
    name="Faerie Fencing",
    mana_cost="{X}{B}",
    colors={Color.BLACK},
    text="Target creature gets -X/-X until end of turn. That creature gets an additional -3/-3 until end of turn if you controlled a Faerie as you cast this spell.",
    resolve=faerie_fencing_resolve,
    target_requirements=[target_creature(count=1)],
)

FEED_THE_CAULDRON = make_instant(
    name="Feed the Cauldron",
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    text="Destroy target creature with mana value 3 or less. If it's your turn, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")",
    resolve=feed_the_cauldron_resolve,
    target_requirements=[target_creature(mana_value_max=3)],
)

FELL_HORSEMAN = make_creature(
    name="Fell Horseman",
    power=3, toughness=3,
    mana_cost="{3}{B} // {1}{B}",
    colors={Color.BLACK},
    subtypes={"//", "Knight", "Sorcery", "Zombie"},
    text="",
)

GUMDROP_POISONER = make_creature(
    name="Gumdrop Poisoner",
    power=3, toughness=2,
    mana_cost="{2}{B} // {B}",
    colors={Color.BLACK},
    subtypes={"//", "Human", "Instant", "Warlock"},
    text="",
)

HIGH_FAE_NEGOTIATOR = make_creature(
    name="High Fae Negotiator",
    power=3, toughness=5,
    mana_cost="{3}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Faerie", "Warlock"},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nFlying\nWhen this creature enters, if it was bargained, each opponent loses 3 life and you gain 3 life.",
    setup_interceptors=high_fae_negotiator_setup
)

HOPELESS_NIGHTMARE = make_enchantment(
    name="Hopeless Nightmare",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="When this enchantment enters, each opponent discards a card and loses 2 life.\nWhen this enchantment is put into a graveyard from the battlefield, scry 2.\n{2}{B}: Sacrifice this enchantment.",
    setup_interceptors=hopeless_nightmare_setup
)

LICHKNIGHTS_CONQUEST = make_sorcery(
    name="Lich-Knights' Conquest",
    mana_cost="{4}{B}",
    colors={Color.BLACK},
    text="Sacrifice any number of artifacts, enchantments, and/or tokens. Return that many creature cards from your graveyard to the battlefield.",
)

LORD_SKITTER_SEWER_KING = make_creature(
    name="Lord Skitter, Sewer King",
    power=3, toughness=3,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Noble", "Rat"},
    supertypes={"Legendary"},
    text="Whenever another Rat you control enters, exile up to one target card from an opponent's graveyard.\nAt the beginning of combat on your turn, create a 1/1 black Rat creature token with \"This token can't block.\"",
    setup_interceptors=lord_skitter_sewer_king_setup
)

LORD_SKITTERS_BLESSING = make_enchantment(
    name="Lord Skitter's Blessing",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="When this enchantment enters, create a Wicked Role token attached to target creature you control. (Enchanted creature gets +1/+1. When this token is put into a graveyard, each opponent loses 1 life.)\nAt the beginning of your draw step, if you control an enchanted creature, you lose 1 life and you draw an additional card.",
    setup_interceptors=lord_skitters_blessing_setup,
)

LORD_SKITTERS_BUTCHER = make_creature(
    name="Lord Skitter's Butcher",
    power=2, toughness=3,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Peasant", "Rat"},
    text="When this creature enters, choose one —\n• Create a 1/1 black Rat creature token with \"This token can't block.\"\n• You may sacrifice another creature. If you do, scry 2, then draw a card.\n• Creatures you control gain menace until end of turn.",
    setup_interceptors=lord_skitters_butcher_setup
)

MINTSTROSITY = make_creature(
    name="Mintstrosity",
    power=3, toughness=1,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Horror"},
    text="When this creature dies, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")",
    setup_interceptors=mintstrosity_setup
)

NOT_DEAD_AFTER_ALL = make_instant(
    name="Not Dead After All",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="Until end of turn, target creature you control gains \"When this creature dies, return it to the battlefield tapped under its owner's control, then create a Wicked Role token attached to it.\" (Enchanted creature gets +1/+1. When this token is put into a graveyard, each opponent loses 1 life.)",
    resolve=not_dead_after_all_resolve,
    target_requirements=[target_creature(controller='you')],
)

def _rankles_prank_mode_discard(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Each player discards two cards."""
    return [
        Event(
            type=EventType.DISCARD,
            payload={'player': pid, 'amount': 2},
            source=spell_id, controller=caster_id,
        )
        for pid in state.players.keys()
    ]


def _rankles_prank_mode_life(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Each player loses 4 life."""
    return [
        Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': pid, 'amount': -4},
            source=spell_id, controller=caster_id,
        )
        for pid in state.players.keys()
    ]


# engine gap: "each player sacrifices two creatures of their choice" needs
# per-player sacrifice prompts; mode 2 left as a noop for now.
def _rankles_prank_mode_sac(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    return []


RANKLES_PRANK = make_sorcery(
    name="Rankle's Prank",
    mana_cost="{2}{B}{B}",
    colors={Color.BLACK},
    text="Choose one or more —\n• Each player discards two cards.\n• Each player loses 4 life.\n• Each player sacrifices two creatures of their choice.",
    resolve=make_modal_resolve(
        "Rankle's Prank",
        modes=[
            ("Each player discards two cards", _rankles_prank_mode_discard),
            ("Each player loses 4 life", _rankles_prank_mode_life),
            ("Each player sacrifices two creatures of their choice", _rankles_prank_mode_sac),
        ],
        min_modes=1, max_modes=3,
    ),
)

RAT_OUT = make_instant(
    name="Rat Out",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="Up to one target creature gets -1/-1 until end of turn. You create a 1/1 black Rat creature token with \"This token can't block.\"",
    resolve=rat_out_resolve,
    target_requirements=[TargetRequirement(
        filter=creature_filter(),
        count=1, count_type='up_to', optional=True,
        label="up to one target creature",
    )],
)

ROWANS_GRIM_SEARCH = make_instant(
    name="Rowan's Grim Search",
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nIf this spell was bargained, look at the top four cards of your library, then put up to two of them back on top of your library in any order and the rest into your graveyard.\nYou draw two cards and you lose 2 life.",
    resolve=rowans_grim_search_resolve,
)

SCREAM_PUFF = make_creature(
    name="Scream Puff",
    power=4, toughness=5,
    mana_cost="{4}{B}",
    colors={Color.BLACK},
    subtypes={"Horror"},
    text="Deathtouch\nWhenever this creature deals combat damage to a player, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")",
    setup_interceptors=scream_puff_setup
)

SHATTER_THE_OATH = make_sorcery(
    name="Shatter the Oath",
    mana_cost="{3}{B}{B}",
    colors={Color.BLACK},
    text="Destroy target creature or enchantment. Create a Wicked Role token attached to up to one target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1. When this token is put into a graveyard, each opponent loses 1 life.)",
)

SPECTER_OF_MORTALITY = make_creature(
    name="Specter of Mortality",
    power=3, toughness=3,
    mana_cost="{3}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Specter"},
    text="Flying\nWhen this creature enters, you may exile one or more creature cards from your graveyard. When you do, each other creature gets -X/-X until end of turn, where X is the number of cards exiled this way.",
    setup_interceptors=specter_of_mortality_setup,
)

SPITEFUL_HEXMAGE = make_creature(
    name="Spiteful Hexmage",
    power=3, toughness=2,
    mana_cost="{B}",
    colors={Color.BLACK},
    subtypes={"Human", "Warlock"},
    text="When this creature enters, create a Cursed Role token attached to target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature is 1/1.)",
    setup_interceptors=spiteful_hexmage_setup,
)

STINGBLADE_ASSASSIN = make_creature(
    name="Stingblade Assassin",
    power=3, toughness=1,
    mana_cost="{3}{B}",
    colors={Color.BLACK},
    subtypes={"Assassin", "Faerie"},
    text="Flash\nFlying\nWhen this creature enters, destroy target creature an opponent controls that was dealt damage this turn.",
    setup_interceptors=stingblade_assassin_setup,
)

SUGAR_RUSH = make_instant(
    name="Sugar Rush",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Target creature gets +3/+0 until end of turn.\nDraw a card.",
    resolve=sugar_rush_resolve,
    target_requirements=[target_creature(count=1)],
)

SWEETTOOTH_WITCH = make_creature(
    name="Sweettooth Witch",
    power=3, toughness=2,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Human", "Warlock"},
    text="When this creature enters, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\n{2}, Sacrifice a Food: Target player loses 2 life.",
    setup_interceptors=sweettooth_witch_setup
)

TAKEN_BY_NIGHTMARES = make_instant(
    name="Taken by Nightmares",
    mana_cost="{2}{B}{B}",
    colors={Color.BLACK},
    text="Exile target creature. If you control an enchantment, scry 2.",
    resolve=taken_by_nightmares_resolve,
    target_requirements=[target_creature(count=1)],
)

TANGLED_COLONY = make_creature(
    name="Tangled Colony",
    power=3, toughness=2,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Rat"},
    text="This creature can't block.\nWhen this creature dies, create X 1/1 black Rat creature tokens with \"This token can't block,\" where X is the amount of damage dealt to it this turn.",
    setup_interceptors=tangled_colony_setup
)

TWISTED_SEWERWITCH = make_creature(
    name="Twisted Sewer-Witch",
    power=3, toughness=4,
    mana_cost="{3}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Human", "Warlock"},
    text="When this creature enters, create a 1/1 black Rat creature token with \"This creature can't block.\" Then for each Rat you control, create a Wicked Role token attached to that Rat. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1. When this token is put into a graveyard, each opponent loses 1 life.)",
    setup_interceptors=twisted_sewer_witch_setup,
)

def _virtue_of_persistence_adventure(obj, state, targets):
    """Locthwain Scorn: -3/-3 EOT to target creature, you gain 2 life."""
    events: list[Event] = [
        Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': obj.controller, 'amount': 2},
            source=obj.id, controller=obj.controller,
        )
    ]
    if targets:
        t = targets[0]
        target_id = getattr(t, "id", None) or t
        events.insert(0, Event(
            type=EventType.PT_MODIFICATION,
            payload={
                'object_id': target_id,
                'power_mod': -3, 'toughness_mod': -3,
                'duration': 'end_of_turn',
            },
            source=obj.id, controller=obj.controller,
        ))
    return events


VIRTUE_OF_PERSISTENCE = make_enchantment(
    name="Virtue of Persistence",
    mana_cost="{5}{B}{B}",
    colors={Color.BLACK},
    text="At the beginning of your upkeep, put target creature card from a graveyard onto the battlefield under your control.\n// Adventure — Locthwain Scorn {1}{B}\nTarget creature gets -3/-3 until end of turn. You gain 2 life.",
    setup_interceptors=virtue_of_persistence_setup,
)
VIRTUE_OF_PERSISTENCE.setup_in_hand = make_adventure_setup(
    adventure_cost="{1}{B}",
    effect_fn=_virtue_of_persistence_adventure,
    description="Adventure: target creature -3/-3 EOT, gain 2 life",
    targets_required=1, target_kind="creature",
)
# Phase 5b: Adventure CardFace target_requirements (forward-compat). Today
# the Adventure half is cast as an activated ability that uses the
# ``targets_required``/``target_kind`` route above. When/if the engine
# routes Adventure halves through CAST_SPELL, the cast handler will read
# target_requirements from this face (see priority._handle_cast_spell_sync's
# ``_cast_face`` face-marker support).
VIRTUE_OF_PERSISTENCE.adventure = CardFace(
    name="Locthwain Scorn",
    mana_cost="{1}{B}",
    types={CardType.SORCERY},
    text="Target creature gets -3/-3 until end of turn. You gain 2 life.",
    target_requirements=[target_creature(count=1)],
)

VORACIOUS_VERMIN = make_creature(
    name="Voracious Vermin",
    power=2, toughness=1,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Rat"},
    text="When this creature enters, create a 1/1 black Rat creature token with \"This token can't block.\"\nWhenever another creature you control dies, put a +1/+1 counter on this creature.",
    setup_interceptors=voracious_vermin_setup
)

WAREHOUSE_TABBY = make_creature(
    name="Warehouse Tabby",
    power=1, toughness=1,
    mana_cost="{B}",
    colors={Color.BLACK},
    subtypes={"Cat"},
    text="Whenever an enchantment you control is put into a graveyard from the battlefield, create a 1/1 black Rat creature token with \"This token can't block.\"\n{1}{B}: This creature gains deathtouch until end of turn.",
    setup_interceptors=warehouse_tabby_setup
)

WICKED_VISITOR = make_creature(
    name="Wicked Visitor",
    power=2, toughness=2,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Nightmare"},
    text="Whenever an enchantment you control is put into a graveyard from the battlefield, each opponent loses 1 life.",
    setup_interceptors=wicked_visitor_setup
)

THE_WITCHS_VANITY = make_enchantment(
    name="The Witch's Vanity",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\nI — Destroy target creature an opponent controls with mana value 2 or less.\nII — Create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\nIII — Create a Wicked Role token attached to target creature you control.",
    subtypes={"Saga"},
    setup_interceptors=the_witchs_vanity_setup,
)

BELLIGERENT_OF_THE_BALL = make_creature(
    name="Belligerent of the Ball",
    power=3, toughness=3,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Ogre", "Warrior"},
    text="Celebration — At the beginning of combat on your turn, if two or more nonland permanents entered the battlefield under your control this turn, target creature you control gets +1/+0 and gains menace until end of turn. (It can't be blocked except by two or more creatures.)",
    setup_interceptors=belligerent_of_the_ball_setup,
)

BELLOWING_BRUISER = make_creature(
    name="Bellowing Bruiser",
    power=4, toughness=4,
    mana_cost="{4}{R} // {2}{R}",
    colors={Color.RED},
    subtypes={"//", "Ogre", "Sorcery"},
    text="",
)

BESPOKE_BATTLEGARB = make_artifact(
    name="Bespoke Battlegarb",
    mana_cost="{1}{R}",
    text="Equipped creature gets +2/+0.\nCelebration — At the beginning of combat on your turn, if two or more nonland permanents entered the battlefield under your control this turn, attach this Equipment to up to one target creature you control.\nEquip {2} ({2}: Attach to target creature you control. Equip only as a sorcery.)",
    subtypes={"Equipment"},
    setup_interceptors=bespoke_battlegarb_setup,
)

BOUNDARY_LANDS_RANGER = make_creature(
    name="Boundary Lands Ranger",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Human", "Ranger"},
    text="At the beginning of combat on your turn, if you control a creature with power 4 or greater, you may discard a card. If you do, draw a card.",
    setup_interceptors=boundary_lands_ranger_setup,
)

CHARMING_SCOUNDREL = make_creature(
    name="Charming Scoundrel",
    power=1, toughness=1,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Human", "Rogue"},
    text="Haste\nWhen this creature enters, choose one —\n• Discard a card, then draw a card.\n• Create a Treasure token.\n• Create a Wicked Role token attached to target creature you control.",
    setup_interceptors=charming_scoundrel_setup
)

CUT_IN = make_sorcery(
    name="Cut In",
    mana_cost="{3}{R}",
    colors={Color.RED},
    text="Cut In deals 4 damage to target creature.\nCreate a Young Hero Role token attached to up to one target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature has \"Whenever this creature attacks, if its toughness is 3 or less, put a +1/+1 counter on it.\")",
    resolve=cut_in_resolve,
    target_requirements=[
        target_creature(count=1),
        TargetRequirement(
            filter=creature_filter(controller='you'),
            count=1, count_type='up_to', optional=True,
            label="up to one target creature you control",
        ),
    ],
)

EDGEWALL_PACK = make_creature(
    name="Edgewall Pack",
    power=3, toughness=3,
    mana_cost="{3}{R}",
    colors={Color.RED},
    subtypes={"Dog"},
    text="Menace (This creature can't be blocked except by two or more creatures.)\nWhen this creature enters, create a 1/1 black Rat creature token with \"This token can't block.\"",
    setup_interceptors=edgewall_pack_setup
)

EMBERETH_VETERAN = make_creature(
    name="Embereth Veteran",
    power=2, toughness=1,
    mana_cost="{R}",
    colors={Color.RED},
    subtypes={"Human", "Knight"},
    text="{1}, Sacrifice this creature: Create a Young Hero Role token attached to another target creature. (If you control another Role on it, put that one into the graveyard. Enchanted creature has \"Whenever this creature attacks, if its toughness is 3 or less, put a +1/+1 counter on it.\")",
    setup_interceptors=embereth_veteran_setup,
)

FLICK_A_COIN = make_instant(
    name="Flick a Coin",
    mana_cost="{2}{R}",
    colors={Color.RED},
    text="Flick a Coin deals 1 damage to any target. You create a Treasure token. (It's an artifact with \"{T}, Sacrifice this token: Add one mana of any color.\")\nDraw a card.",
    resolve=flick_a_coin_resolve,
    target_requirements=[target_any(count=1)],
)

FOOD_FIGHT = make_enchantment(
    name="Food Fight",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Artifacts you control have \"{2}, Sacrifice this artifact: It deals damage to any target equal to 1 plus the number of permanents named Food Fight you control.\"",
    setup_interceptors=food_fight_setup,
)

FRANTIC_FIREBOLT = make_instant(
    name="Frantic Firebolt",
    mana_cost="{2}{R}",
    colors={Color.RED},
    text="Frantic Firebolt deals X damage to target creature, where X is 2 plus the number of cards in your graveyard that are instant cards, sorcery cards, and/or have an Adventure.",
    resolve=frantic_firebolt_resolve,
    target_requirements=[target_creature(count=1)],
)

GNAWING_CRESCENDO = make_instant(
    name="Gnawing Crescendo",
    mana_cost="{2}{R}",
    colors={Color.RED},
    text="Creatures you control get +2/+0 until end of turn. Whenever a nontoken creature you control dies this turn, create a 1/1 black Rat creature token with \"This token can't block.\"",
)

GODDRIC_CLOAKED_REVELER = make_creature(
    name="Goddric, Cloaked Reveler",
    power=3, toughness=3,
    mana_cost="{1}{R}{R}",
    colors={Color.RED},
    subtypes={"Human", "Noble"},
    supertypes={"Legendary"},
    text="Haste\nCelebration — As long as two or more nonland permanents entered the battlefield under your control this turn, Goddric is a Dragon with base power and toughness 4/4, flying, and \"{R}: Dragons you control get +1/+0 until end of turn.\" (It loses all other creature types.)",
    setup_interceptors=goddric_cloaked_reveler_setup,
)

GRABBY_GIANT = make_creature(
    name="Grabby Giant",
    power=4, toughness=3,
    mana_cost="{3}{R} // {1}{R}",
    colors={Color.RED},
    subtypes={"//", "Giant", "Instant"},
    text="",
)

GRAND_BALL_GUEST = make_creature(
    name="Grand Ball Guest",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Human", "Peasant"},
    text="Celebration — This creature gets +1/+1 and has trample as long as two or more nonland permanents entered the battlefield under your control this turn.",
)

HARRIED_SPEARGUARD = make_creature(
    name="Harried Spearguard",
    power=1, toughness=1,
    mana_cost="{R}",
    colors={Color.RED},
    subtypes={"Human", "Soldier"},
    text="Haste\nWhen this creature dies, create a 1/1 black Rat creature token with \"This token can't block.\"",
    setup_interceptors=harried_spearguard_setup
)

HEARTH_ELEMENTAL = make_creature(
    name="Hearth Elemental",
    power=4, toughness=5,
    mana_cost="{5}{R} // {1}{R}",
    colors={Color.RED},
    subtypes={"//", "Elemental", "Sorcery"},
    text="",
)

IMODANE_THE_PYROHAMMER = make_creature(
    name="Imodane, the Pyrohammer",
    power=4, toughness=4,
    mana_cost="{2}{R}{R}",
    colors={Color.RED},
    subtypes={"Human", "Knight"},
    supertypes={"Legendary"},
    text="Whenever an instant or sorcery spell you control that targets only a single creature deals damage to that creature, Imodane deals that much damage to each opponent.",
    setup_interceptors=imodane_the_pyrohammer_setup,
)

KINDLED_HEROISM = make_instant(
    name="Kindled Heroism",
    mana_cost="{R}",
    colors={Color.RED},
    text="Target creature gets +1/+0 and gains first strike until end of turn. Scry 1.",
    resolve=kindled_heroism_resolve,
    target_requirements=[target_creature(count=1)],
)

KORVOLD_AND_THE_NOBLE_THIEF = make_enchantment(
    name="Korvold and the Noble Thief",
    mana_cost="{3}{R}",
    colors={Color.RED},
    text="(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\nI, II — Create a Treasure token. (It's an artifact with \"{T}, Sacrifice this token: Add one mana of any color.\")\nIII — Exile the top three cards of target opponent's library. You may play those cards this turn.",
    subtypes={"Saga"},
    setup_interceptors=korvold_and_the_noble_thief_setup,
)

MERRY_BARDS = make_creature(
    name="Merry Bards",
    power=3, toughness=2,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Bard", "Human"},
    text="When this creature enters, you may pay {1}. When you do, create a Young Hero Role token attached to target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature has \"Whenever this creature attacks, if its toughness is 3 or less, put a +1/+1 counter on it.\")",
    setup_interceptors=merry_bards_setup,
)

MINECART_DAREDEVIL = make_creature(
    name="Minecart Daredevil",
    power=4, toughness=2,
    mana_cost="{2}{R} // {1}{R}",
    colors={Color.RED},
    subtypes={"//", "Dwarf", "Instant", "Knight"},
    text="",
)

MONSTROUS_RAGE = make_instant(
    name="Monstrous Rage",
    mana_cost="{R}",
    colors={Color.RED},
    text="Target creature gets +2/+0 until end of turn. Create a Monster Role token attached to it. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1 and has trample.)",
    resolve=monstrous_rage_resolve,
    target_requirements=[target_creature(count=1)],
)

RAGING_BATTLE_MOUSE = make_creature(
    name="Raging Battle Mouse",
    power=2, toughness=1,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Mouse"},
    text="The second spell you cast each turn costs {1} less to cast.\nCelebration — At the beginning of combat on your turn, if two or more nonland permanents entered the battlefield under your control this turn, target creature you control gets +1/+1 until end of turn.",
    setup_interceptors=raging_battle_mouse_setup,
)

RATCATCHER_TRAINEE = make_creature(
    name="Ratcatcher Trainee",
    power=2, toughness=1,
    mana_cost="{1}{R} // {2}{R}",
    colors={Color.RED},
    subtypes={"//", "Human", "Instant", "Peasant"},
    text="",
)

REALMSCORCHER_HELLKITE = make_creature(
    name="Realm-Scorcher Hellkite",
    power=4, toughness=6,
    mana_cost="{4}{R}{R}",
    colors={Color.RED},
    subtypes={"Dragon"},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nFlying, haste\nWhen this creature enters, if it was bargained, add four mana in any combination of colors.\n{1}{R}: This creature deals 1 damage to any target.",
    setup_interceptors=realmscorcher_hellkite_setup,
)

REDCAP_GUTTERDWELLER = make_creature(
    name="Redcap Gutter-Dweller",
    power=3, toughness=3,
    mana_cost="{2}{R}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Warrior"},
    text="Menace\nWhen this creature enters, create two 1/1 black Rat creature tokens with \"This token can't block.\"\nAt the beginning of your upkeep, you may sacrifice another creature. If you do, put a +1/+1 counter on this creature and exile the top card of your library. You may play that card this turn.",
    setup_interceptors=redcap_gutterdweller_setup
)

REDCAP_THIEF = make_creature(
    name="Redcap Thief",
    power=2, toughness=3,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Rogue"},
    text="When this creature enters, create a Treasure token. (It's an artifact with \"{T}, Sacrifice this token: Add one mana of any color.\")",
    setup_interceptors=redcap_thief_setup
)

ROTISSERIE_ELEMENTAL = make_creature(
    name="Rotisserie Elemental",
    power=1, toughness=1,
    mana_cost="{R}",
    colors={Color.RED},
    subtypes={"Elemental"},
    text="Menace\nWhenever this creature deals combat damage to a player, put a skewer counter on this creature. Then you may sacrifice it. If you do, exile the top X cards of your library, where X is the number of skewer counters on this creature. You may play those cards this turn.",
    setup_interceptors=rotisserie_elemental_setup,
)

SKEWER_SLINGER = make_creature(
    name="Skewer Slinger",
    power=1, toughness=3,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Dwarf", "Knight"},
    text="Reach\nWhenever this creature blocks or becomes blocked by a creature, this creature deals 1 damage to that creature.",
    setup_interceptors=skewer_slinger_setup,
)

SONG_OF_TOTENTANZ = make_sorcery(
    name="Song of Totentanz",
    mana_cost="{X}{R}",
    colors={Color.RED},
    text="Create X 1/1 black Rat creature tokens with \"This token can't block.\" Creatures you control gain haste until end of turn.",
    resolve=song_of_totentanz_resolve,
)

STONESPLITTER_BOLT = make_instant(
    name="Stonesplitter Bolt",
    mana_cost="{X}{R}",
    colors={Color.RED},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nStonesplitter Bolt deals X damage to target creature or planeswalker. If this spell was bargained, it deals twice X damage to that permanent instead.",
    resolve=stonesplitter_bolt_resolve,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(types={CardType.CREATURE, CardType.PLANESWALKER}),
        count=1, label="target creature or planeswalker",
    )],
)

TATTERED_RATTER = make_creature(
    name="Tattered Ratter",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Human", "Peasant"},
    text="Whenever a Rat you control becomes blocked, it gets +2/+0 until end of turn.",
    setup_interceptors=tattered_ratter_setup,
)

TORCH_THE_TOWER = make_instant(
    name="Torch the Tower",
    mana_cost="{R}",
    colors={Color.RED},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nTorch the Tower deals 2 damage to target creature or planeswalker. If this spell was bargained, instead it deals 3 damage to that permanent and you scry 1.\nIf a permanent dealt damage by Torch the Tower would die this turn, exile it instead.",
    resolve=torch_the_tower_resolve,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(types={CardType.CREATURE, CardType.PLANESWALKER}),
        count=1, label="target creature or planeswalker",
    )],
)

def twisted_fealty_resolve(targets: list, state: GameState) -> list[Event]:
    """Twisted Fealty (Phase 5b): targets[0][0] is the creature to threaten.
    Wicked Role token side is still an engine gap (Role tokens + attach).
    """
    from src.cards.interceptor_helpers import threaten_creature
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Twisted Fealty")
    if not targets or not targets[0]:
        return []
    tid, _ = normalize_target(targets[0][0], state)
    return threaten_creature(tid, caster_id, source_id=spell_id)


TWISTED_FEALTY = make_sorcery(
    name="Twisted Fealty",
    mana_cost="{2}{R}",
    colors={Color.RED},
    text="Gain control of target creature until end of turn. Untap that creature. It gains haste until end of turn.\nCreate a Wicked Role token attached to up to one target creature. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1. When this token is put into a graveyard, each opponent loses 1 life.)",
    resolve=twisted_fealty_resolve,
    target_requirements=[target_creature(count=1, controller='opponent')],
)

TWOHEADED_HUNTER = make_creature(
    name="Two-Headed Hunter",
    power=5, toughness=4,
    mana_cost="{4}{R} // {1}{R}",
    colors={Color.RED},
    subtypes={"//", "Giant", "Instant"},
    text="",
)

UNRULY_CATAPULT = make_artifact_creature(
    name="Unruly Catapult",
    power=0, toughness=4,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Construct"},
    text="Defender\n{T}: This creature deals 1 damage to each opponent.\nWhenever you cast an instant or sorcery spell, untap this creature.",
    setup_interceptors=unruly_catapult_setup
)

def _virtue_of_courage_adventure(obj, state, targets):
    """Embereth Blaze: 2 damage to any target."""
    if not targets:
        return []
    t = targets[0]
    target_id = getattr(t, "id", None) or t
    return [Event(
        type=EventType.DAMAGE,
        payload={'target': target_id, 'amount': 2, 'source': obj.id},
        source=obj.id, controller=obj.controller,
    )]


VIRTUE_OF_COURAGE = make_enchantment(
    name="Virtue of Courage",
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    text="Whenever a source you control deals noncombat damage to an opponent, you may exile that many cards from the top of your library. You may play those cards this turn.\n// Adventure — Embereth Blaze {1}{R} (Instant)\nEmbereth Blaze deals 2 damage to any target.",
    setup_interceptors=virtue_of_courage_setup,
)
VIRTUE_OF_COURAGE.setup_in_hand = make_adventure_setup(
    adventure_cost="{1}{R}",
    effect_fn=_virtue_of_courage_adventure,
    description="Adventure: deal 2 damage to any target",
    targets_required=1, target_kind="any",
)

WITCHS_MARK = make_sorcery(
    name="Witch's Mark",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="You may discard a card. If you do, draw two cards.\nCreate a Wicked Role token attached to up to one target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1. When this token is put into a graveyard, each opponent loses 1 life.)",
)

WITCHSTALKER_FRENZY = make_instant(
    name="Witchstalker Frenzy",
    mana_cost="{3}{R}",
    colors={Color.RED},
    text="This spell costs {1} less to cast for each creature that attacked this turn.\nWitchstalker Frenzy deals 5 damage to target creature.",
    resolve=witchstalker_frenzy_resolve,
    target_requirements=[target_creature(count=1)],
)

AGATHAS_CHAMPION = make_creature(
    name="Agatha's Champion",
    power=4, toughness=4,
    mana_cost="{4}{G}",
    colors={Color.GREEN},
    subtypes={"Human", "Knight"},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nTrample\nWhen this creature enters, if it was bargained, it fights up to one target creature you don't control. (Each deals damage equal to its power to the other.)",
    setup_interceptors=agathas_champion_setup,
)

BEANSTALK_WURM = make_creature(
    name="Beanstalk Wurm",
    power=5, toughness=4,
    mana_cost="{4}{G} // {1}{G}",
    colors={Color.GREEN},
    subtypes={"//", "Plant", "Sorcery", "Wurm"},
    text="",
)

BESTIAL_BLOODLINE = make_enchantment(
    name="Bestial Bloodline",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Enchant creature\nEnchanted creature gets +2/+2.\n{4}{G}: Return this card from your graveyard to your hand.",
    subtypes={"Aura"},
    setup_interceptors=bestial_bloodline_setup,
)

BLOSSOMING_TORTOISE = make_creature(
    name="Blossoming Tortoise",
    power=3, toughness=3,
    mana_cost="{2}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Turtle"},
    text="Whenever this creature enters or attacks, mill three cards, then return a land card from your graveyard to the battlefield tapped.\nActivated abilities of lands you control cost {1} less to activate.\nLand creatures you control get +1/+1.",
    setup_interceptors=blossoming_tortoise_setup
)

BRAMBLE_FAMILIAR = make_creature(
    name="Bramble Familiar",
    power=2, toughness=2,
    mana_cost="{1}{G} // {5}{G}{G}",
    colors={Color.GREEN},
    subtypes={"//", "Elemental", "Raccoon", "Sorcery"},
    text="",
)

BRAVE_THE_WILDS = make_sorcery(
    name="Brave the Wilds",
    mana_cost="{G}",
    colors={Color.GREEN},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nIf this spell was bargained, target land you control becomes a 3/3 Elemental creature with haste that's still a land.\nSearch your library for a basic land card, reveal it, put it into your hand, then shuffle.",
    resolve=brave_the_wilds_resolve,
)

COMMUNE_WITH_NATURE = make_sorcery(
    name="Commune with Nature",
    mana_cost="{G}",
    colors={Color.GREEN},
    text="Look at the top five cards of your library. You may reveal a creature card from among them and put it into your hand. Put the rest on the bottom of your library in any order.",
)

CURSE_OF_THE_WEREFOX = make_sorcery(
    name="Curse of the Werefox",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="Create a Monster Role token attached to target creature you control. When you do, that creature fights up to one target creature you don't control. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1 and has trample. Creatures that fight each deal damage equal to their power to the other.)",
)

ELVISH_ARCHIVIST = make_creature(
    name="Elvish Archivist",
    power=0, toughness=1,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Artificer", "Elf"},
    text="Whenever one or more artifacts you control enter, put two +1/+1 counters on this creature. This ability triggers only once each turn.\nWhenever one or more enchantments you control enter, draw a card. This ability triggers only once each turn.",
    setup_interceptors=elvish_archivist_setup
)

def feral_encounter_resolve(targets: list, state: GameState) -> list[Event]:
    """Look at top five, exile a creature card from among them, then put the
    rest on the bottom in random order. You may cast the exiled card this
    turn. (The "deal damage equal to power" rider is left as an engine gap;
    targeted-fight-equivalent + delayed combat trigger are still missing.)

    W7 wires the cast-from-exile permission for the rest of the turn.
    """
    caster_id, spell_id = _phase2b_caster_and_spell(state, "Feral Encounter")
    lib_zone = state.zones.get(f"library_{caster_id}")
    exile_zone = state.zones.get('exile')
    if not lib_zone or not exile_zone:
        return []
    spell_obj = state.objects.get(spell_id)
    if spell_obj is None:
        return []
    # Top five (top = last in our model). Walk top-down looking for the
    # first creature card; exile it. The rest stay in their (already-random)
    # library order.
    top_five = list(lib_zone.objects[-5:])
    chosen_id: str | None = None
    for cid in reversed(top_five):
        cand = state.objects.get(cid)
        if cand is None:
            continue
        if CardType.CREATURE in cand.characteristics.types:
            chosen_id = cid
            break
    if chosen_id is None:
        return []
    try:
        lib_zone.objects.remove(chosen_id)
    except ValueError:
        return []
    exile_zone.objects.append(chosen_id)
    obj = state.objects[chosen_id]
    obj.zone = ZoneType.EXILE
    obj.entered_zone_at = state.timestamp
    ints = make_castable_from_exile(
        spell_obj, target_card_id=chosen_id, duration='end_of_turn',
    )
    for it in ints:
        state.interceptors[it.id] = it
    return []


FERAL_ENCOUNTER = make_sorcery(
    name="Feral Encounter",
    mana_cost="{G}{G}",
    colors={Color.GREEN},
    text="Look at the top five cards of your library. You may exile a creature card from among them. Put the rest on the bottom of your library in a random order. You may cast the exiled card this turn. At the beginning of the next combat phase this turn, target creature you control deals damage equal to its power to up to one target creature you don't control.",
    resolve=feral_encounter_resolve,
)

FEROCIOUS_WEREFOX = make_creature(
    name="Ferocious Werefox",
    power=4, toughness=3,
    mana_cost="{3}{G} // {1}{G}",
    colors={Color.GREEN},
    subtypes={"//", "Elf", "Fox", "Instant", "Warrior"},
    text="",
)

GRACEFUL_TAKEDOWN = make_sorcery(
    name="Graceful Takedown",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Any number of target enchanted creatures you control and up to one other target creature you control each deal damage equal to their power to target creature you don't control.",
)

GRUFF_TRIPLETS = make_creature(
    name="Gruff Triplets",
    power=3, toughness=3,
    mana_cost="{3}{G}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Satyr", "Warrior"},
    text="Trample\nWhen this creature enters, if it isn't a token, create two tokens that are copies of it.\nWhen this creature dies, put a number of +1/+1 counters equal to its power on each creature you control named Gruff Triplets.",
    setup_interceptors=gruff_triplets_setup
)

HAMLET_GLUTTON = make_creature(
    name="Hamlet Glutton",
    power=6, toughness=6,
    mana_cost="{5}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Giant"},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nThis spell costs {2} less to cast if it's bargained.\nTrample\nWhen this creature enters, you gain 3 life.",
    setup_interceptors=hamlet_glutton_setup
)

HOLLOW_SCAVENGER = make_creature(
    name="Hollow Scavenger",
    power=3, toughness=2,
    mana_cost="{2}{G} // {G}",
    colors={Color.GREEN},
    subtypes={"//", "Sorcery", "Wolf"},
    text="",
)

HOWLING_GALEFANG = make_creature(
    name="Howling Galefang",
    power=4, toughness=4,
    mana_cost="{2}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Beast"},
    text="Vigilance\nThis creature has haste as long as you own a card in exile that has an Adventure.",
    setup_interceptors=howling_galefang_setup,
)

THE_HUNTSMANS_REDEMPTION = make_enchantment(
    name="The Huntsman's Redemption",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\nI — Create a 3/3 green Beast creature token.\nII — You may sacrifice a creature. If you do, search your library for a creature or basic land card, reveal it, put it into your hand, then shuffle.\nIII — Up to two target creatures each get +2/+2 and gain trample until end of turn.",
    subtypes={"Saga"},
    setup_interceptors=the_huntsmans_redemption_setup,
)

LEAPING_AMBUSH = make_instant(
    name="Leaping Ambush",
    mana_cost="{G}",
    colors={Color.GREEN},
    text="Target creature gets +1/+3 and gains reach until end of turn. Untap it.",
    resolve=leaping_ambush_resolve,
    target_requirements=[target_creature(count=1)],
)

NIGHT_OF_THE_SWEETS_REVENGE = make_enchantment(
    name="Night of the Sweets' Revenge",
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    text="When this enchantment enters, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\nFoods you control have \"{T}: Add {G}.\"\n{5}{G}{G}, Sacrifice this enchantment: Creatures you control get +X/+X until end of turn, where X is the number of Foods you control. Activate only as a sorcery.",
    setup_interceptors=night_of_sweets_revenge_setup
)

REDTOOTH_GENEALOGIST = make_creature(
    name="Redtooth Genealogist",
    power=2, toughness=3,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Advisor", "Elf"},
    text="When this creature enters, create a Royal Role token attached to another target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1 and has ward {1}.)",
    setup_interceptors=redtooth_genealogist_setup
)

REDTOOTH_VANGUARD = make_creature(
    name="Redtooth Vanguard",
    power=3, toughness=1,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Elf", "Warrior"},
    text="Trample\nWhenever an enchantment you control enters, you may pay {2}. If you do, return this card from your graveyard to your hand.",
    setup_interceptors=redtooth_vanguard_setup,
)
REDTOOTH_VANGUARD.setup_in_graveyard = redtooth_vanguard_gy_setup

def _return_wilds_mode_search(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Search library for basic land, put it onto the battlefield tapped."""
    return [Event(
        type=EventType.SEARCH_LIBRARY,
        payload={
            'player': caster_id,
            'card_filter': 'basic_land',
            'destination': 'battlefield',
            'tapped': True,
        },
        source=spell_id, controller=caster_id,
    )]


def _return_wilds_mode_human(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Create a 1/1 white Human creature token."""
    return [Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Human Token',
            'controller': caster_id, 'owner': caster_id,
            'to_zone_type': ZoneType.BATTLEFIELD,
            'power': 1, 'toughness': 1,
            'types': {CardType.CREATURE},
            'subtypes': {'Human'},
            'colors': {Color.WHITE},
            'is_token': True,
        },
        source=spell_id, controller=caster_id,
    )]


def _return_wilds_mode_food(state: GameState, caster_id: str, spell_id: str) -> list[Event]:
    """Create a Food token."""
    return [Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Food',
            'controller': caster_id, 'owner': caster_id,
            'to_zone_type': ZoneType.BATTLEFIELD,
            'types': {CardType.ARTIFACT},
            'subtypes': {'Food'},
            'colors': set(),
            'is_token': True,
        },
        source=spell_id, controller=caster_id,
    )]


RETURN_FROM_THE_WILDS = make_sorcery(
    name="Return from the Wilds",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="Choose two —\n• Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.\n• Create a 1/1 white Human creature token.\n• Create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")",
    resolve=make_modal_resolve(
        "Return from the Wilds",
        modes=[
            ("Search your library for a basic land", _return_wilds_mode_search),
            ("Create a 1/1 white Human creature token", _return_wilds_mode_human),
            ("Create a Food token", _return_wilds_mode_food),
        ],
        min_modes=2, max_modes=2,
    ),
)

ROOTRIDER_FAUN = make_creature(
    name="Rootrider Faun",
    power=1, toughness=3,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Satyr", "Scout"},
    text="{T}: Add {G}.\n{1}, {T}: Add one mana of any color.",
)

ROYAL_TREATMENT = make_instant(
    name="Royal Treatment",
    mana_cost="{G}",
    colors={Color.GREEN},
    text="Target creature you control gains hexproof until end of turn. Create a Royal Role token attached to that creature. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1 and has ward {1}.)",
    resolve=royal_treatment_resolve,
    target_requirements=[target_creature(controller='you')],
)

SENTINEL_OF_LOST_LORE = make_creature(
    name="Sentinel of Lost Lore",
    power=3, toughness=4,
    mana_cost="{1}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Elf", "Knight"},
    text="When this creature enters, choose one or more —\n• Return target card you own in exile that has an Adventure to your hand.\n• Put target card you don't own in exile that has an Adventure on the bottom of its owner's library.\n• Exile target player's graveyard.",
    setup_interceptors=sentinel_of_lost_lore_setup,
)

SKYBEAST_TRACKER = make_creature(
    name="Skybeast Tracker",
    power=2, toughness=4,
    mana_cost="{3}{G}",
    colors={Color.GREEN},
    subtypes={"Archer", "Giant"},
    text="Reach\nWhenever you cast a spell with mana value 5 or greater, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")",
    setup_interceptors=skybeast_tracker_setup
)

SPIDER_FOOD = make_sorcery(
    name="Spider Food",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="Destroy up to one target artifact, enchantment, or creature with flying. Create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")",
)

STORMKELD_VANGUARD = make_creature(
    name="Stormkeld Vanguard",
    power=6, toughness=7,
    mana_cost="{4}{G}{G} // {1}{G}",
    colors={Color.GREEN},
    subtypes={"//", "Giant", "Sorcery", "Warrior"},
    text="",
)

TANGLESPAN_LOOKOUT = make_creature(
    name="Tanglespan Lookout",
    power=2, toughness=3,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Satyr"},
    text="Whenever an Aura you control enters, draw a card.",
    setup_interceptors=tanglespan_lookout_setup
)

TERRITORIAL_WITCHSTALKER = make_creature(
    name="Territorial Witchstalker",
    power=2, toughness=3,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Wolf"},
    text="Defender\nAt the beginning of combat on your turn, if you control a creature with power 4 or greater, this creature gets +1/+0 until end of turn and can attack this turn as though it didn't have defender.",
    setup_interceptors=territorial_witchstalker_setup,
)

THUNDEROUS_DEBUT = make_sorcery(
    name="Thunderous Debut",
    mana_cost="{6}{G}{G}",
    colors={Color.GREEN},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nLook at the top twenty cards of your library. You may reveal up to two creature cards from among them. If this spell was bargained, put the revealed cards onto the battlefield. Otherwise, put the revealed cards into your hand. Then shuffle.",
    resolve=thunderous_debut_resolve,
)

TITANIC_GROWTH = make_instant(
    name="Titanic Growth",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="Target creature gets +4/+4 until end of turn.",
    resolve=titanic_growth_resolve,
    target_requirements=[target_creature(count=1)],
)

TOADSTOOL_ADMIRER = make_creature(
    name="Toadstool Admirer",
    power=1, toughness=1,
    mana_cost="{G}",
    colors={Color.GREEN},
    subtypes={"Ouphe"},
    text="Ward {2} (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {2}.)\n{3}{G}: Put a +1/+1 counter on this creature.",
    setup_interceptors=toadstool_admirer_setup,
)

TOUGH_COOKIE = make_artifact_creature(
    name="Tough Cookie",
    power=2, toughness=2,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Food", "Golem"},
    text="When this creature enters, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\n{2}{G}: Until end of turn, target noncreature artifact you control becomes a 4/4 artifact creature.\n{2}, {T}, Sacrifice this creature: You gain 3 life.",
    setup_interceptors=tough_cookie_setup
)

TROUBLEMAKER_OUPHE = make_creature(
    name="Troublemaker Ouphe",
    power=2, toughness=2,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Ouphe"},
    text="Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nWhen this creature enters, if it was bargained, exile target artifact or enchantment an opponent controls.",
    setup_interceptors=troublemaker_ouphe_setup,
)

UP_THE_BEANSTALK = make_enchantment(
    name="Up the Beanstalk",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="When this enchantment enters and whenever you cast a spell with mana value 5 or greater, draw a card.",
    setup_interceptors=up_the_beanstalk_setup
)

VERDANT_OUTRIDER = make_creature(
    name="Verdant Outrider",
    power=4, toughness=2,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Human", "Knight"},
    text="{1}{G}: This creature can't be blocked by creatures with power 2 or less this turn.",
    setup_interceptors=verdant_outrider_setup,
)

def _virtue_of_strength_adventure(obj, state, targets):
    """Garenbrig Growth: return target creature or land card from gy to hand."""
    if not targets:
        return []
    t = targets[0]
    target_id = getattr(t, "id", None) or t
    target = state.objects.get(target_id)
    if not target:
        return []
    return [Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': target_id,
            'from_zone_type': ZoneType.GRAVEYARD,
            'from_zone': f'graveyard_{target.owner}',
            'to_zone_type': ZoneType.HAND,
            'to_zone': f'hand_{target.owner}',
        },
        source=obj.id, controller=obj.controller,
    )]


VIRTUE_OF_STRENGTH = make_enchantment(
    name="Virtue of Strength",
    mana_cost="{5}{G}{G}",
    colors={Color.GREEN},
    text="If you tap a basic land for mana, it produces three times as much of that mana instead.\n// Adventure — Garenbrig Growth {G} (Sorcery)\nReturn target creature or land card from your graveyard to your hand.",
    setup_interceptors=virtue_of_strength_setup,
)
VIRTUE_OF_STRENGTH.setup_in_hand = make_adventure_setup(
    adventure_cost="{G}",
    effect_fn=_virtue_of_strength_adventure,
    description="Adventure: return target creature/land card from gy to hand",
    targets_required=1, target_kind="creature_or_land_in_graveyard",
)

WELCOME_TO_SWEETTOOTH = make_enchantment(
    name="Welcome to Sweettooth",
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    text="(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\nI — Create a 1/1 white Human creature token.\nII — Create a Food token.\nIII — Put X +1/+1 counters on target creature you control, where X is one plus the number of Foods you control.",
    subtypes={"Saga"},
    setup_interceptors=welcome_to_sweettooth_setup,
)

AGATHA_OF_THE_VILE_CAULDRON = make_creature(
    name="Agatha of the Vile Cauldron",
    power=1, toughness=1,
    mana_cost="{R}{G}",
    colors={Color.GREEN, Color.RED},
    subtypes={"Human", "Warlock"},
    supertypes={"Legendary"},
    text="Activated abilities of creatures you control cost {X} less to activate, where X is Agatha's power. This effect can't reduce the mana in that cost to less than one mana.\n{4}{R}{G}: Other creatures you control get +1/+1 and gain trample and haste until end of turn.",
    setup_interceptors=agatha_of_the_vile_cauldron_setup,
)

THE_APPRENTICES_FOLLY = make_enchantment(
    name="The Apprentice's Folly",
    mana_cost="{2}{U}{R}",
    colors={Color.RED, Color.BLUE},
    text="(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)\nI, II — Choose target nontoken creature you control that doesn't have the same name as a token you control. Create a token that's a copy of it, except it isn't legendary, is a Reflection in addition to its other types, and has haste.\nIII — Sacrifice all Reflections you control.",
    subtypes={"Saga"},
    setup_interceptors=the_apprentices_folly_setup,
)

ASH_PARTY_CRASHER = make_creature(
    name="Ash, Party Crasher",
    power=2, toughness=2,
    mana_cost="{R}{W}",
    colors={Color.RED, Color.WHITE},
    subtypes={"Human", "Peasant"},
    supertypes={"Legendary"},
    text="Haste\nCelebration — Whenever Ash attacks, if two or more nonland permanents entered the battlefield under your control this turn, put a +1/+1 counter on Ash.",
    setup_interceptors=ash_party_crasher_setup
)

ERIETTE_OF_THE_CHARMED_APPLE = make_creature(
    name="Eriette of the Charmed Apple",
    power=2, toughness=4,
    mana_cost="{1}{W}{B}",
    colors={Color.BLACK, Color.WHITE},
    subtypes={"Human", "Warlock"},
    supertypes={"Legendary"},
    text="Each creature that's enchanted by an Aura you control can't attack you or planeswalkers you control.\nAt the beginning of your end step, each opponent loses X life and you gain X life, where X is the number of Auras you control.",
    setup_interceptors=eriette_of_the_charmed_apple_setup
)

FAUNSBANE_TROLL = make_creature(
    name="Faunsbane Troll",
    power=4, toughness=4,
    mana_cost="{2}{B}{G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Troll"},
    text="When this creature enters, create a Monster Role token attached to it. (Enchanted creature gets +1/+1 and has trample.)\n{1}, Sacrifice an Aura attached to this creature: This creature fights target creature you don't control. If that creature would die this turn, exile it instead. Activate only as a sorcery.",
    setup_interceptors=faunsbane_troll_setup
)

THE_GOOSE_MOTHER = make_creature(
    name="The Goose Mother",
    power=2, toughness=2,
    mana_cost="{X}{G}{U}",
    colors={Color.GREEN, Color.BLUE},
    subtypes={"Bird", "Hydra"},
    supertypes={"Legendary"},
    text="Flying\nThe Goose Mother enters with X +1/+1 counters on it.\nWhen The Goose Mother enters, create half X Food tokens, rounded up.\nWhenever The Goose Mother attacks, you may sacrifice a Food. If you do, draw a card.",
    setup_interceptors=the_goose_mother_setup
)

GRETA_SWEETTOOTH_SCOURGE = make_creature(
    name="Greta, Sweettooth Scourge",
    power=3, toughness=3,
    mana_cost="{1}{B}{G}",
    colors={Color.BLACK, Color.GREEN},
    subtypes={"Human", "Warrior"},
    supertypes={"Legendary"},
    text="When Greta enters, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\n{G}, Sacrifice a Food: Put a +1/+1 counter on target creature. Activate only as a sorcery.\n{1}{B}, Sacrifice a Food: You draw a card and you lose 1 life.",
    setup_interceptors=greta_sweettooth_scourge_setup
)

HYLDA_OF_THE_ICY_CROWN = make_creature(
    name="Hylda of the Icy Crown",
    power=3, toughness=4,
    mana_cost="{2}{W}{U}",
    colors={Color.BLUE, Color.WHITE},
    subtypes={"Human", "Warlock"},
    supertypes={"Legendary"},
    text="Whenever you tap an untapped creature an opponent controls, you may pay {1}. When you do, choose one —\n• Create a 4/4 white and blue Elemental creature token.\n• Put a +1/+1 counter on each creature you control.\n• Scry 2, then draw a card.",
    setup_interceptors=hylda_of_the_icy_crown_setup
)

JOHANN_APPRENTICE_SORCERER = make_creature(
    name="Johann, Apprentice Sorcerer",
    power=2, toughness=5,
    mana_cost="{2}{U}{R}",
    colors={Color.RED, Color.BLUE},
    subtypes={"Human", "Sorcerer", "Wizard"},
    supertypes={"Legendary"},
    text="You may look at the top card of your library any time.\nOnce each turn, you may cast an instant or sorcery spell from the top of your library. (You still pay its costs. Timing rules still apply.)",
    setup_interceptors=johann_apprentice_sorcerer_setup,
)

LIKENESS_LOOTER = make_creature(
    name="Likeness Looter",
    power=1, toughness=1,
    mana_cost="{U}{B}",
    colors={Color.BLACK, Color.BLUE},
    subtypes={"Faerie", "Shapeshifter"},
    text="Flying\n{T}: Draw a card, then discard a card.\n{X}: This creature becomes a copy of target creature card in your graveyard with mana value X, except it has flying and this ability. Activate only as a sorcery.",
    setup_interceptors=likeness_looter_setup,
)

NEVA_STALKED_BY_NIGHTMARES = make_creature(
    name="Neva, Stalked by Nightmares",
    power=2, toughness=2,
    mana_cost="{2}{W}{B}",
    colors={Color.BLACK, Color.WHITE},
    subtypes={"Human", "Noble"},
    supertypes={"Legendary"},
    text="Menace\nWhen Neva enters, return target creature or enchantment card from your graveyard to your hand.\nWhenever an enchantment you control is put into a graveyard from the battlefield, put a +1/+1 counter on Neva, then scry 1.",
    setup_interceptors=neva_stalked_by_nightmares_setup
)

OBYRA_DREAMING_DUELIST = make_creature(
    name="Obyra, Dreaming Duelist",
    power=2, toughness=2,
    mana_cost="{U}{B}",
    colors={Color.BLACK, Color.BLUE},
    subtypes={"Faerie", "Warrior"},
    supertypes={"Legendary"},
    text="Flash\nFlying\nWhenever another Faerie you control enters, each opponent loses 1 life.",
    setup_interceptors=obyra_dreaming_duelist_setup
)

ROWAN_SCION_OF_WAR = make_creature(
    name="Rowan, Scion of War",
    power=4, toughness=2,
    mana_cost="{1}{B}{R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Human", "Wizard"},
    supertypes={"Legendary"},
    text="Menace\n{T}: Spells you cast this turn that are black and/or red cost {X} less to cast, where X is the amount of life you lost this turn. Activate only as a sorcery.",
)

RUBY_DARING_TRACKER = make_creature(
    name="Ruby, Daring Tracker",
    power=1, toughness=2,
    mana_cost="{R}{G}",
    colors={Color.GREEN, Color.RED},
    subtypes={"Human", "Scout"},
    supertypes={"Legendary"},
    text="Haste (This creature can attack and {T} as soon as it comes under your control.)\nWhenever Ruby attacks while you control a creature with power 4 or greater, Ruby gets +2/+2 until end of turn.\n{T}: Add {R} or {G}.",
    setup_interceptors=ruby_daring_tracker_setup
)

SHARAE_OF_NUMBING_DEPTHS = make_creature(
    name="Sharae of Numbing Depths",
    power=2, toughness=3,
    mana_cost="{2}{W}{U}",
    colors={Color.BLUE, Color.WHITE},
    subtypes={"Merfolk", "Wizard"},
    supertypes={"Legendary"},
    text="When Sharae enters, tap target creature an opponent controls and put a stun counter on it. (If a permanent with a stun counter would become untapped, remove one from it instead.)\nWhenever you tap one or more untapped creatures your opponents control, draw a card. This ability triggers only once each turn.",
    setup_interceptors=sharae_of_numbing_depths_setup
)

SYR_ARMONT_THE_REDEEMER = make_creature(
    name="Syr Armont, the Redeemer",
    power=4, toughness=4,
    mana_cost="{3}{G}{W}",
    colors={Color.GREEN, Color.WHITE},
    subtypes={"Human", "Knight"},
    supertypes={"Legendary"},
    text="When Syr Armont enters, create a Monster Role token attached to another target creature you control. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1 and has trample.)\nEnchanted creatures you control get +1/+1.",
    setup_interceptors=syr_armont_the_redeemer_setup
)

TALION_THE_KINDLY_LORD = make_creature(
    name="Talion, the Kindly Lord",
    power=3, toughness=4,
    mana_cost="{2}{U}{B}",
    colors={Color.BLACK, Color.BLUE},
    subtypes={"Faerie", "Noble"},
    supertypes={"Legendary"},
    text="Flying\nAs Talion enters, choose a number between 1 and 10.\nWhenever an opponent casts a spell with mana value, power, or toughness equal to the chosen number, that player loses 2 life and you draw a card.",
    setup_interceptors=talion_the_kindly_lord_setup
)

TOTENTANZ_SWARM_PIPER = make_creature(
    name="Totentanz, Swarm Piper",
    power=2, toughness=3,
    mana_cost="{1}{B}{R}",
    colors={Color.BLACK, Color.RED},
    subtypes={"Bard", "Human", "Warlock"},
    supertypes={"Legendary"},
    text="Whenever Totentanz or another nontoken creature you control dies, create a 1/1 black Rat creature token with \"This token can't block.\"\n{1}{B}: Target attacking Rat you control gains deathtouch until end of turn.",
    setup_interceptors=totentanz_swarm_piper_setup
)

TROYAN_GUTSY_EXPLORER = make_creature(
    name="Troyan, Gutsy Explorer",
    power=1, toughness=3,
    mana_cost="{1}{G}{U}",
    colors={Color.GREEN, Color.BLUE},
    subtypes={"Scout", "Vedalken"},
    supertypes={"Legendary"},
    text="{T}: Add {G}{U}. Spend this mana only to cast spells with mana value 5 or greater or spells with {X} in their mana costs.\n{U}, {T}: Draw a card, then discard a card.",
    setup_interceptors=troyan_gutsy_explorer_setup,
)

WILL_SCION_OF_PEACE = make_creature(
    name="Will, Scion of Peace",
    power=2, toughness=4,
    mana_cost="{1}{W}{U}",
    colors={Color.BLUE, Color.WHITE},
    subtypes={"Human", "Wizard"},
    supertypes={"Legendary"},
    text="Vigilance\n{T}: Spells you cast this turn that are white and/or blue cost {X} less to cast, where X is the amount of life you gained this turn. Activate only as a sorcery.",
)

YENNA_REDTOOTH_REGENT = make_creature(
    name="Yenna, Redtooth Regent",
    power=4, toughness=4,
    mana_cost="{2}{G}{W}",
    colors={Color.GREEN, Color.WHITE},
    subtypes={"Elf", "Noble"},
    supertypes={"Legendary"},
    text="{2}, {T}: Choose target enchantment you control that doesn't have the same name as another permanent you control. Create a token that's a copy of it, except it isn't legendary. If the token is an Aura, untap Yenna, then scry 2. Activate only as a sorcery.",
    setup_interceptors=yenna_redtooth_regent_setup,
)

BELUNA_GRANDSQUALL = make_creature(
    name="Beluna Grandsquall",
    power=4, toughness=4,
    mana_cost="{G}{U}{R} // {2}{G}{U}{R}",
    colors={Color.GREEN, Color.RED, Color.BLUE},
    subtypes={"//", "Giant", "Instant", "Noble"},
    supertypes={"Legendary"},
    text="",
)

CALLOUS_SELLSWORD = make_creature(
    name="Callous Sell-Sword",
    power=2, toughness=2,
    mana_cost="{1}{B} // {R}",
    colors={Color.BLACK},
    subtypes={"//", "Human", "Soldier", "Sorcery"},
    text="",
)

CRUEL_SOMNOPHAGE = make_creature(
    name="Cruel Somnophage",
    power=0, toughness=0,
    mana_cost="{1}{B} // {1}{U}",
    colors={Color.BLACK},
    subtypes={"//", "Nightmare", "Sorcery"},
    text="",
)

DECADENT_DRAGON = make_creature(
    name="Decadent Dragon",
    power=4, toughness=4,
    mana_cost="{2}{R}{R} // {2}{B}",
    colors={Color.RED},
    subtypes={"//", "Dragon", "Instant"},
    text="",
)

DEVOURING_SUGARMAW = make_creature(
    name="Devouring Sugarmaw",
    power=6, toughness=6,
    mana_cost="{2}{B}{B} // {1}{W}",
    colors={Color.BLACK},
    subtypes={"//", "Horror", "Instant"},
    text="",
)

ELUSIVE_OTTER = make_creature(
    name="Elusive Otter",
    power=1, toughness=1,
    mana_cost="{U} // {X}{G}",
    colors={Color.BLUE},
    subtypes={"//", "Otter", "Sorcery"},
    text="",
)

FROLICKING_FAMILIAR = make_creature(
    name="Frolicking Familiar",
    power=2, toughness=2,
    mana_cost="{2}{U} // {R}",
    colors={Color.BLUE},
    subtypes={"//", "Instant", "Otter", "Wizard"},
    text="",
)

GINGERBREAD_HUNTER = make_creature(
    name="Gingerbread Hunter",
    power=5, toughness=5,
    mana_cost="{4}{G} // {2}{B}",
    colors={Color.GREEN},
    subtypes={"//", "Giant", "Instant"},
    text="",
)

HEARTFLAME_DUELIST = make_creature(
    name="Heartflame Duelist",
    power=3, toughness=1,
    mana_cost="{1}{W} // {2}{R}",
    colors={Color.WHITE},
    subtypes={"//", "Human", "Instant", "Knight"},
    text="",
)

IMODANES_RECRUITER = make_creature(
    name="Imodane's Recruiter",
    power=2, toughness=2,
    mana_cost="{2}{R} // {4}{W}",
    colors={Color.RED},
    subtypes={"//", "Human", "Knight", "Sorcery"},
    text="",
)

KELLAN_THE_FAEBLOODED = make_creature(
    name="Kellan, the Fae-Blooded",
    power=2, toughness=2,
    mana_cost="{2}{R} // {1}{W}",
    colors={Color.RED},
    subtypes={"//", "Faerie", "Human", "Sorcery"},
    supertypes={"Legendary"},
    text="",
)

MOSSWOOD_DREADKNIGHT = make_creature(
    name="Mosswood Dreadknight",
    power=3, toughness=2,
    mana_cost="{1}{G} // {1}{B}",
    colors={Color.GREEN},
    subtypes={"//", "Human", "Knight", "Sorcery"},
    text="",
)

PICNIC_RUINER = make_creature(
    name="Picnic Ruiner",
    power=2, toughness=2,
    mana_cost="{1}{R} // {3}{G}",
    colors={Color.RED},
    subtypes={"//", "Goblin", "Rogue", "Sorcery"},
    text="",
)

POLLENSHIELD_HARE = make_creature(
    name="Pollen-Shield Hare",
    power=2, toughness=2,
    mana_cost="{1}{W} // {G}",
    colors={Color.WHITE},
    subtypes={"//", "Rabbit", "Sorcery"},
    text="",
)

QUESTING_DRUID = make_creature(
    name="Questing Druid",
    power=1, toughness=1,
    mana_cost="{1}{G} // {1}{R}",
    colors={Color.GREEN},
    subtypes={"//", "Druid", "Human", "Instant"},
    text="",
)

SCALDING_VIPER = make_creature(
    name="Scalding Viper",
    power=2, toughness=1,
    mana_cost="{1}{R} // {1}{U}",
    colors={Color.RED},
    subtypes={"//", "Elemental", "Snake", "Sorcery"},
    text="",
)

SHROUDED_SHEPHERD = make_creature(
    name="Shrouded Shepherd",
    power=2, toughness=2,
    mana_cost="{1}{W} // {1}{B}",
    colors={Color.WHITE},
    subtypes={"//", "Sorcery", "Spirit", "Warrior"},
    text="",
)

SPELLSCORN_COVEN = make_creature(
    name="Spellscorn Coven",
    power=2, toughness=3,
    mana_cost="{3}{B} // {2}{U}",
    colors={Color.BLACK},
    subtypes={"//", "Faerie", "Instant", "Warlock"},
    text="",
)

TEMPEST_HART = make_creature(
    name="Tempest Hart",
    power=3, toughness=4,
    mana_cost="{3}{G} // {1}{U}",
    colors={Color.GREEN},
    subtypes={"//", "Elemental", "Elk", "Instant"},
    text="",
)

THREADBIND_CLIQUE = make_creature(
    name="Threadbind Clique",
    power=3, toughness=3,
    mana_cost="{3}{U} // {2}{W}",
    colors={Color.BLUE},
    subtypes={"//", "Faerie", "Instant"},
    text="",
)

TWINING_TWINS = make_creature(
    name="Twining Twins",
    power=4, toughness=4,
    mana_cost="{2}{U}{U} // {1}{W}",
    colors={Color.BLUE},
    subtypes={"//", "Faerie", "Instant", "Wizard"},
    text="",
)

WOODLAND_ACOLYTE = make_creature(
    name="Woodland Acolyte",
    power=2, toughness=2,
    mana_cost="{2}{W} // {G}",
    colors={Color.WHITE},
    subtypes={"//", "Cleric", "Human", "Instant"},
    text="",
)

AGATHAS_SOUL_CAULDRON = make_artifact(
    name="Agatha's Soul Cauldron",
    mana_cost="{2}",
    text="You may spend mana as though it were mana of any color to activate abilities of creatures you control.\nCreatures you control with +1/+1 counters on them have all activated abilities of all creature cards exiled with Agatha's Soul Cauldron.\n{T}: Exile target card from a graveyard. When a creature card is exiled this way, put a +1/+1 counter on target creature you control.",
    supertypes={"Legendary"},
    setup_interceptors=agathas_soul_cauldron_setup,
)

CANDY_TRAIL = make_artifact(
    name="Candy Trail",
    mana_cost="{1}",
    text="When this artifact enters, scry 2.\n{2}, {T}, Sacrifice this artifact: You gain 3 life and draw a card.",
    subtypes={"Clue", "Food"},
    setup_interceptors=candy_trail_setup
)

COLLECTORS_VAULT = make_artifact(
    name="Collector's Vault",
    mana_cost="{2}",
    text="{2}, {T}: Draw a card, then discard a card. Create a Treasure token. (It's an artifact with \"{T}, Sacrifice this token: Add one mana of any color.\")",
)

ERIETTES_TEMPTING_APPLE = make_artifact(
    name="Eriette's Tempting Apple",
    mana_cost="{4}",
    text="When Eriette's Tempting Apple enters, gain control of target creature until end of turn. Untap that creature. It gains haste until end of turn.\n{2}, {T}, Sacrifice Eriette's Tempting Apple: You gain 3 life.\n{2}, {T}, Sacrifice Eriette's Tempting Apple: Target opponent loses 3 life.",
    subtypes={"Food"},
    supertypes={"Legendary"},
    setup_interceptors=eriettes_tempting_apple_setup,
)

GINGERBRUTE = make_artifact_creature(
    name="Gingerbrute",
    power=1, toughness=1,
    mana_cost="{1}",
    colors=set(),
    subtypes={"Food", "Golem"},
    text="Haste (This creature can attack and {T} as soon as it comes under your control.)\n{1}: This creature can't be blocked this turn except by creatures with haste.\n{2}, {T}, Sacrifice this creature: You gain 3 life.",
    setup_interceptors=gingerbrute_setup,
)

HYLDAS_CROWN_OF_WINTER = make_artifact(
    name="Hylda's Crown of Winter",
    mana_cost="{3}",
    text="{1}, {T}: Tap target creature. This ability costs {1} less to activate during your turn.\n{3}, Sacrifice Hylda's Crown of Winter: Draw a card for each tapped creature your opponents control.",
    supertypes={"Legendary"},
    setup_interceptors=hyldas_crown_of_winter_setup,
)

THE_IRENCRAG = make_artifact(
    name="The Irencrag",
    mana_cost="{2}",
    text="{T}: Add {C}.\nWhenever a legendary creature you control enters, you may have The Irencrag become a legendary Equipment artifact named Everflame, Heroes' Legacy. If you do, it gains equip {3} and \"Equipped creature gets +3/+3\" and loses all other abilities.",
    supertypes={"Legendary"},
    setup_interceptors=the_irencrag_setup,
)

PROPHETIC_PRISM = make_artifact(
    name="Prophetic Prism",
    mana_cost="{2}",
    text="When this artifact enters, draw a card.\n{1}, {T}: Add one mana of any color.",
    setup_interceptors=prophetic_prism_setup
)

SCARECROW_GUIDE = make_artifact_creature(
    name="Scarecrow Guide",
    power=2, toughness=1,
    mana_cost="{2}",
    colors=set(),
    subtypes={"Scarecrow"},
    text="Reach\n{1}: Add one mana of any color. Activate only once each turn.",
)

SOULGUIDE_LANTERN = make_artifact(
    name="Soul-Guide Lantern",
    mana_cost="{1}",
    text="When this artifact enters, exile target card from a graveyard.\n{T}, Sacrifice this artifact: Exile each opponent's graveyard.\n{1}, {T}, Sacrifice this artifact: Draw a card.",
    setup_interceptors=soulguide_lantern_setup
)

SYR_GINGER_THE_MEAL_ENDER = make_artifact_creature(
    name="Syr Ginger, the Meal Ender",
    power=3, toughness=1,
    mana_cost="{2}",
    colors=set(),
    subtypes={"Food", "Knight"},
    supertypes={"Legendary"},
    text="Syr Ginger has trample, hexproof, and haste as long as an opponent controls a planeswalker.\nWhenever another artifact you control is put into a graveyard from the battlefield, put a +1/+1 counter on Syr Ginger and scry 1.\n{2}, {T}, Sacrifice Syr Ginger: You gain life equal to its power.",
    setup_interceptors=syr_ginger_setup
)

THREE_BOWLS_OF_PORRIDGE = make_artifact(
    name="Three Bowls of Porridge",
    mana_cost="{2}",
    text="{2}, {T}: Choose one that hasn't been chosen —\n• This artifact deals 2 damage to target creature.\n• Tap target creature.\n• Sacrifice this artifact. You gain 3 life.",
    subtypes={"Food"},
    setup_interceptors=three_bowls_of_porridge_setup,
)

CRYSTAL_GROTTO = make_land(
    name="Crystal Grotto",
    text="When this land enters, scry 1.\n{T}: Add {C}.\n{1}, {T}: Add one mana of any color.",
    setup_interceptors=crystal_grotto_setup,
)

EDGEWALL_INN = make_land(
    name="Edgewall Inn",
    text="This land enters tapped.\nAs this land enters, choose a color.\n{T}: Add one mana of the chosen color.\n{3}, {T}, Sacrifice this land: Return target card that has an Adventure from your graveyard to your hand.",
    setup_interceptors=edgewall_inn_setup,
)

EVOLVING_WILDS = make_land(
    name="Evolving Wilds",
    text="{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
    setup_interceptors=evolving_wilds_setup,
)

RESTLESS_BIVOUAC = make_land(
    name="Restless Bivouac",
    text="This land enters tapped.\n{T}: Add {R} or {W}.\n{1}{R}{W}: This land becomes a 2/2 red and white Ox creature until end of turn. It's still a land.\nWhenever this land attacks, put a +1/+1 counter on target creature you control.",
    setup_interceptors=restless_bivouac_setup,
)

RESTLESS_COTTAGE = make_land(
    name="Restless Cottage",
    text="This land enters tapped.\n{T}: Add {B} or {G}.\n{2}{B}{G}: This land becomes a 4/4 black and green Horror creature until end of turn. It's still a land.\nWhenever this land attacks, create a Food token and exile up to one target card from a graveyard.",
    setup_interceptors=restless_cottage_setup,
)

RESTLESS_FORTRESS = make_land(
    name="Restless Fortress",
    text="This land enters tapped.\n{T}: Add {W} or {B}.\n{2}{W}{B}: This land becomes a 1/4 white and black Nightmare creature until end of turn. It's still a land.\nWhenever this land attacks, defending player loses 2 life and you gain 2 life.",
    setup_interceptors=restless_fortress_setup,
)

RESTLESS_SPIRE = make_land(
    name="Restless Spire",
    text="This land enters tapped.\n{T}: Add {U} or {R}.\n{U}{R}: Until end of turn, this land becomes a 2/1 blue and red Elemental creature with \"During your turn, this creature has first strike.\" It's still a land.\nWhenever this land attacks, scry 1.",
    setup_interceptors=restless_spire_setup,
)

RESTLESS_VINESTALK = make_land(
    name="Restless Vinestalk",
    text="This land enters tapped.\n{T}: Add {G} or {U}.\n{3}{G}{U}: Until end of turn, this land becomes a 5/5 green and blue Plant creature with trample. It's still a land.\nWhenever this land attacks, up to one other target creature has base power and toughness 3/3 until end of turn.",
    setup_interceptors=restless_vinestalk_setup,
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

FOOD_COMA = make_enchantment(
    name="Food Coma",
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    text="When this enchantment enters, exile target creature an opponent controls until this enchantment leaves the battlefield. Create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")",
    setup_interceptors=food_coma_setup,
)

LADY_OF_LAUGHTER = make_creature(
    name="Lady of Laughter",
    power=4, toughness=5,
    mana_cost="{3}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Faerie", "Noble"},
    text="Flying\nCelebration — At the beginning of your end step, if two or more nonland permanents entered the battlefield under your control this turn, draw a card.",
    setup_interceptors=lady_of_laughter_setup
)

PESTS_OF_HONOR = make_creature(
    name="Pests of Honor",
    power=2, toughness=2,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Mouse"},
    text="Celebration — At the beginning of combat on your turn, if two or more nonland permanents entered the battlefield under your control this turn, put a +1/+1 counter on this creature.",
    setup_interceptors=pests_of_honor_setup
)

FAERIE_SLUMBER_PARTY = make_sorcery(
    name="Faerie Slumber Party",
    mana_cost="{4}{U}{U}",
    colors={Color.BLUE},
    text="Return all creatures to their owners' hands. For each opponent who controlled a creature returned this way, you create two 1/1 blue Faerie creature tokens with flying and \"This token can block only creatures with flying.\"",
)

ROWDY_RESEARCH = make_instant(
    name="Rowdy Research",
    mana_cost="{6}{U}",
    colors={Color.BLUE},
    text="This spell costs {1} less to cast for each creature that attacked this turn.\nDraw three cards.",
    resolve=_phase2b_make_draw_resolve(3, "Rowdy Research"),
)

STORYTELLER_PIXIE = make_creature(
    name="Storyteller Pixie",
    power=3, toughness=3,
    mana_cost="{3}{U}",
    colors={Color.BLUE},
    subtypes={"Faerie", "Wizard"},
    setup_interceptors=storyteller_pixie_setup,
    text="Flying\nWhenever you cast an Adventure spell, draw a card.",
)

EXPERIMENTAL_CONFECTIONER = make_creature(
    name="Experimental Confectioner",
    power=2, toughness=3,
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    subtypes={"Human", "Peasant"},
    text="When this creature enters, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\nWhenever you sacrifice a Food, create a 1/1 black Rat creature token with \"This token can't block.\"",
    setup_interceptors=experimental_confectioner_setup
)

MALEVOLENT_WITCHKITE = make_creature(
    name="Malevolent Witchkite",
    power=5, toughness=4,
    mana_cost="{4}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Dragon", "Warlock"},
    text="Flying\nWhen this creature enters, sacrifice any number of artifacts, enchantments, and/or tokens, then draw that many cards.",
    setup_interceptors=malevolent_witchkite_setup
)

OLD_FLITTERFANG = make_creature(
    name="Old Flitterfang",
    power=3, toughness=4,
    mana_cost="{4}{B}",
    colors={Color.BLACK},
    subtypes={"Faerie", "Rat"},
    supertypes={"Legendary"},
    text="Flying\nAt the beginning of each end step, if a creature died this turn, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\n{2}{B}, Sacrifice another creature or artifact: Old Flitterfang gets +2/+2 until end of turn.",
    setup_interceptors=old_flitterfang_setup
)

BECOME_BRUTES = make_sorcery(
    name="Become Brutes",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="One or two target creatures each gain haste until end of turn. For each of those creatures, create a Monster Role token attached to it. (If you control another Role on it, put that one into the graveyard. Enchanted creature gets +1/+1 and has trample.)",
)

CHARGING_HOOLIGAN = make_creature(
    name="Charging Hooligan",
    power=3, toughness=3,
    mana_cost="{3}{R}",
    colors={Color.RED},
    subtypes={"Human", "Peasant"},
    text="Whenever this creature attacks, it gets +1/+0 until end of turn for each attacking creature. If a Rat is attacking, this creature gains trample until end of turn.",
    setup_interceptors=charging_hooligan_setup,
)

OGRE_CHITTERLORD = make_creature(
    name="Ogre Chitterlord",
    power=6, toughness=5,
    mana_cost="{4}{R}{R}",
    colors={Color.RED},
    subtypes={"Ogre", "Warrior"},
    text="Menace\nWhenever this creature enters or attacks, create two 1/1 black Rat creature tokens with \"This token can't block.\" Then if you control five or more Rats, each Rat you control gets +2/+0 until end of turn.",
    setup_interceptors=ogre_chitterlord_setup
)

INTREPID_TRUFFLESNOUT = make_creature(
    name="Intrepid Trufflesnout",
    power=3, toughness=1,
    mana_cost="{1}{G} // {1}{G}",
    colors={Color.GREEN},
    subtypes={"//", "Boar", "Instant"},
    text="",
)

PROVISIONS_MERCHANT = make_creature(
    name="Provisions Merchant",
    power=3, toughness=3,
    mana_cost="{2}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Beast", "Peasant"},
    text="When this creature enters, create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\nWhenever this creature attacks, you may sacrifice a Food. If you do, attacking creatures get +1/+1 and gain trample until end of turn.",
    setup_interceptors=provisions_merchant_setup
)

WILDWOOD_MENTOR = make_creature(
    name="Wildwood Mentor",
    power=1, toughness=1,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Treefolk"},
    text="Whenever a token you control enters, put a +1/+1 counter on this creature.\nWhenever this creature attacks, another target attacking creature gets +X/+X until end of turn, where X is this creature's power.",
    setup_interceptors=wildwood_mentor_setup
)

# =============================================================================
# CARD REGISTRY
# =============================================================================

WILDS_OF_ELDRAINE_CARDS = {
    "Archon of the Wild Rose": ARCHON_OF_THE_WILD_ROSE,
    "Archon's Glory": ARCHONS_GLORY,
    "Armory Mice": ARMORY_MICE,
    "Besotted Knight": BESOTTED_KNIGHT,
    "Break the Spell": BREAK_THE_SPELL,
    "Charmed Clothier": CHARMED_CLOTHIER,
    "Cheeky House-Mouse": CHEEKY_HOUSEMOUSE,
    "Cooped Up": COOPED_UP,
    "Cursed Courtier": CURSED_COURTIER,
    "Discerning Financier": DISCERNING_FINANCIER,
    "Dutiful Griffin": DUTIFUL_GRIFFIN,
    "Eerie Interference": EERIE_INTERFERENCE,
    "Expel the Interlopers": EXPEL_THE_INTERLOPERS,
    "Frostbridge Guard": FROSTBRIDGE_GUARD,
    "Gallant Pie-Wielder": GALLANT_PIEWIELDER,
    "Glass Casket": GLASS_CASKET,
    "Hopeful Vigil": HOPEFUL_VIGIL,
    "Kellan's Lightblades": KELLANS_LIGHTBLADES,
    "Knight of Doves": KNIGHT_OF_DOVES,
    "Moment of Valor": MOMENT_OF_VALOR,
    "Moonshaker Cavalry": MOONSHAKER_CAVALRY,
    "Plunge into Winter": PLUNGE_INTO_WINTER,
    "The Princess Takes Flight": THE_PRINCESS_TAKES_FLIGHT,
    "Protective Parents": PROTECTIVE_PARENTS,
    "Regal Bunnicorn": REGAL_BUNNICORN,
    "Return Triumphant": RETURN_TRIUMPHANT,
    "Rimefur Reindeer": RIMEFUR_REINDEER,
    "Savior of the Sleeping": SAVIOR_OF_THE_SLEEPING,
    "Slumbering Keepguard": SLUMBERING_KEEPGUARD,
    "Solitary Sanctuary": SOLITARY_SANCTUARY,
    "Spellbook Vendor": SPELLBOOK_VENDOR,
    "Stockpiling Celebrant": STOCKPILING_CELEBRANT,
    "Stroke of Midnight": STROKE_OF_MIDNIGHT,
    "A Tale for the Ages": A_TALE_FOR_THE_AGES,
    "Three Blind Mice": THREE_BLIND_MICE,
    "Tuinvale Guide": TUINVALE_GUIDE,
    "Unassuming Sage": UNASSUMING_SAGE,
    "Virtue of Loyalty": VIRTUE_OF_LOYALTY,
    "Werefox Bodyguard": WEREFOX_BODYGUARD,
    "Aquatic Alchemist": AQUATIC_ALCHEMIST,
    "Archive Dragon": ARCHIVE_DRAGON,
    "Asinine Antics": ASININE_ANTICS,
    "Beluna's Gatekeeper": BELUNAS_GATEKEEPER,
    "Bitter Chill": BITTER_CHILL,
    "Chancellor of Tales": CHANCELLOR_OF_TALES,
    "Diminisher Witch": DIMINISHER_WITCH,
    "Disdainful Stroke": DISDAINFUL_STROKE,
    "Extraordinary Journey": EXTRAORDINARY_JOURNEY,
    "Farsight Ritual": FARSIGHT_RITUAL,
    "Freeze in Place": FREEZE_IN_PLACE,
    "Gadwick's First Duel": GADWICKS_FIRST_DUEL,
    "Galvanic Giant": GALVANIC_GIANT,
    "Horned Loch-Whale": HORNED_LOCHWHALE,
    "Ice Out": ICE_OUT,
    "Icewrought Sentry": ICEWROUGHT_SENTRY,
    "Ingenious Prodigy": INGENIOUS_PRODIGY,
    "Into the Fae Court": INTO_THE_FAE_COURT,
    "Johann's Stopgap": JOHANNS_STOPGAP,
    "Living Lectern": LIVING_LECTERN,
    "Merfolk Coralsmith": MERFOLK_CORALSMITH,
    "Misleading Motes": MISLEADING_MOTES,
    "Mocking Sprite": MOCKING_SPRITE,
    "Obyra's Attendants": OBYRAS_ATTENDANTS,
    "Picklock Prankster": PICKLOCK_PRANKSTER,
    "Quick Study": QUICK_STUDY,
    "Sleep-Cursed Faerie": SLEEPCURSED_FAERIE,
    "Sleight of Hand": SLEIGHT_OF_HAND,
    "Snaremaster Sprite": SNAREMASTER_SPRITE,
    "Spell Stutter": SPELL_STUTTER,
    "Splashy Spellcaster": SPLASHY_SPELLCASTER,
    "Stormkeld Prowler": STORMKELD_PROWLER,
    "Succumb to the Cold": SUCCUMB_TO_THE_COLD,
    "Talion's Messenger": TALIONS_MESSENGER,
    "Tenacious Tomeseeker": TENACIOUS_TOMESEEKER,
    "Vantress Transmuter": VANTRESS_TRANSMUTER,
    "Virtue of Knowledge": VIRTUE_OF_KNOWLEDGE,
    "Water Wings": WATER_WINGS,
    "Ashiok, Wicked Manipulator": ASHIOK_WICKED_MANIPULATOR,
    "Ashiok's Reaper": ASHIOKS_REAPER,
    "Back for Seconds": BACK_FOR_SECONDS,
    "Barrow Naughty": BARROW_NAUGHTY,
    "Beseech the Mirror": BESEECH_THE_MIRROR,
    "Candy Grapple": CANDY_GRAPPLE,
    "Conceited Witch": CONCEITED_WITCH,
    "Dream Spoilers": DREAM_SPOILERS,
    "Ego Drain": EGO_DRAIN,
    "The End": THE_END,
    "Eriette's Whisper": ERIETTES_WHISPER,
    "Faerie Dreamthief": FAERIE_DREAMTHIEF,
    "Faerie Fencing": FAERIE_FENCING,
    "Feed the Cauldron": FEED_THE_CAULDRON,
    "Fell Horseman": FELL_HORSEMAN,
    "Gumdrop Poisoner": GUMDROP_POISONER,
    "High Fae Negotiator": HIGH_FAE_NEGOTIATOR,
    "Hopeless Nightmare": HOPELESS_NIGHTMARE,
    "Lich-Knights' Conquest": LICHKNIGHTS_CONQUEST,
    "Lord Skitter, Sewer King": LORD_SKITTER_SEWER_KING,
    "Lord Skitter's Blessing": LORD_SKITTERS_BLESSING,
    "Lord Skitter's Butcher": LORD_SKITTERS_BUTCHER,
    "Mintstrosity": MINTSTROSITY,
    "Not Dead After All": NOT_DEAD_AFTER_ALL,
    "Rankle's Prank": RANKLES_PRANK,
    "Rat Out": RAT_OUT,
    "Rowan's Grim Search": ROWANS_GRIM_SEARCH,
    "Scream Puff": SCREAM_PUFF,
    "Shatter the Oath": SHATTER_THE_OATH,
    "Specter of Mortality": SPECTER_OF_MORTALITY,
    "Spiteful Hexmage": SPITEFUL_HEXMAGE,
    "Stingblade Assassin": STINGBLADE_ASSASSIN,
    "Sugar Rush": SUGAR_RUSH,
    "Sweettooth Witch": SWEETTOOTH_WITCH,
    "Taken by Nightmares": TAKEN_BY_NIGHTMARES,
    "Tangled Colony": TANGLED_COLONY,
    "Twisted Sewer-Witch": TWISTED_SEWERWITCH,
    "Virtue of Persistence": VIRTUE_OF_PERSISTENCE,
    "Voracious Vermin": VORACIOUS_VERMIN,
    "Warehouse Tabby": WAREHOUSE_TABBY,
    "Wicked Visitor": WICKED_VISITOR,
    "The Witch's Vanity": THE_WITCHS_VANITY,
    "Belligerent of the Ball": BELLIGERENT_OF_THE_BALL,
    "Bellowing Bruiser": BELLOWING_BRUISER,
    "Bespoke Battlegarb": BESPOKE_BATTLEGARB,
    "Boundary Lands Ranger": BOUNDARY_LANDS_RANGER,
    "Charming Scoundrel": CHARMING_SCOUNDREL,
    "Cut In": CUT_IN,
    "Edgewall Pack": EDGEWALL_PACK,
    "Embereth Veteran": EMBERETH_VETERAN,
    "Flick a Coin": FLICK_A_COIN,
    "Food Fight": FOOD_FIGHT,
    "Frantic Firebolt": FRANTIC_FIREBOLT,
    "Gnawing Crescendo": GNAWING_CRESCENDO,
    "Goddric, Cloaked Reveler": GODDRIC_CLOAKED_REVELER,
    "Grabby Giant": GRABBY_GIANT,
    "Grand Ball Guest": GRAND_BALL_GUEST,
    "Harried Spearguard": HARRIED_SPEARGUARD,
    "Hearth Elemental": HEARTH_ELEMENTAL,
    "Imodane, the Pyrohammer": IMODANE_THE_PYROHAMMER,
    "Kindled Heroism": KINDLED_HEROISM,
    "Korvold and the Noble Thief": KORVOLD_AND_THE_NOBLE_THIEF,
    "Merry Bards": MERRY_BARDS,
    "Minecart Daredevil": MINECART_DAREDEVIL,
    "Monstrous Rage": MONSTROUS_RAGE,
    "Raging Battle Mouse": RAGING_BATTLE_MOUSE,
    "Ratcatcher Trainee": RATCATCHER_TRAINEE,
    "Realm-Scorcher Hellkite": REALMSCORCHER_HELLKITE,
    "Redcap Gutter-Dweller": REDCAP_GUTTERDWELLER,
    "Redcap Thief": REDCAP_THIEF,
    "Rotisserie Elemental": ROTISSERIE_ELEMENTAL,
    "Skewer Slinger": SKEWER_SLINGER,
    "Song of Totentanz": SONG_OF_TOTENTANZ,
    "Stonesplitter Bolt": STONESPLITTER_BOLT,
    "Tattered Ratter": TATTERED_RATTER,
    "Torch the Tower": TORCH_THE_TOWER,
    "Twisted Fealty": TWISTED_FEALTY,
    "Two-Headed Hunter": TWOHEADED_HUNTER,
    "Unruly Catapult": UNRULY_CATAPULT,
    "Virtue of Courage": VIRTUE_OF_COURAGE,
    "Witch's Mark": WITCHS_MARK,
    "Witchstalker Frenzy": WITCHSTALKER_FRENZY,
    "Agatha's Champion": AGATHAS_CHAMPION,
    "Beanstalk Wurm": BEANSTALK_WURM,
    "Bestial Bloodline": BESTIAL_BLOODLINE,
    "Blossoming Tortoise": BLOSSOMING_TORTOISE,
    "Bramble Familiar": BRAMBLE_FAMILIAR,
    "Brave the Wilds": BRAVE_THE_WILDS,
    "Commune with Nature": COMMUNE_WITH_NATURE,
    "Curse of the Werefox": CURSE_OF_THE_WEREFOX,
    "Elvish Archivist": ELVISH_ARCHIVIST,
    "Feral Encounter": FERAL_ENCOUNTER,
    "Ferocious Werefox": FEROCIOUS_WEREFOX,
    "Graceful Takedown": GRACEFUL_TAKEDOWN,
    "Gruff Triplets": GRUFF_TRIPLETS,
    "Hamlet Glutton": HAMLET_GLUTTON,
    "Hollow Scavenger": HOLLOW_SCAVENGER,
    "Howling Galefang": HOWLING_GALEFANG,
    "The Huntsman's Redemption": THE_HUNTSMANS_REDEMPTION,
    "Leaping Ambush": LEAPING_AMBUSH,
    "Night of the Sweets' Revenge": NIGHT_OF_THE_SWEETS_REVENGE,
    "Redtooth Genealogist": REDTOOTH_GENEALOGIST,
    "Redtooth Vanguard": REDTOOTH_VANGUARD,
    "Return from the Wilds": RETURN_FROM_THE_WILDS,
    "Rootrider Faun": ROOTRIDER_FAUN,
    "Royal Treatment": ROYAL_TREATMENT,
    "Sentinel of Lost Lore": SENTINEL_OF_LOST_LORE,
    "Skybeast Tracker": SKYBEAST_TRACKER,
    "Spider Food": SPIDER_FOOD,
    "Stormkeld Vanguard": STORMKELD_VANGUARD,
    "Tanglespan Lookout": TANGLESPAN_LOOKOUT,
    "Territorial Witchstalker": TERRITORIAL_WITCHSTALKER,
    "Thunderous Debut": THUNDEROUS_DEBUT,
    "Titanic Growth": TITANIC_GROWTH,
    "Toadstool Admirer": TOADSTOOL_ADMIRER,
    "Tough Cookie": TOUGH_COOKIE,
    "Troublemaker Ouphe": TROUBLEMAKER_OUPHE,
    "Up the Beanstalk": UP_THE_BEANSTALK,
    "Verdant Outrider": VERDANT_OUTRIDER,
    "Virtue of Strength": VIRTUE_OF_STRENGTH,
    "Welcome to Sweettooth": WELCOME_TO_SWEETTOOTH,
    "Agatha of the Vile Cauldron": AGATHA_OF_THE_VILE_CAULDRON,
    "The Apprentice's Folly": THE_APPRENTICES_FOLLY,
    "Ash, Party Crasher": ASH_PARTY_CRASHER,
    "Eriette of the Charmed Apple": ERIETTE_OF_THE_CHARMED_APPLE,
    "Faunsbane Troll": FAUNSBANE_TROLL,
    "The Goose Mother": THE_GOOSE_MOTHER,
    "Greta, Sweettooth Scourge": GRETA_SWEETTOOTH_SCOURGE,
    "Hylda of the Icy Crown": HYLDA_OF_THE_ICY_CROWN,
    "Johann, Apprentice Sorcerer": JOHANN_APPRENTICE_SORCERER,
    "Likeness Looter": LIKENESS_LOOTER,
    "Neva, Stalked by Nightmares": NEVA_STALKED_BY_NIGHTMARES,
    "Obyra, Dreaming Duelist": OBYRA_DREAMING_DUELIST,
    "Rowan, Scion of War": ROWAN_SCION_OF_WAR,
    "Ruby, Daring Tracker": RUBY_DARING_TRACKER,
    "Sharae of Numbing Depths": SHARAE_OF_NUMBING_DEPTHS,
    "Syr Armont, the Redeemer": SYR_ARMONT_THE_REDEEMER,
    "Talion, the Kindly Lord": TALION_THE_KINDLY_LORD,
    "Totentanz, Swarm Piper": TOTENTANZ_SWARM_PIPER,
    "Troyan, Gutsy Explorer": TROYAN_GUTSY_EXPLORER,
    "Will, Scion of Peace": WILL_SCION_OF_PEACE,
    "Yenna, Redtooth Regent": YENNA_REDTOOTH_REGENT,
    "Beluna Grandsquall": BELUNA_GRANDSQUALL,
    "Callous Sell-Sword": CALLOUS_SELLSWORD,
    "Cruel Somnophage": CRUEL_SOMNOPHAGE,
    "Decadent Dragon": DECADENT_DRAGON,
    "Devouring Sugarmaw": DEVOURING_SUGARMAW,
    "Elusive Otter": ELUSIVE_OTTER,
    "Frolicking Familiar": FROLICKING_FAMILIAR,
    "Gingerbread Hunter": GINGERBREAD_HUNTER,
    "Heartflame Duelist": HEARTFLAME_DUELIST,
    "Imodane's Recruiter": IMODANES_RECRUITER,
    "Kellan, the Fae-Blooded": KELLAN_THE_FAEBLOODED,
    "Mosswood Dreadknight": MOSSWOOD_DREADKNIGHT,
    "Picnic Ruiner": PICNIC_RUINER,
    "Pollen-Shield Hare": POLLENSHIELD_HARE,
    "Questing Druid": QUESTING_DRUID,
    "Scalding Viper": SCALDING_VIPER,
    "Shrouded Shepherd": SHROUDED_SHEPHERD,
    "Spellscorn Coven": SPELLSCORN_COVEN,
    "Tempest Hart": TEMPEST_HART,
    "Threadbind Clique": THREADBIND_CLIQUE,
    "Twining Twins": TWINING_TWINS,
    "Woodland Acolyte": WOODLAND_ACOLYTE,
    "Agatha's Soul Cauldron": AGATHAS_SOUL_CAULDRON,
    "Candy Trail": CANDY_TRAIL,
    "Collector's Vault": COLLECTORS_VAULT,
    "Eriette's Tempting Apple": ERIETTES_TEMPTING_APPLE,
    "Gingerbrute": GINGERBRUTE,
    "Hylda's Crown of Winter": HYLDAS_CROWN_OF_WINTER,
    "The Irencrag": THE_IRENCRAG,
    "Prophetic Prism": PROPHETIC_PRISM,
    "Scarecrow Guide": SCARECROW_GUIDE,
    "Soul-Guide Lantern": SOULGUIDE_LANTERN,
    "Syr Ginger, the Meal Ender": SYR_GINGER_THE_MEAL_ENDER,
    "Three Bowls of Porridge": THREE_BOWLS_OF_PORRIDGE,
    "Crystal Grotto": CRYSTAL_GROTTO,
    "Edgewall Inn": EDGEWALL_INN,
    "Evolving Wilds": EVOLVING_WILDS,
    "Restless Bivouac": RESTLESS_BIVOUAC,
    "Restless Cottage": RESTLESS_COTTAGE,
    "Restless Fortress": RESTLESS_FORTRESS,
    "Restless Spire": RESTLESS_SPIRE,
    "Restless Vinestalk": RESTLESS_VINESTALK,
    "Plains": PLAINS,
    "Island": ISLAND,
    "Swamp": SWAMP,
    "Mountain": MOUNTAIN,
    "Forest": FOREST,
    "Food Coma": FOOD_COMA,
    "Lady of Laughter": LADY_OF_LAUGHTER,
    "Pests of Honor": PESTS_OF_HONOR,
    "Faerie Slumber Party": FAERIE_SLUMBER_PARTY,
    "Rowdy Research": ROWDY_RESEARCH,
    "Storyteller Pixie": STORYTELLER_PIXIE,
    "Experimental Confectioner": EXPERIMENTAL_CONFECTIONER,
    "Malevolent Witchkite": MALEVOLENT_WITCHKITE,
    "Old Flitterfang": OLD_FLITTERFANG,
    "Become Brutes": BECOME_BRUTES,
    "Charging Hooligan": CHARGING_HOOLIGAN,
    "Ogre Chitterlord": OGRE_CHITTERLORD,
    "Intrepid Trufflesnout": INTREPID_TRUFFLESNOUT,
    "Provisions Merchant": PROVISIONS_MERCHANT,
    "Wildwood Mentor": WILDWOOD_MENTOR,
}
