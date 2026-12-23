"""White cards of the Magic decks."""

from src.cards.card_factories import make_instant, make_sorcery
from src.cards.interceptor_helpers import (
    clue_token, exile_until_this_leaves, legal_target_ids, make_etb_trigger, make_keyword_grant, make_static_pt_boost, map_token,
    mana_value, other_creatures_with_subtype, resolving, topmost_spell, treasure_token, what_it_exiled_returns,
)
from src.engine import (
    CardType, Color, Event, EventType, GameObject, GameState, Interceptor, InterceptorAction, InterceptorPriority,
    InterceptorResult, make_artifact, make_creature, make_enchantment, new_id, ZoneType,
)
from src.engine.activated import register_activated_ability
from src.engine.bending import make_waterbend_activated_ability
from src.engine.queries import SEALED, get_types, is_creature
from src.engine.targeting import TargetFilter, TargetRequirement


def aangs_iceberg_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: exile up to one other nonland permanent until this leaves.
    Waterbend {3}: sacrifice this; if you do, scry 2."""
    def sacrifice_and_scry(o: GameObject, st: GameState, targets) -> list[Event]:
        if o.zone != ZoneType.BATTLEFIELD:
            return []
        return [Event(type=EventType.SACRIFICE, payload={'object_id': o.id, 'player': o.controller}, source=o.id),
                Event(type=EventType.SCRY, payload={'player': o.controller, 'amount': 2}, source=o.id)]

    make_waterbend_activated_ability(
        obj, waterbend_cost="{3}", effect_fn=sacrifice_and_scry,
        description="Waterbend {3}: Sacrifice this enchantment. If you do, scry 2.",
    )
    return exile_until_this_leaves(
        obj, "Aang's Iceberg: exile up to one other target nonland permanent",
        TargetRequirement(
            filter=TargetFilter(
                types={CardType.CREATURE, CardType.ARTIFACT, CardType.ENCHANTMENT, CardType.PLANESWALKER},
                exclude_self=True,
                custom_filter=lambda o, st: CardType.LAND not in o.characteristics.types,
            ),
            count=1, count_type='up_to', optional=True,
            label="up to one other target nonland permanent",
        ),
        optional=True,
    )


AANGS_ICEBERG = make_enchantment(
    name="Aang's Iceberg",
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    text="Flash\nWhen this enchantment enters, exile up to one other target nonland permanent until this enchantment leaves the battlefield.\nWaterbend {3}: Sacrifice this enchantment. If you do, scry 2. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)",
    setup_interceptors=aangs_iceberg_setup,
)


def authority_of_the_consuls_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Opposing creatures enter tapped, and you gain 1 life for each."""
    ways = (EventType.ZONE_CHANGE, EventType.OBJECT_CREATED, EventType.CREATE_TOKEN)      # a card; a token, by either

    def on_the_way(event: Event, st: GameState) -> bool:
        """Before it is there: a creature that would enter under an opponent's control."""
        if event.type == EventType.ZONE_CHANGE:
            card = st.objects.get(event.payload.get('object_id'))
            return (card is not None and event.payload.get('to_zone_type') == ZoneType.BATTLEFIELD
                    and card.controller != obj.controller and CardType.CREATURE in card.characteristics.types)
        if event.type not in ways or event.payload.get('controller') == obj.controller:
            return False
        return CardType.CREATURE in ((event.payload.get('token_data') or event.payload).get('types') or {CardType.CREATURE})

    def enters_tapped(event: Event, st: GameState) -> InterceptorResult:
        tapped = event.copy()
        tapped.payload['tapped'] = True
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=tapped)

    def entered(event: Event, st: GameState) -> list[GameObject]:
        ids = event.payload.get('object_ids') or [event.payload.get('object_id')]
        return [o for o in map(st.objects.get, ids) if o is not None and o.zone == ZoneType.BATTLEFIELD
                and o.controller != obj.controller and CardType.CREATURE in o.characteristics.types]

    def there(event: Event, st: GameState, _: GameObject) -> bool:
        return event.type in ways and event.payload.get('to_zone_type', ZoneType.BATTLEFIELD) == ZoneType.BATTLEFIELD and bool(entered(event, st))

    def gain(event: Event, st: GameState) -> list[Event]:
        return [Event(type=EventType.LIFE_CHANGE, payload={'player': obj.controller, 'amount': 1}, source=obj.id,
                      controller=obj.controller) for _ in entered(event, st)]

    return [Interceptor(id=new_id(), source=obj.id, controller=obj.controller, priority=InterceptorPriority.TRANSFORM,
                        filter=on_the_way, handler=enters_tapped, duration='while_on_battlefield'),
            make_etb_trigger(obj, gain, there)]


