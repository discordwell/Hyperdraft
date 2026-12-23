"""Blue cards of the Magic decks."""

from src.cards.card_factories import make_instant, make_sorcery
from src.cards.interceptor_helpers import (
    aimed, counter_unless_paid, discard_a_card, legal_target_ids, make_copy_token_event, make_cost_reduction,
    make_etb_trigger, make_spell_cast_trigger, make_spree_resolve, make_spree_setup, make_static_pt_boost, make_tap_trigger, make_ward,
    make_warp_setup, mana_value, normalize_target, resolving, SpreeMode, target_ids, topmost_spell,
)
from src.engine import (
    CardFace, CardType, Color, Event, EventType, GameObject, GameState, Interceptor, InterceptorAction, InterceptorPriority,
    InterceptorResult, make_creature, make_enchantment, new_id, ZoneType,
)
from src.engine.activated import register_activated_ability
from src.engine.library_search import _shuffle_library
from src.engine.pending_choice_helpers import create_choice_and_resolve
from src.engine.queries import is_creature
from src.engine.replacements import make_draw_replacer
from src.engine.spell_resolve import _flatten_targets
from src.engine.targeting import spell_filter, target_spell, TargetFilter, TargetRequirement
from src.engine.turn_state import _get_rng, cards_drawn_this_turn
from .shared import caster_and_spell, class_level, lessons_in_graveyard, register_class_levels, return_to_owners_hand


def accumulate_wisdom_resolve(targets: list, state: GameState) -> list[Event]:
    """Look at the top three: all of them to the hand with three or more Lessons in the graveyard, else one of them there
    and the rest to the bottom."""
    caster_id, spell_id = caster_and_spell(state, "Accumulate Wisdom")
    library = state.zones[f"library_{caster_id}"]
    top = list(library.objects[:3])
    if not top:
        return []

    def to_hand(ids: list[str]) -> list[Event]:
        return [Event(type=EventType.ZONE_CHANGE, source=spell_id,
                      payload={'object_id': oid, 'from_zone_type': ZoneType.LIBRARY, 'to_zone_type': ZoneType.HAND})
                for oid in ids]

    if lessons_in_graveyard(state, caster_id) >= 3:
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
        source_id=spell_id, handler=keep, heuristic_pick=[top[0]])


ACCUMULATE_WISDOM = make_instant(
    name="Accumulate Wisdom",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Look at the top three cards of your library. Put one of those cards into your hand and the rest on the bottom of your library in any order. Put each of those cards into your hand instead if there are three or more Lesson cards in your graveyard.",
    subtypes={"Lesson"},
    resolve=accumulate_wisdom_resolve,
)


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
    caster_id, spell_id = caster_and_spell(state, "Boomerang Basics")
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


BOOMERANG_BASICS = make_sorcery(
    name="Boomerang Basics",
    mana_cost="{U}",
    colors={Color.BLUE},
    text="Return target nonland permanent to its owner's hand. If you controlled that permanent, draw a card.",
    subtypes={"Lesson"},
    resolve=boomerang_basics_resolve,
    target_requirements=[TargetRequirement(filter=_nonland_permanent(), label="target nonland permanent")],
)


