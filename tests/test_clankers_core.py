"""The Clankers core (src/engine/clankers_core.py): its rules, the regression tests for what the old
engine got wrong, and its structure. Every effect under test happens through `apply` or the automatic
steps; a position may be built from data with tests/cards/clankers/core_setup.py.
"""
from __future__ import annotations

import pytest

from src.engine import clankers_core as core
from tests.cards.clankers.core_setup import build, do, end_phases, find, seat, zone

PLAIN = "Plain Core"  # a test-only Core with no ability, so prices are printed prices


@pytest.fixture(autouse=True)
def plain_core(monkeypatch):
    monkeypatch.setitem(core.catalog(), PLAIN, core.Card(PLAIN, core.CORE, "test", core_integrity=25))


def plain_game(seed: int = 1, deck: tuple = ("Workshop Prototype",) * 60, ids=("p1", "p2")) -> core.State:
    return core.new_game(seed, [core.SeatSpec(ids[0], PLAIN, deck), core.SeatSpec(ids[1], PLAIN, deck)])


def plain(**kw) -> dict:
    return seat(PLAIN, **kw)


# ── The turn ─────────────────────────────────────────────────────────────────


def test_each_workshop_starts_at_its_cores_printed_integrity():
    state = plain_game()
    assert [state.seats[s].integrity for s in state.order] == [25, 25]
    assert core.pending(state) == core.Pending("p1", "main") and state.turn == 1


def test_compute_per_turn_for_both_seats():
    state = plain_game()
    seen = {"p1": [], "p2": []}
    while state.turn <= 8:
        p = core.pending(state)
        if p.kind == "main" and state.phase == core.ASSEMBLE:
            seen[p.seat].append(state.seats[p.seat].compute)
        end_phases(state)
    assert seen == {"p1": [4, 6, 8, 10], "p2": [5, 7, 9, 10]}


def test_the_refill_is_a_decision_and_declining_it_draws_nothing():
    state = plain_game()
    do(state, "play", state.seats["p1"].hand[0])  # Workshop Prototype, 2
    do(state, "play", state.seats["p1"].hand[0])
    end_phases(state, 4)  # p1's Assemble and Reassemble (no Combat on turn 1), p2's turn
    assert core.pending(state) == core.Pending("p1", "refill") and len(state.seats["p1"].hand) == 5
    declined = core.clone(state)
    library = len(state.seats["p1"].library)
    do(state, "take_refill")
    assert len(state.seats["p1"].hand) == 7 and len(state.seats["p1"].library) == library - 2
    do(declined, "decline_refill")
    assert len(declined.seats["p1"].hand) == 5 and len(declined.seats["p1"].library) == library
    assert core.pending(declined) == core.Pending("p1", "main")


def test_combat_is_skipped_on_each_seats_first_turn():
    state = plain_game()
    for turn in (1, 2):
        do(state, "play", state.seats[state.active].hand[0])
        result = do(state, "end_phase")
        assert [e["kind"] for e in result.events][-1] == "combat_skipped"
        assert state.turn == turn and state.phase == core.REASSEMBLE
        end_phases(state)
    end_phases(state, 2)  # turn 3: p1 takes the refill, then ends Assemble with a ready Workshop Prototype
    assert core.pending(state) == core.Pending("p1", "attack")


def test_combat_is_skipped_with_no_unit_that_can_attack():
    pos = build(plain(floor=[{"card": "Apex Hulk", "exhausted": True}]), plain(), turn=5)
    do(pos.state, "end_phase")
    assert pos.state.phase == core.REASSEMBLE


def test_attackers_and_blockers_are_declared_one_at_a_time():
    pos = build(plain(floor=["Apex Hulk", "Workshop Prototype", {"card": "Heavy Assembly", "exhausted": True}]),
                plain(floor=["Bulwark Frame", "Sparkbot"]), turn=5, phase=core.ATTACK)
    s, hulk, proto = pos.state, pos["Apex Hulk"], pos["Workshop Prototype"]
    assert {a.source for a in core.legal_actions(s, "p1") if a.kind == "declare_attacker"} == {hulk, proto}
    assert find(s, "confirm_attack").label == "No attack"
    do(s, "declare_attacker", hulk)
    assert [a.source for a in core.legal_actions(s, "p1") if a.kind == "declare_attacker"] == [proto]
    do(s, "declare_attacker", proto)
    do(s, "confirm_attack")
    assert s.objects[hulk].exhausted and s.objects[proto].exhausted
    assert core.pending(s) == core.Pending("p2", "block") and core.legal_actions(s, "p1") == []
    blocks = {(a.source, a.targets) for a in core.legal_actions(s, "p2") if a.kind == "declare_blocker"}
    assert blocks == {(pos[b], (a,)) for b in ("Bulwark Frame", "Sparkbot") for a in (hulk, proto)}
    do(s, "declare_blocker", pos["Bulwark Frame"], targets=(proto,))
    left = {(a.source, a.targets) for a in core.legal_actions(s, "p2") if a.kind == "declare_blocker"}
    assert left == {(pos["Sparkbot"], (hulk,))}  # each attacker one blocker, each unit blocks once


