"""Magic engine rules outside the cast path (MTG-19, wave 4).

Each test builds a real ``Game`` and reads what a player or a caller meets:
the legal-action list (``PrioritySystem.get_legal_actions``), the combat
manager, auto-pay (``ManaSystem.pay_cost``), the event pipeline and its log,
and the turn's tallies.

Turns are begun the way ``TurnManager.run_turn`` begins one (``turn.py``,
the lines that set the active player and the turn number, stamp
``turn_start_timestamp`` and clear the new active player's flags), so a test
can stop in a main phase without running a whole turn.
"""
import pytest

from src.cards import ALL_CARDS
from src.engine import ActionType, AttackDeclaration, BlockDeclaration, Event, EventType, Game, PlayerAction
from src.engine.activated import register_activated_ability
from src.engine.queries import has_ability
from src.engine.turn import Phase, Step
from src.engine.mana import ManaCost
from src.engine.queries import is_creature
from src.engine.turn_state import creatures_died_this_turn, life_lost_this_turn
from src.engine.types import (
    CardDefinition, CardType, Characteristics, Color, Interceptor, InterceptorAction, InterceptorPriority,
    InterceptorResult, ZoneType, new_id,
)


def _game():
    game = Game()
    a, b = game.add_player("A"), game.add_player("B")
    game.turn_manager.set_turn_order([a.id, b.id])
    return game, a, b


def _begin_turn(game, player):
    """``TurnManager.run_turn``'s turn-start lines, then its first main phase."""
    tm, state = game.turn_manager, game.state
    tm.turn_state.active_player_id = state.active_player = player.id
    tm.turn_state.turn_number += 1
    state.turn_number = tm.turn_state.turn_number
    state.turn_start_timestamp = state.next_timestamp()
    tm._clear_summoning_sickness(player.id)
    tm.turn_state.phase, tm.turn_state.step = Phase.PRECOMBAT_MAIN, Step.MAIN


def _definition(name, types=(CardType.CREATURE,), power=2, toughness=2, text="", setup=None, **characteristics):
    return CardDefinition(
        name=name, mana_cost="{1}", text=text, setup_interceptors=setup,
        characteristics=Characteristics(types=set(types), power=power, toughness=toughness, mana_cost="{1}",
                                        **characteristics),
    )


def _enter(game, player, card_def):
    """``card_def`` cast from ``player``'s hand: it enters the battlefield now."""
    obj = game.create_object(name=card_def.name, owner_id=player.id, zone=ZoneType.HAND,
                             characteristics=card_def.characteristics, card_def=card_def)
    game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": obj.id, "from_zone_type": ZoneType.HAND, "to_zone_type": ZoneType.BATTLEFIELD,
    }))
    return obj


def _put(game, player, card_def, zone=ZoneType.BATTLEFIELD):
    """``card_def`` put in ``zone``; on the battlefield, since before this turn."""
    obj = game.create_object(name=card_def.name, owner_id=player.id, zone=zone,
                             characteristics=card_def.characteristics, card_def=card_def)
    if zone == ZoneType.BATTLEFIELD:
        obj.entered_zone_at = -1
        obj.state.summoning_sickness = False
    return obj


def _offered(game, player, source):
    return [la.ability_id for la in game.priority_system.get_legal_actions(player.id) if la.source_id == source.id]


def _legal(game, player, kind, obj, words=""):
    """The one legal action of ``kind`` on ``obj`` whose description holds ``words``."""
    [action] = [
        la for la in game.priority_system.get_legal_actions(player.id)
        if la.type == kind and obj.id in (la.card_id, la.source_id) and words in (la.description or "")
    ]
    return action


async def _take(game, player, action, *answers):
    """``player`` takes a legal action (the call a session or a bot makes) and
    answers each choice it asks, in order, as a session does."""
    events = await game.priority_system._execute_action(PlayerAction(
        type=action.type, player_id=player.id, card_id=action.card_id, source_id=action.source_id,
        ability_id=action.ability_id,
    ))
    for answer in answers:
        choice = game.state.pending_choice
        ok, error, more = game.submit_choice(choice.id, choice.player, list(answer))
        assert ok, error
        events += more
    assert game.state.pending_choice is None
    return events