def consult_the_star_charts_resolve(targets: list, state: GameState) -> list[Event]:
    """Look at the top X (X = lands you control); one to hand, two if kicked;
    the rest to the bottom in a random order."""
    spell = resolving(state, "Consult the Star Charts")
    if spell is None:
        return []
    caster = spell.controller
    lands = sum(1 for o in state.objects.values() if o.zone == ZoneType.BATTLEFIELD
                and o.controller == caster and CardType.LAND in o.characteristics.types)
    top = list(state.zones[f"library_{caster}"].objects[:lands])
    if not top:
        return []
    keep = min(2 if getattr(spell.state, 'kicked', False) else 1, len(top))

    def chosen(choice, selected, st: GameState) -> list[Event]:
        library = st.zones[f"library_{caster}"]
        kept = [oid for oid in selected if oid in top][:keep]
        rest = [oid for oid in top if oid not in kept and oid in library.objects]
        _get_rng(st).shuffle(rest)
        for oid in rest:
            library.objects.remove(oid)
        library.objects.extend(rest)
        return [Event(type=EventType.ZONE_CHANGE,
                      payload={'object_id': oid, 'from_zone_type': ZoneType.LIBRARY, 'to_zone_type': ZoneType.HAND},
                      source=spell.id) for oid in kept]

    spells_first = sorted(top, key=lambda oid: CardType.LAND in state.objects[oid].characteristics.types)
    return create_choice_and_resolve(
        state, choice_type="target", player_id=caster,
        prompt=f"Consult the Star Charts: put {keep} into your hand (the rest go to the bottom)",
        options=[{"id": oid, "label": state.objects[oid].name, "name": state.objects[oid].name} for oid in top],
        source_id=spell.id, min_choices=keep, max_choices=keep, handler=chosen,
        heuristic_pick=spells_first[:keep],
    )


CONSULT_THE_STAR_CHARTS = make_instant(
    name="Consult the Star Charts",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Kicker {1}{U} (You may pay an additional {1}{U} as you cast this spell.)\nLook at the top X cards of your library, where X is the number of lands you control. Put one of those cards into your hand. If this spell was kicked, put two of those cards into your hand instead. Put the rest on the bottom of your library in a random order.",
    resolve=consult_the_star_charts_resolve,
)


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


DISDAINFUL_STROKE = make_instant(
    name="Disdainful Stroke",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Counter target spell with mana value 4 or greater.",
    resolve=disdainful_stroke_resolve,
    target_requirements=[target_spell(mana_value_min=4)],
)


def first_time_flyer_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """+1/+1 as long as there is a Lesson card in your graveyard."""
    return make_static_pt_boost(obj, 1, 1, lambda target, st: (
        target.id == obj.id and lessons_in_graveyard(st, target.controller) > 0))


FIRST_TIME_FLYER = make_creature(
    name="First-Time Flyer",
    power=1, toughness=2,
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    subtypes={"Human", "Pilot", "Ally"},
    text="Flying\nThis creature gets +1/+1 as long as there's a Lesson card in your graveyard.",
    rarity="common",
    setup_interceptors=first_time_flyer_setup,
)


def grangran_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever Gran-Gran becomes tapped, draw then discard.
    Noncreature spells cost {1} less while 3+ Lessons are in your graveyard."""
    def tap_effect(event: Event, state: GameState) -> list[Event]:
        # A DISCARD with an amount and no card discards nothing: the card is chosen.
        state._game.emit(Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id))
        return discard_a_card(obj.controller, state, obj.id, "Gran-Gran: discard a card")
    def three_lessons(card: GameObject, player_id: str, st: GameState) -> bool:
        return (player_id == obj.controller and CardType.CREATURE not in card.characteristics.types
                and lessons_in_graveyard(st, obj.controller) >= 3)

    return [make_tap_trigger(obj, tap_effect), make_cost_reduction(obj, applies_to=three_lessons, amount=1)]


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


def _counter_unless_pays(name: str, cost_text: str):
    """"Counter target spell unless its controller pays <cost>"
    (counter_unless_paid): the target's controller is asked when the mana is
    there; paid, the mana is spent."""
    def resolve(targets: list, state: GameState) -> list[Event]:
        caster_id, spell_id = caster_and_spell(state, name)
        for group in targets or []:
            for target in group or []:
                tid, _ = normalize_target(target, state)
                victim = state.objects.get(tid)
                if victim is None or victim.zone != ZoneType.STACK:
                    continue
                return counter_unless_paid(state, spell_id=tid, payer=victim.controller, source_id=spell_id,
                                           mana_cost=cost_text)
        return []
    return resolve


ITLL_QUENCH_YA = make_instant(
    name="It'll Quench Ya!",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Counter target spell unless its controller pays {2}.",
    subtypes={"Lesson"},
    resolve=_counter_unless_pays("It'll Quench Ya!", "{2}"),
    target_requirements=[target_spell()],
)


def marang_river_regent_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: return up to two other nonland permanents to their owners' hands."""
    def enters(event: Event, st: GameState) -> list[Event]:
        options = [o for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD and o.id != obj.id
                   and CardType.LAND not in o.characteristics.types]
        if not options:
            return []

        def bounce(choice, selected, s2: GameState) -> list[Event]:
            events = []
            for oid in (selected or [])[:2]:
                events += return_to_owners_hand(oid, s2, obj.id)
            return events

        theirs = sorted((o for o in options if o.controller != obj.controller), key=mana_value, reverse=True)
        return create_choice_and_resolve(
            st, choice_type="target", player_id=obj.controller,
            prompt="Marang River Regent: return up to two other nonland permanents to their owners' hands",
            options=[{"id": o.id, "label": o.name, "name": o.name} for o in options],
            source_id=obj.id, min_choices=0, max_choices=2, handler=bounce,
            heuristic_pick=[o.id for o in theirs[:2]],
        )

    return [aimed(make_etb_trigger(obj, enters))]


