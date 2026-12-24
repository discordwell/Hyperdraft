"""Black cards of the Magic decks."""

import re

from src.cards.card_factories import make_artifact_creature, make_instant, make_sorcery
from src.cards.interceptor_helpers import (
    create_target_choice, exile_cards_named, is_door_unlocked, left_battlefield, legal_target_ids, make_cost_reduction,
    make_etb_trigger, make_room_setup, make_spree_resolve, make_spree_setup, make_upkeep_trigger, mana_value,
    open_library_search, resolving, SpreeMode, target_ids, topmost_spell,
)
from src.engine import (
    CardType, Color, Event, EventType, GameObject, GameState, Interceptor, InterceptorAction, InterceptorPriority,
    InterceptorResult, make_creature, make_enchantment, new_id, ZoneType,
)
from src.engine.activated import register_activated_ability
from src.engine.pending_choice_helpers import create_choice_and_resolve
from src.engine.queries import get_subtypes, is_creature
from src.engine.spell_resolve import _flatten_targets
from src.engine.targeting import creature_filter, target_creature, target_player, TargetFilter, TargetRequirement
from .shared import caster_and_spell, on_battlefield


def bitter_triumph_resolve(targets: list, state: GameState) -> list[Event]:
    """Destroy target creature or planeswalker.

    Its additional cost (discard a card or pay 3 life) was paid as it was
    cast, and so was its target chosen; the target is checked as it resolves
    (``legal_target_ids``), and with none legal it does nothing."""
    spell = topmost_spell(state)
    ids = legal_target_ids(state, spell, targets)
    if spell is None or not ids:
        return []
    return [Event(type=EventType.OBJECT_DESTROYED, payload={'object_id': ids[0]}, source=spell.id)]


BITTER_TRIUMPH = make_instant(
    name="Bitter Triumph",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="As an additional cost to cast this spell, discard a card or pay 3 life.\nDestroy target creature or planeswalker.",
    resolve=bitter_triumph_resolve,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(types={CardType.CREATURE, CardType.PLANESWALKER}),
        count=1, label="target creature or planeswalker",
    )],
)


def deadly_coverup_resolve(targets: list, state: GameState) -> list[Event]:
    """
    Deadly Cover-Up: destroy all creatures. If evidence was collected as it
    was cast (its own cast, src/engine/priority.py), its caster then exiles a
    card from an opponent's graveyard, then chooses any number of the cards
    with that name in its owner's graveyard, hand and library (a bot: all of
    them) and exiles them; that player shuffles, then draws a card for each
    card exiled from their hand.
    """
    caster_id, spell_id = caster_and_spell(state, "Deadly Cover-Up")
    events: list[Event] = []
    for oid, obj in state.objects.items():
        if obj.zone == ZoneType.BATTLEFIELD and is_creature(obj, state):
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': oid},
                source=spell_id,
            ))
    spell = state.objects.get(spell_id)
    if spell is None or not getattr(spell.state, 'evidence_collected', False):
        return events
    for event in events:  # the creatures die first; then the exile
        state._game.emit(event)

    theirs = [state.objects[oid] for pid in state.players if pid != caster_id
              for oid in state.zones[f"graveyard_{pid}"].objects if oid in state.objects]
    if not theirs:
        return []

    def exile_by_name(choice, selected, st: GameState) -> list[Event]:
        first = st.objects.get(selected[0]) if selected else None
        if first is None or first.zone != ZoneType.GRAVEYARD:
            return []
        st._game.emit(Event(type=EventType.ZONE_CHANGE,
                            payload={'object_id': first.id, 'from_zone_type': first.zone,
                                     'to_zone_type': ZoneType.EXILE},
                            source=spell_id))
        return exile_cards_named(st, chooser=caster_id, player=first.owner, name=first.name,
                                 source_id=spell_id, label="Deadly Cover-Up")

    def copies(card) -> int:
        return sum(1 for oid in state.zones[f"hand_{card.owner}"].objects + state.zones[f"library_{card.owner}"].objects
                   if state.objects[oid].name == card.name)
    best = max(theirs, key=copies)
    return create_choice_and_resolve(
        state, choice_type="target", player_id=caster_id,
        prompt="Deadly Cover-Up: exile a card from an opponent's graveyard",
        options=[{"id": c.id, "label": c.name, "name": c.name} for c in theirs],
        source_id=spell_id, handler=exile_by_name, heuristic_pick=[best.id],
    )


