"""Green cards of the Magic decks."""

from src.cards.card_factories import make_artifact_creature, make_planeswalker, make_sorcery
from src.cards.interceptor_helpers import (
    basic_land_filter, left_battlefield, make_activated_ability, make_additional_land_play, make_as_enters,
    make_attack_trigger, make_cost_reduction, make_emblem_setup, make_etb_trigger, make_keyword_grant,
    make_leaves_battlefield_trigger, make_static_pt_boost, make_warp_setup, mana_value, open_library_search,
    resolving, target_ids,
)
from src.engine import (
    CardType, Color, Event, EventType, GameObject, GameState, get_power, get_toughness, has_ability, Interceptor,
    InterceptorAction, InterceptorPriority, InterceptorResult, make_creature, make_enchantment, new_id, ZoneType,
)
from src.engine.activated import register_activated_ability
from src.engine.bending import earthbend, make_earthbend_etb_trigger
from src.engine.mana import ManaType
from src.engine.pending_choice_helpers import create_choice_and_resolve
from src.engine.planeswalker import make_loyalty_ability, make_planeswalker_setup
from src.engine.queries import get_subtypes, has_ability, is_creature
from src.engine.steady import kept
from src.engine.targeting import target_creature, TargetFilter, TargetingSystem, TargetRequirement
from src.engine.turn_state import _get_rng
from .shared import caster_and_spell, on_battlefield


def analyze_the_pollen_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Analyze the Pollen: search your library for a basic land card, or, if
    evidence was collected as it was cast (its own cast, src/engine/priority.py), a
    creature or land card; reveal it, put it into your hand, then shuffle.
    """
    caster_id, spell_id = caster_and_spell(state, "Analyze the Pollen")
    spell = state.objects.get(spell_id)
    if spell is not None and getattr(spell.state, 'evidence_collected', False):
        found, wanted = (lambda o, st: bool({CardType.CREATURE, CardType.LAND} & o.characteristics.types)), "creature or land"
    else:
        found, wanted = basic_land_filter(), "basic land"
    return open_library_search(state, caster_id, spell_id, filter_fn=found, destination='hand', reveal=True,
                               prompt=f"Analyze the Pollen: search for a {wanted} card")


ANALYZE_THE_POLLEN = make_sorcery(
    name="Analyze the Pollen",
    mana_cost="{G}",
    colors={Color.GREEN},
    text="As an additional cost to cast this spell, you may collect evidence 8. (Exile cards with total mana value 8 or greater from your graveyard.)\nSearch your library for a basic land card. If evidence was collected, instead search your library for a creature or land card. Reveal that card, put it into your hand, then shuffle.",
    resolve=analyze_the_pollen_resolve,
)


def badgermole_cub_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, earthbend 1. Whenever you tap a creature for
    mana, add an additional {G}: it hears a TAP whose payload holds
    ``for_mana: True`` (the engine's tap to pay a mana ability's {T}, by hand
    or by auto-pay) on a creature its controller controls, and adds {G}
    through the game's mana system (a mana ability: no stack)."""
    def tapped_for_mana(event: Event, st: GameState) -> bool:
        if event.type != EventType.TAP or not event.payload.get('for_mana'):
            return False
        tapped = st.objects.get(event.payload.get('object_id'))
        return tapped is not None and tapped.controller == obj.controller and is_creature(tapped, st)

    def add_green(event: Event, st: GameState) -> InterceptorResult:
        st._game.mana_system.produce_mana(obj.controller, ManaType.GREEN, 1, source_id=obj.id)
        return InterceptorResult(action=InterceptorAction.REACT)

    return [make_earthbend_etb_trigger(obj, x_amount=1),
            Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                        priority=InterceptorPriority.REACT, filter=tapped_for_mana, handler=add_green,
                        duration='while_on_battlefield')]


BADGERMOLE_CUB = make_creature(
    name="Badgermole Cub",
    power=2, toughness=2,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Badger", "Mole"},
    text="When this creature enters, earthbend 1. (Target land you control becomes a 0/0 creature with haste that's still a land. Put a +1/+1 counter on it. When it dies or is exiled, return it to the battlefield tapped.)\nWhenever you tap a creature for mana, add an additional {G}.",
    setup_interceptors=badgermole_cub_setup,
)


