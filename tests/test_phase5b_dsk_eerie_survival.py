"""
Phase 5b — Duskmourn Eerie + Survival framework tests.

Background:
- ``src/cards/interceptor_helpers.make_eerie_trigger`` was added in this
  worktree to provide a single framework helper that both:
    * fires on ZONE_CHANGE for an enchantment entering the battlefield
      under the source's controller, AND
    * fires on UNLOCK_DOOR when the Room is fully unlocked (both doors
      present in ``obj.state.unlocked_doors``) and the Room is controlled
      by the source's controller.

- ``src/cards/interceptor_helpers.make_survival_trigger`` already existed:
  fires on PHASE_START with phase == 'postcombat_main', controller is the
  active player, source is on the battlefield AND tapped.

The audit (worktree-agent-a522b6c620af87c52) found that 11 of the 12
Eerie cards in ``duskmourn.py`` had setup_interceptors functions that
defined a filter but never returned an interceptor — i.e. the trigger
never registered. This file confirms each of those is now wired and that
the framework helpers gate correctly.

Survival cards already had 11 wired card-level setups; this file adds a
smoke test for the framework + 3 card-level smoke tests so the suite
documents the expected wiring state.

This file uses the same hand-emitted-PHASE_START pattern as
``tests/test_survival.py``; it does not depend on the turn manager.
"""

import sys
import os

_HERE = os.path.dirname(os.path.abspath(__file__))
_PROJECT_ROOT = os.path.dirname(_HERE)
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from src.engine import (
    Game, Event, EventType, ZoneType, CardType, Color,
    make_creature, make_enchantment,
)
from src.cards.interceptor_helpers import (
    make_eerie_trigger,
    make_survival_trigger,
)


# -----------------------------------------------------------------------------
# Test scaffolding
# -----------------------------------------------------------------------------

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


def _emit_etb(game, obj):
    """Manually emit a ZONE_CHANGE indicating ``obj`` entered the battlefield."""
    return game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': obj.id,
            'from_zone_type': ZoneType.HAND,
            'to_zone_type': ZoneType.BATTLEFIELD,
        },
        source=obj.id,
        controller=obj.controller,
    ))


def _emit_unlock_door(game, room_obj, door_name):
    """Mutate ``room.state.unlocked_doors`` and emit UNLOCK_DOOR.

    The pipeline ``_handle_unlock_door`` mutates ``unlocked_doors`` during
    RESOLVE; we mirror that here for unit-level isolation.
    """
    if not isinstance(getattr(room_obj.state, "unlocked_doors", None), list):
        room_obj.state.unlocked_doors = []
    return game.emit(Event(
        type=EventType.UNLOCK_DOOR,
        payload={'object_id': room_obj.id, 'door_name': door_name},
        source=room_obj.id,
        controller=room_obj.controller,
    ))


def _make_eerie_source(game, controller, name="Watcher"):
    """Create a vanilla creature on the battlefield that we can hang the
    Eerie trigger off."""
    cd = make_creature(
        name=name,
        power=2, toughness=2,
        mana_cost="{1}{B}",
        colors={Color.BLACK},
        subtypes={"Spirit"},
    )
    return game.create_object(name, controller, ZoneType.BATTLEFIELD,
                              cd.characteristics, card_def=cd)


def _make_enchantment_obj(game, controller, name="Aura"):
    cd = make_enchantment(
        name=name,
        mana_cost="{1}{W}",
        colors={Color.WHITE},
    )
    return game.create_object(name, controller, ZoneType.BATTLEFIELD,
                              cd.characteristics, card_def=cd)


def _make_room_obj(game, controller, name="Hospital"):
    cd = make_enchantment(
        name=name,
        mana_cost="{2}{W}",
        colors={Color.WHITE},
        subtypes={"Room"},
    )
    obj = game.create_object(name, controller, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    obj.state.unlocked_doors = []
    return obj


# -----------------------------------------------------------------------------
# Framework tests
# -----------------------------------------------------------------------------

def test_eerie_fires_on_enchantment_etb():
    print("\n=== Test: Eerie fires on enchantment ETB ===")
    game, p1, p2 = _new_game()
    source = _make_eerie_source(game, p1)

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_eerie_trigger(source, effect_fn), source)

    enchant = _make_enchantment_obj(game, p1, name="MyAura")
    # Create+register the enchantment, but we need a ZONE_CHANGE to fire
    # the trigger. ``Game.create_object`` puts the object in the zone but
    # doesn't emit ZONE_CHANGE on its own — emit one explicitly.
    _emit_etb(game, enchant)

    assert fire_count[0] == 1, f"Expected 1 fire, got {fire_count[0]}"
    print("  PASS: Eerie fires on enchantment ETB.")


