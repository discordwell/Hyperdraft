"""Colourless cards of the Magic decks."""

from src.cards.card_factories import make_artifact, make_planeswalker
from src.cards.interceptor_helpers import aimed, make_as_enters, make_etb_trigger, mana_value, open_library_search, treasure_token
from src.engine import (
    CardType, Event, EventType, GameObject, GameState, Interceptor, InterceptorAction, InterceptorPriority,
    InterceptorResult, new_id, ZoneType,
)
from src.engine.activated import register_activated_ability
from src.engine.cast_permission import make_castable_from_zone
from src.engine.mana import ManaCost, ManaType
from src.engine.pending_choice_helpers import create_choice_and_resolve
from src.engine.planeswalker import make_loyalty_ability, make_planeswalker_setup
from src.engine.turn_state import _get_rng


def _shuffles_back(o: GameObject, st: GameState, lands: bool = True) -> int:
    """The graveyard of ``o``'s controller, or its nonland cards, shuffled into the library. How many cards that were."""
    me = o.controller
    cards = [oid for oid in st.zones[f"graveyard_{me}"].objects if lands or CardType.LAND not in st.objects[oid].characteristics.types]
    for oid in cards:
        st._game.emit(Event(type=EventType.ZONE_CHANGE, source=o.id, controller=me, payload={
            'object_id': oid, 'from_zone_type': ZoneType.GRAVEYARD, 'to_zone_type': ZoneType.LIBRARY}))
    library = st.zones[f"library_{me}"].objects
    _get_rng(st).shuffle(library)
    return sum(oid in library for oid in cards)


def elixir_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters tapped. {5}, {T}, exile it: your graveyard's nonland cards are shuffled into your library, 1 life for each."""
    def refill(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(type=EventType.LIFE_CHANGE, payload={'player': o.controller, 'amount': _shuffles_back(o, st, lands=False)},
                      source=o.id, controller=o.controller)]

    register_activated_ability(obj, cost="{5}, {T}, Exile this artifact", effect_fn=refill,
                               description="{5}, {T}, Exile this artifact: Shuffle all nonland cards from your graveyard into "
                                           "your library. You gain that much life.")
    return [make_as_enters(obj, lambda event, st: [Event(type=EventType.TAP, payload={'object_id': obj.id}, source=obj.id)])]


ELIXIR = make_artifact(
    name="Elixir",
    mana_cost="{1}",
    text="This artifact enters tapped.\n{5}, {T}, Exile this artifact: Shuffle all nonland cards from your graveyard into your library. You gain life equal to the number of cards shuffled into your library this way.",
    rarity="uncommon",
    setup_interceptors=elixir_setup,
)


def feldons_cane_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}, exile it: your graveyard is shuffled into your library."""
    def refill(o: GameObject, st: GameState, targets) -> list[Event]:
        _shuffles_back(o, st)
        return []

    register_activated_ability(obj, cost="{T}, Exile this artifact", effect_fn=refill,
                               description="{T}, Exile this artifact: Shuffle your graveyard into your library.")
    return []


FELDONS_CANE = make_artifact(
    name="Feldon's Cane",
    mana_cost="{1}",
    text="{T}, Exile this artifact: Shuffle your graveyard into your library.",
    rarity="uncommon",
    setup_interceptors=feldons_cane_setup,
)


def monument_to_endurance_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you discard a card: a mode not yet chosen this turn — draw a
    card, a Treasure, or each opponent loses 3 life."""
    modes = ("Draw a card.", "Create a Treasure token.", "Each opponent loses 3 life.")

    def mode_events(index: int, st: GameState) -> list[Event]:
        me = obj.controller
        if index == 0:
            return [Event(type=EventType.DRAW, payload={'player': me, 'amount': 1}, source=obj.id)]
        if index == 1:
            return [treasure_token(me, obj.id)]
        return [Event(type=EventType.LIFE_CHANGE, payload={'player': pid, 'amount': -3}, source=obj.id)
                for pid in st.players if pid != me]

    def discarded(event: Event, st: GameState) -> bool:
        if event.type != EventType.DISCARD or obj.zone != ZoneType.BATTLEFIELD:
            return False
        card = st.objects.get(event.payload.get('object_id'))
        return card is not None and card.zone != ZoneType.HAND and card.owner == obj.controller

    def choose(event: Event, st: GameState) -> list[Event]:
        key = f"monument_to_endurance:{obj.id}"
        used = st.turn_data.setdefault(key, set())
        left = [i for i in range(len(modes)) if i not in used]
        if not left:
            return []

        def chosen(choice, selected, s2: GameState) -> list[Event]:
            index = selected[0] if selected else None
            if index not in left:
                return []
            used.add(index)
            return mode_events(index, s2)

        lowest = min(st.players[pid].life for pid in st.players if pid != obj.controller)
        pick = 2 if 2 in left and lowest <= 3 else left[0]
        return create_choice_and_resolve(
            st, choice_type="modal", player_id=obj.controller,
            prompt="Monument to Endurance: choose one that hasn't been chosen this turn",
            options=[{"index": i, "text": modes[i]} for i in left],
            source_id=obj.id, handler=chosen, heuristic_pick=[pick],
        )

    return [Interceptor(id=new_id(), source=obj.id, controller=obj.controller, priority=InterceptorPriority.REACT,
                        filter=discarded, duration='while_on_battlefield', is_triggered_ability=True, effect_fn=choose,
                        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=choose(e, s)))]


