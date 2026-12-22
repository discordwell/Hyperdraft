import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
H='src/cards/interceptor_helpers.py'
edit(H,
("""    subtypes: Optional[set[str]] = None,
    keywords: Optional[list[str]] = None,
    duration: str = "end_of_turn",
    keep_land: bool = True,
) -> list[Event]:
    \"\"\"Install QUERY interceptors that turn ``target`` into a creature.
""","""    subtypes: Optional[set[str]] = None,
    keywords: Optional[list[str]] = None,
    colors: Optional[set[Color]] = None,
    duration: str = "end_of_turn",
    keep_land: bool = True,
) -> list[Event]:
    \"\"\"Install QUERY interceptors that turn ``target`` into a creature, of ``colors`` when they are given.
"""),
("""        (abilities_filter, abilities_handler),
    ]

    for filt, hand in pairs:
        ic = Interceptor(
            id=new_id(),
            source=target_id,""","""        (abilities_filter, abilities_handler),
    ]

    if colors:
        def colors_filter(event: Event, st: GameState) -> bool:
            return event.type == EventType.QUERY_COLORS and event.payload.get('object_id') == target_id

        def colors_handler(event: Event, st: GameState) -> InterceptorResult:
            new_event = event.copy()
            new_event.payload['value'] = set(colors)
            return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new_event)

        pairs.append((colors_filter, colors_handler))

    for filt, hand in pairs:
        ic = Interceptor(
            id=new_id(),
            source=target_id,"""),
("""__all_sweep4__ = [
    "becomes_creature",
]
""","""def make_animate_ability(obj: GameObject, cost: str, power: int, toughness: int, *, description: str, **how):
    \"\"\"Register "<cost>: this permanent becomes a P/T creature"; ``how`` is what else ``becomes_creature`` takes. It is
    not offered while the permanent already is that creature.\"\"\"
    from src.engine.queries import is_creature

    def animate(o: GameObject, st: GameState, targets) -> list[Event]:
        if o.zone != ZoneType.BATTLEFIELD:
            return []
        return becomes_creature(o, st, power=power, toughness=toughness, **how)

    return make_activated_ability(obj, cost, animate, description=description,
                                  precondition_fn=lambda o, st: not is_creature(o, st))


__all_sweep4__ = [
    "becomes_creature",
    "make_animate_ability",
]
"""))
W='src/cards/wilds_of_eldraine.py'
edit(W,("""    \"\"\"Whenever this land attacks, create a Food token and exile up to one target card from a graveyard.\"\"\"
    def attack_effect(event: Event, state: GameState) -> list[Event]:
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
""","""    \"\"\"{2}{B}{G}: a 4/4 black and green Horror creature until end of turn. Whenever it attacks, a Food token and up to
    one card exiled from a graveyard.\"\"\"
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
"""))
L='src/cards/lost_caverns_ixalan.py'
edit(L,("""    \"\"\"Whenever this land attacks, target player mills four cards.\"\"\"
""","""    \"\"\"{2}{U}{B}: a 4/4 blue and black Shark creature with deathtouch until end of turn. Whenever it attacks, target
    player mills four cards.\"\"\"
    from src.cards.interceptor_helpers import make_animate_ability

    make_animate_ability(obj, "{2}{U}{B}", 4, 4, subtypes={'Shark'}, colors={Color.BLUE, Color.BLACK}, keywords=['deathtouch'],
                         description="{2}{U}{B}: This land becomes a 4/4 Shark creature with deathtouch until end of turn.")

"""))
F='src/cards/foundations.py'
edit(F,("""    \"\"\"{4}: This land becomes a 3/3 creature with vigilance and all creature
    types until end of turn. (Skip "all creature types" — engine has no
    enumeration helper, so the changeling-style universal subtype is unwired.)\"\"\"
    def effect(o: GameObject, st: GameState, targets) -> list[Event]:
        becomes_creature(
            o, st,
            power=3, toughness=3,
            keywords=["vigilance"],
            keep_land=True,
        )
        return []

    make_activated_ability(
        obj,
        cost="{4}",
        effect_fn=effect,
        description="This land becomes a 3/3 creature with vigilance until end of turn.",
    )
    return []
""","""    \"\"\"{4}: This land becomes a 3/3 creature with vigilance and all creature types, for as long as it stands.\"\"\"
    from src.cards.interceptor_helpers import every_creature_type, make_animate_ability

    make_animate_ability(obj, "{4}", 3, 3, subtypes=every_creature_type(), keywords=["vigilance"],
                         duration='while_on_battlefield',
                         description="{4}: This land becomes a 3/3 creature with vigilance and all creature types.")
    return []
"""),
("""    def _effect(o: GameObject, st: GameState, targets) -> list[Event]:
        if not targets:
            return []
        t = targets[0]
        target_id = getattr(t, "object_id", None) or t
        target = st.objects.get(target_id) if isinstance(target_id, str) else None
        if target is None:
            return []
        # Must be nonbasic land controlled by opponent.
        if CardType.LAND not in target.characteristics.types:
            return []
        if 'Basic' in (target.characteristics.supertypes or set()):
            return []
        if target.controller == o.controller:
            return []
        return [Event(
            type=EventType.DESTROY,
            payload={'object_id': target_id},
            source=o.id, controller=o.controller,
        )]
    make_activated_ability(
        obj, cost="{2}, {T}, Sacrifice this land", effect_fn=_effect,
        description="Destroy target nonbasic land an opponent controls",
        targets_required=1, target_kind="land",
    )
""","""    \"\"\"{2}, {T}, Sacrifice this land: destroy target nonbasic land an opponent controls; its controller, then you, may
    each put a basic land from their library onto the battlefield.\"\"\"
    from src.cards.interceptor_helpers import basic_land_filter, open_library_search, target_ids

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
"""))
A='src/cards/avatar_tla.py'
s=open(A).read()
i=s.index("def accumulate_wisdom_resolve"); j=s.index("\n\n\n",i)
s=s[:i]+'''def accumulate_wisdom_resolve(targets: list, state: GameState) -> list[Event]:
    """Look at the top three: all of them to the hand with three or more Lessons in the graveyard, else one of them there
    and the rest to the bottom."""
    from src.engine.pending_choice_helpers import create_choice_and_resolve

    caster_id, spell_id = _tla_caster_and_id(state, "Accumulate Wisdom")
    library = state.zones[f"library_{caster_id}"]
    top = list(library.objects[:3])
    if not top:
        return []

    def to_hand(ids: list[str]) -> list[Event]:
        return [Event(type=EventType.ZONE_CHANGE, source=spell_id,
                      payload={'object_id': oid, 'from_zone_type': ZoneType.LIBRARY, 'to_zone_type': ZoneType.HAND})
                for oid in ids]

    if _tla_count_lessons_in_graveyard(state, caster_id) >= 3:
        return to_hand(top)

    def keep(choice, selected, st: GameState) -> list[Event]:
        kept = [oid for oid in selected if oid in top][:1]
        deck = st.zones[f"library_{caster_id}"]
        rest = [oid for oid in top if oid not in kept and oid in deck.objects]
        deck.objects[:] = [oid for oid in deck.objects if oid not in rest] + rest
        return to_hand(kept)

    return create_choice_and_resolve(
        state, choice_type="target", player_id=caster_id,
        prompt="Accumulate Wisdom: put one into your hand (the rest go to the bottom)",
        options=[{"id": oid, "label": state.objects[oid].name, "name": state.objects[oid].name} for oid in top],
        source_id=spell_id, handler=keep, heuristic_pick=[top[0]])'''+s[j:]