AUTHORITY_OF_THE_CONSULS = make_enchantment(
    name="Authority of the Consuls",
    mana_cost="{W}",
    colors={Color.WHITE},
    text="Creatures your opponents control enter tapped.\nWhenever a creature an opponent controls enters, you gain 1 life.",
    rarity="rare",
    setup_interceptors=authority_of_the_consuls_setup,
)


def beza_the_bounding_spring_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: for each of lands, life, creatures and cards in hand the opponent has more of, what the card gives for it."""
    def comes_level(event: Event, st: GameState) -> list[Event]:
        me = obj.controller
        foe = next(p for p in st.players if p != me)

        def has(player: str, kind: CardType) -> int:
            return sum(o.controller == player and o.zone == ZoneType.BATTLEFIELD and kind in get_types(o, st)
                       for o in st.objects.values())

        events = []
        if has(foe, CardType.LAND) > has(me, CardType.LAND):
            events.append(treasure_token(me, obj.id))
        if st.players[foe].life > st.players[me].life:
            events.append(Event(type=EventType.LIFE_CHANGE, payload={'player': me, 'amount': 4}, source=obj.id, controller=me))
        if has(foe, CardType.CREATURE) > has(me, CardType.CREATURE):
            events += [Event(type=EventType.CREATE_TOKEN, source=obj.id, controller=me, payload={
                'controller': me, 'name': 'Fish', 'power': 1, 'toughness': 1, 'colors': {Color.BLUE},
                'types': {CardType.CREATURE}, 'subtypes': {'Fish'}, 'is_token': True}) for _ in range(2)]
        if len(st.zones[f'hand_{foe}'].objects) > len(st.zones[f'hand_{me}'].objects):
            events.append(Event(type=EventType.DRAW, payload={'player': me, 'amount': 1}, source=obj.id, controller=me))
        return events

    return [make_etb_trigger(obj, comes_level)]


BEZA_THE_BOUNDING_SPRING = make_creature(
    name="Beza, the Bounding Spring",
    power=4, toughness=5,
    mana_cost="{2}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Elemental", "Elk"},
    supertypes={"Legendary"},
    text="When Beza enters, create a Treasure token if an opponent controls more lands than you. You gain 4 life if an opponent has more life than you. Create two 1/1 blue Fish creature tokens if an opponent controls more creatures than you. Draw a card if an opponent has more cards in hand than you.",
    rarity="mythic",
    setup_interceptors=beza_the_bounding_spring_setup,
)


def clarion_conqueror_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Activated abilities of artifacts, creatures, and planeswalkers can't be activated."""
    kinds = {CardType.ARTIFACT, CardType.CREATURE, CardType.PLANESWALKER}
    return [make_keyword_grant(obj, [SEALED], lambda target, st: target.zone == ZoneType.BATTLEFIELD and bool(kinds & get_types(target, st)))]


CLARION_CONQUEROR = make_creature(
    name="Clarion Conqueror",
    power=3, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Dragon"},
    text="Flying\nActivated abilities of artifacts, creatures, and planeswalkers can't be activated.",
    rarity="rare",
    setup_interceptors=clarion_conqueror_setup,
)


def day_of_judgment_resolve(targets, state: GameState) -> list[Event]:
    """Destroy all creatures."""
    events: list[Event] = []
    for obj_id, obj in list(state.objects.items()):
        if obj.zone != ZoneType.BATTLEFIELD:
            continue
        if is_creature(obj, state):
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': obj_id},
            ))
    return events


DAY_OF_JUDGMENT = make_sorcery(
    name="Day of Judgment",
    mana_cost="{2}{W}{W}",
    colors={Color.WHITE},
    text="Destroy all creatures.",
    resolve=day_of_judgment_resolve,
)


def get_lost_resolve(targets: list, state: GameState) -> list[Event]:
    """Destroy target creature, enchantment, or planeswalker. Its controller
    creates two Map tokens (``map_token``: artifacts with "{1}, {T}, Sacrifice
    this token: Target creature you control explores. Activate only as a
    sorcery.").

    The target was chosen as Get Lost was cast and is checked as it resolves
    (``legal_target_ids``): with no legal target it does nothing, so no Maps
    are made."""
    spell = topmost_spell(state)
    ids = legal_target_ids(state, spell, targets)
    target = state.objects.get(ids[0]) if ids else None
    if spell is None or target is None:
        return []
    return [Event(type=EventType.OBJECT_DESTROYED, payload={'object_id': target.id}, source=spell.id),
            map_token(target.controller, spell.id), map_token(target.controller, spell.id)]


