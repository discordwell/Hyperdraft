"""Lands of the Magic decks."""

from typing import Callable

from src.cards.card_factories import make_land
from src.cards.interceptor_helpers import (
    basic_land_filter, create_target_choice, CREATURE_TYPES, discard_a_card, make_activated_ability,
    make_animate_ability, make_as_enters, make_attack_trigger, make_etb_trigger, make_shockland_setup,
    open_library_search, target_ids,
)
from src.engine import (
    CardType, Color, Event, EventType, GameObject, GameState, Interceptor, InterceptorAction, InterceptorPriority,
    InterceptorResult, new_id, ZoneType,
)
from src.engine.activated import register_activated_ability
from src.engine.bending import earthbend
from src.engine.pending_choice_helpers import create_choice_and_resolve
from src.engine.targeting import creature_filter, TargetFilter, TargetRequirement


def _enters_tapped_unless(obj: GameObject, condition: Callable[[GameState], bool]) -> Interceptor:
    """"This land enters tapped unless <condition>": the play-land handler taps
    only an unconditional "enters tapped", so the land decides as it enters."""
    def enters(event: Event, st: GameState) -> list[Event]:
        if condition(st):
            return []
        return [Event(type=EventType.TAP, payload={'object_id': obj.id}, source=obj.id)]
    return make_as_enters(obj, enters)


def _you_control_a_basic_land(obj: GameObject) -> Callable[[GameState], bool]:
    return lambda st: any(o.zone == ZoneType.BATTLEFIELD and o.controller == obj.controller and o.id != obj.id
                          and CardType.LAND in o.characteristics.types and 'Basic' in o.characteristics.supertypes
                          for o in st.objects.values())


def fast_land(obj: GameObject, state: GameState) -> list[Interceptor]:
    """"This land enters tapped unless you control two or fewer other lands"."""
    def few_other_lands(st: GameState) -> bool:
        return sum(o.id != obj.id and o.controller == obj.controller and o.zone == ZoneType.BATTLEFIELD
                   and CardType.LAND in o.characteristics.types for o in st.objects.values()) <= 2
    return [_enters_tapped_unless(obj, few_other_lands)]


def surveil_land(obj: GameObject, state: GameState) -> list[Interceptor]:
    """"When this land enters, surveil 1"."""
    def surveil(event: Event, st: GameState) -> list[Event]:
        return [Event(type=EventType.SURVEIL, payload={'player': obj.controller, 'amount': 1}, source=obj.id)]
    return [make_etb_trigger(obj, surveil)]


def agna_qela_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters tapped unless you control a basic land; {2}{U}, {T}: loot."""
    def loot(o: GameObject, st: GameState, targets) -> list[Event]:
        st._game.emit(Event(type=EventType.DRAW, payload={'player': o.controller, 'amount': 1}, source=o.id))
        return discard_a_card(o.controller, st, o.id, "Agna Qel'a: discard a card")

    register_activated_ability(obj, cost="{2}{U}, {T}", effect_fn=loot,
                               description="{2}{U}, {T}: Draw a card, then discard a card.")
    return [_enters_tapped_unless(obj, _you_control_a_basic_land(obj))]


AGNA_QELA = make_land(
    name="Agna Qel'a",
    text="This land enters tapped unless you control a basic land.\n{T}: Add {U}.\n{2}{U}, {T}: Draw a card, then discard a card.",
    setup_interceptors=agna_qela_setup,
)


def ba_sing_se_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters tapped unless you control a basic land; {2}{G}, {T}: earthbend 2, as a sorcery."""
    register_activated_ability(obj, cost="{2}{G}, {T}", effect_fn=lambda o, st, targets: earthbend(o, st, 2),
                               sorcery_speed=True, description="{2}{G}, {T}: Earthbend 2.")
    return [_enters_tapped_unless(obj, _you_control_a_basic_land(obj))]


BA_SING_SE = make_land(
    name="Ba Sing Se",
    text="This land enters tapped unless you control a basic land.\n{T}: Add {G}.\n{2}{G}, {T}: Earthbend 2. Activate only as a sorcery. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)",
    setup_interceptors=ba_sing_se_setup,
)


