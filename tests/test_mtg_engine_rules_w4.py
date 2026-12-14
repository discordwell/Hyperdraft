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
from src.engine.turn_state import creatures_died_this_turn
from src.engine.types import (
    CardDefinition, CardType, Characteristics, Interceptor, InterceptorAction, InterceptorPriority,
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
