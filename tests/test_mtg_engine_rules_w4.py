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
from src.cards import ALL_CARDS
from src.engine import ActionType, Event, EventType, Game, PlayerAction
from src.engine.activated import register_activated_ability
from src.engine.turn import Phase, Step
from src.engine.types import CardDefinition, CardType, Characteristics, ZoneType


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


def _offered(game, player, source):
    return [la.ability_id for la in game.priority_system.get_legal_actions(player.id) if la.source_id == source.id]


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