async def _resolve_stack(game):
    """Both players pass until the stack is empty."""
    async def passes(player_id, legal):
        return PlayerAction(type=ActionType.PASS, player_id=player_id)
    game.priority_system.get_human_action = passes
    await game.priority_system.run_priority_loop()


def _creature_deaths_heard(game):
    """A "whenever a creature dies" listener: the id of every creature an
    OBJECT_DESTROYED event resolves on."""
    heard = []

    def hear(event, state):
        heard.append(event.payload["object_id"])
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id=new_id(), source="TEST", controller="TEST", priority=InterceptorPriority.REACT,
        filter=lambda event, state: event.type == EventType.OBJECT_DESTROYED, handler=hear, duration="forever",
    ))
    return heard


def _tapper_setup(obj, state):
    register_activated_ability(
        obj, "{T}", lambda o, s, t: [Event(type=EventType.DRAW, payload={"player": o.controller, "amount": 1})],
        description="{T}: Draw a card.",
    )
    return []


TAPPER = CardDefinition(
    name="Tapper", mana_cost="{1}", text="{T}: Draw a card.",
    characteristics=Characteristics(types={CardType.CREATURE}, power=1, toughness=1, mana_cost="{1}"),
    setup_interceptors=_tapper_setup,
)


# Step 1. One summoning-sickness rule (CR 302.6).

def test_llanowar_elves_that_entered_on_its_controllers_turn_make_no_mana_until_their_next_turn():
    game, a, b = _game()
    _begin_turn(game, a)
    elves = _enter(game, a, ALL_CARDS["Llanowar Elves"])

    _begin_turn(game, b)
    assert _offered(game, a, elves) == []

    _begin_turn(game, a)
    assert _offered(game, a, elves) == ["mana:0"]


def test_a_creature_whose_control_was_gained_this_turn_attacks_and_taps_only_from_its_new_controllers_next_turn():
    game, a, b = _game()
    _begin_turn(game, b)
    stolen = _enter(game, b, TAPPER)
    _begin_turn(game, a)
    _begin_turn(game, b)
    _begin_turn(game, a)
    game.emit(Event(type=EventType.GAIN_CONTROL,
                    payload={"object_id": stolen.id, "new_controller": a.id, "duration": "permanent"}))

    assert stolen.controller == a.id
    assert game.combat_manager._can_attack(stolen.id, a.id) is False
    assert _offered(game, a, stolen) == []

    _begin_turn(game, b)
    assert _offered(game, a, stolen) == []

    _begin_turn(game, a)
    assert game.combat_manager._can_attack(stolen.id, a.id) is True
    assert _offered(game, a, stolen) == ["activated:0"]


def test_mtg8_hand_stamped_probe_is_offered_its_tap_ability():
    """MTG-8's harness: the creature entered, then the turn was stamped by hand
    with its flag left set and only the turn manager told whose turn it is.
    It entered before this turn began and its controller is active, so it is
    not sick."""
    game, a, _ = _game()
    tapper = _enter(game, a, TAPPER)
    game.state.turn_start_timestamp = game.state.next_timestamp()
    ts = game.turn_manager.turn_state
    ts.active_player_id, ts.phase, ts.step = a.id, Phase.PRECOMBAT_MAIN, Step.MAIN

    assert tapper.state.summoning_sickness
    assert _offered(game, a, tapper) == ["activated:0"]


# Step 2. Indestructible on every destroy path (CR 702.12b).

SHIELDED = _definition("Shielded", abilities=[{"keyword": "indestructible"}])


