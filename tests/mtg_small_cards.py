"""Small Magic cards for the tests of the rules: bears and flyers to fight with, and one card for each thing the engine
must do that a test wants to see alone (a trigger, a static bonus, a replacement, a restricted mana, a planeswalker).
Nobody can play them. The cards people play are in `src/cards/mtg/`; `CARDS` holds both, by name.

    from mtg_small_cards import CARDS, GRIZZLY_BEARS
"""

from src.cards.card_factories import make_artifact, make_artifact_creature, make_land, make_planeswalker
from src.cards.interceptor_helpers import (
    ModeSpec, any_card_filter, basic_land_filter, create_target_choice, make_activate_exhaust_trigger,
    make_activated_ability, make_castable_from_library_top, make_counter_ability, make_cycling_setup, make_damage_trigger,
    make_divide_damage_resolve, make_etb_trigger, make_exhaust_ability, make_loyalty_ability, make_modal_resolve,
    make_planeswalker_setup, make_pump_self_ability, make_replacement_effect, make_spell_cast_trigger,
    make_static_pt_boost, make_tap_trigger, make_upkeep_trigger, normalize_target, open_library_search,
    other_creatures_with_subtype, topmost_spell,
)
from src.engine import (
    CardType, Color, Event, EventType, GameObject, GameState, Interceptor, InterceptorAction, InterceptorPriority,
    InterceptorResult, ZoneType, make_creature, make_enchantment, make_instant, new_id,
)
from src.engine.bending import make_airbend_etb_trigger
from src.engine.queries import get_power, get_toughness, is_creature
from src.engine.spell_resolve import _flatten_targets
from src.engine.targeting import (
    TargetFilter, TargetRequirement, any_target_filter as _any_target_filter, target_any, target_creature,
)
from src.cards import ALL_CARDS
from src.engine.types import CardDefinition


BEAR_CUB = make_creature(
    name="Bear Cub",
    power=2, toughness=2,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Bear"},
    text="",
)


GRIZZLY_BEARS = make_creature(
    name="Grizzly Bears",
    power=2,
    toughness=2,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Bear"},
    text="No abilities.",
)


SERRA_ANGEL = make_creature(
    name="Serra Angel",
    power=4, toughness=4,
    mana_cost="{3}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Angel"},
    text="Flying\nVigilance (Attacking doesn't cause this creature to tap.)",
)


LEONIN_SKYHUNTER = make_creature(
    name="Leonin Skyhunter",
    power=2, toughness=2,
    mana_cost="{W}{W}",
    colors={Color.WHITE},
    subtypes={"Cat", "Knight"},
    text="Flying",
)


FIRE_ELEMENTAL = make_creature(
    name="Fire Elemental",
    power=5, toughness=4,
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    subtypes={"Elemental"},
    text="",
)


AEGIS_TURTLE = make_creature(
    name="Aegis Turtle",
    power=0, toughness=5,
    mana_cost="{U}",
    colors={Color.BLUE},
    subtypes={"Turtle"},
    text="",
)


WASTES = make_land(
    name="Wastes",
    text="{T}: Add {C}.",
    supertypes={"Basic"},
)


STARTING_TOWN = make_land(
    name="Starting Town",
    text="This land enters tapped unless it's your first, second, or third turn of the game.\n{T}: Add {C}.\n{T}, Pay 1 life: Add one mana of any color.",
    subtypes={"Town"},
)


FLAMEBRAIDER = make_creature(
    name="Flamebraider",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Bard", "Elemental"},
    text="{T}: Add two mana in any combination of colors. Spend this mana only to cast Elemental spells or activate abilities of Elemental sources.",
)


SPRINGLEAF_DRUM = make_artifact(
    name="Springleaf Drum",
    mana_cost="{1}",
    text="{T}, Tap an untapped creature you control: Add one mana of any color.",
)


SECLUDED_COURTYARD = make_land(
    name="Secluded Courtyard",
    text="As this land enters, choose a creature type.\n{T}: Add {C}.\n{T}: Add one mana of any color. Spend this mana only to cast a creature spell of the chosen type or activate an ability of a creature source of the chosen type.",
)


MAELSTROM_OF_THE_SPIRIT_DRAGON = make_land(
    name="Maelstrom of the Spirit Dragon",
    text="{T}: Add {C}.\n{T}: Add one mana of any color. Spend this mana only to cast a Dragon spell or an Omen spell.\n{4}, {T}, Sacrifice this land: Search your library for a Dragon card, reveal it, put it into your hand, then shuffle.",
    rarity="rare",
)


ECLIPSED_REALMS = make_land(
    name="Eclipsed Realms",
    text="As this land enters, choose Elemental, Elf, Faerie, Giant, Goblin, Kithkin, Merfolk, or Treefolk.\n{T}: Add {C}.\n{T}: Add one mana of any color. Spend this mana only to cast a spell of the chosen type or activate an ability of a source of the chosen type.",
)


def lightning_bolt_resolve(targets: list, state: GameState) -> list[Event]:
    """Resolution function for Lightning Bolt.

    Args:
        targets: List of target lists (targets[0] contains the chosen targets)
        state: Current game state

    Returns:
        List of damage events
    """
    events = []

    # Find the Lightning Bolt on the stack to get source info
    source_id = None
    stack_zone = state.zones.get('stack')
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Lightning Bolt":
                source_id = obj.id
                break

    # Process targets
    if targets and targets[0]:
        for target in targets[0]:
            # Handle both Target objects and raw IDs
            target_id = target.id if hasattr(target, 'id') else target
            is_player = target.is_player if hasattr(target, 'is_player') else (target_id in state.players)

            events.append(Event(
                type=EventType.DAMAGE,
                payload={
                    'target': target_id,
                    'amount': 3,
                    'is_combat': False,
                    'is_player': is_player,
                    'source': source_id
                },
                source=source_id
            ))

    return events


LIGHTNING_BOLT = make_instant(
    name="Lightning Bolt",
    mana_cost="{R}",
    colors={Color.RED},
    text="Lightning Bolt deals 3 damage to any target.",
    resolve=lightning_bolt_resolve,
    # engine emits a PendingChoice for "any target" when the
    # cast action arrives without pre-supplied targets.
    target_requirements=[target_any(count=1)],
)


def _blb_pump_targets(power_mod: int, toughness_mod: int, duration: str = 'end_of_turn'):
    """Apply +N/+M to each chosen target."""
    def _resolve(targets, state: GameState) -> list[Event]:
        spell = topmost_spell(state)
        source_id = spell.id if spell else None
        events: list[Event] = []
        for t in _flatten_targets(targets):
            if t.is_player:
                continue
            events.append(Event(
                type=EventType.PT_MODIFICATION,
                payload={
                    'object_id': t.id,
                    'power_mod': power_mod,
                    'toughness_mod': toughness_mod,
                    'duration': duration,
                },
                source=source_id,
            ))
        return events
    return _resolve


def giant_growth_resolve(targets: list, state: GameState) -> list[Event]:
    """Resolve Giant Growth: +3/+3 EOT."""
    return _blb_pump_targets(3, 3)(targets, state)