GET_LOST = make_instant(
    name="Get Lost",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="Destroy target creature, enchantment, or planeswalker. Its controller creates two Map tokens. (They're artifacts with \"{1}, {T}, Sacrifice this token: Target creature you control explores. Activate only as a sorcery.\")",
    resolve=get_lost_resolve,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(types={
            CardType.CREATURE, CardType.ENCHANTMENT, CardType.PLANESWALKER,
        }),
        count=1, label="target creature, enchantment, or planeswalker",
    )],
)


def lyra_dawnbringer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Other Angels you control get +1/+1 and have lifelink."""
    angels = other_creatures_with_subtype(obj, "Angel")
    return [*make_static_pt_boost(obj, 1, 1, angels), make_keyword_grant(obj, ['lifelink'], angels)]


LYRA_DAWNBRINGER = make_creature(
    name="Lyra Dawnbringer",
    power=5, toughness=5,
    mana_cost="{3}{W}{W}",
    colors={Color.WHITE},
    subtypes={"Angel"},
    supertypes={"Legendary"},
    text="Flying\nFirst strike (This creature deals combat damage before creatures without first strike.)\nLifelink (Damage dealt by this creature also causes you to gain that much life.)\nOther Angels you control get +1/+1 and have lifelink.",
    rarity="mythic",
    setup_interceptors=lyra_dawnbringer_setup,
)


def no_witnesses_resolve(targets, state: GameState) -> list[Event]:
    """Each player who controls the most creatures investigates. Then destroy all creatures."""
    spell = resolving(state, "No Witnesses")
    if spell is None:
        return []
    creatures = [o for o in state.objects.values() if o.zone == ZoneType.BATTLEFIELD and is_creature(o, state)]
    many = {pid: sum(o.controller == pid for o in creatures) for pid in state.players}
    clues = [clue_token(pid, spell.id) for pid, n in many.items() if n == max(many.values())]
    return clues + [Event(type=EventType.OBJECT_DESTROYED, payload={'object_id': o.id}, source=spell.id,
                          controller=spell.controller) for o in creatures]


NO_WITNESSES = make_sorcery(
    name="No Witnesses",
    mana_cost="{2}{W}{W}",
    colors={Color.WHITE},
    text="Each player who controls the most creatures investigates. Then destroy all creatures. (To investigate, create a Clue token. It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")",
    rarity="rare",
    resolve=no_witnesses_resolve,
)


def pinnacle_starcage_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: exile every artifact and creature with mana value 2 or less until this leaves. {6}{W}{W}: what it exiled
    goes to the graveyard, a 2/2 Robot for each, and this is sacrificed."""
    def enters(event: Event, st: GameState) -> list[Event]:
        if obj.zone != ZoneType.BATTLEFIELD:
            return []       # it left before this resolved: nothing is exiled
        small = [o.id for o in st.objects.values()
                 if o.zone == ZoneType.BATTLEFIELD and mana_value(o) <= 2
                 and {CardType.ARTIFACT, CardType.CREATURE} & get_types(o, st)]
        obj.state.exiled_with_source = small
        return [Event(type=EventType.ZONE_CHANGE, source=obj.id,
                      payload={'object_id': oid, 'from_zone_type': ZoneType.BATTLEFIELD, 'to_zone_type': ZoneType.EXILE})
                for oid in small]

    def robots(o: GameObject, st: GameState, targets) -> list[Event]:
        held, o.state.exiled_with_source = [oid for oid in o.state.exiled_with_source
                                            if oid in st.objects and st.objects[oid].zone == ZoneType.EXILE], []
        for oid in held:
            st._game.emit(Event(type=EventType.ZONE_CHANGE, source=o.id, payload={
                'object_id': oid, 'from_zone_type': ZoneType.EXILE, 'to_zone_type': ZoneType.GRAVEYARD}))
        made = sum(st.objects[oid].zone == ZoneType.GRAVEYARD for oid in held)
        return [*(Event(type=EventType.CREATE_TOKEN, source=o.id, controller=o.controller, payload={
                    'controller': o.controller, 'name': 'Robot', 'power': 2, 'toughness': 2, 'colors': set(),
                    'types': {CardType.ARTIFACT, CardType.CREATURE}, 'subtypes': {'Robot'}, 'is_token': True}) for _ in range(made)),
                Event(type=EventType.SACRIFICE, payload={'object_id': o.id, 'player': o.controller}, source=o.id)]

    register_activated_ability(
        obj, cost="{6}{W}{W}", effect_fn=robots,
        description="{6}{W}{W}: Put each card exiled with this artifact into its owner's graveyard, then create a 2/2 colorless Robot artifact creature token for each card put into a graveyard this way. Sacrifice this artifact.")
    return [make_etb_trigger(obj, enters), what_it_exiled_returns(obj)]