def marang_river_regent_in_hand(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Coil and Catch {3}{U}, an instant from the hand: draw three, discard
    one, then the card is shuffled into its owner's library. It is offered as
    an ability of the card in hand, and activating that casts the spell
    (``CardDefinition.adventure``, ``PrioritySystem._cast_half``)."""
    def coil_and_catch(o: GameObject, st: GameState, targets) -> list[Event]:
        st._game.emit(Event(type=EventType.DRAW, payload={'player': o.controller, 'amount': 3}, source=o.id))
        if o.zone in (ZoneType.HAND, ZoneType.STACK):
            st._game.emit(Event(type=EventType.ZONE_CHANGE,
                                payload={'object_id': o.id, 'from_zone_type': o.zone,
                                         'to_zone_type': ZoneType.LIBRARY}, source=o.id))
            _shuffle_library(st, o.owner)
        return discard_a_card(o.controller, st, o.id, "Coil and Catch: discard a card")

    register_activated_ability(obj, cost="{3}{U}", effect_fn=coil_and_catch,
                               description="Coil and Catch {3}{U}: Draw three cards, then discard a card.")
    return []


MARANG_RIVER_REGENT = make_creature(
    name="Marang River Regent",
    power=6, toughness=7,
    mana_cost="{4}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Dragon"},
    text="Flying\nWhen this creature enters, return up to two other target nonland permanents to their owners' hands.\n// Adventure — Coil and Catch {3}{U} (Instant)\nDraw three cards, then discard a card. (Then shuffle this card into its owner's library.)",
    rarity="rare",
    setup_interceptors=marang_river_regent_setup,
)
MARANG_RIVER_REGENT.setup_in_hand = marang_river_regent_in_hand
MARANG_RIVER_REGENT.adventure = CardFace(
    name="Coil and Catch", mana_cost="{3}{U}", types={CardType.INSTANT}, text="Draw three cards, then discard a card.")


def _resolve_counter_targeted_spell():
    """Counter each chosen spell target (move from stack to GY)."""
    def _resolve(targets, state: GameState) -> list[Event]:
        spell = topmost_spell(state)
        source_id = spell.id if spell else None
        events: list[Event] = []
        for t in _flatten_targets(targets):
            if t.is_player:
                continue
            target_card = state.objects.get(t.id)
            if target_card is None or target_card.zone != ZoneType.STACK:
                continue
            events.append(Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    'object_id': t.id,
                    'from_zone': 'stack',
                    'to_zone': f'graveyard_{target_card.owner}',
                    'to_zone_type': ZoneType.GRAVEYARD,
                    'reason': 'countered',
                },
                source=source_id,
            ))
        return events
    return _resolve


def negate_resolve(targets: list, state: GameState) -> list[Event]:
    """Resolve Negate: counter the chosen noncreature spell (Phase 5b).

    Targets are pre-chosen at cast time via ``target_requirements``.
    """
    return _resolve_counter_targeted_spell()(targets, state)


def _noncreature_spell_filter(obj: GameObject, state: GameState) -> bool:
    """Match spells on the stack whose card type isn't creature."""
    return CardType.CREATURE not in obj.characteristics.types


NEGATE = make_instant(
    name="Negate",
    mana_cost="{1}{U}",
    colors={Color.BLUE},
    text="Counter target noncreature spell.",
    resolve=negate_resolve,
    target_requirements=[
        TargetRequirement(
            filter=spell_filter(custom_filter=_noncreature_spell_filter),
            count=1,
            label="target noncreature spell",
        ),
    ],
)


def quantum_riddler_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: draw a card. With one card or none in your hand, each draw of yours is one card larger."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        return [Event(
            type=EventType.DRAW,
            payload={'player': obj.controller, 'amount': 1},
            source=obj.id
        )]

    def short_hand(st: GameState) -> bool:
        return len(st.zones[f'hand_{obj.controller}'].objects) <= 1

    return [make_etb_trigger(obj, etb_effect), make_draw_replacer(obj, addend=1, when=short_hand)]


