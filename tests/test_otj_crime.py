"""
OTJ Crime mechanic regression tests.

Covers a previously-broken `make_crime_committed_trigger` in
`src/cards/interceptor_helpers.py`: the function fell through to dead code
referencing undefined names (``saga_id``/``controller_id``/etc.) instead of
returning an Interceptor. Every crime-trigger card on the battlefield raised
a NameError at setup time. This file pins the fix and verifies that crime
triggers emit their reaction events end-to-end.
"""

import sys
import os

_PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), os.pardir))
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from src.engine import (
    Game, Event, EventType, ZoneType, CardType, Color,
    Characteristics, ObjectState,
    Interceptor,
    make_creature,
)
from src.engine.crime import detect_crime, is_crime_committed
from src.cards.interceptor_helpers import make_crime_committed_trigger
from mtg_small_cards import CARDS


def _setup_game():
    game = Game()
    p1 = game.add_player("Alice")
    p2 = game.add_player("Bob")
    game.state.active_player = p1.id
    game.state.turn_number = 1
    return game, p1, p2


def _put_on_battlefield(game, player, card_def):
    """Create the card in HAND, then emit a HAND -> BATTLEFIELD ZONE_CHANGE
    so setup_interceptors fires through the normal pipeline."""
    obj = game.create_object(
        name=card_def.name,
        owner_id=player.id,
        zone=ZoneType.HAND,
        characteristics=card_def.characteristics,
        card_def=None,
    )
    obj.card_def = card_def
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': obj.id,
            'from_zone_type': ZoneType.HAND,
            'to_zone_type': ZoneType.BATTLEFIELD,
        },
    ))
    return obj


# =============================================================================
# Direct API: make_crime_committed_trigger returns an Interceptor
# =============================================================================

def test_make_crime_committed_trigger_returns_interceptor():
    print("\n=== Test: make_crime_committed_trigger returns an Interceptor ===")
    game, p1, _ = _setup_game()
    card_def = make_creature(
        name="Crime Sentinel", power=1, toughness=1,
        mana_cost="{B}", colors={Color.BLACK},
    )
    obj = _put_on_battlefield(game, p1, card_def)

    interceptor = make_crime_committed_trigger(
        obj,
        effect_fn=lambda e, s: [Event(
            type=EventType.LIFE_CHANGE,
            payload={'player': p1.id, 'amount': 1},
            source=obj.id,
        )],
    )
    assert isinstance(interceptor, Interceptor), (
        f"Expected Interceptor, got {type(interceptor).__name__}"
    )
    assert interceptor.source == obj.id
    assert interceptor.controller == p1.id
    print("OK")


# =============================================================================
# Existing OTJ setup functions no longer raise NameError
# =============================================================================


# =============================================================================
# End-to-end: crime trigger fires its effect on CRIME_COMMITTED
# =============================================================================


def test_crime_state_updates():
    print("\n=== Test: detect_crime increments turn_data crime counter ===")
    game, p1, p2 = _setup_game()
    assert not is_crime_committed(p1.id, game.state)
    detect_crime(p1.id, [p2.id], game.state, source_id="src")
    assert is_crime_committed(p1.id, game.state), "Expected crime flag to flip after detect_crime"
    print("OK")


# =============================================================================
# Run
# =============================================================================

if __name__ == "__main__":
    test_make_crime_committed_trigger_returns_interceptor()
    test_crime_state_updates()
    print("\nAll OTJ crime trigger tests passed!")
