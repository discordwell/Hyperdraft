"""On a robot across the yard "you" is the one who reads it. Of a card of theirs "each other robot of yours" was one of theirs,
on ten robots at once (the critic, 2026-12-23)."""
from __future__ import annotations

from src.ai.clankers.port import ClankersGame
from src.engine import clankers_core as C
from src.table.games.clankers import GAME
from src.table.sides import across
from tests.clankers.test_rules import give, s, stand  # noqa: F401 (s is a fixture)
from tests.table.two_readings import faults


def read(s: C.State, seat: str) -> dict[str, str]:
    """What each card in sight says to the one who sits there."""
    return {c["name"]: c.get("across", c["text"]) for c in GAME.board(ClankersGame(s), seat)["cards"].values()}


def test_every_card_has_its_words_for_both_sides():
    """All of them, whether in a deck or not. "They" in a printed text is always the other side, or the other reading would lie."""
    assert [wrong for card in C.catalog().values() for wrong in faults(C.says(card), across(C.says(card)))] == []


def test_you_is_whoever_reads_a_card_and_only_what_is_theirs_is_turned(s):
    s.seats[1].core = C.card("MIRTHBOT-1")
    stand(s, 0, "Linked Crawler", "Riot Mortar"), stand(s, 1, "Vault Chassis", "Scout Drone")
    s.seats[1].machines.append(C.Piece(C.new_id(s), C.card("Containment Baffle")))
    s.yard.append(C.Piece(C.new_id(s), C.card("Coolant Cradle")))
    ran = C.new_id(s)
    s.names[ran] = C.card("Diagnostic Sweep")
    s.seats[1].spent.append(ran)
    give(s, 0, "Hammer-On")
    mine, other = read(s, "p1"), read(s, "p2")
    assert all(mine[n] == C.says(C.card(n)) for n in ("Linked Crawler", "Riot Mortar", "Coolant Cradle", "Hammer-On"))
    assert mine["MIRTHBOT-1"].startswith("A Tinkerling climbs out of each robot of theirs")
    assert mine["Vault Chassis"].startswith("While it is ready, your programs cost 1 more.")
    assert "they have 1 more compute next turn" in mine["Scout Drone"]
    assert mine["Containment Baffle"].endswith("through to their workshop.")
    assert mine["Diagnostic Sweep"].startswith("They exhaust a robot of yours.")
    assert all(other[n] == C.says(C.card(n)) for n in ("MIRTHBOT-1", "Vault Chassis", "Scout Drone", "Containment Baffle", "Diagnostic Sweep", "Coolant Cradle"))
    assert other["Riot Mortar"] == "At the end of their turn, if its robot is ready, your workshop loses 2."


def test_what_is_welded_on_across_the_yard_speaks_for_who_welded_it(s):
    held = stand(s, 1, "Tinkerling")
    held.parts.append(C.Piece(C.new_id(s), C.card("Containment Lattice")))
    assert read(s, "p1")["Containment Lattice"].startswith("Weld it on a robot of theirs.")
    assert read(s, "p2")["Containment Lattice"].startswith("They weld it on a robot of yours.")
