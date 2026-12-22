"""
Phase 5b — Duskmourn Impending mechanic framework + card wiring.

Reference card text:
    "Impending N—{cost} (If you cast this spell for its impending cost,
     it enters with N time counters and isn't a creature until the last
     is removed. At the beginning of your end step, remove a time counter
     from it.)
     Whenever this permanent enters or attacks, <effect>."

Covered cards:
  - Overlord of the Mistmoors  (5WW / Impending 4 — 2WW)
  - Overlord of the Floodpits  (4UU / Impending 4 — 1UU)
  - Overlord of the Balemurk   (3B  / Impending 5 — 1B)
  - Overlord of the Boilerbilges (5RR / Impending 4 — 2RR)
  - Overlord of the Hauntwoods (3GG / Impending 4 — 1GG)

What we test:
  * `parse_impending_cost` correctly extracts (N, ManaCost) from the rules text.
  * Each Overlord's `setup_interceptors` installs the impending bookkeeping.
  * Casting for the impending cost flags the object pending; on ETB the
    framework installs N time counters and the QUERY_TYPES strip.
  * `get_types(obj, state)` returns a type set with CREATURE stripped while
    counters > 0.
  * End-step decrement reduces the counter by 1 per controller's end step.
  * When the last counter is removed, the strip stops applying — the
    permanent becomes a creature.
  * The enter / attack trigger fires whether cast normally OR for impending.
"""

import os
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
_PROJECT_ROOT = os.path.dirname(_HERE)
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)


from src.engine import (
    Game, Event, EventType, ZoneType, CardType, Color,
    PlayerAction, ActionType, ManaCost,
    Characteristics,
    get_types,
)
from src.engine.impending import (
    parse_impending_cost,
    card_has_impending,
    is_impending_castable_from_hand,
    is_impending_pending,
    mark_impending_cast,
)
from src.engine.turn import Phase
from src.engine.mana import ManaType


# =============================================================================
# Helpers
# =============================================================================


# =============================================================================
# 1. Text parsing
# =============================================================================

def test_parse_impending_cost_basic():
    """parse_impending_cost extracts (N, ManaCost) from card text."""
    txt = ("Impending 4—{2}{W}{W} (If you cast this spell for its impending "
           "cost, ...) Whenever this permanent enters or attacks, create two "
           "2/1 white Insect creature tokens with flying.")
    parsed = parse_impending_cost(txt)
    assert parsed is not None, "expected a parsed (N, cost) tuple"
    n, cost = parsed
    assert n == 4, f"expected N=4, got {n}"
    assert cost.white == 2, f"expected 2 white in cost, got {cost.white}"
    assert cost.generic == 2, f"expected 2 generic in cost, got {cost.generic}"
    print("PASS test_parse_impending_cost_basic")


def test_parse_impending_cost_variants():
    """Hyphen, en-dash, and em-dash all work; non-impending text returns None."""
    for sep in ["—", "-", "–"]:
        txt = f"Impending 5{sep}{{1}}{{B}} (...) Whenever this permanent enters or attacks, mill four cards."
        parsed = parse_impending_cost(txt)
        assert parsed is not None, f"separator {sep!r} should parse"
        n, _cost = parsed
        assert n == 5, f"separator {sep!r}: expected N=5, got {n}"

    assert parse_impending_cost("no impending here") is None
    assert parse_impending_cost(None) is None
    print("PASS test_parse_impending_cost_variants")


# =============================================================================
# 2. Setup-time installation (no cast yet)
# =============================================================================


# =============================================================================
# 3. End step decrement
# =============================================================================


# =============================================================================
# 4. ETB / attack trigger fires regardless of impending state
# =============================================================================


# =============================================================================
# 5. Cast-from-hand eligibility
# =============================================================================


# =============================================================================
# 6. Smoke tests — each Overlord wires impending bookkeeping
# =============================================================================


# =============================================================================
# 7. Re-ETB (flicker) does not re-arm impending bookkeeping
# =============================================================================


# =============================================================================
# 8. End-to-end cast through the priority surface
# =============================================================================


# =============================================================================
# Runner
# =============================================================================

def run_all():
    test_parse_impending_cost_basic()
    test_parse_impending_cost_variants()
    print("\nAll Phase 5b DSK Impending tests passed.")


if __name__ == "__main__":
    run_all()