BLOOMING_MARSH = make_land(
    name="Blooming Marsh",
    text="This land enters tapped unless you control two or fewer other lands.\n{T}: Add {B} or {G}.",
    setup_interceptors=fast_land,
)


BOTANICAL_SANCTUM = make_land(
    name="Botanical Sanctum",
    text="This land enters tapped unless you control two or fewer other lands.\n{T}: Add {G} or {U}.",
    setup_interceptors=fast_land,
)


BREEDING_POOL = make_land(
    name="Breeding Pool",
    text="({T}: Add {G} or {U}.)\nAs this land enters, you may pay 2 life. If you don't, it enters tapped.",
    subtypes={"Forest", "Island"},
    setup_interceptors=make_shockland_setup(life_cost=2),
)


def demolition_field_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{2}, {T}, Sacrifice this land: destroy target nonbasic land an opponent controls; its controller, then you, may
    each put a basic land from their library onto the battlefield."""
    def fetch(o: GameObject, st: GameState, player: str, then) -> list[Event]:
        return open_library_search(
            st, player, o.id, filter_fn=basic_land_filter(), destination="battlefield", shuffle_after=True, optional=True,
            max_count=1, on_chosen=then, prompt="Demolition Field: you may put a basic land onto the battlefield")

    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        ids = [oid for oid in target_ids(targets) if oid in st.objects and st.objects[oid].zone == ZoneType.BATTLEFIELD]
        if not ids:
            return []
        theirs = st.objects[ids[0]].controller
        st._game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={'object_id': ids[0]}, source=o.id, controller=o.controller))
        return fetch(o, st, theirs, lambda choice, moved, s2: fetch(o, s2, o.controller, None))

    make_activated_ability(
        obj, cost="{2}, {T}, Sacrifice this land", effect_fn=_effect,
        description="{2}, {T}, Sacrifice this land: Destroy target nonbasic land an opponent controls. "
                    "Each of you may put a basic land from your library onto the battlefield.",
        target_requirements=[TargetRequirement(
            filter=TargetFilter(types={CardType.LAND}, controller='opponent',
                                custom_filter=lambda t, st: 'Basic' not in t.characteristics.supertypes),
            label="target nonbasic land an opponent controls")],
    )
    return []


DEMOLITION_FIELD = make_land(
    name="Demolition Field",
    text="{T}: Add {C}.\n{2}, {T}, Sacrifice this land: Destroy target nonbasic land an opponent controls. That land's controller may search their library for a basic land card, put it onto the battlefield, then shuffle. You may search your library for a basic land card, put it onto the battlefield, then shuffle.",
    setup_interceptors=demolition_field_setup,
)


ELEGANT_PARLOR = make_land(
    name="Elegant Parlor",
    text="({T}: Add {R} or {W}.)\nThis land enters tapped.\nWhen this land enters, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)",
    subtypes={"Mountain", "Plains"},
    setup_interceptors=surveil_land
)


def escape_tunnel_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Activated abilities to fetch land or unblockable target."""
    # Wire {T}, Sacrifice this land: Search your library for a basic land card,
    # put it onto the battlefield tapped, then shuffle.
    def fetch_basic_land(o: GameObject, st: GameState, targets) -> list[Event]:
        return open_library_search(
            st, o.controller, o.id, filter_fn=basic_land_filter(), destination="battlefield_tapped",
            shuffle_after=True, optional=True, max_count=1,
            prompt="Search your library for a basic land card.",
        )

    make_activated_ability(
        obj, cost="{T}, Sacrifice this land", effect_fn=fetch_basic_land,
        description="Search your library for a basic land card, put it onto the battlefield tapped, then shuffle",
    )

    # Wire {T}, Sacrifice this land: Target creature with power 2 or less can't
    # be blocked this turn.
    def grant_unblockable(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(
            type=EventType.GRANT_KEYWORD,
            payload={'object_id': target_id, 'keyword': 'cant_be_blocked', 'duration': 'end_of_turn'},
            source=o.id, controller=o.controller,
        ) for target_id in target_ids(targets)]

    make_activated_ability(
        obj, cost="{T}, Sacrifice this land", effect_fn=grant_unblockable,
        description="Target creature with power 2 or less can't be blocked this turn",
        target_requirements=[TargetRequirement(filter=creature_filter(power_max=2), label="target creature with power 2 or less")],
    )
    return []


