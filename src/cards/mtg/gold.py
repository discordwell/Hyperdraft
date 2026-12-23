"""Cards of two or more colours of the Magic decks."""

from typing import Optional

from src.cards.card_factories import make_instant, make_sorcery
from src.cards.interceptor_helpers import (
    counter_unless_paid, legal_target_ids, make_death_trigger, make_dynamic_pt_boost, make_spell_cast_trigger, make_ward,
    may_discard_then, resolving, target_id_groups, topmost_spell,
)
from src.engine import CardType, Color, Event, EventType, GameObject, GameState, Interceptor, make_creature, ZoneType
from src.engine.spell_resolve import _first_target
from src.engine.targeting import permanent_filter, target_any, target_spell, TargetFilter, TargetRequirement
from .shared import caster_and_spell, lessons_in_graveyard, return_to_owners_hand


def abandon_attachments_resolve(targets: list, state: GameState) -> list[Event]:
    caster_id, spell_id = caster_and_spell(state, "Abandon Attachments")
    return may_discard_then(
        caster_id, state, spell_id, "Abandon Attachments: discard a card to draw two?",
        lambda st: [Event(type=EventType.DRAW, payload={'player': caster_id, 'amount': 2}, source=spell_id)],
    )


ABANDON_ATTACHMENTS = make_instant(
    name="Abandon Attachments",
    mana_cost="{1}{U/R}",
    colors={Color.RED, Color.BLUE},
    text="You may discard a card. If you do, draw two cards.",
    subtypes={"Lesson"},
    resolve=abandon_attachments_resolve,
)


_PERMANENT_TYPES = {CardType.CREATURE, CardType.ARTIFACT, CardType.ENCHANTMENT, CardType.PLANESWALKER,
                    CardType.LAND, CardType.INSTANT, CardType.SORCERY}


def dragonfly_swarm_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Ward {1}. Its power is the number of noncreature, nonland cards in your graveyard. Dies with a Lesson there: draw."""
    def cards_spent(source: GameObject, target: GameObject, st: GameState) -> tuple[int, int]:
        return sum(not {CardType.CREATURE, CardType.LAND} & st.objects[oid].characteristics.types
                   for oid in st.zones[f'graveyard_{target.controller}'].objects), 0

    def learned(event: Event, st: GameState) -> list[Event]:
        if not lessons_in_graveyard(st, obj.controller):
            return []
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id, controller=obj.controller)]

    return [make_ward(obj, mana_cost="{1}"), make_death_trigger(obj, learned),
            *make_dynamic_pt_boost(obj, cards_spent, lambda target, st: target.id == obj.id)]


DRAGONFLY_SWARM = make_creature(
    name="Dragonfly Swarm",
    power=0, toughness=3,
    mana_cost="{1}{U}{R}",
    colors={Color.BLUE, Color.RED},
    subtypes={"Dragon", "Insect"},
    text="Flying, ward {1} (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {1}.)\nThis creature's power is equal to the number of noncreature, nonland cards in your graveyard.\nWhen this creature dies, if there's a Lesson card in your graveyard, draw a card.",
    rarity="uncommon",
    setup_interceptors=dragonfly_swarm_setup,
)


def jeskai_revelation_resolve(targets: list, state: GameState) -> list[Event]:
    spell = resolving(state, "Jeskai Revelation")
    if spell is None:
        return []
    me = spell.controller
    groups = target_id_groups(targets) + [[], []]
    events = []
    for oid in groups[0]:
        events += return_to_owners_hand(oid, state, spell.id)
    for tid in groups[1]:       # what it has just returned takes no damage
        if tid in state.players or (tid not in groups[0] and tid in state.objects and state.objects[tid].zone == ZoneType.BATTLEFIELD):
            events.append(Event(type=EventType.DAMAGE,
                                payload={'target': tid, 'amount': 4, 'is_combat': False,
                                         'is_player': tid in state.players, 'source': spell.id},
                                source=spell.id, controller=me))
    for _ in range(2):
        events.append(Event(type=EventType.CREATE_TOKEN,
                            payload={'controller': me, 'token_type': 'Creature', 'name': 'Monk',
                                     'power': 1, 'toughness': 1, 'colors': {Color.WHITE},
                                     'subtypes': {'Monk'}, 'keywords': ['prowess']},
                            source=spell.id))
    events.append(Event(type=EventType.DRAW, payload={'player': me, 'amount': 2}, source=spell.id))
    events.append(Event(type=EventType.LIFE_CHANGE, payload={'player': me, 'amount': 4}, source=spell.id))
    return events


JESKAI_REVELATION = make_instant(
    name="Jeskai Revelation",
    mana_cost="{4}{U}{R}{W}",
    colors={Color.BLUE, Color.RED, Color.WHITE},
    text="Return target spell or permanent to its owner's hand. Jeskai Revelation deals 4 damage to any target. Create two 1/1 white Monk creature tokens with prowess. Draw two cards. You gain 4 life.",
    rarity="mythic",
    resolve=jeskai_revelation_resolve,
    target_requirements=[
        TargetRequirement(
            filter=TargetFilter(types=_PERMANENT_TYPES, zones=[ZoneType.BATTLEFIELD, ZoneType.STACK],
                                exclude_self=True),
            label="target spell or permanent"),
        target_any(),
    ],
)


def lightning_helix_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Lightning Helix: Lightning Helix deals 3 damage to any target and you gain 3 life.

    The target was chosen as it was cast and is checked as it resolves
    (``legal_target_ids``): with no legal target it does nothing, so no life
    is gained (CR 608.2b).
    """
    spell = topmost_spell(state)
    ids = legal_target_ids(state, spell, targets)
    if spell is None or not ids:
        return []
    return [
        Event(type=EventType.DAMAGE,
              payload={'target': ids[0], 'amount': 3, 'source': spell.id, 'is_combat': False},
              source=spell.id, controller=spell.controller),
        Event(type=EventType.LIFE_CHANGE, payload={'player': spell.controller, 'amount': 3},
              source=spell.id, controller=spell.controller),
    ]