DEADLY_COVERUP = make_sorcery(
    name="Deadly Cover-Up",
    mana_cost="{3}{B}{B}",
    colors={Color.BLACK},
    text="As an additional cost to cast this spell, you may collect evidence 6.\nDestroy all creatures. If evidence was collected, exile a card from an opponent's graveyard. Then search its owner's graveyard, hand, and library for any number of cards with that name and exile them. That player shuffles, then draws a card for each card exiled from their hand this way.",
    resolve=deadly_coverup_resolve,
)


def deepcavern_bat_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """
    Flying, lifelink.
    When this creature enters, look at target opponent's hand.
    You may exile a nonland card from it until this creature leaves the battlefield.
    """
    # Track which card we exiled (mutable container for closure)
    exiled_card_ref = {'id': None, 'owner': None}

    def handle_exile_choice(choice, selected: list, game_state: GameState) -> list[Event]:
        """Handle the choice callback for Deep-Cavern Bat's exile effect."""
        if not selected:
            return []

        card_id = selected[0]

        if card_id not in game_state.objects:
            return []

        card = game_state.objects[card_id]

        # Store reference to exiled card for return trigger
        exiled_card_ref['id'] = card_id
        exiled_card_ref['owner'] = card.owner
        obj.state.exiled_with_source = [card_id]

        # Exile the card
        return [Event(
            type=EventType.EXILE,
            payload={
                'object_id': card_id,
                'exiled_by': obj.id
            },
            source=obj.id
        )]

    def etb_effect(event: Event, state: GameState) -> list[Event]:
        # Find opponents
        opponents = [pid for pid in state.players if pid != obj.controller]
        if not opponents:
            return []

        # For now, target first opponent (could add opponent choice later)
        target_opponent = opponents[0]

        # Get nonland cards from opponent's hand
        hand_key = f"hand_{target_opponent}"
        if hand_key not in state.zones:
            return []

        hand = state.zones[hand_key]
        state._game.emit(Event(type=EventType.LOOK_AT_HAND, payload={'player': obj.controller, 'target': target_opponent},
                               source=obj.id))
        valid_choices = []

        for card_id in hand.objects:
            card = state.objects.get(card_id)
            if card and CardType.LAND not in card.characteristics.types:
                valid_choices.append(card_id)

        # Gone before this resolves: the hand is seen, and no card is exiled "until it leaves" (CR 603.6e).
        if not valid_choices or obj.zone != ZoneType.BATTLEFIELD:
            return []

        # Create choice for the controller to pick a nonland card to exile (may = min 0)
        create_target_choice(
            state,
            obj.controller,
            obj.id,
            valid_choices,
            prompt="Look at opponent's hand. Choose a nonland card to exile (or none):",
            min_targets=0,
            max_targets=1,
            callback_data={
                'handler': handle_exile_choice,
                'bat_id': obj.id,
                'target_opponent': target_opponent
            }
        )
        return []

    def leaves_battlefield_filter(event: Event, state: GameState, source_obj: GameObject) -> bool:
        """Trigger when Deep-Cavern Bat leaves the battlefield."""
        return left_battlefield(event, state, source_obj)

    def leaves_battlefield_effect(event: Event, state: GameState) -> list[Event]:
        """Return the exiled card to its owner's hand."""
        exiled_id = exiled_card_ref.get('id')
        exiled_owner = exiled_card_ref.get('owner')

        if not exiled_id or exiled_id not in state.objects:
            return []

        exiled_card = state.objects[exiled_id]

        # Only return if still in exile
        if exiled_card.zone != ZoneType.EXILE:
            return []

        # Return to owner's hand
        return [Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': exiled_id,
                'from_zone': 'exile',
                'to_zone': f'hand_{exiled_owner}',
                'from_zone_type': ZoneType.EXILE,
                'to_zone_type': ZoneType.HAND
            },
            source=obj.id
        )]

    # Create leaves-the-battlefield interceptor
    def ltb_trigger_filter(event: Event, state: GameState) -> bool:
        return leaves_battlefield_filter(event, state, obj)

    def ltb_trigger_handler(event: Event, state: GameState) -> InterceptorResult:
        new_events = leaves_battlefield_effect(event, state)
        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=new_events
        )

    ltb_interceptor = Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=ltb_trigger_filter,
        handler=ltb_trigger_handler,
        duration='until_leaves'  # Fire once when leaving, then clean up
    )

    return [make_etb_trigger(obj, etb_effect), ltb_interceptor]