GIANT_GROWTH = make_instant(
    name="Giant Growth",
    mana_cost="{G}",
    colors={Color.GREEN},
    text="Target creature gets +3/+3 until end of turn.",
    resolve=giant_growth_resolve,
    target_requirements=[target_creature(count=1)],
)


def soul_warden_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Set up Soul Warden's triggered ability."""

    def trigger_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        # Check if something entered the battlefield
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        # Check if it's a creature (not self)
        entering_id = event.payload.get('object_id')
        if entering_id == obj.id:
            return False
        entering = state.objects.get(entering_id)
        if not entering:
            return False
        return CardType.CREATURE in entering.characteristics.types

    def trigger_handler(event: Event, state: GameState) -> InterceptorResult:
        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=[Event(
                type=EventType.LIFE_CHANGE,
                payload={'player': obj.controller, 'amount': 1},
                source=obj.id
            )]
        )

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=trigger_filter,
        handler=trigger_handler,
        duration='while_on_battlefield'
    )]


SOUL_WARDEN = make_creature(
    name="Soul Warden",
    power=1,
    toughness=1,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Human", "Cleric"},
    text="Whenever another creature enters the battlefield, you gain 1 life.",
    setup_interceptors=soul_warden_setup
)


def glorious_anthem_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Set up Glorious Anthem's continuous effect."""

    def power_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_POWER:
            return False
        target_id = event.payload.get('object_id')
        target = state.objects.get(target_id)
        if not target:
            return False
        # Only affect creatures we control
        return (target.controller == obj.controller and
                CardType.CREATURE in target.characteristics.types and
                target.zone == ZoneType.BATTLEFIELD)

    def power_handler(event: Event, state: GameState) -> InterceptorResult:
        current = event.payload.get('value', 0)
        new_event = event.copy()
        new_event.payload['value'] = current + 1
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=new_event
        )

    def toughness_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_TOUGHNESS:
            return False
        target_id = event.payload.get('object_id')
        target = state.objects.get(target_id)
        if not target:
            return False
        return (target.controller == obj.controller and
                CardType.CREATURE in target.characteristics.types and
                target.zone == ZoneType.BATTLEFIELD)

    def toughness_handler(event: Event, state: GameState) -> InterceptorResult:
        current = event.payload.get('value', 0)
        new_event = event.copy()
        new_event.payload['value'] = current + 1
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=new_event
        )

    return [
        Interceptor(
            id=new_id(),
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.QUERY,
            filter=power_filter,
            handler=power_handler,
            duration='while_on_battlefield'
        ),
        Interceptor(
            id=new_id(),
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.QUERY,
            filter=toughness_filter,
            handler=toughness_handler,
            duration='while_on_battlefield'
        )
    ]


GLORIOUS_ANTHEM = make_enchantment(
    name="Glorious Anthem",
    mana_cost="{1}{W}{W}",
    colors={Color.WHITE},
    text="Creatures you control get +1/+1.",
    setup_interceptors=glorious_anthem_setup
)


def rhox_faithmender_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Set up Rhox Faithmender's replacement effect."""

    def replace_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.LIFE_CHANGE:
            return False
        amount = event.payload.get('amount', 0)
        player = event.payload.get('player')
        # Only replace life GAIN for our controller
        return amount > 0 and player == obj.controller

    def replace_handler(event: Event, state: GameState) -> InterceptorResult:
        new_event = event.copy()
        new_event.payload['amount'] = event.payload.get('amount', 0) * 2
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=new_event
        )

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.TRANSFORM,
        filter=replace_filter,
        handler=replace_handler,
        duration='while_on_battlefield'
    )]


RHOX_FAITHMENDER = make_creature(
    name="Rhox Faithmender",
    power=1,
    toughness=5,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Rhino", "Monk"},
    text="Lifelink. If you would gain life, you gain twice that much life instead.",
    setup_interceptors=rhox_faithmender_setup
)


def fog_bank_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Set up Fog Bank's prevention effect."""

    def prevent_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.DAMAGE:
            return False
        # Prevent damage TO fog bank or FROM fog bank
        target = event.payload.get('target')
        source = event.source
        # For now, prevent all damage to/from this creature
        # (A full implementation would check for "combat damage" specifically)
        return target == obj.id or source == obj.id

    def prevent_handler(event: Event, state: GameState) -> InterceptorResult:
        return InterceptorResult(action=InterceptorAction.PREVENT)

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.PREVENT,
        filter=prevent_filter,
        handler=prevent_handler,
        duration='while_on_battlefield'
    )]


FOG_BANK = make_creature(
    name="Fog Bank",
    power=0,
    toughness=2,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Wall"},
    text="Defender. Flying. Prevent all combat damage that would be dealt to and dealt by Fog Bank.",
    setup_interceptors=fog_bank_setup
)


# Godhead of Awe - Other creatures have base P/T 1/1
def godhead_of_awe_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Other creatures have base power and toughness 1/1."""

    def power_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_POWER:
            return False
        target_id = event.payload.get('object_id')
        if target_id == obj.id:  # Doesn't affect itself
            return False
        target = state.objects.get(target_id)
        if not target:
            return False
        return (CardType.CREATURE in target.characteristics.types and
                target.zone == ZoneType.BATTLEFIELD)

    def power_handler(event: Event, state: GameState) -> InterceptorResult:
        new_event = event.copy()
        new_event.payload['value'] = 1  # Set base to 1
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=new_event
        )

    def toughness_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.QUERY_TOUGHNESS:
            return False
        target_id = event.payload.get('object_id')
        if target_id == obj.id:
            return False
        target = state.objects.get(target_id)
        if not target:
            return False
        return (CardType.CREATURE in target.characteristics.types and
                target.zone == ZoneType.BATTLEFIELD)

    def toughness_handler(event: Event, state: GameState) -> InterceptorResult:
        new_event = event.copy()
        new_event.payload['value'] = 1
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=new_event
        )

    return [
        Interceptor(
            id=new_id(),
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.QUERY,
            filter=power_filter,
            handler=power_handler,
            duration='while_on_battlefield'
        ),
        Interceptor(
            id=new_id(),
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.QUERY,
            filter=toughness_filter,
            handler=toughness_handler,
            duration='while_on_battlefield'
        )
    ]


GODHEAD_OF_AWE = make_creature(
    name="Godhead of Awe",
    power=4,
    toughness=4,
    mana_cost="{W/U}{W/U}{W/U}{W/U}{W/U}",
    colors={Color.WHITE, Color.BLUE},
    subtypes={"Spirit", "Avatar"},
    text="Flying. Other creatures have base power and toughness 1/1.",
    setup_interceptors=godhead_of_awe_setup
)


PAINTER_SERVANT = make_creature(
    name="Painter's Servant",
    power=1,
    toughness=3,
    mana_cost="{2}",
    colors=set(),
    subtypes={"Scarecrow"},
    text="As Painter's Servant enters, choose a color. All cards that aren't on the battlefield, spells, and permanents are the chosen color in addition to their other colors."
)


def burdened_stoneback_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: Enter with two -1/-1 counters."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '-1/-1', 'amount': 2},
            source=obj.id
        )]
    return [make_etb_trigger(obj, etb_effect)]


BURDENED_STONEBACK = make_creature(
    name="Burdened Stoneback",
    power=4, toughness=4,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Giant", "Warrior"},
    text="This creature enters with two -1/-1 counters on it.\n{1}{W}, Remove a counter from this creature: Target creature gains indestructible until end of turn. Activate only as a sorcery. (Damage and effects that say \"destroy\" don't destroy it. If its toughness is 0 or less, it still dies.)",
    setup_interceptors=burdened_stoneback_setup
)


def champion_of_the_clachan_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Static: Other Kithkin you control get +1/+1."""
    return make_static_pt_boost(obj, 1, 1, other_creatures_with_subtype(obj, "Kithkin"))