MONUMENT_TO_ENDURANCE = make_artifact(
    name="Monument to Endurance",
    mana_cost="{3}",
    text="Whenever you discard a card, choose one that hasn't been chosen this turn —\n• Draw a card.\n• Create a Treasure token.\n• Each opponent loses 3 life.",
    rarity="rare",
    setup_interceptors=monument_to_endurance_setup,
)


def soulguide_lantern_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: exile a card from a graveyard. {T}, sacrifice: exile each
    opponent's graveyard. {1}, {T}, sacrifice: draw a card."""
    def exile(oid: str, source_id: str) -> Event:
        return Event(type=EventType.ZONE_CHANGE,
                     payload={'object_id': oid, 'from_zone_type': ZoneType.GRAVEYARD, 'to_zone_type': ZoneType.EXILE},
                     source=source_id)

    def enters(event: Event, st: GameState) -> list[Event]:
        cards = [o for o in st.objects.values() if o.zone == ZoneType.GRAVEYARD]
        if not cards:
            return []
        theirs = [o for o in cards if o.owner != obj.controller]
        return create_choice_and_resolve(
            st, choice_type="target", player_id=obj.controller,
            prompt="Soul-Guide Lantern: exile a card from a graveyard",
            options=[{"id": o.id, "label": o.name, "name": o.name} for o in cards],
            source_id=obj.id, handler=lambda c, sel, s2: [exile(sel[0], obj.id)] if sel else [],
            heuristic_pick=[(theirs or cards)[0].id],
        )

    def exile_their_graveyards(o: GameObject, st: GameState, targets) -> list[Event]:
        return [exile(oid, o.id) for pid in st.players if pid != o.controller
                for oid in list(st.zones[f"graveyard_{pid}"].objects)]

    def draw(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(type=EventType.DRAW, payload={'player': o.controller, 'amount': 1}, source=o.id)]

    register_activated_ability(obj, cost="{T}, Sacrifice this artifact", effect_fn=exile_their_graveyards,
                               description="{T}, Sacrifice this artifact: Exile each opponent's graveyard.")
    register_activated_ability(obj, cost="{1}, {T}, Sacrifice this artifact", effect_fn=draw,
                               description="{1}, {T}, Sacrifice this artifact: Draw a card.")
    return [aimed(make_etb_trigger(obj, enters))]


SOULGUIDE_LANTERN = make_artifact(
    name="Soul-Guide Lantern",
    mana_cost="{1}",
    text="When this artifact enters, exile target card from a graveyard.\n{T}, Sacrifice this artifact: Exile each opponent's graveyard.\n{1}, {T}, Sacrifice this artifact: Draw a card.",
    setup_interceptors=soulguide_lantern_setup,
)