QUANTUM_RIDDLER = make_creature(
    name="Quantum Riddler",
    power=4, toughness=6,
    mana_cost="{3}{U}{U}",
    colors={Color.BLUE},
    subtypes={"Sphinx"},
    text="Flying\nWhen this creature enters, draw a card.\nAs long as you have one or fewer cards in hand, if you would draw one or more cards, you draw that many cards plus one instead.\nWarp {1}{U}",
    setup_interceptors=make_warp_setup("{1}{U}", inner_setup=quantum_riddler_setup),
)


def spell_snare_resolve(targets, state: GameState) -> list[Event]:
    """Counter the spell if it is still on the stack with mana value 2."""
    spell = resolving(state, "Spell Snare")
    return [Event(type=EventType.COUNTER, payload={'spell_id': oid}, source=spell.id if spell else None)
            for oid in target_ids(targets)
            if oid in state.objects and state.objects[oid].zone == ZoneType.STACK
            and mana_value(state.objects[oid]) == 2]


SPELL_SNARE = make_instant(
    name="Spell Snare",
    mana_cost="{U}",
    colors={Color.BLUE},
    text="Counter target spell with mana value 2.",
    resolve=spell_snare_resolve,
    target_requirements=[target_spell(mana_value_min=2, mana_value_max=2)],
)


def _card_options(state: GameState, ids: list[str]) -> list[dict]:
    return [{"id": oid, "label": state.objects[oid].name, "name": state.objects[oid].name} for oid in ids]


def _best_two_to_keep(state: GameState, player_id: str, ids: list[str]) -> list[str]:
    """The bot's pick from Stock Up's five: one land while it has fewer than
    four lands in play, then its costliest other cards."""
    def is_land(oid):
        return CardType.LAND in state.objects[oid].characteristics.types
    lands_in_play = sum(1 for o in state.objects.values()
                        if o.zone == ZoneType.BATTLEFIELD and o.controller == player_id
                        and CardType.LAND in o.characteristics.types)
    lands = [oid for oid in ids if is_land(oid)]
    spells = sorted((oid for oid in ids if not is_land(oid)),
                    key=lambda oid: -mana_value(state.objects[oid]))
    picks = lands[:1] if lands_in_play < 4 else []
    picks += [oid for oid in spells + lands if oid not in picks]
    return picks[:2]