CHAMPION_OF_THE_CLACHAN = make_creature(
    name="Champion of the Clachan",
    power=4, toughness=5,
    mana_cost="{3}{W}",
    colors={Color.WHITE},
    subtypes={"Kithkin", "Knight"},
    text="Flash\nAs an additional cost to cast this spell, behold a Kithkin and exile it. (Exile a Kithkin you control or a Kithkin card from your hand.)\nOther Kithkin you control get +1/+1.\nWhen this creature leaves the battlefield, return the exiled card to its owner's hand.",
    setup_interceptors=champion_of_the_clachan_setup
)


GOLDMEADOW_NOMAD = make_creature(
    name="Goldmeadow Nomad",
    power=1, toughness=2,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Kithkin", "Scout"},
    text="{W}, Exile this card from your graveyard: Create a 1/1 green and white Kithkin creature token. Activate only as a sorcery.",
)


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


GOLDMEADOW_NOMAD.setup_in_graveyard = goldmeadow_nomad_gy_setup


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


ENCUMBERED_REEJEREY = make_creature(
    name="Encumbered Reejerey",
    power=5, toughness=4,
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    subtypes={"Merfolk", "Soldier"},
    text="This creature enters with three -1/-1 counters on it.\nWhenever this creature becomes tapped while it has a -1/-1 counter on it, remove a -1/-1 counter from it.",
    setup_interceptors=encumbered_reejerey_setup
)


def bloom_tender_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vivid tap-for-mana: produce one of each color (engine gap)."""
    return []  # engine gap: tap producing variable colored mana per permanent colors


BLOOM_TENDER = make_creature(
    name="Bloom Tender",
    power=1, toughness=1,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Druid", "Elf"},
    text="Vivid — {T}: For each color among permanents you control, add one mana of that color.",
    setup_interceptors=bloom_tender_setup
)


def suspended_island_land_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    def eff(e, s):
        return [Event(type=EventType.COUNTER_REMOVED, payload={'object_id': obj.id, 'counter_type': 'time', 'amount': 1}, source=obj.id)] if obj.state.counters.get('time', 0) > 0 else []
    return [make_upkeep_trigger(obj, eff, controller_only=True)]


SUSPENDED_ISLAND = make_land(
    name="Suspended Island",
    text="Suspended Island enters with a time counter on it. As long as it has a time counter, it has '{T}: Add {U}{U}.' At the beginning of your upkeep, remove a time counter.",
    setup_interceptors=suspended_island_land_setup
)


def arid_archway_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this land enters, return a land you control to its owner's hand.
    If another Desert was returned this way, surveil 1."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        legal_targets = []
        for oid, o in state.objects.items():
            if (o.zone == ZoneType.BATTLEFIELD and
                    o.controller == obj.controller and
                    CardType.LAND in o.characteristics.types):
                legal_targets.append(oid)
        if not legal_targets:
            return []

        def handle_bounce(choice, selected: list, gs: GameState) -> list[Event]:
            if not selected:
                return []
            tid = selected[0]
            target = gs.objects.get(tid)
            events: list[Event] = [Event(
                type=EventType.RETURN_TO_HAND,
                payload={'object_id': tid},
                source=choice.source_id,
            )]
            if target and tid != obj.id and "Desert" in (target.characteristics.subtypes or set()):
                events.append(Event(
                    type=EventType.SURVEIL,
                    payload={'player': obj.controller, 'amount': 1},
                    source=choice.source_id,
                ))
            return events

        choice = create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=legal_targets,
            prompt="Arid Archway: Return a land you control to its owner's hand",
        )
        choice.choice_type = "target_with_callback"
        choice.callback_data['handler'] = handle_bounce
        return []
    return [make_etb_trigger(obj, etb_effect)]


ARID_ARCHWAY = make_land(
    name="Arid Archway",
    text="This land enters tapped.\nWhen this land enters, return a land you control to its owner's hand. If another Desert was returned this way, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)\n{T}: Add {C}{C}.",
    subtypes={"Desert"},
    setup_interceptors=arid_archway_setup,
)


def cavern_of_souls_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """As enters, choose a creature type. Mana abilities including uncounterable mana."""
    def effect_fn(event: Event, state: GameState) -> list[Event]:
        # engine gap: as-enters type choice and creature-type-restricted uncounterable mana
        return []
    return [make_etb_trigger(obj, effect_fn)]


CAVERN_OF_SOULS = make_land(
    name="Cavern of Souls",
    text="As this land enters, choose a creature type.\n{T}: Add {C}.\n{T}: Add one mana of any color. Spend this mana only to cast a creature spell of the chosen type, and that spell can't be countered.",
    setup_interceptors=cavern_of_souls_setup,
)


def rockface_village_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    # engine gap: restricted mana ability; activated {R}{T} sorcery-speed tribal
    # pump (Lizard/Mouse/Otter/Raccoon: +1/+0 + haste UEOT)
    return []


ROCKFACE_VILLAGE = make_land(
    name="Rockface Village",
    text="{T}: Add {C}.\n{T}: Add {R}. Spend this mana only to cast a creature spell.\n{R}, {T}: Target Lizard, Mouse, Otter, or Raccoon you control gets +1/+0 and gains haste until end of turn. Activate only as a sorcery.",
    setup_interceptors=rockface_village_setup,
)


def pit_of_offerings_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this land enters, exile up to three target cards from graveyards."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Targeting graveyard cards - placeholder
        return []
    return [make_etb_trigger(obj, etb_effect)]


PIT_OF_OFFERINGS = make_land(
    name="Pit of Offerings",
    text="This land enters tapped.\nWhen this land enters, exile up to three target cards from graveyards.\n{T}: Add {C}.\n{T}: Add one mana of any of the exiled cards' colors.",
    subtypes={"Cave"},
    setup_interceptors=pit_of_offerings_setup
)


# {T}, Sacrifice: Search your library for a basic land, put it onto the battlefield tapped.
def evolving_wilds_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    from src.cards.interceptor_helpers import make_activated_ability

    def _basic_tutor(o: GameObject, st: GameState, targets) -> list[Event]:
        open_library_search(
            st, o.controller, o.id,
            filter_fn=basic_land_filter(),
            destination="battlefield_tapped",
            max_count=1,
            shuffle_after=True,
            optional=True,
            prompt="Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
        )
        return []

    make_activated_ability(
        obj, "{T}, Sacrifice this land", _basic_tutor,
        description="Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
    )
    return []


EVOLVING_WILDS = make_land(
    name="Evolving Wilds",
    text="{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
    setup_interceptors=evolving_wilds_setup,
)


MARAUDING_MAKO = make_creature(
    name="Marauding Mako",
    power=1, toughness=1,
    mana_cost="{R}",
    colors={Color.RED},
    subtypes={"Pirate", "Shark"},
    text="Whenever you discard one or more cards, put that many +1/+1 counters on this creature.\nCycling {2} ({2}, Discard this card: Draw a card.)",
    rarity="uncommon",
)


MARAUDING_MAKO.setup_in_hand = make_cycling_setup("{2}")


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


def _emit_self_counters(obj: GameObject, amount: int) -> list[Event]:
    """Helper: put N +1/+1 counters on self."""
    return [Event(
        type=EventType.COUNTER_ADDED,
        payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': amount},
        source=obj.id, controller=obj.controller,
    )]


def afterburner_expert_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Afterburner Expert (battlefield half) — Exhaust: +1/+1 counters x2."""
    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return _emit_self_counters(o, 2)
    make_exhaust_ability(
        obj, cost="{2}{G}{G}", effect_fn=_effect,
        description="{2}{G}{G}: Put two +1/+1 counters on this creature.",
    )
    return []