def bristly_bill_spine_sower_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Landfall: +1/+1 counter on target creature; activated counter doubling."""
    def land_etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        target_id = event.payload.get('object_id')
        target = state.objects.get(target_id)
        if not target or target.id == source.id:
            return False
        if CardType.LAND not in target.characteristics.types:
            return False
        return target.controller == source.controller

    def land_etb_effect(event: Event, state: GameState) -> list[Event]:
        legal = TargetingSystem(state).get_legal_targets(target_creature(), obj, obj.controller)
        if not legal:
            return []
        mine = [oid for oid in legal if state.objects[oid].controller == obj.controller]
        return create_choice_and_resolve(
            state, choice_type="target", player_id=obj.controller,
            prompt="Bristly Bill: put a +1/+1 counter on target creature",
            options=[{"id": oid, "label": state.objects[oid].name, "name": state.objects[oid].name} for oid in legal],
            source_id=obj.id,
            handler=lambda c, sel, st: [Event(type=EventType.COUNTER_ADDED,
                                              payload={'object_id': sel[0], 'counter_type': '+1/+1', 'amount': 1},
                                              source=obj.id)] if sel else [],
            heuristic_pick=[(mine or legal)[0]],
        )

    def double(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(type=EventType.COUNTER_ADDED,
                      payload={'object_id': c.id, 'counter_type': '+1/+1', 'amount': c.state.counters['+1/+1']},
                      source=o.id)
                for c in st.objects.values()
                if c.zone == ZoneType.BATTLEFIELD and c.controller == o.controller
                and c.state.counters.get('+1/+1', 0) > 0 and is_creature(c, st)]

    register_activated_ability(obj, cost="{3}{G}{G}", effect_fn=double,
                               description="{3}{G}{G}: Double the number of +1/+1 counters on each creature you control.")
    return [make_etb_trigger(obj, land_etb_effect, land_etb_filter)]


BRISTLY_BILL_SPINE_SOWER = make_creature(
    name="Bristly Bill, Spine Sower",
    power=2, toughness=2,
    mana_cost="{1}{G}",
    colors={Color.GREEN},
    subtypes={"Druid", "Plant"},
    supertypes={"Legendary"},
    text="Landfall — Whenever a land you control enters, put a +1/+1 counter on target creature.\n{3}{G}{G}: Double the number of +1/+1 counters on each creature you control.",
    setup_interceptors=bristly_bill_spine_sower_setup,
)


def craterhoof_behemoth_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: your creatures gain trample and get +X/+X until end of turn,
    X the number of creatures you control."""
    def enters(event: Event, st: GameState) -> list[Event]:
        mine = [o for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD and o.controller == obj.controller
                and is_creature(o, st)]
        x = len(mine)
        events = []
        for o in mine:
            events.append(Event(type=EventType.PT_MODIFICATION,
                                payload={'object_id': o.id, 'power_mod': x, 'toughness_mod': x,
                                         'duration': 'end_of_turn'}, source=obj.id))
            events.append(Event(type=EventType.GRANT_KEYWORD,
                                payload={'object_id': o.id, 'keyword': 'trample', 'duration': 'end_of_turn'},
                                source=obj.id))
        return events
    return [make_etb_trigger(obj, enters)]


CRATERHOOF_BEHEMOTH = make_creature(
    name="Craterhoof Behemoth",
    power=5, toughness=5,
    mana_cost="{5}{G}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Beast"},
    text="Haste\nWhen this creature enters, creatures you control gain trample and get +X/+X until end of turn, where X is the number of creatures you control.",
    rarity="mythic",
    setup_interceptors=craterhoof_behemoth_setup,
)