@pytest.mark.parametrize("kind", ["DESTROY", "OBJECT_DESTROYED"])
def test_an_indestructible_creature_survives_a_destroy_event_and_nothing_hears_it_die(kind):
    game, a, _ = _game()
    shield = _put(game, a, SHIELDED)
    heard = _creature_deaths_heard(game)

    game.emit(Event(type=getattr(EventType, kind), payload={"object_id": shield.id}))

    assert shield.zone == ZoneType.BATTLEFIELD
    assert heard == []
    assert creatures_died_this_turn(game.state) == 0


def test_an_indestructible_creature_with_zero_toughness_still_dies():
    """Guard: toughness 0 is not destruction (CR 704.5f), at the base and now."""
    game, a, _ = _game()
    shield = _put(game, a, SHIELDED)
    heard = _creature_deaths_heard(game)

    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": shield.id, "reason": "zero_toughness"}))

    assert shield.zone == ZoneType.GRAVEYARD
    assert heard == [shield.id]


def test_a_cards_sacrifice_moves_an_indestructible_creature():
    """A sacrifice is not destruction, so indestructible (CR 702.12b, "can't be
    destroyed") does not keep the creature. Pick Your Poison's and Nettlevine
    Blight's sacrifices are OBJECT_DESTROYED events; each marked the sacrifice
    with a key of its own ('sacrificed' / 'sacrifice': True) that the PREVENT
    rule does not read, so the creature stayed (MTG-19's verifier)."""
    from types import SimpleNamespace

    from src.cards.custom.fae_but_mid import _nettlevine_endstep_effect
    from src.cards.murders_karlov_manor import _pick_your_poison_handle_sacrifice

    game, a, _ = _game()
    shield = _put(game, a, SHIELDED)
    for event in _pick_your_poison_handle_sacrifice(SimpleNamespace(source_id="poison"), [shield.id], game.state):
        game.emit(event)
    assert shield.zone == ZoneType.GRAVEYARD

    game, a, _ = _game()
    shield = _put(game, a, SHIELDED)
    for event in _nettlevine_endstep_effect(shield, Event(type=EventType.PHASE_START, payload={}), game.state):
        game.emit(event)
    assert shield.zone == ZoneType.GRAVEYARD


async def test_sapling_nurserys_indestructible_treefolk_survives_shoot_the_sheriff():
    """Sapling Nursery (Mono-Green Landfall) grants indestructible with its own
    ability, activated through the priority loop; the opponent's Shoot the
    Sheriff (served) is cast and resolves through it too."""
    game, a, b = _game()
    _begin_turn(game, a)
    nursery = _put(game, a, ALL_CARDS["Sapling Nursery"])
    for _ in range(2):
        _put(game, a, ALL_CARDS["Forest"])
    treefolk = _put(game, a, _definition("Treefolk", power=3, toughness=4, subtypes={"Treefolk"}))
    sheriff = _put(game, b, ALL_CARDS["Shoot the Sheriff"], ZoneType.HAND)
    for _ in range(2):
        _put(game, b, ALL_CARDS["Swamp"])
    heard = _creature_deaths_heard(game)

    await _take(game, a, _legal(game, a, ActionType.ACTIVATE_ABILITY, nursery, "Exile this enchantment"))
    await _resolve_stack(game)
    assert nursery.zone == ZoneType.EXILE
    assert has_ability(treefolk, "indestructible", game.state)

    await _take(game, b, _legal(game, b, ActionType.CAST_SPELL, sheriff), [treefolk.id])
    await _resolve_stack(game)

    assert sheriff.zone == ZoneType.GRAVEYARD
    assert treefolk.zone == ZoneType.BATTLEFIELD
    assert heard == []


# Step 3. Blocks against an attack on a planeswalker (CR 506.2, 509.1a).

