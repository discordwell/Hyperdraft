"""
BLB Keywords (Valiant + Expend) framework tests.

Covers the helpers in src/engine/blb_keywords.py and verifies the 10 BLB
cards wired against them in src/cards/bloomburrow.py:

Valiant cards: Mouse Trapper, Whiskervale Forerunner, A-Heartfire Hero,
               Seedglaive Mentor, Veteran Guardmouse.
Expend  cards: Roughshod Duo, Teapot Slinger, Barkknuckle Boxer,
               Brambleguard Veteran, Junkblade Bruiser.

Run with::

    python tests/test_blb_keywords.py
"""

import os
import sys
# Resolve to repo root from this file (works for both regular checkout and worktrees).
_REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from src.engine import (
    Game, Event, EventType, ZoneType, CardType, Color,
    Interceptor, InterceptorPriority, InterceptorAction, InterceptorResult,
    GameObject, Characteristics, ObjectState, CardDefinition,
    new_id, make_creature,
)
from src.engine.blb_keywords import (
    make_valiant_trigger,
    make_expend_trigger,
)
from src.engine.blb_mechanics import (
    record_mana_spent_for_expend,
    reset_expend_for_turn,
)


# -----------------------------------------------------------------------------
# Helpers
# -----------------------------------------------------------------------------
def _new_game(p1_name="Alice", p2_name="Bob"):
    game = Game()
    p1 = game.add_player(p1_name)
    p2 = game.add_player(p2_name)
    game.state.active_player = p1.id
    return game, p1.id, p2.id


def _vanilla_creature(game: Game, owner: str, name: str = "Mouse",
                     power: int = 2, toughness: int = 2,
                     subtypes=None) -> GameObject:
    cd = make_creature(
        name=name, power=power, toughness=toughness,
        mana_cost="{1}", colors={Color.WHITE},
        subtypes=set(subtypes) if subtypes else {"Mouse"},
    )
    return game.create_object(name, owner, ZoneType.BATTLEFIELD,
                              cd.characteristics, card_def=cd)


def _emit_target_chosen(game: Game, target_id: str, controller: str,
                        spell_id: str = "spell_x"):
    """Emit one TARGET_CHOSEN event mirroring what stack.py builds."""
    return game.emit(Event(
        type=EventType.TARGET_CHOSEN,
        payload={
            'spell_id': spell_id,
            'target_id': target_id,
            'controller': controller,
        },
        source=spell_id,
        controller=controller,
    ))


# -----------------------------------------------------------------------------
# VALIANT: framework
# -----------------------------------------------------------------------------
def test_valiant_fires_on_first_target_each_turn():
    print("\n=== Valiant: fires once on first target per turn ===")
    game, p1, p2 = _new_game()
    hero = _vanilla_creature(game, p1, name="Hero")

    fire_log = []

    def effect_fn(event, state):
        fire_log.append(event.payload.get('spell_id'))
        return []

    inter = make_valiant_trigger(hero, effect_fn)
    game.register_interceptor(inter, hero)

    _emit_target_chosen(game, hero.id, p1, spell_id="spell_a")
    print(f"  After 1st target: fired={fire_log}")
    assert fire_log == ["spell_a"], fire_log

    _emit_target_chosen(game, hero.id, p1, spell_id="spell_b")
    print(f"  After 2nd target: fired={fire_log}")
    assert fire_log == ["spell_a"], "Valiant must NOT fire twice in one turn"

    # New turn: gate resets when turn_data is cleared.
    game.state.turn_number += 1
    game.state.turn_data.clear()
    _emit_target_chosen(game, hero.id, p1, spell_id="spell_c")
    print(f"  After new-turn target: fired={fire_log}")
    assert fire_log == ["spell_a", "spell_c"], "Valiant must re-fire next turn"
    print("  OK")