open(A,'w').write(s)
FF='src/cards/final_fantasy.py'
edit(FF,("""    \"\"\"Destroy all artifacts and creatures. (End-the-turn effect not modeled.)\"\"\"
    events: list[Event] = []
""","""    \"\"\"Destroy all artifacts and creatures. End the turn (the turn's driver does that: src/ai/mtg/port.py).\"\"\"
    state.turn_data['end_the_turn'] = True
    events: list[Event] = []
"""))
P='src/ai/mtg/port.py'
edit(P,("""                _happened("resolve", _source_of(top), item=top.id, by=stops.controller_of(top))
""","""                _happened("resolve", _source_of(top), item=top.id, by=stops.controller_of(top))
                if game.state.turn_data.pop("end_the_turn", False):
                    _end_the_turn(game, top)
                    return True, ""
"""),
("""# ---------------------------------------------------------------------------
# The mulligan (Game._resolve_mulligans, a step at a time)
""","""def _end_the_turn(game: Any, by: Any) -> None:
    \"\"\"CR 724.1: every spell and ability on the stack is exiled, ``by`` that says so with them, what has triggered is
    forgotten, and the cleanup step comes next.\"\"\"
    state, cur = game.state, _cursor(game)
    cards = [item.card_id for item in [*game.stack.items, by] if getattr(item, "card_id", None)]
    game.stack.items.clear()
    for oid in cards:
        if oid in state.objects and state.objects[oid].zone in (ZoneType.STACK, ZoneType.GRAVEYARD):
            game.emit(Event(type=EventType.ZONE_CHANGE, source=by.source_id, payload={
                "object_id": oid, "from_zone_type": state.objects[oid].zone, "to_zone_type": ZoneType.EXILE}))
    run_sync(game.priority_system._check_state_based_actions())
    state.pending_triggers.clear()
    _close_window(cur)
    _go(cur, "cleanup")


# ---------------------------------------------------------------------------
# The mulligan (Game._resolve_mulligans, a step at a time)
"""))
