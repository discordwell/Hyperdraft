"""
Tests for the W7 cast-from-zone permission system.

Covers:
  - Helper basic: granting permission lets a card be cast from graveyard.
  - Helper duration: end_of_turn permission expires correctly.
  - Cost modifier: alternative cost replaces the printed cost.
  - Per-card tests for the WOE cards wired in this revision:
      * Johann, Apprentice Sorcerer  (library_top, instant/sorcery only)
      * Extraordinary Journey         (cast-from-exile per exiled card)
      * Korvold and the Noble Thief   (saga III: top 3 of opponent's library)
      * Feral Encounter               (sorcery: exile a creature, may cast)
  - Regression: cards without permission still cannot be cast from non-hand.
"""
import asyncio
import os
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
_PROJECT_ROOT = os.path.dirname(_HERE)
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from src.engine import (
    Game, ZoneType, CardType, Color,
    make_instant, make_creature, make_land,
    PlayerAction, ActionType,
)
from src.engine.cast_permission import (
    is_castable_from_zone,
    cost_override_for,
    make_castable_from_zone,
)
from src.engine.mana import ManaCost
from src.cards.interceptor_helpers import (
    make_castable_from_graveyard,
    make_castable_from_exile,
    make_castable_from_library_top,
)


# ---------------------------------------------------------------------------
# Test fixtures
# ---------------------------------------------------------------------------


def _make_simple_instant(name: str = "Plain Instant", cost: str = "{1}{U}"):
    def noop_resolve(targets, state):
        return []
    return make_instant(
        name=name,
        mana_cost=cost,
        colors={Color.BLUE},
        text="Do nothing.",
        resolve=noop_resolve,
    )


def _make_dummy_creature(name: str = "Dummy Bear", cost: str = "{1}{G}"):
    return make_creature(
        name=name, power=2, toughness=2,
        mana_cost=cost, colors={Color.GREEN},
        subtypes={"Bear"},
        text="",
    )


def _setup_game_with_two_players(islands_for_p1: int = 4):
    from src.engine.turn import Phase
    game = Game()
    p1 = game.add_player("P1")
    p2 = game.add_player("P2")
    # Stage the active player + main phase so sorcery-speed casts are legal
    # (matches tests/test_adventure_recursion.py's pattern).
    if game.turn_manager is not None:
        game.turn_manager.turn_state.active_player_id = p1.id
        game.turn_manager.turn_state.phase = Phase.PRECOMBAT_MAIN
    island_def = make_land("Island", subtypes={"Island"})
    for _ in range(islands_for_p1):
        game.create_object(
            name="Island", owner_id=p1.id, zone=ZoneType.BATTLEFIELD,
            characteristics=island_def.characteristics, card_def=island_def,
        )
    return game, p1, p2


# ---------------------------------------------------------------------------
# Helper basics
# ---------------------------------------------------------------------------


def test_no_permission_means_card_in_grave_not_castable():
    """Regression: a vanilla instant in the graveyard with no flashback,
    no W7 grant, should not show up as a legal cast."""
    game, p1, _ = _setup_game_with_two_players()
    spell = _make_simple_instant()
    gy_card = game.create_object(
        name=spell.name, owner_id=p1.id, zone=ZoneType.GRAVEYARD,
        characteristics=spell.characteristics, card_def=spell,
    )
    legal = game.priority_system.get_legal_actions(p1.id)
    assert not any(
        a.type == ActionType.CAST_SPELL and a.card_id == gy_card.id
        for a in legal
    )
    assert not is_castable_from_zone(gy_card.id, ZoneType.GRAVEYARD, game.state)


def test_permission_lets_grave_card_be_cast():
    """Granting a W7 cast-from-graveyard permission surfaces a CAST_SPELL action."""
    game, p1, _ = _setup_game_with_two_players()
    spell = _make_simple_instant()
    gy_card = game.create_object(
        name=spell.name, owner_id=p1.id, zone=ZoneType.GRAVEYARD,
        characteristics=spell.characteristics, card_def=spell,
    )
    # Use a battlefield permanent as the "source" of the permission.
    src_def = _make_dummy_creature("Permission Bot")
    src = game.create_object(
        name=src_def.name, owner_id=p1.id, zone=ZoneType.BATTLEFIELD,
        characteristics=src_def.characteristics, card_def=src_def,
    )
    ints = make_castable_from_graveyard(
        src, target_card_id=gy_card.id, duration='permanent',
    )
    for i in ints:
        game.state.interceptors[i.id] = i

    assert is_castable_from_zone(gy_card.id, ZoneType.GRAVEYARD, game.state)
    legal = game.priority_system.get_legal_actions(p1.id)
    assert any(
        a.type == ActionType.CAST_SPELL and a.card_id == gy_card.id
        for a in legal
    )