AFTERBURNER_EXPERT = make_creature(
    name="Afterburner Expert",
    power=4, toughness=2,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Artificer", "Goblin"},
    text="Exhaust — {2}{G}{G}: Put two +1/+1 counters on this creature. (Activate each exhaust ability only once.)\nWhenever you activate an exhaust ability, return this card from your graveyard to the battlefield.",
    rarity="rare",
    setup_interceptors=afterburner_expert_setup,
)


def afterburner_expert_in_graveyard_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Afterburner Expert (graveyard half).

    "Whenever you activate an exhaust ability, return Afterburner Expert from
    your graveyard to the battlefield."

    Returns an interceptor that fires on any exhaust activation by the card's
    controller while this card is in the graveyard.
    """
    def _trigger_effect(event: Event, st: GameState) -> list[Event]:
        # Defensive: fire only if the source object still exists and is in GY.
        current = st.objects.get(obj.id)
        if current is None or current.zone != ZoneType.GRAVEYARD:
            return []
        return [Event(
            type=EventType.RETURN_FROM_GRAVEYARD,
            payload={
                'object_id': obj.id,
                'controller': obj.controller,
                'player': obj.controller,
                'destination': 'battlefield',
            },
            source=obj.id,
            controller=obj.controller,
        )]

    return [make_activate_exhaust_trigger(
        obj, _trigger_effect,
        controller_only=True,
        while_in_zone=ZoneType.GRAVEYARD,
    )]


AFTERBURNER_EXPERT.setup_in_graveyard = afterburner_expert_in_graveyard_setup


# {1}{B}: Return this card from your graveyard to the battlefield tapped.
def reassembling_skeleton_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    return []


REASSEMBLING_SKELETON = make_creature(
    name="Reassembling Skeleton",
    power=1, toughness=1,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Skeleton", "Warrior"},
    text="{1}{B}: Return this card from your graveyard to the battlefield tapped.",
    setup_interceptors=reassembling_skeleton_setup,
)


def reassembling_skeleton_gy_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}{B}: Return this card from your graveyard to the battlefield tapped.

    Graveyard-activated recursion via RETURN_FROM_GRAVEYARD
    (handler moves the card to battlefield); we then emit TAP on the
    just-returned object.
    """
    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        if o.zone != ZoneType.GRAVEYARD:
            return []
        return [
            Event(
                type=EventType.RETURN_FROM_GRAVEYARD,
                payload={'object_id': o.id, 'player': o.controller},
                source=o.id, controller=o.controller,
            ),
            Event(
                type=EventType.TAP,
                payload={'object_id': o.id},
                source=o.id, controller=o.controller,
            ),
        ]
    make_activated_ability(
        obj, cost="{1}{B}", effect_fn=_effect,
        description="Return this card from your graveyard to the battlefield tapped",
    )
    return []


REASSEMBLING_SKELETON.setup_in_graveyard = reassembling_skeleton_gy_setup


_TWIN_BOLT_REQS = [
    TargetRequirement(
        filter=_any_target_filter(),
        count=2,
        count_type='up_to',
        label="Allocate Twin Bolt's 2 damage among 1-2 targets",
        divide_amount=2,
    ),
]


twin_bolt_resolve = make_divide_damage_resolve(
    "Twin Bolt",
    total_damage=2,
    target_filter=_any_target_filter(),
    min_targets=1,
    max_targets=2,
)


TWIN_BOLT = make_instant(
    name="Twin Bolt",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Twin Bolt deals 2 damage divided as you choose among one or two targets.",
    rarity="common",
    resolve=twin_bolt_resolve,
    # cast-time divide_allocation prompt.
    target_requirements=_TWIN_BOLT_REQS,
)