ESCAPE_TUNNEL = make_land(
    name="Escape Tunnel",
    text="{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.\n{T}, Sacrifice this land: Target creature with power 2 or less can't be blocked this turn.",
    setup_interceptors=escape_tunnel_setup
)


def fabled_passage_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{T}, Sacrifice this land: a basic land onto the battlefield tapped, then
    shuffle; then, with four or more lands, that land untaps."""
    def _fetch_basic(o: GameObject, st: GameState, targets) -> list[Event]:
        def untap_if_four(choice, moved, s2: GameState) -> list[Event]:
            # Runs before the found land's zone change is emitted: count it too.
            lands = sum(1 for x in s2.objects.values() if x.zone == ZoneType.BATTLEFIELD
                        and x.controller == o.controller and CardType.LAND in x.characteristics.types)
            if lands + len(moved) < 4:
                return []
            return [Event(type=EventType.UNTAP, payload={'object_id': oid}, source=o.id) for oid in moved]

        return open_library_search(
            st, o.controller, o.id, filter_fn=basic_land_filter(), destination="battlefield_tapped",
            shuffle_after=True, optional=True, max_count=1, on_chosen=untap_if_four,
            prompt="Search your library for a basic land card.",
        )

    make_activated_ability(
        obj,
        cost="{T}, Sacrifice this land",
        effect_fn=_fetch_basic,
        description="Search your library for a basic land card, put it onto the battlefield tapped, then shuffle",
    )
    return []


FABLED_PASSAGE = make_land(
    name="Fabled Passage",
    text="{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle. Then if you control four or more lands, untap that land.",
    setup_interceptors=fabled_passage_setup,
)


FLOODFARM_VERGE = make_land(
    name="Floodfarm Verge",
    text="{T}: Add {W}.\n{T}: Add {U}. Activate only if you control a Plains or an Island.",
)


FOREST = make_land(
    name="Forest",
    text="({T}: Add {G}.)",
    subtypes={"Forest"},
    supertypes={"Basic"},
)


GLOOMLAKE_VERGE = make_land(
    name="Gloomlake Verge",
    text="{T}: Add {U}.\n{T}: Add {B}. Activate only if you control an Island or a Swamp.",
)


HALLOWED_FOUNTAIN = make_land(
    name="Hallowed Fountain",
    text="({T}: Add {W} or {U}.)\nAs this land enters, you may pay 2 life. If you don't, it enters tapped.",
    subtypes={"Island", "Plains"},
    setup_interceptors=make_shockland_setup(life_cost=2)
)


ISLAND = make_land(
    name="Island",
    text="({T}: Add {U}.)",
    subtypes={"Island"},
    supertypes={"Basic"},
)


METICULOUS_ARCHIVE = make_land(
    name="Meticulous Archive",
    text="({T}: Add {W} or {U}.)\nThis land enters tapped.\nWhen this land enters, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)",
    subtypes={"Island", "Plains"},
    setup_interceptors=surveil_land
)


def mistrise_village_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters tapped unless you control a Mountain or a Forest; {U}, {T}: the
    next spell you cast this turn can't be countered."""
    key = f"mistrise_village_next_spell:{obj.controller}"

    def enters(event: Event, st: GameState) -> list[Event]:
        mine = [o for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD and o.controller == obj.controller
                and o.id != obj.id]
        if any({'Mountain', 'Forest'} & set(o.characteristics.subtypes) for o in mine):
            return []
        return [Event(type=EventType.TAP, payload={'object_id': obj.id}, source=obj.id)]

    def arm(o: GameObject, st: GameState, targets) -> list[Event]:
        st.turn_data[key] = True
        return []

    def next_cast(event: Event, st: GameState) -> bool:
        return (event.type == EventType.CAST and st.turn_data.get(key)
                and (event.payload.get('caster') or event.controller) == obj.controller)

    def uncounterable(event: Event, st: GameState) -> InterceptorResult:
        st.turn_data[key] = False
        spell_id = event.payload.get('spell_id')
        for item in st._game.stack.items:
            if spell_id in (getattr(item, 'card_id', None), item.source_id):     # an ability that waits has no card
                item.can_be_countered = False
        return InterceptorResult(action=InterceptorAction.REACT)

    register_activated_ability(obj, cost="{U}, {T}", effect_fn=arm,
                               description="{U}, {T}: The next spell you cast this turn can't be countered.")
    return [make_as_enters(obj, enters),
            # Heard from any zone: the land may be gone when the spell is cast.
            Interceptor(id=new_id(), source=obj.id, controller=obj.controller, priority=InterceptorPriority.REACT,
                        filter=next_cast, handler=uncounterable, duration='forever')]


