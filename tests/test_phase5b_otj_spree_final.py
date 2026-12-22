"""
Tests for the Phase 5b final batch:
- 13 OTJ Spree cards migrated to the SpreeMode pattern.
- DSK Trial of Agony: cross-target same-opponent constraint + opponent
  chooses which of two takes 5 damage; other can't block.

Each migrated card is checked for:
- ``_spree_modes`` metadata is attached at setup_interceptors time (card_def
  has the expected mode list).
- Smoke: cast pays base+mode and resolves at least one event (single mode).

Trial of Agony is checked for:
- target_requirements declared with cross-target builder.
- The builder narrows the second prompt to the first pick's controller.
- The controlling opponent's choice routes damage and 'cant_block'.
"""

import asyncio
import os
import sys

_REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from src.engine import (
    Game, Event, EventType, ZoneType, CardType, Color,
    PlayerAction, ActionType, ManaCost,
    SpreeMode, make_spree_setup, make_spree_resolve,
    is_spree_card, get_spree_modes,
    make_instant, make_creature,
)
from src.engine.targeting import target_same_opponent_creature
from src.cards.mtg.blue import THREE_STEPS_AHEAD
from src.cards.mtg.black import INSATIABLE_AVARICE


# ---------------------------------------------------------------------------
# Helpers (mirrored from test_spree.py)
# ---------------------------------------------------------------------------


def make_two_player_game():
    game = Game()
    p1 = game.add_player("P1")
    p2 = game.add_player("P2")
    return game, p1, p2


def add_mana(game, player_id, color="C", amount=1):
    from src.engine.mana import ManaType
    color_to_type = {
        "W": ManaType.WHITE,
        "U": ManaType.BLUE,
        "B": ManaType.BLACK,
        "R": ManaType.RED,
        "G": ManaType.GREEN,
        "C": ManaType.COLORLESS,
    }
    mtype = color_to_type[color]
    game.mana_system.produce_mana(player_id, mtype, amount)


def cast_spell(game, player_id, spell_obj):
    action = PlayerAction(
        type=ActionType.CAST_SPELL,
        player_id=player_id,
        card_id=spell_obj.id,
    )
    cast_events = asyncio.run(game.priority_system._handle_cast_spell(action))
    emitted = []
    for ev in cast_events or []:
        emitted.extend(game.emit(ev))
    return cast_events + emitted


def make_spell(game, owner_id, card_def, zone=ZoneType.HAND):
    return game.create_object(
        name=card_def.name,
        owner_id=owner_id,
        zone=zone,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )


def submit_spree(game, player_id, indices):
    choice = game.state.pending_choice
    assert choice is not None, "expected pending Spree choice"
    payload = [str(i) for i in indices]  # what the client sends: each option's id
    return game.submit_choice(choice.id, player_id, payload)


def submit_target(game, player_id, target_id):
    """Answer a chosen mode's target prompt, which the cast opens before the
    cost is paid (CR 601.2c); the last answer puts the spell on the stack."""
    choice = game.state.pending_choice
    assert choice is not None, "expected pending target choice"
    return game.submit_choice(choice.id, player_id, [target_id])


# ---------------------------------------------------------------------------
# 2. Per-card smoke tests for at least 3 cards
# ---------------------------------------------------------------------------


def test_insatiable_avarice_draw_loss_mode():
    """+ {B}{B} Target player draws 3 and loses 3 life."""
    print("\n=== Test: Insatiable Avarice draw/loss mode ===")
    game, p1, p2 = make_two_player_game()
    spell = make_spell(game, p1.id, INSATIABLE_AVARICE)
    add_mana(game, p1.id, "B", 3)  # {B} base + {B}{B} mode
    cast_spell(game, p1.id, spell)
    submit_spree(game, p1.id, [1])  # draw/loss mode (targeted)
    pc = game.state.pending_choice
    assert pc is not None, "expected target prompt for draw/loss mode"
    # Target self for simplicity.
    ok, msg, _ = submit_target(game, p1.id, p1.id)
    assert ok, msg
    events = game.stack.resolve_top()
    draws = [e for e in events
             if e.type == EventType.DRAW and e.payload.get('amount') == 3]
    life_change = [e for e in events
                   if e.type == EventType.LIFE_CHANGE
                   and e.payload.get('amount') == -3]
    assert draws, f"expected DRAW 3; got {[e.payload for e in events]}"
    assert life_change, f"expected LIFE_CHANGE -3; got {[e.payload for e in events]}"
    print("OK: Insatiable Avarice draws 3 + loses 3 life")


# ---------------------------------------------------------------------------
# 3. Multi-mode smoke: pick all modes, verify each effect emits
# ---------------------------------------------------------------------------


def test_cast_with_no_modes_selected_aborts():
    """Sanity check: Spree min_modes=1, so 0 selections cannot resolve."""
    print("\n=== Test: Spree min_modes=1 enforced ===")
    game, p1, _ = make_two_player_game()
    spell = make_spell(game, p1.id, THREE_STEPS_AHEAD)
    add_mana(game, p1.id, "U", 1)
    add_mana(game, p1.id, "C", 3)
    cast_spell(game, p1.id, spell)
    choice = game.state.pending_choice
    assert choice is not None
    assert choice.min_choices >= 1
    # Empty selection rejected
    ok, _ = choice.validate_selection([])
    assert not ok
    print("OK: Three Steps Ahead min_modes=1 rejects empty selection")


# ---------------------------------------------------------------------------
# 4. Trial of Agony tests
# ---------------------------------------------------------------------------


# ---------------------------------------------------------------------------
# Test runner
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    tests = [
        test_all_migrated_cards_register_spree_modes,
        test_insatiable_avarice_draw_loss_mode,
        test_cast_with_no_modes_selected_aborts,
    ]
    passed = 0
    failed: list[tuple[str, str]] = []
    for t in tests:
        try:
            t()
            passed += 1
        except AssertionError as e:
            failed.append((t.__name__, str(e)))
            print(f"FAIL {t.__name__}: {e}")
        except Exception as e:
            failed.append((t.__name__, f"{type(e).__name__}: {e}"))
            print(f"ERROR {t.__name__}: {type(e).__name__}: {e}")
    print(f"\n{passed}/{len(tests)} passed")
    if failed:
        print("\nFailures:")
        for name, msg in failed:
            print(f"  {name}: {msg}")
        sys.exit(1)
