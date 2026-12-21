"""The puzzle loader offers a layer to a new cell, as the engine does since SCP-4.

Since SCP-4 the engine refuses a layer played with no place, and ``play_card`` opens a new cell for
``target=("new",)``. The loader sent ``new_cell`` as a place-less play, so five Foundation positions
lost the layer's ``new_cell`` play from ``legal_now``.
"""
from __future__ import annotations

import pytest

from tests.ai.scp.puzzle_setup import build, legal_now, load_positions

LAYER_TO_A_NEW_CELL = {
    "scp-lock-staged-anomaly": "Containment Field",
    "scp-contain-at-threshold": "Containment Field",
    "scp-wall-hq-vs-hand-lock": "Containment Field",
    "scp-hold-sweep-low-breach": "Sniper Nest",
    "scp-hold-interrogation-low-exposure": "Sniper Nest",
}
POSITIONS = {p["id"]: p for p in load_positions()}


@pytest.mark.parametrize("position_id", sorted(LAYER_TO_A_NEW_CELL))
def test_legal_now_holds_the_layers_play_to_a_new_cell(position_id):
    built = build(POSITIONS[position_id])
    layer = built.names[LAYER_TO_A_NEW_CELL[position_id]][0]

    plays = [a for a in legal_now(built) if a["kind"] == "play" and a["source"] == layer]

    assert "new_cell" in [a["placement"] for a in plays], plays