MISTRISE_VILLAGE = make_land(
    name="Mistrise Village",
    text="This land enters tapped unless you control a Mountain or a Forest.\n{T}: Add {U}.\n{U}, {T}: The next spell you cast this turn can't be countered.",
    rarity="rare",
    setup_interceptors=mistrise_village_setup,
)


MOUNTAIN = make_land(
    name="Mountain",
    text="({T}: Add {R}.)",
    subtypes={"Mountain"},
    supertypes={"Basic"},
)


_BASIC_LAND_TYPES = ("Plains", "Island", "Swamp", "Mountain", "Forest")


def _most_wanted_basic_type(player_id: str, state: GameState) -> int:
    """The index of the basic land type whose colour the player's hand and
    library ask for most (a hybrid symbol counts for both colours)."""
    pips = dict.fromkeys(_BASIC_LAND_TYPES, 0)
    for zone_key in (f"hand_{player_id}", f"library_{player_id}"):
        zone = state.zones.get(zone_key)
        for oid in (zone.objects if zone else []):
            cost = state.objects[oid].characteristics.mana_cost or ""
            for land_type, colour in zip(_BASIC_LAND_TYPES, "WUBRG"):
                pips[land_type] += cost.count(colour)
    return max(range(len(_BASIC_LAND_TYPES)), key=lambda i: pips[_BASIC_LAND_TYPES[i]])


def multiversal_passage_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """As it enters: a basic land type is chosen and it becomes that type (so
    it taps for that colour), then 2 life is paid or it is tapped."""
    def pay_or_tap(choice, selected, st: GameState) -> list[Event]:
        if selected and selected[0] is True:
            return [Event(type=EventType.LIFE_CHANGE,
                          payload={'player': obj.controller, 'amount': -2}, source=obj.id)]
        return [Event(type=EventType.TAP, payload={'object_id': obj.id}, source=obj.id)]

    def type_chosen(choice, selected, st: GameState) -> list[Event]:
        index = selected[0] if selected else None
        if not isinstance(index, int) or not 0 <= index < len(_BASIC_LAND_TYPES):
            return []
        obj.characteristics.subtypes = set(obj.card_def.characteristics.subtypes) | {_BASIC_LAND_TYPES[index]}
        life = st.players[obj.controller].life
        if life < 2:  # nobody pays life they do not have (CR 119.4)
            return [Event(type=EventType.TAP, payload={'object_id': obj.id}, source=obj.id)]
        return create_choice_and_resolve(
            st, choice_type="shockland", player_id=obj.controller,
            prompt="Pay 2 life to keep Multiversal Passage untapped?",
            options=[True, False], says=("Pay 2 life", "Tapped"), source_id=obj.id, handler=pay_or_tap,
            heuristic_pick=[life > 5],
        )

    def enters(event: Event, st: GameState) -> list[Event]:
        return create_choice_and_resolve(
            st, choice_type="modal", player_id=obj.controller,
            prompt="Multiversal Passage: choose a basic land type",
            options=[{"index": i, "text": t} for i, t in enumerate(_BASIC_LAND_TYPES)],
            source_id=obj.id, handler=type_chosen,
            heuristic_pick=[_most_wanted_basic_type(obj.controller, st)],
        )

    return [make_as_enters(obj, enters)]


