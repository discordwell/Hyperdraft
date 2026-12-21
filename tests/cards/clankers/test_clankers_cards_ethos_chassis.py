"""ETHOS-7, SUBROUTINE-α and the ETHOS chassis with an ability, played on the core."""
from __future__ import annotations

from src.engine import clankers_core as core
from src.wiki.testing import card_test, covers, play
from tests.cards.clankers.core_setup import Probe, build, choose, do, end_phases, find, labels, seat, zone

ETHOS = "src.cards.clankers.CLAN.data.ethos"


def names(state: core.State, ids) -> list[str]:
    return [state.objects[o].card for o in ids]


@card_test(ETHOS, "ETHOS-7", text_sha="15bd8766e0f7fdef2f5c4007c0f124b04c07bfe7419b379b1bb495dea1cb9118")
@covers("The first transient you play each turn costs 1 less (min 0).")
def test_ethos_7_plays_heuristic_loop_with_1_compute_and_a_second_one_costs_2():
    """Open item 1: the old engine refuses this play ("Costs 2 compute, you have 1")."""
    pos = build(seat("ETHOS-7", hand=["Heuristic Loop", "Heuristic Loop", "Patch"], compute=1), seat("ETHOS-7"))
    s, loop = pos.state, pos["Heuristic Loop"]
    first = find(s, "play", loop)
    assert (first.label, first.disabled_reason) == ("Play Heuristic Loop (1)", None)
    assert core.price(s, "p1", pos["Patch"]) == 0
    with play(Probe(s)):
        result = core.apply(s, first)
    assert result.ok and s.seats["p1"].compute == 0
    assert [e for e in result.events if e["kind"] == "play"][0]["discounts"] == ["ETHOS-7"]
    second = find(s, "play", pos["Heuristic Loop#2"])
    assert (second.label, second.disabled_reason) == ("Play Heuristic Loop (2)", "Costs 2 compute, you have 0")
    assert core.price(s, "p1", pos["Patch"]) == 1


@card_test(ETHOS, "SUBROUTINE-α", text_sha="001a3e10d780dea358cd1dec8184a94a2acf67a5d4f9dbca72275335f87322a5")
@covers("At the start of your Reassemble, you may put a card from your hand into your scrap heap.",
        "If you do, gain 2 compute.")
def test_subroutine_alpha_asks_at_the_start_of_reassemble_and_pays_2_compute_for_a_scrapped_card():
    pos = build(seat("SUBROUTINE-α", hand=["Patch", "Apex Hulk", "Patch"]), seat("SUBROUTINE-α"), turn=1)
    s = pos.state
    with play(Probe(s)):
        do(s, "end_phase")  # turn 1: combat is skipped, and Reassemble starts
        assert core.pending(s) == core.Pending("p1", "choice") and s.phase == core.REASSEMBLE
        assert labels(s) == ["Keep your hand", "Scrap Patch from your hand", "Scrap Apex Hulk from your hand"]
        result = choose(s, "Scrap Apex Hulk from your hand")
    assert s.seats["p1"].compute == 4 + 2 and zone(s, pos["Apex Hulk"]) == core.SCRAP_HEAP
    assert [e for e in result.events if e["kind"] == "compute"] == [
        {"kind": "compute", "seat": "p1", "gained": 2, "card": "SUBROUTINE-α"}]
    assert core.pending(s) == core.Pending("p1", "main")