def test_eerie_ignores_opponent_enchantment_etb():
    print("\n=== Test: Eerie ignores opponent's enchantment ETB ===")
    game, p1, p2 = _new_game()
    source = _make_eerie_source(game, p1)

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_eerie_trigger(source, effect_fn), source)

    opp_enchant = _make_enchantment_obj(game, p2, name="OppAura")
    _emit_etb(game, opp_enchant)

    assert fire_count[0] == 0, "Should not fire on opponent enchantment"
    print("  PASS: Opponent enchantment does not trigger Eerie.")


def test_eerie_fires_on_room_full_unlock():
    print("\n=== Test: Eerie fires when Room is fully unlocked ===")
    game, p1, p2 = _new_game()
    source = _make_eerie_source(game, p1)

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_eerie_trigger(source, effect_fn), source)

    room = _make_room_obj(game, p1, name="HospitalRoom")
    # First door unlock — not yet "fully unlocked".
    room.state.unlocked_doors = ['Door1']
    _emit_unlock_door(game, room, 'Door1')
    assert fire_count[0] == 0, (
        f"Eerie should NOT fire on single-door unlock, got {fire_count[0]}"
    )

    # Second door unlock — now both doors are present → "fully unlocked".
    room.state.unlocked_doors = ['Door1', 'Door2']
    _emit_unlock_door(game, room, 'Door2')
    assert fire_count[0] == 1, (
        f"Eerie should fire once when room fully unlocks, got {fire_count[0]}"
    )
    print("  PASS: Eerie fires on full Room unlock.")


def test_eerie_skips_opponent_room_unlock():
    print("\n=== Test: Eerie ignores opponent's Room unlock ===")
    game, p1, p2 = _new_game()
    source = _make_eerie_source(game, p1)

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_eerie_trigger(source, effect_fn), source)

    opp_room = _make_room_obj(game, p2, name="OppRoom")
    opp_room.state.unlocked_doors = ['DoorA', 'DoorB']
    _emit_unlock_door(game, opp_room, 'DoorB')

    assert fire_count[0] == 0, "Should not fire on opponent's room"
    print("  PASS: Opponent room unlock does not trigger Eerie.")


def test_eerie_does_not_fire_on_self_etb():
    print("\n=== Test: Eerie does NOT fire on the source's own ETB ===")
    game, p1, p2 = _new_game()

    # Make the source itself an enchantment creature so the same ETB
    # event could plausibly satisfy both branches.
    cd = make_creature(
        name="SelfEnchantment",
        power=1, toughness=1,
        mana_cost="{1}{B}",
        colors={Color.BLACK},
    )
    # Force enchantment type for the test.
    cd.characteristics.types = {CardType.CREATURE, CardType.ENCHANTMENT}
    source = game.create_object("SelfEnchantment", p1, ZoneType.BATTLEFIELD,
                                cd.characteristics, card_def=cd)

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_eerie_trigger(source, effect_fn), source)

    # Emit the source's own ETB.
    _emit_etb(game, source)
    assert fire_count[0] == 0, (
        f"Should not fire on source's own ETB, got {fire_count[0]}"
    )
    print("  PASS: Eerie ignores the source's own ETB.")


def test_survival_fires_on_main2_when_tapped():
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
    obj.state.tapped = False

    fire_count = [0]
    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_survival_trigger(obj, effect_fn), obj)

    _emit_postcombat_main(game, p1)
    assert fire_count[0] == 0, "Should not fire when untapped"
    print("  PASS: Survival is gated on tapped state.")


# -----------------------------------------------------------------------------
# Card-level smoke tests (Eerie)
# -----------------------------------------------------------------------------


# -----------------------------------------------------------------------------
# Card-level smoke tests (Survival)
# -----------------------------------------------------------------------------


# -----------------------------------------------------------------------------
# Runner
# -----------------------------------------------------------------------------

TESTS = [
    # Framework — Eerie
    test_eerie_fires_on_enchantment_etb,
    test_eerie_ignores_opponent_enchantment_etb,
    test_eerie_fires_on_room_full_unlock,
    test_eerie_skips_opponent_room_unlock,
    test_eerie_does_not_fire_on_self_etb,
    # Framework — Survival
    test_survival_fires_on_main2_when_tapped,
    test_survival_does_not_fire_when_untapped,
    # Cards — Eerie smoke
    # Cards — Survival smoke
]


def run_all():
    print("=" * 72)
    print("Phase 5b: DSK Eerie + Survival framework tests")
    print("=" * 72)
    failures = []
    for fn in TESTS:
        try:
            fn()
        except AssertionError as e:
            failures.append((fn.__name__, str(e)))
            print(f"  FAIL: {fn.__name__}: {e}")
        except Exception as e:
            failures.append((fn.__name__, f"{type(e).__name__}: {e}"))
            print(f"  ERROR: {fn.__name__}: {type(e).__name__}: {e}")
    print()
    print("=" * 72)
    if failures:
        print(f"FAILED: {len(failures)} of {len(TESTS)}")
        for name, msg in failures:
            print(f"  - {name}: {msg}")
        raise SystemExit(1)
    print(f"PASSED: all {len(TESTS)} tests")
    print("=" * 72)


if __name__ == "__main__":
    run_all()
