"""The trap guard (src/ai/scp/plans.py): a run on a face-down anomaly is disabled while a trap the deck belief
allows would deal more damage than the Insurgency's hand holds, and only then."""
from __future__ import annotations

from src.ai.scp.plans import TRAP_RISK, TrapGuard, trap_damage, unsafe_runs, worst_trap
from src.ai.scp.port import PORT
from src.cards.scp import foundation as F
from tests.ai.scp.puzzle_setup import build, load_positions


def _bare_cell(deck: str, hand: list[str], graveyard=("SCP-4011 Honeypot Cell",)):
    """The trap position's board against ``deck``, with ``hand`` in the Insurgency's hand."""
    position = next(p for p in load_positions() if p["id"] == "scp-trap-bare-cell-one-card-real")
    setup = {**position["setup"], "players": {
        "p1": {**position["setup"]["players"]["p1"], "deck": deck, "graveyard": list(graveyard)},
        "p2": {**position["setup"]["players"]["p2"], "hand": hand}}}
    if deck.startswith("SCP_site19") or deck == "SCP_recontainment":
        setup["players"]["p1"]["cells"] = [{"label": "c1", "anomaly": {"card": "SCP-2451 Sentient Lockbox",
                                                                        "label": "bare", "advancement": 1}}]
    return build({**position, "setup": setup})


def test_the_traps_damage_is_read_from_the_card():
    assert [trap_damage(c) for c in (F.RELIQUARY_OF_BAD_IDEAS, F.HONEYPOT_CELL, F.CEREBRAL_RELAY)] == [2, 3, 0]


def test_one_card_against_a_trap_deck_disables_the_bare_cell_and_nothing_else():
    built = _bare_cell("SCP_blackfile_bait", ["Sabotage"])
    g, seat = built.game, built.seat
    assert worst_trap(g, seat) == 3  # Black-Site Interrogation's second Honeypot Cell is unseen
    guarded = {a.id: a.disabled_reason for a in TrapGuard(PORT).legal(g, PORT.decision(g))}
    plain = {a.id: a.disabled_reason for a in PORT.legal(g, PORT.decision(g))}

    changed = {aid for aid in plain if guarded[aid] != plain[aid]}
    assert changed == {"infiltrate:cell/1"} and guarded["infiltrate:cell/1"] == TRAP_RISK


def test_a_hand_the_worst_trap_cannot_empty_runs():
    built = _bare_cell("SCP_blackfile_bait", ["Sabotage", "Extraction", "Data Heist"])
    assert unsafe_runs(built.game, built.seat) == frozenset()


def test_a_deck_with_no_trap_left_runs_with_one_card():
    built = _bare_cell("SCP_site19_containment", ["Sabotage"], graveyard=())
    assert worst_trap(built.game, built.seat) == 0
    assert unsafe_runs(built.game, built.seat) == frozenset()