async def test_an_attack_on_a_planeswalker_asks_its_controller_to_block_and_the_block_saves_its_loyalty():
    game, a, b = _game()
    game.turn_manager.turn_state.active_player_id = game.state.active_player = a.id
    vivien = _put(game, b, ALL_CARDS["Vivien Reid"])
    vivien.state.counters["loyalty"] = 5
    attacker = _put(game, a, _definition("Attacker", power=2, toughness=2))
    wall = _put(game, b, _definition("Wall", power=0, toughness=4))
    asked = []

    def blocks(player_id, attacks, legal_blockers):
        asked.append((player_id, [x.attacker_id for x in attacks], list(legal_blockers)))
        return [BlockDeclaration(blocker_id=wall.id, blocking_attacker_id=attacker.id)]

    game.set_attack_handler(lambda player_id, legal: [
        AttackDeclaration(attacker.id, vivien.id, is_attacking_planeswalker=True)])
    game.set_block_handler(blocks)
    await game.combat_manager.run_combat()

    assert asked == [(b.id, [attacker.id], [wall.id])]
    assert vivien.state.counters["loyalty"] == 5
    assert wall.state.damage == 2


# Step 4. Auto-pay's costs happen as events.

def _spell(name, mana_cost, colors, resolve=None):
    return CardDefinition(
        name=name, mana_cost=mana_cost, text="", resolve=resolve,
        characteristics=Characteristics(types={CardType.SORCERY}, colors=set(colors), mana_cost=mana_cost),
    )


def _logged(game, since, kind):
    """The events of ``kind`` the pipeline logged since index ``since``."""
    return [e for e in game.state.event_log[since:] if e.type == kind]


def _taps(game, since):
    return [(game.state.objects[e.payload["object_id"]].name, e.payload.get("for_mana", False), e.source)
            for e in _logged(game, since, EventType.TAP)]


async def test_gene_pollinator_auto_paid_for_a_blue_spell_taps_by_events():
    game, a, _ = _game()
    _begin_turn(game, a)
    pollinator = _put(game, a, ALL_CARDS["Gene Pollinator"])
    _put(game, a, ALL_CARDS["Leonin Skyhunter"])
    spell = _put(game, a, _spell("Blue Sorcery", "{U}", {Color.BLUE}), ZoneType.HAND)
    since = len(game.state.event_log)

    await _take(game, a, _legal(game, a, ActionType.CAST_SPELL, spell))

    assert spell.zone == ZoneType.STACK
    assert _taps(game, since) == [
        ("Gene Pollinator", True, pollinator.id),
        ("Leonin Skyhunter", False, pollinator.id),
    ]


def test_starting_town_auto_paid_for_green_pays_one_life_by_one_event():
    game, a, _ = _game()
    town = _put(game, a, ALL_CARDS["Starting Town"])
    since = len(game.state.event_log)

    assert game.mana_system.pay_cost(a.id, ManaCost.parse("{G}"))

    assert a.life == 19
    assert [(e.payload, e.source) for e in _logged(game, since, EventType.LIFE_CHANGE)] == [
        ({"player": a.id, "amount": -1}, town.id)]
    assert _taps(game, since) == [("Starting Town", True, town.id)]


def test_a_creature_tapped_for_mana_by_auto_pay_is_heard_and_a_land_is_not():
    """The engine half of Badgermole Cub's "Whenever you tap a creature for
    mana": a listener built here hears each TAP with ``for_mana`` of a
    creature its controller controls."""
    game, a, _ = _game()
    elves = _put(game, a, ALL_CARDS["Llanowar Elves"])
    forest = _put(game, a, ALL_CARDS["Forest"])
    heard = []

    def hear(event, state):
        heard.append(event.payload["object_id"])
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id=new_id(), source="TEST", controller=a.id, priority=InterceptorPriority.REACT,
        filter=lambda event, state: (
            event.type == EventType.TAP and event.payload.get("for_mana")
            and state.objects[event.payload["object_id"]].controller == a.id
            and is_creature(state.objects[event.payload["object_id"]], state)),
        handler=hear, duration="forever",
    ))

    assert game.mana_system.pay_cost(a.id, ManaCost.parse("{G}{G}"))

    assert elves.state.tapped and forest.state.tapped
    assert heard == [elves.id]