MULTIVERSAL_PASSAGE = make_land(
    name="Multiversal Passage",
    text="As this land enters, choose a basic land type. Then you may pay 2 life. If you don't, it enters tapped.\nThis land is the chosen type.",
    setup_interceptors=multiversal_passage_setup,
)


OVERGROWN_TOMB = make_land(
    name="Overgrown Tomb",
    text="({T}: Add {B} or {G}.)\nAs this land enters, you may pay 2 life. If you don't, it enters tapped.",
    subtypes={"Forest", "Swamp"},
    setup_interceptors=make_shockland_setup(life_cost=2)
)


PLAINS = make_land(
    name="Plains",
    text="({T}: Add {W}.)",
    subtypes={"Plains"},
    supertypes={"Basic"},
)


def promising_vein_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}, {T}, Sacrifice this land: a basic land onto the battlefield tapped, then shuffle."""
    def fetch(o: GameObject, st: GameState, targets) -> list[Event]:
        return open_library_search(
            st, o.controller, o.id, filter_fn=basic_land_filter(), destination="battlefield_tapped",
            shuffle_after=True, optional=True, max_count=1, prompt="Search your library for a basic land card.")

    make_activated_ability(
        obj, cost="{1}, {T}, Sacrifice this land", effect_fn=fetch,
        description="{1}, {T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
    )
    return []


PROMISING_VEIN = make_land(
    name="Promising Vein",
    text="{T}: Add {C}.\n{1}, {T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
    subtypes={"Cave"},
    setup_interceptors=promising_vein_setup,
)


def restless_anchorage_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}{W}{U}: a 2/3 white and blue Bird creature with flying until end of turn. Whenever it attacks, a Map token."""
    make_animate_ability(obj, "{1}{W}{U}", 2, 3, subtypes={'Bird'}, colors={Color.WHITE, Color.BLUE}, keywords=['flying'],
                         description="{1}{W}{U}: This land becomes a 2/3 Bird creature with flying until end of turn.")

    def attack_effect(event: Event, state: GameState) -> list[Event]:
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
    return [make_attack_trigger(obj, attack_effect)]


RESTLESS_ANCHORAGE = make_land(
    name="Restless Anchorage",
    text="This land enters tapped.\n{T}: Add {W} or {U}.\n{1}{W}{U}: Until end of turn, this land becomes a 2/3 white and blue Bird creature with flying. It's still a land.\nWhenever this land attacks, create a Map token.",
    setup_interceptors=restless_anchorage_setup
)


def restless_cottage_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{2}{B}{G}: a 4/4 black and green Horror creature until end of turn. Whenever it attacks, a Food token and up to
    one card exiled from a graveyard."""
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


RESTLESS_COTTAGE = make_land(
    name="Restless Cottage",
    text="This land enters tapped.\n{T}: Add {B} or {G}.\n{2}{B}{G}: This land becomes a 4/4 black and green Horror creature until end of turn. It's still a land.\nWhenever this land attacks, create a Food token and exile up to one target card from a graveyard.",
    setup_interceptors=restless_cottage_setup,
)


def restless_reef_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{2}{U}{B}: a 4/4 blue and black Shark creature with deathtouch until end of turn. Whenever it attacks, target
    player mills four cards."""
    make_animate_ability(obj, "{2}{U}{B}", 4, 4, subtypes={'Shark'}, colors={Color.BLUE, Color.BLACK}, keywords=['deathtouch'],
                         description="{2}{U}{B}: This land becomes a 4/4 Shark creature with deathtouch until end of turn.")

    def handle_target_choice(choice, selected: list, game_state: GameState) -> list[Event]:
        if not selected:
            return []
        target_player = selected[0]
        return [Event(
            type=EventType.MILL,
            payload={'player': target_player, 'amount': 4},
            source=obj.id
        )]

    def attack_effect(event: Event, state: GameState) -> list[Event]:
        # All players are valid targets
        valid_targets = list(state.players.keys())
        if not valid_targets:
            return []

        create_target_choice(
            state=state,
            player_id=obj.controller,
            source_id=obj.id,
            legal_targets=valid_targets,
            prompt="Choose a player to mill four cards",
            min_targets=1,
            max_targets=1,
            callback_data={'handler': handle_target_choice}
        )
        return []

    return [make_attack_trigger(obj, attack_effect)]


