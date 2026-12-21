"""The ETHOS transients and structures, and Scrap Salvo, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, choose, do, end_phases, find, labels, seat, zone

ETHOS = "src.cards.clankers.CLAN.data.ethos"


def names(state: core.State, ids) -> list[str]:
    return [state.objects[o].card for o in ids]


def plays_of(state: core.State, oid: str) -> list[core.Action]:
    return [a for a in core.legal_actions(state, core.pending(state).seat) if a.kind == "play" and a.source == oid]


@card_test(ETHOS, "Heuristic Loop", text_sha="8dec9676e6d309b4011ad60a13516c3fe5f375a7fef78f3afe277f2b9e141753")
@covers("Draw 2 cards.")
def test_heuristic_loop_draws_2():
    """Open item 2: on the old engine its DRAW event is returned and never applied (hand 8 -> 7)."""
    pos = build(seat(hand=["Heuristic Loop"], scrap_heap=["Patch", "Diagnostic Sweep"]), seat())
    s = pos.state
    with play(Probe(s)):
        result = do(s, "play", pos["Heuristic Loop"])
    assert len(s.seats["p1"].hand) == 2  # it does not count itself among the transients in the heap
    assert [e for e in result.events if e["kind"] == "draw"] == [
        {"kind": "draw", "seat": "p1", "drew": 2, "card": "Heuristic Loop"}]


@card_test(ETHOS, "Heuristic Loop", text_sha="8dec9676e6d309b4011ad60a13516c3fe5f375a7fef78f3afe277f2b9e141753")
@covers("If 3 or more transients are in your scrap heap, draw 3 cards instead.")
def test_heuristic_loop_draws_3_with_3_transients_in_the_scrap_heap():
    pos = build(seat(hand=["Heuristic Loop"], scrap_heap=["Patch", "Bulwark Frame", "Patch", "Reroute Power"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Heuristic Loop"])
    assert len(s.seats["p1"].hand) == 3


@card_test(ETHOS, "Reroute Power", text_sha="f6c14a9d1a78ebe62f3218eb0f1ea8aded357bbf0e2cded0edcf1f122f49ad1f")
@covers("A target chassis of yours deals damage equal to the number of weapons attached to it to a target chassis "
        "or Core.")
def test_reroute_power_deals_the_weapon_count_from_a_chassis_of_yours_to_a_target():
    """Open item 3: the old resolver picks the first armed chassis and the opposing Core when no target is sent."""
    pos = build(seat(hand=["Reroute Power"], floor=[{"card": "Recursive Sentinel",
                                                     "parts": ["Decoder Spike", "Logic Lance"]}, "Bulwark Frame"]),
                seat(floor=["Heuristic Sentry"]))
    s = pos.state
    sentinel, frame, foe = pos["Recursive Sentinel"], pos["Bulwark Frame"], pos["Heuristic Sentry"]
    cores = [s.seats["p1"].core, s.seats["p2"].core]
    assert [a.targets for a in plays_of(s, pos["Reroute Power"])] == [
        (sentinel, frame), (sentinel, foe), (sentinel, cores[0]), (sentinel, cores[1]),
        (frame, sentinel), (frame, foe), (frame, cores[0]), (frame, cores[1])]
    with play(Probe(s)):
        do(s, "play", pos["Reroute Power"], targets=(sentinel, foe))
    assert s.objects[foe].damage == 2 and s.objects[sentinel].damage == 0  # 2 weapons: 2 damage, none back


@card_test(ETHOS, "Reroute Power", text_sha="f6c14a9d1a78ebe62f3218eb0f1ea8aded357bbf0e2cded0edcf1f122f49ad1f")
@covers("A target chassis of yours deals damage equal to the number of weapons attached to it to a target chassis "
        "or Core.")
def test_reroute_power_can_hit_a_core_and_is_disabled_with_no_chassis_of_yours():
    pos = build(seat(hand=["Reroute Power"], floor=[{"card": "Recursive Sentinel", "parts": ["Decoder Spike"]}]),
                seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Reroute Power"], targets=(pos["Recursive Sentinel"], s.seats["p2"].core))
    assert s.seats["p2"].integrity == 24
    none = build(seat(hand=["Reroute Power"], floor=["Decoder Spike"]), seat(floor=["Bulwark Frame"]))
    assert [a.disabled_reason for a in plays_of(none.state, none["Reroute Power"])] == [
        "No chassis of yours on the floor"]


@card_test(ETHOS, "Garbage Collector", text_sha="fca8e403ea64f5ee6e01be04696b88df3cfe2c54672b3b9d0e7aca8af8b2b360")
@covers("Return a target transient card from your scrap heap to your hand.")
def test_garbage_collector_returns_the_target_transient():
    """Open item 3: the old resolver took the first transient in the heap when no target was sent."""
    pos = build(seat(hand=["Garbage Collector"], scrap_heap=["Patch", "Bulwark Frame", "Heuristic Loop"]),
                seat(scrap_heap=["Diagnostic Sweep"]))
    s = pos.state
    assert [a.targets for a in plays_of(s, pos["Garbage Collector"])] == [(pos["Patch"],), (pos["Heuristic Loop"],)]
    with play(Probe(s)):
        do(s, "play", pos["Garbage Collector"], targets=(pos["Heuristic Loop"],))
    assert names(s, s.seats["p1"].hand) == ["Heuristic Loop"]
    assert names(s, s.seats["p1"].scrap_heap) == ["Patch", "Bulwark Frame", "Garbage Collector"]
    empty = build(seat(hand=["Garbage Collector"], scrap_heap=["Bulwark Frame"]), seat())
    assert [a.disabled_reason for a in plays_of(empty.state, empty["Garbage Collector"])] == [
        "No transient card in your scrap heap"]


@card_test(ETHOS, "Diagnostic Sweep", text_sha="71c753256ebfa0966215b281263e9308d887429f1246d5b5c055560865e942f6")
@covers("Scry 3.")
def test_diagnostic_sweep_keeps_the_cards_chosen_in_the_order_chosen():
    pos = build(seat(hand=["Diagnostic Sweep"], library=["Apex Hulk", "Patch", "Heuristic Loop", "Sparkbot"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Diagnostic Sweep"])
        assert zone(s, pos["Diagnostic Sweep"]) == core.RESOLVING and len(labels(s)) == 16
        choose(s, "Keep Heuristic Loop, then Patch on top; scrap Apex Hulk")
    assert names(s, s.seats["p1"].library) == ["Heuristic Loop", "Patch", "Sparkbot"]
    assert names(s, s.seats["p1"].scrap_heap) == ["Apex Hulk", "Diagnostic Sweep"]
    assert core.pending(s) == core.Pending("p1", "main")


@card_test(ETHOS, "Subroutine Cascade", text_sha="00afcb9656df2fe42fd623e800d12e5a11f58cd0f6bf62aaea9ab539f54f94c7")
@covers("Draw 3 cards.", "The next transient you play this turn costs 2 less (min 0).")
def test_subroutine_cascade_draws_3_and_makes_the_next_transient_2_cheaper():
    """Open item 2: on the old engine its DRAW event is returned and never applied."""
    pos = build(seat("ETHOS-7", hand=["Subroutine Cascade", "Garbage Collector", "Heuristic Loop"], compute=3),
                seat())
    s = pos.state
    assert find(s, "play", pos["Subroutine Cascade"]).label == "Play Subroutine Cascade (3)"
    with play(Probe(s)):
        do(s, "play", pos["Subroutine Cascade"])
    assert len(s.seats["p1"].hand) == 2 + 3 and s.seats["p1"].compute == 0
    assert (core.price(s, "p1", pos["Garbage Collector"]), core.price(s, "p1", pos["Heuristic Loop"])) == (1, 0)
    do(s, "play", pos["Heuristic Loop"])
    assert core.price(s, "p1", pos["Garbage Collector"]) == 3  # used up by the next transient


@card_test(ETHOS, "Patch", text_sha="06e8b8807df775481d8f48de4e2e152e07f1183d9334f15c9ddc2adc5bf57a94")
@covers("Remove all damage from a target chassis of yours.")
def test_patch_removes_all_damage_from_a_target_chassis_of_yours():
    """Open item 3: the old resolver healed the most damaged chassis when no target was sent."""
    pos = build(seat(hand=["Patch"], floor=[{"card": "Bulwark Frame", "damage": 1},
                                            {"card": "Long-Memory Husk", "damage": 5}]),
                seat(floor=[{"card": "Bulwark Frame", "damage": 2}]))
    s = pos.state
    frame, husk = pos["Bulwark Frame"], pos["Long-Memory Husk"]
    assert [a.targets for a in plays_of(s, pos["Patch"])] == [(frame,), (husk,)]
    with play(Probe(s)):
        do(s, "play", pos["Patch"], targets=(frame,))
    assert (s.objects[frame].damage, s.objects[husk].damage) == (0, 5)
    none = build(seat(hand=["Patch"]), seat(floor=["Bulwark Frame"]))
    assert [a.disabled_reason for a in plays_of(none.state, none["Patch"])] == ["No chassis of yours on the floor"]


@card_test(ETHOS, "Scrap Salvo", text_sha="92f82fddd89199a96616971cd1f67f34181a2db82498c2c64d4d39af458ed347")
@covers("As you play this, pay 3 scrap.", "Deal 3 damage to a target chassis or Core.")
def test_scrap_salvo_pays_3_scrap_and_deals_3_damage_to_its_target():
    """Open item 3: the old resolver hit the opposing Core when no target was sent, and checked the scrap after
    spending the compute."""
    pos = build(seat(hand=["Scrap Salvo"], floor=["Bulwark Frame"], scrap=4), seat(floor=["Long-Memory Husk"]))
    s = pos.state
    targets = [a.targets for a in plays_of(s, pos["Scrap Salvo"])]
    assert targets == [(pos["Bulwark Frame"],), (pos["Long-Memory Husk"],), (s.seats["p1"].core,),
                       (s.seats["p2"].core,)]
    with play(Probe(s)):
        do(s, "play", pos["Scrap Salvo"], targets=(pos["Long-Memory Husk"],))
    assert s.objects[pos["Long-Memory Husk"]].damage == 3 and (s.seats["p1"].scrap, s.seats["p1"].compute) == (1, 4)


@card_test(ETHOS, "Scrap Salvo", text_sha="92f82fddd89199a96616971cd1f67f34181a2db82498c2c64d4d39af458ed347")
@covers("As you play this, pay 3 scrap.", "Deal 3 damage to a target chassis or Core.")
def test_scrap_salvo_is_disabled_without_3_scrap_and_can_hit_a_core():
    short = build(seat(hand=["Scrap Salvo"], scrap=2), seat())
    assert [(a.label, a.disabled_reason) for a in plays_of(short.state, short["Scrap Salvo"])] == [
        ("Play Scrap Salvo (2 + 3 scrap)", "Costs 3 scrap, you have 2")]
    pos = build(seat(hand=["Scrap Salvo"], scrap=3), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Scrap Salvo"], targets=(s.seats["p2"].core,))
    assert s.seats["p2"].integrity == 22 and s.seats["p1"].scrap == 0


@card_test(ETHOS, "Recursive Observatory",
           text_sha="14c6e9166b3498575c4013589c52af407ae3decf4e33a4ba9515483e6788c6fe")
@covers("Reticulate.")
def test_recursive_observatory_draws_at_the_end_of_a_turn_with_no_transient():
    pos = build(seat(hand=["Patch"], floor=["Recursive Observatory", "Bulwark Frame"]), seat(), phase=core.REASSEMBLE)
    s = pos.state
    quiet = core.clone(s)
    with play(Probe(quiet)):
        result = do(quiet, "end_phase")
    assert [e for e in result.events if e["kind"] == "draw"] == [
        {"kind": "draw", "seat": "p1", "drew": 1, "card": "Recursive Observatory"}]
    assert len(quiet.seats["p1"].hand) == 2
    do(s, "play", pos["Patch"], targets=(pos["Bulwark Frame"],))
    result = do(s, "end_phase")
    assert "draw" not in [e["kind"] for e in result.events] and s.seats["p1"].hand == []


@card_test(ETHOS, "Compute Trickle", text_sha="0da7475929c260ea49b7e9a08ec91df2a721425b0a5e676a51cb3702df0a0320")
@covers("At the start of your Boot, gain 1 compute.")
def test_compute_trickle_gains_1_compute_at_the_start_of_its_owners_boot_above_the_cap():
    pos = build(seat(hand=["Patch"] * 7, floor=["Compute Trickle"]), seat(hand=["Patch"] * 7), turn=8,
                phase=core.REASSEMBLE)
    s = pos.state
    with play(Probe(s)):
        do(s, "end_phase")  # p2's turn 8 ends; p1's turn 9: 10 compute (the cap), then 1 more
    assert s.active == "p1" and s.seats["p1"].compute == 11
    while s.active == "p1":
        end_phases(s)
    assert s.seats["p2"].compute == 10  # p1's Trickle adds nothing at p2's Boot