# Flying / If a source you control would deal damage to an opponent or permanent an opponent controls, it deals double that damage instead.
def twinflame_tyrant_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Damage from your sources to opponents (or their permanents) is doubled.

    Wired through ``make_replacement_effect`` (the generic "if X would happen,
    Y instead" primitive). The filter requires DAMAGE events whose source is
    controlled by Twinflame's controller AND whose target is an opponent or a
    permanent controlled by an opponent. The replacement is a single DAMAGE
    event with ``amount * 2``. The marker pin on the new event prevents
    Twinflame from re-doubling its own output.
    """
    src_controller = obj.controller
    src_id = obj.id

    def damage_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.DAMAGE:
            return False
        amount = event.payload.get('amount', 0)
        if amount <= 0:
            return False
        # Source must be controlled by Twinflame's controller.
        damage_source_id = event.source or event.payload.get('source')
        damage_source = state.objects.get(damage_source_id) if damage_source_id else None
        if not damage_source or damage_source.controller != src_controller:
            return False
        # Target must be an opponent or an opponent's permanent.
        target_id = event.payload.get('target')
        if target_id in state.players:
            return target_id != src_controller
        target_obj = state.objects.get(target_id) if target_id else None
        if target_obj is None:
            return False
        return target_obj.controller != src_controller

    def double_damage(event: Event, state: GameState) -> Event:
        new_event = event.copy()
        new_event.payload['amount'] = int(event.payload.get('amount', 0)) * 2
        new_event.payload['_doubled_by'] = src_id
        return new_event

    return make_replacement_effect(
        obj,
        event_filter=damage_filter,
        replace_fn=double_damage,
        duration='permanent',
        apply_once_per_event=True,
    )


TWINFLAME_TYRANT = make_creature(
    name="Twinflame Tyrant",
    power=3, toughness=5,
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    subtypes={"Dragon"},
    text="Flying\nIf a source you control would deal damage to an opponent or a permanent an opponent controls, it deals double that damage instead.",
    setup_interceptors=twinflame_tyrant_setup,
)


# If a creature you control would deal damage, it deals double instead.
def gratuitous_violence_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """If a creature you control would deal damage to a permanent or player, it deals double instead.

    Wired through ``make_replacement_effect`` (the generic "if X would happen,
    Y instead" primitive). Filter: DAMAGE event whose source is a creature
    controlled by Gratuitous Violence's controller AND whose target is a
    permanent or player. Replacement: ``amount * 2``. The marker pin prevents
    Gratuitous Violence from re-doubling its own output.
    """
    src_controller = obj.controller
    src_id = obj.id

    def damage_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.DAMAGE:
            return False
        amount = event.payload.get('amount', 0)
        if amount <= 0:
            return False
        # Source must be a creature you control.
        damage_source_id = event.source or event.payload.get('source')
        damage_source = state.objects.get(damage_source_id) if damage_source_id else None
        if damage_source is None:
            return False
        if damage_source.controller != src_controller:
            return False
        if CardType.CREATURE not in damage_source.characteristics.types:
            return False
        # Target must be a permanent or a player. (Players are by id in
        # ``state.players``; permanents are GameObjects on the battlefield.)
        target_id = event.payload.get('target')
        if target_id in state.players:
            return True
        target_obj = state.objects.get(target_id) if target_id else None
        if target_obj is None:
            return False
        return target_obj.zone == ZoneType.BATTLEFIELD

    def double_damage(event: Event, state: GameState) -> Event:
        new_event = event.copy()
        new_event.payload['amount'] = int(event.payload.get('amount', 0)) * 2
        new_event.payload['_doubled_by'] = src_id
        return new_event

    return make_replacement_effect(
        obj,
        event_filter=damage_filter,
        replace_fn=double_damage,
        duration='permanent',
        apply_once_per_event=True,
    )


GRATUITOUS_VIOLENCE = make_enchantment(
    name="Gratuitous Violence",
    mana_cost="{2}{R}{R}{R}",
    colors={Color.RED},
    text="If a creature you control would deal damage to a permanent or player, it deals double that damage instead.",
    setup_interceptors=gratuitous_violence_setup,
)


def ral_crackling_wit_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Ral, Crackling Wit (BLB) — proof-of-concept for the planeswalker
    loyalty framework.

    Text:
      Whenever you cast a noncreature spell, put a loyalty counter on Ral.
      +1: Create a 1/1 blue and red Otter creature token with prowess.
      −3: Draw three cards, then discard two cards.
      −10: Draw three cards. You get an emblem with "Instant and sorcery
           spells you cast have storm." (Whenever you cast an instant or
           sorcery spell, copy it for each spell cast before it this turn.)

    Wiring:
      - ``make_planeswalker_setup(obj, starting_loyalty=4)`` installs the
        ETB-loyalty trigger, damage-to-loyalty redirection, the once-per-turn
        lockout, and the zero-loyalty SBA hook.
      - One ``make_loyalty_ability`` per ``+N: ...`` / ``-N: ...`` line.
      - The "Whenever you cast a noncreature spell" trigger is preserved as a
        regular spell-cast trigger.
      - The −10 emblem effect is too plane-specific to model in the engine
        today; we resolve the "Draw three cards" half and leave the emblem
        as an engine gap.
    """
    setup = make_planeswalker_setup(obj, starting_loyalty=4)

    # Static trigger: cast a noncreature spell -> +1 loyalty.
    def noncreature_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type not in (EventType.CAST, EventType.SPELL_CAST):
            return False
        caster = event.payload.get('caster') or event.controller
        if caster != source.controller:
            return False
        types = set(event.payload.get('types', []))
        return CardType.CREATURE not in types

    def loyalty_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.COUNTER_ADDED,
                      payload={'object_id': obj.id,
                               'counter_type': 'loyalty', 'amount': 1},
                      source=obj.id)]
    setup.append(make_spell_cast_trigger(obj, loyalty_effect, filter_fn=noncreature_filter))

    # +1: Create a 1/1 blue and red Otter creature token with prowess.
    def plus1_effect(o: GameObject, st: GameState, targets: list) -> list[Event]:
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={
                'controller': o.controller,
                'token_type': 'Creature',
                'name': 'Otter',
                'power': 1, 'toughness': 1,
                'colors': {Color.BLUE, Color.RED},
                'subtypes': {'Otter'},
                'keywords': ['prowess'],
            },
            source=o.id,
            controller=o.controller,
        )]
    make_loyalty_ability(
        obj, cost=+1, effect_fn=plus1_effect, ability_id="+1",
        description="+1: Create a 1/1 blue/red Otter token with prowess.",
    )

    # −3: Draw three cards, then discard two cards.
    def minus3_effect(o: GameObject, st: GameState, targets: list) -> list[Event]:
        return [
            Event(type=EventType.DRAW,
                  payload={'player': o.controller, 'count': 3},
                  source=o.id, controller=o.controller),
            Event(type=EventType.DISCARD_CHOICE,
                  payload={'player': o.controller, 'count': 2},
                  source=o.id, controller=o.controller),
        ]
    make_loyalty_ability(
        obj, cost=-3, effect_fn=minus3_effect, ability_id="-3",
        description="-3: Draw three cards, then discard two cards.",
    )

    # −10: Draw three cards. You get an emblem with "Whenever you cast an
    # instant or sorcery, this emblem deals 4 damage to any target."
    #
    # NOTE: Printed text is "Instant and sorcery spells you cast have storm."
    # Storm copy semantics aren't modelled by the engine; we substitute an
    # equivalent-power "deals 4 damage on each instant/sorcery cast" emblem
    # so the framework is exercised without claiming storm is implemented.
    # The emblem is built via the W15 emblem framework
    # (make_emblem_setup) and persists across turns.
    def minus10_effect(o: GameObject, st: GameState, targets: list) -> list[Event]:
        from src.cards.interceptor_helpers import make_emblem_setup
        from src.engine.emblem import make_emblem_damage_target_react
        controller = o.controller

        def _instant_or_sorcery_cast(event: Event, st2: GameState, emblem) -> bool:
            if event.type not in (EventType.CAST, EventType.SPELL_CAST):
                return False
            caster = event.payload.get('caster') or event.controller
            if caster != emblem.controller:
                return False
            types = set(event.payload.get('types', []))
            return CardType.INSTANT in types or CardType.SORCERY in types

        def _emblem_statics(emblem, state):
            # W22-aware triggered ability: queues a TriggeredStackItem and
            # opens a PendingChoice (interactive) or auto-targets the first
            # opponent (auto-resolve mode for tests).
            return [make_emblem_damage_target_react(
                emblem,
                event_filter=_instant_or_sorcery_cast,
                amount=4,
                description="Ral emblem: deal 4 to any target",
            )]

        emblem_setup_fn = make_emblem_setup(
            source_card_name="Ral, Crackling Wit",
            text='Whenever you cast an instant or sorcery, this emblem deals 4 damage to any target.',
            static_effects_fn=_emblem_statics,
            name="Ral Emblem",
        )

        events: list[Event] = [
            Event(type=EventType.DRAW,
                  payload={'player': controller, 'count': 3},
                  source=o.id, controller=controller),
        ]
        events.extend(emblem_setup_fn(st, controller, o.id))
        return events

    make_loyalty_ability(
        obj, cost=-10, effect_fn=minus10_effect, ability_id="-10",
        description='-10: Draw three cards. Get an emblem (instant/sorcery -> 4 damage).',
    )

    return setup