RESTLESS_REEF = make_land(
    name="Restless Reef",
    text="This land enters tapped.\n{T}: Add {U} or {B}.\n{2}{U}{B}: Until end of turn, this land becomes a 4/4 blue and black Shark creature with deathtouch. It's still a land.\nWhenever this land attacks, target player mills four cards.",
    setup_interceptors=restless_reef_setup
)


RIVERPYRE_VERGE = make_land(
    name="Riverpyre Verge",
    text="{T}: Add {R}.\n{T}: Add {U}. Activate only if you control an Island or a Mountain.",
    rarity="rare",
)


def soulstone_sanctuary_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{4}: This land becomes a 3/3 creature with vigilance and all creature types, for as long as it stands."""
    make_animate_ability(obj, "{4}", 3, 3, subtypes=CREATURE_TYPES, keywords=["vigilance"],
                         duration='while_on_battlefield',
                         description="{4}: This land becomes a 3/3 creature with vigilance and all creature types.")
    return []


SOULSTONE_SANCTUARY = make_land(
    name="Soulstone Sanctuary",
    text="{T}: Add {C}.\n{4}: This land becomes a 3/3 creature with vigilance and all creature types. It's still a land.",
    setup_interceptors=soulstone_sanctuary_setup,
)


SPIREBLUFF_CANAL = make_land(
    name="Spirebluff Canal",
    text="This land enters tapped unless you control two or fewer other lands.\n{T}: Add {U} or {R}.",
    setup_interceptors=fast_land,
)


STEAM_VENTS = make_land(
    name="Steam Vents",
    text="({T}: Add {U} or {R}.)\nAs this land enters, you may pay 2 life. If you don't, it enters tapped.",
    subtypes={"Island", "Mountain"},
    setup_interceptors=make_shockland_setup(life_cost=2)
)


SUNBILLOW_VERGE = make_land(
    name="Sunbillow Verge",
    text="{T}: Add {W}.\n{T}: Add {R}. Activate only if you control a Mountain or a Plains.",
    rarity="rare",
)


SWAMP = make_land(
    name="Swamp",
    text="({T}: Add {B}.)",
    subtypes={"Swamp"},
    supertypes={"Basic"},
)


THUNDERING_FALLS = make_land(
    name="Thundering Falls",
    text="({T}: Add {U} or {R}.)\nThis land enters tapped.\nWhen this land enters, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)",
    subtypes={"Island", "Mountain"},
    setup_interceptors=surveil_land
)


UNDERCITY_SEWERS = make_land(
    name="Undercity Sewers",
    text="({T}: Add {U} or {B}.)\nThis land enters tapped.\nWhen this land enters, surveil 1. (Look at the top card of your library. You may put it into your graveyard.)",
    subtypes={"Island", "Swamp"},
    setup_interceptors=surveil_land
)


WASTEWOOD_VERGE = make_land(
    name="Wastewood Verge",
    text="{T}: Add {G}.\n{T}: Add {B}. Activate only if you control a Swamp or a Forest.",
    rarity="rare",
)


WATERY_GRAVE = make_land(
    name="Watery Grave",
    text="({T}: Add {U} or {B}.)\nAs this land enters, you may pay 2 life. If you don't, it enters tapped.",
    subtypes={"Island", "Swamp"},
    setup_interceptors=make_shockland_setup(life_cost=2),
)


WILLOWRUSH_VERGE = make_land(
    name="Willowrush Verge",
    text="{T}: Add {U}.\n{T}: Add {G}. Activate only if you control a Forest or an Island.",
    rarity="rare",
)