def test_a_land_animated_this_turn_pays_a_tap_an_untapped_creature_cost():
    from src.cards.interceptor_helpers import becomes_creature
    game, a, _ = _game()
    grove = _put(game, a, _definition(
        "Grove", types=(CardType.LAND,), power=None, toughness=None,
        text="{T}, Tap an untapped creature you control: Add {G}."))
    rock = _put(game, a, _definition("Rock", types=(CardType.LAND,), power=None, toughness=None))
    becomes_creature(rock, game.state, power=0, toughness=0, keywords=["haste"], duration="end_of_turn")
    since = len(game.state.event_log)

    assert game.mana_system.pay_cost(a.id, ManaCost.parse("{G}"))

    assert grove.state.tapped and rock.state.tapped
    assert _taps(game, since) == [("Grove", True, grove.id), ("Rock", False, grove.id)]


async def test_a_cost_auto_paid_while_a_spell_resolves_logs_each_event_once():
    """Nested emission: a spell's resolve pays a cost (auto-pay emits through
    the pipeline from inside the resolution); each event is logged once."""
    game, a, _ = _game()
    _begin_turn(game, a)
    town = _put(game, a, ALL_CARDS["Starting Town"])
    _put(game, a, ALL_CARDS["Island"])
    paid = []

    def resolve(targets, state):
        paid.append(state._game.mana_system.pay_cost(a.id, ManaCost.parse("{G}")))
        return []

    spell = _put(game, a, _spell("Paying Sorcery", "{U}", {Color.BLUE}, resolve=resolve), ZoneType.HAND)
    await _take(game, a, _legal(game, a, ActionType.CAST_SPELL, spell))
    since = len(game.state.event_log)
    await _resolve_stack(game)

    assert paid == [True]
    assert spell.zone == ZoneType.GRAVEYARD
    assert a.life == 19
    assert _taps(game, since) == [("Starting Town", True, town.id)]
    assert len(_logged(game, since, EventType.LIFE_CHANGE)) == 1


def test_a_cost_auto_paid_inside_an_event_being_processed_logs_each_event_once():
    """Nested emission: auto-pay emits while the pipeline is processing another
    event (a listener that pays as it hears a coin flip, after the flip is
    logged); each of auto-pay's events is logged once."""
    game, a, _ = _game()
    town = _put(game, a, ALL_CARDS["Starting Town"])
    paid = []

    def pay(event, state):
        paid.append(state._game.mana_system.pay_cost(a.id, ManaCost.parse("{G}")))
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id=new_id(), source="TEST", controller=a.id, priority=InterceptorPriority.REACT,
        filter=lambda event, state: event.type == EventType.COIN_FLIP, handler=pay, duration="forever",
    ))
    since = len(game.state.event_log)
    game.emit(Event(type=EventType.COIN_FLIP, payload={"result": True, "player": a.id}))

    assert paid == [True]
    assert a.life == 19
    assert [e.type for e in game.state.event_log[since:]
            if e.type in (EventType.COIN_FLIP, EventType.TAP, EventType.LIFE_CHANGE)] == [
        EventType.COIN_FLIP, EventType.TAP, EventType.LIFE_CHANGE]
    assert _taps(game, since) == [("Starting Town", True, town.id)]


# Step 5. Damage that can't be prevented (the engine half of Sunspine Lynx).

def _prevent_all_damage_to(game, obj):
    """A shield built here: prevent all damage that would be dealt to ``obj``."""
    used = []

    def prevent(event, state):
        used.append(event.payload["amount"])
        return InterceptorResult(action=InterceptorAction.PREVENT)

    game.register_interceptor(Interceptor(
        id=new_id(), source="TEST", controller="TEST", priority=InterceptorPriority.PREVENT,
        filter=lambda event, state: event.type == EventType.DAMAGE and event.payload.get("target") == obj.id,
        handler=prevent, duration="forever",
    ))
    return used


