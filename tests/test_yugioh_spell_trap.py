"""Yu-Gi-Oh! Spell and Trap lifecycle on the played path.

Each card is activated through ``YugiohTurnManager._execute_action``, the
path the server and the bot use, and each test checks the zone the card
ends in.
"""

from src.engine.game import Game, make_ygo_spell, make_ygo_trap
from src.engine.types import Characteristics, ZoneType


def make_test_game():
    game = Game(mode="yugioh")
    p1 = game.add_player("Player 1")
    p2 = game.add_player("Player 2")
    return game, p1, p2


def add_card_to_hand(game, player, card_def):
    return game.create_object(
        name=card_def.name,
        owner_id=player.id,
        zone=ZoneType.HAND,
        characteristics=Characteristics(types=set(card_def.characteristics.types)),
        card_def=card_def,
    )


def set_card_on_field(game, player, card_def, turns_set=1):
    """Set a card face-down in the spell/trap zone."""
    turn_mgr = game.turn_manager
    turn_mgr.ygo_turn_state.active_player_id = player.id
    obj = add_card_to_hand(game, player, card_def)
    turn_mgr._do_set_spell_trap(player.id, {'card_id': obj.id})
    obj.state.turns_set = turns_set
    return obj


def activate(game, player, card, action_type):
    return game.turn_manager._execute_action(
        player.id, {'action_type': action_type, 'card_id': card.id, 'targets': []})


def test_normal_spell_activation():
    """Normal Spell: activate from hand, goes to GY."""
    game, p1, _p2 = make_test_game()
    spell_def = make_ygo_spell("Dark Hole", ygo_spell_type="Normal", text="Destroy all monsters")
    spell = add_card_to_hand(game, p1, spell_def)

    events = activate(game, p1, spell, 'activate_spell')

    assert len(events) > 0
    assert spell.zone == ZoneType.GRAVEYARD


def test_quick_play_from_hand_your_turn():
    """Quick-Play Spell activates from hand on your turn and goes to GY."""
    game, p1, _p2 = make_test_game()
    qp_def = make_ygo_spell("MST", ygo_spell_type="Quick-Play", text="Destroy 1 S/T")
    qp = add_card_to_hand(game, p1, qp_def)

    events = activate(game, p1, qp, 'activate_spell')

    assert len(events) > 0
    assert qp.zone == ZoneType.GRAVEYARD


def test_continuous_spell_stays():
    """Continuous Spell moves to the S/T zone face-up, not the GY."""
    game, p1, _p2 = make_test_game()
    cont_def = make_ygo_spell("Swords of Revealing Light", ygo_spell_type="Continuous")
    cont = add_card_to_hand(game, p1, cont_def)

    activate(game, p1, cont, 'activate_spell')

    assert cont.zone == ZoneType.SPELL_TRAP_ZONE
    assert cont.state.face_down is False


def test_field_spell_replaces():
    """A second Field Spell replaces the first, which goes to the GY."""
    game, p1, _p2 = make_test_game()
    field1 = add_card_to_hand(game, p1, make_ygo_spell("Mountain", ygo_spell_type="Field"))
    activate(game, p1, field1, 'activate_spell')
    assert field1.zone == ZoneType.FIELD_SPELL_ZONE

    field2 = add_card_to_hand(game, p1, make_ygo_spell("Forest", ygo_spell_type="Field"))
    activate(game, p1, field2, 'activate_spell')

    assert field2.zone == ZoneType.FIELD_SPELL_ZONE
    assert field1.zone == ZoneType.GRAVEYARD


def test_trap_must_be_set():
    """A Trap in hand cannot be activated: nothing happens and it stays in hand."""
    game, p1, _p2 = make_test_game()
    trap = add_card_to_hand(game, p1, make_ygo_trap("Mirror Force", ygo_trap_type="Normal"))

    events = activate(game, p1, trap, 'activate_trap')

    assert events == []
    assert trap.zone == ZoneType.HAND


def test_trap_set_timing():
    """A Trap set this turn is refused; after one turn it activates."""
    game, p1, _p2 = make_test_game()
    trap = set_card_on_field(game, p1, make_ygo_trap("Mirror Force", ygo_trap_type="Normal"), turns_set=0)

    assert activate(game, p1, trap, 'activate_trap') == []
    assert trap.zone == ZoneType.SPELL_TRAP_ZONE
    assert trap.state.face_down is True

    trap.state.turns_set = 1
    events = activate(game, p1, trap, 'activate_trap')

    assert len(events) > 0
    assert trap.zone == ZoneType.GRAVEYARD


def test_normal_trap_goes_to_gy():
    """Normal Trap goes to GY after resolution."""
    game, p1, _p2 = make_test_game()
    trap = set_card_on_field(game, p1, make_ygo_trap("Sakuretsu Armor", ygo_trap_type="Normal"))

    activate(game, p1, trap, 'activate_trap')

    assert trap.zone == ZoneType.GRAVEYARD


def test_continuous_trap_stays():
    """Continuous Trap stays in the S/T zone, now face-up."""
    game, p1, _p2 = make_test_game()
    cont_trap = set_card_on_field(game, p1, make_ygo_trap("Call of the Haunted", ygo_trap_type="Continuous"))

    activate(game, p1, cont_trap, 'activate_trap')

    assert cont_trap.zone == ZoneType.SPELL_TRAP_ZONE
    assert cont_trap.state.face_down is False


def test_counter_trap_goes_to_gy():
    """Counter Trap has Spell Speed 3 and goes to GY after resolution."""
    game, p1, _p2 = make_test_game()
    counter_def = make_ygo_trap("Solemn Judgment", ygo_trap_type="Counter")
    assert counter_def.spell_speed == 3  # Auto-set by make_ygo_trap

    counter = set_card_on_field(game, p1, counter_def)
    activate(game, p1, counter, 'activate_trap')

    assert counter.zone == ZoneType.GRAVEYARD
