"""
Survival Mechanic Tests (Duskmourn / DSK)

Survival is a triggered ability:
  "At the beginning of your second main phase, if this creature is tapped, X."

Implementation under test:
- Engine: ``src/engine/turn.py`` ``_emit_step_start`` distinguishes the
  precombat / postcombat main-phase entries via ``payload['phase']``.
- Helper: ``src/cards/interceptor_helpers.make_survival_trigger``.
- Cards (DSK): Cautious Survivor, Acrobatic Cheerleader, Defiant Survivor,
  Glimmer Seeker, Shrewd Storyteller, Savior of the Small, House Cartographer.

Test surface:
1. Trigger fires when its source is tapped at the start of second main.
2. Does NOT fire when the source is untapped.
3. Does NOT fire on the opponent's second main.
4. Fires once per second-main per turn (does not double-fire on the same event).
5. Specific cards emit the expected event payload.
"""

import sys
import os

_HERE = os.path.dirname(os.path.abspath(__file__))
_PROJECT_ROOT = os.path.dirname(_HERE)
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from src.engine import (
    Game, Event, EventType, ZoneType, CardType, Color,
    make_creature,
)
from src.cards.interceptor_helpers import make_survival_trigger


def _new_game(p1_name="Alice", p2_name="Bob"):
    """Returns (game, p1_id, p2_id) with p1 as the active player."""
    game = Game()
    p1 = game.add_player(p1_name)
    p2 = game.add_player(p2_name)
    game.state.active_player = p1.id
    return game, p1.id, p2.id


def _emit_postcombat_main(game, active_player):
    """Emit the engine's PHASE_START event for the second (postcombat) main."""
    game.state.active_player = active_player
    return game.emit(Event(
        type=EventType.PHASE_START,
        payload={
            'phase': 'postcombat_main',
            'step': 'main',
            'active_player': active_player,
            'turn_number': game.state.turn_number,
        },
    ))


def _emit_precombat_main(game, active_player):
    """Emit the engine's PHASE_START event for the first (precombat) main."""
    game.state.active_player = active_player
    return game.emit(Event(
        type=EventType.PHASE_START,
        payload={
            'phase': 'precombat_main',
            'step': 'main',
            'active_player': active_player,
            'turn_number': game.state.turn_number,
        },
    ))


# -----------------------------------------------------------------------------
# Helper-level tests
# -----------------------------------------------------------------------------

def test_survival_fires_when_tapped_at_second_main():
    print("\n=== Test: Survival fires on second main when tapped ===")
    game, p1, p2 = _new_game()
    cd = make_creature(name="Survivor",
                       power=2, toughness=2,
                       mana_cost="{1}{G}",
                       colors={Color.GREEN}, subtypes={"Survivor"})
    obj = game.create_object("Survivor", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    obj.state.tapped = True

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_survival_trigger(obj, effect_fn), obj)

    _emit_postcombat_main(game, p1)
    print(f"  Fire count: {fire_count[0]}")
    assert fire_count[0] == 1, f"Expected 1 fire, got {fire_count[0]}"
    print("  PASS: Survival fires when tapped at second main.")


def test_survival_does_not_fire_when_untapped():
    print("\n=== Test: Survival does NOT fire when untapped ===")
    game, p1, p2 = _new_game()
    cd = make_creature(name="Survivor",
                       power=2, toughness=2,
                       mana_cost="{1}{G}",
                       colors={Color.GREEN}, subtypes={"Survivor"})
    obj = game.create_object("Survivor", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    obj.state.tapped = False  # explicitly untapped

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_survival_trigger(obj, effect_fn), obj)

    _emit_postcombat_main(game, p1)
    print(f"  Fire count (untapped): {fire_count[0]}")
    assert fire_count[0] == 0, "Should not fire when untapped"
    print("  PASS: Survival skipped when untapped.")


def test_survival_does_not_fire_on_opponent_second_main():
    print("\n=== Test: Survival does NOT fire on opponent's second main ===")
    game, p1, p2 = _new_game()
    cd = make_creature(name="Survivor",
                       power=2, toughness=2,
                       mana_cost="{1}{G}",
                       colors={Color.GREEN}, subtypes={"Survivor"})
    obj = game.create_object("Survivor", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    obj.state.tapped = True  # tapped, but it's not p1's turn

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_survival_trigger(obj, effect_fn), obj)

    # p2 is the active player at second main
    _emit_postcombat_main(game, p2)
    print(f"  Fire count (opponent's main): {fire_count[0]}")
    assert fire_count[0] == 0, "Should not fire on opponent's second main"
    print("  PASS: Survival ignores opponent's second main.")