def stock_up_resolve(targets: list, state: GameState) -> list[Event]:
    """Look at the top five; two go to the hand, the rest to the bottom."""
    spell = resolving(state, "Stock Up")
    if spell is None:
        return []
    caster = spell.controller
    library = state.zones[f"library_{caster}"]
    top = list(library.objects[:5])
    if not top:
        return []

    def keep(choice, selected, st: GameState) -> list[Event]:
        lib = st.zones[f"library_{caster}"]
        kept = [oid for oid in selected if oid in top]
        rest = [oid for oid in top if oid not in kept and oid in lib.objects]
        for oid in rest:
            lib.objects.remove(oid)
        lib.objects.extend(rest)
        return [Event(type=EventType.ZONE_CHANGE,
                      payload={'object_id': oid, 'from_zone_type': ZoneType.LIBRARY,
                               'to_zone_type': ZoneType.HAND},
                      source=spell.id) for oid in kept]

    count = min(2, len(top))
    return create_choice_and_resolve(
        state, choice_type="target", player_id=caster,
        prompt="Stock Up: put two of these into your hand (the rest go to the bottom)",
        options=_card_options(state, top), source_id=spell.id,
        min_choices=count, max_choices=count, handler=keep,
        heuristic_pick=_best_two_to_keep(state, caster, top),
    )


STOCK_UP = make_sorcery(
    name="Stock Up",
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    text="Look at the top five cards of your library. Put two of them into your hand and the rest on the bottom of your library in any order.",
    rarity="uncommon",
    resolve=stock_up_resolve,
)


def stormchasers_talent_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Level 1: enters with a 1/1 Otter with prowess. Level 2 ({3}{U}): an
    instant or sorcery card back from your graveyard. Level 3 ({5}{U}): an
    Otter for each instant or sorcery spell you cast."""
    def otter(event: Event = None, st: GameState = None) -> list[Event]:
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={'controller': obj.controller, 'token_type': 'Creature',
                     'name': 'Otter', 'power': 1, 'toughness': 1,
                     'colors': {Color.BLUE, Color.RED}, 'subtypes': {'Otter'},
                     'keywords': ['prowess']},
            source=obj.id)]

    def on_level(o: GameObject, st: GameState, level: int) -> list[Event]:
        if level != 2:
            return []
        grave = st.zones.get(f"graveyard_{o.controller}")
        spells = [st.objects[oid] for oid in (grave.objects if grave else [])
                  if {CardType.INSTANT, CardType.SORCERY} & st.objects[oid].characteristics.types]
        if not spells:
            return []

        def back(choice, selected, s2: GameState) -> list[Event]:
            card = s2.objects.get(selected[0]) if selected else None
            if card is None or card.zone != ZoneType.GRAVEYARD:
                return []
            return [Event(type=EventType.ZONE_CHANGE,
                          payload={'object_id': card.id, 'from_zone_type': ZoneType.GRAVEYARD,
                                   'to_zone_type': ZoneType.HAND}, source=o.id)]

        return create_choice_and_resolve(
            st, choice_type="target", player_id=o.controller,
            prompt="Stormchaser's Talent: return an instant or sorcery card from your graveyard to your hand",
            options=[{"id": c.id, "label": c.name, "name": c.name} for c in spells],
            source_id=o.id, handler=back,
            heuristic_pick=[max(spells, key=lambda c: len(c.characteristics.mana_cost or "")).id],
        )

    def spell_cast(event: Event, st: GameState, source: GameObject) -> bool:
        if event.type not in (EventType.CAST, EventType.SPELL_CAST) or class_level(obj) < 3:
            return False
        caster = event.payload.get('caster') or event.controller
        types = set(event.payload.get('types', []))
        return caster == obj.controller and bool({CardType.INSTANT, CardType.SORCERY} & types)

    register_class_levels(obj, "{3}{U}", "{5}{U}", on_level)
    return [make_etb_trigger(obj, otter), make_spell_cast_trigger(obj, otter, filter_fn=spell_cast)]


STORMCHASERS_TALENT = make_enchantment(
    name="Stormchaser's Talent",
    mana_cost="{U}",
    colors={Color.BLUE},
    text="(Gain the next level as a sorcery to add its ability.)\nWhen this Class enters, create a 1/1 blue and red Otter creature token with prowess.\n{3}{U}: Level 2\nWhen this Class becomes level 2, return target instant or sorcery card from your graveyard to your hand.\n{5}{U}: Level 3\nWhenever you cast an instant or sorcery spell, create a 1/1 blue and red Otter creature token with prowess.",
    subtypes={"Class"},
    setup_interceptors=stormchasers_talent_setup,
)


def the_unagi_of_kyoshi_island_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Ward—Waterbend {4}: the targeting opponent pays {4}, and may tap their
    artifacts and creatures to help, each paying {1}, or the spell or ability
    is countered (make_ward's waterbend cost).

    Plus: whenever an opponent draws their second card each turn, draw two.
    """
    ward_ic = make_ward(obj, custom_cost="Waterbend {4}")

    def opp_second_draw_filter(event: Event, st: GameState) -> bool:
        if event.type != EventType.DRAW:
            return False
        drawer = event.payload.get('player')
        if not drawer or drawer == obj.controller or drawer not in st.players:
            return False
        drawn = cards_drawn_this_turn(drawer, st)       # with this draw, and with those from before the Unagi came
        return drawn - int(event.payload.get('amount', event.payload.get('count', 1)) or 1) < 2 <= drawn

    def unagi_react(event: Event, st: GameState) -> list[Event]:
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