PINNACLE_STARCAGE = make_artifact(
    name="Pinnacle Starcage",
    mana_cost="{1}{W}{W}",
    colors={Color.WHITE},
    text="When this artifact enters, exile all artifacts and creatures with mana value 2 or less until this artifact leaves the battlefield.\n{6}{W}{W}: Put each card exiled with this artifact into its owner's graveyard, then create a 2/2 colorless Robot artifact creature token for each card put into a graveyard this way. Sacrifice this artifact.",
    rarity="rare",
    setup_interceptors=pinnacle_starcage_setup,
)


def rest_in_peace_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """If a card or token would be put into a graveyard, exile it instead."""

    # ETB: Exile all graveyards
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events = []
        for player_id in state.players:
            gy_key = f"graveyard_{player_id}"
            gy = state.zones.get(gy_key)
            if gy:
                for card_id in list(gy.objects):
                    events.append(Event(
                        type=EventType.EXILE,
                        payload={'object_id': card_id},
                        source=obj.id,
                        controller=obj.controller
                    ))
        return events

    # make_etb_trigger returns a single Interceptor, not an iterable.
    interceptors = [make_etb_trigger(obj, etb_effect)]

    # Replacement effect: graveyard -> exile
    def replace_filter(event: Event, state: GameState) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        to_zone = event.payload.get('to_zone_type')
        return to_zone == ZoneType.GRAVEYARD

    def replace_handler(event: Event, state: GameState) -> InterceptorResult:
        new_event = event.copy()
        new_event.payload['to_zone_type'] = ZoneType.EXILE
        return InterceptorResult(
            action=InterceptorAction.TRANSFORM,
            transformed_event=new_event
        )

    interceptors.append(Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.TRANSFORM,
        filter=replace_filter,
        handler=replace_handler,
        duration='while_on_battlefield'
    ))

    return interceptors


REST_IN_PEACE = make_enchantment(
    name="Rest in Peace",
    mana_cost="{1}{W}",
    colors={Color.WHITE},
    text="When this enchantment enters, exile all graveyards.\nIf a card or token would be put into a graveyard from anywhere, exile it instead.",
    rarity="mythic",
    setup_interceptors=rest_in_peace_setup,
)


def seam_rip_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    return exile_until_this_leaves(
        obj, "Seam Rip: exile target nonland permanent an opponent controls with mana value 2 or less",
        TargetRequirement(
            filter=TargetFilter(
                types={CardType.CREATURE, CardType.ARTIFACT, CardType.ENCHANTMENT, CardType.PLANESWALKER},
                controller='opponent', mana_value_max=2,
                custom_filter=lambda o, st: CardType.LAND not in o.characteristics.types,
            ),
            label="target nonland permanent an opponent controls with mana value 2 or less",
        ),
        optional=False,
    )


SEAM_RIP = make_enchantment(
    name="Seam Rip",
    mana_cost="{W}",
    colors={Color.WHITE},
    text="When this enchantment enters, exile target nonland permanent an opponent controls with mana value 2 or less until this enchantment leaves the battlefield.",
    setup_interceptors=seam_rip_setup,
)


def _ultima_resolve(targets, state):
    """Destroy all artifacts and creatures. End the turn (the turn's driver does that: src/ai/mtg/port.py)."""
    state.turn_data['end_the_turn'] = True
    events: list[Event] = []
    for obj in state.objects.values():
        if obj.zone != ZoneType.BATTLEFIELD:
            continue
        types = get_types(obj, state)
        if CardType.CREATURE in types or CardType.ARTIFACT in types:
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': obj.id},
            ))
    return events


ULTIMA = make_sorcery(
    name="Ultima",
    mana_cost="{3}{W}{W}",
    colors={Color.WHITE},
    text="Destroy all artifacts and creatures. End the turn. (Exile all spells and abilities from the stack, including this card. The player whose turn it is discards down to their maximum hand size. Damage wears off, and \"this turn\" and \"until end of turn\" effects end.)",
    resolve=_ultima_resolve,
)