def earthbender_ascension_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: earthbend 2, then a basic land onto the battlefield tapped.
    Landfall: a quest counter; with four or more, a +1/+1 counter and trample
    until end of turn for a creature you control."""
    def enters(event: Event, st: GameState) -> list[Event]:
        return earthbend(obj, st, 2, then=lambda s2: open_library_search(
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


EARTHBENDER_ASCENSION = make_enchantment(
    name="Earthbender Ascension",
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    text="When this enchantment enters, earthbend 2. Then search your library for a basic land card, put it onto the battlefield tapped, then shuffle.\nLandfall — Whenever a land you control enters, put a quest counter on this enchantment. When you do, if it has four or more quest counters on it, put a +1/+1 counter on target creature you control. It gains trample until end of turn.",
    setup_interceptors=earthbender_ascension_setup,
)


def _lands_of(st: GameState, player_id: str) -> int:
    table = (st.objects[i] for i in st.zones['battlefield'].objects)
    return sum(1 for o in table if o.controller == player_id and CardType.LAND in o.characteristics.types)


def fecund_greenshell_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """With ten or more lands, your creatures get +2/+2. When it or another
    creature of yours with toughness greater than its power enters: the top
    card of your library goes onto the battlefield tapped if it is a land you
    choose to put there, else into your hand."""
    def etb_filter(event: Event, state: GameState, source: GameObject) -> bool:
        # A token enters by OBJECT_CREATED, a card by ZONE_CHANGE.
        if event.type not in (EventType.ZONE_CHANGE, EventType.OBJECT_CREATED):
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering = state.objects.get(event.payload.get('object_id'))
        if not entering:
            return False
        if entering.controller != source.controller:
            return False
        if CardType.CREATURE not in entering.characteristics.types:
            return False
        if entering.id == source.id:
            return True
        return get_toughness(entering, state) > get_power(entering, state)

    def look(event: Event, st: GameState) -> list[Event]:
        library = st.zones.get(f"library_{obj.controller}")
        if not library or not library.objects:
            return []
        top = st.objects[library.objects[0]]

        def move(to_zone: ZoneType, tapped: bool) -> list[Event]:
            payload = {'object_id': top.id, 'from_zone_type': ZoneType.LIBRARY, 'to_zone_type': to_zone}
            if tapped:
                payload['tapped'] = True
            return [Event(type=EventType.ZONE_CHANGE, payload=payload, source=obj.id)]

        if CardType.LAND not in top.characteristics.types:
            return move(ZoneType.HAND, False)

        def chosen(choice, selected, s2: GameState) -> list[Event]:
            if top.zone != ZoneType.LIBRARY:
                return []
            onto = bool(selected and selected[0] is True)
            return move(ZoneType.BATTLEFIELD if onto else ZoneType.HAND, onto)

        return create_choice_and_resolve(
            st, choice_type="shockland", player_id=obj.controller,
            prompt=f"Fecund Greenshell: where does {top.name} go?",
            options=[True, False], says=("Onto the battlefield, tapped", "Into your hand"), source_id=obj.id, handler=chosen, heuristic_pick=[True],
        )

    def ten_lands(target: GameObject, st: GameState) -> bool:
        if target.controller != obj.controller or target.zone != ZoneType.BATTLEFIELD:
            return False
        if not is_creature(target, st):
            return False
        return kept(st, ("lands of", obj.controller), _lands_of, st, obj.controller) >= 10

    return [make_etb_trigger(obj, look, etb_filter)] + make_static_pt_boost(obj, 2, 2, ten_lands)


FECUND_GREENSHELL = make_creature(
    name="Fecund Greenshell",
    power=4, toughness=6,
    mana_cost="{3}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Elemental", "Turtle"},
    text="Reach\nAs long as you control ten or more lands, creatures you control get +2/+2.\nWhenever this creature or another creature you control with toughness greater than its power enters, look at the top card of your library. If it's a land card, you may put it onto the battlefield tapped. Otherwise, put it into your hand.",
    setup_interceptors=fecund_greenshell_setup,
)


def formidable_speaker_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: you may discard a card; if you do, tutor a creature card.
    {1}, {T}: untap another target permanent."""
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
                for oid in target_ids(targets) if on_battlefield(st, oid) and oid != o.id]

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


GENE_POLLINATOR = make_artifact_creature(
    name="Gene Pollinator",
    power=1, toughness=2,
    mana_cost="{G}",
    colors={Color.GREEN},
    subtypes={"Insect", "Robot"},
    text="{T}, Tap an untapped permanent you control: Add one mana of any color.",
)