def _three_steps_ahead_counter(spell, state: GameState, targets) -> list[Event]:
    """+ {1}{U}: counter target spell (the counterspell glue's COUNTER_SPELL)."""
    return [Event(type=EventType.COUNTER_SPELL, payload={'spell_id': tid}, source=spell.id,
                  controller=spell.controller)
            for tid in target_ids(targets)
            if tid in state.objects and state.objects[tid].zone == ZoneType.STACK and tid != spell.id]


def _three_steps_ahead_copy(spell, state: GameState, targets) -> list[Event]:
    """+ {3}: a token that's a copy of target artifact or creature you control
    (make_copy_token_event: OBJECT_CREATED with copy_of)."""
    events = []
    for tid in target_ids(targets):
        target = state.objects.get(tid)
        if target is not None and target.zone == ZoneType.BATTLEFIELD and target.controller == spell.controller:
            events.extend(make_copy_token_event(tid, spell.controller, spell.id))
    return events


def _three_steps_ahead_draw_then_discard(spell, state: GameState, targets) -> list[Event]:
    """+ {2}: draw two cards, then discard a card (chosen after the draw)."""
    state._game.emit(Event(type=EventType.DRAW, payload={'player': spell.controller, 'amount': 2}, source=spell.id))
    return discard_a_card(spell.controller, state, spell.id, "Three Steps Ahead: discard a card")


def _three_steps_ahead_legal_spells(spell, state):
    """Spells on the stack other than this one."""
    stack = state.zones.get('stack')
    return [oid for oid in (stack.objects if stack else []) if oid != spell.id and oid in state.objects]


def _three_steps_ahead_legal_copy_targets(spell, state):
    """Artifacts and creatures the caster controls."""
    return [obj.id for obj in state.objects.values()
            if obj.zone == ZoneType.BATTLEFIELD and obj.controller == spell.controller
            and (CardType.ARTIFACT in obj.characteristics.types or is_creature(obj, state))]


_THREE_STEPS_AHEAD_MODES = [
    SpreeMode(
        name="Counter target spell", extra_cost="{1}{U}",
        effect_fn=_three_steps_ahead_counter, target_kind="spell",
        targets_required=1,
        description="Counter target spell.",
        legal_targets_filter=_three_steps_ahead_legal_spells,
    ),
    SpreeMode(
        name="Copy your artifact or creature", extra_cost="{3}",
        effect_fn=_three_steps_ahead_copy, target_kind="artifact or creature you control",
        targets_required=1,
        description="Create a token that's a copy of target artifact or creature you control.",
        legal_targets_filter=_three_steps_ahead_legal_copy_targets,
    ),
    SpreeMode(
        name="Draw two, discard one", extra_cost="{2}",
        effect_fn=_three_steps_ahead_draw_then_discard,
        description="Draw two cards, then discard a card.",
    ),
]