DEEPCAVERN_BAT = make_creature(
    name="Deep-Cavern Bat",
    power=1, toughness=1,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Bat"},
    text="Flying, lifelink\nWhen this creature enters, look at target opponent's hand. You may exile a nonland card from it until this creature leaves the battlefield.",
    setup_interceptors=deepcavern_bat_setup
)


def demon_wall_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """With a counter on it, defender no longer stops it attacking; {5}{B}:
    two +1/+1 counters on it."""
    def own_abilities(event: Event, st: GameState) -> bool:
        return (event.type == EventType.QUERY_ABILITIES and event.payload.get('object_id') == obj.id
                and any(n > 0 for n in obj.state.counters.values()))

    def without_defender(event: Event, st: GameState) -> InterceptorResult:
        new_event = event.copy()
        new_event.payload['granted'] = [k for k in new_event.payload.get('granted', [])
                                        if str(k).lower() != 'defender']
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new_event)

    def grow(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(type=EventType.COUNTER_ADDED,
                      payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 2}, source=o.id)]

    register_activated_ability(obj, cost="{5}{B}", effect_fn=grow,
                               description="{5}{B}: Put two +1/+1 counters on this creature.")
    return [Interceptor(id=new_id(), source=obj.id, controller=obj.controller, priority=InterceptorPriority.QUERY,
                        filter=own_abilities, handler=without_defender, duration='while_on_battlefield')]


DEMON_WALL = make_artifact_creature(
    name="Demon Wall",
    power=3, toughness=3,
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    subtypes={"Demon", "Wall"},
    text="Defender\nMenace (This creature can't be blocked except by two or more creatures.)\nAs long as this creature has a counter on it, it can attack as though it didn't have defender.\n{5}{B}: Put two +1/+1 counters on this creature.",
    setup_interceptors=demon_wall_setup,
)


def doomsday_excruciator_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, if it was cast, each player exiles all but
    the bottom six cards of their library face down. At the beginning of your
    upkeep, draw a card.

    A library's top is its first object (a draw takes ``objects[0]``), so the
    bottom six are its last six. Each card exiled is face down
    (``state.face_down``), so no player sees it; the flag is set as the
    trigger resolves, before its card moves (the move to exile keeps it).

    It was cast when it enters from the stack, as its spell resolves: the
    resolution's ZONE_CHANGE names no ``was_cast`` (src/engine/stack.py)."""
    def was_cast(event: Event, state: GameState, source_obj: GameObject) -> bool:
        return (event.type == EventType.ZONE_CHANGE
                and event.payload.get('to_zone_type') == ZoneType.BATTLEFIELD
                and event.payload.get('object_id') == source_obj.id
                and event.payload.get('from_zone_type') == ZoneType.STACK)

    def exile_all_but_six(event: Event, state: GameState) -> list[Event]:
        events = []
        for player_id in state.players:
            for card_id in list(state.zones[f"library_{player_id}"].objects)[:-6]:
                state.objects[card_id].state.face_down = True
                events.append(Event(
                    type=EventType.ZONE_CHANGE,
                    payload={'object_id': card_id, 'from_zone_type': ZoneType.LIBRARY,
                             'to_zone_type': ZoneType.EXILE, 'face_down': True},
                    source=obj.id, controller=obj.controller,
                ))
        return events

    def upkeep_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'count': 1}, source=obj.id)]
    return [make_etb_trigger(obj, exile_all_but_six, was_cast), make_upkeep_trigger(obj, upkeep_effect)]


DOOMSDAY_EXCRUCIATOR = make_creature(
    name="Doomsday Excruciator",
    power=6, toughness=6,
    mana_cost="{B}{B}{B}{B}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Demon"},
    text="Flying\nWhen this creature enters, if it was cast, each player exiles all but the bottom six cards of their library face down.\nAt the beginning of your upkeep, draw a card.",
    setup_interceptors=doomsday_excruciator_setup
)