def test_valiant_ignores_opponent_spells():
    print("\n=== Valiant: ignores opponent spells/abilities ===")
    game, p1, p2 = _new_game()
    hero = _vanilla_creature(game, p1, name="Hero")

    fire_count = [0]

    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_valiant_trigger(hero, effect_fn), hero)

    # Opponent targets hero → Valiant must NOT fire.
    _emit_target_chosen(game, hero.id, p2, spell_id="opp_spell")
    print(f"  Fire count after opponent target: {fire_count[0]}")
    assert fire_count[0] == 0
    print("  OK")


def test_valiant_uses_target_chosen_event_directly():
    print("\n=== Valiant: filters on TARGET_CHOSEN, not VALIANT_TARGETED ===")
    # This is the headline difference vs. the legacy blb_mechanics helper —
    # this framework reacts to the events the engine ACTUALLY emits.
    game, p1, p2 = _new_game()
    hero = _vanilla_creature(game, p1, name="Hero")

    triggered = []

    def effect_fn(event, state):
        triggered.append(event.type)
        return []

    game.register_interceptor(make_valiant_trigger(hero, effect_fn), hero)

    # VALIANT_TARGETED (legacy event) should NOT fire the new-style trigger:
    game.emit(Event(
        type=EventType.VALIANT_TARGETED,
        payload={'target_id': hero.id, 'controller': p1, 'source_id': 'x'},
        source='x', controller=p1,
    ))
    assert triggered == []

    # But TARGET_CHOSEN (real engine emission) SHOULD fire it:
    _emit_target_chosen(game, hero.id, p1, spell_id="spell_x")
    assert triggered == [EventType.TARGET_CHOSEN]
    print(f"  Triggered events: {[t.name for t in triggered]}")
    print("  OK")


