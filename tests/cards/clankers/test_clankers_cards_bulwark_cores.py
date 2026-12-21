"""BULWARK-9, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, do, seat

BULWARK = "src.cards.clankers.CLAN.data.bulwark"
TEXT = ("At the end of your turn, if you control 3 or more exhausted add-ons, gain 1 scrap and your Core gains 1 "
        "integrity (up to its printed integrity).")


def exhausted(n: int) -> list[dict]:
    """`n` exhausted Vault Bracers: one solo, the rest on a Vault Chassis."""
    return [{"card": "Vault Bracer", "label": "solo", "exhausted": True},
            {"card": "Vault Chassis", "parts": [{"card": "Vault Bracer", "exhausted": True}] * (n - 1)}]


def end_turn(state: core.State) -> core.Result:
    do(state, "end_phase")  # Assemble; turn 3 has a ready Vault Chassis, so Combat is offered
    do(state, "confirm_attack")
    return do(state, "end_phase")  # Reassemble ends: the end of the turn, then p2's Boot


@card_test(BULWARK, "BULWARK-9", text_sha="85d93d8763f4704d4f9cd0af4c956092099d4400a80de352e556920af4150c6a")
@covers(TEXT)
def test_bulwark_9_gains_1_scrap_and_1_integrity_with_3_exhausted_add_ons_solo_or_attached():
    pos = build(seat("BULWARK-9", floor=exhausted(3), integrity=20), seat())
    s = pos.state
    do(s, "end_phase")
    do(s, "confirm_attack")
    with play(Probe(s)):
        result = do(s, "end_phase")
    assert (s.seats["p1"].scrap, s.seats["p1"].integrity) == (1, 21)
    assert [e["gained"] for e in result.events if e["kind"] == "integrity"] == [1]


@card_test(BULWARK, "BULWARK-9", text_sha="85d93d8763f4704d4f9cd0af4c956092099d4400a80de352e556920af4150c6a")
@covers(TEXT)
def test_bulwark_9_does_nothing_with_2_and_stops_at_27():
    two = build(seat("BULWARK-9", floor=exhausted(2), integrity=20), seat())
    with play(Probe(two.state)):
        result = end_turn(two.state)
    assert (two.state.seats["p1"].scrap, two.state.seats["p1"].integrity) == (0, 20)
    assert [e for e in result.events if e["kind"] == "effect"] == []
    full = build(seat("BULWARK-9", floor=exhausted(3)), seat())
    assert full.state.seats["p1"].integrity == 27 == core.card_named("BULWARK-9").core_integrity
    with play(Probe(full.state)):
        result = end_turn(full.state)
    assert (full.state.seats["p1"].scrap, full.state.seats["p1"].integrity) == (1, 27)
    assert [e for e in result.events if e["kind"] == "integrity"] == []  # nothing rose: no event (row 53)