def duress_resolve(targets, state: GameState) -> list[Event]:
    """Target opponent reveals their hand; the caster picks a noncreature,
    nonland card from it, and that player discards it."""
    spell = topmost_spell(state)
    if spell is None or spell.name != "Duress":
        return []
    caster = spell.controller
    chosen = [getattr(t, 'id', t) for group in (targets or []) for t in (group or [])]
    opponent = next((pid for pid in chosen if pid in state.players and pid != caster), None)
    if opponent is None:
        return []
    hand = state.zones.get(f"hand_{opponent}")
    cards = [state.objects[oid] for oid in (hand.objects if hand else [])]
    state._game.emit(Event(type=EventType.LOOK_AT_HAND, payload={'player': caster, 'target': opponent}, source=spell.id))
    valid = [c for c in cards if not ({CardType.CREATURE, CardType.LAND} & c.characteristics.types)]
    if not valid:
        return []  # the hand is revealed and holds nothing to take

    def discard(choice, selected, st: GameState) -> list[Event]:
        card = st.objects.get(selected[0]) if selected else None
        if card is None or card.zone != ZoneType.HAND:
            return []
        return [Event(type=EventType.DISCARD, payload={'player': opponent, 'object_id': card.id}, source=spell.id)]

    def mana_value(c: GameObject) -> int:
        return sum(int(x) if x.isdigit() else 1 for x in re.findall(r"\{([^}X]+)\}", c.characteristics.mana_cost or ""))

    return create_choice_and_resolve(
        state, choice_type="target", player_id=caster,
        prompt="Duress: their hand is revealed. Choose a noncreature, nonland card for them to discard",
        options=[{"id": c.id, "label": c.name, "name": c.name} for c in valid],
        source_id=spell.id, handler=discard, heuristic_pick=[max(valid, key=mana_value).id],
    )


DURESS = make_sorcery(
    name="Duress",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="Target opponent reveals their hand. You choose a noncreature, nonland card from it. That player discards that card.",
    resolve=duress_resolve,
    target_requirements=[target_player('opponent')],
)


def _shrink(oid: str, source_id: str) -> Event:
    return Event(type=EventType.PT_MODIFICATION,
                 payload={'object_id': oid, 'power_mod': -2, 'toughness_mod': -2, 'duration': 'end_of_turn'},
                 source=source_id)


def harvester_of_misery_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: every other creature gets -2/-2 until end of turn."""
    def enters(event: Event, st: GameState) -> list[Event]:
        return [_shrink(o.id, obj.id) for o in st.objects.values()
                if o.zone == ZoneType.BATTLEFIELD and o.id != obj.id and is_creature(o, st)]
    return [make_etb_trigger(obj, enters)]


def harvester_of_misery_in_hand(obj: GameObject, state: GameState) -> list[Interceptor]:
    """{1}{B}, Discard this card: target creature gets -2/-2 until end of turn."""
    def shrink(o: GameObject, st: GameState, targets) -> list[Event]:
        ids = [getattr(t, 'id', t) for t in targets if t is not None]
        return [_shrink(oid, o.id) for oid in ids
                if oid in st.objects and st.objects[oid].zone == ZoneType.BATTLEFIELD]

    register_activated_ability(obj, cost="{1}{B}, Discard this card", effect_fn=shrink,
                               description="{1}{B}, Discard this card: Target creature gets -2/-2 until end of turn.",
                               target_requirements=[target_creature()])
    return []


HARVESTER_OF_MISERY = make_creature(
    name="Harvester of Misery",
    power=5, toughness=4,
    mana_cost="{3}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Spirit"},
    text="Menace\nWhen this creature enters, other creatures get -2/-2 until end of turn.\n{1}{B}, Discard this card: Target creature gets -2/-2 until end of turn.",
    rarity="mythic",
    setup_interceptors=harvester_of_misery_setup,
)
HARVESTER_OF_MISERY.setup_in_hand = harvester_of_misery_in_hand


def _insatiable_avarice_tutor(spell, state: GameState, targets) -> list[Event]:
    """Mode 0: search your library for a card; shuffle, put on top. "A card" is found whenever there is one (CR 701.23d)."""
    if not spell or not state.zones[f"library_{spell.controller}"].objects:
        return []
    return open_library_search(state, spell.controller, spell.id, min_count=1, optional=False, destination="library_top",
                               prompt="Insatiable Avarice: search your library for a card, shuffle, then put it on top")


def _insatiable_avarice_draw_loss(spell, state: GameState, targets) -> list[Event]:
    """Mode 1: target player draws three cards and loses 3 life."""
    if not spell or not targets:
        return []
    pid = targets[0]
    if pid not in state.players:
        return []
    return [
        Event(type=EventType.DRAW,
              payload={'player': pid, 'amount': 3},
              source=spell.id),
        Event(type=EventType.LIFE_CHANGE,
              payload={'player': pid, 'amount': -3},
              source=spell.id),
    ]


_INSATIABLE_AVARICE_MODES = [
    SpreeMode(
        name="Tutor to top", extra_cost="{2}",
        effect_fn=_insatiable_avarice_tutor,
        description="Search your library for a card, shuffle, then put that card on top.",
    ),
    SpreeMode(
        name="Player draws 3, loses 3", extra_cost="{B}{B}",
        effect_fn=_insatiable_avarice_draw_loss, target_kind="player",
        targets_required=1,
        description="Target player draws three cards and loses 3 life.",
    ),
]


INSATIABLE_AVARICE = make_sorcery(
    name="Insatiable Avarice",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="Spree (Choose one or more additional costs.)\n+ {2} — Search your library for a card, then shuffle and put that card on top.\n+ {B}{B} — Target player draws three cards and loses 3 life.",
    setup_interceptors=lambda obj, state: make_spree_setup(obj, base_modes=_INSATIABLE_AVARICE_MODES),
    resolve=make_spree_resolve(_INSATIABLE_AVARICE_MODES),
)


def qarsi_revenant_in_graveyard(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Renew — {2}{B}, exile it from your graveyard: a flying, a deathtouch and
    a lifelink counter on target creature, as a sorcery."""
    def renew(o: GameObject, st: GameState, targets) -> list[Event]:
        ids = [getattr(t, 'id', t) for t in targets if t is not None]
        return [Event(type=EventType.COUNTER_ADDED,
                      payload={'object_id': oid, 'counter_type': kind, 'amount': 1}, source=o.id)
                for oid in ids if oid in st.objects and st.objects[oid].zone == ZoneType.BATTLEFIELD
                for kind in ('flying', 'deathtouch', 'lifelink')]

    register_activated_ability(
        obj, cost="{2}{B}, Exile this card", effect_fn=renew, sorcery_speed=True,
        description="Renew — {2}{B}, Exile this card from your graveyard: Put a flying counter, a deathtouch counter, and a lifelink counter on target creature.",
        target_requirements=[target_creature()],
    )
    return []