THREE_STEPS_AHEAD = make_instant(
    name="Three Steps Ahead",
    mana_cost="{U}",
    colors={Color.BLUE},
    text=(
        "Spree (Choose one or more additional costs.)\n"
        "+ {1}{U} — Counter target spell.\n"
        "+ {3} — Create a token that's a copy of target artifact or creature you control.\n"
        "+ {2} — Draw two cards, then discard a card."
    ),
    setup_interceptors=lambda obj, state: make_spree_setup(obj, base_modes=_THREE_STEPS_AHEAD_MODES),
    resolve=make_spree_resolve(_THREE_STEPS_AHEAD_MODES),
)


def tolarian_terror_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Costs {1} less for each instant and sorcery card in your graveyard. Ward {2}."""
    def spells_spent(card: GameObject, st: GameState) -> int:
        return sum(bool({CardType.INSTANT, CardType.SORCERY} & st.objects[oid].characteristics.types)
                   for oid in st.zones[f'graveyard_{card.owner}'].objects)

    return [make_cost_reduction(obj, applies_to=None, amount=spells_spent, self_only=True), make_ward(obj, mana_cost="{2}")]


TOLARIAN_TERROR = make_creature(
    name="Tolarian Terror",
    power=5, toughness=5,
    mana_cost="{6}{U}",
    colors={Color.BLUE},
    subtypes={"Serpent"},
    text="This spell costs {1} less to cast for each instant and sorcery card in your graveyard.\nWard {2} (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {2}.)",
    rarity="common",
    setup_interceptors=tolarian_terror_setup,
)


def winternight_stories_resolve(targets: list, state: GameState) -> list[Event]:
    """Draw three, then discard two cards, or one creature card instead."""
    spell = resolving(state, "Winternight Stories")
    if spell is None:
        return []
    me = spell.controller
    state._game.emit(Event(type=EventType.DRAW, payload={'player': me, 'amount': 3}, source=spell.id))
    hand = state.zones.get(f"hand_{me}")
    cards = [state.objects[oid] for oid in (hand.objects if hand else [])]
    if not cards:
        return []
    creatures = [c for c in cards if CardType.CREATURE in c.characteristics.types]

    def is_creature(oid) -> bool:
        return oid in state.objects and CardType.CREATURE in state.objects[oid].characteristics.types

    def allowed(choice, selected) -> tuple[bool, str]:
        if len(selected) == 1 and not is_creature(selected[0]) and len(cards) > 1:
            return False, "Discard two cards, or one creature card"
        return True, ""

    def discard(choice, selected, st: GameState) -> list[Event]:
        return [Event(type=EventType.DISCARD, payload={'player': me, 'object_id': oid}, source=spell.id)
                for oid in selected if oid in st.objects and st.objects[oid].zone == ZoneType.HAND]

    pick = [min(creatures, key=mana_value).id] if creatures else \
        [c.id for c in sorted(cards, key=lambda c: (CardType.LAND not in c.characteristics.types, mana_value(c)))][:2]
    return create_choice_and_resolve(
        state, choice_type="discard", player_id=me,
        prompt="Winternight Stories: discard two cards, or one creature card",
        options=[{"id": c.id, "label": c.name, "name": c.name} for c in cards],
        source_id=spell.id, min_choices=1, max_choices=min(2, len(cards)), handler=discard,
        heuristic_pick=pick, validator=allowed,
    )


WINTERNIGHT_STORIES = make_sorcery(
    name="Winternight Stories",
    mana_cost="{2}{U}",
    colors={Color.BLUE},
    text="Draw three cards. Then discard two cards unless you discard a creature card.\nHarmonize {4}{U} (You may cast this card from your graveyard for its harmonize cost. You may tap a creature you control to reduce that cost by {X}, where X is its power. Then exile this spell.)",
    rarity="rare",
    resolve=winternight_stories_resolve,
)