RAL_CRACKLING_WIT = make_planeswalker(
    name="Ral, Crackling Wit",
    mana_cost="{2}{U}{R}",
    colors={Color.RED, Color.BLUE},
    loyalty=4,
    subtypes={"Ral"},
    supertypes={"Legendary"},
    text="Whenever you cast a noncreature spell, put a loyalty counter on Ral.\n+1: Create a 1/1 blue and red Otter creature token with prowess.\n−3: Draw three cards, then discard two cards.\n−10: Draw three cards. You get an emblem with \"Instant and sorcery spells you cast have storm.\" (Whenever you cast an instant or sorcery spell, copy it for each spell cast before it this turn.)",
    setup_interceptors=ral_crackling_wit_setup,
)


# --- Anti-Venom, Horrifying Healer ---
# "When Anti-Venom enters, return target creature card from your graveyard to the battlefield.
#  Damage to him is prevented and replaced with +1/+1 counters."
def antivenom_horrifying_healer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    # ETB: reanimate (engine gap: targeted graveyard reanimate not wired)
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return []  # engine gap: targeted reanimate from graveyard

    interceptors = [make_etb_trigger(obj, etb_effect)]

    # Damage prevention -> counter replacement
    def dmg_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.DAMAGE:
            return False
        return event.payload.get('target') == obj.id

    def dmg_handler(event: Event, state: GameState) -> InterceptorResult:
        amount = event.payload.get('amount', 0)
        # Replace damage with counters
        new_events = []
        if amount > 0:
            new_events.append(Event(
                type=EventType.COUNTER_ADDED,
                payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': amount},
                source=obj.id
            ))
        return InterceptorResult(action=InterceptorAction.PREVENT, new_events=new_events)

    interceptors.append(Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.PREVENT,
        filter=dmg_filter,
        handler=dmg_handler,
        duration='while_on_battlefield'
    ))
    return interceptors


ANTIVENOM_HORRIFYING_HEALER = make_creature(
    name="Anti-Venom, Horrifying Healer",
    power=5, toughness=5,
    mana_cost="{W}{W}{W}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Hero", "Symbiote"},
    supertypes={"Legendary"},
    text="When Anti-Venom enters, if he was cast, return target creature card from your graveyard to the battlefield.\nIf damage would be dealt to Anti-Venom, prevent that damage and put that many +1/+1 counters on him.",
    setup_interceptors=antivenom_horrifying_healer_setup,
)


# {1}{B}, Sacrifice a creature: You gain 1 life and draw a card.
def vampiric_rites_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}{B}, Sacrifice a creature: You gain 1 life and draw a card."""
    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        return [
            Event(type=EventType.LIFE_CHANGE,
                  payload={'player': o.controller, 'amount': 1},
                  source=o.id, controller=o.controller),
            Event(type=EventType.DRAW,
                  payload={'player': o.controller, 'count': 1},
                  source=o.id, controller=o.controller),
        ]
    make_activated_ability(
        obj, cost="{1}{B}, Sacrifice a creature", effect_fn=_effect,
        description="Gain 1 life and draw a card",
    )
    return []


VAMPIRIC_RITES = make_enchantment(
    name="Vampiric Rites",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="{1}{B}, Sacrifice a creature: You gain 1 life and draw a card.",
    setup_interceptors=vampiric_rites_setup,
)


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


WANDERBRINE_TRAPPER = make_creature(
    name="Wanderbrine Trapper",
    power=2, toughness=1,
    mana_cost="{W}",
    colors={Color.WHITE},
    subtypes={"Merfolk", "Scout"},
    text="{1}, {T}, Tap another untapped creature you control: Tap target creature an opponent controls.",
    setup_interceptors=wanderbrine_trapper_setup,
)


def gristle_glutton_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}, Blight 1: Discard a card. If you do, draw a card.

    The blight-1 cost (-1/-1 counter on a creature you control) isn't enforced
    by the cost framework yet. The basic loot is wired.
    """
    from src.cards.interceptor_helpers import make_loot_ability
    make_loot_ability(obj, cost="{T}, Blight 1",
                      description="Discard a card; if you do, draw a card")
    return []


GRISTLE_GLUTTON = make_creature(
    name="Gristle Glutton",
    power=1, toughness=3,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Scout"},
    text="{T}, Blight 1: Discard a card. If you do, draw a card. (To blight 1, put a -1/-1 counter on a creature you control.)",
    setup_interceptors=gristle_glutton_setup
)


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


def ravine_raider_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}{B}: This creature gets +1/+1 until end of turn."""
    make_pump_self_ability(obj, cost="{1}{B}", power_mod=1, toughness_mod=1)
    return []


RAVINE_RAIDER = make_creature(
    name="Ravine Raider",
    power=1, toughness=1,
    mana_cost="{B}",
    colors={Color.BLACK},
    subtypes={"Lizard", "Rogue"},
    text="Menace (This creature can't be blocked except by two or more creatures.)\n{1}{B}: This creature gets +1/+1 until end of turn.",
    setup_interceptors=ravine_raider_setup,
)


# --- Temporal Champion (#191) ---
def temporal_champion_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Vigilance, flying. Whenever Temporal Champion deals combat damage to a player, put a time counter on target permanent."""
    def damage_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.PUT_TIME_COUNTER,
            payload={'controller': obj.controller},
            source=obj.id
        )]
    return [make_damage_trigger(obj, damage_effect, combat_only=True)]


TEMPORAL_CHAMPION = make_creature(
    name="Temporal Champion",
    power=4,
    toughness=4,
    mana_cost="{2}{W}{U}",
    colors={Color.WHITE, Color.BLUE},
    subtypes={"Human", "Knight"},
    text="Vigilance, flying. Whenever Temporal Champion deals combat damage to a player, put a time counter on target permanent.",
    setup_interceptors=temporal_champion_setup
)


def grand_abolisher_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """During your turn, your opponents can't cast spells or activate abilities."""

    def filter_fn(event: Event, state: GameState) -> bool:
        # Only during our turn
        if state.active_player != obj.controller:
            return False
        # Block opponent spells and activations
        if event.type not in (EventType.CAST, EventType.SPELL_CAST, EventType.ACTIVATE):
            return False
        # Only block opponents
        return event.controller != obj.controller

    def handler_fn(event: Event, state: GameState) -> InterceptorResult:
        return InterceptorResult(action=InterceptorAction.PREVENT)

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.PREVENT,
        filter=filter_fn,
        handler=handler_fn,
        duration='while_on_battlefield'
    )]