LIGHTNING_HELIX = make_instant(
    name="Lightning Helix",
    mana_cost="{R}{W}",
    colors={Color.RED, Color.WHITE},
    text="Lightning Helix deals 3 damage to any target and you gain 3 life.",
    resolve=lightning_helix_resolve,
    target_requirements=[target_any(count=1)],
)


def _nonland_permanent_filter(obj: GameObject, state: GameState) -> bool:
    """Match permanents on the battlefield whose type isn't land."""
    return CardType.LAND not in obj.characteristics.types


def _first_target_id(targets, state: GameState) -> Optional[str]:
    """Pull the first chosen target id from the engine's targets shape."""
    t = _first_target(targets)
    return t.id if t is not None else None


def maelstrom_pulse_resolve(targets: list, state: GameState) -> list[Event]:
    """Resolve Maelstrom Pulse: destroy target nonland permanent and all other
    battlefield permanents sharing its name.

    Phase 5b: ``targets`` is the engine's chosen-target shape
    (``list[list[Target]]``). We:
      1. Look up the chosen target object.
      2. Read its printed name.
      3. Iterate all battlefield objects and emit ``OBJECT_DESTROYED`` for
         every nonland permanent matching that name (including the target
         itself). Tokens / permanents with a different name are unaffected.

    Name match is exact and case-sensitive (matches MTG name semantics —
    "Maelstrom Pulse" destroys all copies named exactly the same).
    """
    tid = _first_target_id(targets, state)
    if tid is None:
        return []
    target = state.objects.get(tid)
    if target is None or target.zone != ZoneType.BATTLEFIELD:
        return []
    target_name = getattr(target, 'name', None)
    if target_name is None:
        chars = getattr(target, 'characteristics', None)
        target_name = getattr(chars, 'name', None) if chars is not None else None
    if not target_name:
        return []

    spell = topmost_spell(state)
    source_id = spell.id if spell else None

    events: list[Event] = []
    seen: set[str] = set()
    for obj in state.objects.values():
        if obj.id in seen:
            continue
        if obj.zone != ZoneType.BATTLEFIELD:
            continue
        # Skip lands (the spell only destroys NONland permanents). Per CR
        # 110.4 a non-permanent type doesn't end up on the battlefield, so
        # we don't need to filter spells/instants/etc. — just lands.
        if CardType.LAND in obj.characteristics.types:
            continue
        obj_name = getattr(obj, 'name', None)
        if obj_name is None:
            chars = getattr(obj, 'characteristics', None)
            obj_name = getattr(chars, 'name', None) if chars is not None else None
        if obj_name != target_name:
            continue
        seen.add(obj.id)
        events.append(Event(
            type=EventType.OBJECT_DESTROYED,
            payload={'object_id': obj.id},
            source=source_id,
        ))
    return events


MAELSTROM_PULSE = make_sorcery(
    name="Maelstrom Pulse",
    mana_cost="{1}{B}{G}",
    colors={Color.BLACK, Color.GREEN},
    text="Destroy target nonland permanent and all other permanents with the same name as that permanent.",
    resolve=maelstrom_pulse_resolve,
    target_requirements=[
        TargetRequirement(
            filter=permanent_filter(custom_filter=_nonland_permanent_filter),
            count=1,
            label="target nonland permanent",
        ),
    ],
)


def no_more_lies_resolve(targets: list, state: GameState) -> list[Event]:
    """
    No More Lies: Counter target spell unless its controller pays {3}.
    If that spell is countered this way, exile it instead of putting it into its owner's graveyard.

    The target was chosen as No More Lies was cast and is checked as it
    resolves (``legal_target_ids``): a spell no longer on the stack is not
    countered, and nothing is asked. Its controller is asked to pay ("pay
    {3}?" is not a target).
    """
    spell = topmost_spell(state)
    ids = legal_target_ids(state, spell, targets)
    target = state.objects.get(ids[0]) if ids else None
    if spell is None or target is None:
        return []
    return counter_unless_paid(state, spell_id=target.id, payer=target.controller, source_id=spell.id,
                               mana_cost="{3}", exile=True)


NO_MORE_LIES = make_instant(
    name="No More Lies",
    mana_cost="{W}{U}",
    colors={Color.BLUE, Color.WHITE},
    text="Counter target spell unless its controller pays {3}. If that spell is countered this way, exile it instead of putting it into its owner's graveyard.",
    resolve=no_more_lies_resolve,
    target_requirements=[target_spell()],
)


def spider_manifestation_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.UNTAP,
            payload={'object_id': obj.id},
            source=obj.id
        )]
    return [make_spell_cast_trigger(obj, effect_fn, mana_value_min=4)]


SPIDER_MANIFESTATION = make_creature(
    name="Spider Manifestation",
    power=2, toughness=2,
    mana_cost="{1}{R/G}",
    colors={Color.GREEN, Color.RED},
    subtypes={"Avatar", "Spider"},
    text="Reach\n{T}: Add {R} or {G}.\nWhenever you cast a spell with mana value 4 or greater, untap this creature.",
    setup_interceptors=spider_manifestation_setup,
)