def icetill_explorer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Extra land per turn; may play lands from GY; landfall: mill 1."""
    interceptors = []

    interceptors.append(make_additional_land_play(obj, count=1))

    # "You may play lands from your graveyard": the engine's permission
    # (state.play_lands_from_graveyard_until, None = no end) is held while an
    # Icetill Explorer of yours is on the battlefield.
    def grant(st: GameState) -> None:
        st.play_lands_from_graveyard_until[obj.controller] = None

    def enters(event: Event, st: GameState) -> list[Event]:
        grant(st)
        return []

    def leaves(event: Event, st: GameState) -> list[Event]:
        others = [o for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD and o.id != obj.id
                  and o.controller == obj.controller and o.name == obj.name]
        if not others:
            st.play_lands_from_graveyard_until.pop(obj.controller, None)
        return []

    if obj.zone == ZoneType.BATTLEFIELD:
        grant(state)
    interceptors.append(make_as_enters(obj, enters))
    interceptors.append(make_leaves_battlefield_trigger(obj, leaves, left_battlefield))

    def landfall_filter(event: Event, state: GameState, source_obj: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        if entering_obj.controller != source_obj.controller:
            return False
        return CardType.LAND in entering_obj.characteristics.types

    def landfall_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.MILL,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]
    interceptors.append(make_etb_trigger(obj, landfall_effect, filter_fn=landfall_filter))
    return interceptors


ICETILL_EXPLORER = make_creature(
    name="Icetill Explorer",
    power=2, toughness=4,
    mana_cost="{2}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Insect", "Scout"},
    text="You may play an additional land on each of your turns.\nYou may play lands from your graveyard.\nLandfall — Whenever a land you control enters, mill a card.",
    setup_interceptors=icetill_explorer_setup,
)


def keeneyed_curator_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}: exile target card from a graveyard, kept as exiled with it. With
    four or more card types among those cards it gets +4/+4 and trample."""
    def _exile_grave_card(o: GameObject, st: GameState, targets) -> list[Event]:
        ids = [getattr(t, 'id', t) for t in targets if t is not None]
        events = []
        for oid in ids[:1]:
            card = st.objects.get(oid)
            if card is None or card.zone != ZoneType.GRAVEYARD:
                continue
            o.state.exiled_with_source = list(o.state.exiled_with_source) + [oid]
            events.append(Event(type=EventType.ZONE_CHANGE,
                                payload={'object_id': oid, 'from_zone_type': ZoneType.GRAVEYARD,
                                         'to_zone_type': ZoneType.EXILE},
                                source=o.id, controller=o.controller))
        return events

    def four_types(target: GameObject, st: GameState) -> bool:
        if target.id != obj.id:
            return False
        kinds = set()
        for oid in obj.state.exiled_with_source:
            card = st.objects.get(oid)
            if card is not None and card.zone == ZoneType.EXILE:
                kinds |= set(card.characteristics.types)
        return len(kinds) >= 4

    make_activated_ability(
        obj,
        cost="{1}",
        effect_fn=_exile_grave_card,
        description="Exile target card from a graveyard",
        target_requirements=[TargetRequirement(filter=TargetFilter(zones=[ZoneType.GRAVEYARD], types=set(CardType)),
                                               label="target card from a graveyard")],
    )
    return make_static_pt_boost(obj, 4, 4, four_types) + [make_keyword_grant(obj, ['trample'], four_types)]


KEENEYED_CURATOR = make_creature(
    name="Keen-Eyed Curator",
    power=3, toughness=3,
    mana_cost="{G}{G}",
    colors={Color.GREEN},
    subtypes={"Raccoon", "Scout"},
    text="As long as there are four or more card types among cards exiled with this creature, it gets +4/+4 and has trample.\n{1}: Exile target card from a graveyard.",
    setup_interceptors=keeneyed_curator_setup,
)


LLANOWAR_ELVES = make_creature(
    name="Llanowar Elves",
    power=1, toughness=1,
    mana_cost="{G}",
    colors={Color.GREEN},
    subtypes={"Druid", "Elf"},
    text="{T}: Add {G}.",
)