def ugin_eye_of_the_storms_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Cast triggers that exile a coloured permanent; +2, 0 and −11 as
    registered loyalty abilities."""
    def exile_a_coloured_permanent(st: GameState) -> list[Event]:
        coloured = [o for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD and o.characteristics.colors]
        if not coloured:
            return []
        theirs = sorted((o for o in coloured if o.controller != obj.controller), key=mana_value, reverse=True)

        def exile(choice, selected, s2: GameState) -> list[Event]:
            target = s2.objects.get(selected[0]) if selected else None
            if target is None or target.zone != ZoneType.BATTLEFIELD:
                return []
            return [Event(type=EventType.ZONE_CHANGE,
                          payload={'object_id': target.id, 'from_zone_type': ZoneType.BATTLEFIELD,
                                   'to_zone_type': ZoneType.EXILE}, source=obj.id)]

        return create_choice_and_resolve(
            st, choice_type="target", player_id=obj.controller,
            prompt="Ugin: exile up to one permanent that's one or more colors",
            options=[{"id": o.id, "label": o.name, "name": o.name} for o in coloured],
            source_id=obj.id, min_choices=0, max_choices=1, handler=exile,
            heuristic_pick=[theirs[0].id] if theirs else [],
        )

    def this_cast(event: Event, st: GameState) -> bool:
        return event.type == EventType.CAST and event.payload.get('spell_id') == obj.id

    def colourless_cast(event: Event, st: GameState) -> bool:
        return (event.type == EventType.CAST and obj.zone == ZoneType.BATTLEFIELD
                and (event.payload.get('caster') or event.controller) == obj.controller
                and not event.payload.get('colors'))

    def when(filter_fn, duration: str) -> Interceptor:
        return Interceptor(
            id=new_id(), source=obj.id, controller=obj.controller, priority=InterceptorPriority.REACT, filter=filter_fn,
            handler=lambda event, st: InterceptorResult(action=InterceptorAction.REACT,
                                                        new_events=exile_a_coloured_permanent(st)),
            duration=duration, is_triggered_ability=True, effect_fn=lambda event, st: exile_a_coloured_permanent(st),
            description="Exile up to one coloured permanent", aims=True)

    def plus_two(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(type=EventType.LIFE_CHANGE, payload={'player': o.controller, 'amount': 3}, source=o.id),
                Event(type=EventType.DRAW, payload={'player': o.controller, 'amount': 1}, source=o.id)]

    def zero(o: GameObject, st: GameState, targets) -> list[Event]:
        st._game.mana_system.produce_mana(o.controller, ManaType.COLORLESS, 3, source_id=o.id)
        return []

    def minus_eleven(o: GameObject, st: GameState, targets) -> list[Event]:
        def free_casts(choice, moved, s2: GameState) -> list[Event]:
            for oid in moved:
                card = s2.objects.get(oid)
                if card is None:
                    continue
                s2._game.emit(Event(type=EventType.ZONE_CHANGE,
                                    payload={'object_id': oid, 'from_zone_type': card.zone,
                                             'to_zone_type': ZoneType.EXILE}, source=o.id))
                for ic in make_castable_from_zone(o, target_card_id=oid, zone=ZoneType.EXILE,
                                                  duration='end_of_turn', cost_modifier=ManaCost()):
                    ic.timestamp = s2.next_timestamp()
                    s2.interceptors[ic.id] = ic
            return []

        return open_library_search(
            st, o.controller, o.id,
            filter_fn=lambda c, s3: not c.characteristics.colors and CardType.LAND not in c.characteristics.types,
            destination="hand", shuffle_after=True, optional=True, max_count=99, on_chosen=free_casts,
            prompt="Ugin: search for any number of colorless nonland cards to exile",
        )

    make_loyalty_ability(obj, cost=2, ability_id="+2", effect_fn=plus_two,
                         description="+2: You gain 3 life and draw a card.")
    make_loyalty_ability(obj, cost=0, ability_id="0", effect_fn=zero, description="0: Add {C}{C}{C}.")
    make_loyalty_ability(obj, cost=-11, ability_id="-11", effect_fn=minus_eleven,
                         description="−11: Exile any number of colorless nonland cards from your library; cast them free this turn.")
    return make_planeswalker_setup(obj, 7) + [when(this_cast, 'forever'), when(colourless_cast, 'while_on_battlefield')]


UGIN_EYE_OF_THE_STORMS = make_planeswalker(
    name="Ugin, Eye of the Storms",
    mana_cost="{7}",
    colors=set(),
    loyalty=7,
    subtypes={"Ugin"},
    supertypes={"Legendary"},
    text="When you cast this spell, exile up to one target permanent that's one or more colors.\nWhenever you cast a colorless spell, exile up to one target permanent that's one or more colors.\n+2: You gain 3 life and draw a card.\n0: Add {C}{C}{C}.\n−11: Search your library for any number of colorless nonland cards, exile them, then shuffle. Until end of turn, you may cast those cards without paying their mana costs.",
    rarity="mythic",
    setup_interceptors=ugin_eye_of_the_storms_setup,
)