QARSI_REVENANT = make_creature(
    name="Qarsi Revenant",
    power=3, toughness=3,
    mana_cost="{1}{B}{B}",
    colors={Color.BLACK},
    subtypes={"Vampire"},
    text="Flying, deathtouch, lifelink\nRenew — {2}{B}, Exile this card from your graveyard: Put a flying counter, a deathtouch counter, and a lifelink counter on target creature. Activate only as a sorcery.",
    rarity="rare",
)
QARSI_REVENANT.setup_in_graveyard = qarsi_revenant_in_graveyard


def requiting_hex_resolve(targets, state: GameState) -> list[Event]:
    """Destroy the creature if it is still a legal target; gain 2 life if it
    was cast with its blight 1 (its own cast, src/engine/priority.py)."""
    spell = resolving(state, "Requiting Hex")
    events = []
    for oid in target_ids(targets):
        target = state.objects.get(oid)
        if on_battlefield(state, oid, CardType.CREATURE) and mana_value(target) <= 2:
            events.append(Event(type=EventType.OBJECT_DESTROYED, payload={'object_id': oid},
                                source=spell.id if spell else None))
    if spell is not None and getattr(spell.state, 'blighted', False):
        events.append(Event(type=EventType.LIFE_CHANGE,
                            payload={'player': spell.controller, 'amount': 2}, source=spell.id))
    return events


REQUITING_HEX = make_instant(
    name="Requiting Hex",
    mana_cost="{B}",
    colors={Color.BLACK},
    text="As an additional cost to cast this spell, you may blight 1. (You may put a -1/-1 counter on a creature you control.)\nDestroy target creature with mana value 2 or less. If this spell's additional cost was paid, you gain 2 life.",
    resolve=requiting_hex_resolve,
    target_requirements=[target_creature(mana_value_max=2)],
)


def _destroy_targets():
    """Destroy each chosen permanent target."""
    def _resolve(targets, state: GameState) -> list[Event]:
        spell = topmost_spell(state)
        source_id = spell.id if spell else None
        events: list[Event] = []
        for t in _flatten_targets(targets):
            if t.is_player:
                continue
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': t.id},
                source=source_id,
            ))
        return events
    return _resolve


def shoot_the_sheriff_resolve(targets: list, state: GameState) -> list[Event]:
    """Resolve Shoot the Sheriff (Phase 5b): Destroy target non-outlaw creature."""
    return _destroy_targets()(targets, state)


OUTLAW_TYPES = {"Assassin", "Mercenary", "Pirate", "Rogue", "Warlock"}