def test_a_prevent_all_damage_shield_stops_damage_but_not_damage_that_cant_be_prevented():
    game, a, _ = _game()
    bear = _put(game, a, _definition("Bear", power=2, toughness=3))
    used = _prevent_all_damage_to(game, bear)

    game.emit(Event(type=EventType.DAMAGE, payload={"target": bear.id, "amount": 1}))
    assert bear.state.damage == 0 and used == [1]

    game.emit(Event(type=EventType.DAMAGE, payload={"target": bear.id, "amount": 2, "cant_be_prevented": True}))
    assert bear.state.damage == 2 and used == [1]


def test_anti_venoms_prevention_is_skipped_by_damage_that_cant_be_prevented():
    """Anti-Venom, Horrifying Healer's own PREVENT interceptor turns damage
    into +1/+1 counters; damage that can't be prevented is dealt instead and
    makes no counter."""
    game, a, _ = _game()
    venom = _put(game, a, ALL_CARDS["Anti-Venom, Horrifying Healer"])

    game.emit(Event(type=EventType.DAMAGE, payload={"target": venom.id, "amount": 2}))
    assert venom.state.damage == 0 and venom.state.counters.get("+1/+1") == 2

    game.emit(Event(type=EventType.DAMAGE, payload={"target": venom.id, "amount": 3, "cant_be_prevented": True}))
    assert venom.state.damage == 3 and venom.state.counters.get("+1/+1") == 2


# Step 6. "Exile this enchantment" is a cost.

def _altar_setup(obj, state):
    register_activated_ability(
        obj, "{1}, Exile this enchantment",
        lambda o, s, t: [Event(type=EventType.LIFE_CHANGE, payload={"player": o.controller, "amount": 3})],
        description="{1}, Exile this enchantment: You gain 3 life.",
    )
    return []


async def test_an_exile_this_enchantment_ability_is_offered_and_paying_it_exiles_the_enchantment():
    game, a, _ = _game()
    _begin_turn(game, a)
    altar = _put(game, a, _definition("Altar", types=(CardType.ENCHANTMENT,), power=None, toughness=None,
                                      text="{1}, Exile this enchantment: You gain 3 life.", setup=_altar_setup))
    _put(game, a, ALL_CARDS["Plains"])

    await _take(game, a, _legal(game, a, ActionType.ACTIVATE_ABILITY, altar, "Exile this enchantment"))
    await _resolve_stack(game)

    assert altar.zone == ZoneType.EXILE
    assert a.life == 23


# Step 7. Damage to a player is life lost this turn.

def test_damage_to_a_player_counts_as_life_lost_this_turn():
    game, a, b = _game()
    bear = _put(game, a, _definition("Bear"))

    game.emit(Event(type=EventType.DAMAGE, payload={"target": b.id, "amount": 3, "is_combat": True}, source=bear.id))
    game.emit(Event(type=EventType.DAMAGE, payload={"target": b.id, "amount": 2}, source=bear.id))

    assert b.life == 15
    assert life_lost_this_turn(b.id, game.state) == 5


def test_prevented_damage_to_a_player_is_no_life_lost():
    """Guard: a prevented DAMAGE never resolves, so it adds nothing (at the
    base the tally read no damage at all)."""
    game, a, b = _game()
    game.register_interceptor(Interceptor(
        id=new_id(), source="TEST", controller="TEST", priority=InterceptorPriority.PREVENT,
        filter=lambda event, state: event.type == EventType.DAMAGE,
        handler=lambda event, state: InterceptorResult(action=InterceptorAction.PREVENT), duration="forever",
    ))

    game.emit(Event(type=EventType.DAMAGE, payload={"target": b.id, "amount": 3}))

    assert b.life == 20
    assert life_lost_this_turn(b.id, game.state) == 0