@card_test(ETHOS, "SUBROUTINE-α", text_sha="001a3e10d780dea358cd1dec8184a94a2acf67a5d4f9dbca72275335f87322a5")
@covers("At the start of your Reassemble, you may put a card from your hand into your scrap heap.")
def test_subroutine_alpha_declined_keeps_the_hand_and_the_compute_and_asks_only_its_own_seat():
    pos = build(seat("SUBROUTINE-α", hand=["Patch"]), seat("SUBROUTINE-α", hand=["Patch"]), turn=1)
    s = pos.state
    do(s, "end_phase")
    with play(Probe(s)):
        result = choose(s, "Keep your hand")
    assert s.seats["p1"].compute == 4 and len(s.seats["p1"].hand) == 1
    assert [e for e in result.events if e["kind"] == "effect"] == []  # a declined "may" writes nothing
    while s.active == "p1":
        end_phases(s)
    assert core.pending(s).seat == "p2"  # p1's Core asks only at p1's Reassemble
    empty = build(seat("SUBROUTINE-α"), seat(), turn=1)
    do(empty.state, "end_phase")  # an empty hand leaves one option, taken without asking: nothing happens
    assert core.pending(empty.state) == core.Pending("p1", "main") and empty.state.seats["p1"].compute == 4


@card_test(ETHOS, "Subroutine Core", text_sha="79d4ddb553aedf7716dd35befe1f4837bafbbf7b99c393af21f829111a78b5b2")
@covers("Whenever you play a transient, this gets +1 power until end of turn.")
def test_subroutine_core_gets_1_power_per_transient_until_end_of_turn():
    pos = build(seat(hand=["Patch", "Forge Stoke"], floor=["Subroutine Core"], compute=5), seat())
    s, sub = pos.state, pos["Subroutine Core"]
    with play(Probe(s)):
        do(s, "play", pos["Forge Stoke"])
        do(s, "play", pos["Patch"], targets=(sub,))
    assert core.effective_power(s, sub) == 2 + 2
    while s.turn == 3:
        end_phases(s)
    assert core.effective_power(s, sub) == 2


@card_test(ETHOS, "Loop Engine", text_sha="266aa3851ca88fc6e81b1f2c3458d9998ced55f448e43a229e23de3a364e8090")
@covers("At the start of your Reassemble, if you played a transient this turn, draw a card.")
def test_loop_engine_draws_at_the_start_of_reassemble_after_a_transient():
    pos = build(seat(hand=["Forge Stoke"], floor=["Loop Engine"]), seat(), turn=1)
    s = pos.state
    do(s, "play", pos["Forge Stoke"])
    with play(Probe(s)):
        result = do(s, "end_phase")  # turn 1: combat skipped, Reassemble starts
    assert [e for e in result.events if e["kind"] == "draw"] == [
        {"kind": "draw", "seat": "p1", "drew": 1, "card": "Loop Engine"}]
    assert len(s.seats["p1"].hand) == 1


@card_test(ETHOS, "Loop Engine", text_sha="266aa3851ca88fc6e81b1f2c3458d9998ced55f448e43a229e23de3a364e8090")
def test_loop_engine_draws_nothing_after_a_turn_without_a_transient():
    pos = build(seat(hand=["Workshop Prototype"], floor=["Loop Engine"]), seat(), turn=5)
    s = pos.state
    do(s, "play", pos["Workshop Prototype"])
    do(s, "end_phase")
    with play(Probe(s)):
        result = do(s, "confirm_attack")  # no attack: combat ends and Reassemble starts
    assert s.phase == core.REASSEMBLE and [e["kind"] for e in result.events if e["kind"] in ("effect", "draw")] == []
    assert s.seats["p1"].hand == []


@card_test(ETHOS, "Heuristic Sentry", text_sha="33b1f6168ac4ab9dfc4619a6cb80e4a2fdd3a2444d3e3caa8aac81f2d34dbab7")
@covers("When this enters your floor, you may put a card from your hand into your scrap heap.",
        "If you do, draw a card.")