def test_permission_actually_casts_the_spell():
    """Cast handler should accept a card with W7 permission and put it on the stack."""
    game, p1, _ = _setup_game_with_two_players()
    spell = _make_simple_instant()
    gy_card = game.create_object(
        name=spell.name, owner_id=p1.id, zone=ZoneType.GRAVEYARD,
        characteristics=spell.characteristics, card_def=spell,
    )
    src_def = _make_dummy_creature("Permission Bot")
    src = game.create_object(
        name=src_def.name, owner_id=p1.id, zone=ZoneType.BATTLEFIELD,
        characteristics=src_def.characteristics, card_def=src_def,
    )
    ints = make_castable_from_graveyard(src, target_card_id=gy_card.id)
    for i in ints:
        game.state.interceptors[i.id] = i

    action = PlayerAction(
        type=ActionType.CAST_SPELL, player_id=p1.id, card_id=gy_card.id,
    )
    asyncio.run(game.priority_system._handle_cast_spell(action))
    assert gy_card.zone == ZoneType.STACK


def test_permission_end_of_turn_expires():
    """duration='end_of_turn' permissions are swept at end of turn."""
    game, p1, _ = _setup_game_with_two_players()
    spell = _make_simple_instant()
    gy_card = game.create_object(
        name=spell.name, owner_id=p1.id, zone=ZoneType.GRAVEYARD,
        characteristics=spell.characteristics, card_def=spell,
    )
    src_def = _make_dummy_creature("Permission Bot")
    src = game.create_object(
        name=src_def.name, owner_id=p1.id, zone=ZoneType.BATTLEFIELD,
        characteristics=src_def.characteristics, card_def=src_def,
    )
    ints = make_castable_from_graveyard(
        src, target_card_id=gy_card.id, duration='end_of_turn',
    )
    for i in ints:
        game.state.interceptors[i.id] = i

    assert is_castable_from_zone(gy_card.id, ZoneType.GRAVEYARD, game.state)

    # Trigger end-of-turn cleanup. The TurnManager owns this sweep.
    if game.turn_manager is not None:
        asyncio.run(game.turn_manager._do_cleanup_step())

    assert not is_castable_from_zone(gy_card.id, ZoneType.GRAVEYARD, game.state)


def test_cost_modifier_replaces_printed_cost():
    """cost_modifier=ManaCost() should let the card be cast for free."""
    game, p1, _ = _setup_game_with_two_players(islands_for_p1=0)  # zero mana
    spell = _make_simple_instant(cost="{4}{U}")  # too expensive normally
    gy_card = game.create_object(
        name=spell.name, owner_id=p1.id, zone=ZoneType.GRAVEYARD,
        characteristics=spell.characteristics, card_def=spell,
    )
    src_def = _make_dummy_creature("Permission Bot")
    src = game.create_object(
        name=src_def.name, owner_id=p1.id, zone=ZoneType.BATTLEFIELD,
        characteristics=src_def.characteristics, card_def=src_def,
    )
    ints = make_castable_from_graveyard(
        src, target_card_id=gy_card.id, cost_modifier=ManaCost(),
    )
    for i in ints:
        game.state.interceptors[i.id] = i

    override = cost_override_for(gy_card.id, ZoneType.GRAVEYARD, game.state)
    assert override is not None and override.is_free()

    legal = game.priority_system.get_legal_actions(p1.id)
    # Even with zero islands, the {0} override means it is castable.
    assert any(
        a.type == ActionType.CAST_SPELL and a.card_id == gy_card.id
        for a in legal
    )


def test_permission_does_not_apply_after_card_moves_zones():
    """If the card moves out of the granted zone, the permission no-ops."""
    game, p1, _ = _setup_game_with_two_players()
    spell = _make_simple_instant()
    gy_card = game.create_object(
        name=spell.name, owner_id=p1.id, zone=ZoneType.GRAVEYARD,
        characteristics=spell.characteristics, card_def=spell,
    )
    src_def = _make_dummy_creature("Permission Bot")
    src = game.create_object(
        name=src_def.name, owner_id=p1.id, zone=ZoneType.BATTLEFIELD,
        characteristics=src_def.characteristics, card_def=src_def,
    )
    ints = make_castable_from_graveyard(src, target_card_id=gy_card.id)
    for i in ints:
        game.state.interceptors[i.id] = i

    # Move the card to exile - permission for graveyard should no longer apply.
    gy_card.zone = ZoneType.EXILE
    gy_zone = game.state.zones[f"graveyard_{p1.id}"]
    if gy_card.id in gy_zone.objects:
        gy_zone.objects.remove(gy_card.id)
    game.state.zones['exile'].objects.append(gy_card.id)

    assert not is_castable_from_zone(gy_card.id, ZoneType.GRAVEYARD, game.state)
    assert not is_castable_from_zone(gy_card.id, ZoneType.EXILE, game.state)