def test_combat_damage_is_simultaneous_and_all_of_it_lands():
    pos = build(plain(floor=["Apex Hulk", "Heavy Assembly"]), plain(floor=["Sparkbot"], integrity=3),
                turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "declare_attacker", pos["Heavy Assembly"])
    do(s, "confirm_attack")
    result = do(s, "declare_blocker", pos["Sparkbot"], targets=(pos["Heavy Assembly"],))
    result = do(s, "confirm_blocks")
    # The unblocked Hulk breaches the Core, and the blocked pair still trades.
    assert s.seats["p2"].integrity == -4
    assert zone(s, pos["Sparkbot"]) == core.SCRAP_HEAP and s.objects[pos["Heavy Assembly"]].damage == 2
    assert core.outcome(s) == core.Outcome("p1", "combat", 5) and core.pending(s) is None
    assert [e["kind"] for e in result.events][-1] == "game_over"


def test_damage_marked_on_a_unit_stays():
    pos = build(plain(floor=["Workshop Prototype"]), plain(floor=["Bulwark Frame"]), turn=5, phase=core.ATTACK)
    s = pos.state
    do(s, "declare_attacker", pos["Workshop Prototype"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", pos["Bulwark Frame"], targets=(pos["Workshop Prototype"],))
    do(s, "confirm_blocks")
    assert zone(s, pos["Workshop Prototype"]) == core.SCRAP_HEAP  # 3 damage on 3 integrity
    while s.turn < 9:
        end_phases(s)
    assert s.objects[pos["Bulwark Frame"]].damage == 2


def test_a_destroyed_chassis_takes_its_parts_to_the_scrap_heap():
    pos = build(plain(floor=["Apex Hulk"]),
                plain(floor=[{"card": "Workshop Prototype", "parts": ["Riveter Mk-I", "Vault Bracer"]}]),
                turn=5, phase=core.ATTACK)
    s, proto = pos.state, pos["Workshop Prototype"]
    assert (core.effective_power(s, proto), core.effective_integrity(s, proto)) == (4, 6)
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", proto, targets=(pos["Apex Hulk"],))
    result = do(s, "confirm_blocks")
    heap = [proto, pos["Riveter Mk-I"], pos["Vault Bracer"]]
    assert all(zone(s, o) == core.SCRAP_HEAP for o in heap) and sorted(s.seats["p2"].scrap_heap) == sorted(heap)
    destroyed = {e["obj"]: e["cascade_from"] for e in result.events if e["kind"] == "destroyed"}
    assert destroyed == {proto: None, pos["Riveter Mk-I"]: proto, pos["Vault Bracer"]: proto}
    assert s.objects[pos["Apex Hulk"]].damage == 4


def test_the_deathclock_starts_without_damage_then_ticks_on_both_seats_allocates():
    pos = build(plain(library=["Sparkbot"] * 5, hand=["Sparkbot"] * 7), plain(hand=["Sparkbot"] * 7),
                turn=3, phase=core.REASSEMBLE)
    s = pos.state
    seen = []
    while s.turn < 8:
        before = s.turn
        end_phases(s)
        if s.turn != before:
            seen.append((s.turn, s.deathclock, s.seats["p1"].integrity, s.seats["p2"].integrity))
    assert seen == [(4, 0, 25, 25), (5, 1, 23, 23), (6, 2, 19, 19), (7, 3, 11, 11), (8, 4, -5, -5)]
    assert core.outcome(s) == core.Outcome(None, "deathclock", 8)


def test_a_draw_when_both_cores_reach_0_on_one_tick():
    pos = build(plain(integrity=2, hand=["Sparkbot"] * 7), plain(integrity=2, hand=["Sparkbot"] * 7), turn=3,
                phase=core.REASSEMBLE, deathclock=0)
    result = do(pos.state, "end_phase")
    assert core.outcome(pos.state) == core.Outcome(None, "deathclock", 4)
    assert [e for e in result.events if e["kind"] == "game_over"] == [
        {"kind": "game_over", "winner": None, "cause": "deathclock", "turn": 4}]


def test_one_core_at_0_from_the_deathclock_loses():
    pos = build(plain(integrity=2, hand=["Sparkbot"] * 7), plain(integrity=5, hand=["Sparkbot"] * 7), turn=3,
                phase=core.REASSEMBLE, deathclock=0)
    do(pos.state, "end_phase")
    assert core.outcome(pos.state) == core.Outcome("p2", "deathclock", 4)


# ── Regression tests for what the old engine gets wrong (PLAN §4.9) ──────────


def test_item_77_a_solo_part_dealt_lethal_combat_damage_goes_to_the_scrap_heap():
    """Old engine: _apply_lethal_check moves no part, so a chump-blocking solo part stays on the floor."""
    pos = build(plain(floor=["Apex Hulk"]), plain(floor=["Bolt-Driver Mk-II"]), turn=5, phase=core.ATTACK)
    s, part = pos.state, pos["Bolt-Driver Mk-II"]
    assert (core.effective_power(s, part), core.effective_integrity(s, part)) == (1, 1)
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", part, targets=(pos["Apex Hulk"],))
    do(s, "confirm_blocks")
    assert zone(s, part) == core.SCRAP_HEAP and s.seats["p2"].scrap_heap == [part]
    assert s.seats["p2"].integrity == 25 and s.objects[pos["Apex Hulk"]].damage == 1


def test_item_80_one_seed_deals_the_same_game_whatever_the_seat_ids():
    """Old engine: the shuffle is keyed on rng_seed + hash(player_id), and a seat id is a fresh uuid."""
    deck = tuple(["Workshop Prototype", "Sparkbot", "Apex Hulk", "Bolt-Driver Mk-II", "Vault Bracer",
                  "Heavy Assembly"] * 10)

    def dealt(state):
        return [[state.objects[o].card for o in state.seats[s].hand + state.seats[s].library] for s in state.order]

    one, two = plain_game(7, deck, ("a1", "b1")), plain_game(7, deck, ("f00d-uuid", "beef-uuid"))
    assert dealt(one) == dealt(two)
    assert [one.seats[s].hand for s in one.order] == [two.seats[s].hand for s in two.order]
    assert dealt(plain_game(8, deck, ("a1", "b1"))) != dealt(one)


def test_item_81_a_part_played_onto_a_chassis_without_room_lands_solo_and_says_so():
    """Old engine: the part lands solo and the server answers "Action accepted" with no word."""
    pos = build(plain(hand=["Bolt-Driver Mk-II"], floor=["Embankment", "Workshop Prototype"], compute=5))
    s, part, bank = pos.state, pos["Bolt-Driver Mk-II"], pos["Embankment"]
    action = find(s, "play", part, placement=bank)
    assert action.label == "Play Bolt-Driver Mk-II (2) on Embankment: lands solo, no room"
    assert action.disabled_reason is None
    result = core.apply(s, action)
    assert result.ok and result.notes == (
        "Bolt-Driver Mk-II landed solo: Embankment has 0 free weapon slots, Bolt-Driver Mk-II needs 1",)
    assert zone(s, part) == core.FLOOR and s.objects[part].host is None and s.seats["p1"].compute == 3
    full = find(s, "attach", part, placement=bank)
    assert full.disabled_reason == "No room: Embankment has 0 free weapon slots, Bolt-Driver Mk-II needs 1"
    assert core.apply(s, full) == core.Result(False, full.disabled_reason)
    do(s, "attach", part, placement=pos["Workshop Prototype"])
    assert s.objects[part].host == pos["Workshop Prototype"]
    assert core.effective_power(s, pos["Workshop Prototype"]) == 5


# ── apply refuses, and legal_actions changes nothing ─────────────────────────


def test_apply_refuses_what_is_not_legal_and_changes_nothing():
    pos = build(plain(hand=["Apex Hulk", "Workshop Prototype"], compute=4))
    s = pos.state
    before = core.digest(s)
    hulk = find(s, "play", pos["Apex Hulk"])
    assert hulk.disabled_reason == "Costs 7 compute, you have 4"
    assert core.apply(s, hulk) == core.Result(False, "Costs 7 compute, you have 4")
    made_up = core.Action("play o999", "Play nothing", "play", "o999")
    assert core.apply(s, made_up) == core.Result(False, "Not a legal action now")
    assert core.legal_actions(s, "p2") == []
    assert core.digest(s) == before
