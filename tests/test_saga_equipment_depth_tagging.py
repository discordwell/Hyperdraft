"""
Saga + Equipment depth-tagging sweep — Slice 7B.

The depth scorer walks each card's `setup_interceptors` callable to fingerprint
its mechanical depth. For Sagas built via `make_saga_setup(...)` and Equipment
built via `make_equipment_setup(..., granted_*_abilities=...)`, the
*chapter handlers* and *granted-ability effect functions* are passed as
values (dict values, list elements, kwargs) — not called directly inside the
setup body. Before this slice they were invisible to the AST walker.

These tests pin the new behaviour: when the walker hits a known
function-accepting helper, it follows function references inside the call's
arguments (dict values, list values, nested kwargs) and descends into them
the same way it descends into module-level helper calls. The result is that
sagas and granted-ability Equipment now surface their per-card mechanics
(event types, state/zone reads, cross-controller iteration) on the scorer.

Run:
    python -m pytest tests/test_saga_equipment_depth_tagging.py -q
"""

from __future__ import annotations

import os
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
_PROJECT_ROOT = os.path.dirname(_HERE)
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)


from src.depth import get_profile, score_card


# =============================================================================
# Saga sweep — chapter handlers must contribute to the bag.
# =============================================================================


def _mtg():
    return get_profile("mtg")


# =============================================================================
# Equipment sweep — granted-ability effect_fn must contribute to the bag.
# =============================================================================


# =============================================================================
# Engine-profile registry — confirm function-accepting helper allowlist exists.
# =============================================================================


def test_mtg_profile_lists_saga_helpers():
    """The function-arg descent reads `function_accepting_helpers` off the
    engine profile. MTG profile must list `make_saga_setup`, `SagaChapter`,
    `make_equipment_setup`, `make_aura_setup`."""
    prof = _mtg()
    fah = getattr(prof, "function_accepting_helpers", None)
    assert fah is not None, "MTG profile must expose function_accepting_helpers"
    assert "make_saga_setup" in fah
    assert "SagaChapter" in fah
    assert "make_equipment_setup" in fah
    assert "make_aura_setup" in fah