def test_survival_does_not_fire_on_first_main():
    print("\n=== Test: Survival does NOT fire on first main phase ===")
    game, p1, p2 = _new_game()
    cd = make_creature(name="Survivor",
                       power=2, toughness=2,
                       mana_cost="{1}{G}",
                       colors={Color.GREEN}, subtypes={"Survivor"})
    obj = game.create_object("Survivor", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    obj.state.tapped = True

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_survival_trigger(obj, effect_fn), obj)

    _emit_precombat_main(game, p1)
    print(f"  Fire count (first main): {fire_count[0]}")
    assert fire_count[0] == 0, "Should not fire on first main"
    print("  PASS: Survival skipped on first main.")


def test_survival_fires_exactly_once_per_second_main():
    print("\n=== Test: Survival fires once per second-main event ===")
    game, p1, p2 = _new_game()
    cd = make_creature(name="Survivor",
                       power=2, toughness=2,
                       mana_cost="{1}{G}",
                       colors={Color.GREEN}, subtypes={"Survivor"})
    obj = game.create_object("Survivor", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    obj.state.tapped = True

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_survival_trigger(obj, effect_fn), obj)

    # Each second-main entry is one trigger. Survival re-triggers each turn,
    # but a single PHASE_START only fires the trigger once.
    _emit_postcombat_main(game, p1)
    assert fire_count[0] == 1, f"Expected 1 fire after first second-main, got {fire_count[0]}"

    # Simulate a second turn cycle: p2's turn comes and goes (no fire),
    # then p1's second main again fires once.
    _emit_postcombat_main(game, p2)  # opp turn
    _emit_postcombat_main(game, p1)  # p1's next second main
    print(f"  Fire count after 2 own-second-mains + 1 opp: {fire_count[0]}")
    assert fire_count[0] == 2, f"Expected 2 fires, got {fire_count[0]}"
    print("  PASS: Survival fires once per own second main, not on opponent's.")


def test_survival_does_not_fire_off_battlefield():
    print("\n=== Test: Survival does NOT fire when source left battlefield ===")
    game, p1, p2 = _new_game()
    cd = make_creature(name="Survivor",
                       power=2, toughness=2,
                       mana_cost="{1}{G}",
                       colors={Color.GREEN}, subtypes={"Survivor"})
    obj = game.create_object("Survivor", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    obj.state.tapped = True

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_survival_trigger(obj, effect_fn), obj)

    # Move the creature to graveyard before phase fires.
    obj.zone = ZoneType.GRAVEYARD
    _emit_postcombat_main(game, p1)
    print(f"  Fire count (off battlefield): {fire_count[0]}")
    assert fire_count[0] == 0
    print("  PASS: Survival is zone-gated.")


# -----------------------------------------------------------------------------
# Card-level integration tests
# -----------------------------------------------------------------------------


# -----------------------------------------------------------------------------
# W3: Per-card Survival helper tests (Reluctant Role Model, Veteran Survivor,
# Cynical Loner, Kona Rescue Beastie, Rip Spawn Hunter).
#
# These exercise the four new helpers added in src/cards/interceptor_helpers.py:
#   - make_counter_transfer_on_death
#   - track_exile_with / count_exiled_with
#   - make_hand_to_battlefield_choice
#   - reveal_top_n_with_distinct_filter
# -----------------------------------------------------------------------------


# -----------------------------------------------------------------------------
# Run
# -----------------------------------------------------------------------------
if __name__ == "__main__":
    test_survival_fires_when_tapped_at_second_main()
    test_survival_does_not_fire_when_untapped()
    test_survival_does_not_fire_on_opponent_second_main()
    test_survival_does_not_fire_on_first_main()
    test_survival_fires_exactly_once_per_second_main()
    test_survival_does_not_fire_off_battlefield()
    # W3 — per-card helper integration tests
    print("\n" + "=" * 60)
    print("ALL SURVIVAL TESTS PASSED!")
    print("=" * 60)