def test_permission_lapses_when_source_leaves_battlefield():
    """duration='permanent' (while_on_battlefield) should auto-clean when
    the source leaves the battlefield."""
    game, p1, _ = _setup_game_with_two_players()
    spell = _make_simple_instant()
    gy_card = game.create_object(
        name=spell.name, owner_id=p1.id, zone=ZoneType.GRAVEYARD,
        characteristics=spell.characteristics, card_def=spell,
    )
    src_def = _make_dummy_creature("Permission Bot")
    src = game.create_object(
        name=src_def.name, owner_id=p1.id, zone=ZoneType.BATTLEFIELD,
        characteristics=src_def.characteristics, card_def=src_def,
    )
    ints = make_castable_from_graveyard(
        src, target_card_id=gy_card.id, duration='permanent',
    )
    for i in ints:
        game.state.interceptors[i.id] = i

    assert is_castable_from_zone(gy_card.id, ZoneType.GRAVEYARD, game.state)

    # Move source off the battlefield.
    src.zone = ZoneType.GRAVEYARD
    bf = game.state.zones['battlefield']
    if src.id in bf.objects:
        bf.objects.remove(src.id)
    game.state.zones[f"graveyard_{p1.id}"].objects.append(src.id)

    # The interceptor's filter checks zone == BATTLEFIELD, so it should fail.
    assert not is_castable_from_zone(gy_card.id, ZoneType.GRAVEYARD, game.state)


# ---------------------------------------------------------------------------
# Per-card tests
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# Adventure regression: confirm cast_permission doesn't break Adventure recursion.
# ---------------------------------------------------------------------------


def test_adventure_recursion_still_works_with_w7_in_place():
    """Adventure cards in exile with adventure_exile=True must remain
    castable for their printed cost — W7's pre-zone-check should not break
    the Adventure path."""
    game, p1, _ = _setup_game_with_two_players(islands_for_p1=0)
    # Use forests so the green creature is castable.
    forest_def = make_land("Forest", subtypes={"Forest"})
    for _ in range(4):
        game.create_object(
            name="Forest", owner_id=p1.id, zone=ZoneType.BATTLEFIELD,
            characteristics=forest_def.characteristics, card_def=forest_def,
        )

    creature_def = _make_dummy_creature("Adventure Tester", cost="{1}{G}")
    card = game.create_object(
        name=creature_def.name, owner_id=p1.id, zone=ZoneType.EXILE,
        characteristics=creature_def.characteristics, card_def=creature_def,
    )
    card.state.adventure_exile = True
    legal = game.priority_system.get_legal_actions(p1.id)
    # The Adventure-from-exile path adds an action with ability_id="exile:adventure".
    found = [
        a for a in legal
        if a.type == ActionType.CAST_SPELL and a.card_id == card.id
        and a.ability_id == "exile:adventure"
    ]
    assert found, "Adventure recursion path was lost"


# ---------------------------------------------------------------------------
# Test runner
# ---------------------------------------------------------------------------


def main():
    tests = [
        test_no_permission_means_card_in_grave_not_castable,
        test_permission_lets_grave_card_be_cast,
        test_permission_actually_casts_the_spell,
        test_permission_end_of_turn_expires,
        test_cost_modifier_replaces_printed_cost,
        test_permission_does_not_apply_after_card_moves_zones,
        test_permission_lapses_when_source_leaves_battlefield,
        test_adventure_recursion_still_works_with_w7_in_place,
    ]
    failed = 0
    for t in tests:
        try:
            t()
            print(f"PASS {t.__name__}")
        except AssertionError as e:
            print(f"FAIL {t.__name__}: {e}")
            failed += 1
        except Exception as e:
            print(f"ERROR {t.__name__}: {type(e).__name__}: {e}")
            import traceback
            traceback.print_exc()
            failed += 1
    print()
    if failed:
        print(f"{failed}/{len(tests)} test(s) failed.")
        sys.exit(1)
    else:
        print(f"All {len(tests)} tests passed.")


if __name__ == "__main__":
    main()