def mightform_harmonizer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Landfall: double power of target creature EOT. Warp."""
    def landfall_filter(event: Event, state: GameState, source_obj: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        entering_obj = state.objects.get(entering_id)
        if not entering_obj:
            return False
        if entering_obj.controller != source_obj.controller:
            return False
        return CardType.LAND in entering_obj.characteristics.types

    def double(choice, selected, st: GameState) -> list[Event]:
        target = st.objects.get(selected[0]) if selected else None
        if target is None or target.zone != ZoneType.BATTLEFIELD or target.controller != obj.controller:
            return []
        return [Event(type=EventType.PT_MODIFICATION,
                      payload={'object_id': target.id, 'power_mod': get_power(target, st), 'toughness_mod': 0,
                               'duration': 'end_of_turn'},
                      source=obj.id)]

    def landfall_effect(event: Event, state: GameState) -> list[Event]:
        """Double the power of target creature you control: it gets +X/+0,
        X its power as this resolves. The bot doubles its strongest."""
        legal = [state.objects[oid] for oid in TargetingSystem(state).get_legal_targets(
            target_creature(controller="you"), obj, obj.controller) if oid in state.objects]
        if not legal:
            return []
        strongest = max(legal, key=lambda o: get_power(o, state))
        return create_choice_and_resolve(
            state, choice_type="target", player_id=obj.controller,
            prompt="Mightform Harmonizer: double the power of target creature you control until end of turn",
            options=[{"id": o.id, "label": o.name, "name": o.name} for o in legal],
            source_id=obj.id, handler=double, heuristic_pick=[strongest.id],
        )
    return [make_etb_trigger(obj, landfall_effect, filter_fn=landfall_filter)]


MIGHTFORM_HARMONIZER = make_creature(
    name="Mightform Harmonizer",
    power=4, toughness=4,
    mana_cost="{2}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Druid", "Insect"},
    text="Landfall — Whenever a land you control enters, double the power of target creature you control until end of turn.\nWarp {2}{G} (You may cast this card from your hand for its warp cost. Exile this creature at the beginning of the next end step, then you may cast it from exile on a later turn.)",
    setup_interceptors=make_warp_setup("{2}{G}", inner_setup=mightform_harmonizer_setup),
)


def natures_rhythm_resolve(targets: list, state: GameState, x_value: int = 0) -> list[Event]:
    """Search for a creature card with mana value X or less onto the battlefield."""
    spell = resolving(state, "Nature's Rhythm")
    if spell is None:
        return []
    x = int(x_value or 0)
    return open_library_search(
        state, spell.controller, spell.id,
        filter_fn=lambda o, st: CardType.CREATURE in o.characteristics.types and mana_value(o) <= x,
        destination="battlefield", shuffle_after=True, optional=True, max_count=1,
        prompt=f"Nature's Rhythm: search for a creature card with mana value {x} or less",
    )


NATURES_RHYTHM = make_sorcery(
    name="Nature's Rhythm",
    mana_cost="{X}{G}{G}",
    colors={Color.GREEN},
    text="Search your library for a creature card with mana value X or less, put it onto the battlefield, then shuffle.\nHarmonize {X}{G}{G}{G}{G} (You may cast this card from your graveyard for its harmonize cost. You may tap a creature you control to reduce that cost by an amount of generic mana equal to its power. Then exile this spell.)",
    rarity="rare",
    resolve=natures_rhythm_resolve,
)


def ouroboroid_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """At beginning of combat on your turn, put X +1/+1 counters on each creature you control."""
    def combat_start_filter(event: Event, state: GameState) -> bool:
        return (event.type == EventType.PHASE_START and
                event.payload.get('phase') == 'combat' and
                state.active_player == obj.controller)

    def combat_effect(event: Event, state: GameState) -> list[Event]:
        # Get this creature's power
        power = get_power(obj, state)
        events = []
        for o in state.objects.values():
            if (o.controller == obj.controller and
                o.zone == ZoneType.BATTLEFIELD and
                is_creature(o, state)):
                events.append(Event(
                    type=EventType.COUNTER_ADDED,
                    payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': power},
                    source=obj.id
                ))
        return events

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=combat_start_filter,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.REACT, new_events=combat_effect(e, s)),
        duration='while_on_battlefield',
        is_triggered_ability=True,
        effect_fn=combat_effect,
    )]


OUROBOROID = make_creature(
    name="Ouroboroid",
    power=1, toughness=3,
    mana_cost="{2}{G}{G}",
    colors={Color.GREEN},
    subtypes={"Plant", "Wurm"},
    text="At the beginning of combat on your turn, put X +1/+1 counters on each creature you control, where X is this creature's power.",
    setup_interceptors=ouroboroid_setup,
)


def _treefolk_token_event(source: GameObject) -> Event:
    return Event(
        type=EventType.OBJECT_CREATED,
        payload={
            'name': 'Treefolk', 'controller': source.controller,
            'power': 3, 'toughness': 4,
            'types': [CardType.CREATURE], 'subtypes': ['Treefolk'],
            'colors': [Color.GREEN], 'keywords': ['reach'],
        },
        source=source.id,
    )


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
                and ({'Treefolk', 'Forest'} & get_subtypes(p, st))]

    register_activated_ability(
        obj, cost="{1}{G}, Exile this enchantment", effect_fn=harden,
        description="{1}{G}, Exile this enchantment: Treefolk and Forests you control gain indestructible until end of turn.",
    )
    def forests(card: GameObject, st: GameState) -> int:
        return sum(1 for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD
                   and o.controller == card.owner and 'Forest' in o.characteristics.subtypes)

    return [make_etb_trigger(obj, effect_fn, landfall_filter),
            make_cost_reduction(obj, applies_to=None, amount=forests, self_only=True)]


SAPLING_NURSERY = make_enchantment(
    name="Sapling Nursery",
    mana_cost="{6}{G}{G}",
    colors={Color.GREEN},
    text="Affinity for Forests (This spell costs {1} less to cast for each Forest you control.)\nLandfall — Whenever a land you control enters, create a 3/4 green Treefolk creature token with reach.\n{1}{G}, Exile this enchantment: Treefolk and Forests you control gain indestructible until end of turn.",
    setup_interceptors=sapling_nursery_setup
)


def sazhs_chocobo_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Sazh's Chocobo: Landfall -> +1/+1 counter."""
    def landfall_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type != EventType.ZONE_CHANGE:
            return False
        if event.payload.get('to_zone_type') != ZoneType.BATTLEFIELD:
            return False
        entering_id = event.payload.get('object_id')
        entering = state.objects.get(entering_id)
        if not entering:
            return False
        return (entering.controller == source.controller and
                CardType.LAND in entering.characteristics.types)

    def landfall_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.COUNTER_ADDED,
            payload={'object_id': obj.id, 'counter_type': '+1/+1', 'amount': 1},
            source=obj.id
        )]

    return [make_etb_trigger(obj, landfall_effect, landfall_filter)]