GRAND_ABOLISHER = make_creature(
    name="Grand Abolisher",
    power=2, toughness=2,
    mana_cost="{W}{W}",
    colors={Color.WHITE},
    subtypes={"Cleric", "Human"},
    text="During your turn, your opponents can't cast spells or activate abilities of artifacts, creatures, or enchantments.",
    rarity="mythic",
    setup_interceptors=grand_abolisher_setup,
)


def kaito_bane_of_nightmares_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Planeswalker — wire the standard PW machinery (ETB loyalty counters,
    damage->loyalty redirect, once-per-turn loyalty-activation lockout).

    Ninjutsu, the "becomes a 3/4 Ninja during your turn while it has
    loyalty" rider, and the bespoke +1/0/-2 loyalty abilities are
    engine gaps. The base PW framework still benefits from being wired
    (state-based 0-loyalty destruction, damage redirect)."""
    from src.engine.planeswalker import make_planeswalker_setup
    return make_planeswalker_setup(obj, starting_loyalty=4)


KAITO_BANE_OF_NIGHTMARES = make_planeswalker(
    name="Kaito, Bane of Nightmares",
    mana_cost="{2}{U}{B}",
    colors={Color.BLACK, Color.BLUE},
    loyalty=4,
    subtypes={"Kaito"},
    supertypes={"Legendary"},
    text="Ninjutsu {1}{U}{B} ({1}{U}{B}, Return an unblocked attacker you control to hand: Put this card onto the battlefield from your hand tapped and attacking.)\nDuring your turn, as long as Kaito has one or more loyalty counters on him, he's a 3/4 Ninja creature and has hexproof.\n+1: You get an emblem with \"Ninjas you control get +1/+1.\"\n0: Surveil 2. Then draw a card for each opponent who lost life this turn.\n−2: Tap target creature. Put two stun counters on it.",
    setup_interceptors=kaito_bane_of_nightmares_setup,
)


# Flying / When this creature enters, search your library for a card, put it into your hand, then shuffle.
def runescarred_demon_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return open_library_search(
            state, obj.controller, obj.id,
            filter_fn=any_card_filter(),
            destination="hand",
            shuffle_after=True,
            optional=False,
            min_count=1,
            prompt="Search your library for a card and put it into your hand.",
        )
    return [make_etb_trigger(obj, effect_fn)]


RUNESCARRED_DEMON = make_creature(
    name="Rune-Scarred Demon",
    power=6, toughness=6,
    mana_cost="{5}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Demon"},
    text="Flying\nWhen this creature enters, search your library for a card, put it into your hand, then shuffle.",
    setup_interceptors=runescarred_demon_setup,
)


def huatlis_final_strike_resolve(targets: list, state: GameState) -> list[Event]:
    """Resolve Huatli's Final Strike:
    targets[0][0] is your creature (+1/+0), targets[1][0] is opponent's creature
    that takes damage equal to your creature's power."""
    stack_zone = state.zones.get('stack')
    caster_id = None
    spell_id = None
    if stack_zone:
        for obj_id in stack_zone.objects:
            obj = state.objects.get(obj_id)
            if obj and obj.name == "Huatli's Final Strike":
                caster_id = obj.controller
                spell_id = obj.id
                break
    if caster_id is None:
        caster_id = state.active_player
    if spell_id is None:
        spell_id = "huatlis_final_strike_spell"

    if not targets or len(targets) < 2 or not targets[0] or not targets[1]:
        return []
    own_tid, _ = normalize_target(targets[0][0], state)
    opp_tid, _ = normalize_target(targets[1][0], state)
    own = state.objects.get(own_tid)
    if not own or own.zone != ZoneType.BATTLEFIELD:
        return []

    power = (own.characteristics.power or 0) + 1
    return [
        Event(
            type=EventType.PT_MODIFICATION,
            payload={'object_id': own_tid, 'power_mod': 1, 'toughness_mod': 0,
                     'duration': 'end_of_turn'},
            source=spell_id, controller=caster_id,
        ),
        Event(
            type=EventType.DAMAGE,
            payload={'target_id': opp_tid, 'amount': power, 'is_combat': False},
            source=spell_id, controller=caster_id,
        ),
    ]


HUATLIS_FINAL_STRIKE = make_instant(
    name="Huatli's Final Strike",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="Target creature you control gets +1/+0 until end of turn. It deals damage equal to its power to target creature an opponent controls.",
    resolve=huatlis_final_strike_resolve,
    target_requirements=[
        target_creature(count=1, controller='you'),
        target_creature(count=1, controller='opponent'),
    ],
)


def _foundations_abrade_burn(state, caster_id, spell_id, targets=None):
    """Abrade mode 1: 3 damage to target creature."""
    if not targets:
        return []
    tid = targets[0].id
    return [Event(
        type=EventType.DAMAGE,
        payload={
            'target': tid, 'amount': 3,
            'source': spell_id, 'is_combat': False,
        },
        source=spell_id, controller=caster_id,
    )]


def _foundations_abrade_destroy(state, caster_id, spell_id, targets=None):
    """Abrade mode 2: destroy target artifact."""
    if not targets:
        return []
    tid = targets[0].id
    return [Event(
        type=EventType.OBJECT_DESTROYED,
        payload={'object_id': tid},
        source=spell_id, controller=caster_id,
    )]


ABRADE = make_instant(
    name="Abrade",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Choose one —\n• Abrade deals 3 damage to target creature.\n• Destroy target artifact.",
    resolve=make_modal_resolve(
        "Abrade",
        modes=[
            ModeSpec(
                "Abrade deals 3 damage to target creature",
                _foundations_abrade_burn,
                target_requirement=target_creature(count=1),
            ),
            ModeSpec(
                "Destroy target artifact",
                _foundations_abrade_destroy,
                target_requirement=TargetRequirement(
                    filter=TargetFilter(types={CardType.ARTIFACT}),
                    count=1, label="target artifact",
                ),
            ),
        ],
        min_modes=1, max_modes=1,
    ),
)


AQUATIC_ALCHEMIST = make_creature(
    name="Aquatic Alchemist",
    power=1, toughness=3,
    mana_cost="{1}{U} // {2}{U}",
    colors={Color.BLUE},
    subtypes={"//", "Elemental", "Sorcery"},
    text="",
)


LYS_ALANA_DIGNITARY = make_creature(
    name="Lys Alana Dignitary",
    power=2, toughness=3,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Advisor", "Elf"},
    text="As an additional cost to cast this spell, behold an Elf or pay {2}. (To behold an Elf, choose an Elf you control or reveal an Elf card from your hand.)\n{T}: Add {G}{G}. Activate only if there is an Elf card in your graveyard.",
)


COUNTRY_ROADS = make_land(
    name="Country Roads",
    text="This land enters tapped unless you control a Mount or Vehicle.\n{T}: Add {W}.\n{1}{W}, {T}, Sacrifice this land: Create a 1/1 colorless Pilot creature token with \"This token saddles Mounts and crews Vehicles as though its power were 2 greater.\" Activate only as a sorcery.",
    rarity="uncommon",
)


FRONTIER_BIVOUAC = make_land(
    name="Frontier Bivouac",
    text="This land enters tapped.\n{T}: Add {G}, {U}, or {R}.",
    rarity="uncommon",
)