def _non_outlaw_creature_filter(obj: GameObject, state: GameState) -> bool:
    """Custom filter: creature that's not an outlaw type, as it is now: an animated land may be shot, unless it is every type."""
    return not get_subtypes(obj, state) & OUTLAW_TYPES


SHOOT_THE_SHERIFF = make_instant(
    name="Shoot the Sheriff",
    mana_cost="{1}{B}",
    colors={Color.BLACK},
    text="Destroy target non-outlaw creature. (Assassins, Mercenaries, Pirates, Rogues, and Warlocks are outlaws. Everyone else is fair game.)",
    resolve=shoot_the_sheriff_resolve,
    target_requirements=[
        TargetRequirement(
            filter=creature_filter(custom_filter=_non_outlaw_creature_filter),
            count=1,
            label="target non-outlaw creature",
        ),
    ],
)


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


def unholy_annex_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Room — Unholy Annex: end-step draw + drain (Demon-conditional). Ritual Chamber: 6/6 Demon flying."""
    # Door 1 ("Unholy Annex") has no unlock effect: its end-step trigger is
    # unholy_annex_extra below.
    def door2_effect(o: GameObject, st: GameState) -> list[Event]:
        # Ritual Chamber: create a 6/6 black Demon creature token with flying.
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={
                'controller': o.controller, 'name': 'Demon',
                'power': 6, 'toughness': 6,
                'colors': {Color.BLACK},
                'types': {CardType.CREATURE},
                'subtypes': {'Demon'},
                'keywords': ['flying'],
            },
            source=o.id, controller=o.controller,
        )]

    def unholy_annex_extra(o: GameObject, st: GameState) -> list[Interceptor]:
        # At the beginning of your end step, draw a card. If you control a Demon,
        # each opponent loses 2 life and you gain 2 life. Otherwise, lose 2 life.
        def filt(event: Event, state: GameState) -> bool:
            if event.type != EventType.PHASE_START:
                return False
            if event.payload.get('phase') != 'end_step':
                return False
            if state.active_player != o.controller:
                return False
            current = state.objects.get(o.id)
            return current is not None and is_door_unlocked(current, "Unholy Annex")

        def handler(event: Event, state: GameState) -> InterceptorResult:
            events: list[Event] = [Event(
                type=EventType.DRAW,
                payload={'player': o.controller, 'count': 1},
                source=o.id, controller=o.controller,
            )]
            controls_demon = any(
                gobj.zone == ZoneType.BATTLEFIELD
                and gobj.controller == o.controller
                and 'Demon' in get_subtypes(gobj, state)
                for gobj in state.objects.values()
            )
            if controls_demon:
                for pid in state.players.keys():
                    if pid != o.controller:
                        events.append(Event(
                            type=EventType.LIFE_CHANGE,
                            payload={'player': pid, 'amount': -2},
                            source=o.id, controller=o.controller,
                        ))
                events.append(Event(
                    type=EventType.LIFE_CHANGE,
                    payload={'player': o.controller, 'amount': 2},
                    source=o.id, controller=o.controller,
                ))
            else:
                events.append(Event(
                    type=EventType.LIFE_CHANGE,
                    payload={'player': o.controller, 'amount': -2},
                    source=o.id, controller=o.controller,
                ))
            return InterceptorResult(action=InterceptorAction.REACT, new_events=events)

        return [Interceptor(
            id=new_id(),
            source=o.id,
            controller=o.controller,
            priority=InterceptorPriority.REACT,
            filter=filt,
            handler=handler,
            duration='while_on_battlefield',
            is_triggered_ability=True,
            effect_fn=lambda e, s: (handler(e, s).new_events or []),
        )]

    return make_room_setup(
        door1_name="Unholy Annex",
        door2_name="Ritual Chamber",
        door2_cost="{3}{B}{B}",
        door2_unlock_effect=door2_effect,
        extra_setup=unholy_annex_extra,
    )(obj, state)


UNHOLY_ANNEX = make_enchantment(
    name="Unholy Annex",
    mana_cost="{2}{B}",
    colors={Color.BLACK},
    text="Unholy Annex {2}{B}:\nAt the beginning of your end step, draw a card. If you control a Demon, each opponent loses 2 life and you gain 2 life. Otherwise, you lose 2 life.\n//\nRitual Chamber {3}{B}{B}:\nWhen you unlock this door, create a 6/6 black Demon creature token with flying.",
    subtypes={"Room"},
    setup_interceptors=unholy_annex_setup,
)