def test_a_life_change_still_counts_as_life_lost():
    """Guard: a LIFE_CHANGE -2 counts 2, at the base and now."""
    game, _, b = _game()

    game.emit(Event(type=EventType.LIFE_CHANGE, payload={"player": b.id, "amount": -2}))

    assert life_lost_this_turn(b.id, game.state) == 2


# Step 8. A Magic DISCARD with an amount and no card asks its player.

def _hand(game, player, *cards):
    """Cards put in ``player``'s hand, each (name, mana cost, types)."""
    return [
        _put(game, player, CardDefinition(name=name, mana_cost=cost, text="",
                                          characteristics=Characteristics(types=set(types), mana_cost=cost)),
             ZoneType.HAND)
        for name, cost, types in cards
    ]


THREE = (("Shock", "{R}", {CardType.INSTANT}), ("Ogre", "{3}{R}", {CardType.CREATURE}),
         ("Mountain", "", {CardType.LAND}))


def test_a_person_told_to_discard_a_card_chooses_it():
    game, a, _ = _game()
    shock, ogre, mountain = _hand(game, a, *THREE)

    game.emit(Event(type=EventType.DISCARD, payload={"player": a.id, "amount": 1}))

    choice = game.state.pending_choice
    assert (choice.choice_type, choice.player, choice.min_choices, choice.max_choices) == ("discard", a.id, 1, 1)
    assert choice.options == [{"id": c.id, "label": c.name} for c in (shock, ogre, mountain)]
    assert len(game.state.zones[f"hand_{a.id}"].objects) == 3

    ok, error, _ = game.submit_choice(choice.id, a.id, [ogre.id])

    assert ok, error
    assert ogre.zone == ZoneType.GRAVEYARD
    assert shock.zone == mountain.zone == ZoneType.HAND


def test_a_bot_told_to_discard_a_card_discards_one_at_once():
    game, a, _ = _game()
    game.set_ai_player(a.id)
    shock, ogre, mountain = _hand(game, a, *THREE)

    game.emit(Event(type=EventType.DISCARD, payload={"player": a.id, "amount": 1}))

    assert game.state.pending_choice is None
    assert ogre.zone == ZoneType.GRAVEYARD  # its highest mana value, with no lands in play
    assert shock.zone == mountain.zone == ZoneType.HAND


def test_two_cards_told_to_discard_two_go_without_asking():
    game, a, _ = _game()
    shock, ogre = _hand(game, a, *THREE[:2])

    game.emit(Event(type=EventType.DISCARD, payload={"player": a.id, "amount": 2}))

    assert game.state.pending_choice is None
    assert shock.zone == ogre.zone == ZoneType.GRAVEYARD


def test_a_random_discard_follows_the_games_seed_not_the_global_random():
    import random
    discarded = []
    for global_seed in (1, 2):
        random.seed(global_seed)
        game, a, _ = _game()
        game.state.rng_seed = 7
        cards = _hand(game, a, *THREE, ("Bear", "{1}{G}", {CardType.CREATURE}), ("Swamp", "", {CardType.LAND}))
        random.random()

        game.emit(Event(type=EventType.DISCARD, payload={"player": a.id, "amount": 1, "random": True}))

        assert game.state.pending_choice is None
        [gone] = [c.name for c in cards if c.zone == ZoneType.GRAVEYARD]
        discarded.append(gone)
    assert discarded[0] == discarded[1]


def test_a_discard_chosen_by_another_player_asks_that_player():
    game, a, b = _game()
    shock, ogre, mountain = _hand(game, a, *THREE)

    game.emit(Event(type=EventType.DISCARD,
                    payload={"player": a.id, "amount": 1, "chosen_by": b.id, "nonland_only": True}))

    choice = game.state.pending_choice
    assert choice.player == b.id
    assert [o["id"] for o in choice.options] == [shock.id, ogre.id]

    ok, error, _ = game.submit_choice(choice.id, b.id, [shock.id])

    assert ok, error
    assert shock.zone == ZoneType.GRAVEYARD and ogre.zone == ZoneType.HAND