SAZHS_CHOCOBO = make_creature(
    name="Sazh's Chocobo",
    power=0, toughness=1,
    mana_cost="{G}",
    colors={Color.GREEN},
    subtypes={"Bird"},
    text="Landfall — Whenever a land you control enters, put a +1/+1 counter on this creature.",
    setup_interceptors=sazhs_chocobo_setup,
)


def sentinel_of_the_nameless_city_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever this creature enters or attacks, create a Map token."""
    def create_map(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.OBJECT_CREATED,
            payload={
                'name': 'Map Token',
                'controller': obj.controller,
                'types': [CardType.ARTIFACT],
                'subtypes': ['Map'],
                'colors': []
            },
            source=obj.id
        )]
    return [
        make_etb_trigger(obj, create_map),
        make_attack_trigger(obj, create_map)
    ]


SENTINEL_OF_THE_NAMELESS_CITY = make_creature(
    name="Sentinel of the Nameless City",
    power=3, toughness=4,
    mana_cost="{2}{G}",
    colors={Color.GREEN},
    subtypes={"Merfolk", "Scout", "Warrior"},
    text="Vigilance\nWhenever this creature enters or attacks, create a Map token. (It's an artifact with \"{1}, {T}, Sacrifice this token: Target creature you control explores. Activate only as a sorcery.\")",
    setup_interceptors=sentinel_of_the_nameless_city_setup
)


def vivien_reid_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters with 5 loyalty; her three loyalty abilities are registered."""
    def plus_one(o: GameObject, st: GameState, targets) -> list[Event]:
        library = st.zones[f"library_{o.controller}"]
        top = list(library.objects[:4])
        if not top:
            return []

        def to_bottom(rest: list[str]) -> None:
            rest = [oid for oid in rest if oid in library.objects]
            _get_rng(st).shuffle(rest)
            for oid in rest:
                library.objects.remove(oid)
            library.objects.extend(rest)

        def chosen(choice, selected, s2: GameState) -> list[Event]:
            kept = [oid for oid in (selected or []) if oid in revealable][:1]
            to_bottom([oid for oid in top if oid not in kept])
            return [Event(type=EventType.ZONE_CHANGE,
                          payload={'object_id': oid, 'from_zone_type': ZoneType.LIBRARY,
                                   'to_zone_type': ZoneType.HAND},
                          source=o.id) for oid in kept]

        def types(oid):
            return st.objects[oid].characteristics.types
        revealable = [oid for oid in top if CardType.CREATURE in types(oid) or CardType.LAND in types(oid)]
        if not revealable:
            to_bottom(top)
            return []
        best = max(revealable, key=lambda oid: (CardType.CREATURE in types(oid), mana_value(st.objects[oid])))
        return create_choice_and_resolve(
            st, choice_type="target", player_id=o.controller,
            prompt="Vivien Reid: you may put a creature or land card into your hand (the rest go to the bottom)",
            options=[{"id": oid, "label": st.objects[oid].name, "name": st.objects[oid].name} for oid in revealable],
            source_id=o.id, min_choices=0, max_choices=1, handler=chosen, heuristic_pick=[best],
        )

    def minus_three(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(type=EventType.OBJECT_DESTROYED, payload={'object_id': oid}, source=o.id)
                for oid in target_ids(targets) if oid in st.objects and st.objects[oid].zone == ZoneType.BATTLEFIELD]

    def emblem_statics(emblem, st: GameState) -> list[Interceptor]:
        def yours(event: Event, s2: GameState, kind: EventType) -> bool:
            target = s2.objects.get(event.payload.get('object_id'))
            return (event.type == kind and target is not None and target.zone == ZoneType.BATTLEFIELD
                    and target.controller == emblem.controller and is_creature(target, s2))

        def plus_two(event: Event, s2: GameState) -> InterceptorResult:
            new = event.copy()
            new.payload['value'] = new.payload.get('value', 0) + 2
            return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new)

        def keywords(event: Event, s2: GameState) -> InterceptorResult:
            new = event.copy()
            granted = list(new.payload.get('granted', []))
            new.payload['granted'] = granted + [k for k in ('vigilance', 'trample', 'indestructible') if k not in granted]
            return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new)

        return [Interceptor(id=new_id(), source=emblem.id, controller=emblem.controller,
                            priority=InterceptorPriority.QUERY, handler=handler, duration='forever',
                            filter=lambda e, s2, kind=kind: yours(e, s2, kind))
                for kind, handler in ((EventType.QUERY_POWER, plus_two), (EventType.QUERY_TOUGHNESS, plus_two),
                                      (EventType.QUERY_ABILITIES, keywords))]

    emblem = make_emblem_setup(
        source_card_name="Vivien Reid", static_effects_fn=emblem_statics,
        text="Creatures you control get +2/+2 and have vigilance, trample, and indestructible.")

    make_loyalty_ability(obj, cost=1, ability_id="+1", effect_fn=plus_one,
                         description="+1: Look at the top four cards; you may put a creature or land card into your hand.")
    destroy = make_loyalty_ability(obj, cost=-3, ability_id="-3", effect_fn=minus_three,
                                   description="-3: Destroy target artifact, enchantment, or creature with flying.")
    destroy.target_requirements = [TargetRequirement(
        filter=TargetFilter(
            types={CardType.ARTIFACT, CardType.ENCHANTMENT, CardType.CREATURE},
            custom_filter=lambda t, st: (CardType.ARTIFACT in t.characteristics.types
                                         or CardType.ENCHANTMENT in t.characteristics.types
                                         or has_ability(t, 'flying', st)),
        ),
        label="target artifact, enchantment, or creature with flying",
    )]
    make_loyalty_ability(obj, cost=-8, ability_id="-8",
                         effect_fn=lambda o, st, targets: emblem(st, o.controller, o.id),
                         description="-8: You get an emblem: creatures you control get +2/+2 and have vigilance, "
                                     "trample, and indestructible.")
    return make_planeswalker_setup(obj, starting_loyalty=5)


VIVIEN_REID = make_planeswalker(
    name="Vivien Reid",
    mana_cost="{3}{G}{G}",
    colors={Color.GREEN},
    loyalty=5,
    subtypes={"Vivien"},
    supertypes={"Legendary"},
    text="+1: Look at the top four cards of your library. You may reveal a creature or land card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.\n−3: Destroy target artifact, enchantment, or creature with flying.\n−8: You get an emblem with \"Creatures you control get +2/+2 and have vigilance, trample, and indestructible.\"",
    setup_interceptors=vivien_reid_setup,
)