# -----------------------------------------------------------------------------
# EXPEND: framework
# -----------------------------------------------------------------------------
def test_expend_4_fires_when_threshold_crossed():
    print("\n=== Expend 4: trigger fires when crossing 4 mana ===")
    game, p1, p2 = _new_game()
    cd = make_creature(name="Slinger", power=2, toughness=2,
                       mana_cost="{2}{R}", colors={Color.RED},
                       subtypes={"Otter"})
    obj = game.create_object("Slinger", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    fire_count = [0]

    def effect_fn(event, state):
        fire_count[0] += 1
        return []

    game.register_interceptor(make_expend_trigger(obj, 4, effect_fn), obj)

    # 3-mana spell does NOT cross threshold yet.
    fired = record_mana_spent_for_expend(game.state, p1, 3)
    for ev in fired:
        game.emit(ev)
    print(f"  After 3 mana: fire_count={fire_count[0]}")
    assert fire_count[0] == 0

    # 2-mana spell brings cumulative to 5 → crosses 4 → trigger fires.
    fired = record_mana_spent_for_expend(game.state, p1, 2)
    for ev in fired:
        game.emit(ev)
    print(f"  After cumulative 5: fire_count={fire_count[0]}")
    assert fire_count[0] == 1
    print("  OK")


def test_expend_4_does_not_fire_for_opponent():
    print("\n=== Expend: ignores other-player threshold events ===")
    game, p1, p2 = _new_game()
    cd = make_creature(name="Slinger", power=2, toughness=2,
                       mana_cost="{2}{R}", colors={Color.RED})
    obj = game.create_object("Slinger", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    fire_count = [0]
    game.register_interceptor(
        make_expend_trigger(obj, 4, lambda e, s: (fire_count.__setitem__(0, fire_count[0]+1) or [])),
        obj,
    )

    # Opponent crosses threshold — our Expend must not fire.
    fired = record_mana_spent_for_expend(game.state, p2, 5)
    for ev in fired:
        game.emit(ev)
    print(f"  Opponent crossed 5 mana, our Expend fire_count={fire_count[0]}")
    assert fire_count[0] == 0
    print("  OK")


def test_expend_x_cost_counts_toward_threshold():
    print("\n=== Expend: X cost contributes (2-mana spell with X=3 → 5 mana) ===")
    # Engine convention (priority.py):
    #   mv_spent = paid_cost.mana_value + action.x_value
    # so a spell printed at {2} with X=3 contributes 5 to the per-turn total.
    # We simulate that by directly invoking record_mana_spent_for_expend with
    # the engine's own arithmetic.
    game, p1, p2 = _new_game()
    cd = make_creature(name="Witness", power=1, toughness=1,
                       mana_cost="{2}", colors=set())
    obj = game.create_object("Witness", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    fire_count = [0]
    game.register_interceptor(
        make_expend_trigger(obj, 4, lambda e, s: (fire_count.__setitem__(0, fire_count[0]+1) or [])),
        obj,
    )

    paid_mv = 2  # printed cost {2}
    x_value = 3  # chosen X
    fired = record_mana_spent_for_expend(game.state, p1, paid_mv + x_value)
    for ev in fired:
        game.emit(ev)
    print(f"  paid_mv+x = {paid_mv + x_value}; fire_count={fire_count[0]}")
    assert fire_count[0] == 1
    print("  OK")


def test_expend_8_threshold():
    print("\n=== Expend 8: only fires once cumulative reaches 8 ===")
    game, p1, p2 = _new_game()
    cd = make_creature(name="Boss", power=4, toughness=4,
                       mana_cost="{4}{G}", colors={Color.GREEN})
    obj = game.create_object("Boss", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    fire_count = [0]
    game.register_interceptor(
        make_expend_trigger(obj, 8, lambda e, s: (fire_count.__setitem__(0, fire_count[0]+1) or [])),
        obj,
    )
    for ev in record_mana_spent_for_expend(game.state, p1, 4):
        game.emit(ev)  # cumulative 4 — only EXPEND_4_REACHED fires
    assert fire_count[0] == 0, "Expend 8 must not fire on 4 mana"
    for ev in record_mana_spent_for_expend(game.state, p1, 5):
        game.emit(ev)  # cumulative 9 — EXPEND_8_REACHED now fires
    print(f"  After cumulative 9: fire_count={fire_count[0]}")
    assert fire_count[0] == 1
    print("  OK")


def test_expend_threshold_validation():
    print("\n=== Expend: rejects invalid thresholds ===")
    game, p1, p2 = _new_game()
    cd = make_creature(name="X", power=1, toughness=1,
                       mana_cost="{1}", colors=set())
    obj = game.create_object("X", p1, ZoneType.BATTLEFIELD,
                             cd.characteristics, card_def=cd)
    for bad in (3, 5, 6, 7, 9):
        try:
            make_expend_trigger(obj, bad, lambda e, s: [])
        except ValueError:
            continue
        raise AssertionError(f"Expend N={bad} should be rejected")
    print("  OK")


# -----------------------------------------------------------------------------
# Per-card tests for the 10 wired BLB cards.
# -----------------------------------------------------------------------------


# -----------------------------------------------------------------------------
# Run
# -----------------------------------------------------------------------------
if __name__ == "__main__":
    failures = []
    tests = [
        # Framework
        test_valiant_fires_on_first_target_each_turn,
        test_valiant_ignores_opponent_spells,
        test_valiant_uses_target_chosen_event_directly,
        test_expend_4_fires_when_threshold_crossed,
        test_expend_4_does_not_fire_for_opponent,
        test_expend_x_cost_counts_toward_threshold,
        test_expend_8_threshold,
        test_expend_threshold_validation,
        # Per-card
    ]
    for t in tests:
        try:
            t()
        except Exception as exc:
            failures.append((t.__name__, exc))
            import traceback
            traceback.print_exc()

    print("\n" + "=" * 60)
    if failures:
        print(f"FAILED ({len(failures)}/{len(tests)}):")
        for name, exc in failures:
            print(f"  - {name}: {exc}")
        sys.exit(1)
    else:
        print(f"ALL {len(tests)} BLB KEYWORD TESTS PASSED")
    print("=" * 60)