COLOSSADACTYL = make_creature(
    name="Colossadactyl",
    power=4, toughness=5,
    mana_cost="{2}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Dinosaur"},
    text="Reach, trample",
)


def survey_mechan_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Flying; hexproof; {10},sac: 3 dmg to any target + target player draws 3 + gains 3 life."""
    # engine gap: activated ability with sacrifice cost + dynamic cost reduction
    # (X = differently-named lands you control). Flying/hexproof come from card text.
    return []


SURVEY_MECHAN = make_artifact_creature(
    name="Survey Mechan",
    power=1, toughness=3,
    mana_cost="{4}",
    colors=set(),
    subtypes={"Robot"},
    text="Flying\nHexproof (This creature can't be the target of spells or abilities your opponents control.)\n{10}, Sacrifice this creature: It deals 3 damage to any target. Target player draws three cards and gains 3 life. This ability costs {X} less to activate, where X is the number of differently named lands you control.",
    setup_interceptors=survey_mechan_setup,
)


# Heritage Druid - {G} Creature
HERITAGE_DRUID = make_creature(
    name="Heritage Druid",
    power=1,
    toughness=1,
    mana_cost="{G}",
    colors={Color.GREEN},
    subtypes={"Elf", "Druid"},
    # POLISH-PASS (2026-05-29): cost reworded to the engine-payable {T} form
    # (see _heritage_druid_setup) — the old "Tap three untapped Elves" cost was
    # unpayable and infinitely re-activatable, hanging every Elf game.
    text="{T}: Add {G}{G}{G}. Activate only if you control three or more untapped Elves."
)


def _tlac_water_pouch_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """ETB: scry 1 + gain life per Wizard (a Waterbender's reserve)."""
    def effect(event: Event, st: GameState) -> list[Event]:
        wiz = sum(
            1
            for _oid in (st.zones.get('battlefield').objects if st.zones.get('battlefield') else [])
            for _o in [st.objects.get(_oid)]
            if _o and _o.controller == obj.controller
            and _o.characteristics
            and 'Wizard' in (_o.characteristics.subtypes or set())
        )
        events = [Event(type=EventType.SCRY,
                        payload={'player': obj.controller, 'amount': 1, 'zone': ZoneType.LIBRARY},
                        source=obj.id, controller=obj.controller),
                  Event(type=EventType.LIFE_CHANGE,
                        payload={'player': obj.controller, 'amount': max(1, wiz + 1), 'zone': ZoneType.BATTLEFIELD},
                        source=obj.id, controller=obj.controller)]
        return events
    return [make_etb_trigger(obj, effect)]


WATER_POUCH = make_artifact(
    name="Water Pouch",
    mana_cost="{1}",
    text="Water Pouch enters with three water counters on it. {T}, Remove a water counter: Add {U}. {T}, Remove a water counter: Target creature doesn't untap during its controller's next untap step.",
    setup_interceptors=_tlac_water_pouch_setup,
)


TIME_CAPSULE = make_artifact(
    name="Time Capsule",
    mana_cost="{2}",
    text="Time Capsule enters with three charge counters on it. {T}, Remove a charge counter: Add {C}{C}. When the last charge counter is removed, sacrifice Time Capsule and draw two cards.",
)


TATOOINE = make_land(
    name="Tatooine",
    text="{T}: Add {C}. {1}, {T}: Add {R}{R}.",
)


def buried_treasure_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}, sac: any color. {5}, exile from GY: discover 5 (sorcery)."""
    def effect_fn(event: Event, state: GameState) -> list[Event]:
        # engine gap: activated abilities with sacrifice / graveyard-exile costs
        return []
    return [make_etb_trigger(obj, effect_fn)]


BURIED_TREASURE = make_artifact(
    name="Buried Treasure",
    mana_cost="{2}",
    text="{T}, Sacrifice this artifact: Add one mana of any color.\n{5}, Exile this card from your graveyard: Discover 5. Activate only as a sorcery. (Exile cards from the top of your library until you exile a nonland card with mana value 5 or less. Cast it without paying its mana cost or put it into your hand. Put the rest on the bottom in a random order.)",
    subtypes={"Treasure"},
    setup_interceptors=buried_treasure_setup,
)


def ether_ff_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Ether: activated ability with delayed copy trigger (stub)."""
    # engine gap: activated abilities + delayed spell copy not modular
    return []


ETHER = make_artifact(
    name="Ether",
    mana_cost="{3}{U}",
    text="{T}, Exile this artifact: Add {U}. When you next cast an instant or sorcery spell this turn, copy that spell. You may choose new targets for the copy.",
    setup_interceptors=ether_ff_setup,
)


def mirror_entity_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{X}: your creatures become X/X until end of turn, by adding what each lacks."""
    def become_x(o, st, targets, x_value=0):
        x = int(x_value or 0)
        return [Event(type=EventType.PT_MODIFICATION, source=o.id, controller=o.controller, payload={
                    'object_id': c.id, 'power_mod': x - get_power(c, st), 'toughness_mod': x - get_toughness(c, st),
                    'duration': 'end_of_turn'})
                for c in st.objects.values()
                if c.zone == ZoneType.BATTLEFIELD and c.controller == o.controller and is_creature(c, st)]
    make_activated_ability(obj, "{X}", become_x, description="Creatures you control have base P/T X/X until end of turn")
    return []


MIRROR_ENTITY = make_creature(
    name="Mirror Entity",
    power=1,
    toughness=1,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Shapeshifter"},
    text="Changeling. {X}: Until end of turn, creatures you control have base power and toughness X/X and gain all creature types.",
    setup_interceptors=mirror_entity_setup,
)


def johann_apprentice_sorcerer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Once each turn, you may cast an instant or sorcery spell from the top of your library."""
    [permission] = make_castable_from_library_top(obj)
    on_top = permission.filter

    def is_one(card) -> bool:
        return card is not None and bool(card.characteristics.types & {CardType.INSTANT, CardType.SORCERY})

    def may_cast(event: Event, state: GameState) -> bool:
        return (obj.id not in state.turn_data.get('johann_cast', ())
                and is_one(state.objects.get(event.payload.get('card_id'))) and on_top(event, state))

    def was_cast(event: Event, state: GameState) -> bool:
        return (event.type == EventType.CAST and event.payload.get('from_zone_type') == ZoneType.LIBRARY
                and event.payload.get('caster') == obj.controller and is_one(state.objects.get(event.payload.get('card_id'))))

    def that_was_it(event: Event, state: GameState) -> InterceptorResult:
        state.turn_data.setdefault('johann_cast', set()).add(obj.id)
        return InterceptorResult(action=InterceptorAction.PASS)

    permission.filter = may_cast
    return [permission, Interceptor(id=new_id(), source=obj.id, controller=obj.controller, priority=InterceptorPriority.REACT,
                                    filter=was_cast, handler=that_was_it, duration='while_on_battlefield')]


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


CARDS: dict[str, CardDefinition] = {
    **ALL_CARDS,
    **{card.name: card for card in list(vars().values()) if isinstance(card, CardDefinition)},
}