def test_heuristic_sentry_asks_which_card_to_scrap_and_draws_for_it():
    """Open item 4: the old resolver scraps the first card of the hand without asking."""
    pos = build(seat(hand=["Heuristic Sentry", "Patch", "Apex Hulk", "Patch"], library=["Sparkbot"] * 5), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Heuristic Sentry"])
        assert labels(s) == ["Keep your hand", "Scrap Patch from your hand", "Scrap Apex Hulk from your hand"]
        choose(s, "Scrap Apex Hulk from your hand")
    assert zone(s, pos["Apex Hulk"]) == core.SCRAP_HEAP
    assert names(s, s.seats["p1"].hand) == ["Patch", "Patch", "Sparkbot"]


@card_test(ETHOS, "Heuristic Sentry", text_sha="33b1f6168ac4ab9dfc4619a6cb80e4a2fdd3a2444d3e3caa8aac81f2d34dbab7")
@covers("When this enters your floor, you may put a card from your hand into your scrap heap.")
def test_heuristic_sentry_asks_when_it_enters_by_another_way_and_may_be_declined():
    pos = build(seat(hand=["Iron Audit", "Heuristic Sentry", "Patch"], compute=3), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Iron Audit"], targets=(pos["Heuristic Sentry"],))
        assert core.pending(s) == core.Pending("p1", "choice")
        result = choose(s, "Keep your hand")
    assert zone(s, pos["Heuristic Sentry"]) == core.FLOOR and names(s, s.seats["p1"].hand) == ["Patch"]
    assert [e for e in result.events if e["kind"] in ("effect", "draw")] == []


@card_test(ETHOS, "Long-Memory Husk", text_sha="33e3a12a319392a48dc7e088dd9d46ae902c92ef7cfb0c9fd59735dd5011d696")
@covers("Reclaim 2.")
def test_long_memory_husk_reclaims_2_when_destroyed():
    pos = build(seat(floor=["Apex Hulk"]), seat(floor=["Long-Memory Husk"], scrap=1), turn=5, phase=core.ATTACK)
    s, husk = pos.state, pos["Long-Memory Husk"]
    do(s, "declare_attacker", pos["Apex Hulk"])
    do(s, "confirm_attack")
    do(s, "declare_blocker", husk, targets=(pos["Apex Hulk"],))
    with play(Probe(s)):
        do(s, "confirm_blocks")
    assert zone(s, husk) == core.SCRAP_HEAP and s.seats["p2"].scrap == 3


@card_test(ETHOS, "Recursive Sentinel", text_sha="79d4ddb553aedf7716dd35befe1f4837bafbbf7b99c393af21f829111a78b5b2")
@covers("Whenever you play a transient, this gets +1 power until end of turn.")
def test_recursive_sentinel_gets_1_power_per_transient_until_end_of_turn():
    pos = build(seat(hand=["Forge Stoke"], floor=["Recursive Sentinel"]), seat(floor=["Recursive Sentinel"]))
    s, mine, theirs = pos.state, pos["Recursive Sentinel"], pos["Recursive Sentinel#2"]
    with play(Probe(s)):
        do(s, "play", pos["Forge Stoke"])
    assert (core.effective_power(s, mine), core.effective_power(s, theirs)) == (4, 3)  # only its controller's play
    while s.turn == 3:
        end_phases(s)
    assert core.effective_power(s, mine) == 3


@card_test(ETHOS, "Containment Scribe", text_sha="47515d52524a045ebf2223912cc7cebbf86a3a4a434739efa2a1c155c78e9060")
@covers("Whenever you play a transient, scry 1.")
def test_containment_scribe_scries_1_after_each_transient():
    pos = build(seat(hand=["Forge Stoke", "Forge Stoke"], floor=["Containment Scribe"],
                     library=["Apex Hulk", "Patch", "Sparkbot"]), seat())
    s = pos.state
    with play(Probe(s)):
        do(s, "play", pos["Forge Stoke"])
        assert labels(s) == ["Keep Apex Hulk on top", "Scrap Apex Hulk"]
        choose(s, "Scrap Apex Hulk")
    assert names(s, s.seats["p1"].library) == ["Patch", "Sparkbot"]
    do(s, "play", pos["Forge Stoke#2"])
    choose(s, "Keep Patch on top")
    assert names(s, s.seats["p1"].library) == ["Patch", "Sparkbot"]
    assert names(s, s.seats["p1"].scrap_heap) == ["Forge Stoke", "Apex Hulk", "Forge Stoke"]
