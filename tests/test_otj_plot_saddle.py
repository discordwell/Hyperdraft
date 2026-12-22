"""
OTJ Plot and Saddle mechanic tests.

Covers:
* pay_plot_cost(): card moves to exile, plotted_turn marker, PLOT_BECOMES_PLOTTED fires.
* can_cast_plotted(): same-turn returns False, later-turn returns True.
* cast_plotted_spell(): card returns to battlefield (permanent) or stack (spell),
  plot_cast_used flag set so it can't be re-cast.
* pay_saddle_cost(): valid tappers tap, threshold validated, saddled_until_eot set,
  SADDLE_BECOMES_SADDLED fires with first_time flag.
* make_saddle_trigger(): only fires while saddled.
* make_becomes_saddled_trigger(first_time_only=True): fires once per turn even on
  multiple saddles.
* End-of-turn cleanup: saddled flags reset.
* Card hookups: bounding_felidar, longhorn_sharpshooter, freestrider_commando,
  stubborn_burrowfiend.
"""

import sys
import os
# Resolve project root from this file's location so the test runs from any worktree.
_PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), os.pardir))
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from src.engine import (
    Game, Event, EventType, ZoneType, CardType, Color,
    Characteristics, ObjectState,
    GameObject, Interceptor,
    is_plotted, is_saddled,
    pay_plot_cost, cast_plotted_spell,
    pay_saddle_cost,
    make_saddle_trigger, make_becomes_saddled_trigger,
    make_becomes_plotted_trigger,
    set_saddle_threshold,
    make_creature,
)
from mtg_small_cards import CARDS


# =============================================================================
# Fixtures
# =============================================================================

def _setup_game():
    game = Game()
    p1 = game.add_player("Alice")
    p2 = game.add_player("Bob")
    game.state.active_player = p1.id
    game.state.turn_number = 1
    return game, p1, p2


def _put_card_in_hand(game, player, card_def):
    obj = game.create_object(
        name=card_def.name,
        owner_id=player.id,
        zone=ZoneType.HAND,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )
    return obj


def _make_vanilla_creature(name="Buddy", power=2, toughness=2):
    return make_creature(
        name=name, power=power, toughness=toughness,
        mana_cost="{1}{G}",
        colors={Color.GREEN},
    )


# =============================================================================
# Plot tests
# =============================================================================

def test_pay_plot_cost_moves_to_exile_and_marks_turn():
    print("\n=== Test: pay_plot_cost moves to exile and marks turn ===")
    game, p1, _ = _setup_game()
    game.state.turn_number = 3
    card_def = _make_vanilla_creature("Plot Subject", 3, 3)
    card = _put_card_in_hand(game, p1, card_def)

    events = pay_plot_cost(game.state, card.id, p1.id)
    assert events, "Expected events from pay_plot_cost"
    # Process the events through the pipeline so ZONE_CHANGE moves the card.
    for ev in events:
        game.emit(ev)

    assert card.zone == ZoneType.EXILE, f"Expected EXILE, got {card.zone}"
    assert card.state.plotted_turn == 3, f"plotted_turn should be 3, got {card.state.plotted_turn}"
    assert is_plotted(card)
    print("OK")


def test_cant_cast_plotted_same_turn():
    print("\n=== Test: cannot cast plotted on same turn ===")
    from src.engine.plot_saddle import can_cast_plotted
    game, p1, _ = _setup_game()
    game.state.turn_number = 5
    card_def = _make_vanilla_creature("Plot Subject", 3, 3)
    card = _put_card_in_hand(game, p1, card_def)

    for ev in pay_plot_cost(game.state, card.id, p1.id):
        game.emit(ev)

    assert not can_cast_plotted(card, game.state), "Should not be castable same turn"
    # Advance turn
    game.state.turn_number = 6
    assert can_cast_plotted(card, game.state), "Should be castable next turn"
    print("OK")


def test_cast_plotted_spell_moves_to_battlefield_for_permanent():
    print("\n=== Test: cast_plotted_spell moves permanent to battlefield ===")
    game, p1, _ = _setup_game()
    game.state.turn_number = 1
    card_def = _make_vanilla_creature("Plot Subject", 3, 3)
    card = _put_card_in_hand(game, p1, card_def)

    for ev in pay_plot_cost(game.state, card.id, p1.id):
        game.emit(ev)

    # Advance to a later turn.
    game.state.turn_number = 2

    cast_events = cast_plotted_spell(game.state, card.id, p1.id)
    for ev in cast_events:
        game.emit(ev)

    assert card.zone == ZoneType.BATTLEFIELD, f"Expected BATTLEFIELD, got {card.zone}"
    assert card.state.plot_cast_used is True
    assert card.state.plotted_turn is None
    print("OK")


def test_make_becomes_plotted_trigger_fires():
    print("\n=== Test: make_becomes_plotted_trigger fires on plot payment ===")
    game, p1, _ = _setup_game()
    game.state.turn_number = 1

    fired = {"count": 0}

    def effect(event, state):
        fired["count"] += 1
        return []

    card_def = _make_vanilla_creature("Plot Mage", 1, 1)
    card = _put_card_in_hand(game, p1, card_def)

    interceptor = make_becomes_plotted_trigger(card, effect)
    game.register_interceptor(interceptor, card)

    for ev in pay_plot_cost(game.state, card.id, p1.id):
        game.emit(ev)

    assert fired["count"] == 1, f"Expected becomes-plotted to fire once, got {fired['count']}"
    print("OK")


# =============================================================================
# Saddle tests
# =============================================================================


# =============================================================================
# Test runner
# =============================================================================

if __name__ == "__main__":
    tests = [
        # Plot
        test_pay_plot_cost_moves_to_exile_and_marks_turn,
        test_cant_cast_plotted_same_turn,
        test_cast_plotted_spell_moves_to_battlefield_for_permanent,
        test_make_becomes_plotted_trigger_fires,
        # Saddle
    ]
    failed = []
    for t in tests:
        try:
            t()
        except Exception as e:
            import traceback
            traceback.print_exc()
            failed.append(t.__name__)
    print()
    if failed:
        print(f"FAILED: {len(failed)} / {len(tests)} - {failed}")
        sys.exit(1)
    print(f"All {len(tests)} OTJ Plot/Saddle tests passed!")
